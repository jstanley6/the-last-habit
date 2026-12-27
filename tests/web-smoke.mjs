import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const mime={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.css':'text/css','.ttf':'font/ttf','.ico':'image/x-icon','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    let file=resolve(root,'.'+decodeURIComponent(url.pathname));
    if(file!==resolve(root)&&!file.startsWith(root)) return res.writeHead(403).end();
    try{if((await stat(file)).isDirectory())file=resolve(file,'index.html');}
    catch{if(!extname(file))file=resolve(root,'index.html');}
    const body=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream'}).end(body);
  } catch {res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try {
  browser=await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  const errors=[],external=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(!request.url().startsWith(base)&&!request.url().startsWith('data:'))external.push(request.url());});
  await page.goto(base);
  page.setDefaultTimeout(15000);
  const box=name=>page.getByRole('checkbox',{name,exact:true});
  const ready=async(name)=>{await box(name).waitFor();await page.waitForFunction(name=>{const el=document.querySelector('[role="checkbox"][aria-label="'+name+'"]');return el && el.getAttribute('aria-disabled')!=='true' && el.hasAttribute('aria-checked');},name);};
  const checked=async(name,expected)=>page.waitForFunction(({name,expected})=>document.querySelector('[role="checkbox"][aria-label="'+name+'"]')?.getAttribute('aria-checked')===String(expected),{name,expected});
  await ready('Water');
  await checked('Water',false);
  await context.setOffline(true);
  for(const name of ['Water','Rest','Movement','Journal']){await box(name).click();await checked(name,true);}
  await page.getByText('Water Station',{exact:true}).waitFor();
  await context.setOffline(false);
  if(process.env.SCREENSHOT_DIR){await page.setViewportSize({width:390,height:980});await page.evaluate(()=>document.querySelectorAll('*').forEach(el=>{if(el.scrollTop>0)el.scrollTop=0;}));await page.screenshot({path:resolve(process.env.SCREENSHOT_DIR,'today-mobile.png'),fullPage:true});await page.setViewportSize({width:390,height:844});}
  await page.reload();await ready('Water');for(const name of ['Water','Rest','Movement','Journal'])await checked(name,true);
  await box('Journal').click();await checked('Journal',false);
  await page.getByText('First Light',{exact:true}).waitFor();
  await page.getByText('Refuge',{exact:true}).click();
  await page.getByText('Restoration milestones',{exact:true}).waitFor();
  await page.setViewportSize({width:1366,height:900});
  if(process.env.SCREENSHOT_DIR)await page.screenshot({path:resolve(process.env.SCREENSHOT_DIR,'refuge-desktop.png'),fullPage:true});
  await page.getByText('Today',{exact:true}).click();await ready('Water');
  await page.evaluate(()=>{localStorage.setItem('last-habit-progress-1','corrupted')});
  await page.reload();await ready('Water');
  await page.getByText('Recovered the last valid save. Review your check-ins.',{exact:true}).waitFor();
  await checked('Journal',true);
  await page.evaluate(()=>{localStorage.setItem('last-habit-progress-0','corrupted')});
  await page.reload();
  await page.getByText('Cannot read progress right now. Your saved data has not been replaced.',{exact:true}).waitFor();
  assert.equal(await box('Water').getAttribute('aria-disabled'),'true');
  assert.equal(await page.evaluate(()=>localStorage.getItem('last-habit-progress-0')),'corrupted');
  const blocked=await browser.newContext();
  await blocked.addInitScript(()=>{Storage.prototype.getItem=function(){throw new Error('storage unavailable');};});
  const blockedPage=await blocked.newPage();await blockedPage.goto(base);
  await blockedPage.getByText('Cannot read progress right now. Your saved data has not been replaced.',{exact:true}).waitFor();
  assert.equal(await blockedPage.getByRole('checkbox',{name:'Water',exact:true}).getAttribute('aria-disabled'),'true');
  await blocked.close();
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('PASS: mobile UI, four offline check-ins, milestone, reload, undo, tab navigation, desktop layout load, corrupt-save recovery, both-corrupt and blocked-storage fail-closed, no page errors or external requests.');
} finally {await browser?.close();await new Promise(r=>server.close(r));}
