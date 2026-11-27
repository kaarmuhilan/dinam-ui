/** @jsxRuntime automatic */
import type { HTMLAttributes } from 'react';
export function Card({ className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return <section {...props} className={`rounded-2xl border border-admin-border bg-admin-surface shadow-[0_10px_30px_rgba(62,56,46,0.04)] ${className}`} />;
}