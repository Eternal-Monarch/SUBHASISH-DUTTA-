import type { ContactCardData } from '../types/card';

const NON_LATIN_DIGITS: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
  '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '０': '0', '１': '1', '２': '2', '３': '3', '４': '4',
  '５': '5', '６': '6', '７': '7', '８': '8', '９': '9',
};

export type DevicePlatform = 'android' | 'ios' | 'desktop';

interface NavigatorWithUAData extends Navigator {
  userAgentData?: {
    platform?: string;
    mobile?: boolean;
  };
}

export function detectDevicePlatform(): DevicePlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const nav = navigator as NavigatorWithUAData;
  const chPlatform = (nav.userAgentData?.platform || '').toLowerCase();
  const ua = navigator.userAgent.toLowerCase();
  const hasTouch = typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 0;

  if (chPlatform === 'android' || /android/.test(ua)) return 'android';
  if (chPlatform === 'ios' || /iphone|ipad|ipod/.test(ua)) return 'ios';
  // iPadOS / iOS with Request Desktop Website enabled
  if (/macintosh/.test(ua) && hasTouch) return 'ios';
  // Android Chrome with "Desktop site" enabled reports Linux + touch screen
  if (/linux/.test(ua) && hasTouch && (nav.userAgentData?.mobile || window.innerWidth <= 1024)) {
    return 'android';
  }
  return 'desktop';
}

export function isIOSChrome(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /crios|fxios|edgios/i.test(navigator.userAgent);
}

export function normalizeDigitsClient(input: string): string {
  return input.replace(/[০-৯٠-٩۰-۹०-९０-９]/g, (ch) => NON_LATIN_DIGITS[ch] ?? ch);
}

export function formatDialablePhone(phone: string): string {
  const normalized = normalizeDigitsClient(phone).trim();
  const hasLeadingPlus = normalized.startsWith('+');
  const digitsOnly = normalized.replace(/\D/g, '');
  if (!digitsOnly) return '';
  return hasLeadingPlus ? `+${digitsOnly}` : digitsOnly;
}

export function buildWhatsAppHref(phone: string): string {
  const normalized = normalizeDigitsClient(phone).trim();
  const digitsOnly = normalized.replace(/\D/g, '');
  if (!digitsOnly) return '#';
  // Bangladesh local 11-digit mobile numbers (01XXXXXXXXX) -> international 8801XXXXXXXXX
  if (!normalized.startsWith('+') && /^01[3-9]\d{8}$/.test(digitsOnly)) {
    return `https://wa.me/88${digitsOnly}`;
  }
  return `https://wa.me/${digitsOnly}`;
}

export function getDisplayName(card: ContactCardData, fallback = 'Untitled Contact'): string {
  const full = [card.firstName.trim(), card.lastName.trim()].filter(Boolean).join(' ');
  if (full) return full;
  if (card.company.trim()) return card.company.trim();
  const primaryPhone = card.phones.find((p) => p.trim().length > 0);
  if (primaryPhone) return primaryPhone.trim();
  const primaryEmail = card.emails.find((e) => e.trim().length > 0);
  if (primaryEmail) return primaryEmail.trim();
  return fallback;
}

export function hasSavableContactInfo(card: ContactCardData): boolean {
  return Boolean(
    card.firstName.trim() ||
      card.lastName.trim() ||
      card.company.trim() ||
      card.phones.some((p) => p.trim().length > 0) ||
      card.emails.some((e) => e.trim().length > 0)
  );
}

/**
 * Builds an Android ContactsContract.Intents.Insert Intent URI.
 * Tapping an <a href="..."> with this URI on Android Chrome / PWA / TWA opens
 * the native Phone Contacts "Create Contact" screen directly with all fields
 * pre-filled — with zero file download.
 */
export function buildAndroidContactIntent(card: ContactCardData): string {
  const fullName = [card.firstName.trim(), card.lastName.trim()].filter(Boolean).join(' ');
  const company = card.company.trim();
  const jobTitle = card.jobTitle.trim();
  const phones = card.phones
    .map((p) => normalizeDigitsClient(p).trim())
    .filter((p) => p.replace(/\D/g, '').length > 0);
  const emails = card.emails.map((e) => e.trim()).filter(Boolean);
  const website = card.website.trim();
  const address = card.address.trim();

  const noteLines: string[] = [];
  if (website) {
    noteLines.push(`Website: ${/^https?:\/\//i.test(website) ? website : `https://${website}`}`);
  }
  if (phones.length > 3) {
    noteLines.push(`More phones: ${phones.slice(3).join(', ')}`);
  }
  if (emails.length > 3) {
    noteLines.push(`More emails: ${emails.slice(3).join(', ')}`);
  }
  if (card.notes.trim()) {
    noteLines.push(card.notes.trim());
  }

  const parts: string[] = [
    'action=android.intent.action.INSERT',
    'type=vnd.android.cursor.dir/contact',
  ];

  const addExtra = (key: string, value: string) => {
    if (value) {
      parts.push(`S.${key}=${encodeURIComponent(value)}`);
    }
  };

  addExtra('name', fullName || company);
  if (phones[0]) addExtra('phone', phones[0]);
  if (phones[1]) addExtra('secondary_phone', phones[1]);
  if (phones[2]) addExtra('tertiary_phone', phones[2]);
  if (emails[0]) addExtra('email', emails[0]);
  if (emails[1]) addExtra('secondary_email', emails[1]);
  if (emails[2]) addExtra('tertiary_email', emails[2]);
  addExtra('company', company);
  addExtra('job_title', jobTitle);
  addExtra('postal', address);
  addExtra('notes', noteLines.join('\n'));

  return `intent://#Intent;${parts.join(';')};end;`;
}

export async function shareVCardViaSheet(card: ContactCardData): Promise<boolean> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }
  try {
    const vcfContent = generateVCard3(card);
    const displayName = getDisplayName(card, 'contact');
    const safeName = displayName.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_').slice(0, 50) || 'contact';
    const file = new File([vcfContent], `${safeName}.vcf`, { type: 'text/vcard' });
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: displayName,
        files: [file],
      });
      return true;
    }
  } catch {
    // User cancelled or unsupported
  }
  return false;
}

