/** @jsxRuntime automatic */
import { useState } from 'react';
import { TimePicker, type TimePickerProps } from '../index';
export default { title: 'DS16 Time picker' };
function Example(props: Partial<TimePickerProps>) {
  const [value, setValue] = useState<string | null>(props.value ?? null);
  return <TimePicker label="Ready by" {...props} value={value} onChange={setValue} />;
}
export function TryIt() {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 24 }}>
    <Example value="07:30" step={15} helper="15-minute steps, all day. Makeup and follow-ups." />
    <Example label="Shoot start" value="10:00" step={30} min="06:00" max="22:00" />
    <Example label="Muhurtham" optional />
  </div>;
}
export function States() {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 24 }}>
    <Example label="Empty" helper="Type a time or pick one" />
    <Example label="Filled" value="07:30" />
    <Example label="Morning hours" morningHours helper="Try 5 for 5:00 am" />
    <Example label="Read as pm" helper="Try 5 for 5:00 pm" />
    <Example label="Error" value="07:30" error="Try 6:30, 630p or 18:30" />
    <Example label="Out of range" value="23:30" min="06:00" max="22:00" />
    <Example label="Required" required />
    <Example label="Disabled" value="07:30" disabled />
    <Example label="Read-only" value="08:15" readOnly helper="From the customer’s card" />
    <Example label="Small" value="06:45" size="sm" />
    <Example label="Optional" optional />
    <Example label="Open the list" value="04:45" />
  </div>;
}
