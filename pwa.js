/* Lunexia v188 PWA — instalar, navegação inferior e atualização automática segura.
   Não altera funções existentes; só adiciona instalação e atalhos. */
(function(){
'use strict';
var LABELS={
 pt:{install:'🌙 Instalar o aplicativo',installShort:'🌙 Instalar',site:'Utilizar pelo site',ios:'Para instalar: toque em Compartilhar e depois em “Adicionar à Tela de Início”.',android:'Para instalar: toque no menu ⋮ do navegador e depois em “Instalar aplicativo” ou “Adicionar à tela inicial”.',home:'Início',drafts:'Rascunhos',projects:'Projetos',menu:'Menu',lunia:'Lunia'},
 en:{install:'🌙 Install the app',installShort:'🌙 Install',site:'Use the website',ios:'To install: tap Share, then “Add to Home Screen”.',android:'To install: tap the browser ⋮ menu, then “Install app” or “Add to Home screen”.',home:'Home',drafts:'Drafts',projects:'Projects',menu:'Menu',lunia:'Lunia'},
 es:{install:'🌙 Instalar la aplicación',installShort:'🌙 Instalar',site:'Usar el sitio web',ios:'Para instalar: toca Compartir y luego “Añadir a pantalla de inicio”.',android:'Para instalar: toca el menú ⋮ del navegador y luego “Instalar aplicación” o “Añadir a pantalla de inicio”.',home:'Inicio',drafts:'Borradores',projects:'Proyectos',menu:'Menú',lunia:'Lunia'}
};
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){} l=String(l).toLowerCase().slice(0,2); if(!LABELS[l])l=String(navigator.language||'pt').toLowerCase().slice(0,2); return LABELS[l]?l:'pt'}
var t=function(){return LABELS[lang()]};
var UPDATE_LABELS={
 pt:{ready:'Nova versão da Lunexia pronta.',checking:'Carregando… verificando atualização',loadedLatest:'Carregou: última versão',loadedNew:'Carregou: nova versão disponível',loaded:'Carregou a versão',current:'atual',newVersion:'nova',updating:'Carregando a versão nova…',reload:'Atualizar agora',later:'Depois',dirty:'Há edição não salva. Salve o rascunho ou confirme recarregar e perder só esta edição aberta.',shell:'Atualize o aplicativo Lunexia: esta versão antiga do app pode bloquear o login com Google. Instale o APK novo por cima; seus dados ficam.'},
 en:{ready:'A new Lunexia version is ready.',checking:'Loading… checking for updates',loadedLatest:'Loaded: latest version',loadedNew:'Loaded: new version available',loaded:'Loaded version',current:'current',newVersion:'new',updating:'Loading the new version…',reload:'Update now',later:'Later',dirty:'There is an unsaved edit. Save the draft or confirm reloading and losing only this open edit.',shell:'Update the Lunexia app: this old app version may block Google sign-in. Install the new APK over it; your data stays.'},
 es:{ready:'Nueva versión de Lunexia lista.',checking:'Cargando… verificando actualización',loadedLatest:'Cargó: última versión',loadedNew:'Cargó: nueva versión disponible',loaded:'Cargó la versión',current:'actual',newVersion:'nueva',updating:'Cargando la versión nueva…',reload:'Actualizar ahora',later:'Después',dirty:'Hay una edición sin guardar. Guarda el borrador o confirma recargar y perder solo esta edición abierta.',shell:'Actualiza la aplicación Lunexia: esta versión antigua puede bloquear el acceso con Google. Instala el APK nuevo encima; tus datos quedan.'}
};
function ut(){return UPDATE_LABELS[lang()]}
function shellVersion(){var m=String(navigator.userAgent||'').match(/LunexiaApp\/(\d+)\.(\d+)/);return m?Number(m[1])*100+Number(m[2]):0}
function isDirty(){try{return !!(window.LunexiaDraftGuard&&window.LunexiaDraftGuard.isDirty&&window.LunexiaDraftGuard.isDirty())}catch(e){return false}}
var updateShownFor=0,updateCheckInFlight=false,lastUpdateCheck=0,pendingReloadVersion=0,swRegistration=null;
var UPDATE_GUARD_KEY='lunexia.updateGuard.v1',UPDATE_CHECK_COOLDOWN=5*60*1000,UPDATE_BANNER_COOLDOWN=6*60*60*1000;
function readUpdateGuard(){
 var raw='';
 try{raw=localStorage.getItem(UPDATE_GUARD_KEY)||''}catch(e){}
 if(!raw){try{raw=sessionStorage.getItem(UPDATE_GUARD_KEY)||''}catch(e){}}
 try{var g=JSON.parse(raw||'{}');return{version:Number(g.version)||0,attemptedAt:Number(g.attemptedAt)||0,reloads:Number(g.reloads)||0,dismissedAt:Number(g.dismissedAt)||0}}catch(e){return{version:0,attemptedAt:0,reloads:0,dismissedAt:0}}
}
function writeUpdateGuard(g){
 var raw=JSON.stringify(g);
 try{localStorage.setItem(UPDATE_GUARD_KEY,raw)}catch(e){}
 try{sessionStorage.setItem(UPDATE_GUARD_KEY,raw);sessionStorage.setItem('lunexia.updatedTo',String(g.version||''))}catch(e){}
}
function shouldAutoReload(local,remote,guard){
 return remote>local&&!(guard&&guard.version===remote&&guard.reloads>=1);
}
window.LunexiaUpdateGuard={shouldAutoReload:shouldAutoReload,read:readUpdateGuard};
var updateState={phase:'idle',current:Number(window.LUNEXIA_VERSION)||0,remote:0};
function setUpdateState(phase,remote){
 updateState={phase:phase,current:Number(window.LUNEXIA_VERSION)||0,remote:Number(remote)||updateState.remote||0};
 try{window.dispatchEvent(new CustomEvent('lunexia:update-state',{detail:updateState}))}catch(e){}
 return updateState;
}
function showLoadedToast(){
 var target=0;try{target=Number(sessionStorage.getItem('lunexia.updatedTo'))||0}catch(e){}
 var local=Number(window.LUNEXIA_VERSION)||0;
 if(!target||target!==local||!document.body)return;
 try{sessionStorage.removeItem('lunexia.updatedTo')}catch(e){}
 setUpdateState('loaded',local);
 var toast=document.createElement('div');toast.className='lx-loaded-toast';toast.setAttribute('role','status');
 toast.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:100001;max-width:560px;margin:auto;background:linear-gradient(135deg,#17113d,#3b1d7a);color:#fff;border:1px solid #f5c451;border-radius:16px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,.45);font:700 14px system-ui,sans-serif;text-align:center';
 toast.textContent='✅ '+ut().loaded+' v'+local;document.body.appendChild(toast);
 setTimeout(function(){toast.remove()},6000);
}
function markReloadAttempt(version){
 var g=readUpdateGuard();
 if(g.version!==version)g={version:version,attemptedAt:0,reloads:0,dismissedAt:0};
 g.attemptedAt=Date.now();g.reloads=(g.reloads||0)+1;writeUpdateGuard(g);return g;
}
function reloadOnceForVersion(version,manual){
 var g=readUpdateGuard();
 if(!manual&&!shouldAutoReload(Number(window.LUNEXIA_VERSION)||0,version,g)){showUpdateBanner(version,false);return Promise.resolve(false)}
 if(pendingReloadVersion===version)return Promise.resolve(false);
 pendingReloadVersion=version;markReloadAttempt(version);setUpdateState('applying',version);
 function go(){
  var done=false;
  function nav(){if(done)return;done=true;try{var u=new URL(location.href);u.searchParams.set('lxv',String(version));location.replace(u.toString())}catch(e){location.reload()}}
  var jobs=[];
  try{if(window.caches&&caches.keys)jobs.push(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k.indexOf('lunexia-')===0}).map(function(k){return caches.delete(k)}))}))}catch(e){}
  try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.update().catch(function(){})}))}))}catch(e){}
  if(jobs.length){Promise.all(jobs).then(nav).catch(nav);setTimeout(nav,2500)}else nav();
 }
 if(swRegistration&&swRegistration.waiting){
  try{swRegistration.waiting.postMessage({type:'SKIP_WAITING'})}catch(e){}
  return new Promise(function(resolve){setTimeout(function(){go();resolve(true)},1200)});
 }
 go();return Promise.resolve(true);
}
function showUpdateBanner(version,shellOnly){
 if(!document.body||updateShownFor===version)return;
 var guard=readUpdateGuard();
 if(!shellOnly&&guard.version===version&&((guard.dismissedAt&&Date.now()-guard.dismissedAt<UPDATE_BANNER_COOLDOWN)||guard.reloads>=1))return;
 updateShownFor=version;
 var old=document.querySelector('.lx-update-banner');if(old)old.remove();
 var bar=document.createElement('div');bar.className='lx-update-banner';bar.setAttribute('role','status');
 bar.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:100001;max-width:560px;margin:auto;background:linear-gradient(135deg,#17113d,#3b1d7a);color:#fff;border:1px solid #f5c451;border-radius:16px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,.45);font:600 14px system-ui,sans-serif';
 var msg=document.createElement('div');msg.textContent=shellOnly?ut().shell:('⬆️ '+ut().loadedNew+': v'+version+' · '+ut().current+' v'+(Number(window.LUNEXIA_VERSION)||0));bar.appendChild(msg);
 var row=document.createElement('div');row.style.cssText='display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
 if(!shellOnly){
  var go=document.createElement('button');go.type='button';go.textContent=ut().reload;
  go.style.cssText='background:#f5c451;color:#17113d;border:0;border-radius:999px;padding:9px 16px;font-weight:800';
  go.addEventListener('click',function(){
   if(isDirty()&&!window.confirm(ut().dirty))return;
   bar.remove();updateShownFor=0;
   var toast=document.createElement('div');toast.className='lx-updating-toast';toast.setAttribute('role','status');
   toast.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:100001;max-width:560px;margin:auto;background:linear-gradient(135deg,#17113d,#3b1d7a);color:#fff;border:1px solid #f5c451;border-radius:16px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,.45);font:600 14px system-ui,sans-serif;text-align:center';
   toast.textContent='⏳ '+ut().updating+' v'+version+' · '+ut().current+' v'+(Number(window.LUNEXIA_VERSION)||0)+'…';document.body.appendChild(toast);
   reloadOnceForVersion(version,true);
  });row.appendChild(go);
 }
 var later=document.createElement('button');later.type='button';later.textContent=ut().later;
 later.style.cssText='background:transparent;color:#fff;border:1px solid rgba(255,255,255,.55);border-radius:999px;padding:9px 16px;font-weight:700';
 later.addEventListener('click',function(){
  bar.remove();
  if(!shellOnly){var g=readUpdateGuard();if(g.version!==version)g={version:version,attemptedAt:0,reloads:0,dismissedAt:0};g.dismissedAt=Date.now();writeUpdateGuard(g)}
 });
 row.appendChild(later);bar.appendChild(row);document.body.appendChild(bar);
}
function checkVersion(force,manual){
 var local=Number(window.LUNEXIA_VERSION)||0;
 if(location.protocol.indexOf('http')!==0){setUpdateState('error',0);return Promise.resolve(updateState)}
 if(updateCheckInFlight)return Promise.resolve(updateState);
 var now=Date.now();
 if(!force&&now-lastUpdateCheck<UPDATE_CHECK_COOLDOWN)return Promise.resolve(updateState);
 lastUpdateCheck=now;updateCheckInFlight=true;setUpdateState('checking',0);
 if(swRegistration&&swRegistration.update)swRegistration.update().catch(function(){});
 return fetch('version.json?ts='+now,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('version');return r.json()}).then(function(v){
  var minShell=String(v.minAndroidShell||'2.0').split('.');var minNum=Number(minShell[0])*100+Number(minShell[1]||0);
  if(shellVersion()>0&&shellVersion()<minNum){setUpdateState('new',Number(v.version)||0);showUpdateBanner('shell'+minNum,true);return updateState}
  var remote=Number(v.version)||0;
  if(remote<=local){
   var g=readUpdateGuard();
   if(g.version&&g.version<=local)writeUpdateGuard({version:local,attemptedAt:g.attemptedAt||0,reloads:0,dismissedAt:0});
   var old=document.querySelector('.lx-update-banner');if(old)old.remove();updateShownFor=0;
   return setUpdateState('latest',remote||local);
  }
  setUpdateState('new',remote);
  if(manual||isDirty()||!shouldAutoReload(local,remote,readUpdateGuard()))showUpdateBanner(remote,false);
  else reloadOnceForVersion(remote,false);
  return updateState;
 }).catch(function(){return setUpdateState('error',0)}).then(function(st){updateCheckInFlight=false;return st});
}
function applyUpdate(version){
 version=Number(version)||updateState.remote||0;
 if(!version)return checkVersion(true,true);
 if(isDirty()&&!window.confirm(ut().dirty))return Promise.resolve(updateState);
 setUpdateState('applying',version);
 return reloadOnceForVersion(version,true).then(function(){return updateState});
}
window.LunexiaUpdates={check:function(manual){return checkVersion(true,manual!==false)},apply:applyUpdate,state:function(){return updateState},current:function(){return Number(window.LUNEXIA_VERSION)||0}};
var standalone=window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
var deferred=null;

/* Amanda: instalar SOMENTE na tela de abertura/criar conta.
   Nenhum botão Instalar na home/topbar. */
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;paintGate()});
window.addEventListener('appinstalled',function(){deferred=null;standalone=true;document.querySelectorAll('.lx-install-box').forEach(function(e){e.remove()})});


