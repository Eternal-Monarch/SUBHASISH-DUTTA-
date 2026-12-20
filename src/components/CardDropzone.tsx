import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { Camera, ImagePlus, RefreshCw, RotateCcw, UploadCloud } from 'lucide-react';
import type { TranslationStrings } from '../i18n/translations';

interface CardDropzoneProps {
  previewUrl: string | null;
  isScanning: boolean;
  detectedLanguage: string;
  onFileSelected: (file: File) => void;
  onRescan: () => void;
  onReset: () => void;
  t: TranslationStrings;
}

export function CardDropzone({
  previewUrl,
  isScanning,
  detectedLanguage,
  onFileSelected,
  onRescan,
  onReset,
  t,
}: CardDropzoneProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <section className="glass-surface flex flex-col rounded-[28px] p-5 sm:p-6">
      {/* Hidden native inputs for mobile camera capture & gallery upload */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
        aria-label={t.captureCamera}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
        aria-label={t.uploadGallery}
      />

      {/* Section header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
          {t.cardPreviewTitle}
        </h2>
        {detectedLanguage && !isScanning && (
          <p className="text-xs sm:text-[13px] text-cyan-200/90 truncate max-w-[60%]">
            <span className="text-slate-400">{t.detectedLanguageLabel}</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span>
            <span className="font-medium text-cyan-100">{detectedLanguage}</span>
          </p>
        )}
      </div>

      {/* Interactive Drag & Drop / Live Glass Preview Frame */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex min-h-[250px] sm:min-h-[300px] flex-col items-center justify-center overflow-hidden rounded-[20px] border transition-all duration-200 ${
          isDragging
            ? 'border-cyan-300/80 bg-cyan-400/12 shadow-[inset_0_0_32px_rgba(34,211,238,0.18)]'
            : previewUrl
              ? 'border-white/20 bg-slate-950/60'
              : 'border-dashed border-white/22 bg-white/[0.03] hover:border-white/35 hover:bg-white/[0.05]'
        }`}
      >
        {/* Subtle optical corner alignment brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 rounded-tl-lg border-t-2 border-l-2 border-white/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 right-3.5 h-5 w-5 rounded-tr-lg border-t-2 border-r-2 border-white/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3.5 left-3.5 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-white/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3.5 right-3.5 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-white/35"
        />

        {previewUrl ? (
          <div className="relative flex h-full w-full items-center justify-center p-3 sm:p-4">
            <img
              src={previewUrl}
              alt={t.cardPreviewTitle}
              referrerPolicy="no-referrer"
              className={`max-h-[320px] w-full rounded-2xl object-contain shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-opacity duration-200 ${
                isScanning ? 'opacity-65' : 'opacity-100'
              }`}
            />

            {/* Liquid glass scanning beam & frosted shimmer wave overlay */}
            {isScanning && (
              <div className="pointer-events-none absolute inset-3 sm:inset-4 overflow-hidden rounded-2xl border border-cyan-300/40 bg-slate-950/35 backdrop-blur-[3px]">
                <div className="glass-shimmer-track absolute inset-0 opacity-60" />
                <div
                  className="scan-beam absolute inset-x-0 top-0 h-16"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(56, 189, 248, 0) 0%, rgba(56, 189, 248, 0.35) 82%, rgba(186, 230, 253, 0.92) 100%)',
                  }}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                  <div className="glass-pill-bar rounded-2xl px-5 py-3.5">
                    <p className="text-sm font-semibold text-white">{t.scanningTitle}</p>
                    <p className="mt-0.5 text-xs text-slate-300">{t.scanningSubtitle}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.08] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
              <UploadCloud className="h-6 w-6 text-cyan-200" strokeWidth={1.8} />
            </div>
            <p className="text-base font-semibold text-white">
              {isDragging ? t.dropzoneActive : t.dropzoneTitle}
            </p>
            <p className="mt-1.5 max-w-xs text-xs sm:text-[13px] leading-relaxed text-slate-300">
              {t.dropzoneHint}
            </p>
          </div>
        )}
      </div>

      {/* Primary Capture & Upload Controls */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={isScanning}
          onClick={() => cameraInputRef.current?.click()}
          className="glass-btn-primary flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <Camera className="h-4.5 w-4.5 shrink-0" />
          <span>{t.captureCamera}</span>
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={() => galleryInputRef.current?.click()}
          className="glass-btn-secondary flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <ImagePlus className="h-4.5 w-4.5 shrink-0" />
          <span>{t.uploadGallery}</span>
        </button>
      </div>

      {/* Secondary controls when a card image is active */}
      {previewUrl && (
        <div className="mt-3 flex items-center justify-between gap-2 pt-3 border-t border-white/10">
          <button
            type="button"
            disabled={isScanning}
            onClick={onRescan}
            className="flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-xs sm:text-[13px] font-medium text-cyan-200 hover:bg-white/[0.08] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{t.rescanCard}</span>
          </button>

          <button
            type="button"
            disabled={isScanning}
            onClick={onReset}
            className="flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-xs sm:text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.newScan}</span>
          </button>
        </div>
      )}

      {/* Quiet unboxed script coverage note */}
      <p className="mt-4 text-xs leading-relaxed text-slate-400">
        {t.supportedScriptsNote}
      </p>
    </section>
  );
}
