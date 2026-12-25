import assert from 'node:assert';import fs from 'node:fs';import crypto from 'node:crypto';
const h=fs.readFileSync(new URL('../cidade.html',import.meta.url),'utf8');
for(const x of ['Lunexia — Cidade do Futuro','O futuro<br>tem lugar.','Distrito de IA','Distrito do Conhecimento','Distrito da Inovação','Distrito Verde','Distrito Criativo','Distrito Humano','Equipe Lunexia','data:image/png;base64,','v168 · App v1.1','Atualizar agora'])assert(h.includes(x),x);
assert(!/https?:\/\//.test(h),'sem links externos');
assert(h.length>3700000,'HTML inteiro preservado');
assert(JSON.parse(fs.readFileSync(new URL('../version.json',import.meta.url))).version===168);
assert(JSON.parse(fs.readFileSync(new URL('../cidade-updates.json',import.meta.url))).contentVersion===168);
assert(fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8').includes("lunexia-v168"));
console.log('cidade-v168 ok',h.length,crypto.createHash('sha256').update(h).digest('hex'));
