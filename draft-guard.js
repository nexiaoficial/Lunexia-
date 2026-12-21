'use strict';
/* Lunexia — regra da Amanda (2026-12-20): rascunho SÓ salva quando a
   pessoa clica em “Salvar rascunho”. Digitar/editar nunca cria nem
   atualiza rascunho sozinho. Este guardião fica entre os editores e o
   armazenamento: o que está em edição vive só na memória até o clique;
   o que já estava salvo continua salvo e intacto.
   Também corrige escrever/apagar no celular: toque em área vazia da
   folha/slide coloca o cursor no texto, toque de novo na célula da
   planilha abre a edição (teclado), e a composição do teclado não é
   interrompida por salvamento automático. */
(function(){
if(window.LunexiaDraftGuard)return;
function lang(){try{var l=(localStorage.getItem('lunexia.lang')||'pt').slice(0,2);return['pt','en','es'].indexOf(l)>=0?l:'pt'}catch(e){return'pt'}}
function L(pt,en,es){return lang()==='en'?en:(lang()==='es'?es:pt)}
function clone(o){try{return JSON.parse(JSON.stringify(o))}catch(e){return o}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var EDITOR_VIEWS=['docs','sheets','slides','studio'];
function curView(){var v=document.querySelector('.view.active');return v?v.id:''}
function inEditor(){return EDITOR_VIEWS.indexOf(curView())>=0}
function getState(){try{return state}catch(e){return window.state||null}}
function getActive(){try{return active()}catch(e){var s=getState();return s?s.projects.find(function(p){return p.id===s.activeId})||null:null}}

/* ---------- linha de base: o que está REALMENTE salvo ---------- */
var baseline=new Map(); /* id -> clone salvo */
var baselineOrder=[];
function seedBaseline(){
 var s=getState();baseline.clear();baselineOrder=[];
 (s?s.projects:[]).forEach(function(p){if(p&&p.id&&!p._ephemeral){baseline.set(p.id,clone(p));baselineOrder.push(p.id)}});
}
seedBaseline();
var userEdited=false;      /* houve edição da pessoa desde abrir/salvar */
var explicitSaveId=null;   /* id autorizado pelo clique em Salvar rascunho */
var lastActiveId=null;
var settleTimer=null;

function comparable(p){
 if(!p)return '';
 var c=clone(p);
 delete c.updated;delete c._ephemeral;delete c.slideIndex;
 if(c.workbook){delete c.workbook.active;delete c.workbook.history;delete c.workbook.changes}
 if(c.docSettings){delete c.docSettings.zoom;delete c.docSettings.viewMode}
 return JSON.stringify(c);
}
function isDirty(){
 var p=getActive();if(!p||!inEditor())return false;
 if(!baseline.has(p.id))return true; /* novo/modelo/Lunia: ainda não salvo */
 if(!userEdited)return false;
 return comparable(p)!==comparable(baseline.get(p.id));
}
function isUnsavedNew(){var p=getActive();return !!(p&&inEditor()&&!baseline.has(p.id))}

/* ---------- persist filtrado: edição não vaza para o armazenamento ---------- */
var prevPersist=null;
try{prevPersist=persist}catch(e){}
if(typeof prevPersist==='function'){
 persist=function(){
  var s=getState();if(!s){return prevPersist()}
  var realProjects=s.projects,realActive=s.activeId;
  var dirty=isDirty(),act=getActive();
  var out=[],seen=new Set();
  realProjects.forEach(function(p){
   if(!p||!p.id||seen.has(p.id))return;
   if(baseline.has(p.id)){
    seen.add(p.id);
    if(dirty&&act&&p.id===act.id){
     var keep=clone(baseline.get(p.id));
     if(p.status)keep.status=p.status; /* concluir/reabrir é ação explícita */
     out.push(keep);
    }else out.push(p);
   }else if(p.id===explicitSaveId||/\(cópia\)|\(copy\)|\(copia\)/.test(p.title||'')){
    seen.add(p.id);out.push(p); /* salvar rascunho ou duplicar: explícito */
   }
   /* projeto novo sem clique em Salvar rascunho: não entra no salvo */
  });
  /* excluídos somem da linha de base (excluir é ação explícita) */
  baselineOrder=baselineOrder.filter(function(id){return seen.has(id)||!realProjects.some(function(p){return p.id===id})?seen.has(id):true});
  s.projects=out;
  if(act&&!baseline.has(act.id)&&act.id!==explicitSaveId){
   s.activeId=out.length?out[0].id:null;
  }
  try{prevPersist()}finally{s.projects=realProjects;s.activeId=realActive}
  /* sincroniza a base com o que foi aceito e não está em edição suja */
  out.forEach(function(p){
   if(!(dirty&&act&&p.id===act.id))baseline.set(p.id,clone(p));
   if(baselineOrder.indexOf(p.id)<0)baselineOrder.push(p.id);
  });
  Array.from(baseline.keys()).forEach(function(id){
   if(!seen.has(id)&&!realProjects.some(function(p){return p.id===id})){baseline.delete(id)}
  });
 };
}

/* ---------- sincronizar conteúdo do editor antes de salvar ---------- */
function syncEditor(){
 var p=getActive();if(!p)return;
 try{
  if(p.type==='doc'){
   if(window.LunexiaOffice&&window.LunexiaOffice.docChanged)window.LunexiaOffice.docChanged();
   var t=document.querySelector('#odTitle');if(t)p.title=t.value;
  }else if(p.type==='sheet'){
   var input=document.querySelector('#xlGrid .cell-edit');
   if(input)input.blur();
   var st=document.querySelector('#xlTitle');if(st)p.title=st.value;
  }else if(p.type==='slides'){
   var c=document.querySelector('#slideCanvas');
   if(c){p.slides=p.slides||[];p.slides[p.slideIndex||0]=c.innerHTML}
   var sl=document.querySelector('#slideTitle');if(sl)p.title=sl.value;
  }else{
   var ti=document.querySelector('#suiteTitleInput');if(ti)p.title=ti.value;
  }
 }catch(e){}
}
function toast(msg){
 try{if(typeof showToast==='function'){showToast(msg);return}}catch(e){}
 var el=document.querySelector('#toast');if(el){el.textContent=msg;el.style.display='block';
  clearTimeout(toast._t);toast._t=setTimeout(function(){el.style.display='none'},2800)}
}
function saveDraft(){
 var p=getActive();
 if(!p){toast(L('Abra um projeto para salvar o rascunho.','Open a project to save the draft.','Abre un proyecto para guardar el borrador.'));return false}
 syncEditor();
 var s=getState();
 p.status=window.__lxFinalize?'done':'draft';
 p.updated=Date.now();
 delete p._ephemeral;
 if(s&&!s.projects.some(function(x){return x.id===p.id}))s.projects.unshift(p);
 if(s)s.activeId=p.id;
 explicitSaveId=p.id;
 window.__lxExplicitSave=true;
 try{persist()}finally{window.__lxExplicitSave=false;explicitSaveId=null}
 baseline.set(p.id,clone(p));
 if(baselineOrder.indexOf(p.id)<0)baselineOrder.unshift(p.id);
 userEdited=false;
 try{if(typeof renderAll==='function')renderAll()}catch(e){}
 updateBar();
 toast('🌙 '+(window.__lxFinalize?L('Projeto finalizado e salvo em Projetos','Project finalized and saved in Projects','Proyecto finalizado y guardado en Proyectos'):L('Rascunho salvo','Draft saved','Borrador guardado')));
 return true;
}
function finalize(){window.__lxFinalize=true;try{return saveDraft()}finally{window.__lxFinalize=false}}
function discard(){
 var p=getActive(),s=getState();
 if(!p||!s)return;
 if(baseline.has(p.id)){
  var keep=clone(baseline.get(p.id));
  Object.keys(p).forEach(function(k){delete p[k]});
  Object.assign(p,keep);
 }else{
  s.projects=s.projects.filter(function(x){return x.id!==p.id});
  if(window.LunexiaDrafts&&window.LunexiaDrafts.clearEphemeral)window.LunexiaDrafts.clearEphemeral(p.id);
  s.activeId=s.projects.length?s.projects[0].id:null;
 }
 userEdited=false;
 try{persist()}catch(e){}
 try{if(typeof renderAll==='function')renderAll()}catch(e){}
 updateBar();
}

/* ---------- barra Salvar rascunho + indicador ---------- */
var bar=null,statusEl=null,saveBtn=null;
function buildBar(){
 if(bar)return bar;
 bar=document.createElement('div');bar.id='lxDraftBar';bar.className='lx-draft-bar';
 bar.innerHTML='<span class="lx-draft-status" data-lx-draft-status role="status" aria-live="polite"></span>'+
  '<button type="button" class="lx-draft-save" data-lx-save-draft>🌙 '+
  esc(L('Salvar rascunho','Save draft','Guardar borrador'))+'</button>';
 document.body.appendChild(bar);
 statusEl=bar.querySelector('[data-lx-draft-status]');
 saveBtn=bar.querySelector('[data-lx-save-draft]');
 saveBtn.addEventListener('click',function(){saveDraft()});
 return bar;
}
function updateBar(){
 buildBar();
 var host=document.querySelector('.view.active .xl-head,.view.active .word-header,.view.active .studio-actions,#slides.active .toolbar,.view.active .officebar');
 if(host&&bar.parentElement!==host)host.appendChild(bar);
 bar.classList.add('lx-draft-top');
 var show=inEditor()&&!!getActive();
 bar.classList.toggle('show',!!show);
 document.body.classList.toggle('lx-draft-bar-on',!!show);
 if(!show)return;
 var dirty=isDirty();
 saveBtn.textContent='🌙 '+L('Salvar rascunho','Save draft','Guardar borrador');
 statusEl.textContent=dirty
  ?(isUnsavedNew()
    ?L('Ainda não salvo','Not saved yet','Aún no guardado')
    :L('Alterações não salvas','Unsaved changes','Cambios sin guardar'))
  :L('Rascunho salvo ✓','Draft saved ✓','Borrador guardado ✓');
 statusEl.classList.toggle('dirty',dirty);
 /* status antigos que diziam “salvo automaticamente” passam a dizer a verdade */
 ['#suiteSaved','#xlStatus','#odStatus','#osStatus','#docStatus'].forEach(function(sel){
  var el=document.querySelector(sel);
  if(el)el.textContent=dirty?L('Alterações não salvas','Unsaved changes','Cambios sin guardar')
                            :L('Rascunho salvo ✓','Draft saved ✓','Borrador guardado ✓');
 });
}

/* ---------- detectar edição da pessoa ---------- */
function markEdited(){if(inEditor()){userEdited=true;updateBar()}}
document.addEventListener('input',function(e){
 if(e.target.closest&&e.target.closest('#lxDraftBar'))return;
 if(inEditor())markEdited();
},true);
document.addEventListener('change',function(){if(inEditor())markEdited()},true);
document.addEventListener('click',function(e){
 if(!inEditor())return;
 var btn=e.target.closest&&e.target.closest('button,[role="button"],[data-cmd],[data-word-cmd],[data-fid-cmd]');
 if(!btn||btn.closest('#lxDraftBar'))return;
 var label=(btn.textContent||'')+' '+(btn.getAttribute('aria-label')||'')+' '+(btn.title||'');
 /* navegar/exportar/visualizar não é editar */
 if(/export|baixar|download|imprimir|print|apresentar|present|visualizar|preview|modelos|templates|biblioteca|library|lab\.|fechar|close|voltar|back/i.test(label))return;
 setTimeout(function(){if(isDirty())markEdited();updateBar()},60);
},true);

/* troca de projeto: sem edição, a base acompanha a normalização da abertura */
setInterval(function(){
 var p=getActive(),id=p?p.id:null;
 if(id!==lastActiveId){
  lastActiveId=id;userEdited=false;
  clearTimeout(settleTimer);
  settleTimer=setTimeout(function(){
   var cur=getActive();
   if(cur&&baseline.has(cur.id)&&!userEdited)baseline.set(cur.id,clone(cur));
   updateBar();
  },900);
 }
 updateBar();
},700);
/* sem MutationObserver: ele reagia às próprias classes da barra (loop) */

/* ---------- sair com pendência pergunta ---------- */
var modal=null,pendingNav=null;
function buildModal(){
 if(modal)return modal;
 modal=document.createElement('div');modal.id='lxDraftModal';modal.className='lx-draft-modal';
 modal.innerHTML='<div class="lx-draft-card" role="dialog" aria-modal="true" aria-label="'+
  esc(L('Alterações não salvas','Unsaved changes','Cambios sin guardar'))+'">'+
  '<h3>🌙 '+esc(L('Alterações não salvas','Unsaved changes','Cambios sin guardar'))+'</h3>'+
  '<p>'+esc(L('O rascunho só salva quando você clica em “Salvar rascunho”. Quer salvar antes de sair?',
              'Drafts only save when you tap “Save draft”. Save before leaving?',
              'El borrador solo se guarda al tocar “Guardar borrador”. ¿Guardar antes de salir?'))+'</p>'+
  '<div class="lx-draft-actions">'+
  '<button type="button" class="lx-draft-save" data-lx-modal-save>'+esc(L('Salvar rascunho','Save draft','Guardar borrador'))+'</button>'+
  '<button type="button" class="lx-draft-ghost" data-lx-modal-discard>'+esc(L('Sair sem salvar','Leave without saving','Salir sin guardar'))+'</button>'+
  '<button type="button" class="lx-draft-ghost" data-lx-modal-stay>'+esc(L('Continuar editando','Keep editing','Seguir editando'))+'</button>'+
  '</div></div>';
 document.body.appendChild(modal);
 modal.querySelector('[data-lx-modal-save]').addEventListener('click',function(){
  closeModal();saveDraft();if(pendingNav){var f=pendingNav;pendingNav=null;f()}});
 modal.querySelector('[data-lx-modal-discard]').addEventListener('click',function(){
  closeModal();discard();if(pendingNav){var f=pendingNav;pendingNav=null;f()}});
 modal.querySelector('[data-lx-modal-stay]').addEventListener('click',function(){
  closeModal();pendingNav=null;updateBar()});
 return modal;
}
function closeModal(){if(modal)modal.classList.remove('show')}
function askLeave(next){
 pendingNav=next;buildModal();modal.classList.add('show');
 var b=modal.querySelector('[data-lx-modal-save]');if(b)b.focus();
}
var prevShowView=null;
try{prevShowView=showView}catch(e){}
if(typeof prevShowView==='function'){
 showView=function(name){
  if(inEditor()&&EDITOR_VIEWS.indexOf(name)<0&&isDirty()&&!window.__lxNavBypass){
   askLeave(function(){window.__lxNavBypass=true;try{showView(name)}finally{window.__lxNavBypass=false}});
   return;
  }
  var r=prevShowView(name);
  setTimeout(updateBar,80);
  return r;
 };
}
window.addEventListener('beforeunload',function(e){
 if(isDirty()){e.preventDefault();e.returnValue='';}
});

/* Ctrl+S / botões Salvar dos editores = Salvar rascunho explícito */
document.addEventListener('keydown',function(e){
 if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='s'&&inEditor()){
  e.preventDefault();e.stopPropagation();finalize();
 }
},true);
try{saveCurrent=function(){return finalize()}}catch(e){}

/* ---------- escrever/apagar no celular ---------- */
function caretToEnd(el){
 if(!el)return;
 el.focus();
 var blocks=el.querySelectorAll('p,h1,h2,h3,li,div');
 var target=el;
 for(var i=blocks.length-1;i>=0;i--){
  if(!blocks[i].closest('.word-sheet-header,.word-sheet-footer')&&
     !blocks[i].querySelector('p,h1,h2,h3,li')){target=blocks[i];break}
 }
 if(target&&!target.textContent.trim()&&!target.querySelector('br,img,table'))target.innerHTML='<br>';
 try{
  var sel=window.getSelection(),r=document.createRange();
  r.selectNodeContents(target);r.collapse(false);
  sel.removeAllRanges();sel.addRange(r);
 }catch(e){}
}
function lastEditableBlock(root){
 var blocks=root.querySelectorAll('.word-sheet-content p,.word-sheet-content h1,.word-sheet-content h2,.word-sheet-content li');
 for(var i=blocks.length-1;i>=0;i--){
  if(!blocks[i].closest('.word-sheet-header,.word-sheet-footer'))return blocks[i];
 }
 return root.querySelector('.word-sheet-content')||root;
}
document.addEventListener('click',function(e){
 var body=document.querySelector('#odBody');
 if(body&&body.contains(e.target)){
  var t=e.target;
  var emptyArea=t===body||t.classList.contains('word-sheet')||
   t.classList.contains('word-sheet-content')||
   t.closest('.word-sheet-header,.word-sheet-footer');
  if(emptyArea){caretToEnd(lastEditableBlock(body));return}
 }
 var canvas=document.querySelector('#slideCanvas');
 if(canvas&&e.target===canvas){caretToEnd(canvas)}
},true);
/* Planilha: tocar de novo na célula já selecionada abre a edição */
var lastCellTap={key:'',at:0};
document.addEventListener('click',function(e){
 var td=e.target.closest&&e.target.closest('#xlGrid td[data-r]');
 if(!td||td.querySelector('.cell-edit'))return;
 var key=td.dataset.r+':'+td.dataset.c,nowMs=Date.now();
 if(lastCellTap.key===key&&nowMs-lastCellTap.at<700&&
    window.matchMedia&&window.matchMedia('(pointer:coarse)').matches){
  var cell=td;setTimeout(function(){cell.dispatchEvent(new MouseEvent('dblclick',{bubbles:true,cancelable:true}))},30);
  lastCellTap={key:'',at:0};
 }else lastCellTap={key:key,at:nowMs};
},true);

/* ---------- garantia de digitação (Amanda: não dava pra digitar) ---------- */
function ensureEditable(){
 document.querySelectorAll('#odBody .word-sheet-content > p, #odBody .word-sheet-content > h1, #odBody .word-sheet-content > h2').forEach(function(b){
  if(!b.textContent.trim()&&!b.querySelector('br,img,table'))b.innerHTML='<br>';});
 ['#odBody','#docEditor','#slideCanvas'].forEach(function(sel){
  var el=document.querySelector(sel);
  if(el&&el.getAttribute('contenteditable')!=='true')el.setAttribute('contenteditable','true');
  if(el){el.style.pointerEvents='auto';el.style.userSelect='text';el.style.webkitUserSelect='text';}
 });
 ['#aiPrompt','#luniaInput'].forEach(function(sel){
  var el=document.querySelector(sel);
  if(el){el.disabled=false;el.readOnly=false;el.style.pointerEvents='auto';}
 });
}
setInterval(ensureEditable,1200);ensureEditable();
document.addEventListener('pointerdown',function(e){
 var sheet=e.target.closest&&e.target.closest('#odBody .word-sheet');
 if(sheet&&!e.target.closest('a,button,input,textarea,select,[contenteditable="false"] img')){
  var body=document.querySelector('#odBody');
  if(body&&document.activeElement!==body)setTimeout(function(){caretToEnd(lastEditableBlock(body))},0);
 }
 var canvas=document.querySelector('#slideCanvas');
 if(canvas&&e.target===canvas)setTimeout(function(){caretToEnd(canvas)},0);
},true);

document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-cmd="save"]');
 if(b&&inEditor()){e.preventDefault();e.stopPropagation();finalize()}
},true);
buildBar();updateBar();
window.LunexiaDraftGuard={saveDraft:saveDraft,finalize:finalize,discard:discard,isDirty:isDirty,
 baseline:function(){return Array.from(baseline.keys())},updateBar:updateBar};
window.LunexiaDrafts=window.LunexiaDrafts||{};
window.LunexiaDrafts.saveDraft=saveDraft;
})();
