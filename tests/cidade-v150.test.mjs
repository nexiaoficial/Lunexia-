import assert from 'node:assert';import fs from 'node:fs';
const r=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const c=r('cidade.html');
assert.ok(c.includes('cidade-modelo2.js?v=160')&&c.includes('CIDADE_MODELO2'));
assert.ok(c.includes('object-fit:cover')&&c.includes('100dvh'));
for(const proibido of ['Atualizar agora','missao','agente','plaquinha','HUD','hud','confete','button','<h1'])
  assert.ok(!c.toLowerCase().includes(proibido.toLowerCase()),'nao devia ter '+proibido);
assert.equal(JSON.parse(r('version.json')).version,160);
assert.equal(JSON.parse(r('cidade-updates.json')).contentVersion,160);
console.log('cidade-v160: somente imagem Modelo 2 OK');
