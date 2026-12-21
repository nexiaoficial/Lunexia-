/* Lunexia Platform Plus — Home profissional, busca, atalhos, modelos reais,
   novidades e auditoria de acessibilidade/responsivo via DOM+CSS.
   Carregar com defer, DEPOIS dos demais scripts (suite.js/extras.js/...).
   Não remove nem substitui funcionalidades existentes: usa as APIs globais
   createProject/showView/renderAll/persist/ensureActive/openProject e o
   estado global `state` (binding lexical do app.html — por isso o acesso
   direto, e não window.state). Tudo local, sem rede, sem loops pesados. */
(function () {
'use strict';
if (window.LunexiaPlatformPlus) return;
var VERSION = '1.0.0';

/* ---------------- i18n ---------------- */
var T = {
pt: {
  searchLabel:'Buscar projetos e módulos', searchPh:'Buscar projetos, módulos e modelos…  ( / ou Ctrl+K )',
  results:'resultados', noResults:'Nada encontrado. Tente outro termo ou crie com a Lunia.',
  kindProject:'Projeto', kindModule:'Módulo', kindTemplate:'Modelo',
  shortcuts:'Atalhos rápidos', templates:'Modelos prontos', templatesSub:'Um toque e o projeto nasce preenchido, pronto para editar.',
  use:'Usar modelo', news:'Novidades', newsSub:'O que chegou para deixar sua Lunexia mais rápida e acessível.',
  newDoc:'Novo documento', newSheet:'Nova planilha', newSlides:'Nova apresentação',
  drafts:'Rascunhos', projects:'Projetos', askLunia:'Pedir à Lunia', continueLast:'Continuar último projeto',
  created:'Modelo criado: ', skip:'Ir para o conteúdo principal', navLabel:'Navegação principal',
  newsItems:[
    {icon:'🔎',title:'Busca global na Home',desc:'Encontre projetos, módulos e modelos em segundos — toque para buscar.',action:'search'},
    {icon:'🌙',title:'Novos modelos prontos',desc:'Orçamento, estudos, relatório, pitch, tarefas e calendário de conteúdo.',action:'templates'},
    {icon:'♿',title:'Mais acessível em todo aparelho',desc:'Foco visível, alvos de toque maiores e rascunhos sempre à mão.',action:'drafts'}],
  modules:{home:'Início',doc:'Documentos',sheet:'Planilhas',slides:'Apresentações',notes:'Notas',tasks:'Tarefas',form:'Formulários',email:'E-mail',database:'Banco de dados',design:'Design',video:'Vídeos',photo:'Fotos',drafts:'Rascunhos',projects:'Projetos',settings:'Configurações'},
  tpl:{
    budget:{name:'Orçamento mensal',desc:'Planilha com receitas, despesas, total e saldo por fórmula.'},
    'study-tracker':{name:'Controle de estudos',desc:'Planilha de matérias, horas estudadas, metas e progresso.'},
    report:{name:'Relatório profissional',desc:'Documento com resumo, resultados, análise e próximos passos.'},
    pitch:{name:'Pitch de apresentação',desc:'Slides de problema, solução, mercado e próximos passos.'},
    'task-list':{name:'Lista de tarefas',desc:'Tarefas com prioridades para organizar sua semana.'},
    'content-calendar':{name:'Calendário de conteúdo',desc:'Banco de dados de posts por dia, canal, formato e status.'}},
  c:{item:'Item',cat:'Categoria',val:'Valor',obs:'Observações',income:'Receita',salary:'Salário',housing:'Moradia',food:'Alimentação',transport:'Transporte',leisure:'Lazer',totalExp:'Total de despesas',balance:'Saldo do mês',
     subject:'Matéria',topic:'Tópico',hours:'Horas estudadas',goal:'Meta (h)',progress:'Progresso',
     summary:'Resumo executivo',context:'Contexto e objetivo',results:'Resultados',analysis:'Análise',risks:'Riscos e pontos de atenção',next:'Próximos passos',conclusion:'Conclusão',
     problem:'O problema',solution:'A solução',market:'Mercado',traction:'Tração e resultados',thanks:'Obrigado! 🌙',
     day:'Dia',channel:'Canal',theme:'Tema',format:'Formato',status:'Status',planned:'Planejado',
     days:['Segunda','Terça','Quarta','Quinta','Sexta'],
     tasks:['Definir as 3 prioridades da semana','Revisar projetos em andamento','Responder mensagens importantes','Organizar arquivos e rascunhos','Planejar a próxima semana'],
     reportIntro:'Descreva em poucas linhas o objetivo deste relatório e a principal conclusão.',
     pitchSub:'Uma ideia, uma plataforma 🌙'}
},
en: {
  searchLabel:'Search projects and modules', searchPh:'Search projects, modules and templates…  ( / or Ctrl+K )',
  results:'results', noResults:'Nothing found. Try another term or create with Lunia.',
  kindProject:'Project', kindModule:'Module', kindTemplate:'Template',
  shortcuts:'Quick shortcuts', templates:'Ready-made templates', templatesSub:'One tap and the project is created filled in, ready to edit.',
  use:'Use template', news:"What's new", newsSub:'What arrived to make your Lunexia faster and more accessible.',
  newDoc:'New document', newSheet:'New spreadsheet', newSlides:'New presentation',
  drafts:'Drafts', projects:'Projects', askLunia:'Ask Lunia', continueLast:'Continue last project',
  created:'Template created: ', skip:'Skip to main content', navLabel:'Main navigation',
  newsItems:[
    {icon:'🔎',title:'Global search on Home',desc:'Find projects, modules and templates in seconds — tap to search.',action:'search'},
    {icon:'🌙',title:'New ready-made templates',desc:'Budget, study tracker, report, pitch, tasks and content calendar.',action:'templates'},
    {icon:'♿',title:'More accessible on every device',desc:'Visible focus, larger touch targets and drafts always at hand.',action:'drafts'}],
  modules:{home:'Home',doc:'Documents',sheet:'Spreadsheets',slides:'Presentations',notes:'Notes',tasks:'Tasks',form:'Forms',email:'Email',database:'Database',design:'Design',video:'Videos',photo:'Photos',drafts:'Drafts',projects:'Projects',settings:'Settings'},
  tpl:{
    budget:{name:'Monthly budget',desc:'Spreadsheet with income, expenses, total and balance by formula.'},
    'study-tracker':{name:'Study tracker',desc:'Spreadsheet of subjects, study hours, goals and progress.'},
    report:{name:'Professional report',desc:'Document with summary, results, analysis and next steps.'},
    pitch:{name:'Pitch presentation',desc:'Slides for problem, solution, market and next steps.'},
    'task-list':{name:'Task list',desc:'Tasks with priorities to organize your week.'},
    'content-calendar':{name:'Content calendar',desc:'Database of posts by day, channel, format and status.'}},
  c:{item:'Item',cat:'Category',val:'Amount',obs:'Notes',income:'Income',salary:'Salary',housing:'Housing',food:'Food',transport:'Transport',leisure:'Leisure',totalExp:'Total expenses',balance:'Monthly balance',
     subject:'Subject',topic:'Topic',hours:'Hours studied',goal:'Goal (h)',progress:'Progress',
     summary:'Executive summary',context:'Context and goal',results:'Results',analysis:'Analysis',risks:'Risks and points of attention',next:'Next steps',conclusion:'Conclusion',
     problem:'The problem',solution:'The solution',market:'Market',traction:'Traction and results',thanks:'Thank you! 🌙',
     day:'Day',channel:'Channel',theme:'Topic',format:'Format',status:'Status',planned:'Planned',
     days:['Monday','Tuesday','Wednesday','Thursday','Friday'],
     tasks:['Define the week’s top 3 priorities','Review ongoing projects','Reply to important messages','Organize files and drafts','Plan next week'],
     reportIntro:'Describe in a few lines the goal of this report and its main conclusion.',
     pitchSub:'One idea, one platform 🌙'}
},
es: {
  searchLabel:'Buscar proyectos y módulos', searchPh:'Buscar proyectos, módulos y plantillas…  ( / o Ctrl+K )',
  results:'resultados', noResults:'Nada encontrado. Prueba otro término o crea con Lunia.',
  kindProject:'Proyecto', kindModule:'Módulo', kindTemplate:'Plantilla',
  shortcuts:'Accesos rápidos', templates:'Plantillas listas', templatesSub:'Un toque y el proyecto nace completo, listo para editar.',
  use:'Usar plantilla', news:'Novedades', newsSub:'Lo que llegó para hacer tu Lunexia más rápida y accesible.',
  newDoc:'Nuevo documento', newSheet:'Nueva hoja de cálculo', newSlides:'Nueva presentación',
  drafts:'Borradores', projects:'Proyectos', askLunia:'Pedir a Lunia', continueLast:'Continuar último proyecto',
  created:'Plantilla creada: ', skip:'Ir al contenido principal', navLabel:'Navegación principal',
  newsItems:[
    {icon:'🔎',title:'Búsqueda global en Inicio',desc:'Encuentra proyectos, módulos y plantillas en segundos: toca para buscar.',action:'search'},
    {icon:'🌙',title:'Nuevas plantillas listas',desc:'Presupuesto, estudios, informe, pitch, tareas y calendario de contenido.',action:'templates'},
    {icon:'♿',title:'Más accesible en todo dispositivo',desc:'Foco visible, objetivos táctiles más grandes y borradores a mano.',action:'drafts'}],
  modules:{home:'Inicio',doc:'Documentos',sheet:'Hojas de cálculo',slides:'Presentaciones',notes:'Notas',tasks:'Tareas',form:'Formularios',email:'Correo',database:'Base de datos',design:'Diseño',video:'Videos',photo:'Fotos',drafts:'Borradores',projects:'Proyectos',settings:'Configuración'},
  tpl:{
    budget:{name:'Presupuesto mensual',desc:'Hoja con ingresos, gastos, total y saldo por fórmula.'},
    'study-tracker':{name:'Control de estudios',desc:'Hoja de materias, horas de estudio, metas y progreso.'},
    report:{name:'Informe profesional',desc:'Documento con resumen, resultados, análisis y próximos pasos.'},
    pitch:{name:'Pitch de presentación',desc:'Diapositivas de problema, solución, mercado y próximos pasos.'},
    'task-list':{name:'Lista de tareas',desc:'Tareas con prioridades para organizar tu semana.'},
    'content-calendar':{name:'Calendario de contenido',desc:'Base de datos de publicaciones por día, canal, formato y estado.'}},
  c:{item:'Concepto',cat:'Categoría',val:'Valor',obs:'Observaciones',income:'Ingreso',salary:'Salario',housing:'Vivienda',food:'Alimentación',transport:'Transporte',leisure:'Ocio',totalExp:'Total de gastos',balance:'Saldo del mes',
     subject:'Materia',topic:'Tema',hours:'Horas estudiadas',goal:'Meta (h)',progress:'Progreso',
     summary:'Resumen ejecutivo',context:'Contexto y objetivo',results:'Resultados',analysis:'Análisis',risks:'Riesgos y puntos de atención',next:'Próximos pasos',conclusion:'Conclusión',
     problem:'El problema',solution:'La solución',market:'Mercado',traction:'Tracción y resultados',thanks:'¡Gracias! 🌙',
     day:'Día',channel:'Canal',theme:'Tema',format:'Formato',status:'Estado',planned:'Planeado',
     days:['Lunes','Martes','Miércoles','Jueves','Viernes'],
     tasks:['Definir las 3 prioridades de la semana','Revisar proyectos en curso','Responder mensajes importantes','Organizar archivos y borradores','Planear la próxima semana'],
     reportIntro:'Describe en pocas líneas el objetivo de este informe y su conclusión principal.',
     pitchSub:'Una idea, una plataforma 🌙'}
}};
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}
  if(!T[l])l=((navigator.language||'pt').slice(0,2));return T[l]?l:'pt';}
