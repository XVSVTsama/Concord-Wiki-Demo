import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
const {chromium}=await import(process.env.CONCORD_PLAYWRIGHT||'/tmp/concord-north-browser/node_modules/playwright/index.mjs');
const base=process.env.CONCORD_PREVIEW_URL||'http://127.0.0.1:8765/';
const out=path.resolve('.preview');await fs.mkdir(path.join(out,'screenshots'),{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
await context.route('https://api.github.com/**',route=>route.abort());
const page=await context.newPage(),reports=[],errors=[],responsive=[];page.on('pageerror',e=>errors.push(e.message));
async function visit(route){const response=await page.goto(new URL(route,base).href);assert.equal(response.status(),200);await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>window.ConcordMotion.revealAll());}
async function capture(name){await page.screenshot({path:path.join(out,'screenshots',name),animations:'disabled'});}
async function check(name,fn){const evidence=await fn();reports.push({name,status:'passed',evidence});}
async function currentToc(hash){await page.waitForFunction(hash=>{const links=[...document.querySelectorAll('.toc-link[aria-current=location]')];return links.length===2&&links.every(a=>a.hash===hash);},hash);}
try{
  for(const [lang,prefix] of [['zh',''],['en','en/'],['ru','ru/']]){
    await check('Localized navigation and contents: '+lang,async()=>{
      await page.setViewportSize({width:1440,height:1000});await visit(prefix+'config/');
      const labels=await page.locator('.page-toc .toc-label').allTextContents();assert(labels.length>5);assert(labels.every(label=>!label.includes('¶')));
      const link=page.locator('.page-toc .toc-link').nth(2),hash=await link.getAttribute('href');await link.click();
      await page.waitForFunction(hash=>document.activeElement.id===decodeURIComponent(hash.slice(1)),hash);await currentToc(hash);
      const lastHash=await page.locator('.page-toc .toc-link').last().getAttribute('href');await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await currentToc(lastHash);
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await capture('config-overview-toc-'+lang+'.png');
      const current=page.locator('.site-navigation a[aria-current=page]');assert.equal(await current.count(),1);const chapter=current.locator('xpath=ancestor::details[contains(@class,"nav-root")]');await chapter.locator(':scope > summary').click();await current.waitFor({state:'visible'});await capture('navigation-desktop-'+lang+'.png');await page.keyboard.press('Escape');
      await page.setViewportSize({width:360,height:800});await visit(prefix+'config/');
      const mobile=page.locator('.mobile-toc'),summary=mobile.locator(':scope > summary');assert.equal(await summary.locator('svg.disclosure-icon').count(),1);await summary.focus();await summary.press('Enter');await page.waitForFunction(()=>document.querySelector('.mobile-toc').dataset.disclosureState==='open');await capture('page-contents-mobile-'+lang+'.png');
      const target=mobile.locator('.toc-link').first(),mobileHash=await target.getAttribute('href');await target.click();await page.waitForFunction(hash=>document.activeElement.id===decodeURIComponent(hash.slice(1)),mobileHash);await currentToc(mobileHash);
      await visit(prefix+'config/dns/hosts/');
      await page.locator('[data-menu-toggle]').click();await page.waitForFunction(()=>document.querySelector('.nav-dialog').dataset.motionState==='open');
      const selected=page.locator('.nav-dialog a[aria-current=page]');assert.equal(await selected.count(),1);assert(await selected.isVisible());
      const position=await selected.evaluate(e=>{const dialog=e.closest('dialog').getBoundingClientRect(),row=e.getBoundingClientRect();return {inside:row.top>=dialog.top&&row.bottom<=dialog.bottom,parentsOpen:[...function*(node){for(let n=node.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS')yield n;}(e)].every(n=>n.open)};});assert(position.inside);assert(position.parentsOpen);await capture('navigation-mobile-'+lang+'.png');
      await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.nav-dialog').open);assert(await page.locator('[data-menu-toggle]').evaluate(e=>document.activeElement===e));
      return {tocLabels:labels.length,headingFocus:true,scrollTracking:true,mobileCurrentVisible:true};
    });
  }
  await check('Long text stays readable at four viewport widths with maximum Reader size',async()=>{
    await page.evaluate(()=>localStorage.setItem('concord-reader',JSON.stringify({size:21,measure:84,density:'comfortable',motion:'reduced',duration:225})));
    for(const width of [320,360,768,1440]){await page.setViewportSize({width,height:900});for(const prefix of ['','en/','ru/'])for(const route of ['config/','config/dns/hosts/','config/general/','config/mitm/modules/surge/','config/mitm/modules/surge/script/']){
      await visit(prefix+route);const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert(dimensions.scroll<=dimensions.width+1,JSON.stringify({route:prefix+route,...dimensions}));
      const headings=await page.locator('.article-head h1,.prose h2,.prose h3,.prose h4').evaluateAll(nodes=>nodes.map(e=>({tag:e.tagName,size:parseFloat(getComputedStyle(e).fontSize),width:e.clientWidth,scroll:e.scrollWidth})));assert(headings.length>0);assert(headings.every(h=>h.scroll<=h.width+2),JSON.stringify({route:prefix+route,width,headings}));
      const sizes=Object.fromEntries(headings.map(h=>[h.tag,h.size]));for(const [upper,lower] of [['H1','H2'],['H2','H3'],['H3','H4']])if(sizes[upper]&&sizes[lower])assert(sizes[upper]>sizes[lower],JSON.stringify(sizes));
      const clipped=await page.locator('.prose p,.prose li,.prose :not(pre)>code,.code-label,.code-caption').evaluateAll(nodes=>nodes.filter(e=>e.getClientRects().length&&!e.closest('table,pre')&&['hidden','clip'].includes(getComputedStyle(e).overflowX)&&e.scrollWidth>e.clientWidth+2).map(e=>e.textContent.slice(0,80)));assert.deepEqual(clipped,[]);responsive.push({route:prefix+route,width,readerSize:21,status:'passed'});
    }}return {cases:responsive.length,widths:[320,360,768,1440],readerSize:21,clipped:0,viewportOverflow:0};
  });
  assert.deepEqual(errors,[]);const result={base,reports,responsive,errors};await fs.writeFile(path.join(out,'navigation-browser-report.json'),JSON.stringify(result,null,2));process.stdout.write(JSON.stringify({passed:reports.length,responsiveCases:responsive.length,reports,errors},null,2));
}catch(error){await fs.writeFile(path.join(out,'navigation-browser-report.json'),JSON.stringify({base,reports,responsive,errors,failure:String(error)},null,2));throw error;}finally{await browser.close();}
