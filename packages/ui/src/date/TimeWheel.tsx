/** @jsxRuntime automatic */
import { useLayoutEffect, useRef } from 'react';
import { displayTime } from '../lib/time';

const rowHeight = 36;
function WheelColumn({
  label,
  items,
  index,
  onPick,
}: {
  label: string;
  items: string[];
  index: number;
  onPick: (index: number) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const callback = useRef(onPick);
  callback.current = onPick;
  useLayoutEffect(() => {
    const el = list.current!;
    el.scrollTop = index * rowHeight;
    return () => clearTimeout(timer.current);
  }, [index]);
  function pick(i: number) {
    const next = Math.min(items.length - 1, Math.max(0, i));
    list.current!.scrollTop = next * rowHeight;
    callback.current(next);
  }
  return (
    <div
      ref={list}
      className="ui-wheel-column"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={label === 'Hour' ? 1 : 0}
      aria-valuemax={label === 'Hour' ? 12 : items.length - 1}
      aria-valuenow={label === 'Hour' ? index + 1 : index}
      aria-valuetext={items[index]}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          pick(index + (e.key === 'ArrowDown' ? 1 : -1));
        }
      }}
      onScroll={(e) => {
        const next = Math.round(e.currentTarget.scrollTop / rowHeight);
        clearTimeout(timer.current);
        if (next !== index)
          timer.current = setTimeout(
            () => callback.current(Math.max(0, Math.min(next, items.length - 1))),
            90,
          );
      }}
    >
      {items.map((text, i) => (
        <div key={text} aria-hidden="true" data-current={i === index} onClick={() => pick(i)}>
          {text}
        </div>
      ))}
    </div>
  );
}
const hours = Array.from({ length: 12 }, (_, i) => String(i + 1));
const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
export function TimeWheel({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const hour = Math.floor(value / 60),
    period = Number(hour >= 12),
    minute = value % 60;
  return (
    <div>
      <strong>Start time</strong>
      <div className="ui-time-wheel" role="group" aria-label={'Start time ' + displayTime(value)}>
        <WheelColumn
          label="Hour"
          items={hours}
          index={(hour + 11) % 12}
          onPick={(i) => onChange((((i + 1) % 12) + period * 12) * 60 + minute)}
        />
        <WheelColumn label="Minute" items={minutes} index={minute} onPick={(i) => onChange(hour * 60 + i)} />
        <WheelColumn
          label="AM or PM"
          items={['AM', 'PM']}
          index={period}
          onPick={(i) => onChange(((hour % 12) + i * 12) * 60 + minute)}
        />
      </div>
    </div>
  );
}