function t(){return T[lang()];}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}

/* ------------- acesso seguro às APIs globais existentes ------------- */
/* `state`, `createProject` etc. são bindings globais do app.html/suite.js:
   typeof + referência direta enxerga o binding lexical; window.* é fallback. */
function gState(){try{return (typeof state!=='undefined'&&state)?state:(window.state||null);}catch(e){return window.state||null;}}
function gFn(name){var f=null;
  /* referências diretas (sem eval): enxergam os bindings globais do app,
     inclusive as versões substituídas por suite.js */
  switch(name){
    case 'createProject':f=(typeof createProject!=='undefined')?createProject:null;break;
    case 'showView':f=(typeof showView!=='undefined')?showView:null;break;
    case 'renderAll':f=(typeof renderAll!=='undefined')?renderAll:null;break;
    case 'persist':f=(typeof persist!=='undefined')?persist:null;break;
    case 'ensureActive':f=(typeof ensureActive!=='undefined')?ensureActive:null;break;
    case 'openProject':f=(typeof openProject!=='undefined')?openProject:null;break;
    case 'showToast':f=(typeof showToast!=='undefined')?showToast:null;break;
    case 'toggleLunia':f=(typeof toggleLunia!=='undefined')?toggleLunia:null;break;
    case 'newDoc':f=(typeof newDoc!=='undefined')?newDoc:null;break;
    case 'newSheet':f=(typeof newSheet!=='undefined')?newSheet:null;break;
    case 'newSlide':f=(typeof newSlide!=='undefined')?newSlide:null;break;
  }
  if(typeof f==='function')return f;
  return typeof window[name]==='function'?window[name]:null;}
