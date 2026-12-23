import assert from 'node:assert';
import fs from 'node:fs';
const auth = fs.readFileSync(new URL('../auth.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../auth.css', import.meta.url), 'utf8');
// Senha errada: MENSAGEM no topo + abaixo do campo, sem barrinha
assert.ok(auth.includes('notice(box,text)'), 'aviso senha errada no topo');
assert.ok(auth.includes('return fieldMessage(pw.input,text)'), 'mensagem abaixo da senha');
assert.ok(!auth.includes('markInvalid'), 'sem barrinha nos campos');
assert.ok(css.includes('.lx-field.lx-message-only input'), 'CSS sem barrinha');
// Contagem do bloqueio anda sozinha e libera o botão ao zerar
assert.ok(auth.includes('lockTimer=setInterval(tick,250)'), 'contagem automática');
assert.ok(auth.includes('submit.disabled=true'), 'botão bloqueado durante contagem');
assert.ok(auth.includes('submit.disabled=false'), 'botão liberado ao zerar');
assert.ok(auth.includes("notice(box,t().err.unlocked,'ok')"), 'aviso pode tentar de novo');
assert.ok(auth.includes('if(!initialLock.allowed)startLockCountdown'), 'conta ao abrir login bloqueado');
// Conta não encontrada separada e sem contar para bloqueio
const nf = auth.match(/function failNotFound\(\)\{([\s\S]*?)\n    \}/)[1];
assert.ok(!nf.includes('attemptFail'), 'notfound não bloqueia');
assert.ok(nf.includes('notfoundPhone') && nf.includes('notfoundEmail'), 'mensagem por modo');
assert.ok(auth.includes('if(canVerify&&!check.allowed)'), 'bloqueio só quando confere senha');
console.log('login-v141: mensagem senha incorreta, contagem automática e conta não encontrada OK');
