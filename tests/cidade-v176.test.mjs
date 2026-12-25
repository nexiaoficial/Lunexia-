import assert from 'node:assert';import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const a=read('cidade.html'),b=read('cidade-viva.html'),c=read('cidade-vida-trabalho.html');
assert(a.length>3700000&&b.length>20000,'codigos completos preservados');
for(const x of ['v176 · App v1.1','Atualizar agora','Vida + Trabalho']){assert(a.includes(x),'futurista '+x);assert(b.includes(x),'viva '+x)}
for(const x of ['Estilo Sims','id="depth"','paralaxe','cameraSuave','gesture-talk','gesture-wave','gesture-think','gesture-celebrate','gesture-work','gesture-help','grupo:Math.floor(i/3)','desencontro','agentHour','sameGroup','v176 · App v1.1','var V=176','Começar o dia','Decidir agora','prefers-reduced-motion'])assert(c.includes(x),'sims '+x);
for(const x of ['cidade-fundo-vivo.js','id="lifeLayer"','drivePurple','driveWhite','driveBus','moonHalo','petalFall','walkSway','breathe','cloudDrift'])assert(!c.includes(x),'sem recorte voando '+x);
assert(!fs.existsSync(new URL('../cidade-fundo-vivo.js',import.meta.url)),'fundo vivo apagado');
assert(JSON.parse(read('version.json')).version===176);
assert(JSON.parse(read('cidade-updates.json')).contentVersion===176);
assert(read('sw.js').includes('lunexia-v176'));
console.log('cidade-v176 ok',a.length,b.length,c.length);
