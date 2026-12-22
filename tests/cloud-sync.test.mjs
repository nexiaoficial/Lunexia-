import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (name) => fs.readFileSync(new URL(name, root), 'utf8');
let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('ok -', name); };

// Carrega cloud.js com DOM mínimo: sem config, nada de Firebase é buscado.
const store = new Map();
const sandbox = {
  console, setTimeout, clearTimeout, setInterval: () => 0, Promise, JSON, Math, Date,
  navigator: { onLine: true },
  localStorage: {
    getItem: (k) => store.has(k) ? store.get(k) : null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
  document: {
    readyState: 'complete', hidden: false, body: { appendChild() {} },
    querySelector: () => null, querySelectorAll: () => [],
    createElement: () => ({ style: {}, dataset: {}, setAttribute() {}, querySelector: () => null }),
    addEventListener() {},
  },
};
sandbox.window = sandbox;
sandbox.window.addEventListener = () => {};
sandbox.window.LUNEXIA_FIREBASE_CONFIG = null;
vm.runInNewContext(read('cloud.js'), sandbox);
const T = sandbox.window.LunexiaCloud._test;

ok('sem config a nuvem fica desligada e local segue', () => {
  assert.equal(sandbox.window.LunexiaCloud.configured(), false);
  assert.equal(sandbox.window.LunexiaCloud.status().signedIn, false);
});
ok('config pública válida é reconhecida, inválida não', () => {
  assert.equal(T.validConfig({ apiKey: 'AIzaSyA123456789012345678901234567890', projectId: 'lunexia-518311', authDomain: 'lunexia-518311.firebaseapp.com', appId: '1:123:web:abc' }), true);
  assert.equal(T.validConfig(null), false);
  assert.equal(T.validConfig({ apiKey: 'x' }), false);
});
ok('segredos nunca sobem', () => {
  const clean = T.cleanProject({ id: 'p1', title: 'Doc', status: 'done', password: 'x', recovery: 'y', deviceKey: 'z', keyword: 'k', docHtml: '<p>oi</p>', nested: { token: 't', keep: 1 } });
  const s = JSON.stringify(clean);
  for (const bad of ['password', 'recovery', 'deviceKey', 'keyword', 'token']) assert.ok(!s.includes(bad), bad);
  assert.ok(s.includes('oi'));
});
ok('rascunho só sincroniza explicitamente salvo/concluído/migrado', () => {
  const meta = { known: {}, migrationApproved: false };
  assert.equal(T.eligible({ id: 'a', status: 'draft' }, meta), false);
  assert.equal(T.eligible({ id: 'a', status: 'draft', _explicitSaved: true }, meta), true);
  assert.equal(T.eligible({ id: 'a', status: 'done' }, meta), true);
  assert.equal(T.eligible({ id: 'a', status: 'draft', _ephemeral: true, _explicitSaved: true }, meta), false);
});
ok('projeto grande é dividido em partes do Firestore', () => {
  const parts = T.chunksOf('x'.repeat(900000));
  assert.ok(parts.length >= 3);
  assert.equal(parts.join('').length, 900000);
  assert.ok(parts.every((p) => p.length <= 450000));
});
ok('conflito vira cópia, nunca apaga', () => {
  const st = { projects: [{ id: 'p1', title: 'Meu doc', status: 'done' }] };
  const copy = T.conflictCopy(st, st.projects[0]);
  assert.equal(st.projects.length, 2);
  assert.notEqual(copy.id, 'p1');
  assert.match(copy.title, /conflito/);
});
ok('CSP libera Firebase e regras isolam por usuário', () => {
  const app = read('app.html');
  for (const host of ['www.gstatic.com', 'firestore.googleapis.com', 'identitytoolkit.googleapis.com', '*.firebaseapp.com']) assert.ok(app.includes(host), host);
  assert.ok(app.includes('cloud.js?v=138') && app.includes('cloud.css?v=138'));
  const rules = read('firestore.rules');
  assert.ok(rules.includes('request.auth.uid == uid'));
  assert.ok(rules.includes('allow read, write: if false'));
});
ok('privacidade e termos falam da nuvem automática', () => {
  assert.ok(read('privacy.html').includes('Firebase (Google)'));
  assert.ok(read('terms.html').includes('Firebase/Google'));
  assert.ok(read('config.js').includes('LUNEXIA_FIREBASE_CONFIG'));
});
console.log(`\n${passed} testes da nuvem passaram`);

ok('v131: Google nunca falha calado (loading, erro preservado, redirect)', () => {
  const cloud = read('cloud.js'), auth = read('auth.js'), css = read('cloud.css');
  assert.ok(cloud.includes('signInWithRedirect') && cloud.includes('getRedirectResult'));
  assert.ok(cloud.includes('popup-blocked') && cloud.includes('unauthorized-domain'));
  assert.ok(cloud.includes('pendingMsg') && cloud.includes('Aguarde um instante'));
  assert.ok(auth.includes('Abrindo o Google') && auth.includes('isDismissedMoment'));
  assert.ok(css.includes('color:#fff!important') && css.includes('#f5c451'));
  assert.ok(!cloud.includes('data-cloud-form') && !cloud.includes('Continuar com Google na nuvem'));
  assert.ok(auth.includes('requiredId') && auth.includes('requiredPw'));
  assert.ok(auth.includes("scrollRestoration='manual'") && auth.includes('window.scrollTo(0,0)'));
  assert.ok(!auth.includes('Sem servidor, não há sincronização'));
  assert.ok(read('sw.js').includes('lunexia-v138'));
});
ok('v132: nuvem automática sem painel na entrada e exclusões em Configurações', () => {
  const cloud = read('cloud.js'), auth = read('auth.js'), settings = read('settings.js');
  assert.ok(cloud.includes('nada na entrada/criar/login/recuperar'));
  assert.ok(cloud.includes('[data-lx-settings-panel="privacy"],[data-lx-settings-panel="account"]'));
  assert.ok(!cloud.includes('[data-lx-settings-panel="data"]'));
  assert.ok(auth.includes('cloud.signInGoogle()'));
  assert.ok(auth.includes('cloud.createOrSignInEmail'));
  assert.ok(auth.includes('cloud.signInEmail'));
  assert.ok(auth.includes('cloud.resetPassword'));
  assert.ok(cloud.includes('Apagar só a nuvem') && cloud.includes('Apagar minha conta inteira'));
  assert.ok(cloud.includes('strongConfirm') && cloud.includes('reauthenticateWithCredential'));
  assert.ok(cloud.includes('reauthenticateWithPopup') && cloud.includes('user.delete()'));
  assert.ok(cloud.includes('syncPaused=true'));
  assert.ok(settings.includes('Lunexia Web · v138'));
  assert.ok(!auth.includes('painel Nuvem Lunexia'));
});
console.log('v132 ok');
ok('v138 base: Google mobile/app e atualização automática segura', () => {
  const cloud = read('cloud.js'), pwa = read('pwa.js'), version = JSON.parse(read('version.json'));
  assert.equal(version.version, 138);
  assert.equal(version.minAndroidShell, '2.0');
  assert.ok(cloud.includes('android-shell-old') && cloud.includes('google-ready-retry'));
  assert.ok(cloud.includes('missing-initial-state') && cloud.includes('internal-error'));
  assert.ok(cloud.includes('isAndroidWebView') && cloud.includes('signInWithRedirect'));
  assert.ok(cloud.includes('setPersistence'));
  assert.ok(pwa.includes('checkVersion') && pwa.includes('version.json'));
  assert.ok(pwa.includes('visibilitychange') && pwa.includes('controllerchange'));
  assert.ok(pwa.includes('isDirty()') && pwa.includes('showUpdateBanner'));
  const msg = sandbox.window.LunexiaCloud.friendlyError({code:'auth/internal-error'});
  assert.match(msg, /Chrome|atualize o app/);
  assert.ok(!msg.includes('Não consegui concluir agora'));
  const security = read('security.js');
  assert.ok(security.includes("host === 'lunexia.pages.dev'"));
  assert.ok(!security.includes("endsWith('.pages.dev')"));
});
console.log('v138 base ok');
ok('v138 base: loop de atualização travado (mismatch/focus/controllerchange)', () => {
  const pwa = read('pwa.js'), sw = read('sw.js'), extras = read('extras.js'), config = read('config.js');
  assert.ok(config.includes('LUNEXIA_VERSION = 138'));
  assert.ok(pwa.includes('UPDATE_CHECK_COOLDOWN=5*60*1000'));
  assert.ok(pwa.includes('UPDATE_BANNER_COOLDOWN=6*60*60*1000'));
  assert.ok(pwa.includes('updateCheckInFlight'));
  assert.ok(pwa.includes('if(!pendingReloadVersion||refreshing||isDirty())return'));
  assert.ok(!sw.includes('.then(()=>self.skipWaiting())'));
  assert.ok(sw.includes("type==='SKIP_WAITING'"));
  assert.ok(sw.includes("k.startsWith('lunexia-v')&&k!==CACHE"));
  assert.ok(extras.includes("sessionStorage.getItem('lunexia.tourDone')"));
  assert.ok(extras.includes("classList.contains('lx-gated')"));
  // Simulação da decisão: igual/maior local nunca recarrega; mismatch só 1x/versão.
  const store2 = new Map();
  const sb = {console,setTimeout,clearTimeout,setInterval:()=>0,Promise,JSON,Math,Date,
    navigator:{language:'pt-BR'},location:{protocol:'file:',reload(){throw new Error('reload inesperado')}},
    localStorage:{getItem:k=>store2.get(k)||null,setItem:(k,v)=>store2.set(k,String(v))},
    sessionStorage:{getItem:k=>store2.get('s:'+k)||null,setItem:(k,v)=>store2.set('s:'+k,String(v))},
    document:{readyState:'complete',body:{},querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}}};
  sb.window=sb;sb.window.addEventListener=()=>{};sb.window.matchMedia=()=>({matches:false});
  vm.runInNewContext(pwa,sb);
  const should=sb.window.LunexiaUpdateGuard.shouldAutoReload;
  assert.equal(should(135,135,{version:135,reloads:0}),false);
  assert.equal(should(136,135,{version:135,reloads:0}),false);
  assert.equal(should(134,135,{version:0,reloads:0}),true);
  assert.equal(should(134,135,{version:135,reloads:1}),false);
  assert.equal(should(137,138,{version:137,reloads:1}),true);
});
console.log('v138 base ok');
ok('v138: entrada/cadastro sem pane (Google fallback, rolagem, som, senha)', () => {
  const auth = read('auth.js'), cloud = read('cloud.js'), css = read('auth.css'), pwa = read('pwa.js');
  // Google: internal-error cai para redirect; fallback Chrome claro na tela.
  assert.ok(cloud.includes('signInGoogleRedirect') && cloud.includes('internal-error'));
  assert.ok(cloud.includes('gateGoogleErrorCode'));
  assert.ok(auth.includes('embeddedBrowser') && auth.includes('showGoogleFallback'));
  assert.ok(auth.includes('Abrir no Chrome') && auth.includes('intent://'));
  assert.ok(!auth.includes('LunexiaApp/') || auth.includes("if(/LunexiaApp\\//.test(ua))return false"));
  // Cadastro: Google presente, abre no e-mail, regras da senha sempre visíveis.
  assert.ok((auth.match(/startGoogle\(box\)/g) || []).length >= 3);
  assert.ok(auth.includes("mode='email';view='signup'"));
  assert.ok(auth.includes("hint.style.display='';strengthBox.style.display='';"));
  assert.ok(!auth.includes("hint.style.display=typing?'':'none'"));
  // Rolagem única/sem corte/sem sobreposição.
  assert.ok(css.includes('html.lx-gated,html.lx-gated body{overflow:hidden!important'));
  assert.ok(css.includes('.lx-gate.show{display:block}'));
  assert.ok(css.includes('.lx-view>form+.lx-btn{margin-top:12px}'));
  assert.ok(auth.includes("card.querySelector('.lx-body input"));
  assert.ok(pwa.includes("view!=='home'&&view!=='signup'"));
  assert.ok(pwa.includes('card.insertBefore(box,body)'));
  // Vídeo: som coerente, preferência e ponto preservados, poster anti-preto.
  assert.ok(auth.includes("mute.setAttribute('aria-pressed',String(!video.muted))"));
  assert.ok(auth.includes('gateVideoState') && auth.includes('lunexia.gateVideoMuted'));
  assert.ok(auth.includes('lunexia-apresentacao-poster.jpg'));
});
console.log('v138 ok');