function projects(){var s=gState();return (s&&Array.isArray(s.projects))?s.projects:[];}
function viewForType(type){return type==='doc'?'docs':type==='sheet'?'sheets':type==='slides'?'slides':'studio';}
function goView(name){var f=gFn('showView');if(f)f(name);markCurrentNav();}
function toast(msg){var f=gFn('showToast');if(f)f(msg);}

/* ---------------- módulos (busca + atalhos) ---------------- */
var MODULES=[
 {id:'home',icon:'🏠',kw:'inicio home'},
 {id:'doc',icon:'📄',kw:'documento word texto document documento'},
 {id:'sheet',icon:'📊',kw:'planilha excel spreadsheet hoja calculo tabela'},
 {id:'slides',icon:'🎨',kw:'slides apresentacao presentation presentacion pitch powerpoint'},
 {id:'notes',icon:'📝',kw:'notas notes notas ideias'},
 {id:'tasks',icon:'✓',kw:'tarefas tasks tareas lista'},
 {id:'form',icon:'🗂️',kw:'formularios forms formularios respostas'},
 {id:'email',icon:'@',kw:'email correo mensagem'},
 {id:'database',icon:'🗄️',kw:'banco dados database base datos registros'},
 {id:'design',icon:'✦',kw:'design diseno arte post capa'},
 {id:'video',icon:'▶',kw:'videos video cenas webm'},
 {id:'photo',icon:'◉',kw:'fotos photos fotos imagens imagens'},
 {id:'drafts',icon:'🌙',kw:'rascunhos drafts borradores salvos'},
 {id:'projects',icon:'📁',kw:'projetos projects proyectos recentes'},
 {id:'settings',icon:'⚙️',kw:'configuracoes settings configuracion conta perfil'}];
