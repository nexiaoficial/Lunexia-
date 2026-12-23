/* Lunexia v138 · LX129-AA-8M4Q2 · Criadora: Amanda Ashiley · Todos os direitos reservados. */
/* Lunexia — abertura e autenticação (site estático, sem servidor).
   Contas locais por e-mail/celular com senha em hash PBKDF2 (WebCrypto) + salt,
   login com Google via Google Identity Services (Client ID em config.js),
   documentos separados por conta no armazenamento local do navegador. */
(function(){
'use strict';
var AUTH_KEY='lunexia.auth.v1', LEGACY_KEY='lunexia.v2';
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function loadStore(){
  var raw=lsGet(AUTH_KEY);
  if(!raw)return{users:[],session:null};
  try{var s=JSON.parse(raw);
    if(s&&Array.isArray(s.users))return{users:s.users.filter(function(u){return u&&typeof u==='object'&&typeof u.id==='string'}).slice(0,50),session:(s.session&&typeof s.session==='object')?s.session:null};
  }catch(e){}
  try{var qk='lunexia.quarantine.auth.'+Date.now();if(!lsGet(qk))lsSet(qk,raw);}catch(e){}
  return{users:[],session:null};
}
var SESSION_IDLE_MS=4*60*60*1000,SESSION_MAX_MS=30*24*60*60*1000;
function sec(){return window.LunexiaSecurity||null}
function secLog(code){var s=sec();if(s&&s.log)s.log(code)}
function sessionState(){
  var ses=store.session;if(!ses)return'none';
  var now=Date.now(),at=Number(ses.at)||now;
  if(now>(Number(ses.expiresAt)||at+SESSION_MAX_MS))return'expired';
  if(now-(Number(ses.lastActivity)||at)>SESSION_IDLE_MS)return'idle';
  return'ok';
}
function clearSession(){store.session=null;saveStore(store);
  try{sessionStorage.removeItem('lunexia.creatorUnlocked.v1')}catch(e){}}
var activityTimer=null,lastActivityWrite=0;
function touchActivity(){
  if(!store.session)return;var now=Date.now();
  if(now-lastActivityWrite<60000)return;
  lastActivityWrite=now;store.session.lastActivity=now;saveStore(store);
}
function watchSession(){
  if(activityTimer)return;
  ['pointerdown','keydown','touchstart'].forEach(function(ev){document.addEventListener(ev,touchActivity,{passive:true});});
  activityTimer=setInterval(function(){
    var st=sessionState();
    if(st==='expired'||st==='idle'){
      secLog(st==='idle'?'session_idle':'session_expired');clearSession();
      try{sessionStorage.setItem('lunexia.gateNotice',st)}catch(e){}
      location.reload();
    }
  },60000);
}
function saveStore(s){lsSet(AUTH_KEY,JSON.stringify(s))}
var store=loadStore();
(function(){var st=sessionState();
  if(st==='expired'||st==='idle'){secLog(st==='idle'?'session_idle':'session_expired');clearSession();
    try{sessionStorage.setItem('lunexia.gateNotice',st)}catch(e){}}})();
function currentUser(){if(!store.session||store.session.guest)return null;return store.users.find(function(u){return u.id===store.session.userId})||null}
function stateKeyFor(user){return user?LEGACY_KEY+'.u.'+user.id:LEGACY_KEY}
/* Define a chave de documentos ANTES do script principal do app carregar o estado. */
window.LUNEXIA_STATE_KEY=stateKeyFor(currentUser());
window.LUNEXIA_USER=currentUser();
function cloudApi(){return (window.LunexiaCloud&&window.LunexiaCloud.configured&&window.LunexiaCloud.configured())?window.LunexiaCloud:null}
function cloudErr(e){var c=cloudApi();return c&&c.friendlyError?c.friendlyError(e):t().err.googleFail}
function logoutAndReload(switching){
  var done=function(){clearSession();if(switching){try{sessionStorage.setItem('lunexia.gateView','login')}catch(e){}}location.reload()};
  var c=window.LunexiaCloud;
  if(c&&c.signOut){var p;try{p=c.signOut()}catch(e){}if(p&&p.then){p.then(done,done);setTimeout(done,2500);return}}
  done();
}
try{document.documentElement.classList.add('lx-gated')}catch(e){}

/* ---------------- i18n ---------------- */
var L={
pt:{welcome:'Bem-vinda à Lunexia',welcomeBack:'Que bom te ver de novo',tag:'Uma ideia, uma plataforma. Entre para guardar seus documentos e continuar de onde parou.',create:'Criar conta',login:'Entrar',google:'Continuar com Google',phoneLogin:'Entrar com celular',guest:'Explorar como visitante',guestNote:'Visitante não salva na conta: os projetos ficam só neste navegador e podem se perder.',name:'Seu nome',email:'E-mail',phone:'Número de celular',password:'Senha',confirm:'Confirmar senha',show:'Mostrar senha',hide:'Ocultar senha',haveAccount:'Já tenho conta',noAccount:'Ainda não tenho conta',forgot:'Esqueci minha senha',back:'Voltar',enter:'Entrar na Lunexia',switchAccount:'Trocar de conta',logout:'Sair da conta',account:'Minha conta',signedAs:'Você está usando a Lunexia como',guestUser:'Visitante',createTitle:'Criar sua conta',loginTitle:'Entrar na sua conta',byEmail:'E-mail',byPhone:'Celular',strength:'Força da senha',pwHint:'8+ caracteres · maiúscula e minúscula · número · símbolo',pwItems:{min:'8+ caracteres',upper:'maiúscula',lower:'minúscula',digit:'número',special:'símbolo'},pwFix:'Evite espaços, sequências óbvias, repetições e seus dados pessoais.',weak:'Fraca',medium:'Média',strong:'Forte',
rules:{min:'Mínimo de 8 caracteres',max:'Máximo de 64 caracteres',upper:'Pelo menos 1 letra maiúscula (A-Z)',lower:'Pelo menos 1 letra minúscula (a-z)',digit:'Pelo menos 1 número (0-9)',special:'Pelo menos 1 caractere especial (! @ # $ % ^ & * _ - + = ?)',nospace:'Sem espaços',notIdentity:'Diferente do e-mail, do celular e do seu nome',nosequence:'Sem sequências óbvias (123456, abcdef, qwerty)',norepeat:'Sem caracteres repetidos em sequência (aaa, 111)'},
err:{requiredId:'Digite seu e-mail ou celular para entrar.',requiredPw:'Digite sua senha para entrar.',requiredCode:'Digite o código de recuperação guardado no cadastro.',name:'Digite seu nome.',email:'Digite um e-mail válido, como voce@email.com.',phone:'Digite um celular válido com DDD, como (11) 98765-4321.',exists:'Já existe uma conta com esse e-mail ou celular. Tente entrar.',notfound:'Não encontramos uma conta com esses dados neste aparelho. Confira ou crie uma conta.',notfoundPhone:'Não encontramos uma conta com esse celular neste aparelho. Confira o número, entre com o e-mail usado no cadastro ou crie uma conta.',notfoundEmail:'Não encontramos uma conta com esse e-mail neste aparelho. Confira o e-mail ou crie uma conta.',wrong:'Senha incorreta. Confira a senha e tente de novo.',wrongId:'E-mail ou senha incorretos. Confira os dados e tente de novo.',confirm:'As senhas não são iguais. Digite a mesma senha nos dois campos.',password:'A senha ainda não cumpre todas as regras abaixo.',googleMissing:'O login com Google ainda não foi configurado neste site. Falta a Amanda colar o Client ID gratuito do Google no arquivo config.js (passo a passo no relatório). Por enquanto, crie uma conta com e-mail ou celular.',googleFail:'Não foi possível entrar com o Google agora. Tente de novo ou use e-mail/celular.',recovery:'Código de recuperação incorreto. Confira o código que você guardou no cadastro.',locked:'Muitas tentativas. Por segurança, aguarde {s} segundos e tente de novo.',unlocked:'Pode tentar de novo agora.',crypto:'Este navegador não oferece a proteção necessária para guardar a senha com segurança. Use o endereço oficial em um navegador atualizado.',sessionExpired:'Sua sessão expirou por segurança. Entre de novo para continuar — seus projetos continuam neste aparelho.',sessionIdle:'Você ficou um tempo sem usar a Lunexia, então bloqueamos a sessão por segurança. Entre de novo — seus projetos continuam neste aparelho.'},
recoveryTitle:'Guarde seu código de recuperação',recoveryText:'Guarde este código: ele recupera contas antigas só neste aparelho. Contas novas recuperam pelo link enviado ao e-mail. Guarde em um lugar seguro:',recoveryOk:'Guardei, entrar na Lunexia',forgotTitle:'Recuperar senha',forgotText:'Informe seu e-mail para receber o link de recuperação. Conta antiga só neste aparelho: use o celular/e-mail cadastrado e o código guardado.',recoveryCode:'Código de recuperação',newPassword:'Nova senha',reset:'Trocar a senha e entrar',localNote:'Sua conta sincroniza automaticamente entre celular e computador. Rascunho só sincroniza depois de “Salvar rascunho”.',googleNote:'O login com Google usa a tela original do Google e não segue as regras de senha da Lunexia.',recoveryContact:'Contato de recuperação',recoveryContactHelp:'Informe também o outro contato: assim você recupera a senha usando seu e-mail ou seu celular cadastrado.',recoveryContactSaved:'Contato de recuperação salvo.',saveRecoveryContact:'Salvar contato de recuperação',orbit:'Documentos · Planilhas · Apresentações · Vídeos · Fotos'},
en:{welcome:'Welcome to Lunexia',welcomeBack:'Good to see you again',tag:'One idea, one platform. Sign in to keep your documents and pick up where you left off.',create:'Create account',login:'Sign in',google:'Continue with Google',phoneLogin:'Sign in with phone',guest:'Explore as guest',guestNote:'Guests do not save to an account: projects stay only in this browser and may be lost.',name:'Your name',email:'Email',phone:'Mobile number',password:'Password',confirm:'Confirm password',show:'Show password',hide:'Hide password',haveAccount:'I already have an account',noAccount:'I do not have an account yet',forgot:'Forgot my password',back:'Back',enter:'Enter Lunexia',switchAccount:'Switch account',logout:'Sign out',account:'My account',signedAs:'You are using Lunexia as',guestUser:'Guest',createTitle:'Create your account',loginTitle:'Sign in to your account',byEmail:'Email',byPhone:'Phone',strength:'Password strength',pwHint:'8+ characters · upper and lowercase · number · symbol',pwItems:{min:'8+ characters',upper:'uppercase',lower:'lowercase',digit:'number',special:'symbol'},pwFix:'Avoid spaces, obvious sequences, repeats and your personal data.',weak:'Weak',medium:'Medium',strong:'Strong',
rules:{min:'At least 8 characters',max:'At most 64 characters',upper:'At least 1 uppercase letter (A-Z)',lower:'At least 1 lowercase letter (a-z)',digit:'At least 1 number (0-9)',special:'At least 1 special character (! @ # $ % ^ & * _ - + = ?)',nospace:'No spaces',notIdentity:'Different from your email, phone and name',nosequence:'No obvious sequences (123456, abcdef, qwerty)',norepeat:'No repeated characters in a row (aaa, 111)'},
err:{requiredId:'Type your email or phone to sign in.',requiredPw:'Type your password to sign in.',requiredCode:'Type the recovery code you saved at sign-up.',name:'Type your name.',email:'Type a valid email, like you@email.com.',phone:'Type a valid mobile number with area code.',exists:'An account with this email or phone already exists. Try signing in.',notfound:'We could not find an account with those details on this device. Check them or create an account.',notfoundPhone:'We could not find an account with this phone number on this device. Check the number, sign in with the email used at sign-up, or create an account.',notfoundEmail:'We could not find an account with this email on this device. Check the email or create an account.',wrong:'Incorrect password. Check your password and try again.',wrongId:'Incorrect email or password. Check your details and try again.',confirm:'Passwords do not match. Type the same password in both fields.',password:'The password does not meet all the rules below yet.',googleMissing:'Google sign-in is not configured on this site yet. The free Google Client ID still needs to be pasted into config.js (steps in the report). For now, create an account with email or phone.',googleFail:'Could not sign in with Google right now. Try again or use email/phone.',recovery:'Incorrect recovery code. Check the code you saved at sign-up.',locked:'Too many attempts. For safety, wait {s} seconds and try again.',unlocked:'You can try again now.',crypto:'This browser does not offer the protection needed to store your password safely. Use the official address in an up-to-date browser.',sessionExpired:'Your session expired for safety. Sign in again to continue — your projects remain on this device.',sessionIdle:'You were away for a while, so we locked the session for safety. Sign in again — your projects remain on this device.'},
recoveryTitle:'Save your recovery code',recoveryText:'Save this code: it recovers older device-only accounts. New accounts recover through the link sent to email. Keep it somewhere safe:',recoveryOk:'Saved, enter Lunexia',forgotTitle:'Recover password',forgotText:'Enter your email to receive a recovery link. Older device-only account: use the registered phone/email and saved code.',recoveryCode:'Recovery code',newPassword:'New password',reset:'Change password and sign in',localNote:'Your account syncs automatically between phone and computer. Drafts sync only after “Save draft”.',googleNote:'Google sign-in uses Google\u2019s own screen and does not follow Lunexia password rules.',recoveryContact:'Recovery contact',recoveryContactHelp:'Also enter the other contact, so you can recover your password using your registered email or mobile number.',recoveryContactSaved:'Recovery contact saved.',saveRecoveryContact:'Save recovery contact',orbit:'Documents · Spreadsheets · Presentations · Videos · Photos'},
es:{welcome:'Bienvenida a Lunexia',welcomeBack:'Qué bueno verte de nuevo',tag:'Una idea, una plataforma. Entra para guardar tus documentos y seguir donde quedaste.',create:'Crear cuenta',login:'Entrar',google:'Continuar con Google',phoneLogin:'Entrar con celular',guest:'Explorar como visitante',guestNote:'El visitante no guarda en una cuenta: los proyectos quedan solo en este navegador y pueden perderse.',name:'Tu nombre',email:'Correo electrónico',phone:'Número de celular',password:'Contraseña',confirm:'Confirmar contraseña',show:'Mostrar contraseña',hide:'Ocultar contraseña',haveAccount:'Ya tengo cuenta',noAccount:'Todavía no tengo cuenta',forgot:'Olvidé mi contraseña',back:'Volver',enter:'Entrar a Lunexia',switchAccount:'Cambiar de cuenta',logout:'Salir de la cuenta',account:'Mi cuenta',signedAs:'Estás usando Lunexia como',guestUser:'Visitante',createTitle:'Crea tu cuenta',loginTitle:'Entra a tu cuenta',byEmail:'Correo',byPhone:'Celular',strength:'Fuerza de la contraseña',pwHint:'8+ caracteres · mayúscula y minúscula · número · símbolo',pwItems:{min:'8+ caracteres',upper:'mayúscula',lower:'minúscula',digit:'número',special:'símbolo'},pwFix:'Evita espacios, secuencias obvias, repeticiones y tus datos personales.',weak:'Débil',medium:'Media',strong:'Fuerte',
rules:{min:'Mínimo de 8 caracteres',max:'Máximo de 64 caracteres',upper:'Al menos 1 letra mayúscula (A-Z)',lower:'Al menos 1 letra minúscula (a-z)',digit:'Al menos 1 número (0-9)',special:'Al menos 1 carácter especial (! @ # $ % ^ & * _ - + = ?)',nospace:'Sin espacios',notIdentity:'Distinta del correo, el celular y tu nombre',nosequence:'Sin secuencias obvias (123456, abcdef, qwerty)',norepeat:'Sin caracteres repetidos en secuencia (aaa, 111)'},
err:{requiredId:'Escribe tu correo o celular para entrar.',requiredPw:'Escribe tu contraseña para entrar.',requiredCode:'Escribe el código de recuperación guardado al registrarte.',name:'Escribe tu nombre.',email:'Escribe un correo válido, como tu@email.com.',phone:'Escribe un celular válido con código de área.',exists:'Ya existe una cuenta con ese correo o celular. Intenta entrar.',notfound:'No encontramos una cuenta con esos datos en este aparato. Revísalos o crea una cuenta.',notfoundPhone:'No encontramos una cuenta con ese celular en este aparato. Revisa el número, entra con el correo usado en el registro o crea una cuenta.',notfoundEmail:'No encontramos una cuenta con ese correo en este aparato. Revisa el correo o crea una cuenta.',wrong:'Contraseña incorrecta. Revisa la contraseña e inténtalo de nuevo.',wrongId:'Correo o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.',confirm:'Las contraseñas no coinciden. Escribe la misma en ambos campos.',password:'La contraseña aún no cumple todas las reglas de abajo.',googleMissing:'El acceso con Google aún no está configurado en este sitio. Falta pegar el Client ID gratuito de Google en config.js (pasos en el informe). Por ahora, crea una cuenta con correo o celular.',googleFail:'No fue posible entrar con Google ahora. Inténtalo de nuevo o usa correo/celular.',recovery:'Código de recuperación incorrecto. Revisa el código que guardaste al registrarte.',locked:'Demasiados intentos. Por seguridad, espera {s} segundos e inténtalo de nuevo.',unlocked:'Ya puedes intentarlo de nuevo.',crypto:'Este navegador no ofrece la protección necesaria para guardar tu contraseña con seguridad. Usa la dirección oficial en un navegador actualizado.',sessionExpired:'Tu sesión expiró por seguridad. Entra de nuevo para continuar: tus proyectos siguen en este aparato.',sessionIdle:'Estuviste un tiempo sin usar Lunexia, así que bloqueamos la sesión por seguridad. Entra de nuevo: tus proyectos siguen en este aparato.'},
recoveryTitle:'Guarda tu código de recuperación',recoveryText:'Guarda este código: recupera cuentas antiguas solo en este aparato. Las cuentas nuevas se recuperan con el enlace enviado al correo. Guárdalo en un lugar seguro:',recoveryOk:'Guardado, entrar a Lunexia',forgotTitle:'Recuperar contraseña',forgotText:'Informa tu correo para recibir el enlace de recuperación. Cuenta antigua solo en este aparato: usa el celular/correo registrado y el código guardado.',recoveryCode:'Código de recuperación',newPassword:'Nueva contraseña',reset:'Cambiar la contraseña y entrar',localNote:'Tu cuenta se sincroniza automáticamente entre celular y computadora. El borrador sincroniza solo tras “Guardar borrador”.',googleNote:'El acceso con Google usa la pantalla original de Google y no sigue las reglas de contraseña de Lunexia.',recoveryContact:'Contacto de recuperación',recoveryContactHelp:'Informa también el otro contacto: así recuperas tu contraseña usando tu correo o tu celular registrado.',recoveryContactSaved:'Contacto de recuperación guardado.',saveRecoveryContact:'Guardar contacto de recuperación',orbit:'Documentos · Hojas de cálculo · Presentaciones · Videos · Fotos'}
};
function lang(){var l=lsGet('lunexia.lang')||(navigator.language||'pt').slice(0,2);return L[l]?l:'pt'}
function t(){return L[lang()]}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ---------------- senha: regras da Amanda ---------------- */
var SPECIALS='!@#$%^&*_-+=?';
var SEQUENCES=['abcdefghijklmnopqrstuvwxyz','0123456789','qwertyuiop','asdfghjkl','zxcvbnm','qwertzuiop','azertyuiop'];
function hasObviousSequence(pw){
  var s=String(pw).toLowerCase();
  for(var i=0;i<SEQUENCES.length;i++){
    var seq=SEQUENCES[i], rev=seq.split('').reverse().join('');
    for(var len=4;len<=Math.min(8,s.length);len++){
      for(var j=0;j+len<=s.length;j++){
        var part=s.slice(j,j+len);
        if(seq.indexOf(part)>=0||rev.indexOf(part)>=0)return true;
      }
    }
  }
  return false;
}
function validatePassword(pw,identity){
  pw=String(pw==null?'':pw);identity=identity||{};
  var email=String(identity.email||'').trim().toLowerCase();
  var phone=String(identity.phone||'').replace(/\D/g,'');
  var name=String(identity.name||'').trim().toLowerCase();
  var lower=pw.toLowerCase(), digits=pw.replace(/\D/g,'');
  var checks={
    min:pw.length>=8,
    max:pw.length<=64,
    upper:/[A-Z]/.test(pw),
    lower:/[a-z]/.test(pw),
    digit:/[0-9]/.test(pw),
    special:pw.split('').some(function(c){return SPECIALS.indexOf(c)>=0}),
    nospace:!/\s/.test(pw),
    notIdentity:!(pw&&((email&&lower===email)||(phone&&digits===phone&&/^\d+$/.test(pw))||(name&&(lower===name||lower===name.replace(/\s+/g,''))))),
    nosequence:!hasObviousSequence(pw),
    norepeat:!/(.)\1\1/.test(pw)
  };
  var ok=Object.keys(checks).every(function(k){return checks[k]});
  var variety=[checks.upper,checks.lower,checks.digit,checks.special].filter(Boolean).length;
  var strength=!ok?'weak':(pw.length>=12&&variety>=4?'strong':'medium');
  return{ok:ok,checks:checks,strength:strength};
}

/* ---------------- hash de senha (PBKDF2 + salt) ---------------- */
function bytesToB64(b){var s='';b.forEach(function(x){s+=String.fromCharCode(x)});return btoa(s)}
function b64ToBytes(s){var bin=atob(s),b=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return b}
function randomBytes(n){var b=new Uint8Array(n);if(!window.crypto||!crypto.getRandomValues)throw new Error('crypto-unavailable');crypto.getRandomValues(b);return b}
var ITERATIONS=600000;
function fallbackHash(text,saltB64){
  var h1=0xdeadbeef,h2=0x41c6ce57,str=saltB64+'::'+text;
  for(var round=0;round<10000;round++){for(var i=0;i<str.length;i++){var ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909)}
  return 'fb-'+(h2>>>0).toString(16)+(h1>>>0).toString(16);
}
function hashSecret(secret,saltB64,iterations){
  if(!window.crypto||!crypto.subtle||!crypto.subtle.importKey)return Promise.reject(new Error('crypto-unavailable'));
  saltB64=saltB64||bytesToB64(randomBytes(16));iterations=iterations||ITERATIONS;
  var enc=new TextEncoder();
  return crypto.subtle.importKey('raw',enc.encode(secret),'PBKDF2',false,['deriveBits']).then(function(key){
    return crypto.subtle.deriveBits({name:'PBKDF2',salt:b64ToBytes(saltB64),iterations:iterations,hash:'SHA-256'},key,256);
  }).then(function(bits){return{salt:saltB64,hash:bytesToB64(new Uint8Array(bits)),iterations:iterations,algo:'PBKDF2-SHA256'}});
}
function verifySecret(secret,rec){
  if(!rec||!rec.hash)return Promise.resolve(false);
  if(rec.algo==='fallback'){
    var fb=fallbackHash(secret,rec.salt||''),d0=fb.length^rec.hash.length;
    for(var i0=0;i0<Math.min(fb.length,rec.hash.length);i0++)d0|=fb.charCodeAt(i0)^rec.hash.charCodeAt(i0);
    return Promise.resolve(d0===0);
  }
  return hashSecret(secret,rec.salt,rec.iterations).then(function(r){
    var a=r.hash,b=rec.hash;if(a.length!==b.length)return false;
    var diff=0;for(var i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
    return diff===0;
  });
}
function makeRecoveryCode(){
  var alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789',out=[],count=0;
  var limit=256-(256%alphabet.length);
  while(count<12){var bytes=randomBytes(16);
    for(var i=0;i<bytes.length&&count<12;i++){
      if(bytes[i]>=limit)continue;
      out.push(alphabet[bytes[i]%alphabet.length]);count++;
      if(count===4||count===8)out.push('-');
    }}
  return out.join('');
}

/* ---------------- identidade: e-mail e celular ---------------- */
function normalizeEmail(v){return String(v||'').trim().toLowerCase()}
function validEmail(v){var e=normalizeEmail(v);return e.length>=6&&e.length<=254&&/^[^\s@<>()\[\]\\,;:"']+@[^\s@<>()\[\]\\,;:"']+\.[^\s@<>()\[\]\\,;:"']{2,}$/.test(e)}
function normalizePhone(v){
  var raw=String(v||'').trim(),d=raw.replace(/\D/g,'');
  if(d.indexOf('00')===0)d=d.slice(2);
  else if(raw[0]!=='+'&&(d.length===10||d.length===11))d='55'+d; /* brasileiro sem código do país */
  return d;
}
function validPhone(v){
  var d=normalizePhone(v);
  if(d.indexOf('55')===0&&d.length>=12){var rest=d.slice(2);return rest.length===10||(rest.length===11&&rest[2]==='9')}
  return /^[1-9]\d{10,14}$/.test(d); /* internacional básico (E.164) */
}
function maskPhone(v){
  var d=String(v||'').replace(/\D/g,'');
  if(d.indexOf('55')===0&&d.length>11)d=d.slice(2);
  d=d.slice(0,11);
  if(d.length<=2)return d?'('+d:'';
  if(d.length<=6)return '('+d.slice(0,2)+') '+d.slice(2);
  if(d.length<=10)return '('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6);
  return '('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7);
}
function findUser(identifier){
  var email=normalizeEmail(identifier),phone=normalizePhone(identifier);
  return store.users.find(function(u){return (u.email&&u.email===email)||(u.phone&&u.phone===phone)})||null;
}
function findRecoveryUser(identifier){
  var email=normalizeEmail(identifier),phone=normalizePhone(identifier);
  return store.users.find(function(u){return (u.email&&u.email===email)||(u.phone&&u.phone===phone)||(u.recoveryEmail&&u.recoveryEmail===email)||(u.recoveryPhone&&u.recoveryPhone===phone)})||null;
}
function uid(){var b=randomBytes(9),s='';b.forEach(function(x){s+=x.toString(36).padStart(2,'0')});return Date.now().toString(36)+s}

/* Migra os documentos do visitante (chave antiga) para a primeira conta. */
function migrateLegacyTo(user){
  var target=stateKeyFor(user);
  if(lsGet(target))return false;
  var legacy=lsGet(LEGACY_KEY);
  if(!legacy)return false;
  if(store.users.length>1)return false; /* só a primeira conta herda o visitante */
  lsSet(target,legacy);lsDel(LEGACY_KEY);
  return true;
}
function startSession(user){
  var nowS=Date.now();store.session={userId:user.id,provider:user.provider,at:nowS,lastActivity:nowS,expiresAt:nowS+SESSION_MAX_MS};saveStore(store);secLog('login_ok');
  migrateLegacyTo(user);
  location.reload();
}
function createAccount(data){
  return hashSecret(data.password).then(function(pwRec){
    var code=makeRecoveryCode();
    return hashSecret(code.replace(/-/g,'')).then(function(recRec){
      var user={id:uid(),name:String(data.name||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,120),provider:data.provider,created:Date.now(),
        password:pwRec,recovery:recRec};
      if(data.email)user.email=normalizeEmail(data.email);
      if(data.phone)user.phone=normalizePhone(data.phone);
      if(data.recoveryEmail)user.recoveryEmail=normalizeEmail(data.recoveryEmail);
      if(data.recoveryPhone)user.recoveryPhone=normalizePhone(data.recoveryPhone);
      store.users.push(user);saveStore(store);
      return{user:user,recoveryCode:code};
    });
  });
}
function decodeJwt(token){
  var parts=String(token||'').split('.');if(parts.length!==3)throw new Error('jwt');
  var payload=parts[1].replace(/-/g,'+').replace(/_/g,'/');
  while(payload.length%4)payload+='=';
  return JSON.parse(decodeURIComponent(escape(atob(payload))));
}
function handleGoogleCredential(response){
  var payload=decodeJwt(response&&response.credential);
  var clientId=window.LUNEXIA_GOOGLE_CLIENT_ID||'';
  if(!clientId||payload.aud!==clientId)throw new Error('google-aud');
  if(payload.iss!=='accounts.google.com'&&payload.iss!=='https://accounts.google.com')throw new Error('google-iss');
  if(!payload.exp||payload.exp*1000<Date.now())throw new Error('google-exp');
  if(payload.iat&&payload.iat*1000>Date.now()+5*60*1000)throw new Error('google-iat');
  if(payload.email_verified!==true&&payload.email_verified!=='true')throw new Error('google-unverified');
  if(!payload.sub||!validEmail(payload.email||''))throw new Error('google-email');
  var email=normalizeEmail(payload.email);
  var picture=/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(String(payload.picture||''))?String(payload.picture).slice(0,500):'';
  payload.name=String(payload.name||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,120);
  var user=store.users.find(function(u){return u.provider==='google'&&u.email===email});
  if(!user){
    user={id:uid(),name:payload.name||email.split('@')[0],email:email,provider:'google',
      googleSub:String(payload.sub).slice(0,128),picture:picture,created:Date.now()};
    store.users.push(user);saveStore(store);
  }
  startSession(user);
  return user;
}

/* ---------------- interface de abertura ---------------- */
var gate=null,view='home',mode='email',welcomeTimer=null,forceCodeForgot=false;
function luniaImg(){
  var img=document.querySelector('.lunia-fab img')||document.querySelector('#luniaOfficialImg');
  return img?img.src:'';
}
function el(html){var d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}
function fieldError(input,msg){
  var box=input.closest('.lx-field');if(!box)return;
  var err=box.querySelector('.lx-error');
  if(!err){err=el('<p class="lx-error" role="alert"></p>');box.appendChild(err)}
  err.textContent=msg||'';err.style.display=msg?'block':'none';
  input.setAttribute('aria-invalid',msg?'true':'false');
  box.classList.toggle('lx-invalid',!!msg);if(!msg)box.classList.remove('lx-message-only');
  if(msg)input.focus();
}
/* v141: senha incorreta é avisada por MENSAGEM (topo + abaixo do campo),
   sem barrinha vermelha nos campos, como a Amanda pediu. */
function fieldMessage(input,msg,focus){
  var box=input.closest('.lx-field');if(!box)return;
  var err=box.querySelector('.lx-error');
  if(!err){err=el('<p class="lx-error" role="alert"></p>');box.appendChild(err)}
  err.textContent=msg||'';err.style.display=msg?'block':'none';
  input.setAttribute('aria-invalid',msg?'true':'false');
  box.classList.remove('lx-invalid');box.classList.toggle('lx-message-only',!!msg);
  if(msg&&focus!==false)input.focus();
}

/* Olhinho Lunexia: vetor em alta qualidade (marinho → roxo → lilás → lua
   dourada), animado e sempre contido no quadradinho do botão. Fechado com a
   lua quando a senha está oculta; abre, pisca e olha ao redor ao mostrar. */
var eyeSeq=0;
function eyeButton(){
  var u='lxEye'+(++eyeSeq);
  return '<button type="button" class="lx-eye" aria-label="'+esc(t().show)+'" aria-pressed="false">'+
   '<span class="lx-eye-box" aria-hidden="true"><svg class="lx-eye-svg" viewBox="0 0 48 48" focusable="false">'+
   '<defs>'+
   '<linearGradient id="'+u+'lid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset=".55" stop-color="#4f46e5"/><stop offset="1" stop-color="#a855f7"/></linearGradient>'+
   '<radialGradient id="'+u+'iris" cx=".38" cy=".34" r=".85"><stop offset="0" stop-color="#d8ccff"/><stop offset=".42" stop-color="#7c6cff"/><stop offset=".78" stop-color="#312e81"/><stop offset="1" stop-color="#0b1030"/></radialGradient>'+
   '<linearGradient id="'+u+'gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".55" stop-color="#f7b955"/><stop offset="1" stop-color="#d97706"/></linearGradient>'+
   '<clipPath id="'+u+'clip"><path d="M5 24C12 13 19 9 24 9C29 9 36 13 43 24C36 35 29 39 24 39C19 39 12 35 5 24Z"/></clipPath>'+
   '</defs>'+
   '<path class="lx-eye-spark lx-eye-spark-a" d="M39 5l1.1 2.9L43 9l-2.9 1.1L39 13l-1.1-2.9L35 9l2.9-1.1Z" fill="url(#'+u+'gold)"/>'+
   '<path class="lx-eye-spark lx-eye-spark-b" d="M8.5 35l.8 2.1L11.4 38l-2.1.9-.8 2.1-.9-2.1L5.5 38l2.1-.9Z" fill="#d8ccff"/>'+
   '<g clip-path="url(#'+u+'clip)">'+
   '<rect x="4" y="8" width="40" height="32" fill="#f3efff"/>'+
   '<g class="lx-eye-ball"><g class="lx-eye-iris">'+
   '<circle cx="24" cy="24" r="9" fill="url(#'+u+'iris)"/>'+
   '<circle cx="24" cy="24" r="9" fill="none" stroke="url(#'+u+'gold)" stroke-width="1.4"/>'+
   '<circle cx="24" cy="24" r="4.1" fill="#070d24"/>'+
   '<path d="M27.6 20.2a4.6 4.6 0 1 0 2.6 5.8 5.6 5.6 0 1 1-2.6-5.8Z" fill="url(#'+u+'gold)"/>'+
   '<circle cx="20.8" cy="20.6" r="1.7" fill="#fff"/>'+
   '</g></g>'+
   '<g class="lx-eye-lid"><path d="M4 24C11 12.5 18.5 8.5 24 8.5C29.5 8.5 37 12.5 44 24C37 28.6 30.5 30.4 24 30.4C17.5 30.4 11 28.6 4 24Z" fill="url(#'+u+'lid)"/>'+
   '<path class="lx-eye-moon" d="M27.8 16.4a6.4 6.4 0 1 0 3.7 8.2 7.8 7.8 0 1 1-3.7-8.2Z" fill="url(#'+u+'gold)"/>'+
   '<path d="M14.5 28.2l-1.8 3M24 30.2v3.4M33.5 28.2l1.8 3" fill="none" stroke="url(#'+u+'gold)" stroke-width="1.9" stroke-linecap="round"/></g>'+
   '</g>'+
   '<path d="M5 24C12 13 19 9 24 9C29 9 36 13 43 24C36 35 29 39 24 39C19 39 12 35 5 24Z" fill="none" stroke="url(#'+u+'gold)" stroke-width="2.1" stroke-linejoin="round"/>'+
   '<path class="lx-eye-lashes" d="M13.5 14.8L11 11.4M24 10.2V6.4M34.5 14.8L37 11.4" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round"/>'+
   '</svg></span></button>';
}
function wireEye(input,eye){
  eye.addEventListener('click',function(){
    var show=input.type==='password';
    input.type=show?'text':'password';
    eye.classList.toggle('is-visible',show);
    eye.setAttribute('aria-pressed',show?'true':'false');
    eye.setAttribute('aria-label',show?t().hide:t().show);
    input.focus();
  });
}

function passwordField(id,label,identityFn){
  var wrap=el('<div class="lx-field lx-pw-field"><label for="'+id+'">'+esc(label)+'</label>'+
    '<div class="lx-pw-row"><input id="'+id+'" type="password" maxlength="64" autocomplete="new-password" aria-describedby="'+id+'-rules '+id+'-strength">'+
    eyeButton()+'</div>'+
    '<div class="lx-strength" id="'+id+'-strength"><span class="lx-strength-label">'+esc(t().strength)+':</span><span class="lx-meter"><i></i><img class="lx-strength-moon" alt="" aria-hidden="true"></span><strong class="lx-strength-name"></strong></div>'+
    '<p class="lx-pw-hint" id="'+id+'-rules" aria-label="'+esc(t().pwHint)+'">'+['min','upper','lower','digit','special'].map(function(k){return '<span class="lx-pw-item" data-pw="'+k+'"><i aria-hidden="true">○</i>'+esc(t().pwItems[k])+'</span>'}).join('')+'</p><p class="lx-pw-fix" aria-live="polite"></p></div>');
  var input=wrap.querySelector('input'),eye=wrap.querySelector('.lx-eye');
  var hint=wrap.querySelector('.lx-pw-hint'),strengthBox=wrap.querySelector('.lx-strength'),meter=wrap.querySelector('.lx-meter i'),moon=wrap.querySelector('.lx-strength-moon'),sName=wrap.querySelector('.lx-strength-name'),fix=wrap.querySelector('.lx-pw-fix');
  function setMoon(){if(window.LunexiaMoon&&window.LunexiaMoon.src&&!moon.getAttribute('src'))moon.src=window.LunexiaMoon.src}
  setMoon();setTimeout(setMoon,350);setTimeout(setMoon,1200);
  function update(){
    setMoon();
    var r=validatePassword(input.value,identityFn?identityFn():{}),c=r.checks;
    var essential=[c.min,c.upper,c.lower,c.digit,c.special].filter(Boolean).length;
    var pct=essential*16+(input.value.length>=14?20:input.value.length>=12?16:input.value.length>=10?10:0);
    var hiddenBad=[c.max,c.nospace,c.notIdentity,c.nosequence,c.norepeat].filter(function(x){return !x}).length;
    pct=Math.max(0,Math.min(100,pct-hiddenBad*12));
    if(r.ok)pct=Math.max(pct,72);
    meter.style.width=pct+'%';
    meter.className=r.strength;
    moon.style.left=pct+'%';
    moon.style.transform='translate(-50%,-50%) scale('+(0.55+pct/100*0.8).toFixed(2)+')';
    moon.className='lx-strength-moon '+r.strength;
    sName.textContent=input.value?t()[r.strength]:'';
    hint.querySelectorAll('.lx-pw-item').forEach(function(item){var on=!!input.value&&!!c[item.dataset.pw];item.classList.toggle('ok',on);item.querySelector('i').textContent=on?'✓':'○'});
    var typing=!!input.value;
    /* v138: regras e força visíveis antes de focar/digitar, para a cliente
       saber o que a senha pede sem precisar errar primeiro. */
    hint.style.display='';strengthBox.style.display='';
    if(!typing)sName.textContent='';
    fix.textContent=(typing&&hiddenBad)?t().pwFix:'';
    return r;
  }
  input.addEventListener('input',update);update();
  wireEye(input,eye);
  return{wrap:wrap,input:input,validate:update};
}
function simplePasswordField(id,label,autocomplete){
  var wrap=el('<div class="lx-field lx-pw-field"><label for="'+id+'">'+esc(label)+'</label>'+
    '<div class="lx-pw-row"><input id="'+id+'" type="password" autocomplete="'+(autocomplete||'current-password')+'">'+
    eyeButton()+'</div></div>');
  var input=wrap.querySelector('input'),eye=wrap.querySelector('.lx-eye');
  wireEye(input,eye);
  return{wrap:wrap,input:input};
}
function identifierField(id){
  var isPhone=mode==='phone';
  var wrap=el('<div class="lx-field"><label for="'+id+'">'+esc(isPhone?t().phone:t().email)+'</label>'+
    '<input id="'+id+'" type="'+(isPhone?'tel':'email')+'" autocomplete="'+(isPhone?'tel':'email')+'" placeholder="'+(isPhone?'(11) 98765-4321':'voce@email.com')+'" maxlength="'+(isPhone?'20':'254')+'"></div>');
  var input=wrap.querySelector('input');
  if(isPhone)input.addEventListener('input',function(){input.value=maskPhone(input.value)});
  return{wrap:wrap,input:input};
}
function recoveryContactField(){
  var isPhone=mode==='email'; /* contato oposto ao usado para criar a conta */
  var wrap=el('<div class="lx-field"><label for="lxRecoveryContact">'+esc(t().recoveryContact)+' — '+esc(isPhone?t().phone:t().email)+'</label>'+
    '<input id="lxRecoveryContact" type="'+(isPhone?'tel':'email')+'" autocomplete="'+(isPhone?'tel':'email')+'" placeholder="'+(isPhone?'(11) 98765-4321':'voce@email.com')+'" maxlength="'+(isPhone?'20':'254')+'">'+
    '<p class="lx-note">'+esc(t().recoveryContactHelp)+'</p></div>');
  var input=wrap.querySelector('input');
  if(isPhone)input.addEventListener('input',function(){input.value=maskPhone(input.value)});
  return{wrap:wrap,input:input,isPhone:isPhone};
}
function modeToggle(onChange){
  var wrap=el('<div class="lx-tabs" role="tablist"><button type="button" role="tab" data-mode="email">'+esc(t().byEmail)+'</button><button type="button" role="tab" data-mode="phone">'+esc(t().byPhone)+'</button></div>');
  function paint(){wrap.querySelectorAll('button').forEach(function(b){var on=b.dataset.mode===mode;b.classList.toggle('active',on);b.setAttribute('aria-selected',on?'true':'false')})}
  wrap.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){mode=b.dataset.mode;paint();onChange()})});
  paint();return wrap;
}

