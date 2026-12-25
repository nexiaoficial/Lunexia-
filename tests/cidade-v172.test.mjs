import assert from 'node:assert';import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const a=read('cidade.html'),b=read('cidade-viva.html'),c=read('cidade-vida-trabalho.html');
assert(a.length>3700000&&b.length>20000,'codigos completos preservados');
for(const x of ['cidade-vida-trabalho.html','Vida + Trabalho','v172 · App v1.1','Atualizar agora']){assert(a.includes(x),'futurista '+x);assert(b.includes(x),'viva '+x)}
for(const x of ['<title>Cidade Lunexia</title>','cidade-modelo1.js','cidade-escritorio.js','cidade-bairro.js',
'Entrar na empresa','Bairro da equipe','Escritório Lunexia','Amanda','Lunia','Começar o dia','Missões do dia',
'v172 · App v1.1','Atualizar agora','var V=172','cérebro de cada funcionário','Decidir agora','Conversa em dupla','Ajudar colega','Equipe vivendo agora','energia','fome','humor'])assert(c.includes(x),'vida '+x);
for(const f of ['cidade-modelo1.js','cidade-escritorio.js','cidade-bairro.js']){
 const s=read(f);assert(s.startsWith('window.CIDADE_')&&s.includes('data:image/webp;base64,'),f);assert(s.length>150000,f+' tamanho')}
assert(JSON.parse(read('version.json')).version===172);
assert(JSON.parse(read('cidade-updates.json')).contentVersion===172);
const sw=read('sw.js');assert(sw.includes('lunexia-v172'));
for(const f of ['cidade-vida-trabalho.html','cidade-modelo1.js','cidade-escritorio.js','cidade-bairro.js'])assert(sw.includes(f),'sw '+f);
console.log('cidade-v172 ok',a.length,b.length,c.length);
