/** @jsxRuntime automatic */
import { useState } from 'react';
import { DatePicker, DateTimePicker, type DateTimeValue } from '../index';
export default { title: 'DS5 Date picker' };
const markedDays = { '2026-12-12': 2, '2026-12-13': 1 };
export function Dates() {
  const [date, setDate] = useState<string | null>('2026-12-12');
  const [empty, setEmpty] = useState<string | null>(null);
  return (
    <div className="grid gap-4">
      <DatePicker label="Event date" value={date} onChange={setDate} markedDays={markedDays} />
      <DatePicker label="Empty" value={empty} onChange={setEmpty} />
      <DatePicker
        label="Invalid date"
        value={null}
        onChange={setEmpty}
        error="February has 28 days in 2027."
      />
      <DatePicker label="Disabled" value={date} onChange={setDate} disabled />
    </div>
  );
}
export function ReportingRange() {
  const [value, setValue] = useState({ from: '2026-11-01', to: '2026-11-30' });
  return <DatePicker mode="range" label="Reporting period" value={value} onChange={setValue} />;
}
export function ShootDateAndTime() {
  const [slot, setSlot] = useState<DateTimeValue>({
    date: '2026-12-12',
    start: '18:30',
    end: '22:30',
    timeTbc: false,
  });
  return (
    <DateTimePicker
      label="Shoot date and time"
      value={slot}
      onChange={setSlot}
      allowTimeTbc
      markedDays={markedDays}
      busySlots={{ '2026-12-12': [{ start: '16:00', end: '20:00', label: 'Reception' }] }}
    />
  );
}
