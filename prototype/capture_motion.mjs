import fs from 'node:fs/promises';
import path from 'node:path';
const {chromium}=await import(process.env.CONCORD_PLAYWRIGHT||'/tmp/concord-north-browser/node_modules/playwright/index.mjs');
const output=path.resolve('.preview/motion-frames');await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1080,height:760},deviceScaleFactor:1,reducedMotion:'no-preference'});
await context.route('https://api.github.com/**',route=>route.abort());
const page=await context.newPage();const session=await context.newCDPSession(page);const frames=[];const errors=[];page.on('pageerror',error=>errors.push(error.message));
session.on('Page.screencastFrame',event=>{frames.push({data:event.data,time:event.metadata.timestamp});session.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});});
const pause=milliseconds=>new Promise(resolve=>setTimeout(resolve,milliseconds));
try{
  await session.send('Page.startScreencast',{format:'jpeg',quality:84,maxWidth:1080,maxHeight:760,everyNthFrame:1});
  await page.goto('http://127.0.0.1:8765/');await pause(1000);
  await page.locator('.header-actions [data-open-tools]').click();await pause(650);
  await page.keyboard.press('Escape');await pause(450);
  await page.locator('[data-theme-toggle]').click();await pause(550);
  await page.locator('.home-index').scrollIntoViewIfNeeded();await pause(750);
  await page.locator('.index-card').first().hover();await pause(400);
  await page.locator('.header-actions [data-open-tools]').click();await pause(550);
  await page.locator('#tool-config > summary').click();await pause(550);
  await page.locator('#config-allow-lan').check();await pause(350);
  await page.locator('#tool-config > summary').click();await pause(450);
  await page.keyboard.press('Escape');await pause(450);
  await session.send('Page.stopScreencast');
  if(errors.length)throw Error(errors.join('; '));if(frames.length<15)throw Error('Too few screencast frames');
  const manifest=[];for(let i=0;i<frames.length;i++){const file=String(i).padStart(4,'0')+'.jpg';await fs.writeFile(path.join(output,file),Buffer.from(frames[i].data,'base64'));manifest.push({file,duration:i+1<frames.length?Math.max(20,Math.min(300,(frames[i+1].time-frames[i].time)*1000)):180});}
  await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify({frames:manifest,errors},null,2));process.stdout.write(JSON.stringify({frames:frames.length,errors,manifest:path.join(output,'manifest.json')},null,2));
}finally{await session.send('Page.stopScreencast').catch(()=>{});await browser.close();}
