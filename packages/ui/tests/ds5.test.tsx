import { mount, click, key, settle } from './dom';
import { act } from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import { DateTimePicker, DatePicker, type DateTimeValue } from '../src';
import { parseDate, monthGrid, rangePresets, studioToday } from '../src/lib/dates';

test('studio dates use day-first parsing, Sunday grids and April financial years', () => {
  const today = '2026-11-29';
  for (const input of ['14 feb', '14 Feb 2027', '14/02/27', '2027-02-14'])
    assert.equal(parseDate(input, today).date, '2027-02-14');
  assert.equal(parseDate('25/12', today).date, '2026-12-25');
  assert.equal(parseDate('next sat', today).date, '2026-12-05');
  assert.equal(parseDate('tomorrow', today).date, '2026-11-30');
  assert.equal(parseDate('29/2/27', today).error, 'February has 28 days in 2027.');
  assert.equal(monthGrid('2026-12-12')[0], '2026-11-29');
  assert.deepEqual(rangePresets('2027-03-31').find((p) => p.label === 'This FY')?.value, {
    from: '2026-04-01',
    to: '2027-03-31',
  });
  assert.equal(studioToday('Asia/Kolkata', new Date('2026-12-31T20:00:00Z')), '2027-01-01');
});
test('typed date, disabled bounds, keyboard selection, escape and focus restoration', async () => {
  let date: string | null = null;
  const view = await mount(
    <DatePicker
      label="Event"
      value="2026-12-12"
      minDate="2026-12-12"
      maxDate="2026-12-20"
      onChange={(d) => {
        date = d;
      }}
    />,
  );
  try {
    const input = view.container.querySelector('input')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(
        input,
        '14 Dec 2026',
      );
      input.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    assert.equal(date, '2026-12-14');
    const open = view.container.querySelector('button')!;
    await click(open);
    const day = (value: string) =>
      view.container.querySelector<HTMLButtonElement>('[data-day="' + value + '"]')!;
    assert.equal(day('2026-12-11').disabled, true);
    assert.equal(day('2026-12-21').disabled, true);
    await key(day('2026-12-12'), 'ArrowRight');
    await settle();
    assert.equal(document.activeElement, day('2026-12-13'));
    await click(day('2026-12-13'));
    assert.equal(date, '2026-12-13');
    await click(open);
    await key(view.container.querySelector('dialog')!, 'Escape');
    assert.equal(document.activeElement, open);
  } finally {
    await view.unmount();
  }
});
test('range only publishes on Apply', async () => {
  let applied;
  const view = await mount(
    <DatePicker
      mode="range"
      label="Report"
      value={{ from: '2026-12-12', to: '2026-12-20' }}
      onChange={(r) => {
        applied = r;
      }}
    />,
  );
  try {
    await click(view.container.querySelector('button')!);
    for (const d of ['2026-12-17', '2026-12-14'])
      await click(view.container.querySelector('[data-day="' + d + '"]')!);
    assert.equal(applied, undefined);
    await click([...view.container.querySelectorAll('button')].find((b) => b.textContent === 'Apply')!);
    assert.deepEqual(applied, { from: '2026-12-14', to: '2026-12-17' });
  } finally {
    await view.unmount();
  }
});
test('full day is eight hours, overlaps remain selectable, TBC clears times', async () => {
  let saved: DateTimeValue | undefined;
  const view = await mount(
    <DateTimePicker
      label="Shoot"
      allowTimeTbc
      value={{ date: '2026-12-12', start: '09:00', end: '10:00', timeTbc: false }}
      busySlots={{ '2026-12-12': [{ start: '16:30', end: '18:00', label: 'Reception' }] }}
      onChange={(v) => {
        saved = v;
      }}
    />,
  );
  const button = (label: string) =>
    [...view.container.querySelectorAll('button')].find((b) => b.textContent === label)!;
  try {
    const open = view.container.querySelector('button')!;
    await click(open);
    await click(button('Full day'));
    assert.match(view.container.textContent!, /Overlaps Reception/);
    await click(button('Done'));
    assert.deepEqual(saved, { date: '2026-12-12', start: '09:00', end: '17:00', timeTbc: false });
    await click(open);
    await click(view.container.querySelector('[role=switch]')!);
    await click(button('Done'));
    assert.deepEqual(saved, { date: '2026-12-12', start: null, end: null, timeTbc: true });
  } finally {
    await view.unmount();
  }
});
