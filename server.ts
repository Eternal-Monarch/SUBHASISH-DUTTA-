import 'dotenv/config';
import http from 'http';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

interface ExtractedCardPayload {
  firstName: string;
  lastName: string;
  company: string;
  jobTitle: string;
  phones: string[];
  emails: string[];
  website: string;
  address: string;
  notes: string;
  detectedLanguage: string;
}

const DIGIT_MAP: Record<string, string> = {
  // Bengali digits
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  // Arabic-Indic digits
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  // Extended Arabic-Indic (Persian / Urdu) digits
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
  '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  // Devanagari digits
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  // Fullwidth Latin digits
  '０': '0', '１': '1', '２': '2', '３': '3', '４': '4',
  '５': '5', '６': '6', '７': '7', '８': '8', '９': '9',
};

function normalizeNonLatinDigits(value: string): string {
  return value.replace(/[০-৯٠-٩۰-۹०-९０-９]/g, (ch) => DIGIT_MAP[ch] ?? ch);
}

function normalizePhone(raw: string): string {
  const ascii = normalizeNonLatinDigits(raw).trim();
  // Keep leading + and digits, spaces, hyphens, parentheses cleanly
  const cleaned = ascii.replace(/[^\d+\-\s()]/g, '').replace(/\s+/g, ' ').trim();
  return cleaned;
}

function sanitizeCardData(raw: Partial<ExtractedCardPayload>): ExtractedCardPayload {
  const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
  const phones = Array.isArray(raw.phones)
    ? Array.from(
        new Set(
          raw.phones
            .map((p) => (typeof p === 'string' ? normalizePhone(p) : ''))
            .filter((p) => p.replace(/\D/g, '').length >= 3)
        )
      )
    : [];
  const emails = Array.isArray(raw.emails)
    ? Array.from(
        new Set(
          raw.emails
            .map((e) => (typeof e === 'string' ? e.trim() : ''))
            .filter((e) => e.length > 0)
        )
      )
    : [];

  let website = str(raw.website);
  if (website && !/^https?:\/\//i.test(website) && website.includes('.')) {
    website = `https://${website}`;
  }

  return {
    firstName: str(raw.firstName),
    lastName: str(raw.lastName),
    company: str(raw.company),
    jobTitle: str(raw.jobTitle),
    phones,
    emails,
    website,
    address: str(raw.address),
    notes: str(raw.notes),
    detectedLanguage: str(raw.detectedLanguage) || 'Unknown',
  };
}

const CARD_SYSTEM_INSTRUCTION = `You are a precision multilingual visiting card and business card OCR & structured contact extraction engine.
You read business cards from anywhere in the world in any script or language (Bangla/Bengali, English, Arabic, Hindi/Devanagari, Urdu, Chinese, Japanese, Korean, Cyrillic, Greek, Thai, European Latin scripts, and mixed bilingual cards).

Rules:
1. Extract ONLY details actually printed on the card. Never fabricate or guess missing information. Use "" for absent strings and [] for absent arrays.
2. Phone digit normalization (CRITICAL): Convert ALL non-Latin digits (such as Bengali ০১২৩৪৫৬৭৮৯, Arabic ٠١٢٣٤٥٦٧٨٩, Persian ۰۱۲۳۴۵۶۷۸۹, Devanagari ०१२३४५६७८९, or fullwidth digits) inside phone numbers into standard ASCII digits (0-9). Preserve country codes (e.g., +880, +91, +971, +1) and clean dialable formatting.
3. Script preservation & bilingual cards:
   - Preserve the original script cleanly without corrupting characters.
   - If the card contains BOTH English and a local script (e.g., English and Bangla, or English and Arabic/Japanese/Chinese), put the primary clearest version of the person's name, company, and job title into the main fields, and store the alternate-script name/company/title cleanly inside "notes" (e.g., "Bangla: ...").
   - Also place any extra card information (fax, social media handles, secondary branch addresses, services/tagline, WhatsApp/WeChat/LINE IDs) into "notes".
4. Name splitting: Split full personal names naturally into firstName and lastName. If only a single name or honorific+name is present, place it in firstName and leave lastName empty. If the card is purely a business/shop card with no individual name, leave firstName and lastName empty and fill company.
5. detectedLanguage: Identify the primary language(s) detected on the card in clear human-readable form (e.g., "English", "Bangla", "Bangla & English", "Arabic & English", "Japanese", "Hindi").`;

const CARD_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    firstName: { type: 'string', description: 'First / given name of the contact person, or empty string if absent.' },
    lastName: { type: 'string', description: 'Last / family name of the contact person, or empty string if absent.' },
    company: { type: 'string', description: 'Company, organization, or business name.' },
    jobTitle: { type: 'string', description: 'Job title, designation, or role.' },
    phones: {
      type: 'array',
      items: { type: 'string' },
      description: 'All phone/mobile/office numbers converted strictly to standard ASCII digits 0-9 with country codes preserved.',
    },
    emails: {
      type: 'array',
      items: { type: 'string' },
      description: 'All email addresses printed on the card.',
    },
    website: { type: 'string', description: 'Primary website URL if present.' },
    address: { type: 'string', description: 'Full physical or mailing address.' },
    notes: {
      type: 'string',
      description: 'Alternate script renditions (for bilingual cards), social handles, fax numbers, services, or extra notes.',
    },
    detectedLanguage: {
      type: 'string',
      description: 'Detected language(s) on the card, e.g. "Bangla & English", "English", "Arabic".',
    },
  },
  required: [
    'firstName',
    'lastName',
    'company',
    'jobTitle',
    'phones',
    'emails',
    'website',
    'address',
    'notes',
    'detectedLanguage',
  ],
};

