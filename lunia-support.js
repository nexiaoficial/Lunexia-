'use strict';
/* Botão flutuante "Perguntar à Lunia": chat limpo por padrão;
   tipos de atendimento/ajuda/SAC só atrás do botão ⋯ (três bolinhas).
   Suporte completo:
   tipo de atendimento -> Dúvida rápida (respostas rápidas), Erro/problema,
   Melhoria/sugestão, Reclamação e Elogio (SAC com tipo já escolhido),
   Falar com suporte/SAC (formulário dentro do painel), Central de Ajuda
   e Criar com a Lunia (comandos). Também retém o texto digitado na home
   e no chat após recarregar a página. */
(function(){
if(window.LunexiaFloatingSupport)return;
var T={
 pt:{hello:'Olá! 🌙 Como posso te ajudar?',choose:'Escolha o tipo de atendimento:',
  doubt:'❓ Dúvida rápida',error:'🐞 Erro / problema',improvement:'💡 Melhoria / sugestão',
  complaint:'😕 Reclamação',praise:'💜 Elogio',sac:'✉️ Falar com suporte / SAC',
  create:'✨ Criar com a Lunia',help:'📚 Central de Ajuda',back:'← Voltar ao chat',options:'Opções de atendimento',
  doubtSub:'Toque numa pergunta e a resposta aparece na hora:'},
 en:{hello:'Hi! 🌙 How can I help?',choose:'Choose the type of help:',
  doubt:'❓ Quick question',error:'🐞 Error / problem',improvement:'💡 Improvement / suggestion',
  complaint:'😕 Complaint',praise:'💜 Praise',sac:'✉️ Talk to support',
  create:'✨ Create with Lunia',help:'📚 Help Center',back:'← Back to chat',options:'Help options',
  doubtSub:'Tap a question and the answer appears right away:'},
 es:{hello:'¡Hola! 🌙 ¿Cómo puedo ayudarte?',choose:'Elige el tipo de atención:',
  doubt:'❓ Duda rápida',error:'🐞 Error / problema',improvement:'💡 Mejora / sugerencia',
  complaint:'😕 Reclamo',praise:'💜 Elogio',sac:'✉️ Hablar con soporte / SAC',
  create:'✨ Crear con Lunia',help:'📚 Centro de Ayuda',back:'← Volver al chat',options:'Opciones de atención',
  doubtSub:'Toca una pregunta y la respuesta aparece al instante:'}
};
function lang(){try{var l=(typeof window.lang!=='undefined'&&window.lang)||document.documentElement.lang||'pt';
 return String(l).slice(0,2)==='en'?'en':String(l).slice(0,2)==='es'?'es':'pt';}catch(e){return 'pt';}}
function t(){return T[lang()];}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function tri(arr){return arr[lang()==='en'?1:lang()==='es'?2:0]||arr[0];}

var panel,menu,pane,dots,current='create';
function commandEls(){
 return ['#luniaLog','#luniaForm'].map(function(s){
  return panel.querySelector(s);}).filter(Boolean);
}
function show(view,sacType){
 current=view;
 var isCmd=view==='create';
 if(dots)dots.setAttribute('aria-expanded',view==='menu'?'true':'false');
 commandEls().forEach(function(el){el.style.display=isCmd?'':'none';});
 menu.hidden=view!=='menu';
 pane.hidden=isCmd||view==='menu';
 if(view==='menu'||isCmd){
  returnSac();
  if(isCmd){var input=panel.querySelector('#luniaInput');if(input)setTimeout(function(){input.focus();},60);}
  return;
 }
 pane.innerHTML='<button type="button" class="lx-lunia-tab" data-lx-back style="margin-bottom:12px">'+esc(t().back)+'</button><div data-lx-pane-body></div>';
 pane.querySelector('[data-lx-back]').addEventListener('click',function(){show('create');});
 var body=pane.querySelector('[data-lx-pane-body]');
 if(view==='doubt')renderQuick(body);
 else if(view==='help'){
  if(window.LunexiaHelp&&window.LunexiaHelp.renderInto)window.LunexiaHelp.renderInto(body);
 }
 else if(view==='sac')renderSac(body,sacType);
 pane.scrollTop=0;
}
function renderQuick(body){
 var quick=(window.LunexiaHelp&&window.LunexiaHelp.quick)||[];
 body.innerHTML='<p style="margin:0 0 10px">'+esc(t().doubtSub)+'</p>'+
  '<div class="lx-quick-chips">'+quick.map(function(q){
   return '<button type="button" class="lx-quick-chip" data-lx-q="'+esc(q.id)+'">'+esc(tri(q.q))+'</button>';
  }).join('')+'</div><div data-lx-answer></div>';
 body.querySelectorAll('[data-lx-q]').forEach(function(btn){
  btn.addEventListener('click',function(){
   var q=quick.find(function(x){return x.id===btn.getAttribute('data-lx-q');});
   if(!q)return;
   var ans=body.querySelector('[data-lx-answer]');
   ans.innerHTML='<div class="lx-lunia-quick-answer"><strong>'+esc(tri(q.q))+'</strong><br>'+esc(tri(q.a))+
    (q.action?'<br><button type="button" data-lx-action>'+esc(tri(q.action.label))+'</button>':'')+'</div>';
   var act=ans.querySelector('[data-lx-action]');
   if(act)act.addEventListener('click',function(){runAction(q.action);});
   ans.scrollIntoView({block:'nearest',behavior:'smooth'});
  });
 });
}
function runAction(action){
 if(!action)return;
 if(action.type==='article'){show('help');
  setTimeout(function(){if(window.LunexiaHelp)window.LunexiaHelp.openArticle(action.target);},80);}
 else if(action.type==='sac'){show('sac');}
 else if(action.type==='settings'){
  if(typeof window.toggleLunia==='function')window.toggleLunia(false);
  if(window.LunexiaSettings&&window.LunexiaSettings.open)window.LunexiaSettings.open(action.target);
  else if(typeof window.showView==='function')window.showView('settings');
 }
 else if(action.type==='view'){
  if(typeof window.toggleLunia==='function')window.toggleLunia(false);
  if(typeof window.showView==='function')window.showView(action.target);
 }
}
function renderSac(body,sacType){
 if(window.LunexiaSupport&&window.LunexiaSupport.render)window.LunexiaSupport.render();
 var section=document.querySelector('#lxSupport');
 if(!section){body.innerHTML='<p>✉️ lunexialunia@gmail.com</p>';return;}
 section.dataset.lxInPanel='1';
 body.appendChild(section);
 if(sacType){
  var sel=section.querySelector('[data-support-type]');
  if(sel){sel.value=sacType;sel.dispatchEvent(new Event('change',{bubbles:true}));}
  var subj=section.querySelector('[data-support-subject]');
  if(subj)setTimeout(function(){subj.focus();},80);
 }
}
function returnSac(){
 var section=panel&&panel.querySelector('#lxSupport');
 var settings=document.querySelector('#settings');
 if(section&&settings){delete section.dataset.lxInPanel;settings.appendChild(section);}
}
function buildMenu(){
 var L=t();
 menu.innerHTML='<button type="button" class="lx-lunia-tab" data-lx-to-chat style="margin-bottom:12px">'+esc(L.back)+'</button>'+
  '<p style="margin:2px 0 4px;font-weight:800">'+esc(L.hello)+'</p>'+
  '<p style="margin:0 0 12px;opacity:.85">'+esc(L.choose)+'</p>'+
  [['doubt',L.doubt],['error',L.error],['improvement',L.improvement],
   ['complaint',L.complaint],['praise',L.praise],['sac',L.sac],
   ['help',L.help],['create',L.create]].map(function(o){
   return '<button type="button" class="lx-lunia-tab" data-lx-attend="'+o[0]+'" '+
    'style="display:block;width:100%;text-align:left;margin:0 0 8px;min-height:52px">'+esc(o[1])+'</button>';
  }).join('');
 var toChat=menu.querySelector('[data-lx-to-chat]');
 if(toChat)toChat.addEventListener('click',function(){show('create');});
 menu.querySelectorAll('[data-lx-attend]').forEach(function(btn){
  btn.addEventListener('click',function(){
   var kind=btn.getAttribute('data-lx-attend');
   if(['error','improvement','complaint','praise'].indexOf(kind)>=0)show('sac',kind);
   else show(kind);
  });
 });
}
function install(){
 panel=document.querySelector('#luniaPanel');
 if(!panel||panel.querySelector('[data-lx-attend-menu]'))return !!panel;
 menu=document.createElement('div');menu.className='lx-lunia-pane';menu.dataset.lxAttendMenu='1';menu.hidden=true;
 pane=document.createElement('div');pane.className='lx-lunia-pane';pane.hidden=true;
 var head=panel.querySelector('.lunia-head');
 dots=document.createElement('button');dots.type='button';dots.className='icon-btn lx-lunia-dots';
 dots.textContent='⋯';dots.dataset.lxDots='1';
 dots.setAttribute('aria-label',t().options);dots.setAttribute('aria-haspopup','true');
 dots.setAttribute('aria-expanded','false');
 dots.addEventListener('click',function(){show(current==='menu'?'create':'menu');});
 if(head){var close=head.querySelector('.lunia-close');
  if(close)head.insertBefore(dots,close);else head.appendChild(dots);}
 if(head&&head.nextSibling){panel.insertBefore(menu,head.nextSibling);panel.insertBefore(pane,menu.nextSibling);}
 else{panel.appendChild(menu);panel.appendChild(pane);}
 buildMenu();
 /* abrir a bolinha mostra somente o chat; opções só nas três bolinhas */
 var fab=document.querySelector('#luniaFab');
 if(fab)fab.addEventListener('click',function(){
  setTimeout(function(){if(panel.classList.contains('show'))show('create');},30);});
 document.addEventListener('lunexia:langchange',function(){
  buildMenu();if(dots)dots.setAttribute('aria-label',t().options);});
 show('create');
 return true;
}

/* ---------- reter texto digitado após recarregar ---------- */
function retain(selector,key){
 var el=document.querySelector(selector);if(!el||el.dataset.lxRetain)return;
 el.dataset.lxRetain='1';
 try{var saved=localStorage.getItem(key);
  if(saved&&!el.value)el.value=saved;}catch(e){}
 el.addEventListener('input',function(){
  try{if(el.value)localStorage.setItem(key,el.value);
   else localStorage.removeItem(key);}catch(e){}
 });
 var form=el.closest('form');
 if(form)form.addEventListener('submit',function(){
  try{localStorage.removeItem(key);}catch(e){}});
}
function retainAll(){
 retain('#aiPrompt','lunexia.home.prompt');
 retain('#luniaInput','lunexia.lunia.prompt');
 var input=document.querySelector('#luniaInput');
 if(input&&!input.dataset.lxEnter){
  input.dataset.lxEnter='1';
  input.addEventListener('keydown',function(e){
   if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();
    var form=input.closest('form');if(form)form.requestSubmit();}
  });
 }
}
function init(){
 install();retainAll();
 var tries=0;var iv=setInterval(function(){
  tries++;var ok=install();retainAll();
  if((ok&&document.querySelector('#aiPrompt'))||tries>40)clearInterval(iv);
 },400);
 /* home é remontada: reter de novo quando o campo reaparecer */
 var pending=false;
 new MutationObserver(function(){
  if(pending)return;pending=true;
  setTimeout(function(){pending=false;retainAll();},600);
 }).observe(document.body,{childList:true,subtree:true});
}
window.LunexiaFloatingSupport={show:show,install:install};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
