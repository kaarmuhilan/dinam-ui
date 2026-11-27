/** @jsxRuntime automatic */
import type { HTMLAttributes } from 'react';
export function FilterBar({ className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return <section {...props} className={`rounded-2xl border border-admin-border bg-admin-surface p-3 shadow-sm sm:p-4 ${className}`} />;
}