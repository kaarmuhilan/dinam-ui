/** @jsxRuntime automatic */
import { Children, createContext, isValidElement, useContext, useId, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { moveRadio } from './roving';
import './choice.css';

type CardProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title' | 'onChange' | 'value'> & {
  title: ReactNode; description?: ReactNode; value?: string; as?: 'radio' | 'checkbox'; checked?: boolean; onChange?: (checked: boolean) => void;
};
const Context = createContext<{ value: string; first?: string; onChange: (value: string) => void } | null>(null);
export function OptionCardGroup({ label, value, onChange, columns = 1, children }: {
  label: string; value: string; onChange: (value: string) => void; columns?: 1 | 2 | 3; children: ReactNode;
}) {
  const enabled = Children.toArray(children).filter(isValidElement<CardProps>).filter(child => !child.props.disabled);
  const first = enabled.some(child => child.props.value === value) ? value : enabled[0]?.props.value;
  return <Context.Provider value={{ value, first, onChange }}><div role="radiogroup" aria-label={label} className="ui-option-group grid gap-2" style={{ '--ui-columns': columns } as CSSProperties} onKeyDown={moveRadio}>{children}</div></Context.Provider>;
}
export function OptionCard({ as = 'radio', value, checked = false, onChange, title, description, disabled, className = '', onClick, onKeyDown, ...props }: CardProps) {
  const group = useContext(Context), id = useId();
  const selected = as === 'checkbox' ? checked : group?.value === value;
  const toggle = () => { if (disabled) return; if (as === 'checkbox') onChange?.(!checked); else if (value !== undefined) group?.onChange(value); };
  return <button {...props} type="button" role={as} aria-checked={selected} aria-labelledby={id + '-title'} aria-describedby={description ? id + '-description' : undefined} disabled={disabled}
    tabIndex={as === 'checkbox' ? 0 : group?.first === value ? 0 : -1}
    className={'ui-option-card flex w-full items-start gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-[14px] py-3 text-left disabled:cursor-not-allowed disabled:opacity-[.55] ' + className}
    onClick={event => { onClick?.(event); if (!event.defaultPrevented) toggle(); }}
    onKeyDown={event => { onKeyDown?.(event); if (as === 'checkbox' && !event.defaultPrevented && [' ', 'Enter'].includes(event.key)) { event.preventDefault(); toggle(); } }}>
    <span className="ui-option-mark" aria-hidden="true">{as === 'checkbox' && selected && <Check size={13} strokeWidth={3} />}</span>
    <span><span id={id + '-title'} className="block text-[13.5px] font-semibold text-[var(--text)]">{title}</span>{description && <span id={id + '-description'} className="mt-0.5 block text-[12.5px] text-[var(--muted)]">{description}</span>}</span>
  </button>;
}
