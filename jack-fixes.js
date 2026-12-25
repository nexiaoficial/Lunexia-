/* v152 correções teste Jack — Novo projeto, módulos, slides, poster.
   Sem varredura periódica do DOM inteiro (a v149 rodava a cada 3s). */
(function(){
'use strict';
var TYPES=[['doc','📄 Documento'],['sheet','📊 Planilha'],['slides','🖥️ Apresentação'],
 ['notes','📝 Nota'],['tasks','✅ Tarefas'],['form','🧾 Formulário'],
 ['design','🎨 Design'],['video','🎬 Vídeo'],['photo','📷 Foto']];
function openType(type){
 try{
  if(typeof window.suiteNew==='function'){window.suiteNew(type);return}
  if(typeof createProject==='function')createProject(type);
  if(typeof showView==='function')
   showView(type==='doc'?'docs':type==='sheet'?'sheets':type==='slides'?'slides':'studio');
 }catch(e){}
}
function openModule(type){
 try{
  if(typeof window.suiteOpenModule==='function'){window.suiteOpenModule(type);return}
 }catch(e){}
 openType(type);
}
/* Poster só quando falta; não sobrescreve a capa embutida da home. */
function fixPosters(root){
 (root||document).querySelectorAll('video.lx-show-video,video.lx-gate-video').forEach(function(v){
  if(!v.getAttribute('poster'))v.setAttribute('poster','lunexia-apresentacao-poster.jpg');
 });
}
/* Módulos da suíte na lateral, sem duplicar e respeitando o guardião. */
function addModules(){
 var nav=document.querySelector('.sidebar .nav');
 if(!nav||nav.querySelector('[data-lx-module]'))return;
 var existing={docs:1,sheets:1,slides:1};
 TYPES.forEach(function(m){
  if(existing[m[0]])return;
  var b=document.createElement('button');
  b.type='button';b.className='nav-btn';b.dataset.lxModule=m[0];
  var parts=m[1].split(' ');
  b.innerHTML='<span>'+parts[0]+'</span><span>'+parts.slice(1).join(' ')+'</span>';
  b.addEventListener('click',function(){openModule(m[0])});
  nav.appendChild(b);
 });
}
function fix(){fixPosters();addModules()}
/* “Novo projeto” escolhe o tipo (não abre a Lunia direto). */
function chooser(){
 var old=document.getElementById('lxNewChooser');if(old)old.remove();
 var d=document.createElement('div');
 d.id='lxNewChooser';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
 d.setAttribute('aria-label','Escolher tipo de projeto');
 d.innerHTML='<div class="lx-chooser-card"><h2>🌙 Novo projeto</h2><p>Escolha o tipo:</p>'+
  '<div class="lx-chooser-grid">'+
  TYPES.map(function(m){return '<button type="button" data-new-type="'+m[0]+'">'+m[1]+'</button>'}).join('')+
  '</div><button type="button" class="lx-chooser-close" data-new-close>Fechar</button></div>';
 document.body.appendChild(d);
 var first=d.querySelector('[data-new-type]');if(first)first.focus();
 d.addEventListener('click',function(ev){
  if(ev.target===d||ev.target.closest('[data-new-close]')){d.remove();return}
  var t=ev.target.closest('[data-new-type]');if(!t)return;
  d.remove();openType(t.dataset.newType);
 });
 d.addEventListener('keydown',function(ev){if(ev.key==='Escape')d.remove()});
}
window.LunexiaNewProjectChooser=chooser;
document.addEventListener('click',function(e){
 var btn=e.target.closest&&e.target.closest('button');
 if(btn&&/^\s*(Novo projeto|New project|Nuevo proyecto)\s*$/.test(btn.textContent||'')){
  e.preventDefault();e.stopPropagation();chooser();
 }
},true);
/* Slides: Ctrl/Cmd+A primeiro seleciona só o bloco, de novo o slide todo. */
function selectBlock(block){
 var sel=window.getSelection(),r=document.createRange();
 r.selectNodeContents(block);sel.removeAllRanges();sel.addRange(r);
}
document.addEventListener('keydown',function(e){
 if(!(e.ctrlKey||e.metaKey)||String(e.key).toLowerCase()!=='a')return;
 var canvas=document.querySelector('#slideCanvas');
 if(!canvas)return;
 var sel=window.getSelection();
 if(!sel||!sel.anchorNode||!canvas.contains(sel.anchorNode))return;
 var node=sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement;
 var block=node&&node.closest?node.closest('h1,h2,h3,p,li'):null;
 if(!block||block===canvas)return;
 if(sel.toString().trim()!==block.textContent.trim()){e.preventDefault();selectBlock(block)}
},true);
document.addEventListener('dblclick',function(e){
 var block=e.target.closest&&e.target.closest('#slideCanvas h1,#slideCanvas h2,#slideCanvas h3,#slideCanvas p');
 if(block)selectBlock(block);
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);
else fix();
if(window.MutationObserver&&document.body){
 new MutationObserver(function(ms){
  ms.forEach(function(m){m.addedNodes.forEach(function(n){
   if(n.nodeType===1&&(n.tagName==='VIDEO'||(n.querySelector&&n.querySelector('video'))))
    fixPosters(n.parentElement||document);
  })});
 }).observe(document.body,{childList:true,subtree:true});
}
window.LunexiaJackFixes={fix:fix,chooser:chooser,version:150};
})();
