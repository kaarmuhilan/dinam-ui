import { mount, key } from './dom';
import { act } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { IconButton, Tooltip } from '../src';

test('tooltip waits 300ms on focus, links the accessible description, works for aria-disabled and hides on Esc', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const view = await mount(<Tooltip content="Add a price first"><IconButton label="Publish" aria-disabled="true" aria-describedby="existing">Publish</IconButton></Tooltip>);
  try {
    const button = view.container.querySelector('button')!; await act(async () => button.focus());
    await act(async () => context.mock.timers.tick(299)); assert.equal(document.querySelector('[role=tooltip]'), null);
    await act(async () => context.mock.timers.tick(1)); const tooltip = document.querySelector('[role=tooltip]')!;
    assert.ok(tooltip); assert.equal(tooltip.textContent, 'Add a price first'); assert.equal(button.getAttribute('aria-describedby'), 'existing ' + tooltip.id);
    await key(button, 'Escape'); assert.equal(document.querySelector('[role=tooltip]'), null); assert.equal(button.getAttribute('aria-describedby'), 'existing');
  } finally { await view.unmount(); context.mock.timers.reset(); }
});
