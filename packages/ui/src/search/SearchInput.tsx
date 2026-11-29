/** @jsxRuntime automatic */
import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type CSSProperties } from 'react';
import { Search, X } from 'lucide-react';
import './search.css';
export function SearchInput({ label, value, onChange, debounceMs = 0, loading = false, shortcut, width = 300, placeholder, className = '', inputProps, clearLabel = 'Clear search', loadingLabel = 'Loading results' }: {
  inputProps?: Pick<InputHTMLAttributes<HTMLInputElement>, 'role' | 'aria-controls' | 'aria-expanded' | 'aria-activedescendant' | 'aria-autocomplete' | 'onKeyDown' | 'onFocus'>;
  label: string; value: string; onChange: (value: string) => void; debounceMs?: number; loading?: boolean; shortcut?: string; width?: number | string; placeholder?: string; className?: string; clearLabel?: string; loadingLabel?: string;
}) {
  const id = useId(), input = useRef<HTMLInputElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(), callback = useRef(onChange);
  const [draft, setDraft] = useState(value);
  useEffect(() => { callback.current = onChange; }, [onChange]);
  useEffect(() => { setDraft(value); clearTimeout(timer.current); }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!shortcut) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key !== shortcut || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      const active = document.activeElement;
      if (active instanceof HTMLElement && (active.matches('input,textarea,select') || active.isContentEditable || active.closest('[contenteditable]:not([contenteditable=false])'))) return;
      event.preventDefault(); input.current?.focus();
    };
    window.addEventListener('keydown', handler, true); return () => window.removeEventListener('keydown', handler, true);
  }, [shortcut]);
  const clear = () => { clearTimeout(timer.current); setDraft(''); callback.current(''); };
  return <div className={`ui-search relative max-w-full ${className}`} style={{ '--ui-search-width': typeof width === 'number' ? width + 'px' : width } as CSSProperties}>
    <label htmlFor={id} className="sr-only">{label}</label><Search size={16} aria-hidden="true" className="pointer-events-none absolute left-[14px] top-3 text-[var(--muted)]" />
    <input {...inputProps} ref={input} id={id} type="search" aria-label={label} placeholder={placeholder} value={draft} className="h-10 w-full rounded-full border border-[var(--line)] bg-[rgba(255,255,255,.9)] pl-10 pr-[52px] text-[13.5px] text-[var(--text)] outline-none hover:border-[#A9B4B3] focus:border-[var(--brand-600)] focus:bg-[var(--surface)] focus:shadow-[var(--focus-ring)]"
      onChange={event => { const text = event.target.value; setDraft(text); clearTimeout(timer.current); if (debounceMs > 0) timer.current = setTimeout(() => callback.current(text), debounceMs); else callback.current(text); }}
      onKeyDown={event => { inputProps?.onKeyDown?.(event); if (!event.defaultPrevented && event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); clear(); input.current?.blur(); } }} />
    {loading ? <span role="status" aria-label={loadingLabel} className="ui-search-spinner" /> : draft ? <button type="button" aria-label={clearLabel} className="ui-search-clear" onClick={() => { clear(); input.current?.focus(); }}><X size={13} aria-hidden="true" /></button> : shortcut ? <kbd className="pointer-events-none absolute right-[14px] top-[10px] rounded-[5px] border border-[rgba(16,42,44,.12)] bg-[var(--surface)] px-[5px] py-px font-mono text-[10.5px] text-[var(--placeholder)]">{shortcut}</kbd> : null}
  </div>;
}
