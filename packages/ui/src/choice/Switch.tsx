/** @jsxRuntime automatic */
import { useId, type ReactNode } from 'react';
import './choice.css';
export function Switch({ checked, onChange, label, description, disabled = false, labelPosition = 'end', className = '' }: {
  checked: boolean; onChange: (checked: boolean) => void; label: string; description?: ReactNode; disabled?: boolean; labelPosition?: 'start' | 'end'; className?: string;
}) {
  const id = useId();
  const toggle = () => { if (!disabled) onChange(!checked); };
  return <div className={`inline-flex items-center gap-2.5 ${className}`} style={{ flexDirection: labelPosition === 'start' ? 'row-reverse' : 'row', opacity: disabled ? .5 : 1 }}>
    <button id={id} type="button" role="switch" aria-checked={checked} aria-labelledby={id + '-label'} aria-describedby={description ? id + '-description' : undefined} disabled={disabled} className="ui-switch" onClick={toggle} onKeyDown={event => { if ([' ', 'Enter'].includes(event.key)) { event.preventDefault(); toggle(); } }} />
    <span><label id={id + '-label'} htmlFor={id} className="cursor-pointer text-[13.5px] text-[var(--text)]">{label}</label>{description && <span id={id + '-description'} className="block text-[12.5px] text-[var(--muted)]">{description}</span>}</span>
  </div>;
}
