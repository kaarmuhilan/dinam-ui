import { mount, key, settle } from './dom';
import { act } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Banner, Select } from '../src';
test('warning Banner and focused/selected Select use design variables, not yellow or indigo', async () => {
  const view = await mount(<><Banner tone="warning">Review</Banner><Select value="a" onChange={() => {}} options={[{ value: 'a', label: 'One' }, { value: 'b', label: 'Two' }]} /></>);
  try {
    const banner = view.container.querySelector('[role=alert]')!;
    assert.match(banner.className, /--admin-warning-surface/); assert.match(banner.className, /--admin-warning-text/); assert.match(banner.querySelector('svg')!.getAttribute('class')!, /--warning-dot/);
    const button = view.container.querySelector('button')!; await act(async () => button.focus()); await key(button, 'ArrowDown'); await settle();
    const option = document.querySelector('[role=option]')!; assert.match(option.className, /data-\[focus\]:bg-\[#F2F5F5\]/); assert.match(option.className, /--brand-700/); assert.match(option.innerHTML, /--brand-600/);
    assert.doesNotMatch(banner.outerHTML + document.querySelector('[role=listbox]')!.outerHTML, /yellow-|indigo-/);
  } finally { await view.unmount(); }
});
