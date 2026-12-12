import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
let browser, fixture;
const here = p => fileURLToPath(new URL(p, import.meta.url));
before(async () => {
  fixture = (await build({entryPoints:[here('./time-picker.fixture.jsx')],bundle:true,write:false,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].text;
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'});
  await mkdir('/tmp/dinam-picker-review', {recursive:true});
});
after(async () => { await browser?.close(); });
async function pageFor(t, width) {
  const page = await browser.newPage({viewport:{width,height:900}});
  t.after(() => page.close());
  await page.setContent('<html data-admin-theme="studio" data-theme="light"><body><main class="admin-theme" id="root"></main></body></html>');
  await page.addStyleTag({path:here('../../../tokens/src/tokens.css')});
  await page.addStyleTag({path:here('../../dist/styles.css')});
  await page.addStyleTag({content:'body{margin:0;background:#edf3f2;font-family:Arial,sans-serif}*{box-sizing:border-box}h1{font-size:28px}button{font:inherit;color:inherit;border:0;background:none}input{font:inherit}@media(max-width:719px){.clipped-fixture{display:none}}'});
  await page.addScriptTag({content:fixture});
  return page;
}
for (const width of [1440,768,412]) {
  test('picker layout, popup placement and value updates at ' + width, async t => {
    const page = await pageFor(t,width);
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    const ready=page.getByRole('combobox',{name:'Ready by',exact:true});
    assert.equal(Math.round((await ready.locator('..').boundingBox()).height),38);
    assert.equal(Math.round((await page.getByRole('combobox',{name:'Small',exact:true}).locator('..').boundingBox()).height),32);
    if(width>=720) {
      await ready.fill('630p'); await ready.press('Tab');
      assert.equal(await ready.inputValue(),'6:30 pm');
      await ready.press('ArrowDown');
      await page.getByRole('option',{name:'6:45 pm',exact:true}).click();
      assert.equal(await ready.inputValue(),'6:45 pm');
      const clipped=page.getByRole('combobox',{name:'Clipped card'});
      await clipped.press('ArrowDown');
      const popup=page.locator('.ui-time-popover');
      const p=await popup.boundingBox(), f=await clipped.boundingBox();
      assert.ok(p.y+p.height<=f.y, 'popup flips above');
      assert.ok(p.x>=0 && p.x+p.width<=width, 'popup stays within viewport');
      assert.equal(await popup.evaluate(el=>el.matches(':popover-open')),true);
      assert.equal(await page.getByRole('option',{name:'6:45 pm',exact:true}).isVisible(),true);
      await popup.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      await page.screenshot({path:`/tmp/dinam-picker-review/time-${width}.png`});
      await clipped.press('Escape');
      await page.getByRole('button',{name:'Shoot date and time',exact:true}).click();
      const dialog=page.getByRole('dialog');
      await dialog.getByRole('combobox',{name:'Start time',exact:true}).fill('630p');
      await dialog.getByRole('combobox',{name:'Start time',exact:true}).press('ArrowDown');
      await dialog.getByRole('listbox',{name:'Start time',exact:true}).getByRole('option',{name:'6:30 pm',exact:true}).click();
      assert.match(await dialog.textContent(),/Overlaps Reception/);
      await dialog.getByRole('button',{name:'Done',exact:true}).click();
      await page.getByRole('button',{name:'Choose Report period',exact:true}).click();
      const rangeDialog=page.getByRole('dialog');
      const band=rangeDialog.locator('[data-day="2026-12-15"]');
      assert.equal(await band.evaluate(el=>getComputedStyle(el).borderRadius),'0px');
      assert.ok((await band.boundingBox()).width>36);
      const selected=rangeDialog.locator('[data-day="2026-12-12"]');
      assert.match(await selected.evaluate(el=>getComputedStyle(el).backgroundImage),/linear-gradient/);
      await rangeDialog.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      await page.screenshot({path:`/tmp/dinam-picker-review/date-${width}.png`});
      await page.keyboard.press('Escape');
    } else {
      const native=page.locator('input[type=time]').first();
      await native.fill('18:30');
      assert.equal(await ready.inputValue(),'6:30 pm');
      assert.equal(await page.locator('.ui-time-popover').count(),0);
      await page.screenshot({path:`/tmp/dinam-picker-review/time-${width}.png`});
      await page.getByRole('button',{name:'Shoot date and time',exact:true}).click();
      const sheet=page.getByRole('dialog');
      await sheet.getByRole('button',{name:'Next: pick time',exact:true}).click();
      assert.equal(await sheet.getByRole('spinbutton').count(),3);
      assert.equal(await sheet.getByRole('listbox').count(),0);
      assert.match(await sheet.textContent(),/Overlaps Reception/);
      await sheet.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
      await page.screenshot({path:`/tmp/dinam-picker-review/date-${width}.png`});
      await sheet.getByRole('button',{name:'Done',exact:true}).click();
    }
    assert.deepEqual(errors,[]);
  });
}
