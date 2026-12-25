import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync('cidade-aberta.html','utf8');
for(const t of ['Mundo Aberto','Empresa Lunexia','Praça da Lua','Missão','Entrar no carro','Fome','Energia','map','Atualizar agora','v178'])assert(s.includes(t),t);
assert(!/GTA|Grand Theft|Rockstar|Vice City/.test(s));
for(const f of ['cidade.html','cidade-viva.html','cidade-vida-trabalho.html','cidade-sims.html'])assert(fs.readFileSync(f,'utf8').includes('cidade-aberta.html'),f);
assert.equal(JSON.parse(fs.readFileSync('version.json')).version,178);
console.log('cidade-v178 ok');
