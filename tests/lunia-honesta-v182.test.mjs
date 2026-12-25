import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const L=createRequire(import.meta.url)('../lunia-ai.js');
assert.equal(L.classifyPrompt('Antes de concordar, me mostre 3 furos da minha ideia: vender bolo pelo Instagram').kind,'honest');
assert.equal(L.classifyPrompt('crie um documento sobre Van Gogh').kind,'create');
assert.equal(L.classifyPrompt('/plano frações para o 6º ano').kind,'teacher');
const a=L.honestAdvice('minha ideia é vender bolo pelo Instagram','pt');
for(const s of ['sem puxa-saco','Ponto cego','Risco real','Alternativa melhor','Primeiro:','Depois:','Cortar:','decisão é sua'])assert.ok(a.includes(s),s);
console.log('lunia-honesta-v182 ok');
