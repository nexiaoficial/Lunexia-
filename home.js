/* Lunexia v129 · LX129-AA-8M4Q2 · Criadora: Amanda Ashiley · Todos os direitos reservados. */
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
 continueTitle:'Continuar de onde parou',continueSub:'Seus projetos salvos mais recentes neste aparelho.',
 seeDrafts:'Ver todos os rascunhos',open:'Continuar editando →',draft:'Rascunho',done:'Concluído',
 emptyTitle:'Sua próxima ideia nasce aqui 🌙',
 empty:'Ainda não há projetos nesta conta. Peça para a Lunia montar um documento, uma planilha ou uma apresentação completa — ou comece por um modelo em “Para começar”, acima.',
 ask:'Pedir para a Lunia',luniaRole:'Lunia · sua IA integrada',
 sug:['Documento sobre Van Gogh e a Noite Estrelada, com fotos','Planilha de orçamento mensal com fórmulas','Apresentação sobre energia solar para a faculdade','Roteiro de estudos para a semana'],
 business:'Para empresas',bizProposal:'Proposta comercial',bizReport:'Relatório da empresa',bizFinance:'Planilha financeira',bizForm:'Formulário de clientes',bizEmail:'E-mail profissional',bizTeam:'Plano pago · até 2.000 funcionários',bizContact:'Falar com a Lunexia',names:{doc:'Documentos',sheet:'Planilhas',slides:'Apresentações',notes:'Notas',tasks:'Tarefas',form:'Formulários',email:'E-mail',database:'Banco de dados',design:'Design',video:'Vídeos',photo:'Fotos'},
 whatCreate:'O que você quer criar hoje?',askPh:'Peça para a Lunia ou busque…  (Ctrl+K)',search:'Buscar',create:'＋ Criar',pin:'Fixar',unpin:'Desfixar',pinned:'Fixado',goals:'Modelos por objetivo',goalsSub:'Comece pelo que você quer alcançar — o projeto nasce preenchido e editável.',goalSchool:'Escola e estudos',goalWork:'Trabalho',goalMoney:'Finanças',goalSocial:'Redes sociais',more:'Mais',minimize:'Minimizar',expand:'Expandir',guide:'Guía rápida',startHere:'Empieza aquí',suite:'Suite Lunexia',templates:'Plantillas listas',news:'Novedades en Lunexia',askShort:'Pedir a Lunia',language:'Idioma',account:'Cuenta',settings:'Configuración',logout:'Salir / cambiar de cuenta',myAccount:'Mi cuenta',hello:'¡Hola!',profile:'Perfil',guide:'Guia rápida',startHere:'Comece por aqui',suite:'Suíte Lunexia',templates:'Modelos prontos',news:'Novidades na Lunexia',askShort:'Pedir à Lunia',language:'Idioma',account:'Conta',settings:'Configurações',logout:'Sair / trocar de conta',myAccount:'Minha conta',hello:'Olá!',profile:'Perfil',creator:'Área da criadora · visitas',visitsDay:'Visitas por dia (neste aparelho)',foot:'Feito para criar em qualquer aparelho — celular, tablet, computador e TV.'},
en:{eyebrow:'Lunexia · One idea, one platform',morning:'Good morning',afternoon:'Good afternoon',evening:'Good evening',
 guest:'creator',projects:'Projects',drafts:'Drafts',modules:'Modules',
 continueTitle:'Pick up where you left off',continueSub:'Your most recent saved projects on this device.',
 seeDrafts:'See all drafts',open:'Keep editing →',draft:'Draft',done:'Done',
 emptyTitle:'Your next idea starts here 🌙',
 empty:'No projects in this account yet. Ask Lunia to build a complete document, spreadsheet or presentation — or start from a “Para começar” template above.',
 ask:'Ask Lunia',luniaRole:'Lunia · your built-in AI',
 sug:['Document about Van Gogh and The Starry Night, with photos','Monthly budget spreadsheet with formulas','Presentation about solar energy for college','Study plan for the week'],
 business:'For business',bizProposal:'Business proposal',bizReport:'Company report',bizFinance:'Financial spreadsheet',bizForm:'Client form',bizEmail:'Professional email',bizTeam:'Paid plan · up to 2,000 employees',bizContact:'Contact Lunexia',names:{doc:'Documents',sheet:'Spreadsheets',slides:'Presentations',notes:'Notes',tasks:'Tasks',form:'Forms',email:'Email',database:'Database',design:'Design',video:'Videos',photo:'Photos'},
 whatCreate:'What do you want to create today?',askPh:'Ask Lunia or search…  (Ctrl+K)',search:'Search',create:'＋ Create',pin:'Pin',unpin:'Unpin',pinned:'Pinned',goals:'Templates by goal',goalsSub:'Start from what you want to achieve — the project is created filled in and editable.',goalSchool:'School & study',goalWork:'Work',goalMoney:'Finances',goalSocial:'Social media',more:'More',minimize:'Minimize',expand:'Expand',guide:'Quick guide',startHere:'Start here',suite:'Lunexia Suite',templates:'Ready-made templates',news:"What's new in Lunexia",askShort:'Ask Lunia',language:'Language',account:'Account',settings:'Settings',logout:'Sign out / switch account',myAccount:'My account',hello:'Hello!',profile:'Profile',creator:'Creator area · visits',visitsDay:'Visits per day (this device)',foot:'Made to create on any device — phone, tablet, computer and TV.'},
