import React from 'react';
type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger';
interface BadgeProps { variant?: BadgeVariant; children: React.ReactNode; }
const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-subtle text-ink-secondary border-border',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-rose-50 text-rose-800 border-rose-200',
};
export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${variantClasses[variant]}`}>{children}</span>;
}

