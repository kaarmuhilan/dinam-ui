/** @jsxRuntime automatic */
import type { ButtonHTMLAttributes } from 'react';
export function IconButton({
  label,
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      {...props}
      data-press="ui-icon-press"
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-admin-border bg-admin-surface text-admin-secondary outline-none transition hover:border-admin-primary/40 hover:bg-admin-muted hover:text-admin-text focus-visible:ring-2 focus-visible:ring-admin-focus disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}