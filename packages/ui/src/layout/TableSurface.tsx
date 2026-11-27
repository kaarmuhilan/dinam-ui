/** @jsxRuntime automatic */
import type { HTMLAttributes } from 'react';
export function TableSurface({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`overflow-x-auto rounded-2xl border border-admin-border bg-admin-surface shadow-sm ${className}`} />;
}