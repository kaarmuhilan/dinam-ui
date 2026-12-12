/** @jsxRuntime automatic */
import { displayTime } from '../lib/time';
import './time-picker.css';

import { timeOptions, timeAllowed, timeOptionId } from '../lib/timeOptions';

/** Shared listbox for the standalone picker and DateTimePicker's desktop column. */
export function TimeOptionGrid({ id, label, step = 15, min, max, value, active, onPick, busy, between }: {
  id: string;
  label: string;
  step?: 15 | 30 | 60;
  min?: string;
  max?: string;
  value: number | null;
  active?: number;
  onPick: (n: number) => void;
  busy?: (n: number) => boolean;
  between?: (n: number) => boolean;
}) {
  const options = timeOptions(step, min, max);
  const groups = [
    { label: 'Early morning · am', from: 0, to: 360 },
    { label: 'Morning · am', from: 360, to: 720 },
    { label: 'Afternoon · pm', from: 720, to: 1020 },
    { label: 'Evening · pm', from: 1020, to: 1440 },
  ];
  return (
    <div id={id + '-list'} role="listbox" aria-label={label} className="ui-time-options">
      {groups.map((g, index) => {
        const items = options.filter(n => n >= g.from && n < g.to);
        return items.length > 0 && (
          <div key={g.from} role="group" aria-labelledby={`${id}-group-${index}`}>
            <div className="ui-time-group" id={`${id}-group-${index}`}>{g.label}</div>
            <div className="ui-time-grid">
              {items.map(n => {
                const allowed = timeAllowed(n, min, max);
                return <button type="button" role="option" key={n} id={timeOptionId(id, n)}
                  tabIndex={active === undefined && allowed && (n === value || (value === null && n === options.find(o => timeAllowed(o, min, max)))) ? 0 : -1} aria-label={displayTime(n)} aria-selected={n === value}
                  aria-disabled={!allowed} data-active={n === active}
                  data-near={value !== null && Math.abs(n - value) <= step}
                  data-busy={busy?.(n)} data-between={between?.(n)}
                  onKeyDown={e => {
                    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
                    e.preventDefault();
                    const enabled = options.filter(o => timeAllowed(o, min, max));
                    const index = enabled.indexOf(n);
                    const next = enabled[e.key === 'Home' ? 0 : e.key === 'End' ? enabled.length - 1 :
                      Math.max(0, Math.min(enabled.length - 1, index + (e.key === 'ArrowUp' ? -1 : 1)))];
                    if (next !== undefined) document.getElementById(timeOptionId(id, next))?.focus();
                  }}
                  onMouseDown={e => { if (active !== undefined) e.preventDefault(); }}
                  onClick={() => { if (allowed) onPick(n); }}>
                  {displayTime(n).split(' ')[0]}
                </button>;
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