es:{eyebrow:'Lunexia · Una idea, una plataforma',morning:'Buenos días',afternoon:'Buenas tardes',evening:'Buenas noches',
 guest:'creadora',projects:'Proyectos',drafts:'Borradores',modules:'Módulos',
 continueTitle:'Sigue donde quedaste',continueSub:'Tus proyectos más recientes en este aparato, guardados solo cuando tocas Guardar borrador.',
 seeDrafts:'Ver todos los borradores',open:'Seguir editando →',draft:'Borrador',done:'Completado',
 emptyTitle:'Tu próxima idea nace aquí 🌙',
 empty:'Aún no hay proyectos en esta cuenta. Pídele a Lunia un documento, una hoja o una presentación completa, o empieza con una plantilla de “Para empezar”, arriba.',
 ask:'Pedir a Lunia',luniaRole:'Lunia · tu IA integrada',
 sug:['Documento sobre Van Gogh y La noche estrellada, con fotos','Hoja de presupuesto mensual con fórmulas','Presentación sobre energía solar para la universidad','Plan de estudios para la semana'],
 business:'Para empresas',bizProposal:'Propuesta comercial',bizReport:'Informe de la empresa',bizFinance:'Hoja financiera',bizForm:'Formulario de clientes',bizEmail:'Correo profesional',bizTeam:'Plan pago · hasta 2.000 empleados',bizContact:'Hablar con Lunexia',names:{doc:'Documentos',sheet:'Hojas de cálculo',slides:'Presentaciones',notes:'Notas',tasks:'Tareas',form:'Formularios',email:'Correo',database:'Base de datos',design:'Diseño',video:'Videos',photo:'Fotos'},
 whatCreate:'¿Qué quieres crear hoy?',askPh:'Pídele a Lunia o busca…  (Ctrl+K)',search:'Buscar',create:'＋ Crear',pin:'Fijar',unpin:'Desfijar',pinned:'Fijado',goals:'Plantillas por objetivo',goalsSub:'Empieza por lo que quieres lograr: el proyecto nace completo y editable.',goalSchool:'Escuela y estudios',goalWork:'Trabajo',goalMoney:'Finanzas',goalSocial:'Redes sociales',more:'Más',minimize:'Minimizar',expand:'Expandir',guide:'Guia rápida',startHere:'Comece por aqui',suite:'Suíte Lunexia',templates:'Modelos prontos',news:'Novidades na Lunexia',askShort:'Pedir à Lunia',language:'Idioma',account:'Conta',settings:'Configurações',logout:'Sair / trocar de conta',myAccount:'Minha conta',hello:'Olá!',profile:'Perfil',creator:'Área de la creadora · visitas',visitsDay:'Visitas por día (este aparato)',foot:'Hecho para crear en cualquier aparato: celular, tablet, computadora y TV.'}};
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}
 l=String(l).toLowerCase().slice(0,2);
 if(!T[l])l=String(navigator.language||'pt').toLowerCase().slice(0,2);return T[l]?l:'pt';}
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
 try{var d=new Intl.DateTimeFormat(lang()==='pt'?'pt-BR':lang(),
  {weekday:'long',day:'numeric',month:'long'}).format(new Date());
  return d.charAt(0).toUpperCase()+d.slice(1);}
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
function officialLunia(cls){var a=document.querySelector('.lunia-fab img')||document.querySelector('#luniaOfficialImg');
 var src=a?a.getAttribute('src'):'';
 return src?'<img class="'+(cls||'lx-lunia-official')+'" src="'+src+'" alt="Lunia oficial">':icon('lunia','small');}
function robotinhaThumb(cls){var src=window.LunexiaRobotinha?window.LunexiaRobotinha.dataUrl():'';
 return src?'<img class="'+(cls||'lx-lunia-official')+'" src="'+src+'" alt="Robotinha" style="background:transparent;object-fit:contain">':icon('lunia','small');}
