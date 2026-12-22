'use strict';
/* Lunexia Suite: módulos Office próprios, vídeo, fotos/design e rascunhos.
   Tudo local, estático e compatível com GitHub Pages. */
(function(){
const MODULES={
 doc:{c1:'#2563eb',c2:'#7c3aed'},sheet:{c1:'#0891b2',c2:'#2563eb'},
 slides:{c1:'#7c3aed',c2:'#db2777'},notes:{c1:'#9333ea',c2:'#f59e0b'},
 tasks:{c1:'#0ea5e9',c2:'#22c55e'},form:{c1:'#db2777',c2:'#7c3aed'},
 email:{c1:'#4f46e5',c2:'#06b6d4'},database:{c1:'#4338ca',c2:'#0891b2'},
 design:{c1:'#a21caf',c2:'#f472b6'},video:{c1:'#6d28d9',c2:'#ef4444'},
 photo:{c1:'#0284c7',c2:'#a855f7'}
};
const S={
pt:{suite:'Suíte Lunexia',suiteSub:'Todos os módulos com identidade própria da Lunexia: crie, edite, salve e exporte sem sair da plataforma.',drafts:'Rascunhos',draft:'Rascunho',done:'Concluído',markDone:'Marcar concluído',reopen:'Reabrir',continue:'Continuar editando',search:'Buscar projetos…',all:'Todos',onlyDrafts:'Só rascunhos',onlyDone:'Só concluídos',noDrafts:'Nenhum rascunho por aqui. O rascunho só aparece depois que você clicar em “Salvar rascunho” no editor. 🌙',rename:'Renomear',newItem:'Novo',add:'Adicionar',remove:'Remover',export:'Exportar',autosaved:'Alterações não salvas',title:'Título',body:'Conteúdo',tags:'Etiquetas (separadas por vírgula)',color:'Cor',task:'Nova tarefa',priority:'Prioridade',low:'Baixa',normal:'Normal',high:'Alta',due:'Prazo',progress:'Progresso',fieldLabel:'Nome do campo',fieldType:'Tipo',text:'Texto',emailType:'E-mail',number:'Número',choice:'Escolha',longText:'Texto longo',required:'Obrigatório',preview:'Pré-visualização e respostas',submitResponse:'Enviar resposta',responses:'Respostas',noResponses:'Nenhuma resposta ainda.',to:'Para',subject:'Assunto',template:'Modelo',openMail:'Abrir no e-mail',emailNote:'A Lunexia prepara a mensagem; o envio acontece no seu aplicativo de e-mail.',searchDb:'Buscar registros…',addColumn:'+ Coluna',addRow:'+ Registro',column:'Coluna',scene:'Cena',addScene:'Adicionar cena',play:'▶ Reproduzir prévia',stop:'■ Parar',exportVideo:'Exportar vídeo WebM',videoUnsupported:'Este navegador não suporta exportar WebM. Você ainda pode editar, reproduzir a prévia e exportar o projeto em JSON.',recording:'Gravando vídeo…',duration:'Duração (s)',bg:'Fundo',headline:'Título da cena',sceneText:'Texto da cena',up:'↑',down:'↓',duplicateScene:'Duplicar cena',uploadPhoto:'Enviar foto',addText:'Adicionar texto',addShape:'Adicionar forma',removeSelected:'Remover selecionado',format:'Formato',landscape:'Paisagem 16:9',square:'Quadrado 1:1',portrait:'Retrato 4:5',brightness:'Brilho',contrast:'Contraste',saturation:'Saturação',blur:'Desfoque',grayscale:'Preto e branco',rotate:'Girar foto',filter:'Filtro',none:'Nenhum',warm:'Quente',cool:'Frio',vivid:'Vívido',mono:'Mono',exportPng:'Exportar PNG',elementText:'Texto do elemento',fontSize:'Tamanho',opacity:'Opacidade',photoHint:'Comece de um fundo/modelo ou envie uma foto. Arraste os elementos para posicionar.',designHint:'Crie artes para posts, capas e apresentações. Arraste textos e formas e toque em Salvar rascunho para guardar.',
 names:{doc:'Documentos',sheet:'Planilhas',slides:'Apresentações',notes:'Notas',tasks:'Tarefas',form:'Formulários',email:'E-mail',database:'Banco de dados',design:'Design',video:'Vídeos',photo:'Fotos'},
 descs:{doc:'Textos e relatórios profissionais.',sheet:'Dados, fórmulas e cálculos.',slides:'Apresentações com identidade.',notes:'Ideias e anotações rápidas.',tasks:'Planejador com prazos e progresso.',form:'Colete respostas e exporte.',email:'Mensagens prontas para enviar.',database:'Registros organizados e buscáveis.',design:'Artes, capas e posts visuais.',video:'Cenas animadas e exportação WebM.',photo:'Crie e edite fotos e imagens.'},
 untitled:{notes:'Nota sem título',tasks:'Lista de tarefas',form:'Formulário sem título',email:'E-mail sem título',database:'Banco de dados',design:'Design sem título',video:'Vídeo sem título',photo:'Foto sem título'}},
en:{suite:'Lunexia Suite',suiteSub:'Every module in Lunexia’s own original identity: create, edit, save and export without leaving the platform.',drafts:'Drafts',draft:'Draft',done:'Done',markDone:'Mark done',reopen:'Reopen',continue:'Continue editing',search:'Search projects…',all:'All',onlyDrafts:'Drafts only',onlyDone:'Done only',noDrafts:'No drafts here. A draft only appears after you tap “Save draft” in the editor. 🌙',rename:'Rename',newItem:'New',add:'Add',remove:'Remove',export:'Export',autosaved:'Unsaved changes',title:'Title',body:'Content',tags:'Tags (comma separated)',color:'Color',task:'New task',priority:'Priority',low:'Low',normal:'Normal',high:'High',due:'Due date',progress:'Progress',fieldLabel:'Field label',fieldType:'Type',text:'Text',emailType:'Email',number:'Number',choice:'Choice',longText:'Long text',required:'Required',preview:'Preview and responses',submitResponse:'Submit response',responses:'Responses',noResponses:'No responses yet.',to:'To',subject:'Subject',template:'Template',openMail:'Open in email app',emailNote:'Lunexia prepares the message; sending happens in your email app.',searchDb:'Search records…',addColumn:'+ Column',addRow:'+ Record',column:'Column',scene:'Scene',addScene:'Add scene',play:'▶ Play preview',stop:'■ Stop',exportVideo:'Export WebM video',videoUnsupported:'This browser does not support WebM export. You can still edit, play the preview and export the project as JSON.',recording:'Recording video…',duration:'Duration (s)',bg:'Background',headline:'Scene headline',sceneText:'Scene text',up:'↑',down:'↓',duplicateScene:'Duplicate scene',uploadPhoto:'Upload photo',addText:'Add text',addShape:'Add shape',removeSelected:'Remove selected',format:'Format',landscape:'Landscape 16:9',square:'Square 1:1',portrait:'Portrait 4:5',brightness:'Brightness',contrast:'Contrast',saturation:'Saturation',blur:'Blur',grayscale:'Black & white',rotate:'Rotate photo',filter:'Filter',none:'None',warm:'Warm',cool:'Cool',vivid:'Vivid',mono:'Mono',exportPng:'Export PNG',elementText:'Element text',fontSize:'Size',opacity:'Opacity',photoHint:'Start from a background/template or upload a photo. Drag elements to position them.',designHint:'Create art for posts, covers and presentations. Drag text and shapes, then tap Save draft to keep it.',
 names:{doc:'Documents',sheet:'Spreadsheets',slides:'Presentations',notes:'Notes',tasks:'Tasks',form:'Forms',email:'Email',database:'Database',design:'Design',video:'Videos',photo:'Photos'},
 descs:{doc:'Professional texts and reports.',sheet:'Data, formulas and calculations.',slides:'Presentations with identity.',notes:'Ideas and quick notes.',tasks:'Planner with due dates and progress.',form:'Collect and export responses.',email:'Messages ready to send.',database:'Organized, searchable records.',design:'Art, covers and visual posts.',video:'Animated scenes and WebM export.',photo:'Create and edit photos and images.'},
 untitled:{notes:'Untitled note',tasks:'Task list',form:'Untitled form',email:'Untitled email',database:'Database',design:'Untitled design',video:'Untitled video',photo:'Untitled photo'}},
es:{suite:'Suite Lunexia',suiteSub:'Todos los módulos con identidad propia de Lunexia: crea, edita, guarda y exporta sin salir de la plataforma.',drafts:'Borradores',draft:'Borrador',done:'Completado',markDone:'Marcar completado',reopen:'Reabrir',continue:'Seguir editando',search:'Buscar proyectos…',all:'Todos',onlyDrafts:'Solo borradores',onlyDone:'Solo completados',noDrafts:'No hay borradores aquí. El borrador solo aparece después de tocar “Guardar borrador” en el editor. 🌙',rename:'Renombrar',newItem:'Nuevo',add:'Añadir',remove:'Eliminar',export:'Exportar',autosaved:'Cambios sin guardar',title:'Título',body:'Contenido',tags:'Etiquetas (separadas por comas)',color:'Color',task:'Nueva tarea',priority:'Prioridad',low:'Baja',normal:'Normal',high:'Alta',due:'Fecha límite',progress:'Progreso',fieldLabel:'Nombre del campo',fieldType:'Tipo',text:'Texto',emailType:'Correo',number:'Número',choice:'Elección',longText:'Texto largo',required:'Obligatorio',preview:'Vista previa y respuestas',submitResponse:'Enviar respuesta',responses:'Respuestas',noResponses:'Aún no hay respuestas.',to:'Para',subject:'Asunto',template:'Plantilla',openMail:'Abrir en el correo',emailNote:'Lunexia prepara el mensaje; el envío ocurre en tu aplicación de correo.',searchDb:'Buscar registros…',addColumn:'+ Columna',addRow:'+ Registro',column:'Columna',scene:'Escena',addScene:'Añadir escena',play:'▶ Reproducir vista previa',stop:'■ Detener',exportVideo:'Exportar video WebM',videoUnsupported:'Este navegador no admite exportar WebM. Aún puedes editar, reproducir la vista previa y exportar el proyecto en JSON.',recording:'Grabando video…',duration:'Duración (s)',bg:'Fondo',headline:'Título de la escena',sceneText:'Texto de la escena',up:'↑',down:'↓',duplicateScene:'Duplicar escena',uploadPhoto:'Subir foto',addText:'Añadir texto',addShape:'Añadir forma',removeSelected:'Eliminar seleccionado',format:'Formato',landscape:'Horizontal 16:9',square:'Cuadrado 1:1',portrait:'Vertical 4:5',brightness:'Brillo',contrast:'Contraste',saturation:'Saturación',blur:'Desenfoque',grayscale:'Blanco y negro',rotate:'Girar foto',filter:'Filtro',none:'Ninguno',warm:'Cálido',cool:'Frío',vivid:'Vívido',mono:'Mono',exportPng:'Exportar PNG',elementText:'Texto del elemento',fontSize:'Tamaño',opacity:'Opacidad',photoHint:'Empieza con un fondo/plantilla o sube una foto. Arrastra los elementos para ubicarlos.',designHint:'Crea arte para publicaciones, portadas y presentaciones. Arrastra textos y formas y toca Guardar borrador para conservarlo.',
 names:{doc:'Documentos',sheet:'Hojas de cálculo',slides:'Presentaciones',notes:'Notas',tasks:'Tareas',form:'Formularios',email:'Correo',database:'Base de datos',design:'Diseño',video:'Videos',photo:'Fotos'},
 descs:{doc:'Textos e informes profesionales.',sheet:'Datos, fórmulas y cálculos.',slides:'Presentaciones con identidad.',notes:'Ideas y notas rápidas.',tasks:'Planificador con fechas y progreso.',form:'Recoge y exporta respuestas.',email:'Mensajes listos para enviar.',database:'Registros organizados y buscables.',design:'Arte, portadas y publicaciones visuales.',video:'Escenas animadas y exportación WebM.',photo:'Crea y edita fotos e imágenes.'},
 untitled:{notes:'Nota sin título',tasks:'Lista de tareas',form:'Formulario sin título',email:'Correo sin título',database:'Base de datos',design:'Diseño sin título',video:'Video sin título',photo:'Foto sin título'}}
};
const tr=k=>(S[lang]&&S[lang][k])||S.pt[k]||k;
const typeName=type=>tr('names')[type]||type;
const iconHtml=(type,size='')=>{const m=MODULES[type]||MODULES.doc;const svg=window.LunexiaIcons?window.LunexiaIcons.svg(type,size):'';return `<span class="module-icon ${size}" style="--c1:${m.c1};--c2:${m.c2}" aria-hidden="true">${svg}</span>`};
const now=()=>Date.now();
function defaultData(type,title){
 const T=title||tr('untitled')[type]||typeName(type);
 switch(type){
  case 'notes':return{body:'',tags:'',color:'#7c6cff',pinned:false};
  case 'tasks':return{items:[{id:uid(),text:'',done:false,priority:'normal',due:''}]};
  case 'form':return{description:'',fields:[{id:uid(),label:'Nome / Name',type:'text',required:true,options:''},{id:uid(),label:'E-mail / Email',type:'email',required:true,options:''},{id:uid(),label:'Mensagem / Message',type:'long',required:false,options:''}],responses:[]};
  case 'email':return{to:'',subject:T,body:'',template:'blank'};
  case 'database':return{columns:['Nome','Categoria','Status'],rows:[['Exemplo','Lunexia','Ativo']],query:''};
  case 'design':return{format:'landscape',bg:'#312e81',bg2:'#a855f7',elements:[{id:uid(),kind:'text',text:T,x:10,y:16,w:72,h:22,color:'#ffffff',size:54,opacity:1},{id:uid(),kind:'shape',text:'🌙',x:72,y:58,w:18,h:24,color:'#7c6cff',size:44,opacity:.92}]};
  case 'photo':return{format:'square',bg:'#1e1b4b',bg2:'#7c3aed',image:'',rotation:0,filter:'none',adjust:{brightness:100,contrast:100,saturation:100,blur:0,grayscale:0},elements:[{id:uid(),kind:'text',text:T,x:10,y:78,w:80,h:14,color:'#ffffff',size:42,opacity:1}]};
  case 'video':return{scenes:[{id:uid(),headline:T,text:'',bg:'#312e81',bg2:'#a855f7',duration:3},{id:uid(),headline:'Lunexia 🌙',text:'',bg:'#0f172a',bg2:'#2563eb',duration:2}]};
  default:return{};
 }
}
const clampNum=(v,min,max,fallback)=>{const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):(fallback??min)};
const safeColor=(v,fallback)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):(fallback||'#7c6cff');
const safeImg=v=>{const s=String(v||'');
 return /^data:image\/(png|jpe?g|webp|gif|bmp);base64,[a-z0-9+/=]+$/i.test(s)||/^https:\/\/[^\s"'<>]+$/i.test(s)?s:''};
const str=(v,max)=>String(v??'').slice(0,max||500);
function normalizeProject(p){
 if(!p||typeof p!=='object')return p;
 p.title=str(p.title,300);
 if(!['draft','done'].includes(p.status))p.status='draft';
 if(!MODULES[p.type])p.type='doc';
 if(['doc','sheet','slides'].includes(p.type))return p;
 if(!p.data||typeof p.data!=='object'||Array.isArray(p.data))p.data=defaultData(p.type,p.title);
 const d=p.data,def=defaultData(p.type,p.title);
 if(p.type==='notes'){d.body=str(d.body,200000);d.tags=str(d.tags,500);d.color=safeColor(d.color,def.color);d.pinned=!!d.pinned}
 else if(p.type==='tasks'){d.items=(Array.isArray(d.items)?d.items:[]).slice(0,1000).filter(i=>i&&typeof i==='object')
  .map(i=>({id:str(i.id,80)||uid(),text:str(i.text,500),done:!!i.done,
   priority:['low','normal','high'].includes(i.priority)?i.priority:'normal',due:str(i.due,20)}))}
 else if(p.type==='form'){d.description=str(d.description,5000);
  d.fields=(Array.isArray(d.fields)?d.fields:def.fields).slice(0,100).filter(f=>f&&typeof f==='object')
   .map(f=>({id:str(f.id,80)||uid(),label:str(f.label,160),type:['text','email','number','choice','long'].includes(f.type)?f.type:'text',
    required:!!f.required,options:str(f.options,2000)}));
  d.responses=(Array.isArray(d.responses)?d.responses:[]).slice(0,5000).filter(r=>r&&typeof r==='object')
   .map(r=>({at:Number(r.at)||Date.now(),values:(r.values&&typeof r.values==='object'&&!Array.isArray(r.values))?r.values:{}}))}
 else if(p.type==='email'){d.to=str(d.to,254).replace(/[\r\n]/g,'');d.subject=str(d.subject,300).replace(/[\r\n]/g,'');
  d.body=str(d.body,50000);d.template=str(d.template,40)||'blank'}
 else if(p.type==='database'){d.columns=(Array.isArray(d.columns)?d.columns:def.columns).slice(0,50).map(c=>str(c,120));
  if(!d.columns.length)d.columns=def.columns;
  d.rows=(Array.isArray(d.rows)?d.rows:[]).slice(0,5000).map(r=>(Array.isArray(r)?r:[]).slice(0,50).map(c=>str(c,2000)));
  d.query=str(d.query,200)}
 else if(p.type==='design'||p.type==='photo'){
  d.format=['landscape','square','portrait'].includes(d.format)?d.format:def.format;
  d.bg=safeColor(d.bg,def.bg);d.bg2=safeColor(d.bg2,def.bg2);
  d.image=safeImg(d.image);d.rotation=clampNum(d.rotation,-360,360,0);
  d.filter=['none','warm','cool','vivid','mono'].includes(d.filter)?d.filter:'none';
  d.adjust=Object.assign({},def.adjust||{brightness:100,contrast:100,saturation:100,blur:0,grayscale:0},
   (d.adjust&&typeof d.adjust==='object')?d.adjust:{});
  d.adjust.brightness=clampNum(d.adjust.brightness,0,200,100);
  d.adjust.contrast=clampNum(d.adjust.contrast,0,200,100);
  d.adjust.saturation=clampNum(d.adjust.saturation,0,200,100);
  d.adjust.blur=clampNum(d.adjust.blur,0,12,0);
  d.adjust.grayscale=clampNum(d.adjust.grayscale,0,100,0);
  d.elements=(Array.isArray(d.elements)?d.elements:[]).slice(0,200).filter(e=>e&&typeof e==='object')
   .map(e=>({id:str(e.id,80)||uid(),kind:e.kind==='shape'?'shape':'text',text:str(e.text,1000),
    x:clampNum(e.x,-20,100,10),y:clampNum(e.y,-20,100,10),w:clampNum(e.w,2,100,50),h:clampNum(e.h,2,100,16),
    color:safeColor(e.color,'#ffffff'),size:clampNum(e.size,8,160,42),opacity:clampNum(e.opacity,0,1,1)}))}
 else if(p.type==='video'){d.scenes=(Array.isArray(d.scenes)&&d.scenes.length?d.scenes:def.scenes).slice(0,100)
  .filter(s=>s&&typeof s==='object').map(s=>({id:str(s.id,80)||uid(),headline:str(s.headline,300),
   text:str(s.text,2000),bg:safeColor(s.bg,'#312e81'),bg2:safeColor(s.bg2,'#a855f7'),
   duration:clampNum(s.duration,1,15,3)}))}
 return p;
}
state.projects.forEach(normalizeProject);
/* Regra da Amanda: rascunho só nasce na primeira alteração real.
   Limpa vazios antigos identificáveis (padrões intactos), sem apagar conteúdo. */
function lxStrip(html){return String(html||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}
function lxIsEmptyProject(p){
 /* Explicitamente salvo (Salvar rascunho/finalizar/duplicar) ou concluído:
    mesmo em branco, sobrevive ao recarregar — nunca é lixo automático. */
 if(p._explicitSaved||p.status==='done')return false;
 const untitled=/^(Documento sem título|Untitled document|Documento sin título|Planilha sem título|Untitled spreadsheet|Hoja sin título|Apresentação sem título|Untitled presentation|Presentación sin título|Nota sem título|Untitled note|Lista de tarefas|Task list|Formulário sem título|E-mail sem título|Banco de dados|Design sem título|Vídeo sem título|Foto sem título)$/.test(p.title||'');
 if(!untitled)return false;
 const d=p.data||{};
 switch(p.type){
  case 'doc':{const t=lxStrip(p.docHtml);return !t||t===(p.title||'').trim();}
  case 'sheet':{const data=(p.sheet&&p.sheet.data)||{};
   const vals=Object.values(data).map(String);
   return vals.every(v=>['Item','Quantidade','Preço','Total','Exemplo','2','49.5','=B2*C2',''].includes(v));}
  case 'slides':{const t=lxStrip((p.slides||[]).join(' '));return !t||t===(p.title||'').trim();}
  case 'notes':return !String(d.body||'').trim();
  case 'tasks':return !(d.items||[]).some(i=>String(i.text||'').trim());
  case 'form':return !String(d.description||'').trim()&&!(d.responses||[]).length;
  case 'email':return !String(d.to||'').trim()&&!String(d.body||'').trim();
  case 'database':return JSON.stringify(d.rows||[])===JSON.stringify([['Exemplo','Lunexia','Ativo']])||!(d.rows||[]).length;
  case 'design':case 'photo':return !d.image&&(d.elements||[]).every(e=>!String(e.text||'').trim()||String(e.text).trim()===(p.title||'').trim()||String(e.text).trim()==='🌙');
  case 'video':return (d.scenes||[]).every(sc=>!String(sc.text||'').trim()&&(!String(sc.headline||'').trim()||String(sc.headline).trim()===(p.title||'').trim()||String(sc.headline).trim()==='Lunexia 🌙'));
  default:return false;
 }
}
state.projects=state.projects.filter(p=>!lxIsEmptyProject(p));
if(!state.projects.some(p=>p.id===state.activeId))state.activeId=state.projects[0]?.id||null;
persist();

const origCreate=createProject,origEnsure=ensureActive,origShow=showView,origRenderAll=renderAll,origRenderProjects=renderProjects,origOpen=openProject,origApplyLang=applyLang,origLuniaCreate=luniaCreate,origPersist=persist,origActive=active;
/* Projeto efêmero: abrir editor/modelo vazio NÃO cria rascunho.
   Só materializa (entra em projetos/recents/Rascunhos) na 1ª alteração real,
   detectada por comparação com a foto inicial em todo persist()/touch().
   Conteúdo vindo de modelo/Lunia já nasce real. */
let lxEphemeral=null;const lxEphemerals=new Map();
const lxSnap=new WeakMap();
/* Comparável: navegação/zoom/busca não são edição da pessoa. */
function lxComparable(p){
 try{const c=JSON.parse(JSON.stringify(p));
  delete c.updated;delete c._ephemeral;delete c._filled;delete c._explicitSaved;delete c.slideIndex;
  if(c.workbook){delete c.workbook.active;delete c.workbook.history;delete c.workbook.changes}
  if(c.docSettings){delete c.docSettings.zoom;delete c.docSettings.viewMode}
  if(c.data&&typeof c.data==='object')delete c.data.query;
  return JSON.stringify(c);
 }catch(e){return ''}
}
function lxSnapshot(p){try{lxSnap.set(p,lxComparable(p))}catch(e){}}
function lxDirty(p){
 if(!p||!p._ephemeral)return false;
 if(!lxSnap.has(p))return !!p._filled;
 return lxComparable(p)!==lxSnap.get(p);
}
/* Novo em branco e intocado: não está sujo, não pede modal ao sair. */
function lxUntouched(p){return !!(p&&p._ephemeral&&!p._filled&&!lxDirty(p))}
function lxMaterialize(specific,force){
 const p=specific&&specific._ephemeral?specific:lxEphemeral;
 if(!p||(!force&&!lxDirty(p)))return false;
 delete p._ephemeral;delete p._filled;p.updated=now();
 if(!state.projects.some(x=>x.id===p.id))state.projects.unshift(p);
 state.activeId=p.id;lxEphemerals.delete(p.id);
 if(lxEphemeral===p)lxEphemeral=null;
 return true;
}
active=function(){return origActive()||lxEphemerals.get(state.activeId)||lxEphemeral};
/* Só materializa o efêmero explicitamente salvo, identificado pelo id.
   Duplicar outro projeto nunca materializa/salva o original não salvo. */
persist=function(){
 if(window.__lxExplicitSave){
  const id=window.__lxExplicitSaveId;
  const target=id?lxEphemerals.get(id):lxEphemeral;
  if(target&&(!id||target.id===id))lxMaterialize(target,true);
 }
 origPersist();
};
/* Persistência explícita de campos (renomear/concluir fora do editor):
   o guardião grava só esses campos, sem adotar edição não salva. */
function lxPersistFields(id,fields){
 window.__lxExplicitFields={id:id,fields:fields};
 try{persist()}finally{window.__lxExplicitFields=null}
}
createProject=function(type,title,content){
 if(content){ /* modelo/Lunia preenchido: abre pronto, mas rascunho só
    salva quando a pessoa clicar em Salvar rascunho (regra 2026-12-20) */
  let p;
  if(['doc','sheet','slides'].includes(type)){
   p={id:uid(),type,title:title||t()[type==='doc'?'untitledDoc':type==='sheet'?'untitledSheet':'untitledSlides'],
    created:now(),updated:now(),status:'draft',
    docHtml:'<h1>'+esc(title||t().untitledDoc)+'</h1><p></p>',sheet:blankSheet(),
    slides:['<h1>'+esc(title||t().untitledSlides)+'</h1><p></p>'],slideIndex:0};
   Object.assign(p,content);
  }else{
   p={id:uid(),type,title:title||tr('untitled')[type]||typeName(type),created:now(),updated:now(),status:'draft',data:defaultData(type,title)};
   if(content.data)p.data=Object.assign(p.data,content.data);
   Object.keys(content).filter(k=>k!=='data').forEach(k=>p[k]=content[k]);
  }
  normalizeProject(p);p._ephemeral=true;p._filled=true;lxEphemeral=p;lxEphemerals.set(p.id,p);state.activeId=p.id;
  lxSnapshot(p);renderAll();return p;
 }
 /* vazio: efêmero, fora de projetos/recents/Rascunhos */
 let p;
 if(['doc','sheet','slides'].includes(type)){
  p={id:uid(),type,title:title||t()[type==='doc'?'untitledDoc':type==='sheet'?'untitledSheet':'untitledSlides'],
   created:now(),updated:now(),status:'draft',
   docHtml:'<h1>'+esc(title||t().untitledDoc)+'</h1><p></p>',sheet:blankSheet(),
   slides:['<h1>'+esc(title||t().untitledSlides)+'</h1><p></p>'],slideIndex:0};
 }else{
  p={id:uid(),type,title:title||tr('untitled')[type]||typeName(type),created:now(),updated:now(),
   status:'draft',data:defaultData(type,title)};
 }
 normalizeProject(p);p._ephemeral=true;lxEphemeral=p;lxEphemerals.set(p.id,p);state.activeId=p.id;
 lxSnapshot(p);renderAll();return p;
};
ensureActive=function(type){
 let p=active();
 if(p&&p.type===type)return normalizeProject(p);
 const existing=state.projects.find(x=>x.type===type)||
  Array.from(lxEphemerals.values()).find(x=>x.type===type);
 if(existing){state.activeId=existing.id;return normalizeProject(existing)}
 return createProject(type);
};
window.LunexiaDrafts={isEmpty:lxIsEmptyProject,ephemeral:()=>lxEphemeral,materialize:lxMaterialize,
 isUntouched:lxUntouched,isDirtyEphemeral:lxDirty,comparable:lxComparable,snapshot:lxSnapshot,
 clearEphemeral:function(id){lxEphemerals.delete(id);if(lxEphemeral&&lxEphemeral.id===id)lxEphemeral=null},
 byId:function(id){return lxEphemerals.get(id)||null}};
function touch(p){p.updated=now();persist();const el=document.querySelector('#suiteSaved');if(el)el.textContent=tr('autosaved');renderCounts()}
function renderCounts(){
 const pc=document.querySelector('#countProjects');if(pc)pc.textContent=state.projects.length;
 const dc=document.querySelector('#countDocs');if(dc)dc.textContent=state.projects.filter(p=>p.type==='doc').length;
 const last=state.projects[0],lt=document.querySelector('#lastType');if(lt)lt.innerHTML=last?iconHtml(last.type,'small'):'—';
}
window.suiteOpenModule=function(type){
 const existing=state.projects.find(x=>x.type===type);
 if(existing)return suiteOpen(existing.id);
 return suiteNew(type);
};
/* Trocar de projeto com edição não salva pergunta antes (Salvar/Sair/
   Continuar). Sem guardião carregado, o filtro de persistência do
   guardião continua impedindo vazamento quando ele está presente. */
function lxGuardSwitch(next){
 const g=window.LunexiaDraftGuard;
 if(g&&!window.__lxSwitchBypass&&typeof g.isDirty==='function'&&g.isDirty()&&typeof g.askLeave==='function'){
  g.askLeave(function(){window.__lxSwitchBypass=true;try{next()}finally{window.__lxSwitchBypass=false}});
  return true;
 }
 return false;
}
window.suiteNew=function(type){
 if(lxGuardSwitch(function(){window.suiteNew(type)}))return;
 if(type==='doc')return newDoc();if(type==='sheet')return newSheet();if(type==='slides')return newSlide();
 createProject(type);showView('studio');renderStudio();
};
window.suiteOpen=function(id){
 if(id!==state.activeId&&lxGuardSwitch(function(){window.suiteOpen(id)}))return;
 state.activeId=id;persist();const p=active();if(!p)return;normalizeProject(p);
 window.__lxNavBypass=true;
 try{showView(p.type==='doc'?'docs':p.type==='sheet'?'sheets':p.type==='slides'?'slides':'studio')}
 finally{window.__lxNavBypass=false}
 renderAll();
};
openProject=window.suiteOpen;
window.suiteDuplicate=function(id){const p=state.projects.find(x=>x.id===id)||(window.LunexiaDrafts&&window.LunexiaDrafts.byId(id));if(!p)return;
 const c=JSON.parse(JSON.stringify(p));delete c._ephemeral;delete c._filled;
 c.id=uid();c.title+=' (cópia)';c.status='draft';c._explicitSaved=true;c.created=c.updated=now();
 state.projects.unshift(c);
 /* Explícito é SÓ a cópia (pelo id): o original, mesmo com edição não
    salva na memória, continua não salvo no armazenamento. */
 window.__lxExplicitSaveId=c.id;
 try{persist()}finally{window.__lxExplicitSaveId=null}
 renderAll();
 if(typeof showToast==='function')showToast('🌙 Cópia salva em Rascunhos')};
duplicateProject=window.suiteDuplicate;
window.suiteDelete=function(id){
 const wasActive=state.activeId===id;
 state.projects=state.projects.filter(x=>x.id!==id);
 if(window.LunexiaDrafts&&window.LunexiaDrafts.clearEphemeral)window.LunexiaDrafts.clearEphemeral(id);
 if(wasActive)state.activeId=state.projects[0]?.id||null;
 persist();renderAll();
 if(typeof showToast==='function')showToast('🌙 Excluído');
 if(document.querySelector('#studio')?.classList.contains('active')){
  window.__lxNavBypass=true;showView('drafts');window.__lxNavBypass=false;}
};
deleteProject=window.suiteDelete;
window.suiteToggleStatus=function(id){
 const p=state.projects.find(x=>x.id===id)||(window.LunexiaDrafts&&window.LunexiaDrafts.byId(id));if(!p)return;
 const markingDone=p.status!=='done';
 const g=window.LunexiaDraftGuard;
 const inEditor=g&&typeof g.inEditor==='function'&&g.inEditor();
 if(state.activeId===id&&inEditor&&g){
  /* No editor, concluir FINALIZA (done -> Projetos); salvar rascunho
     aqui sobrescreveria done para draft. Reabrir volta a rascunho. */
  if(markingDone)g.finalize();else g.saveDraft();
 }else{
  /* Fora do editor (cartão em Rascunhos/Projetos): grava só o status,
     sem sincronizar editor antigo nem adotar edição não salva. */
  p.status=markingDone?'done':'draft';p._explicitSaved=true;p.updated=now();
  if(!state.projects.some(x=>x.id===p.id))state.projects.unshift(p);
  delete p._ephemeral;delete p._filled;
  if(window.LunexiaDrafts&&window.LunexiaDrafts.clearEphemeral)window.LunexiaDrafts.clearEphemeral(p.id);
  lxPersistFields(p.id,['status','_explicitSaved','updated']);
  renderAll();
 }
 if(document.querySelector('#studio')?.classList.contains('active'))renderStudio();
 if(typeof showToast==='function')showToast(p.status==='done'?'🌙 Marcado como concluído — em Projetos':'🌙 Reaberto como rascunho')};
window.suiteRename=function(id){const p=state.projects.find(x=>x.id===id)||(window.LunexiaDrafts&&window.LunexiaDrafts.byId(id));if(!p)return;const v=prompt(tr('rename'),p.title);if(v!==null&&v.trim()){p.title=v.trim();p.updated=now();lxPersistFields(p.id,['title','updated']);renderAll();if(document.querySelector('#studio')?.classList.contains('active'))renderStudio()}};
function projectCard(p,fromDrafts){
 const m=MODULES[p.type];
 return `<article class="project-card" style="--c1:${m.c1};--c2:${m.c2}">${iconHtml(p.type)}<h3>${esc(p.title)}</h3><div class="muted">${esc(typeName(p.type))} · ${new Date(p.updated).toLocaleString(lang==='pt'?'pt-BR':lang)}</div><div style="margin-top:10px"><span class="badge ${p.status==='done'?'done':''}">${p.status==='done'?tr('done'):tr('draft')}</span></div><div class="project-actions"><button class="small-btn" onclick="suiteOpen('${p.id}')">${fromDrafts?tr('continue'):t().open}</button><button class="ghost-btn" onclick="suiteRename('${p.id}')">${tr('rename')}</button><button class="ghost-btn" onclick="suiteDuplicate('${p.id}')">${t().duplicate}</button><button class="ghost-btn" onclick="suiteToggleStatus('${p.id}')">${p.status==='done'?tr('reopen'):tr('markDone')}</button><button class="danger-btn" onclick="suiteDelete('${p.id}')">${t().del}</button></div></article>`;
}
renderProjects=function(){const g=document.querySelector('#projectGrid');if(!g)return;const done=state.projects.map(normalizeProject).filter(p=>p.status==='done');g.innerHTML=done.length?done.map(p=>projectCard(p,false)).join(''):`<div class="empty-box">${t().emptyProjects}</div>`};
function renderDrafts(){
 const g=document.querySelector('#draftGrid');if(!g)return;
 const q=(document.querySelector('#draftSearch')?.value||'').toLowerCase();
 const filter=document.querySelector('#draftFilter')?.value||'draft';
 let list=state.projects.map(normalizeProject).filter(p=>
  (filter==='all'||(filter==='done'?p.status==='done':p.status!=='done'))&&
  (!q||p.title.toLowerCase().includes(q)||typeName(p.type).toLowerCase().includes(q)));
 list.sort((a,b)=>b.updated-a.updated);
 g.innerHTML=list.length?list.map(p=>projectCard(p,true)).join(''):`<div class="empty-box">${tr('noDrafts')}</div>`;
}
showView=function(name){origShow(name);if(name==='drafts')renderDrafts();if(name==='studio')renderStudio();if(name==='projects')renderProjects();window.scrollTo(0,0);var sb=document.querySelector('#sidebar');if(sb&&window.innerWidth<=900){sb.classList.remove('open');document.querySelector('#mobileBackdrop')?.classList.remove('show')}};
renderAll=function(){origRenderAll();renderCounts();renderProjects();renderDrafts();renderSuiteHome();const st=document.querySelector('#studio');if(st&&st.classList.contains('active')&&active()&&!['doc','sheet','slides'].includes(active().type)&&!renderAll._busy){/* não re-renderizar editor em edição para não perder foco */}};

/* ---------- DOM: navegação, home, rascunhos, estúdio ---------- */
function injectDom(){
 const nav=document.querySelector('.nav');
 if(nav&&!nav.querySelector('[data-view="drafts"]')){
  const drafts=document.createElement('button');drafts.className='nav-btn';drafts.dataset.view='drafts';drafts.innerHTML='<span>'+(window.LunexiaIcons?window.LunexiaIcons.svg('drafts','small'):'')+'</span><span id="draftNavLabel"></span>';
  drafts.onclick=()=>showView('drafts');nav.insertBefore(drafts,nav.querySelector('[data-view="projects"]'));
 }
 /* A lista “Suíte Lunexia” não fica mais solta na lateral: os módulos
    vivem no tópico Suíte Lunexia da Guia Rápida (home.js). Remove
    qualquer resíduo de versões em cache. */
 document.querySelectorAll('#suiteNav,#suiteNavTitle').forEach(el=>el.remove());
 const home=document.querySelector('#home');
 if(home&&!document.querySelector('#suiteSection')){
  const sec=document.createElement('section');sec.id='suiteSection';
  sec.innerHTML='<div class="section-header"><div><h2 id="suiteTitle"></h2><div class="muted" id="suiteSub"></div></div></div><div class="suite-grid" id="suiteGrid"></div>';
  home.appendChild(sec);
 }
 const main=document.querySelector('.main');
 if(main&&!document.querySelector('#drafts')){
  const d=document.createElement('section');d.id='drafts';d.className='view';
  d.innerHTML=`<div class="section-header"><h2 id="draftTitle"></h2></div><div class="draft-tools"><input class="suite-input" id="draftSearch" type="search"><select class="suite-select" id="draftFilter"><option value="draft"></option><option value="all"></option><option value="done"></option></select></div><div class="project-grid" id="draftGrid" style="margin-top:16px"></div>`;
  main.insertBefore(d,document.querySelector('#settings'));
  d.querySelector('#draftSearch').addEventListener('input',renderDrafts);
  d.querySelector('#draftFilter').addEventListener('change',function(){renderDrafts();
   const n=document.querySelectorAll('#draftGrid .project-card').length;
   if(typeof showToast==='function')showToast('🌙 '+n+(n===1?' item':' itens')+' neste filtro')});
 }
 if(main&&!document.querySelector('#studio')){
  const s=document.createElement('section');s.id='studio';s.className='view';s.innerHTML='<div id="studioBody"></div>';
  main.insertBefore(s,document.querySelector('#settings'));
 }
}
function renderSuiteHome(){
 injectDom();
 const title=document.querySelector('#suiteTitle');if(!title)return;
 title.textContent=tr('suite');document.querySelector('#suiteSub').textContent=tr('suiteSub');
 const draftLabel=document.querySelector('#draftNavLabel');if(draftLabel)draftLabel.textContent=tr('drafts');
 document.querySelector('#draftTitle').textContent='🌙 '+tr('drafts');
 const ds=document.querySelector('#draftSearch');ds.placeholder=tr('search');
 const opts=document.querySelectorAll('#draftFilter option');opts[0].textContent=tr('onlyDrafts');opts[1].textContent=tr('all');opts[2].textContent=tr('onlyDone');
 document.querySelector('#suiteGrid').innerHTML=Object.keys(MODULES).map(type=>{const m=MODULES[type];return `<button type="button" class="suite-card" style="--c1:${m.c1};--c2:${m.c2}" onclick="suiteNew('${type}')"><span class="orbit"></span>${iconHtml(type,'large')}<h3>${esc(typeName(type))}</h3><p>${esc(tr('descs')[type])}</p></button>`}).join('');
}
function studioHead(p){
 return `<div class="studio-head">${iconHtml(p.type,'large')}<input class="title-input" id="suiteTitleInput" value="${esc(p.title)}" aria-label="${tr('title')}"><span class="badge ${p.status==='done'?'done':''}">${p.status==='done'?tr('done'):tr('draft')}</span><span class="muted-small" id="suiteSaved">${tr('autosaved')}</span><div class="studio-actions"><button class="ghost-btn" onclick="suiteNew('${p.type}')">${tr('newItem')}</button><button class="ghost-btn" onclick="suiteDuplicate('${p.id}')">${t().duplicate}</button><button class="ghost-btn" onclick="suiteToggleStatus('${p.id}')">${p.status==='done'?tr('reopen'):tr('markDone')}</button><button class="primary-btn" onclick="suiteExport()">${tr('export')}</button><button class="danger-btn" onclick="suiteDelete('${p.id}')">${t().del}</button></div></div>`;
}
function bindHead(p){
 const input=document.querySelector('#suiteTitleInput');
 input.addEventListener('input',()=>{p.title=input.value;touch(p)});
}
function field(label,inner,full){return `<div class="suite-field ${full?'full':''}"><label>${label}</label>${inner}</div>`}
function renderStudio(){
 injectDom();const p=active();const body=document.querySelector('#studioBody');if(!body)return;
 if(!p||['doc','sheet','slides'].includes(p.type)){body.innerHTML=`<div class="empty-box">${tr('noDrafts')}</div>`;return}
 normalizeProject(p);
 const renderers={notes:renderNotes,tasks:renderTasks,form:renderForm,email:renderEmail,database:renderDatabase,design:renderCanvasStudio,photo:renderCanvasStudio,video:renderVideo};
 body.innerHTML=studioHead(p)+(renderers[p.type]?renderers[p.type](p):'');
 bindHead(p);bindStudio(p);
}
function bindStudio(p){
 const body=document.querySelector('#studioBody');
 body.querySelectorAll('[data-bind]').forEach(el=>{
  const path=el.dataset.bind.split('.');
  el.addEventListener(el.type==='checkbox'?'change':'input',()=>{
   let o=p.data;for(let i=0;i<path.length-1;i++)o=o[path[i]];
   o[path[path.length-1]]=el.type==='checkbox'?el.checked:(el.type==='number'||el.type==='range'?Number(el.value):el.value);
   touch(p);
   if(el.dataset.rerender)renderStudio();
   if(p.type==='photo'||p.type==='design')applyCanvasStyle(p);
   if(p.type==='video')drawVideoFrame(p,0,0);
  });
 });
 const binders={notes:bindNotes,tasks:bindTasks,form:bindForm,email:bindEmail,database:bindDatabase,design:bindCanvasStudio,photo:bindCanvasStudio,video:bindVideo};
 if(binders[p.type])binders[p.type](p);
}
/* Notas */
function renderNotes(p){const d=p.data;return `<div class="suite-panel"><div class="suite-form-grid">${field(tr('body'),`<textarea class="suite-textarea" data-bind="body" placeholder="🌙">${esc(d.body)}</textarea>`,true)}${field(tr('tags'),`<input class="suite-input" data-bind="tags" value="${esc(d.tags)}">`)}${field(tr('color'),`<input class="color-input" type="color" data-bind="color" value="${esc(d.color)}">`)}</div></div>`}
function bindNotes(){}
/* Tarefas */
function renderTasks(p){
 const items=p.data.items||[],done=items.filter(i=>i.done).length,pct=items.length?Math.round(done/items.length*100):0;
 return `<div class="suite-panel"><div class="suite-row"><strong>${tr('progress')}: ${done}/${items.length} (${pct}%)</strong></div><div class="progress" style="margin:12px 0"><span style="width:${pct}%"></span></div><div class="suite-row"><input class="suite-input grow" id="newTaskText" placeholder="${tr('task')}"><select class="suite-select" id="newTaskPriority"><option value="low">${tr('low')}</option><option value="normal" selected>${tr('normal')}</option><option value="high">${tr('high')}</option></select><input class="suite-input" type="date" id="newTaskDue" aria-label="${tr('due')}"><button class="primary-btn" id="addTaskBtn">${tr('add')}</button></div><div class="item-list">${items.map((i,idx)=>`<div class="item-row"><input type="checkbox" data-task-done="${idx}" ${i.done?'checked':''} aria-label="${esc(i.text)}"><input class="suite-input grow ${i.done?'done-text':''}" data-task-text="${idx}" value="${esc(i.text)}"><select class="suite-select" data-task-priority="${idx}">${['low','normal','high'].map(v=>`<option value="${v}" ${i.priority===v?'selected':''}>${tr(v)}</option>`).join('')}</select><input class="suite-input" type="date" data-task-due="${idx}" value="${esc(i.due||'')}" aria-label="${tr('due')}"><button class="danger-btn" data-task-del="${idx}">${tr('remove')}</button></div>`).join('')}</div></div>`;
}
function bindTasks(p){
 const add=()=>{const inp=document.querySelector('#newTaskText');const v=inp.value.trim();
  if(!v){inp.focus();if(typeof showToast==='function')showToast('🌙 Escreva a tarefa para adicionar');return}p.data.items.push({id:uid(),text:v,done:false,priority:document.querySelector('#newTaskPriority').value,due:document.querySelector('#newTaskDue').value});touch(p);renderStudio()};
 document.querySelector('#addTaskBtn').onclick=add;
 document.querySelector('#newTaskText').addEventListener('keydown',e=>{if(e.key==='Enter')add()});
 document.querySelectorAll('[data-task-done]').forEach(el=>el.onchange=()=>{p.data.items[+el.dataset.taskDone].done=el.checked;touch(p);renderStudio()});
 document.querySelectorAll('[data-task-text]').forEach(el=>el.oninput=()=>{p.data.items[+el.dataset.taskText].text=el.value;touch(p)});
 document.querySelectorAll('[data-task-priority]').forEach(el=>el.onchange=()=>{p.data.items[+el.dataset.taskPriority].priority=el.value;touch(p)});
 document.querySelectorAll('[data-task-due]').forEach(el=>el.onchange=()=>{p.data.items[+el.dataset.taskDue].due=el.value;touch(p)});
 document.querySelectorAll('[data-task-del]').forEach(el=>el.onclick=()=>{p.data.items.splice(+el.dataset.taskDel,1);touch(p);renderStudio()});
}
/* Formulários */
function renderForm(p){
 const d=p.data;
 const fields=d.fields.map((f,i)=>`<div class="item-row"><input class="suite-input grow" data-field-label="${i}" value="${esc(f.label)}" aria-label="${tr('fieldLabel')}"><select class="suite-select" data-field-type="${i}">${['text','email','number','choice','long'].map(v=>`<option value="${v}" ${f.type===v?'selected':''}>${tr(v==='email'?'emailType':v==='long'?'longText':v)}</option>`).join('')}</select>${f.type==='choice'?`<input class="suite-input" data-field-options="${i}" value="${esc(f.options||'')}" placeholder="A, B, C">`:''}<label class="suite-row"><input type="checkbox" data-field-required="${i}" ${f.required?'checked':''}> ${tr('required')}</label><button class="danger-btn" data-field-del="${i}">${tr('remove')}</button></div>`).join('');
 const preview=d.fields.map((f,i)=>{
  let input;
  if(f.type==='choice')input=`<select class="suite-select" name="resp${i}">${String(f.options||'').split(',').map(o=>`<option>${esc(o.trim())}</option>`).join('')}</select>`;
  else if(f.type==='long')input=`<textarea class="suite-textarea" style="min-height:90px" name="resp${i}" ${f.required?'required':''}></textarea>`;
  else input=`<input class="suite-input" type="${f.type==='email'?'email':f.type==='number'?'number':'text'}" name="resp${i}" ${f.required?'required':''}>`;
  return field(esc(f.label)+(f.required?' *':''),input,true);
 }).join('');
 const responses=d.responses.length?d.responses.map((r,i)=>`<div class="response-card"><strong>#${i+1} · ${new Date(r.at).toLocaleString(lang==='pt'?'pt-BR':lang)}</strong>${Object.entries(r.values).map(([k,v])=>`<div><span class="muted">${esc(k)}:</span> ${esc(v)}</div>`).join('')}<button class="danger-btn" data-response-del="${i}" style="margin-top:8px">${tr('remove')}</button></div>`).join(''):`<div class="empty-box">${tr('noResponses')}</div>`;
 return `<div class="suite-panel"><div class="suite-form-grid">${field(tr('body'),`<textarea class="suite-textarea" style="min-height:90px" data-bind="description">${esc(d.description)}</textarea>`,true)}</div><div class="item-list">${fields}</div><button class="primary-btn" id="addFieldBtn" style="margin-top:14px">+ ${tr('fieldLabel')}</button></div><div class="suite-panel"><h3>${tr('preview')}</h3><form id="formPreview"><div class="suite-form-grid">${preview}</div><button class="primary-btn" type="submit" style="margin-top:14px">${tr('submitResponse')}</button></form><h3>${tr('responses')} (${d.responses.length})</h3><div class="item-list">${responses}</div></div>`;
}
function bindForm(p){
 document.querySelector('#addFieldBtn').onclick=()=>{p.data.fields.push({id:uid(),label:tr('fieldLabel'),type:'text',required:false,options:'Sim, Não'});touch(p);renderStudio()};
 document.querySelectorAll('[data-field-label]').forEach(el=>el.oninput=()=>{p.data.fields[+el.dataset.fieldLabel].label=el.value;touch(p)});
 document.querySelectorAll('[data-field-type]').forEach(el=>el.onchange=()=>{p.data.fields[+el.dataset.fieldType].type=el.value;touch(p);renderStudio()});
 document.querySelectorAll('[data-field-options]').forEach(el=>el.oninput=()=>{p.data.fields[+el.dataset.fieldOptions].options=el.value;touch(p)});
 document.querySelectorAll('[data-field-required]').forEach(el=>el.onchange=()=>{p.data.fields[+el.dataset.fieldRequired].required=el.checked;touch(p);renderStudio()});
 document.querySelectorAll('[data-field-del]').forEach(el=>el.onclick=()=>{p.data.fields.splice(+el.dataset.fieldDel,1);touch(p);renderStudio()});
 document.querySelectorAll('[data-response-del]').forEach(el=>el.onclick=()=>{p.data.responses.splice(+el.dataset.responseDel,1);touch(p);renderStudio()});
 document.querySelector('#formPreview').addEventListener('submit',e=>{
  e.preventDefault();const fd=new FormData(e.target),values={};
  p.data.fields.forEach((f,i)=>values[f.label]=String(fd.get('resp'+i)||''));
  p.data.responses.push({at:now(),values});touch(p);renderStudio();showToast(tr('autosaved'));
 });
}
/* E-mail */
const EMAIL_TEMPLATES={
 blank:{pt:'',en:'',es:''},
 intro:{pt:'Olá!\n\nEspero que esteja bem. Escrevo para apresentar…\n\nFico à disposição.\n\nAtenciosamente,',en:'Hello!\n\nI hope you are well. I am writing to introduce…\n\nBest regards,',es:'¡Hola!\n\nEspero que estés bien. Te escribo para presentar…\n\nSaludos,'},
 proposal:{pt:'Olá!\n\nSegue nossa proposta com os próximos passos:\n\n1. \n2. \n3. \n\nPodemos conversar esta semana?\n\nAtenciosamente,',en:'Hello!\n\nHere is our proposal and next steps:\n\n1. \n2. \n3. \n\nCan we talk this week?\n\nBest regards,',es:'¡Hola!\n\nEsta es nuestra propuesta y los próximos pasos:\n\n1. \n2. \n3. \n\n¿Podemos hablar esta semana?\n\nSaludos,'},
 thanks:{pt:'Olá!\n\nMuito obrigado(a) pela parceria e pela confiança.\n\nConte comigo para os próximos passos.\n\nAtenciosamente,',en:'Hello!\n\nThank you very much for the partnership and trust.\n\nCount on me for the next steps.\n\nBest regards,',es:'¡Hola!\n\nMuchas gracias por la colaboración y la confianza.\n\nCuenta conmigo para los próximos pasos.\n\nSaludos,'}
};
function renderEmail(p){const d=p.data;return `<div class="suite-panel"><div class="suite-form-grid">${field(tr('to'),`<input class="suite-input" type="email" data-bind="to" value="${esc(d.to)}" placeholder="nome@empresa.com">`)}${field(tr('template'),`<select class="suite-select" id="emailTemplate"><option value="blank">—</option><option value="intro">Intro</option><option value="proposal">Proposal</option><option value="thanks">Thanks</option></select>`)}${field(tr('subject'),`<input class="suite-input" data-bind="subject" value="${esc(d.subject)}">`,true)}${field(tr('body'),`<textarea class="suite-textarea" data-bind="body">${esc(d.body)}</textarea>`,true)}</div><div class="suite-row" style="margin-top:14px"><button class="primary-btn" id="openMailBtn">${tr('openMail')}</button><span class="muted-small">${tr('emailNote')}</span></div></div>`}
function bindEmail(p){
 document.querySelector('#emailTemplate').onchange=e=>{const v=EMAIL_TEMPLATES[e.target.value]?.[lang];if(v){p.data.body=v;p.data.template=e.target.value;touch(p);renderStudio()}};
 document.querySelector('#openMailBtn').onclick=()=>{location.href='mailto:'+encodeURIComponent(p.data.to||'')+'?subject='+encodeURIComponent(p.data.subject||'')+'&body='+encodeURIComponent(p.data.body||'')};
}
/* Banco de dados */
function renderDatabase(p){
 const d=p.data,q=(d.query||'').toLowerCase();
 const rows=d.rows.map((r,i)=>({r,i})).filter(({r})=>!q||r.join(' ').toLowerCase().includes(q));
 return `<div class="suite-panel"><div class="suite-row"><input class="suite-input grow" id="dbSearch" type="search" placeholder="${tr('searchDb')}" value="${esc(d.query||'')}"><button class="ghost-btn" id="dbAddCol">${tr('addColumn')}</button><button class="primary-btn" id="dbAddRow">${tr('addRow')}</button></div><div class="db-wrap"><table class="db"><thead><tr>${d.columns.map((c,i)=>`<th><input data-db-col="${i}" value="${esc(c)}" aria-label="${tr('column')} ${i+1}"></th>`).join('')}<th></th></tr></thead><tbody>${rows.map(({r,i})=>`<tr>${d.columns.map((c,j)=>`<td><input data-db-cell="${i}:${j}" value="${esc(r[j]||'')}"></td>`).join('')}<td><button class="danger-btn" data-db-del="${i}">${tr('remove')}</button></td></tr>`).join('')}</tbody></table></div></div>`;
}
function bindDatabase(p){
 document.querySelector('#dbSearch').oninput=e=>{p.data.query=e.target.value;touch(p);const pos=e.target.selectionStart;renderStudio();const s=document.querySelector('#dbSearch');s.focus();s.setSelectionRange(pos,pos)};
 document.querySelector('#dbAddCol').onclick=()=>{p.data.columns.push(tr('column')+' '+(p.data.columns.length+1));p.data.rows.forEach(r=>r.push(''));touch(p);renderStudio()};
 document.querySelector('#dbAddRow').onclick=()=>{p.data.rows.push(p.data.columns.map(()=>''));touch(p);renderStudio()};
 document.querySelectorAll('[data-db-col]').forEach(el=>el.oninput=()=>{p.data.columns[+el.dataset.dbCol]=el.value;touch(p)});
 document.querySelectorAll('[data-db-cell]').forEach(el=>el.oninput=()=>{const[i,j]=el.dataset.dbCell.split(':').map(Number);p.data.rows[i][j]=el.value;touch(p)});
 document.querySelectorAll('[data-db-del]').forEach(el=>el.onclick=()=>{p.data.rows.splice(+el.dataset.dbDel,1);touch(p);renderStudio()});
}

/* Design + Fotos (canvas editável) */
let selectedElId=null;
function filterCss(d){
 if(!d.adjust)return'';
 let f=`brightness(${clampNum(d.adjust.brightness,0,200,100)}%) contrast(${clampNum(d.adjust.contrast,0,200,100)}%) saturate(${clampNum(d.adjust.saturation,0,200,100)}%) blur(${clampNum(d.adjust.blur,0,12,0)}px) grayscale(${clampNum(d.adjust.grayscale,0,100,0)}%)`;
 if(d.filter==='warm')f+=' sepia(35%) hue-rotate(-10deg)';
 if(d.filter==='cool')f+=' hue-rotate(18deg) saturate(90%)';
 if(d.filter==='vivid')f+=' saturate(145%) contrast(108%)';
 if(d.filter==='mono')f+=' grayscale(100%) contrast(110%)';
 return f;
}
function renderCanvasStudio(p){
 const d=p.data,isPhoto=p.type==='photo';
 const sel=d.elements.find(e=>e.id===selectedElId)||d.elements[0];
 if(sel)selectedElId=sel.id;
 const els=d.elements.map(e=>`<div class="canvas-el ${e.kind==='shape'?'shape':''} ${e.id===selectedElId?'selected':''}" data-el="${e.id}" tabindex="0" role="button" aria-label="${esc(e.text||e.kind)}" style="left:${e.x}%;top:${e.y}%;width:${e.w}%;height:${e.h}%;color:${esc(e.color)};font-size:${e.size}px;opacity:${e.opacity};${e.kind==='shape'?`background:linear-gradient(135deg,${esc(e.color)},#a855f7)`:''}">${esc(e.text||'')}</div>`).join('');
 const adjust=isPhoto?['brightness','contrast','saturation','blur','grayscale'].map(k=>`<div class="range-row"><label>${tr(k)}</label><input type="range" min="0" max="${k==='blur'?12:200}" value="${d.adjust[k]}" data-bind="adjust.${k}"><span>${d.adjust[k]}</span></div>`).join(''):'';
 return `<div class="suite-panel">
  <div class="suite-row" style="margin-bottom:14px">
   ${isPhoto?`<label class="primary-btn" style="cursor:pointer">${tr('uploadPhoto')}<input id="photoUpload" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp" class="sr-only"></label><button class="ghost-btn" id="rotatePhoto">${tr('rotate')}</button>`:''}
   <button class="ghost-btn" id="canvasAddText">T ${tr('addText')}</button><button class="ghost-btn" id="canvasAddShape">⬡ ${tr('addShape')}</button><button class="danger-btn" id="canvasRemove">${tr('removeSelected')}</button>
   <select class="suite-select" data-bind="format" data-rerender="1" aria-label="${tr('format')}"><option value="landscape" ${d.format==='landscape'?'selected':''}>${tr('landscape')}</option><option value="square" ${d.format==='square'?'selected':''}>${tr('square')}</option><option value="portrait" ${d.format==='portrait'?'selected':''}>${tr('portrait')}</option></select>
   <label class="muted-small">${tr('bg')} <input class="color-input" type="color" data-bind="bg" value="${esc(d.bg)}"></label>
   <label class="muted-small">2 <input class="color-input" type="color" data-bind="bg2" value="${esc(d.bg2)}"></label>
   ${isPhoto?`<select class="suite-select" data-bind="filter" data-rerender="1" aria-label="${tr('filter')}">${['none','warm','cool','vivid','mono'].map(v=>`<option value="${v}" ${d.filter===v?'selected':''}>${tr(v)}</option>`).join('')}</select>`:''}
   <button class="primary-btn" id="canvasExport">${tr('exportPng')}</button>
  </div>
  <div class="canvas-stage ${d.format==='portrait'?'portrait':d.format==='square'?'square':''}" id="canvasStage" style="background:linear-gradient(135deg,${esc(d.bg)},${esc(d.bg2)})">
   ${isPhoto&&d.image?`<img class="base-photo" id="basePhoto" src="${esc(safeImg(d.image))}" alt="" style="filter:${filterCss(d)};transform:rotate(${clampNum(d.rotation,-360,360,0)}deg)">`:''}${els}
  </div>
  <p class="muted-small">${isPhoto?tr('photoHint'):tr('designHint')}</p>
  ${adjust}
  ${sel?`<div class="suite-form-grid" style="margin-top:12px">${field(tr('elementText'),`<input class="suite-input" id="elText" value="${esc(sel.text||'')}">`)}${field(tr('color'),`<input class="color-input" type="color" id="elColor" value="${esc(sel.color)}">`)}${field(tr('fontSize'),`<input type="range" min="14" max="110" id="elSize" value="${sel.size}">`)}${field(tr('opacity'),`<input type="range" min="0.1" max="1" step="0.05" id="elOpacity" value="${sel.opacity}">`)}</div>`:''}
 </div>`;
}
function applyCanvasStyle(p){
 const stage=document.querySelector('#canvasStage');if(!stage)return;
 stage.style.background=`linear-gradient(135deg,${p.data.bg},${p.data.bg2})`;
 const img=document.querySelector('#basePhoto');if(img){img.style.filter=filterCss(p.data);img.style.transform=`rotate(${p.data.rotation||0}deg)`}
}
function bindCanvasStudio(p){
 const stage=document.querySelector('#canvasStage');
 stage.querySelectorAll('[data-el]').forEach(el=>{
  const item=p.data.elements.find(e=>e.id===el.dataset.el);
  el.addEventListener('click',e=>{e.stopPropagation();selectedElId=item.id;renderStudio()});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectedElId=item.id;renderStudio()}});
  el.addEventListener('pointerdown',e=>{
   selectedElId=item.id;const rect=stage.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ox=item.x,oy=item.y;
   const move=ev=>{item.x=Math.max(0,Math.min(92,ox+(ev.clientX-sx)/rect.width*100));item.y=Math.max(0,Math.min(92,oy+(ev.clientY-sy)/rect.height*100));el.style.left=item.x+'%';el.style.top=item.y+'%'};
   const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);touch(p);renderStudio()};
   addEventListener('pointermove',move);addEventListener('pointerup',up);
  });
 });
 const sel=()=>p.data.elements.find(e=>e.id===selectedElId);
 const text=document.querySelector('#elText');if(text)text.oninput=()=>{sel().text=text.value;touch(p);const el=stage.querySelector(`[data-el="${selectedElId}"]`);if(el)el.textContent=text.value};
 const color=document.querySelector('#elColor');if(color)color.oninput=()=>{sel().color=color.value;touch(p);renderStudio()};
 const size=document.querySelector('#elSize');if(size)size.oninput=()=>{sel().size=Number(size.value);touch(p);const el=stage.querySelector(`[data-el="${selectedElId}"]`);if(el)el.style.fontSize=size.value+'px'};
 const op=document.querySelector('#elOpacity');if(op)op.oninput=()=>{sel().opacity=Number(op.value);touch(p);const el=stage.querySelector(`[data-el="${selectedElId}"]`);if(el)el.style.opacity=op.value};
 document.querySelector('#canvasAddText').onclick=()=>{const e={id:uid(),kind:'text',text:tr('addText'),x:18,y:42,w:64,h:16,color:'#ffffff',size:46,opacity:1};p.data.elements.push(e);selectedElId=e.id;touch(p);renderStudio()};
 document.querySelector('#canvasAddShape').onclick=()=>{const e={id:uid(),kind:'shape',text:'🌙',x:38,y:38,w:24,h:24,color:'#7c6cff',size:44,opacity:.94};p.data.elements.push(e);selectedElId=e.id;touch(p);renderStudio()};
 document.querySelector('#canvasRemove').onclick=()=>{p.data.elements=p.data.elements.filter(e=>e.id!==selectedElId);selectedElId=p.data.elements[0]?.id||null;touch(p);renderStudio()};
 document.querySelector('#canvasExport').onclick=()=>exportCanvasPng(p);
 const upload=document.querySelector('#photoUpload');
 if(upload)upload.onchange=()=>{
  const file=upload.files[0];if(!file)return;
  if(!/^image\/(png|jpeg|webp|gif|bmp)$/.test(file.type)||file.size>12*1024*1024){
   showToast('Escolha uma imagem PNG, JPG, WebP, GIF ou BMP de até 12 MB.');upload.value='';return;}
  const reader=new FileReader();
  reader.onload=()=>{const img=new Image();img.onload=()=>{
   const scale=Math.min(1,1200/Math.max(img.width,img.height));
   const c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   p.data.image=c.toDataURL('image/jpeg',.84);touch(p);renderStudio();
  };img.src=reader.result};
  reader.readAsDataURL(file);
 };
 const rotate=document.querySelector('#rotatePhoto');if(rotate)rotate.onclick=()=>{p.data.rotation=((p.data.rotation||0)+90)%360;touch(p);renderStudio()};
}
async function exportCanvasPng(p){
 const d=p.data,sizes={landscape:[1600,900],square:[1400,1400],portrait:[1080,1350]},[W,H]=sizes[d.format]||sizes.landscape;
 const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d');
 const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,d.bg);g.addColorStop(1,d.bg2);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(p.type==='photo'&&d.image){
  await new Promise(res=>{const img=new Image();img.onload=()=>{
   ctx.save();ctx.filter=filterCss(d);ctx.translate(W/2,H/2);ctx.rotate((d.rotation||0)*Math.PI/180);
   const scale=Math.max(W/img.width,H/img.height),w=img.width*scale,h=img.height*scale;
   ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();res();
  };img.onerror=res;img.src=d.image});
 }
 for(const e of d.elements){
  const x=e.x/100*W,y=e.y/100*H,w=e.w/100*W,h=e.h/100*H;
  ctx.save();ctx.globalAlpha=e.opacity;
  if(e.kind==='shape'){const gg=ctx.createLinearGradient(x,y,x+w,y+h);gg.addColorStop(0,e.color);gg.addColorStop(1,'#a855f7');ctx.fillStyle=gg;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,36);else ctx.rect(x,y,w,h);ctx.fill()}
  ctx.fillStyle=e.kind==='shape'?'#ffffff':e.color;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font=`800 ${e.size*W/960}px Inter, system-ui, sans-serif`;
  String(e.text||'').split('\n').forEach((line,i,arr)=>ctx.fillText(line,x+w/2,y+h/2+(i-(arr.length-1)/2)*e.size*W/960*1.15,w));
  ctx.restore();
 }
 const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download=(p.title||'lunexia')+'.png';a.click();showToast(tr('exportPng')+' ✓');
}
/* Vídeo */
let videoAnim=null;
function renderVideo(p){
 const scenes=p.data.scenes;
 return `<div class="suite-panel"><canvas class="video-canvas" id="videoCanvas" width="1280" height="720" aria-label="${esc(p.title)}"></canvas>
 <div class="suite-row" style="margin:14px 0"><button class="primary-btn" id="videoPlay">${tr('play')}</button><button class="ghost-btn" id="videoStop">${tr('stop')}</button><button class="primary-btn" id="videoExport">${tr('exportVideo')}</button><span class="muted-small" id="videoStatus">${scenes.length} · ${scenes.reduce((a,s)=>a+Number(s.duration||0),0)}s</span></div>
 <div class="item-list">${scenes.map((s,i)=>`<div class="item-row scene-row"><strong>${tr('scene')} ${i+1}</strong><input class="suite-input grow" data-scene-head="${i}" value="${esc(s.headline)}" aria-label="${tr('headline')}"><textarea class="suite-textarea grow" style="min-height:64px" data-scene-text="${i}" aria-label="${tr('sceneText')}">${esc(s.text)}</textarea><label class="muted-small">${tr('duration')} <input class="suite-input" style="width:84px" type="number" min="1" max="15" step="0.5" data-scene-duration="${i}" value="${s.duration}"></label><input class="color-input" type="color" data-scene-bg="${i}" value="${esc(s.bg)}" aria-label="${tr('bg')}"><input class="color-input" type="color" data-scene-bg2="${i}" value="${esc(s.bg2)}" aria-label="${tr('bg')} 2"><button class="ghost-btn" data-scene-up="${i}">${tr('up')}</button><button class="ghost-btn" data-scene-down="${i}">${tr('down')}</button><button class="ghost-btn" data-scene-dup="${i}">${tr('duplicateScene')}</button><button class="danger-btn" data-scene-del="${i}">${tr('remove')}</button></div>`).join('')}</div>
 <button class="primary-btn" id="videoAddScene" style="margin-top:14px">+ ${tr('addScene')}</button></div>`;
}
function drawVideoFrame(p,sceneIndex,progress){
 const canvas=document.querySelector('#videoCanvas');if(!canvas)return;
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,s=p.data.scenes[Math.min(sceneIndex,p.data.scenes.length-1)]||p.data.scenes[0];if(!s)return;
 const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,s.bg);g.addColorStop(1,s.bg2);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(W*.78,H*.42,300,150,-.35,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.92)';ctx.beginPath();ctx.arc(W*.83,H*.25,72,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=s.bg;ctx.beginPath();ctx.arc(W*.87,H*.21,66,0,Math.PI*2);ctx.fill();
 const ease=1-Math.pow(1-Math.min(1,progress*2.2),3),yOff=(1-ease)*54;
 ctx.globalAlpha=ease;ctx.fillStyle='#fff';ctx.textAlign='center';
 ctx.font='900 76px Inter, system-ui, sans-serif';
 wrapText(ctx,s.headline||'',W/2,H*.42+yOff,W*.78,88,3);
 ctx.font='500 38px Inter, system-ui, sans-serif';ctx.fillStyle='rgba(255,255,255,.88)';
 wrapText(ctx,s.text||'',W/2,H*.66+yOff,W*.72,50,4);
 ctx.globalAlpha=1;ctx.font='800 30px Inter, system-ui, sans-serif';ctx.fillStyle='rgba(255,255,255,.9)';
 ctx.fillText('Lunexia 🌙',W/2,H-52);
 const total=p.data.scenes.reduce((a,x)=>a+Number(x.duration||0),0);
 let elapsed=p.data.scenes.slice(0,sceneIndex).reduce((a,x)=>a+Number(x.duration||0),0)+progress*Number(s.duration||0);
 ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(70,H-28,W-140,7);
 ctx.fillStyle='#fff';ctx.fillRect(70,H-28,(W-140)*Math.min(1,total?elapsed/total:0),7);
}
function wrapText(ctx,text,x,y,maxWidth,lineHeight,maxLines){
 const words=String(text).split(/\s+/).filter(Boolean),lines=[];let line='';
 for(const w of words){const test=line?line+' '+w:w;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=w;if(lines.length===maxLines)break}else line=test}
 if(line&&lines.length<maxLines)lines.push(line);
 lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lineHeight,maxWidth));
}
function playVideo(p,onDone){
 stopVideo();const started=performance.now(),total=p.data.scenes.reduce((a,s)=>a+Number(s.duration||0),0)*1000;
 const frame=t=>{
  let elapsed=t-started;
  if(elapsed>=total){drawVideoFrame(p,p.data.scenes.length-1,1);videoAnim=null;if(onDone)onDone();return}
  let idx=0;while(idx<p.data.scenes.length&&elapsed>p.data.scenes[idx].duration*1000){elapsed-=p.data.scenes[idx].duration*1000;idx++}
  drawVideoFrame(p,idx,elapsed/(p.data.scenes[idx].duration*1000));
  videoAnim=requestAnimationFrame(frame);
 };
 videoAnim=requestAnimationFrame(frame);
}
function stopVideo(){if(videoAnim)cancelAnimationFrame(videoAnim);videoAnim=null}
async function exportVideo(p){
 const canvas=document.querySelector('#videoCanvas'),status=document.querySelector('#videoStatus');
 if(!canvas||typeof MediaRecorder==='undefined'||!canvas.captureStream){showToast(tr('videoUnsupported'));if(status)status.textContent=tr('videoUnsupported');return false}
 const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}});
 if(!mime){showToast(tr('videoUnsupported'));if(status)status.textContent=tr('videoUnsupported');return false}
 if(status)status.textContent=tr('recording');
 const stream=canvas.captureStream(30),rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6000000}),chunks=[];
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 const stopped=new Promise(r=>rec.onstop=r);
 rec.start(200);
 await new Promise(r=>playVideo(p,r));
 rec.stop();await stopped;
 const blob=new Blob(chunks,{type:'video/webm'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download=(p.title||'lunexia-video')+'.webm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 if(status)status.textContent=tr('exportVideo')+' ✓';showToast(tr('exportVideo')+' ✓');return true;
}
function bindVideo(p){
 drawVideoFrame(p,0,.35);
 document.querySelector('#videoPlay').onclick=()=>playVideo(p);
 document.querySelector('#videoStop').onclick=()=>{stopVideo();drawVideoFrame(p,0,.35)};
 document.querySelector('#videoExport').onclick=()=>exportVideo(p);
 document.querySelector('#videoAddScene').onclick=()=>{p.data.scenes.push({id:uid(),headline:tr('scene')+' '+(p.data.scenes.length+1),text:'',bg:'#312e81',bg2:'#0ea5e9',duration:3});touch(p);renderStudio()};
 const upd=(sel,fn)=>document.querySelectorAll(sel).forEach(el=>el.addEventListener('input',()=>{fn(el);touch(p);drawVideoFrame(p,0,.35)}));
 upd('[data-scene-head]',el=>p.data.scenes[+el.dataset.sceneHead].headline=el.value);
 upd('[data-scene-text]',el=>p.data.scenes[+el.dataset.sceneText].text=el.value);
 upd('[data-scene-duration]',el=>p.data.scenes[+el.dataset.sceneDuration].duration=Math.max(1,Math.min(15,Number(el.value)||3)));
 upd('[data-scene-bg]',el=>p.data.scenes[+el.dataset.sceneBg].bg=el.value);
 upd('[data-scene-bg2]',el=>p.data.scenes[+el.dataset.sceneBg2].bg2=el.value);
 document.querySelectorAll('[data-scene-del]').forEach(el=>el.onclick=()=>{if(p.data.scenes.length<2)return;p.data.scenes.splice(+el.dataset.sceneDel,1);touch(p);renderStudio()});
 document.querySelectorAll('[data-scene-dup]').forEach(el=>el.onclick=()=>{const c=JSON.parse(JSON.stringify(p.data.scenes[+el.dataset.sceneDup]));c.id=uid();p.data.scenes.splice(+el.dataset.sceneDup+1,0,c);touch(p);renderStudio()});
 document.querySelectorAll('[data-scene-up]').forEach(el=>el.onclick=()=>{const i=+el.dataset.sceneUp;if(i<1)return;[p.data.scenes[i-1],p.data.scenes[i]]=[p.data.scenes[i],p.data.scenes[i-1]];touch(p);renderStudio()});
 document.querySelectorAll('[data-scene-down]').forEach(el=>el.onclick=()=>{const i=+el.dataset.sceneDown;if(i>=p.data.scenes.length-1)return;[p.data.scenes[i+1],p.data.scenes[i]]=[p.data.scenes[i],p.data.scenes[i+1]];touch(p);renderStudio()});
}

/* Exportações */
function csvCell(v){v=String(v??'');if(/^[\t\r ]*[=+\-@]/.test(v)&&!/^-?\d+([.,]\d+)?$/.test(v.trim()))v="'"+v;return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
window.suiteExport=function(){
 const p=active();if(!p)return;const d=p.data,name=(p.title||'lunexia').replace(/[\\/:*?"<>|]/g,'-');
 if(p.type==='notes')download(name+'.md','# '+p.title+'\n\n'+d.body+'\n\nTags: '+d.tags,'text/markdown');
 else if(p.type==='tasks')download(name+'.csv','\ufeff'+[['Tarefa','Concluída','Prioridade','Prazo'],...d.items.map(i=>[i.text,i.done?'Sim':'Não',i.priority,i.due])].map(r=>r.map(csvCell).join(';')).join('\n'),'text/csv;charset=utf-8');
 else if(p.type==='form'){
  const heads=d.fields.map(f=>f.label);
  download(name+'-respostas.csv','\ufeff'+[heads,...d.responses.map(r=>heads.map(h=>r.values[h]||''))].map(r=>r.map(csvCell).join(';')).join('\n'),'text/csv;charset=utf-8');
 }
 else if(p.type==='email')download(name+'.eml','To: '+String(d.to||'').replace(/[\r\n]/g,'').slice(0,254)+'\r\nSubject: '+String(d.subject||'').replace(/[\r\n]/g,'').slice(0,300)+'\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n'+String(d.body||''),'message/rfc822');
 else if(p.type==='database')download(name+'.csv','\ufeff'+[d.columns,...d.rows].map(r=>r.map(csvCell).join(';')).join('\n'),'text/csv;charset=utf-8');
 else if(p.type==='design'||p.type==='photo')return exportCanvasPng(p);
 else if(p.type==='video')return exportVideo(p);
 else download(name+'.json',JSON.stringify(p,null,2),'application/json');
 showToast(tr('export')+' ✓');
};
/* Lunia conhece toda a suíte */
const SUITE_SUGGESTIONS={
 pt:['Vídeo de lançamento da Lunexia','Foto para post sobre produtividade','Nota de ideias para a Lunexia','Tarefas da semana','Formulário de inscrição para evento','E-mail de apresentação da Lunexia','Banco de dados de clientes','Design de capa para redes sociais','Apresentação sobre energia solar'],
 en:['Lunexia launch video','Photo for a productivity post','Note with ideas for Lunexia','Tasks for the week','Event registration form','Email introducing Lunexia','Customer database','Cover design for social media','Presentation about solar energy'],
 es:['Video de lanzamiento de Lunexia','Foto para publicación de productividad','Nota de ideas para Lunexia','Tareas de la semana','Formulario de inscripción para evento','Correo de presentación de Lunexia','Base de datos de clientes','Diseño de portada para redes sociales','Presentación sobre energía solar']
};
Object.keys(I18N).forEach(k=>{
 I18N[k].fmt=Object.assign({},I18N[k].fmt,S[k].names);
 I18N[k].sug=SUITE_SUGGESTIONS[k];
 I18N[k].luniaHi={pt:'Oi! Eu sou a Lunia 🌙, assistente da Lunexia. Posso criar documentos, planilhas, apresentações, notas, tarefas, formulários, e-mails, bancos de dados, designs, fotos e vídeos. O que vamos criar?',en:"Hi! I'm Lunia 🌙, the Lunexia assistant. I can create documents, spreadsheets, presentations, notes, tasks, forms, emails, databases, designs, photos and videos. What shall we create?",es:'¡Hola! Soy Lunia 🌙, asistente de Lunexia. Puedo crear documentos, hojas de cálculo, presentaciones, notas, tareas, formularios, correos, bases de datos, diseños, fotos y videos. ¿Qué creamos?'}[k];
 I18N[k].luniaPh={pt:'Peça algo à Lunia...',en:'Ask Lunia for something...',es:'Pídele algo a Lunia...'}[k];
});
function detectSuiteFormat(q){
 q=q.toLowerCase();
 if(/vídeo|video|reels|animação|animacion/.test(q))return'video';
 if(/foto|photo|imagem|imagen|picture/.test(q))return'photo';
 if(/design|arte|capa|cover|portada|post|flyer|banner/.test(q))return'design';
 if(/formulário|formulario|form|inscrição|inscripcion|registro|registration|pesquisa|encuesta|survey/.test(q))return'form';
 if(/tarefa|task|tarea|planejador|planner|to.?do|checklist/.test(q))return'tasks';
 if(/nota|note|anotação|anotacion|ideias|ideas/.test(q))return'notes';
 if(/e-?mail|correo|mensagem para|mensaje para/.test(q))return'email';
 if(/banco de dados|database|base de datos|cadastro|clientes|customers|registros|records/.test(q))return'database';
 return null;
}
function suiteTopic(q){
 return cap(cleanTopic(q.replace(/^(vídeo|video|foto|photo|imagem|imagen|design|arte|formulário|formulario|form|tarefas?|tasks?|notas?|notes?|e-?mail|correo|banco de dados|database|base de datos)\s*(sobre|de|para|about|for|sobre|para)?\s*/i,'')).slice(0,80));
}
luniaCreate=function(prompt){
 const fmt=detectSuiteFormat(prompt);
 if(!fmt)return origLuniaCreate(prompt);
 const topic=suiteTopic(prompt)||typeName(fmt);
 const words={
  pt:{idea:'Ideia principal',details:'Detalhes e próximos passos',thanks:'Obrigado! 🌙',name:'Nome',email:'E-mail',message:'Mensagem',task1:'Definir objetivo',task2:'Organizar materiais',task3:'Revisar e entregar'},
  en:{idea:'Main idea',details:'Details and next steps',thanks:'Thank you! 🌙',name:'Name',email:'Email',message:'Message',task1:'Define the goal',task2:'Organize materials',task3:'Review and deliver'},
  es:{idea:'Idea principal',details:'Detalles y próximos pasos',thanks:'¡Gracias! 🌙',name:'Nombre',email:'Correo',message:'Mensaje',task1:'Definir objetivo',task2:'Organizar materiales',task3:'Revisar y entregar'}
 }[lang];
 let data=defaultData(fmt,topic);
 if(fmt==='video')data.scenes=[
  {id:uid(),headline:topic,text:words.idea,bg:'#312e81',bg2:'#a855f7',duration:3},
  {id:uid(),headline:words.details,text:'',bg:'#0f172a',bg2:'#2563eb',duration:3},
  {id:uid(),headline:words.thanks,text:'Lunexia',bg:'#4c1d95',bg2:'#0ea5e9',duration:2}];
 if(fmt==='photo'||fmt==='design')data.elements=[
  {id:uid(),kind:'text',text:topic,x:10,y:14,w:80,h:24,color:'#ffffff',size:56,opacity:1},
  {id:uid(),kind:'shape',text:'🌙 Lunexia',x:30,y:66,w:40,h:16,color:'#7c6cff',size:34,opacity:.95}];
 if(fmt==='notes')data.body=words.idea+': '+topic+'\n\n- \n- \n\n'+words.details+':\n';
 if(fmt==='tasks')data.items=[words.task1,words.task2,words.task3].map((text,i)=>({id:uid(),text:text+' — '+topic,done:false,priority:i===0?'high':'normal',due:''}));
 if(fmt==='form'){data.description=topic;data.fields=[
  {id:uid(),label:words.name,type:'text',required:true,options:''},
  {id:uid(),label:words.email,type:'email',required:true,options:''},
  {id:uid(),label:words.message,type:'long',required:false,options:''}];data.responses=[]}
 if(fmt==='email'){data.subject=topic;data.body=EMAIL_TEMPLATES.intro[lang]+'\n\n'+topic}
 if(fmt==='database'){data.columns=[words.name,'Categoria','Status'];data.rows=[[topic,'Lunexia','Ativo'],['','','']]}
 const p=createProject(fmt,topic,{data});
 showView('studio');renderStudio();return p;
};
applyLang=function(){origApplyLang();renderSuiteHome();renderDrafts();const st=document.querySelector('#studio');if(st&&st.classList.contains('active'))renderStudio()};
/* inicialização */
injectDom();renderSuiteHome();renderCounts();renderProjects();renderDrafts();
window.LunexiaSuite={MODULES,createProject,ensureActive,renderStudio,renderDrafts,exportVideo,exportCanvasPng,drawVideoFrame,detectSuiteFormat,defaultData,normalizeProject};
})();