function openModule(id){
  if(id==='home'||id==='drafts'||id==='projects'||id==='settings'){goView(id);return;}
  if(id==='doc'||id==='sheet'||id==='slides'){
    var ensure=gFn('ensureActive');if(ensure)ensure(id);
    goView(viewForType(id));var r=gFn('renderAll');if(r)r();return;
  }
  if(typeof window.suiteOpenModule==='function'){window.suiteOpenModule(id);markCurrentNav();return;}
  goView('studio');
}
function openProjectById(id){
  var open=gFn('openProject');
  if(open){open(id);markCurrentNav();return;}
  var s=gState(),p=projects().filter(function(x){return x.id===id;})[0];
  if(!p)return;
  if(s)s.activeId=id;
  var persist=gFn('persist');if(persist)persist();
  goView(viewForType(p.type));
  var r=gFn('renderAll');if(r)r();
}

/* ---------------- modelos prontos (projetos reais) ---------------- */
function docHtml(title,sections,intro){
  return '<h1>'+esc(title)+'</h1>'+sections.map(function(s,i){
    return '<h2>'+esc(s)+'</h2><p>'+(i===0&&intro?esc(intro):'')+'</p>';}).join('');
}
var TEMPLATES=[
 {id:'budget',icon:'💰',type:'sheet',build:function(L,c){return{title:L.tpl.budget.name,content:{sheet:{rows:10,cols:4,data:{
   A1:c.item,B1:c.cat,C1:c.val,D1:c.obs,
   A2:c.salary,B2:c.income,C2:'0',
   A3:c.housing,B3:c.housing,C3:'0',A4:c.food,B4:c.food,C4:'0',
   A5:c.transport,B5:c.transport,C5:'0',A6:c.leisure,B6:c.leisure,C6:'0',
   A7:c.totalExp,C7:'=SOMA(C3:C6)',A8:c.balance,C8:'=C2-C7'}}}};}},
 {id:'study-tracker',icon:'📚',type:'sheet',build:function(L,c){return{title:L.tpl['study-tracker'].name,content:{sheet:{rows:9,cols:5,data:{
   A1:c.subject,B1:c.topic,C1:c.hours,D1:c.goal,E1:c.progress,
   C2:'0',D2:'10',E2:'=C2/D2',C3:'0',D3:'10',E3:'=C3/D3',
   C4:'0',D4:'10',E4:'=C4/D4',C5:'0',D5:'10',E5:'=C5/D5',
   A6:c.hours,C6:'=SOMA(C2:C5)',D6:'=SOMA(D2:D5)',E6:'=C6/D6'}}}};}},
 {id:'report',icon:'📄',type:'doc',build:function(L,c){return{title:L.tpl.report.name,content:{
   docHtml:docHtml(L.tpl.report.name,[c.summary,c.context,c.results,c.analysis,c.risks,c.next,c.conclusion],c.reportIntro)}};}},
 {id:'pitch',icon:'🚀',type:'slides',build:function(L,c){return{title:L.tpl.pitch.name,content:{slideIndex:0,slides:[
   '<h1>'+esc(L.tpl.pitch.name)+'</h1><p>'+esc(c.pitchSub)+'</p>',
   '<h2>'+esc(c.problem)+'</h2><p></p>','<h2>'+esc(c.solution)+'</h2><p></p>',
   '<h2>'+esc(c.market)+'</h2><p></p>','<h2>'+esc(c.traction)+'</h2><p></p>',
   '<h2>'+esc(c.next)+'</h2><p></p>','<h1>'+esc(c.thanks)+'</h1><p>Lunexia 🌙</p>']}};}},
 {id:'task-list',icon:'✓',type:'tasks',build:function(L,c){return{title:L.tpl['task-list'].name,content:{data:{items:
   c.tasks.map(function(txt,i){return{id:'lp'+Date.now()+'-'+i,text:txt,done:false,
     priority:i===0?'high':(i<3?'normal':'low'),due:''};})}}};}},
 {id:'content-calendar',icon:'🗓️',type:'database',build:function(L,c){return{title:L.tpl['content-calendar'].name,content:{data:{
   columns:[c.day,c.channel,c.theme,c.format,c.status],
   rows:c.days.map(function(d){return[d,'','','',c.planned];}),query:''}}};}}
];
function applyTemplate(id){
  var tpl=TEMPLATES.filter(function(x){return x.id===id;})[0];
  if(!tpl)return null;
  var create=gFn('createProject');
  if(!create)return null;
  var L=t(),built=tpl.build(L,L.c);
  var p=create(tpl.type,built.title,built.content);
  goView(viewForType(tpl.type));
  var r=gFn('renderAll');if(r)r();
  if(window.LunexiaSuite&&typeof window.LunexiaSuite.renderStudio==='function'&&
     ['doc','sheet','slides'].indexOf(tpl.type)<0)window.LunexiaSuite.renderStudio();
  toast('🌙 '+L.created+built.title);
  return p||null;
}