function askLunia(text){
 var input=document.querySelector('#aiPrompt');
 if(input&&text){input.value=text;}
 if(typeof window.generateFromAI==='function'&&text){window.generateFromAI();return;}
 if(input){input.scrollIntoView({block:'center'});input.focus();}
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
  var avatar=document.querySelector('.lunia-fab img')||document.querySelector('#luniaOfficialImg');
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
 head.innerHTML='<span class="lx-eyebrow">'+officialLunia('lx-lunia-official small')+esc(L.eyebrow)+'</span>'+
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
 if(prompt){var ph=(window.innerWidth<760)?L.askPh.replace(/\s*\(Ctrl\+K\)/,''):L.askPh;prompt.placeholder=ph;prompt.setAttribute('aria-label',L.askPh);}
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
       '<button type="button" class="lx-delete" data-lx-delete="'+esc(p.id)+'" aria-label="Excluir arquivo" title="Excluir arquivo">🗑️</button>'+
       '<button type="button" class="lx-recent-main" data-lx-open="'+esc(p.id)+'">'+
       icon(p.type||'doc')+
       '<span class="lx-recent-title">'+esc(p.title||L.names[p.type]||'')+'</span>'+
       '<span class="lx-preview" aria-hidden="true">'+esc(preview(p))+'</span>'+
       '<span class="lx-recent-meta">'+esc(L.names[p.type]||p.type||'')+' · '+
        esc(relTime(p.updated))+' · '+esc(pinned?L.pinned:(p.status==='done'?L.done:L.draft))+'</span>'+
       '<span class="lx-recent-open">'+esc(L.open)+'</span></button></article>';}).join('')+'</div>'
   : '<div class="lx-empty-home">'+officialLunia('lx-lunia-official large')+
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
 sec.querySelectorAll('[data-lx-delete]').forEach(function(b){
  b.addEventListener('click',function(e){e.stopPropagation();
   var done=function(){renderContinue();orderHome();};
   if(window.LunexiaDelete)window.LunexiaDelete.project(b.dataset.lxDelete).then(function(ok){if(ok)done();});
   else if(typeof window.suiteDelete==='function'){window.suiteDelete(b.dataset.lxDelete);done();}});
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
  if(r.top>window.innerHeight/2){menu.style.top='auto';
   menu.style.bottom=(window.innerHeight-r.top+10)+'px';}
  else menu.style.top=(r.bottom+10)+'px';}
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
  {view:'create',icon:'create',label:L.create.replace('＋ ','')},
  {view:'lunia',icon:'lunia',label:'Lunia'},
  {view:'projects',icon:'projects',label:L.projects},
  {view:'menu',icon:'more',label:L.more}];
 nav.innerHTML='';
 items.forEach(function(it){
  var b=document.createElement('button');b.type='button';b.dataset.view=it.view;
  if(it.view==='lunia')b.className='bn-lunia';
  if(it.view==='home')b.className='active';
  b.innerHTML='<span class="bn-icon" aria-hidden="true">'+icon(it.icon,'small')+'</span>'+
   '<span class="bn-label">'+esc(it.label)+'</span>';
  b.addEventListener('click',function(){
   if(it.view==='create')toggleCreateMenu(b);
   else if(it.view==='lunia'){if(window.toggleLunia)window.toggleLunia(true);
    setTimeout(function(){var inp=document.querySelector('#luniaInput,#luniaText,textarea.lunia-input');
     if(inp)inp.focus();},250);}
   else if(it.view==='menu'){var tg=document.querySelector('#menuToggle');if(tg)tg.click();}
   else if(window.showView){window.showView(it.view);window.scrollTo({top:0});
    var sec=document.querySelector('#'+it.view);
    if(sec){sec.classList.add('lp-flash');setTimeout(function(){sec.classList.remove('lp-flash');},900);}}
   nav.querySelectorAll('button').forEach(function(x){
    x.classList.toggle('active',x.dataset.view===it.view);});
  });
  nav.appendChild(b);
 });
}

/* Boas-vindas Lunexia: órbita à esquerda, texto no meio e vídeo aprovado
   à direita (região do print da Amanda). Autoplay mudo em loop; a voz
   entra só no botão de som (rolar/tocar no bloco não desmuta). Sem controles
   estilo YouTube: só barra de progresso + mutar/desmutar ao lado. */