var gateVideoUrl=null;
/* v138: o cartão é remontado ao trocar Entrar/Cadastro; som, pausa e ponto
   do vídeo sobrevivem à troca em vez de voltar ao início/mudo. */
var gateVideoState={muted:true,time:0,userPaused:false};
try{gateVideoState.muted=localStorage.getItem('lunexia.gateVideoMuted')!=='0'}catch(e){}
function wireGateVideo(card){
  var video=card.querySelector('.lx-gate-video');if(!video)return;
  var progress=card.querySelector('.lx-gate-progress');
  var mute=card.querySelector('.lx-gate-mute');
  video.muted=gateVideoState.muted;video.defaultMuted=true;video.autoplay=true;video.setAttribute('autoplay','');video.setAttribute('webkit-playsinline','');
  var userPaused=gateVideoState.userPaused;
  function saveState(){gateVideoState.muted=video.muted;gateVideoState.userPaused=userPaused;
    if(video.duration&&isFinite(video.currentTime))gateVideoState.time=video.currentTime;
    try{localStorage.setItem('lunexia.gateVideoMuted',video.muted?'1':'0')}catch(e){}}
  function restoreTime(){if(gateVideoState.time>0&&video.duration&&Math.abs(video.currentTime-gateVideoState.time)>1.5){
    try{video.currentTime=Math.min(gateVideoState.time,Math.max(0,video.duration-0.25))}catch(e){}}}
  function ui(){mute.innerHTML=video.muted
    ?'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="#fff" stroke="none"/><line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/></svg>'
    :'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="#fff" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
    /* aria-pressed = som ligado (antes marcava o contrário do ícone/rótulo). */
    mute.setAttribute('aria-pressed',String(!video.muted));
    var l=video.muted?'Ativar som do vídeo':'Silenciar vídeo';
    mute.setAttribute('aria-label',l);mute.title=l;saveState();}
  function play(){if(userPaused||document.hidden)return;restoreTime();var pr=video.play();
    if(pr&&pr.catch)pr.catch(function(){
      /* Autoplay com som pode ser recusado ao remontar a tela: volta ao mudo
         (estado coerente no botão) em vez de travar num quadro preto. */
      if(!video.muted){video.muted=true;ui()}
      setTimeout(play,600);});}
  ['loadedmetadata','loadeddata','canplay','canplaythrough'].forEach(function(ev){video.addEventListener(ev,function(){restoreTime();play()});});
  video.addEventListener('pause',function(){saveState();if(!userPaused&&!document.hidden&&document.body.contains(video))setTimeout(play,250);});
  ['stalled','waiting','suspend'].forEach(function(ev){video.addEventListener(ev,function(){setTimeout(play,500);});});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)play();});
  mute.addEventListener('click',function(ev){ev.stopPropagation();
    video.muted=!video.muted;userPaused=false;ui();play();});
  /* Som só muda no botão de mutar: tocar/rolar na tela nunca desmuta. */
  video.addEventListener('click',function(){
    if(video.paused){userPaused=false;saveState();play();}else{userPaused=true;saveState();video.pause();}});
  video.addEventListener('timeupdate',function(){saveState();
    if(video.duration&&document.activeElement!==progress)
      progress.value=String(Math.round(video.currentTime/video.duration*1000));});
  progress.addEventListener('input',function(){
    if(video.duration){video.currentTime=Number(progress.value)/1000*video.duration;saveState();}});
  ui();
  if(video.getAttribute('src')){play();return;}
  if(window.LUNEXIA_PRESENTATION_VIDEO){video.src=window.LUNEXIA_PRESENTATION_VIDEO;play();return;}
  if(gateVideoUrl){video.src=gateVideoUrl;play();return;}
  if(!window.fetch||!window.Blob||!window.URL||!URL.createObjectURL)return;
  fetch('presentation-video.b64').then(function(r){if(!r.ok)throw new Error('v');return r.text();})
   .then(function(b64){var bin=atob(b64.replace(/\s+/g,''));
     var bytes=new Uint8Array(bin.length);
     for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
     gateVideoUrl=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));window.LUNEXIA_PRESENTATION_VIDEO=gateVideoUrl;
     if(document.body.contains(video)){video.src=gateVideoUrl;play();}})
   .catch(function(){});
}

