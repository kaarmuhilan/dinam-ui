import { mount, click, key } from './dom';
import { act, useState } from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import { TimePicker, TimeInput, parseTime, toClock, fromClock, type TimePickerProps } from '../src';
import { TimeOptionGrid } from '../src/field/TimeOptionGrid';

async function type(input: HTMLInputElement, value: string) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}
async function blur(input: HTMLInputElement) {
  await act(async () => input.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true })));
}
function Controlled(props: Partial<TimePickerProps>) {
  const [value, setValue] = useState<string | null>(props.value ?? '07:30');
  return <TimePicker label="Ready by" {...props} value={value} onChange={(v, info) => { setValue(v); props.onChange?.(v, info); }} />;
}
test('time parsing, ambiguous hours and strict clock conversion', () => {
  for (const [input, minutes] of [['6', 360], ['630', 390], ['6.30', 390], ['630p', 1110], ['6:30 pm', 1110], ['18:30', 1110], ['noon', 720], ['midnight', 0]] as const)
    assert.equal(parseTime(input)?.minutes, minutes);
  assert.deepEqual(parseTime('5'), { minutes: 1020, assumedPm: true });
  assert.deepEqual(parseTime('5', { morningHours: true }), { minutes: 300, assumedPm: false });
  for (const invalid of ['24:00', '7.75', '13pm', '0am', '-1', '']) assert.equal(parseTime(invalid), null);
  assert.equal(toClock('05:00'), 300);
  assert.equal(toClock('24:00'), null);
  assert.equal(toClock('5:00'), null);
  assert.equal(fromClock(1110), '18:30');
  assert.equal(fromClock(1440), null);
});
test('grouped grid covers the day, step and disabled bounds', async () => {
  const view = await mount(<TimeOptionGrid id="time" label="Time" value={390} step={15} onPick={() => {}} />);
  try {
    assert.equal(view.container.querySelectorAll('[role=option]').length, 84);
    assert.equal(view.container.querySelector('[role=option]')?.id, 'time-opt-0300');
    assert.equal([...view.container.querySelectorAll('[role=option]')].slice(-1)[0]?.id, 'time-opt-2345');
    assert.equal(view.container.querySelectorAll('[role=group]').length, 4);
  } finally { await view.unmount(); }
});
test('typing echoes, tidies on blur and retains invalid drafts', async () => {
  let stored: string | null = null;
  const view = await mount(<Controlled onChange={v => { stored = v; }} />);
  try {
    const input = view.container.querySelector('input')!;
    await act(async () => input.focus());
    await type(input, '630p');
    assert.equal(stored, '18:30');
    assert.equal(view.container.querySelector('.ui-time-echo')?.textContent, '6:30 pm');
    assert.equal(view.container.querySelector('[role=listbox]'), null);
    await blur(input);
    assert.equal(input.value, '6:30 pm');
    await type(input, '7.75');
    await blur(input);
    assert.equal(input.value, '7.75');
    assert.equal(input.getAttribute('aria-invalid'), 'true');
    assert.match(input.validationMessage, /Try 6:30/);
  } finally { await view.unmount(); }
});
test('keyboard picks, Escape twice restores committed text, Tab and outside close without picking', async () => {
  const view = await mount(<Controlled />);
  try {
    const input = view.container.querySelector('input')!;
    await key(input, 'ArrowDown');
    assert.equal(input.getAttribute('aria-expanded'), 'true');
    assert.match(input.getAttribute('aria-activedescendant')!, /0730$/);
    await key(input, 'ArrowDown'); await key(input, 'Enter');
    assert.equal(input.value, '7:45 am');
    assert.equal(document.activeElement, input);
    await type(input, '830p'); await key(input, 'ArrowDown');
    await key(input, 'Escape'); assert.equal(input.value, '830p');
    await key(input, 'Escape'); assert.equal(input.value, '7:45 am');
    await key(input, 'ArrowDown'); await key(input, 'End');
    assert.match(input.getAttribute('aria-activedescendant')!, /2345$/);
    await key(input, 'Tab'); assert.equal(input.value, '7:45 am');
    await key(input, 'ArrowDown');
    await act(async () => document.body.dispatchEvent(new window.Event('pointerdown', { bubbles: true })));
    assert.equal(input.getAttribute('aria-expanded'), 'false');
  } finally { await view.unmount(); }
});
test('range limits block picking and form validation, required and external errors', async () => {
  const view = await mount(<form><Controlled value={null} required min="06:00" max="22:00" /></form>);
  try {
    const input = view.container.querySelector('input')!;
    await type(input, '23:00');
    assert.match(input.validationMessage, /between 6:00 am and 10:00 pm/);
    await key(input, 'ArrowDown');
    const option = [...view.container.querySelectorAll('[role=option]')].find(el => el.getAttribute('aria-label') === '11:00 pm')!;
    assert.equal(option.getAttribute('aria-disabled'), 'true');
    await click(option); assert.equal(input.value, '23:00');
    await key(input, 'Home'); await key(input, 'Enter'); assert.equal(input.value, '6:00 am');
    await type(input, '');
    await act(async () => { assert.equal(view.container.querySelector('form')!.checkValidity(), false); });
    assert.match(view.container.textContent!, /Add a time/);
  } finally { await view.unmount(); }
  const external = await mount(<Controlled error="Unavailable" />);
  try { assert.equal(external.container.querySelector('input')!.validationMessage, 'Unavailable'); }
  finally { await external.unmount(); }
});
test('morningHours, readonly, disabled and legacy minutes wrapper', async () => {
  const morning = await mount(<Controlled morningHours />);
  try { await type(morning.container.querySelector('input')!, '5'); assert.doesNotMatch(morning.container.textContent!, /Read as pm/); }
  finally { await morning.unmount(); }
  const photo = await mount(<Controlled />);
  try { await type(photo.container.querySelector('input')!, '5'); assert.match(photo.container.textContent!, /Read as pm/); }
  finally { await photo.unmount(); }
  const ro = await mount(<Controlled readOnly />);
  try { assert.equal(ro.container.querySelector('button'), null); await key(ro.container.querySelector('input')!, 'ArrowDown'); assert.equal(ro.container.querySelector('[role=listbox]'), null); }
  finally { await ro.unmount(); }
  const disabled = await mount(<Controlled disabled />);
  try { assert.equal(disabled.container.querySelector('input')!.disabled, true); assert.match(disabled.container.textContent!, /Set by the package/); }
  finally { await disabled.unmount(); }
  let minutes: number | null = null;
  const legacy = await mount(<TimeInput label="Legacy" value={450} onChange={v => { minutes = v; }} />);
  try { await type(legacy.container.querySelector('input')!, '630p'); assert.equal(minutes, 1110); }
  finally { await legacy.unmount(); }
});
test('mobile uses native time input and retains small size and minute step', async () => {
  const original = window.matchMedia;
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }) });
  let value: string | null = null;
  const view = await mount(<Controlled size="sm" step={30} min="06:00" max="22:00" onChange={v => { value = v; }} />);
  try {
    const native = view.container.querySelector<HTMLInputElement>('input[type=time]')!;
    assert.equal(native.step, '1800');
    assert.equal(native.min, '06:00');
    await type(native, '18:30');
    assert.equal(value, '18:30');
    assert.equal(view.container.querySelector<HTMLInputElement>('[role=combobox]')!.value, '6:30 pm');
    await click(view.container.querySelector('button')!);
    assert.equal(view.container.querySelector('[role=listbox]'), null);
    assert.equal(view.container.querySelector('.ui-time-picker')?.getAttribute('data-size'), 'sm');
  } finally { await view.unmount(); Object.defineProperty(window, 'matchMedia', { configurable: true, value: original }); }
});
