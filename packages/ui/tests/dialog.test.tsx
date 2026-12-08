import { mount, click, key, settle, until } from './dom';
import { act, useEffect, useState } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Dialog, Drawer, ConfirmDialogProvider, useConfirmDialog } from '../src';

for (const Component of [Dialog, Drawer]) {
  test(`${Component.name} opens, labels the modal, traps focus, closes with Esc and restores focus`, async () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      return <><button onClick={() => setOpen(true)}>Open</button><Component open={open} title="Edit item" description="Review details" onClose={() => setOpen(false)}><button>Last action</button></Component></>;
    }
    const view = await mount(<Harness />);
    try {
      const trigger = view.container.querySelector('button')!;
      trigger.focus(); await click(trigger); await settle();
      const panel = view.container.querySelector('[role="dialog"]')!;
      assert.equal(panel.getAttribute('aria-modal'), 'true');
      assert.equal(document.getElementById(panel.getAttribute('aria-labelledby')!)?.textContent, 'Edit item');
      assert.equal(document.getElementById(panel.getAttribute('aria-describedby')!)?.textContent, 'Review details');
      const buttons = panel.querySelectorAll('button');
      assert.equal(document.activeElement, buttons[0]);
      buttons[buttons.length - 1].focus(); await key(buttons[buttons.length - 1], 'Tab');
      assert.equal(document.activeElement, buttons[0]);
      await key(buttons[0], 'Tab', true); assert.equal(document.activeElement, buttons[buttons.length - 1]);
      await key(panel, 'Escape');
      assert.equal(panel.hasAttribute('aria-modal'), false);
      assert.ok(await until(() => !panel.isConnected));
      assert.equal(document.activeElement, trigger);
    } finally { await view.unmount(); }
  });
}

test('confirmation provider and hook share their context and resolve the selected action', async () => {
  let result: boolean | undefined;
  function Trigger() {
    const confirm = useConfirmDialog();
    return <button onClick={() => void confirm({ title: 'Delete item?', variant: 'danger' }).then(value => { result = value; })}>Ask</button>;
  }
  const view = await mount(<ConfirmDialogProvider><Trigger /></ConfirmDialogProvider>);
  try {
    await click(view.container.querySelector('button')!);
    const panel = view.container.querySelector('[role="alertdialog"]')!;
    await click([...panel.querySelectorAll('button')].find(node => node.textContent === 'Confirm')!);
    assert.equal(result, true);
  } finally { await view.unmount(); }
});

async function finishTrack(element: Element, animationName: string) {
  const event = Object.assign(new Event('animationend', { bubbles: true }), { animationName });
  await act(async () => { element.dispatchEvent(event); });
}

for (const Component of [Dialog, Drawer]) {
  test(Component.name + ' retains cleared fields, blocks repeat Save, and waits for both exit tracks', async () => {
    let saves = 0;
    function Editor() {
      const [item, setItem] = useState<string | null>(null);
      return <><button onClick={() => setItem('Kavin')}>Edit</button>
        <Component open={item !== null} onClose={() => setItem(null)} title={item && 'Edit ' + item}
          description={item && 'Booking details'} footer={item && <button onClick={() => { saves++; setItem(null); }}>Save</button>}>
          {item && <input defaultValue={item} />}
        </Component></>;
    }
    const view = await mount(<Editor />);
    try {
      const trigger = view.container.querySelector('button')!;
      trigger.focus();
      await click(trigger);
      const panel = view.container.querySelector('[role=dialog]')!;
      const save = panel.querySelector('footer button')!;
      await click(save);
      assert.equal(panel.querySelector('h2')?.textContent, 'Edit Kavin');
      assert.equal(panel.querySelector('p')?.textContent, 'Booking details');
      assert.equal(panel.querySelector('input')?.value, 'Kavin');
      assert.equal(panel.querySelector('footer button'), save);
      assert.equal(panel.hasAttribute('aria-modal'), false);
      assert.equal(panel.hasAttribute('inert'), true);
      await click(save);
      assert.equal(saves, 1);
      await finishTrack(save, 'ui-panel-out');
      await finishTrack(panel, Component === Drawer ? 'ui-panel-out' : 'ui-sheet-out');
      assert.ok(panel.isConnected);
      await finishTrack(panel.parentElement!, 'ui-backdrop-out');
      assert.equal(panel.isConnected, false);
      assert.equal(document.activeElement, trigger);
    } finally { await view.unmount(); }
  });
}

