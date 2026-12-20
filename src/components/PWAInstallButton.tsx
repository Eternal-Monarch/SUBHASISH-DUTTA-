import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { TranslationStrings } from '../i18n/translations';

interface PWAInstallButtonProps {
  t: TranslationStrings;
}

export function PWAInstallButton({ t }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="glass-btn-secondary flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-cyan-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
      >
        <Download className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
        <span>{t.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="glass-btn-secondary flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-cyan-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          <Download className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
          <span>{t.installApp}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          >
            <div className="glass-surface w-full max-w-sm rounded-[28px] p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 id="ios-install-title" className="text-base font-semibold text-white">
                  {t.installIosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.close}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ol className="mt-4 space-y-3 text-sm text-slate-200 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-nums text-cyan-300 font-semibold">1.</span>
                  <span className="flex items-center gap-1.5 flex-wrap">
                    <Share className="inline h-4 w-4 text-cyan-300 shrink-0" />
                    <span>{t.installIosStep1}</span>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-nums text-cyan-300 font-semibold">2.</span>
                  <span>{t.installIosStep2}</span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="glass-btn-primary mt-6 min-h-[44px] w-full rounded-full text-sm font-semibold cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
