import { mount, click } from './dom';
import { act, useState } from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FileUpload,
  ImageUpload,
  NavItem,
  Stepper,
  ToastProvider,
  UiLinkProvider,
  type UploadedFile,
} from '../src';

test('wizard allows completed steps and identifies the current failed step', async () => {
  const visits: number[] = [];
  const view = await mount(
    <Stepper
      steps={[{ label: 'Customer' }, { label: 'Event' }, { label: 'Review' }]}
      current={1}
      errors={{ 1: 'Pick a date' }}
      onStepClick={(i) => visits.push(i)}
    />,
  );
  try {
    const buttons = view.container.querySelectorAll('button');
    await click(buttons[0]);
    await click(buttons[2]);
    assert.deepEqual(visits, [0]);
    assert.equal(buttons[2].disabled, true);
    assert.equal(buttons[1].getAttribute('aria-current'), 'step');
    assert.equal(view.container.querySelector('[role=alert]')?.textContent, 'Pick a date');
  } finally {
    await view.unmount();
  }
});
test('tracker is read-only and warnings remain distinct from missed promises', async () => {
  const view = await mount(
    <Stepper steps={[{ label: 'Editing' }]} current={0} variant="tracker" tone="waiting" />,
  );
  try {
    assert.equal(view.container.querySelector('button'), null);
    assert.ok(view.container.querySelector('[data-tone=waiting] [aria-current=step]'));
  } finally {
    await view.unmount();
  }
});
test('navigation uses the provider link, preserves active semantics and exposes hot rail counts', async () => {
  const view = await mount(
    <UiLinkProvider component={(props) => <a {...props} data-router />}>
      <NavItem href="/enquiries" rail hot count={3} active label="Enquiries" />
    </UiLinkProvider>,
  );
  try {
    const link = view.container.querySelector('a')!;
    assert.ok(link.hasAttribute('data-router'));
    assert.equal(link.getAttribute('aria-current'), 'page');
    assert.equal(link.getAttribute('aria-label'), 'Enquiries');
    assert.ok(link.querySelector('.ui-nav-dot'));
    assert.equal(link.querySelector('[role=tooltip]')?.textContent, 'Enquiries');
  } finally {
    await view.unmount();
  }
});
async function select(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  await act(async () => {
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
  });
}
test('rejects invalid files independently, skips duplicates, removes and restores through undo', async () => {
  const uploads: string[] = [];
  let saved: UploadedFile[] = [];
  const view = await mount(
    <ToastProvider>
      <FileUpload
        multiple
        accept=".pdf"
        maxSize={4}
        upload={async (f) => {
          uploads.push(f.name);
          return '/receipt';
        }}
        onChange={(r) => {
          saved = r;
        }}
      />
    </ToastProvider>,
  );
  try {
    const pdf = new File(['ok'], 'receipt.pdf');
    await select(view.container.querySelector('input')!, [
      new File(['a'], 'photo.png'),
      pdf,
      new File(['large'], 'long.pdf'),
      pdf,
    ]);
    assert.deepEqual(uploads, ['receipt.pdf']);
    assert.equal(saved.length, 1);
    assert.equal(view.container.querySelectorAll('[role=alert]').length, 2);
    assert.match(view.container.textContent!, /1 duplicate skipped/);
    await click(view.container.querySelector('[aria-label="Remove receipt.pdf"]')!);
    assert.equal(saved.length, 0);
    await click([...document.querySelectorAll('button')].find((b) => b.textContent === 'Undo')!);
    assert.equal(saved[0].url, '/receipt');
    assert.equal(uploads.length, 1);
  } finally {
    await view.unmount();
  }
});
test('image preparation can cancel or replace an image before upload', async () => {
  const uploads: string[] = [];
  function Logo() {
    const [value, set] = useState('');
    return (
      <ImageUpload
        value={value}
        onChange={set}
        prepare={async (f) =>
          f.name === 'cancel.png' ? null : new File(['crop'], 'cropped.png', { type: 'image/png' })
        }
        upload={async (f) => {
          uploads.push(f.name);
          return '/logo.png';
        }}
        previews={['favicon']}
      />
    );
  }
  const view = await mount(
    <ToastProvider>
      <Logo />
    </ToastProvider>,
  );
  try {
    const input = view.container.querySelector('input')!;
    for (const name of ['cancel.png', 'logo.png'])
      await select(input, [new File(['png'], name, { type: 'image/png' })]);
    assert.deepEqual(uploads, ['cropped.png']);
    assert.equal(view.container.querySelector('[alt="favicon logo"]')?.getAttribute('src'), '/logo.png');
  } finally {
    await view.unmount();
  }
});
