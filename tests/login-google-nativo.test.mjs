import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Login Google nativo (app Android v2.1+): ponte Credential Manager ->
// idToken -> Firebase signInWithCredential, com fallback total ao
// redirect atual e cancelamento respeitado.
const root = new URL('../', import.meta.url);
const code = fs.readFileSync(new URL('cloud.js', root), 'utf8');
let passed = 0;
const ok = (name) => { passed++; console.log('ok -', name); };

function makeSandbox(bridgeBehavior, authBehavior = {}) {
  const store = new Map();
  const handlers = {};
  const calls = { redirect: 0, credential: 0, bridge: [] };
  const authMock = {
    currentUser: authBehavior.currentUser || null,
    setPersistence: () => Promise.resolve(),
    onAuthStateChanged: () => {},
    getRedirectResult: () => Promise.resolve(null),
    signInWithRedirect: () => { calls.redirect++; return Promise.resolve(null); },
    signInWithCredential: (cred) => {
      calls.credential++;
      if (authBehavior.credentialError) return Promise.reject(authBehavior.credentialError);
      return Promise.resolve({ user: { uid: 'uid-google-1', email: 'pessoa@exemplo.com', displayName: 'Pessoa' } });
    },
    fetchSignInMethodsForEmail: () => Promise.resolve(['password']),
  };
  class GoogleAuthProvider {
    setCustomParameters() {}
    static credential(idToken) { return { providerId: 'google.com', idToken }; }
  }
  const sandbox = {
    console, setTimeout, clearTimeout, setInterval: () => 0, Promise, JSON, Math, Date,
    Uint8Array, Array, Object, String, Number, Boolean, RegExp, Error,
    navigator: { onLine: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; wv) LunexiaApp/2.1' },
    location: { reload() { calls.reloaded = true; } },
    localStorage: {
      getItem: (k) => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    sessionStorage: {
      getItem: () => null, setItem() {}, removeItem() {},
    },
    document: {
      readyState: 'complete', hidden: false,
      body: { appendChild() {} },
      head: { appendChild(s) { if (s.onload) s.onload(); } },
      querySelector: () => null, querySelectorAll: () => [],
      createElement: () => ({ style: {}, dataset: {}, setAttribute() {}, querySelector: () => null }),
      addEventListener() {},
    },
    firebase: {
      apps: [{}],
      initializeApp() {},
      auth: Object.assign(() => authMock, {
        Auth: { Persistence: { LOCAL: 'local' } },
        GoogleAuthProvider,
      }),
      firestore: Object.assign(() => ({ enablePersistence: () => Promise.resolve() }), {
        FieldValue: { serverTimestamp: () => null },
      }),
    },
  };
  sandbox.window = sandbox;
  sandbox.window.addEventListener = (name, fn) => { handlers[name] = fn; };
  sandbox.window.removeEventListener = (name) => { delete handlers[name]; };
  sandbox.window.LUNEXIA_FIREBASE_CONFIG = {
    apiKey: 'AIzaSyExemploExemploExemplo123456', projectId: 'lunexia-518311',
    authDomain: 'lunexia-518311.firebaseapp.com', appId: '1:123:web:abc',
  };
  if (bridgeBehavior) {
    sandbox.window.LunexiaNative = {
      isAvailable: () => true,
      signInGoogle: (nonce, requestId) => {
        calls.bridge.push({ nonce, requestId });
        setTimeout(() => {
          const detail = bridgeBehavior(requestId);
          if (handlers['lunexia-native-google']) {
            handlers['lunexia-native-google']({ detail });
          }
        }, 0);
      },
    };
  }
  vm.runInNewContext(code, sandbox);
  return { sandbox, calls };
}

const tick = () => new Promise((r) => setTimeout(r, 20));

// 1) Sucesso nativo: idToken vira sessao Firebase, sem redirect.
{
  const { sandbox, calls } = makeSandbox((requestId) => ({ requestId, idToken: 'token-abc', error: null }));
  await tick();
  const user = await sandbox.window.LunexiaCloud.signInGoogle();
  assert.equal(user.uid, 'uid-google-1');
  assert.equal(calls.credential, 1);
  assert.equal(calls.redirect, 0);
  assert.ok(calls.bridge[0].nonce.length >= 32, 'nonce de uso unico');
  ok('nativo sucesso entra pelo Firebase sem redirect');
}

// 2) Cancelou no seletor: respeita, NAO forca redirect.
{
  const { sandbox, calls } = makeSandbox((requestId) => ({ requestId, idToken: null, error: 'cancelled' }));
  await tick();
  await assert.rejects(
    sandbox.window.LunexiaCloud.signInGoogle(),
    (e) => e.code === 'lunexia/native-cancelled');
  assert.equal(calls.redirect, 0);
  assert.match(sandbox.window.LunexiaCloud.friendlyError({ code: 'lunexia/native-cancelled' }), /cancelada/);
  ok('cancelamento respeitado sem redirect forcado');
}

// 3) Falha nativa (ex.: credencial Android ainda nao configurada):
//    fallback total ao fluxo atual (redirect).
{
  const { sandbox, calls } = makeSandbox((requestId) => ({ requestId, idToken: null, error: 'no-credential' }));
  await tick();
  await sandbox.window.LunexiaCloud.signInGoogle();
  assert.equal(calls.redirect, 1);
  ok('falha nativa cai para o redirect atual');
}

// 4) Sem ponte (app antigo/web): redirect direto, como hoje.
{
  const { sandbox, calls } = makeSandbox(null);
  await tick();
  await sandbox.window.LunexiaCloud.signInGoogle();
  assert.equal(calls.redirect, 1);
  ok('sem ponte mantem o fluxo atual');
}

// 5) Conta existente com outro metodo: mensagem clara, sem trocar conta.
{
  const err = { code: 'auth/account-exists-with-different-credential', email: 'pessoa@exemplo.com' };
  const { sandbox, calls } = makeSandbox(
    (requestId) => ({ requestId, idToken: 'token-abc', error: null }),
    { credentialError: err });
  await tick();
  await assert.rejects(
    sandbox.window.LunexiaCloud.signInGoogle(),
    (e) => e.code === 'lunexia/google-account-exists');
  assert.equal(calls.redirect, 0);
  assert.match(
    sandbox.window.LunexiaCloud.friendlyError({ code: 'lunexia/google-account-exists' }),
    /já tem conta/);
  ok('conta existente pede entrar antes e vincular, sem perder projetos');
}

console.log(`\n${passed} testes passaram`);
