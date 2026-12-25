import assert from 'node:assert';import fs from 'node:fs';
const r=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const c=r('cidade.html');
assert.ok(c.includes('Cidade v159'));
for(const trecho of ['PREDIO_EQUIPE','PORTAS','portaDe','dentroDe','entrarTrabalhar','sairConcluido','st-aguardando','Aguardando na porta','Na mesa:','Saindo pra calçada','Erro! Preciso de ajuda','class="pontos"','poste','rua4','rua5','--nomeEscala','data-camera="escritorio"','EQUIPE_FOTO','cidade-modelo2.js?v=159'])
 assert.ok(c.includes(trecho),'faltou '+trecho);
assert.equal(JSON.parse(r('version.json')).version,159);
assert.equal(JSON.parse(r('cidade-updates.json')).contentVersion,159);
assert.ok(!r('app.html').includes('cidade-modelo2')&&!r('index.html').includes('cidade-modelo2'));
console.log('cidade-v158: vídeo revisto adaptado Lunexia OK');
