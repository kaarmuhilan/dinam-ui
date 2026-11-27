import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ComponentProps } from 'react';
import { UiLinkProvider } from '../src';
import { UiLink } from '../src/link/UiLinkProvider';

test('default link renders an anchor with href and children', () => {
  assert.equal(renderToStaticMarkup(<UiLink href="/items" className="back">Items</UiLink>), '<a href="/items" class="back">Items</a>');
});
test('custom link receives href, children and the existing anchor props', () => {
  function Custom(props: ComponentProps<'a'>) { return <a {...props} data-adapter="custom" />; }
  assert.equal(renderToStaticMarkup(<UiLinkProvider component={Custom}><UiLink href="/items" title="Back">Items</UiLink></UiLinkProvider>), '<a href="/items" title="Back" data-adapter="custom">Items</a>');
});
