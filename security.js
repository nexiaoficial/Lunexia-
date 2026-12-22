/* Lunexia v129 · LX129-AA-8M4Q2 · Amanda Ashiley — segurança do site (v129).
   Site estático, sem servidor: aqui ficam só proteções reais do navegador —
   origem oficial/anti-incorporação, escape, URLs seguras, validação de
   arquivos, limite local de tentativas, registro local sem dados pessoais
   e utilidades de sanitização. Nada aqui finge backend. */
(function (root) {
'use strict';
var VERSION = '129';
var BUILD = 'LX129-AA-8M4Q2';
var OFFICIAL = 'https://lunexiaoficial.github.io/Lunexia-/';

/* ---------- escape / texto ---------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function cleanText(s, max) {
  var out = String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  return max ? out.slice(0, max) : out;
}
function safeFilename(name, fallback) {
  var out = cleanText(name, 120).replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ')
    .replace(/^\.+/, '').trim();
  return out || fallback || 'lunexia';
}
/* CSV: neutraliza fórmula ao abrir em planilha externa (=, +, -, @). */
function csvCell(v) {
  var s = String(v == null ? '' : v);
  if (/^[\t\r ]*[=+\-@]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s.trim())) s = "'" + s;
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/* ---------- URLs ---------- */
/* Só https (http é promovido), mailto/tel simples, âncora e caminho local.
   javascript:, data:text/html, vbscript:, file: e afins são recusados. */
function safeUrl(url, opts) {
  opts = opts || {};
  var raw = cleanText(url, 4096).trim();
  if (!raw || /[\u0000-\u0020\u007f"'<>\\]/.test(raw.replace(/ /g, '%20')) && /[\u0000-\u001f\u007f"'<>\\]/.test(raw)) return null;
  if (/[\u0000-\u001f\u007f"'<>\\]/.test(raw)) return null;
  var compact = raw.replace(/[\u0000-\u0020\u007f]/g, '');
  if (opts.image && /^data:image\/(png|jpe?g|gif|webp|bmp);base64,[a-z0-9+/=]+$/i.test(compact)) return compact;
  if (/^http:\/\//i.test(compact)) compact = 'https://' + compact.slice(7);
  if (/^https:\/\//i.test(compact)) {
    try {
      var u = new URL(compact);
      if (u.protocol !== 'https:' || !u.hostname) return null;
      if (u.username || u.password) return null; /* sem credencial embutida */
      return u.href;
    } catch (e) { return null; }
  }
  if (opts.image) return null;
  if (/^(mailto:[^\s@]+@[^\s@]+\.[^\s@]+|tel:\+?[\d\s()-]{5,20})$/i.test(compact)) return compact;
  if (/^(#[A-Za-z0-9_.:-]*|\.\/|\.\.\/|\/(?!\/))/.test(compact)) return compact;
  if (/^[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~%/-]*)?(\?[A-Za-z0-9._~%=&+/-]*)?(#[A-Za-z0-9_.:-]*)?$/.test(compact) &&
      !/^[a-z][a-z0-9+.-]*:/i.test(compact)) return compact;
  return null;
}
function safeImageUrl(url) { return safeUrl(url, { image: true }); }

/* ---------- sanitização de HTML (reserva; o editor usa doc-tools) ---------- */
function sanitizeHtml(html) {
  var d = root && root.LunexiaDoc;
  if (d && d.sanitizeHtml) return d.sanitizeHtml(String(html == null ? '' : html));
  /* Sem o sanitizador completo, falha fechado: vira texto, nunca markup. */
  return '<p>' + esc(cleanText(html, 200000)).replace(/\n/g, '<br>') + '</p>';
}

/* ---------- arquivos ---------- */
var RASTER = { 'image/png': 1, 'image/jpeg': 1, 'image/webp': 1, 'image/gif': 1, 'image/bmp': 1 };
function validateFile(file, opts) {
  opts = opts || {};
  if (!file) return { ok: false, code: 'empty' };
  var max = opts.maxBytes || 8 * 1024 * 1024;
  if (file.size > max) return { ok: false, code: 'too-big', maxBytes: max };
  var type = String(file.type || '').toLowerCase();
  var name = String(file.name || '').toLowerCase();
  if (opts.kind === 'image') {
    if (!RASTER[type] && !/\.(png|jpe?g|webp|gif|bmp)$/.test(name)) return { ok: false, code: 'type' };
    if (type && !RASTER[type]) return { ok: false, code: 'type' };
  } else if (opts.kind === 'pdf') {
    if (type !== 'application/pdf' && !/\.pdf$/.test(name)) return { ok: false, code: 'type' };
  } else if (opts.kind === 'video') {
    if (!/^video\/(mp4|webm|quicktime|x-m4v)$/.test(type) && !/\.(mp4|webm|mov|m4v)$/.test(name)) {
      return { ok: false, code: 'type' };
    }
  } else if (opts.extensions) {
    var okExt = opts.extensions.some(function (ext) { return name.endsWith(ext); });
    if (!okExt) return { ok: false, code: 'type' };
  }
  return { ok: true };
}
/* Confere a assinatura real dos primeiros bytes (não só a extensão). */
function sniffKind(bytes) {
  if (!bytes || bytes.length < 4) return '';
  var b = bytes;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'gif';
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return 'pdf';
  if (b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04) return 'zip';
  return '';
}

/* ---------- registro local sem dados pessoais ---------- */
var LOG_KEY = 'lunexia.securityLog.v1';
var LOG_CODES = {};
('login_fail login_lock login_ok recovery_fail recovery_lock creator_fail creator_lock ' +
 'creator_unlock session_expired session_idle import_rejected import_ok migration_failed ' +
 'migration_ok integrity_ok integrity_mismatch file_rejected link_blocked').split(' ')
 .forEach(function (c) { LOG_CODES[c] = 1; });
function log(code) {
  if (!LOG_CODES[code] || !root || !root.localStorage) return;
  try {
    var a = JSON.parse(root.localStorage.getItem(LOG_KEY) || '[]');
    if (!Array.isArray(a)) a = [];
    a.push({ at: new Date().toISOString(), code: code });
    root.localStorage.setItem(LOG_KEY, JSON.stringify(a.slice(-50)));
  } catch (e) {}
}
function redact(msg) {
  return String(msg == null ? '' : msg)
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[e-mail]')
    .replace(/https?:\/\/[^\s"']+/g, '[url]')
    .replace(/\b\d[\d\s().-]{7,}\d\b/g, '[número]')
    .replace(/[A-Za-z0-9+/=_-]{32,}/g, '[token]')
    .slice(0, 200);
}

/* ---------- limite local progressivo de tentativas ----------
   Trava só neste navegador/aparelho (sem servidor não há trava global).
   5 falhas livres, depois espera crescente até 5 min; sucesso zera. */
var ATTEMPT_KEY = 'lunexia.attempts.v1';
function attemptStore() {
  try {
    var s = JSON.parse(root.localStorage.getItem(ATTEMPT_KEY) || '{}');
    return (s && typeof s === 'object' && !Array.isArray(s)) ? s : {};
  } catch (e) { return {}; }
}
function attemptSave(s) {
  try { root.localStorage.setItem(ATTEMPT_KEY, JSON.stringify(s)); } catch (e) {}
}
function attemptCheck(scope) {
  var rec = attemptStore()[scope] || {};
  var wait = Math.max(0, Math.ceil(((rec.lockedUntil || 0) - Date.now()) / 1000));
  return { allowed: wait === 0, waitSeconds: wait, fails: rec.fails || 0 };
}
function attemptFail(scope) {
  var s = attemptStore();
  var rec = s[scope] || { fails: 0, lockedUntil: 0 };
  /* Falhas antigas (mais de 1h) não perseguem a cliente para sempre. */
  if (rec.lastAt && Date.now() - rec.lastAt > 60 * 60 * 1000) rec = { fails: 0, lockedUntil: 0 };
  rec.fails = (rec.fails || 0) + 1;
  rec.lastAt = Date.now();
  var wait = 0;
  if (rec.fails >= 5) {
    wait = Math.min(300, 15 * Math.pow(2, rec.fails - 5));
    rec.lockedUntil = Date.now() + wait * 1000;
  }
  s[scope] = rec;
  attemptSave(s);
  return { fails: rec.fails, waitSeconds: wait };
}
function attemptReset(scope) {
  var s = attemptStore();
  delete s[scope];
  attemptSave(s);
}

var api = {
  version: VERSION, build: BUILD, officialUrl: OFFICIAL,
  esc: esc, cleanText: cleanText, safeFilename: safeFilename, csvCell: csvCell,
  safeUrl: safeUrl, safeImageUrl: safeImageUrl, sanitizeHtml: sanitizeHtml,
  validateFile: validateFile, sniffKind: sniffKind,
  log: log, redact: redact,
  attemptCheck: attemptCheck, attemptFail: attemptFail, attemptReset: attemptReset
};

if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
if (!root || !root.document || !root.location) return;

/* ---------- origem oficial e anti-incorporação ---------- */
var host = (root.location.hostname || '').toLowerCase();
var local = root.location.protocol === 'file:' || host === 'localhost' ||
  host === '127.0.0.1' || host === '[::1]' || host.endsWith('.local');
var official = host === 'lunexiaoficial.github.io' || host === 'lunexia.pages.dev';
var mirror = host === 'lunexia.pages.dev';
api.official = official;
api.mirror = mirror;
api.local = local;
function cover(title, text) {
  function show() {
    if (document.getElementById('lunexia-security-cover')) return;
    var d = document.createElement('div');
    d.id = 'lunexia-security-cover';
    d.setAttribute('role', 'alert');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 50% 0%,#33206f,#070816 62%);color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;text-align:center';
    d.innerHTML = '<div style="max-width:520px;background:rgba(15,16,36,.92);border:1px solid rgba(245,196,81,.55);border-radius:22px;padding:28px;box-shadow:0 24px 70px rgba(0,0,0,.45)"><div style="font-size:42px">🌙</div><h1 style="margin:8px 0;font-size:26px">' +
      esc(title) + '</h1><p style="line-height:1.55;color:#ddd9ff">' + esc(text) +
      '</p><p><a href="' + OFFICIAL + '" target="_top" rel="noopener noreferrer" style="display:inline-block;margin-top:10px;padding:13px 20px;border-radius:12px;background:linear-gradient(135deg,#7657ff,#a77bff);color:#fff;font-weight:800;text-decoration:none">Abrir a Lunexia oficial</a></p>' +
      '<p style="font-size:13px;color:#aaa9c6">© 2026 Lunexia · Criadora: Amanda Ashiley · Todos os direitos reservados.</p></div>';
    (document.body || document.documentElement).appendChild(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show, { once: true });
  else show();
}
try {
  if (root.top !== root.self) {
    cover('Lunexia oficial', 'Por segurança, a Lunexia não funciona embutida dentro de outro site. Abra o endereço oficial para continuar.');
    try { root.top.location.replace(OFFICIAL); } catch (e) {}
    root.LunexiaSecurity = api;
    return;
  }
} catch (e) {
  cover('Lunexia oficial', 'Por segurança, a Lunexia não funciona embutida dentro de outro site. Abra o endereço oficial para continuar.');
  root.LunexiaSecurity = api;
  return;
}
if (!official && !local) {
  cover('Este não é o endereço oficial', 'Esta cópia da Lunexia foi aberta fora do endereço oficial. Para proteger sua conta e seus projetos, use somente a Lunexia oficial.');
}

/* Links: bloqueia esquemas perigosos em qualquer superfície e protege
   target="_blank" contra tabnabbing, mesmo em conteúdo importado. */
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!a) return;
  var href = a.getAttribute('href') || '';
  var compact = href.replace(/[\u0000-\u0020\u007f]/g, '').toLowerCase();
  if (/^(javascript:|vbscript:|data:text\/html|data:application\/xhtml)/.test(compact)) {
    e.preventDefault();
    e.stopPropagation();
    log('link_blocked');
    return;
  }
  if (a.target === '_blank') {
    var rel = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
    if (rel.indexOf('noopener') < 0) rel.push('noopener');
    if (rel.indexOf('noreferrer') < 0) rel.push('noreferrer');
    a.setAttribute('rel', rel.join(' '));
  }
}, true);

root.LunexiaSecurity = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
