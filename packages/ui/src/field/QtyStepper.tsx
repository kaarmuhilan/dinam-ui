/** @jsxRuntime automatic */
import { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import './qty-stepper.css';
export function QtyStepper({ value, onChange, min = 1, max = 5000, label }: { value: number; onChange: (value: number) => void; min?: number; max?: number; label: string }) {
  const bound = (number: number) => Math.max(min, Math.min(max, number));
  const last = useRef(bound(value)), [draft, setDraft] = useState(String(bound(value)));
  useEffect(() => { last.current = Math.max(min, Math.min(max, value)); setDraft(String(last.current)); }, [value, min, max]);
  const update = (number: number) => { const next = bound(number); last.current = next; setDraft(String(next)); if (next !== value) onChange(next); };
  return <div role="group" aria-label={label} className="ui-qty inline-flex h-9 items-center overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface)] focus-within:border-[var(--brand-600)]">
    <button type="button" aria-label="Fewer" disabled={value <= min} onClick={() => update(last.current - 1)}><Minus size={14} aria-hidden="true" /></button>
    <input type="text" role="spinbutton" inputMode="numeric" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} value={draft}
      onChange={event => { const clean = event.target.value.replace(/\D/g, ''); setDraft(clean); const number = Number(clean); if (clean && number > 0 && number >= min && number <= max) { last.current = number; if (number !== value) onChange(number); } }}
      onBlur={() => { if (!draft || Number(draft) === 0) setDraft(String(last.current)); else update(Number(draft)); }}
      onKeyDown={event => { if (event.key === 'ArrowUp' || event.key === 'ArrowDown') { event.preventDefault(); update(last.current + (event.key === 'ArrowUp' ? 1 : -1)); } }} />
    <button type="button" aria-label="More" disabled={value >= max} onClick={() => update(last.current + 1)}><Plus size={14} aria-hidden="true" /></button>
  </div>;
}
