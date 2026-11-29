/** @jsxRuntime automatic */
import { useId } from 'react';
import { Field } from './Field';
import { displayTime } from '../lib/time';
import './numeric-fields.css';
type Preset = number | 'half' | 'full';
type Props = {
  label: string;
  disabled?: boolean;
  firstPresetId?: string;
  start: number;
  value: number;
  onChange: (minutes: number) => void;
  step?: number;
  presets?: Preset[];
  max?: number;
  busy?: { start: number; end: number; label: string }[];
};
export function DurationInput({
  label,
  disabled,
  firstPresetId,
  start,
  value,
  onChange,
  step = 30,
  presets = [60, 120, 'half', 'full'],
  max = 960,
  busy = [],
}: Props) {
  const id = useId();
  const allowed = (minutes: number) => minutes >= step && minutes <= max && start + minutes < 1440;
  function control(minutes: number, text: string, preset = false) {
    return (
      <button
        key={text}
        aria-label={preset ? undefined : step + (text === '−' ? ' minutes less' : ' minutes more')}
        type="button"
        id={preset && minutes === presets[0] ? firstPresetId : undefined}
        disabled={disabled || !allowed(minutes)}
        aria-pressed={preset ? value === minutes : undefined}
        title={start + minutes >= 1440 ? 'Must end on the same day' : undefined}
        onClick={() => onChange(minutes)}
      >
        {text}
      </button>
    );
  }
  return (
    <fieldset aria-describedby={id}>
      <legend>{label}</legend>
      <div className="ui-duration-step">
        {control(value - step, '−')}
        <output>
          {[value >= 60 && Math.floor(value / 60) + 'h', value % 60 > 0 && (value % 60) + 'm']
            .filter(Boolean)
            .join(' ') || '—'}
        </output>
        {control(value + step, '+')}
      </div>
      <div className="ui-number-chips">
        {presets.map((p) =>
          control(
            p === 'half' ? 240 : p === 'full' ? 480 : p,
            p === 'half' ? 'Half day' : p === 'full' ? 'Full day' : p % 60 ? p + 'm' : p / 60 + 'h',
            true,
          ),
        )}
      </div>
      <div className="ui-duration-range" id={id}>
        <Field htmlFor={id + '-start'} label="Starts">
          <div className="ui-number-box">
            <input
              className="ui-number-input"
              id={id + '-start'}
              readOnly
              value={disabled ? '' : displayTime(start)}
            />
          </div>
        </Field>
        <span aria-hidden>→</span>
        <Field htmlFor={id + '-end'} label="Ends">
          <div className="ui-number-box" data-readonly="true">
            <input
              className="ui-number-input"
              id={id + '-end'}
              readOnly
              value={disabled || !value ? '' : displayTime(start + value)}
            />
          </div>
        </Field>
      </div>
      {busy
        .filter((slot) => slot.start < start + value && slot.end > start)
        .map((slot) => (
          <p key={slot.label}>Overlaps {slot.label}</p>
        ))}
    </fieldset>
  );
}
