import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync('cidade-sims.html','utf8');
for(const t of ['Modo Vida','Empresa Lunexia','Praça da Lua','Fome','Energia','Diversão','Social','Higiene','queue','autonomy','Construir','data-build','Atualizar agora','v177'])assert(s.includes(t),t);
assert(!/The Sims|EA Games|Maxis/.test(s));
for(const f of ['cidade.html','cidade-viva.html','cidade-vida-trabalho.html'])assert(fs.readFileSync(f,'utf8').includes('cidade-sims.html'),f);
assert.equal(JSON.parse(fs.readFileSync('version.json')).version,177);
assert.equal(JSON.parse(fs.readFileSync('cidade-updates.json')).contentVersion,177);
console.log('cidade-v177 ok');
