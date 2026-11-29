/** @jsxRuntime automatic */
import type { HTMLAttributes, ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
export function Banner({
  tone = 'danger',
  as: Container = 'div',
  className = '',
  contentClassName = '',
  title,
  onDismiss,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  tone?: 'danger' | 'success' | 'warning' | 'info';
  as?: 'div' | 'span';
  title?: ReactNode;
  contentClassName?: string;
  onDismiss?: () => void;
}) {
  const { surface, icon, Icon } = {
    danger: { surface: 'border-[rgb(var(--admin-danger-border))] bg-[rgb(var(--admin-danger-surface))] text-[rgb(var(--admin-danger-text))]', icon: 'text-[rgb(var(--admin-danger-text))]', Icon: AlertCircle },
    success: { surface: 'border-[rgb(var(--admin-success-border))] bg-[rgb(var(--admin-success-surface))] text-[rgb(var(--admin-success-text))]', icon: 'text-[rgb(var(--admin-success-action))]', Icon: CheckCircle2 },
    warning: { surface: 'border-[rgb(var(--admin-warning-border))] bg-[rgb(var(--admin-warning-surface))] text-[rgb(var(--admin-warning-text))]', icon: 'text-[var(--warning-dot)]', Icon: AlertTriangle },
    info: { surface: 'border-[rgb(var(--admin-info-border))] bg-[rgb(var(--admin-info-surface))] text-[rgb(var(--admin-info-text))]', icon: 'text-[rgb(var(--admin-info-text))]', Icon: Info },
  }[tone];
  const Content = Container === 'span' ? 'span' : 'div';
  return (
    <Container
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      {...props}
      className={`flex items-start gap-3 rounded-[14px] border p-4 text-sm leading-6 ${surface} ${className}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${icon}`} aria-hidden="true" />
      <Content className="block min-w-0 flex-1 [overflow-wrap:anywhere]">
        {title && <span className="mb-1 block font-semibold">{title}</span>}
        <Content className={`block ${contentClassName}`}>{children}</Content>
      </Content>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss notification"
          className="-my-2 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-current hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </Container>
  );
}