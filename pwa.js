/* Lunexia v134 PWA — instalar, navegação inferior e atualização automática segura.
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
 pt:{ready:'Nova versão da Lunexia pronta.',reload:'Atualizar agora',later:'Depois',dirty:'Há edição não salva. Salve o rascunho ou confirme recarregar e perder só esta edição aberta.',shell:'Atualize o aplicativo Lunexia: esta versão antiga do app pode bloquear o login com Google. Instale o APK novo por cima; seus dados ficam.'},
 en:{ready:'A new Lunexia version is ready.',reload:'Update now',later:'Later',dirty:'There is an unsaved edit. Save the draft or confirm reloading and losing only this open edit.',shell:'Update the Lunexia app: this old app version may block Google sign-in. Install the new APK over it; your data stays.'},
 es:{ready:'Nueva versión de Lunexia lista.',reload:'Actualizar ahora',later:'Después',dirty:'Hay una edición sin guardar. Guarda el borrador o confirma recargar y perder solo esta edición abierta.',shell:'Actualiza la aplicación Lunexia: esta versión antigua puede bloquear el acceso con Google. Instala el APK nuevo encima; tus datos quedan.'}
};
function ut(){return UPDATE_LABELS[lang()]}
function shellVersion(){var m=String(navigator.userAgent||'').match(/LunexiaApp\/(\d+)\.(\d+)/);return m?Number(m[1])*100+Number(m[2]):0}
function isDirty(){try{return !!(window.LunexiaDraftGuard&&window.LunexiaDraftGuard.isDirty&&window.LunexiaDraftGuard.isDirty())}catch(e){return false}}
var updateShownFor=0;
function showUpdateBanner(version,shellOnly){
 if(!document.body||updateShownFor===version)return;updateShownFor=version;
 var old=document.querySelector('.lx-update-banner');if(old)old.remove();
 var bar=document.createElement('div');bar.className='lx-update-banner';bar.setAttribute('role','status');
 bar.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:100001;max-width:560px;margin:auto;background:linear-gradient(135deg,#17113d,#3b1d7a);color:#fff;border:1px solid #f5c451;border-radius:16px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,.45);font:600 14px system-ui,sans-serif';
 var msg=document.createElement('div');msg.textContent=shellOnly?ut().shell:ut().ready;bar.appendChild(msg);
 var row=document.createElement('div');row.style.cssText='display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
 if(!shellOnly){
  var go=document.createElement('button');go.type='button';go.textContent=ut().reload;
  go.style.cssText='background:#f5c451;color:#17113d;border:0;border-radius:999px;padding:9px 16px;font-weight:800';
  go.addEventListener('click',function(){
   if(isDirty()&&!window.confirm(ut().dirty))return;
   try{sessionStorage.setItem('lunexia.updatedTo',String(version))}catch(e){}
   location.reload();
  });row.appendChild(go);
 }
 var later=document.createElement('button');later.type='button';later.textContent=ut().later;
 later.style.cssText='background:transparent;color:#fff;border:1px solid rgba(255,255,255,.55);border-radius:999px;padding:9px 16px;font-weight:700';
 later.addEventListener('click',function(){bar.remove();updateShownFor=0});
 row.appendChild(later);bar.appendChild(row);document.body.appendChild(bar);
}
function checkVersion(){
 if(location.protocol.indexOf('http')!==0)return;
 fetch('version.json?ts='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(v){
  if(!v)return;
  var minShell=String(v.minAndroidShell||'2.0').split('.');var minNum=Number(minShell[0])*100+Number(minShell[1]||0);
  if(shellVersion()>0&&shellVersion()<minNum){showUpdateBanner('shell'+minNum,true);return}
  var remote=Number(v.version)||0,local=Number(window.LUNEXIA_VERSION)||0;
  if(remote>local){
   if(isDirty()){showUpdateBanner(remote,false)}
   else{
    var already='';try{already=sessionStorage.getItem('lunexia.updatedTo')||''}catch(e){}
    if(already!==String(remote)){try{sessionStorage.setItem('lunexia.updatedTo',String(remote))}catch(e){}location.reload()}
    else showUpdateBanner(remote,false);
   }
  }
 }).catch(function(){});
}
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
  if(card.querySelector('.lx-install-box'))return;
  var box=installBox();if(!box)return;
  var lang=card.querySelector('.lx-lang');
  if(lang)card.insertBefore(box,lang);else card.appendChild(box);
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

function init(){makeBottomNav();paintGate();relabel();[600,1800,3400].forEach(function(ms){setTimeout(function(){paintGate();relabel()},ms)});window.addEventListener('resize',relabel);if(window.MutationObserver){new MutationObserver(paintGate).observe(document.body,{childList:true,subtree:true})}
 if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){
  navigator.serviceWorker.register('sw.js').then(function(reg){
   function upd(){if(reg&&reg.update)reg.update().catch(function(){});checkVersion()}
   upd();setInterval(upd,60*60*1000);
   document.addEventListener('visibilitychange',function(){if(!document.hidden)upd()});
   window.addEventListener('focus',upd);window.addEventListener('online',upd);
   if(reg)reg.addEventListener('updatefound',function(){
    var nw=reg.installing;if(!nw)return;
    nw.addEventListener('statechange',function(){if(nw.state==='installed'&&navigator.serviceWorker.controller)checkVersion()});
   });
  }).catch(function(){checkVersion()});
  var refreshing=false;
  navigator.serviceWorker.addEventListener('controllerchange',function(){
   if(refreshing||isDirty())return;refreshing=true;location.reload();
  });
 }else{checkVersion();setInterval(checkVersion,60*60*1000)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
