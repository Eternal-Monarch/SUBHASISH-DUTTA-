import { Clock, ScanLine } from 'lucide-react';
import type { AppLanguage } from '../types/card';
import type { TranslationStrings } from '../i18n/translations';
import { toBengaliDigits } from '../i18n/translations';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  lang: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  activeTab: 'scan' | 'history';
  onTabChange: (tab: 'scan' | 'history') => void;
  historyCount: number;
  t: TranslationStrings;
}

export function TopBar({
  lang,
  onLanguageChange,
  activeTab,
  onTabChange,
  historyCount,
  t,
}: TopBarProps) {
  const formattedCount = lang === 'bn' ? toBengaliDigits(historyCount) : String(historyCount);

  return (
    <header className="sticky top-0 z-30 w-full px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="glass-pill-bar mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full px-3.5 sm:px-5">
        {/* Brand wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('scan')}
          className="flex min-h-[44px] items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 rounded-full pr-2 shrink-0"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/30 via-blue-500/30 to-violet-500/35 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
          >
            <ScanLine className="h-4 w-4 text-cyan-200" strokeWidth={2.2} />
          </span>
          <span className="text-[15px] sm:text-base font-semibold tracking-tight text-white whitespace-nowrap truncate max-w-[175px] sm:max-w-none">
            {t.appName}
          </span>
        </button>

        {/* Desktop navigation segmented switcher */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 rounded-full bg-white/[0.06] p-1 border border-white/12"
        >
          <button
            type="button"
            onClick={() => onTabChange('scan')}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'scan'
                ? 'bg-white/18 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <ScanLine className="h-4 w-4" />
            <span>{t.navScan}</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-white/18 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{t.navHistory}</span>
            {historyCount > 0 && (
              <span className="font-mono-nums text-xs text-cyan-200/90">({formattedCount})</span>
            )}
          </button>
        </nav>

        {/* Right controls: Optional PWA Install + Liquid Glass Bilingual Toggle Pill */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton t={t} />
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center rounded-full bg-white/[0.07] p-1 border border-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] shrink-0"
          >
          <button
            type="button"
            onClick={() => onLanguageChange('bn')}
            aria-pressed={lang === 'bn'}
            className={`min-h-[34px] rounded-full px-3 text-xs sm:text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
              lang === 'bn'
                ? 'bg-gradient-to-r from-cyan-400/85 to-indigo-500/85 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_12px_rgba(34,211,238,0.28)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            aria-pressed={lang === 'en'}
            className={`min-h-[34px] rounded-full px-3 text-xs sm:text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
              lang === 'en'
                ? 'bg-gradient-to-r from-cyan-400/85 to-indigo-500/85 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_12px_rgba(34,211,238,0.28)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>
        </div>
      </div>
    </header>
  );
}
