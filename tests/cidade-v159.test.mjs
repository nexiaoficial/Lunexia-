import assert from 'node:assert';import fs from 'node:fs';
const r=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const c=r('cidade.html');
assert.ok(c.includes('Cidade v159')&&c.includes('legibilidade primeiro'));
for(const trecho of ['.agente{width:56px}','.agente svg{width:50px;height:75px}','var escala=1.42','PREDIO_EQUIPE','entrarTrabalhar','sairConcluido','st-aguardando','class="pontos"','poste','rua5','EQUIPE_FOTO','cidade-modelo2.js?v=159'])
 assert.ok(c.includes(trecho),'faltou '+trecho);
assert.equal(JSON.parse(r('version.json')).version,159);
assert.equal(JSON.parse(r('cidade-updates.json')).contentVersion,159);
console.log('cidade-v159: igual ao vídeo, legível e elite OK');
