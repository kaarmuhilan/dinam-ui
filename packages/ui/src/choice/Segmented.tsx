/** @jsxRuntime automatic */
import { moveRadio } from './roving';
import './choice.css';
export function Segmented({ label, value, onChange, options }: {
  label: string; value: string; onChange: (value: string) => void; options: readonly { value: string; label: string; disabled?: boolean }[];
}) {
  const enabled = options.filter(option => !option.disabled), first = enabled.some(option => option.value === value) ? value : enabled[0]?.value;
  return <div role="radiogroup" aria-label={label} className="ui-segmented inline-flex flex-wrap gap-0.5 rounded-xl bg-[var(--fill)] p-[3px]" onKeyDown={event => moveRadio(event, false)}>
    {options.map(option => <button key={option.value} type="button" role="radio" aria-checked={option.value === value} tabIndex={option.value === first ? 0 : -1} disabled={option.disabled} onClick={() => onChange(option.value)} className="h-[34px] rounded-[9px] px-[14px] text-[13.5px] font-semibold text-[var(--text-2)]">{option.label}</button>)}
  </div>;
}
