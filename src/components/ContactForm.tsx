import {
  BookmarkPlus,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type { ContactCardData } from '../types/card';
import type { TranslationStrings } from '../i18n/translations';
import {
  buildAndroidContactIntent,
  buildServerVCardUrl,
  buildWhatsAppHref,
  detectDevicePlatform,
  formatDialablePhone,
  hasSavableContactInfo,
  isIOSChrome,
  normalizeDigitsClient,
  shareVCardViaSheet,
} from '../utils/vcard';

interface ContactFormProps {
  data: ContactCardData;
  isScanning: boolean;
  editingRecordId: string | null;
  copiedRecently: boolean;
  onChange: (next: ContactCardData) => void;
  onSaveVcf: () => void;
  onNativeContactOpen: () => void;
  onSaveHistory: () => void;
  onCopyAll: () => void;
  t: TranslationStrings;
}

export function ContactForm({
  data,
  isScanning,
  editingRecordId,
  copiedRecently,
  onChange,
  onSaveVcf,
  onNativeContactOpen,
  onSaveHistory,
  onCopyAll,
  t,
}: ContactFormProps) {
  const platform = detectDevicePlatform();
  const phones = data.phones.length > 0 ? data.phones : [''];
  const emails = data.emails.length > 0 ? data.emails : [''];

  const primaryPhone = phones.map((p) => p.trim()).find((p) => p.replace(/\D/g, '').length >= 3) ?? '';
  const dialablePhone = primaryPhone ? formatDialablePhone(primaryPhone) : '';
  const whatsappHref = primaryPhone ? buildWhatsAppHref(primaryPhone) : '';
  const primaryEmail = emails.map((e) => e.trim()).find((e) => e.includes('@')) ?? '';
  const canSave = hasSavableContactInfo(data);

  const updateField = <K extends keyof ContactCardData>(key: K, value: ContactCardData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updatePhone = (index: number, value: string) => {
    const next = [...phones];
    next[index] = normalizeDigitsClient(value);
    updateField('phones', next);
  };

  const addPhone = () => {
    updateField('phones', [...phones, '']);
  };

  const removePhone = (index: number) => {
    const next = phones.filter((_, i) => i !== index);
    updateField('phones', next.length > 0 ? next : ['']);
  };

  const updateEmail = (index: number, value: string) => {
    const next = [...emails];
    next[index] = value;
    updateField('emails', next);
  };

  const addEmail = () => {
    updateField('emails', [...emails, '']);
  };

  const removeEmail = (index: number) => {
    const next = emails.filter((_, i) => i !== index);
    updateField('emails', next.length > 0 ? next : ['']);
  };

  const normalizedWebsite =
    data.website.trim() && /^https?:\/\//i.test(data.website.trim())
      ? data.website.trim()
      : data.website.trim()
        ? `https://${data.website.trim()}`
        : '';

  if (isScanning) {
    return (
      <section className="glass-surface rounded-[28px] p-5 sm:p-6" aria-busy="true" aria-live="polite">
        <div className="mb-6">
          <h2 className="text-base sm:text-lg font-semibold text-white">{t.scanningTitle}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">{t.scanningSubtitle}</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 h-3.5 w-24 rounded-full glass-shimmer-track" />
              <div className="h-12 w-full rounded-2xl glass-shimmer-track" />
            </div>
            <div>
              <div className="mb-2 h-3.5 w-24 rounded-full glass-shimmer-track" />
              <div className="h-12 w-full rounded-2xl glass-shimmer-track" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 h-3.5 w-32 rounded-full glass-shimmer-track" />
              <div className="h-12 w-full rounded-2xl glass-shimmer-track" />
            </div>
            <div>
              <div className="mb-2 h-3.5 w-28 rounded-full glass-shimmer-track" />
              <div className="h-12 w-full rounded-2xl glass-shimmer-track" />
            </div>
          </div>

          <div>
            <div className="mb-2 h-3.5 w-28 rounded-full glass-shimmer-track" />
            <div className="h-12 w-full rounded-2xl glass-shimmer-track" />
          </div>

          <div>
            <div className="mb-2 h-3.5 w-24 rounded-full glass-shimmer-track" />
            <div className="h-12 w-full rounded-2xl glass-shimmer-track" />
          </div>

          <div>
            <div className="mb-2 h-3.5 w-20 rounded-full glass-shimmer-track" />
            <div className="h-20 w-full rounded-2xl glass-shimmer-track" />
          </div>

          <div className="pt-2">
            <div className="h-13 w-full rounded-full glass-shimmer-track" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="glass-surface rounded-[28px] p-5 sm:p-6">
      {/* Header */}
      <div className="mb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
            {t.contactFormTitle}
          </h2>
          {data.detectedLanguage && (
            <span className="text-xs text-slate-300">
              {t.detectedLanguageLabel} · <span className="text-cyan-200 font-medium">{data.detectedLanguage}</span>
            </span>
          )}
        </div>
        <p className="mt-1 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
          {canSave ? t.contactFormSubtitle : t.readyEmptySubtitle}
        </p>
      </div>

      {/* Quick Actions Strip */}
      <div className="mb-6">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {dialablePhone ? (
            <a
              href={`tel:${dialablePhone}`}
              className="glass-btn-secondary flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap"
            >
              <Phone className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>{t.actionCall}</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="glass-btn-secondary flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap opacity-40 cursor-not-allowed"
            >
              <Phone className="h-4 w-4 shrink-0" />
              <span>{t.actionCall}</span>
            </button>
          )}

          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn-secondary flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>{t.actionWhatsApp}</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="glass-btn-secondary flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap opacity-40 cursor-not-allowed"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>{t.actionWhatsApp}</span>
            </button>
          )}

          {primaryEmail ? (
            <a
              href={`mailto:${primaryEmail}`}
              className="glass-btn-secondary flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap"
            >
              <Mail className="h-4 w-4 text-violet-300 shrink-0" />
              <span>{t.actionEmail}</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="glass-btn-secondary flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap opacity-40 cursor-not-allowed"
            >
              <Mail className="h-4 w-4 shrink-0" />
              <span>{t.actionEmail}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!canSave}
            onClick={onCopyAll}
            className="glass-btn-secondary flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copiedRecently ? (
              <Check className="h-4 w-4 text-emerald-300 shrink-0" />
            ) : (
              <Copy className="h-4 w-4 text-sky-300 shrink-0" />
            )}
            <span>{t.actionCopyAll}</span>
          </button>
        </div>
      </div>

      {/* Editable Glass Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (platform === 'desktop') {
            onSaveVcf();
          }
        }}
        className="space-y-4"
      >
        {/* First & Last Name */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="field-first-name" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.firstName}
            </label>
            <input
              id="field-first-name"
              type="text"
              value={data.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
              placeholder={t.firstNamePlaceholder}
              className="glass-input min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="field-last-name" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.lastName}
            </label>
            <input
              id="field-last-name"
              type="text"
              value={data.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
              placeholder={t.lastNamePlaceholder}
              className="glass-input min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Company & Job Title */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="field-company" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.company}
            </label>
            <input
              id="field-company"
              type="text"
              value={data.company}
              onChange={(e) => updateField('company', e.target.value)}
              placeholder={t.companyPlaceholder}
              className="glass-input min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="field-job-title" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.jobTitle}
            </label>
            <input
              id="field-job-title"
              type="text"
              value={data.jobTitle}
              onChange={(e) => updateField('jobTitle', e.target.value)}
              placeholder={t.jobTitlePlaceholder}
              className="glass-input min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Phones (dynamic list) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-300">{t.phones}</label>
            <button
              type="button"
              onClick={addPhone}
              className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.addPhone}</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {phones.map((phone, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => updatePhone(idx, e.target.value)}
                  placeholder={t.phonePlaceholder}
                  aria-label={`${t.phones} ${idx + 1}`}
                  className="glass-input font-mono-nums min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm"
                />
                {phones.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePhone(idx)}
                    aria-label={t.removeFieldAria}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-white/14 bg-white/[0.05] text-slate-300 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {phones.filter((p) => p.trim()).length > 1 && (
            <p className="mt-1.5 text-[11px] text-slate-400">{t.choosePhoneHint}</p>
          )}
        </div>

        {/* Emails (dynamic list) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-300">{t.emails}</label>
            <button
              type="button"
              onClick={addEmail}
              className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.addEmail}</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {emails.map((email, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => updateEmail(idx, e.target.value)}
                  placeholder={t.emailPlaceholder}
                  aria-label={`${t.emails} ${idx + 1}`}
                  className="glass-input min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm"
                />
                {emails.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEmail(idx)}
                    aria-label={t.removeFieldAria}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-white/14 bg-white/[0.05] text-slate-300 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Website */}
        <div>
          <label htmlFor="field-website" className="mb-1.5 block text-xs font-medium text-slate-300">
            {t.website}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="field-website"
              type="url"
              value={data.website}
              onChange={(e) => updateField('website', e.target.value)}
              placeholder={t.websitePlaceholder}
              className="glass-input min-h-[46px] w-full rounded-2xl px-4 py-2.5 text-sm"
            />
            {normalizedWebsite && (
              <a
                href={normalizedWebsite}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.website}
                className="flex min-h-[46px] min-w-[46px] shrink-0 items-center justify-center rounded-2xl border border-white/16 bg-white/[0.06] text-cyan-200 hover:bg-white/[0.12] transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Address */}
        <div>
          <label htmlFor="field-address" className="mb-1.5 block text-xs font-medium text-slate-300">
            {t.address}
          </label>
          <textarea
            id="field-address"
            rows={2}
            value={data.address}
            onChange={(e) => updateField('address', e.target.value)}
            placeholder={t.addressPlaceholder}
            className="glass-input w-full resize-y rounded-2xl px-4 py-3 text-sm leading-relaxed"
          />
        </div>

        {/* Notes & Alternate Script */}
        <div>
          <label htmlFor="field-notes" className="mb-1.5 block text-xs font-medium text-slate-300">
            {t.notes}
          </label>
          <textarea
            id="field-notes"
            rows={3}
            value={data.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder={t.notesPlaceholder}
            className="glass-input w-full resize-y rounded-2xl px-4 py-3 text-sm leading-relaxed"
          />
        </div>

        {/* Primary & Secondary Save CTAs */}
        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          {canSave && platform === 'android' ? (
            <a
              href={buildAndroidContactIntent(data)}
              target="_top"
              onClick={onNativeContactOpen}
              className="glass-btn-primary flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <UserPlus className="h-4.5 w-4.5 shrink-0" />
              <span>{t.saveToContacts}</span>
            </a>
          ) : canSave && platform === 'ios' && isIOSChrome() ? (
            <button
              type="button"
              onClick={async () => {
                onNativeContactOpen();
                const shared = await shareVCardViaSheet(data);
                if (!shared) {
                  window.location.href = buildServerVCardUrl(data);
                }
              }}
              className="glass-btn-primary flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <UserPlus className="h-4.5 w-4.5 shrink-0" />
              <span>{t.saveToContacts}</span>
            </button>
          ) : canSave && platform === 'ios' ? (
            <a
              href={buildServerVCardUrl(data)}
              target="_top"
              onClick={onNativeContactOpen}
              className="glass-btn-primary flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <UserPlus className="h-4.5 w-4.5 shrink-0" />
              <span>{t.saveToContacts}</span>
            </a>
          ) : (
            <button
              type="submit"
              disabled={!canSave}
              className="glass-btn-primary flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <UserPlus className="h-4.5 w-4.5 shrink-0" />
              <span>{t.saveToContacts}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!canSave}
            onClick={onSaveHistory}
            className="glass-btn-secondary flex min-h-[52px] items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <BookmarkPlus className="h-4.5 w-4.5 shrink-0" />
            <span>{editingRecordId ? t.updateHistory : t.saveToHistory}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
