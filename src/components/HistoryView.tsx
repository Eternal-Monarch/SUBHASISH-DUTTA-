import { useMemo, useState } from 'react';
import {
  Contact,
  PencilLine,
  Phone,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type { AppLanguage, ScannedCardRecord } from '../types/card';
import type { TranslationStrings } from '../i18n/translations';
import {
  buildAndroidContactIntent,
  buildServerVCardUrl,
  detectDevicePlatform,
  getDisplayName,
} from '../utils/vcard';

interface HistoryViewProps {
  records: ScannedCardRecord[];
  lang: AppLanguage;
  onSelectRecord: (record: ScannedCardRecord) => void;
  onExportRecord: (record: ScannedCardRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onStartNewScan: () => void;
  t: TranslationStrings;
}

function formatDate(iso: string, lang: AppLanguage): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

export function HistoryView({
  records,
  lang,
  onSelectRecord,
  onExportRecord,
  onDeleteRecord,
  onClearAll,
  onStartNewScan,
  t,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const platform = detectDevicePlatform();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(({ data }) => {
      const haystack = [
        data.firstName,
        data.lastName,
        data.company,
        data.jobTitle,
        data.website,
        data.address,
        data.notes,
        data.detectedLanguage,
        ...data.phones,
        ...data.emails,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [records, query]);

  return (
    <section className="glass-surface rounded-[28px] p-5 sm:p-7">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              {t.historyTitle}
            </h2>
            {records.length > 0 && (
              <span className="text-xs sm:text-sm text-cyan-200/90 font-medium">
                {t.historySavedCount(records.length)}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            {t.historySubtitle}
          </p>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="glass-btn-secondary self-start sm:self-auto flex min-h-[40px] items-center gap-2 rounded-full px-4 text-xs font-medium text-rose-200 hover:border-rose-400/40 hover:bg-rose-500/15 whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.historyClearAll}</span>
          </button>
        )}
      </div>

      {/* Search bar */}
      {records.length > 0 && (
        <div className="relative mt-5">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.historySearchPlaceholder}
            aria-label={t.historySearchPlaceholder}
            className="glass-input min-h-[48px] w-full rounded-full pr-11 pl-11 text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Empty states */}
      {records.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-[22px] border border-dashed border-white/16 bg-white/[0.025] px-6 py-14 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.07] border border-white/18">
            <Contact className="h-6 w-6 text-cyan-200" strokeWidth={1.8} />
          </div>
          <h3 className="text-base font-semibold text-white">{t.historyEmptyTitle}</h3>
          <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-slate-300 leading-relaxed">
            {t.historyEmptySubtitle}
          </p>
          <button
            type="button"
            onClick={onStartNewScan}
            className="glass-btn-primary mt-6 min-h-[46px] rounded-full px-6 text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            {t.navScan}
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-[22px] border border-white/12 bg-white/[0.025] px-6 py-12 text-center">
          <h3 className="text-base font-semibold text-white">{t.historyNoMatchesTitle}</h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">{t.historyNoMatchesSubtitle}</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((record) => {
            const displayName = getDisplayName(record.data, t.unnamedContact);
            const subtitle = [record.data.jobTitle, record.data.company]
              .map((s) => s.trim())
              .filter(Boolean)
              .join(' · ');
            const primaryPhone = record.data.phones.find((p) => p.trim().length > 0) ?? '';

            return (
              <article
                key={record.id}
                className="group flex flex-col justify-between gap-4 rounded-[22px] border border-white/15 bg-white/[0.045] p-4 transition-all duration-150 hover:border-white/28 hover:bg-white/[0.07]"
              >
                <div className="flex items-start gap-3.5">
                  {/* Thumbnail preview or styled fallback */}
                  <button
                    type="button"
                    onClick={() => onSelectRecord(record)}
                    className="relative h-18 w-26 shrink-0 overflow-hidden rounded-2xl border border-white/18 bg-gradient-to-br from-indigo-950/90 via-slate-900 to-cyan-950/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
                    aria-label={`${t.historyOpenEdit}: ${displayName}`}
                  >
                    {record.thumbnailDataUrl ? (
                      <img
                        src={record.thumbnailDataUrl}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Contact className="h-6 w-6 text-cyan-200/75" strokeWidth={1.7} />
                      </div>
                    )}
                  </button>

                  {/* Contact metadata */}
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onSelectRecord(record)}
                      className="block max-w-full text-left text-[15px] font-semibold text-white hover:text-cyan-200 transition-colors truncate cursor-pointer"
                    >
                      {displayName}
                    </button>

                    {subtitle && (
                      <p className="mt-0.5 text-xs sm:text-[13px] text-slate-300 truncate">
                        {subtitle}
                      </p>
                    )}

                    {primaryPhone && (
                      <p className="mt-1.5 flex items-center gap-1.5 font-mono-nums text-xs text-cyan-200/95 truncate">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-cyan-300/80" />
                        <span className="truncate">{primaryPhone}</span>
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400">
                      {record.data.detectedLanguage && (
                        <>
                          <span>{record.data.detectedLanguage}</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{formatDate(record.scannedAt, lang)}</span>
                    </div>
                  </div>
                </div>

                {/* Action row */}
                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <div className="flex items-center gap-2">
                    {platform === 'android' ? (
                      <a
                        href={buildAndroidContactIntent(record.data)}
                        target="_top"
                        className="glass-btn-primary flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap"
                      >
                        <UserPlus className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.historyExportVcf}</span>
                      </a>
                    ) : platform === 'ios' ? (
                      <a
                        href={buildServerVCardUrl(record.data)}
                        target="_top"
                        className="glass-btn-primary flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap"
                      >
                        <UserPlus className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.historyExportVcf}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onExportRecord(record)}
                        className="glass-btn-primary flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.historyExportVcf}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectRecord(record)}
                      className="glass-btn-secondary flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium whitespace-nowrap cursor-pointer"
                    >
                      <PencilLine className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.historyOpenEdit}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteRecord(record.id)}
                    aria-label={`${t.historyDelete} ${displayName}`}
                    className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-slate-300 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
