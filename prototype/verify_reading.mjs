import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
const { chromium } = await import(process.env.CONCORD_PLAYWRIGHT || "/tmp/concord-north-browser/node_modules/playwright/index.mjs");
const base = process.env.CONCORD_PREVIEW_URL || "http://127.0.0.1:8766/";
const out = path.resolve(".preview");
await fs.mkdir(path.join(out, "screenshots"), {recursive:true});
const browser = await chromium.launch({headless:true,args:["--no-sandbox"]});
const errors = [], responsive = [], allPages = [], scrollExamples = [], tabExamples = [];
const context = await browser.newContext({viewport:{width:320,height:900},reducedMotion:"reduce"});
await context.route("https://api.github.com/**", route => route.abort());
await context.addInitScript(() => localStorage.setItem("concord-reader",JSON.stringify({size:21,measure:84,density:"comfortable",motion:"reduced",duration:225})));
const page = await context.newPage();
page.on("pageerror", error => errors.push(error.message));
async function visit(route) {
  const response = await page.goto(new URL(route,base).href);
  assert.equal(response.status(),200,route);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => { window.ConcordMotion?.revealAll(); return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
}
async function inspectReading() {
  return page.evaluate(() => {
    const headings = [...document.querySelectorAll(".article-head h1,.prose h2,.prose h3,.prose h4")].filter(e => e.getClientRects().length);
    const terms = [...document.querySelectorAll(".reading-term,.prose :not(pre)>code")].filter(e => !e.closest("pre") && e.getClientRects().length && e.clientWidth > 0);
    const failures = [], overflowing = [];
    const first = document.querySelector(".prose")?.firstElementChild;
    const key = node => (node?.textContent || "").replaceAll("¶", "").split("").filter(c => c.trim()).join("").toLowerCase();
    const leadingTitleDuplicate = !!first?.matches("h1,h2") && key(first) === key(document.querySelector(".article-head h1"));
    for (const term of terms) {
      const style = getComputedStyle(term), range = document.createRange(); range.selectNodeContents(term);
      const lines = new Set([...range.getClientRects()].filter(r => r.width && r.height).map(r => Math.round(r.top*2)/2));
      if (style.whiteSpace !== "nowrap" || lines.size > 1) failures.push({text:term.textContent,lines:[...lines],whiteSpace:style.whiteSpace});
      const box = term.getBoundingClientRect();
      let scrollParent = term.parentElement;
      while (scrollParent && !(["auto","scroll"].includes(getComputedStyle(scrollParent).overflowX) && scrollParent.scrollWidth > scrollParent.clientWidth+1)) scrollParent = scrollParent.parentElement;
      if (!scrollParent && (box.left < -1 || box.right > innerWidth+1)) failures.push({text:term.textContent,bounds:{left:box.left,right:box.right}});
      if (term.scrollWidth > term.clientWidth+1) {
        overflowing.push({text:term.textContent,width:term.clientWidth,scroll:term.scrollWidth,focusable:term.tabIndex===0,overflow:style.overflowX});
        if (term.tabIndex !== 0 || style.overflowX !== "auto") failures.push({text:term.textContent,focusable:term.tabIndex===0,overflow:style.overflowX});
      }
    }
    const clipped = [...document.querySelectorAll(".prose p,.prose li,.article-head h1,.prose h2,.prose h3,.prose h4")].filter(e => e.getClientRects().length && !e.closest("table,pre") && ["hidden","clip"].includes(getComputedStyle(e).overflowX) && e.scrollWidth>e.clientWidth+2).map(e => e.textContent.slice(0,100));
    return {route:location.pathname,width:innerWidth,scroll:document.documentElement.scrollWidth,terms:terms.length,failures,overflowing,clipped,leadingTitleDuplicate,headingOverflow:headings.filter(e => e.scrollWidth>e.clientWidth+2).map(e => ({text:e.textContent.trim(),width:e.clientWidth,scroll:e.scrollWidth})),pager:document.querySelectorAll(".page-pagination a").length,descriptions:document.querySelectorAll(".article-description,.footer-disclaimer").length};
  });
}
function assertReading(result) {
  assert(result.scroll<=result.width+1,JSON.stringify(result));
  assert.deepEqual(result.failures,[],JSON.stringify({route:result.route,width:result.width,failures:result.failures}));
  assert.deepEqual(result.headingOverflow,[],JSON.stringify({route:result.route,width:result.width,headings:result.headingOverflow}));
  assert.deepEqual(result.clipped,[],JSON.stringify(result));
  assert([0,2].includes(result.pager),JSON.stringify(result));
  assert.equal(result.descriptions,0,result.route);
  assert.equal(result.leadingTitleDuplicate,false,result.route);
}
async function keyboardScrollExample(route) {
  const term = page.locator("[data-reading-overflow]").first();
  if (!await term.count()) return;
  await term.scrollIntoViewIfNeeded(); await term.focus();
  const before = await term.evaluate(e => ({text:e.textContent,left:e.scrollLeft,max:e.scrollWidth-e.clientWidth}));
  await term.press("ArrowRight");
  await page.waitForFunction(() => document.querySelector("[data-reading-overflow]").scrollLeft>0);
  const after = await term.evaluate(e => ({text:e.textContent,left:e.scrollLeft,focused:document.activeElement===e}));
  assert.equal(after.text,before.text); assert(after.focused && after.left>before.left,JSON.stringify({before,after}));
  scrollExamples.push({route,text:after.text,maximumScroll:before.max,keyboardScroll:after.left});
}
async function htmlRoutes(directory,relative="") {
  const routes=[];
  for (const entry of await fs.readdir(path.join(directory,relative),{withFileTypes:true})) {
    const file=path.join(relative,entry.name);
    if(entry.isDirectory()) routes.push(...await htmlRoutes(directory,file));
    else if(entry.name==="index.html") routes.push(file.replaceAll(path.sep,"/").replace(/index[.]html$/,""));
  }
  return routes.sort();
}
try {
  for (const width of [320,360,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    for (const prefix of ["","en/","ru/"]) for (const route of ["config/dns/type/","config/dns/hosts/","config/","config/general/","config/mitm/modules/surge/","config/mitm/modules/surge/script/"]) {
      await visit(prefix+route); const result=await inspectReading(); assertReading(result);
      if(route==="config/dns/type/") {
        assert.equal(result.pager,0);
        const intro=await page.locator(".prose>p").first().textContent();
        for(const text of ["default-nameserver","proxy-server-nameserver","direct-nameserver","system://"]) assert(intro.includes(text),intro);
        if(prefix==="en/") assert(/each entry.s host must be a pure IP/.test(intro),intro);
        const occurrences=await page.locator(".prose p").evaluateAll((nodes,text)=>nodes.filter(n=>n.textContent===text).length,intro); assert.equal(occurrences,1);
      }
      if(route==="config/dns/hosts/") assert.equal(result.pager,2);
      responsive.push({route:result.route,width,terms:result.terms,oversizedTerms:result.overflowing.length,status:"passed"});
      if(width===390 && route==="config/dns/type/") {
        const locale=prefix.slice(0,-1)||"zh";
        await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
        await page.screenshot({path:path.join(out,"screenshots",`dns-type-mobile-${locale}.png`),animations:"disabled"});
        await page.locator(".site-footer").scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(out,"screenshots",`dns-type-footer-${locale}.png`),animations:"disabled"});
      }
    }
  }
  await page.setViewportSize({width:320,height:900});
  const routes=await htmlRoutes(path.resolve("site-north"));
  for (const route of routes) {
    await visit(route); const result=await inspectReading(); assertReading(result);
    allPages.push({route:result.route,terms:result.terms,oversizedTerms:result.overflowing.length,status:"passed"});
    if(result.overflowing.length && scrollExamples.length<3) await keyboardScrollExample(route);
    if(route.endsWith("config/proxies/ss/")) {
      const labels=page.locator(".tabbed-labels [role=tab]");
      const titles=await labels.allTextContents(), index=titles.findIndex(text=>text.trim()==="shadow-tls");
      assert(index>=0,route); await labels.first().focus();
      for(let i=0;i<index;i++) await page.keyboard.press("ArrowRight");
      await page.waitForFunction(() => { const e=document.querySelector(".tabbed-labels [aria-selected=true]"), bar=e.parentElement.getBoundingClientRect(), box=e.getBoundingClientRect(); return box.left>=bar.left-1 && box.right<=bar.right+1; });
      const evidence=await labels.nth(index).evaluate(e=>{const bar=e.parentElement.getBoundingClientRect(),box=e.getBoundingClientRect();return {text:e.textContent,focused:document.activeElement===e,selected:e.getAttribute("aria-selected"),inside:box.left>=bar.left-1 && box.right<=bar.right+1,scroll:e.parentElement.scrollLeft};});
      assert(evidence.focused && evidence.inside && evidence.selected==="true",JSON.stringify(evidence));
      tabExamples.push({route,...evidence});
    }
    if(allPages.length%100===0) process.stdout.write(`Reading check: ${allPages.length}/${routes.length} routes passed
`);
  }
  assert.equal(allPages.length,501);assert(scrollExamples.length>0,"Expected at least one real long token for keyboard scrolling");
  // Reader preference changes must refresh overflow access without a navigation.
  await visit("en/config/dns/type/");
  await page.setViewportSize({width:1440,height:900});
  await page.evaluate(()=>{document.documentElement.style.setProperty("--reader-size","16px");document.dispatchEvent(new CustomEvent("concord:reader"));});
  await page.setViewportSize({width:320,height:900});
  await page.evaluate(()=>{document.documentElement.style.setProperty("--reader-size","21px");document.dispatchEvent(new CustomEvent("concord:reader"));});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assertReading(await inspectReading());
  assert.deepEqual(errors,[]);
  const report={base,validated_at:new Date().toISOString(),status:"passed",responsive_cases:responsive.length,all_page_cases:allPages.length,reader_size:21,widths:[320,360,390,768,1440],responsive,allPages,keyboard_scroll_examples:scrollExamples,tab_keyboard_examples:tabExamples,preference_resize:"passed",errors};
  await fs.writeFile(path.join(out,"reading-browser-report.json"),JSON.stringify(report,null,2));
  process.stdout.write(JSON.stringify({status:report.status,responsive_cases:responsive.length,all_page_cases:allPages.length,keyboard_scroll_examples:scrollExamples,errors},null,2));
} catch(error) {
  await fs.writeFile(path.join(out,"reading-browser-report.json"),JSON.stringify({base,validated_at:new Date().toISOString(),responsive,allPages,scrollExamples,errors,failure:String(error)},null,2));
  throw error;
} finally { await browser.close(); }
