import { mount, click } from './dom';
import { act, useState } from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MoneyInput,
  PhoneInput,
  TimeInput,
  DurationInput,
  normalizePhone,
  COUNTRIES,
  parseMoney,
  parseTime,
} from '../src';
import { numberWords } from '../src/lib/numberWords';

test('Indian grouping, shorthand, decimal rupees, and amount in words', () => {
  for (const [text, value] of Object.entries({
    '85k': 85000,
    '1.5L': 150000,
    '1.5 lakh': 150000,
    '2cr': 20000000,
    '₹1,85,000': 185000,
    '0.01': 0.01,
  }))
    assert.equal(parseMoney(text), value);
  for (const invalid of ['', 'abc', '-20', '75.001']) assert.equal(parseMoney(invalid), null);
  assert.equal(numberWords(55500), 'Fifty-five thousand five hundred rupees');
  assert.equal(numberWords(150000), 'One lakh fifty thousand rupees');
  assert.equal(numberWords(10000000), 'One crore rupees');
});
test('phone and time inputs accept the supported formats', () => {
  for (const phone of ['9876543210', '09876543210', '+91-98765-43210', '91 98765 43210'])
    assert.equal(normalizePhone(phone), '+919876543210');
  for (const invalid of ['12345', '5876543210']) assert.equal(normalizePhone(invalid), '');
  for (const [text, minutes] of Object.entries({
    '6': 360,
    '6.30': 390,
    '630p': 1110,
    '18:30': 1110,
    noon: 720,
    midnight: 0,
    '3': 900,
    '03:00': 180,
  }))
    assert.equal(parseTime(text)?.minutes, minutes);
  assert.equal(parseTime('3')?.assumedPm, true);
  assert.equal(parseTime('24:51'), null);
});
async function type(input: HTMLInputElement, text: string, caret = text.length) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(input, text);
    input.setSelectionRange(caret, caret);
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}
test('money preserves caret, exposes the max fix, and masks salary', async () => {
  function Example() {
    const [value, setValue] = useState<number | null>(75000),
      [masked, setMasked] = useState(true);
    return (
      <MoneyInput
        label="Amount"
        value={value}
        onChange={setValue}
        max={75000}
        words
        masked={masked}
        onReveal={() => setMasked(false)}
      />
    );
  }
  const view = await mount(<Example />);
  try {
    const input = view.container.querySelector('input')!;
    assert.equal(input.value, '••••••');
    assert.doesNotMatch(view.container.textContent!, /thousand/);
    await click(view.container.querySelector('button')!);
    await type(input, '195000', 3);
    assert.equal(input.value, '1,95,000');
    assert.equal(input.selectionStart, 4);
    assert.equal(input.validity.valid, false);
    await click(view.container.querySelector('button')!);
    assert.equal(input.value, '75,000');
    assert.equal(input.validity.valid, true);
    assert.match(view.container.textContent!, /Seventy-five thousand/);
  } finally {
    await view.unmount();
  }
});
test('phone cleans pasted input, keeps partial drafts, and toggles WhatsApp', async () => {
  let saved = '';
  function Example() {
    const [phone, setPhone] = useState(''),
      [same, setSame] = useState(true);
    return (
      <PhoneInput
        label="Phone"
        value={phone}
        countries={[COUNTRIES[0]]}
        onChange={(value) => {
          saved = value;
          setPhone(value);
        }}
        whatsapp={{ same, onSameChange: setSame, value: '', onChange: () => {} }}
      />
    );
  }
  const view = await mount(<Example />);
  try {
    const input = view.container.querySelector('input')!;
    await type(input, '+91-98765 43210');
    assert.equal(input.value, '98765 43210');
    assert.equal(saved, '+919876543210');
    await type(input, '98765');
    assert.match(view.container.textContent!, /5 more digits/);
    assert.equal(saved, '');
    await type(input, '123');
    assert.match(view.container.textContent!, /start with 6/);
    await click(view.container.querySelector('[role=switch]')!);
    assert.equal(view.container.querySelectorAll('input').length, 2);
  } finally {
    await view.unmount();
  }
});
test('duration disables a preset crossing midnight', async () => {
  const view = await mount(<DurationInput label="Length" start={1320} value={60} onChange={() => {}} />);
  try {
    assert.ok(
      Array.from(view.container.querySelectorAll('button')).find((button) => button.textContent === '2h')
        ?.disabled,
    );
  } finally {
    await view.unmount();
  }
});

test('switching units preserves the rupee value and invalid drafts invalidate the field', async () => {
  let rupees: number | null = 5000;
  function Example() {
    const [value, setValue] = useState<number | null>(rupees);
    return (
      <MoneyInput
        label="Discount"
        value={value}
        allowPercent={{ of: 50000 }}
        onChange={(next) => {
          rupees = next;
          setValue(next);
        }}
      />
    );
  }
  const view = await mount(<Example />);
  try {
    const input = view.container.querySelector('input')!;
    await click(view.container.querySelectorAll('button')[1]);
    assert.equal(input.value, '10');
    await type(input, '12.5');
    assert.equal(rupees, 6250);
    await click(view.container.querySelectorAll('button')[0]);
    assert.equal(input.value, '6,250');
    await type(input, 'bad');
    assert.equal(rupees, null);
    assert.equal(input.validity.valid, false);
    await type(input, '0.01');
    assert.equal(rupees, 0.01);
    assert.equal(input.validity.valid, true);
  } finally {
    await view.unmount();
  }
});

test('typed time describes the assumption and clears a stale time on invalid input', async () => {
  let minutes: number | null = null;
  function Example() {
    const [value, setValue] = useState<number | null>(null);
    return (
      <TimeInput
        label="Ready by"
        value={value}
        onChange={(next) => {
          minutes = next;
          setValue(next);
        }}
      />
    );
  }
  const view = await mount(<Example />);
  try {
    const input = view.container.querySelector('input')!;
    await type(input, '3');
    assert.equal(minutes, 900);
    assert.match(view.container.textContent!, /Read as pm. Add “am” for morning/);
    await type(input, '33:90');
    assert.equal(minutes, null);
    assert.equal(input.validity.valid, false);
    await type(input, 'noon');
    assert.equal(minutes, 720);
    assert.equal(input.validity.valid, true);
  } finally {
    await view.unmount();
  }
});
