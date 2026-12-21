/* Lunexia PWA — instalar aplicativo + navegação inferior no celular.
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
var standalone=window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
var deferred=null,btn=null,hint=null;

function installLabel(){return window.innerWidth<640?t().installShort:t().install}
function ensureVisibleHost(){
 if(!btn||standalone)return;
 var host=document.querySelector('.lx-top-right')||document.querySelector('.topbar');
 if(host&&btn.parentElement!==host)host.insertBefore(btn,host.firstChild);
 btn.hidden=false;
}
function makeButton(){
 if(standalone)return;
 /* um único botão no topo, visível: sem duplicado escondido */
 var existing=document.querySelectorAll('#installAppBtn');
 if(btn&&document.body.contains(btn)){btn.hidden=false;
  existing.forEach(function(e){if(e!==btn)e.remove()});return;}
 if(existing.length){btn=existing[0];
  existing.forEach(function(e,i){if(i>0)e.remove()});
  if(btn.dataset.lxInstallBound){btn.hidden=false;btn.textContent=t().install;return;}}
 else{btn=document.createElement('button');
  btn.type='button';btn.className='install-app-btn';btn.id='installAppBtn';
  /* .top-actions fica display:none na home: o botão vai para a
     topbar visível (.lx-top-right), nunca escondido/duplicado. */
  var host=document.querySelector('.lx-top-right')||document.querySelector('.topbar')||document.querySelector('header .actions')||document.querySelector('nav');
  if(host)host.appendChild(btn);else document.body.appendChild(btn);}
 btn.hidden=false;btn.textContent=installLabel();btn.dataset.lxInstallBound='1';ensureVisibleHost();
 if(!hint||!document.body.contains(hint)){
  hint=document.createElement('div');hint.className='install-hint';hint.hidden=true;hint.setAttribute('role','status');
  document.body.appendChild(hint);}
 btn.addEventListener('click',function(){
  if(deferred){var d=deferred;deferred=null;d.prompt();
   d.userChoice.then(function(c){if(c&&c.outcome==='accepted'){btn.hidden=true;hint.hidden=true}}).catch(function(){})}
  else{var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
   hint.textContent=ios?t().ios:t().android;hint.hidden=!hint.hidden}
 });
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;makeButton();if(btn&&!standalone)btn.hidden=false});
window.addEventListener('appinstalled',function(){deferred=null;standalone=true;if(btn)btn.hidden=true;if(hint)hint.hidden=true;document.querySelectorAll('.lx-install-box').forEach(function(e){e.remove()})});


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
 if(btn&&!standalone){ensureVisibleHost();btn.textContent=installLabel();}
 document.querySelectorAll('.lx-install-box').forEach(function(box){
  var b=box.querySelector('.lx-install-btn'),sb=box.querySelector('.lx-site-btn'),h=box.querySelector('.lx-install-hint');
  if(b)b.textContent=t().install;
  if(sb)sb.textContent=t().site;
  if(h&&!h.hidden)h.textContent=/iphone|ipad|ipod/i.test(navigator.userAgent)?t().ios:t().android;});
 if(hint&&!hint.hidden)hint.textContent=/iphone|ipad|ipod/i.test(navigator.userAgent)?t().ios:t().android;
 document.querySelectorAll('.bottom-nav .bn-label').forEach(function(el){var k=el.parentElement.dataset.labelKey;if(k)el.textContent=t()[k]});
}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='langSelect')setTimeout(relabel,0)});
document.addEventListener('lunexia:langchange',function(){setTimeout(relabel,0)});
window.addEventListener('lunexia:langchange',function(){setTimeout(relabel,0)});
window.addEventListener('storage',function(e){if(e.key==='lunexia.lang')relabel()});

function init(){makeButton();makeBottomNav();paintGate();relabel();[600,1800,3400].forEach(function(ms){setTimeout(function(){makeButton();relabel()},ms)});window.addEventListener('resize',relabel);if(window.MutationObserver){new MutationObserver(paintGate).observe(document.body,{childList:true,subtree:true})}
 if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){
  navigator.serviceWorker.register('sw.js').then(function(reg){if(reg&&reg.update)reg.update().catch(function(){})}).catch(function(){});
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
