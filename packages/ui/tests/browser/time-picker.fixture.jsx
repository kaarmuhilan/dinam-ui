import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TimePicker, DateTimePicker, DatePicker } from '../../dist/index.js';
function Fixture() {
  const [time, setTime] = useState('07:30');
  const [date, setDate] = useState('2026-12-12');
  const [range, setRange] = useState({ from: '2026-12-12', to: '2026-12-20' });
  const [slot, setSlot] = useState({ date: '2026-12-12', start: '18:30', end: '22:30', timeTbc: false });
  return <div style={{ padding: 24, display: 'grid', gap: 24 }}>
    <h1>Time picker</h1>
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
      <TimePicker label="Ready by" name="ready" value={time} onChange={setTime} />
      <TimePicker label="Shoot start" value={time} onChange={setTime} min="06:00" max="22:00" />
      <TimePicker label="Muhurtham" value={null} onChange={() => {}} optional />
      <TimePicker label="Small" value={time} onChange={setTime} size="sm" />
      <TimePicker label="Disabled" value={time} onChange={setTime} disabled />
      <TimePicker label="Read-only" value={time} onChange={setTime} readOnly />
    </div>
    <DatePicker label="Event date" value={date} onChange={setDate} markedDays={{ '2026-12-12': 2 }} />
    <DatePicker mode="range" label="Report period" value={range} onChange={setRange} />
    <DateTimePicker label="Shoot date and time" value={slot} onChange={setSlot} allowTimeTbc
      busySlots={{'2026-12-12': [{start:'16:00',end:'20:00',label:'Reception'}]}} />
    <div className="clipped-fixture" style={{ position: 'fixed', bottom: 12, right: 12, width: 220, height: 90, overflow: 'hidden', background: '#eef4f4' }}>
      <TimePicker label="Clipped card" value={time} onChange={setTime} />
    </div>
  </div>;
}
createRoot(document.getElementById('root')).render(<Fixture />);
