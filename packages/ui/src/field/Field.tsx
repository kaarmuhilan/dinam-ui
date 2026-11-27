/** @jsxRuntime automatic */
import type { ReactNode } from 'react';
export const fieldClass = 'mt-1 min-h-11 w-full rounded-xl border border-admin-control bg-admin-surface px-3 text-sm text-admin-text outline-none transition placeholder:text-admin-subtle focus:border-admin-focus focus:ring-2 focus:ring-admin-focus/20 disabled:bg-admin-muted disabled:text-admin-subtle';

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold text-admin-secondary">
      {label}
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-[rgb(var(--admin-danger-text))]">{error}</span> : hint ? <span className="mt-1 block text-xs font-normal text-admin-subtle">{hint}</span> : null}
    </label>
  );
}