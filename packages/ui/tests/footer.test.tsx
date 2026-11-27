import { mount, click } from './dom';
import test from 'node:test';
import assert from 'node:assert/strict';
import { StickyFooter, type FooterStatus } from '../src';
const text = { saved: 'All changes saved', dirty: 'Unsaved changes', errors: 'Fix 2 fields to save', failed: "Couldn't save — your changes are still here." };
for (const status of Object.keys(text) as FooterStatus[]) test('footer status and buttons: ' + status, async () => {
  let cancelled = 0, saved = 0;
  const view = await mount(<StickyFooter status={status} errorCount={2} note="New bookings only" onCancel={() => cancelled++} onSave={() => saved++} />);
  try {
    assert.match(view.container.querySelector('[aria-live=polite]')!.textContent!, new RegExp(text[status]));
    const buttons = view.container.querySelectorAll('button'); assert.equal(buttons[0].disabled, status === 'saved'); assert.equal(buttons[1].disabled, status === 'saved');
    await click(buttons[0]); await click(buttons[1]); assert.equal(cancelled, status === 'saved' ? 0 : 1); assert.equal(saved, status === 'saved' ? 0 : 1);
  } finally { await view.unmount(); }
});
test('saving disables both footer actions and exposes a loading state', async () => {
  const view = await mount(<StickyFooter status="dirty" saving onCancel={() => { throw Error('cancelled'); }} onSave={() => { throw Error('saved'); }} />);
  try { const buttons = view.container.querySelectorAll('button'); assert.ok(buttons[0].disabled && buttons[1].disabled); assert.equal(buttons[1].getAttribute('aria-busy'), 'true'); assert.match(buttons[1].textContent!, /Saving/); } finally { await view.unmount(); }
});
