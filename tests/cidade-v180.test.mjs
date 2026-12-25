import assert from 'node:assert';
import fs from 'node:fs';
const s=fs.readFileSync('cidade.html','utf8');
for(const t of ['v180 · App v1.1','Atualizar agora','const V=180','checkUpd','cidade-updates.json'])
  assert(s.includes(t),t);
for(const t of ['<canvas','<img','Modo Vida','Mundo Aberto','Vida + Trabalho','Cidade Viva','Cidade Futurista','missões','personagens','cidade-viva.html','cidade-sims.html','cidade-vida-trabalho.html'])
  assert(!s.includes(t),'sem '+t);
for(const f of ['cidade-viva.html','cidade-vida-trabalho.html','cidade-sims.html','cidade-aberta.html','cidade-modelo1.js','cidade-modelo2.js','cidade-bairro.js','cidade-escritorio.js','cidade-lunexia.js','cidade-lunexia.css'])
  assert(!fs.existsSync(f),f+' apagado');
assert.equal(JSON.parse(fs.readFileSync('version.json')).version,180);
assert.equal(JSON.parse(fs.readFileSync('cidade-updates.json')).contentVersion,180);
const sw=fs.readFileSync('sw.js','utf8');
assert(sw.includes('lunexia-v180'));
for(const t of ['cidade-viva','cidade-sims','cidade-vida-trabalho','cidade-modelo','cidade-bairro','cidade-escritorio'])
  assert(!sw.includes(t),'sw sem '+t);
assert(sw.includes("'cidade.html'")&&sw.includes("'cidade-updates.json'"));
console.log('cidade-v180 ok');