function gateShell(inner,title){
  gate.innerHTML='';
  var card=el('<div class="lx-card" data-lx-view="'+esc(view)+'" role="dialog" aria-modal="true" aria-label="'+esc(title||t().welcome)+'"></div>');
  var orbit=['doc','sheet','slides','video','photo','notes'].map(function(e,i){return '<span class="lx-orbit-icon" style="--i:'+i+'">'+(window.LunexiaIcons?window.LunexiaIcons.svg(e,'orbit'):'')+'</span>'}).join('');
  card.innerHTML='<div class="lx-hero"><div class="lx-moon-wrap">'+orbit+'<img class="lx-lunia" alt="Lunia" src="'+luniaImg()+'"></div>'+
    '<div class="lx-hero-text"><h1>Lunexia<span>.</span></h1><p class="lx-orbit-text">'+esc(t().orbit)+'</p></div>'+
    '<figure class="lx-gate-player"><video class="lx-gate-video" autoplay muted loop playsinline webkit-playsinline preload="auto" poster="lunexia-apresentacao-poster.jpg" aria-label="Vídeo de boas-vindas da Lunexia"></video>'+
    '<figcaption class="lx-gate-controls"><input type="range" class="lx-gate-progress" min="0" max="1000" value="0" aria-label="Progresso do vídeo">'+
    '<button type="button" class="lx-gate-mute" aria-pressed="false" aria-label="Ativar som do vídeo" title="Ativar som do vídeo"></button></figcaption></figure></div>';
  wireGateVideo(card);
  var body=el('<div class="lx-body"></div>');body.appendChild(inner);card.appendChild(body);
  var langRow=el('<div class="lx-lang"><label class="sr-only" for="lxLang">Idioma</label><select id="lxLang" aria-label="Idioma"><option value="pt">🇧🇷 Português</option><option value="en">🇺🇸 English</option><option value="es">🇪🇸 Español</option></select></div>');
  langRow.querySelector('select').value=lang();
  langRow.querySelector('select').addEventListener('change',function(e){lsSet('lunexia.lang',e.target.value);renderGate()});
  card.appendChild(langRow);
  gate.appendChild(card);
  gate.scrollTop=0;
  /* Nunca focar a barra do vídeo: isso rolava a tela e escondia o começo. */
  var first=card.querySelector('.lx-body input:not([type="range"]),.lx-body button:not(.lx-eye)');
  if(first)setTimeout(function(){try{first.focus({preventScroll:true})}catch(e){}},60);
}
function notice(box,msg,kind){
  var n=box.querySelector('.lx-notice');
  if(!n){n=el('<p class="lx-notice" role="alert"></p>');box.prepend(n)}
  n.textContent=msg;n.className='lx-notice '+(kind||'error');n.style.display=msg?'block':'none';
}
/* v138: navegador embutido (Instagram/Facebook/WebView genérica) costuma
   recusar o Google. Em vez de erro seco, oferece abrir no Chrome. O app
   oficial Lunexia (LunexiaApp/) não entra aqui: ele tem fluxo próprio. */
