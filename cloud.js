/* Lunexia v138 · LX133-AA-GOOGLE · Criadora: Amanda Ashiley · Todos os direitos reservados.
   Nuvem Firebase (Spark/grátis), local-first:
   - o aparelho continua sendo a primeira cópia; sem internet, a fila fica guardada;
   - só sobem projetos concluídos, rascunhos explicitamente salvos (ou já migrados)
     e perfil/configurações; senha local, chave do aparelho e palavra da criadora
     nunca são sincronizadas;
   - conflito nunca apaga: a versão deste aparelho vira cópia "(conflito...)";
   - sem configuração pública válida, nada é carregado e o modo local segue igual. */
(function(){'use strict';if(window.LunexiaCloud)return;
var SDK='10.14.1',CHUNK=420000,MAX_PROJECT=8*1024*1024;
var config=window.LUNEXIA_FIREBASE_CONFIG||null;
var quota=Number(window.LUNEXIA_CLOUD_QUOTA_BYTES)||20*1024*1024;
var auth=null,db=null,fbUser=null,ready=false,initPromise=null,redirectPending=false,syncing=false,lastStatus='local',lastError='',timer=null,unsub=null,pendingMsg='',pendingOk=false;
var modAuth=null,modApi=null,modPromise=null,mfaSecret=null,mfaQrUri='',mfaUiOpen=false,mfaRecoveryCodes=null,mfaStatusCache=null,adminStatusCache=null;
function clone(o){try{return JSON.parse(JSON.stringify(o))}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}l=String(l).slice(0,2);return['pt','en','es'].indexOf(l)>=0?l:'pt'}
function L(pt,en,es){return lang()==='en'?en:(lang()==='es'?es:pt)}
function validConfig(c){return !!(c&&typeof c==='object'&&/^AIza[0-9A-Za-z_-]{20,}$/.test(String(c.apiKey||''))&&/^[a-z0-9-]{4,60}$/i.test(String(c.projectId||''))&&/^[a-z0-9.-]+\.firebaseapp\.com$/i.test(String(c.authDomain||''))&&String(c.appId||'').length>10)}
function localUser(){try{return window.LunexiaAuth&&window.LunexiaAuth.currentUser()}catch(e){return window.LUNEXIA_USER||null}}
function localId(){var u=localUser();return u&&u.id?String(u.id):'guest'}
function metaKey(){return 'lunexia.cloud.v1.'+localId()}
function deviceId(){var k='lunexia.cloud.device.v1',v='';try{v=localStorage.getItem(k)||'';if(!v){v='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);localStorage.setItem(k,v)}}catch(e){v='device'}return v}
function loadMeta(){var m=null;try{m=JSON.parse(localStorage.getItem(metaKey())||'null')}catch(e){}if(!m||typeof m!=='object')m={};m.known=m.known&&typeof m.known==='object'?m.known:{};m.queue=Array.isArray(m.queue)?m.queue:[];m.localOnly=Array.isArray(m.localOnly)?m.localOnly:[];return m}
function saveMeta(m){try{localStorage.setItem(metaKey(),JSON.stringify(m))}catch(e){}}
function stateKey(){return window.LUNEXIA_STATE_KEY||'lunexia.v2'}
function persistedState(){try{var s=JSON.parse(localStorage.getItem(stateKey())||'null');if(s&&Array.isArray(s.projects))return s}catch(e){}return{projects:[],activeId:null,settings:{}}}
function hash(str){var h1=0x811c9dc5,h2=0x01000193;for(var i=0;i<str.length;i++){h1^=str.charCodeAt(i);h1=Math.imul(h1,0x01000193);h2=Math.imul(h2^str.charCodeAt(i),0x85ebca6b)}return (h1>>>0).toString(16)+'-'+(h2>>>0).toString(16)+'-'+str.length}
function stripSecrets(v,depth){
 if(depth>24)return null;
 if(Array.isArray(v))return v.slice(0,20000).map(function(x){return stripSecrets(x,depth+1)});
 if(v&&typeof v==='object'){var out={};Object.keys(v).slice(0,2000).forEach(function(k){
  if(/^(password|recovery|recoveryCode|recoveryCodes|deviceKey|creator|creatorKeyword|keyword|secret|totpSecret|mfaSecret|token|credential|googleSub)$/i.test(k))return;
  if(k==='_ephemeral'||k==='_filled')return;
  out[k]=stripSecrets(v[k],depth+1)});return out}
 if(typeof v==='string')return v.slice(0,MAX_PROJECT);
 if(typeof v==='number'||typeof v==='boolean'||v===null)return v;
 return null;
}
function cleanProject(p){var c=stripSecrets(clone(p)||{},0);c.id=String(c.id||'').slice(0,80);c.title=String(c.title||'').slice(0,300);c.type=String(c.type||'doc').slice(0,30);c.status=c.status==='done'?'done':'draft';c.updated=Number(c.updated)||Date.now();return c}
function eligible(p,meta){return !!(p&&p.id&&!p._ephemeral&&(p.status==='done'||p._explicitSaved||meta.known[p.id]||meta.migrationApproved))}
function profileData(st){
 var u=localUser()||{},prefs={},character=null;
 try{prefs=JSON.parse(localStorage.getItem('lunexia.preferences.'+localId())||'{}')}catch(e){}
 try{character=JSON.parse(localStorage.getItem('lunexia.aiCharacter.'+localId())||'null')}catch(e){}
 return stripSecrets({settings:st.settings||{},name:u.name||'',email:u.email||'',picture:u.picture||'',prefs:prefs,character:character,lang:lang()},0);
}
function chunksOf(str){var out=[];for(var i=0;i<str.length;i+=CHUNK)out.push(str.slice(i,i+CHUNK));return out.length?out:['']}
function fmtBytes(n){if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(1)+' KB';return (n/1048576).toFixed(1)+' MB'}
function setStatus(s,err){lastStatus=s;lastError=err||'';renderPanels()}
function statusText(){
 if(!validConfig(config))return L('Nuvem ainda não configurada — tudo segue salvo neste aparelho.','Cloud not configured yet — everything stays saved on this device.','Nube aún no configurada — todo sigue guardado en este aparato.');
 if(!fbUser)return L('Sua conta sincroniza automaticamente entre aparelhos.','Your account syncs automatically across devices.','Tu cuenta se sincroniza automáticamente entre aparatos.');
 if(lastStatus==='syncing')return L('Sincronizando…','Syncing…','Sincronizando…');
 if(lastStatus==='offline')return L('Sem internet agora — alterações ficam na fila deste aparelho.','Offline now — changes stay queued on this device.','Sin internet ahora — los cambios quedan en cola en este aparato.');
 if(lastStatus==='conflict')return L('Houve conflito e nenhuma versão foi apagada: criamos uma cópia neste aparelho.','There was a conflict and nothing was deleted: we kept a copy on this device.','Hubo un conflicto y nada se borró: guardamos una copia en este aparato.');
 if(lastStatus==='error')return L('Não consegui sincronizar agora. Seus dados locais estão seguros. ','Could not sync now. Your local data is safe. ','No pude sincronizar ahora. Tus datos locales están seguros. ')+lastError;
 if(lastStatus==='localonly')return L('Sincronizado, mas arquivo(s) pesado(s) ficaram só neste aparelho pelo limite gratuito.','Synced, but heavy file(s) stayed only on this device due to the free limit.','Sincronizado, pero archivo(s) pesado(s) quedaron solo en este aparato por el límite gratuito.');
 return L('Nuvem ativa e sincronizada.','Cloud active and synced.','Nube activa y sincronizada.');
}
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.async=true;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function initFirebase(){
 if(!validConfig(config))return Promise.resolve(false);
 if(ready)return Promise.resolve(true);
 if(initPromise)return initPromise;
 var base='https://www.gstatic.com/firebasejs/'+SDK+'/';
 initPromise=loadScript(base+'firebase-app-compat.js').then(function(){return loadScript(base+'firebase-auth-compat.js')})
 .then(function(){return loadScript(base+'firebase-firestore-compat.js')}).then(function(){
  if(!window.firebase.apps.length)window.firebase.initializeApp(config);
  auth=window.firebase.auth();db=window.firebase.firestore();
  try{auth.setPersistence(window.firebase.auth.Auth.Persistence.LOCAL).catch(function(){})}catch(e){}
  try{db.enablePersistence({synchronizeTabs:true}).catch(function(){})}catch(e){}
  ready=true;
  auth.onAuthStateChanged(function(u){fbUser=u||null;mfaStatusCache=null;adminStatusCache=null;
   var lu=localUser();
   /* Nunca sincroniza a conta local de uma pessoa na nuvem de outra. */
   if(u&&lu&&lu.firebaseUid&&lu.firebaseUid!==u.uid){signOutCloud();return}
   renderPanels();if(u&&lu&&lu.firebaseUid===u.uid)schedule(300);else if(!u)setStatus('local')});
  initModular();
  /* Volta do login por redirecionamento (fallback quando o popup é bloqueado). */
  var wasRedirect=false,mfaRedirect=false;try{wasRedirect=sessionStorage.getItem('lunexia.googleRedirect')==='1';sessionStorage.removeItem('lunexia.googleRedirect');mfaRedirect=sessionStorage.getItem('lunexia.mfaRedirect')==='1';sessionStorage.removeItem('lunexia.mfaRedirect')}catch(e){}
  if(mfaRedirect){
   initModular().then(function(api){
    if(!api)throw{code:'lunexia/cloud-unavailable'};
    return withMfa(function(){return api.getRedirectResult(modAuth)});
   }).then(function(r){
    if(r&&r.user){pendingMsg=L('Conta da nuvem conectada. Sincronizando seus projetos…','Cloud account connected. Syncing your projects…','Cuenta de la nube conectada. Sincronizando tus proyectos…');pendingOk=true;afterCloudLogin(r.user);location.reload()}
   }).catch(function(e){
    if(String(e&&e.code||'')==='lunexia/mfa-cancelled')return;
    pendingMsg=friendlyError(e);pendingOk=false;try{sessionStorage.setItem('lunexia.gateGoogleError',pendingMsg)}catch(x){}setStatus('error',pendingMsg);renderPanels();showGateError(pendingMsg);
   });
  }else auth.getRedirectResult().then(function(r){
   if(r&&r.user){pendingMsg=L('Conta da nuvem conectada. Sincronizando seus projetos…','Cloud account connected. Syncing your projects…','Cuenta de la nube conectada. Sincronizando tus proyectos…');pendingOk=true;afterCloudLogin(r.user)}
   else if(wasRedirect&&!auth.currentUser){pendingMsg=friendlyError({code:'auth/missing-initial-state'});pendingOk=false;try{sessionStorage.setItem('lunexia.gateGoogleError',pendingMsg);sessionStorage.setItem('lunexia.gateGoogleErrorCode','auth/missing-initial-state')}catch(e){}setStatus('error',pendingMsg);renderPanels();showGateError(pendingMsg)}
  }).catch(function(e){pendingMsg=friendlyError(e);pendingOk=false;try{sessionStorage.setItem('lunexia.gateGoogleError',pendingMsg);sessionStorage.setItem('lunexia.gateGoogleErrorCode',String(e&&e.code||''))}catch(x){}setStatus('error',pendingMsg);renderPanels();showGateError(pendingMsg)});
  return true;
 }).catch(function(e){initPromise=null;setStatus('error',L('Verifique a internet e tente de novo.','Check your connection and try again.','Revisa internet e inténtalo de nuevo.'));return false});
 return initPromise;
}
function androidShellVersion(){var m=String(navigator.userAgent||'').match(/LunexiaApp\/(\d+)\.(\d+)/);return m?Number(m[1])*100+Number(m[2]):0}
function isAndroidWebView(){var ua=String(navigator.userAgent||'');return /LunexiaApp\//.test(ua)||(/Android/i.test(ua)&&/;\s*wv\)/i.test(ua))}
function googleProvider(){var p=new window.firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p}
function linkLocalSession(u,profile){
 /* Cria/vincula a sessão local à conta da nuvem para o estado abrir na chave certa.
    Nenhuma senha é guardada aqui: quem autentica é o Firebase. */
 try{
  var store=JSON.parse(localStorage.getItem('lunexia.auth.v1')||'{"users":[],"session":null}');
  store.users=Array.isArray(store.users)?store.users:[];
  var email=String(u.email||'').toLowerCase();
  var user=store.users.find(function(x){return x.firebaseUid===u.uid})||store.users.find(function(x){return email&&String(x.email||'').toLowerCase()===email});
  if(!user){user={id:'fb'+u.uid.slice(0,24),provider:'firebase',created:Date.now()};store.users.push(user)}
  user.firebaseUid=u.uid;user.provider=user.provider||'firebase';
  if(profile){if(profile.name)user.name=String(profile.name).slice(0,120);if(profile.phone)user.phone=String(profile.phone).slice(0,20);if(profile.recoveryEmail)user.recoveryEmail=String(profile.recoveryEmail).toLowerCase().slice(0,254);if(profile.recoveryPhone)user.recoveryPhone=String(profile.recoveryPhone).slice(0,20)}
  user.email=email||user.email||'';user.name=String((profile&&profile.name)||u.displayName||user.name||email.split('@')[0]||'Lunexia').slice(0,120);
  if(u.photoURL&&/^https:\/\//.test(u.photoURL))user.picture=String(u.photoURL).slice(0,500);
  var now=Date.now();store.session={userId:user.id,provider:'firebase',at:now,lastActivity:now,expiresAt:now+30*24*60*60*1000};
  localStorage.setItem('lunexia.auth.v1',JSON.stringify(store));
  return user;
 }catch(e){return null}
}
function afterCloudLogin(u,profile,opts){
 opts=opts||{};
 var before=localId(),linked=linkLocalSession(u,profile);
 /* meta é por conta local: grava já na chave da conta vinculada */
 var meta={};try{meta=JSON.parse(localStorage.getItem('lunexia.cloud.v1.'+(linked?linked.id:before))||'{}')}catch(e){}
 meta.known=meta.known||{};meta.queue=meta.queue||[];meta.localOnly=meta.localOnly||[];
 meta.uid=u.uid;meta.email=u.email||'';meta.syncPaused=false;
 try{localStorage.setItem('lunexia.cloud.v1.'+(linked?linked.id:before),JSON.stringify(meta))}catch(e){}
 if(linked&&before!==linked.id&&!opts.noReload){location.reload();return linked}
 schedule(100);return linked;
}
function showGateError(text){
 var box=document.querySelector('#lxGate .lx-view');if(!box)return;
 var n=box.querySelector('.lx-notice');
 if(!n){n=document.createElement('div');n.className='lx-notice';n.setAttribute('role','alert');box.insertBefore(n,box.firstChild)}
 n.textContent=text;n.classList.remove('ok');try{n.scrollIntoView({block:'center'})}catch(e){}
}

/* ===== MFA TOTP real (v185) =====
   Firebase Authentication with Identity Platform + SDK modular.
   Opt-in: quem nao ativou entra como antes. Sem SMS/Blaze.
   O SDK compat nao expoe TOTP; o modular compartilha a mesma
   persistencia (mesma chave) e, apos entrar, recarregamos para o
   compat/Firestore enxergarem a sessao. */
function initModular(){
 if(modAuth&&modApi)return Promise.resolve(modApi);
 if(modPromise)return modPromise;
 if(!validConfig(config)||!/^https?:$/.test(String(location.protocol||'')))return Promise.resolve(null);
 var base='https://www.gstatic.com/firebasejs/'+SDK+'/';
 modPromise=Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]).then(function(m){
  var app;try{app=m[0].initializeApp(config)}catch(e){app=m[0].getApp()}
  modApi=m[1];modAuth=modApi.getAuth(app);
  return modApi.setPersistence(modAuth,modApi.browserLocalPersistence).catch(function(){})
   .then(function(){return modAuth.authStateReady?modAuth.authStateReady():null})
   .then(function(){return modApi});
 }).catch(function(){modPromise=null;modAuth=null;modApi=null;return null});
 return modPromise;
}
function mfaPrompt(errorText){
 return new Promise(function(resolve){
  var old=document.querySelector('.lx-mfa-modal');if(old)old.remove();
  var box=document.createElement('div');box.className='lx-cloud lx-mfa-modal';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.style.cssText='position:fixed;left:12px;right:12px;top:12%;z-index:100001;max-width:460px;margin:auto';
  box.innerHTML='<h3>🔐 '+esc(L('Verificação em duas etapas','Two-step verification','Verificación en dos pasos'))+'</h3><p>'+
   esc(L('Digite o código de 6 dígitos do seu aplicativo autenticador.','Enter the 6-digit code from your authenticator app.','Escribe el código de 6 dígitos de tu aplicación autenticadora.'))+'</p>'+
   (errorText?'<p class="lx-cloud-error" role="alert">'+esc(errorText)+'</p>':'')+
   '<form data-mfa-form><label>'+esc(L('Código','Code','Código'))+'<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,9}" maxlength="9" required></label>'+
   '<div class="lx-cloud-actions"><button type="submit" class="primary">'+esc(L('Confirmar e entrar','Confirm and sign in','Confirmar y entrar'))+'</button>'+
   '<button type="button" data-mfa-cancel>'+esc(L('Cancelar','Cancel','Cancelar'))+'</button></div></form>';
  document.body.appendChild(box);
  var input=box.querySelector('input');if(input)input.focus();
  box.querySelector('[data-mfa-cancel]').onclick=function(){box.remove();resolve(null)};
  box.querySelector('[data-mfa-form]').onsubmit=function(ev){ev.preventDefault();var v=String(input.value||'').replace(/\D/g,'');if(v.length!==6){input.focus();return}box.remove();resolve(v)};
 });
}
function resolveMfaChallenge(e){
 if(!modApi||!modAuth)throw e;
 var resolver=modApi.getMultiFactorResolver(modAuth,e);
 var hint=(resolver.hints||[]).filter(function(h){return h.factorId===modApi.TotpMultiFactorGenerator.FACTOR_ID})[0];
 if(!hint)throw{code:'lunexia/mfa-unsupported-factor'};
 var attempts=0;
 function tryOnce(errorText){
  return mfaPrompt(errorText).then(function(code){
   if(!code)throw{code:'lunexia/mfa-cancelled'};
   var assertion=modApi.TotpMultiFactorGenerator.assertionForSignIn(hint.uid,code);
   return resolver.resolveSignIn(assertion).catch(function(err){
    attempts++;
    if(attempts>=5)throw{code:'auth/too-many-requests'};
    return tryOnce(L('Código incorreto ou expirado. Confira o autenticador e tente de novo.','Incorrect or expired code. Check your authenticator and try again.','Código incorrecto o vencido. Revisa el autenticador e inténtalo de nuevo.'));
   });
  });
 }
 return tryOnce('');
}
function withMfa(fn){
 return Promise.resolve().then(fn).catch(function(e){
  if(String(e&&e.code||'')==='auth/multi-factor-auth-required')return resolveMfaChallenge(e);
  throw e;
 });
}
function sha256Hex(text){
 if(window.crypto&&crypto.subtle&&crypto.subtle.digest){
  return crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)).then(function(buf){
   return Array.prototype.map.call(new Uint8Array(buf),function(x){return ('0'+x.toString(16)).slice(-2)}).join('');
  });
 }
 return Promise.resolve(hash(text));
}
function makeRecoveryCodes(){
 var alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',codes=[];
 for(var i=0;i<8;i++){var raw=new Uint8Array(12);crypto.getRandomValues(raw);var c='';for(var j=0;j<12;j++){if(j&&j%4===0)c+='-';c+=alphabet[raw[j]%alphabet.length]}codes.push(c)}
 return codes;
}
function saveRecoveryHashes(codes){
 if(!fbUser||!db)return Promise.resolve(false);
 return Promise.all(codes.map(function(c){return sha256Hex(fbUser.uid+':'+c.replace(/-/g,''))})).then(function(hashes){
  return userRef().collection('meta').doc('profile').set({mfaRecoveryHashes:hashes,mfaRecoveryAt:Date.now()},{merge:true}).then(function(){return true});
 }).catch(function(){return false});
}
function mfaEnrolledFactors(){
 return initModular().then(function(api){
  if(!api||!modAuth.currentUser)return null;
  try{return api.multiFactor(modAuth.currentUser).enrolledFactors||[]}catch(e){return[]}
 });
}
function loadQrLib(){
 if(window.qrcode)return Promise.resolve(true);
 return loadScript('qrcode-generator.js?v=186').then(function(){return !!window.qrcode}).catch(function(){return false});
}
function drawQr(el,uri){
 if(!el||!uri)return;
 loadQrLib().then(function(ok){
  if(!ok){el.textContent=L('Use a chave manual abaixo.','Use the manual key below.','Usa la clave manual abajo.');return}
  try{
   var qr=window.qrcode(0,'M');qr.addData(uri);qr.make();
   el.innerHTML=qr.createSvgTag({cellSize:5,margin:12,scalable:true});
   var svg=el.querySelector('svg');if(svg){svg.style.width='220px';svg.style.height='220px';svg.style.background='#fff';svg.style.borderRadius='12px'}
  }catch(e){el.textContent=L('Use a chave manual abaixo.','Use the manual key below.','Usa la clave manual abajo.')}
 });
}

function googleRedirect(p){
 try{sessionStorage.setItem('lunexia.googleRedirect','1')}catch(e){}
 pendingMsg=L('Redirecionando para entrar com Google…','Redirecting to sign in with Google…','Redirigiendo para entrar con Google…');
 pendingOk=true;renderPanels();
 if(modApi&&modAuth){
  try{sessionStorage.setItem('lunexia.mfaRedirect','1')}catch(e){}
  var mp=new modApi.GoogleAuthProvider();mp.setCustomParameters({prompt:'select_account'});
  return modApi.signInWithRedirect(modAuth,mp).then(function(){return null});
 }
 return auth.signInWithRedirect(p).then(function(){return null});
}
function signInGoogleRedirect(){
 if(androidShellVersion()>0&&androidShellVersion()<200)return Promise.reject({code:'lunexia/android-shell-old'});
 if(!ready||!auth)return initFirebase().then(function(ok){
  if(!ok)throw{code:'lunexia/cloud-unavailable'};
  return googleRedirect(googleProvider());
 });
 return googleRedirect(googleProvider());
}

/* Login Google nativo dentro do app Android v2.1+ (Credential Manager).
   O app abre o seletor de contas do Android e devolve um idToken; quem
   valida e cria a sessao e o Firebase aqui. Cancelar respeita a pessoa
   (sem forcar redirect); qualquer outra falha cai para o fluxo atual. */
function nativeBridge(){
 try{
  var b=window.LunexiaNative;
  if(b&&typeof b.signInGoogle==='function'&&typeof b.isAvailable==='function'&&b.isAvailable())return b;
 }catch(e){}
 return null;
}
function randomToken(){
 var a=new Uint8Array(24);
 if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(a);
 else for(var i=0;i<a.length;i++)a[i]=Math.floor(Math.random()*256);
 return Array.prototype.map.call(a,function(x){return ('0'+x.toString(16)).slice(-2)}).join('');
}
function nativeGoogleToken(bridge){
 return new Promise(function(resolve,reject){
  var requestId=randomToken(),nonce=randomToken(),done=false;
  var timer=setTimeout(function(){finish(null,{code:'lunexia/native-timeout'})},180000);
  function finish(token,err){
   if(done)return;done=true;clearTimeout(timer);
   window.removeEventListener('lunexia-native-google',onEvent);
   if(err)reject(err);else resolve(token);
  }
  function onEvent(ev){
   var d=ev&&ev.detail||{};
   if(d.requestId!==requestId)return;
   if(d.idToken)finish(String(d.idToken),null);
   else finish(null,{code:'lunexia/native-'+String(d.error||'error')});
  }
  window.addEventListener('lunexia-native-google',onEvent);
  try{bridge.signInGoogle(nonce,requestId)}
  catch(e){finish(null,{code:'lunexia/native-unavailable'})}
 });
}
function signInWithNativeToken(idToken){
 if(modApi&&modAuth){
  var mcred=modApi.GoogleAuthProvider.credential(idToken);
  var mcurrent=modAuth.currentUser;
  if(mcurrent){
   var mproviders=(mcurrent.providerData||[]).map(function(x){return x.providerId});
   if(mproviders.indexOf('google.com')<0){
    return withMfa(function(){return modApi.linkWithCredential(mcurrent,mcred)}).then(function(r){afterCloudLogin(r.user);location.reload();return r.user}).catch(function(e){
     var c=String(e&&e.code||'');
     if(c.indexOf('credential-already-in-use')>=0||c.indexOf('account-exists')>=0||c.indexOf('email-already')>=0)throw{code:'lunexia/google-account-exists'};
     throw e;
    });
   }
  }
  return withMfa(function(){return modApi.signInWithCredential(modAuth,mcred)}).then(function(r){
   if(r&&r.user){afterCloudLogin(r.user);location.reload();return r.user}return null;
  }).catch(function(e){
   if(String(e&&e.code||'').indexOf('account-exists-with-different-credential')>=0)throw{code:'lunexia/google-account-exists'};
   throw e;
  });
 }
 var cred=window.firebase.auth.GoogleAuthProvider.credential(idToken);
 var current=auth.currentUser;
 if(current){
  var providers=(current.providerData||[]).map(function(x){return x.providerId});
  if(providers.indexOf('google.com')<0){
   /* Ja logada com e-mail/senha: vincula o Google a MESMA conta,
      sem trocar de conta e sem perder projetos. */
   return current.linkWithCredential(cred).then(function(r){
    afterCloudLogin(r.user);return r.user;
   }).catch(function(e){
    var code=String(e&&e.code||'');
    if(code.indexOf('credential-already-in-use')>=0||code.indexOf('account-exists')>=0||code.indexOf('email-already')>=0){
     throw{code:'lunexia/google-account-exists'};
    }
    throw e;
   });
  }
 }
 return auth.signInWithCredential(cred).then(function(r){
  if(r&&r.user){afterCloudLogin(r.user);return r.user}return null;
 }).catch(function(e){
  var code=String(e&&e.code||'');
  if(code.indexOf('account-exists-with-different-credential')>=0){
   var email=e.email||'';
   var done=function(methods){throw{code:'lunexia/google-account-exists',methods:methods||[]}};
   if(email&&auth.fetchSignInMethodsForEmail){
    return auth.fetchSignInMethodsForEmail(email).then(done,function(){done([])});
   }
   done([]);
  }
  throw e;
 });
}
function nativeOrRedirect(p){
 var bridge=nativeBridge();
 if(!bridge)return googleRedirect(p);
 pendingMsg=L('Abrindo o seletor de contas do Google…','Opening the Google account picker…','Abriendo el selector de cuentas de Google…');
 pendingOk=true;renderPanels();
 return nativeGoogleToken(bridge).then(signInWithNativeToken).catch(function(e){
  var code=String(e&&e.code||'');
  /* Cancelou no seletor: respeita, sem empurrar redirect. */
  if(code==='lunexia/native-cancelled')throw{code:'lunexia/native-cancelled'};
  if(code==='lunexia/google-account-exists'||code==='lunexia/mfa-cancelled')throw e;
  if(code.indexOf('auth/')===0)throw e;
  /* Sem credencial Android configurada, sem conta no aparelho ou
     qualquer falha nativa: fluxo atual continua valendo. */
  return googleRedirect(p);
 });
}
function signInGoogle(){
 /* Shell Android antigo bloqueava o domínio do Firebase Auth: avisa claro. */
 if(androidShellVersion()>0&&androidShellVersion()<200){
  return Promise.reject({code:'lunexia/android-shell-old'});
 }
 if(!ready||!auth){
  /* Não abrir popup depois de espera assíncrona: o Android bloqueia porque
     o toque já "venceu". Prepara agora e pede um novo toque. */
  return initFirebase().then(function(ok){
   if(!ok)throw{code:'lunexia/cloud-unavailable'};
   throw{code:'lunexia/google-ready-retry'};
  });
 }
 var p=googleProvider();
 /* Dentro do app Android (WebView novo) redirect na mesma janela é o fluxo
    confiável; no Chrome/PWA, popup síncrono no toque evita perder estado. */
 if(isAndroidWebView())return nativeOrRedirect(p);
 if(modApi&&modAuth){
  var mp2=new modApi.GoogleAuthProvider();mp2.setCustomParameters({prompt:'select_account'});
  return withMfa(function(){return modApi.signInWithPopup(modAuth,mp2)}).then(function(r){
   if(r&&r.user){afterCloudLogin(r.user);location.reload();return r.user}return null;
  }).catch(function(e){
   var c2=String(e&&e.code||'');
   if(/popup-blocked|operation-not-supported|web-storage-unsupported|internal-error/.test(c2))return googleRedirect(p);
   throw e;
  });
 }
 return auth.signInWithPopup(p).then(function(r){
  if(r&&r.user){afterCloudLogin(r.user);return r.user}return null;
 }).catch(function(e){
  var code=String(e&&e.code||'');
  /* v138: internal-error (navegador embutido/cookies de terceiros) também
     cai para redirect uma vez, em vez de erro seco sem saída. Se o retorno
     falhar, a tela mostra o fallback "Abrir no Chrome" (sem loop). */
  if(/popup-blocked|operation-not-supported|web-storage-unsupported|internal-error/.test(code)){
   return googleRedirect(p);
  }
  throw e;
 });
}
function signInEmail(email,password,create,profile,opts){
 return initFirebase().then(function(ok){if(!ok)throw{code:'lunexia/cloud-unavailable'};
  return initModular();
 }).then(function(api){
  if(api&&modAuth){
   if(create){
    return api.createUserWithEmailAndPassword(modAuth,email,password).then(function(r){
     /* Verificacao de e-mail e requisito do MFA: envia ja no cadastro. */
     if(r.user&&!r.user.emailVerified)api.sendEmailVerification(r.user).catch(function(){});
     return r;
    });
   }
   return withMfa(function(){return api.signInWithEmailAndPassword(modAuth,email,password)});
  }
  return create?auth.createUserWithEmailAndPassword(email,password):auth.signInWithEmailAndPassword(email,password);
 }).then(function(r){
  if(profile&&profile.name&&r.user.updateProfile)r.user.updateProfile({displayName:String(profile.name).slice(0,120)}).catch(function(){});
  var linked=afterCloudLogin(r.user,profile,opts);r.user.localUser=linked;
  /* Sessao criada no SDK modular: recarrega para compat/Firestore verem. */
  if(modApi&&!(opts&&opts.noReload))location.reload();
  return r.user});
}
/* Cadastro/migração: cria se não existe; se já existe, entra com a mesma senha. */
function createOrSignInEmail(email,password,profile,opts){
 return signInEmail(email,password,true,profile,opts).catch(function(e){
  if(String(e&&e.code||'').indexOf('email-already')>=0)return signInEmail(email,password,false,profile,opts);
  throw e;});
}
function resetPassword(email){return initFirebase().then(function(ok){if(!ok)throw new Error('config');return auth.sendPasswordResetEmail(email)})}
function signOutCloud(){if(unsub){unsub();unsub=null}var jobs=[];if(auth)jobs.push(auth.signOut());if(modApi&&modAuth)jobs.push(modApi.signOut(modAuth));return Promise.all(jobs)}

function userRef(){return db.collection('users').doc(fbUser.uid)}
function fetchRemoteProject(doc){
 var d=doc.data()||{};
 if(d.deleted)return Promise.resolve({meta:d,payload:null});
 if(typeof d.payload==='string')return Promise.resolve({meta:d,payload:d.payload});
 return doc.ref.collection('chunks').orderBy('i').get().then(function(snap){
  var parts=[];snap.forEach(function(c){parts.push(String((c.data()||{}).data||''))});
  return{meta:d,payload:parts.join('')};
 });
}
function uploadProject(p,meta){
 var clean=cleanProject(p),payload=JSON.stringify(clean),h=hash(payload),bytes=payload.length;
 var known=meta.known[p.id]||{},rev=(Number(known.rev)||0)+1;
 var ref=userRef().collection('projects').doc(p.id);
 var parts=chunksOf(payload),batch=db.batch();
 var doc={schema:1,id:p.id,title:clean.title,type:clean.type,status:clean.status,updated:clean.updated,rev:rev,hash:h,bytes:bytes,deleted:false,deviceId:deviceId(),chunkCount:parts.length>1?parts.length:0,updatedAt:window.firebase.firestore.FieldValue.serverTimestamp()};
 if(parts.length===1)doc.payload=payload;
 batch.set(ref,doc);
 if(parts.length>1)parts.forEach(function(part,i){batch.set(ref.collection('chunks').doc(String(i).padStart(4,'0')),{i:i,rev:rev,hash:h,data:part})});
 return batch.commit().then(function(){meta.known[p.id]={hash:h,rev:rev,updated:clean.updated,deleted:false,bytes:bytes};return bytes});
}
function uploadTombstone(id,meta,remote){
 var known=meta.known[id]||{},rev=Math.max(Number(known.rev)||0,Number(remote&&remote.rev)||0)+1;
 var ref=userRef().collection('projects').doc(id);
 return ref.collection('chunks').get().then(function(snap){
  var batch=db.batch();snap.forEach(function(c){batch.delete(c.ref)});
  batch.set(ref,{schema:1,id:id,deleted:true,rev:rev,hash:'deleted-'+rev,bytes:0,deviceId:deviceId(),updated:Date.now(),updatedAt:window.firebase.firestore.FieldValue.serverTimestamp()});
  return batch.commit();
 }).then(function(){meta.known[id]={hash:'deleted-'+rev,rev:rev,deleted:true,updated:Date.now(),bytes:0}});
}
function uploadProfile(st,meta){
 var data=profileData(st),payload=JSON.stringify(data),h=hash(payload);
 if(meta.profileHash===h)return Promise.resolve(0);
 var rev=(Number(meta.profileRev)||0)+1;
 return userRef().collection('meta').doc('profile').set({schema:1,rev:rev,hash:h,payload:payload,deviceId:deviceId(),updatedAt:window.firebase.firestore.FieldValue.serverTimestamp()},{merge:true})
 .then(function(){meta.profileHash=h;meta.profileRev=rev;return payload.length});
}
function applyRemoteState(st,meta,remoteProfile){
 var dirty=false;try{dirty=!!(window.LunexiaDraftGuard&&window.LunexiaDraftGuard.isDirty&&window.LunexiaDraftGuard.isDirty())}catch(e){}
 if(dirty){meta.pendingApply=true;saveMeta(meta);setStatus('offline',L('Aguardando salvar o rascunho aberto para aplicar a nuvem.','Waiting for the open draft to be saved before applying cloud changes.','Esperando guardar el borrador abierto para aplicar la nube.'));return false}
 if(remoteProfile){
  try{var prof=JSON.parse(remoteProfile.payload||'{}');
   if(prof.settings)st.settings=Object.assign({},st.settings||{},prof.settings);
   if(prof.prefs)localStorage.setItem('lunexia.preferences.'+localId(),JSON.stringify(prof.prefs));
   if(prof.character)localStorage.setItem('lunexia.aiCharacter.'+localId(),JSON.stringify(prof.character));
   if(prof.lang)localStorage.setItem('lunexia.lang',String(prof.lang).slice(0,8));
   meta.profileHash=remoteProfile.hash;meta.profileRev=remoteProfile.rev;
  }catch(e){}
 }
 try{localStorage.setItem(stateKey(),JSON.stringify(st))}catch(e){}
 try{
  if(window.LunexiaDraftGuard&&window.LunexiaDraftGuard.applyExternal)window.LunexiaDraftGuard.applyExternal(st);
  else if(typeof state!=='undefined'){state.projects=st.projects;state.settings=st.settings;if(typeof renderAll==='function')renderAll()}
 }catch(e){}
 meta.pendingApply=false;return true;
}
function conflictCopy(st,p){
 var c=cleanProject(p);c.id='conflict-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 c.title=(c.title||'Projeto').slice(0,260)+L(' (conflito neste aparelho)',' (conflict on this device)',' (conflicto en este aparato)');
 c._explicitSaved=true;c.updated=Date.now();st.projects.unshift(c);return c;
}
function syncNow(forceMigration){
 if(syncing)return Promise.resolve(false);
 if(loadMeta().syncPaused&&!forceMigration)return Promise.resolve(false);
 if(!validConfig(config)||!fbUser||localId()==='guest')return Promise.resolve(false);
 if(!navigator.onLine){var m0=loadMeta();m0.queue=['sync'];saveMeta(m0);setStatus('offline');return Promise.resolve(false)}
 syncing=true;setStatus('syncing');
 var meta=loadMeta(),st=persistedState(),hadConflict=false,localOnly=[];
 var localById={};st.projects.forEach(function(p){if(p&&p.id)localById[p.id]=p});
 /* Migração: projetos locais antigos só sobem com confirmação da pessoa. */
 var hasLocal=st.projects.some(function(p){return p&&p.id&&!meta.known[p.id]});
 if(hasLocal&&!meta.migrationApproved&&!forceMigration){
  syncing=false;setStatus('local');
  return askMigration(st.projects.length).then(function(ok){
   if(!ok)return false;
   var m=loadMeta();m.migrationApproved=true;saveMeta(m);return syncNow(true);
  });
 }
 if(forceMigration)meta.migrationApproved=true;
 return Promise.all([
  userRef().collection('projects').get(),
  userRef().collection('meta').doc('profile').get()
 ]).then(function(res){
  var remoteDocs={};res[0].forEach(function(doc){remoteDocs[doc.id]=doc});
  var remoteProfile=res[1].exists?res[1].data():null;
  var chain=Promise.resolve(),totalBytes=0;
  /* Perfil: conflito guarda cópia local nos metadados e aplica o remoto. */
  var localProfile=profileData(st),localProfileHash=hash(JSON.stringify(localProfile));
  if(remoteProfile&&meta.profileHash&&remoteProfile.hash!==meta.profileHash&&localProfileHash!==meta.profileHash&&remoteProfile.hash!==localProfileHash){
   meta.profileConflict=localProfile;hadConflict=true;
  }
  var applyProfile=(remoteProfile&&remoteProfile.hash!==localProfileHash&&(remoteProfile.hash!==meta.profileHash||!meta.profileHash)&&!(localProfileHash!==meta.profileHash&&meta.profileHash&&remoteProfile.hash===meta.profileHash))?remoteProfile:null;
  if(!applyProfile)chain=chain.then(function(){return uploadProfile(st,meta)});
  /* Projetos remotos e locais, um a um (economiza cota e evita corrida). */
  var ids={};Object.keys(localById).forEach(function(id){ids[id]=1});Object.keys(remoteDocs).forEach(function(id){ids[id]=1});Object.keys(meta.known).forEach(function(id){ids[id]=1});
  Object.keys(ids).forEach(function(id){
   chain=chain.then(function(){
    var local=localById[id],known=meta.known[id],doc=remoteDocs[id];
    var localPayload=local&&eligible(local,meta)?JSON.stringify(cleanProject(local)):null;
    var localHash=localPayload?hash(localPayload):null;
    if(local&&localPayload&&localPayload.length>MAX_PROJECT){localOnly.push(id);return null}
    if(!doc){
     if(local&&localPayload){
      if(totalBytes+localPayload.length>quota){localOnly.push(id);return null}
      return uploadProject(local,meta).then(function(b){totalBytes+=b});
     }
     if(!local&&known&&!known.deleted)return uploadTombstone(id,meta,null);
     return null;
    }
    var remote=doc.data()||{};
    totalBytes+=Number(remote.bytes)||0;
    var localChanged=!!(localHash&&(!known||known.hash!==localHash));
    var remoteChanged=!known||known.hash!==remote.hash;
    if(remote.deleted){
     if(local&&localChanged&&known&&!known.deleted){conflictCopy(st,local);hadConflict=true}
     if(local){st.projects=st.projects.filter(function(p){return p.id!==id});delete localById[id]}
     meta.known[id]={hash:remote.hash,rev:remote.rev,deleted:true,updated:remote.updated,bytes:0};
     return null;
    }
    if(!local){
     if(known&&!known.deleted&&!remoteChanged)return uploadTombstone(id,meta,remote);
     return fetchRemoteProject(doc).then(function(r){
      try{var p=cleanProject(JSON.parse(r.payload));p._explicitSaved=true;st.projects.unshift(p);localById[id]=p;
       meta.known[id]={hash:remote.hash,rev:remote.rev,updated:remote.updated,deleted:false,bytes:remote.bytes||0};}catch(e){}
     });
    }
    if(!localPayload)return null; /* rascunho não salvo explicitamente não sobe */
    if(localHash===remote.hash){meta.known[id]={hash:remote.hash,rev:remote.rev,updated:remote.updated,deleted:false,bytes:remote.bytes||0};return null}
    if(localChanged&&remoteChanged){
     conflictCopy(st,local);hadConflict=true;
     return fetchRemoteProject(doc).then(function(r){
      try{var p=cleanProject(JSON.parse(r.payload));p._explicitSaved=true;
       st.projects=st.projects.map(function(x){return x.id===id?p:x});localById[id]=p;
       meta.known[id]={hash:remote.hash,rev:remote.rev,updated:remote.updated,deleted:false,bytes:remote.bytes||0};}catch(e){}
     });
    }
    if(remoteChanged&&!localChanged){
     return fetchRemoteProject(doc).then(function(r){
      try{var p=cleanProject(JSON.parse(r.payload));p._explicitSaved=true;
       st.projects=st.projects.map(function(x){return x.id===id?p:x});localById[id]=p;
       meta.known[id]={hash:remote.hash,rev:remote.rev,updated:remote.updated,deleted:false,bytes:remote.bytes||0};}catch(e){}
     });
    }
    if(localChanged){
     if(totalBytes+localPayload.length>quota){localOnly.push(id);return null}
     return uploadProject(local,meta).then(function(b){totalBytes+=b});
    }
    return null;
   });
  });
  return chain.then(function(){
   /* Cópias de conflito recém-criadas sobem na mesma rodada. */
   var extra=Promise.resolve();
   st.projects.forEach(function(p){
    if(p&&p.id&&String(p.id).indexOf('conflict-')===0&&!meta.known[p.id]){
     extra=extra.then(function(){return uploadProject(p,meta)});
    }
   });
   return extra;
  }).then(function(){
   meta.localOnly=localOnly;meta.queue=[];meta.lastSync=Date.now();meta.uid=fbUser.uid;meta.email=fbUser.email||'';
   saveMeta(meta);
   applyRemoteState(st,meta,applyProfile);saveMeta(meta);
   setStatus(hadConflict?'conflict':(localOnly.length?'localonly':'ok'));
   return true;
  });
 }).catch(function(e){
  var m=loadMeta();m.queue=['sync'];saveMeta(m);
  setStatus(navigator.onLine?'error':'offline',navigator.onLine?L('Tente de novo em instantes.','Try again shortly.','Inténtalo de nuevo en un momento.'):'');
  return false;
 }).then(function(r){syncing=false;return r});
}
function askMigration(count){
 return new Promise(function(resolve){
  var old=document.querySelector('.lx-cloud-migration');if(old)old.remove();
  var box=document.createElement('div');box.className='lx-cloud lx-cloud-migration';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.style.cssText='position:fixed;left:12px;right:12px;bottom:92px;z-index:100000;max-width:560px;margin:auto';
  box.innerHTML='<h3>☁️ '+esc(L('Enviar projetos deste aparelho para sua conta?','Send projects from this device to your account?','¿Enviar proyectos de este aparato a tu cuenta?'))+'</h3><p>'+
   esc(L('Encontramos '+count+' projeto(s) neste aparelho. Eles só sobem se você confirmar. Nada é apagado daqui.','We found '+count+' project(s) on this device. They only upload if you confirm. Nothing is deleted here.','Encontramos '+count+' proyecto(s) en este aparato. Solo suben si confirmas. Nada se borra aquí.'))+
   '</p><div class="lx-cloud-actions"><button type="button" class="primary" data-yes>'+esc(L('Enviar para minha conta','Send to my account','Enviar a mi cuenta'))+'</button><button type="button" data-no>'+esc(L('Agora não','Not now','Ahora no'))+'</button></div>';
  document.body.appendChild(box);
  box.querySelector('[data-yes]').onclick=function(){box.remove();resolve(true)};
  box.querySelector('[data-no]').onclick=function(){box.remove();resolve(false)};
 });
}
function schedule(ms){clearTimeout(timer);timer=setTimeout(function(){syncNow(false)},ms||1200)}

function friendlyError(e){
 var code=String(e&&e.code||'');
 if(code.indexOf('cloud-unavailable')>=0)return L('Não consegui carregar a nuvem agora. Confira a internet e toque de novo.','Could not load the cloud now. Check your connection and tap again.','No pude cargar la nube ahora. Revisa internet y toca de nuevo.');
 if(code.indexOf('popup-blocked')>=0)return L('A janela do Google foi bloqueada pelo navegador. Permita janelas pop-up para a Lunexia ou toque de novo para redirecionar.','The Google window was blocked by the browser. Allow pop-ups for Lunexia or tap again to redirect.','La ventana de Google fue bloqueada por el navegador. Permite ventanas emergentes para Lunexia o toca de nuevo para redirigir.');
 if(code.indexOf('cancelled-popup')>=0)return L('Entrada com Google cancelada. Toque de novo quando quiser.','Google sign-in cancelled. Tap again whenever you like.','Entrada con Google cancelada. Toca de nuevo cuando quieras.');
 if(code.indexOf('unauthorized-domain')>=0)return L('Este endereço ainda não foi liberado para login Google na nuvem. Avise o suporte da Lunexia.','This address is not yet allowed for Google cloud sign-in. Please tell Lunexia support.','Esta dirección aún no está liberada para entrar con Google en la nube. Avisa al soporte de Lunexia.');
 if(code.indexOf('popup-closed')>=0)return L('Janela do Google fechada antes de concluir.','Google window closed before finishing.','Ventana de Google cerrada antes de terminar.');
 if(code.indexOf('email-already')>=0)return L('Este e-mail já tem conta. Toque em Entrar.','This email already has an account. Tap Sign in.','Este correo ya tiene cuenta. Toca Entrar.');
 if(code.indexOf('wrong-password')>=0||code.indexOf('invalid-credential')>=0)return L('E-mail ou senha incorretos.','Incorrect email or password.','Correo o contraseña incorrectos.');
 if(code.indexOf('weak-password')>=0)return L('Senha fraca: use 8+ caracteres com maiúscula, minúscula, número e símbolo.','Weak password: use 8+ characters with upper, lower, number and symbol.','Contraseña débil: usa 8+ caracteres con mayúscula, minúscula, número y símbolo.');
 if(code.indexOf('requires-recent-login')>=0)return L('Por segurança, confirme sua senha/Google para continuar.','For safety, confirm your password/Google to continue.','Por seguridad, confirma tu contraseña/Google para continuar.');
 if(code.indexOf('android-shell-old')>=0)return L('Atualize o aplicativo Lunexia para entrar com Google dentro do app. Por enquanto, entre com e-mail/celular aqui ou abra a Lunexia no Chrome.','Update the Lunexia app to sign in with Google inside the app. For now, sign in with email/phone here or open Lunexia in Chrome.','Actualiza la aplicación Lunexia para entrar con Google dentro de la app. Por ahora, entra con correo/celular aquí o abre Lunexia en Chrome.');
 if(code.indexOf('native-cancelled')>=0)return L('Entrada com Google cancelada. Toque de novo quando quiser.','Google sign-in cancelled. Tap again whenever you like.','Entrada con Google cancelada. Toca de nuevo cuando quieras.');
 if(code.indexOf('google-account-exists')>=0)return L('Este e-mail já tem conta na Lunexia com outro jeito de entrar. Entre primeiro com seu e-mail e senha (ou celular) e depois vincule o Google, para não perder seus projetos.','This email already has a Lunexia account with another sign-in method. Sign in first with your email and password (or phone), then link Google so you do not lose your projects.','Este correo ya tiene cuenta en Lunexia con otro modo de entrar. Entra primero con tu correo y contraseña (o celular) y después vincula Google, para no perder tus proyectos.');
 if(code.indexOf('google-ready-retry')>=0)return L('Google preparado. Toque de novo em “Continuar com Google”.','Google is ready. Tap “Continue with Google” again.','Google preparado. Toca de nuevo “Continuar con Google”.');
 if(code.indexOf('missing-initial-state')>=0)return L('O navegador perdeu o retorno do Google (cookies/armazenamento bloqueados). Toque de novo; se repetir, abra a Lunexia no Chrome sem aba anônima.','The browser lost the Google return (blocked cookies/storage). Tap again; if it repeats, open Lunexia in Chrome without an incognito tab.','El navegador perdió el retorno de Google (cookies/almacenamiento bloqueados). Toca de nuevo; si se repite, abre Lunexia en Chrome sin pestaña incógnita.');
 if(code.indexOf('internal-error')>=0)return L('O Google recusou abrir dentro deste navegador/app. Use o botão “Abrir no Chrome” abaixo ou tente redirecionar aqui.','Google refused to open inside this browser/app. Use the “Open in Chrome” button below or try redirecting here.','Google se negó a abrir dentro de este navegador/app. Usa el botón “Abrir en Chrome” abajo o intenta redirigir aquí.');
 if(code.indexOf('operation-not-allowed')>=0)return L('Login com Google ainda não liberado na configuração da Lunexia. Avise o suporte.','Google sign-in is not enabled in Lunexia settings yet. Please tell support.','El acceso con Google aún no está liberado en la configuración de Lunexia. Avisa al soporte.');
 if(code.indexOf('invalid-api-key')>=0||code.indexOf('app-not-authorized')>=0||code.indexOf('invalid-credential')>=0&&false)return L('Configuração do Google da Lunexia precisa de ajuste. Avise o suporte.','Lunexia Google settings need adjustment. Please tell support.','La configuración de Google de Lunexia necesita ajuste. Avisa al soporte.');
 if(code.indexOf('mfa-cancelled')>=0)return L('Verificação em duas etapas cancelada. Toque de novo quando quiser.','Two-step verification cancelled. Tap again whenever you like.','Verificación en dos pasos cancelada. Toca de nuevo cuando quieras.');
 if(code.indexOf('multi-factor-auth-required')>=0)return L('Digite o código do seu aplicativo autenticador para concluir a entrada.','Enter your authenticator app code to finish signing in.','Escribe el código de tu aplicación autenticadora para terminar de entrar.');
 if(code.indexOf('invalid-verification-code')>=0||code.indexOf('invalid-multi-factor')>=0)return L('Código incorreto ou expirado. Confira o autenticador e tente de novo.','Incorrect or expired code. Check your authenticator and try again.','Código incorrecto o vencido. Revisa el autenticador e inténtalo de nuevo.');
 if(code.indexOf('unverified-email')>=0)return L('Confirme seu e-mail primeiro: enviamos um link de verificação. Depois volte aqui para ativar.','Verify your email first: we sent a verification link. Then come back here to enable it.','Confirma tu correo primero: enviamos un enlace de verificación. Después vuelve aquí para activarlo.');
 if(code.indexOf('second-factor-already-in-use')>=0)return L('Este autenticador já está cadastrado nesta conta.','This authenticator is already enrolled on this account.','Este autenticador ya está registrado en esta cuenta.');
 if(code.indexOf('maximum-second-factor')>=0)return L('Limite de autenticadores atingido nesta conta. Desative o atual antes de cadastrar outro.','Authenticator limit reached on this account. Disable the current one before adding another.','Límite de autenticadores alcanzado en esta cuenta. Desactiva el actual antes de registrar otro.');
 if(code.indexOf('mfa-unsupported')>=0)return L('O segundo fator desta conta não é por aplicativo autenticador. Fale com o suporte da Lunexia.','This account second factor is not an authenticator app. Please contact Lunexia support.','El segundo factor de esta cuenta no es por aplicación autenticadora. Habla con el soporte de Lunexia.');
 if(code.indexOf('operation-not-allowed')>=0&&pendingMsg.indexOf('MFA')>=0)return L('MFA ainda não liberado no projeto da Lunexia. Avise o suporte.','MFA is not enabled in the Lunexia project yet. Please tell support.','MFA aún no está liberado en el proyecto de Lunexia. Avisa al soporte.');
 if(code.indexOf('too-many-requests')>=0)return L('Muitas tentativas agora. Aguarde alguns minutos e tente de novo.','Too many attempts now. Wait a few minutes and try again.','Demasiados intentos ahora. Espera unos minutos e inténtalo de nuevo.');
 if(code.indexOf('network')>=0)return L('Sem internet agora. Tente de novo.','Offline now. Try again.','Sin internet ahora. Inténtalo de nuevo.');
 return L('Não consegui concluir agora. Tente de novo.','Could not finish now. Try again.','No pude terminar ahora. Inténtalo de nuevo.');
}
function deleteWord(){return L('APAGAR','DELETE','BORRAR')}
function strongConfirm(kind){
 var word=deleteWord();
 var text=kind==='account'
  ?L('Apagar minha conta inteira? Isso apaga a conta, os dados sincronizados e a cópia desta conta neste aparelho. Não dá para desfazer. Depois você pode criar outra conta. Digite '+word+' para confirmar:',
      'Delete my whole account? This deletes the account, synced data and this account’s copy on this device. It cannot be undone. You can create another account afterwards. Type '+word+' to confirm:',
      '¿Borrar mi cuenta entera? Esto borra la cuenta, los datos sincronizados y la copia de esta cuenta en este aparato. No se puede deshacer. Después puedes crear otra cuenta. Escribe '+word+' para confirmar:')
  :L('Apagar só a nuvem? Isso apaga os dados sincronizados, mas mantém sua conta e a cópia neste aparelho. A sincronização fica pausada até você tocar em Sincronizar agora. Digite '+word+' para confirmar:',
      'Delete only the cloud? This deletes synced data but keeps your account and the copy on this device. Sync stays paused until you tap Sync now. Type '+word+' to confirm:',
      '¿Borrar solo la nube? Esto borra los datos sincronizados, pero mantiene tu cuenta y la copia en este aparato. La sincronización queda pausada hasta tocar Sincronizar ahora. Escribe '+word+' para confirmar:');
 var typed=prompt(text,'');
 return typed!==null&&String(typed).trim().toUpperCase()===word;
}

/* --- Papéis admin v186: claim do servidor (chefe|gerente) + e-mail verificado + MFA.
   Nenhum e-mail admin no código público; quem concede/revoga é o servidor (custom claims). --- */
function adminAccess(claims,verified,mfaCount){
 var role=claims&&typeof claims.admin==='string'?claims.admin:'';
 if(role!=='chefe'&&role!=='gerente')return{role:'',allowed:false,missing:[]};
 var missing=[];
 if(!verified)missing.push('email');
 if(!mfaCount)missing.push('mfa');
 return{role:role,allowed:missing.length===0,missing:missing};
}
function refreshAdminStatus(){
 return initModular().then(function(api){
  if(!api||!modAuth.currentUser)return null;
  var user=modAuth.currentUser;
  return user.getIdTokenResult(false).then(function(r){
   var factors=[];try{factors=api.multiFactor(user).enrolledFactors||[]}catch(e){}
   return adminAccess(r&&r.claims,!!user.emailVerified,factors.length);
  });
 }).catch(function(){return null});
}
function adminPanelHtml(){
 if(!adminStatusCache||!adminStatusCache.role)return '';
 var a=adminStatusCache;
 var title=a.role==='chefe'
  ?L('👑 Área Admin Chefe','👑 Chief Admin area','👑 Área Admin Jefa')
  :L('🌙 Área Admin Gerente','🌙 Manager Admin area','🌙 Área Admin Gerente');
 var h='<div class="lx-cloud-danger"><p><strong>'+esc(title)+'</strong><br><small>';
 if(!a.allowed){
  h+=esc(L('Papel reconhecido, mas o acesso admin só abre com e-mail verificado e MFA ativo. Faltando: ','Role recognized, but admin access only opens with verified email and MFA on. Missing: ','Rol reconocido, pero el acceso admin solo abre con correo verificado y MFA activo. Falta: ')+
   a.missing.map(function(m){return m==='email'?L('verificar e-mail','verify email','verificar correo'):L('ativar MFA','enable MFA','activar MFA')}).join(' · ')+
   L('. Use o bloco Segurança acima e depois toque em conferir de novo.','. Use the Security block above, then tap check again.','. Usa el bloque Seguridad de arriba y luego toca revisar de nuevo.'))+'</small></p>';
 }else if(a.role==='chefe'){
  h+=esc(L('Poder total: conceder/revogar gerente, preços, auditoria e apagar. A gerente nunca apaga a chefe nem concede admin.','Full power: grant/revoke manager, pricing, audit and deletion. The manager never deletes the chief or grants admin.','Poder total: conceder/revocar gerente, precios, auditoría y borrar. La gerente nunca borra a la jefa ni concede admin.'))+'</small></p>';
  h+='<p class="lx-cloud-ok">✅ '+esc(L('Admin Chefe ativo (e-mail verificado + MFA).','Chief Admin active (verified email + MFA).','Admin Jefa activa (correo verificado + MFA).'))+'</p>';
 }else{
  h+=esc(L('Operação: suporte, publicar e testar. Sem apagar a chefe, sem mudar preço sozinha e sem conceder admin. Revogável pela chefe.','Operations: support, publishing and testing. Cannot delete the chief, change pricing alone or grant admin. Revocable by the chief.','Operación: soporte, publicar y probar. Sin borrar a la jefa, sin cambiar precios sola y sin conceder admin. Revocable por la jefa.'))+'</small></p>';
  h+='<p class="lx-cloud-ok">✅ '+esc(L('Admin Gerente ativo (e-mail verificado + MFA).','Manager Admin active (verified email + MFA).','Admin Gerente activa (correo verificado + MFA).'))+'</p>';
 }
 h+='<div class="lx-cloud-actions"><button type="button" data-admin-refresh>'+esc(L('Conferir papel de novo','Check role again','Revisar rol de nuevo'))+'</button></div>';
 return h+'</div>';
}

function mfaPanelHtml(){
 var h='<div class="lx-cloud-danger"><p><strong>🔐 '+esc(L('Segurança — verificação em duas etapas (MFA)','Security — two-step verification (MFA)','Seguridad — verificación en dos pasos (MFA)'))+'</strong><br><small>'+
  esc(L('Opcional. Com o MFA ativo, além da senha/Google, a entrada pede um código de 6 dígitos do seu aplicativo autenticador (Google Authenticator, Authy etc.). Sem SMS e sem custo.','Optional. With MFA on, sign-in also asks for a 6-digit code from your authenticator app (Google Authenticator, Authy etc.), besides password/Google. No SMS, no cost.','Opcional. Con MFA activo, además de la contraseña/Google, la entrada pide un código de 6 dígitos de tu aplicación autenticadora (Google Authenticator, Authy etc.). Sin SMS y sin costo.'))+'</small></p>';
 if(mfaRecoveryCodes){
  h+='<p><strong>'+esc(L('Guarde estes códigos de recuperação agora. Eles aparecem uma única vez:','Save these recovery codes now. They are shown only once:','Guarda estos códigos de recuperación ahora. Aparecen una única vez:'))+'</strong></p><p class="lx-mfa-codes">'+mfaRecoveryCodes.map(esc).join('<br>')+'</p><small>'+
   esc(L('Guardamos só a impressão digital (hash) deles, nunca os códigos. Se você perder o autenticador, um código ajuda o suporte a confirmar que é você e remover o MFA manualmente — ele não entra sozinho na conta.','We store only their fingerprint (hash), never the codes. If you lose your authenticator, a code helps support confirm it is you and remove MFA manually — it does not sign in by itself.','Guardamos solo su huella (hash), nunca los códigos. Si pierdes el autenticador, un código ayuda al soporte a confirmar que eres tú y quitar el MFA manualmente: no entra solo en la cuenta.'))+'</small>'+
   '<div class="lx-cloud-actions"><button type="button" class="primary" data-mfa-dismiss-codes>'+esc(L('Já guardei','I saved them','Ya los guardé'))+'</button></div>';
  return h+'</div>';
 }
 if(mfaSecret){
  h+='<p>'+esc(L('1) Escaneie o QR Code com o autenticador ou digite a chave manual. 2) Digite o código de 6 dígitos que aparecer.','1) Scan the QR code with your authenticator or type the manual key. 2) Enter the 6-digit code it shows.','1) Escanea el código QR con el autenticador o escribe la clave manual. 2) Escribe el código de 6 dígitos que aparezca.'))+'</p>'+
   '<div data-mfa-qr style="text-align:center"></div>'+
   '<p><small>'+esc(L('Chave manual (não compartilhe):','Manual key (do not share):','Clave manual (no la compartas):'))+'</small><br><strong class="lx-mfa-secret">'+esc(mfaSecret.secretKey||'')+'</strong></p>'+
   '<form data-mfa-enroll-form><label>'+esc(L('Código do autenticador','Authenticator code','Código del autenticador'))+'<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,9}" maxlength="9" required></label>'+
   '<div class="lx-cloud-actions"><button type="submit" class="primary">'+esc(L('Ativar MFA','Enable MFA','Activar MFA'))+'</button><button type="button" data-mfa-cancel-enroll>'+esc(L('Cancelar','Cancel','Cancelar'))+'</button></div></form>';
  return h+'</div>';
 }
 if(!mfaStatusCache){
  return h+'<p><small>'+esc(L('Conferindo o estado do MFA…','Checking MFA status…','Revisando el estado del MFA…'))+'</small></p></div>';
 }
 if(mfaStatusCache.unavailable){
  return h+'<p><small>'+esc(L('Não consegui carregar o módulo de segurança agora. Confira a internet e reabra as Configurações.','Could not load the security module now. Check your connection and reopen Settings.','No pude cargar el módulo de seguridad ahora. Revisa internet y reabre la Configuración.'))+'</small></p></div>';
 }
 var factors=mfaStatusCache.factors||[];
 var providers=(fbUser.providerData||[]).map(function(x){return x.providerId});
 var needsPassword=providers.indexOf('password')>=0;
 function reauthFields(actionLabel,attr){
  if(needsPassword)return '<form '+attr+'><label>'+esc(L('Confirme sua senha','Confirm your password','Confirma tu contraseña'))+'<input name="password" type="password" autocomplete="current-password" required></label><div class="lx-cloud-actions"><button type="submit" class="primary">'+esc(actionLabel)+'</button></div></form>';
  return '<div class="lx-cloud-actions"><button type="button" class="primary" '+attr+'-btn>'+esc(actionLabel)+'</button></div>';
 }
 if(factors.length){
  h+='<p class="lx-cloud-ok">✅ '+esc(L('MFA ativo nesta conta.','MFA is on for this account.','MFA activo en esta cuenta.'))+'</p>';
  h+=reauthFields(L('Desativar MFA','Disable MFA','Desactivar MFA'),'data-mfa-disable-form');
  h+='<div class="lx-cloud-actions"><button type="button" data-mfa-new-codes>'+esc(L('Gerar novos códigos de recuperação','Generate new recovery codes','Generar nuevos códigos de recuperación'))+'</button></div>';
 }else{
  if(!mfaStatusCache.verified){
   h+='<p><small>'+esc(L('Para ativar, primeiro confirme seu e-mail pelo link que enviamos.','To enable it, first verify your email using the link we sent.','Para activarlo, primero confirma tu correo con el enlace que enviamos.'))+'</small></p><div class="lx-cloud-actions"><button type="button" data-mfa-verify-email>'+esc(L('Enviar link de verificação','Send verification link','Enviar enlace de verificación'))+'</button></div>';
  }
  h+=reauthFields(L('Ativar MFA com autenticador','Enable MFA with authenticator','Activar MFA con autenticador'),'data-mfa-enable-form');
 }
 return h+'</div>';
}
function reauthModular(password){
 return initModular().then(function(api){
  if(!api||!modAuth.currentUser)throw{code:'lunexia/cloud-unavailable'};
  var user=modAuth.currentUser;
  var providers=(user.providerData||[]).map(function(x){return x.providerId});
  if(providers.indexOf('password')>=0){
   if(!password)throw{code:'auth/requires-recent-login'};
   var cred=api.EmailAuthProvider.credential(user.email,password);
   return withMfa(function(){return api.reauthenticateWithCredential(user,cred)});
  }
  if(providers.indexOf('google.com')>=0){
   var bridge=nativeBridge();
   if(bridge){
    return nativeGoogleToken(bridge).then(function(idToken){
     var cred2=api.GoogleAuthProvider.credential(idToken);
     return withMfa(function(){return api.reauthenticateWithCredential(user,cred2)});
    });
   }
   var p=new api.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account',login_hint:user.email||''});
   if(isAndroidWebView()){
    try{sessionStorage.setItem('lunexia.googleRedirect','1');sessionStorage.setItem('lunexia.mfaRedirect','1')}catch(e){}
    return api.reauthenticateWithRedirect(user,p);
   }
   return withMfa(function(){return api.reauthenticateWithPopup(user,p)});
  }
  return null;
 });
}

function panelHtml(){
 var meta=loadMeta(),used=0;Object.keys(meta.known).forEach(function(id){used+=Number(meta.known[id].bytes)||0});
 var lu=localUser();
 var h='<h3>☁️ '+esc(L('Sua conta','Your account','Tu cuenta'))+'</h3><p class="lx-cloud-status" role="status">'+esc(statusText())+'</p>';
 h+='<p>'+esc(L('Entrar ou criar conta já sincroniza automaticamente entre celular e computador. Rascunho só sincroniza depois de “Salvar rascunho”.','Signing in or creating an account already syncs automatically between phone and computer. Drafts sync only after “Save draft”.','Entrar o crear cuenta ya sincroniza automáticamente entre celular y computadora. El borrador sincroniza solo tras “Guardar borrador”.'))+'</p>';
 h+='<small>'+esc(L('Limite gratuito inicial: ','Free initial limit: ','Límite gratuito inicial: ')+fmtBytes(quota)+' · '+L('usado nesta conta: ','used in this account: ','usado en esta cuenta: ')+fmtBytes(used)+'. '+L('Arquivo pesado acima do limite fica só neste aparelho, com aviso.','Heavy files above the limit stay only on this device, with a notice.','Archivo pesado sobre el límite queda solo en este aparato, con aviso.'))+'</small>';
 if(fbUser){
  h+='<p>'+esc(fbUser.email||'')+'</p><div class="lx-cloud-actions"><button type="button" class="primary" data-cloud-sync>'+esc(L('Sincronizar agora','Sync now','Sincronizar ahora'))+'</button></div>';
  h+=mfaPanelHtml();
  h+=adminPanelHtml();
  h+='<div class="lx-cloud-danger"><p><strong>'+esc(L('Apagar só a nuvem','Delete only the cloud','Borrar solo la nube'))+'</strong><br><small>'+esc(L('Apaga os dados sincronizados. Sua conta e a cópia neste aparelho ficam.','Deletes synced data. Your account and the copy on this device stay.','Borra los datos sincronizados. Tu cuenta y la copia en este aparato quedan.'))+'</small></p>'+
     '<button type="button" data-cloud-delete>'+esc(L('Apagar só a nuvem','Delete only the cloud','Borrar solo la nube'))+'</button></div>';
  h+='<div class="lx-cloud-danger"><p><strong>'+esc(L('Apagar minha conta inteira','Delete my whole account','Borrar mi cuenta entera'))+'</strong><br><small>'+esc(L('Apaga conta, dados sincronizados e a cópia desta conta neste aparelho. Depois você pode criar outra conta.','Deletes the account, synced data and this account’s copy on this device. You can create another account afterwards.','Borra la cuenta, los datos sincronizados y la copia de esta cuenta en este aparato. Después puedes crear otra cuenta.'))+'</small></p>'+
     '<form data-cloud-delete-account hidden><label>'+esc(L('Confirme sua senha para apagar a conta','Confirm your password to delete the account','Confirma tu contraseña para borrar la cuenta'))+'<input name="password" type="password" autocomplete="current-password"></label>'+
     '<div class="lx-cloud-actions"><button type="submit" class="danger">'+esc(L('Confirmar e apagar minha conta','Confirm and delete my account','Confirmar y borrar mi cuenta'))+'</button></div></form>'+
     '<button type="button" class="danger" data-cloud-delete-account-btn>'+esc(L('Apagar minha conta inteira','Delete my whole account','Borrar mi cuenta entera'))+'</button></div>';
 }else if(lu){
  h+='<p><small>'+esc(L('Esta conta antiga ainda não está sincronizando neste aparelho. Saia e entre de novo com Google/e-mail para ativar automaticamente — seus projetos locais não são apagados.','This older account is not syncing on this device yet. Sign out and sign in again with Google/email to activate automatically — your local projects are not deleted.','Esta cuenta antigua aún no sincroniza en este aparato. Sal y entra de nuevo con Google/correo para activarla automáticamente: tus proyectos locales no se borran.'))+'</small></p>';
  h+='<div class="lx-cloud-danger"><p><strong>'+esc(L('Apagar minha conta inteira','Delete my whole account','Borrar mi cuenta entera'))+'</strong><br><small>'+esc(L('Apaga esta conta e a cópia dela neste aparelho. Depois você pode criar outra conta.','Deletes this account and its copy on this device. You can create another account afterwards.','Borra esta cuenta y su copia en este aparato. Después puedes crear otra cuenta.'))+'</small></p>'+
     '<button type="button" class="danger" data-local-delete-account>'+esc(L('Apagar minha conta inteira','Delete my whole account','Borrar mi cuenta entera'))+'</button></div>';
 }
 h+='<p class="lx-cloud-msg '+(pendingMsg?(pendingOk?'lx-cloud-ok':'lx-cloud-error'):'')+'" role="alert">'+esc(pendingMsg)+'</p>';
 return h;
}
function wirePanel(box){
 function msg(text,ok){pendingMsg=text;pendingOk=!!ok;var el=box.querySelector('.lx-cloud-msg');if(el){el.textContent=text;el.className='lx-cloud-msg '+(ok?'lx-cloud-ok':'lx-cloud-error')}}
 function busy(fn){return function(ev){if(ev)ev.preventDefault();
  box.querySelectorAll('button').forEach(function(b){b.disabled=true});
  msg(L('Aguarde um instante…','Just a moment…','Espera un momento…'),true);
  Promise.resolve().then(fn).then(function(){
   if(!pendingMsg||pendingMsg.indexOf('Aguarde')===0||pendingMsg.indexOf('Just a')===0||pendingMsg.indexOf('Espera')===0){pendingMsg='';pendingOk=false}
  }).catch(function(e){msg(friendlyError(e),false)}).then(function(){renderPanels()})}}
 var sync=box.querySelector('[data-cloud-sync]');
 if(sync)sync.addEventListener('click',busy(function(){
  var m=loadMeta();m.syncPaused=false;saveMeta(m);return syncNow(false).then(function(){msg(L('Sincronização concluída.','Sync complete.','Sincronización completa.'),true)});
 }));
 var del=box.querySelector('[data-cloud-delete]');
 if(del)del.addEventListener('click',function(){
  if(!strongConfirm('cloud'))return;
  busy(function(){return deleteCloudData().then(function(){msg(L('Nuvem apagada. Sua conta e a cópia neste aparelho ficaram.','Cloud deleted. Your account and the copy on this device stayed.','Nube borrada. Tu cuenta y la copia en este aparato quedaron.'),true)})})();
 });
 var delBtn=box.querySelector('[data-cloud-delete-account-btn]');
 var delForm=box.querySelector('[data-cloud-delete-account]');
 if(delBtn)delBtn.addEventListener('click',function(){
  if(!strongConfirm('account'))return;
  var providers=(fbUser.providerData||[]).map(function(p){return p.providerId});
  if(providers.indexOf('password')>=0&&delForm){delForm.hidden=false;delBtn.hidden=true;var inp=delForm.querySelector('input');if(inp)inp.focus();return}
  busy(function(){return deleteAccount('')})();
 });
 if(delForm)delForm.addEventListener('submit',busy(function(){
  return deleteAccount(delForm.password.value);
 }));

 /* --- MFA --- */
 if(fbUser&&!mfaStatusCache&&!mfaUiOpen){
  mfaEnrolledFactors().then(function(factors){
   if(factors===null)mfaStatusCache={unavailable:true};
   else mfaStatusCache={factors:factors,verified:!!(modAuth&&modAuth.currentUser&&modAuth.currentUser.emailVerified)};
   renderPanels(true);
  });
 }

 if(fbUser&&!adminStatusCache){
  adminStatusCache={role:'',allowed:false,missing:[],loading:true};
  refreshAdminStatus().then(function(a){adminStatusCache=a||{role:'',allowed:false,missing:[]};renderPanels(true)});
 }
 var adminRefresh=box.querySelector('[data-admin-refresh]');
 if(adminRefresh)adminRefresh.addEventListener('click',busy(function(){
  return refreshAdminStatus().then(function(a){adminStatusCache=a||{role:'',allowed:false,missing:[]};renderPanels(true);
   msg(adminStatusCache.role?L('Papel conferido: '+adminStatusCache.role+'.','Role checked: '+adminStatusCache.role+'.','Rol revisado: '+adminStatusCache.role+'.')
    :L('Nenhum papel admin nesta conta ainda.','No admin role on this account yet.','Ningún rol admin en esta cuenta aún.'),true)});
 }));
 var qrEl=box.querySelector('[data-mfa-qr]');if(qrEl&&mfaQrUri)drawQr(qrEl,mfaQrUri);
 function startEnroll(password){
  mfaUiOpen=true;
  return reauthModular(password).then(function(){
   return modAuth.currentUser.reload();
  }).then(function(){
   var user=modAuth.currentUser;
   if(!user.emailVerified){
    return modApi.sendEmailVerification(user).then(function(){throw{code:'auth/unverified-email'}});
   }
   return modApi.multiFactor(user).getSession();
  }).then(function(session){
   return modApi.TotpMultiFactorGenerator.generateSecret(session);
  }).then(function(secret){
   mfaSecret=secret;
   mfaQrUri=secret.generateQrCodeUrl(fbUser.email||'Lunexia','Lunexia');
   renderPanels(true);
   msg(L('Escaneie o QR Code e digite o código para ativar.','Scan the QR code and enter the code to enable.','Escanea el código QR y escribe el código para activar.'),true);
  }).catch(function(e){mfaUiOpen=false;mfaSecret=null;throw e});
 }
 var enableForm=box.querySelector('[data-mfa-enable-form]');
 if(enableForm)enableForm.addEventListener('submit',busy(function(){return startEnroll(enableForm.password.value)}));
 var enableBtn=box.querySelector('[data-mfa-enable-form-btn]');
 if(enableBtn)enableBtn.addEventListener('click',busy(function(){return startEnroll('')}));
 var verifyBtn=box.querySelector('[data-mfa-verify-email]');
 if(verifyBtn)verifyBtn.addEventListener('click',busy(function(){
  return initModular().then(function(api){
   if(!api||!modAuth.currentUser)throw{code:'lunexia/cloud-unavailable'};
   return api.sendEmailVerification(modAuth.currentUser);
  }).then(function(){msg(L('Link de verificação enviado para seu e-mail.','Verification link sent to your email.','Enlace de verificación enviado a tu correo.'),true)});
 }));
 var enrollForm=box.querySelector('[data-mfa-enroll-form]');
 if(enrollForm)enrollForm.addEventListener('submit',busy(function(){
  var code=String(enrollForm.code.value||'').replace(/\D/g,'');
  if(code.length!==6)throw{code:'auth/invalid-verification-code'};
  var assertion=modApi.TotpMultiFactorGenerator.assertionForEnrollment(mfaSecret,code);
  return modApi.multiFactor(modAuth.currentUser).enroll(assertion,L('Aplicativo autenticador','Authenticator app','Aplicación autenticadora')).then(function(){
   mfaSecret=null;mfaQrUri='';mfaStatusCache=null;
   mfaRecoveryCodes=makeRecoveryCodes();
   return saveRecoveryHashes(mfaRecoveryCodes);
  }).then(function(saved){
   renderPanels(true);
   msg(saved?L('MFA ativado! Guarde os códigos de recuperação.','MFA enabled! Save the recovery codes.','¡MFA activado! Guarda los códigos de recuperación.')
            :L('MFA ativado! Guarde os códigos; não consegui guardar o hash agora.','MFA enabled! Save the codes; I could not store the hash now.','¡MFA activado! Guarda los códigos; no pude guardar el hash ahora.'),true);
  });
 }));
 var cancelEnroll=box.querySelector('[data-mfa-cancel-enroll]');
 if(cancelEnroll)cancelEnroll.addEventListener('click',function(){mfaSecret=null;mfaQrUri='';mfaUiOpen=false;renderPanels(true)});
 var dismissCodes=box.querySelector('[data-mfa-dismiss-codes]');
 if(dismissCodes)dismissCodes.addEventListener('click',function(){mfaRecoveryCodes=null;mfaUiOpen=false;mfaStatusCache=null;renderPanels(true)});
 function disableMfa(password){
  return reauthModular(password).then(function(){
   var factors=modApi.multiFactor(modAuth.currentUser).enrolledFactors||[];
   var chain=Promise.resolve();
   factors.forEach(function(f){chain=chain.then(function(){return modApi.multiFactor(modAuth.currentUser).unenroll(f.uid)})});
   return chain;
  }).then(function(){
   mfaStatusCache=null;
   if(db&&fbUser)return userRef().collection('meta').doc('profile').set({mfaRecoveryHashes:[],mfaRecoveryAt:Date.now()},{merge:true}).catch(function(){});
  }).then(function(){renderPanels(true);msg(L('MFA desativado.','MFA disabled.','MFA desactivado.'),true)});
 }
 var disableForm=box.querySelector('[data-mfa-disable-form]');
 if(disableForm)disableForm.addEventListener('submit',busy(function(){
  if(!confirm(L('Desativar a verificação em duas etapas desta conta?','Disable two-step verification for this account?','¿Desactivar la verificación en dos pasos de esta cuenta?')))return null;
  return disableMfa(disableForm.password.value);
 }));
 var disableBtn=box.querySelector('[data-mfa-disable-form-btn]');
 if(disableBtn)disableBtn.addEventListener('click',busy(function(){
  if(!confirm(L('Desativar a verificação em duas etapas desta conta?','Disable two-step verification for this account?','¿Desactivar la verificación en dos pasos de esta cuenta?')))return null;
  return disableMfa('');
 }));
 var newCodes=box.querySelector('[data-mfa-new-codes]');
 if(newCodes)newCodes.addEventListener('click',busy(function(){
  var pw='';
  var providers=(fbUser.providerData||[]).map(function(x){return x.providerId});
  if(providers.indexOf('password')>=0){pw=prompt(L('Confirme sua senha para gerar novos códigos:','Confirm your password to generate new codes:','Confirma tu contraseña para generar nuevos códigos:'),'')||'';if(!pw)return null}
  mfaUiOpen=true;
  return reauthModular(pw).then(function(){
   mfaRecoveryCodes=makeRecoveryCodes();
   return saveRecoveryHashes(mfaRecoveryCodes);
  }).then(function(){renderPanels(true);msg(L('Novos códigos gerados. Os antigos deixaram de valer.','New codes generated. The old ones no longer work.','Nuevos códigos generados. Los antiguos ya no valen.'),true)})
  .catch(function(e){mfaUiOpen=false;throw e});
 }));

 var localDel=box.querySelector('[data-local-delete-account]');
 if(localDel)localDel.addEventListener('click',function(){
  if(!strongConfirm('account'))return;
  deleteLocalAccountData();location.reload();
 });
}
function renderPanels(force){
 if(mfaUiOpen&&!force&&document.querySelector('[data-lx-cloud-panel]'))return;
 document.querySelectorAll('[data-lx-cloud-panel]').forEach(function(box){box.innerHTML=panelHtml();wirePanel(box)});
}
function injectPanels(){
 /* v132: nada na entrada/criar/login/recuperar. Só Configurações → Conta/Privacidade. */
 document.querySelectorAll('.lx-gate [data-lx-cloud-panel], #lxGate [data-lx-cloud-panel], .lx-local-divider').forEach(function(el){el.remove()});
 document.querySelectorAll('[data-lx-settings-panel="privacy"],[data-lx-settings-panel="account"]').forEach(function(host){
  if(!host.querySelector('[data-lx-cloud-panel]')){
   var p=document.createElement('section');p.className='lx-cloud';p.dataset.lxCloudPanel='1';
   host.appendChild(p);
  }
 });
 renderPanels();
}
function deleteCloudData(){
 if(!fbUser)return Promise.resolve(false);
 return userRef().collection('projects').get().then(function(snap){
  var chain=Promise.resolve();
  snap.forEach(function(doc){chain=chain.then(function(){return doc.ref.collection('chunks').get().then(function(cs){
   var b=db.batch();cs.forEach(function(c){b.delete(c.ref)});b.delete(doc.ref);return b.commit()})})});
  return chain;
 }).then(function(){return userRef().collection('meta').doc('profile').delete()})
 .then(function(){var m=loadMeta();m.known={};m.profileHash=null;m.profileRev=0;m.migrationApproved=false;m.queue=[];m.localOnly=[];m.syncPaused=true;saveMeta(m);setStatus('local');return true});
}
function deleteLocalAccountData(){
 var lu=localUser(),id=lu?String(lu.id):localId();
 try{
  var store=JSON.parse(localStorage.getItem('lunexia.auth.v1')||'{"users":[],"session":null}');
  store.users=(store.users||[]).filter(function(u){return String(u.id)!==id});
  if(store.session&&String(store.session.userId)===id)store.session=null;
  localStorage.setItem('lunexia.auth.v1',JSON.stringify(store));
 }catch(e){}
 ['lunexia.v2.u.'+id,'lunexia.cloud.v1.'+id,'lunexia.preferences.'+id,'lunexia.aiCharacter.'+id,
  'lunexia.lang.u.'+id,'lunexia.home.collapsed.'+id,'lunexia.support.tickets.'+id,'lunexia.lunia.prefs.'+id
 ].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
 try{sessionStorage.removeItem('lunexia.creatorUnlocked.v1')}catch(e){}
 return true;
}
function reauthenticate(password){
 if(!fbUser)return Promise.resolve(false);
 if(modApi&&modAuth&&modAuth.currentUser&&modAuth.currentUser.uid===fbUser.uid)return reauthModular(password);
 var providers=(fbUser.providerData||[]).map(function(p){return p.providerId});
 if(providers.indexOf('password')>=0){
  if(!password)throw{code:'auth/requires-recent-login'};
  var cred=window.firebase.auth.EmailAuthProvider.credential(fbUser.email,password);
  return fbUser.reauthenticateWithCredential(cred);
 }
 if(providers.indexOf('google.com')>=0){
  var p=new window.firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account',login_hint:fbUser.email||''});
  if(isAndroidWebView()){try{sessionStorage.setItem('lunexia.googleRedirect','1')}catch(e){}return fbUser.reauthenticateWithRedirect(p)}
  return fbUser.reauthenticateWithPopup(p).catch(function(e){
   var code=String(e&&e.code||'');
   if(code.indexOf('popup-blocked')>=0||code.indexOf('operation-not-supported')>=0)return fbUser.reauthenticateWithRedirect(p);
   throw e;});
 }
 return Promise.resolve(true);
}
function deleteAccount(password){
 if(!fbUser){deleteLocalAccountData();location.reload();return Promise.resolve(true)}
 var user=fbUser;
 return reauthenticate(password)
  .then(function(){return deleteCloudData()})
  .then(function(){
   if(modApi&&modAuth&&modAuth.currentUser&&modAuth.currentUser.uid===user.uid)return modApi.deleteUser(modAuth.currentUser);
   return user.delete();
  })
  .then(function(){fbUser=null;deleteLocalAccountData();location.reload();return true});
}
function observe(){
 var lastHash='';
 setInterval(function(){
  injectPanels();
  if(!fbUser||syncing)return;
  var st=persistedState(),h=hash(JSON.stringify(st.projects.map(function(p){return[p.id,p.updated,p.status,p._explicitSaved]}))+JSON.stringify(st.settings||{}));
  var meta=loadMeta();
  if(h!==lastHash){lastHash=h;if(meta.migrationApproved)schedule(1500)}
  if(meta.queue.length&&navigator.onLine)schedule(500);
 },2500);
 window.addEventListener('online',function(){schedule(500)});
 window.addEventListener('offline',function(){setStatus('offline')});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)schedule(500)});
}
function boot(){
 injectPanels();observe();
 if(validConfig(config))initFirebase();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.LunexiaCloud={
 version:'186',configured:function(){return validConfig(config)},user:function(){return fbUser?{uid:fbUser.uid,email:fbUser.email||''}:null},
 status:function(){return{status:lastStatus,error:lastError,configured:validConfig(config),signedIn:!!fbUser,quota:quota}},
 signInGoogle:signInGoogle,signInGoogleRedirect:signInGoogleRedirect,signInEmail:signInEmail,createOrSignInEmail:createOrSignInEmail,resetPassword:resetPassword,signOut:signOutCloud,friendlyError:friendlyError,deleteAccount:deleteAccount,
 syncNow:syncNow,deleteCloudData:deleteCloudData,renderPanels:renderPanels,mfaStatus:function(){return mfaStatusCache},adminStatus:function(){return adminStatusCache},initModular:initModular,
 _test:{validConfig:validConfig,friendlyError:friendlyError,makeRecoveryCodes:makeRecoveryCodes,sha256Hex:sha256Hex,mfaPanelHtml:mfaPanelHtml,adminAccess:adminAccess,adminPanelHtml:adminPanelHtml,androidShellVersion:androidShellVersion,isAndroidWebView:isAndroidWebView,stripSecrets:stripSecrets,cleanProject:cleanProject,eligible:eligible,chunksOf:chunksOf,hash:hash,conflictCopy:conflictCopy}
};
})();
