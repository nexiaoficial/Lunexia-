import assert from 'node:assert';import fs from 'node:fs';
const r=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const c=r('cidade.html');
assert.ok(c.includes('cidade-modelo2.js?v=161')&&c.includes('CIDADE_MODELO2'));
for(const fx of ['voo','drone','cascata','agua','neon','farol','lua','janela','prefers-reduced-motion'])
  assert.ok(c.includes(fx),'faltou '+fx);
for(const proibido of ['Atualizar agora','missao','agente','plaquinha','button','<h1','Lunia gerente'])
  assert.ok(!c.toLowerCase().includes(proibido.toLowerCase()),'nao devia ter '+proibido);
assert.equal(JSON.parse(r('version.json')).version,161);
assert.equal(JSON.parse(r('cidade-updates.json')).contentVersion,161);
console.log('cidade-v161: propria imagem funcionando OK');
