import { Clock, ScanLine } from 'lucide-react';
import type { AppLanguage } from '../types/card';
import type { TranslationStrings } from '../i18n/translations';
import { toBengaliDigits } from '../i18n/translations';

interface MobileBottomBarProps {
  activeTab: 'scan' | 'history';
  onTabChange: (tab: 'scan' | 'history') => void;
  historyCount: number;
  lang: AppLanguage;
  t: TranslationStrings;
}

export function MobileBottomBar({
  activeTab,
  onTabChange,
  historyCount,
  lang,
  t,
}: MobileBottomBarProps) {
  const formattedCount = lang === 'bn' ? toBengaliDigits(historyCount) : String(historyCount);

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed inset-x-4 bottom-3 z-30 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="glass-pill-bar mx-auto grid h-14 max-w-sm grid-cols-2 items-center gap-1.5 rounded-full p-1.5">
        <button
          type="button"
          onClick={() => onTabChange('scan')}
          aria-current={activeTab === 'scan' ? 'page' : undefined}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-full text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
            activeTab === 'scan'
              ? 'bg-white/18 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <ScanLine className="h-4 w-4 shrink-0" />
          <span>{t.navScan}</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('history')}
          aria-current={activeTab === 'history' ? 'page' : undefined}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-full text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
            activeTab === 'history'
              ? 'bg-white/18 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Clock className="h-4 w-4 shrink-0" />
          <span>{t.navHistory}</span>
          {historyCount > 0 && (
            <span className="font-mono-nums text-[11px] text-cyan-200">({formattedCount})</span>
          )}
        </button>
      </div>
    </nav>
  );
}
