/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CardDropzone } from './components/CardDropzone';
import { ContactForm } from './components/ContactForm';
import { GlassToastStack } from './components/GlassToastStack';
import { HistoryView } from './components/HistoryView';
import { MobileBottomBar } from './components/MobileBottomBar';
import { OfflineBanner } from './components/OfflineBanner';
import { TopBar } from './components/TopBar';
import { TRANSLATIONS } from './i18n/translations';
import { EMPTY_CONTACT_DATA } from './types/card';
import type {
  AppLanguage,
  ContactCardData,
  ScannedCardRecord,
  ToastMessage,
  ToastVariant,
} from './types/card';
import { prepareCardImage } from './utils/image';
import type { PreparedCardImage } from './utils/image';
import {
  loadHistory,
  loadLanguagePreference,
  persistHistory,
  saveLanguagePreference,
} from './utils/storage';
import {
  downloadVCard,
  formatContactAsText,
  hasSavableContactInfo,
} from './utils/vcard';

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeFormPayload(data: ContactCardData): ContactCardData {
  const phones = data.phones.map((p) => p.trim()).filter(Boolean);
  const emails = data.emails.map((e) => e.trim()).filter(Boolean);
  return {
    ...data,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    company: data.company.trim(),
    jobTitle: data.jobTitle.trim(),
    phones: phones.length > 0 ? phones : [''],
    emails: emails.length > 0 ? emails : [''],
    website: data.website.trim(),
    address: data.address.trim(),
    notes: data.notes.trim(),
    detectedLanguage: data.detectedLanguage.trim(),
  };
}

