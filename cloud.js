/* Lunexia v131 · LX131-AA-CLOUD2 · Criadora: Amanda Ashiley · Todos os direitos reservados.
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
var auth=null,db=null,fbUser=null,ready=false,syncing=false,lastStatus='local',lastError='',timer=null,unsub=null,pendingMsg='',pendingOk=false;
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
  if(/^(password|recovery|recoveryCode|deviceKey|creator|creatorKeyword|keyword|secret|token|credential|googleSub)$/i.test(k))return;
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
 if(!fbUser)return L('Entre na nuvem para sincronizar entre aparelhos.','Sign in to the cloud to sync across devices.','Entra en la nube para sincronizar entre aparatos.');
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
 var base='https://www.gstatic.com/firebasejs/'+SDK+'/';
 return loadScript(base+'firebase-app-compat.js').then(function(){return loadScript(base+'firebase-auth-compat.js')})
 .then(function(){return loadScript(base+'firebase-firestore-compat.js')}).then(function(){
  if(!window.firebase.apps.length)window.firebase.initializeApp(config);
  auth=window.firebase.auth();db=window.firebase.firestore();
  try{db.enablePersistence({synchronizeTabs:true}).catch(function(){})}catch(e){}
  ready=true;
  auth.onAuthStateChanged(function(u){fbUser=u||null;renderPanels();if(u)schedule(300);else setStatus('local')});
  /* Volta do login por redirecionamento (fallback quando o popup é bloqueado). */
  auth.getRedirectResult().then(function(r){
   if(r&&r.user){pendingMsg=L('Conta da nuvem conectada. Sincronizando seus projetos…','Cloud account connected. Syncing your projects…','Cuenta de la nube conectada. Sincronizando tus proyectos…');pendingOk=true;afterCloudLogin(r.user)}
  }).catch(function(e){pendingMsg=friendlyError(e);pendingOk=false;setStatus('error',pendingMsg);renderPanels()});
  return true;
 }).catch(function(e){setStatus('error',L('Verifique a internet e tente de novo.','Check your connection and try again.','Revisa internet e inténtalo de nuevo.'));return false});
}
function linkLocalSession(u){
 /* Cria/vincula a sessão local à conta da nuvem para o estado abrir na chave certa.
    Nenhuma senha é guardada aqui: quem autentica é o Firebase. */
 try{
  var store=JSON.parse(localStorage.getItem('lunexia.auth.v1')||'{"users":[],"session":null}');
  store.users=Array.isArray(store.users)?store.users:[];
  var email=String(u.email||'').toLowerCase();
  var user=store.users.find(function(x){return x.firebaseUid===u.uid})||store.users.find(function(x){return email&&String(x.email||'').toLowerCase()===email});
  if(!user){user={id:'fb'+u.uid.slice(0,24),provider:'firebase',created:Date.now()};store.users.push(user)}
  user.firebaseUid=u.uid;user.email=email||user.email||'';user.name=String(u.displayName||user.name||email.split('@')[0]||'Lunexia').slice(0,120);
  if(u.photoURL&&/^https:\/\//.test(u.photoURL))user.picture=String(u.photoURL).slice(0,500);
  var now=Date.now();store.session={userId:user.id,provider:'firebase',at:now,lastActivity:now,expiresAt:now+30*24*60*60*1000};
  localStorage.setItem('lunexia.auth.v1',JSON.stringify(store));
  return user;
 }catch(e){return null}
}
function afterCloudLogin(u){
 var before=localId(),linked=linkLocalSession(u);
 var meta=loadMeta();meta.uid=u.uid;meta.email=u.email||'';saveMeta(meta);
 if(linked&&before!==linked.id){location.reload();return}
 schedule(100);
}
function signInGoogle(){
 return initFirebase().then(function(ok){
  if(!ok)throw{code:'lunexia/cloud-unavailable'};
  var p=new window.firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  return auth.signInWithPopup(p).catch(function(e){
   var code=String(e&&e.code||'');
   /* Popup bloqueado/sem suporte (app/WebView): redireciona em vez de falhar calado. */
   if(code.indexOf('popup-blocked')>=0||code.indexOf('operation-not-supported')>=0||code.indexOf('web-storage-unsupported')>=0){
    pendingMsg=L('A janela do Google foi bloqueada aqui. Redirecionando para entrar com Google…','The Google window was blocked here. Redirecting to sign in with Google…','La ventana de Google fue bloqueada aquí. Redirigiendo para entrar con Google…');
    pendingOk=true;renderPanels();
    return auth.signInWithRedirect(p).then(function(){return null});
   }
   throw e;
  });
 }).then(function(r){if(r&&r.user){afterCloudLogin(r.user);return r.user}return null});
}
function signInEmail(email,password,create){
 return initFirebase().then(function(ok){if(!ok)throw new Error('config');
  return create?auth.createUserWithEmailAndPassword(email,password):auth.signInWithEmailAndPassword(email,password);
 }).then(function(r){afterCloudLogin(r.user);return r.user});
}
function resetPassword(email){return initFirebase().then(function(ok){if(!ok)throw new Error('config');return auth.sendPasswordResetEmail(email)})}
function signOutCloud(){if(unsub){unsub();unsub=null}return auth?auth.signOut():Promise.resolve()}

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
 return userRef().collection('meta').doc('profile').set({schema:1,rev:rev,hash:h,payload:payload,deviceId:deviceId(),updatedAt:window.firebase.firestore.FieldValue.serverTimestamp()})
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
 if(code.indexOf('network')>=0)return L('Sem internet agora. Tente de novo.','Offline now. Try again.','Sin internet ahora. Inténtalo de nuevo.');
 return L('Não consegui concluir agora. Tente de novo.','Could not finish now. Try again.','No pude terminar ahora. Inténtalo de nuevo.');
}
function panelHtml(){
 var meta=loadMeta(),used=0;Object.keys(meta.known).forEach(function(id){used+=Number(meta.known[id].bytes)||0});
 var h='<h3>☁️ '+esc(L('Nuvem Lunexia','Lunexia Cloud','Nube Lunexia'))+' <span class="lx-cloud-badge">'+esc(L('recomendado','recommended','recomendado'))+'</span></h3><p class="lx-cloud-status" role="status">'+esc(statusText())+'</p>';
 h+='<p>'+esc(L('Crie num aparelho e continue em outro com a mesma conta. Rascunho só sincroniza depois de “Salvar rascunho”.','Create on one device and continue on another with the same account. Drafts sync only after “Save draft”.','Crea en un aparato y sigue en otro con la misma cuenta. El borrador sincroniza solo tras “Guardar borrador”.'))+'</p>';
 h+='<small>'+esc(L('Limite gratuito inicial: ','Free initial limit: ','Límite gratuito inicial: ')+fmtBytes(quota)+' · '+L('usado nesta conta: ','used in this account: ','usado en esta cuenta: ')+fmtBytes(used)+'. '+L('Vídeo/foto pesada acima do limite fica só neste aparelho, com aviso.','Heavy video/photo above the limit stays only on this device, with a notice.','Video/foto pesada sobre el límite queda solo en este aparato, con aviso.'))+'</small>';
 if(validConfig(config)&&!fbUser){
  h+='<div class="lx-cloud-actions"><button type="button" class="primary" data-cloud-google>G · '+esc(L('Continuar com Google na nuvem','Continue with Google in the cloud','Continuar con Google en la nube'))+'</button></div>';
  h+='<form data-cloud-form><label>'+esc(L('E-mail','Email','Correo'))+'<input name="email" type="email" autocomplete="email" required></label>'+
     '<label>'+esc(L('Senha da nuvem','Cloud password','Contraseña de la nube'))+'<input name="password" type="password" autocomplete="current-password" required minlength="8"></label>'+
     '<div class="lx-cloud-actions"><button type="submit" class="primary">'+esc(L('Entrar','Sign in','Entrar'))+'</button>'+
     '<button type="button" data-cloud-create>'+esc(L('Criar conta na nuvem','Create cloud account','Crear cuenta en la nube'))+'</button>'+
     '<button type="button" data-cloud-reset>'+esc(L('Esqueci a senha','Forgot password','Olvidé la contraseña'))+'</button></div></form>';
 }
 if(fbUser){
  h+='<p>'+esc(fbUser.email||'')+'</p><div class="lx-cloud-actions"><button type="button" class="primary" data-cloud-sync>'+esc(L('Sincronizar agora','Sync now','Sincronizar ahora'))+'</button>'+
     '<button type="button" data-cloud-signout>'+esc(L('Sair da nuvem','Sign out of cloud','Salir de la nube'))+'</button>'+
     '<button type="button" data-cloud-delete>'+esc(L('Apagar meus dados da nuvem','Delete my cloud data','Borrar mis datos de la nube'))+'</button></div>';
 }
 h+='<p class="lx-cloud-msg '+(pendingMsg?(pendingOk?'lx-cloud-ok':'lx-cloud-error'):'')+'" role="alert">'+esc(pendingMsg)+'</p>';
 return h;
}
function wirePanel(box){
 function msg(text,ok){pendingMsg=text;pendingOk=!!ok;var el=box.querySelector('.lx-cloud-msg');if(el){el.textContent=text;el.className='lx-cloud-msg '+(ok?'lx-cloud-ok':'lx-cloud-error')}}
 function busy(fn){return function(ev){ev.preventDefault();
  box.querySelectorAll('button').forEach(function(b){b.disabled=true});
  msg(L('Abrindo… aguarde um instante.','Opening… just a moment.','Abriendo… espera un momento.'),true);
  Promise.resolve().then(fn).then(function(){
   if(pendingMsg.indexOf('Abrindo')===0||pendingMsg.indexOf('Opening')===0||pendingMsg.indexOf('Abriendo')===0){pendingMsg='';pendingOk=false}
  }).catch(function(e){msg(friendlyError(e),false)}).then(function(){renderPanels()})}}
 var g=box.querySelector('[data-cloud-google]');if(g)g.addEventListener('click',busy(signInGoogle));
 var form=box.querySelector('[data-cloud-form]');
 if(form){
  form.addEventListener('submit',busy(function(){return signInEmail(form.email.value.trim(),form.password.value,false)}));
  box.querySelector('[data-cloud-create]').addEventListener('click',busy(function(){
   var pw=form.password.value;
   if(!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/.test(pw))throw{code:'auth/weak-password'};
   return signInEmail(form.email.value.trim(),pw,true);
  }));
  box.querySelector('[data-cloud-reset]').addEventListener('click',busy(function(){
   if(!form.email.value.trim())throw{code:'auth/invalid-email'};
   return resetPassword(form.email.value.trim()).then(function(){msg(L('Enviamos o link de recuperação para seu e-mail.','We sent a recovery link to your email.','Enviamos el enlace de recuperación a tu correo.'),true)});
  }));
 }
 var s=box.querySelector('[data-cloud-sync]');if(s)s.addEventListener('click',busy(function(){return syncNow(false)}));
 var out=box.querySelector('[data-cloud-signout]');if(out)out.addEventListener('click',busy(signOutCloud));
 var del=box.querySelector('[data-cloud-delete]');if(del)del.addEventListener('click',function(){
  if(!confirm(L('Apagar todos os seus projetos e perfil da nuvem? Os deste aparelho ficam.','Delete all your cloud projects and profile? Those on this device stay.','¿Borrar todos tus proyectos y perfil de la nube? Los de este aparato quedan.')))return;
  busy(deleteCloudData)();
 });
}
function renderPanels(){
 document.querySelectorAll('[data-lx-cloud-panel]').forEach(function(box){box.innerHTML=panelHtml();wirePanel(box)});
}
function injectPanels(){
 /* Tela de entrada: nuvem primeiro (visível sem rolar), conta local como alternativa clara. */
 var gate=document.querySelector('.lx-gate .lx-view, #lxGate .lx-view');
 if(gate&&!gate.querySelector('[data-lx-cloud-panel]')){
  var p=document.createElement('section');p.className='lx-cloud';p.dataset.lxCloudPanel='1';
  var anchor=gate.querySelector('.lx-tag')||gate.querySelector('h2');
  if(anchor&&anchor.parentElement===gate)gate.insertBefore(p,anchor.nextSibling);else gate.insertBefore(p,gate.firstChild);
  if(!gate.querySelector('.lx-local-divider')){
   var d=document.createElement('p');d.className='lx-local-divider';
   d.textContent=L('Ou use só neste aparelho (conta local, sem sincronizar):','Or use this device only (local account, no sync):','O usa solo este aparato (cuenta local, sin sincronizar):');
   gate.insertBefore(d,p.nextSibling);
  }
 }
 /* Configurações: nuvem no topo do painel. */
 document.querySelectorAll('[data-lx-settings-panel="privacy"],[data-lx-settings-panel="account"],[data-lx-settings-panel="data"]').forEach(function(host){
  if(!host.querySelector('[data-lx-cloud-panel]')){
   var p=document.createElement('section');p.className='lx-cloud';p.dataset.lxCloudPanel='1';
   host.insertBefore(p,host.firstChild);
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
 .then(function(){var m=loadMeta();m.known={};m.profileHash=null;m.profileRev=0;m.migrationApproved=false;m.queue=[];saveMeta(m);setStatus('local');return true});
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
 version:'131',configured:function(){return validConfig(config)},user:function(){return fbUser?{uid:fbUser.uid,email:fbUser.email||''}:null},
 status:function(){return{status:lastStatus,error:lastError,configured:validConfig(config),signedIn:!!fbUser,quota:quota}},
 signInGoogle:signInGoogle,signInEmail:signInEmail,resetPassword:resetPassword,signOut:signOutCloud,
 syncNow:syncNow,deleteCloudData:deleteCloudData,renderPanels:renderPanels,
 _test:{validConfig:validConfig,stripSecrets:stripSecrets,cleanProject:cleanProject,eligible:eligible,chunksOf:chunksOf,hash:hash,conflictCopy:conflictCopy}
};
})();
