/** @jsxRuntime automatic */
import { forwardRef, useImperativeHandle, useRef, cloneElement, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { Menu as HeadlessMenu, MenuButton, MenuItems, MenuItem as HeadlessItem, MenuSeparator as HeadlessSeparator } from '@headlessui/react';
import type { LucideIcon } from 'lucide-react';
import './menu.css';

type TriggerProps = ButtonHTMLAttributes<HTMLButtonElement> & { trigger: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>> };
// Existing IconButton is not ref-forwarding. Expose its real button to Headless UI.
const Trigger = forwardRef<HTMLButtonElement, TriggerProps>(function Trigger({ trigger, ...props }, ref) {
  const wrapper = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => wrapper.current!.querySelector('button')!, []);
  return <span ref={wrapper} className="inline-flex">{cloneElement(trigger, { ...props, className: [trigger.props.className, props.className].filter(Boolean).join(' ') || undefined,
    onClick: event => { trigger.props.onClick?.(event); if (!event.defaultPrevented) props.onClick?.(event); },
    onKeyDown: event => { trigger.props.onKeyDown?.(event); if (!event.defaultPrevented) props.onKeyDown?.(event); },
  }, trigger.props.children)}</span>;
});
export function Menu({ trigger, align = 'end', children }: { trigger: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>; align?: 'start' | 'end'; children: ReactNode }) {
  return <HeadlessMenu><MenuButton as={Trigger} trigger={trigger} disabled={trigger.props.disabled} /><MenuItems anchor={{ to: 'bottom ' + align as 'bottom start' | 'bottom end', gap: 6, padding: 8 }} className="admin-theme ui-menu" modal={false}>{children}</MenuItems></HeadlessMenu>;
}
export function MenuItem({ icon: Icon, onSelect, tone, shortcut, disabled = false, children }: {
  icon?: LucideIcon; onSelect?: () => void; tone?: 'danger'; shortcut?: string; disabled?: boolean; children: ReactNode;
}) {
  return <HeadlessItem disabled={disabled}><button type="button" className="ui-menu-item" data-tone={tone} onClick={onSelect}>{Icon && <Icon size={16} className="ui-menu-icon" aria-hidden="true" />}<span>{children}</span>{shortcut && <kbd className="ui-menu-shortcut">{shortcut}</kbd>}</button></HeadlessItem>;
}
export function MenuSeparator() { return <HeadlessSeparator className="ui-menu-separator" />; }
