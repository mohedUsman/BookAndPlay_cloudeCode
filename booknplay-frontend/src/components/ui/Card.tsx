import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
}

export function Card({ children, className = '', hoverable = false }: CardProps) {
  return (
    <div
      className={`bg-white dark:bg-slate-900/70 dark:backdrop-blur rounded-2xl shadow-sm dark:shadow-xl dark:shadow-black/30 ring-1 ring-slate-200 dark:ring-slate-800 transition-colors ${
        hoverable
          ? 'transition hover:shadow-lg dark:hover:shadow-emerald-500/10 dark:hover:ring-slate-700 hover:-translate-y-0.5'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
