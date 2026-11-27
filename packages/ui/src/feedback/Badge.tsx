/** @jsxRuntime automatic */
import type { HTMLAttributes } from 'react';
export function Badge({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={`inline-flex items-center rounded-full bg-admin-muted px-2.5 py-1 text-xs font-semibold text-admin-secondary ${className}`} />;
}