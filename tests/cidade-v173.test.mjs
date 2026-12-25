import assert from 'node:assert';import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const a=read('cidade.html'),b=read('cidade-viva.html'),c=read('cidade-vida-trabalho.html'),f=read('cidade-fundo-vivo.js');
assert(a.length>3700000&&b.length>20000,'codigos completos preservados');
for(const x of ['v173 · App v1.1','Atualizar agora','Vida + Trabalho']){assert(a.includes(x),'futurista '+x);assert(b.includes(x),'viva '+x)}
for(const x of ['cidade-fundo-vivo.js','id="bg"','id="lifeLayer"','fundo vivo','drivePurple','driveWhite','driveBus','driveCurve','driveScooter','fountain','moonHalo','petalFall','steamUp','fallStreak','walkSway','breathe','v173 · App v1.1','var V=173','Começar o dia','Decidir agora','prefers-reduced-motion'])assert(c.includes(x),'vida '+x);
for(const k of ['carroRoxo','carroBranco','onibusCidade','carroBairro','onibusBairro','patinete'])assert(f.includes(k)&&f.includes('data:image/webp;base64,'),'recorte '+k);
assert(JSON.parse(read('version.json')).version===173);
assert(JSON.parse(read('cidade-updates.json')).contentVersion===173);
const sw=read('sw.js');assert(sw.includes('lunexia-v173')&&sw.includes('cidade-fundo-vivo.js'));
console.log('cidade-v173 ok',a.length,b.length,c.length,f.length);