/* Instalar na tela de entrada/criar conta */
function installBox(){
 if(standalone)return null;
 var box=document.createElement('div');box.className='lx-install-box';
 box.innerHTML='<div class="lx-install-choice"><button type="button" class="install-app-btn lx-install-btn"></button><button type="button" class="lx-site-btn"></button></div><p class="lx-install-hint" role="status" hidden></p>';
 var b=box.querySelector('.lx-install-btn'),sb=box.querySelector('.lx-site-btn'),h=box.querySelector('p');
 b.textContent=t().install;sb.textContent=t().site;
 b.addEventListener('click',function(){
  if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null}).catch(function(){})}
  else{var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);h.textContent=ios?t().ios:t().android;h.hidden=false}
 });
 sb.addEventListener('click',function(){
  box.remove();
  var first=document.querySelector('#lxGate .lx-actions .lx-btn, #lxGate .lx-body input, #lxGate .lx-body button');
  if(first){first.scrollIntoView({behavior:'smooth',block:'center'});try{first.focus({preventScroll:true})}catch(e){}}
 });
 return box;
}
function paintGate(){
 document.querySelectorAll('#lxGate .lx-card').forEach(function(card){
  /* Amanda: instalar só na abertura/criar conta — não em Entrar/recuperar. */
  var view=card.getAttribute('data-lx-view')||'home';
  if(view!=='home'&&view!=='signup')return;
  if(card.querySelector('.lx-install-box'))return;
  var box=installBox();if(!box)return;
  /* v139: logo depois do hero, visível sem caçar rolagem (antes ficava
     no fim do cartão, cortado abaixo da dobra). */
  var hero=card.querySelector('.lx-hero'),body=card.querySelector('.lx-body');
  if(body)card.insertBefore(box,body);
  else if(hero&&hero.nextSibling)card.insertBefore(box,hero.nextSibling);
  else card.appendChild(box);
 });
}