test('fallback releases overlapping locks, including when the lower dialog closes first', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const original = document.body.style.overflow;
  document.body.style.overflow = 'scroll';
  function Layers() {
    const [first, setFirst] = useState(false);
    const [second, setSecond] = useState(false);
    return <><button onClick={() => setFirst(true)}>Edit</button>
      <Dialog open={first} onClose={() => setFirst(false)} title="One"><button onClick={() => setSecond(true)}>More</button></Dialog>
      <Drawer open={second} onClose={() => setSecond(false)} title="Two"><button onClick={() => setFirst(false)}>Finish first</button></Drawer></>;
  }
  const view = await mount(<Layers />);
  try {
    const trigger = view.container.querySelector('button')!;
    trigger.focus(); await click(trigger);
    const more = view.container.querySelector('.ui-modal-content button') as HTMLElement;
    more.focus(); await click(more);
    await click(view.container.querySelector('aside .ui-modal-content button')!);
    await act(async () => context.mock.timers.tick(250));
    assert.equal(view.container.querySelectorAll('[role=dialog]').length, 1);
    assert.ok(document.documentElement.hasAttribute('data-ui-modal'));
    assert.equal(document.body.style.overflow, 'scroll');
    await key(document.body, 'Escape');
    assert.ok(document.documentElement.hasAttribute('data-ui-modal'));
    assert.equal(document.body.style.overflow, 'scroll');
    await act(async () => context.mock.timers.tick(250));
    assert.equal(view.container.querySelector('.ui-modal'), null);
    assert.equal(document.body.style.overflow, 'scroll');
    assert.equal(document.documentElement.hasAttribute('data-ui-modal'), false);
    assert.equal(document.activeElement, trigger);
  } finally {
    await view.unmount(); document.body.style.overflow = original; context.mock.timers.reset();
  }
});

test('reopening cancels pending exit and direct unmount releases focus and lock immediately', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  function Harness() {
    const [open, setOpen] = useState(false);
    const [mounted, setMounted] = useState(true);
    return <><button onClick={() => setOpen(true)}>Open</button>
      {mounted && <Dialog open={open} onClose={() => setOpen(false)} title="Edit"><button onClick={() => setMounted(false)}>Unmount</button></Dialog>}</>;
  }
  const view = await mount(<Harness />);
  try {
    const trigger = view.container.querySelector('button')!;
    trigger.focus(); await click(trigger);
    await key(document.body, 'Escape'); await click(trigger);
    await act(async () => context.mock.timers.tick(500));
    assert.ok(view.container.querySelector('[aria-modal=true]:not([inert])'));
    await click(view.container.querySelector('.ui-modal-content button')!);
    assert.equal(document.body.style.overflow, '');
    assert.equal(document.activeElement, trigger);
  } finally { await view.unmount(); context.mock.timers.reset(); }
});

test('reduced motion closes immediately', async () => {
  const media = Object.getOwnPropertyDescriptor(window, 'matchMedia')!;
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => ({ matches: true }) });
  function Editor() {
    const [open, setOpen] = useState(true);
    return <Dialog open={open} title="Edit" onClose={() => setOpen(false)}>Details</Dialog>;
  }
  const view = await mount(<Editor />);
  try {
    await key(document.body, 'Escape');
    assert.equal(view.container.querySelector('.ui-modal'), null);
    assert.equal(document.body.style.overflow, '');
  } finally { await view.unmount(); Object.defineProperty(window, 'matchMedia', media); }
});

test('close button, Cancel, backdrop and caller-handled Back share the same exit', async () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    useEffect(() => {
      const back = () => setOpen(false);
      window.addEventListener('popstate', back);
      return () => window.removeEventListener('popstate', back);
    }, []);
    return <><button onClick={() => setOpen(true)}>Edit</button>
      <Dialog open={open} title="Edit" onClose={() => setOpen(false)}
        footer={<button onClick={() => setOpen(false)}>Cancel</button>}>Details</Dialog></>;
  }
  const view = await mount(<Harness />);
  try {
    const trigger = view.container.querySelector('button')!;
    for (const path of ['close', 'cancel', 'outside', 'back']) {
      trigger.focus(); await click(trigger);
      const root = view.container.querySelector('.ui-modal')!;
      const panel = root.querySelector('[role=dialog]')!;
      if (path === 'close') await click(panel.querySelector('header button')!);
      if (path === 'cancel') await click(panel.querySelector('footer button')!);
      if (path === 'outside') await act(() => { root.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
      if (path === 'back') await act(() => { window.dispatchEvent(new window.PopStateEvent('popstate')); });
      assert.equal(root.getAttribute('data-closing'), 'true', path);
      await finishTrack(root, 'ui-backdrop-out');
      assert.ok(panel.isConnected);
      await finishTrack(panel, 'ui-dialog-out');
      assert.equal(root.isConnected, false);
      assert.equal(document.activeElement, trigger);
    }
  } finally { await view.unmount(); }
});

