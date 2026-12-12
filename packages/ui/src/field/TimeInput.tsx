/** @jsxRuntime automatic */
import { TimePicker } from './TimePicker';
import { fromClock, toClock } from '../lib/time';
type Props = {
  label: string;
  value: number | null;
  onChange: (minutes: number | null, valid: boolean, draft: string) => void;
  step?: number;
  disabled?: boolean;
  hint?: string;
  id?: string;
};
/** @deprecated Use TimePicker with a "HH:mm" value. Retained for minutes-based callers. */
export function TimeInput({ value, onChange, step = 15, hint, ...props }: Props) {
  return <TimePicker {...props} value={fromClock(value)} step={step === 30 || step === 60 ? step : 15}
    helper={hint} onChange={(next, info) => onChange(toClock(next), info.valid, info.draft)} />;
}
