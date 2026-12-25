import assert from 'node:assert';import fs from 'node:fs';const r=f=>fs.readFileSync(f,'utf8');const c=r('cidade.html');
for(const t of ['Atualizar agora','v164','Missões','Prefeitura','Mercado e Café','Praça da Lua','Amanda','Lunia','confete','fumaca'])assert.ok(c.includes(t),t);
assert.equal(JSON.parse(r('version.json')).version,164);assert.equal(JSON.parse(r('cidade-updates.json')).contentVersion,164);assert.ok(r('sw.js').includes('lunexia-v164'));console.log('cidade-v164 humana 2026 ok');
