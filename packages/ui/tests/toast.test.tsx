import { mount, click } from './dom';
import { act } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ToastProvider, useToast } from '../src';

test('show renders a status, Undo calls its handler and expiry removes the toast', async context => {
  context.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  let undoCalls = 0;
  function Trigger() {
    const toast = useToast();
    return <><button onClick={() => toast.show({ message: 'Saved', undo: () => { undoCalls++; } })}>Show</button><button onClick={() => toast.show({ message: 'Expires' })}>Expiring</button></>;
  }
  const view = await mount(<ToastProvider><Trigger /></ToastProvider>);
  try {
    await click(view.container.querySelector('button')!);
    assert.match(document.querySelector('[role="status"]')!.textContent!, /Saved/);
    await click([...document.querySelectorAll('button')].find(node => node.textContent === 'Undo')!);
    assert.equal(undoCalls, 1); assert.equal(document.querySelector('[role="status"]'), null);
    await click(view.container.querySelectorAll('button')[1]);
    await act(async () => context.mock.timers.tick(4999));
    assert.ok(document.querySelector('[role="status"]'));
    await act(async () => context.mock.timers.tick(1));
    assert.equal(document.querySelector('[role="status"]'), null);
  } finally { await view.unmount(); context.mock.timers.reset(); }
});
