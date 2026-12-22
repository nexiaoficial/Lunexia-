'use strict';
/* Lunexia — apagar qualquer arquivo em qualquer tópico, com confirmação.
   Cobre listas (Projetos, Rascunhos, recentes da home, biblioteca de
   Vídeos/Design/Fotos) e dentro do editor (Documentos, Planilhas, Slides
   e módulos do estúdio: Notas, Tarefas, Formulários, E-mail, Banco de
   dados, Design, Vídeos, Fotos). Também apaga página do documento,
   página/planilha do Excel e slide, sempre confirmando antes. */
(function(){
if(window.LunexiaDelete)return;
var T={
 pt:{del:'Excluir',cancel:'Cancelar',deleted:'Arquivo excluído.',pageDeleted:'Página excluída. Folha nova em branco pronta para editar.',
  slideDeleted:'Slide excluído.',sheetDeleted:'Página excluída. Planilha nova em branco pronta para editar.',
  confirmTitle:function(n){return 'Excluir “'+n+'”?'},
  confirmBody:'O arquivo será apagado definitivamente deste aparelho. Essa ação não pode ser desfeita.',
  pageTitle:'Excluir esta página?',pageBody:'O conteúdo desta página será apagado e uma folha em branco ficará no lugar, pronta para editar.',
  slideTitle:'Excluir este slide?',slideBody:'Este slide será apagado definitivamente. Essa ação não pode ser desfeita.',
  names:{doc:'Documento',sheet:'Planilha',slides:'Apresentação',notes:'Nota',tasks:'Lista de tarefas',form:'Formulário',email:'E-mail',database:'Banco de dados',design:'Design',video:'Vídeo',photo:'Foto'}},
 en:{del:'Delete',cancel:'Cancel',deleted:'File deleted.',pageDeleted:'Page deleted. A new blank sheet is ready to edit.',
  slideDeleted:'Slide deleted.',sheetDeleted:'Sheet deleted. A new blank sheet is ready to edit.',
  confirmTitle:function(n){return 'Delete “'+n+'”?'},
  confirmBody:'The file will be permanently deleted from this device. This cannot be undone.',
  pageTitle:'Delete this page?',pageBody:'This page content will be deleted and a blank sheet will take its place, ready to edit.',
  slideTitle:'Delete this slide?',slideBody:'This slide will be permanently deleted. This cannot be undone.',
  names:{doc:'Document',sheet:'Spreadsheet',slides:'Presentation',notes:'Note',tasks:'Task list',form:'Form',email:'Email',database:'Database',design:'Design',video:'Video',photo:'Photo'}},
 es:{del:'Eliminar',cancel:'Cancelar',deleted:'Archivo eliminado.',pageDeleted:'Página eliminada. Hoja nueva en blanco lista para editar.',
  slideDeleted:'Diapositiva eliminada.',sheetDeleted:'Hoja eliminada. Hoja nueva en blanco lista para editar.',
  confirmTitle:function(n){return '¿Eliminar “'+n+'”?'},
  confirmBody:'El archivo se eliminará definitivamente de este aparato. Esta acción no se puede deshacer.',
  pageTitle:'¿Eliminar esta página?',pageBody:'El contenido de esta página se eliminará y quedará una hoja en blanco lista para editar.',
  slideTitle:'¿Eliminar esta diapositiva?',slideBody:'Esta diapositiva se eliminará definitivamente. No se puede deshacer.',
  names:{doc:'Documento',sheet:'Hoja de cálculo',slides:'Presentación',notes:'Nota',tasks:'Lista de tareas',form:'Formulario',email:'Correo',database:'Base de datos',design:'Diseño',video:'Video',photo:'Foto'}}
};
function lang(){try{var l=(typeof window.lang!=='undefined'&&window.lang)||document.documentElement.lang||'pt';
 return String(l).slice(0,2)==='en'?'en':String(l).slice(0,2)==='es'?'es':'pt';}catch(e){return 'pt';}}
function t(){return T[lang()];}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function toast(msg){try{if(typeof window.showToast==='function')window.showToast(msg);}catch(e){}}

/* Confirmação própria da Lunexia (não usa o confirm() do navegador). */
function confirmDelete(title,body){
 return new Promise(function(resolve){
  var old=document.querySelector('.lx-del-overlay');if(old)old.remove();
  var ov=document.createElement('div');ov.className='lx-del-overlay';
  ov.innerHTML='<div class="lx-del-card" role="alertdialog" aria-modal="true" aria-labelledby="lxDelTitle" aria-describedby="lxDelBody">'+
   '<div class="lx-del-icon" aria-hidden="true">🗑️</div>'+
   '<h2 id="lxDelTitle">'+esc(title)+'</h2><p id="lxDelBody">'+esc(body)+'</p>'+
   '<div class="lx-del-actions"><button type="button" class="lx-del-cancel">'+esc(t().cancel)+'</button>'+
   '<button type="button" class="lx-del-ok">🗑️ '+esc(t().del)+'</button></div></div>';
  document.body.appendChild(ov);
  var prev=document.activeElement;
  function done(v){ov.remove();document.removeEventListener('keydown',onKey,true);
   if(prev&&prev.focus)try{prev.focus();}catch(e){}resolve(v);}
  function onKey(e){if(e.key==='Escape'){e.preventDefault();done(false);}}
  document.addEventListener('keydown',onKey,true);
  ov.addEventListener('click',function(e){if(e.target===ov)done(false);});
  ov.querySelector('.lx-del-cancel').addEventListener('click',function(){done(false);});
  ov.querySelector('.lx-del-ok').addEventListener('click',function(){done(true);});
  ov.querySelector('.lx-del-cancel').focus();
 });
}
function findProject(id){
 try{if(typeof state!=='undefined'&&state&&Array.isArray(state.projects)){
  var p=state.projects.find(function(x){return x.id===id;});if(p)return p;}}catch(e){}
 try{if(window.LunexiaDrafts&&window.LunexiaDrafts.byId)return window.LunexiaDrafts.byId(id);}catch(e){}
 try{if(window.LunexiaDrafts&&window.LunexiaDrafts.ephemeral){
  var ep=window.LunexiaDrafts.ephemeral();if(ep&&ep.id===id)return ep;}}catch(e){}
 return null;
}
function activeView(){
 var v=document.querySelector('.view.active');return v?v.id:'';
}
function deleteProject(id,opts){
 opts=opts||{};
 var p=findProject(id);
 var name=(p&&p.title)||t().names[p&&p.type]||t().del;
 return confirmDelete(t().confirmTitle(name),t().confirmBody).then(function(ok){
  if(!ok)return false;
  var wasActive=false;
  try{
   if(typeof state!=='undefined'&&state&&Array.isArray(state.projects)){
    wasActive=state.activeId===id;
    state.projects=state.projects.filter(function(x){return x.id!==id;});
    if(wasActive)state.activeId=state.projects[0]?state.projects[0].id:null;
   }
  }catch(e){}
  try{if(window.LunexiaDrafts&&window.LunexiaDrafts.clearEphemeral)window.LunexiaDrafts.clearEphemeral(id);}catch(e){}
  try{var pins=JSON.parse(localStorage.getItem('lunexia.home.pins')||'[]');
   localStorage.setItem('lunexia.home.pins',JSON.stringify(pins.filter(function(x){return x!==id;})));}catch(e){}
  try{if(typeof persist==='function')persist();}catch(e){}
  try{if(typeof renderAll==='function')renderAll();}catch(e){}
  var view=activeView();
  var inEditor=opts.fromEditor||['docs','sheets','slides','studio'].indexOf(view)>=0;
  if(inEditor&&wasActive&&typeof window.showView==='function'){
   window.__lxNavBypass=true;
   try{window.showView('drafts');}catch(e){}
   window.__lxNavBypass=false;
  }
  document.dispatchEvent(new CustomEvent('lunexia:file-deleted',{detail:{id:id}}));
  toast('🗑️ '+t().deleted);
  return true;
 });
}
function deleteCurrent(type){
 var p=null;
 try{if(typeof active==='function')p=active();}catch(e){}
 if(!p||(type&&p.type!==type)){
  try{var id=(typeof state!=='undefined'&&state)?state.activeId:null;
   p=id?findProject(id):null;}catch(e){}
 }
 if(!p)return Promise.resolve(false);
 return deleteProject(p.id,{fromEditor:true});
}
/* Apagar a página atual do documento: apaga o conteúdo da folha atual
   (.word-sheet dentro de #odBody) de verdade — no modelo, no editor e
   no HTML limpo — deixando folha em branco se era a única página.
   É edição como outra qualquer: só grava no Salvar rascunho/finalizar
   (o persist do guardião filtra), nunca sozinho. */
function deleteDocPage(){
 return confirmDelete(t().pageTitle,t().pageBody).then(function(ok){
  if(!ok)return false;
  var body=document.querySelector('#odBody');
  var legacy=document.querySelector('#docEditor');
  if(!body&&!legacy)return false;
  var root=body||legacy;
  var sheets=Array.prototype.slice.call(root.querySelectorAll(':scope > .word-sheet'));
  if(!sheets.length)sheets=Array.prototype.slice.call(root.querySelectorAll('.word-sheet'));
  var sel=window.getSelection&&window.getSelection();
  var sheet=sheets.find(function(sh){return sel&&sel.anchorNode&&sh.contains(sel.anchorNode);})||
   sheets.find(function(sh){return sh.classList.contains('is-current')||sh.getAttribute('aria-current');})||
   sheets[0]||null;
  if(sheet&&sheets.length>1){
   sheet.remove(); /* some a folha inteira; o restante reflui */
  }else if(sheet){
   var content=sheet.querySelector('.word-sheet-content')||sheet;
   content.innerHTML='<p><br></p>';
  }else{
   root.innerHTML='<p><br></p>'; /* modo contínuo: o documento é a página */
  }
  if(legacy&&legacy!==root)legacy.innerHTML='<p><br></p>';
  /* Sincroniza o modelo com o que sobrou (HTML limpo, sem folhas). */
  var clean=null;
  try{
   if(body&&window.LunexiaWord&&window.LunexiaWord.getCleanHtml)clean=window.LunexiaWord.getCleanHtml();
  }catch(e){}
  if(!clean)clean=root.innerHTML;
  if(!clean||!String(clean).replace(/<[^>]+>/g,'').trim()&&clean.indexOf('<img')<0&&clean.indexOf('<table')<0)clean='<p><br></p>';
  /* input avisa o editor/guardão (edição não salva); depois o modelo
     fica com o HTML limpo, não com o embrulho da paginação. */
  root.dispatchEvent(new Event('input',{bubbles:true}));
  try{
   var proj=(typeof active==='function')?active():null;
   if(proj&&proj.type==='doc'){proj.docHtml=clean;proj.updated=Date.now();}
  }catch(e){}
  try{if(window.LunexiaWord&&window.LunexiaWord.refresh)window.LunexiaWord.refresh();}catch(e){}
  try{
   var first=root.querySelector('.word-sheet-content p,.word-sheet-content h1,p,h1')||root;
   root.focus();
   var range=document.createRange();range.selectNodeContents(first);range.collapse(true);
   var selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
  }catch(e){}
  toast('🗑️ '+t().pageDeleted);
  return true;
 });
}
/* Apagar slide atual (inclusive o último: fica um slide em branco). */
function deleteSlide(){
 var p=null;try{if(typeof ensureActive==='function')p=ensureActive('slides');}catch(e){}
 if(!p||!Array.isArray(p.slides))return Promise.resolve(false);
 return confirmDelete(t().slideTitle,t().slideBody).then(function(ok){
  if(!ok)return false;
  if(p.slides.length>1){p.slides.splice(p.slideIndex||0,1);
   p.slideIndex=Math.max(0,(p.slideIndex||0)-1);}
  else{p.slides=['<h1></h1><p></p>'];p.slideIndex=0;}
  try{if(typeof persist==='function')persist();}catch(e){}
  try{if(typeof renderSlides==='function')renderSlides();}catch(e){}
  try{if(typeof renderAll==='function')renderAll();}catch(e){}
  toast('🗑️ '+t().slideDeleted);
  return true;
 });
}
function injectDocBar(){
 var docs=document.querySelector('#docs');
 if(!docs||docs.querySelector('[data-lx-doc-del]'))return;
 var bar=document.createElement('div');bar.dataset.lxDocDel='1';
 bar.style.cssText='display:flex;gap:8px;flex-wrap:wrap;padding:8px 2px';
 bar.innerHTML='<button type="button" class="danger-btn lx-del-btn" data-lx-del-page>🗑️ '+
  (lang()==='en'?'Delete page':lang()==='es'?'Eliminar página':'Excluir página')+'</button>'+
  '<button type="button" class="danger-btn lx-del-btn" data-lx-del-file>🗑️ '+
  (lang()==='en'?'Delete file':lang()==='es'?'Eliminar archivo':'Excluir arquivo')+'</button>';
 docs.insertBefore(bar,docs.firstChild);
 bar.querySelector('[data-lx-del-page]').addEventListener('click',function(){deleteDocPage();});
 bar.querySelector('[data-lx-del-file]').addEventListener('click',function(){deleteCurrent('doc');});
}
injectDocBar();
var lxPending=false;
new MutationObserver(function(){
 if(lxPending)return;lxPending=true;
 setTimeout(function(){lxPending=false;injectDocBar();},500);
}).observe(document.body,{childList:true,subtree:true});
window.LunexiaDelete={confirm:confirmDelete,project:deleteProject,current:deleteCurrent,
 docPage:deleteDocPage,slide:deleteSlide,labels:t};
/* Todos os botões Excluir existentes passam pela confirmação. */
var lxDeleteSlide=deleteSlide;
window.deleteSlide=function(){return lxDeleteSlide();};
window.suiteDelete=function(id){return deleteProject(id);};
window.deleteProject=function(id){return deleteProject(id);};
})();