/* Navegação inferior (só aparece no celular, via responsive.css) */
function makeBottomNav(){
 if(!document.querySelector('.sidebar')||document.querySelector('.bottom-nav'))return;
 var nav=document.createElement('nav');nav.className='bottom-nav';nav.setAttribute('aria-label','Lunexia');
 var items=[
  {view:'home',icon:'🏠',key:'home'},
  {view:'drafts',icon:'🌙',key:'drafts'},
  {view:'lunia',icon:'✨',key:'lunia',cls:'bn-lunia'},
  {view:'projects',icon:'📁',key:'projects'},
  {view:'menu',icon:'☰',key:'menu'}
 ];
 items.forEach(function(it){
  var b=document.createElement('button');b.type='button';b.dataset.view=it.view;if(it.cls)b.className=it.cls;
  b.innerHTML='<span class="bn-icon" aria-hidden="true">'+it.icon+'</span><span class="bn-label"></span>';
  b.querySelector('.bn-label').textContent=t()[it.key];b.dataset.labelKey=it.key;
  b.addEventListener('click',function(){
   if(it.view==='lunia'){if(window.toggleLunia)window.toggleLunia(true)}
   else if(it.view==='menu'){var tg=document.querySelector('#menuToggle');if(tg)tg.click()}
   else if(window.showView){window.showView(it.view);window.scrollTo({top:0,behavior:'smooth'})}
   syncActive();
  });
  nav.appendChild(b);
 });
 document.body.appendChild(nav);
 function syncActive(){
  var active=document.querySelector('.view.active');
  nav.querySelectorAll('button').forEach(function(b){b.classList.toggle('active',!!active&&b.dataset.view===active.id)});
 }
 syncActive();
 if(window.MutationObserver){
  var mo=new MutationObserver(syncActive);
  document.querySelectorAll('.view').forEach(function(v){mo.observe(v,{attributes:true,attributeFilter:['class']})});
 }
}
function relabel(){
 document.querySelectorAll('.lx-install-box').forEach(function(box){
  var b=box.querySelector('.lx-install-btn'),sb=box.querySelector('.lx-site-btn'),h=box.querySelector('.lx-install-hint');
  if(b)b.textContent=t().install;
  if(sb)sb.textContent=t().site;
  if(h&&!h.hidden)h.textContent=/iphone|ipad|ipod/i.test(navigator.userAgent)?t().ios:t().android;});
 document.querySelectorAll('.bottom-nav .bn-label').forEach(function(el){var k=el.parentElement.dataset.labelKey;if(k)el.textContent=t()[k]});
}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='langSelect')setTimeout(relabel,0)});
document.addEventListener('lunexia:langchange',function(){setTimeout(relabel,0)});
window.addEventListener('lunexia:langchange',function(){setTimeout(relabel,0)});
window.addEventListener('storage',function(e){if(e.key==='lunexia.lang')relabel()});

