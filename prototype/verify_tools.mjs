import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
const {chromium}=await import(process.env.CONCORD_PLAYWRIGHT || '/tmp/concord-north-browser/node_modules/playwright/index.mjs');
const base=process.env.CONCORD_PREVIEW_URL || 'http://127.0.0.1:8765/';
const output=path.resolve('.preview');await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
await context.route('https://api.github.com/**',route=>route.abort());
await context.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__concordCopied=String(text);}}});});
const page=await context.newPage();const reports=[];const errors=[];page.on('pageerror',error=>errors.push(error.message));
async function check(name,fn){await fn();reports.push({name,status:'passed'});}
async function visit(route){const response=await page.goto(new URL(route,base).href);assert.equal(response.status(),200);await page.evaluate(()=>document.fonts.ready);}
async function openTools(){if(!(await page.locator('#tools-dialog').evaluate(e=>e.open))){await page.locator('.header-actions [data-open-tools]').click();await page.waitForSelector('#tools-dialog[open]');}}
async function closeTools(){await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.getElementById('tools-dialog').open);}
async function reveal(selector){const field=page.locator(selector);for(const detail of await field.locator('xpath=ancestor::details').all()){if(await detail.getAttribute('open')===null)await detail.locator(':scope > summary').click();}return field;}
try{
  await check('Reader controls persist across pages and locales',async()=>{
    await visit('config/general/');await openTools();const size=await reveal('#reader-size');await size.focus();await size.press('Home');for(let i=0;i<4;i++)await size.press('ArrowRight');
    const expected=Number(await size.inputValue());await (await reveal('#reader-density-compact')).click();await (await reveal('#reader-motion-reduced')).click();await closeTools();
    for(const locale of ['en','ru']){await visit(locale+'/config/general/');assert.equal(await page.locator('html').evaluate(e=>e.style.getPropertyValue('--reader-size')),expected+'px');assert.equal(await page.locator('html').getAttribute('data-density'),'compact');assert.equal(await page.locator('html').getAttribute('data-motion'),'reduced');}
    const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('concord-reader')));assert.equal(stored.size,expected);assert.equal(stored.density,'compact');assert.equal(stored.motion,'reduced');
  });
  await check('GRID is a real page overlay and toggles from the global drawer',async()=>{
    await openTools();await (await reveal('#reader-grid-toggle')).click();assert.equal(await page.locator('html').getAttribute('data-grid'),'on');await closeTools();
    await page.screenshot({path:path.join(output,'screenshots','grid-overlay-desktop.png')});await openTools();await (await reveal('#reader-grid-toggle')).click();assert.notEqual(await page.locator('html').getAttribute('data-grid'),'on');
  });
  await check('Configuration controls create a documented snippet and reject invalid ports',async()=>{
    await (await reveal('#config-mode-global')).click();const port=await reveal('#config-mixed-port');await port.fill('7890');await port.dispatchEvent('input');
    assert((await page.locator('#config-snippet').innerText()).includes('mode: global'));assert((await page.locator('#config-snippet').innerText()).includes('7890'));
    await port.fill('65536');await port.dispatchEvent('input');assert.equal(await port.evaluate(e=>e.checkValidity()),false);assert(!(await page.locator('#config-snippet').innerText()).includes('65536'));await port.fill('7890');await port.dispatchEvent('input');await closeTools();
  });
  await check('Documentation tables remain static and keyboard-scrollable',async()=>{
    await page.setViewportSize({width:360,height:800});let scrolled=0;
    const controls='.prose table button,.prose table input,.prose table select,.prose [aria-sort],.reader-table-toolbar';
    for(const locale of ['','en/','ru/']){
      await visit(locale+'config/mitm/modules/surge/script/');const tables=page.locator('.prose table');assert((await tables.count())>=1);assert((await tables.first().innerText()).length>100);assert.equal(await page.locator(controls).count(),0);
      for(const table of await tables.all()){const region=await table.evaluate(e=>{const r=e.closest('.table-wrap,.table-scroll-wrapper');return r&&{role:r.getAttribute('role'),tabindex:r.getAttribute('tabindex'),label:r.getAttribute('aria-label')}});assert.equal(region.role,'region');assert.equal(region.tabindex,'0');assert(region.label.length>0);}
      for(const region of await page.locator('.prose .table-wrap,.prose .table-scroll-wrapper').all()){
        const originalWidth=await region.evaluate(e=>{const table=e.querySelector('table'),original=table.style.minWidth;if(e.scrollWidth<=e.clientWidth+1)table.style.minWidth=e.clientWidth+160+'px';return original;});
        await region.focus();assert(await region.evaluate(e=>document.activeElement===e));await region.press('ArrowRight');await page.waitForFunction(()=>document.activeElement.scrollLeft>0);scrolled++;
        await region.evaluate((e,width)=>{e.querySelector('table').style.minWidth=width;e.scrollLeft=0;},originalWidth);
      }
      await openTools();assert.equal(await page.locator('#tool-table,#reader-table-filter,#tool-navigation,#reader-nav-filter').count(),0);await (await reveal('#reader-trace-toggle')).check();await page.waitForFunction(()=>!document.getElementById('tools-dialog').open);assert.equal(await page.locator('html').getAttribute('data-trace-mode'),'on');assert.equal(await page.locator(controls+',.prose table .trace-hotspot').count(),0);
    }
    assert(scrolled>=3,'Overflowing table regions must respond to arrow keys in every locale');await openTools();await (await reveal('#reader-trace-toggle')).uncheck();await closeTools();await page.setViewportSize({width:1440,height:1000});
    await visit('en/config/mitm/modules/surge/script/');await page.locator('.table-wrap').first().scrollIntoViewIfNeeded();await page.evaluate(()=>window.ConcordMotion.revealAll());await page.screenshot({path:path.join(output,'screenshots','script-table-static-en.png'),animations:'disabled'});
  });

  await check('System reduced-motion remains effective over stored Reader preferences',async()=>{
    await page.emulateMedia({reducedMotion:'reduce'});await openTools();await (await reveal('#reader-motion-standard')).click();await closeTools();
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true);const style=await page.locator('html').evaluate(e=>getComputedStyle(e).scrollBehavior);assert.equal(style,'auto');await page.emulateMedia({reducedMotion:'no-preference'});
  });
  await check('TRACE inspects component tokens and field evidence with keyboard controls',async()=>{
    await visit('en/config/general/');await openTools();await (await reveal('#reader-trace-toggle')).click();await page.waitForFunction(()=>!document.getElementById('tools-dialog').open);
    await page.locator('.masthead > .trace-hotspot').focus();await page.keyboard.press('Enter');assert((await page.locator('#trace-detail').innerText()).includes('1320px'));await page.locator('#trace-close').click();
    await page.locator('.prose [data-trace=field] .trace-hotspot').first().click();assert.equal(await page.locator('#trace-source').getAttribute('href'),'https://github.com/XVSVTsama/Concord-Wiki-Demo/blob/main/docs/config/general.en.md');assert((await page.locator('#trace-version').innerText()).includes('Not specified'));await page.screenshot({path:path.join(output,'screenshots','trace-field-desktop.png')});await page.keyboard.press('Escape');await openTools();await (await reveal('#reader-trace-toggle')).click();await closeTools();
  });
  await check('Code copy preserves exact examples while collapse and line numbers work',async()=>{
    const code=page.locator('.prose .codebox').first();const pre=code.locator('pre').first();const expected=await pre.locator('code').textContent();const copyButton=code.locator('[data-code-action=copy]'),collapse=code.locator('[data-code-action=collapse]'),lines=code.locator('[data-code-action=lines]');assert.equal(await lines.getAttribute('aria-pressed'),'true');assert((await pre.locator('.tok-key').count())>0);await code.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(output,'screenshots','config-code-viewer-en.png')});await copyButton.click();assert.equal(await page.evaluate(()=>window.__concordCopied),expected);await collapse.click();assert.equal(await collapse.getAttribute('aria-expanded'),'false');await pre.waitFor({state:'hidden'});assert.equal(await pre.getAttribute('hidden'),'');await collapse.click();await pre.waitFor({state:'visible'});assert.equal(await pre.getAttribute('hidden'),null);await lines.click();assert.equal(await lines.getAttribute('aria-pressed'),'false');assert((await code.getAttribute('class')).includes('no-ln'));await lines.click();assert.equal(await lines.getAttribute('aria-pressed'),'true');assert.equal(await pre.locator('code').textContent(),expected);assert.equal(await pre.locator('.code-ln').count(),expected.split(String.fromCharCode(10)).length);
  });
  await check('Mode tabs expose documented values with keyboard and exact copy',async()=>{
    await visit('en/config/general/');const mode=page.locator('#mode').locator('xpath=ancestor::section[contains(@class,"field-block")]');const tabs=mode.getByRole('tab');assert.deepEqual(await tabs.allTextContents(),['rule','global','direct']);assert.equal(await mode.locator('pre[role=tabpanel]:not([hidden]) code').textContent(),'mode: rule');await tabs.nth(1).focus();await page.keyboard.press('ArrowRight');assert.equal(await tabs.nth(2).getAttribute('aria-selected'),'true');const direct=mode.locator('pre[role=tabpanel]:not([hidden]) code');assert.equal(await direct.textContent(),'mode: direct');await mode.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(output,'screenshots','config-mode-tabs-en-direct.png')});await mode.locator('[data-code-action=copy]').click();assert.equal(await page.evaluate(()=>window.__concordCopied),'mode: direct');await page.goto(new URL('en/config/general/#__codelineno-7-1',base).href);const anchored=page.locator('#mode').locator('xpath=ancestor::section[contains(@class,"field-block")]');assert.equal(await anchored.getByRole('tab').nth(0).getAttribute('aria-selected'),'true');assert.equal(await anchored.locator('pre[role=tabpanel]:not([hidden]) code').textContent(),'mode: rule');assert.equal(await page.locator('#__codelineno-7-1').count(),1);
  });

  await check('Denied clipboard API falls back, restores focus and reports a total copy failure',async()=>{
    await visit('en/config/general/');const code=page.locator('.prose .codebox').first();const expected=await code.locator('pre code').textContent();const trigger=code.locator('[data-code-action=copy]');
    await page.evaluate(()=>{window.__concordOriginalExec=document.execCommand;window.__concordWriteText=navigator.clipboard.writeText;window.__concordFallbackCalls=0;navigator.clipboard.writeText=async()=>{throw new DOMException('Clipboard denied','NotAllowedError');};document.execCommand=command=>{if(command!=='copy')return false;window.__concordFallbackCalls++;window.__concordCopied=document.querySelector('.reader-copy-buffer').value;return !window.__concordFallbackFail;};});
    await trigger.click();await page.waitForFunction(()=>window.__concordFallbackCalls===1);assert.equal(await page.evaluate(()=>window.__concordCopied),expected);assert.equal(await page.locator('.reader-copy-buffer').count(),0);assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);await page.evaluate(()=>{window.__concordFallbackFail=true;});await trigger.click();await page.waitForFunction(()=>document.getElementById('reader-toast').textContent===JSON.parse(document.getElementById('reader-i18n').textContent).copyFailed);assert.equal(await page.locator('.reader-copy-buffer').count(),0);await page.evaluate(()=>{document.execCommand=window.__concordOriginalExec;navigator.clipboard.writeText=window.__concordWriteText;});
  });
  await check('Reading checklist and chapter locator use persistent real navigation',async()=>{
    await openTools();const check=await reveal('[data-reader-check="0"]');await check.check();await closeTools();await visit('ru/config/general/');await openTools();assert.equal(await (await reveal('[data-reader-check="0"]')).isChecked(),true);await closeTools();
  });
  await check('Comparison reset confirmation and palette export are functional',async()=>{
    await openTools();await (await reveal('#config-compare')).check();assert.equal(await page.locator('#config-before').getAttribute('hidden'),null);await page.locator('.palette-token').first().click();assert.equal(await page.evaluate(()=>window.__concordCopied),await page.locator('.palette-token code').first().textContent());assert(Number((await page.locator('#reader-contrast').textContent()).split(':')[0])>=4.5);await (await reveal('#reader-reset')).click();await page.locator('#reader-reset-dialog button[value=cancel]').click();await page.waitForFunction(()=>!document.getElementById('reader-reset-dialog').open);assert.equal(await page.locator('#reader-reset-dialog').evaluate(e=>e.open),false);await page.locator('#reader-reset').click();await page.locator('#reader-reset-dialog button[value=confirm]').click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('concord-reader')).size===16);assert.equal(await page.locator('html').getAttribute('data-density'),'comfortable');const size=page.locator('#reader-size');await size.focus();await size.press('End');const keep=Number(await size.inputValue());await page.locator('#reader-reset').click();await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.getElementById('reader-reset-dialog').open);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('concord-reader')).size),keep);await closeTools();
  });
  await check('Reader drawer fits 360px and local font files load without external font hosts',async()=>{
    const fonts=[];page.on('request',r=>{if(r.resourceType()==='font')fonts.push(r.url());});await page.setViewportSize({width:360,height:800});await visit('ru/config/mitm/modules/surge/script/');await openTools();assert.equal(await page.locator('#tools-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);await page.screenshot({path:path.join(output,'screenshots','reader-tools-mobile-ru.png')});await closeTools();assert(fonts.every(url=>url.startsWith(base)));assert(fonts.length>0);
  });
  assert.deepEqual(errors,[]);await fs.writeFile(path.join(output,'tools-report.json'),JSON.stringify({base,reports,errors},null,2));process.stdout.write(JSON.stringify({passed:reports.length,reports,errors},null,2));
}catch(error){await fs.writeFile(path.join(output,'tools-report.json'),JSON.stringify({base,reports,errors,failure:String(error)},null,2));throw error;}finally{await browser.close();}
