/* Lunexia — novidades, modelos, tour, dica da Lunia e traduções complementares.
   Tudo funcional e local; nenhum botão decorativo. */
(function(){
'use strict';
var X={
pt:{templatesLabel:'Modelos',presentationLabel:'Apresentação',elementsLabel:'Elementos',addTextBtn:'T  Adicionar texto',addShapeBtn:'⬡ Adicionar forma',uploadImage:'🖼️ Enviar imagem',removeSelected:'🗑️ Remover selecionado',editorHint:'Dica: selecione um elemento e arraste para reposicionar. No celular, toque para selecionar e use os controles abaixo.',imagesTitle:'Lunexia Imagens',imagesSub:'Crie imagens para suas campanhas e materiais',accountSec:'Conta e segurança',clear:'Limpar',saveBtn:'Salvar',properties:'Propriedades',propsSub:'Personalize o elemento selecionado.',formatLabel:'Formato',squareLabel:'Quadrado 1:1',presentationSize:'Apresentação 16:9',backgroundLabel:'Fundo',textColorLabel:'Cor do texto',textSizeLabel:'Tamanho do texto',opacityLabel:'Opacidade',exportPngBtn:'⬇️ Exportar PNG',saveJson:'Salvar projeto (JSON)',backLunexia:'← Voltar à Lunexia',docDesc:'Relatos, textos, relatórios e conteúdo inteligente.',sheetDesc:'Dados, orçamento, cálculos e análise rápida.',presDesc:'Slides bonitos para reunião, aula, pitch ou trabalho.',quickAccess:'Acesso rápido',words:'Palavras',status:'Status',dataFormulas:'Dados e fórmulas',bold:'Negrito',italic:'Itálico',underline:'Sublinhado',list:'Lista',heading:'Título',addRow:'+ Linha',addCol:'+ Coluna',sum:'Somar',newSlide:'Novo slide',addText:'Adicionar texto',addBlock:'Adicionar bloco',export:'Exportar',profileName:'Nome do perfil',workspaceName:'Nome do workspace',description:'Descrição',localAccount:'Conta local',name:'Nome',yourName:'Seu nome',close:'Fechar',prevSlide:'Slide anterior',nextSlide:'Próximo slide',slidesLabel:'Slides',
 news:'Novidades na Lunexia ✨',newsSub:'Vídeos, fotos, rascunhos no seu clique e a Lunia criando com você — tudo em um só lugar.',nVideo:'Vídeos em cenas',nVideoD:'Monte cenas, veja a prévia animada e exporte em WebM.',nPhoto:'Fotos e design',nPhotoD:'Crie posts e capas com filtros, textos e formas.',nDraft:'Rascunhos no seu clique',nDraftD:'Toque em Salvar rascunho para guardar; continue de onde parou.',nLunia:'Lunia IA',nLuniaD:'Peça um projeto e ela monta a estrutura inicial.',
 templates:'Modelos prontos 🌙',templatesSub:'Um toque e o projeto nasce pronto para editar.',use:'Usar modelo',
 tplSchool:'Trabalho escolar',tplSchoolD:'Documento com capa, introdução, desenvolvimento e conclusão.',tplBudget:'Orçamento mensal',tplBudgetD:'Planilha com categorias e total por fórmula.',tplPitch:'Pitch de startup',tplPitchD:'Apresentação com problema, solução e próximos passos.',tplResume:'Currículo',tplResumeD:'Documento profissional com experiência e habilidades.',tplPost:'Post para redes sociais',tplPostD:'Foto quadrada pronta para personalizar e exportar.',tplStudy:'Plano de estudos',tplStudyD:'Tarefas com prioridades para a sua semana.',
 tipTitle:'Dica do dia da Lunia',tourTitle:'Bem-vinda à Lunexia 🌙',tour1:'Escolha um módulo ou toque em um modelo pronto para começar em segundos.',tour2:'Peça para a Lunia: ela cria documentos, planilhas, vídeos e muito mais a partir do seu pedido.',tour3:'Toque em Salvar rascunho para guardar em Rascunhos — digitar não salva sozinho. No celular, use a navegação inferior; instale o aplicativo para abrir como app.',next:'Continuar',back:'Voltar',finish:'Começar a criar',skip:'Pular tour',tourAgain:'Ver tour de boas-vindas',
 tips:['Peça “planilha de orçamento” à Lunia e ela já cria o total com fórmula.','Marque um rascunho como concluído para manter sua área organizada.','No módulo Vídeos, ajuste a duração de cada cena antes de exportar.','Use o modelo Post para redes sociais e exporte em PNG em um toque.','Troque o idioma no topo: a Lunexia fala português, inglês e espanhol.','Instale a Lunexia como aplicativo para abrir direto da tela inicial.','Duplique um projeto para testar outra versão sem perder a original.'],
 tpl:{school:'Trabalho escolar',budget:'Orçamento mensal',pitch:'Pitch de startup',resume:'Currículo',post:'Post para redes sociais',study:'Plano de estudos'}},
en:{templatesLabel:'Templates',presentationLabel:'Presentation',elementsLabel:'Elements',addTextBtn:'T  Add text',addShapeBtn:'⬡ Add shape',uploadImage:'🖼️ Upload image',removeSelected:'🗑️ Remove selected',editorHint:'Tip: select an element and drag to reposition. On mobile, tap to select and use the controls below.',imagesTitle:'Lunexia Images',imagesSub:'Create images for your campaigns and materials',accountSec:'Account & security',clear:'Clear',saveBtn:'Save',properties:'Properties',propsSub:'Customize the selected element.',formatLabel:'Format',squareLabel:'Square 1:1',presentationSize:'Presentation 16:9',backgroundLabel:'Background',textColorLabel:'Text color',textSizeLabel:'Text size',opacityLabel:'Opacity',exportPngBtn:'⬇️ Export PNG',saveJson:'Save project (JSON)',backLunexia:'← Back to Lunexia',docDesc:'Stories, texts, reports and smart content.',sheetDesc:'Data, budgets, calculations and quick analysis.',presDesc:'Beautiful slides for meetings, class, pitches or work.',quickAccess:'Quick access',words:'Words',status:'Status',dataFormulas:'Data and formulas',bold:'Bold',italic:'Italic',underline:'Underline',list:'List',heading:'Heading',addRow:'+ Row',addCol:'+ Column',sum:'Sum',newSlide:'New slide',addText:'Add text',addBlock:'Add block',export:'Export',profileName:'Profile name',workspaceName:'Workspace name',description:'Description',localAccount:'Local account',name:'Name',yourName:'Your name',close:'Close',prevSlide:'Previous slide',nextSlide:'Next slide',slidesLabel:'Slides',
 news:"What's new in Lunexia ✨",newsSub:'Videos, photos, drafts on your tap and Lunia creating with you — all in one place.',nVideo:'Scene videos',nVideoD:'Build scenes, watch the animated preview and export WebM.',nPhoto:'Photos and design',nPhotoD:'Create posts and covers with filters, text and shapes.',nDraft:'Drafts on your tap',nDraftD:'Tap Save draft to keep it; pick up where you left off.',nLunia:'Lunia AI',nLuniaD:'Ask for a project and she builds the starting structure.',
 templates:'Ready-made templates 🌙',templatesSub:'One tap and the project is ready to edit.',use:'Use template',
 tplSchool:'School assignment',tplSchoolD:'Document with cover, introduction, development and conclusion.',tplBudget:'Monthly budget',tplBudgetD:'Spreadsheet with categories and a formula total.',tplPitch:'Startup pitch',tplPitchD:'Presentation with problem, solution and next steps.',tplResume:'Résumé',tplResumeD:'Professional document with experience and skills.',tplPost:'Social media post',tplPostD:'Square photo ready to customize and export.',tplStudy:'Study plan',tplStudyD:'Tasks with priorities for your week.',
 tipTitle:"Lunia's tip of the day",tourTitle:'Welcome to Lunexia 🌙',tour1:'Pick a module or tap a ready-made template to start in seconds.',tour2:'Ask Lunia: she creates documents, spreadsheets, videos and more from your request.',tour3:'Tap Save draft to keep it in Drafts — typing does not save by itself. On mobile, use the bottom navigation; install the app to open it like an app.',next:'Continue',back:'Back',finish:'Start creating',skip:'Skip tour',tourAgain:'See welcome tour',
 tips:['Ask Lunia for a “budget spreadsheet” and she creates the total with a formula.','Mark a draft as done to keep your workspace organized.','In Videos, set each scene duration before exporting.','Use the Social media post template and export PNG in one tap.','Switch language at the top: Lunexia speaks Portuguese, English and Spanish.','Install Lunexia as an app to open it from your home screen.','Duplicate a project to try another version without losing the original.'],
 tpl:{school:'School assignment',budget:'Monthly budget',pitch:'Startup pitch',resume:'Résumé',post:'Social media post',study:'Study plan'}},
es:{templatesLabel:'Plantillas',presentationLabel:'Presentación',elementsLabel:'Elementos',addTextBtn:'T  Añadir texto',addShapeBtn:'⬡ Añadir forma',uploadImage:'🖼️ Subir imagen',removeSelected:'🗑️ Eliminar seleccionado',editorHint:'Consejo: selecciona un elemento y arrástralo. En el celular, toca para seleccionar y usa los controles de abajo.',imagesTitle:'Lunexia Imágenes',imagesSub:'Crea imágenes para tus campañas y materiales',accountSec:'Cuenta y seguridad',clear:'Limpiar',saveBtn:'Guardar',properties:'Propiedades',propsSub:'Personaliza el elemento seleccionado.',formatLabel:'Formato',squareLabel:'Cuadrado 1:1',presentationSize:'Presentación 16:9',backgroundLabel:'Fondo',textColorLabel:'Color del texto',textSizeLabel:'Tamaño del texto',opacityLabel:'Opacidad',exportPngBtn:'⬇️ Exportar PNG',saveJson:'Guardar proyecto (JSON)',backLunexia:'← Volver a Lunexia',docDesc:'Relatos, textos, informes y contenido inteligente.',sheetDesc:'Datos, presupuesto, cálculos y análisis rápido.',presDesc:'Diapositivas bonitas para reuniones, clases, pitch o trabajo.',quickAccess:'Acceso rápido',words:'Palabras',status:'Estado',dataFormulas:'Datos y fórmulas',bold:'Negrita',italic:'Cursiva',underline:'Subrayado',list:'Lista',heading:'Título',addRow:'+ Fila',addCol:'+ Columna',sum:'Sumar',newSlide:'Nueva diapositiva',addText:'Añadir texto',addBlock:'Añadir bloque',export:'Exportar',profileName:'Nombre del perfil',workspaceName:'Nombre del espacio',description:'Descripción',localAccount:'Cuenta local',name:'Nombre',yourName:'Tu nombre',close:'Cerrar',prevSlide:'Diapositiva anterior',nextSlide:'Siguiente diapositiva',slidesLabel:'Diapositivas',
 news:'Novedades en Lunexia ✨',newsSub:'Videos, fotos, borradores con tu toque y Lunia creando contigo, todo en un solo lugar.',nVideo:'Videos por escenas',nVideoD:'Crea escenas, mira la vista previa animada y exporta en WebM.',nPhoto:'Fotos y diseño',nPhotoD:'Crea publicaciones y portadas con filtros, textos y formas.',nDraft:'Borradores con tu toque',nDraftD:'Toca Guardar borrador para conservarlo; escribir no guarda solo.',nLunia:'Lunia IA',nLuniaD:'Pide un proyecto y ella crea la estructura inicial.',
 templates:'Plantillas listas 🌙',templatesSub:'Un toque y el proyecto nace listo para editar.',use:'Usar plantilla',
 tplSchool:'Trabajo escolar',tplSchoolD:'Documento con portada, introducción, desarrollo y conclusión.',tplBudget:'Presupuesto mensual',tplBudgetD:'Hoja con categorías y total por fórmula.',tplPitch:'Pitch de startup',tplPitchD:'Presentación con problema, solución y próximos pasos.',tplResume:'Currículum',tplResumeD:'Documento profesional con experiencia y habilidades.',tplPost:'Publicación para redes sociales',tplPostD:'Foto cuadrada lista para personalizar y exportar.',tplStudy:'Plan de estudios',tplStudyD:'Tareas con prioridades para tu semana.',
 tipTitle:'Consejo del día de Lunia',tourTitle:'Bienvenida a Lunexia 🌙',tour1:'Elige un módulo o toca una plantilla lista para empezar en segundos.',tour2:'Pídele a Lunia: crea documentos, hojas, videos y mucho más desde tu pedido.',tour3:'Toca Guardar borrador para conservarlo en Borradores: escribir no guarda solo. En el celular usa la navegación inferior; instala la aplicación para abrirla como app.',next:'Continuar',back:'Volver',finish:'Empezar a crear',skip:'Saltar tour',tourAgain:'Ver tour de bienvenida',
 tips:['Pide a Lunia una “hoja de presupuesto” y crea el total con fórmula.','Marca un borrador como concluido para mantener tu área organizada.','En Videos, ajusta la duración de cada escena antes de exportar.','Usa la plantilla de redes sociales y exporta PNG en un toque.','Cambia el idioma arriba: Lunexia habla portugués, inglés y español.','Instala Lunexia como aplicación para abrirla desde la pantalla inicial.','Duplica un proyecto para probar otra versión sin perder el original.'],
 tpl:{school:'Trabajo escolar',budget:'Presupuesto mensual',pitch:'Pitch de startup',resume:'Currículum',post:'Publicación para redes sociales',study:'Plan de estudios'}}
};
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}l=String(l).toLowerCase().slice(0,2);if(!X[l])l=String(navigator.language||'pt').toLowerCase().slice(0,2);return X[l]?l:'pt'}
function t(){return X[lang()]}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function applyStatic(){
 document.querySelectorAll('[data-x]').forEach(function(el){var v=t()[el.dataset.x];if(v)el.textContent=v});
 document.querySelectorAll('[data-x-aria]').forEach(function(el){var v=t()[el.dataset.xAria];if(v)el.setAttribute('aria-label',v)});
 document.querySelectorAll('[data-x-ph]').forEach(function(el){var v=t()[el.dataset.xPh];if(v)el.placeholder=v});
}
var TEMPLATES=[
 {id:'school',icon:'🎓',type:'doc'},{id:'budget',icon:'💰',type:'sheet'},{id:'pitch',icon:'🚀',type:'slides'},
 {id:'resume',icon:'💼',type:'doc'},{id:'post',icon:'📸',type:'photo'},{id:'study',icon:'📚',type:'tasks'}
];
function docHtml(title,sections){return '<h1>'+esc(title)+'</h1>'+sections.map(function(s){return '<h2>'+esc(s)+'</h2><p></p>'}).join('')}
function createTemplate(id){
 var L=lang(),title=t().tpl[id],content=null;
 var S={pt:{intro:'Introdução',dev:'Desenvolvimento',conc:'Conclusão',refs:'Referências',item:'Item',cat:'Categoria',val:'Valor',total:'Total',housing:'Moradia',food:'Alimentação',transport:'Transporte',leisure:'Lazer',problem:'O problema',solution:'A solução',market:'Mercado',next:'Próximos passos',thanks:'Obrigado! 🌙',exp:'Experiência',skills:'Habilidades',edu:'Formação',contact:'Contato',study:['Revisar o conteúdo da semana','Fazer exercícios práticos','Preparar resumo para a prova','Organizar materiais e prazos']},
 en:{intro:'Introduction',dev:'Development',conc:'Conclusion',refs:'References',item:'Item',cat:'Category',val:'Amount',total:'Total',housing:'Housing',food:'Food',transport:'Transport',leisure:'Leisure',problem:'The problem',solution:'The solution',market:'Market',next:'Next steps',thanks:'Thank you! 🌙',exp:'Experience',skills:'Skills',edu:'Education',contact:'Contact',study:['Review this week’s content','Do practice exercises','Prepare a summary for the test','Organize materials and deadlines']},
 es:{intro:'Introducción',dev:'Desarrollo',conc:'Conclusión',refs:'Referencias',item:'Concepto',cat:'Categoría',val:'Valor',total:'Total',housing:'Vivienda',food:'Alimentación',transport:'Transporte',leisure:'Ocio',problem:'El problema',solution:'La solución',market:'Mercado',next:'Próximos pasos',thanks:'¡Gracias! 🌙',exp:'Experiencia',skills:'Habilidades',edu:'Formación',contact:'Contacto',study:['Repasar el contenido de la semana','Hacer ejercicios prácticos','Preparar resumen para el examen','Organizar materiales y plazos']}}[L];
 if(id==='school')content={docHtml:docHtml(title,[S.intro,S.dev,S.conc,S.refs])};
 if(id==='resume')content={docHtml:docHtml(title,[S.contact,S.exp,S.skills,S.edu])};
 if(id==='budget')content={sheet:{rows:8,cols:4,data:{A1:S.item,B1:S.cat,C1:S.val,A2:S.housing,C2:'0',A3:S.food,C3:'0',A4:S.transport,C4:'0',A5:S.leisure,C5:'0',A6:S.total,C6:'=SOMA(C2:C5)'}}};
 if(id==='pitch')content={slides:['<h1>'+esc(title)+'</h1><p>Lunexia 🌙</p>','<h2>'+S.problem+'</h2><p></p>','<h2>'+S.solution+'</h2><p></p>','<h2>'+S.market+'</h2><p></p>','<h2>'+S.next+'</h2><p></p>','<h1>'+S.thanks+'</h1>'],slideIndex:0};
 if(id==='post')content={data:{format:'square',bg:'#1b2452',bg2:'#7c3aed',image:'',rotation:0,filter:'none',adjust:{brightness:100,contrast:100,saturation:100,blur:0,grayscale:0},elements:[{id:'tpl'+Date.now(),kind:'text',text:title,x:8,y:12,w:84,h:20,color:'#ffffff',size:48,opacity:1},{id:'tplm'+Date.now(),kind:'shape',text:'🌙',x:72,y:66,w:20,h:20,color:'#7c6cff',size:44,opacity:.95}]}};
 if(id==='study')content={data:{items:S.study.map(function(txt,i){return{id:'tpl'+Date.now()+i,text:txt,done:false,priority:i===0?'high':'normal',due:''}})}};
 var type=TEMPLATES.filter(function(x){return x.id===id})[0].type;
 var p=window.createProject(type,title,content);
 if(window.showView)window.showView(type==='doc'?'docs':type==='sheet'?'sheets':type==='slides'?'slides':'studio');
 if(window.renderAll)window.renderAll();
 if(window.LunexiaSuite&&window.LunexiaSuite.renderStudio&&!['doc','sheet','slides'].includes(type))window.LunexiaSuite.renderStudio();
 return p;
}
window.lunexiaTemplate=createTemplate;
function newsCard(icon,titleKey,descKey,action){
 return '<button type="button" class="news-card" data-news="'+action+'"><span class="news-icon" aria-hidden="true">'+(window.LunexiaIcons?window.LunexiaIcons.svg(icon):icon)+'</span><h3>'+esc(t()[titleKey])+'</h3><p>'+esc(t()[descKey])+'</p></button>';
}
function renderHomeExtras(){
 var home=document.querySelector('#home');if(!home)return;
 var old=document.querySelector('#lunexiaExtras');if(old)old.remove();
 var day=Math.floor(Date.now()/86400000),tip=t().tips[day%t().tips.length];
 var sec=document.createElement('section');sec.id='lunexiaExtras';sec.className='extras';
 sec.innerHTML=
  '<div class="tip-card"><span class="tip-moon" aria-hidden="true">'+(window.LunexiaIcons?window.LunexiaIcons.svg('lunia'):'')+'</span><div><strong>'+esc(t().tipTitle)+'</strong><p>'+esc(tip)+'</p></div><button type="button" class="ghost-btn" id="tourAgainBtn">'+esc(t().tourAgain)+'</button></div>'+
  '<div class="section-header"><div><h2>'+esc(t().news)+'</h2><div class="muted">'+esc(t().newsSub)+'</div></div></div>'+
  '<div class="news-grid">'+newsCard('video','nVideo','nVideoD','video')+newsCard('photo','nPhoto','nPhotoD','photo')+newsCard('drafts','nDraft','nDraftD','drafts')+newsCard('lunia','nLunia','nLuniaD','lunia')+'</div>'+
  '<div class="section-header"><div><h2>'+esc(t().templates)+'</h2><div class="muted">'+esc(t().templatesSub)+'</div></div></div>'+
  '<div class="template-gallery">'+TEMPLATES.map(function(x){var k='tpl'+x.id[0].toUpperCase()+x.id.slice(1);return '<button type="button" class="gallery-card" data-template="'+x.id+'"><span class="gallery-icon tpl-icon" aria-hidden="true">'+(window.LunexiaIcons?window.LunexiaIcons.svg(x.type,'large'):x.icon)+'</span><h3>'+esc(t()[k])+'</h3><p>'+esc(t()[k+'D'])+'</p><span class="gallery-use">'+esc(t().use)+' →</span></button>'}).join('')+'</div>';
 var suite=document.querySelector('#suiteSection');
 if(suite)home.insertBefore(sec,suite);else home.appendChild(sec);
 sec.querySelectorAll('[data-template]').forEach(function(b){b.addEventListener('click',function(){createTemplate(b.dataset.template)})});
 sec.querySelectorAll('[data-news]').forEach(function(b){b.addEventListener('click',function(){
   var a=b.dataset.news;
   if(a==='lunia'){if(window.toggleLunia)window.toggleLunia(true)}
   else if(a==='drafts'){if(window.showView)window.showView('drafts')}
   else if(window.suiteNew)window.suiteNew(a);
 })});
 var again=sec.querySelector('#tourAgainBtn');if(again)again.addEventListener('click',function(){showTour(true)});
}
function heroOrbit(){
 var hero=document.querySelector('#home .hero');if(!hero||hero.querySelector('.hero-orbit'))return;
 var o=document.createElement('div');o.className='hero-orbit';o.setAttribute('aria-hidden','true');
 var ic=function(t){return window.LunexiaIcons?window.LunexiaIcons.svg(t,'orbit'):''};o.innerHTML='<span class="orbit-ring"></span><span class="orbit-chip oc1">'+ic('doc')+'</span><span class="orbit-chip oc2">'+ic('sheet')+'</span><span class="orbit-chip oc3">'+ic('slides')+'</span><span class="orbit-chip oc4">'+ic('video')+'</span><span class="orbit-moon">'+ic('lunia')+'</span>';
 hero.appendChild(o);
}
/* Tour de boas-vindas */
var tourStep=0;
function tourDone(){try{return !!(localStorage.getItem('lunexia.tourDone')||sessionStorage.getItem('lunexia.tourDone'))}catch(e){return false}}
function showTour(force){
 if(!document.querySelector('#home'))return;
 if(!force&&tourDone())return;
 if(!force&&document.documentElement.classList.contains('lx-gated')){
  if(window.MutationObserver&&!window.__lxTourGateObserver){
   window.__lxTourGateObserver=new MutationObserver(function(){
    if(!document.documentElement.classList.contains('lx-gated')){window.__lxTourGateObserver.disconnect();window.__lxTourGateObserver=null;showTour(false)}
   });
   window.__lxTourGateObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  }
  return;
 }
 if(document.querySelector('#tourOverlay'))return;
 tourStep=0;renderTour();
}
function renderTour(){
 var old=document.querySelector('#tourOverlay');if(old)old.remove();
 var steps=[t().tour1,t().tour2,t().tour3];
 var ov=document.createElement('div');ov.id='tourOverlay';ov.className='tour-overlay';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',t().tourTitle);
 ov.innerHTML='<div class="tour-box"><div class="tour-moon" aria-hidden="true">🌙</div><h2>'+esc(t().tourTitle)+'</h2><p>'+esc(steps[tourStep])+'</p><div class="tour-dots">'+steps.map(function(_,i){return '<span class="'+(i===tourStep?'on':'')+'"></span>'}).join('')+'</div><div class="tour-actions"><button type="button" class="ghost-btn" id="tourSkip">'+esc(t().skip)+'</button>'+(tourStep>0?'<button type="button" class="ghost-btn" id="tourBack">'+esc(t().back)+'</button>':'')+'<button type="button" class="primary-btn" id="tourNext">'+esc(tourStep===steps.length-1?t().finish:t().next)+'</button></div></div>';
 document.body.appendChild(ov);
 function done(){try{localStorage.setItem('lunexia.tourDone','1')}catch(e){}try{sessionStorage.setItem('lunexia.tourDone','1')}catch(e){}ov.remove()}
 ov.querySelector('#tourSkip').addEventListener('click',done);
 var back=ov.querySelector('#tourBack');if(back)back.addEventListener('click',function(){tourStep--;renderTour()});
 ov.querySelector('#tourNext').addEventListener('click',function(){if(tourStep<steps.length-1){tourStep++;renderTour()}else done()});
 ov.addEventListener('keydown',function(e){if(e.key==='Escape')done()});
 var nx=ov.querySelector('#tourNext');if(nx)nx.focus();
}
window.lunexiaTour=function(){showTour(true)};
function init(){applyStatic();heroOrbit();renderHomeExtras();showTour(false)}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='langSelect')setTimeout(function(){applyStatic();renderHomeExtras()},0)});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
