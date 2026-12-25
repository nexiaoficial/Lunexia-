import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('cidade.html','utf8');
for(const t of ['v181 · App v1.1','Atualizar agora','Praça da Lua','Praça Amanda','Av. Lunexia','PARE','trafficLight','crosswalk','signal','stepCar','stepPed'])
  assert(html.includes(t),t);
for(const f of ['cidade-viva.html','cidade-vida-trabalho.html','cidade-sims.html','cidade-aberta.html'])
  assert(!fs.existsSync(f),f+' apagado');
assert.equal(JSON.parse(fs.readFileSync('version.json')).version,181);
assert.equal(JSON.parse(fs.readFileSync('cidade-updates.json')).contentVersion,181);
assert(fs.readFileSync('sw.js','utf8').includes('lunexia-v181'));

// simulação real do trânsito com DOM mínimo
const script=html.match(/<script>([\s\S]*)<\/script>/)[1];
const ctxStub=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:60}):(typeof k==='string'?()=>{}:undefined),set:()=>true});
const sandbox={
  console,innerWidth:393,innerHeight:873,devicePixelRatio:2,performance:{now:()=>0},
  document:{getElementById:id=>id==='city'
    ?{getContext:()=>ctxStub,style:{},addEventListener(){}}
    :{addEventListener(){}}},
  addEventListener(){},requestAnimationFrame(){},matchMedia:()=>({matches:false}),
  navigator:{},location:{href:'https://lunexia.pages.dev/cidade.html',replace(){}},
  sessionStorage:{getItem:()=>null,setItem(){}},
  fetch:async()=>({ok:false}),setInterval:()=>0,URL,
};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
vm.createContext(sandbox);vm.runInContext(script,sandbox);
const C=sandbox.window.__cidade;
assert(C&&C.cars.length>=12&&C.peds.length>=16,'carros e pedestres');
const startCars=C.cars.map(c=>c.s),startPeds=C.peds.map(p=>[p.x,p.y]);
let sawNSGreen=false,sawEWGreen=false;
for(let t=0;t<90;t+=1/30){
  const sig=C.step(1/30);
  if(sig.NS==='green')sawNSGreen=true;
  if(sig.EW==='green')sawEWGreen=true;
  for(const c of C.cars)assert(Number.isFinite(c.x)&&Number.isFinite(c.y)&&c.speed>=0,'carro válido');
  for(const p of C.peds)assert(Number.isFinite(p.x)&&Number.isFinite(p.y),'pedestre válido');
}
assert(sawNSGreen&&sawEWGreen,'semáforo alterna eixos');
assert(C.cars.some((c,i)=>Math.abs(c.s-startCars[i])>50),'carros andaram');
assert(C.peds.some((p,i)=>Math.hypot(p.x-startPeds[i][0],p.y-startPeds[i][1])>30),'pedestres andaram');
assert(C.stats.redStops>0,'carros pararam no vermelho: '+C.stats.redStops);
assert(C.stats.pedCrossings>0,'pedestres atravessaram na faixa: '+C.stats.pedCrossings);
assert.equal(C.stats.violations,0,'nenhum carro furou sinal vermelho');
console.log('cidade-v181 ok',JSON.stringify(C.stats));
