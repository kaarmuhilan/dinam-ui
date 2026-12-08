import { mount, click } from './dom';
import { act, useState } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ConfirmDialogProvider, Dialog, ToastProvider, useConfirmDialog, useToast } from '../src';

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
    assert.equal(undoCalls, 1);
    assert.ok(document.querySelector('.ui-toast[data-closing="true"]'));
    await act(async () => context.mock.timers.tick(230));
    assert.equal(document.querySelector('[role="status"]'), null);
    await click(view.container.querySelectorAll('button')[1]);
    await act(async () => context.mock.timers.tick(4999));
    assert.ok(document.querySelector('[role="status"]'));
    await act(async () => context.mock.timers.tick(1));
    await act(async () => context.mock.timers.tick(230));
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
    await act(async () => context.mock.timers.tick(230));
    assert.equal(document.querySelector('.ui-toast-warning'), null);
    assert.ok(document.querySelector('[role="alert"]'), 'negative stays until closed');
    await click(info); await click(info); await click(info);
    assert.equal(document.querySelectorAll('.ui-toast').length, 3, 'max three at once');
    assert.equal(document.querySelector('[role="alert"]'), null, 'oldest dropped first');
  } finally { await view.unmount(); context.mock.timers.reset(); }
});

test('toasts show with an open overlay, wait through exit, and start their lifetime after it', async context => {
  context.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  function Editor() {
    const [open, setOpen] = useState(true);
    const toast = useToast();
    return <Dialog open={open} title="Edit" onClose={() => setOpen(false)}>
      <button onClick={() => toast.show({ message: 'Still editing', duration: 0 })}>Preview</button>
      <button onClick={() => { toast.show({ message: 'Saved', duration: 100 }); setOpen(false); }}>Save</button>
    </Dialog>;
  }
  const view = await mount(<ToastProvider><Editor /></ToastProvider>);
  try {
    const [preview, save] = view.container.querySelectorAll('.ui-modal-content button');
    await click(preview);
    assert.equal(document.querySelector('.ui-toast b')?.textContent, 'Still editing');
    await click(save);
    assert.equal(document.querySelectorAll('.ui-toast').length, 1);
    await act(async () => context.mock.timers.tick(249));
    assert.equal(document.querySelectorAll('.ui-toast').length, 1);
    await act(async () => context.mock.timers.tick(1));
    assert.equal(document.querySelector('.ui-modal'), null);
    const saved = document.querySelectorAll('.ui-toast')[1];
    assert.equal(saved.querySelector('b')?.textContent, 'Saved');
    assert.equal(saved.getAttribute('data-closing'), 'false');
    await act(async () => context.mock.timers.tick(100));
    assert.equal(saved.getAttribute('data-closing'), 'true');
  } finally { await view.unmount(); context.mock.timers.reset(); }
});

test('a queued Undo expires at its absolute deadline even during overlay exit', async context => {
  context.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  function Editor() {
    const [open, setOpen] = useState(true);
    const toast = useToast();
    return <Dialog open={open} title="Edit" onClose={() => setOpen(false)}>
      <button onClick={() => {
        setOpen(false);
        toast.show({ message: 'Undo edit', undo: () => {}, expiresAt: new Date(1050).toISOString() });
      }}>Save</button>
    </Dialog>;
  }
  const view = await mount(<ToastProvider><Editor /></ToastProvider>);
  try {
    await click(view.container.querySelector('.ui-modal-content button')!);
    await act(async () => context.mock.timers.tick(250));
    assert.equal(document.querySelector('.ui-modal'), null);
    assert.equal(document.querySelector('.ui-toast'), null);
  } finally { await view.unmount(); context.mock.timers.reset(); }
});

test('a toast from a resolved confirmation waits for the confirmation exit', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  function Trigger() {
    const confirm = useConfirmDialog();
    const toast = useToast();
    return <button onClick={async () => { if (await confirm({ title: 'Continue?' })) toast.show({ message: 'Done' }); }}>Ask</button>;
  }
  const view = await mount(<ToastProvider><ConfirmDialogProvider><Trigger /></ConfirmDialogProvider></ToastProvider>);
  try {
    await click(view.container.querySelector('button')!);
    const panel = view.container.querySelector('[role=alertdialog]')!;
    await click([...panel.querySelectorAll('button')].find(button => button.textContent === 'Confirm')!);
    assert.ok(panel.hasAttribute('inert'));
    assert.equal(document.querySelector('.ui-toast'), null);
    await act(async () => context.mock.timers.tick(250));
    assert.equal(panel.isConnected, false);
    assert.equal(document.querySelector('.ui-toast b')?.textContent, 'Done');
  } finally { await view.unmount(); context.mock.timers.reset(); }
});
