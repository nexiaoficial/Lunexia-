/* Lunexia — Tela inicial original.
   Saudação por horário/conta, Lunia em destaque com módulos orbitando,
   continuar de onde parou (projetos reais), criar rápido, dica e contador.
   Não substitui editores/contas/Lunia: só reorganiza e enriquece a home. */
(function(){
'use strict';
if(window.LunexiaHome)return;
var T={
pt:{eyebrow:'Lunexia · Uma ideia, uma plataforma',morning:'Bom dia',afternoon:'Boa tarde',evening:'Boa noite',
 guest:'criadora',projects:'Projetos',drafts:'Rascunhos',modules:'Módulos',
 continueTitle:'Continuar de onde parou',continueSub:'Seus projetos mais recentes, salvos automaticamente neste aparelho.',
 seeDrafts:'Ver todos os rascunhos',open:'Continuar editando →',draft:'Rascunho',done:'Concluído',
 emptyTitle:'Sua próxima ideia nasce aqui 🌙',
 empty:'Ainda não há projetos nesta conta. Peça para a Lunia montar um documento, uma planilha ou uma apresentação completa — ou escolha um módulo abaixo.',
 ask:'Pedir para a Lunia',luniaRole:'Lunia · sua IA integrada',
 sug:['Documento sobre Van Gogh e a Noite Estrelada, com fotos','Planilha de orçamento mensal com fórmulas','Apresentação sobre energia solar para a faculdade','Roteiro de estudos para a semana'],
 names:{doc:'Documentos',sheet:'Planilhas',slides:'Apresentações',notes:'Notas',tasks:'Tarefas',form:'Formulários',email:'E-mail',database:'Banco de dados',design:'Design',video:'Vídeos',photo:'Fotos'},
 whatCreate:'O que você quer criar hoje?',askPh:'Peça para a Lunia ou busque…  (Ctrl+K)',search:'Buscar',create:'＋ Criar',pin:'Fixar',unpin:'Desfixar',pinned:'Fixado',goals:'Modelos por objetivo',goalsSub:'Comece pelo que você quer alcançar — o projeto nasce preenchido e editável.',goalSchool:'Escola e estudos',goalWork:'Trabalho',goalMoney:'Finanças',goalSocial:'Redes sociais',more:'Mais',minimize:'Minimizar',expand:'Expandir',guide:'Guía rápida',startHere:'Empieza aquí',suite:'Suite Lunexia',templates:'Plantillas listas',news:'Novedades en Lunexia',askShort:'Pedir a Lunia',language:'Idioma',account:'Cuenta',settings:'Configuración',logout:'Salir / cambiar de cuenta',myAccount:'Mi cuenta',hello:'¡Hola!',profile:'Perfil',guide:'Guia rápida',startHere:'Comece por aqui',suite:'Suíte Lunexia',templates:'Modelos prontos',news:'Novidades na Lunexia',askShort:'Pedir à Lunia',language:'Idioma',account:'Conta',settings:'Configurações',logout:'Sair / trocar de conta',myAccount:'Minha conta',hello:'Olá!',profile:'Perfil',creator:'Área da criadora · visitas',visitsDay:'Visitas por dia (neste aparelho)',foot:'Feito para criar em qualquer aparelho — celular, tablet, computador e TV.'},
en:{eyebrow:'Lunexia · One idea, one platform',morning:'Good morning',afternoon:'Good afternoon',evening:'Good evening',
 guest:'creator',projects:'Projects',drafts:'Drafts',modules:'Modules',
 continueTitle:'Pick up where you left off',continueSub:'Your most recent projects, autosaved on this device.',
 seeDrafts:'See all drafts',open:'Keep editing →',draft:'Draft',done:'Done',
 emptyTitle:'Your next idea starts here 🌙',
 empty:'No projects in this account yet. Ask Lunia to build a complete document, spreadsheet or presentation — or pick a module below.',
 ask:'Ask Lunia',luniaRole:'Lunia · your built-in AI',
 sug:['Document about Van Gogh and The Starry Night, with photos','Monthly budget spreadsheet with formulas','Presentation about solar energy for college','Study plan for the week'],
 names:{doc:'Documents',sheet:'Spreadsheets',slides:'Presentations',notes:'Notes',tasks:'Tasks',form:'Forms',email:'Email',database:'Database',design:'Design',video:'Videos',photo:'Photos'},
 whatCreate:'What do you want to create today?',askPh:'Ask Lunia or search…  (Ctrl+K)',search:'Search',create:'＋ Create',pin:'Pin',unpin:'Unpin',pinned:'Pinned',goals:'Templates by goal',goalsSub:'Start from what you want to achieve — the project is created filled in and editable.',goalSchool:'School & study',goalWork:'Work',goalMoney:'Finances',goalSocial:'Social media',more:'More',minimize:'Minimize',expand:'Expand',guide:'Quick guide',startHere:'Start here',suite:'Lunexia Suite',templates:'Ready-made templates',news:"What's new in Lunexia",askShort:'Ask Lunia',language:'Language',account:'Account',settings:'Settings',logout:'Sign out / switch account',myAccount:'My account',hello:'Hello!',profile:'Profile',creator:'Creator area · visits',visitsDay:'Visits per day (this device)',foot:'Made to create on any device — phone, tablet, computer and TV.'},
es:{eyebrow:'Lunexia · Una idea, una plataforma',morning:'Buenos días',afternoon:'Buenas tardes',evening:'Buenas noches',
 guest:'creadora',projects:'Proyectos',drafts:'Borradores',modules:'Módulos',
 continueTitle:'Sigue donde quedaste',continueSub:'Tus proyectos más recientes, guardados automáticamente en este aparato.',
 seeDrafts:'Ver todos los borradores',open:'Seguir editando →',draft:'Borrador',done:'Completado',
 emptyTitle:'Tu próxima idea nace aquí 🌙',
 empty:'Aún no hay proyectos en esta cuenta. Pídele a Lunia un documento, una hoja o una presentación completa, o elige un módulo abajo.',
 ask:'Pedir a Lunia',luniaRole:'Lunia · tu IA integrada',
 sug:['Documento sobre Van Gogh y La noche estrellada, con fotos','Hoja de presupuesto mensual con fórmulas','Presentación sobre energía solar para la universidad','Plan de estudios para la semana'],
 names:{doc:'Documentos',sheet:'Hojas de cálculo',slides:'Presentaciones',notes:'Notas',tasks:'Tareas',form:'Formularios',email:'Correo',database:'Base de datos',design:'Diseño',video:'Videos',photo:'Fotos'},
 whatCreate:'¿Qué quieres crear hoy?',askPh:'Pídele a Lunia o busca…  (Ctrl+K)',search:'Buscar',create:'＋ Crear',pin:'Fijar',unpin:'Desfijar',pinned:'Fijado',goals:'Plantillas por objetivo',goalsSub:'Empieza por lo que quieres lograr: el proyecto nace completo y editable.',goalSchool:'Escuela y estudios',goalWork:'Trabajo',goalMoney:'Finanzas',goalSocial:'Redes sociales',more:'Más',minimize:'Minimizar',expand:'Expandir',guide:'Guia rápida',startHere:'Comece por aqui',suite:'Suíte Lunexia',templates:'Modelos prontos',news:'Novidades na Lunexia',askShort:'Pedir à Lunia',language:'Idioma',account:'Conta',settings:'Configurações',logout:'Sair / trocar de conta',myAccount:'Minha conta',hello:'Olá!',profile:'Perfil',creator:'Área de la creadora · visitas',visitsDay:'Visitas por día (este aparato)',foot:'Hecho para crear en cualquier aparato: celular, tablet, computadora y TV.'}};
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}
 if(!T[l])l=(navigator.language||'pt').slice(0,2);return T[l]?l:'pt';}