var LX_POSTER='data:image/jpeg;base64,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';
var lxVideoLoading=null;
function lxLoadPresentationVideo(){
 if(window.LUNEXIA_PRESENTATION_VIDEO)return Promise.resolve(window.LUNEXIA_PRESENTATION_VIDEO);
 if(lxVideoLoading)return lxVideoLoading;
 if(!window.fetch||!window.Blob||!window.URL||!URL.createObjectURL)return Promise.resolve('');
 lxVideoLoading=fetch('presentation-video.b64').then(function(r){
  if(!r.ok)throw new Error('video');
  return r.text();
 }).then(function(b64){
  var bin=atob(b64.replace(/\s+/g,''));
  var bytes=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  var url=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));window.LUNEXIA_PRESENTATION_VIDEO=url;return url;
 }).catch(function(){return '';});
 return lxVideoLoading;
}
function renderShowcase(){
 var home=document.querySelector('#home');if(!home)return;
 var old=document.querySelector('#lxShowcase');
 if(old&&old.dataset.lxVideoReady==='1'){var ov=old.querySelector('video');if(ov&&ov.__lxTryPlay)ov.__lxTryPlay();return;}
 if(old)old.remove();
 var sec=document.createElement('section');sec.id='lxShowcase';sec.className='lx-showcase';
 sec.setAttribute('aria-label','Apresentação Lunexia');
 var avatar=document.querySelector('.lunia-fab img')||document.querySelector('#luniaOfficialImg');
 var src=avatar?avatar.getAttribute('src'):'';
 var icons=['doc','sheet','slides','notes','tasks','design','video','photo'];
 var orbit=icons.map(function(t,i){
  var a=(i/icons.length)*Math.PI*2;
  return '<span class="lx-show-icon" style="left:'+(50+40*Math.cos(a))+'%;top:'+(50+40*Math.sin(a))+'%;animation-delay:'+(i*0.35)+'s">'+icon(t)+'</span>';
 }).join('');
 sec.innerHTML=
  '<div class="lx-show-stage" role="img" aria-label="Lunia e os módulos da Lunexia orbitando a lua">'+
   '<span class="lx-show-ring"></span><span class="lx-show-ring r2"></span>'+
   '<span class="lx-show-moon" aria-hidden="true"></span>'+orbit+
   (src?'<img class="lx-show-lunia" alt="Lunia" src="'+src+'">':'<span class="lx-show-lunia">'+icon('lunia','large')+'</span>')+
  '</div>'+
  '<div class="lx-show-text"><strong>Lunexia</strong>'+
  '<span>Uma ideia, uma plataforma — documentos, planilhas, apresentações e muito mais, com a Lunia ao seu lado.</span></div>'+
  '<figure class="lx-show-player">'+
   '<video class="lx-show-video" poster="'+LX_POSTER+'" autoplay muted loop playsinline webkit-playsinline preload="auto" '+
   'aria-label="Vídeo de boas-vindas da Lunexia"></video>'+
   '<figcaption class="lx-show-controls">'+
    '<input type="range" class="lx-show-progress" min="0" max="1000" value="0" step="1" aria-label="Progresso do vídeo">'+
    '<button type="button" class="lx-show-mute" aria-pressed="true" aria-label="Ativar som do vídeo" title="Ativar som"></button>'+
   '</figcaption>'+
  '</figure>';
 home.appendChild(sec);
 var video=sec.querySelector('video');
 var progress=sec.querySelector('.lx-show-progress');
 var muteBtn=sec.querySelector('.lx-show-mute');
 var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var saveData=!!(navigator.connection&&navigator.connection.saveData);
 var userPaused=false,visible=true,soundWanted=false;
 video.muted=true;video.defaultMuted=true;video.autoplay=true;video.setAttribute('autoplay','');video.setAttribute('webkit-playsinline','');
 function setMuteUI(){
  var spk='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+
   '<path d="M3 9v6h4l5 5V4L7 9H3z" fill="currentColor"/>';
  muteBtn.innerHTML=video.muted
   ? spk+'<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="#f7c873" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'
   : spk+'<path d="M15.5 8.5a5 5 0 0 1 0 7M18.2 6a8.5 8.5 0 0 1 0 12" stroke="#f7c873" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  muteBtn.setAttribute('aria-pressed',String(video.muted));
  var label=video.muted?'Ativar som do vídeo':'Silenciar vídeo';
  muteBtn.setAttribute('aria-label',label);muteBtn.title=label;
 }
 function secVisible(){
  /* Não confiar só no IntersectionObserver: no app ele pode ficar com
     estado antigo (vídeo travado mesmo visível na tela). Mede na hora. */
  if(!document.body.contains(sec))return false;
  var r=sec.getBoundingClientRect();
  return r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight&&
   getComputedStyle(sec).display!=='none'&&getComputedStyle(sec).visibility!=='hidden';
 }
 function tryPlay(){
  visible=secVisible();
  if(userPaused||!visible||!video.src||document.hidden)return;
  var pr=video.play();if(pr&&pr.catch)pr.catch(function(){setTimeout(tryPlay,600);});
 }
 function enableSound(){
  soundWanted=true;video.muted=false;setMuteUI();tryPlay();
 }
 muteBtn.addEventListener('click',function(ev){
  ev.stopPropagation();
  if(video.muted)enableSound();
  else{soundWanted=false;video.muted=true;setMuteUI();}
 });
 /* Rolar/tocar no bloco NÃO ativa o som: só o botão de som desmuta.
    (pointerdown de rolagem no celular desmutava sem a pessoa querer.) */
 video.addEventListener('click',function(){
  if(video.paused){userPaused=false;tryPlay();}
  else{userPaused=true;video.pause();}
 });
 video.addEventListener('timeupdate',function(){
  if(video.duration&&document.activeElement!==progress)
   progress.value=String(Math.round(video.currentTime/video.duration*1000));
 });
 progress.addEventListener('input',function(){
  if(video.duration)video.currentTime=Number(progress.value)/1000*video.duration;
 });
 if('IntersectionObserver' in window){
  new IntersectionObserver(function(entries){
   visible=!!entries[0].isIntersecting;
   if(visible)tryPlay();else video.pause();
  },{threshold:0.01}).observe(sec);
 }
 ['loadedmetadata','loadeddata','canplay','canplaythrough'].forEach(function(ev){video.addEventListener(ev,tryPlay);});
 video.__lxTryPlay=tryPlay;
 /* App Android: mover/reordenar a home ou economia de bateria pode pausar
    o vídeo sozinho. Se não foi a cliente que pausou, retoma. */
 video.addEventListener('pause',function(){if(!userPaused&&!document.hidden)setTimeout(tryPlay,250);});
 ['stalled','waiting','suspend'].forEach(function(ev){video.addEventListener(ev,function(){setTimeout(tryPlay,500);});});
 var lastT=-1,stalls=0;
 setInterval(function(){
  if(!document.body.contains(sec)||userPaused||document.hidden||!video.src)return;
  if(video.paused){tryPlay();return;}
  if(Math.abs(video.currentTime-lastT)<0.05){stalls++;if(stalls>=2){stalls=0;try{video.currentTime=Math.min(video.currentTime+0.05,(video.duration||1)-0.1);}catch(e){}tryPlay();}}
  else stalls=0;
  lastT=video.currentTime;
 },2000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)tryPlay();});
 sec.dataset.lxVideoReady='1';
 setMuteUI();
 {
  var start=function(){lxLoadPresentationVideo().then(function(srcVideo){
   if(!srcVideo||!document.body.contains(sec))return;
   video.src=srcVideo;video.load();tryPlay();
  });};
  start();
 }
}
function orderHome(){
 var home=document.querySelector('#home');if(!home)return;
 /* 4 blocos: pedir/buscar (hero) → criar rápido → continuar → modelos por objetivo
    → novidades/atalhos → dica → rodapé */
 var seq=['.hero','#lxExamples','#lxShowcase','#suiteSection','#lxContinue','#lxHomeFoot','#lxGoals','#lpPlus','#lunexiaExtras']
  .map(function(sel){return home.querySelector(sel);}).filter(Boolean);
 var ordered=true;
 for(var i=1;i<seq.length;i++){if(!(seq[i-1].compareDocumentPosition(seq[i])&Node.DOCUMENT_POSITION_FOLLOWING)){ordered=false;break;}}
 if(!ordered)seq.forEach(function(el){home.appendChild(el);});
 var sv=home.querySelector('#lxShowcase video');if(sv&&sv.__lxTryPlay)sv.__lxTryPlay();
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
  {key:'suite',title:L.suite,icon:'projects',items:
   ['doc','sheet','slides','notes','tasks','form','email','database','design','video','photo']
    .map(function(m){return{label:L.names[m],icon:m,action:'new:'+m};})
    .concat([{label:L.drafts,icon:'drafts',action:'drafts'}])},
  {key:'business',title:L.business,icon:'projects',items:[
   {label:L.bizTeam,icon:'projects',action:'business:team'},
   {label:L.bizProposal,icon:'doc',action:'business:proposal'},
   {label:L.bizReport,icon:'doc',action:'business:report'},
   {label:L.bizFinance,icon:'sheet',action:'business:finance'},
   {label:L.bizForm,icon:'form',action:'business:form'},
   {label:L.bizEmail,icon:'email',action:'business:email'},
   {label:L.bizContact,icon:'lunia',action:'business:contact'}]},
  {key:'templates',title:L.templates,icon:'slides',items:uniqTpl},
  {key:'news',title:L.news,icon:'lunia',items:newsItems},
  {key:'language',title:L.language,icon:'search',items:[],custom:'language'}
 ];
}
function guideAction(action){
 var parts=String(action).split(':');
 if(parts[0]==='new')createModule(parts[1]);
 else if(parts[0]==='drafts'){if(window.showView)window.showView('drafts');}
 else if(parts[0]==='lunia')askLunia('');
 else if(parts[0]==='business'){
  var prompts={proposal:'Crie uma proposta comercial completa para uma empresa, já preenchida com apresentação, serviços, valores, prazos e condições',
   report:'Documento: relatório mensal de empresa com resultados, indicadores, metas e próximos passos',
   finance:'Planilha financeira de empresa com receitas, despesas, fluxo de caixa mensal e fórmulas de total e saldo',
   form:'Formulário de cadastro de clientes para empresa com nome, e-mail, telefone, empresa e mensagem',
   email:'Crie um e-mail de apresentação de empresa para um novo cliente, completo e já preenchido com assunto, saudação, serviços, convite para conversar e assinatura'};
  if(parts[1]==='team'){if(window.LunexiaBusiness)window.LunexiaBusiness.open();}
  else if(parts[1]==='contact'){if(typeof showView==='function')showView('settings');
   if(window.LunexiaSettings&&window.LunexiaSettings.open)window.LunexiaSettings.open('support');
   if(typeof showToast==='function')showToast('🌙 Fale com a Lunexia pelo Suporte / SAC');}
  else askLunia(prompts[parts[1]]||'');}
 else if(parts[0]==='support'){
  if(typeof showView==='function')showView('settings');
  if(window.LunexiaSettings&&window.LunexiaSettings.open)
   window.LunexiaSettings.open(parts[1]==='sac'?'support':'help');}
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
  else if(a==='templates'){if(window.showView)window.showView('home');
   setTimeout(function(){var el=document.querySelector('#lpTemplates');
    if(el){el.scrollIntoView({block:'start'});el.classList.add('lp-flash');
     setTimeout(function(){el.classList.remove('lp-flash');},1600);}},120);}
  else createModule(a);
 }
 var sb=document.querySelector('#sidebar');
 if(sb&&window.innerWidth<=900)sb.classList.remove('open','show');
}
function decoratePrimaryNav(sidebar){
 /* Tópicos principais (Início, Documentos, Planilhas, Slides,
    Rascunhos, Projetos, Configurações) no mesmo visual dos tópicos
    da Guia Rápida: caixinha selecionável com setinha à direita.
    A setinha aponta para o lado e vira para baixo no tópico
    selecionado, acompanhando o estado ativo da navegação. */
 sidebar.querySelectorAll('.nav > .nav-btn[data-view]').forEach(function(b){
  b.classList.add('lx-nav-topic');
  if(!b.querySelector('.lx-nav-chev')){
   var chev=document.createElement('span');
   chev.className='lx-nav-chev';chev.setAttribute('aria-hidden','true');
   chev.textContent='▾';b.appendChild(chev);
  }
  if(b.classList.contains('active'))b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 });
}
function moveSupportIntoGuide(){
 /* support.js anexa o Suporte/SAC no #lxQuickGuide, fora do corpo:
    com a Guia minimizada ele ficava visível. Dentro do corpo, ele
    só aparece ao abrir a Guia, e o tópico nasce minimizado. */
 var guide=document.querySelector('#lxQuickGuide');
 var body=guide&&guide.querySelector('.lx-guide-body');
 var topic=guide&&guide.querySelector('[data-support-guide]');
 if(body&&topic&&topic.parentElement!==body)body.appendChild(topic);
}
function renderQuickGuide(){
 var sidebar=document.querySelector('#sidebar')||document.querySelector('.sidebar');
 if(!sidebar)return;
 /* sem a lista solta da Suíte na lateral (fica só na Guia Rápida) */
 sidebar.querySelectorAll('#suiteNav,#suiteNavTitle').forEach(function(el){el.remove();});
 decoratePrimaryNav(sidebar);
 var old=document.querySelector('#lxQuickGuide');if(old)old.remove();
 var L=t(),st=collapsedState();
 var guide=document.createElement('nav');
 guide.id='lxQuickGuide';guide.className='lx-guide';
 guide.setAttribute('aria-label',L.guide);
 var guideOpen=st['guide-root']===false; /* Guia Rápido minimizado: só abre na setinha */
 guide.classList.toggle('is-open',guideOpen);
 guide.innerHTML='<button type="button" class="lx-guide-title lx-guide-root-head" data-guide-root aria-expanded="'+guideOpen+'">'+officialLunia('lx-lunia-official small')+'<span>'+esc(L.guide)+'</span><span class="lx-guide-chev" aria-hidden="true">▾</span></button><div class="lx-guide-body">'+
  guideTopics().map(function(topic){
   var open=st['guide-'+topic.key]!==undefined?!st['guide-'+topic.key]:false; /* minimalista: guia recolhida por padrão */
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
  }).join('')+'</div>';
 /* Guia Rápida logo abaixo dos tópicos principais, sem a lista
    duplicada da Suíte empurrando ela para baixo. */
 var mainNav=sidebar.querySelector('.nav');
 if(mainNav&&mainNav.parentElement===sidebar)
  sidebar.insertBefore(guide,mainNav.nextSibling);
 else sidebar.appendChild(guide);
 var rootHead=guide.querySelector('[data-guide-root]');
 if(rootHead)rootHead.addEventListener('click',function(){
  var open=!guide.classList.contains('is-open');
  guide.classList.toggle('is-open',open);
  rootHead.setAttribute('aria-expanded',String(open));
  setCollapsed('guide-root',!open);
 });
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
 moveSupportIntoGuide();
 /* support.js re-anexa o tópico fora do corpo em timers/idioma:
    recoloca dentro do corpo sempre que ele reaparecer fora. */
 if(window.MutationObserver){
  if(window.__lxSupportGuideObs)window.__lxSupportGuideObs.disconnect();
  window.__lxSupportGuideObs=new MutationObserver(moveSupportIntoGuide);
  window.__lxSupportGuideObs.observe(guide,{childList:true});
 }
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
function lxBrandLetters(){return 'Lunexia'.split('').map(function(ch,i){return '<span class="lx-brand-letter" style="animation-delay:'+(i*0.12)+'s">'+ch+'</span>';}).join('')+'<span class="lx-brand-dot">.</span>';}
function renderTopbar(){
 var bar=document.querySelector('.topbar');if(!bar)return;
 var L=t(),info=profileInfo();
 var title=document.querySelector('#appTitle');
 if(title){var owner=(info.name||'').trim().split(/\s+/)[0];
  title.textContent=owner?L.hello.replace(/[!¡]+$/,'')+', '+owner+'!':L.hello;
  title.title=info.name||'';}
 var right=bar.querySelector('.lx-top-right');
 if(!right){
  right=document.createElement('div');right.className='lx-top-right';
  right.innerHTML='<span class="lx-top-logo">'+
   '<span class="lx-top-brand" aria-label="Lunexia">'+lxBrandLetters()+'</span></span>'+
   '<button type="button" class="lx-profile-btn lx-top-arrow" data-lx-profile aria-haspopup="menu" aria-expanded="false"></button>';
  bar.appendChild(right);
  right.querySelector('[data-lx-profile]').addEventListener('click',function(e){
   toggleProfileMenu(e.currentTarget);});
 }
 var btn=right.querySelector('[data-lx-profile]');
 btn.setAttribute('aria-label',L.profile+(info.name?': '+info.name:''));
 btn.classList.add('lx-top-arrow');
 btn.innerHTML='<svg class="lx-top-arrow-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 var clientAi=right.querySelector('.lx-top-client-ai');
 if(!clientAi){
  clientAi=document.createElement('button');clientAi.type='button';
  clientAi.className='lx-top-client-ai';clientAi.innerHTML='<img alt="">';
  clientAi.setAttribute('aria-haspopup','menu');clientAi.setAttribute('aria-expanded','false');
  clientAi.addEventListener('click',function(e){toggleProfileMenu(e.currentTarget);});
  right.insertBefore(clientAi,right.firstChild);
 }
 /* IA oficial: a boneca Modelo 2 colocada no site/aplicativo (Amanda 21/12).
    O personagem criado pela cliente fica no criador, sem trocar a IA oficial. */
 var aiImg=clientAi.querySelector('img');
 var fabImg=document.querySelector('.lunia-fab img')||document.querySelector('#luniaOfficialImg');
 if(fabImg&&fabImg.getAttribute('src'))aiImg.src=fabImg.getAttribute('src');
 aiImg.alt='Lunia';
 clientAi.classList.remove('is-custom','is-empty');clientAi.classList.add('is-official');
 clientAi.title=lang()==='en'?'Lunia — account options':lang()==='es'?'Lunia — opciones de la cuenta':'Lunia — opções da conta';
 clientAi.setAttribute('aria-label',clientAi.title);
 var logoImg=right.querySelector('.lx-top-logo');if(logoImg)logoImg.innerHTML='<span class="lx-top-brand" aria-label="Lunexia">'+lxBrandLetters()+'</span>';
 var brand=right.querySelector('.lx-top-brand');
 if(brand&&!brand.querySelector('.lx-brand-letter'))brand.innerHTML=lxBrandLetters();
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
  '<button type="button" role="menuitem" data-pm="account">'+officialLunia('lx-lunia-official small')+esc(L.myAccount)+'</button>'+
  '<button type="button" role="menuitem" data-pm="myai">'+robotinhaThumb('lx-lunia-official small')+esc(lang()==='en'?'Create / edit Robotinha':lang()==='es'?'Crear / editar Robotita':'Criar / editar robotinha')+'</button>'+
  '<button type="button" role="menuitem" data-pm="settings">'+icon('settings','small')+esc(L.settings)+'</button>'+
  '<button type="button" role="menuitem" data-pm="logout">'+icon('home','small')+esc(L.logout)+'</button>';
 document.body.appendChild(menu);
 anchor.setAttribute('aria-expanded','true');
 var r=anchor.getBoundingClientRect();
 menu.style.top=(r.bottom+10)+'px';
 menu.style.right=Math.max(10,window.innerWidth-r.right)+'px';
 menu.querySelectorAll('[data-pm]').forEach(function(b){
  b.addEventListener('click',function(){menu.remove();
   anchor.setAttribute('aria-expanded','false');
   if(b.dataset.pm==='settings'){if(window.showView)window.showView('settings');}
   else if(b.dataset.pm==='myai'){if(window.LunexiaSettings&&window.LunexiaSettings.open)window.LunexiaSettings.open('lunia');else if(window.showView)window.showView('settings');}
   else if(b.dataset.pm==='logout'){if(window.LunexiaAuth&&window.LunexiaAuth.signOut)window.LunexiaAuth.signOut();}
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
 [700,1800,3400].forEach(function(ms){setTimeout(moveSupportIntoGuide,ms);});
 document.addEventListener('lunexia:characterchange',function(){renderTopbar();});
 document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='langSelect')setTimeout(refresh,80);});
 document.addEventListener('click',function(e){
  var nav=e.target.closest&&e.target.closest('[data-view]');
  if(nav)setTimeout(function(){
   var sb=document.querySelector('#sidebar');
   if(sb)decoratePrimaryNav(sb);
   if(nav.dataset.view==='home')refresh();
  },80);});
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
window.LunexiaHome={refresh:refresh,greeting:greeting,ask:askLunia,guide:guideAction,esc:esc};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();

/* Opções dentro dos tópicos principais (Amanda, 2026-12-20):
   Documentos, Planilhas, Slides etc. abrem subopções de criação. */
(function(){
 var SUB={
  docs:[['Abrir Documentos','view:docs'],
   ['Criar PDF','ask:Documento completo e bem formatado, pronto para exportar em PDF'],
   ['Criar currículo','ask:Documento: currículo profissional completo com objetivo, experiência, formação e habilidades'],
   ['Tipos de currículo','ask:Documento explicando os tipos de currículo (cronológico, funcional, combinado, acadêmico e criativo) com exemplo de cada um'],
   ['Tipos de documentos','ask:Documento explicando os tipos de documentos (carta, relatório, contrato, ata, ofício, declaração e proposta) e quando usar cada um'],
   ['Carta','ask:Documento: carta formal completa'],
   ['Relatório','ask:Documento: relatório profissional completo com introdução, desenvolvimento e conclusão'],
   ['Contrato','ask:Documento: modelo de contrato de prestação de serviços completo'],
   ['Ata de reunião','ask:Documento: ata de reunião completa com pauta, decisões e responsáveis']],
  sheets:[['Abrir Planilhas','view:sheets'],
   ['Orçamento mensal','ask:Planilha de orçamento mensal com receitas, despesas e fórmulas de total e saldo'],
   ['Fluxo de caixa','ask:Planilha de fluxo de caixa de empresa com entradas, saídas e saldo acumulado com fórmulas'],
   ['Controle de gastos','ask:Planilha de controle de gastos pessoais por categoria com totais e fórmulas'],
   ['Lista de clientes','ask:Planilha de cadastro de clientes com nome, telefone, e-mail, cidade e status'],
   ['Controle de estoque','ask:Planilha de controle de estoque com produto, quantidade, entrada, saída e alerta de mínimo'],
   ['Notas e médias','ask:Planilha de notas escolares com média automática por aluno e situação aprovado ou recuperação'],
   ['Cronograma','ask:Planilha de cronograma de projeto com tarefas, responsáveis, início, fim e status']],
  slides:[['Abrir Slides','view:slides'],
   ['Apresentação de empresa','ask:Apresentação profissional de empresa com história, serviços, diferenciais e contato'],
   ['Pitch de negócio','ask:Apresentação de pitch de startup com problema, solução, mercado e pedido'],
   ['Aula ou trabalho escolar','ask:Apresentação para aula com introdução, conteúdo, exemplos e conclusão'],
   ['TCC ou seminário','ask:Apresentação de TCC com tema, objetivos, metodologia, resultados e conclusão'],
   ['Portfólio','ask:Apresentação de portfólio profissional com trabalhos e habilidades'],
   ['Proposta comercial','ask:Apresentação de proposta comercial com serviços, valores e prazos']],
 };
 function run(action){
  var p=action.split(':');
  if(p[0]==='view'&&window.showView){window.showView(p[1]);
   document.querySelectorAll('#sidebar .nav > .nav-btn[data-view]').forEach(function(b){
    var on=b.dataset.view===p[1];b.classList.toggle('active',on);
    if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});}
  else if(p[0]==='ask')window.LunexiaHome.ask(p.slice(1).join(':'));
  else if(p[0]==='lunia')window.LunexiaHome.ask('');
  else if(p[0]==='business')window.LunexiaHome.guide(action);
  else if(p[0]==='account'){var av=document.querySelector('#avatarInitial');if(av)av.click();}
  var sb=document.querySelector('#sidebar');
  if(sb&&window.innerWidth<=900){sb.classList.remove('open');document.querySelector('#mobileBackdrop')?.classList.remove('show');}
 }
 function build(){
  document.querySelectorAll('#sidebar .nav > .nav-btn[data-view]').forEach(function(b){
   var view=b.dataset.view;
   if(!SUB[view]||b.dataset.lxSub)return;
   b.dataset.lxSub='1';
   var panel=document.createElement('div');
   panel.className='lx-nav-sub';panel.hidden=true;
   b.setAttribute('aria-haspopup','true');b.setAttribute('aria-expanded','false');
   b.title=(view==='docs'?'Toque para ver as opções de Documentos':'Toque para ver as opções');
   panel.innerHTML='<p class="lx-nav-sub-hint">Escolha uma opção:</p>'+SUB[view].map(function(it){
    return '<button type="button" class="lx-nav-sub-item" data-lx-sub-action="'+window.LunexiaHome.esc(it[1])+'">'+window.LunexiaHome.esc(it[0])+'</button>';
   }).join('');
   b.after(panel);
   panel.querySelectorAll('[data-lx-sub-action]').forEach(function(it){
    it.addEventListener('click',function(e){e.stopPropagation();run(it.dataset.lxSubAction);});
   });
   b.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();
    var open=panel.hidden; /* tópico só mostra as opções; quem abre é a opção escolhida */
    document.querySelectorAll('.lx-nav-sub').forEach(function(x){x.hidden=true;});
    document.querySelectorAll('#sidebar .nav > .nav-btn').forEach(function(x){x.classList.remove('lx-sub-open');});
    panel.hidden=!open;
    b.classList.toggle('lx-sub-open',open);
    b.setAttribute('aria-expanded',String(open));

   },true);
  });
 }
 var tries=0;
 var iv=setInterval(function(){build();if(++tries>20)clearInterval(iv);},600);
 document.addEventListener('DOMContentLoaded',build);
})();

/* Exemplos prontos no início: um toque e a Lunia cria preenchido. */
(function(){
 var EXAMPLES=[
  ['doc','Currículo','Documento: currículo profissional completo com objetivo, experiência, formação e habilidades'],
  ['sheet','Orçamento','Planilha de orçamento mensal com receitas, despesas e fórmulas de total e saldo'],
  ['slides','Apresentação','Apresentação profissional de empresa com história, serviços, diferenciais e contato'],
  ['design','Post','Design de post para Instagram com título chamativo e identidade Lunexia']];
 function build(){
  var home=document.querySelector('#home');
  if(!home)return;
  var hero=home.querySelector('.hero');
  var existing=document.querySelector('#lxExamples');
  if(existing){if(hero&&hero.nextElementSibling!==existing)hero.after(existing);return;}
  if(!hero)return;
  var sec=document.createElement('section');
  sec.id='lxExamples';sec.className='lx-examples';
  sec.innerHTML='<h2>Para começar</h2><div class="lx-examples-grid">'+
   EXAMPLES.map(function(e,i){
    return '<button type="button" class="lx-example" data-lx-example="'+i+'"><span>'+(window.LunexiaIcons?window.LunexiaIcons.svg(e[0],'small'):'')+'</span><strong>'+e[1]+'</strong></button>';
   }).join('')+'</div>';
  hero.after(sec); /* logo depois da saudação/comando da Lunia */
  sec.querySelectorAll('[data-lx-example]').forEach(function(b){
   b.addEventListener('click',function(){
    if(window.LunexiaHome&&window.LunexiaHome.ask)window.LunexiaHome.ask(EXAMPLES[+b.dataset.lxExample][2]);
   });
  });
 }
 var tries=0;var iv=setInterval(function(){build();if(++tries>20)clearInterval(iv);},600);
})();
