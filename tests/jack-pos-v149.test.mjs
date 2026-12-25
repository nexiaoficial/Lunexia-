import assert from 'node:assert';import fs from 'node:fs';
const r=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
assert.ok(fs.existsSync(new URL('../lunexia-apresentacao-poster.jpg',import.meta.url)));
assert.ok(r('jack-fixes.js').includes('lunexia-apresentacao-poster.jpg'));
assert.ok(r('auth.js').includes('lunexia-apresentacao-poster.jpg'));
assert.ok(r('jack-fixes.css').includes('.lx-install-choice button'));
assert.ok(r('jack-fixes.css').includes('touch-action:pan-y'));
/* v150: varredura periódica removida de vez (melhor que limitar a 3 passadas) */
assert.ok(!r('jack-fixes.js').includes('setInterval(fix'));
console.log('jack-pos-v149: correções OK');
