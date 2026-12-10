// Counts alerts and chance trends on calibration years. Serve the folder on 8765, then: node tests/calibrate.mjs data/steady_11.zip ...
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const f of process.argv.slice(2)){const c=await b.newContext();await c.addInitScript(()=>localStorage.setItem('gr8-accept',JSON.stringify({v:'2026-12-10',at:'test'})));const p=await c.newPage();await p.goto('http://127.0.0.1:8765/index.html#/data');await p.setInputFiles('#fileIn',[f]);
  await p.waitForFunction(()=>/Done in|No daily/.test(document.querySelector('#implog')?.textContent||'')||/summary/.test(location.hash),null,{timeout:120000});await p.waitForTimeout(700);
  const r=await p.evaluate(()=>{const g=window.__gr8,A=g.computeAlerts(),c=s=>A.filter(a=>a.sev===s).length;let tr=0;for(const d of [30,90,180,365])tr+=g.allTrends(d).filter(t=>t.dir!=='stable').length;
    const ill=A.filter(a=>['warning','serious'].includes(a.sev)&&a.n>=g.MODEL.last-66&&a.n<=g.MODEL.last-60).map(a=>new Date(a.n*864e5).toISOString().slice(0,10)+' '+a.sev+' '+a.title);
    return `serious ${c('serious')}, watch ${c('warning')}, notes ${c('info')}, chance trends ${tr}`+(ill.length?`\n   days 299-305: ${ill.join(' | ')}`:'')});
  console.log(f.split('/').pop()+': '+r);await p.close()}
await b.close();
