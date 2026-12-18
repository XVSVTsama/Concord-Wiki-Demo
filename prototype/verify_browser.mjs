import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
const {chromium}=await import(process.env.CONCORD_PLAYWRIGHT || '/tmp/concord-north-browser/node_modules/playwright/index.mjs');
const base=process.env.CONCORD_PREVIEW_URL || 'http://127.0.0.1:8765/';
const out=path.resolve('.preview');await fs.mkdir(path.join(out,'screenshots'),{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const reports=[];const errors=[];
const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
await context.route('https://api.github.com/**',route=>route.abort());
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
async function check(name,fn){await fn();reports.push({name,status:'passed'});}
async function visit(url){const response=await page.goto(new URL(url,base).href);assert.equal(response.status(),200,url);await page.evaluate(()=>document.fonts.ready);}
async function capture(options){await page.evaluate(()=>window.ConcordMotion?.revealAll());await page.screenshot({...options,animations:"disabled"});}
async function noOverflow(){const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert(dimensions.scroll<=dimensions.width+1,JSON.stringify(dimensions));}
try{
  await check('nine localized routes render with canonical and language alternates',async()=>{
    for(const locale of ['','en/','ru/'])for(const route of ['','config/general/','config/mitm/modules/surge/script/']){
      await visit(locale+route);assert.equal(await page.locator('h1').count(),1,locale+route);
      assert.equal(await page.locator('link[rel=canonical]').count(),1);assert.equal(await page.locator('link[rel=alternate][hreflang]').count(),3);
      assert.equal(await page.locator('.nav-root').count(),5);await noOverflow();
    }
  });
  await check('Leaf pagination, unique titles, and lower-page cleanup work across locales',async()=>{
    for(const locale of ['','en/','ru/']){
      await visit(locale+'config/dns/hosts/');assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('.prose h1').count(),0);assert.equal(await page.locator('.article-head h1[id]').count(),1);assert.equal(await page.locator('.page-pagination a').count(),2);await noOverflow();
      const destinations=await page.locator('.page-pagination a').evaluateAll(links=>links.map(link=>new URL(link.href).pathname));assert(destinations.every(route=>route.includes('/config/dns/')),destinations.join(', '));
    }
    for(const locale of ['','en/','ru/']){await visit(locale+'config/mitm/modules/surge/');assert.equal(await page.locator('.page-pagination').count(),0);await noOverflow();}
    await visit('config/mitm/modules/surge/');assert.equal(await page.locator('.prose #directory').count(),1);assert.equal(await page.locator('.prose h2#directory').count(),0);assert.equal(await page.locator('.prose #directory').evaluate(e=>e.tagName),'SPAN');
    assert.equal(await page.locator('.page-toc a[href="#directory"]').count(),0);assert.equal(await page.locator('.toc-end, .back-top, .prototype-colophon').count(),0);
    await page.setViewportSize({width:360,height:800});for(const locale of ['','en/','ru/']){await visit(locale+'config/dns/hosts/');await noOverflow();await capture({path:path.join(out,'screenshots',`hosts-mobile-${locale.slice(0,-1)||'zh'}.png`),fullPage:true});}
  });
  await check('Authored leads stay singular and code follows field explanations',async()=>{
    for(const locale of ['','en/','ru/']){
      await visit(locale+'config/general/');assert.equal(await page.locator('.article-head .article-description').count(),0);assert((await page.locator('meta[name=description]').getAttribute('content')).length>20);
      const structure=await page.locator('.prose section.field-block').evaluateAll(sections=>({count:sections.length,code:sections.filter(section=>section.querySelector('.codebox')).length,ordered:sections.filter(section=>section.querySelector('.codebox')).every(section=>[...section.children].filter(child=>!child.classList.contains('trace-hotspot')).at(-1)===section.querySelector('.codebox'))}));assert.equal(structure.count,15);assert.equal(structure.code,14);assert.equal(structure.ordered,true);
      await visit(locale+'config/mitm/modules/surge/script/');assert.equal(await page.locator('.article-head .article-description').count(),0);const intro=page.locator('.prose .lead').first(),sample=page.locator('.prose .codebox').first();assert((await intro.evaluate(e=>e.compareDocumentPosition(document.querySelector('.prose .codebox'))&Node.DOCUMENT_POSITION_FOLLOWING))!==0);
      const fields=await page.locator('.prose section.field-block').evaluateAll(sections=>sections.filter(section=>section.querySelector('.codebox')).every(section=>[...section.children].filter(child=>!child.classList.contains('trace-hotspot')).at(-1)===section.querySelector('.codebox')));assert(fields);
    }
    await visit('en/config/general/');await page.locator('#mode').scrollIntoViewIfNeeded();await capture({path:path.join(out,'screenshots','config-mode-tabs-en.png')});
  });
  await check('desktop homepage screenshot and complete navigation tree',async()=>{
    await page.setViewportSize({width:1440,height:1000});await visit('');assert((await page.locator('.site-navigation .nav-tree a').count())>=154);
    await capture({path:path.join(out,'screenshots','home-dark-desktop.png'),fullPage:true});
    const chapter=page.locator('.site-navigation .nav-root').nth(2);await chapter.locator(':scope > summary').click();assert(await chapter.evaluate(e=>e.open));
    await page.keyboard.press('Escape');await page.waitForFunction(()=>![...document.querySelectorAll('dialog')].some(d=>d.open));await page.waitForFunction(()=>![...document.querySelectorAll(".nav-root")].some(d=>d.open));assert.equal(await page.locator('.nav-root').nth(2).evaluate(e=>e.open),false);
  });
  await check('Chinese search, safe punctuation, keyboard navigation and focus restore',async()=>{
    await page.keyboard.press('Control+k');await page.locator('#search-input').fill('局域网');
    await page.waitForFunction(()=>document.querySelectorAll('#search-results a').length>0);
    assert((await page.locator('#search-results').innerText()).includes('局域网'));
    await page.locator('#search-input').fill('[Script]');await page.waitForFunction(()=>!document.querySelector('#search-status').textContent.includes('正在'));
    await page.locator('#search-input').fill('allow-lan');await page.waitForFunction(()=>document.querySelectorAll('#search-results a').length>0);
    await page.keyboard.press('ArrowDown');assert.equal(await page.locator('#search-results a[data-active]').count(),1);
    await page.keyboard.press('Escape');await page.waitForFunction(()=>![...document.querySelectorAll('dialog')].some(d=>d.open));assert.equal(await page.locator('#search-dialog').evaluate(e=>e.open),false);
  });
  await check('theme persists across locale navigation and light table screenshot',async()=>{
    await page.locator('[data-theme-toggle]').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    await visit('en/config/mitm/modules/surge/script/');assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    assert((await page.locator('.prose table tbody tr').count())>=7);
    await capture({path:path.join(out,'screenshots','script-light-desktop.png'),fullPage:true});
  });
  await check('English and Russian search find actual configuration fields',async()=>{
    for(const locale of ['en','ru']){await visit(locale+'/config/general/');await page.locator('[data-open-search]').click();await page.locator('#search-input').fill('allow-lan');await page.waitForFunction(()=>document.querySelectorAll('#search-results a').length>0);assert((await page.locator('#search-results a').first().getAttribute('href')).includes('/'+locale+'/'));await page.keyboard.press('Escape');await page.waitForFunction(()=>![...document.querySelectorAll('dialog')].some(d=>d.open));}
  });
  await check('mobile Russian page has no viewport overflow and keyboard-operable drawer',async()=>{
    await page.setViewportSize({width:360,height:800});await visit('ru/config/mitm/modules/surge/script/');await noOverflow();
    await capture({path:path.join(out,'screenshots','script-light-mobile-ru.png'),fullPage:true});
    await page.locator('[data-menu-toggle]').click();assert(await page.locator('.nav-dialog').evaluate(e=>e.open));
    await page.locator('.nav-dialog .nav-root').nth(3).locator(':scope > summary').click();assert(await page.locator('.nav-dialog .nav-root').nth(3).evaluate(e=>e.open));
    await page.keyboard.press('Escape');await page.waitForFunction(()=>![...document.querySelectorAll('dialog')].some(d=>d.open));await page.waitForFunction(()=>document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded')==='false');assert.equal(await page.locator('[data-menu-toggle]').getAttribute('aria-expanded'),'false');
    assert.equal(await page.evaluate(()=>document.activeElement.hasAttribute('data-menu-toggle')),true);
  });
  await check('mobile homepage and desktop general configuration screenshots',async()=>{
    await visit('');await page.locator('[data-theme-toggle]').click();await noOverflow();await capture({path:path.join(out,'screenshots','home-dark-mobile.png'),fullPage:true});
    await page.setViewportSize({width:1440,height:1000});await visit('config/general/');await capture({path:path.join(out,'screenshots','general-dark-desktop.png'),fullPage:true});
  });
  if(!process.env.CONCORD_SKIP_TOOLS)await check('reader drawer opens and closes with keyboard focus restoration',async()=>{
    const trigger=page.locator('.header-actions [data-open-tools]');await trigger.click();await page.waitForSelector('#tools-dialog[open]');
    await capture({path:path.join(out,'screenshots','reader-tools-desktop.png')});
    await page.keyboard.press('Escape');await page.waitForFunction(()=>![...document.querySelectorAll('dialog')].some(d=>d.open));assert.equal(await page.locator('#tools-dialog').evaluate(e=>e.open),false);
    assert.equal(await page.evaluate(()=>document.activeElement.hasAttribute('data-open-tools')),true);
  });
  await check('JavaScript-disabled content, locale and navigation remain readable',async()=>{
    const contextOff=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const p=await contextOff.newPage();
    await p.goto(new URL('en/config/general/',base).href);assert((await p.locator('.prose').innerText()).includes('allow-lan'));assert.equal(await p.locator('.language-picker a').count(),3);assert.equal(await p.locator('.nav-root').count(),5);await contextOff.close();
  });
  assert.deepEqual(errors,[],'browser console exceptions');
  await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify({base,reports,errors},null,2));
  process.stdout.write(JSON.stringify({passed:reports.length,reports,errors},null,2));
}catch(error){await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify({base,reports,errors,failure:String(error)},null,2));throw error;}finally{await browser.close();}
