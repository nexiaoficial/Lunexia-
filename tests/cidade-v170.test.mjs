import assert from 'node:assert';import fs from 'node:fs';
const a=fs.readFileSync(new URL('../cidade.html',import.meta.url),'utf8');
const b=fs.readFileSync(new URL('../cidade-viva.html',import.meta.url),'utf8');
const c=fs.readFileSync(new URL('../cidade-vida-trabalho.html',import.meta.url),'utf8');
assert(a.length>3700000&&b.length>20000);
for(const x of ['cidade-vida-trabalho.html','Vida + Trabalho','v170 · App v1.1','Atualizar agora']){assert(a.includes(x),x);assert(b.includes(x),x)}
for(const x of ['<title>Cidade Lunexia</title>','Casas da Equipe','Empresa Lunexia','Praça da Lua','Café Lunexia','Amanda','Lunia','Começar o dia','Missões do dia','v170 · App v1.1','Atualizar agora'])assert(c.includes(x),x);
assert(JSON.parse(fs.readFileSync(new URL('../version.json',import.meta.url))).version===170);
assert(JSON.parse(fs.readFileSync(new URL('../cidade-updates.json',import.meta.url))).contentVersion===170);
assert(fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8').includes('cidade-vida-trabalho.html'));
console.log('cidade-v170 ok',a.length,b.length,c.length);
