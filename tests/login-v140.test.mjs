import assert from 'node:assert';
import fs from 'node:fs';
const auth = fs.readFileSync(new URL('../auth.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../auth.css', import.meta.url), 'utf8');
// Senha errada: aviso no topo + barrinha vermelha nos dois campos
assert.ok(auth.includes("notice(box,r.waitSeconds?text+' '"), 'aviso senha errada');
assert.ok(auth.includes('markInvalid(idF.input)'), 'barrinha campo identificador');
assert.ok(auth.includes('return fieldError(pw.input,text)'), 'barrinha+texto senha');
assert.ok(css.includes('border:2px solid #ef4444'), 'CSS barrinha vermelha');
// Conta não encontrada separada e sem contar para bloqueio
const nf = auth.match(/function failNotFound\(\)\{([\s\S]*?)\n    \}/)[1];
assert.ok(!nf.includes('attemptFail'), 'notfound não bloqueia');
assert.ok(nf.includes('notfoundPhone') && nf.includes('notfoundEmail'), 'mensagem por modo');
assert.ok(auth.includes('if(canVerify&&!check.allowed)'), 'bloqueio só quando confere senha');
// Recuperação: conta não encontrada também não bloqueia
assert.ok(!auth.includes("attemptFail('recovery');secLog('recovery_fail')"), 'recovery notfound sem bloqueio');
console.log('login-v140: senha errada, barrinhas e conta não encontrada OK');
