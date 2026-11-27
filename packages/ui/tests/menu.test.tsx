import { mount, click, key, settle } from './dom';
import { act } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { IconButton, Menu, MenuItem, MenuSeparator } from '../src';

test('Headless Menu opens, moves with arrows, selects with Enter, and Esc restores trigger focus', async () => {
  const chosen: string[] = [];
  const view = await mount(<Menu trigger={<IconButton label="More">More</IconButton>}><MenuItem onSelect={() => chosen.push('view')}>View</MenuItem><MenuSeparator /><MenuItem onSelect={() => chosen.push('delete')}>Delete</MenuItem></Menu>);
  try {
    const button = view.container.querySelector('button')!; assert.equal(button.textContent, 'More'); await act(async () => button.focus()); await click(button); await settle();
    const panel = document.querySelector('[role=menu]')!; assert.ok(panel);
    await key(panel, 'ArrowDown'); await key(panel, 'ArrowDown'); await key(panel, 'Enter'); await settle();
    assert.deepEqual(chosen, ['delete']); assert.equal(document.querySelector('[role=menu]'), null); assert.equal(document.activeElement, button);
    await click(button); await settle(); await key(document.querySelector('[role=menu]')!, 'Escape'); await settle();
    assert.equal(document.querySelector('[role=menu]'), null); assert.equal(document.activeElement, button);
  } finally { await view.unmount(); }
});
