import { mount, key, settle, until } from './dom';
import { useState, act } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Select } from '../src';

const options = Array.from({ length: 12 }, (_, index) => ({ value: String(index + 1), label: 'Option ' + (index + 1), icon: <span data-testid="option-icon">★</span>, meta: 'Meta ' + (index + 1) }));
function Harness() {
  const [value, setValue] = useState('');
  return <Select aria-label="Choose option" value={value} onChange={setValue} options={options} />;
}
test('keyboard opens, moves and selects an option, preserving icons and meta', async () => {
  const view = await mount(<Harness />);
  try {
    const button = view.container.querySelector('button')!;
    await act(async () => button.focus()); await key(button, 'ArrowDown'); await settle();
    const list = document.querySelector('[role="listbox"]')!;
    assert.ok(list);
    assert.equal(document.querySelectorAll('[role="option"]').length, 12);
    assert.ok(list.querySelector('[data-testid="option-icon"]'));
    assert.match(list.textContent!, /Meta 1/);
    await key(list, 'ArrowDown'); await key(list, 'Enter'); await settle();
    assert.match(button.textContent!, /Option 2/);
    assert.ok(await until(() => document.querySelector('[role="listbox"]') === null), 'listbox closes after selecting');
  } finally { await view.unmount(); }
});
test('ten or more options expose search and filter the list', async () => {
  const view = await mount(<Harness />);
  try {
    const button = view.container.querySelector('button')!;
    await act(async () => button.focus()); await key(button, 'ArrowDown'); await settle();
    const input = document.querySelector<HTMLInputElement>('[aria-label="Search options"]')!;
    assert.ok(input);
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(input, 'Option 12');
      input.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    const visible = document.querySelectorAll('[role="option"]');
    assert.equal(visible.length, 1); assert.match(visible[0].textContent!, /Option 12/);
  } finally { await view.unmount(); }
});
