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

test('tones map to roles and timings; negative stays; legacy error is negative; stack keeps 3', async context => {
  context.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  function Trigger() {
    const toast = useToast();
    return <>
      <button onClick={() => toast.show({ message: 'Bad', error: true })}>Legacy</button>
      <button onClick={() => toast.show({ message: 'Heads up', tone: 'warning', description: 'Due soon' })}>Warn</button>
      <button onClick={() => toast.show({ message: 'Info', tone: 'info' })}>Info</button>
    </>;
  }
  const view = await mount(<ToastProvider><Trigger /></ToastProvider>);
  try {
    const [legacy, warn, info] = view.container.querySelectorAll('button');
    await click(legacy);
    const alert = document.querySelector('[role="alert"]')!;
    assert.ok(alert.classList.contains('ui-toast-negative'));
    await click(warn);
    assert.match(document.querySelector('.ui-toast-warning')!.textContent!, /Heads up.*Due soon/);
    await act(async () => context.mock.timers.tick(7999));
    assert.ok(document.querySelector('.ui-toast-warning'));
    await act(async () => context.mock.timers.tick(1));
    assert.equal(document.querySelector('.ui-toast-warning'), null);
    assert.ok(document.querySelector('[role="alert"]'), 'negative stays until closed');
    await click(info); await click(info); await click(info);
    assert.equal(document.querySelectorAll('.ui-toast').length, 3, 'max three at once');
    assert.equal(document.querySelector('[role="alert"]'), null, 'oldest dropped first');
  } finally { await view.unmount(); context.mock.timers.reset(); }
});
