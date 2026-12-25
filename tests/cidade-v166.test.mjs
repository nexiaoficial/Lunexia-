import assert from 'node:assert';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../cidade.html',import.meta.url),'utf8');
assert(h.includes('v166'));assert(h.includes('Atualizar agora'));
for(const x of ['canvas','Missões','cidade-modelo2','Amanda','personagem','veículo','<img'])assert(!h.includes(x),x);
assert(JSON.parse(fs.readFileSync(new URL('../version.json',import.meta.url))).version===166);
assert(JSON.parse(fs.readFileSync(new URL('../cidade-updates.json',import.meta.url))).contentVersion===166);
console.log('cidade-v166 ok');
