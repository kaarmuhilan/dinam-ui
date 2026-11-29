/** @jsxRuntime automatic */
import { useId, useState } from 'react';
import { Clock } from 'lucide-react';
import { Field } from './Field';
import { clockTime, displayTime, parseTime } from '../lib/time';
import './numeric-fields.css';
import { useMobilePicker } from '../lib/useMobilePicker';
type Props = {
  label: string;
  value: number | null;
  onChange: (minutes: number | null, valid: boolean, draft: string) => void;
  step?: number;
  disabled?: boolean;
  hint?: string;
  id?: string;
};
export function TimeInput({ label, value, onChange, step = 15, disabled, hint, id: suppliedId }: Props) {
  const uid = useId(),
    id = suppliedId ?? uid;
  const mobile = useMobilePicker();
  const [draft, setDraft] = useState<{ text: string; minutes: number | null } | null>(null);
  const text = draft?.minutes === value ? draft.text : displayTime(value);
  const parsed = parseTime(text);
  const error = !mobile && text && !parsed ? 'Try 6:30, 630p or 18:30' : '';
  const help =
    disabled && hint
      ? hint
      : parsed
        ? displayTime(parsed.minutes) + (parsed.assumedPm ? ' — assumed pm' : '')
        : hint;
  return (
    <Field htmlFor={id} label={label} hint={help} error={error}>
      <div className="ui-number-box" data-invalid={!!error}>
        <span className="ui-number-prefix">
          <Clock size={16} />
        </span>
        <input
          className="ui-number-input"
          id={id}
          type={mobile ? 'time' : 'text'}
          step={mobile ? step * 60 : undefined}
          value={mobile ? clockTime(value) : text}
          disabled={disabled}
          aria-describedby={error || help ? id + '-description' : undefined}
          aria-invalid={!!error}
          ref={(node) => node?.setCustomValidity(error)}
          onChange={(event) => {
            const raw = event.target.value,
              minutes = mobile
                ? raw
                  ? Number(raw.slice(0, 2)) * 60 + Number(raw.slice(3))
                  : null
                : (parseTime(raw)?.minutes ?? null);
            setDraft({ text: raw, minutes });
            onChange(minutes, !raw.trim() || minutes !== null, raw);
          }}
          onBlur={() => {
            if (!error) setDraft(null);
          }}
        />
      </div>
    </Field>
  );
}