test('an external dialog can save and restore inline overflow while our dialog exits', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  function Harness() {
    const [open, setOpen] = useState(true);
    return <Dialog open={open} onClose={() => setOpen(false)} title="Edit">Details</Dialog>;
  }
  const view = await mount(<Harness />);
  const original = document.body.style.overflow;
  try {
    assert.ok(document.documentElement.hasAttribute('data-ui-modal'));
    await key(document.body, 'Escape');
    const savedByExternalDialog = document.body.style.overflow;
    assert.equal(savedByExternalDialog, '');
    document.body.style.overflow = 'hidden';
    await act(async () => context.mock.timers.tick(250));
    assert.equal(document.documentElement.hasAttribute('data-ui-modal'), false);
    assert.equal(document.body.style.overflow, 'hidden');
    document.body.style.overflow = savedByExternalDialog;
    assert.equal(document.body.style.overflow, '');
  } finally { await view.unmount(); document.body.style.overflow = original; context.mock.timers.reset(); }
});

for (const Component of [Dialog, Drawer]) {
  test(Component.name + ' preserves child autoFocus and returns to the opener on close', async context => {
    context.mock.timers.enable({ apis: ['setTimeout'] });
    function Harness() {
      const [open, setOpen] = useState(false);
      return <><button onClick={() => setOpen(true)}>Edit</button>
        <Component open={open} title="Edit" onClose={() => setOpen(false)}><input autoFocus /></Component></>;
    }
    const view = await mount(<Harness />);
    try {
      const trigger = view.container.querySelector('button')!;
      trigger.focus(); await click(trigger);
      assert.equal(document.activeElement, view.container.querySelector('input'));
      await key(document.activeElement!, 'Escape');
      await act(async () => context.mock.timers.tick(250));
      assert.equal(document.activeElement, trigger);
    } finally { await view.unmount(); context.mock.timers.reset(); }
  });
}

test('confirmation resolves on click, retains inert content, and can reopen during exit', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const results: boolean[] = [];
  function Trigger() {
    const confirm = useConfirmDialog();
    return <>{['First', 'Second'].map(title => <button key={title} onClick={() =>
      void confirm({ title, description: title + ' description', confirmLabel: 'Proceed' }).then(result => results.push(result))
    }>{title}</button>)}</>;
  }
  const view = await mount(<ConfirmDialogProvider><Trigger /></ConfirmDialogProvider>);
  try {
    const [first, second] = view.container.querySelectorAll('button');
    first.focus(); await click(first);
    const panel = view.container.querySelector('[role=alertdialog]')!;
    const proceed = [...panel.querySelectorAll('button')].find(node => node.textContent === 'Proceed')!;
    await click(proceed);
    assert.deepEqual(results, [true]);
    assert.equal(panel.querySelector('h2')?.textContent, 'First');
    assert.equal(panel.querySelector('p')?.textContent, 'First description');
    assert.equal(panel.hasAttribute('aria-modal'), false);
    assert.ok(panel.hasAttribute('inert'));
    let captured = false;
    proceed.addEventListener('click', () => { captured = true; });
    await click(proceed);
    assert.equal(captured, false);
    second.focus(); await click(second);
    assert.equal(panel.querySelector('h2')?.textContent, 'Second');
    assert.equal(panel.hasAttribute('inert'), false);
    assert.equal(document.activeElement?.textContent, 'Cancel');
    await act(async () => context.mock.timers.tick(300));
    assert.equal(panel.getAttribute('aria-modal'), 'true');
    await key(panel, 'Escape');
    assert.deepEqual(results, [true, false]);
    assert.ok(panel.isConnected);
    await act(async () => context.mock.timers.tick(250));
    assert.equal(panel.isConnected, false);
    assert.equal(document.activeElement, second);
  } finally { await view.unmount(); context.mock.timers.reset(); }
});
