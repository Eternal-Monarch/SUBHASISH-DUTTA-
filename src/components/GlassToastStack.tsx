import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/card';

interface GlassToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function GlassToastStack({ toasts, onDismiss }: GlassToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-20 md:bottom-6 z-50 flex flex-col items-center gap-2"
    >
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          ) : toast.variant === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-cyan-300" />
          );

        const borderAccent =
          toast.variant === 'error'
            ? 'border-rose-300/35'
            : toast.variant === 'success'
              ? 'border-emerald-300/30'
              : 'border-cyan-300/30';

        return (
          <div
            key={toast.id}
            role="status"
            className={`toast-enter glass-pill-bar pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full px-4 py-2.5 text-xs sm:text-[13px] font-medium text-white ${borderAccent}`}
          >
            {icon}
            <span className="leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-300 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
