import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { TranslationStrings } from '../i18n/translations';

interface OfflineBannerProps {
  t: TranslationStrings;
}

export function OfflineBanner({ t }: OfflineBannerProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 inset-x-4 z-40 flex justify-center pointer-events-none"
    >
      <div className="glass-pill-bar pointer-events-auto flex items-center gap-2 rounded-full border-amber-300/35 px-4 py-2 text-xs font-medium text-amber-100">
        <WifiOff className="h-3.5 w-3.5 text-amber-300 shrink-0" />
        <span>{t.offlineNotice}</span>
      </div>
    </div>
  );
}
