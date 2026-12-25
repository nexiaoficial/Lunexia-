import assert from 'node:assert';import fs from 'node:fs';
const r=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const c=r('cidade.html');
assert.ok(c.includes('Cidade v157')&&c.includes('Equipe da foto viva'));
assert.ok(c.includes('EQUIPE_FOTO')&&c.includes('data-foto-equipe'));
for(const n of ['Amanda','Lunia','Marina','Rafael','Yuna','Arjun','Helena','Caio','Valentina','Eduardo','Beatriz','Theo','Aisha','Sofia','Priya','Marcos','Nia','Mei','Lucas','André','Clara','Diego','Hiro','Fatima','Ingrid','Omar'])
 assert.ok(c.includes("['"+n+"'"),'faltou '+n);
assert.equal((c.match(/\['(?:Amanda|Lunia|Marina|Rafael|Yuna|Arjun|Helena|Caio|Valentina|Eduardo|Beatriz|Theo|Aisha|Sofia|Priya|Marcos|Nia|Mei|Lucas|André|Clara|Diego|Hiro|Fatima|Ingrid|Omar)'/g)||[]).length,26);
for(const estilo of ['longoCacheado','coques','trancas','hijab','ruivoLongo','floral','xadrez','denim','hoodie','bracoD','pernaD'])
 assert.ok(c.includes(estilo),'faltou estilo '+estilo);
assert.ok(c.includes("chefe:nome==='Amanda'")&&c.includes("gerente:nome==='Lunia'"));
assert.ok(c.includes('tickVida')&&c.includes('confeteMini')&&c.includes('st-erro')&&c.includes('abrirEscritorio')&&c.includes('MISSOES'));
assert.ok(c.includes('Atualizar agora')&&c.includes('cidade-modelo2.js?v=157'));
assert.equal(JSON.parse(r('version.json')).version,157);
assert.equal(JSON.parse(r('cidade-updates.json')).contentVersion,157);
assert.ok(!r('app.html').includes('cidade-modelo2')&&!r('index.html').includes('cidade-modelo2'));
console.log('cidade-v157: Amanda + 25 da equipe da foto vivos nas ruas OK');
// estrutura do vídeo adaptada à Lunexia: câmeras, placas, contadores e estados
for(const trecho of ['data-camera="rua"','data-camera="praca"','data-camera="escritorio"','class="placa"','hudEstados','contarEstados','Trabalhando: ','Meta batida','preciso de ajuda'])
 assert.ok(c.includes(trecho),'faltou estrutura vídeo '+trecho);
