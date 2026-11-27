import { mount, click, key } from './dom';
import { act, useState } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { QtyStepper } from '../src';
async function type(input: HTMLInputElement, value: string) { await act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(input, value); input.dispatchEvent(new window.Event('input', { bubbles: true })); }); }
test('quantity buttons and arrows respect bounds, discard letters, and recover empty or zero on blur', async () => {
  function Harness() { const [value, setValue] = useState(1); return <QtyStepper label="Album quantity" value={value} min={1} max={20} onChange={setValue} />; }
  const view = await mount(<Harness />);
  try {
    const buttons = view.container.querySelectorAll('button'), input = view.container.querySelector('input')!;
    assert.equal(buttons[0].disabled, true); await click(buttons[0]); assert.equal(input.value, '1');
    await click(buttons[1]); assert.equal(input.value, '2'); await key(input, 'ArrowDown'); assert.equal(input.value, '1'); await key(input, 'ArrowUp'); assert.equal(input.value, '2');
    await type(input, '1a2b'); assert.equal(input.value, '12');
    await act(async () => input.focus()); await type(input, ''); await act(async () => input.blur()); assert.equal(input.value, '12');
    await act(async () => input.focus()); await type(input, '0'); await act(async () => input.blur()); assert.equal(input.value, '12');
    await type(input, '20'); assert.equal(buttons[1].disabled, true); await key(input, 'ArrowUp'); assert.equal(input.value, '20');
  } finally { await view.unmount(); }
});
