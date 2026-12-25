import assert from 'node:assert';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const A = require('../lunia-ai.js');
const r = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const rd = { ok: false, pages: [], images: [], references: [] };

/* Lunia: título explícito e conteúdo do usuário, sem filler/pesquisa */
let i = A.parseIntent('Crie um documento simples chamado QA Lunia com uma lista curta: item um, item dois.', 'pt');
assert.equal(i.title, 'QA Lunia');
assert.equal(i.simpleLocal, true);
assert.deepEqual(i.userItems, ['Item um', 'Item dois']);
let doc = A.buildDocument(i, rd);
assert.ok(doc.includes('<h1>QA Lunia</h1>') && doc.includes('<li>Item um</li>'));
assert.ok(!/Wikipedia|Contexto e origem|241/.test(doc));

i = A.parseIntent('Crie uma nota chamada QA Nota com o texto: teste de nota', 'pt');
assert.equal(i.title, 'QA Nota');
assert.equal(A.buildSuiteData(i, rd).body, 'QA Nota\n\nteste de nota');

i = A.parseIntent('Crie tarefas: comprar leite, ligar para Ana', 'pt');
assert.equal(i.title, 'Lista de tarefas');
assert.deepEqual(A.buildSuiteData(i, rd).items.map(x => x.text), ['Comprar leite', 'Ligar para Ana']);

i = A.parseIntent('Crie um design chamado Promoção com o texto: 50% hoje', 'pt');
assert.equal(i.title, 'Promoção');
assert.ok(JSON.stringify(A.buildSuiteData(i, rd)).includes('50% hoje'));

i = A.parseIntent('Crie um formulário de inscrição para o curso de desenho', 'pt');
const form = A.buildSuiteData(i, rd);
assert.ok(form.description.includes('Inscrição para o curso de desenho'));
assert.ok(!/Yahoo|Este material apresenta/.test(form.description));

/* Orçamento: categorias reais, sem repetir descrição nas células */
i = A.parseIntent('Crie uma planilha de orçamento', 'pt');
const sheet = A.buildSheet(i, rd).sheet.data;
assert.equal(sheet.A2, 'Salário / receitas');
assert.ok(Object.values(sheet).includes('Moradia'));

/* Pedido de pesquisa explícito continua pesquisando (não vira local) */
i = A.parseIntent('Crie um documento sobre Van Gogh com fotos', 'pt');
assert.equal(i.simpleLocal, false);
assert.equal(i.title, 'Van Gogh');

/* Salvamento verdadeiro: digitar não afirma "salvo" */
assert.ok(!r('app.html').includes("setTimeout(()=>$('#docStatus').textContent=t().saved"));
assert.ok(r('lunia-ai.js').includes('ainda não está salvo'));

/* Novo projeto escolhe tipo; módulos usam abertura oficial */
assert.ok(r('app.html').includes('LunexiaNewProjectChooser'));
assert.ok(r('jack-fixes.js').includes('suiteOpenModule'));
assert.ok(r('jack-fixes.js').includes('suiteNew'));
assert.ok(!r('jack-fixes.js').includes('setInterval(fix'));

/* Cidade: câmera inicial inteira, clamp, toque com rolagem da página */
assert.ok(r('cidade-lunexia.js').includes('cam={s:.95,x:40,y:8}'));
assert.ok(r('cidade-lunexia.js').includes('clampCam'));
assert.ok(r('cidade-lunexia.css').includes('touch-action:pan-y'));

/* Poster oficial presente e referenciado */
assert.ok(fs.existsSync(new URL('../lunexia-apresentacao-poster.jpg', import.meta.url)));
assert.ok(r('jack-fixes.css').includes('lunexia-apresentacao-poster.jpg'));

/* Data sem maiúsculas em cada palavra; notificações sem duplicar */
assert.ok(!r('home.css').includes('text-transform:capitalize'));
assert.ok(r('notifications.js').includes('300000'));

/* Versão coerente v150 */
assert.equal(JSON.parse(r('version.json')).version, 159);
assert.ok(r('sw.js').includes("lunexia-v159"));
assert.ok(r('app.html').includes('jack-fixes.js?v=159'));
assert.ok(r('config.js').includes('LUNEXIA_VERSION = 159'));

console.log('jack-v150: correções OK');