function parseJsonResponse(text: string): Partial<ExtractedCardPayload> {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate) as Partial<ExtractedCardPayload>;
}

async function scanWithRetry(imageBase64: string, mimeType: string): Promise<ExtractedCardPayload> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction: CARD_SYSTEM_INSTRUCTION,
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: 'text',
            text: 'Scan this visiting/business card and extract all contact details into the required JSON schema. Convert all phone digits to standard ASCII 0-9.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: CARD_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        throw new Error('Empty extraction result returned by Gemini.');
      }

      const parsed = parseJsonResponse(outputText);
      return sanitizeCardData(parsed);
    } catch (err) {
      lastError = err;
      const errObj = typeof err === 'object' && err !== null ? (err as { status?: unknown; statusCode?: unknown }) : {};
      const status = Number(errObj.status ?? errObj.statusCode ?? 0);
      const isRetryable = status === 503 || status === 502 || status === 504 || status === 0;
      if (!isRetryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 750 * attempt));
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Failed to scan card.');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/vcard', (req: Request, res: Response) => {
    const qStr = (key: string): string => {
      const val = req.query[key];
      return typeof val === 'string' ? val.trim().slice(0, 500) : '';
    };
    const qList = (key: string): string[] => {
      const val = req.query[key];
      if (Array.isArray(val)) {
        return val
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim().slice(0, 200))
          .filter(Boolean);
      }
      if (typeof val === 'string' && val.trim()) {
        return [val.trim().slice(0, 200)];
      }
      return [];
    };

    const escapeVCard = (value: string): string =>
      value
        .replace(/\\/g, '\\\\')
        .replace(/\r\n/g, '\\n')
        .replace(/\n/g, '\\n')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,');

    const first = qStr('firstName');
    const last = qStr('lastName');
    const company = qStr('company');
    const jobTitle = qStr('jobTitle');
    const fullName = [first, last].filter(Boolean).join(' ') || company || 'Contact';
    const phones = qList('phone').map((p) => normalizePhone(p)).filter(Boolean);
    const emails = qList('email');
    const website = qStr('website');
    const address = qStr('address');
    const notes = qStr('notes');

    const lines: string[] = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N;CHARSET=UTF-8:${escapeVCard(last)};${escapeVCard(first)};;;`,
      `FN;CHARSET=UTF-8:${escapeVCard(fullName)}`,
    ];

    if (company) lines.push(`ORG;CHARSET=UTF-8:${escapeVCard(company)}`);
    if (jobTitle) lines.push(`TITLE;CHARSET=UTF-8:${escapeVCard(jobTitle)}`);
    phones.forEach((phone, idx) => {
      lines.push(`TEL;TYPE=${idx === 0 ? 'CELL,VOICE' : 'WORK,VOICE'}:${phone}`);
    });
    emails.forEach((email, idx) => {
      lines.push(`EMAIL;TYPE=${idx === 0 ? 'INTERNET,PREF' : 'INTERNET,WORK'}:${email}`);
    });
    if (website) {
      const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
      lines.push(`URL:${url}`);
    }
    if (address) {
      lines.push(`ADR;TYPE=WORK;CHARSET=UTF-8:;;${escapeVCard(address)};;;;`);
    }
    if (notes) {
      lines.push(`NOTE;CHARSET=UTF-8:${escapeVCard(notes)}`);
    }
    lines.push('END:VCARD');

    const safeFileName = (fullName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'contact') + '.vcf';
    res.setHeader('Content-Type', 'text/vcard; charset=utf-8');
    res.setHeader('Content-Disposition', `inline; filename="${safeFileName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.send(`${lines.join('\r\n')}\r\n`);
  });

  app.post('/api/scan-card', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.',
          code: 'MISSING_API_KEY',
        });
        return;
      }

      const body = req.body as { imageBase64?: unknown; mimeType?: unknown };
      const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : '';

      const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);
      if (!imageBase64 || !allowedMimes.has(mimeType)) {
        res.status(400).json({
          error: 'Please provide a valid image (JPEG, PNG, WebP, or HEIC).',
          code: 'INVALID_IMAGE',
        });
        return;
      }

      const card = await scanWithRetry(imageBase64, mimeType);
      res.json({ card });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to scan business card.';
      const status = typeof err === 'object' && err !== null && 'status' in err ? Number((err as { status?: unknown }).status) : 500;

      if (status === 403 || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'API key error. Please verify your GEMINI_API_KEY in Settings > Secrets.',
          code: 'API_KEY_ERROR',
        });
        return;
      }

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Scanning rate limit reached. Please wait a moment and try again.',
          code: 'RATE_LIMIT',
        });
        return;
      }

      console.error('[scan-card] Error:', err);
      res.status(500).json({
        error: message || 'Could not extract contact details from this image.',
        code: 'SCAN_FAILED',
      });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Universal Card Scanner server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
