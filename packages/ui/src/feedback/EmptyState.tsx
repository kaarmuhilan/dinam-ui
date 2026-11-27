/** @jsxRuntime automatic */
import type { ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-admin-border-strong bg-admin-surface px-5 py-10 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-admin-muted text-admin-primary"><Icon className="h-5 w-5" /></span>
      <h2 className="mt-3 font-semibold text-admin-text">{title}</h2>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-admin-subtle">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}