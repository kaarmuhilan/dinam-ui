import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

let browser;
let fixture;
const here = path => fileURLToPath(new URL(path, import.meta.url));

before(async () => {
  const bundle = await build({
    entryPoints: [here('./motion.fixture.jsx')], bundle: true, write: false, jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  fixture = bundle.outputFiles[0].text;
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
});
after(async () => { await browser?.close(); });

async function editor(t, width, reducedMotion = 'no-preference') {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion });
  t.after(() => page.close());
  await page.setContent('<main class="admin-theme" id="root"></main>');
  await page.addStyleTag({ path: here('../../dist/styles.css') });
  await page.addScriptTag({ content: fixture });
  return page;
}

const animation = node => node.evaluate(el => {
  const css = getComputedStyle(el);
  return [css.animationName, css.animationFillMode];
});

for (const width of [719, 720]) {
  test('nested dialog covers the viewport after entrance at ' + width + 'px', async t => {
    const page = await editor(t, width);
    const trigger = page.getByRole('button', { name: 'Edit', exact: true });
    await trigger.click();
    const outer = page.getByRole('dialog', { name: 'Outer' });
    assert.deepEqual(await animation(outer), [width < 720 ? 'ui-sheet-in' : 'ui-dialog-in', 'backwards']);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Name');
    assert.equal(await page.evaluate(() => document.body.style.overflow), '');
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).overflow), 'hidden');
    await outer.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
    assert.equal(await outer.evaluate(el => getComputedStyle(el).transform), 'none');
    await page.getByRole('button', { name: 'Open nested dialog' }).click();
    const inner = page.getByRole('dialog', { name: 'Inner' });
    const bounds = await inner.evaluate(el => el.parentElement.getBoundingClientRect().toJSON());
    assert.deepEqual([bounds.x, bounds.y, bounds.width, bounds.height], [0, 0, width, 800]);
    await page.keyboard.press('Escape');
    await inner.waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Open nested dialog');
    await page.keyboard.press('Escape');
    await outer.waitFor({ state: 'detached' });
    assert.equal(await trigger.evaluate(el => document.activeElement === el), true);
  });
}

test('all shared press controls retain visual transitions and scale', async t => {
  const page = await editor(t, 900);
  for (const name of ['Edit', 'Options', 'Filter']) {
    const button = page.getByRole('button', { name, exact: true });
    const properties = await button.evaluate(el => getComputedStyle(el).transitionProperty.split(', '));
    for (const property of ['background-color', 'border-color', 'color', 'box-shadow', 'opacity', 'filter', 'scale']) {
      assert.ok(properties.includes(property), name + ' transitions ' + property);
    }
  }
});

test('mobile confirmations stay centred and use the dialog entrance and exit', async t => {
  const page = await editor(t, 375);
  await page.getByRole('button', { name: 'Ask' }).click();
  const panel = page.getByRole('alertdialog');
  assert.deepEqual(await animation(panel), ['ui-dialog-in', 'backwards']);
  await panel.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  const rect = await panel.boundingBox();
  assert.ok(Math.abs(rect.y + rect.height / 2 - 400) <= 1);
  assert.ok(Math.abs(rect.x + rect.width / 2 - 187.5) <= 1);
  const exit = await panel.evaluate(async el => {
    el.querySelector('[data-ui-initial-focus]').click();
    await Promise.resolve();
    return [getComputedStyle(el).animationName, getComputedStyle(el).animationFillMode];
  });
  assert.deepEqual(exit, ['ui-dialog-out', 'both']);
  await panel.waitFor({ state: 'detached' });
});

test('reduced motion hides the toast countdown and closes confirmation immediately', async t => {
  const page = await editor(t, 375, 'reduce');
  await page.getByRole('button', { name: 'Notify' }).click();
  assert.equal(await page.locator('.ui-toast-bar').evaluate(el => getComputedStyle(el).display), 'none');
  await page.getByRole('button', { name: 'Ask' }).click();
  const panel = page.getByRole('alertdialog');
  assert.equal((await animation(panel))[0], 'none');
  assert.equal(await panel.evaluate(async el => {
    el.querySelector('[data-ui-initial-focus]').click();
    await Promise.resolve();
    return el.isConnected;
  }), false);
});

test('sheet replacement uses the legacy max-width media query in JS and shipped CSS', async t => {
  const page = await editor(t, 719);
  const condition = '(max-width: 719.98px)';
  assert.ok(await page.evaluate(query => Array.from(document.styleSheets)
    .some(sheet => Array.from(sheet.cssRules).some(rule => rule.conditionText === query)), condition));
  await page.evaluate(query => {
    const match = window.matchMedia.bind(window);
    // Simulate a browser that only understands the legacy breakpoint syntax.
    window.matchMedia = text => match(text === query || text.startsWith('(prefers-') ? text : 'not all');
  }, condition);
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('button', { name: 'Replace sheet' }).click();
  assert.deepEqual(await animation(page.getByRole('dialog', { name: 'Replacement' })), ['ui-backdrop-in', 'backwards']);
});