function init(){showLoadedToast();makeBottomNav();paintGate();relabel();[600,1800,3400].forEach(function(ms){setTimeout(function(){paintGate();relabel()},ms)});window.addEventListener('resize',relabel);if(window.MutationObserver){var gateMo=new MutationObserver(function(){paintGate();if(!document.querySelector('#lxGate'))gateMo.disconnect()});gateMo.observe(document.body,{childList:true,subtree:true});setTimeout(function(){gateMo.disconnect()},30000)}
 if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){
  navigator.serviceWorker.register('sw.js').then(function(reg){swRegistration=reg;
   function upd(force){if(!force&&Date.now()-lastUpdateCheck<UPDATE_CHECK_COOLDOWN)return;if(reg&&reg.update)reg.update().catch(function(){});checkVersion(force)}
   upd(true);setInterval(upd,60*60*1000);
   document.addEventListener('visibilitychange',function(){if(!document.hidden)upd(false)});
   window.addEventListener('focus',function(){upd(false)});window.addEventListener('online',function(){upd(false)});
   if(reg)reg.addEventListener('updatefound',function(){
    var nw=reg.installing;if(!nw)return;
    nw.addEventListener('statechange',function(){if(nw.state==='installed'&&navigator.serviceWorker.controller)checkVersion(true)});
   });
  }).catch(function(){checkVersion()});
  var refreshing=false;
  navigator.serviceWorker.addEventListener('controllerchange',function(){
   /* controllerchange sozinho nunca recarrega: só completa uma atualização
      já autorizada pela trava de versão. Isso mata o loop entrada/tour. */
   if(!pendingReloadVersion||refreshing||isDirty())return;
   refreshing=true;location.reload();
  });
 }else{checkVersion(true);setInterval(function(){checkVersion(false)},60*60*1000)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
