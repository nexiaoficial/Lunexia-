import assert from 'node:assert';import fs from 'node:fs';const r=f=>fs.readFileSync(f,'utf8');const c=r('cidade.html');
assert.ok(!c.includes('cidade-modelo2'));for(const t of ['Atualizar agora','v165','Missões','Prefeitura','Mercado e Café','Praça da Lua','Amanda','Lunia','veiculo','pessoa'])assert.ok(c.includes(t),t);
assert.equal(JSON.parse(r('version.json')).version,165);assert.equal(JSON.parse(r('cidade-updates.json')).contentVersion,165);assert.ok(r('sw.js').includes('lunexia-v165')&&!r('sw.js').includes('cidade-modelo2'));console.log('cidade-v165 codigo zero ok');
