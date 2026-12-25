import assert from 'node:assert';import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const a=read('cidade.html'),b=read('cidade-viva.html'),c=read('cidade-vida-trabalho.html');
assert(a.length>3700000&&b.length>20000,'codigos completos preservados');
for(const x of ['v175 · App v1.1','Atualizar agora','Vida + Trabalho']){assert(a.includes(x),'futurista '+x);assert(b.includes(x),'viva '+x)}
for(const x of ['id="bg"','Fundo limpo dos modelos','v175 · App v1.1','var V=175','Começar o dia','Decidir agora','Conversas e decisões','cidade-modelo1.js','cidade-escritorio.js','cidade-bairro.js'])assert(c.includes(x),'vida '+x);
for(const x of ['cidade-fundo-vivo.js','id="lifeLayer"','drivePurple','driveWhite','driveBus','driveCurve','driveScooter','moonHalo','petalFall','steamUp','fallStreak','walkSway','breathe','cloudDrift','class="life'])assert(!c.includes(x),'sem animacao fundo '+x);
assert(!fs.existsSync(new URL('../cidade-fundo-vivo.js',import.meta.url)),'arquivo fundo vivo apagado');
assert(JSON.parse(read('version.json')).version===175);
assert(JSON.parse(read('cidade-updates.json')).contentVersion===175);
const sw=read('sw.js');assert(sw.includes('lunexia-v175')&&!sw.includes('cidade-fundo-vivo.js'));
console.log('cidade-v175 ok',a.length,b.length,c.length);
