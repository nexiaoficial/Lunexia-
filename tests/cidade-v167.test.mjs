import assert from 'node:assert';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../cidade.html',import.meta.url),'utf8');
for(const x of ['v167','Atualizar agora','Cidade que pensa','Distrito de IA','ambulância','Amanda','Lunia','Missões','Trânsito','Energia'])assert(h.includes(x),x);
assert(!h.includes('cidade-modelo2'));assert(!h.includes('data:image'));
assert(JSON.parse(fs.readFileSync(new URL('../version.json',import.meta.url))).version===167);
assert(JSON.parse(fs.readFileSync(new URL('../cidade-updates.json',import.meta.url))).contentVersion===167);
console.log('cidade-v167 ok');
