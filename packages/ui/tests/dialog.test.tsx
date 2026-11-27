import { mount, click, key, settle } from './dom';
import { useState } from 'react';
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
      assert.equal(view.container.querySelector('[role="dialog"]'), null);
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