/* ---------------- busca ---------------- */
function search(q){
  var L=t(),needle=norm(String(q||'').trim()),out=[];
  var recent=projects().slice().sort(function(a,b){return (b.updated||0)-(a.updated||0);});
  recent.forEach(function(p){
    var typeName=L.modules[p.type]||p.type||'';
    if(!needle||norm(p.title).indexOf(needle)>-1||norm(typeName).indexOf(needle)>-1)
      out.push({kind:'project',id:p.id,title:p.title||typeName,type:p.type,subtitle:L.kindProject+' · '+typeName});
  });
  MODULES.forEach(function(m){
    var name=L.modules[m.id]||m.id;
    var allNames=['pt','en','es'].map(function(k){return T[k].modules[m.id]||'';}).join(' ');
    if(!needle||norm(name+' '+allNames+' '+m.kw).indexOf(needle)>-1)
      out.push({kind:'module',id:m.id,title:name,icon:m.id,subtitle:L.kindModule});
  });
  TEMPLATES.forEach(function(tpl){
    var meta=L.tpl[tpl.id];
    var allNames=['pt','en','es'].map(function(k){return T[k].tpl[tpl.id].name;}).join(' ');
    if(needle&&norm(meta.name+' '+meta.desc+' '+allNames).indexOf(needle)>-1)
      out.push({kind:'template',id:tpl.id,title:meta.name,icon:tpl.type,subtitle:L.kindTemplate+' · '+meta.desc});
  });
  /* projetos primeiro quando há termo; sem termo, módulos + recentes */
  if(!needle)out.sort(function(a,b){return (a.kind==='module'?0:1)-(b.kind==='module'?0:1);});
  return out.slice(0,12);
}
function openResult(r){
  if(!r)return;
  if(r.kind==='project')openProjectById(r.id);
  else if(r.kind==='module')openModule(r.id);
  else if(r.kind==='template')applyTemplate(r.id);
}

