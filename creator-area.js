/* Lunexia v129 · Amanda Ashiley · LX129-AA-8M4Q2
   Área reservada neste aparelho: a entrada fica escondida nas
   Configurações e a palavra-chave é criada pela criadora aqui.
   Só o hash PBKDF2 com salt é guardado (armazenamento local
   criptografado); nenhuma palavra fica embutida neste código. */
(function () {
'use strict';
if (window.LunexiaCreatorArea) return;
var KEY = 'lunexia.creatorArea.v1';
var BUILD = 'LX129-AA-8M4Q2';
var IDLE_MS = 10 * 60 * 1000;
var unlocked = false, lockTimer = null, lastSlot = null, lastOpts = {};
function lang() {
  var l = '';
  try { l = localStorage.getItem('lunexia.lang') || ''; } catch (e) {}
  l = String(l).slice(0, 2);
  return ['pt', 'en', 'es'].indexOf(l) >= 0 ? l : 'pt';
}
function L(pt, en, es) { return lang() === 'en' ? en : (lang() === 'es' ? es : pt); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function b64(bytes) {
  var s = '';
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}
function unb64(s) {
  var bin = atob(s), b = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return b;
}
function record() {
  try {
    var raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function saveRecord(r) { localStorage.setItem(KEY, JSON.stringify(r)); }
function secLog(code) {
  if (window.LunexiaSecurity && window.LunexiaSecurity.log) window.LunexiaSecurity.log(code);
}
async function derive(word, salt, iterations) {
  var material = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveBits']);
  var bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: iterations }, material, 256);
  return new Uint8Array(bits);
}
async function makeRecord(word) {
  var salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  var iterations = 600000;
  var hash = await derive(word, salt, iterations);
  return { v: 2, algo: 'PBKDF2-SHA256', iterations: iterations, salt: b64(salt),
    hash: b64(hash), fails: 0, lockedUntil: 0, createdAt: new Date().toISOString() };
}
async function verify(word, r) {
  if (!r || !r.salt || !r.hash) return false;
  var hash = await derive(word, unb64(r.salt), Number(r.iterations) || 210000);
  var expected = unb64(r.hash), diff = hash.length ^ expected.length;
  for (var i = 0; i < Math.min(hash.length, expected.length); i++) diff |= hash[i] ^ expected[i];
  return diff === 0;
}
function setUnlocked(value) {
  unlocked = value;
  try {
    if (value) sessionStorage.setItem('lunexia.creatorUnlocked.v1', '1');
    else sessionStorage.removeItem('lunexia.creatorUnlocked.v1');
  } catch (e) {}
  try {
    document.dispatchEvent(new CustomEvent(value ? 'lunexia:creator-unlocked' : 'lunexia:creator-locked'));
  } catch (e) {}
}
function lockNow() {
  if (lockTimer) { clearTimeout(lockTimer); lockTimer = null; }
  var was = unlocked;
  setUnlocked(false);
  if (was) secLog('creator_lock');
  if (lastOpts && typeof lastOpts.onLock === 'function') lastOpts.onLock();
  else if (lastSlot) renderInto(lastSlot, lastOpts);
}
function armAutoLock() {
  if (lockTimer) clearTimeout(lockTimer);
  if (!unlocked) return;
  lockTimer = setTimeout(lockNow, IDLE_MS);
}
['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
  document.addEventListener(ev, function () { if (unlocked) armAutoLock(); }, { passive: true });
});
document.addEventListener('visibilitychange', function () {
  if (document.hidden && unlocked) armAutoLock();
});
function field(id, label, autocomplete) {
  return '<label class="lx-creator-field"><span>' + esc(label) + '</span>' +
    '<input type="password" id="' + id + '" autocomplete="' + autocomplete +
    '" minlength="8" maxlength="128" required></label>';
}
function status(slot, msg) {
  var el = slot.querySelector('.lx-creator-status');
  if (el) { el.textContent = msg; el.hidden = false; }
}
/* Conferência silenciosa da versão publicada, sem expor código nem botão. */
async function checkIntegrity(slot) {
  var el = slot.querySelector('[data-lx-creator-check]');
  if (!el) return;
  try {
    var res = await fetch('integrity.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('http');
    var data = await res.json();
    var ok = data && data.version === '129' && data.build === BUILD;
    if (ok && window.crypto && crypto.subtle && data.files) {
      var names = ['security.js', 'creator-area.js'];
      for (var i = 0; i < names.length; i++) {
        var entry = data.files[names[i]];
        if (!entry || !entry.sha256) { ok = false; break; }
        var r = await fetch(names[i], { cache: 'no-store' });
        if (!r.ok) { ok = false; break; }
        var digest = await crypto.subtle.digest('SHA-256', await r.arrayBuffer());
        var hex = Array.prototype.map.call(new Uint8Array(digest), function (b) {
          return b.toString(16).padStart(2, '0');
        }).join('');
        if (hex !== entry.sha256) { ok = false; break; }
      }
    }
    secLog(ok ? 'integrity_ok' : 'integrity_mismatch');
    el.textContent = ok
      ? L('🌙 Tudo certo neste aparelho.', '🌙 All good on this device.', '🌙 Todo bien en este aparato.')
      : L('Não consegui conferir a versão agora.', 'Could not check the version right now.', 'No pude comprobar la versión ahora.');
  } catch (e) {
    el.textContent = L('Não consegui conferir a versão agora.',
      'Could not check the version right now.', 'No pude comprobar la versión ahora.');
  }
}
function adminAllowed() {
  try { var a = window.LunexiaCloud && window.LunexiaCloud.adminStatus && window.LunexiaCloud.adminStatus();
    return !!(a && a.allowed && (a.role === 'chefe' || a.role === 'gerente')); } catch (e) { return false; }
}
function renderInto(slot, opts) {
  if (!slot) return;
  /* v187: administracao so chefe/gerente (claim+e-mail verificado+MFA). Cliente comum: nada. */
  if (!adminAllowed()) { slot.innerHTML = ''; slot.hidden = true;
    if (!slot.__lxAdminWait) { slot.__lxAdminWait = setInterval(function () {
      if (adminAllowed()) { clearInterval(slot.__lxAdminWait); slot.__lxAdminWait = null; slot.hidden = false; renderInto(slot, opts); }
    }, 2000); setTimeout(function(){ if(slot.__lxAdminWait){clearInterval(slot.__lxAdminWait);slot.__lxAdminWait=null;} }, 60000); }
    return; }
  lastSlot = slot;
  lastOpts = opts || {};
  var r = record();
  var head = '<div class="lx-creator-head"><span aria-hidden="true">🌙</span><div><h4>' +
    L('Área da criadora', 'Creator area', 'Área de la creadora') + '</h4><p>' +
    L('Acesso reservado de Amanda Ashiley neste aparelho.',
      'Reserved access for Amanda Ashiley on this device.',
      'Acceso reservado de Amanda Ashiley en este aparato.') + '</p></div></div>';
  if (!r) {
    slot.innerHTML = '<div class="lx-creator">' + head +
      '<p>' + L('Primeiro acesso aqui: crie sua palavra-chave. Não envie essa palavra para ninguém — nem para a Lunia.',
        'First access here: create your keyword. Do not send it to anyone — not even to Lunia.',
        'Primer acceso aquí: crea tu palabra clave. No la envíes a nadie, ni siquiera a Lunia.') + '</p>' +
      '<form data-lx-creator-form="setup">' +
      field('lxCreatorNew', L('Criar palavra-chave (8+ caracteres)', 'Create keyword (8+ characters)', 'Crear palabra clave (8+ caracteres)'), 'new-password') +
      field('lxCreatorConfirm', L('Confirmar palavra-chave', 'Confirm keyword', 'Confirmar palabra clave'), 'new-password') +
      '<button type="submit" class="primary-btn">' + L('Criar e entrar', 'Create and enter', 'Crear y entrar') + '</button></form>' +
      '<div class="lx-creator-status" role="status" aria-live="polite" hidden></div></div>';
  } else if (!unlocked) {
    var wait = Math.max(0, Math.ceil(((r.lockedUntil || 0) - Date.now()) / 1000));
    slot.innerHTML = '<div class="lx-creator">' + head +
      '<form data-lx-creator-form="unlock">' +
      field('lxCreatorWord', L('Palavra-chave da criadora', 'Creator keyword', 'Palabra clave de la creadora'), 'current-password') +
      '<button type="submit" class="primary-btn"' + (wait ? ' disabled' : '') + '>' +
      (wait ? L('Aguarde ', 'Wait ', 'Espera ') + wait + 's' : L('Entrar', 'Enter', 'Entrar')) + '</button></form>' +
      '<div class="lx-creator-status" role="status" aria-live="polite" hidden></div></div>';
    if (wait) setTimeout(function () { if (!unlocked && lastSlot === slot) renderInto(slot, lastOpts); }, Math.min(wait, 30) * 1000 + 250);
  } else {
    slot.innerHTML = '<div class="lx-creator">' + head +
      '<dl class="lx-set-kv"><dt>' + L('Criadora', 'Creator', 'Creadora') + '</dt><dd>Amanda Ashiley</dd>' +
      '<dt>' + L('Versão', 'Version', 'Versión') + '</dt><dd>Lunexia Web · v161</dd>' +
      '<dt>' + L('Endereço oficial', 'Official address', 'Dirección oficial') + '</dt><dd>lunexiaoficial.github.io/Lunexia-/</dd></dl>' +
      '<p>© 2026 Lunexia · Criadora: Amanda Ashiley · ' +
      L('Todos os direitos reservados.', 'All rights reserved.', 'Todos los derechos reservados.') + '</p>' +
      '<p class="lx-creator-note" data-lx-creator-check></p>' +
      '<div class="lx-set-actions">' +
      '<a class="lx-set-secondary" style="text-decoration:none" href="./" target="_blank" rel="noopener noreferrer">' + L('Página oficial', 'Official page', 'Página oficial') + '</a>' +
      '<a class="lx-set-secondary" style="text-decoration:none" href="privacy.html" target="_blank" rel="noopener noreferrer">' + L('Privacidade', 'Privacy', 'Privacidad') + '</a>' +
      '<button type="button" class="lx-set-secondary" data-lx-creator-options aria-expanded="false">' + L('Opções', 'Options', 'Opciones') + '</button></div>' +
      '<div data-lx-creator-options-box hidden>' +
      '<form data-lx-creator-form="change">' +
      field('lxCreatorCurrent', L('Palavra-chave atual', 'Current keyword', 'Palabra clave actual'), 'current-password') +
      field('lxCreatorNext', L('Nova palavra-chave (8+ caracteres)', 'New keyword (8+ characters)', 'Nueva palabra clave (8+ caracteres)'), 'new-password') +
      field('lxCreatorNextConfirm', L('Confirmar nova palavra-chave', 'Confirm new keyword', 'Confirmar nueva palabra clave'), 'new-password') +
      '<button type="submit" class="primary-btn">' + L('Trocar palavra-chave', 'Change keyword', 'Cambiar palabra clave') + '</button></form>' +
      '<div class="lx-set-actions"><button type="button" class="lx-set-secondary" data-lx-creator-lock>' +
      L('Bloquear área', 'Lock area', 'Bloquear área') + '</button></div></div>' +
      '<div class="lx-creator-status" role="status" aria-live="polite" hidden></div></div>';
    armAutoLock();
    checkIntegrity(slot);
  }
  bind(slot);
}
function failRecord(r) {
  r.fails = (r.fails || 0) + 1;
  var delay = Math.min(300, Math.pow(2, Math.min(r.fails, 8)) * 2);
  if (r.fails >= 3) r.lockedUntil = Date.now() + delay * 1000;
  saveRecord(r);
  secLog(r.fails >= 3 ? 'creator_lock' : 'creator_fail');
  return delay;
}
function bind(slot) {
  var optionsBtn = slot.querySelector('[data-lx-creator-options]');
  if (optionsBtn) optionsBtn.addEventListener('click', function () {
    var box = slot.querySelector('[data-lx-creator-options-box]');
    if (!box) return;
    box.hidden = !box.hidden;
    optionsBtn.setAttribute('aria-expanded', String(!box.hidden));
  });
  var lock = slot.querySelector('[data-lx-creator-lock]');
  if (lock) lock.addEventListener('click', lockNow);
  var form = slot.querySelector('[data-lx-creator-form]');
  if (!form) return;
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var kind = form.dataset.lxCreatorForm;
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      if (!window.crypto || !crypto.subtle) throw new Error('crypto');
      if (kind === 'setup') {
        var word = slot.querySelector('#lxCreatorNew').value;
        var confirm = slot.querySelector('#lxCreatorConfirm').value;
        if (word.length < 8 || word.length > 128) {
          status(slot, L('Use de 8 a 128 caracteres.', 'Use 8 to 128 characters.', 'Usa de 8 a 128 caracteres.')); return;
        }
        if (word !== confirm) {
          status(slot, L('As palavras-chave não conferem.', 'Keywords do not match.', 'Las palabras clave no coinciden.')); return;
        }
        saveRecord(await makeRecord(word));
        setUnlocked(true); secLog('creator_unlock');
        renderInto(slot, lastOpts);
        status(slot, L('Palavra-chave criada neste aparelho. Bem-vinda, Amanda Ashiley 🌙',
          'Keyword created on this device. Welcome, Amanda Ashiley 🌙',
          'Palabra clave creada en este aparato. Bienvenida, Amanda Ashiley 🌙'));
      } else if (kind === 'unlock') {
        var r = record();
        if (!r) { renderInto(slot, lastOpts); return; }
        if ((r.lockedUntil || 0) > Date.now()) { renderInto(slot, lastOpts); return; }
        var input = slot.querySelector('#lxCreatorWord');
        var ok = await verify(input.value, r);
        input.value = '';
        if (ok) {
          r.fails = 0; r.lockedUntil = 0; saveRecord(r);
          setUnlocked(true); secLog('creator_unlock');
          renderInto(slot, lastOpts);
        } else {
          var delay = failRecord(r);
          renderInto(slot, lastOpts);
          status(slot, L('Palavra-chave incorreta.', 'Incorrect keyword.', 'Palabra clave incorrecta.') +
            (r.fails >= 3 ? L(' Aguarde ', ' Wait ', ' Espera ') + delay + 's.' : ''));
        }
      } else if (kind === 'change') {
        var current = record();
        if (current && (current.lockedUntil || 0) > Date.now()) {
          status(slot, L('Aguarde um pouco e tente de novo.', 'Wait a little and try again.', 'Espera un poco e inténtalo de nuevo.')); return;
        }
        var okCurrent = await verify(slot.querySelector('#lxCreatorCurrent').value, current);
        if (!okCurrent) {
          if (current) failRecord(current);
          status(slot, L('A palavra-chave atual não confere.', 'Current keyword does not match.', 'La palabra clave actual no coincide.')); return;
        }
        var next = slot.querySelector('#lxCreatorNext').value;
        var nextConfirm = slot.querySelector('#lxCreatorNextConfirm').value;
        if (next.length < 8 || next.length > 128) {
          status(slot, L('Use de 8 a 128 caracteres.', 'Use 8 to 128 characters.', 'Usa de 8 a 128 caracteres.')); return;
        }
        if (next !== nextConfirm) {
          status(slot, L('As novas palavras-chave não conferem.', 'New keywords do not match.', 'Las nuevas palabras clave no coinciden.')); return;
        }
        saveRecord(await makeRecord(next));
        setUnlocked(true);
        renderInto(slot, lastOpts);
        status(slot, L('Palavra-chave trocada neste aparelho.', 'Keyword changed on this device.', 'Palabra clave cambiada en este aparato.'));
      }
    } catch (err) {
      status(slot, L('Não foi possível usar a proteção neste navegador.',
        'Protection could not be used in this browser.',
        'No fue posible usar la protección en este navegador.'));
    } finally {
      var fresh = slot.querySelector('button[type="submit"]');
      if (fresh && kind !== 'unlock') fresh.disabled = false;
    }
  });
}
window.LunexiaCreatorArea = {
  renderInto: renderInto,
  isUnlocked: function () { return unlocked; },
  lock: lockNow
};
})();
