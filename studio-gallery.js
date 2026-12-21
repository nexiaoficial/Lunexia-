'use strict';
/* Lunexia — Galeria de modelos, Biblioteca e Lab. de IA do estúdio
   (Vídeos, Fotos e Design). Arquivo autossuficiente: se auto-instala
   observando o #studioBody, sem alterar suite.js/app.html.
   Capas são CSS/emoji próprios (gradientes lunares), sem fotos de terceiros.
   Aplicar modelo usa a API existente LunexiaSuite.createProject(type, título,
   {data}), que já cria projeto REAL preenchido (não efêmero) e persiste. */
(function(){
if(window.__lunexiaStudioGallery)return;
window.__lunexiaStudioGallery=true;

var TYPES=['video','photo','design'];
var CATS=['casal','aniversario','empresa','redes','aula','festas'];
var CAT_EMOJI={all:'🌙',casal:'💜',aniversario:'🎂',empresa:'🚀',redes:'📱',aula:'🎓',festas:'🎉'};
var I18N={
pt:{edit:'Editar',templates:'Modelos',library:'Biblioteca',lab:'Lab. de IA',
 cats:{all:'Todos',casal:'Casal',aniversario:'Aniversário',empresa:'Empresa',redes:'Redes sociais',aula:'Aula',festas:'Festas'},
 search:{video:'Buscar modelo de vídeo…',photo:'Buscar modelo de foto…',design:'Buscar modelo de design…'},
 head:{video:'Modelos de vídeo prontos',photo:'Modelos de foto prontos',design:'Modelos de design prontos'},
 sub:'Toque num modelo e ele abre no editor já montado, pronto para editar.',
 none:'Nenhum modelo encontrado. Tente outra busca ou categoria. 🌙',
 libHead:'Sua biblioteca',libSub:'Projetos salvos neste aparelho. Toque para continuar editando.',
 libEmpty:'Nenhum projeto salvo aqui ainda. Escolha um modelo e ele aparece na biblioteca.',
 libOpen:'Abrir ›',draft:'Rascunho',done:'Concluído',seeTemplates:'Ver modelos',
 use:{video:'Vídeo · 3 cenas',photo:'Foto editável',design:'Arte editável'},
 fmt:{landscape:'Paisagem 16:9',square:'Quadrado 1:1',portrait:'Retrato 4:5'},
 presets:'Ajustes rápidos',beforeAfter:'Antes / depois',
 presetHint:'Os presets aplicam brilho, contraste, saturação e filtro na foto ativa. Envie uma foto para ver o efeito nela; antes/depois mostra a foto original.',
 presetNames:{lunar:'🌙 Lunar',gold:'✨ Dourado',night:'🌌 Azul noite',vivid:'🌈 Vívido',soft:'🕊️ Suave',mono:'◐ Mono'},
 labPrompt:{video:'Monte um vídeo para mim na Lunexia: ',photo:'Monte uma foto para mim na Lunexia: ',design:'Monte um design para mim na Lunexia: '},
 middle:{casal:'Nossa história, momento a momento',aniversario:'Um dia para celebrar com quem importa',empresa:'Clareza, confiança e próximo passo',redes:'Feito para parar o dedo e assistir',aula:'Aprenda passo a passo, sem complicação',festas:'A energia da festa, do começo ao fim'},
 cta:'Feito com a Lunexia 🌙',footer:'Lunexia 🌙'},
en:{edit:'Edit',templates:'Templates',library:'Library',lab:'AI Lab',
 cats:{all:'All',casal:'Couple',aniversario:'Birthday',empresa:'Business',redes:'Social media',aula:'Class',festas:'Parties'},
 search:{video:'Search video templates…',photo:'Search photo templates…',design:'Search design templates…'},
 head:{video:'Ready video templates',photo:'Ready photo templates',design:'Ready design templates'},
 sub:'Tap a template and it opens in the editor already assembled, ready to edit.',
 none:'No template found. Try another search or category. 🌙',
 libHead:'Your library',libSub:'Projects saved on this device. Tap to keep editing.',
 libEmpty:'No saved project here yet. Pick a template and it will appear in the library.',
 libOpen:'Open ›',draft:'Draft',done:'Done',seeTemplates:'See templates',
 use:{video:'Video · 3 scenes',photo:'Editable photo',design:'Editable art'},
 fmt:{landscape:'Landscape 16:9',square:'Square 1:1',portrait:'Portrait 4:5'},
 presets:'Quick adjustments',beforeAfter:'Before / after',
 presetHint:'Presets apply brightness, contrast, saturation and filter to the active photo. Upload a photo to see the effect on it; before/after shows the original.',
 presetNames:{lunar:'🌙 Lunar',gold:'✨ Golden',night:'🌌 Night blue',vivid:'🌈 Vivid',soft:'🕊️ Soft',mono:'◐ Mono'},
 labPrompt:{video:'Build a video for me in Lunexia: ',photo:'Build a photo for me in Lunexia: ',design:'Build a design for me in Lunexia: '},
 middle:{casal:'Our story, moment by moment',aniversario:'A day to celebrate with the people who matter',empresa:'Clarity, confidence and the next step',redes:'Made to stop the scroll',aula:'Learn step by step, without the fuss',festas:'Party energy from start to finish'},
 cta:'Made with Lunexia 🌙',footer:'Lunexia 🌙'},
es:{edit:'Editar',templates:'Modelos',library:'Biblioteca',lab:'Lab. de IA',
 cats:{all:'Todos',casal:'Pareja',aniversario:'Cumpleaños',empresa:'Empresa',redes:'Redes sociales',aula:'Clase',festas:'Fiestas'},
 search:{video:'Buscar modelo de video…',photo:'Buscar modelo de foto…',design:'Buscar modelo de diseño…'},
 head:{video:'Modelos de video listos',photo:'Modelos de foto listos',design:'Modelos de diseño listos'},
 sub:'Toca un modelo y se abre en el editor ya armado, listo para editar.',
 none:'Ningún modelo encontrado. Prueba otra búsqueda o categoría. 🌙',
 libHead:'Tu biblioteca',libSub:'Proyectos guardados en este dispositivo. Toca para seguir editando.',
 libEmpty:'Aún no hay proyectos guardados aquí. Elige un modelo y aparecerá en la biblioteca.',
 libOpen:'Abrir ›',draft:'Borrador',done:'Completado',seeTemplates:'Ver modelos',
 use:{video:'Video · 3 escenas',photo:'Foto editable',design:'Arte editable'},
 fmt:{landscape:'Horizontal 16:9',square:'Cuadrado 1:1',portrait:'Vertical 4:5'},
 presets:'Ajustes rápidos',beforeAfter:'Antes / después',
 presetHint:'Los presets aplican brillo, contraste, saturación y filtro a la foto activa. Sube una foto para ver el efecto; antes/después muestra la original.',
 presetNames:{lunar:'🌙 Lunar',gold:'✨ Dorado',night:'🌌 Azul noche',vivid:'🌈 Vívido',soft:'🕊️ Suave',mono:'◐ Mono'},
 labPrompt:{video:'Arma un video para mí en Lunexia: ',photo:'Arma una foto para mí en Lunexia: ',design:'Arma un diseño para mí en Lunexia: '},
 middle:{casal:'Nuestra historia, momento a momento',aniversario:'Un día para celebrar con quien importa',empresa:'Claridad, confianza y siguiente paso',redes:'Hecho para detener el dedo',aula:'Aprende paso a paso, sin complicaciones',festas:'La energía de la fiesta, de principio a fin'},
 cta:'Hecho con Lunexia 🌙',footer:'Lunexia 🌙'}
};
function lang(){var l='pt';try{l=(localStorage.getItem('lunexia.lang')||'pt').slice(0,2)}catch(e){}return I18N[l]?l:'pt'}
function t(){return I18N[lang()]}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid(){return 'sg'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}

/* [id, categoria, emoji, cor1, cor2, formato/preset, título pt, en, es] */
var RAW={
video:[
['v-casal-filme','casal','💜','#4c1d95','#db2777','','Nosso filme de amor','Our love film','Nuestra película de amor'],
['v-casal-lua','casal','🌙','#1e1b4b','#7c3aed','','Sob a mesma lua','Under the same moon','Bajo la misma luna'],
['v-aniv-festa','aniversario','🎂','#831843','#f59e0b','','Parabéns em festa','Birthday celebration','Cumpleaños en fiesta'],
['v-aniv-convite','aniversario','🎉','#312e81','#ec4899','','Convite animado de aniversário','Animated birthday invite','Invitación animada de cumpleaños'],
['v-emp-lancamento','empresa','🚀','#0f172a','#2563eb','','Lançamento da empresa','Company launch','Lanzamiento de la empresa'],
['v-emp-resultados','empresa','📊','#164e63','#7c3aed','','Resultados do trimestre','Quarter results','Resultados del trimestre'],
['v-redes-curto','redes','📱','#6d28d9','#ec4899','','Vídeo curto para redes','Short video for social','Video corto para redes'],
['v-redes-novidade','redes','✨','#312e81','#0ea5e9','','Novidade da semana','News of the week','Novedad de la semana'],
['v-aula-cenas','aula','🎓','#1e3a8a','#0891b2','','Aula em 3 cenas','Class in 3 scenes','Clase en 3 escenas'],
['v-aula-resumo','aula','📚','#3b0764','#2563eb','','Resumo da matéria','Subject summary','Resumen de la materia'],
['v-festa-estrelas','festas','🎊','#581c87','#f59e0b','','Festa sob as estrelas','Party under the stars','Fiesta bajo las estrellas'],
['v-festa-contagem','festas','🥳','#831843','#7c3aed','','Contagem para a festa','Countdown to the party','Cuenta atrás para la fiesta']],
photo:[
['p-casal-retrato','casal','💑','#4c1d95','#db2777','portrait','Retrato do casal','Couple portrait','Retrato de la pareja'],
['p-casal-luar','casal','🌙','#1e1b4b','#a855f7','square','Luar a dois','Moonlight for two','Luz de luna para dos'],
['p-aniv-bolo','aniversario','🎂','#831843','#f59e0b','portrait','Foto do aniversário','Birthday photo','Foto del cumpleaños'],
['p-aniv-brilho','aniversario','✨','#312e81','#ec4899','square','Brilho de parabéns','Birthday glow','Brillo de cumpleaños'],
['p-emp-equipe','empresa','💼','#0f172a','#2563eb','landscape','Foto da equipe','Team photo','Foto del equipo'],
['p-emp-produto','empresa','🛍️','#164e63','#7c3aed','square','Foto de produto','Product photo','Foto de producto'],
['p-redes-post','redes','📸','#6d28d9','#ec4899','portrait','Post em destaque','Featured post','Publicación destacada'],
['p-redes-capa','redes','🌌','#312e81','#0ea5e9','square','Capa de perfil','Profile cover','Portada de perfil'],
['p-aula-turma','aula','🎓','#1e3a8a','#0891b2','landscape','Foto da turma','Class photo','Foto de la clase'],
['p-aula-quadro','aula','📝','#3b0764','#2563eb','square','Quadro da aula','Class board','Pizarra de la clase'],
['p-festa-luzes','festas','🎉','#581c87','#f59e0b','portrait','Luzes da festa','Party lights','Luces de la fiesta'],
['p-festa-noite','festas','🥂','#831843','#7c3aed','square','Noite de festa','Party night','Noche de fiesta']],
design:[
['d-casal-convite','casal','💌','#4c1d95','#db2777','portrait','Convite do casal','Couple invitation','Invitación de la pareja'],
['d-casal-cartao','casal','🌙','#1e1b4b','#7c3aed','square','Cartão sob a lua','Card under the moon','Tarjeta bajo la luna'],
['d-aniv-convite','aniversario','🎂','#831843','#f59e0b','portrait','Convite de aniversário','Birthday invitation','Invitación de cumpleaños'],
['d-aniv-cartaz','aniversario','🎈','#312e81','#ec4899','square','Cartaz de parabéns','Birthday poster','Cartel de cumpleaños'],
['d-emp-apresentacao','empresa','🚀','#0f172a','#2563eb','landscape','Capa da empresa','Company cover','Portada de la empresa'],
['d-emp-promocao','empresa','🏷️','#164e63','#7c3aed','square','Arte de promoção','Promo art','Arte de promoción'],
['d-redes-post','redes','📱','#6d28d9','#ec4899','portrait','Post para redes sociais','Social media post','Publicación para redes'],
['d-redes-story','redes','✨','#312e81','#0ea5e9','portrait','Arte vertical da semana','Vertical art of the week','Arte vertical de la semana'],
['d-aula-capa','aula','🎓','#1e3a8a','#0891b2','landscape','Capa da aula','Class cover','Portada de la clase'],
['d-aula-certificado','aula','🏅','#3b0764','#2563eb','landscape','Certificado lunar','Lunar certificate','Certificado lunar'],
['d-festa-convite','festas','🎊','#581c87','#f59e0b','portrait','Convite da festa','Party invitation','Invitación de la fiesta'],
['d-festa-cartaz','festas','🪩','#831843','#7c3aed','square','Cartaz da festa','Party poster','Cartel de la fiesta']]
};
var TEMPLATES={};
Object.keys(RAW).forEach(function(type){
 TEMPLATES[type]=RAW[type].map(function(r){
  return{id:r[0],type:type,cat:r[1],emoji:r[2],c1:r[3],c2:r[4],format:r[5]||'',
   title:{pt:r[6],en:r[7],es:r[8]}};
 });
});
var PRESETS={
 lunar:{filter:'none',adjust:{brightness:105,contrast:108,saturation:115,blur:0,grayscale:0}},
 gold:{filter:'warm',adjust:{brightness:108,contrast:104,saturation:118,blur:0,grayscale:0}},
 night:{filter:'cool',adjust:{brightness:96,contrast:112,saturation:104,blur:0,grayscale:0}},
 vivid:{filter:'vivid',adjust:{brightness:103,contrast:110,saturation:135,blur:0,grayscale:0}},
 soft:{filter:'none',adjust:{brightness:112,contrast:92,saturation:88,blur:0,grayscale:0}},
 mono:{filter:'mono',adjust:{brightness:102,contrast:114,saturation:0,blur:0,grayscale:100}}
};
var PHOTO_PRESET_BY_CAT={casal:'gold',aniversario:'vivid',empresa:'lunar',redes:'vivid',aula:'soft',festas:'night'};

/* ---------- estado local da galeria ---------- */
var ui={type:null,projectId:null,projectRef:null,tab:'edit',cat:'all',query:'',forcedTab:null,before:false};
var installing=false;

function getState(){try{return (typeof state!=='undefined'&&state&&Array.isArray(state.projects))?state:null}catch(e){return null}}
function savedProjects(){
 var st=getState();if(st)return st.projects;
 try{var key=window.LUNEXIA_STATE_KEY||'lunexia.v2';var parsed=JSON.parse(localStorage.getItem(key)||'null');
  return parsed&&Array.isArray(parsed.projects)?parsed.projects:[]}catch(e){return[]}
}
function ephemeral(){try{return window.LunexiaDrafts&&window.LunexiaDrafts.ephemeral?window.LunexiaDrafts.ephemeral():null}catch(e){return null}}
function activeProject(){
 /* O editor de Documentos chama ensureActive('doc') em selectionchange
    global, o que troca state.activeId para um doc efêmero mesmo digitando
    na busca da galeria. Por isso lembramos o último projeto do estúdio e
    ignoramos um ativo que não seja vídeo/foto/design: sem isso o painel
    seria recriado e a busca perderia o foco na primeira letra. */
 var st=getState(),candidates=[];
 if(st)candidates.push(st.projects.find(function(x){return x.id===st.activeId}));
 candidates.push(ephemeral());
 for(var i=0;i<candidates.length;i++){
  var p=candidates[i];
  if(p&&TYPES.indexOf(p.type)>=0){ui.projectRef=p;return p}
 }
 return (ui.projectRef&&TYPES.indexOf(ui.projectRef.type)>=0)?ui.projectRef:null;
}
function detectType(body){
 if(body.querySelector('#videoCanvas'))return'video';
 if(body.querySelector('#photoUpload'))return'photo';
 if(body.querySelector('#canvasStage'))return'design';
 if(body.querySelector('.suite-panel'))return null; /* outro módulo do estúdio */
 var p=activeProject();
 return (p&&TYPES.indexOf(p.type)>=0)?p.type:null;
}
function hasFilledContent(p){
 if(!p)return false;
 if(p._filled)return true;
 var d=p.data||{};
 if(p.type==='video')return (d.scenes||[]).some(function(sc){
  return String(sc.text||'').trim()||(String(sc.headline||'').trim()
   &&String(sc.headline).trim()!==(p.title||'').trim()
   &&String(sc.headline).trim()!=='Lunexia 🌙')});
 if(p.type==='photo'||p.type==='design')return !!d.image||(d.elements||[]).some(function(e){
  var text=String(e.text||'').trim();
  return text&&text!==(p.title||'').trim()&&text!=='🌙'&&text!=='🌙 Lunexia'});
 return false;
}
function persistNow(){try{if(typeof persist==='function')persist()}catch(e){}}
function rerenderStudio(){
 if(window.LunexiaSuite&&window.LunexiaSuite.renderStudio)window.LunexiaSuite.renderStudio();
 install();
}

/* ---------- dados do modelo (conteúdo preenchido, nunca vazio) ---------- */
function buildData(tpl){
 var L=lang(),L18=t(),title=tpl.title[L]||tpl.title.pt,mid=L18.middle[tpl.cat];
 if(tpl.type==='video'){
  return{scenes:[
   {id:uid(),headline:title,text:mid,bg:tpl.c1,bg2:tpl.c2,duration:3},
   {id:uid(),headline:mid,text:title,bg:tpl.c2,bg2:tpl.c1,duration:3},
   {id:uid(),headline:L18.cta,text:title,bg:'#1e1b4b',bg2:'#b45309',duration:2}]};
 }
 var elements=[
  {id:uid(),kind:'text',text:title,x:8,y:12,w:84,h:24,color:'#ffffff',size:54,opacity:1},
  {id:uid(),kind:'text',text:mid,x:12,y:42,w:76,h:16,color:'#fde68a',size:30,opacity:1},
  {id:uid(),kind:'shape',text:tpl.emoji,x:40,y:62,w:20,h:18,color:tpl.c2,size:46,opacity:.95},
  {id:uid(),kind:'text',text:L18.footer,x:30,y:86,w:40,h:10,color:'#e9e5ff',size:24,opacity:.92}];
 if(tpl.type==='photo'){
  var preset=PRESETS[PHOTO_PRESET_BY_CAT[tpl.cat]]||PRESETS.lunar;
  return{format:tpl.format||'square',bg:tpl.c1,bg2:tpl.c2,image:'',rotation:0,
   filter:preset.filter,adjust:Object.assign({},preset.adjust),elements:elements};
 }
 return{format:tpl.format||'landscape',bg:tpl.c1,bg2:tpl.c2,elements:elements};
}
function applyTemplate(tpl){
 var title=tpl.title[lang()]||tpl.title.pt,data=buildData(tpl),p=null;
 ui.forcedTab='edit';ui.before=false;
 if(window.LunexiaSuite&&window.LunexiaSuite.createProject){
  /* Caminho principal (auditado em suite.js): createProject com {data}
     cria projeto real já preenchido, entra em projetos/biblioteca e persiste. */
  p=window.LunexiaSuite.createProject(tpl.type,title,{data:data});
 }else if(typeof window.suiteNew==='function'){
  /* Reserva: cria pelo caminho público e mescla os dados no projeto ativo. */
  window.suiteNew(tpl.type);p=activeProject();
  if(p){p.title=title;p.data=Object.assign({},p.data||{},data);p.updated=Date.now();persistNow()}
 }
 if(p){ui.projectId=p.id;ui.projectRef=p}
 ui.type=tpl.type;ui.tab='edit';
 try{if(typeof showView==='function')showView('studio')}catch(e){}
 rerenderStudio();
 try{window.scrollTo(0,0)}catch(e){}
 return p;
}

/* ---------- Lab. de IA ---------- */
function openLab(type){
 try{if(typeof toggleLunia==='function')toggleLunia(true)}catch(e){}
 var input=document.querySelector('#luniaInput');
 if(input){input.value=t().labPrompt[type]||t().labPrompt.design;
  try{input.focus();input.setSelectionRange(input.value.length,input.value.length)}catch(e){}}
}

/* ---------- presets / antes-depois (Fotos) ---------- */
function applyPreset(name){
 var p=activeProject(),preset=PRESETS[name];
 if(!p||p.type!=='photo'||!preset)return false;
 p.data=p.data||{};p.data.filter=preset.filter;
 p.data.adjust=Object.assign({},preset.adjust);p.updated=Date.now();
 ui.before=false;persistNow();rerenderStudio();return true;
}
function toggleBefore(){
 ui.before=!ui.before;
 var img=document.querySelector('#basePhoto');
 if(img)img.style.filter=ui.before?'none':'';
 var btn=document.querySelector('[data-sg-before]');
 if(btn)btn.setAttribute('aria-pressed',String(ui.before));
 if(!ui.before)rerenderStudio();
 return ui.before;
}

/* ---------- renderização da galeria/biblioteca ---------- */
function filteredTemplates(type){
 var q=norm(ui.query).trim();
 return TEMPLATES[type].filter(function(tpl){
  if(ui.cat!=='all'&&tpl.cat!==ui.cat)return false;
  if(!q)return true;
  var hay=norm([tpl.title.pt,tpl.title.en,tpl.title.es,
   I18N.pt.cats[tpl.cat],I18N.en.cats[tpl.cat],I18N.es.cats[tpl.cat]].join(' '));
  return hay.indexOf(q)>=0;
 });
}
function gridHtml(type){
 var L18=t(),list=filteredTemplates(type);
 if(!list.length)return '<div class="sg-empty">'+esc(L18.none)+'</div>';
 return list.map(function(tpl){
  var meta=L18.cats[tpl.cat]+' · '+L18.use[type]+(tpl.format?' · '+L18.fmt[tpl.format]:'');
  return '<button type="button" class="sg-card" data-sg-template="'+esc(tpl.id)+'" '+
   'aria-label="'+esc(tpl.title[lang()]||tpl.title.pt)+'">'+
   '<span class="sg-cover" style="--sg-c1:'+tpl.c1+';--sg-c2:'+tpl.c2+'">'+
   '<span class="sg-moon" aria-hidden="true"></span>'+
   '<span class="sg-emoji" aria-hidden="true">'+tpl.emoji+'</span></span>'+
   '<span class="sg-card-body"><span class="sg-card-title">'+esc(tpl.title[lang()]||tpl.title.pt)+'</span>'+
   '<span class="sg-card-meta">'+esc(meta)+'</span></span></button>';
 }).join('');
}
function libraryHtml(type){
 var L18=t(),list=savedProjects().filter(function(p){return p.type===type})
  .slice().sort(function(a,b){return (b.updated||0)-(a.updated||0)});
 if(!list.length)return '<div class="sg-empty">'+esc(L18.libEmpty)+
  '<div style="margin-top:12px"><button type="button" class="sg-chip" data-sg-goto-templates>'+
  esc(L18.seeTemplates)+'</button></div></div>';
 var ico={video:'🎬',photo:'📸',design:'🎨'};
 return '<div class="sg-lib">'+list.map(function(p){
  var when=p.updated?new Date(p.updated).toLocaleString(lang()==='pt'?'pt-BR':lang()):'';
  return '<div class="sg-lib-row"><button type="button" class="sg-lib-item" data-sg-open="'+esc(p.id)+'">'+
   '<span class="sg-lib-ico" aria-hidden="true">'+ico[type]+'</span>'+
   '<span class="sg-lib-main"><strong>'+esc(p.title||L18.libHead)+'</strong>'+
   '<small>'+esc((p.status==='done'?L18.done:L18.draft)+(when?' · '+when:''))+'</small></span>'+
   '<span class="sg-lib-open">'+esc(L18.libOpen)+'</span></button>'+
   '<button type="button" class="sg-lib-delete" data-sg-delete="'+esc(p.id)+'" aria-label="Excluir arquivo" title="Excluir arquivo">🗑️</button></div>';
 }).join('')+'</div>';
}
function panelHtml(type){
 var L18=t();
 if(ui.tab==='library'){
  return '<div class="sg-head"><h3>'+esc(L18.libHead)+'</h3><p>'+esc(L18.libSub)+'</p></div>'+libraryHtml(type);
 }
 var cats=['all'].concat(CATS).map(function(c){
  return '<button type="button" class="sg-chip" data-sg-cat="'+c+'" aria-pressed="'+String(ui.cat===c)+'">'+
   CAT_EMOJI[c]+' '+esc(L18.cats[c])+'</button>';
 }).join('');
 return '<div class="sg-head"><h3>'+esc(L18.head[type])+'</h3><p>'+esc(L18.sub)+'</p></div>'+
  '<label class="sg-search"><span aria-hidden="true">⌕</span>'+
  '<input type="search" data-sg-search value="'+esc(ui.query)+'" placeholder="'+esc(L18.search[type])+'" '+
  'aria-label="'+esc(L18.search[type])+'" autocomplete="off"></label>'+
  '<div class="sg-cats" role="group" aria-label="'+esc(L18.templates)+'">'+cats+'</div>'+
  '<div class="sg-grid" data-sg-grid>'+gridHtml(type)+'</div>';
}
function presetsHtml(){
 var L18=t();
 var btns=Object.keys(PRESETS).map(function(name){
  return '<button type="button" class="sg-preset" data-sg-preset="'+name+'">'+esc(L18.presetNames[name])+'</button>';
 }).join('');
 return '<strong>'+esc(L18.presets)+':</strong>'+btns+
  '<button type="button" class="sg-preset" data-sg-before aria-pressed="'+String(ui.before)+'">◐ '+
  esc(L18.beforeAfter)+'</button><span class="sg-hint">'+esc(L18.presetHint)+'</span>';
}
function tabsHtml(){
 var L18=t();
 function tab(id,label){return '<button type="button" role="tab" class="sg-tab" data-sg-tab="'+id+'" '+
  'aria-selected="'+String(ui.tab===id)+'">'+esc(label)+'</button>'}
 return tab('edit','✏️ '+L18.edit)+tab('templates','🌙 '+L18.templates)+
  tab('library','📚 '+L18.library)+
  '<button type="button" class="sg-tab" data-sg-lab aria-selected="false">✨ '+esc(L18.lab)+'</button>';
}

/* ---------- instalação no estúdio ---------- */
function setTab(tab,type){
 ui.tab=tab;
 var body=document.querySelector('#studioBody');
 if(body)install(true);
}
function bindGallery(root,type){
 root.querySelectorAll('[data-sg-tab]').forEach(function(btn){
  btn.addEventListener('click',function(){setTab(btn.getAttribute('data-sg-tab'),type)});
 });
 var lab=root.querySelector('[data-sg-lab]');
 if(lab)lab.addEventListener('click',function(){openLab(type)});
 var search=root.querySelector('[data-sg-search]');
 if(search)search.addEventListener('input',function(){
  ui.query=search.value;
  var grid=root.querySelector('[data-sg-grid]');
  if(grid){grid.innerHTML=gridHtml(type);bindCards(grid,type)}
 });
 root.querySelectorAll('[data-sg-cat]').forEach(function(chip){
  chip.addEventListener('click',function(){
   ui.cat=chip.getAttribute('data-sg-cat');
   root.querySelectorAll('[data-sg-cat]').forEach(function(c){
    c.setAttribute('aria-pressed',String(c===chip))});
   var grid=root.querySelector('[data-sg-grid]');
   if(grid){grid.innerHTML=gridHtml(type);bindCards(grid,type)}
  });
 });
 bindCards(root,type);
 root.querySelectorAll('[data-sg-open]').forEach(function(btn){
  btn.addEventListener('click',function(){
   ui.forcedTab='edit';ui.tab='edit';
   var ref=savedProjects().find(function(x){return x.id===btn.getAttribute('data-sg-open')});
   if(ref)ui.projectRef=ref;
   if(typeof window.suiteOpen==='function')window.suiteOpen(btn.getAttribute('data-sg-open'));
   install(true);
  });
 });
 root.querySelectorAll('[data-sg-delete]').forEach(function(btn){
  btn.addEventListener('click',function(e){e.stopPropagation();
   var id=btn.getAttribute('data-sg-delete');
   var done=function(){install(true);};
   if(window.LunexiaDelete)window.LunexiaDelete.project(id).then(function(ok){if(ok)done();});
   else if(typeof window.suiteDelete==='function'){window.suiteDelete(id);done();}});
 });
 var goto=root.querySelector('[data-sg-goto-templates]');
 if(goto)goto.addEventListener('click',function(){setTab('templates',type)});
 root.querySelectorAll('[data-sg-preset]').forEach(function(btn){
  btn.addEventListener('click',function(){applyPreset(btn.getAttribute('data-sg-preset'))});
 });
 var before=root.querySelector('[data-sg-before]');
 if(before)before.addEventListener('click',toggleBefore);
}
function bindCards(root,type){
 root.querySelectorAll('[data-sg-template]').forEach(function(card){
  card.addEventListener('click',function(){
   var tpl=TEMPLATES[type].find(function(x){return x.id===card.getAttribute('data-sg-template')});
   if(tpl)applyTemplate(tpl);
  });
 });
}
function install(force){
 if(installing)return;
 var studio=document.querySelector('#studio'),body=document.querySelector('#studioBody');
 if(!studio||!body||!studio.classList.contains('active'))return;
 var type=detectType(body);
 if(!type){ /* outros módulos: não mexe (e não deixa o editor escondido) */
  body.classList.remove('sg-hide-editor');
  body.querySelectorAll(':scope > .sg-tabs,:scope > .sg-panel,:scope > .sg-presets')
   .forEach(function(el){el.remove()});
  return;
 }
 var p=activeProject(),pid=p?p.id:null;
 if(type!==ui.type){ui.type=type;ui.cat='all';ui.query='';ui.before=false}
 if(pid!==ui.projectId){
  ui.projectId=pid;
  /* Só projeto novo/vazio abre nos Modelos. O que a Lunia/modelo já
     montou preenchido (mesmo ainda sem salvar rascunho) abre no editor. */
  ui.tab=ui.forcedTab||((p&&p._ephemeral&&!hasFilledContent(p))?'templates':'edit');
  ui.forcedTab=null;ui.before=false;
 }else if(ui.forcedTab){ui.tab=ui.forcedTab;ui.forcedTab=null}
 var existing=body.querySelector(':scope > .sg-tabs');
 var sig=[type,pid,ui.tab,lang()].join('|');
 if(existing&&existing.getAttribute('data-sg-sig')===sig&&!force)return;
 installing=true;
 try{
  body.querySelectorAll(':scope > .sg-tabs,:scope > .sg-panel,:scope > .sg-presets')
   .forEach(function(el){el.remove()});
  var head=body.querySelector(':scope > .studio-head');
  var tabs=document.createElement('div');
  tabs.className='sg-tabs';tabs.setAttribute('role','tablist');
  tabs.setAttribute('data-sg-sig',sig);tabs.innerHTML=tabsHtml();
  if(head&&head.nextSibling)body.insertBefore(tabs,head.nextSibling);
  else if(head)body.appendChild(tabs);else body.insertBefore(tabs,body.firstChild);
  body.classList.toggle('sg-hide-editor',ui.tab!=='edit');
  if(ui.tab!=='edit'){
   var panel=document.createElement('section');
   panel.className='sg-panel';panel.setAttribute('data-sg-panel',ui.tab);
   panel.innerHTML=panelHtml(type);
   tabs.after(panel);bindGallery(panel,type);
  }
  if(type==='photo'&&ui.tab==='edit'){
   var bar=document.createElement('div');
   bar.className='sg-presets';bar.innerHTML=presetsHtml();
   tabs.after(bar);bindGallery(bar,type);
  }
  bindGallery(tabs,type);
 }finally{installing=false}
}

/* Observa o estúdio (renderStudio troca o innerHTML) e se reinstala.
   Também cobre a troca de idioma, que re-renderiza o estúdio. */
var scheduled=false;
function schedule(){
 if(scheduled)return;scheduled=true;
 requestAnimationFrame(function(){scheduled=false;install()});
}
function boot(){
 if(!document.body){document.addEventListener('DOMContentLoaded',boot);return}
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
 schedule();
}
boot();

/* API pequena para teste/integração (não é exigida pelo app). */
window.LunexiaStudioGallery={templates:TEMPLATES,presets:PRESETS,
 applyTemplate:function(type,id){
  var tpl=(TEMPLATES[type]||[]).find(function(x){return x.id===id});
  return tpl?applyTemplate(tpl):null},
 applyPreset:applyPreset,openLab:openLab,hasFilledContent:hasFilledContent,install:function(){install(true)},
 state:function(){return Object.assign({},ui)}};
})();
