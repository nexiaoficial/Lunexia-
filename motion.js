/* Lunexia — movimento + tecnologias web modernas compatíveis com site estático:
   IntersectionObserver (entrada escalonada), ResizeObserver (grade responsiva),
   IndexedDB (cópia de segurança dos projetos), Clipboard/Fullscreen/Vibration
   quando apropriado. Tudo degrada com segurança se o navegador não suportar. */
(function(){
'use strict';
var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Entrada escalonada de cards quando entram na tela */
function revealSetup(){
  var items=document.querySelectorAll('.stat-card,.card,.project-card,.suite-card,.template-card,.news-card,.hero,.suite-grid>*');
  if(reduced||!('IntersectionObserver' in window)){items.forEach(function(e){e.classList.add('lx-in')});return}
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.classList.add('lx-in');io.unobserve(en.target)}
    });
  },{threshold:.08,rootMargin:'0px 0px -4% 0px'});
  items.forEach(function(e,i){
    if(e.classList.contains('lx-in'))return;
    e.classList.add('lx-reveal');e.style.setProperty('--lx-i',i%8);io.observe(e);
  });
}
var revealTimer=null;
function scheduleReveal(){clearTimeout(revealTimer);revealTimer=setTimeout(revealSetup,60)}
if('MutationObserver' in window){
  new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){
      if(muts[i].addedNodes.length){scheduleReveal();break}
    }
  }).observe(document.documentElement,{childList:true,subtree:true});
}

/* Feedback tátil leve em toques importantes (celular) */
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.primary-btn,.lx-btn.primary,.nav-btn');
  if(b&&navigator.vibrate&&!reduced){try{navigator.vibrate(8)}catch(err){}}
},{passive:true});

/* ResizeObserver: marca telas estreitas para ajustes finos de grade */
if('ResizeObserver' in window){
  new ResizeObserver(function(entries){
    var w=entries[0].contentRect.width;
    document.documentElement.classList.toggle('lx-compact',w<560);
    document.documentElement.classList.toggle('lx-wide',w>=1280);
  }).observe(document.documentElement);
}

/* IndexedDB: cópia de segurança do estado atual (não substitui o localStorage) */
function idbBackup(){
  if(!('indexedDB' in window))return;
  try{
    var key=window.LUNEXIA_STATE_KEY||'lunexia.v2';
    var raw=window.LunexiaSecureStorage?window.LunexiaSecureStorage.raw(key):localStorage.getItem(key);if(!raw)return;
    var req=indexedDB.open('lunexia-backup',1);
    req.onupgradeneeded=function(){req.result.createObjectStore('states')};
    req.onsuccess=function(){
      try{
        var tx=req.result.transaction('states','readwrite');
        tx.objectStore('states').put({at:Date.now(),state:raw,encrypted:!!window.LunexiaSecureStorage},key);
      }catch(e){}
    };
  }catch(e){}
}
setInterval(idbBackup,30000);
document.addEventListener('visibilitychange',function(){if(document.hidden)idbBackup()});

/* Helpers modernos usados pela interface quando disponíveis */
window.LunexiaTech={
  copyText:function(text){
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(text);
    return Promise.reject(new Error('clipboard'));
  },
  fullscreen:function(el){
    el=el||document.documentElement;
    if(el.requestFullscreen)return el.requestFullscreen();
    return Promise.reject(new Error('fullscreen'));
  },
  idbBackup:idbBackup,
  reducedMotion:reduced
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scheduleReveal);
else scheduleReveal();
})();
