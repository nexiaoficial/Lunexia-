/* Lunexia PWA — instalar aplicativo + navegação inferior no celular.
   Não altera funções existentes; só adiciona instalação e atalhos. */
(function(){
'use strict';
var LABELS={
 pt:{install:'🌙 Instalar Lunexia na tela inicial',ios:'Para instalar: toque em Compartilhar e depois em “Adicionar à Tela de Início”.',android:'Para instalar: toque no menu ⋮ do navegador e depois em “Instalar aplicativo” ou “Adicionar à tela inicial”.',home:'Início',drafts:'Rascunhos',projects:'Projetos',menu:'Menu',lunia:'Lunia'},
 en:{install:'🌙 Install Lunexia on home screen',ios:'To install: tap Share, then “Add to Home Screen”.',android:'To install: tap the browser ⋮ menu, then “Install app” or “Add to Home screen”.',home:'Home',drafts:'Drafts',projects:'Projects',menu:'Menu',lunia:'Lunia'},
 es:{install:'🌙 Instalar Lunexia en pantalla de inicio',ios:'Para instalar: toca Compartir y luego “Añadir a pantalla de inicio”.',android:'Para instalar: toca el menú ⋮ del navegador y luego “Instalar aplicación” o “Añadir a pantalla de inicio”.',home:'Inicio',drafts:'Borradores',projects:'Proyectos',menu:'Menú',lunia:'Lunia'}
};
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){} if(!LABELS[l])l=(navigator.language||'pt').slice(0,2); return LABELS[l]?l:'pt'}
var t=function(){return LABELS[lang()]};
var standalone=window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
var deferred=null,btn=null,hint=null;

function makeButton(){
 if(standalone||btn)return;
 btn=document.createElement('button');
 btn.type='button';btn.className='install-app-btn';btn.id='installAppBtn';btn.hidden=true;
 btn.textContent=t().install;
 var host=document.querySelector('.top-actions')||document.querySelector('header .actions')||document.querySelector('.actions')||document.querySelector('nav');
 if(host)host.appendChild(btn);else document.body.appendChild(btn);
 hint=document.createElement('div');hint.className='install-hint';hint.hidden=true;hint.setAttribute('role','status');
 document.body.appendChild(hint);
 btn.addEventListener('click',function(){
  if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;btn.hidden=true}).catch(function(){})}
  else{hint.textContent=t().ios;hint.hidden=!hint.hidden}
 });
 var isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!/crios|fxios/i.test(navigator.userAgent);
 if(isIOS)btn.hidden=false; /* Safari iOS não dispara beforeinstallprompt */
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;makeButton();if(btn&&!standalone)btn.hidden=false});
window.addEventListener('appinstalled',function(){deferred=null;standalone=true;if(btn)btn.hidden=true;if(hint)hint.hidden=true;document.querySelectorAll('.lx-install-box').forEach(function(e){e.remove()})});


/* Instalar na tela de entrada/criar conta */
function installBox(){
 if(standalone)return null;
 var box=document.createElement('div');box.className='lx-install-box';
 box.innerHTML='<button type="button" class="install-app-btn lx-install-btn"></button><p class="lx-install-hint" role="status" hidden></p>';
 var b=box.querySelector('button'),h=box.querySelector('p');
 b.textContent=t().install;
 b.addEventListener('click',function(){
  if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null}).catch(function(){})}
  else{var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);h.textContent=ios?t().ios:t().android;h.hidden=!h.hidden}
 });
 return box;
}
function paintGate(){
 document.querySelectorAll('#lxGate .lx-body').forEach(function(body){
  if(body.querySelector('.lx-install-box'))return;
  var box=installBox();if(box)body.insertBefore(box,body.firstChild);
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
 if(btn)btn.textContent=t().install;
 document.querySelectorAll('.bottom-nav .bn-label').forEach(function(el){var k=el.parentElement.dataset.labelKey;if(k)el.textContent=t()[k]});
}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='langSelect')setTimeout(relabel,0)});
window.addEventListener('storage',function(e){if(e.key==='lunexia.lang')relabel()});

function init(){makeButton();makeBottomNav();paintGate();relabel();if(window.MutationObserver){new MutationObserver(paintGate).observe(document.body,{childList:true,subtree:true})}
 if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){
  navigator.serviceWorker.register('sw.js').then(function(reg){if(reg&&reg.update)reg.update().catch(function(){})}).catch(function(){});
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