/**
 * Builds an inline server vCard URL for iOS Safari so tapping it opens the
 * native iOS Contact Card Preview Sheet ("Create New Contact") without saving
 * a file to Downloads.
 */
export function buildServerVCardUrl(card: ContactCardData): string {
  const params = new URLSearchParams();
  if (card.firstName.trim()) params.set('firstName', card.firstName.trim());
  if (card.lastName.trim()) params.set('lastName', card.lastName.trim());
  if (card.company.trim()) params.set('company', card.company.trim());
  if (card.jobTitle.trim()) params.set('jobTitle', card.jobTitle.trim());
  card.phones
    .map((p) => normalizeDigitsClient(p).trim())
    .filter((p) => p.replace(/\D/g, '').length > 0)
    .forEach((p) => params.append('phone', p));
  card.emails
    .map((e) => e.trim())
    .filter(Boolean)
    .forEach((e) => params.append('email', e));
  if (card.website.trim()) params.set('website', card.website.trim());
  if (card.address.trim()) params.set('address', card.address.trim());
  if (card.notes.trim()) params.set('notes', card.notes.trim());
  return `/api/vcard?${params.toString()}`;
}

function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n/g, '\\n')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function generateVCard3(card: ContactCardData): string {
  const first = card.firstName.trim();
  const last = card.lastName.trim();
  const company = card.company.trim();
  const title = card.jobTitle.trim();
  const fullName = [first, last].filter(Boolean).join(' ') || company || 'Contact';

  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N;CHARSET=UTF-8:${escapeVCardValue(last)};${escapeVCardValue(first)};;;`,
    `FN;CHARSET=UTF-8:${escapeVCardValue(fullName)}`,
  ];

  if (company) {
    lines.push(`ORG;CHARSET=UTF-8:${escapeVCardValue(company)}`);
  }

  if (title) {
    lines.push(`TITLE;CHARSET=UTF-8:${escapeVCardValue(title)}`);
  }

  const validPhones = card.phones
    .map((p) => normalizeDigitsClient(p).trim())
    .filter((p) => p.replace(/\D/g, '').length > 0);

  validPhones.forEach((phone, idx) => {
    const type = idx === 0 ? 'CELL,VOICE' : 'WORK,VOICE';
    lines.push(`TEL;TYPE=${type}:${phone}`);
  });

  const validEmails = card.emails
    .map((e) => e.trim())
    .filter((e) => e.length > 0);

  validEmails.forEach((email, idx) => {
    const type = idx === 0 ? 'INTERNET,PREF' : 'INTERNET,WORK';
    lines.push(`EMAIL;TYPE=${type}:${email}`);
  });

  const website = card.website.trim();
  if (website) {
    const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
    lines.push(`URL:${url}`);
  }

  const address = card.address.trim();
  if (address) {
    lines.push(`ADR;TYPE=WORK;CHARSET=UTF-8:;;${escapeVCardValue(address)};;;;`);
  }

  const notesParts: string[] = [];
  if (card.notes.trim()) {
    notesParts.push(card.notes.trim());
  }
  if (card.detectedLanguage.trim()) {
    notesParts.push(`Language: ${card.detectedLanguage.trim()}`);
  }
  if (notesParts.length > 0) {
    lines.push(`NOTE;CHARSET=UTF-8:${escapeVCardValue(notesParts.join('\n'))}`);
  }

  lines.push(`REV:${new Date().toISOString()}`);
  lines.push('END:VCARD');

  return `${lines.join('\r\n')}\r\n`;
}

export function downloadVCard(card: ContactCardData): void {
  const vcfContent = generateVCard3(card);
  const blob = new Blob(['\uFEFF', vcfContent], {
    type: 'text/vcard;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);

  const rawName = getDisplayName(card, 'contact')
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 60);
  const fileName = `${rawName || 'contact'}.vcf`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

export function formatContactAsText(card: ContactCardData): string {
  const lines: string[] = [];
  const fullName = [card.firstName.trim(), card.lastName.trim()].filter(Boolean).join(' ');
  if (fullName) lines.push(fullName);
  if (card.jobTitle.trim()) lines.push(card.jobTitle.trim());
  if (card.company.trim()) lines.push(card.company.trim());

  const phones = card.phones.map((p) => normalizeDigitsClient(p).trim()).filter(Boolean);
  if (phones.length) lines.push(`Phone: ${phones.join(', ')}`);

  const emails = card.emails.map((e) => e.trim()).filter(Boolean);
  if (emails.length) lines.push(`Email: ${emails.join(', ')}`);

  if (card.website.trim()) lines.push(`Website: ${card.website.trim()}`);
  if (card.address.trim()) lines.push(`Address: ${card.address.trim()}`);
  if (card.notes.trim()) lines.push(`Notes: ${card.notes.trim()}`);

  return lines.join('\n');
}
