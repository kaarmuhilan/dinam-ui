import { mount, click } from './dom';
import { act, type AnchorHTMLAttributes } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { NavItem } from '../src';

test('soon navigation ignores link components and destinations, stays focusable and has no active state', async () => {
  let calls = 0;
  function Link(props: AnchorHTMLAttributes<HTMLAnchorElement>): never { throw new Error('Unexpected link component: ' + props.href); }
  const view = await mount(<NavItem as={Link} soon label="Quotations" active onClick={() => calls++} />);
  try {
    const button = view.container.querySelector('button')!;
    assert.ok(button); assert.equal(button.type, 'button'); assert.equal(button.disabled, false);
    assert.equal(button.getAttribute('aria-disabled'), 'true'); assert.equal(button.tabIndex, 0);
    assert.equal(button.getAttribute('aria-label'), 'Quotations, coming soon');
    assert.equal(button.hasAttribute('href'), false); assert.equal(button.hasAttribute('aria-current'), false);
    assert.equal(view.container.querySelector('a'), null);
    assert.ok(button.querySelector('.ui-nav-soon-lock')); assert.match(button.textContent!, /QuotationsSoon/);
    await act(async () => button.focus()); assert.equal(document.activeElement, button);
    await click(button); assert.equal(calls, 1);
  } finally { await view.unmount(); }
});

test('soon rail only shows the main icon, with a coming-soon tooltip and no link destination', async () => {
  const view = await mount(<NavItem soon href="/quotations" rail label="Quotations" icon={<svg data-testid="document-icon" />} />);
  try {
    const button = view.container.querySelector('button')!;
    assert.equal(button.hasAttribute('href'), false);
    assert.ok(button.querySelector('[data-testid="document-icon"]'));
    assert.equal(button.querySelector('.ui-nav-soon-lock'), null);
    assert.equal(button.querySelector('.ui-nav-soon-pill'), null);
    assert.equal(button.querySelector('[role=tooltip]')?.textContent, 'Quotations · coming soon');
  } finally { await view.unmount(); }
});
