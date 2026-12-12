/** @jsxRuntime automatic */
import { useId, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, X } from 'lucide-react';
import { addDays, formatDate, parseDate, rangePresets, studioToday, type DateRange } from '../lib/dates';
import { useMobilePicker } from '../lib/useMobilePicker';
import { Calendar } from './Calendar';
import { PickerDialog } from './PickerDialog';

type Preset<T> = { label: string; value: T };
export type DatePickerProps = {
  label: string;
  id?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  onValidityChange?: (valid: boolean) => void;
  timeZone?: string;
  weekStartsOn?: 0 | 1;
  minDate?: string;
  maxDate?: string;
  markedDays?: Record<string, number>;
  fullAt?: number;
  fiscalYearStart?: number;
} & (
  | {
      mode?: 'single';
      value: string | null;
      onChange: (date: string | null) => void;
      presets?: Preset<string>[] | false;
    }
  | {
      mode: 'range';
      value: DateRange;
      onChange: (range: DateRange, presetLabel?: string) => void;
      presets?: Preset<DateRange>[] | false;
    }
);
export function DatePicker(props: DatePickerProps) {
  const { label, error, disabled, required } = props;
  const id = useId(),
    field = props.id ?? id;
  const today = studioToday(props.timeZone);
  const min = props.minDate === 'today' ? today : props.minDate,
    max = props.maxDate === 'today' ? today : props.maxDate;
  const allowed = (day: string) => (!min || day >= min) && (!max || day <= max);
  const current = props.mode === 'range' ? props.value : { from: props.value || '', to: '' };
  const [draft, setDraft] = useState(current);
  const [presetLabel, setPresetLabel] = useState<string>();
  const [open, setOpen] = useState(false);
  const [rangeText, setRangeText] = useState<Record<'from' | 'to', string | null>>({ from: null, to: null });
  const [typing, setTyping] = useState<string | null>(null);
  const [issue, setIssue] = useState('');
  const anchor = useRef<HTMLButtonElement>(null);
  const mobile = useMobilePicker();
  function show() {
    setPresetLabel(undefined);
    setRangeText({ from: null, to: null });
    setDraft(current);
    setOpen(true);
    setTyping(null);
    setIssue('');
    props.onValidityChange?.(true);
  }
  function pick(day: string) {
    setPresetLabel(undefined);
    setRangeText({ from: null, to: null });
    if (props.mode === 'range') {
      if (!draft.from || draft.to) setDraft({ from: day, to: '' });
      else setDraft({ from: day < draft.from ? day : draft.from, to: day < draft.from ? draft.from : day });
    } else if (mobile) setDraft({ from: day, to: '' });
    else {
      props.onChange(day);
      setOpen(false);
    }
  }
  function type(text: string) {
    setTyping(text);
    if (props.mode === 'range') return;
    const parsed = parseDate(text, today);
    const invalid =
      parsed.error || (parsed.date && !allowed(parsed.date) ? 'Date is outside the allowed range.' : '');
    setIssue(invalid);
    props.onValidityChange?.(!invalid);
    if (!text.trim() || (!invalid && parsed.date)) props.onChange(parsed.date || null);
  }
  const range = props.mode === 'range';
  const presets =
    props.mode === 'range'
      ? (props.presets ?? rangePresets(today, props.fiscalYearStart))
      : (props.presets ?? [
          { label: 'Today', value: today },
          { label: 'Tomorrow', value: addDays(today, 1) },
          { label: 'This Saturday', value: parseDate('next sat', today).date! },
          { label: 'Next week', value: addDays(today, 7) },
        ]);
  const text = [current.from, current.to]
    .filter(Boolean)
    .map((d) => formatDate(d))
    .join(' – ');
  const count = props.markedDays?.[draft.from] || 0;
  return (
    <div className="ui-date-field">
      <label htmlFor={field}>{label}</label>
      <div className="ui-picker-trigger">
        <button
          type="button"
          id={range ? field : undefined}
          ref={anchor}
          disabled={disabled}
          aria-label={'Choose ' + label}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={show}
        >
          <CalendarDays size={17} />
          {range && text}
        </button>
        {!range && (
          <>
            <input
              id={field}
              value={typing ?? text}
              placeholder="DD MMM YYYY"
              disabled={disabled}
              required={required}
              aria-invalid={!!(issue || error)}
              aria-describedby={issue || error ? field + '-error' : undefined}
              ref={(node) => node?.setCustomValidity(issue || error || '')}
              onChange={(e) => type(e.target.value)}
              onBlur={() => {
                if (!issue) setTyping(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  show();
                }
              }}
            />
            <small>{!issue && formatDate(current.from, { weekday: 'short' })}</small>
            {current.from && !disabled && <button type="button" aria-label={'Clear ' + label}
              onClick={() => { props.onChange(null); setTyping(null); setIssue(''); props.onValidityChange?.(!required); }}>
              <X size={13} />
            </button>}
            <button
              type="button"
              disabled={disabled}
              aria-label={'Open calendar for ' + label}
              aria-expanded={open}
              onClick={show}
            >
              <ChevronDown size={15} />
            </button>
          </>
        )}
      </div>
      {(issue || error) && (
        <span role="alert" id={field + '-error'}>
          {issue || error}
        </span>
      )}
      {open && (
        <PickerDialog label={label} anchor={anchor} onClose={() => setOpen(false)}>
          <div className="ui-picker-layout">
            {presets && (
              <aside className="ui-picker-presets">
                {presets.map((p) => (
                  <button
                    type="button"
                    key={p.label}
                    disabled={
                      typeof p.value === 'string'
                        ? !allowed(p.value)
                        : !allowed(p.value.from) || !allowed(p.value.to)
                    }
                    onClick={() => {
                      if (typeof p.value === 'string') pick(p.value);
                      else {
                        setRangeText({ from: null, to: null });
                        setDraft(p.value);
                        setPresetLabel(p.label);
                      }
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </aside>
            )}
            <div>
              {range && (
                <div className="ui-range-fields">
                  {(['from', 'to'] as const).map((k) => (
                    <label key={k}>
                      {k === 'from' ? 'From' : 'To'}
                      <input
                        value={rangeText[k] ?? formatDate(draft[k])}
                        placeholder="DD MMM YYYY"
                        onChange={(e) => {
                          setPresetLabel(undefined);
                          const text = e.target.value;
                          const parsed = parseDate(text, today);
                          setRangeText((prev) => ({ ...prev, [k]: text }));
                          setDraft((prev) => ({
                            ...prev,
                            [k]: parsed.date && allowed(parsed.date) ? parsed.date : '',
                          }));
                        }}
                        aria-invalid={!!rangeText[k] && !draft[k]}
                      />
                    </label>
                  ))}
                </div>
              )}
              <Calendar
                key={draft.from.slice(0, 7)}
                selected={draft.from}
                end={draft.to}
                today={today}
                min={min}
                max={max}
                onPick={pick}
                markedDays={props.markedDays}
                fullAt={props.fullAt}
                weekStartsOn={props.weekStartsOn}
              />
              <footer>
                {formatDate(draft.from, {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
                {count > 0 && ' · ' + count + ' booking' + (count === 1 ? '' : 's')}
              </footer>
            </div>
          </div>
          {props.mode === 'range' ? (
            <div className="ui-picker-actions">
              <button
                type="button"
                onClick={() => {
                  setRangeText({ from: null, to: null });
                  setDraft({ from: '', to: '' });
                }}
              >
                Clear
              </button>
              <button
                type="button"
                disabled={!draft.from || !draft.to || draft.from > draft.to}
                onClick={() => {
                  props.onChange(draft, presetLabel);
                  setOpen(false);
                }}
              >
                Apply
              </button>
            </div>
          ) : (
            mobile && (
              <div className="ui-picker-actions">
                <button
                  type="button"
                  disabled={!draft.from}
                  onClick={() => {
                    props.onChange(draft.from);
                    setOpen(false);
                  }}
                >
                  Use{' '}
                  {formatDate(draft.from, {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </button>
              </div>
            )
          )}
        </PickerDialog>
      )}
    </div>
  );
}
