/** @jsxRuntime automatic */
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Clock, Lock, AlertTriangle } from 'lucide-react';
import { Field } from './Field';
import { displayTime, fromClock, parseTime, toClock } from '../lib/time';
import { useMobilePicker } from '../lib/useMobilePicker';
import { TimeOptionGrid } from './TimeOptionGrid';
import { timeAllowed, timeOptionId, timeOptions } from '../lib/timeOptions';
import './time-picker.css';

export type TimePickerProps = {
  label: string;
  value: string | null;
  onChange: (value: string | null, info: { valid: boolean; draft: string }) => void;
  step?: 15 | 30 | 60;
  min?: string;
  max?: string;
  morningHours?: boolean;
  optional?: boolean;
  required?: boolean;
  size?: 'md' | 'sm';
  disabled?: boolean;
  readOnly?: boolean;
  helper?: string;
  error?: string;
  id?: string;
  name?: string;
  onBlur?: () => void;
};

export function TimePicker({ label, value, onChange, step = 15, min, max, morningHours = false,
  optional, required, size = 'md', disabled, readOnly, helper, error: externalError,
  id: suppliedId, name, onBlur }: TimePickerProps) {
  const uid = useId(), id = suppliedId ?? uid;
  const mobile = useMobilePicker();
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const native = useRef<HTMLInputElement>(null);
  const committed = useRef(value);
  const [draft, setDraft] = useState<{ text: string; value: string | null; assumedPm?: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number>();
  const [touched, setTouched] = useState(false);
  const [success, setSuccess] = useState(false);
  const [editing, setEditing] = useState(false);
  const text = draft && draft.value === value ? draft.text : displayTime(toClock(value));
  const parsed = parseTime(text, { morningHours });
  const empty = !text.trim();
  const rangeError = parsed && !timeAllowed(parsed.minutes, min, max)
    ? min && max ? `Pick a time between ${displayTime(toClock(min))} and ${displayTime(toClock(max ?? null))}`
      : min ? `Pick a time at or after ${displayTime(toClock(min))}`
        : `Pick a time at or before ${displayTime(toClock(max ?? null))}` : '';
  const issue = externalError || (empty ? required ? 'Add a time' : ''
    : !parsed ? 'Try 6:30, 630p or 18:30' : rangeError);
  const error = disabled || readOnly ? '' : (touched || !empty || externalError ? issue : '');
  const warning = !error && (parsed?.assumedPm || (draft?.value === value && draft?.assumedPm));
  const hint = disabled ? <><Lock size={13} />{helper || 'Set by the package'}</>
    : warning ? <><AlertTriangle size={13} />Read as pm. Add “am” for morning</>
      : success && !error ? <><Check size={13} />Got it</> : helper;
  const editable = !disabled && !readOnly;
  const available = timeOptions(step, min, max).filter(n => timeAllowed(n, min, max));

  function change(raw: string, isNative = false) {
    const result = isNative ? toClock(raw) : parseTime(raw, { morningHours })?.minutes ?? null;
    const next = fromClock(result);
    const valid = !raw.trim() ? !required : result !== null && timeAllowed(result, min, max);
    setDraft({ text: isNative ? displayTime(result) : raw, value: next, assumedPm: !isNative && parseTime(raw, { morningHours })?.assumedPm });
    setSuccess(isNative && valid);
    onChange(next, { valid, draft: raw });
    if (isNative && valid) committed.current = next;
  }
  function pick(n: number) {
    const next = fromClock(n);
    committed.current = next;
    setDraft({ text: displayTime(n), value: next });
    setSuccess(true);
    setTouched(true);
    onChange(next, { valid: true, draft: displayTime(n) });
    setOpen(false);
    input.current?.focus();
  }
  function show() {
    if (!editable || mobile) return;
    const n = parsed?.minutes ?? toClock(value) ?? 540;
    setActive(available.reduce<number | undefined>((best, option) =>
      best === undefined || Math.abs(option - n) < Math.abs(best - n) ? option : best, undefined));
    setOpen(true);
    input.current?.focus();
  }
  function blur() {
    setTouched(true);
    setEditing(false);
    setOpen(false);
    if (!issue) {
      const next = fromClock(parsed?.minutes ?? null);
      committed.current = next;
      setDraft({ text: displayTime(parsed?.minutes ?? null), value: next, assumedPm: !!warning });
      setSuccess(!empty);
    }
    onBlur?.();
  }

  // A native popover lives in the top layer, avoiding clipping and remaining usable
  // inside a modal dialog. Older browsers retain the local fixed-position fallback.
  useLayoutEffect(() => {
    if (!open || mobile || !editable) return;
    const el = menu.current!, anchor = box.current!;
    el.setAttribute('popover', 'manual');
    el.showPopover?.();
    function position() {
      const r = anchor.getBoundingClientRect();
      const width = Math.min(Math.max(240, r.width), window.innerWidth - 16);
      el.style.width = width + 'px';
      const above = window.innerHeight - r.bottom < Math.min(280, el.scrollHeight) + 6 && r.top > window.innerHeight - r.bottom;
      const room = Math.max(0, above ? r.top - 14 : window.innerHeight - r.bottom - 14);
      el.style.maxHeight = Math.min(280, room) + 'px';
      el.style.left = Math.max(8, Math.min(r.left + r.width / 2 > window.innerWidth / 2 ? r.right - width : r.left, window.innerWidth - width - 8)) + 'px';
      el.style.top = (above ? Math.max(8, r.top - el.offsetHeight - 6) : r.bottom + 6) + 'px';
    }
    function outside(e: PointerEvent) {
      if (!el.contains(e.target as Node) && !anchor.contains(e.target as Node)) setOpen(false);
    }
    position();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(position);
    observer?.observe(anchor);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('pointerdown', outside);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('pointerdown', outside);
      el.hidePopover?.();
    };
  }, [open, mobile, editable]);
  useLayoutEffect(() => {
    if (open && active !== undefined) document.getElementById(timeOptionId(id, active))?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active, id]);
  useLayoutEffect(() => {
    // A parent-driven replacement becomes the baseline for Escape restoration.
    if (!draft || draft.value !== value) committed.current = value;
  }, [value, draft]);
  useLayoutEffect(() => {
    // Required fields block submission even before they have been touched.
    input.current?.setCustomValidity(editable ? issue : '');
    native.current?.setCustomValidity(editable ? issue : '');
  }, [issue, editable, mobile]);

  return <div className="ui-time-picker" data-size={size} data-open={open && !mobile && editable}
    data-invalid={!!error} data-warning={!!warning} data-disabled={!!disabled} data-readonly={!!readOnly} data-success={success}>
    <Field htmlFor={id} label={<>{label}{optional && <span className="ui-time-optional"> optional</span>}</>}
      error={error} hint={hint && <span className="ui-time-help">{hint}</span>}>
      {!mobile && name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      <div className="ui-time-box" ref={box}>
        <Clock size={size === 'sm' ? 14 : 16} aria-hidden="true" />
        <input ref={input} id={id} type="text" role="combobox" autoComplete="off" spellCheck={false}
          value={text} placeholder="6:30 am" disabled={disabled} readOnly={readOnly || mobile}
          required={required} aria-required={required}
          aria-haspopup="listbox" aria-expanded={open && !mobile && editable} aria-autocomplete="none"
          aria-controls={open && !mobile && editable ? id + '-list' : undefined}
          aria-activedescendant={open && !mobile && editable && active !== undefined ? timeOptionId(id, active) : undefined}
          aria-invalid={!!error} aria-describedby={error || hint ? id + '-description' : undefined}
          onChange={e => { setSuccess(false); change(e.target.value); }}
          onFocus={() => setEditing(true)}
          onBlur={mobile ? undefined : blur}
          onInvalid={() => setTouched(true)}
          onKeyDown={e => {
            if (!editable || mobile) return;
            if (e.key === 'Escape') {
              e.preventDefault(); e.stopPropagation();
              if (open) setOpen(false);
              else {
                const next = committed.current;
                setDraft({ text: displayTime(toClock(next)), value: next });
                onChange(next, { valid: !required || next !== null, draft: displayTime(toClock(next)) });
                setSuccess(false);
              }
            } else if (e.key === 'ArrowDown' && !open) { e.preventDefault(); e.stopPropagation(); show(); }
            else if (open && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
              e.preventDefault(); e.stopPropagation();
              const index = available.indexOf(active ?? -1);
              setActive(available[e.key === 'Home' ? 0 : e.key === 'End' ? available.length - 1
                : Math.max(0, Math.min(available.length - 1, index + (e.key === 'ArrowUp' ? -1 : 1)))]);
            } else if (open && e.key === 'Enter') {
              e.preventDefault(); e.stopPropagation(); if (active !== undefined) pick(active);
            } else if (e.key === 'Tab') setOpen(false);
          }} />
        {!mobile && editing && !success && draft && parsed && <span className="ui-time-echo">{displayTime(parsed.minutes)}</span>}
        {!readOnly && <button className="ui-time-arrow" type="button" aria-label="Show times" tabIndex={-1}
          aria-expanded={open && !mobile} disabled={disabled}
          onMouseDown={e => e.preventDefault()}
          onClick={() => open ? setOpen(false) : show()}><ChevronDown size={16} /></button>}
        {mobile && editable && <input className="ui-time-native" ref={native} aria-label={label + ' (native time)'}
          type="time" name={name} value={value ?? ''} min={min} max={max} step={step * 60} required={required}
          aria-describedby={error || hint ? id + '-description' : undefined} aria-invalid={!!error}
          onInvalid={() => setTouched(true)} onBlur={blur} onChange={e => change(e.target.value, true)} />}
      </div>
    </Field>
    {open && !mobile && editable && <div ref={menu} className="ui-time-popover">
      <TimeOptionGrid id={id} label={label} value={parsed?.minutes ?? null} active={active}
        step={step} min={min} max={max} onPick={pick} />
      <div className="ui-time-footer">↑ ↓ move · ↵ pick · or type 630p</div>
    </div>}
  </div>;
}