function embeddedBrowser(){
  var ua=String(navigator.userAgent||'');
  if(/LunexiaApp\//.test(ua))return false;
  return /;\s*wv\)|Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly/i.test(ua);
}
function googleFallbackText(){
  return lang()==='en'
    ?{title:'Google may not open inside this browser.',body:'Open Lunexia in Chrome and tap “Continue with Google” there — your account and projects stay the same.',chrome:'Open in Chrome',copy:'Copy link',copied:'Link copied. Paste it in Chrome.',retry:'Try redirect here'}
    :(lang()==='es'
      ?{title:'Google puede no abrir dentro de este navegador.',body:'Abre Lunexia en Chrome y toca “Continuar con Google” allí: tu cuenta y tus proyectos son los mismos.',chrome:'Abrir en Chrome',copy:'Copiar enlace',copied:'Enlace copiado. Pégalo en Chrome.',retry:'Intentar redirección aquí'}
      :{title:'O Google pode não abrir dentro deste navegador.',body:'Abra a Lunexia no Chrome e toque em “Continuar com Google” lá — sua conta e seus projetos são os mesmos.',chrome:'Abrir no Chrome',copy:'Copiar link',copied:'Link copiado. Cole no Chrome.',retry:'Tentar redirecionar aqui'});
}
function showGoogleFallback(box){
  if(!box||box.querySelector('.lx-google-fallback'))return;
  var tx=googleFallbackText();
  var panel=el('<div class="lx-google-fallback" role="status"><strong>'+esc(tx.title)+'</strong><p>'+esc(tx.body)+'</p>'+
    '<div class="lx-google-fallback-actions">'+
    '<a class="lx-btn primary lx-google-chrome" target="_blank" rel="noopener noreferrer">'+esc(tx.chrome)+'</a>'+
    '<button type="button" class="lx-btn lx-google-copy">'+esc(tx.copy)+'</button>'+
    '<button type="button" class="lx-link lx-google-retry">'+esc(tx.retry)+'</button>'+
    '</div></div>');
  var url=location.href.split('#')[0];
  var chrome=panel.querySelector('.lx-google-chrome');
  /* Android: intent abre o Chrome de verdade a partir do navegador embutido. */
  if(/Android/i.test(navigator.userAgent)&&/^https:/.test(url)){
    chrome.href='intent://'+url.replace(/^https:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(url)+';end';
    chrome.removeAttribute('target');
  }else chrome.href=url;
  panel.querySelector('.lx-google-copy').addEventListener('click',function(){
    var done=function(){notice(box,tx.copied,'ok')};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,function(){window.prompt(tx.copy,url)});
    else window.prompt(tx.copy,url);
  });
  panel.querySelector('.lx-google-retry').addEventListener('click',function(){
    var cloud=cloudApi();
    if(cloud&&cloud.signInGoogleRedirect){notice(box,lang()==='en'?'Redirecting to Google…':(lang()==='es'?'Redirigiendo a Google…':'Redirecionando para o Google…'),'ok');
      cloud.signInGoogleRedirect().catch(function(e){notice(box,cloudErr(e))});}
    else startGoogle(box,true);
  });
  var anchor=box.querySelector('.lx-notice');
  if(anchor&&anchor.nextSibling)box.insertBefore(panel,anchor.nextSibling);
  else box.appendChild(panel);
  try{panel.scrollIntoView({block:'center'})}catch(e){}
}
function renderHome(){
  var box=el('<div class="lx-view"></div>');
  box.innerHTML='<h2>'+esc(t().welcome)+'</h2><p class="lx-tag">'+esc(t().tag)+'</p>';
  var actions=el('<div class="lx-actions"></div>');
  function btn(label,cls,fn){var b=el('<button type="button" class="lx-btn '+cls+'">'+esc(label)+'</button>');b.addEventListener('click',fn);actions.appendChild(b);return b}
  btn(t().create,'primary',function(){mode='email';view='signup';renderGate()});
  btn(t().login,'',function(){mode='email';view='login';renderGate()});
  var googleBtn=btn('G  '+t().google,'google',function(){startGoogle(box)});
  googleBtn.id='lxGoogleBtn';
  btn('📱 '+t().phoneLogin,'',function(){mode='phone';view='login';renderGate()});
  box.appendChild(actions);
  box.appendChild(el('<p class="lx-note">'+esc(t().googleNote)+'</p>'));
  var guest=el('<button type="button" class="lx-link">'+esc(t().guest)+'</button>');
  guest.addEventListener('click',function(){
    var nowG=Date.now();store.session={guest:true,at:nowG,lastActivity:nowG,expiresAt:nowG+SESSION_MAX_MS};saveStore(store);enterApp();
  });
  box.appendChild(guest);
  box.appendChild(el('<p class="lx-note">'+esc(t().guestNote)+'</p>'));
  box.appendChild(el('<p class="lx-note">'+esc(t().localNote)+'</p>'));
  gateShell(box,t().welcome);
}
function renderSignup(){
  var box=el('<div class="lx-view"></div>');
  box.innerHTML='<h2>'+esc(t().createTitle)+'</h2>';
  var form=el('<form novalidate></form>');
  var nameF=el('<div class="lx-field"><label for="lxName">'+esc(t().name)+'</label><input id="lxName" autocomplete="name" maxlength="120"></div>');
  form.appendChild(nameF);
  var idHolder=el('<div></div>');form.appendChild(idHolder);
  var recoveryHolder=el('<div></div>');form.appendChild(recoveryHolder);
  var idF=null,recoveryF=null,pw=null,confirm=null;
  function identity(){return{name:nameF.querySelector('input').value,email:(mode==='email'&&idF?idF.input.value:(recoveryF&&!recoveryF.isPhone?recoveryF.input.value:'')),phone:(mode==='phone'&&idF?idF.input.value:(recoveryF&&recoveryF.isPhone?recoveryF.input.value:''))}}
  function paintId(){
    idHolder.innerHTML='';idF=identifierField('lxIdentifier');idHolder.appendChild(idF.wrap);
    recoveryHolder.innerHTML='';recoveryF=recoveryContactField();recoveryHolder.appendChild(recoveryF.wrap);
    idF.input.addEventListener('input',function(){if(pw)pw.validate()});
    recoveryF.input.addEventListener('input',function(){if(pw)pw.validate()});
  }
  form.insertBefore(modeToggle(paintId),idHolder);
  paintId();
  nameF.querySelector('input').addEventListener('input',function(){if(pw)pw.validate()});
  pw=passwordField('lxPassword',t().password,identity);form.appendChild(pw.wrap);
  confirm=simplePasswordField('lxConfirm',t().confirm,'new-password');form.appendChild(confirm.wrap);
  var submit=el('<button type="submit" class="lx-btn primary">'+esc(t().create)+'</button>');form.appendChild(submit);
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var name=nameF.querySelector('input').value.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,120);
    if(!name)return fieldError(nameF.querySelector('input'),t().err.name);
    if(mode==='email'&&!validEmail(idF.input.value))return fieldError(idF.input,t().err.email);
    if(mode==='phone'&&!validPhone(idF.input.value))return fieldError(idF.input,t().err.phone);
    var recoveryValue=recoveryF?recoveryF.input.value.trim():'';
    if(recoveryF.isPhone&&!validPhone(recoveryValue))return fieldError(recoveryF.input,t().err.phone);
    if(!recoveryF.isPhone&&!validEmail(recoveryValue))return fieldError(recoveryF.input,t().err.email);
    var existingId=findRecoveryUser(idF.input.value),existingRec=recoveryValue?findRecoveryUser(recoveryValue):null;
    if(existingId&&existingRec&&existingId.id!==existingRec.id)return fieldError(recoveryF.input,t().err.exists);
    var r=pw.validate();
    if(!r.ok){notice(box,t().err.password);pw.input.focus();return}
    if(confirm.input.value!==pw.input.value)return fieldError(confirm.input,t().err.confirm);
    submit.disabled=true;
    var profile={name:name,email:mode==='email'?normalizeEmail(idF.input.value):normalizeEmail(recoveryValue),
      phone:mode==='phone'?normalizePhone(idF.input.value):'',
      recoveryEmail:recoveryF&&!recoveryF.isPhone?normalizeEmail(recoveryValue):'',
      recoveryPhone:recoveryF&&recoveryF.isPhone?normalizePhone(recoveryValue):''};
    var cloud=cloudApi();
    if(cloud&&profile.email){
      notice(box,lang()==='en'?'Creating your account…':(lang()==='es'?'Creando tu cuenta…':'Criando sua conta…'),'ok');
      cloud.createOrSignInEmail(profile.email,pw.input.value,profile,{noReload:true})
        .then(function(u){
          store=loadStore();
          var linked=(u&&u.localUser)||findRecoveryUser(profile.email)||currentUser();
          if(linked)renderRobotinhaStep(linked,null);
          else location.reload();
        })
        .catch(function(e){
          submit.disabled=false;
          var code=String(e&&e.code||'');
          if(code.indexOf('email-already')>=0||code.indexOf('wrong-password')>=0||code.indexOf('invalid-credential')>=0)notice(box,t().err.exists);
          else notice(box,cloudErr(e));
        });
      return;
    }
    createAccount({name:name,provider:mode,email:mode==='email'?idF.input.value:'',phone:mode==='phone'?idF.input.value:'',recoveryEmail:recoveryF&&!recoveryF.isPhone?recoveryValue:'',recoveryPhone:recoveryF&&recoveryF.isPhone?recoveryValue:'',password:pw.input.value})
      .then(function(res){renderRobotinhaStep(res.user,res.recoveryCode)})
      .catch(function(){submit.disabled=false;notice(box,t().err.crypto)});
  });
  box.appendChild(form);
  /* v138: cadastro também oferece Google (antes só Entrar/início tinham). */
  var googleBtn=el('<button type="button" class="lx-btn google">G  '+esc(t().google)+'</button>');
  googleBtn.addEventListener('click',function(){startGoogle(box)});box.appendChild(googleBtn);
  box.appendChild(el('<p class="lx-note">'+esc(t().googleNote)+'</p>'));
  var alt=el('<button type="button" class="lx-link">'+esc(t().haveAccount)+'</button>');
  alt.addEventListener('click',function(){view='login';renderGate()});box.appendChild(alt);
  var back=el('<button type="button" class="lx-link">← '+esc(t().back)+'</button>');
  back.addEventListener('click',function(){view='home';renderGate()});box.appendChild(back);
  gateShell(box,t().createTitle);
}
function renderRobotinhaStep(user,code){
  var first=String(user&&user.name||'').trim().split(/\s+/)[0]||'';
  var box=el('<div class="lx-view lx-robotinha-signup"></div>');
  var title=lang()==='en'?'Account created!':(lang()==='es'?'¡Cuenta creada!':'Conta criada!');
  var text=lang()==='en'
    ?'Our little robot welcomes you'+(first?', '+first:'')+'! She will be with you while you create on Lunexia. You can create your own AI character later in Settings / Lunia.'
    :(lang()==='es'
      ?'¡Nuestra robotita te da la bienvenida'+(first?', '+first:'')+'! Te acompañará mientras creas en Lunexia. Puedes crear el personaje de tu IA después en Configuración / Lunia.'
      :'A nossa robotinha te recebe'+(first?', '+first:'')+'! Ela vai te acompanhar enquanto você cria na Lunexia. Você pode editar a robotinha depois em Configurações / Robotinha.');
  var btn=lang()==='en'?'Continue':(lang()==='es'?'Continuar':'Continuar');
  box.innerHTML='<h2>🌙 '+esc(title)+'</h2>'+
    '<img class="lx-robotinha-img" src="robotinha.svg?v=129" alt="Robotinha da Lunexia acenando olá">'+
    '<p class="lx-tag">'+esc(text)+'</p>';
  var ok=el('<button type="button" class="lx-btn primary">'+esc(btn)+'</button>');
  ok.addEventListener('click',function(){if(code)renderRecovery(user,code);else startSession(user)});
  box.appendChild(ok);
  gateShell(box,title);
}
function renderRecovery(user,code){
  var box=el('<div class="lx-view"></div>');
  box.innerHTML='<h2>🔐 '+esc(t().recoveryTitle)+'</h2><p class="lx-tag">'+esc(t().recoveryText)+'</p>'+
    '<p class="lx-recovery-code" aria-label="'+esc(t().recoveryCode)+'">'+esc(code)+'</p>';
  var ok=el('<button type="button" class="lx-btn primary">'+esc(t().recoveryOk)+'</button>');
  ok.addEventListener('click',function(){startSession(user)});
  box.appendChild(ok);
  gateShell(box,t().recoveryTitle);
}
function renderLogin(){
  var box=el('<div class="lx-view"></div>');
  box.innerHTML='<h2>'+esc(t().loginTitle)+'</h2>';
  var form=el('<form novalidate></form>');
  var idHolder=el('<div></div>');var idF=null;
  function paintId(){idHolder.innerHTML='';idF=identifierField('lxLoginId');idHolder.appendChild(idF.wrap);idF.input.addEventListener('input',function(){fieldError(idF.input,'');notice(box,'')})}
  form.appendChild(modeToggle(paintId));form.appendChild(idHolder);paintId();
  var pw=simplePasswordField('lxLoginPassword',t().password,'current-password');form.appendChild(pw.wrap);
  var submit=el('<button type="submit" class="lx-btn primary">'+esc(t().login)+'</button>');form.appendChild(submit);
  pw.input.addEventListener('input',function(){fieldError(pw.input,'');notice(box,'')});
  /* v141: contagem do bloqueio anda sozinha, segundo a segundo, sem
     precisar clicar em Entrar; ao zerar, libera o botão na hora. */
  var lockTimer=null;
  function startLockCountdown(seconds,prefix){
    if(lockTimer)clearInterval(lockTimer);
    var end=Date.now()+Math.max(0,seconds)*1000;
    submit.disabled=true;
    function tick(){
      var left=Math.max(0,Math.ceil((end-Date.now())/1000));
      if(left>0){
        var msg=(prefix?prefix+' ':'')+t().err.locked.replace('{s}',left);
        notice(box,msg);fieldMessage(pw.input,msg,false);
        return;
      }
      clearInterval(lockTimer);lockTimer=null;
      submit.disabled=false;
      notice(box,t().err.unlocked,'ok');fieldMessage(pw.input,'',false);
    }
    tick();lockTimer=setInterval(tick,250);
  }
  var initialLock=sec()?sec().attemptCheck('login'):{allowed:true};
  if(!initialLock.allowed)startLockCountdown(initialLock.waitSeconds,'');
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    if(!idF.input.value.trim())return fieldError(idF.input,t().err.requiredId);
    if(mode==='email'&&!validEmail(idF.input.value))return fieldError(idF.input,t().err.email);
    if(mode==='phone'&&!validPhone(idF.input.value))return fieldError(idF.input,t().err.phone);
    if(!pw.input.value)return fieldError(pw.input,t().err.requiredPw);
    var user=findUser(idF.input.value);
    var cloud=cloudApi();
    var cloudEmail=mode==='email'?normalizeEmail(idF.input.value):(user?normalizeEmail(user.email||user.recoveryEmail||''):'');
    /* v140: só há bloqueio quando dá para conferir a senha (conta neste
       aparelho ou e-mail sincronizado). Celular desconhecido aqui é
       "conta não encontrada", separado, e não conta como senha errada. */
    var canVerify=!!((user&&user.provider!=='google'&&user.password)||(cloud&&cloudEmail));
    var s=sec(),check=s?s.attemptCheck('login'):{allowed:true};
    if(canVerify&&!check.allowed){
      startLockCountdown(check.waitSeconds,'');return;
    }
    submit.disabled=true;
    var typed=pw.input.value;
    function failWrong(msg){
      var r=s?s.attemptFail('login'):{waitSeconds:0};secLog(r.waitSeconds?'login_lock':'login_fail');
      pw.input.value='';
      var text=msg||t().err.wrong;
      if(r.waitSeconds){startLockCountdown(r.waitSeconds,text);return}
      submit.disabled=false;
      notice(box,text);
      return fieldMessage(pw.input,text);
    }
    function failNotFound(){
      secLog('login_notfound');submit.disabled=false;
      notice(box,'');fieldError(pw.input,'');
      return fieldError(idF.input,mode==='phone'?t().err.notfoundPhone:t().err.notfoundEmail);
    }
    function localLogin(enter){
      if(!user||user.provider==='google'||!user.password)return Promise.resolve(false);
      return verifySecret(typed,user.password).then(function(ok){
        if(!ok)return false;
        if(s)s.attemptReset('login');
        if(enter===false)return true;
        if(!user.password||user.password.algo!=='PBKDF2-SHA256'||(user.password.iterations||0)<ITERATIONS){
          hashSecret(typed).then(function(rec){user.password=rec;saveStore(store);startSession(user);})
            .catch(function(){startSession(user);});
        }else startSession(user);
        return true;
      });
    }
    if(cloud&&cloudEmail){
      notice(box,lang()==='en'?'Signing in…':(lang()==='es'?'Entrando…':'Entrando…'),'ok');
      cloud.signInEmail(cloudEmail,typed,false,user?{name:user.name,phone:user.phone||'',recoveryEmail:user.recoveryEmail||'',recoveryPhone:user.recoveryPhone||''}:null)
        .then(function(){if(s)s.attemptReset('login')})
        .catch(function(e){
          var code=String(e&&e.code||'');
          /* Conta antiga só neste aparelho: confere a senha local e migra criando a conta sincronizada. */
          localLogin(false).then(function(okLocal){
            if(okLocal){
              /* Migra a conta antiga antes de entrar; se a nuvem recusar, entra local sem perder acesso. */
              cloud.createOrSignInEmail(cloudEmail,typed,{name:user.name,phone:user.phone||'',recoveryEmail:user.recoveryEmail||'',recoveryPhone:user.recoveryPhone||''},{noReload:true})
                .then(function(){store=loadStore();startSession(findUser(idF.input.value)||user)})
                .catch(function(){startSession(user)});
              return;
            }
            if(code.indexOf('user-not-found')>=0&&!user)return failNotFound();
            if(code.indexOf('wrong-password')>=0||code.indexOf('invalid-credential')>=0||code.indexOf('user-not-found')>=0)return failWrong(user?t().err.wrong:t().err.wrongId);
            submit.disabled=false;notice(box,cloudErr(e));
          }).catch(function(){submit.disabled=false;notice(box,t().err.crypto)});
        });
      return;
    }
    if(!user||user.provider==='google')return failNotFound();
    localLogin().then(function(ok){if(!ok)failWrong()})
      .catch(function(){submit.disabled=false;notice(box,t().err.crypto)});
  });
  box.appendChild(form);
  var googleBtn=el('<button type="button" class="lx-btn google">G  '+esc(t().google)+'</button>');
  googleBtn.addEventListener('click',function(){startGoogle(box)});box.appendChild(googleBtn);
  var forgot=el('<button type="button" class="lx-link">'+esc(t().forgot)+'</button>');
  forgot.addEventListener('click',function(){view='forgot';renderGate()});box.appendChild(forgot);
  var alt=el('<button type="button" class="lx-link">'+esc(t().noAccount)+'</button>');
  /* Cadastro abre no e-mail mesmo vindo do login por celular; a aba Celular
     continua ali para quem quiser criar com o número. */
  alt.addEventListener('click',function(){mode='email';view='signup';renderGate()});box.appendChild(alt);
  var back=el('<button type="button" class="lx-link">← '+esc(t().back)+'</button>');
  back.addEventListener('click',function(){view='home';renderGate()});box.appendChild(back);
  gateShell(box,t().loginTitle);
}
function renderForgot(){
  var box=el('<div class="lx-view"></div>');
  box.innerHTML='<h2>'+esc(t().forgotTitle)+'</h2><p class="lx-tag">'+esc(t().forgotText)+'</p>';
  var cloud=cloudApi();
  if(cloud&&mode==='email'&&!forceCodeForgot){
    var eform=el('<form novalidate></form>');
    var eHolder=el('<div></div>');var eF=null;
    function paintEmail(){eHolder.innerHTML='';eF=identifierField('lxForgotEmail');eHolder.appendChild(eF.wrap)}
    eform.appendChild(modeToggle(function(){renderGate()}));eform.appendChild(eHolder);paintEmail();
    var esubmit=el('<button type="submit" class="lx-btn primary">'+esc(lang()==='en'?'Send recovery link':(lang()==='es'?'Enviar enlace de recuperación':'Enviar link de recuperação'))+'</button>');
    eform.appendChild(esubmit);
    eform.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(!eF.input.value.trim())return fieldError(eF.input,t().err.requiredId);
      if(!validEmail(eF.input.value))return fieldError(eF.input,t().err.email);
      var local=findRecoveryUser(eF.input.value);
      /* Conta antiga sem sincronização neste aparelho usa o código guardado. */
      if(local&&!local.firebaseUid&&local.password){forceCodeForgot=true;renderGate();return}
      esubmit.disabled=true;
      cloud.resetPassword(normalizeEmail(eF.input.value)).then(function(){
        notice(box,lang()==='en'?'We sent a recovery link to your email. Check your inbox and spam folder.':(lang()==='es'?'Enviamos un enlace de recuperación a tu correo. Revisa tu bandeja de entrada y spam.':'Enviamos um link de recuperação para seu e-mail. Confira a caixa de entrada e o spam.'),'ok');
        esubmit.disabled=false;
      }).catch(function(e){esubmit.disabled=false;notice(box,cloudErr(e))});
    });
    box.appendChild(eform);
    var eback=el('<button type="button" class="lx-link">← '+esc(t().back)+'</button>');
    eback.addEventListener('click',function(){view='login';renderGate()});box.appendChild(eback);
    gateShell(box,t().forgotTitle);return;
  }
  var form=el('<form novalidate></form>');
  var idHolder=el('<div></div>');var idF=null;
  function paintId(){idHolder.innerHTML='';idF=identifierField('lxForgotId');idHolder.appendChild(idF.wrap)}
  form.appendChild(modeToggle(function(){forceCodeForgot=false;if(cloudApi())renderGate();else paintId()}));form.appendChild(idHolder);paintId();
  var codeF=el('<div class="lx-field"><label for="lxRecovery">'+esc(t().recoveryCode)+'</label><input id="lxRecovery" autocomplete="off" maxlength="20" placeholder="XXXX-XXXX-XXXX"></div>');
  form.appendChild(codeF);
  function identity(){var u=idF?findRecoveryUser(idF.input.value):null;return{name:u?u.name:'',email:u?(u.email||u.recoveryEmail||''):'' ,phone:u?(u.phone||u.recoveryPhone||''):''}}
  var pw=passwordField('lxNewPassword',t().newPassword,identity);form.appendChild(pw.wrap);
  var confirm=simplePasswordField('lxNewConfirm',t().confirm,'new-password');form.appendChild(confirm.wrap);
  var submit=el('<button type="submit" class="lx-btn primary">'+esc(t().reset)+'</button>');form.appendChild(submit);
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    if(!idF.input.value.trim())return fieldError(idF.input,t().err.requiredId);
    if(mode==='email'&&!validEmail(idF.input.value))return fieldError(idF.input,t().err.email);
    if(mode==='phone'&&!validPhone(idF.input.value))return fieldError(idF.input,t().err.phone);
    if(!codeF.querySelector('input').value.trim())return fieldError(codeF.querySelector('input'),t().err.requiredCode);
    if(!pw.input.value)return fieldError(pw.input,t().err.requiredPw);
    var user=findRecoveryUser(idF.input.value);
    if(!user||user.provider==='google'){
      secLog('recovery_notfound');notice(box,'');
      return fieldError(idF.input,mode==='phone'?t().err.notfoundPhone:t().err.notfoundEmail);
    }
    var s=sec(),check=s?s.attemptCheck('recovery'):{allowed:true};
    if(!check.allowed){notice(box,t().err.locked.replace('{s}',check.waitSeconds));return}
    var code=codeF.querySelector('input').value.replace(/[^A-Za-z0-9]/g,'').toUpperCase();
    submit.disabled=true;
    verifySecret(code,user.recovery).then(function(okCode){
      if(!okCode){
        var rf=s?s.attemptFail('recovery'):{waitSeconds:0};secLog(rf.waitSeconds?'recovery_lock':'recovery_fail');
        submit.disabled=false;
        if(rf.waitSeconds)notice(box,t().err.locked.replace('{s}',rf.waitSeconds));
        return fieldError(codeF.querySelector('input'),t().err.recovery);
      }
      var r=pw.validate();
      if(!r.ok){submit.disabled=false;notice(box,t().err.password);pw.input.focus();return}
      if(confirm.input.value!==pw.input.value){submit.disabled=false;return fieldError(confirm.input,t().err.confirm)}
      if(s)s.attemptReset('recovery');
      hashSecret(pw.input.value).then(function(rec){
        user.password=rec;saveStore(store);startSession(user);
      }).catch(function(){submit.disabled=false;notice(box,t().err.crypto);});
    }).catch(function(){submit.disabled=false;notice(box,t().err.crypto);});
  });
  box.appendChild(form);
  var back=el('<button type="button" class="lx-link">← '+esc(t().back)+'</button>');
  back.addEventListener('click',function(){view='login';renderGate()});box.appendChild(back);
  gateShell(box,t().forgotTitle);
}
function renderWelcomeBack(user){
  var box=el('<div class="lx-view lx-welcome"></div>');
  box.innerHTML='<h2>'+esc(t().welcomeBack)+', '+esc((user.name||'').split(' ')[0])+'! 🌙</h2><p class="lx-tag">'+esc(user.email||maskPhone(user.phone||''))+'</p>';
  var enter=el('<button type="button" class="lx-btn primary">'+esc(t().enter)+'</button>');
  enter.addEventListener('click',function(){clearTimeout(welcomeTimer);enterApp()});
  box.appendChild(enter);
  var sw=el('<button type="button" class="lx-link">'+esc(t().switchAccount)+'</button>');
  sw.addEventListener('click',function(){clearTimeout(welcomeTimer);logoutAndReload(true)});
  box.appendChild(sw);
  gateShell(box,t().welcomeBack);
  welcomeTimer=setTimeout(enterApp,1600);
}
function renderAccount(){
  var user=currentUser();
  var box=el('<div class="lx-view"></div>');
  box.innerHTML='<h2>'+esc(t().account)+'</h2><p class="lx-tag">'+esc(t().signedAs)+' <strong>'+esc(user?user.name:t().guestUser)+'</strong>'+(user?'<br>'+esc(user.email||maskPhone(user.phone||'')):'')+'</p>';
  if(!user){
    var create=el('<button type="button" class="lx-btn primary">'+esc(t().create)+'</button>');
    create.addEventListener('click',function(){view='signup';renderGate()});box.appendChild(create);
    box.appendChild(el('<p class="lx-note">'+esc(t().guestNote)+'</p>'));
  }
  if(user&&user.provider!=='google'){
    var currentRecovery=user.recoveryEmail||(user.recoveryPhone?maskPhone(user.recoveryPhone):'');
    var recBox=el('<div class="lx-field"><label for="lxAccountRecovery">'+esc(t().recoveryContact)+'</label>'+
      '<input id="lxAccountRecovery" autocomplete="email" placeholder="voce@email.com / (11) 98765-4321" value="'+esc(currentRecovery)+'">'+
      '<p class="lx-note">'+esc(t().recoveryContactHelp)+'</p></div>');
    box.appendChild(recBox);
    var saveRec=el('<button type="button" class="lx-btn">'+esc(t().saveRecoveryContact)+'</button>');
    saveRec.addEventListener('click',function(){
      var value=recBox.querySelector('input').value.trim();
      if(!value){delete user.recoveryEmail;delete user.recoveryPhone;saveStore(store);notice(box,t().recoveryContactSaved,'ok');return}
      var owner=findRecoveryUser(value);
      if(owner&&owner.id!==user.id)return fieldError(recBox.querySelector('input'),t().err.exists);
      if(value.indexOf('@')>=0){
        if(!validEmail(value))return fieldError(recBox.querySelector('input'),t().err.email);
        user.recoveryEmail=normalizeEmail(value);delete user.recoveryPhone;
      }else{
        if(!validPhone(value))return fieldError(recBox.querySelector('input'),t().err.phone);
        user.recoveryPhone=normalizePhone(value);delete user.recoveryEmail;
      }
      saveStore(store);notice(box,t().recoveryContactSaved,'ok');
    });
    box.appendChild(saveRec);
  }
  var enter=el('<button type="button" class="lx-btn">'+esc(t().enter)+'</button>');
  enter.addEventListener('click',enterApp);box.appendChild(enter);
  var sw=el('<button type="button" class="lx-btn">'+esc(t().switchAccount)+'</button>');
  sw.addEventListener('click',function(){logoutAndReload(true)});box.appendChild(sw);
  if(user){
    var out=el('<button type="button" class="lx-btn danger">'+esc(t().logout)+'</button>');
    out.addEventListener('click',function(){logoutAndReload(false)});box.appendChild(out);
  }
  box.appendChild(el('<p class="lx-note">'+esc(t().localNote)+'</p>'));
  gateShell(box,t().account);
}
function renderGate(){
  if(!gate)return;
  gate.classList.add('show');
  document.documentElement.classList.add('lx-gated');
  document.documentElement.classList.remove('lx-entered');
  ({home:renderHome,signup:renderSignup,login:renderLogin,forgot:renderForgot,account:renderAccount}[view]||renderHome)();
}
function enterApp(){
  clearTimeout(welcomeTimer);watchSession();touchActivity();
  try{if('scrollRestoration' in history)history.scrollRestoration='manual';window.scrollTo(0,0)}catch(e){}
  if(gate)gate.classList.remove('show');
  document.documentElement.classList.remove('lx-gated');
  document.documentElement.classList.add('lx-entered');
  var user=currentUser();
  try{
    if(typeof state!=='undefined'&&state&&state.settings&&user&&!state.settings.displayName){
      state.settings.displayName=user.name;if(user.email)state.settings.email=user.email;
      if(typeof persist==='function')persist();
      if(typeof applyProfile==='function')applyProfile();
    }
  }catch(e){}
}
function startGoogle(box,forceTry){
  var cloud=cloudApi();
  if(embeddedBrowser()&&!forceTry){
    notice(box,googleFallbackText().title);
    showGoogleFallback(box);
    return;
  }
  if(cloud){
    notice(box,lang()==='en'?'Opening Google… choose your account in the Google window.':(lang()==='es'?'Abriendo Google… elige tu cuenta en la ventana de Google.':'Abrindo o Google… escolha sua conta na janela do Google.'),'ok');
    cloud.signInGoogle().catch(function(e){
      notice(box,cloudErr(e));
      var code=String(e&&e.code||'');
      if(/internal-error|missing-initial-state|unauthorized-domain|operation-not-supported|web-storage-unsupported|popup-blocked/.test(code))showGoogleFallback(box);
    });
    return;
  }
  var clientId=window.LUNEXIA_GOOGLE_CLIENT_ID||'';
  if(!clientId){notice(box,t().err.googleMissing);return}
  notice(box,lang()==='en'?'Opening Google… choose your account in the Google window.':(lang()==='es'?'Abriendo Google… elige tu cuenta en la ventana de Google.':'Abrindo o Google… escolha sua conta na janela do Google.'),'ok');
  var done=false;
  function showButton(){
    if(done)return;
    var holder=box.querySelector('.lx-google-holder');
    if(!holder){holder=el('<div class="lx-google-holder"></div>');box.insertBefore(holder,box.firstChild.nextSibling)}
    try{google.accounts.id.renderButton(holder,{theme:'filled_blue',size:'large',shape:'pill',text:'continue_with',locale:lang()==='pt'?'pt-BR':lang()});}catch(e){}
    notice(box,lang()==='en'?'Tap the Google button below to continue. If no window opens, allow pop-ups for Lunexia and tap again.':(lang()==='es'?'Toca el botón de Google abajo para continuar. Si no se abre ninguna ventana, permite ventanas emergentes para Lunexia y toca de nuevo.':'Toque no botão do Google abaixo para continuar. Se nenhuma janela abrir, permita pop-ups para a Lunexia e toque de novo.'),'ok');
    try{holder.scrollIntoView({block:'center'})}catch(e){}
  }
  function init(){
    try{
      google.accounts.id.initialize({client_id:clientId,callback:function(resp){
        done=true;
        try{handleGoogleCredential(resp)}catch(e){notice(box,t().err.googleFail)}
      }});
      google.accounts.id.prompt(function(notification){
        if(!notification)return;
        if(notification.isNotDisplayed()||notification.isSkippedMoment()||notification.isDismissedMoment())showButton();
      });
      setTimeout(function(){if(!done&&!box.querySelector('.lx-google-holder iframe'))showButton()},3500);
    }catch(e){notice(box,t().err.googleFail)}
  }
  if(window.google&&google.accounts&&google.accounts.id)return init();
  var s=document.createElement('script');
  s.src='https://accounts.google.com/gsi/client';s.async=true;s.defer=true;
  s.onload=init;s.onerror=function(){notice(box,t().err.googleFail)};
  document.head.appendChild(s);
  setTimeout(function(){if(!done&&!(window.google&&google.accounts))notice(box,t().err.googleFail)},8000);
}
function initGate(){
  try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(e){}
  gate=el('<div id="lxGate" class="lx-gate" aria-live="polite"></div>');
  document.body.appendChild(gate);
  var st=sessionState();
  if(st==='expired'||st==='idle'){
    secLog(st==='idle'?'session_idle':'session_expired');clearSession();
    try{sessionStorage.setItem('lunexia.gateNotice',st)}catch(e){}
  }
  var user=currentUser();
  if(user){watchSession();renderWelcomeBack(user)}
  else if(store.session&&store.session.guest){enterApp()}
  else{
    try{var gv=sessionStorage.getItem('lunexia.gateView');sessionStorage.removeItem('lunexia.gateView');
      if(gv==='login')view='login';}catch(e){}
    renderGate();
    try{var ge=sessionStorage.getItem('lunexia.gateGoogleError');var gec=sessionStorage.getItem('lunexia.gateGoogleErrorCode')||'';
      sessionStorage.removeItem('lunexia.gateGoogleError');sessionStorage.removeItem('lunexia.gateGoogleErrorCode');
      if(ge){var gbox=gate.querySelector('.lx-view');if(gbox){notice(gbox,ge);
        if(/internal-error|missing-initial-state|unauthorized-domain|operation-not-supported|web-storage-unsupported/.test(gec))showGoogleFallback(gbox);}}}catch(e){}
    try{var gn=sessionStorage.getItem('lunexia.gateNotice');sessionStorage.removeItem('lunexia.gateNotice');
      if(gn){var box=gate.querySelector('.lx-view');
        if(box)notice(box,gn==='idle'?t().err.sessionIdle:t().err.sessionExpired);}}catch(e){}
  }
  /* Botão "Conta" do topo abre o painel da conta da Lunexia. */
  document.querySelectorAll('button[onclick*="openLogin"]').forEach(function(b){
    b.removeAttribute('onclick');
    b.addEventListener('click',function(){view='account';renderGate()});
  });
  var avatar=document.querySelector('#avatarInitial');
  if(avatar){avatar.style.cursor='pointer';avatar.addEventListener('click',function(){view='account';renderGate()})}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initGate);
else initGate();

window.LunexiaAuth={
  validatePassword:validatePassword,hasObviousSequence:hasObviousSequence,
  hashSecret:hashSecret,verifySecret:verifySecret,makeRecoveryCode:makeRecoveryCode,
  normalizeEmail:normalizeEmail,validEmail:validEmail,normalizePhone:normalizePhone,
  validPhone:validPhone,maskPhone:maskPhone,decodeJwt:decodeJwt,
  handleGoogleCredential:handleGoogleCredential,createAccount:createAccount,
  findUser:findUser,findRecoveryUser:findRecoveryUser,currentUser:currentUser,stateKeyFor:stateKeyFor,
  store:function(){return store},reloadStore:function(){store=loadStore();return store},
  enterApp:enterApp,renderGate:renderGate,signOut:function(){clearTimeout(welcomeTimer);logoutAndReload(false);},switchAccount:function(){clearTimeout(welcomeTimer);logoutAndReload(true);},sessionState:sessionState
};
})();
