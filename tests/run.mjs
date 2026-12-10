import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const BASE='http://127.0.0.1:8765/index.html';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const errs=[];
async function fresh(vp={width:1280,height:900},scheme='light'){const c=await browser.newContext({viewport:vp,colorScheme:scheme});await c.addInitScript(()=>{try{localStorage.setItem('gr8-accept',JSON.stringify({v:'2026-12-10',at:'test'}))}catch(e){}});const p=await c.newPage();p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));await p.goto(BASE+'#/data');return {c,p}}
async function imp(p,files){await p.setInputFiles('#fileIn',files);await p.waitForFunction(()=>/Done in|No daily/.test(document.querySelector('#implog')?.textContent||'')||/summary/.test(location.hash),null,{timeout:60000});await p.waitForTimeout(900)}
const summary=async p=>p.evaluate(()=>{const M=window.__gr8.MODEL,DB=window.__gr8.DB;const A=window.__gr8.computeAlerts();const T=window.__gr8.allTrends(90);
  const pick=k=>M.series(k).slice(-1)[0];
  return {sources:Object.keys(DB.records).map(k=>k+':'+Object.keys(DB.records[k].days).length),metrics:M.metrics.filter(k=>!k.startsWith('x.')),extras:M.metrics.filter(k=>k.startsWith('x.')).length,
   last:{sleep_total:pick('sleep_total'),hrv:pick('hrv'),steps:pick('steps'),bedtime:pick('bedtime'),temp_dev:pick('temp_dev'),spo2:pick('spo2'),nap:M.series('nap_min').length,sleep_score:pick('sleep_score'),rhr:pick('rhr'),stress:pick('stress_avg'),bb:pick('body_battery_max'),workouts:M.series('workouts').length,hrv_sdnn:pick('hrv_sdnn'),active_cal:pick('active_cal')},
   alerts:A.filter(a=>a.sev!=='good'&&a.sev!=='info').slice(0,6).map(a=>new Date(a.n*864e5).toISOString().slice(0,10)+' '+a.sev+' '+a.title),
   wins:A.filter(a=>a.sev==='good').length,
   trends:T.filter(t=>t.dir!=='stable').map(t=>t.k+':'+t.dir+':'+t.strength),tags:Object.keys(DB.notes).length}});
// 1 Oura
let {c,p}=await fresh();await imp(p,['data/oura_export.zip']);console.log('OURA',JSON.stringify(await summary(p),null,1));
const pages=['summary','alerts','trends','day','week','month','year','explore/hrv','patterns','temperature','data','settings','help'];
for(const pg of pages){await p.goto(BASE+'#/'+pg);await p.waitForTimeout(250);await p.screenshot({path:`shots/d_${pg.replace('/','_')}.png`,fullPage:true})}
// hover a chart
await p.goto(BASE+'#/summary');await p.waitForTimeout(300);await p.locator('.chart svg .hit').first().scrollIntoViewIfNeeded();const box=await p.locator('.chart svg .hit').first().boundingBox();if(box){await p.mouse.move(box.x+box.width*0.7,box.y+box.height/2);await p.waitForTimeout(200);console.log('TIP',await p.locator('#tip').innerText())}
await p.screenshot({path:'shots/d_hover.png'});
// settings change: week start Sunday + imperial, then week view must not hang
await p.goto(BASE+'#/settings');await p.selectOption('select[data-set="weekStart"]','0');await p.selectOption('select[data-set="units"]','imperial');await p.waitForTimeout(300);await p.goto(BASE+'#/week');await p.waitForTimeout(300);console.log('WEEK OK',await p.locator('h1').innerText());
await p.goto(BASE+'#/day');await p.waitForTimeout(200);console.log('DAY temp',await p.locator('.tile').filter({hasText:'Temperature'}).first().innerText().catch(()=>'-'));
// export CSV
const [dl]=await Promise.all([p.waitForEvent('download'),p.goto(BASE+'#/data').then(()=>p.click('#csvBtn'))]);const fs=await import('fs');const csvp=await dl.path();console.log('CSV head',fs.readFileSync(csvp,'utf8').split('\n').slice(0,2).join('\n').slice(0,400));
// add Apple then Garmin into same browser to test merge
await imp(p,['data/apple_export.zip']);await imp(p,['data/garmin_export.zip']);console.log('MERGED',JSON.stringify(await summary(p),null,1));
await c.close();
// 2 Apple only
({c,p}=await fresh());await imp(p,['data/apple_export.zip']);console.log('APPLE',JSON.stringify(await summary(p),null,1));await c.close();
// 3 Garmin only
({c,p}=await fresh());await imp(p,['data/garmin_export.zip']);console.log('GARMIN',JSON.stringify(await summary(p),null,1));await p.goto(BASE+'#/summary');await p.waitForTimeout(300);await p.screenshot({path:'shots/garmin_summary.png',fullPage:true});await c.close();
// 4 old trends CSV
({c,p}=await fresh());await imp(p,['data/oura_trends.csv']);console.log('TRENDSCSV',JSON.stringify((await summary(p)).last));await c.close();
// 5 demo, mobile dark
({c,p}=await fresh({width:390,height:844},'dark'));await p.click('#demoBtn2');await p.waitForTimeout(800);
for(const pg of ['summary','alerts','month','year','patterns','day']){await p.goto(BASE+'#/'+pg);await p.waitForTimeout(250);await p.screenshot({path:`shots/m_${pg}.png`,fullPage:true})}
console.log('DEMO',JSON.stringify((await summary(p)).alerts.slice(0,3)),'trends',JSON.stringify((await summary(p)).trends));
const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);console.log('mobile horizontal overflow:',overflow);
await c.close();await browser.close();
console.log('ERRORS',errs.length,JSON.stringify([...new Set(errs)].slice(0,10)));