function t(){return T[lang()];}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function icon(type,size){return window.LunexiaIcons?window.LunexiaIcons.svg(type,size||'') :'';}
function gState(){try{return (typeof state!=='undefined'&&state)?state:(window.state||null);}catch(e){return window.state||null;}}
function projects(){var s=gState();return (s&&Array.isArray(s.projects))?s.projects.slice():[];}
function userName(){
 var u=window.LUNEXIA_USER;
 if(u&&u.name)return String(u.name).split(' ')[0];
 var s=gState(),n=s&&s.settings&&s.settings.displayName;
 if(n&&!/^Usuário Lunexia$|^Lunexia User$/.test(n))return String(n).split(' ')[0];
 return '';
}
function greeting(){
 var h=new Date().getHours(),L=t();
 var g=h<12?L.morning:(h<18?L.afternoon:L.evening);
 var n=userName();
 return g+(n?', <em>'+esc(n)+'</em>':'')+' 🌙';
}
function dateLine(){
 try{return new Intl.DateTimeFormat(lang()==='pt'?'pt-BR':lang(),
  {weekday:'long',day:'numeric',month:'long'}).format(new Date());}
 catch(e){return '';}
}
function relTime(ts){
 var diff=Date.now()-(+ts||0),min=Math.round(diff/60000);
 try{
  var rtf=new Intl.RelativeTimeFormat(lang()==='pt'?'pt-BR':lang(),{numeric:'auto'});
  if(Math.abs(min)<60)return rtf.format(-Math.max(min,0),'minute');
  var h=Math.round(min/60);if(Math.abs(h)<24)return rtf.format(-h,'hour');
  return rtf.format(-Math.round(h/24),'day');
 }catch(e){return new Date(ts).toLocaleDateString();}
}
function openProject(id){
 if(typeof window.suiteOpen==='function'){window.suiteOpen(id);return;}
 if(typeof window.openProject==='function'){window.openProject(id);return;}
}
function createModule(type){
 if(type==='doc'&&typeof window.newDoc==='function')return window.newDoc();
 if(type==='sheet'&&typeof window.newSheet==='function')return window.newSheet();
 if(type==='slides'&&typeof window.newSlide==='function')return window.newSlide();
 if(typeof window.suiteNew==='function')return window.suiteNew(type);
}
function askLunia(text){
 var input=document.querySelector('#aiPrompt');
 if(input&&text){input.value=text;}
 if(typeof window.generateFromAI==='function'&&text){window.generateFromAI();return;}
 if(typeof window.toggleLunia==='function')window.toggleLunia(true);
}
function enhanceHero(){
 var hero=document.querySelector('#home .hero');if(!hero)return;
 var L=t(),ps=projects();
 var drafts=ps.filter(function(p){return p.status!=='done';}).length;
 var wrap=hero.querySelector('.lx-home-hero');
 if(!wrap){
  wrap=document.createElement('div');wrap.className='lx-home-hero';
  var left=document.createElement('div');left.className='lx-hero-left';
  while(hero.firstChild)left.appendChild(hero.firstChild);
  var orbit=left.querySelector('.hero-orbit');if(orbit)orbit.remove();
  var stage=document.createElement('div');stage.className='lx-lunia-stage';
  var avatar=document.querySelector('#avatarInitial img');
  var src=avatar?avatar.getAttribute('src'):'';
  stage.innerHTML=
   ['doc','sheet','slides','video'].map(function(m,i){
     return '<button type="button" class="lx-orbit-btn lx-ob'+(i+1)+'" data-lx-module="'+m+
      '" aria-label="'+esc(L.names[m])+'">'+icon(m)+'</button>';}).join('')+
   (src?'<img class="lx-lunia-photo" src="'+src+'" alt="Lunia, assistente da Lunexia">'
       :'<span class="lx-lunia-photo" role="img" aria-label="Lunia">'+icon('lunia','large')+'</span>')+
   '<span class="lx-lunia-name">'+esc(L.luniaRole)+'</span>';
  wrap.appendChild(left);wrap.appendChild(stage);hero.appendChild(wrap);
  stage.querySelectorAll('[data-lx-module]').forEach(function(b){
   b.addEventListener('click',function(){createModule(b.dataset.lxModule);});
  });
 }
 var left2=wrap.querySelector('.lx-hero-left');
 var head=left2.querySelector('.lx-hero-head');
 if(!head){
  head=document.createElement('div');head.className='lx-hero-head';
  left2.insertBefore(head,left2.firstChild);
 }
 head.innerHTML='<span class="lx-eyebrow">'+icon('lunia','small')+esc(L.eyebrow)+'</span>'+
  '<p class="lx-greeting">'+greeting()+'</p>'+
  '<p class="lx-date">'+esc(dateLine())+'</p>';
 var sug=left2.querySelector('.lx-suggestions');
 if(!sug){sug=document.createElement('div');sug.className='lx-suggestions';
  var row=left2.querySelector('.hero-row');
  if(row&&row.nextSibling)left2.insertBefore(sug,row.nextSibling);else left2.appendChild(sug);}
 sug.innerHTML=L.sug.map(function(s){
  return '<button type="button" data-lx-sug="'+esc(s)+'">✨ '+esc(s)+'</button>';}).join('');
 sug.querySelectorAll('[data-lx-sug]').forEach(function(b){
  b.addEventListener('click',function(){askLunia(b.dataset.lxSug);});
 });
 var stats=left2.querySelector('.lx-hero-stats');
 if(!stats){stats=document.createElement('div');stats.className='lx-hero-stats';left2.appendChild(stats);}
 stats.innerHTML=
  '<span class="lx-hero-stat"><b>'+ps.length+'</b><span>'+esc(L.projects)+'</span></span>'+
  '<span class="lx-hero-stat"><b>'+drafts+'</b><span>'+esc(L.drafts)+'</span></span>'+
  '<span class="lx-hero-stat"><b>11</b><span>'+esc(L.modules)+'</span></span>';
 var nameEl=wrap.querySelector('.lx-lunia-name');if(nameEl)nameEl.textContent=L.luniaRole;
 var title=left2.querySelector('h2[data-i18n="whatCreate"]')||left2.querySelector('.lx-what-create');
 if(!title){title=document.createElement('h2');title.className='lx-what-create';}
 title.textContent=L.whatCreate;
 var rowTitle=left2.querySelector('.hero-row');
 if(rowTitle&&title.nextElementSibling!==rowTitle)left2.insertBefore(title,rowTitle);
 var prompt=left2.querySelector('#aiPrompt');
 if(prompt){prompt.placeholder=L.askPh;prompt.setAttribute('aria-label',L.askPh);}
 var actions=left2.querySelector('.lx-hero-actions');
 if(!actions){actions=document.createElement('div');actions.className='lx-hero-actions';
  var row2=left2.querySelector('.hero-row');
  if(row2&&row2.nextSibling)left2.insertBefore(actions,row2.nextSibling);else left2.appendChild(actions);}
 var existingCreate=document.querySelector('[data-lx-create]');
 actions.innerHTML=(existingCreate?'':'<button type="button" class="lx-create-btn" data-lx-create aria-haspopup="menu" aria-expanded="false">'+esc(L.create)+'</button>')+
  '<button type="button" class="ghost-btn" data-lx-search>'+icon('search','small')+' '+esc(L.search)+'</button>';
 var createBtn=actions.querySelector('[data-lx-create]')||existingCreate;
 if(createBtn){createBtn.textContent=L.create;
  if(!createBtn.dataset.lxBound){createBtn.dataset.lxBound='1';
   createBtn.addEventListener('click',function(e){toggleCreateMenu(e.currentTarget);});}}
 actions.querySelector('[data-lx-search]').addEventListener('click',function(){
  var inp=document.querySelector('#lpSearchInput');
  if(inp){inp.scrollIntoView({block:'center'});inp.focus();}});
 /* busca global dentro do bloco 1 (hero), junto do pedido à Lunia */
 var lpSearch=document.querySelector('#lpPlus .lp-search');
 if(lpSearch&&lpSearch.parentElement!==left2){
  var sugEl=left2.querySelector('.lx-suggestions');
  if(sugEl)left2.insertBefore(lpSearch,sugEl);else left2.appendChild(lpSearch);
 }
 wrap.querySelectorAll('[data-lx-module]').forEach(function(b){
  b.setAttribute('aria-label',L.names[b.dataset.lxModule]||b.dataset.lxModule);});
}
function renderContinue(){
 var home=document.querySelector('#home');if(!home)return;
 var old=document.querySelector('#lxContinue');if(old)old.remove();
 var L=t();
 var pins=pinnedIds();
 var recent=projects().sort(function(a,b){
   var pa=pins.indexOf(a.id)>-1?1:0,pb=pins.indexOf(b.id)>-1?1:0;
   return (pb-pa)||((b.updated||0)-(a.updated||0));}).slice(0,6);
 var sec=document.createElement('section');sec.id='lxContinue';sec.className='lx-continue';
 sec.innerHTML='<div class="lx-sec-head"><div><h2>🌙 '+esc(L.continueTitle)+'</h2>'+
  '<p>'+esc(L.continueSub)+'</p></div>'+
  '<button type="button" class="ghost-btn" data-lx-drafts>'+esc(L.seeDrafts)+'</button></div>'+
  (recent.length
   ? '<div class="lx-recent-grid">'+recent.map(function(p){
      var pinned=pins.indexOf(p.id)>-1;
      return '<article class="lx-recent'+(pinned?' is-pinned':'')+'">'+
       '<button type="button" class="lx-pin" data-lx-pin="'+esc(p.id)+'" aria-pressed="'+pinned+
        '" aria-label="'+esc(pinned?L.unpin:L.pin)+'" title="'+esc(pinned?L.unpin:L.pin)+'">'+(pinned?'★':'☆')+'</button>'+
       '<button type="button" class="lx-recent-main" data-lx-open="'+esc(p.id)+'">'+
       icon(p.type||'doc')+
       '<span class="lx-recent-title">'+esc(p.title||L.names[p.type]||'')+'</span>'+
       '<span class="lx-preview" aria-hidden="true">'+esc(preview(p))+'</span>'+
       '<span class="lx-recent-meta">'+esc(L.names[p.type]||p.type||'')+' · '+
        esc(relTime(p.updated))+' · '+esc(pinned?L.pinned:(p.status==='done'?L.done:L.draft))+'</span>'+
       '<span class="lx-recent-open">'+esc(L.open)+'</span></button></article>';}).join('')+'</div>'
   : '<div class="lx-empty-home">'+icon('lunia','large')+
     '<strong>'+esc(L.emptyTitle)+'</strong><p>'+esc(L.empty)+'</p>'+
     '<button type="button" class="primary-btn" data-lx-ask>'+esc(L.ask)+'</button></div>');
 var lp=document.querySelector('#lpPlus');
 if(lp&&lp.nextSibling)home.insertBefore(sec,lp.nextSibling);
 else if(lp)home.appendChild(sec);
 else{var hero=home.querySelector('.hero');
  if(hero&&hero.nextSibling)home.insertBefore(sec,hero.nextSibling);else home.appendChild(sec);}
 sec.querySelectorAll('[data-lx-open]').forEach(function(b){
  b.addEventListener('click',function(){openProject(b.dataset.lxOpen);});
 });
 sec.querySelectorAll('[data-lx-pin]').forEach(function(b){
  b.addEventListener('click',function(){togglePin(b.dataset.lxPin);renderContinue();orderHome();});
 });
 var d=sec.querySelector('[data-lx-drafts]');
 if(d)d.addEventListener('click',function(){
  if(typeof window.showView==='function')window.showView('drafts');});
 var a=sec.querySelector('[data-lx-ask]');
 if(a)a.addEventListener('click',function(){askLunia('');});
}
function renderFoot(){
 var home=document.querySelector('#home');if(!home)return;
 var old=document.querySelector('#lxHomeFoot');var keep=old?old.querySelector('.lunexia-visits'):null;if(keep)document.body.appendChild(keep);if(old)old.remove();
 var foot=document.createElement('footer');foot.id='lxHomeFoot';foot.className='lx-home-foot';
 foot.innerHTML='<span><strong>Lunexia 🌙</strong> · '+esc(t().foot)+'</span><span data-lx-visits></span>';
 home.appendChild(foot);
 var badge=document.querySelector('.lunexia-visits');
 var slot=foot.querySelector('[data-lx-visits]');
 var creator=window.LunexiaVisits&&window.LunexiaVisits.isCreator&&window.LunexiaVisits.isCreator();
 if(creator&&badge&&slot)slot.appendChild(badge);
 else if(badge)badge.remove();
 if(creator){
  var data=(window.LunexiaVisits.read()||{}).perDay||{};
  var days=[],max=1;
  for(var i=13;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);
   var key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
   var v=data[key]||0;max=Math.max(max,v);
   days.push({key:key,label:String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0'),value:v});}
  var panel=document.createElement('div');
  panel.className='lx-creator-panel';panel.dataset.lxCreator='1';
  panel.innerHTML='<strong>👑 '+esc(t().creator)+'</strong>'+
   '<span>'+esc(t().visitsDay)+'</span>'+
   '<div class="lx-visits-chart" role="img" aria-label="'+esc(t().visitsDay)+'">'+
   days.map(function(d){return '<span class="lx-bar-wrap" title="'+d.label+': '+d.value+'">'+
    '<i style="height:'+Math.max(4,Math.round(d.value/max*64))+'px"></i><small>'+d.label+'</small></span>';}).join('')+
   '</div>';
  foot.appendChild(panel);
 }
}
function pinnedIds(){try{return JSON.parse(localStorage.getItem('lunexia.home.pins')||'[]');}catch(e){return[];}}
function togglePin(id){var pins=pinnedIds(),i=pins.indexOf(id);
 if(i>-1)pins.splice(i,1);else pins.unshift(id);
 try{localStorage.setItem('lunexia.home.pins',JSON.stringify(pins.slice(0,24)));}catch(e){}}
function preview(p){
 var txt='';
 try{
  if(p.docHtml)txt=p.docHtml;
  else if(p.slides&&p.slides.length)txt=p.slides.join(' ');
  else if(p.sheet&&p.sheet.data)txt=Object.values(p.sheet.data).join(' · ');
  else if(p.data&&p.data.items)txt=p.data.items.map(function(i){return i.text||'';}).join(' · ');
  else if(p.data&&p.data.rows)txt=p.data.rows.map(function(r){return r.join(' · ');}).join(' ');
  else if(p.data)txt=Object.values(p.data).filter(function(v){return typeof v==='string';}).join(' ');
 }catch(e){}
 txt=String(txt).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 return txt?txt.slice(0,110)+(txt.length>110?'…':''):'✦ ✦ ✦';
}
var GOALS=[
 {key:'goalSchool',icon:'notes',items:[['extras','school'],['platform','study-tracker'],['extras','study']]},
 {key:'goalWork',icon:'doc',items:[['platform','report'],['extras','resume'],['platform','pitch'],['platform','task-list']]},
 {key:'goalMoney',icon:'sheet',items:[['platform','budget'],['extras','budget']]},
 {key:'goalSocial',icon:'photo',items:[['extras','post'],['platform','content-calendar'],['extras','pitch']]}];
function renderGoals(){
 var home=document.querySelector('#home');if(!home)return;
 var old=document.querySelector('#lxGoals');if(old)old.remove();
 var L=t(),sec=document.createElement('section');sec.id='lxGoals';sec.className='lx-goals';
 sec.innerHTML='<div class="lx-sec-head"><div><h2>🎯 '+esc(L.goals)+'</h2><p>'+esc(L.goalsSub)+'</p></div></div>'+
  '<div class="lx-goal-grid">'+GOALS.map(function(g){
   return '<div class="lx-goal"><h3>'+icon(g.icon,'small')+' '+esc(L[g.key])+'</h3>'+
    g.items.map(function(it){
     var label=templateLabel(it[0],it[1]);
     return '<button type="button" class="lx-goal-item" data-lx-tpl="'+it[0]+':'+it[1]+'">'+
      '<span class="lx-goal-preview" aria-hidden="true"><i></i><i></i><i></i></span>'+
      '<span>'+esc(label)+'</span><span aria-hidden="true">→</span></button>';}).join('')+'</div>';
  }).join('')+'</div>';
 home.appendChild(sec);
 sec.querySelectorAll('[data-lx-tpl]').forEach(function(b){
  b.addEventListener('click',function(){
   var parts=b.dataset.lxTpl.split(':');
   if(parts[0]==='platform'&&window.LunexiaPlatformPlus)window.LunexiaPlatformPlus.applyTemplate(parts[1]);
   else if(window.lunexiaTemplate)window.lunexiaTemplate(parts[1]);
  });});
}
function templateLabel(src,id){
 var el=document.querySelector(src==='platform'
  ?'[data-lp-template="'+id+'"] .lp-card-title'
  :'[data-template="'+id+'"] h3');
 return el?el.textContent.trim():id;
}
function toggleCreateMenu(anchor){
 var old=document.querySelector('#lxCreateMenu');
 if(old){old.remove();if(anchor)anchor.setAttribute('aria-expanded','false');return;}
 var L=t(),menu=document.createElement('div');
 menu.id='lxCreateMenu';menu.className='lx-create-menu';menu.setAttribute('role','menu');
 var types=['doc','sheet','slides','notes','tasks','form','email','database','design','video','photo'];
 menu.innerHTML='<strong>'+esc(L.create)+'</strong><div class="lx-create-grid">'+
  types.map(function(m){return '<button type="button" role="menuitem" data-lx-new="'+m+'">'+
   icon(m)+'<span>'+esc(L.names[m])+'</span></button>';}).join('')+
  '<button type="button" role="menuitem" data-lx-new="drafts">'+icon('drafts')+
   '<span>'+esc(L.drafts)+'</span></button></div>';
 document.body.appendChild(menu);
 if(anchor){anchor.setAttribute('aria-expanded','true');
  var r=anchor.getBoundingClientRect();
  menu.style.left=Math.max(10,Math.min(r.left,window.innerWidth-330))+'px';
  menu.style.top=(r.bottom+10)+'px';}
 menu.querySelectorAll('[data-lx-new]').forEach(function(b){
  b.addEventListener('click',function(){menu.remove();
   if(b.dataset.lxNew==='drafts'){if(window.showView)window.showView('drafts');}
   else createModule(b.dataset.lxNew);});});
 setTimeout(function(){document.addEventListener('click',function close(e){
  if(!menu.contains(e.target)){menu.remove();document.removeEventListener('click',close);}});},0);
 var first=menu.querySelector('button');if(first)first.focus();
}
function upgradeBottomNav(){
 var nav=document.querySelector('.bottom-nav');if(!nav||nav.dataset.lxHome)return;
 nav.dataset.lxHome='1';
 var L=t();
 var items=[
  {view:'home',icon:'home',label:L.names.doc&&lang()==='pt'?'Início':(lang()==='es'?'Inicio':'Home')},
  {view:'create',icon:'lunia',label:L.create.replace('＋ ','')},
  {view:'lunia',icon:'lunia',label:'Lunia'},
  {view:'projects',icon:'projects',label:L.projects},
  {view:'menu',icon:'settings',label:L.more}];
 nav.innerHTML='';
 items.forEach(function(it){
  var b=document.createElement('button');b.type='button';b.dataset.view=it.view;
  if(it.view==='lunia')b.className='bn-lunia';
  b.innerHTML='<span class="bn-icon" aria-hidden="true">'+icon(it.icon,'small')+'</span>'+
   '<span class="bn-label">'+esc(it.label)+'</span>';
  b.addEventListener('click',function(){
   if(it.view==='create')toggleCreateMenu(b);
   else if(it.view==='lunia'){if(window.toggleLunia)window.toggleLunia(true);}
   else if(it.view==='menu'){var tg=document.querySelector('#menuToggle');if(tg)tg.click();}
   else if(window.showView){window.showView(it.view);window.scrollTo({top:0});}
   nav.querySelectorAll('button').forEach(function(x){
    x.classList.toggle('active',x.dataset.view===it.view);});
  });
  nav.appendChild(b);
 });
}

/* Apresentação animada leve (equivalente ao vídeo); troca pelo MP4
   se window.LUNEXIA_PRESENTATION_VIDEO estiver definido. */
function renderShowcase(){
 var home=document.querySelector('#home');if(!home)return;
 var old=document.querySelector('#lxShowcase');if(old)old.remove();
 var sec=document.createElement('section');sec.id='lxShowcase';sec.className='lx-showcase';
 sec.setAttribute('aria-label','Apresentação Lunexia');
 var videoSrc=window.LUNEXIA_PRESENTATION_VIDEO||'';
 var avatar=document.querySelector('#avatarInitial img');
 var src=avatar?avatar.getAttribute('src'):'';
 var icons=['doc','sheet','slides','notes','tasks','design','video','photo'];
 var orbit=icons.map(function(t,i){
  var a=(i/icons.length)*Math.PI*2;
  return '<span class="lx-show-icon" style="left:'+(50+40*Math.cos(a))+'%;top:'+(50+40*Math.sin(a))+'%;animation-delay:'+(i*0.35)+'s">'+icon(t)+'</span>';
 }).join('');
 sec.innerHTML=
  '<div class="lx-show-stage" role="img" aria-label="Lunia e os módulos da Lunexia orbitando a lua">'+
   (videoSrc?'<video class="lx-show-video" src="'+videoSrc+'" muted loop playsinline preload="metadata"></video>':
    '<span class="lx-show-ring"></span><span class="lx-show-ring r2"></span>'+
    '<span class="lx-show-moon" aria-hidden="true"></span>'+orbit+
    (src?'<img class="lx-show-lunia" alt="Lunia" src="'+src+'">':'<span class="lx-show-lunia">'+icon('lunia','large')+'</span>'))+
  '</div>'+
  '<div class="lx-show-text"><strong>Lunexia</strong>'+
  '<span>Uma ideia, uma plataforma — documentos, planilhas, apresentações e muito mais, com a Lunia ao seu lado.</span></div>'+
  '<button type="button" class="lx-show-toggle" aria-pressed="true" aria-label="Pausar apresentação">❚❚</button>';
 home.appendChild(sec);
 var btn=sec.querySelector('.lx-show-toggle');
 var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var playing=!reduced;
 function apply(){
  sec.classList.toggle('paused',!playing);
  btn.textContent=playing?'❚❚':'▶';
  btn.setAttribute('aria-pressed',String(playing));
  btn.setAttribute('aria-label',playing?'Pausar apresentação':'Reproduzir apresentação');
  var v=sec.querySelector('video');
  if(v){if(playing){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}else v.pause();}
 }
 btn.addEventListener('click',function(){playing=!playing;apply();});
 apply();
}
function orderHome(){
 var home=document.querySelector('#home');if(!home)return;
 /* 4 blocos: pedir/buscar (hero) → criar rápido → continuar → modelos por objetivo
    → novidades/atalhos → dica → rodapé */
 ['.hero','#lxShowcase','#suiteSection','#lxContinue','#lxHomeFoot','#lxGoals','#lpPlus','#lunexiaExtras'].forEach(function(sel){
  var el=home.querySelector(sel);if(el)home.appendChild(el);
 });
}
function collapseKey(){var u=window.LUNEXIA_USER;
 return 'lunexia.home.collapsed.'+(u&&u.id?u.id:'guest');}
function collapsedState(){try{return JSON.parse(localStorage.getItem(collapseKey())||'{}');}catch(e){return{};}}
function setCollapsed(key,val){var st=collapsedState();st[key]=!!val;
 try{localStorage.setItem(collapseKey(),JSON.stringify(st));}catch(e){}}
function makeCollapsible(sec,key,headSel){
 if(!sec||sec.dataset.lxCollapsible===key)return;
 sec.dataset.lxCollapsible=key;
 var head=headSel?sec.querySelector(headSel):sec.firstElementChild;
 if(!head)return;
 var body=sec.querySelector(':scope > .lx-collapse-body');
 if(!body){body=document.createElement('div');body.className='lx-collapse-body';
  var kids=[].slice.call(sec.childNodes);
  kids.forEach(function(n){if(n!==head)body.appendChild(n);});
  sec.appendChild(body);}
 var btn=head.querySelector('[data-lx-collapse]');
 if(!btn){btn=document.createElement('button');btn.type='button';
  btn.className='lx-collapse-btn';btn.dataset.lxCollapse=key;
  btn.innerHTML='<span aria-hidden="true">▾</span>';head.appendChild(btn);}
 function apply(val,save){
  sec.classList.toggle('lx-collapsed',!!val);
  btn.setAttribute('aria-expanded',String(!val));
  btn.setAttribute('aria-label',(val?t().expand:t().minimize));
  btn.title=val?t().expand:t().minimize;
  if(save)setCollapsed(key,val);
 }
 apply(!!collapsedState()[key],false);
 btn.onclick=function(){apply(!sec.classList.contains('lx-collapsed'),true);};
}
function collapsibles(){
 makeCollapsible(document.querySelector('#suiteSection'),'create','.section-header');
 makeCollapsible(document.querySelector('#lxContinue'),'continue','.lx-sec-head');
 makeCollapsible(document.querySelector('#lxGoals'),'goals','.lx-sec-head');
 document.querySelectorAll('#lpPlus .lp-block').forEach(function(b,i){
  makeCollapsible(b,'news'+i,'.lp-head');});
 makeCollapsible(document.querySelector('#lunexiaExtras'),'tip',null);
 var hero=document.querySelector('#home .hero');
 if(hero&&!hero.querySelector('[data-lx-collapse="hero"]')){
  var btn=document.createElement('button');btn.type='button';
  btn.className='lx-collapse-btn lx-hero-collapse';btn.dataset.lxCollapse='hero';
  btn.innerHTML='<span aria-hidden="true">▾</span>';hero.appendChild(btn);
  var applyHero=function(val,save){
   hero.classList.toggle('lx-collapsed',!!val);
   btn.setAttribute('aria-expanded',String(!val));
   btn.setAttribute('aria-label',val?t().expand:t().minimize);
   if(save)setCollapsed('hero',val);};
  applyHero(!!collapsedState().hero,false);
  btn.onclick=function(){applyHero(!hero.classList.contains('lx-collapsed'),true);};
 }
}

function guideTopics(){
 var L=t();
 var tplItems=[];
 document.querySelectorAll('[data-lp-template]').forEach(function(b){
  var title=b.querySelector('.lp-card-title');
  tplItems.push({label:title?title.textContent.trim():b.dataset.lpTemplate,
   icon:'doc',action:'platform:'+b.dataset.lpTemplate});});
 document.querySelectorAll('[data-template]').forEach(function(b){
  var title=b.querySelector('h3');
  tplItems.push({label:title?title.textContent.trim():b.dataset.template,
   icon:'slides',action:'extras:'+b.dataset.template});});
 var seen={},uniqTpl=tplItems.filter(function(x){
  var k=x.label.toLowerCase();if(seen[k])return false;seen[k]=1;return true;});
 var newsItems=[];
 document.querySelectorAll('[data-lp-news],[data-news]').forEach(function(b){
  var title=b.querySelector('.lp-card-title,h3');
  var label=title?title.textContent.trim():'';
  if(!label||seen['n:'+label.toLowerCase()])return;seen['n:'+label.toLowerCase()]=1;
  newsItems.push({label:label,icon:'lunia',
   action:'news:'+(b.dataset.lpNews||b.dataset.news)});});
 return [
  {key:'start',title:L.startHere,icon:'home',items:[
   {label:L.names.doc,icon:'doc',action:'new:doc'},
   {label:L.names.sheet,icon:'sheet',action:'new:sheet'},
   {label:L.names.slides,icon:'slides',action:'new:slides'},
   {label:L.askShort,icon:'lunia',action:'lunia'}]},
  {key:'suite',title:L.suite,icon:'projects',items:
   ['doc','sheet','slides','notes','tasks','form','email','database','design','video','photo']
    .map(function(m){return{label:L.names[m],icon:m,action:'new:'+m};})
    .concat([{label:L.drafts,icon:'drafts',action:'drafts'}])},
  {key:'templates',title:L.templates,icon:'slides',items:uniqTpl},
  {key:'news',title:L.news,icon:'lunia',items:newsItems},
  {key:'language',title:L.language,icon:'search',items:[],custom:'language'},
  {key:'account',title:L.account,icon:'settings',items:[
   {label:L.myAccount,icon:'lunia',action:'account'},
   {label:L.settings,icon:'settings',action:'settings'},
   {label:L.logout,icon:'home',action:'account'}]}
 ];
}
function guideAction(action){
 var parts=String(action).split(':');
 if(parts[0]==='new')createModule(parts[1]);
 else if(parts[0]==='drafts'){if(window.showView)window.showView('drafts');}
 else if(parts[0]==='lunia')askLunia('');
 else if(parts[0]==='platform'&&window.LunexiaPlatformPlus)
  window.LunexiaPlatformPlus.applyTemplate(parts[1]);
 else if(parts[0]==='extras'&&window.lunexiaTemplate)window.lunexiaTemplate(parts[1]);
 else if(parts[0]==='account'){
  var av=document.querySelector('#avatarInitial');if(av)av.click();}
 else if(parts[0]==='settings'){if(window.showView)window.showView('settings');}
 else if(parts[0]==='news'){
  var a=parts[1];
  if(a==='lunia')askLunia('');
  else if(a==='drafts'){if(window.showView)window.showView('drafts');}
  else if(a==='search'){var inp=document.querySelector('#lpSearchInput');
   if(window.showView)window.showView('home');if(inp){inp.focus();}}
  else if(a==='templates'){var g=document.querySelector('[data-guide-topic="templates"]');
   if(g&&g.getAttribute('aria-expanded')!=='true')g.click();}
  else createModule(a);
 }
 var sb=document.querySelector('#sidebar');
 if(sb&&window.innerWidth<=900)sb.classList.remove('open','show');
}
function renderQuickGuide(){
 var sidebar=document.querySelector('#sidebar')||document.querySelector('.sidebar');
 if(!sidebar)return;
 var old=document.querySelector('#lxQuickGuide');if(old)old.remove();
 var L=t(),st=collapsedState();
 var guide=document.createElement('nav');
 guide.id='lxQuickGuide';guide.className='lx-guide';
 guide.setAttribute('aria-label',L.guide);
 guide.innerHTML='<h2 class="lx-guide-title">'+icon('lunia','small')+' '+esc(L.guide)+'</h2>'+
  guideTopics().map(function(topic){
   var open=st['guide-'+topic.key]!==undefined?!st['guide-'+topic.key]:(topic.key==='start');
   return '<div class="lx-guide-topic'+(open?' is-open':'')+'">'+
    '<button type="button" class="lx-guide-head" data-guide-topic="'+topic.key+
     '" aria-expanded="'+open+'">'+icon(topic.icon,'small')+
     '<span>'+esc(topic.title)+'</span><span class="lx-guide-chev" aria-hidden="true">▾</span></button>'+
    '<div class="lx-guide-panel"><div class="lx-guide-items">'+
     (topic.custom==='language'?'<div class="lx-guide-lang" data-lx-lang-mount></div>':'')+
     topic.items.map(function(it){
      return '<button type="button" class="lx-guide-item" data-guide-action="'+esc(it.action)+'">'+
       icon(it.icon,'small')+'<span>'+esc(it.label)+'</span></button>';}).join('')+
    '</div></div></div>';
  }).join('');
 sidebar.appendChild(guide);
 guide.querySelectorAll('[data-guide-topic]').forEach(function(head){
  head.addEventListener('click',function(){
   var topic=head.closest('.lx-guide-topic');
   var open=!topic.classList.contains('is-open');
   topic.classList.toggle('is-open',open);
   head.setAttribute('aria-expanded',String(open));
   setCollapsed('guide-'+head.dataset.guideTopic,!open);
  });});
 guide.querySelectorAll('[data-guide-action]').forEach(function(b){
  b.addEventListener('click',function(){guideAction(b.dataset.guideAction);});});
 var langHost=guide.querySelector('[data-lx-lang-mount]');
 if(langHost&&window.LunexiaLang&&window.LunexiaLang.mount){
  try{window.LunexiaLang.mount(langHost);}catch(e){}
 }
}


function profileInfo(){
 var u=window.LUNEXIA_USER;
 var name=(u&&u.name)||userName()||'';
 var pic=(u&&u.picture)||'';
 return {name:name,pic:pic,initial:name?name.trim().charAt(0).toUpperCase():'🌙'};
}
function renderTopbar(){
 var bar=document.querySelector('.topbar');if(!bar)return;
 var L=t(),info=profileInfo();
 var title=document.querySelector('#appTitle');
 if(title)title.textContent=L.hello;
 var right=bar.querySelector('.lx-top-right');
 if(!right){
  right=document.createElement('div');right.className='lx-top-right';
  right.innerHTML='<span class="lx-top-logo">'+icon('lunia')+
   '<span class="lx-top-brand">Lunexia<span>.</span></span></span>'+
   '<button type="button" class="lx-profile-btn" data-lx-profile aria-haspopup="menu" aria-expanded="false"></button>';
  bar.appendChild(right);
  right.querySelector('[data-lx-profile]').addEventListener('click',function(e){
   toggleProfileMenu(e.currentTarget);});
 }
 var btn=right.querySelector('[data-lx-profile]');
 btn.setAttribute('aria-label',L.profile+(info.name?': '+info.name:''));
 btn.innerHTML=info.pic
  ? '<img src="'+esc(info.pic)+'" alt="">'
  : '<span class="lx-profile-initial" aria-hidden="true">'+esc(info.initial)+'</span>';
 var brand=right.querySelector('.lx-top-brand');
 if(brand)brand.innerHTML='Lunexia<span>.</span>';
 var create=document.querySelector('[data-lx-create]');
 if(create&&create.parentElement!==right){
  create.classList.add('lx-create-top');
  right.insertBefore(create,right.firstChild);
 }
}
function toggleProfileMenu(anchor){
 var old=document.querySelector('#lxProfileMenu');
 if(old){old.remove();anchor.setAttribute('aria-expanded','false');return;}
 var L=t(),info=profileInfo();
 var menu=document.createElement('div');
 menu.id='lxProfileMenu';menu.className='lx-profile-menu';menu.setAttribute('role','menu');
 menu.innerHTML='<strong>'+esc(info.name||L.account)+'</strong>'+
  '<button type="button" role="menuitem" data-pm="account">'+icon('lunia','small')+esc(L.myAccount)+'</button>'+
  '<button type="button" role="menuitem" data-pm="settings">'+icon('settings','small')+esc(L.settings)+'</button>'+
  '<button type="button" role="menuitem" data-pm="account">'+icon('home','small')+esc(L.logout)+'</button>';
 document.body.appendChild(menu);
 anchor.setAttribute('aria-expanded','true');
 var r=anchor.getBoundingClientRect();
 menu.style.top=(r.bottom+10)+'px';
 menu.style.right=Math.max(10,window.innerWidth-r.right)+'px';
 menu.querySelectorAll('[data-pm]').forEach(function(b){
  b.addEventListener('click',function(){menu.remove();
   anchor.setAttribute('aria-expanded','false');
   if(b.dataset.pm==='settings'){if(window.showView)window.showView('settings');}
   else{var av=document.querySelector('#avatarInitial');if(av)av.click();}
  });});
 setTimeout(function(){document.addEventListener('click',function close(e){
  if(!menu.contains(e.target)){menu.remove();
   anchor.setAttribute('aria-expanded','false');
   document.removeEventListener('click',close);}});},0);
 var first=menu.querySelector('button');if(first)first.focus();
}
function renderSettingsLanguage(){
 var box=document.querySelector('#settings .settings-box:not(.lx-settings-hub):not(.lx-support)');
 if(!box||box.querySelector('[data-lx-settings-lang]'))return;
 var field=document.createElement('div');
 field.className='field';field.dataset.lxSettingsLang='1';
 field.innerHTML='<label>'+esc(t().language)+'</label><div data-lx-lang-mount></div>';
 var saveBtn=box.querySelector('.primary-btn');
 if(saveBtn&&saveBtn.parentElement===box)box.insertBefore(field,saveBtn);else box.appendChild(field);
 var host=field.querySelector('[data-lx-lang-mount]');
 if(host&&window.LunexiaLang&&window.LunexiaLang.mount){
  try{window.LunexiaLang.mount(host);}catch(e){}
 }
}

function refresh(){enhanceHero();renderShowcase();renderContinue();renderGoals();renderFoot();upgradeBottomNav();orderHome();collapsibles();renderQuickGuide();renderTopbar();renderSettingsLanguage();}
function init(){
 refresh();
 /* extras/platform-plus podem renderizar depois: reaplica sem loop pesado */
 [400,1200,2600].forEach(function(ms){setTimeout(refresh,ms);});
 document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='langSelect')setTimeout(refresh,80);});
 document.addEventListener('click',function(e){
  var nav=e.target.closest&&e.target.closest('[data-view="home"]');
  if(nav)setTimeout(refresh,80);});
 window.addEventListener('storage',function(e){
  if(e.key==='lunexia.lang')refresh();});
 document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='k'){
   e.preventDefault();
   if(window.showView)window.showView('home');
   var inp=document.querySelector('#aiPrompt');
   if(inp){inp.scrollIntoView({block:'center'});inp.focus();inp.select();}
  }
  if(e.key==='Escape'){var m=document.querySelector('#lxCreateMenu');if(m)m.remove();}
 },true);
}
window.LunexiaHome={refresh:refresh,greeting:greeting};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
