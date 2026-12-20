import type { AppLanguage, ScannedCardRecord } from '../types/card';

const HISTORY_KEY = 'universal_card_scanner_history_v1';
const LANGUAGE_KEY = 'universal_card_scanner_lang_v1';
const MAX_HISTORY_ITEMS = 60;

export function loadHistory(): ScannedCardRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ScannedCardRecord =>
        Boolean(item && typeof item.id === 'string' && item.data && typeof item.data === 'object')
    );
  } catch {
    return [];
  }
}

export function persistHistory(records: ScannedCardRecord[]): ScannedCardRecord[] {
  const trimmed = records.slice(0, MAX_HISTORY_ITEMS);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
    return trimmed;
  } catch {
    // Quota exceeded: strip oldest thumbnails first and retry gracefully
    const slimmed = trimmed.map((rec, index) =>
      index > 10 ? { ...rec, thumbnailDataUrl: '' } : rec
    );
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(slimmed));
      return slimmed;
    } catch {
      const bare = trimmed.slice(0, 20).map((rec) => ({ ...rec, thumbnailDataUrl: '' }));
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(bare));
      } catch {
        // Ignore storage errors in restricted private browsing modes
      }
      return bare;
    }
  }
}

export function loadLanguagePreference(): AppLanguage {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === 'bn' || saved === 'en') return saved;
  } catch {
    // Ignore storage read issues
  }
  return 'en';
}

export function saveLanguagePreference(lang: AppLanguage): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    // Ignore storage write issues
  }
}
