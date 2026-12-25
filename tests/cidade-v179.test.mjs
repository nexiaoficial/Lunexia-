import assert from 'node:assert';import fs from 'node:fs';
assert(!fs.existsSync('cidade-aberta.html'),'Mundo Aberto apagado');
for(const f of ['cidade.html','cidade-viva.html','cidade-vida-trabalho.html','cidade-sims.html','sw.js']){
  const s=fs.readFileSync(f,'utf8');
  assert(!s.includes('cidade-aberta.html'),f+' sem link Mundo Aberto');
  assert(!s.includes('Mundo Aberto'),f+' sem Mundo Aberto');
}
const s=fs.readFileSync('cidade-sims.html','utf8');
for(const t of ['Modo Vida','Empresa Lunexia','Casa Amanda','Praça da Lua','Construir','Atualizar agora','v179','checkUpd','renderPanel(force)','Math.min(1.25','W/780','min-height:44px'])
  assert(s.includes(t),t);
for(const f of ['cidade.html','cidade-viva.html','cidade-vida-trabalho.html']){
  const c=fs.readFileSync(f,'utf8');assert(c.includes('v179 · App'),f);assert(c.includes('V=179'),f+' sem loop reload');
}
assert.equal(JSON.parse(fs.readFileSync('version.json')).version,179);
assert.equal(JSON.parse(fs.readFileSync('cidade-updates.json')).contentVersion,179);
assert(fs.readFileSync('sw.js','utf8').includes('lunexia-v179'));
console.log('cidade-v179 ok');