/* ---------------- auditoria de acessibilidade (segura/idempotente) ---------------- */
var SYMBOL_LABELS={'☰':{pt:'Abrir menu',en:'Open menu',es:'Abrir menú'},
 '✕':{pt:'Fechar',en:'Close',es:'Cerrar'},'×':{pt:'Fechar',en:'Close',es:'Cerrar'},
 '‹':{pt:'Anterior',en:'Previous',es:'Anterior'},'›':{pt:'Próximo',en:'Next',es:'Siguiente'},
 '+':{pt:'Adicionar',en:'Add',es:'Añadir'},'−':{pt:'Remover',en:'Remove',es:'Eliminar'},
 '-':{pt:'Remover',en:'Remove',es:'Eliminar'}};
function accessibleName(el){
  return (el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||
          el.getAttribute('title')||'').trim();
}
function audit(){
  var L=t(),fixed=0;
  try{document.documentElement.lang=lang()==='pt'?'pt-BR':lang();}catch(e){}
  var nav=document.querySelector('.sidebar .nav, nav.nav');
  if(nav&&!nav.getAttribute('aria-label')){nav.setAttribute('aria-label',L.navLabel);fixed++;}
  document.querySelectorAll('button').forEach(function(b){
    if(accessibleName(b))return;
    var txt=(b.textContent||'').trim().replace(/\s+/g,' ');
    var letters=txt.replace(/[^\p{L}\p{N}]/gu,'');
    if(letters.length>=2)return; /* já tem nome pelo texto */
    var label=(SYMBOL_LABELS[txt]&&SYMBOL_LABELS[txt][lang()])||txt;
    if(label){b.setAttribute('aria-label',label);fixed++;}
  });
  document.querySelectorAll('input,select,textarea').forEach(function(el){
    if(el.type==='hidden'||accessibleName(el))return;
    if(el.id&&document.querySelector('label[for="'+CSS.escape(el.id)+'"]'))return;
    if(el.closest&&el.closest('label'))return;
    var label=el.getAttribute('placeholder')||el.getAttribute('name')||
      (el.id?el.id.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]/g,' '):'');
    if(label){el.setAttribute('aria-label',label);fixed++;}
  });
  document.querySelectorAll('img:not([alt])').forEach(function(img){
    img.setAttribute('alt','');fixed++; /* decorativa: não inventar descrição */
  });
  markCurrentNav();
  return fixed;
}
function markCurrentNav(){
  document.querySelectorAll('.nav-btn[data-view]').forEach(function(b){
    if(b.classList.contains('active'))b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
}
function addSkipLink(){
  if(document.querySelector('.lp-skip'))return;
  var main=document.querySelector('main.main, main');
  if(!main||!document.body)return;
  if(!main.id)main.id='lpMain';
  if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');
  var a=document.createElement('a');
  a.className='lp-skip';a.href='#'+main.id;a.textContent=t().skip;
  a.addEventListener('click',function(){setTimeout(function(){main.focus();},0);});
  document.body.insertBefore(a,document.body.firstChild);
}

/* ---------------- Home Plus ---------------- */
var lastQuery='';
function shortcutBtn(action,icon,label){
  return '<button type="button" class="lp-shortcut" data-lp-action="'+action+'">'+
    '<span class="shortcut-icon" aria-hidden="true">'+(window.LunexiaIcons&&/^[a-z]+$/.test(icon)?window.LunexiaIcons.svg(icon,'small'):icon)+'</span>'+esc(label)+'</button>';
}
function renderHome(){
  var home=document.querySelector('#home');
  if(!home)return false;
  var old=document.querySelector('#lpPlus');
  var hadFocus=old&&old.contains(document.activeElement)&&
    document.activeElement.id==='lpSearchInput';
  if(old)old.remove();
  var L=t(),last=projects().slice().sort(function(a,b){return (b.updated||0)-(a.updated||0);})[0];
  var sec=document.createElement('section');
  sec.id='lpPlus';sec.className='lp-plus';
  sec.innerHTML=
   '<div class="lp-search" role="search">'+
     '<label class="lp-sr" for="lpSearchInput">'+esc(L.searchLabel)+'</label>'+
     '<span class="lp-search-icon" aria-hidden="true">🔎</span>'+
     '<input id="lpSearchInput" type="search" autocomplete="off" spellcheck="false"'+
       ' placeholder="'+esc(L.searchPh)+'" aria-label="'+esc(L.searchLabel)+'"'+
       ' aria-expanded="false" aria-controls="lpResults" value="'+esc(lastQuery)+'">'+
     '<div id="lpResults" class="lp-results" hidden></div>'+
     '<p class="lp-sr" id="lpResultsStatus" aria-live="polite"></p>'+
   '</div>'+
   '<div class="lp-block"><h2 class="lp-h2">'+esc(L.shortcuts)+'</h2><div class="lp-shortcuts">'+
     shortcutBtn('new-doc','doc',L.newDoc)+shortcutBtn('new-sheet','sheet',L.newSheet)+
     shortcutBtn('new-slides','slides',L.newSlides)+shortcutBtn('drafts','drafts',L.drafts)+
     shortcutBtn('projects','projects',L.projects)+shortcutBtn('lunia','lunia',L.askLunia)+
     (last?shortcutBtn('continue','↪',L.continueLast+': '+(last.title||'')):'')+
   '</div></div>'+
   '<div class="lp-block" id="lpTemplates"><div class="lp-head"><div><h2 class="lp-h2">🌙 '+esc(L.templates)+'</h2>'+
     '<p class="lp-sub">'+esc(L.templatesSub)+'</p></div></div><div class="lp-grid">'+
     TEMPLATES.map(function(tpl){var m=L.tpl[tpl.id];return(
       '<button type="button" class="lp-card" data-lp-template="'+tpl.id+'"'+
       ' aria-label="'+esc(L.use+': '+m.name)+'">'+
       '<span class="lp-card-icon tpl-icon" aria-hidden="true">'+(window.LunexiaIcons?window.LunexiaIcons.svg(tpl.type,'large'):tpl.icon)+'</span>'+
       '<span class="lp-card-title">'+esc(m.name)+'</span>'+
       '<span class="lp-card-desc">'+esc(m.desc)+'</span>'+
       '<span class="lp-card-use">'+esc(L.use)+' →</span></button>');}).join('')+
   '</div></div>'+
   '<div class="lp-block"><div class="lp-head"><div><h2 class="lp-h2">✨ '+esc(L.news)+'</h2>'+
     '<p class="lp-sub">'+esc(L.newsSub)+'</p></div></div><div class="lp-news">'+
     L.newsItems.map(function(n){return(
       '<button type="button" class="lp-news-card" data-lp-news="'+n.action+'">'+
       '<span class="lp-news-icon news-icon" aria-hidden="true">'+(window.LunexiaIcons?window.LunexiaIcons.svg(n.action==='search'?'search':n.action==='templates'?'slides':'drafts'):n.icon)+'</span>'+
       '<span class="lp-card-title">'+esc(n.title)+'</span>'+
       '<span class="lp-card-desc">'+esc(n.desc)+'</span></button>');}).join('')+
   '</div></div>';
  var hero=home.querySelector('.hero');
  if(hero&&hero.nextSibling)home.insertBefore(sec,hero.nextSibling);
  else if(hero)home.appendChild(sec);
  else home.insertBefore(sec,home.firstChild);
  bindHome(sec,last);
  if(hadFocus){var inp=sec.querySelector('#lpSearchInput');
    if(inp){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);}}
  return true;
}
function renderResults(sec){
  var input=sec.querySelector('#lpSearchInput')||document.querySelector('#lpSearchInput'),
      box=sec.querySelector('#lpResults')||document.querySelector('#lpResults'),
      status=sec.querySelector('#lpResultsStatus')||document.querySelector('#lpResultsStatus'),L=t();
  if(!input||!box||!status)return [];
  lastQuery=input.value;
  var results=search(input.value);
  box.innerHTML=results.length?results.map(function(r,i){
    return '<button type="button" class="lp-result" data-lp-result="'+i+'">'+
      '<span class="lp-result-icon search-icon" aria-hidden="true">'+(window.LunexiaIcons?window.LunexiaIcons.svg(r.icon||'lunia','small'):esc(r.icon||''))+'</span>'+
      '<span class="lp-result-main"><span class="lp-result-title">'+esc(r.title)+'</span>'+
      '<span class="lp-result-sub">'+esc(r.subtitle||'')+'</span></span></button>';
  }).join(''):'<p class="lp-empty">'+esc(L.noResults)+'</p>';
  box.hidden=false;
  input.setAttribute('aria-expanded','true');
  status.textContent=results.length+' '+L.results;
  box.querySelectorAll('[data-lp-result]').forEach(function(b){
    b.addEventListener('click',function(){
      box.hidden=true;input.setAttribute('aria-expanded','false');
      openResult(results[+b.dataset.lpResult]);
    });
  });
  return results;
}
function bindHome(sec,last){
  var input=sec.querySelector('#lpSearchInput')||document.querySelector('#lpSearchInput'),
      box=sec.querySelector('#lpResults')||document.querySelector('#lpResults');
  if(!input||!box)return;
  var debounce=null;
  input.addEventListener('input',function(){
    clearTimeout(debounce);
    debounce=setTimeout(function(){renderResults(sec);},120);
  });
  input.addEventListener('focus',function(){renderResults(sec);});
  input.addEventListener('keydown',function(e){
    var items=[].slice.call(box.querySelectorAll('.lp-result'));
    if(e.key==='Escape'){box.hidden=true;input.setAttribute('aria-expanded','false');}
    else if(e.key==='ArrowDown'&&items.length){e.preventDefault();items[0].focus();}
    else if(e.key==='Enter'){var r=search(input.value)[0];
      if(r){e.preventDefault();box.hidden=true;openResult(r);}}
  });
  box.addEventListener('keydown',function(e){
    var items=[].slice.call(box.querySelectorAll('.lp-result')),
        idx=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown'&&idx<items.length-1){e.preventDefault();items[idx+1].focus();}
    else if(e.key==='ArrowUp'){e.preventDefault();(idx>0?items[idx-1]:input).focus();}
    else if(e.key==='Escape'){box.hidden=true;input.focus();}
  });
  document.addEventListener('click',function(e){
    if(!sec.contains(e.target)&&e.target!==input&&!box.contains(e.target)){box.hidden=true;
      input.setAttribute('aria-expanded','false');}
  });
  sec.querySelectorAll('[data-lp-template]').forEach(function(b){
    b.addEventListener('click',function(){applyTemplate(b.dataset.lpTemplate);});
  });
  sec.querySelectorAll('[data-lp-action]').forEach(function(b){
    b.addEventListener('click',function(){
      var a=b.dataset.lpAction;
      if(a==='new-doc'){var f=gFn('newDoc');if(f)f();else if(window.suiteNew)window.suiteNew('doc');}
      else if(a==='new-sheet'){var f2=gFn('newSheet');if(f2)f2();else if(window.suiteNew)window.suiteNew('sheet');}
      else if(a==='new-slides'){var f3=gFn('newSlide');if(f3)f3();else if(window.suiteNew)window.suiteNew('slides');}
      else if(a==='drafts'){goView('drafts');toast('🌙 Rascunhos: só salvam ao tocar em Salvar rascunho');}
      else if(a==='projects')goView('projects');
      else if(a==='lunia'){var tg=gFn('toggleLunia');if(tg)tg(true);}
      else if(a==='continue'&&last)openProjectById(last.id);
      markCurrentNav();
    });
  });
  sec.querySelectorAll('[data-lp-news]').forEach(function(b){
    b.addEventListener('click',function(){
      var a=b.dataset.lpNews;
      if(a==='search'){input.scrollIntoView({block:'center'});input.focus();
        if(input.select)input.select();
        input.classList.add('lp-flash');setTimeout(function(){input.classList.remove('lp-flash');},1600);}
      else if(a==='templates'){var el=sec.querySelector('#lpTemplates');
        if(el){el.scrollIntoView({block:'start'});
          el.classList.add('lp-flash');setTimeout(function(){el.classList.remove('lp-flash');},1600);}}
      else if(a==='drafts')goView('drafts');
    });
  });
}

/* ---------------- init / reações ---------------- */
function refresh(){renderHome();audit();}
function init(){
  addSkipLink();refresh();
  /* idioma: reage à troca no seletor e a mudanças de outra aba */
  document.addEventListener('change',function(e){
    if(e.target&&e.target.id==='langSelect')setTimeout(refresh,0);
  });
  window.addEventListener('storage',function(e){
    if(e.key==='lunexia.lang')refresh();
  });
  /* atalhos de teclado da busca: "/" e Ctrl/Cmd+K (fora de campos/editores) */
  document.addEventListener('keydown',function(e){
    var el=document.activeElement,typing=el&&(el.isContentEditable||
      /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||(e.key==='/'&&!typing)){
      var home=document.querySelector('#home'),input=document.querySelector('#lpSearchInput');
      if(home&&input){e.preventDefault();goView('home');
        input.focus();input.scrollIntoView({block:'center'});}
    }
  });
  /* mantém aria-current e rótulos após navegações/renderizações alheias,
     sem observer pesado: só em cliques de navegação, com pequeno atraso */
  document.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('.nav-btn,[data-view]'))
      setTimeout(function(){markCurrentNav();audit();},60);
  },true);
}
window.LunexiaPlatformPlus={
  version:VERSION,
  search:search,
  templates:TEMPLATES.map(function(x){return x.id;}),
  applyTemplate:applyTemplate,
  audit:audit,
  refresh:refresh
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
