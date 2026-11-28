// Checks the Devices page verdicts on synthetic devices that share one set of days. Serve the folder (PORT, default 8765), then: node tests/devices.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:'+(process.env.PORT||8765)+'/index.html#/summary');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const g=window.__gr8,DB=g.DB;let seed=3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const gs=()=>{let u=rnd()||1e-9,v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const mk=(id,dev)=>DB.records[id]={name:id,device:dev,days:{},enabled:true};mk('Ring','oura');mk('Watch','apple');mk('Band','garmin');
  for(let i=0;i<200;i++){const d=new Date(Date.UTC(2026,4,1)+i*864e5).toISOString().slice(0,10);
    const steps=8000+3000*gs(),sleep=420+40*gs(),rhr=55+3*gs();
    DB.records.Ring.days[d]={steps:Math.round(steps*(1+0.03*gs())),sleep_total:sleep+5*gs(),rhr:rhr+0.7*gs()};
    DB.records.Watch.days[d]={steps:Math.round(steps*1.18*(1+0.03*gs())),sleep_total:sleep-50+6*gs(),rhr:rhr+0.8*gs()};
    DB.records.Band.days[d]={steps:Math.round(steps*(1+0.35*gs())),sleep_total:420+40*gs(),rhr:rhr+4*gs()}}
  g.rebuild();const M=g.MODEL;return g.devAll(M.last-179,M.last).map(q=>`${q.ka.padEnd(12)} ${q.ia} vs ${q.ib}: bias ${q.bias.toFixed(1)}, in step ${Math.round(q.within*100)}%, move together ${q.rChange.toFixed(2)} -> ${q.verdict.w}`).join('\n')});
console.log(r,'\nERR',JSON.stringify(errs));await b.close();
