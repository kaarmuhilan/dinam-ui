import { mount, click, key } from './dom';
import { act, useState } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { SearchInput } from '../src';
async function type(input: HTMLInputElement, value: string) { await act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(input, value); input.dispatchEvent(new window.Event('input', { bubbles: true })); }); }

test('search debounce fires once after a burst; clear cancels the pending value and refocuses', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] }); const calls: string[] = [];
  function Harness() { const [value, setValue] = useState(''); return <SearchInput label="Search" value={value} debounceMs={250} onChange={next => { calls.push(next); setValue(next); }} />; }
  const view = await mount(<Harness />);
  try {
    const input = view.container.querySelector('input')!;
    await type(input, 'a'); await act(async () => context.mock.timers.tick(80)); await type(input, 'ab'); await type(input, 'abc');
    assert.equal(input.value, 'abc'); await act(async () => context.mock.timers.tick(249)); assert.deepEqual(calls, []);
    await act(async () => context.mock.timers.tick(1)); assert.deepEqual(calls, ['abc']);
    await type(input, 'pending'); await click(view.container.querySelector('button')!); assert.equal(input.value, ''); assert.equal(document.activeElement, input);
    await act(async () => context.mock.timers.tick(300)); assert.deepEqual(calls, ['abc', '']);
  } finally { await view.unmount(); context.mock.timers.reset(); }
});
test('shortcut ignores other editing fields, focuses from elsewhere, and Esc clears and blurs', async () => {
  function Harness() { const [value, setValue] = useState('query'); return <><SearchInput label="Search" value={value} onChange={setValue} shortcut="/" /><input aria-label="Other" /><textarea /></>; }
  const view = await mount(<Harness />);
  try {
    const inputs = view.container.querySelectorAll('input'), textarea = view.container.querySelector('textarea')!;
    await key(document.body, '/'); assert.equal(document.activeElement, inputs[0]);
    await key(inputs[0], 'Escape'); assert.equal(inputs[0].value, ''); assert.notEqual(document.activeElement, inputs[0]);
    await act(async () => inputs[1].focus()); await key(inputs[1], '/'); assert.equal(document.activeElement, inputs[1]);
    await act(async () => textarea.focus()); await key(textarea, '/'); assert.equal(document.activeElement, textarea);
  } finally { await view.unmount(); }
});