export default function App() {
  const [lang, setLang] = useState<AppLanguage>(() => loadLanguagePreference());
  const [activeTab, setActiveTab] = useState<'scan' | 'history'>('scan');
  const [historyExpandedInline, setHistoryExpandedInline] = useState(false);

  const [preparedImage, setPreparedImage] = useState<PreparedCardImage | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [contactData, setContactData] = useState<ContactCardData>(EMPTY_CONTACT_DATA);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [copiedRecently, setCopiedRecently] = useState(false);
  const [history, setHistory] = useState<ScannedCardRecord[]>(() => loadHistory());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    saveLanguagePreference(lang);
  }, [lang]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, variant: ToastVariant = 'info') => {
      const id = createId();
      setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  const runGeminiScan = useCallback(
    async (prepared: PreparedCardImage) => {
      setIsScanning(true);
      try {
        const response = await fetch('/api/scan-card', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: prepared.scanBase64,
            mimeType: prepared.scanMimeType,
          }),
        });

        const payload = (await response.json().catch(() => ({}))) as {
          card?: ContactCardData;
          error?: string;
        };

        if (!response.ok || !payload.card) {
          throw new Error(payload.error || t.toastScanError);
        }

        const extracted = normalizeFormPayload(payload.card);
        setContactData(extracted);

        // Auto-save scanned card to local history if it contains usable contact info
        if (hasSavableContactInfo(extracted)) {
          const newRecord: ScannedCardRecord = {
            id: createId(),
            scannedAt: new Date().toISOString(),
            thumbnailDataUrl: prepared.thumbnailDataUrl,
            data: extracted,
          };
          setEditingRecordId(newRecord.id);
          setHistory((prev) => persistHistory([newRecord, ...prev]));
        } else {
          setEditingRecordId(null);
        }

        pushToast(t.toastScanSuccess, 'success');
      } catch (err) {
        const message = err instanceof Error && err.message ? err.message : t.toastScanError;
        pushToast(message, 'error');
      } finally {
        setIsScanning(false);
      }
    },
    [pushToast, t.toastScanError, t.toastScanSuccess]
  );

  const handleFileSelected = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/') && !/\.(heic|heif|jpg|jpeg|png|webp)$/i.test(file.name)) {
        pushToast(t.toastInvalidFile, 'error');
        return;
      }

      try {
        const prepared = await prepareCardImage(file);
        setPreparedImage(prepared);
        setPreviewUrl(prepared.previewDataUrl);
        setEditingRecordId(null);
        await runGeminiScan(prepared);
      } catch {
        pushToast(t.toastInvalidFile, 'error');
      }
    },
    [pushToast, runGeminiScan, t.toastInvalidFile]
  );

  const handleRescan = useCallback(() => {
    if (!preparedImage || isScanning) return;
    void runGeminiScan(preparedImage);
  }, [preparedImage, isScanning, runGeminiScan]);

  const handleReset = useCallback(() => {
    setPreparedImage(null);
    setPreviewUrl(null);
    setContactData(EMPTY_CONTACT_DATA);
    setEditingRecordId(null);
  }, []);

  const handleSaveHistory = useCallback(() => {
    if (!hasSavableContactInfo(contactData)) {
      pushToast(t.toastEmptyContact, 'error');
      return;
    }

    const cleaned = normalizeFormPayload(contactData);
    setContactData(cleaned);

    if (editingRecordId) {
      setHistory((prev) => {
        const exists = prev.some((r) => r.id === editingRecordId);
        const next = exists
          ? prev.map((r) =>
              r.id === editingRecordId
                ? {
                    ...r,
                    scannedAt: new Date().toISOString(),
                    thumbnailDataUrl: preparedImage?.thumbnailDataUrl || r.thumbnailDataUrl,
                    data: cleaned,
                  }
                : r
            )
          : [
              {
                id: editingRecordId,
                scannedAt: new Date().toISOString(),
                thumbnailDataUrl: preparedImage?.thumbnailDataUrl || '',
                data: cleaned,
              },
              ...prev,
            ];
        return persistHistory(next);
      });
      pushToast(t.toastUpdatedInHistory, 'success');
    } else {
      const record: ScannedCardRecord = {
        id: createId(),
        scannedAt: new Date().toISOString(),
        thumbnailDataUrl: preparedImage?.thumbnailDataUrl || '',
        data: cleaned,
      };
      setEditingRecordId(record.id);
      setHistory((prev) => persistHistory([record, ...prev]));
      pushToast(t.toastSavedToHistory, 'success');
    }
  }, [
    contactData,
    editingRecordId,
    preparedImage,
    pushToast,
    t.toastEmptyContact,
    t.toastSavedToHistory,
    t.toastUpdatedInHistory,
  ]);

  const handleSaveVcf = useCallback(() => {
    if (!hasSavableContactInfo(contactData)) {
      pushToast(t.toastEmptyContact, 'error');
      return;
    }

    const cleaned = normalizeFormPayload(contactData);
    downloadVCard(cleaned);

    // Keep history synchronized when user edits fields then taps Save to Contacts
    if (editingRecordId) {
      setHistory((prev) =>
        persistHistory(
          prev.map((r) => (r.id === editingRecordId ? { ...r, data: cleaned } : r))
        )
      );
    }

    pushToast(t.toastVcfDownloaded, 'success');
  }, [contactData, editingRecordId, pushToast, t.toastEmptyContact, t.toastVcfDownloaded]);

  const handleNativeContactOpen = useCallback(() => {
    const cleaned = normalizeFormPayload(contactData);
    if (editingRecordId) {
      setHistory((prev) =>
        persistHistory(
          prev.map((r) => (r.id === editingRecordId ? { ...r, data: cleaned } : r))
        )
      );
    }
    pushToast(t.toastVcfDownloaded, 'success');
  }, [contactData, editingRecordId, pushToast, t.toastVcfDownloaded]);

  const handleCopyAll = useCallback(async () => {
    const summary = formatContactAsText(contactData);
    if (!summary) {
      pushToast(t.toastEmptyContact, 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedRecently(true);
      pushToast(t.toastCopied, 'success');
      window.setTimeout(() => setCopiedRecently(false), 1800);
    } catch {
      pushToast(t.toastScanError, 'error');
    }
  }, [contactData, pushToast, t.toastCopied, t.toastEmptyContact, t.toastScanError]);

  const handleSelectHistoryRecord = useCallback((record: ScannedCardRecord) => {
    setContactData(normalizeFormPayload(record.data));
    setEditingRecordId(record.id);
    setPreparedImage(null);
    setPreviewUrl(record.thumbnailDataUrl || null);
    setActiveTab('scan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleExportHistoryRecord = useCallback(
    (record: ScannedCardRecord) => {
      downloadVCard(record.data);
      pushToast(t.toastVcfDownloaded, 'success');
    },
    [pushToast, t.toastVcfDownloaded]
  );

  const handleDeleteHistoryRecord = useCallback(
    (id: string) => {
      setHistory((prev) => persistHistory(prev.filter((r) => r.id !== id)));
      if (editingRecordId === id) {
        setEditingRecordId(null);
      }
      pushToast(t.toastDeletedFromHistory, 'info');
    },
    [editingRecordId, pushToast, t.toastDeletedFromHistory]
  );

  const handleClearAllHistory = useCallback(() => {
    setHistory(persistHistory([]));
    setEditingRecordId(null);
    pushToast(t.toastDeletedFromHistory, 'info');
  }, [pushToast, t.toastDeletedFromHistory]);

  return (
    <div className="relative min-h-dvh flex flex-col">
      <AmbientBackdrop />

      <TopBar
        lang={lang}
        onLanguageChange={setLang}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        historyCount={history.length}
        t={t}
      />

      <OfflineBanner t={t} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-8 md:pb-14">
        {activeTab === 'scan' ? (
          <div className="space-y-6 sm:space-y-8">
            {/* Compact Hero Header */}
            <header className="max-w-3xl">
              <h1 className="text-balance text-2xl sm:text-4xl font-bold tracking-tight text-white leading-[1.15]">
                {t.heroTitle}
              </h1>
              <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-300">
                {t.heroSubtitle}
              </p>
            </header>

            {/* Primary 2-Column Studio Workspace on Desktop, Fluid Stack on Mobile */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-22">
                <CardDropzone
                  previewUrl={previewUrl}
                  isScanning={isScanning}
                  detectedLanguage={contactData.detectedLanguage}
                  onFileSelected={handleFileSelected}
                  onRescan={handleRescan}
                  onReset={handleReset}
                  t={t}
                />
              </div>

              <div className="lg:col-span-7">
                <ContactForm
                  data={contactData}
                  isScanning={isScanning}
                  editingRecordId={editingRecordId}
                  copiedRecently={copiedRecently}
                  onChange={setContactData}
                  onSaveVcf={handleSaveVcf}
                  onNativeContactOpen={handleNativeContactOpen}
                  onSaveHistory={handleSaveHistory}
                  onCopyAll={handleCopyAll}
                  t={t}
                />
              </div>
            </div>

            {/* Collapsible Recent History Tray right below Scanner when records exist */}
            {history.length > 0 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setHistoryExpandedInline((prev) => !prev)}
                  aria-expanded={historyExpandedInline}
                  className="glass-btn-secondary flex min-h-[48px] w-full items-center justify-between rounded-[22px] px-5 py-3 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold text-white">
                    <Clock className="h-4.5 w-4.5 text-cyan-300" />
                    <span>{t.historyTitle}</span>
                    <span className="text-xs font-normal text-slate-300">
                      · {t.historySavedCount(history.length)}
                    </span>
                  </span>
                  {historyExpandedInline ? (
                    <ChevronUp className="h-4.5 w-4.5 text-slate-300" />
                  ) : (
                    <ChevronDown className="h-4.5 w-4.5 text-slate-300" />
                  )}
                </button>

                {historyExpandedInline && (
                  <div className="mt-4">
                    <HistoryView
                      records={history}
                      lang={lang}
                      onSelectRecord={handleSelectHistoryRecord}
                      onExportRecord={handleExportHistoryRecord}
                      onDeleteRecord={handleDeleteHistoryRecord}
                      onClearAll={handleClearAllHistory}
                      onStartNewScan={() => setHistoryExpandedInline(false)}
                      t={t}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <HistoryView
            records={history}
            lang={lang}
            onSelectRecord={handleSelectHistoryRecord}
            onExportRecord={handleExportHistoryRecord}
            onDeleteRecord={handleDeleteHistoryRecord}
            onClearAll={handleClearAllHistory}
            onStartNewScan={() => setActiveTab('scan')}
            t={t}
          />
        )}
      </main>

      <MobileBottomBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        historyCount={history.length}
        lang={lang}
        t={t}
      />

      <GlassToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
