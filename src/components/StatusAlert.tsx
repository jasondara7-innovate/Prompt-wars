import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

interface StatusAlertProps {
  type?: 'error' | 'success' | 'info';
  message: string;
  onDismiss?: () => void;
}

export function StatusAlert({ type = 'error', message, onDismiss }: StatusAlertProps) {
  const styles =
    type === 'error'
      ? 'bg-rose-950/60 border-rose-500/40 text-rose-200'
      : type === 'success'
        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
        : 'bg-indigo-950/60 border-indigo-500/40 text-indigo-200';

  const Icon = type === 'error' ? AlertCircle : type === 'success' ? CheckCircle2 : Info;

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${styles}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="h-4 w-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="rounded-md p-1 opacity-75 hover:opacity-100 transition-opacity"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
