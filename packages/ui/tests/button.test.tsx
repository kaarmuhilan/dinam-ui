import { mount, click } from './dom';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Button } from '../src';

const base = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-admin-focus focus-visible:ring-offset-2 focus-visible:ring-offset-admin-canvas disabled:cursor-not-allowed disabled:opacity-50';
const variants = {
  primary: 'border-admin-primary bg-admin-primary text-white hover:border-admin-primary-hover hover:bg-admin-primary-hover',
  secondary: 'border-admin-border-strong bg-admin-surface text-admin-secondary hover:border-admin-primary/40 hover:bg-admin-muted hover:text-admin-text',
  quiet: 'border-transparent bg-transparent text-admin-secondary hover:bg-admin-muted hover:text-admin-text',
  danger: 'border-[rgb(var(--admin-danger-text))] bg-[rgb(var(--admin-danger-text))] text-white hover:brightness-90',
};
for (const variant of Object.keys(variants) as Array<keyof typeof variants>) {
  test(`${variant} preserves the original className and disabled behaviour`, async () => {
    let clicks = 0;
    const view = await mount(<Button variant={variant} disabled className="extra" onClick={() => clicks++}>Save</Button>);
    try {
      const button = view.container.querySelector('button')!;
      assert.equal(button.className, `${base} ${variants[variant]} extra`);
      assert.equal(button.disabled, true);
      await click(button); assert.equal(clicks, 0);
    } finally { await view.unmount(); }
  });
}
