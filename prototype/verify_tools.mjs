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
  await check('Reading mode presets persist and scale all article typography',async()=>{
    const selectors={body:'.prose',paragraph:'.prose p:not(.lead):not(.field-note)',lead:'.prose .lead',h2:'.prose h2',h3:'.prose h3',note:'.prose .field-note',code:'.prose .codebox pre',codeLine:'.prose .codebox .code-line'};
    const presetSizes=async()=>{
      const sizes={};
      for(const preset of ['standard','large','compact']){
        await page.locator(`[data-reader-preset="${preset}"]`).click();
        sizes[preset]={};
        for(const [key,selector] of Object.entries(selectors))sizes[preset][key]=parseFloat(await page.locator(selector).first().evaluate(e=>getComputedStyle(e).fontSize));
      }
      return sizes;
    };
    const checkScale=sizes=>{
      assert.equal(sizes.standard.body,16);assert.equal(sizes.large.body,20);assert.equal(sizes.compact.body,14);
      for(const key of Object.keys(selectors)){
        const base=sizes.standard[key];assert(base>0,key+' missing');
        assert(Math.abs(sizes.large[key]/base-1.25)<0.02,key+' large ratio '+sizes.large[key]+'/'+base);
        assert(Math.abs(sizes.compact[key]/base-0.875)<0.02,key+' compact ratio '+sizes.compact[key]+'/'+base);
      }
    };
    await visit('config/general/');await openTools();await reveal('#tool-reader');
    assert.deepEqual(await page.locator('.reader-preset[data-reader-preset]').evaluateAll(nodes=>nodes.map(n=>n.dataset.readerPreset)),['standard','large','compact']);
    assert.equal(await page.locator('#reader-size,#reader-measure,#reader-density-comfortable,#reader-motion-standard,#reader-duration,#reader-motion-preview,#reader-reset,#reader-reset-dialog,#tool-checklist,[data-reader-check]').count(),0);
    assert.equal(await page.locator('#tool-reader .reader-hint,#tool-reader .reader-link').count(),0);
    const desktopSizes=await presetSizes();checkScale(desktopSizes);assert.deepEqual(desktopSizes.standard,{body:16,paragraph:16,lead:19,h2:36,h3:19,note:14,code:11.5,codeLine:11.5});
    await page.locator('[data-reader-preset="large"]').click();assert.equal(await page.locator('html').getAttribute('data-reader-mode'),'large');await closeTools();
    for(const locale of ['en','ru']){await visit(locale+'/config/general/');assert.equal(await page.locator('html').getAttribute('data-reader-mode'),'large');assert.equal(parseFloat(await page.locator('.prose').evaluate(e=>getComputedStyle(e).fontSize)),20);}
    const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('concord-reader')));assert.equal(stored.preset,'large');
    await page.setViewportSize({width:360,height:800});await openTools();await reveal('#tool-reader');checkScale(await presetSizes());await closeTools();
    await page.setViewportSize({width:1440,height:1000});await openTools();await page.locator('[data-reader-preset="standard"]').click();await closeTools();
  });
  await check('Article tables scale with reading presets',async()=>{
    await visit('en/config/mitm/modules/surge/script/');
    const sizes={};
    for(const preset of ['standard','large','compact']){
      await openTools();await page.locator(`[data-reader-preset="${preset}"]`).click();await closeTools();
      sizes[preset]=parseFloat(await page.locator('.prose table').first().evaluate(e=>getComputedStyle(e).fontSize));
    }
    assert.equal(sizes.standard,13);assert(Math.abs(sizes.large/sizes.standard-1.25)<0.02,String(sizes.large));assert(Math.abs(sizes.compact/sizes.standard-0.875)<0.02,String(sizes.compact));
    await openTools();await page.locator('[data-reader-preset="standard"]').click();await closeTools();
  });
  await check('Color tones are textual, selectable and persist across pages',async()=>{
    await visit('config/general/');await openTools();await reveal('[data-tone-value="celadon"]');
    assert.deepEqual(await page.locator('[data-tone-value]').evaluateAll(nodes=>nodes.map(n=>n.dataset.toneValue)),['brass','celadon','slate','clay']);
    const text=await page.locator('#tool-tone').innerText();assert(!/#[0-9a-fA-F]{3,8}|--[a-z-]+/.test(text));assert.equal(await page.locator('.palette-token').count(),0);
    await page.locator('[data-tone-value="celadon"]').click();assert.equal(await page.locator('html').getAttribute('data-tone'),'celadon');await closeTools();
    await visit('ru/config/general/');assert.equal(await page.locator('html').getAttribute('data-tone'),'celadon');
    await openTools();await reveal('[data-tone-value="celadon"]');await page.locator('[data-tone-value="brass"]').click();assert.equal(await page.locator('html').getAttribute('data-tone'),'brass');await closeTools();
  });
  await check('Reader contains only preferences and color tone, and GRID comes from the URL',async()=>{
    await openTools();assert.deepEqual(await page.locator('.reader-section').evaluateAll(nodes=>nodes.map(n=>n.id)),['tool-reader','tool-tone']);
    assert.equal(await page.locator('#reader-grid-toggle,#reader-trace-toggle,#reader-palette,#tool-trace,#tool-config,#tool-checklist,#reader-reset,#reader-reset-dialog,#config-snippet').count(),0);
    const copy=await page.evaluate(()=>JSON.parse(document.getElementById('reader-i18n').textContent));for(const key of ['motion','saved','checklist','reset','help'])assert(!(key in copy),key);
    await closeTools();
    await visit('config/general/?inspect=grid');assert.equal(await page.locator('html').getAttribute('data-grid'),'on');assert.equal(await page.locator('#reader-grid').evaluate(e=>getComputedStyle(e).display),'grid');
    await page.screenshot({path:path.join(output,'screenshots','grid-overlay-desktop.png')});await visit('config/general/');assert.notEqual(await page.locator('html').getAttribute('data-grid'),'on');
  });
  await check('Documentation tables remain static and keyboard-scrollable',async()=>{
    await page.setViewportSize({width:360,height:800});let scrolled=0;
    const controls='.prose table button,.prose table input,.prose table select,.prose [aria-sort],.reader-table-toolbar';
    for(const locale of ['','en/','ru/']){
      await visit(locale+'config/mitm/modules/surge/script/?inspect=trace');const tables=page.locator('.prose table');assert((await tables.count())>=1);assert((await tables.first().innerText()).length>100);assert.equal(await page.locator(controls).count(),0);
      for(const table of await tables.all()){const region=await table.evaluate(e=>{const r=e.closest('.table-wrap,.table-scroll-wrapper');return r&&{role:r.getAttribute('role'),tabindex:r.getAttribute('tabindex'),label:r.getAttribute('aria-label')}});assert.equal(region.role,'region');assert.equal(region.tabindex,'0');assert(region.label.length>0);}
      for(const region of await page.locator('.prose .table-wrap,.prose .table-scroll-wrapper').all()){
        const originalWidth=await region.evaluate(e=>{const table=e.querySelector('table'),original=table.style.minWidth;if(e.scrollWidth<=e.clientWidth+1)table.style.minWidth=e.clientWidth+160+'px';return original;});
        await region.focus();assert(await region.evaluate(e=>document.activeElement===e));await region.press('ArrowRight');await page.waitForFunction(()=>document.activeElement.scrollLeft>0);scrolled++;
        await region.evaluate((e,width)=>{e.querySelector('table').style.minWidth=width;e.scrollLeft=0;},originalWidth);
      }
      assert.equal(await page.locator('html').getAttribute('data-trace-mode'),'on');assert.equal(await page.locator(controls+',.prose table .trace-hotspot').count(),0);
    }
    assert(scrolled>=3,'Overflowing table regions must respond to arrow keys in every locale');await page.setViewportSize({width:1440,height:1000});
    await visit('en/config/mitm/modules/surge/script/');await page.locator('.table-wrap').first().scrollIntoViewIfNeeded();await page.evaluate(()=>window.ConcordMotion.revealAll());await page.screenshot({path:path.join(output,'screenshots','script-table-static-en.png'),animations:'disabled'});
  });

  await check('System reduced-motion remains effective',async()=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true);const style=await page.locator('html').evaluate(e=>getComputedStyle(e).scrollBehavior);assert.equal(style,'auto');await page.emulateMedia({reducedMotion:'no-preference'});
  });
  await check('TRACE inspects component tokens and field evidence with keyboard controls',async()=>{
    await visit('en/config/general/?inspect=trace');
    await page.locator('.masthead > .trace-hotspot').focus();await page.keyboard.press('Enter');assert((await page.locator('#trace-detail').innerText()).includes('1320px'));await page.locator('#trace-close').click();
    await page.locator('.prose [data-trace=field] .trace-hotspot').first().click();assert.equal(await page.locator('#trace-source').getAttribute('href'),'https://github.com/XVSVTsama/Concord-Wiki-Demo/blob/main/docs/config/general.en.md');assert((await page.locator('#trace-version').innerText()).includes('Not specified'));await page.screenshot({path:path.join(output,'screenshots','trace-field-desktop.png')});await page.keyboard.press('Escape');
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
  await check('Reader drawer fits 360px and local font files load without external font hosts',async()=>{
    const fonts=[];page.on('request',r=>{if(r.resourceType()==='font')fonts.push(r.url());});await page.setViewportSize({width:360,height:800});await visit('ru/config/mitm/modules/surge/script/');await openTools();assert.equal(await page.locator('#tools-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);await page.screenshot({path:path.join(output,'screenshots','reader-tools-mobile-ru.png')});await closeTools();assert(fonts.every(url=>url.startsWith(base)));assert(fonts.length>0);
  });
  await check('Home hero desktop layout switches live with reading presets while mobile stays stacked',async()=>{
    const near=(a,b,t=2.5)=>Math.abs(a-b)<=t;
    const layout=()=>page.evaluate(()=>{
      const box=s=>{const e=document.querySelector(s),b=e.getBoundingClientRect();return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,w:b.width,h:b.height,cx:(b.left+b.right)/2}};
      return {mode:document.documentElement.dataset.readerMode,marker:window.__heroLayoutMarker,hero:box('.home-hero'),title:box('.hero-title'),summary:box('.hero-summary'),lead:box('.hero-lead'),art:box('.hero-art')};
    });
    const choose=async preset=>{await openTools();await page.locator(`[data-reader-preset="${preset}"]`).click();await page.waitForFunction(p=>document.documentElement.dataset.readerMode===p,preset);if(await page.locator('#tools-dialog').evaluate(e=>e.open))await closeTools();await page.waitForTimeout(120);};
    await page.setViewportSize({width:1440,height:1000});
    await visit('');await page.waitForTimeout(1400);await page.evaluate(()=>{window.__heroLayoutMarker='same-document';});
    const ring=await page.evaluate(()=>{const e=document.querySelector('.ht-ring-path'),c=getComputedStyle(e);return {pathLength:e.getAttribute('pathLength'),dash:parseFloat(c.strokeDasharray),offset:parseFloat(c.strokeDashoffset)}});
    assert.equal(ring.pathLength,null);assert(ring.dash>=3200);assert(Math.abs(ring.offset)<1);
    assert.equal(await page.locator('.home-hero .hero-actions').count(),0);
    const heroLinks=await page.locator('.home-hero .hero-lead a.inline-link').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
    assert.deepEqual(heroLinks,['https://github.com/concord-net/concord','https://github.com/XVSVTsama/Concord-Wiki-Demo','https://github.com/chen08209/FlClash']);
    assert.equal(await page.locator('.home-hero .hero-title .ht-word').evaluate(e=>getComputedStyle(e).justifyContent),'space-between');
    assert.equal(await page.locator('.home-hero .hero-lead a.inline-link').first().evaluate(e=>getComputedStyle(e).fontSize),await page.locator('.home-hero .hero-lead').evaluate(e=>getComputedStyle(e).fontSize));
    await choose('standard');const standard=await layout();
    assert.equal(standard.mode,'standard');assert.equal(standard.marker,'same-document');
    assert(near(standard.title.x,standard.hero.x)&&near(standard.title.right,standard.hero.right),'standard A should keep the global left/right boundaries');
    assert(near(standard.summary.x,standard.hero.x),'standard B should align to the global left edge');
    assert(near(standard.art.right,standard.hero.right),'standard C should align to the global right edge');
    assert(near(standard.summary.right-standard.summary.x,standard.art.right-standard.art.x),'standard B and C should have equal widths');
    assert(near(standard.summary.y,standard.art.y,3),'standard B and C should share a row');
    assert(near(standard.summary.bottom,standard.art.bottom,3),'standard B and C should share the same bottom boundary');
    assert(near(standard.title.bottom-standard.title.y,standard.art.bottom-standard.art.y,3),'standard A and B/C rows should have equal heights');
    assert(standard.title.bottom<standard.summary.y,'standard A should sit above B and C');
    await choose('compact');const compact=await layout();
    await page.waitForSelector('.hero-clone-host .hero-title',{timeout:2500});
    assert.equal(await page.locator('.hero-clone-host .hero-title .ht-ring-path').count(),1);
    assert.equal(compact.mode,'compact');assert.equal(compact.marker,'same-document');
    assert(near(compact.title.x,compact.hero.x)&&near(compact.summary.x,compact.hero.x),'compact A and B should align left');
    assert(near(compact.title.right,compact.summary.right),'compact A and B should share the left column');
    assert(near(compact.art.right,compact.hero.right)&&compact.art.x>compact.title.right,'compact C should sit in the right column');
    assert(near(compact.title.right-compact.title.x,compact.art.right-compact.art.x),'compact columns should have equal widths');
    assert(near(compact.title.y,compact.art.y,3)&&near(compact.summary.bottom,compact.art.bottom,3),'compact columns should share top and bottom boundaries');
    assert(compact.title.bottom<compact.summary.y,'compact A should sit above B');
    await choose('large');const large=await layout();
    assert.equal(large.mode,'large');assert.equal(large.marker,'same-document');
    assert(near(large.title.x,large.hero.x)&&near(large.summary.x,large.hero.x)&&near(large.art.x,large.hero.x),'large A/B/C should align left');
    assert(near(large.title.right,large.hero.right)&&near(large.summary.right,large.hero.right)&&near(large.art.right,large.hero.right),'large A/B/C should keep the global right boundary');
    assert(near(large.lead.x,large.hero.x)&&near(large.lead.right,large.hero.right),'large B content should span the global row width');
    assert(near(large.title.h,large.summary.h,3)&&near(large.summary.h,large.art.h,3),'large A/B/C rows should have equal heights');
    assert(large.title.bottom<large.summary.y&&large.summary.bottom<large.art.y,'large A/B/C should stack vertically');
    await page.setViewportSize({width:390,height:844});await visit('');await page.waitForTimeout(1400);
    const mobileBoxes=[];
    for(const preset of ['standard','compact','large']){
      await choose(preset);const item=await layout();mobileBoxes.push(item);
      assert(await page.locator('.home-hero .hero-title .ht-g').first().evaluate(e=>e.getAnimations().some(a=>a.playState==='running')),'title entrance should replay when the mobile reading size changes');
      assert(item.mode===preset);assert(near(item.title.x,item.hero.x)&&near(item.summary.x,item.hero.x)&&near(item.art.x,item.hero.x),'mobile blocks should align left');
      assert(near(item.title.right,item.hero.right)&&near(item.summary.right,item.hero.right)&&near(item.art.right,item.hero.right),'mobile blocks should fill the global width');
      assert(item.title.bottom<item.summary.y&&item.summary.bottom<item.art.y,'mobile should remain stacked');
      assert(Math.abs(item.art.w/item.art.h-1.1)<0.06,'mobile art aspect ratio should stay unchanged');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile should not overflow');
    }
    for(const item of mobileBoxes.slice(1)){assert(near(item.title.y,mobileBoxes[0].title.y,1)&&near(item.summary.y,mobileBoxes[0].summary.y,1)&&near(item.art.y,mobileBoxes[0].art.y,1),'mobile layout should not change with presets');}
    await visit('en/');assert.deepEqual(await page.locator('.home-hero .hero-lead a.inline-link').allTextContents().then(xs=>xs.map(x=>x.replace('↗','').trim())),['kernel','documentation','software']);
    await visit('ru/');assert.deepEqual(await page.locator('.home-hero .hero-lead a.inline-link').allTextContents().then(xs=>xs.map(x=>x.replace('↗','').trim())),['ядро','документации','программное обеспечение']);
    assert.equal(await page.locator('.home-hero .hero-lead a.inline-link').first().evaluate(e=>getComputedStyle(e).fontSize),await page.locator('.home-hero .hero-lead').evaluate(e=>getComputedStyle(e).fontSize));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await choose('standard');await page.setViewportSize({width:1440,height:1000});
  });
  await check('Hero transition ignores reduced motion and falls back without View Transitions',async()=>{
    const run=async(options,setup,preset)=>{
      const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,...options});
      await context.route('https://api.github.com/**',route=>route.abort());
      await context.addInitScript(()=>{localStorage.setItem('concord-theme','light');localStorage.setItem('concord-reader',JSON.stringify({preset:'standard',tone:'brass'}));});
      if(setup)await context.addInitScript(setup);
      const p=await context.newPage();const errors=[];p.on('pageerror',error=>errors.push(error.message));
      await p.goto(new URL('',base).href);await p.waitForTimeout(1500);await p.evaluate(()=>document.fonts.ready);
      await p.locator('.header-actions [data-open-tools]').click();await p.waitForSelector('#tools-dialog[open]');
      await p.locator(`[data-reader-preset="${preset}"]`).click();
      await p.waitForFunction(mode=>document.documentElement.dataset.readerMode===mode,preset);
      return {context,p,errors};
    };
    const reduced=await run({reducedMotion:'reduce'},null,'compact');
    assert.equal(await reduced.p.locator('#tools-dialog').evaluate(e=>e.open),false);
    await reduced.p.waitForSelector('.hero-clone-host .hero-title',{timeout:2500});
    assert.equal(await reduced.p.locator('.hero-clone-host .hero-title .ht-g').first().evaluate(e=>e.getAnimations().some(a=>a.playState==='running')),true);
    assert.deepEqual(reduced.errors,[]);await reduced.context.close();
    const fallback=await run({},()=>{try{Object.defineProperty(Document.prototype,'startViewTransition',{value:undefined,configurable:true});}catch{}try{Object.defineProperty(HTMLElement.prototype,'showPopover',{value:undefined,configurable:true});}catch{}},'compact');
    assert.equal(await fallback.p.locator('#tools-dialog').evaluate(e=>e.open),false);
    assert.equal(await fallback.p.locator('.hero-title').evaluate(el=>el.getAnimations().some(a=>a.playState==='running'&&a.effect.getKeyframes().some(k=>String(k.transform).includes('translate')))),true);
    assert.equal(await fallback.p.locator('.hero-title .ht-g').first().evaluate(e=>e.getAnimations().some(a=>a.playState==='running')),true);
    assert.deepEqual(fallback.errors,[]);await fallback.context.close();
  });
  assert.deepEqual(errors,[]);await fs.writeFile(path.join(output,'tools-report.json'),JSON.stringify({base,reports,errors},null,2));process.stdout.write(JSON.stringify({passed:reports.length,reports,errors},null,2));
}catch(error){await fs.writeFile(path.join(output,'tools-report.json'),JSON.stringify({base,reports,errors,failure:String(error)},null,2));throw error;}finally{await browser.close();}
