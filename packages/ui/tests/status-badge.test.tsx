import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { StatusBadge, type StatusTone } from '../src';
for (const tone of ['neutral', 'brand', 'info', 'success', 'warning', 'danger', 'special'] as StatusTone[]) test('status badge tone ' + tone, () => {
  const html = renderToStaticMarkup(<StatusBadge tone={tone}>Published</StatusBadge>);
  assert.match(html, new RegExp('ui-status-' + tone)); assert.match(html, /data-dot="true"/);
});
test('dot can be omitted independently of the tone', () => { assert.match(renderToStaticMarkup(<StatusBadge dot={false}>Published</StatusBadge>), /data-dot="false"/); });
