/** @jsxRuntime automatic */
import { LockKeyhole } from 'lucide-react';
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { UiLink } from '../link/UiLinkProvider';
import './navigation.css';

type Own = {
  variant?: 'sidebar' | 'settings' | 'mobile';
  active?: boolean;
  soon?: boolean;
  soonLabel?: string;
  comingSoonLabel?: string;
  rail?: boolean;
  label?: string;
  count?: number;
  hot?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
};
export function NavItem<T extends ElementType = typeof UiLink>({
  as,
  active,
  soon = false,
  soonLabel = 'Soon',
  comingSoonLabel = 'coming soon',
  variant = 'sidebar',
  rail,
  label,
  count,
  hot,
  icon,
  children,
  className,
  ...props
}: Own & { as?: T } & Omit<ComponentPropsWithoutRef<T>, keyof Own | 'as'>) {
  const Component: ElementType = as || UiLink;
  const content = <>
      {icon}
      {children ?? (!rail && label)}
      {soon && !rail && <><LockKeyhole className="ui-nav-soon-lock" size={14} strokeWidth={1.7} aria-hidden="true" /><span className="ui-nav-soon-pill" aria-hidden="true">{soonLabel}</span></>}
      {soon && rail && <span role="tooltip" className="ui-nav-tip ui-nav-soon-tip">{label} · {comingSoonLabel}</span>}
    </>;
  if (soon) {
    const buttonProps = { ...props } as Record<string, unknown>;
    for (const key of ['href', 'to', 'state', 'target', 'download', 'rel', 'disabled', 'aria-current']) delete buttonProps[key];
    return <button {...buttonProps} type="button" aria-disabled="true" tabIndex={0}
      aria-label={typeof buttonProps['aria-label'] === 'string' ? buttonProps['aria-label'] : `${label || ''}, ${comingSoonLabel}`}
      data-variant={variant} data-nav-soon="true" data-rail={rail || undefined}
      className={(className ?? 'ui-nav-item') + ' ui-nav-soon'}>{content}</button>;
  }
  return (
    <Component
      aria-current={active ? 'page' : undefined}
      aria-label={rail ? label : undefined}
      data-variant={variant}
      className={className ?? 'ui-nav-item'}
      {...props}
    >
      {content}
      {!!count &&
        (!rail ? (
          <span
            className={
              'sidebar-count ml-auto rounded-full bg-white/10 px-2 py-0.5 text-xs tabular-nums ui-nav-count' +
              (hot ? ' sidebar-count-hot' : '')
            }
            data-hot={hot}
          >
            {count}
          </span>
        ) : (
          hot && <span className="sidebar-count-dot ui-nav-dot" aria-hidden />
        ))}
      {rail && (
        <span
          role="tooltip"
          className="ui-nav-tip pointer-events-none absolute left-full top-1/2 z-[70] ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-admin-border bg-admin-surface px-2.5 py-1.5 text-xs font-semibold text-admin-text opacity-0 shadow-xl transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {label}
        </span>
      )}
    </Component>
  );
}
