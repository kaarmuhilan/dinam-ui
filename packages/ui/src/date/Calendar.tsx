/** @jsxRuntime automatic */
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, addMonths, formatDate, monthGrid } from '../lib/dates';

export interface CalendarProps {
  selected: string;
  end?: string;
  today: string;
  onPick: (day: string) => void;
  min?: string;
  max?: string;
  weekStartsOn?: 0 | 1;
  markedDays?: Record<string, number>;
  fullAt?: number;
}
export function Calendar({
  selected,
  end,
  today,
  min,
  max,
  onPick,
  weekStartsOn = 0,
  markedDays = {},
  fullAt = 2,
}: CalendarProps) {
  const initial =
    /^\d{4}-\d{2}-\d{2}$/.test(selected) && Number.isFinite(Date.parse(selected)) ? selected : today;
  const [view, setView] = useState(initial);
  const [jump, setJump] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const days = monthGrid(view, weekStartsOn);
  function move(day: string) {
    const next = min && day < min ? min : max && day > max ? max : day;
    setView(next);
    requestAnimationFrame(() =>
      root.current?.querySelector<HTMLButtonElement>('[data-day="' + next + '"]')?.focus(),
    );
  }
  return (
    <div
      className="ui-calendar"
      ref={root}
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(delta) > 65) setView(addMonths(view, delta < 0 ? 1 : -1));
      }}
    >
      <div className="ui-calendar-heading">
        <button type="button" aria-expanded={jump} onClick={() => setJump(!jump)}>
          {formatDate(view, jump ? { year: 'numeric' } : { month: 'long', year: 'numeric' })}
        </button>
        <button
          type="button"
          aria-label={jump ? 'Previous year' : 'Previous month'}
          onClick={() => setView(addMonths(view, jump ? -12 : -1))}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          aria-label={jump ? 'Next year' : 'Next month'}
          onClick={() => setView(addMonths(view, jump ? 12 : 1))}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      {jump ? (
        <div className="ui-calendar-months">
          {Array.from({ length: 12 }, (_, i) => {
            const day = view.slice(0, 4) + '-' + String(i + 1).padStart(2, '0') + '-01';
            return (
              <button
                key={day}
                type="button"
                aria-current={day.slice(0, 7) === view.slice(0, 7) ? 'date' : undefined}
                onClick={() => {
                  setView(day);
                  setJump(false);
                }}
              >
                {formatDate(day, { month: 'short' })}
              </button>
            );
          })}
        </div>
      ) : (
        <div role="grid" aria-label={formatDate(view, { month: 'long', year: 'numeric' })}>
          <div role="row" className="ui-calendar-week">
            {days.slice(0, 7).map((d) => (
              <span role="columnheader" key={d}>
                {formatDate(d, { weekday: 'short' }).slice(0, 2)}
              </span>
            ))}
          </div>
          {Array.from({ length: 6 }, (_, row) => (
            <div role="row" key={row} className="ui-calendar-week">
              {days.slice(row * 7, row * 7 + 7).map((day, col) => {
                const count = markedDays[day] || 0;
                return (
                  <button
                    role="gridcell"
                    type="button"
                    key={day}
                    data-day={day}
                    data-outside={day.slice(0, 7) !== view.slice(0, 7)}
                    data-between={!!end && day > selected && day < end}
                    aria-current={day === today ? 'date' : undefined}
                    aria-selected={day === selected || day === end}
                    aria-label={formatDate(day, { dateStyle: 'full' })}
                    tabIndex={day === view ? 0 : -1}
                    disabled={!!((min && day < min) || (max && day > max))}
                    onClick={() => {
                      setView(day);
                      onPick(day);
                    }}
                    onKeyDown={(e) => {
                      const offsets: Record<string, number> = {
                        ArrowLeft: -1,
                        ArrowRight: 1,
                        ArrowUp: -7,
                        ArrowDown: 7,
                        Home: -col,
                        End: 6 - col,
                      };
                      if (e.key in offsets) {
                        e.preventDefault();
                        move(addDays(day, offsets[e.key]));
                      }
                      if (e.key === 'PageUp' || e.key === 'PageDown') {
                        e.preventDefault();
                        move(addMonths(day, e.key === 'PageUp' ? -1 : 1));
                      }
                    }}
                  >
                    {Number(day.slice(8))}
                    {count > 0 && (
                      <span className="ui-calendar-dots" data-full={count >= fullAt}>
                        {Array.from({ length: Math.min(count, 3) }, (_, i) => (
                          <i key={i} />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
