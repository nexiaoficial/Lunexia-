import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, root), 'utf8');
const cloud = read('cloud.js');
let passed = 0; const ok = (n) => { passed++; console.log('ok -', n); };

// Estrutura / honestidade
assert.ok(cloud.includes('TotpMultiFactorGenerator.generateSecret'));
assert.ok(cloud.includes('assertionForEnrollment'));
assert.ok(cloud.includes('assertionForSignIn'));
assert.ok(cloud.includes('getMultiFactorResolver'));
assert.ok(cloud.includes('auth/multi-factor-auth-required'));
assert.ok(cloud.includes('sendEmailVerification'));
assert.ok(cloud.includes('mfaRecoveryHashes'));
assert.ok(!cloud.includes('PhoneMultiFactorGenerator'), 'sem SMS');
assert.ok(cloud.includes('não entra sozinho'), 'recuperacao honesta');
assert.ok(read('qrcode-generator.js').includes('MIT license'));
assert.equal(JSON.parse(read('version.json')).version, 185);
assert.ok(read('sw.js').includes("lunexia-v185"));
assert.ok(read('app.html').includes('cloud.js?v=185'));
ok('estrutura MFA TOTP sem SMS, v185');

// QR local gera SVG (segredo nao sai do aparelho)
const qrSandbox = { console };
vm.createContext(qrSandbox);
vm.runInContext(read('qrcode-generator.js'), qrSandbox);
const qr = qrSandbox.qrcode(0, 'M');
qr.addData('otpauth://totp/Lunexia:pessoa@exemplo.com?secret=JBSWY3DPEHPK3PXP&issuer=Lunexia');
qr.make();
assert.ok(qr.getModuleCount() > 20);
assert.ok(qr.createSvgTag({ cellSize: 5, margin: 12, scalable: true }).includes('<svg'));
ok('QR Code local SVG');

// Sandbox cloud.js: fallback compat quando modular indisponivel (sem https)
const store = new Map(); const calls = { email: 0 };
const authMock = {
  currentUser: null,
  setPersistence: () => Promise.resolve(),
  onAuthStateChanged: () => {},
  getRedirectResult: () => Promise.resolve(null),
  signInWithEmailAndPassword: () => { calls.email++; return Promise.resolve({ user: { uid: 'u1', email: 'p@exemplo.com', displayName: 'P' } }); },
  createUserWithEmailAndPassword: () => Promise.resolve({ user: { uid: 'u2', email: 'p@exemplo.com' } }),
};
class GoogleAuthProvider { setCustomParameters() {} static credential(t) { return { t }; } }
const sandbox = {
  console, setTimeout, clearTimeout, setInterval: () => 0, Promise, JSON, Math, Date,
  Uint8Array, Array, Object, String, Number, Boolean, RegExp, Error, TextEncoder,
  crypto: globalThis.crypto,
  navigator: { onLine: true, userAgent: 'Mozilla/5.0' },
  location: { reload() {}, protocol: 'file:' },
  localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  document: {
    readyState: 'complete', querySelectorAll: () => [], querySelector: () => null,
    createElement: () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {} }, setAttribute() {}, appendChild() {}, querySelector: () => null }),
    head: { appendChild(el) { el.onload && el.onload(); } }, body: { appendChild() {} },
    addEventListener() {},
  },
  firebase: {
    apps: [{}], initializeApp() {},
    auth: Object.assign(() => authMock, { Auth: { Persistence: { LOCAL: 'local' } }, GoogleAuthProvider, EmailAuthProvider: { credential: () => ({}) } }),
    firestore: Object.assign(() => ({ enablePersistence: () => Promise.resolve() }), { FieldValue: { serverTimestamp: () => 0 } }),
  },
};
sandbox.addEventListener=()=>{}; sandbox.removeEventListener=()=>{};
sandbox.window = sandbox;
sandbox.window.LUNEXIA_FIREBASE_CONFIG = { apiKey: 'AIza' + 'x'.repeat(30), projectId: 'lunexia-518311', authDomain: 'lunexia-518311.firebaseapp.com', appId: '1:123:web:abc' };
vm.createContext(sandbox);
vm.runInContext(cloud, sandbox);
const api = sandbox.window.LunexiaCloud;
assert.ok(api);
const codes = api._test.makeRecoveryCodes();
assert.equal(codes.length, 8);
assert.ok(codes.every(c => /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(c)));
assert.equal(new Set(codes).size, 8);
ok('codigos de recuperacao formato/unico');
const h = await api._test.sha256Hex('u1:ABCD1234');
assert.match(h, /^[0-9a-f]{64}$/);
assert.ok(!h.includes('ABCD'));
ok('hash SHA-256 dos codigos');
assert.match(api.friendlyError({ code: 'auth/multi-factor-auth-required' }), /autenticador/);
assert.match(api.friendlyError({ code: 'auth/unverified-email' }), /Confirme seu e-mail/);
assert.match(api.friendlyError({ code: 'lunexia/mfa-cancelled' }), /cancelada/);
ok('erros MFA amigaveis');
const user = await api.signInEmail('p@exemplo.com', 'Senha123!', false, null, { noReload: true });
assert.equal(user.uid, 'u1'); assert.equal(calls.email, 1);
ok('login e-mail fallback sem modular nao quebra');
console.log(`\n${passed} testes MFA v185 passaram`);
