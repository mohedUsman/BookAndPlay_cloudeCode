import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <div className="text-center py-16 px-6 rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/40 dark:backdrop-blur">
      {icon && (
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:ring-1 dark:ring-emerald-500/30 dark:text-emerald-300 mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
      {message && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
