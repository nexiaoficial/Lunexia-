/* Lunexia — notificações: Lunia, criações, versões, suporte e Lunexia. */
(function(){'use strict';if(window.LunexiaNotifications)return;
var KEY='lunexia.notifications.v1',VER='lunexia.notifications.version',CUR='v152';
var ICONS={chat:'💬',creation:'✨',version:'🚀',support:'🛟',lunexia:'🌙'};
var TITLES={chat:'A Lunia respondeu',creation:'Sua criação ficou pronta',version:'Nova versão da Lunexia',support:'Resposta do suporte',lunexia:'Mensagem da Lunexia'};
function read(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(a))return[];
 return a.filter(function(n){return n&&typeof n==='object'}).slice(0,60).map(function(n){
  n.type=ICONS[n.type]?n.type:'lunexia';
  n.title=String(n.title||TITLES[n.type]).slice(0,120);
  n.body=String(n.body||'').slice(0,240);
  n.at=Number(n.at)||Date.now();n.read=!!n.read;return n;});}catch(e){return[]}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,60)))}catch(e){}}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function notify(type,body,title){type=ICONS[type]?type:'lunexia';body=String(body||'').trim().slice(0,240);if(!body)return;
 var a=read(),now=Date.now();
 if(a.some(function(n){return n.type===type&&n.body===body&&now-n.at<300000}))return;
 var chatOpen=document.querySelector('#luniaPanel.show,.lunia-panel.show');
 if(chatOpen&&(type==='chat'||type==='creation'))return; /* já está vendo na tela */
 var rid=now+'-';try{var rb=new Uint8Array(6);crypto.getRandomValues(rb);rb.forEach(function(x){rid+=x.toString(36)});}catch(e){rid+=Math.random().toString(36).slice(2,8)}
 a.unshift({id:rid,type:type,title:String(title||TITLES[type]).slice(0,120),body:body,at:now,read:false});save(a);paint();
 try{if(window.Notification&&Notification.permission==='granted'&&document.hidden)new Notification(title||TITLES[type],{body:body})}catch(e){}}
function unread(){return read().filter(function(n){return!n.read}).length}
function button(){return document.querySelector('[data-lx-notifications]')||document.querySelector('[data-lx-create]')}
function paint(){var b=button();if(!b)return;b.dataset.lxNotifications='1';b.classList.add('lx-notif-btn');b.setAttribute('aria-label','Notificações');b.title='Notificações';
 var n=unread(),html='<span class="lx-bell" aria-hidden="true">🔔</span>'+(n?'<span class="lx-notif-badge">'+(n>9?'9+':n)+'</span>':'');
 if(b.innerHTML!==html)b.innerHTML=html;}
function ago(at){var s=(Date.now()-at)/1000;if(s<60)return'agora';if(s<3600)return'há '+Math.floor(s/60)+' min';if(s<86400)return'há '+Math.floor(s/3600)+' h';return new Date(at).toLocaleDateString('pt-BR')}
function panel(){var old=document.querySelector('#lxNotifPanel');if(old){old.remove();return}
 var a=read(),p=document.createElement('section');p.id='lxNotifPanel';p.className='lx-notif-panel';p.setAttribute('role','dialog');p.setAttribute('aria-label','Notificações');
 p.innerHTML='<header><strong>🔔 Notificações</strong><span><button type="button" data-n-read>Marcar lidas</button><button type="button" data-n-close aria-label="Fechar">✕</button></span></header>'+
 (a.length?a.map(function(n){return'<article class="lx-notif-item'+(n.read?'':' unread')+'" data-n-type="'+n.type+'"><span class="lx-notif-ico">'+ICONS[n.type]+'</span><div><strong>'+esc(n.title)+'</strong><p>'+esc(n.body)+'</p><small>'+ago(n.at)+'</small></div></article>'}).join(''):'<p class="lx-notif-empty">Nenhuma notificação ainda 🌙</p>')+
 '<footer>Respostas da Lunia, criações prontas, novas versões, suporte e mensagens da Lunexia aparecem aqui.</footer>';
 document.body.appendChild(p);
 p.querySelector('[data-n-close]').onclick=function(){p.remove()};
 p.querySelector('[data-n-read]').onclick=function(){var x=read();x.forEach(function(n){n.read=true});save(x);paint();p.remove();panel()};
 p.querySelectorAll('.lx-notif-item').forEach(function(el){el.onclick=function(){var t=el.dataset.nType;p.remove();
  if(t==='chat'||t==='creation'||t==='support'){if(window.toggleLunia)window.toggleLunia(true)}
  else if(window.showView)window.showView('home');}});
 setTimeout(function(){document.addEventListener('click',function close(e){if(!p.contains(e.target)&&e.target!==button()&&!button().contains(e.target)){p.remove();document.removeEventListener('click',close)}})},0);}
function seed(){var seen=null;try{seen=localStorage.getItem(VER)}catch(e){}
 if(seen!==CUR){try{localStorage.setItem(VER,CUR)}catch(e){}
  notify('version','A Lunexia foi atualizada para a '+CUR+', com mais proteção para sua conta e seus projetos. Recarregue para usar a versão mais nova.');
  if(!seen)notify('lunexia','Bem-vinda à Lunexia 🌙 Suas respostas, criações e novidades vão aparecer aqui.');}}
function watchChat(){var log=document.querySelector('#luniaLog');if(!log||log.dataset.lxNotif)return;log.dataset.lxNotif='1';
 new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(node){
  if(node.nodeType!==1)return;var msgs=node.classList&&node.classList.contains('msg')?[node]:node.querySelectorAll?node.querySelectorAll('.msg.lunia'):[];
  msgs.forEach(function(msg){if(!msg.classList.contains('lunia')||msg.classList.contains('lunia-progress'))return;
   var text=(msg.textContent||'').trim();if(!text||/^(Oi! Eu sou a Lunia|Olá! Eu sou a Lunia)/.test(text))return;
   if(/Pronto! Criei|criado e aberto|ficou pronta|Done! I created/i.test(text))notify('creation',text);
   else if(msg.querySelector('.lx-lunia-quick-answer')||/suporte|Central de Ajuda/i.test(text))notify('support',text);
   else notify('chat',text);});});});}).observe(log,{childList:true,subtree:true});}
function init(){paint();seed();watchChat();
 var b=button();if(b&&!b.dataset.lxNotifBound){b.dataset.lxNotifBound='1';
  b.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();panel()},true);}
 /* home.js pode reescrever o rótulo ao renderizar: mantém o sino */
 new MutationObserver(function(){paint();watchChat();var x=button();if(x&&!x.dataset.lxNotifBound)init()}).observe(document.body,{childList:true,subtree:true,characterData:true});}
window.LunexiaNotify=notify;window.LunexiaNotifications={notify:notify,open:panel,unread:unread};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
setInterval(paint,1500);
})();
