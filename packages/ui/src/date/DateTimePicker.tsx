/** @jsxRuntime automatic */
import { useId, useRef, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { Switch } from '../choice/Switch';
import { TimeWheel } from './TimeWheel';
import { Calendar } from './Calendar';
import { PickerDialog } from './PickerDialog';
import { TimeInput } from '../field/TimeInput';
import { addDays, formatDate, parseDate, studioToday } from '../lib/dates';
import { clockTime, displayTime } from '../lib/time';
import { useMobilePicker } from '../lib/useMobilePicker';
export type DateTimeValue = { date: string; start: string | null; end: string | null; timeTbc: boolean };
type Slot = { start: string; end: string; label: string };
type Props = {
  label: string;
  value: DateTimeValue;
  onChange: (slot: DateTimeValue) => void;
  id?: string;
  disabled?: boolean;
  error?: string;
  markedDays?: Record<string, number>;
  busySlots?: Record<string, Slot[]>;
  timeStep?: 15 | 30 | 60;
  durations?: (number | 'fullDay')[];
  allowTimeTbc?: boolean;
  minDate?: string;
  maxDate?: string;
  timeZone?: string;
};
function minutes(time: string) {
  return +time.slice(0, 2) * 60 + +time.slice(3);
}
export function DateTimePicker({
  label,
  value,
  onChange,
  id,
  disabled,
  error,
  markedDays,
  busySlots = {},
  timeStep = 30,
  durations = [60, 120, 180, 240, 360, 'fullDay'],
  allowTimeTbc = false,
  minDate,
  maxDate,
  timeZone,
}: Props) {
  const today = studioToday(timeZone),
    min = minDate === 'today' ? today : minDate,
    max = maxDate === 'today' ? today : maxDate;
  const anchor = useRef<HTMLButtonElement>(null),
    uid = useId();
  const [open, setOpen] = useState(false),
    [step, setStep] = useState(1),
    mobile = useMobilePicker();
  const [day, setDay] = useState(''),
    [text, setText] = useState(''),
    [dateError, setDateError] = useState('');
  const [start, setStart] = useState<number | null>(null),
    [duration, setDuration] = useState(60);
  const [tbc, setTbc] = useState(false),
    [part, setPart] = useState(0),
    [custom, setCustom] = useState(false);
  const [invalidTime, setInvalidTime] = useState(false);
  const end = start === null ? null : start + duration,
    needsEnd = durations.length > 0;
  const validDay = day && !dateError && (!min || day >= min) && (!max || day <= max);
  const valid =
    validDay &&
    (tbc || (!invalidTime && start !== null && (!needsEnd || (end !== null && duration > 0 && end < 1440))));
  const slots = busySlots[day] ?? [];
  const overlap = (s: number, e: number) =>
    slots.filter((slot) => minutes(slot.start) < e && minutes(slot.end) > s);
  const clashes = start !== null && end !== null && !tbc ? overlap(start, needsEnd ? end : start + 1) : [];
  const periods = ['Morning', 'Afternoon', 'Evening'];
  function chooseDay(next: string) {
    setDay(next);
    setText(formatDate(next));
    setDateError('');
  }
  function show() {
    chooseDay(value.date || today);
    setStep(1);
    setTbc(allowTimeTbc && value.timeTbc);
    const initial = value.start ? minutes(value.start) : null;
    setStart(initial ?? (mobile ? 540 : null));
    setPart(initial === null || initial < 720 ? 0 : initial < 1020 ? 1 : 2);
    setDuration(value.end && initial !== null ? minutes(value.end) - initial : 60);
    setCustom(false);
    setInvalidTime(false);
    setOpen(true);
  }
  const summary = value.date
    ? [
        formatDate(value.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
        value.timeTbc
          ? 'Time not fixed yet'
          : value.start
            ? displayTime(minutes(value.start)) + (value.end ? ' – ' + displayTime(minutes(value.end)) : '')
            : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : 'Choose date and time';
  const bounds = [300, 720, 1020, 1440];
  return (
    <div className="ui-date-field">
      <label htmlFor={id ?? uid}>{label}</label>
      <button
        type="button"
        ref={anchor}
        id={id ?? uid}
        className="ui-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={!!error}
        aria-describedby={error ? uid + '-error' : undefined}
        disabled={disabled}
        onClick={show}
      >
        <CalendarClock size={17} />
        {summary}
      </button>
      {error && (
        <span role="alert" id={uid + '-error'}>
          {error}
        </span>
      )}
      {open && (
        <PickerDialog anchor={anchor} label={label} onClose={() => setOpen(false)}>
          {mobile && (
            <header className="ui-picker-steps">
              <button type="button" aria-current={step === 1 ? 'step' : undefined} onClick={() => setStep(1)}>
                1 Date
              </button>
              <button
                type="button"
                disabled={!validDay}
                aria-current={step === 2 ? 'step' : undefined}
                onClick={() => setStep(2)}
              >
                2 Time
              </button>
            </header>
          )}
          <div className="ui-picker-layout">
            {(!mobile || step === 1) && (
              <section>
                <label className="ui-picker-date-label">
                  Date
                  <input
                    value={text}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setText(raw);
                      const parsed = parseDate(raw, today);
                      setDateError(parsed.error ?? '');
                      setDay(parsed.date ?? '');
                    }}
                  />
                </label>
                {dateError && <span role="alert">{dateError}</span>}
                {mobile && (
                  <div className="ui-picker-chips">
                    {[
                      { label: 'Today', date: today },
                      { label: 'Tomorrow', date: addDays(today, 1) },
                      { label: 'This Saturday', date: parseDate('next sat', today).date! },
                      { label: 'Next week', date: addDays(today, 7) },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        disabled={!!((min && p.date < min) || (max && p.date > max))}
                        onClick={() => chooseDay(p.date)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                )}
                <Calendar
                  key={day.slice(0, 7)}
                  today={today}
                  min={min}
                  max={max}
                  selected={day}
                  markedDays={markedDays}
                  onPick={chooseDay}
                />
              </section>
            )}
            {(!mobile || step === 2) && (
              <section className="ui-picker-time">
                {allowTimeTbc && <Switch checked={tbc} onChange={setTbc} label="Time not fixed yet" />}
                {!tbc && (
                  <>
                    {mobile ? (
                      <TimeWheel value={start ?? 540} onChange={setStart} />
                    ) : (
                      <TimeInput
                        label="Start time"
                        value={start}
                        step={1}
                        onChange={(n, ok) => {
                          setStart(n);
                          setInvalidTime(!ok);
                        }}
                      />
                    )}
                    {!mobile && (
                      <>
                        <div className="ui-picker-periods">
                          {periods.map((p, i) => (
                            <button
                              key={p}
                              type="button"
                              aria-pressed={part === i}
                              onClick={() => setPart(i)}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                        <div className="ui-picker-slots">
                          {Array.from(
                            { length: Math.ceil((bounds[part + 1] - bounds[part]) / timeStep) },
                            (_, i) => {
                              const n = bounds[part] + i * timeStep;
                              return (
                                <button
                                  type="button"
                                  key={n}
                                  data-busy={overlap(n, n + timeStep).length > 0}
                                  data-between={start !== null && end !== null && n > start && n < end}
                                  aria-label={displayTime(n)}
                                  aria-pressed={start === n}
                                  onClick={() => {
                                    setStart(n);
                                    setInvalidTime(false);
                                  }}
                                >
                                  {displayTime(n).split(' ')[0]}
                                </button>
                              );
                            },
                          )}
                        </div>
                      </>
                    )}
                    {needsEnd && (
                      <>
                        <strong>Duration</strong>
                        <div className="ui-picker-chips">
                          {durations.map((p) => {
                            const n = p === 'fullDay' ? 480 : p;
                            return (
                              <button
                                key={p}
                                type="button"
                                disabled={start === null || start + n >= 1440}
                                aria-pressed={!custom && duration === n}
                                onClick={() => {
                                  setCustom(false);
                                  setDuration(n);
                                }}
                              >
                                {p === 'fullDay' ? 'Full day' : n % 60 ? n + ' min' : n / 60 + ' h'}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            disabled={start === null}
                            aria-pressed={custom}
                            onClick={() => setCustom(true)}
                          >
                            Custom
                          </button>
                        </div>
                        {custom && (
                          <TimeInput
                            label="End time"
                            value={end !== null && end < 1440 && duration > 0 ? end : null}
                            step={1}
                            onChange={(n) => setDuration(n !== null && start !== null ? n - start : 0)}
                          />
                        )}
                        {start !== null && (
                          <p>
                            {end !== null && end < 1440 && duration > 0
                              ? 'Ends ' + displayTime(end)
                              : 'Choose an end time later on the same day.'}
                          </p>
                        )}
                      </>
                    )}
                    {start !== null && start < 360 && (
                      <button
                        type="button"
                        onClick={() => {
                          setStart(start + 720);
                          setPart(1);
                        }}
                      >
                        After midnight · Change to {displayTime(start + 720)}
                      </button>
                    )}
                    {clashes.length > 0 && (
                      <p role="status" className="ui-picker-clash">
                        Overlaps {clashes.map((s) => s.label + ' · ' + s.start + '–' + s.end).join(', ')}.
                        Assign a second crew.
                      </p>
                    )}
                  </>
                )}
              </section>
            )}
          </div>
          <div className="ui-picker-actions">
            <button type="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
            {mobile && step === 1 ? (
              <button type="button" disabled={!validDay} onClick={() => setStep(2)}>
                Next: pick time
              </button>
            ) : (
              <button
                type="button"
                disabled={!valid}
                onClick={() => {
                  onChange({
                    date: day,
                    timeTbc: tbc,
                    start: tbc ? null : clockTime(start) || null,
                    end: tbc || !needsEnd ? null : clockTime(end) || null,
                  });
                  setOpen(false);
                }}
              >
                Done
              </button>
            )}
          </div>
        </PickerDialog>
      )}
    </div>
  );
}
