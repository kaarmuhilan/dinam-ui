import { mount, key, settle } from './dom';
import { useState } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Tabs } from '../src';

test('arrow keys and Home/End change selection and move focus', async () => {
  function Harness() { const [value, setValue] = useState('details'); return <Tabs label="Views" value={value} onChange={setValue} tabs={[{ id: 'details', label: 'Details' }, { id: 'packages', label: 'Packages' }]} />; }
  const view = await mount(<Harness />);
  try {
    const tabs = view.container.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs[0].focus(); await key(tabs[0], 'ArrowRight'); await settle();
    assert.equal(tabs[1].getAttribute('aria-selected'), 'true'); assert.equal(document.activeElement, tabs[1]);
    await key(tabs[1], 'Home'); await settle(); assert.equal(document.activeElement, tabs[0]);
    await key(tabs[0], 'End'); await settle(); assert.equal(document.activeElement, tabs[1]);
    await key(tabs[1], 'ArrowRight'); await settle(); assert.equal(document.activeElement, tabs[0]);
  } finally { await view.unmount(); }
});
