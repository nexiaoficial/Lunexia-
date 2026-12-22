/* Lunexia Planilhas — mesmo sistema do Excel web, identidade Lunexia.
   100% no navegador, sem servidor e sem eval. */
'use strict';
(function(){
const ROWS=100,COLS=26;
const L=()=>{const l=localStorage.getItem('lunexia.lang')||'pt';return['pt','en','es'].includes(l)?l:'pt'};
const SE=()=>window.LunexiaSheet;
const el=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(m){if(window.showToast)showToast(m)}
const TX={
pt:{file:'Arquivo',home:'Início',insert:'Inserir',pagelayout:'Layout da Página',formulas:'Fórmulas',data:'Dados',review:'Revisão',view:'Exibir',help:'Ajuda',saved:'Salvo ✓',saving:'Salvando…',sheet:'Planilha',ready:'Pronto',protected:'Planilha protegida: célula bloqueada',invalid:'Valor inválido para esta célula',needNum:'Selecione células com números',done:'Pronto ✓',sum:'Soma',avg:'Média',count:'Contagem',min:'Mínimo',max:'Máximo',close:'Fechar',apply:'Aplicar',cancel:'Cancelar',delete:'Excluir',edit:'Editar',add:'Adicionar'},
en:{file:'File',home:'Home',insert:'Insert',pagelayout:'Page Layout',formulas:'Formulas',data:'Data',review:'Review',view:'View',help:'Help',saved:'Saved ✓',saving:'Saving…',sheet:'Spreadsheet',ready:'Ready',protected:'Protected sheet: locked cell',invalid:'Invalid value for this cell',needNum:'Select cells with numbers',done:'Done ✓',sum:'Sum',avg:'Average',count:'Count',min:'Min',max:'Max',close:'Close',apply:'Apply',cancel:'Cancel',delete:'Delete',edit:'Edit',add:'Add'},
es:{file:'Archivo',home:'Inicio',insert:'Insertar',pagelayout:'Disposición de página',formulas:'Fórmulas',data:'Datos',review:'Revisar',view:'Vista',help:'Ayuda',saved:'Guardado ✓',saving:'Guardando…',sheet:'Hoja de cálculo',ready:'Listo',protected:'Hoja protegida: celda bloqueada',invalid:'Valor no válido para esta celda',needNum:'Selecciona celdas con números',done:'Listo ✓',sum:'Suma',avg:'Promedio',count:'Recuento',min:'Mínimo',max:'Máximo',close:'Cerrar',apply:'Aplicar',cancel:'Cancelar',delete:'Eliminar',edit:'Editar',add:'Añadir'}};
const x=()=>TX[L()];
/* rótulos: [pt,en,es] */
const LB={
new:['Novo','New','Nuevo'],open:['Abrir','Open','Abrir'],save:['Salvar','Save','Guardar'],saveAs:['Salvar como cópia','Save a copy','Guardar copia'],rename:['Renomear','Rename','Renombrar'],share:['Compartilhar','Share','Compartir'],print:['Imprimir','Print','Imprimir'],export:['Exportar','Export','Exportar'],info:['Informações','Info','Información'],history:['Histórico de versões','Version history','Historial'],closeFile:['Fechar','Close','Cerrar'],templates:['Modelos','Templates','Plantillas'],importF:['Importar','Import','Importar'],
paste:['Colar','Paste','Pegar'],cut:['Recortar','Cut','Cortar'],copy:['Copiar','Copy','Copiar'],painter:['Pincel de formatação','Format painter','Copiar formato'],clipboard:['Área de transferência','Clipboard','Portapapeles'],font:['Fonte','Font','Fuente'],alignment:['Alinhamento','Alignment','Alineación'],number:['Número','Number','Número'],styles:['Estilos','Styles','Estilos'],cells:['Células','Cells','Celdas'],editing:['Edição','Editing','Edición'],
bold:['Negrito','Bold','Negrita'],italic:['Itálico','Italic','Cursiva'],underline:['Sublinhado','Underline','Subrayado'],strike:['Tachado','Strikethrough','Tachado'],borders:['Bordas','Borders','Bordes'],fillColor:['Cor de preenchimento','Fill color','Color de relleno'],fontColor:['Cor da fonte','Font color','Color de fuente'],
alignL:['Alinhar à esquerda','Align left','Alinear a la izquierda'],alignC:['Centralizar','Center','Centrar'],alignR:['Alinhar à direita','Align right','Alinear a la derecha'],alignT:['Alinhar em cima','Top align','Alinear arriba'],alignM:['Alinhar no meio','Middle align','Alinear en el medio'],alignB:['Alinhar embaixo','Bottom align','Alinear abajo'],wrap:['Quebrar texto','Wrap text','Ajustar texto'],merge:['Mesclar e centralizar','Merge & center','Combinar y centrar'],indent:['Aumentar recuo','Increase indent','Aumentar sangría'],outdent:['Diminuir recuo','Decrease indent','Reducir sangría'],orientation:['Orientação do texto','Text orientation','Orientación del texto'],
fmtGeneral:['Geral','General','General'],fmtNumber:['Número','Number','Número'],fmtCurrency:['Moeda','Currency','Moneda'],fmtAccounting:['Contábil','Accounting','Contabilidad'],fmtPercent:['Porcentagem','Percentage','Porcentaje'],fmtDate:['Data','Date','Fecha'],fmtTime:['Hora','Time','Hora'],fmtFraction:['Fração','Fraction','Fracción'],fmtScientific:['Científico','Scientific','Científico'],fmtText:['Texto','Text','Texto'],decInc:['Aumentar casas decimais','Increase decimals','Aumentar decimales'],decDec:['Diminuir casas decimais','Decrease decimals','Disminuir decimales'],
condFmt:['Formatação condicional','Conditional formatting','Formato condicional'],formatTable:['Formatar como tabela','Format as table','Dar formato como tabla'],cellStyles:['Estilos de célula','Cell styles','Estilos de celda'],
insRow:['Inserir linhas','Insert rows','Insertar filas'],insCol:['Inserir colunas','Insert columns','Insertar columnas'],delRow:['Excluir linhas','Delete rows','Eliminar filas'],delCol:['Excluir colunas','Delete columns','Eliminar columnas'],formatCells:['Formatar células','Format cells','Formato de celdas'],rowHeight:['Altura da linha','Row height','Alto de fila'],colWidth:['Largura da coluna','Column width','Ancho de columna'],autofit:['Ajuste automático','AutoFit','Autoajustar'],hideRows:['Ocultar linhas','Hide rows','Ocultar filas'],showRows:['Reexibir linhas','Unhide rows','Mostrar filas'],hideCols:['Ocultar colunas','Hide columns','Ocultar columnas'],showCols:['Reexibir colunas','Unhide columns','Mostrar columnas'],tabColor:['Cor da guia','Tab color','Color de pestaña'],protectSheet:['Proteger planilha','Protect sheet','Proteger hoja'],
autosum:['AutoSoma','AutoSum','Autosuma'],fill:['Preencher','Fill','Rellenar'],clear:['Limpar','Clear','Borrar'],sortFilter:['Classificar e filtrar','Sort & filter','Ordenar y filtrar'],findSelect:['Localizar e selecionar','Find & select','Buscar y seleccionar'],
pivot:['Tabela dinâmica','PivotTable','Tabla dinámica'],table:['Tabela','Table','Tabla'],pictures:['Imagens','Pictures','Imágenes'],shapes:['Formas','Shapes','Formas'],icons:['Ícones','Icons','Iconos'],charts:['Gráficos','Charts','Gráficos'],sparklines:['Minigráficos','Sparklines','Minigráficos'],slicer:['Segmentação de dados','Slicer','Segmentación'],link:['Link','Link','Vínculo'],comment:['Comentário','Comment','Comentario'],textbox:['Caixa de texto','Text box','Cuadro de texto'],headerFooter:['Cabeçalho e rodapé','Header & footer','Encabezado y pie'],equation:['Equação','Equation','Ecuación'],symbol:['Símbolo','Symbol','Símbolo'],signature:['Linha de assinatura','Signature line','Línea de firma'],object:['Objeto','Object','Objeto'],
themes:['Temas','Themes','Temas'],margins:['Margens','Margins','Márgenes'],orient:['Orientação','Orientation','Orientación'],pageSize:['Tamanho','Size','Tamaño'],printArea:['Área de impressão','Print area','Área de impresión'],printTitles:['Títulos de impressão','Print titles','Títulos de impresión'],pageSetup:['Configurar página','Page setup','Configurar página'],gridPrint:['Imprimir linhas de grade','Print gridlines','Imprimir cuadrícula'],headPrint:['Imprimir cabeçalhos','Print headings','Imprimir encabezados'],background:['Plano de fundo','Background','Fondo'],scaleFit:['Ajustar à página','Fit to page','Ajustar a página'],
fxLib:['Biblioteca de funções','Function library','Biblioteca de funciones'],insertFx:['Inserir função','Insert function','Insertar función'],autoSumF:['AutoSoma','AutoSum','Autosuma'],recentFx:['Usadas recentemente','Recently used','Usadas recientemente'],financial:['Financeiro','Financial','Financieras'],logical:['Lógica','Logical','Lógicas'],textFx:['Texto','Text','Texto'],dateTime:['Data e hora','Date & time','Fecha y hora'],lookup:['Pesquisa e referência','Lookup & reference','Búsqueda y referencia'],mathTrig:['Matemática e trigonometria','Math & trig','Matemáticas'],moreFx:['Mais funções','More functions','Más funciones'],nameMgr:['Gerenciador de nomes','Name manager','Administrador de nombres'],defineName:['Definir nome','Define name','Definir nombre'],useName:['Usar em fórmula','Use in formula','Usar en fórmula'],tracePrec:['Rastrear precedentes','Trace precedents','Rastrear precedentes'],traceDep:['Rastrear dependentes','Trace dependents','Rastrear dependientes'],removeArrows:['Remover setas','Remove arrows','Quitar flechas'],showFormulas:['Mostrar fórmulas','Show formulas','Mostrar fórmulas'],errorCheck:['Verificação de erros','Error checking','Comprobación de errores'],evaluateFx:['Avaliar fórmula','Evaluate formula','Evaluar fórmula'],watchWin:['Janela de inspeção','Watch window','Ventana inspección'],calcOpts:['Opções de cálculo','Calculation options','Opciones de cálculo'],calcNow:['Calcular agora','Calculate now','Calcular ahora'],
getData:['Obter dados','Get data','Obtener datos'],fromText:['De texto/CSV','From text/CSV','De texto/CSV'],queries:['Consultas e conexões','Queries & connections','Consultas y conexiones'],sortAsc:['Classificar A→Z','Sort A→Z','Ordenar A→Z'],sortDesc:['Classificar Z→A','Sort Z→A','Ordenar Z→A'],sortCustom:['Classificação personalizada','Custom sort','Orden personalizado'],filter:['Filtro','Filter','Filtro'],clearFilter:['Limpar filtro','Clear filter','Borrar filtro'],textCols:['Texto para colunas','Text to columns','Texto en columnas'],flashFill:['Preenchimento relâmpago','Flash fill','Relleno rápido'],removeDup:['Remover duplicatas','Remove duplicates','Quitar duplicados'],validation:['Validação de dados','Data validation','Validación de datos'],consolidate:['Consolidar','Consolidate','Consolidar'],whatIf:['Teste de hipóteses','What-if analysis','Análisis de hipótesis'],goalSeek:['Atingir meta','Goal seek','Buscar objetivo'],forecast:['Previsão','Forecast','Previsión'],group:['Agrupar','Group','Agrupar'],ungroup:['Desagrupar','Ungroup','Desagrupar'],subtotal:['Subtotal','Subtotal','Subtotal'],
spelling:['Ortografia','Spelling','Ortografía'],thesaurus:['Dicionário de sinônimos','Thesaurus','Sinónimos'],stats:['Estatísticas','Statistics','Estadísticas'],accessibility:['Verificar acessibilidade','Check accessibility','Comprobar accesibilidad'],translate:['Traduzir','Translate','Traducir'],newComment:['Novo comentário','New comment','Nuevo comentario'],delComment:['Excluir comentário','Delete comment','Eliminar comentario'],prevComment:['Comentário anterior','Previous comment','Comentario anterior'],nextComment:['Próximo comentário','Next comment','Comentario siguiente'],showComments:['Mostrar comentários','Show comments','Mostrar comentarios'],notes:['Notas','Notes','Notas'],protectWb:['Proteger pasta de trabalho','Protect workbook','Proteger libro'],allowEdit:['Permitir edição','Allow edit ranges','Permitir edición'],trackChanges:['Controlar alterações','Track changes','Control de cambios'],
normalView:['Normal','Normal','Normal'],pageBreakView:['Visualização de quebra de página','Page break preview','Vista previa de saltos'],pageLayoutView:['Layout da página','Page layout','Diseño de página'],customViews:['Modos de exibição personalizados','Custom views','Vistas personalizadas'],ruler:['Régua','Ruler','Regla'],gridlines:['Linhas de grade','Gridlines','Líneas de cuadrícula'],headings:['Títulos','Headings','Títulos'],formulaBar:['Barra de fórmulas','Formula bar','Barra de fórmulas'],freeze:['Congelar painéis','Freeze panes','Inmovilizar paneles'],split:['Dividir','Split','Dividir'],hideSheet:['Ocultar planilha','Hide sheet','Ocultar hoja'],unhideSheet:['Reexibir planilha','Unhide sheet','Mostrar hoja'],newWindow:['Nova janela','New window','Nueva ventana'],arrange:['Organizar tudo','Arrange all','Organizar todo'],zoom:['Zoom','Zoom','Zoom'],zoom100:['100%','100%','100%'],zoomSel:['Zoom na seleção','Zoom to selection','Zoom a la selección'],macros:['Macros','Macros','Macros'],recordMacro:['Gravar macro','Record macro','Grabar macro'],runMacro:['Executar macro','Run macro','Ejecutar macro'],
helpBtn:['Ajuda','Help','Ayuda'],training:['Treinamento','Training','Entrenamiento'],whatsNew:['Novidades','What’s new','Novedades'],feedback:['Comentários','Feedback','Comentarios'],shortcuts:['Atalhos de teclado','Keyboard shortcuts','Atajos de teclado'],about:['Sobre a Lunexia','About Lunexia','Acerca de Lunexia'],
undo:['Desfazer','Undo','Deshacer'],redo:['Refazer','Redo','Rehacer'],repeat:['Repetir','Repeat','Repetir']};
const t=k=>{const v=LB[k];if(!v)return k;return v[L()==='en'?1:L()==='es'?2:0]};
/* ---------- modelo ---------- */
let sel={r1:0,c1:0,r2:0,c2:0},anchor={r:0,c:0},editing=null,clip=null,painter=null,saveT=null,activeTab='home',lastCmd=null,lastTapCell=null;
let undoStack=[],redoStack=[],macroRec=null,renderRows=35,renderCols=16;
let ribbonMode=localStorage.getItem('lunexia.xlRibbon')||'classic',formulaExpanded=false,sheetSel={},statusOpts=JSON.parse(localStorage.getItem('lunexia.xlStatus')||'{"sum":1,"avg":1,"count":1,"min":1,"max":1}');
function blankTab(name){return{name:name||'Planilha1',data:{},styles:{},colWidths:{},rowHeights:{},merges:[],freeze:{r:0,c:0},hiddenRows:[],hiddenCols:[],charts:[],objects:[],comments:{},validations:[],condFmt:[],tables:[],filter:null,protection:{on:false,pass:''},tabColor:'',hidden:false,print:{margins:'normal',orientation:'portrait',size:'A4',area:'',titles:'',header:'',footer:'',fit:false,grid:false,headings:false,bg:''},view:{zoom:1,gridlines:true,headings:true,formulas:false,mode:'normal'}}}
function migrate(p){
  if(!p.workbook||!Array.isArray(p.workbook.sheets)||!p.workbook.sheets.length){
    const old=p.sheet||{data:{}};const tb=blankTab(L()==='en'?'Sheet1':L()==='es'?'Hoja1':'Planilha1');
    tb.data=Object.assign({},old.data||{});p.workbook={sheets:[tb],active:0,names:{},history:[],changes:[],macros:[]};
  }
  const w=p.workbook;
  w.sheets.forEach(s=>{const b=blankTab(s.name);Object.keys(b).forEach(k=>{if(s[k]===undefined)s[k]=b[k]});
    s.print=Object.assign({},b.print,s.print);s.view=Object.assign({},b.view,s.view);s.protection=Object.assign({},b.protection,s.protection)});
  if(!w.names)w.names={};if(!w.history)w.history=[];if(!w.changes)w.changes=[];if(!w.macros)w.macros=[];
  if(w.active>=w.sheets.length)w.active=0;
  return w;
}
function proj(){const p=ensureActive('sheet');migrate(p);return p}
function wb(){return proj().workbook}
function tab(){const w=wb();return w.sheets[Math.min(w.active,w.sheets.length-1)]}
const colName=c=>SE().colName(c+1);
const ref=(r,c)=>colName(c)+(r+1);
function parseRef0(s){const p=SE().parseRef(String(s).trim().toUpperCase());return p?{row:p.row-1,col:p.col-1}:null}
function parseRange0(s){const m=String(s).trim().toUpperCase().match(/^([A-Z]+\d+)(?::([A-Z]+\d+))?$/);if(!m)return null;
  const a=parseRef0(m[1]),b=m[2]?parseRef0(m[2]):a;if(!a||!b)return null;
  return{r1:Math.min(a.row,b.row),c1:Math.min(a.col,b.col),r2:Math.max(a.row,b.row),c2:Math.max(a.col,b.col)}}
const rangeRef=s=>ref(s.r1,s.c1)+':'+ref(s.r2,s.c2);
function snapshot(){undoStack.push(JSON.stringify(wb()));if(undoStack.length>80)undoStack.shift();redoStack=[]}
function changed(){const p=proj();const st=el('xlStatus');if(st)st.textContent=x().saving;
  clearTimeout(saveT);saveT=setTimeout(()=>{p.sheet={rows:ROWS,cols:COLS,data:Object.assign({},tab().data)};p.updated=Date.now();persist();
    const s2=el('xlStatus');if(s2)s2.textContent=(window.LunexiaDraftGuard&&LunexiaDraftGuard.isDirty())?'Alterações não salvas':x().saved},300)}
function logChange(what){wb().changes.unshift({at:Date.now(),sheet:tab().name,cell:ref(anchor.r,anchor.c),what});wb().changes=wb().changes.slice(0,100)}
function setCell(r,c,val,force){
  const tb=tab(),k=ref(r,c),st=tb.styles[k]||{};
  if(tb.protection.on&&!st.unlocked&&!force){toast('🔒 '+x().protected);return false}
  if(val===''||val==null)delete tb.data[k];else tb.data[k]=String(val);
  return true;
}
function cellVal(r,c){return SE().evaluateCell(wb(),wb().active,ref(r,c))}
function eachSel(fn){for(let r=sel.r1;r<=sel.r2;r++)for(let c=sel.c1;c<=sel.c2;c++)fn(r,c)}
function styleSel(patch){snapshot();const tb=tab();eachSel((r,c)=>{const k=ref(r,c);tb.styles[k]=Object.assign({},tb.styles[k],patch)});
  changed();render();logChange('formato')}
function selStyle(){return tab().styles[ref(anchor.r,anchor.c)]||{}}
function extent(tb){let maxR=0,maxC=0;Object.keys(tb.data).forEach(k=>{const p=parseRef0(k);if(p){maxR=Math.max(maxR,p.row);maxC=Math.max(maxC,p.col)}});return{maxR,maxC}}
/* ---------- faixa de opções ---------- */
/* item: [cmd, icone, rotuloKey] | [cmd,icone,key,'menu:xxx'] dividido | ['menu:xxx',icone,key] só menu */
const RIBBON={
file:[['fileMain',[['new','＋','new'],['open','📂','open'],['save','💾','save'],['saveAs','🗎','saveAs','menu:saveAs'],['rename','✎','rename'],['share','↗','share','menu:share'],['print','🖨','print','menu:print'],['export','⬇','export','menu:export'],['importF','⬆','importF'],['templates','▦','templates','menu:templates'],['info','ⓘ','info'],['history','◷','history'],['closeFile','✕','closeFile']]]],
home:[
 ['clipboard',['paste','📋','paste','menu:paste'],['cut','✂','cut'],['copy','⧉','copy','menu:copy'],['painter','🖌','painter']],
 ['font','FONT'],
 ['alignment',['alignT','⤒','alignT'],['alignM','↕','alignM'],['alignB','⤓','alignB'],['alignL','⬅','alignL'],['alignC','⬌','alignC'],['alignR','➡','alignR'],['outdent','⇤','outdent'],['indent','⇥','indent'],['wrap','↵','wrap'],['merge','⬌','merge','menu:merge'],['orientation','↗','orientation','menu:orientation']],
 ['number','NUMFMT'],
 ['styles',['condFmt','▦','condFmt','menu:condFmt'],['formatTable','▤','formatTable','menu:formatTable'],['cellStyles','✦','cellStyles','menu:cellStyles']],
 ['cells',['menu:insCells','＋','cells'],['menu:delCells','－','cells'],['menu:formatCells','▦','formatCells']],
 ['editing',['autosum','Σ','autosum','menu:autosum'],['menu:fill','↓','fill'],['menu:clear','⌫','clear'],['menu:sortFilter','⇅','sortFilter'],['menu:findSelect','🔎','findSelect']]],
insert:[
 ['tables',['pivot','▦','pivot'],['table','▤','table'],['slicer','⧩','slicer']],
 ['illustrations',['pictures','🖼','pictures','menu:pictures'],['shapes','◆','shapes','menu:shapes'],['icons','★','icons','menu:icons']],
 ['charts',['menu:chartCol','📊','charts'],['menu:chartLine','📈','charts'],['menu:chartPie','🥧','charts'],['menu:chartBar','📉','charts'],['menu:chartArea','⛰','charts'],['menu:chartScatter','⁚','charts'],['menu:chartMore','✦','charts']],
 ['sparklines',['menu:sparkline','〰','sparklines']],
 ['links',['link','🔗','link']],
 ['commentsG',['comment','💬','comment']],
 ['textG',['textbox','T','textbox'],['headerFooter','▭','headerFooter'],['signature','✍','signature'],['object','▣','object']],
 ['symbolsG',['equation','π','equation'],['symbol','Ω','symbol']]],
pagelayout:[
 ['themesG',['menu:themes','🎨','themes']],
 ['pageSetupG',['margins','▭','margins','menu:margins'],['orient','↔','orient','menu:orient'],['pageSize','▯','pageSize','menu:pageSize'],['printArea','⬚','printArea','menu:printArea'],['menu:breaks','⤵','pageSetup'],['background','🖼','background'],['printTitles','▤','printTitles']],
 ['scaleG',['scaleFit','⛶','scaleFit'],['zoom','🔍','zoom','menu:zoom']],
 ['sheetOpts',['gridPrint','▦','gridPrint'],['headPrint','▤','headPrint']]],
formulas:[
 ['fxLib',['insertFx','fx','insertFx'],['autosum','Σ','autoSumF','menu:autosum'],['menu:recentFx','◷','recentFx'],['menu:financial','💰','financial'],['menu:logical','✓','logical'],['menu:textFx','A','textFx'],['menu:dateTime','📅','dateTime'],['menu:lookup','🔎','lookup'],['menu:mathTrig','π','mathTrig'],['menu:moreFx','…','moreFx']],
 ['namesG',['nameMgr','🏷','nameMgr'],['defineName','＋','defineName','menu:defineName'],['menu:useName','🏷','useName']],
 ['auditG',['tracePrec','⬅','tracePrec'],['traceDep','➡','traceDep'],['removeArrows','✕','removeArrows'],['showFormulas','fx','showFormulas'],['errorCheck','⚠','errorCheck','menu:errorCheck'],['evaluateFx','▶','evaluateFx'],['watchWin','👁','watchWin']],
 ['calcG',['calcOpts','⚙','calcOpts','menu:calcOpts'],['calcNow','▶','calcNow']]],
data:[
 ['getDataG',['fromText','⬆','fromText'],['queries','⛓','queries']],
 ['sortFilterG',['sortAsc','A↓','sortAsc'],['sortDesc','Z↓','sortDesc'],['sortCustom','⇅','sortCustom'],['filter','⧩','filter'],['clearFilter','✕','clearFilter']],
 ['toolsG',['textCols','▥','textCols'],['flashFill','⚡','flashFill'],['removeDup','⧉','removeDup'],['validation','✓','validation','menu:validation'],['consolidate','Σ','consolidate'],['menu:whatIf','?','whatIf'],['forecast','📈','forecast']],
 ['outlineG',['group','＋','group','menu:group'],['ungroup','－','ungroup'],['subtotal','Σ','subtotal']]],
review:[
 ['proofing',['spelling','✓','spelling'],['thesaurus','📖','thesaurus'],['stats','123','stats'],['accessibility','♿','accessibility'],['translate','🌐','translate']],
 ['commentsG',['newComment','💬','newComment'],['delComment','🗑','delComment'],['prevComment','⬅','prevComment'],['nextComment','➡','nextComment'],['showComments','👁','showComments'],['notes','🗒','notes','menu:notes']],
 ['protectG',['protectSheet','🔒','protectSheet'],['protectWb','🛡','protectWb'],['allowEdit','✎','allowEdit']],
 ['changesG',['trackChanges','◷','trackChanges','menu:trackChanges']]],
view:[
 ['viewsG',['normalView','▦','normalView'],['pageBreakView','⤵','pageBreakView'],['pageLayoutView','▭','pageLayoutView'],['menu:customViews','👁','customViews']],
 ['showG',['ruler','📏','ruler'],['gridlines','▦','gridlines'],['headings','▤','headings'],['formulaBar','fx','formulaBar']],
 ['zoomG',['zoom','🔍','zoom','menu:zoom'],['zoom100','100%','zoom100'],['zoomSel','⛶','zoomSel']],
 ['windowG',['freeze','❄','freeze','menu:freeze'],['split','▥','split'],['hideSheet','🙈','hideSheet'],['unhideSheet','👁','unhideSheet'],['newWindow','⧉','newWindow'],['arrange','▦','arrange']],
 ['macrosG',['macros','▶','macros','menu:macros']]],
help:[['helpG',[['helpBtn','?','helpBtn'],['training','🎓','training'],['whatsNew','✦','whatsNew'],['shortcuts','⌨','shortcuts'],['feedback','💬','feedback'],['about','🌙','about']]]]};
const GLABEL={fileMain:'file',clipboard:'clipboard',font:'font',alignment:'alignment',number:'number',styles:'styles',cells:'cells',editing:'editing',
tables:'table',illustrations:'pictures',charts:'charts',sparklines:'sparklines',links:'link',commentsG:'comment',textG:'textbox',symbolsG:'symbol',
themesG:'themes',pageSetupG:'pageSetup',scaleG:'zoom',sheetOpts:'pageSetup',fxLib:'fxLib',namesG:'nameMgr',auditG:'errorCheck',calcG:'calcOpts',
getDataG:'getData',sortFilterG:'sortFilter',toolsG:'validation',outlineG:'group',proofing:'spelling',protectG:'protectSheet',changesG:'trackChanges',
viewsG:'normalView',showG:'gridlines',zoomG:'zoom',windowG:'freeze',macrosG:'macros',helpG:'helpBtn'};
function btnHtml(it){
  const[cmd,icon,key,menu]=it;
  const label=t(key);
  if(cmd.startsWith('menu:'))return `<button type="button" class="xl-btn" data-menu="${cmd.slice(5)}" title="${esc(label)}" aria-haspopup="menu">${icon} ${esc(label)} ▾</button>`;
  if(menu)return `<span class="xl-split"><button type="button" class="xl-btn" data-cmd="${cmd}" title="${esc(label)}">${icon} ${esc(label)}</button><button type="button" class="xl-arrow" data-menu="${menu.slice(5)}" title="${esc(label)} ▾" aria-label="${esc(label)} ▾" aria-haspopup="menu">▾</button></span>`;
  return `<button type="button" class="xl-btn" data-cmd="${cmd}" title="${esc(label)}">${icon} ${esc(label)}</button>`;
}
function fontGroupHtml(){
  const st=selStyle();
  return `<div class="xl-btns">
   <select class="xl-sel" id="xlFont" aria-label="${t('font')}">${['Calibri','Arial','Georgia','Verdana','Times New Roman','Courier New','Segoe UI'].map(f=>`<option ${st.font===f?'selected':''}>${f}</option>`).join('')}</select>
   <select class="xl-sel" id="xlFontSize" aria-label="${t('font')}">${[8,9,10,11,12,14,16,18,20,24,28,36].map(n=>`<option ${(+st.size||11)===n?'selected':''}>${n}</option>`).join('')}</select></div>
  <div class="xl-btns">
   <button type="button" class="xl-btn" data-cmd="bold" title="${t('bold')}"><b>B</b></button>
   <button type="button" class="xl-btn" data-cmd="italic" title="${t('italic')}"><i>I</i></button>
   <button type="button" class="xl-btn" data-cmd="underline" title="${t('underline')}"><u>U</u></button>
   <button type="button" class="xl-btn" data-cmd="strike" title="${t('strike')}"><s>S</s></button>
   <span class="xl-split"><button type="button" class="xl-btn" data-cmd="borders" title="${t('borders')}">▦</button><button type="button" class="xl-arrow" data-menu="borders" aria-label="${t('borders')} ▾" aria-haspopup="menu">▾</button></span>
   <input type="color" class="xl-color" id="xlFill" value="${st.bg&&/^#/.test(st.bg)?st.bg:'#2a3577'}" title="${t('fillColor')}" aria-label="${t('fillColor')}">
   <input type="color" class="xl-color" id="xlFontColor" value="${st.color&&/^#/.test(st.color)?st.color:'#eef1ff'}" title="${t('fontColor')}" aria-label="${t('fontColor')}">
  </div>`;
}
function numFmtHtml(){
  const st=selStyle();
  const fmts=['general','number','currency','accounting','percent','date','time','fraction','scientific','text'];
  return `<div class="xl-btns"><select class="xl-sel" id="xlFmt" aria-label="${t('number')}">
    ${fmts.map(f=>`<option value="${f}" ${st.fmt===f?'selected':''}>${t('fmt'+f[0].toUpperCase()+f.slice(1))}</option>`).join('')}</select></div>
  <div class="xl-btns">
   <button type="button" class="xl-btn" data-cmd="fmtCurrency" title="${t('fmtCurrency')}">$</button>
   <button type="button" class="xl-btn" data-cmd="fmtPercent" title="${t('fmtPercent')}">%</button>
   <button type="button" class="xl-btn" data-cmd="fmtComma" title="${t('fmtNumber')}">,</button>
   <button type="button" class="xl-btn" data-cmd="decInc" title="${t('decInc')}">.0→.00</button>
   <button type="button" class="xl-btn" data-cmd="decDec" title="${t('decDec')}">.00→.0</button>
  </div>`;
}
function ribbonHtml(){
  const tabs=Object.keys(RIBBON);
  let h=`<div class="xl-tabs" role="tablist" aria-label="${x().sheet}">`+
    tabs.map(k=>`<button type="button" class="xl-tab ${k===activeTab?'on':''}" data-xtab="${k}" role="tab" aria-selected="${k===activeTab}">${x()[k]}</button>`).join('')+
    `<span class="xl-tabs-spacer"></span>
     <button type="button" class="xl-tab xl-mode" data-menu="xlMode" aria-haspopup="menu" title="Modo de edição">✎ ${L()==='en'?'Editing':L()==='es'?'Edición':'Edição'} ▾</button>
     <button type="button" class="xl-tab xl-ribbon-toggle" data-menu="ribbonMode" aria-haspopup="menu" title="${L()==='en'?'Ribbon display options':'Opções de exibição da faixa'}" aria-label="${L()==='en'?'Ribbon display options':'Opções de exibição da faixa'}">${ribbonMode==='hidden'?'⌄':'⌃'}</button></div>`;
  tabs.forEach(k=>{
    h+=`<div class="xl-panel ${k===activeTab?'on':''}" data-xpanel="${k}" role="toolbar" aria-label="${x()[k]}">`;
    RIBBON[k].forEach(g=>{
      const gid=g[0];
      const items=(g[1]==='FONT'||g[1]==='NUMFMT')?g[1]
        :(Array.isArray(g[1])&&Array.isArray(g[1][0]))?g[1]:g.slice(1);
      h+=`<div class="xl-group">`;
      if(items==='FONT')h+=fontGroupHtml();
      else if(items==='NUMFMT')h+=numFmtHtml();
      else h+=`<div class="xl-btns">${items.map(btnHtml).join('')}</div>`;
      h+=`<div class="xl-glabel">${esc(t(GLABEL[gid]||gid))}</div></div>`;
    });
    h+=`</div>`;
  });
  return h;
}
function build(){
  const sec=el('sheets');if(!sec)return;
  const p=proj();
  sec.innerHTML=`<div class="xl-wrap xl-ribbon-${ribbonMode}" id="xlWrap">
   <div class="xl-head"><div class="brand-mini sheet">🌙</div>
     <input class="title-input" id="xlTitle" value="${esc(p.title||'')}" aria-label="${x().sheet}">
     <span class="xl-status" id="xlStatus">${x().saved}</span>
     <button type="button" class="xl-btn" data-cmd="undo" title="${t('undo')} (Ctrl+Z)">↶</button>
     <button type="button" class="xl-btn" data-cmd="redo" title="${t('redo')} (Ctrl+Y)">↷</button>
     <button type="button" class="xl-btn" data-cmd="save" aria-label="${t('save')}" title="${t('save')} (Ctrl+S)">💾 <span class="xl-head-label">${t('save')}</span></button>
     <button type="button" class="xl-btn xl-danger" data-cmd="delSheet" aria-label="Excluir página" title="Excluir página">🗑️ <span class="xl-head-label">${L()==='en'?'Delete page':L()==='es'?'Eliminar página':'Excluir página'}</span></button>
     <button type="button" class="xl-btn xl-danger" id="xlDeleteFile" aria-label="Excluir arquivo" title="Excluir arquivo">🗑️ <span class="xl-head-label">${L()==='en'?'Delete file':L()==='es'?'Eliminar archivo':'Excluir arquivo'}</span></button></div>
   <div class="xl-ribbon" id="xlRibbon">${ribbonHtml()}</div>
   <div class="xl-formula" id="xlFormulaBar">
     <input class="xl-in xl-namebox" id="xlNameBox" value="A1" aria-label="Name Box" list="xlNames">
     <datalist id="xlNames">${Object.keys(p.workbook.names||{}).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
     <button type="button" class="xl-btn xl-fx-btn" id="xlFxCancel" disabled title="${x().cancel} (Esc)" aria-label="${x().cancel}">✕</button>
     <button type="button" class="xl-btn xl-fx-btn" id="xlFxConfirm" disabled title="${x().apply} (Enter)" aria-label="${x().apply}">✓</button>
     <button type="button" class="xl-btn" data-cmd="insertFx" title="${t('insertFx')}">fx</button>
     <input class="xl-in ${formulaExpanded?'xl-formula-expanded':''}" id="xlFormula" placeholder="${L()==='en'?'Type a value or formula, e.g. =SUM(B2:B9)':L()==='es'?'Escribe un valor o fórmula, ej.: =SUMA(B2:B9)':'Digite um valor ou fórmula, ex.: =SOMA(B2:B9)'}" aria-label="${t('formulaBar')}" autocomplete="off">
     <button type="button" class="xl-btn" id="xlFxExpand" title="${L()==='en'?'Expand formula bar':'Expandir barra de fórmulas'}" aria-label="${L()==='en'?'Expand formula bar':'Expandir barra de fórmulas'}">${formulaExpanded?'⌃':'⌄'}</button>
   </div>
   <div class="xl-side" id="xlSide" role="region" aria-live="polite"></div>
   <div class="xl-scroll" id="xlScroll"><div class="xl-gridwrap" id="xlGridWrap">
     <table class="xl-grid" id="xlGrid" aria-label="${x().sheet}"></table><div id="xlObjects"></div>
   </div></div>
   <div class="xl-sheetbar" id="xlSheetBar"></div>
   <div class="xl-statusbar" id="xlStatusBar"></div>
   <input type="file" id="xlFile" accept=".csv,.tsv,.txt,.xlsx,.xls" hidden>
   <input type="file" id="xlImgFile" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp" hidden>
  </div>`;
  wire();
  render();
}
function closeMenus(){document.querySelectorAll('.xl-menu').forEach(m=>m.remove())}
function openMenu(name,anchorEl){
  closeMenus();
  const src=MENUS[name];const raw=typeof src==='function'?src():(src||[]);
  const items=(Array.isArray(raw)?raw:[]).flatMap(it=>Array.isArray(it)&&Array.isArray(it[0])?it:[it]).map(it=>typeof it==='function'?it():it).filter(Boolean);
  const m=document.createElement('div');m.className='xl-menu';m.setAttribute('role','menu');m.dataset.menuName=name;
  m.innerHTML=items.map((it,i)=>it==='-'?'<div class="xl-sep"></div>':
    `<button type="button" data-mi="${i}" role="menuitem"><span class="xl-check">${it[2]?'✓':''}</span>${esc(it[0])}</button>`).join('');
  document.body.appendChild(m);
  const r=anchorEl?anchorEl.getBoundingClientRect():{left:20,bottom:80};
  m.style.left=Math.max(6,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';
  m.style.top=Math.min(r.bottom+4,innerHeight-m.offsetHeight-8)+'px';
  m.querySelectorAll('button[data-mi]').forEach(b=>b.onclick=()=>{const it=items[+b.dataset.mi];closeMenus();runItem(it[1])});
  setTimeout(()=>document.addEventListener('click',e=>{if(!m.contains(e.target))closeMenus()},{once:true}),10);
  return m;
}
function runItem(v){if(typeof v==='function')return v();if(typeof v==='string')return exec(v)}
function panel(title,html){
  const s=el('xlSide');if(!s)return;
  s.innerHTML=`<h3>${esc(title)} <button type="button" class="xl-btn" id="xlSideClose" style="float:right">✕ ${x().close}</button></h3>${html}`;
  s.classList.add('show');
  el('xlSideClose').onclick=()=>s.classList.remove('show');
  return s;
}
/* ---------- grade ---------- */
function condStyle(tb,r,c,v){
  let extra='';
  (tb.condFmt||[]).forEach(rule=>{
    if(r<rule.r1||r>rule.r2||c<rule.c1||c>rule.c2)return;
    const num=typeof v==='number'?v:parseFloat(v);
    let hit=false;
    if(rule.type==='gt')hit=num>rule.v1;else if(rule.type==='lt')hit=num<rule.v1;
    else if(rule.type==='between')hit=num>=rule.v1&&num<=rule.v2;
    else if(rule.type==='eq')hit=String(v)===String(rule.v1);
    else if(rule.type==='text')hit=String(v??'').toLowerCase().includes(String(rule.v1).toLowerCase());
    else if(rule.type==='top10'){const vals=[];for(let rr=rule.r1;rr<=rule.r2;rr++)for(let cc=rule.c1;cc<=rule.c2;cc++){const vv=cellVal(rr,cc);if(typeof vv==='number')vals.push(vv)}
      vals.sort((a,b)=>b-a);hit=typeof v==='number'&&v>=vals[Math.min(9,vals.length-1)]}
    else if(rule.type==='databar'&&typeof v==='number'){const vals=[];for(let rr=rule.r1;rr<=rule.r2;rr++)for(let cc=rule.c1;cc<=rule.c2;cc++){const vv=cellVal(rr,cc);if(typeof vv==='number')vals.push(vv)}
      const mx=Math.max(...vals,1);extra+=`background:linear-gradient(90deg,rgba(109,92,255,.65) ${Math.max(0,Math.min(100,v/mx*100))}%,transparent 0);`}
    else if(rule.type==='colorscale'&&typeof v==='number'){const vals=[];for(let rr=rule.r1;rr<=rule.r2;rr++)for(let cc=rule.c1;cc<=rule.c2;cc++){const vv=cellVal(rr,cc);if(typeof vv==='number')vals.push(vv)}
      const mn=Math.min(...vals),mx=Math.max(...vals),f=mx>mn?(v-mn)/(mx-mn):.5;
      extra+=`background:rgb(${Math.round(247-(247-109)*f)},${Math.round(200-(200-92)*f)},${Math.round(115+(255-115)*f)});color:#101736;`}
    if(hit)extra+=`background:${rule.bg||'#f7c873'};color:${rule.color||'#101736'};font-weight:700;`;
  });
  return extra;
}
function tableStyle(tb,r,c){
  let extra='',cls='';
  (tb.tables||[]).forEach(tb2=>{
    if(r<tb2.r1||r>tb2.r2||c<tb2.c1||c>tb2.c2)return;
    if(r===tb2.r1)extra+='background:linear-gradient(135deg,#6d5cff,#b18cff);color:#fff;font-weight:800;';
    else if(tb2.total&&r===tb2.r2)extra+='background:rgba(247,200,115,.35);font-weight:800;';
    else if((r-tb2.r1)%2===0)extra+='background:rgba(109,92,255,.18);';
  });
  return extra;
}
function borderCss(st){
  if(!st.border)return'';
  const b=typeof st.border==='string'?st.border:'all';
  const line='1px solid #8fa2ff',thick='2px solid #f7c873';
  if(b==='all')return`box-shadow:inset 0 0 0 1px #8fa2ff;`;
  if(b==='outside')return`box-shadow:inset 0 0 0 2px #8fa2ff;`;
  if(b==='bottom')return`border-bottom:${thick};`;
  if(b==='top')return`border-top:${thick};`;
  if(b==='left')return`border-left:${thick};`;
  if(b==='right')return`border-right:${thick};`;
  if(b==='doubleBottom')return`border-bottom:4px double #f7c873;`;
  return'';
}
function sparkSvg(spec){
  const vals=String(spec).split(',').map(Number).filter(n=>!isNaN(n));
  if(vals.length<2)return'';
  const mx=Math.max(...vals),mn=Math.min(...vals),rg=(mx-mn)||1;
  const pts=vals.map((v,i)=>`${(i/(vals.length-1)*70+2).toFixed(1)},${(24-(v-mn)/rg*20).toFixed(1)}`).join(' ');
  return `<svg class="xl-spark" width="74" height="28" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#f7c873" stroke-width="2"/></svg>`;
}
function fracText(v){const sign=v<0?'-':'';v=Math.abs(v);const whole=Math.floor(v);let num=Math.round((v-whole)*16),den=16;
  if(!num)return sign+whole;const g=(a,b)=>b?g(b,a%b):a;const d=g(num,den);num/=d;den/=d;
  return sign+(whole?whole+' ':'')+num+'/'+den}
function render(){
  const grid=el('xlGrid');if(!grid){build();return}
  const keepEdit=editing&&editing.td&&editing.td.isConnected?(()=>{const i=editing.td.querySelector('input');
    return{r:editing.r,c:editing.c,value:i&&i.isConnected?i.value:(editing.value??''),pos:i?i.selectionStart:null,
      focused:document.activeElement===i}})():null;
  render._hadFocus=grid.contains(document.activeElement);
  const p=proj(),w=wb(),tb=tab(),view=tb.view||{};
  if(el('xlTitle')&&document.activeElement!==el('xlTitle'))el('xlTitle').value=p.title||'';
  const hiddenR=new Set(tb.hiddenRows||[]),hiddenC=new Set(tb.hiddenCols||[]);
  grid.className='xl-grid'+(view.gridlines===false?' no-grid':'')+(view.headings===false?' no-head':'');
  grid.style.fontSize=Math.round(15*(view.zoom||1))+'px';
  renderCols=Math.max(renderCols,Math.min(COLS,Math.max(16,extent(tb).maxC+5,sel.c2+4,anchor.c+4)));
  let html='<thead><tr><th class="corner" id="xlCorner" title="Selecionar tudo">◢</th>';
  for(let c=0;c<renderCols;c++){if(hiddenC.has(c))continue;const wd=Math.round((tb.colWidths[c]||104)*(view.zoom||1));
    html+=`<th data-col="${c}" class="${c>=sel.c1&&c<=sel.c2?'hl':''}" style="width:${wd}px;min-width:${wd}px">${colName(c)}${tb.filter&&tb.filter.c===c?' ⧩':''}</th>`}
  html+='</tr></thead><tbody>';
  const exR=extent(tb).maxR;renderRows=Math.max(renderRows,Math.min(ROWS,Math.max(35,exR+16,sel.r2+6,anchor.r+6)));
  for(let r=0;r<renderRows;r++){
    if(hiddenR.has(r))continue;
    const rh=Math.round((tb.rowHeights[r]||32)*(view.zoom||1));
    html+=`<tr style="height:${rh}px"><th data-row="${r}" class="${r>=sel.r1&&r<=sel.r2?'hl':''}">${r+1}</th>`;
    for(let c=0;c<renderCols;c++){
      if(hiddenC.has(c))continue;
      const m=(tb.merges||[]).find(m=>r>=m.r1&&r<=m.r2&&c>=m.c1&&c<=m.c2);
      if(m&&!(m.r1===r&&m.c1===c))continue;
      const k=ref(r,c),st=tb.styles[k]||{},raw=tb.data[k]??'';
      const v=view.formulas&&String(raw).startsWith('=')?raw:cellVal(r,c);
      const isNum=typeof v==='number',isErr=typeof v==='string'&&v.startsWith('#');
      let text;
      if(st.spark)text=sparkSvg(st.spark);
      else if(view.formulas&&String(raw).startsWith('='))text=esc(raw);
      else{let fmt=st.fmt||'general';
        if(fmt==='accounting')fmt={type:'currency',decimals:st.decimals??2};
        else if(fmt==='fraction'&&typeof v==='number')text=esc(fracText(v));
        else if(fmt==='scientific'&&typeof v==='number')text=esc(v.toExponential(st.decimals??2));
        else if(st.decimals!=null&&['number','currency','percent'].includes(fmt))fmt={type:fmt,decimals:st.decimals};
        if(text===undefined)text=esc(SE().formatValue(v,fmt,L()));}
      const css=[st.bold?'font-weight:800':'',st.italic?'font-style:italic':'',
        st.underline?'text-decoration:underline':'',st.strike?'text-decoration:line-through':'',
        st.underline&&st.strike?'text-decoration:underline line-through':'',
        st.font?`font-family:${st.font}`:'',st.size?`font-size:${Math.round(st.size*(view.zoom||1))}px`:'',
        st.color?`color:${st.color}`:'',st.bg?`background:${st.bg}`:'',
        st.valign?`vertical-align:${st.valign}`:'',borderCss(st),tableStyle(tb,r,c),condStyle(tb,r,c,cellVal(r,c)),
        tb.print&&tb.print.bg?`background-color:${tb.print.bg}`:''].filter(Boolean).join(';');
      const align=st.align||(isNum?'right':'left');
      const indent=st.indent?`padding-left:${8+st.indent*14}px;`:'';
      const rot=st.rotate?`transform:rotate(${st.rotate}deg);display:inline-block;`:'';
      const comment=tb.comments&&tb.comments[k];
      const valid=(tb.validations||[]).find(vd=>r>=vd.r1&&r<=vd.r2&&c>=vd.c1&&c<=vd.c2&&vd.type==='list');
      html+=`<td data-r="${r}" data-c="${c}" tabindex="-1" class="${isNum?'num':''} ${isErr?'err':''}" ${m?`colspan="${m.c2-m.c1+1}" rowspan="${m.r2-m.r1+1}"`:''} style="${css}" aria-label="${k}${comment?': '+esc(comment.text):''}">
        <div class="cell-in" style="text-align:${align};${indent}${st.wrap?'white-space:normal;word-break:break-word':''}"><span style="${rot}">${text}</span></div>
        ${comment?'<span class="xl-comment-dot"></span>':''}
        ${valid&&r===anchor.r&&c===anchor.c?`<button type="button" class="xl-valid-arrow" data-valid="${k}" aria-label="Lista">▾</button>`:''}
      </td>`;
    }
    html+='</tr>';
  }
  grid.innerHTML=html+'</tbody>';
  if(keepEdit){editing=null;startEdit(keepEdit.r,keepEdit.c,keepEdit.value);
    const i=editing&&editing.td.querySelector('input');
    if(i&&keepEdit.pos!=null&&i.setSelectionRange)i.setSelectionRange(keepEdit.pos,keepEdit.pos);
    if(i&&!keepEdit.focused){i.dataset.xlNoCommit='1';i.blur();}}
  applyFreeze();paintSel();renderSheetBar();renderStatus();renderObjects();
  const fb=el('xlFormulaBar');if(fb)fb.style.display=view.formulaBar===false?'none':'flex';
  if(render._hadFocus&&!editing){const td=grid.querySelector(`td[data-r="${anchor.r}"][data-c="${anchor.c}"]`);
    if(td)td.focus({preventScroll:true})}
}
function applyFreeze(){
  const tb=tab(),f=tb.freeze||{r:0,c:0};if(!f.r&&!f.c)return;
  const grid=el('xlGrid');let left=52;const lefts=[];
  for(let c=0;c<f.c;c++){lefts[c]=left;left+=(tb.colWidths[c]||104)}
  grid.querySelectorAll('td[data-c],th[data-col]').forEach(n=>{const c=+(n.dataset.c??n.dataset.col);
    if(c<f.c){n.classList.add('frozen-r');n.style.left=lefts[c]+'px'}});
  let top=32;const tops=[];
  for(let r=0;r<f.r;r++){tops[r]=top;top+=(tb.rowHeights[r]||32)}
  grid.querySelectorAll('td[data-r]').forEach(n=>{const r=+n.dataset.r;
    if(r<f.r){n.style.position='sticky';n.style.top=tops[r]+'px';n.style.zIndex=3}});
}
function paintSel(){
  const grid=el('xlGrid');if(!grid)return;
  grid.querySelectorAll('td').forEach(td=>{const r=+td.dataset.r,c=+td.dataset.c;
    td.classList.toggle('sel',r>=sel.r1&&r<=sel.r2&&c>=sel.c1&&c<=sel.c2);
    td.classList.toggle('active',r===anchor.r&&c===anchor.c)});
  grid.querySelectorAll('th[data-col]').forEach(th=>th.classList.toggle('hl',+th.dataset.col>=sel.c1&&+th.dataset.col<=sel.c2));
  grid.querySelectorAll('th[data-row]').forEach(th=>th.classList.toggle('hl',+th.dataset.row>=sel.r1&&+th.dataset.row<=sel.r2));
  grid.querySelectorAll('.xl-fill-handle').forEach(h=>h.remove());
  const atd=grid.querySelector(`td[data-r="${sel.r2}"][data-c="${sel.c2}"]`);
  if(atd&&!editing){const h=document.createElement('span');h.className='xl-fill-handle';
    h.title=L()==='en'?'Fill handle — drag to copy/series':'Alça de preenchimento — arraste para copiar/série';
    h.setAttribute('aria-label',h.title);atd.appendChild(h)}
  const nb=el('xlNameBox');if(nb&&document.activeElement!==nb)
    nb.value=sel.r1===sel.r2&&sel.c1===sel.c2?ref(anchor.r,anchor.c):rangeRef(sel);
  const fi=el('xlFormula');
  if(fi&&!fi.dataset.xlTyping)
    fi.value=editing?(editing.td.querySelector('input')||{}).value??'':(tab().data[ref(anchor.r,anchor.c)]??'');
  renderStatus();
}
function selStats(){
  let sum=0,n=0,mn=Infinity,mx=-Infinity,cnt=0;
  eachSel((r,c)=>{const v=cellVal(r,c);if(v!==''&&v!=null)cnt++;
    if(typeof v==='number'){sum+=v;n++;mn=Math.min(mn,v);mx=Math.max(mx,v)}});
  return{sum,n,avg:n?sum/n:0,mn:n?mn:0,mx:n?mx:0,cnt};
}
function renderStatus(){
  const bar=el('xlStatusBar');if(!bar)return;
  const s=selStats(),tb=tab();
  const fmt=v=>esc(SE().formatValue(v,'number',L()));
  bar.innerHTML=`<span>${tb.protection.on?'🔒 ':''}${x().ready}</span>`+
    (s.n&&statusOpts.sum?`<span>${x().sum}: <b>${fmt(s.sum)}</b></span>`:'')+
    (s.n&&statusOpts.avg?`<span>${x().avg}: ${fmt(s.avg)}</span>`:'')+
    (statusOpts.count?`<span>${x().count}: ${s.cnt}</span>`:'')+
    (s.n&&statusOpts.min?`<span>${x().min}: ${fmt(s.mn)}</span>`:'')+
    (s.n&&statusOpts.max?`<span>${x().max}: ${fmt(s.mx)}</span>`:'')+
    `<button type="button" id="xlStatusCfg" title="${L()==='en'?'Customize status bar':'Personalizar barra de status'}" aria-label="${L()==='en'?'Customize status bar':'Personalizar barra de status'}">⚙</button>`+
    `<span class="xl-zoom"><button type="button" data-cmd="zoomOut" aria-label="Zoom −">−</button>
     <button type="button" id="xlZoomPct" data-menu="zoom" aria-haspopup="menu" aria-label="${t('zoom')}">${Math.round((tb.view.zoom||1)*100)}% ▾</button>
     <button type="button" data-cmd="zoomIn" aria-label="Zoom +">＋</button>
     <button type="button" id="xlFullscreen" title="Tela inteira" aria-label="Tela inteira">⛶</button></span>`;
  bar.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>exec(b.dataset.cmd));
  const zp=el('xlZoomPct');if(zp)zp.onclick=e=>openMenu('zoom',e.currentTarget);
  const sc=el('xlStatusCfg');if(sc)sc.onclick=e=>openMenu('statusCustomize',e.currentTarget);
  const fs=el('xlFullscreen');if(fs)fs.onclick=()=>{const w2=el('xlWrap');
    if(document.fullscreenElement)document.exitFullscreen();else if(w2.requestFullscreen)w2.requestFullscreen()};
}
function renderSheetBar(){
  const w=wb(),bar=el('xlSheetBar');if(!bar)return;
  bar.innerHTML=`<button type="button" class="xl-sheet-tab xl-sheet-nav" id="xlSheetPrev" aria-label="Planilha anterior">‹</button>
    <button type="button" class="xl-sheet-tab xl-sheet-nav" id="xlSheetNext" aria-label="Próxima planilha">›</button>
    <button type="button" class="xl-sheet-tab xl-add-sheet" id="xlAddSheet" title="${t('new')}" aria-label="${L()==='en'?'New sheet page':L()==='es'?'Nueva página de hoja':'Nova página de planilha'}">＋ ${L()==='en'?'New page':L()==='es'?'Nueva página':'Nova página'}</button>`+
    w.sheets.map((s,i)=>s.hidden&&i!==w.active?'':`<button type="button" class="xl-sheet-tab ${i===w.active?'on':''}" data-sheet="${i}" style="${s.tabColor?`border-bottom-color:${s.tabColor}`:''}">${esc(s.name)}${s.protection&&s.protection.on?' 🔒':''}</button>`).join('')+
    `<button type="button" class="xl-sheet-tab" id="xlSheetList" aria-label="Planilhas">☰</button>`;
  bar.querySelectorAll('[data-sheet]').forEach(b=>{
    b.onclick=()=>{sheetSel[w.active]={anchor:{...anchor},sel:{...sel}};w.active=+b.dataset.sheet;
      const sv=sheetSel[w.active];anchor=sv?{...sv.anchor}:{r:0,c:0};sel=sv?{...sv.sel}:{r1:0,c1:0,r2:0,c2:0};changed();render()};
    b.ondblclick=()=>sheetMenu(+b.dataset.sheet,b);
    b.oncontextmenu=e=>{e.preventDefault();sheetMenu(+b.dataset.sheet,b)};
  });
  el('xlAddSheet').onclick=()=>exec('addSheet');
  const goSheet=d=>{sheetSel[w.active]={anchor:{...anchor},sel:{...sel}};
    let i=w.active;for(let n=0;n<w.sheets.length;n++){i=(i+d+w.sheets.length)%w.sheets.length;if(!w.sheets[i].hidden)break}
    w.active=i;const sv=sheetSel[i];anchor=sv?{...sv.anchor}:{r:0,c:0};sel=sv?{...sv.sel}:{r1:0,c1:0,r2:0,c2:0};changed();render()};
  el('xlSheetPrev').onclick=()=>goSheet(-1);el('xlSheetNext').onclick=()=>goSheet(1);
  el('xlSheetList').onclick=e=>openMenu('sheetList',e.currentTarget);
}
function sheetMenu(i,btn){
  const w=wb();
  const items=[
    [t('rename'),()=>{const v=prompt(t('rename'),w.sheets[i].name);if(v&&v.trim()&&!w.sheets.some((s,j)=>j!==i&&s.name===v.trim())){snapshot();w.sheets[i].name=v.trim();changed();render()}else if(v)toast('⚠')}],
    [L()==='en'?'Move or copy':'Mover ou copiar',()=>{snapshot();const c=JSON.parse(JSON.stringify(w.sheets[i]));c.name=(c.name+' (cópia)').slice(0,31);w.sheets.splice(i+1,0,c);w.active=i+1;changed();render()}],
    [L()==='en'?'Move left':'Mover para a esquerda',()=>{if(i>0){snapshot();[w.sheets[i-1],w.sheets[i]]=[w.sheets[i],w.sheets[i-1]];w.active=i-1;changed();render()}}],
    [L()==='en'?'Move right':'Mover para a direita',()=>{if(i<w.sheets.length-1){snapshot();[w.sheets[i+1],w.sheets[i]]=[w.sheets[i],w.sheets[i+1]];w.active=i+1;changed();render()}}],
    [t('tabColor'),()=>{const v=prompt(t('tabColor')+' (#rrggbb)',w.sheets[i].tabColor||'#6d5cff');if(v){snapshot();w.sheets[i].tabColor=v;changed();render()}}],
    [t('protectSheet'),()=>{w.active=i;exec('protectSheet')}],
    [t('hideSheet'),()=>{if(w.sheets.filter(s=>!s.hidden).length>1){snapshot();w.sheets[i].hidden=true;if(w.active===i)w.active=w.sheets.findIndex(s=>!s.hidden);changed();render()}}],
    ['-',null],
    [t('delete'),()=>{const doDel=()=>{snapshot();w.sheets.splice(i,1);
      if(!w.sheets.length)w.sheets.push(blankTab(L()==='en'?'Sheet1':L()==='es'?'Hoja1':'Planilha1'));
      w.active=Math.max(0,Math.min(i,w.sheets.length-1));anchor={r:0,c:0};sel={r1:0,c1:0,r2:0,c2:0};changed();render()};
     if(window.LunexiaDelete&&window.LunexiaDelete.confirm)
      window.LunexiaDelete.confirm((L()==='en'?'Delete sheet “':L()==='es'?'¿Eliminar la hoja “':'Excluir a página “')+w.sheets[i].name+'”?',
       L()==='en'?'This sheet will be permanently deleted. If it is the last one, a new blank sheet is created, ready to edit.':L()==='es'?'Esta hoja se eliminará definitivamente. Si es la última, se crea una nueva en blanco, lista para editar.':'Esta página será apagada definitivamente. Se for a última, uma nova em branco é criada, pronta para editar.').then(ok=>{if(ok)doDel()});
     else if(confirm(t('delete')+' '+w.sheets[i].name+'?'))doDel()}]];
  closeMenus();
  const m=document.createElement('div');m.className='xl-menu';m.setAttribute('role','menu');
  m.innerHTML=items.map((it,j)=>it[0]==='-'?'<div class="xl-sep"></div>':`<button type="button" data-mi="${j}">${esc(it[0])}</button>`).join('');
  document.body.appendChild(m);
  const r=btn.getBoundingClientRect();
  m.style.left=Math.max(6,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';
  m.style.top=Math.max(6,r.top-m.offsetHeight-6)+'px';
  m.querySelectorAll('button').forEach(b=>b.onclick=()=>{closeMenus();items[+b.dataset.mi][1]()});
  setTimeout(()=>document.addEventListener('click',e=>{if(!m.contains(e.target))closeMenus()},{once:true}),10);
}
/* ---------- objetos flutuantes (gráficos/imagens/formas/texto) ---------- */
const clampN=(v,min,max,fb)=>{const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fb};
const safeColor=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):'#6d5cff';
const safeImgSrc=v=>{const s=String(v||'');
 return /^data:image\/(png|jpe?g|webp|gif|bmp);base64,[a-z0-9+/=]+$/i.test(s)||/^https:\/\/[^\s"'<>]+$/i.test(s)?s:''};
function importCellValue(v,fromXlsx){
  let s=String(v).slice(0,5000);
  if(fromXlsx&&s.startsWith('='))return "'"+s;
  if(/^\s*[=+\-@]/.test(s)&&!/^=[A-ZÀ-Ú0-9_.,:;()+\-*/%<>=&" ]+$/i.test(s.trim()))return "'"+s.trim();
  return s;
}
function checkSheetFile(f){
  if(!f||f.size>10*1024*1024||!/\.(csv|tsv|txt|xlsx|xls)$/i.test(f.name))throw new Error('file');
}
function checkSheetSize(sheets){
  if(sheets.length>20)throw new Error('sheets');
  let cells=0;
  sheets.forEach(aoa=>{
    if(aoa.length>5000)throw new Error('rows');
    aoa.forEach(row=>{if(row.length>100)throw new Error('cols');cells+=row.length});
  });
  if(cells>200000)throw new Error('cells');
}
function renderObjects(){
  const box=el('xlObjects');if(!box)return;
  const tb=tab();
  box.innerHTML=(tb.objects||[]).slice(0,100).map((o,i)=>`<div class="xl-obj" data-obj="${i}" style="left:${clampN(o.x,0,4000,60)}px;top:${clampN(o.y,0,4000,60)}px;width:${clampN(o.w,120,1100,420)}px">
    <div class="xl-obj-bar" data-drag="${i}"><b>${esc(o.title||o.kind)}</b>
      <button type="button" data-objact="edit" data-i="${i}" aria-label="${x().edit||'Editar'}">✎</button>
      <button type="button" data-objact="bigger" data-i="${i}" aria-label="+">＋</button>
      <button type="button" data-objact="smaller" data-i="${i}" aria-label="−">−</button>
      <button type="button" data-objact="del" data-i="${i}" aria-label="${x().delete||'Excluir'}">🗑</button></div>
    ${o.kind==='chart'?`<canvas data-chartcv="${i}" width="${clampN(o.w,120,1100,420)-16}" height="${clampN(o.h,80,900,260)}"></canvas>`:
      o.kind==='image'?`<img src="${esc(safeImgSrc(o.src))}" alt="${esc(o.title||'')}">`:
      o.kind==='shape'?`<div style="height:${clampN(o.h,40,900,110)}px;border-radius:${o.shape==='circle'?'50%':o.shape==='round'?'24px':'8px'};background:linear-gradient(135deg,${safeColor(o.color)},#b18cff);display:flex;align-items:center;justify-content:center;font-size:2rem">${esc(o.text||'◆')}</div>`:
      `<div contenteditable="true" data-objtext="${i}" style="min-height:60px;outline:none">${esc(o.text||'Texto')}</div>`}
  </div>`).join('');
  (tb.objects||[]).forEach((o,i)=>{if(o.kind==='chart')drawChartInto(box.querySelector(`[data-chartcv="${i}"]`),o)});
  box.querySelectorAll('[data-objact]').forEach(b=>b.onclick=e=>{e.stopPropagation();objectAction(b.dataset.objact,+b.dataset.i)});
  box.querySelectorAll('[data-objtext]').forEach(d=>d.addEventListener('blur',()=>{tb.objects[+d.dataset.objtext].text=d.innerText;changed()}));
  box.querySelectorAll('[data-drag]').forEach(bar=>{
    bar.addEventListener('pointerdown',e=>{
      if(e.target.closest('button'))return;
      const o=tb.objects[+bar.dataset.drag],sx=e.clientX-o.x,sy=e.clientY-o.y;
      const move=ev=>{o.x=Math.max(0,ev.clientX-sx);o.y=Math.max(0,ev.clientY-sy);
        const n=box.querySelector(`[data-obj="${bar.dataset.drag}"]`);if(n){n.style.left=o.x+'px';n.style.top=o.y+'px'}};
      const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);changed()};
      addEventListener('pointermove',move);addEventListener('pointerup',up);
    });
  });
}
function objectAction(act,i){
  const tb=tab(),o=tb.objects[i];if(!o)return;
  if(act==='del'){snapshot();tb.objects.splice(i,1);changed();render();return}
  if(act==='bigger'){o.w=Math.min(1100,(o.w||420)+60);o.h=(o.h||260)+30;changed();render();return}
  if(act==='smaller'){o.w=Math.max(200,(o.w||420)-60);o.h=Math.max(120,(o.h||260)-30);changed();render();return}
  if(act==='edit'){
    if(o.kind==='chart')chartPanel(o,i);
    else{const v=prompt(o.title||o.kind,o.text||o.title||'');if(v!=null){o.text=v;if(o.kind!=='shape')o.title=v;changed();render()}}
  }
}
function chartData(o){
  const rg=parseRange0(o.range||rangeRef(sel))||sel,labels=[],vals=[];
  for(let r=rg.r1;r<=rg.r2;r++)for(let c=rg.c1;c<=rg.c2;c++){
    const v=cellVal(r,c);if(typeof v==='number'){vals.push(v);labels.push(ref(r,c))}}
  return{labels,vals};
}
function drawChartInto(cv,o){
  if(!cv)return;const ctx=cv.getContext('2d');if(!ctx)return;
  const W=cv.width,H=cv.height,{labels,vals}=chartData(o);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#101736';ctx.font='bold 16px sans-serif';ctx.textAlign='center';
  ctx.fillText(o.title||t('charts'),W/2,24);
  if(!vals.length){ctx.font='14px sans-serif';ctx.fillText(x().needNum,W/2,H/2);return}
  const colors=o.colors||['#6d5cff','#b18cff','#f7c873','#4cc9f0','#f72585','#80ed99','#ff9f1c','#4361ee'];
  const max=Math.max(...vals.map(Math.abs),1),pad=44;
  if(o.type==='pie'||o.type==='doughnut'){
    const total=vals.reduce((a,b)=>a+Math.abs(b),0)||1;let a=-Math.PI/2;
    vals.forEach((v,i)=>{const sw=Math.abs(v)/total*Math.PI*2;
      ctx.beginPath();ctx.moveTo(W/2,H/2+10);ctx.arc(W/2,H/2+10,Math.min(W,H)/2-46,a,a+sw);ctx.closePath();
      ctx.fillStyle=colors[i%colors.length];ctx.fill();a+=sw});
    if(o.type==='doughnut'){ctx.beginPath();ctx.arc(W/2,H/2+10,Math.min(W,H)/4-10,0,7);ctx.fillStyle='#fff';ctx.fill()}
    ctx.textAlign='left';ctx.font='13px sans-serif';
    labels.forEach((lb,i)=>{ctx.fillStyle=colors[i%colors.length];ctx.fillRect(10,44+i*19,12,12);
      ctx.fillStyle='#101736';ctx.fillText(lb+' '+SE().formatValue(vals[i],'number',L()),28,55+i*19)});
    return;
  }
  ctx.strokeStyle='#c9d2f2';ctx.beginPath();ctx.moveTo(pad,H-pad);ctx.lineTo(W-14,H-pad);ctx.moveTo(pad,36);ctx.lineTo(pad,H-pad);ctx.stroke();
  const bw=(W-pad-20)/vals.length,base=H-pad,top=44;
  const Y=v=>base-(v/max)*(base-top);
  if(o.type==='line'||o.type==='area'||o.type==='scatter'){
    if(o.type==='area'){ctx.beginPath();vals.forEach((v,i)=>{const px=pad+bw*(i+.5);i?ctx.lineTo(px,Y(v)):ctx.moveTo(px,Y(v))});
      ctx.lineTo(pad+bw*(vals.length-.5),base);ctx.lineTo(pad+bw*.5,base);ctx.closePath();
      ctx.fillStyle='rgba(109,92,255,.35)';ctx.fill()}
    if(o.type!=='scatter'){ctx.beginPath();ctx.strokeStyle='#6d5cff';ctx.lineWidth=3;
      vals.forEach((v,i)=>{const px=pad+bw*(i+.5);i?ctx.lineTo(px,Y(v)):ctx.moveTo(px,Y(v))});ctx.stroke()}
    vals.forEach((v,i)=>{ctx.beginPath();ctx.arc(pad+bw*(i+.5),Y(v),5,0,7);ctx.fillStyle='#f7c873';ctx.fill();
      ctx.strokeStyle='#6d5cff';ctx.stroke()});
  }else if(o.type==='bar'){ /* horizontal */
    const bh=(base-top)/vals.length;
    vals.forEach((v,i)=>{ctx.fillStyle=colors[i%colors.length];
      ctx.fillRect(pad,top+bh*i+4,(v/max)*(W-pad-70),bh-8)});
  }else{ /* column */
    vals.forEach((v,i)=>{ctx.fillStyle=colors[i%colors.length];
      ctx.fillRect(pad+bw*i+5,Y(v),Math.max(6,bw-10),base-Y(v))});
  }
  ctx.fillStyle='#101736';ctx.font='12px sans-serif';ctx.textAlign='center';
  if(o.type!=='bar')labels.forEach((lb,i)=>ctx.fillText(lb,pad+bw*(i+.5),H-pad+18));
  if(o.dataLabels!==false)vals.forEach((v,i)=>{if(o.type!=='bar')ctx.fillText(SE().formatValue(v,'number',L()),pad+bw*(i+.5),Y(v)-8)});
}
function addChart(type){
  const s=selStats();if(!s.n){toast(x().needNum);return}
  snapshot();
  tab().objects.push({kind:'chart',type:type||'column',title:t('charts')+' — '+tab().name,range:rangeRef(sel),
    x:70+tab().objects.length*24,y:70+tab().objects.length*24,w:460,h:280,dataLabels:true});
  changed();render();toast(x().done);
}
function chartPanel(o,i){
  const s=panel(t('charts'),`<div class="xl-row"><label>${t('charts')}</label>
    <select id="xlChType">${['column','bar','line','area','pie','doughnut','scatter'].map(v=>`<option ${o.type===v?'selected':''}>${v}</option>`).join('')}</select>
    <label>Título</label><input type="text" id="xlChTitle" value="${esc(o.title||'')}">
    <label>Dados</label><input type="text" id="xlChRange" value="${esc(o.range||'')}">
    <label><input type="checkbox" id="xlChLabels" ${o.dataLabels!==false?'checked':''}> Rótulos</label>
    <button type="button" class="xl-btn" id="xlChApply">${x().apply}</button>
    <button type="button" class="xl-btn" id="xlChPng">⬇ PNG</button></div>`);
  s.querySelector('#xlChApply').onclick=()=>{snapshot();o.type=s.querySelector('#xlChType').value;
    o.title=s.querySelector('#xlChTitle').value;o.range=s.querySelector('#xlChRange').value.toUpperCase();
    o.dataLabels=s.querySelector('#xlChLabels').checked;changed();render()};
  s.querySelector('#xlChPng').onclick=()=>{const cv=document.querySelector(`[data-chartcv="${i}"]`);
    if(cv){const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='grafico-lunexia.png';a.click()}};
}
/* ---------- edição / área de transferência ---------- */
function lockedCell(r,c){const tb=tab();return !!(tb.protection.on&&!(tb.styles[ref(r,c)]||{}).unlocked)}
function focusCell(r,c,keepSel){
  lastTapCell=null; /* navegar pelo teclado zera a sequência de toques */
  if(!editing){const fb=el('xlFormula');if(fb)delete fb.dataset.xlTyping}
  if(editing&&!editing.td.isConnected&&editing.value==null)editing=null;
  anchor={r:Math.max(0,Math.min(ROWS-1,r)),c:Math.max(0,Math.min(COLS-1,c))};
  if(!keepSel)sel={r1:anchor.r,c1:anchor.c,r2:anchor.r,c2:anchor.c};
  const findTd=()=>el('xlGrid')&&el('xlGrid').querySelector(`td[data-r="${anchor.r}"][data-c="${anchor.c}"]`);
  let td=findTd();
  /* além da grade inicial (P35): renderiza mais linhas/colunas para a
     célula existir, receber foco e rolar até ela */
  if(!td&&!editing){render();td=findTd()}
  paintSel();
  if(td){td.focus({preventScroll:true});if(td.scrollIntoView)td.scrollIntoView({block:'nearest',inline:'nearest'})}
}
function validateValue(r,c,val){
  const tb=tab(),vd=(tb.validations||[]).find(v=>r>=v.r1&&r<=v.r2&&c>=v.c1&&c<=v.c2);
  if(!vd||val===''||String(val).startsWith('='))return true;
  let ok=true;
  if(vd.type==='list')ok=vd.items.map(s=>s.toLowerCase()).includes(String(val).toLowerCase());
  else if(vd.type==='number'){const n=parseFloat(String(val).replace(',','.'));ok=!isNaN(n)&&(vd.min==null||n>=vd.min)&&(vd.max==null||n<=vd.max)}
  else if(vd.type==='date')ok=!isNaN(Date.parse(val));
  else if(vd.type==='textLength')ok=String(val).length<=(vd.max||255);
  if(!ok)toast('⚠ '+(vd.message||x().invalid));
  return ok;
}
function commitValue(r,c,val){
  if(!validateValue(r,c,val))return false;
  if(lockedCell(r,c)){toast('🔒 '+x().protected);return false}
  const diff=String(tab().data[ref(r,c)]??'')!==String(val).trim();
  if(diff)snapshot();
  if(!setCell(r,c,String(val).trim()))return false;
  if(diff){logChange(ref(r,c)+' = '+val);changed()}
  return true;
}
/* barra de fórmulas: valor digitado grava na célula atual antes de
   trocar de célula; se inválido/protegido, preserva texto e seleção */
function commitFormulaBar(){
  const fb=el('xlFormula');
  if(!fb||!fb.dataset.xlTyping||editing)return true;
  const val=fb.value,diff=String(tab().data[ref(anchor.r,anchor.c)]??'')!==String(val).trim();
  if(!commitValue(anchor.r,anchor.c,val)){
    fb.focus();
    if(fb.setSelectionRange)fb.setSelectionRange(fb.value.length,fb.value.length);
    return false;
  }
  delete fb.dataset.xlTyping;closeFxSuggest();
  if(diff)render();
  return true;
}
function startEdit(r,c,initial){
  if(editing&&editing.r===r&&editing.c===c&&editing.td.isConnected){
    const i=editing.td.querySelector('input');
    if(i){i.focus();if(initial!==undefined&&initial!==i.value){
      /* tecla repetida com foco perdido não pode apagar o que já foi digitado */
      i.value=(initial.length===1&&i.value&&!String(initial).startsWith('='))?i.value+initial:initial;
      editing.value=i.value;const fb=el('xlFormula');if(fb)fb.value=i.value;}
      if(i.setSelectionRange)i.setSelectionRange(i.value.length,i.value.length);}
    return;}
  if(editing&&!commitEdit())return; /* inválido: mantém a edição atual */
  const tb=tab(),st=tb.styles[ref(r,c)]||{};
  if(tb.protection.on&&!st.unlocked){toast('🔒 '+x().protected);return}
  const td=el('xlGrid').querySelector(`td[data-r="${r}"][data-c="${c}"]`);if(!td)return;
  const cur=initial!==undefined?initial:(tb.data[ref(r,c)]??'');
  editing={td,r,c,value:String(cur)};td.classList.add('editing');
  td.innerHTML=`<input class="cell-edit" value="${esc(cur)}" aria-label="${ref(r,c)}">`;
  const input=td.querySelector('input');input.focus();
  if(input.setSelectionRange)input.setSelectionRange(input.value.length,input.value.length);
  const fb0=el('xlFormula');if(fb0)fb0.value=input.value;syncFormulaButtons();
  input.addEventListener('input',()=>{editing.value=input.value;const fb=el('xlFormula');if(fb)fb.value=input.value;fxSuggest(input,td);syncFormulaButtons()});
  input.addEventListener('keydown',e=>{e.stopPropagation();
    if(e.key==='Enter'){e.preventDefault();closeFxSuggest();if(commitEdit())focusCell(r+1,c)}
    else if(e.key==='Tab'){e.preventDefault();closeFxSuggest();if(commitEdit())focusCell(r,c+(e.shiftKey?-1:1))}
    else if(e.key==='Escape'){if(el('xlFxSuggest')){closeFxSuggest();return}
      editing=null;closeFxSuggest();render();focusCell(r,c)}});
  input.addEventListener('focus',()=>{delete input.dataset.xlBlur});
  const myEdit=editing;
  input.addEventListener('blur',()=>{input.dataset.xlBlur='1';setTimeout(()=>{
    if(!input.dataset.xlBlur)return;
    if(editing===myEdit&&editing.td===td&&td.isConnected&&!input.dataset.xlNoCommit){
      const ae=document.activeElement;
      if(ae===input||ae===el('xlFormula'))return;
      if(ae===td){input.focus();return} /* foco caiu p/ a própria célula: continua editando */
      commitEdit()}},120)});
}
function commitEdit(){
  if(!editing)return true;
  const{td,r,c}=editing,input=td.querySelector('input');
  const fb=el('xlFormula');
  /* valor digitado vive em editing.value: se o input foi zerado por um
     render/foco no meio do caminho, o Enter NÃO pode gravar vazio */
  let val=(input&&input.isConnected&&input.value!=='')?input.value
    :((editing.value??'')!==''?editing.value:(input?input.value:(fb?fb.value:'')));
  closeFxSuggest();const ok=commitValue(r,c,val);
  if(!ok){
    /* validação/proteção recusou: NÃO descarta o que foi digitado —
       continua editando a mesma célula para a pessoa corrigir (Esc cancela) */
    editing.value=String(val);
    if(input&&input.isConnected){input.value=String(val);delete input.dataset.xlBlur;
      input.focus();
      if(input.setSelectionRange)input.setSelectionRange(input.value.length,input.value.length)}
    if(fb)fb.value=String(val);
    syncFormulaButtons();return false;
  }
  if(input){input.dataset.xlNoCommit='1';delete input.dataset.xlBlur}
  editing=null;
  /* verificação: gravou mesmo? se algo apagou, força e sincroniza legado */
  if(ok&&String(val).trim()!==''&&tab().data[ref(r,c)]!==String(val).trim()){
    setCell(r,c,String(val).trim(),true);changed();}
  if(ok){const p=proj();p.sheet=p.sheet||{rows:ROWS,cols:COLS,data:{}};
    p.sheet.data=p.sheet.data||{};
    if(String(val).trim()==='')delete p.sheet.data[ref(r,c)];
    else p.sheet.data[ref(r,c)]=String(val).trim();}
  render();focusCell(r,c);syncFormulaButtons();return ok;
}
function copySel(cut){
  const rows=[],styles=[];
  for(let r=sel.r1;r<=sel.r2;r++){const row=[],srow=[];
    for(let c=sel.c1;c<=sel.c2;c++){row.push(tab().data[ref(r,c)]??'');srow.push(JSON.parse(JSON.stringify(tab().styles[ref(r,c)]||{})))}
    rows.push(row);styles.push(srow)}
  clip={rows,styles,r:sel.r1,c:sel.c1,cut:!!cut};
  const tsv=rows.map(r=>r.join('\t')).join('\n');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(tsv).catch(()=>{});
  if(cut){snapshot();eachSel((r,c)=>setCell(r,c,''));changed();render()}
  toast(x().done);
}
async function pasteSel(mode){
  let text='';
  if(!clip&&navigator.clipboard&&navigator.clipboard.readText){try{text=await navigator.clipboard.readText()}catch(e){}}
  let rows;
  if(clip)rows=clip.rows;
  else if(text)rows=text.replace(/\r/g,'').split('\n').filter((v,i,a)=>!(i===a.length-1&&v==='')).map(r=>r.split('\t'));
  else{toast('—');return}
  snapshot();const tb=tab();
  rows.forEach((row,dr)=>row.forEach((v,dc)=>{
    const r=anchor.r+dr,c=anchor.c+dc;if(r>=ROWS||c>=COLS)return;
    if(mode==='formats'){if(clip&&clip.styles)tb.styles[ref(r,c)]=JSON.parse(JSON.stringify(clip.styles[dr][dc]));return}
    let val=v;
    if(mode==='values'&&clip){const srcR=clip.r+dr,srcC=clip.c+dc;val=String(cellVal(srcR,srcC)??'')}
    else if(val&&String(val).startsWith('=')&&clip&&!clip.cut)val=SE().shiftFormula(val,c-clip.c,r-clip.r);
    setCell(r,c,val,true);
    if(mode!=='values'&&clip&&clip.styles)tb.styles[ref(r,c)]=JSON.parse(JSON.stringify(clip.styles[dr][dc]));
    if(mode==='transpose')return;
  }));
  if(mode==='transpose'&&clip){ /* refaz transposto */
    clip.rows.forEach((row,dr)=>row.forEach((v,dc)=>{const r=anchor.r+dc,c=anchor.c+dr;
      if(r<ROWS&&c<COLS)setCell(r,c,v,true)}));
  }
  sel={r1:anchor.r,c1:anchor.c,r2:Math.min(ROWS-1,anchor.r+rows.length-1),c2:Math.min(COLS-1,anchor.c+(rows[0]?rows[0].length-1:0))};
  if(clip&&clip.cut)clip=null;
  changed();render();focusCell(anchor.r,anchor.c,true);
}
function shiftData(axis,at,delta,onlySel){
  const tb=tab();
  const moveObj=obj=>{const out={};for(const k in obj){const p=parseRef0(k);if(!p){out[k]=obj[k];continue}
    let r=p.row,c=p.col;const v=axis==='row'?r:c;
    if(onlySel&&!(r>=sel.r1&&r<=sel.r2&&c>=sel.c1&&c<=sel.c2)){out[k]=obj[k];continue}
    if(delta<0&&v===at)continue;
    if(v>=at+(delta<0?1:0)){if(axis==='row')r+=delta;else c+=delta}
    if(r>=0&&c>=0&&r<ROWS&&c<COLS)out[ref(r,c)]=obj[k]}return out};
  tb.data=moveObj(tb.data);tb.styles=moveObj(tb.styles);tb.comments=moveObj(tb.comments||{});
}
function sortRange(desc,byCol,hasHeader){
  snapshot();const tb=tab(),c=byCol!=null?byCol:anchor.c;
  let r1=sel.r1,r2=sel.r2;
  if(sel.r1===sel.r2){const ex=extent(tb);r1=hasHeader?1:0;r2=ex.maxR}
  else if(hasHeader)r1++;
  const rows=[];
  for(let r=r1;r<=r2;r++){const row=[];let any=false;
    for(let cc=sel.c1;cc<=sel.c2;cc++){row.push({d:tb.data[ref(r,cc)],s:tb.styles[ref(r,cc)]});if(row[row.length-1].d!==undefined)any=true}
    if(any)rows.push(row)}
  const idx=c-sel.c1;
  const val=row=>{const raw=row[idx]&&row[idx].d;if(raw===undefined)return'';
    const n=parseFloat(String(raw).replace(',','.'));return isNaN(n)?String(raw).toLowerCase():n};
  rows.sort((a,b)=>{const va=val(a),vb=val(b);
    const cmp=typeof va==='number'&&typeof vb==='number'?va-vb:String(va).localeCompare(String(vb),L());
    return desc?-cmp:cmp});
  rows.forEach((row,i)=>{const r=r1+i;row.forEach((cell,j)=>{const cc=sel.c1+j;
    if(cell.d===undefined)delete tb.data[ref(r,cc)];else tb.data[ref(r,cc)]=cell.d;
    if(cell.s)tb.styles[ref(r,cc)]=cell.s;else delete tb.styles[ref(r,cc)]})});
  changed();render();toast(x().done);
}
function applyFilter(){
  const tb=tab();
  if(tb.filter){snapshot();tb.filter=null;tb.hiddenRows=[];changed();render();return}
  const ex=extent(tb);
  tb.filter={c:anchor.c,r1:sel.r1,r2:Math.max(sel.r2,ex.maxR),values:null};
  changed();render();filterPanel();
}
function filterPanel(){
  const tb=tab();if(!tb.filter){applyFilter();return}
  const c=tb.filter.c,vals=new Set();
  for(let r=tb.filter.r1+1;r<=tb.filter.r2;r++){const v=cellVal(r,c);if(v!==''&&v!=null)vals.add(String(v))}
  const s=panel(t('filter')+' — '+colName(c),`<div class="xl-list" id="xlFilterVals">
    ${[...vals].sort().map(v=>`<label class="xl-item"><input type="checkbox" value="${esc(v)}" ${!tb.filter.values||tb.filter.values.includes(v)?'checked':''}><span>${esc(v)}</span></label>`).join('')||'<p>—</p>'}
    </div><div class="xl-row"><button type="button" class="xl-btn" id="xlFilterApply">${x().apply}</button>
    <button type="button" class="xl-btn" id="xlFilterClear">${t('clearFilter')}</button></div>`);
  s.querySelector('#xlFilterApply').onclick=()=>{snapshot();
    const chosen=[...s.querySelectorAll('input:checked')].map(i=>i.value);
    tb.filter.values=chosen;tb.hiddenRows=[];
    for(let r=tb.filter.r1+1;r<=tb.filter.r2;r++){const v=String(cellVal(r,c)??'');
      if(v!==''&&!chosen.includes(v))tb.hiddenRows.push(r)}
    changed();render()};
  s.querySelector('#xlFilterClear').onclick=()=>exec('clearFilter');
}
function loadXlsxLib(){
  if(window.XLSX)return Promise.resolve(window.XLSX);
  return new Promise((res,rej)=>{const sc=document.createElement('script');
    sc.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    sc.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';sc.crossOrigin='anonymous';sc.referrerPolicy='no-referrer';
    sc.onload=()=>res(window.XLSX);sc.onerror=rej;document.head.appendChild(sc);
    setTimeout(()=>{if(!window.XLSX)rej(new Error('timeout'))},12000)});
}
function exportCsv(){
  const tb=tab(),ex=extent(tb),rows=[];
  for(let r=0;r<=ex.maxR;r++){const row=[];for(let c=0;c<=ex.maxC;c++)row.push(cellVal(r,c));rows.push(row)}
  download((proj().title||'planilha')+'-'+tb.name+'.csv','\ufeff'+SE().toCSV(rows),'text/csv;charset=utf-8');
  toast(x().done);
}
async function exportXlsx(){
  try{const XLSX=await loadXlsxLib();const book=XLSX.utils.book_new();
    wb().sheets.forEach((tb,si)=>{const aoa=[],ex=extent(tb);
      for(let r=0;r<=ex.maxR;r++){const row=[];for(let c=0;c<=ex.maxC;c++){
        const raw=tb.data[ref(r,c)];
        row.push(raw&&String(raw).startsWith('=')?SE().evaluateCell(wb(),si,ref(r,c)):(raw??''))}aoa.push(row)}
      XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(aoa),tb.name.slice(0,31))});
    XLSX.writeFile(book,(proj().title||'planilha')+'.xlsx');toast(x().done);
  }catch(e){toast('⚠ XLSX: '+(L()==='en'?'offline? Use CSV.':'sem internet? Use CSV.'))}
}
async function importFile(f){
  if(!f)return;
  try{checkSheetFile(f);
    let workbook;
    if(/\.xlsx?$/.test(f.name)){const XLSX=await loadXlsxLib();
      const book=XLSX.read(await f.arrayBuffer());
      const all=book.SheetNames.map(name=>XLSX.utils.sheet_to_json(book.Sheets[name],{header:1,raw:true}));
      checkSheetSize(all);
      workbook={active:0,names:{},history:[],changes:[],macros:[],sheets:book.SheetNames.map((name,si)=>{
        const tb=blankTab(String(name).slice(0,31));
        all[si].forEach((row,r)=>row.forEach((v,c)=>{if(v!==undefined&&v!=='')tb.data[ref(r,c)]=importCellValue(v,true)}));return tb})};
    }else{const rows=SE().parseCSV(await f.text());checkSheetSize([rows]);
      const tb=blankTab(f.name.replace(/\.[^.]+$/,'').slice(0,31)||'Planilha1');
      rows.forEach((row,r)=>row.forEach((v,c)=>{if(v!=='')tb.data[ref(r,c)]=importCellValue(v,false)}));
      workbook={active:0,names:{},history:[],changes:[],macros:[],sheets:[tb]}}
    snapshot();proj().workbook=workbook;
    proj().title=f.name.replace(/\.[^.]+$/,'').slice(0,300);anchor={r:0,c:0};sel={r1:0,c1:0,r2:0,c2:0};
    changed();build();toast(x().done);
  }catch(e){toast('⚠ '+(L()==='en'?'Could not import. Use CSV/XLSX up to 10 MB.':'Não foi possível importar. Use CSV/XLSX de até 10 MB.'))}
}
/* ---------- painéis ---------- */
function findPanel(replace){
  const s=panel(t('findSelect'),`<div class="xl-row">
    <input type="text" id="xlFindQ" placeholder="${L()==='en'?'Find':'Localizar'}" aria-label="Find">
    ${replace?`<input type="text" id="xlFindR" placeholder="${L()==='en'?'Replace with':'Substituir por'}">`:''}
    <label><input type="checkbox" id="xlFindAll"> ${L()==='en'?'All sheets':'Todas as planilhas'}</label>
    <button type="button" class="xl-btn" id="xlFindGo">${L()==='en'?'Find all':'Localizar tudo'}</button>
    ${replace?`<button type="button" class="xl-btn" id="xlFindRep">${L()==='en'?'Replace all':'Substituir tudo'}</button>`:''}
    </div><div class="xl-list" id="xlFindOut"></div>`);
  const search=()=>{
    const q=s.querySelector('#xlFindQ').value.toLowerCase();const out=[];
    if(!q)return out;
    const sheets=s.querySelector('#xlFindAll').checked?wb().sheets:[tab()];
    sheets.forEach((tb,si)=>Object.keys(tb.data).forEach(k=>{
      if(String(tb.data[k]).toLowerCase().includes(q))out.push({sheet:tb.name,si:wb().sheets.indexOf(tb),cell:k,val:tb.data[k]})}));
    return out;
  };
  s.querySelector('#xlFindGo').onclick=()=>{
    const out=search();
    s.querySelector('#xlFindOut').innerHTML=out.length?out.map((o,i)=>
      `<div class="xl-item"><span>${esc(o.sheet)}!${o.cell} — ${esc(o.val)}</span>
       <button type="button" class="xl-btn" data-go="${i}">${L()==='en'?'Go':'Ir'}</button></div>`).join(''):'<p>0</p>';
    s.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const o=out[+b.dataset.go];
      wb().active=o.si;const p=parseRef0(o.cell);render();focusCell(p.row,p.col)});
  };
  const rep=s.querySelector('#xlFindRep');
  if(rep)rep.onclick=()=>{const q=s.querySelector('#xlFindQ').value,rp=s.querySelector('#xlFindR').value;
    if(!q)return;snapshot();let n=0;
    const sheets=s.querySelector('#xlFindAll').checked?wb().sheets:[tab()];
    sheets.forEach(tb=>Object.keys(tb.data).forEach(k=>{
      if(String(tb.data[k]).includes(q)){tb.data[k]=String(tb.data[k]).split(q).join(rp);n++}}));
    changed();render();toast(n+' ✓')};
  s.querySelector('#xlFindQ').focus();
}
function fxPanel(category){
  const all=SE().functionNames||[];
  const cats={financial:['VP','VF','TAXA','NPER','PGTO','PV','FV','RATE','NPER','PMT'],
    logical:['SE','E','OU','NÃO','IF','AND','OR','NOT','SEERRO','IFERROR'],
    textFx:['CONCAT','TEXTO','ESQUERDA','DIREITA','EXT.TEXTO','MAIÚSCULA','MINÚSCULA','NÚM.CARACT','LEFT','RIGHT','MID','UPPER','LOWER','LEN'],
    dateTime:['HOJE','AGORA','DATA','ANO','MÊS','DIA','TODAY','NOW','DATE','YEAR','MONTH','DAY'],
    lookup:['PROCV','ÍNDICE','CORRESP','VLOOKUP','INDEX','MATCH','PROCH','HLOOKUP'],
    mathTrig:['SOMA','MÉDIA','ARRED','ABS','RAIZ','POTÊNCIA','SUM','AVERAGE','ROUND','SQRT','POWER','PI','SEN','COS','SIN']};
  let list=category&&cats[category]?all.filter(f=>cats[category].includes(f.toUpperCase())):all;
  if(!list.length)list=all;
  const s=panel(t('insertFx'),`<div class="xl-row">
    <input type="text" id="xlFxQ" placeholder="${L()==='en'?'Search function':'Buscar função'}" aria-label="fx">
    </div><div class="xl-list" id="xlFxList" style="max-height:44dvh;overflow:auto"></div>`);
  const draw=q=>{
    const items=list.filter(f=>!q||f.toLowerCase().includes(q.toLowerCase())).slice(0,120);
    s.querySelector('#xlFxList').innerHTML=items.map(f=>
      `<div class="xl-item"><span><b>${esc(f)}</b></span>
       <button type="button" class="xl-btn" data-fx="${esc(f)}">${x().add}</button></div>`).join('')||'<p>—</p>';
    s.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{
      const sep=L()==='en'?',' :';';
      startEdit(anchor.r,anchor.c,'='+b.dataset.fx+'('+rangeRef(sel)+(sel.r1===sel.r2&&sel.c1===sel.c2?'':')'));
      const inp=el('xlGrid').querySelector('.cell-edit');
      if(inp&&sel.r1===sel.r2&&sel.c1===sel.c2)inp.value='='+b.dataset.fx+'(';
      s.classList.remove('show');
    });
  };
  draw('');
  s.querySelector('#xlFxQ').addEventListener('input',e=>draw(e.target.value));
}
function namesPanel(){
  const w=wb();
  const s=panel(t('nameMgr'),`<div class="xl-list">
    ${Object.keys(w.names).map(n=>`<div class="xl-item"><span><b>${esc(n)}</b> = ${esc(w.names[n])}</span>
      <button type="button" class="xl-btn" data-delname="${esc(n)}">${x().delete}</button></div>`).join('')||'<p>—</p>'}
    </div><div class="xl-row"><input type="text" id="xlNameNew" placeholder="Nome">
    <input type="text" id="xlNameRef" value="${esc(tab().name)}!${rangeRef(sel)}">
    <button type="button" class="xl-btn" id="xlNameAdd">${x().add}</button></div>`);
  s.querySelector('#xlNameAdd').onclick=()=>{const n=s.querySelector('#xlNameNew').value.trim();
    if(!/^[A-Za-z_][\w.]*$/.test(n)){toast('⚠');return}
    snapshot();w.names[n]=s.querySelector('#xlNameRef').value.trim();changed();namesPanel();toast(x().done)};
  s.querySelectorAll('[data-delname]').forEach(b=>b.onclick=()=>{snapshot();delete w.names[b.dataset.delname];changed();namesPanel()});
}
function validationPanel(){
  const s=panel(t('validation'),`<div class="xl-row">
    <select id="xlValType"><option value="list">Lista</option><option value="number">Número</option>
    <option value="date">Data</option><option value="textLength">Comprimento do texto</option></select>
    <input type="text" id="xlValItems" placeholder="Sim,Não,Talvez" aria-label="Itens">
    <input type="number" id="xlValMin" placeholder="Mín" style="width:90px">
    <input type="number" id="xlValMax" placeholder="Máx" style="width:90px">
    <input type="text" id="xlValMsg" placeholder="Mensagem de erro">
    <button type="button" class="xl-btn" id="xlValApply">${x().apply} (${rangeRef(sel)})</button>
    <button type="button" class="xl-btn" id="xlValClear">${t('clear')}</button></div>
    <div class="xl-list">${(tab().validations||[]).map((v,i)=>`<div class="xl-item"><span>${ref(v.r1,v.c1)}:${ref(v.r2,v.c2)} — ${v.type}</span>
      <button type="button" class="xl-btn" data-delval="${i}">${x().delete}</button></div>`).join('')}</div>`);
  s.querySelector('#xlValApply').onclick=()=>{snapshot();
    tab().validations.push({r1:sel.r1,c1:sel.c1,r2:sel.r2,c2:sel.c2,type:s.querySelector('#xlValType').value,
      items:s.querySelector('#xlValItems').value.split(',').map(v=>v.trim()).filter(Boolean),
      min:s.querySelector('#xlValMin').value===''?null:+s.querySelector('#xlValMin').value,
      max:s.querySelector('#xlValMax').value===''?null:+s.querySelector('#xlValMax').value,
      message:s.querySelector('#xlValMsg').value});
    changed();render();validationPanel();toast(x().done)};
  s.querySelector('#xlValClear').onclick=()=>{snapshot();
    tab().validations=tab().validations.filter(v=>v.r2<sel.r1||v.r1>sel.r2||v.c2<sel.c1||v.c1>sel.c2);
    changed();render();validationPanel()};
  s.querySelectorAll('[data-delval]').forEach(b=>b.onclick=()=>{snapshot();tab().validations.splice(+b.dataset.delval,1);changed();render();validationPanel()});
}
function condPanel(type){
  const s=panel(t('condFmt'),`<div class="xl-row">
    <select id="xlCondType">${['gt','lt','between','eq','text','top10','databar','colorscale'].map(v=>
      `<option value="${v}" ${type===v?'selected':''}>${{gt:'Maior que',lt:'Menor que',between:'Entre',eq:'Igual a',text:'Texto contém',top10:'10 primeiros',databar:'Barras de dados',colorscale:'Escalas de cor'}[v]}</option>`).join('')}</select>
    <input type="text" id="xlCondV1" placeholder="Valor" style="width:110px">
    <input type="text" id="xlCondV2" placeholder="e" style="width:90px">
    <input type="color" class="xl-color" id="xlCondBg" value="#f7c873" aria-label="Cor">
    <button type="button" class="xl-btn" id="xlCondApply">${x().apply} (${rangeRef(sel)})</button>
    <button type="button" class="xl-btn" id="xlCondClear">${t('clear')}</button></div>
    <div class="xl-list">${(tab().condFmt||[]).map((v,i)=>`<div class="xl-item"><span>${ref(v.r1,v.c1)}:${ref(v.r2,v.c2)} — ${v.type} ${esc(v.v1??'')}</span>
      <button type="button" class="xl-btn" data-delcond="${i}">${x().delete}</button></div>`).join('')}</div>`);
  s.querySelector('#xlCondApply').onclick=()=>{snapshot();
    const v1=s.querySelector('#xlCondV1').value,v2=s.querySelector('#xlCondV2').value;
    tab().condFmt.push({r1:sel.r1,c1:sel.c1,r2:sel.r2,c2:sel.c2,type:s.querySelector('#xlCondType').value,
      v1:isNaN(parseFloat(v1))?v1:parseFloat(v1),v2:isNaN(parseFloat(v2))?v2:parseFloat(v2),
      bg:s.querySelector('#xlCondBg').value});
    changed();render();condPanel();toast(x().done)};
  s.querySelector('#xlCondClear').onclick=()=>{snapshot();
    tab().condFmt=tab().condFmt.filter(v=>v.r2<sel.r1||v.r1>sel.r2||v.c2<sel.c1||v.c1>sel.c2);
    changed();render();condPanel()};
  s.querySelectorAll('[data-delcond]').forEach(b=>b.onclick=()=>{snapshot();tab().condFmt.splice(+b.dataset.delcond,1);changed();render();condPanel()});
}
function commentsPanel(){
  const tb=tab(),keys=Object.keys(tb.comments||{});
  const s=panel(t('showComments'),`<div class="xl-list">
    ${keys.map(k=>`<div class="xl-item"><span><b>${k}</b> ${tb.comments[k].resolved?'✓ ':''}${esc(tb.comments[k].text)}</span>
      <button type="button" class="xl-btn" data-cgo="${k}">${L()==='en'?'Go':'Ir'}</button>
      <button type="button" class="xl-btn" data-cres="${k}">✓</button>
      <button type="button" class="xl-btn" data-cdel="${k}">${x().delete}</button></div>`).join('')||'<p>—</p>'}
    </div><div class="xl-row"><button type="button" class="xl-btn" id="xlCNew">${t('newComment')} (${ref(anchor.r,anchor.c)})</button></div>`);
  s.querySelector('#xlCNew').onclick=()=>exec('newComment');
  s.querySelectorAll('[data-cgo]').forEach(b=>b.onclick=()=>{const p=parseRef0(b.dataset.cgo);focusCell(p.row,p.col)});
  s.querySelectorAll('[data-cres]').forEach(b=>b.onclick=()=>{snapshot();tb.comments[b.dataset.cres].resolved=!tb.comments[b.dataset.cres].resolved;changed();commentsPanel()});
  s.querySelectorAll('[data-cdel]').forEach(b=>b.onclick=()=>{snapshot();delete tb.comments[b.dataset.cdel];changed();render();commentsPanel()});
}
function pageSetupPanel(){
  const pr=tab().print;
  const s=panel(t('pageSetup'),`<div class="xl-row">
    <label>${t('margins')}</label><select id="xlPsMargins">${['normal','narrow','wide'].map(v=>`<option ${pr.margins===v?'selected':''}>${v}</option>`).join('')}</select>
    <label>${t('orient')}</label><select id="xlPsOrient"><option value="portrait" ${pr.orientation==='portrait'?'selected':''}>Retrato</option><option value="landscape" ${pr.orientation==='landscape'?'selected':''}>Paisagem</option></select>
    <label>${t('pageSize')}</label><select id="xlPsSize">${['A4','A3','A5','Letter','Legal'].map(v=>`<option ${pr.size===v?'selected':''}>${v}</option>`).join('')}</select>
    <label><input type="checkbox" id="xlPsFit" ${pr.fit?'checked':''}> ${t('scaleFit')}</label>
    <label><input type="checkbox" id="xlPsGrid" ${pr.grid?'checked':''}> ${t('gridPrint')}</label>
    <label><input type="checkbox" id="xlPsHead" ${pr.headings?'checked':''}> ${t('headPrint')}</label></div>
    <div class="xl-row"><label>${t('headerFooter')}</label>
    <input type="text" id="xlPsHeader" value="${esc(pr.header||'')}" placeholder="Cabeçalho">
    <input type="text" id="xlPsFooter" value="${esc(pr.footer||'')}" placeholder="Rodapé">
    <button type="button" class="xl-btn" id="xlPsApply">${x().apply}</button>
    <button type="button" class="xl-btn" id="xlPsPrint">🖨 ${t('print')}</button></div>`);
  s.querySelector('#xlPsApply').onclick=()=>{snapshot();
    Object.assign(pr,{margins:s.querySelector('#xlPsMargins').value,orientation:s.querySelector('#xlPsOrient').value,
      size:s.querySelector('#xlPsSize').value,fit:s.querySelector('#xlPsFit').checked,
      grid:s.querySelector('#xlPsGrid').checked,headings:s.querySelector('#xlPsHead').checked,
      header:s.querySelector('#xlPsHeader').value,footer:s.querySelector('#xlPsFooter').value});
    changed();toast(x().done)};
  s.querySelector('#xlPsPrint').onclick=()=>exec('print');
}
function infoPanel(){
  const p=proj(),w=wb();let cells=0,formulas=0;
  w.sheets.forEach(tb=>Object.values(tb.data).forEach(v=>{cells++;if(String(v).startsWith('='))formulas++}));
  panel(t('info'),`<div class="xl-list">
    <div class="xl-item"><span><b>${esc(p.title||'')}</b></span></div>
    <div class="xl-item"><span>${L()==='en'?'Sheets':'Planilhas'}: ${w.sheets.length} · ${L()==='en'?'Filled cells':'Células preenchidas'}: ${cells} · ${t('formulas')}: ${formulas}</span></div>
    <div class="xl-item"><span>${L()==='en'?'Created':'Criado'}: ${new Date(p.created||Date.now()).toLocaleString(L()==='pt'?'pt-BR':L())} · ${L()==='en'?'Modified':'Modificado'}: ${new Date(p.updated||Date.now()).toLocaleString(L()==='pt'?'pt-BR':L())}</span></div>
    <div class="xl-item"><span>${L()==='en'?'Saved locally in this browser/account.':'Salvo localmente neste navegador/conta.'}</span></div></div>`);
}
function historyPanel(){
  const w=wb();
  const s=panel(t('history'),`<div class="xl-row"><button type="button" class="xl-btn" id="xlHistSave">${L()==='en'?'Save version now':'Salvar versão agora'}</button></div>
    <div class="xl-list">${w.history.map((h,i)=>`<div class="xl-item"><span>${new Date(h.at).toLocaleString(L()==='pt'?'pt-BR':L())}</span>
      <button type="button" class="xl-btn" data-hist="${i}">${L()==='en'?'Restore':'Restaurar'}</button></div>`).join('')||'<p>—</p>'}</div>`);
  s.querySelector('#xlHistSave').onclick=()=>{w.history.unshift({at:Date.now(),wb:JSON.stringify({sheets:w.sheets,active:w.active,names:w.names})});
    w.history=w.history.slice(0,20);changed();historyPanel();toast(x().done)};
  s.querySelectorAll('[data-hist]').forEach(b=>b.onclick=()=>{snapshot();
    const h=JSON.parse(w.history[+b.dataset.hist].wb);w.sheets=h.sheets;w.active=h.active;w.names=h.names||{};
    migrate(proj());changed();render();toast(x().done)});
}
/* ---------- comandos ---------- */
function autosumFn(fn){
  const names={sum:{pt:'SOMA',en:'SUM',es:'SUMA'},avg:{pt:'MÉDIA',en:'AVERAGE',es:'PROMEDIO'},
    count:{pt:'CONT.NÚM',en:'COUNT',es:'CONTAR'},max:{pt:'MÁX',en:'MAX',es:'MAX'},min:{pt:'MÍN',en:'MIN',es:'MIN'}};
  const r=Math.min(ROWS-1,sel.r2+1);
  snapshot();setCell(r,sel.c1,'='+names[fn][L()]+'('+rangeRef(sel)+')',true);
  changed();render();focusCell(r,sel.c1);
}
function fillDir(dir){
  snapshot();const tb=tab();
  if(dir==='down')for(let c=sel.c1;c<=sel.c2;c++){const src=tb.data[ref(sel.r1,c)];
    for(let r=sel.r1+1;r<=sel.r2;r++)setCell(r,c,src&&String(src).startsWith('=')?SE().shiftFormula(src,0,r-sel.r1):src,true)}
  else if(dir==='right')for(let r=sel.r1;r<=sel.r2;r++){const src=tb.data[ref(r,sel.c1)];
    for(let c=sel.c1+1;c<=sel.c2;c++)setCell(r,c,src&&String(src).startsWith('=')?SE().shiftFormula(src,c-sel.c1,0):src,true)}
  else if(dir==='up')for(let c=sel.c1;c<=sel.c2;c++){const src=tb.data[ref(sel.r2,c)];
    for(let r=sel.r1;r<sel.r2;r++)setCell(r,c,src&&String(src).startsWith('=')?SE().shiftFormula(src,0,r-sel.r2):src,true)}
  else if(dir==='left')for(let r=sel.r1;r<=sel.r2;r++){const src=tb.data[ref(r,sel.c2)];
    for(let c=sel.c1;c<sel.c2;c++)setCell(r,c,src&&String(src).startsWith('=')?SE().shiftFormula(src,c-sel.c2,0):src,true)}
  else if(dir==='series'){ /* série 1,2,3… ou datas */
    let v=parseFloat(tb.data[ref(sel.r1,sel.c1)]);if(isNaN(v))v=1;
    let i=0;eachSel((r,c)=>{if(!(r===sel.r1&&c===sel.c1))setCell(r,c,String(v+(++i)),true)});
  }
  changed();render();
}
function exec(cmd){
  if(macroRec&&cmd!=='recordMacro')macroRec.push(cmd);
  lastCmd=cmd;
  const tb=tab(),w=wb(),p=proj();
  const S=()=>{snapshot()};
  switch(cmd){
  /* arquivo */
  case 'new': createProject('sheet');showView('sheets');undoStack=[];redoStack=[];anchor={r:0,c:0};sel={r1:0,c1:0,r2:0,c2:0};build();break;
  case 'open': {const sheets=state.projects.filter(q=>q.type==='sheet');
    const s=panel(t('open'),`<div class="xl-list">${sheets.map(q=>`<div class="xl-item"><span>${esc(q.title)}</span>
      <button type="button" class="xl-btn" data-openp="${q.id}">${t('open')}</button></div>`).join('')||'<p>—</p>'}</div>
      <div class="xl-row"><button type="button" class="xl-btn" id="xlOpenFile">${t('importF')} CSV/XLSX</button></div>`);
    s.querySelectorAll('[data-openp]').forEach(b=>b.onclick=()=>{state.activeId=b.dataset.openp;persist();build();s.classList.remove('show')});
    s.querySelector('#xlOpenFile').onclick=()=>el('xlFile').click();break}
  case 'save': if(window.LunexiaDraftGuard)LunexiaDraftGuard.saveDraft();else{changed();persist();toast(x().saved)}break;
  case 'saveAs': {const c=JSON.parse(JSON.stringify(p));c.id=uid();c.title=(p.title||'Planilha')+' (cópia)';
    c.created=Date.now();c.updated=Date.now();state.projects.unshift(c);state.activeId=c.id;persist();build();toast(x().done);break}
  case 'rename': {const v=prompt(t('rename'),p.title);if(v&&v.trim()){p.title=v.trim();changed();render()}break}
  case 'share': {const url=location.href.split('#')[0];
    if(navigator.clipboard)navigator.clipboard.writeText(url).catch(()=>{});
    toast('🔗 '+url);break}
  case 'shareEmail': location.href='mailto:?subject='+encodeURIComponent(p.title||'Lunexia')+'&body='+encodeURIComponent(location.href);break;
  case 'print': {const pr=tb.print;
    let st=el('xlPrintCss');if(!st){st=document.createElement('style');st.id='xlPrintCss';document.head.appendChild(st)}
    st.textContent=`@media print{@page{size:${pr.size} ${pr.orientation};margin:${{normal:'18mm',narrow:'10mm',wide:'25mm'}[pr.margins]||'18mm'}}}`;
    window.print();break}
  case 'exportCsv': exportCsv();break;
  case 'exportXlsx': exportXlsx();break;
  case 'exportPdf': exec('print');break;
  case 'importF': case 'fromText': el('xlFile').click();break;
  case 'info': infoPanel();break;
  case 'history': historyPanel();break;
  case 'closeFile': showView('home');renderAll();break;
  case 'templateBudget': case 'templateGrades': case 'templateInventory': case 'templateSchedule': {
    const T={templateBudget:{title:'Orçamento mensal',rows:[['Categoria','Planejado','Real','Diferença'],['Moradia',1500,1500,'=B2-C2'],['Alimentação',900,860,'=B3-C3'],['Transporte',400,380,'=B4-C4'],['Lazer',300,320,'=B5-C5'],['Total','=SOMA(B2:B5)','=SOMA(C2:C5)','=B6-C6']]},
      templateGrades:{title:'Notas',rows:[['Aluno','Prova 1','Prova 2','Média'],['Ana',8,9,'=MÉDIA(B2:C2)'],['Bruno',6,7,'=MÉDIA(B3:C3)'],['Carla',10,9,'=MÉDIA(B4:C4)']]},
      templateInventory:{title:'Estoque',rows:[['Produto','Qtd','Preço','Valor'],['Item A',10,25,'=B2*C2'],['Item B',4,80,'=B3*C3'],['Total','','','=SOMA(D2:D3)']]},
      templateSchedule:{title:'Cronograma',rows:[['Tarefa','Início','Fim','Responsável'],['Planejamento','2026-12-21','2026-12-23','Amanda'],['Execução','2026-12-24','2026-12-28','Equipe']]}};
    const tpl=T[cmd];createProject('sheet',tpl.title);
    const nt=tab();tpl.rows.forEach((row,r)=>row.forEach((v,c)=>{if(v!=='')nt.data[ref(r,c)]=String(v)}));
    nt.tables.push({r1:0,c1:0,r2:tpl.rows.length-1,c2:tpl.rows[0].length-1,total:false});
    showView('sheets');build();toast(x().done);break}
  /* área de transferência */
  case 'paste': pasteSel();break;
  case 'pasteValues': pasteSel('values');break;
  case 'pasteFormats': pasteSel('formats');break;
  case 'pasteTranspose': pasteSel('transpose');break;
  case 'cut': copySel(true);break;
  case 'copy': copySel(false);break;
  case 'copyAsPicture': toast('📷 '+rangeRef(sel));copySel(false);break;
  case 'painter': painter=JSON.parse(JSON.stringify(selStyle()));toast('🖌');break;
  case 'undo': if(undoStack.length){redoStack.push(JSON.stringify(wb()));p.workbook=JSON.parse(undoStack.pop());migrate(p);changed();render()}else toast('Nada para desfazer');break;
  case 'redo': if(redoStack.length){undoStack.push(JSON.stringify(wb()));p.workbook=JSON.parse(redoStack.pop());migrate(p);changed();render()}else toast('Nada para refazer');break;
  case 'repeat': if(lastCmd&&lastCmd!=='repeat')exec(lastCmd);break;
  /* fonte/alinhamento/número */
  case 'bold': styleSel({bold:!selStyle().bold});break;
  case 'italic': styleSel({italic:!selStyle().italic});break;
  case 'underline': styleSel({underline:!selStyle().underline});break;
  case 'strike': styleSel({strike:!selStyle().strike});break;
  case 'borders': styleSel({border:selStyle().border?'':'all'});break;
  case 'alignL': styleSel({align:'left'});break;
  case 'alignC': styleSel({align:'center'});break;
  case 'alignR': styleSel({align:'right'});break;
  case 'alignT': styleSel({valign:'top'});break;
  case 'alignM': styleSel({valign:'middle'});break;
  case 'alignB': styleSel({valign:'bottom'});break;
  case 'wrap': styleSel({wrap:!selStyle().wrap});break;
  case 'indent': styleSel({indent:Math.min(10,(selStyle().indent||0)+1)});break;
  case 'outdent': styleSel({indent:Math.max(0,(selStyle().indent||0)-1)});break;
  case 'merge': S();tb.merges=tb.merges.filter(m=>m.r2<sel.r1||m.r1>sel.r2||m.c2<sel.c1||m.c1>sel.c2);
    if(sel.r1!==sel.r2||sel.c1!==sel.c2)tb.merges.push({r1:sel.r1,c1:sel.c1,r2:sel.r2,c2:sel.c2});
    eachSel((r,c)=>{tb.styles[ref(r,c)]=Object.assign({},tb.styles[ref(r,c)],{align:'center',valign:'middle'})});
    changed();render();break;
  case 'unmerge': S();tb.merges=tb.merges.filter(m=>!(anchor.r>=m.r1&&anchor.r<=m.r2&&anchor.c>=m.c1&&anchor.c<=m.c2));changed();render();break;
  case 'fmtCurrency': styleSel({fmt:'currency'});break;
  case 'fmtPercent': styleSel({fmt:'percent'});break;
  case 'fmtComma': styleSel({fmt:'number'});break;
  case 'decInc': styleSel({decimals:Math.min(10,(selStyle().decimals??2)+1)});break;
  case 'decDec': styleSel({decimals:Math.max(0,(selStyle().decimals??2)-1)});break;
  case 'condFmt': condPanel();break;
  case 'formatTable': case 'table': S();
    tb.tables=tb.tables.filter(x2=>x2.r2<sel.r1||x2.r1>sel.r2||x2.c2<sel.c1||x2.c1>sel.c2);
    tb.tables.push({r1:sel.r1,c1:sel.c1,r2:sel.r2,c2:sel.c2,total:false});
    tb.filter={c:sel.c1,r1:sel.r1,r2:sel.r2,values:null};changed();render();toast(x().done);break;
  case 'tableTotal': S();{const t2=tb.tables.find(x2=>anchor.r>=x2.r1&&anchor.r<=x2.r2&&anchor.c>=x2.c1&&anchor.c<=x2.c2);
    if(t2){t2.total=!t2.total;if(t2.total)for(let c=t2.c1;c<=t2.c2;c++)
      if(typeof cellVal(t2.r1+1,c)==='number')setCell(t2.r2,c,'=SOMA('+ref(t2.r1+1,c)+':'+ref(t2.r2-1,c)+')',true)}}
    changed();render();break;
  case 'cellStyles': break; /* via menu */
  /* células */
  case 'insRow': S();shiftData('row',anchor.r,1);changed();render();break;
  case 'insCol': S();shiftData('col',anchor.c,1);changed();render();break;
  case 'insCellsDown': S();shiftData('row',anchor.r,1,true);changed();render();break;
  case 'insSheet': exec('addSheet');break;
  case 'delRow': S();shiftData('row',anchor.r,-1);changed();render();break;
  case 'delCol': S();shiftData('col',anchor.c,-1);changed();render();break;
  case 'delCellsUp': S();shiftData('row',anchor.r,-1,true);changed();render();break;
  case 'delSheet':{const idx=w.active,name=tb.name;
    const doDel=()=>{S();w.sheets.splice(idx,1);
      if(!w.sheets.length)w.sheets.push(blankTab(L()==='en'?'Sheet1':L()==='es'?'Hoja1':'Planilha1'));
      w.active=Math.max(0,Math.min(idx,w.sheets.length-1));anchor={r:0,c:0};sel={r1:0,c1:0,r2:0,c2:0};changed();render();
      toast('🗑️ '+(L()==='en'?'Sheet deleted. A new blank sheet is ready to edit.':L()==='es'?'Hoja eliminada. Hoja nueva en blanco lista para editar.':'Página excluída. Planilha nova em branco pronta para editar.'))};
    if(window.LunexiaDelete&&window.LunexiaDelete.confirm)
      window.LunexiaDelete.confirm((L()==='en'?'Delete sheet “':L()==='es'?'¿Eliminar la hoja “':'Excluir a página “')+name+'”?',
       L()==='en'?'This sheet will be permanently deleted. If it is the last one, a new blank sheet is created, ready to edit.':L()==='es'?'Esta hoja se eliminará definitivamente. Si es la última, se crea una nueva en blanco, lista para editar.':'Esta página será apagada definitivamente. Se for a última, uma nova em branco é criada, pronta para editar.').then(ok=>{if(ok)doDel()});
    else if(confirm(t('delete')+' '+name+'?'))doDel();
   }break;
  case 'addSheet': S();{let n=w.sheets.length+1,name='Planilha'+n;
    while(w.sheets.some(s=>s.name===name))name='Planilha'+(++n);
    w.sheets.push(blankTab(name));w.active=w.sheets.length-1;anchor={r:0,c:0};sel={r1:0,c1:0,r2:0,c2:0};changed();render()}break;
  case 'rowHeight': {const v=prompt(t('rowHeight')+' (px)',tb.rowHeights[anchor.r]||32);
    if(v){S();for(let r=sel.r1;r<=sel.r2;r++)tb.rowHeights[r]=Math.max(18,Math.min(240,+v||32));changed();render()}break}
  case 'colWidth': {const v=prompt(t('colWidth')+' (px)',tb.colWidths[anchor.c]||104);
    if(v){S();for(let c=sel.c1;c<=sel.c2;c++)tb.colWidths[c]=Math.max(36,Math.min(480,+v||104));changed();render()}break}
  case 'autofitRow': S();for(let r=sel.r1;r<=sel.r2;r++)delete tb.rowHeights[r];changed();render();break;
  case 'autofitCol': S();for(let c=sel.c1;c<=sel.c2;c++){let mx=64;
      for(let r=0;r<ROWS;r++){const v=String(cellVal(r,c)??'');mx=Math.max(mx,Math.min(360,v.length*9+20))}
      tb.colWidths[c]=mx}changed();render();break;
  case 'hideRows': S();for(let r=sel.r1;r<=sel.r2;r++)if(!tb.hiddenRows.includes(r))tb.hiddenRows.push(r);changed();render();break;
  case 'showRows': S();tb.hiddenRows=[];changed();render();break;
  case 'hideCols': S();for(let c=sel.c1;c<=sel.c2;c++)if(!tb.hiddenCols.includes(c))tb.hiddenCols.push(c);changed();render();break;
  case 'showCols': S();tb.hiddenCols=[];changed();render();break;
  case 'tabColor': {const v=prompt(t('tabColor')+' (#rrggbb)',tb.tabColor||'#6d5cff');
    if(v){S();tb.tabColor=v;changed();render()}break}
  case 'formatCells': {const st=selStyle();
    const s=panel(t('formatCells'),`<div class="xl-row">
      <label>${t('number')}</label><select id="xlFcFmt">${['general','number','currency','accounting','percent','date','time','fraction','scientific','text'].map(f=>`<option ${st.fmt===f?'selected':''}>${f}</option>`).join('')}</select>
      <label>${t('font')}</label><select id="xlFcFont">${['Calibri','Arial','Georgia','Verdana','Times New Roman'].map(f=>`<option ${st.font===f?'selected':''}>${f}</option>`).join('')}</select>
      <label><input type="checkbox" id="xlFcLock" ${st.unlocked?'':'checked'}> 🔒</label>
      <button type="button" class="xl-btn" id="xlFcApply">${x().apply}</button></div>`);
    s.querySelector('#xlFcApply').onclick=()=>styleSel({fmt:s.querySelector('#xlFcFmt').value,
      font:s.querySelector('#xlFcFont').value,unlocked:!s.querySelector('#xlFcLock').checked});
    break}
  /* edição */
  case 'autosum': autosumFn('sum');break;
  case 'fillDown': fillDir('down');break;
  case 'fillRight': fillDir('right');break;
  case 'fillUp': fillDir('up');break;
  case 'fillLeft': fillDir('left');break;
  case 'fillSeries': fillDir('series');break;
  case 'clearAll': case 'clearContents': {
    /* planilha protegida: célula bloqueada NÃO apaga (sem force);
       as desbloqueadas da seleção apagam normalmente */
    let blocked=0;const targets=[];
    eachSel((r,c)=>{if(lockedCell(r,c)){if(tb.data[ref(r,c)]!==undefined||(cmd==='clearAll'&&(tb.styles[ref(r,c)]||tb.comments[ref(r,c)])))blocked++}
      else targets.push([r,c])});
    if(targets.length){S();targets.forEach(([r,c])=>{setCell(r,c,'');
      if(cmd==='clearAll'){delete tb.styles[ref(r,c)];delete tb.comments[ref(r,c)]}});changed()}
    if(blocked)toast('🔒 '+x().protected);
    render();break}
  case 'clearFormats': S();eachSel((r,c)=>delete tb.styles[ref(r,c)]);changed();render();break;
  case 'clearComments': S();eachSel((r,c)=>delete tb.comments[ref(r,c)]);changed();render();break;
  case 'sortAsc': sortRange(false);break;
  case 'sortDesc': sortRange(true);break;
  case 'sortCustom': {const s=panel(t('sortCustom'),`<div class="xl-row">
      <label>${L()==='en'?'Column':'Coluna'}</label><input type="text" id="xlSortCol" value="${colName(anchor.c)}" style="width:70px">
      <select id="xlSortDir"><option value="asc">A→Z</option><option value="desc">Z→A</option></select>
      <label><input type="checkbox" id="xlSortHeader" checked> ${L()==='en'?'Header row':'Linha de cabeçalho'}</label>
      <button type="button" class="xl-btn" id="xlSortGo">${x().apply}</button></div>`);
    s.querySelector('#xlSortGo').onclick=()=>{const col=SE().colIndex(s.querySelector('#xlSortCol').value.toUpperCase())-1;
      sortRange(s.querySelector('#xlSortDir').value==='desc',Math.max(0,col),s.querySelector('#xlSortHeader').checked)};
    break}
  case 'filter': applyFilter();break;
  case 'clearFilter': S();tb.filter=null;tb.hiddenRows=[];changed();render();break;
  case 'find': findPanel(false);break;
  case 'replace': findPanel(true);break;
  case 'goTo': {const v=prompt('Ir para (ex.: B10 ou Nome)',ref(anchor.r,anchor.c));
    if(v){const named=w.names[v.trim()];
      const target=named?named.split('!').pop():v;const p=parseRef0(target);
      if(p)focusCell(p.row,p.col);else toast('⚠')}break}
  case 'selectAll': anchor={r:0,c:0};sel={r1:0,c1:0,r2:ROWS-1,c2:COLS-1};render();break;
  case 'selectFormulas': {const cells=Object.keys(tb.data).filter(k=>String(tb.data[k]).startsWith('='));
    toast(cells.length+' fx');if(cells[0]){const p=parseRef0(cells[0]);focusCell(p.row,p.col)}break}
  case 'selectComments': {const cells=Object.keys(tb.comments||{});toast(cells.length+' 💬');
    if(cells[0]){const p=parseRef0(cells[0]);focusCell(p.row,p.col)}break}
  case 'selectBlanks': {let found=null;outer:for(let r=sel.r1;r<=sel.r2;r++)for(let c=sel.c1;c<=sel.c2;c++)
      if(!tb.data[ref(r,c)]){found={r,c};break outer}
    if(found)focusCell(found.r,found.c);toast(found?ref(found.r,found.c):'—');break}
  /* inserir */
  case 'pivot': {const ex=extent(tb);if(ex.maxR<1){toast(x().needNum);break}
    let pc=anchor.c;
    const hasNum=c=>{for(let r=1;r<=ex.maxR;r++)if(typeof cellVal(r,c)==='number')return true;return false};
    if(!hasNum(pc)){for(let c=1;c<=ex.maxC;c++)if(hasNum(c)){pc=c;break}}
    const groups={};
    for(let r=1;r<=ex.maxR;r++){const key=String(cellVal(r,0)??'');const v=cellVal(r,pc);
      if(key&&typeof v==='number')groups[key]=(groups[key]||0)+v}
    const keys=Object.keys(groups);if(!keys.length){toast(x().needNum);break}
    S();const nt=blankTab('Dinâmica'+(w.sheets.length+1));
    nt.data.A1=String(cellVal(0,0)||'Categoria');nt.data.B1='Total '+colName(pc);
    keys.forEach((k,i)=>{nt.data['A'+(i+2)]=k;nt.data['B'+(i+2)]=String(groups[k])});
    nt.data['A'+(keys.length+2)]='Total';nt.data['B'+(keys.length+2)]='=SOMA(B2:B'+(keys.length+1)+')';
    nt.tables.push({r1:0,c1:0,r2:keys.length+1,c2:1,total:true});
    w.sheets.push(nt);w.active=w.sheets.length-1;changed();render();toast(x().done);break}
  case 'slicer': {const t2=tb.tables[0];if(!t2){toast(t('table')+'?');break}
    const vals=new Set();for(let r=t2.r1+1;r<=t2.r2;r++){const v=cellVal(r,t2.c1);if(v)vals.add(String(v))}
    const s=panel(t('slicer'),`<div class="xl-list">${[...vals].map(v=>
      `<button type="button" class="xl-btn" data-slice="${esc(v)}">${esc(v)}</button>`).join('')}
      <button type="button" class="xl-btn" data-slice="">✕ ${t('clearFilter')}</button></div>`);
    s.querySelectorAll('[data-slice]').forEach(b=>b.onclick=()=>{S();tb.hiddenRows=[];
      if(b.dataset.slice)for(let r=t2.r1+1;r<=t2.r2;r++)
        if(String(cellVal(r,t2.c1))!==b.dataset.slice)tb.hiddenRows.push(r);
      changed();render()});break}
  case 'pictures': el('xlImgFile').click();break;
  case 'pictureUrl': {const raw=prompt('URL da imagem','https://');
    const u=window.LunexiaSecurity?window.LunexiaSecurity.safeImageUrl(raw||''):null;
    if(u){S();tb.objects.push({kind:'image',src:u,title:'Imagem',x:70,y:70,w:380,h:260});changed();render()}
    else if(raw)toast('⚠ Use uma URL https de imagem.');break}
  case 'link': {const raw=prompt(t('link')+' (URL ou #Planilha!A1)','https://');
    const u=raw&&(raw.startsWith('#')?raw.slice(0,200):(window.LunexiaSecurity?window.LunexiaSecurity.safeUrl(raw):null));
    if(u){S();const cur=tb.data[ref(anchor.r,anchor.c)]||u;
      setCell(anchor.r,anchor.c,cur,true);
      tb.styles[ref(anchor.r,anchor.c)]=Object.assign({},selStyle(),{link:u,color:'#8ab4ff',underline:true});
      changed();render()}else if(raw)toast('⚠ Link inválido. Use https, e-mail ou #Planilha!A1.');break}
  case 'comment': case 'newComment': {const k=ref(anchor.r,anchor.c);
    const v=prompt(t('comment'),(tb.comments[k]&&tb.comments[k].text)||'');
    if(v!=null){S();if(v.trim())tb.comments[k]={text:v.trim(),at:Date.now(),resolved:false};else delete tb.comments[k];
      changed();render()}break}
  case 'textbox': S();tb.objects.push({kind:'text',title:t('textbox'),text:'Texto',x:70,y:70,w:300,h:110});changed();render();break;
  case 'headerFooter': pageSetupPanel();break;
  case 'signature': S();tb.objects.push({kind:'text',title:t('signature'),text:'_________________________\n'+(state.settings.displayName||'Assinatura'),x:70,y:200,w:320,h:90});changed();render();break;
  case 'object': {const v=prompt(t('object')+' (texto)','Objeto');
    if(v){S();tb.objects.push({kind:'text',title:t('object'),text:v,x:70,y:70,w:300,h:110});changed();render()}break}
  case 'equation': {const v=prompt(t('equation'),'x = (-b ± √(b²-4ac)) / 2a');
    if(v){S();setCell(anchor.r,anchor.c,v,true);styleSel({italic:true})}break}
  case 'symbol': break; /* via menu */
  /* layout da página */
  case 'margins': case 'orient': case 'pageSize': pageSetupPanel();break;
  case 'printArea': S();tb.print.area=rangeRef(sel);changed();toast('⬚ '+tb.print.area);break;
  case 'printTitles': S();tb.print.titles=ref(sel.r1,0)+':'+ref(sel.r2,0);changed();toast('▤ '+tb.print.titles);break;
  case 'background': {const v=prompt(t('background')+' (#rrggbb, vazio remove)',tb.print.bg||'');
    if(v!=null){S();tb.print.bg=v.trim();changed();render()}break}
  case 'scaleFit': S();tb.print.fit=!tb.print.fit;changed();toast(t('scaleFit')+': '+(tb.print.fit?'✓':'—'));break;
  case 'gridPrint': S();tb.print.grid=!tb.print.grid;changed();toast(t('gridPrint')+': '+(tb.print.grid?'✓':'—'));break;
  case 'headPrint': S();tb.print.headings=!tb.print.headings;changed();toast(t('headPrint')+': '+(tb.print.headings?'✓':'—'));break;
  /* fórmulas */
  case 'insertFx': fxPanel();break;
  case 'nameMgr': namesPanel();break;
  case 'defineName': {const v=prompt(t('defineName'),rangeRef(sel).replace(':','_'));
    if(v&&/^[A-Za-z_][\w.]*$/.test(v.trim())){S();w.names[v.trim()]=tb.name+'!'+rangeRef(sel);changed();toast('🏷 '+v.trim())}break}
  case 'tracePrec': {const raw=tb.data[ref(anchor.r,anchor.c)]||'';
    const deps=SE().getDependencies?SE().getDependencies(raw):[];
    panel(t('tracePrec'),`<div class="xl-list">${deps.map(d=>`<div class="xl-item"><span>${esc(d.sheet?d.sheet+'!':'')}${esc(d.ref||((d.from?d.from.col+','+d.from.row:'')))}</span></div>`).join('')||'<p>—</p>'}</div>`);break}
  case 'traceDep': {const me=ref(anchor.r,anchor.c),hits=[];
    w.sheets.forEach(s2=>Object.keys(s2.data).forEach(k=>{
      if(String(s2.data[k]).startsWith('=')&&new RegExp('\\b'+me+'\\b').test(s2.data[k]))hits.push(s2.name+'!'+k)}));
    panel(t('traceDep'),`<div class="xl-list">${hits.map(h=>`<div class="xl-item"><span>${esc(h)}</span></div>`).join('')||'<p>—</p>'}</div>`);break}
  case 'removeArrows': toast(x().done);break;
  case 'showFormulas': tb.view.formulas=!tb.view.formulas;changed();render();break;
  case 'errorCheck': {const errs=[];
    w.sheets.forEach((s2,si)=>Object.keys(s2.data).forEach(k=>{
      const v=SE().evaluateCell(w,si,k);if(typeof v==='string'&&v.startsWith('#'))errs.push(s2.name+'!'+k+' '+v)}));
    panel(t('errorCheck'),`<div class="xl-list">${errs.map(e=>`<div class="xl-item"><span>⚠ ${esc(e)}</span></div>`).join('')||'<p>✓ 0</p>'}</div>`);break}
  case 'evaluateFx': {const raw=tb.data[ref(anchor.r,anchor.c)]||'';
    panel(t('evaluateFx'),`<p><b>${ref(anchor.r,anchor.c)}</b> ${esc(raw)}</p><p>= <b>${esc(String(cellVal(anchor.r,anchor.c)))}</b></p>`);break}
  case 'watchWin': {const s=panel(t('watchWin'),`<div class="xl-list" id="xlWatchList"></div>
      <div class="xl-row"><button type="button" class="xl-btn" id="xlWatchAdd">${x().add} ${ref(anchor.r,anchor.c)}</button></div>`);
    w.watch=w.watch||[];
    const draw=()=>{s.querySelector('#xlWatchList').innerHTML=w.watch.map((wt,i)=>
      `<div class="xl-item"><span>${esc(wt.sheet)}!${wt.cell} = <b>${esc(String(SE().evaluateCell(w,w.sheets.findIndex(q=>q.name===wt.sheet),wt.cell)))}</b></span>
       <button type="button" class="xl-btn" data-wdel="${i}">${x().delete}</button></div>`).join('')||'<p>—</p>';
      s.querySelectorAll('[data-wdel]').forEach(b=>b.onclick=()=>{w.watch.splice(+b.dataset.wdel,1);changed();draw()})};
    draw();
    s.querySelector('#xlWatchAdd').onclick=()=>{w.watch.push({sheet:tb.name,cell:ref(anchor.r,anchor.c)});changed();draw()};
    break}
  case 'calcOpts': break;
  case 'calcNow': render();toast('▶ '+x().done);break;
  /* dados */
  case 'queries': panel(t('queries'),`<p>${L()==='en'?'Local workbook: no external connections. Import CSV/XLSX in File.':'Pasta local: sem conexões externas. Importe CSV/XLSX em Arquivo.'}</p>`);break;
  case 'textCols': {const sep=prompt(t('textCols')+' (separador)',',');if(!sep)break;
    S();for(let r=sel.r1;r<=sel.r2;r++){const v=String(tb.data[ref(r,sel.c1)]??'');
      v.split(sep).forEach((part,i)=>{if(sel.c1+i<COLS)setCell(r,sel.c1+i,part.trim(),true)})}
    changed();render();break}
  case 'flashFill': { /* extrai padrão simples: primeiro nome */
    S();for(let r=sel.r1;r<=sel.r2;r++){const src=String(cellVal(r,Math.max(0,sel.c1-1))??'');
      if(src)setCell(r,sel.c1,src.split(/\s+/)[0],true)}
    changed();render();toast('⚡');break}
  case 'removeDup': S();{const seen=new Set(),ex=extent(tb);let removed=0;
    for(let r=sel.r1;r<=Math.max(sel.r2,ex.maxR);r++){
      const key=[];for(let c=sel.c1;c<=sel.c2;c++)key.push(String(tb.data[ref(r,c)]??''));
      const k=key.join('|');if(key.some(v=>v!=='')){
        if(seen.has(k)){for(let c=0;c<COLS;c++){delete tb.data[ref(r,c)]}removed++}
        else seen.add(k)}}
    changed();render();toast(removed+' ✓')}break;
  case 'validation': validationPanel();break;
  case 'consolidate': {const s=selStats();if(!s.n){toast(x().needNum);break}
    S();const nt=blankTab('Consolidado');nt.data.A1='Total';nt.data.B1=String(s.sum);
    nt.data.A2='Média';nt.data.B2=String(s.avg);nt.data.A3='Contagem';nt.data.B3=String(s.n);
    w.sheets.push(nt);w.active=w.sheets.length-1;changed();render();break}
  case 'goalSeek': {const s=panel(t('goalSeek'),`<div class="xl-row">
      <label>Célula fórmula</label><input type="text" id="xlGsFx" value="${ref(anchor.r,anchor.c)}" style="width:80px">
      <label>Valor alvo</label><input type="number" id="xlGsTarget" value="100" style="width:100px">
      <label>Alterando</label><input type="text" id="xlGsVar" value="A1" style="width:80px">
      <button type="button" class="xl-btn" id="xlGsGo">${x().apply}</button></div><p id="xlGsOut"></p>`);
    s.querySelector('#xlGsGo').onclick=()=>{
      const fx=parseRef0(s.querySelector('#xlGsFx').value),vr=parseRef0(s.querySelector('#xlGsVar').value);
      const target=+s.querySelector('#xlGsTarget').value;if(!fx||!vr)return;
      snapshot();let lo=-1e6,hi=1e6,best=null;
      for(let i=0;i<80;i++){const mid=(lo+hi)/2;setCell(vr.row,vr.col,String(mid),true);
        const v=cellVal(fx.row,fx.col);if(typeof v!=='number')break;
        best=mid;if(Math.abs(v-target)<1e-6)break;
        /* decide direção testando */
        setCell(vr.row,vr.col,String(mid+1),true);const v2=cellVal(fx.row,fx.col);
        const inc=typeof v2==='number'&&v2>v;
        if((v<target)===inc)lo=mid;else hi=mid}
      changed();render();
      s.querySelector('#xlGsOut').textContent=best!=null?ref(vr.row,vr.col)+' = '+best:'—'};
    break}
  case 'forecast': {const vals=[];eachSel((r,c)=>{const v=cellVal(r,c);if(typeof v==='number')vals.push(v)});
    if(vals.length<2){toast(x().needNum);break}
    const n=vals.length,sx=vals.reduce((a,_,i)=>a+i,0),sy=vals.reduce((a,b)=>a+b,0);
    const sxy=vals.reduce((a,b,i)=>a+i*b,0),sxx=vals.reduce((a,_,i)=>a+i*i,0);
    const slope=(n*sxy-sx*sy)/((n*sxx-sx*sx)||1),inter=(sy-slope*sx)/n;
    panel(t('forecast'),`<p>${L()==='en'?'Next values':'Próximos valores'}: <b>${[0,1,2].map(i=>(inter+slope*(n+i)).toFixed(2)).join(', ')}</b></p>`);
    break}
  case 'group': S();for(let r=sel.r1;r<=sel.r2;r++)if(!tb.hiddenRows.includes(r))tb.hiddenRows.push(r);changed();render();break;
  case 'ungroup': S();tb.hiddenRows=[];changed();render();break;
  case 'subtotal': {const ex=extent(tb);S();const r=ex.maxR+1;
    setCell(r,0,'Subtotal',true);
    setCell(r,anchor.c,'=SOMA('+ref(1,anchor.c)+':'+ref(ex.maxR,anchor.c)+')',true);
    changed();render();focusCell(r,anchor.c);break}
  /* revisão */
  case 'spelling': {const words=new Set();Object.values(tb.data).forEach(v=>{
      String(v).split(/\W+/).forEach(wd=>{if(wd.length>2&&!/^\d+$/.test(wd))words.add(wd)})});
    panel(t('spelling'),`<p>✓ ${L()==='en'?'Browser spellcheck is on while editing. Words checked':'Correção do navegador ativa ao editar. Palavras verificadas'}: ${words.size}</p>`);break}
  case 'thesaurus': {const word=String(cellVal(anchor.r,anchor.c)||'').split(/\s+/)[0];
    const dict={bom:['ótimo','excelente','positivo'],grande:['amplo','vasto','enorme'],rápido:['veloz','ágil','ligeiro'],
      good:['great','excellent','fine'],big:['large','huge','vast'],fast:['quick','swift','rapid']};
    panel(t('thesaurus'),`<p><b>${esc(word||'—')}</b>: ${esc((dict[word.toLowerCase()]||[]).join(', ')||'—')}</p>`);break}
  case 'stats': {const s=selStats();
    panel(t('stats'),`<div class="xl-list">
      <div class="xl-item"><span>${x().sum}: <b>${s.sum}</b></span></div>
      <div class="xl-item"><span>${x().avg}: <b>${s.avg}</b></span></div>
      <div class="xl-item"><span>${x().count}: <b>${s.cnt}</b> · ${x().min}: ${s.mn} · ${x().max}: ${s.mx}</span></div></div>`);break}
  case 'accessibility': {const issues=[];
    (tb.objects||[]).forEach(o=>{if(o.kind==='image'&&!o.title)issues.push('Imagem sem texto alternativo')});
    if(!Object.keys(tb.data).length)issues.push('Planilha vazia');
    panel(t('accessibility'),`<div class="xl-list">${issues.map(i=>`<div class="xl-item"><span>⚠ ${esc(i)}</span></div>`).join('')||'<p>✓</p>'}</div>`);break}
  case 'translate': {const v=String(cellVal(anchor.r,anchor.c)||'');
    const dict={olá:'hello',obrigado:'thank you',planilha:'spreadsheet',total:'total',nome:'name',valor:'value',
      hello:'olá',name:'nome',value:'valor',spreadsheet:'planilha'};
    const out=v.split(/\s+/).map(wd=>dict[wd.toLowerCase()]||wd).join(' ');
    panel(t('translate'),`<p>${esc(v||'—')}</p><p><b>${esc(out)}</b></p>
      <div class="xl-row"><button type="button" class="xl-btn" id="xlTrApply">${x().apply}</button></div>`);
    const b=el('xlSide').querySelector('#xlTrApply');
    if(b)b.onclick=()=>{snapshot();setCell(anchor.r,anchor.c,out,true);changed();render()};
    break}
  case 'delComment': S();delete tb.comments[ref(anchor.r,anchor.c)];changed();render();break;
  case 'prevComment': case 'nextComment': {const keys=Object.keys(tb.comments||{}).sort();
    if(!keys.length){toast('—');break}
    const cur=ref(anchor.r,anchor.c);
    let target=cmd==='nextComment'?keys.find(k=>k>cur)||keys[0]:[...keys].reverse().find(k=>k<cur)||keys[keys.length-1];
    const pp=parseRef0(target);focusCell(pp.row,pp.col);toast('💬 '+tb.comments[target].text);break}
  case 'showComments': commentsPanel();break;
  case 'protectSheet': {if(tb.protection.on){
      const v=prompt(t('protectSheet')+' — senha', '');
      if((v||'')===tb.protection.pass){S();tb.protection={on:false,pass:''};changed();render();toast('🔓')}
      else toast('⚠');
    }else{const v=prompt(t('protectSheet')+' — senha (opcional)','');
      if(v!=null){S();tb.protection={on:true,pass:v};changed();render();toast('🔒')}}break}
  case 'protectWb': S();w.protected=!w.protected;changed();toast('🛡 '+(w.protected?'✓':'—'));break;
  case 'allowEdit': styleSel({unlocked:true});toast('✎ '+rangeRef(sel));break;
  case 'trackChanges': {const s=panel(t('trackChanges'),`<div class="xl-list">
      ${(w.changes||[]).map(c=>`<div class="xl-item"><span>${new Date(c.at).toLocaleTimeString()} · ${esc(c.sheet)}!${c.cell} — ${esc(c.what)}</span></div>`).join('')||'<p>—</p>'}
      </div><div class="xl-row"><button type="button" class="xl-btn" id="xlChClear">${t('clear')}</button></div>`);
    s.querySelector('#xlChClear').onclick=()=>{w.changes=[];changed();exec('trackChanges')};break}
  /* exibir */
  case 'normalView': tb.view.mode='normal';changed();render();toast(t('normalView'));break;
  case 'pageBreakView': tb.view.mode='break';changed();render();toast(t('pageBreakView'));break;
  case 'pageLayoutView': tb.view.mode='layout';changed();render();pageSetupPanel();break;
  case 'ruler': toast('📏 A–Z · 1–100');break;
  case 'gridlines': tb.view.gridlines=tb.view.gridlines===false?true:false;changed();render();break;
  case 'headings': tb.view.headings=tb.view.headings===false?true:false;changed();render();break;
  case 'formulaBar': tb.view.formulaBar=tb.view.formulaBar===false?true:false;changed();render();break;
  case 'zoom': {const v=prompt(t('zoom')+' %',Math.round((tb.view.zoom||1)*100));
    if(v){tb.view.zoom=Math.max(.3,Math.min(3,(+v||100)/100));changed();render()}break}
  case 'zoom100': tb.view.zoom=1;changed();render();break;
  case 'zoomIn': tb.view.zoom=Math.min(3,(tb.view.zoom||1)+.1);changed();render();break;
  case 'zoomOut': tb.view.zoom=Math.max(.3,(tb.view.zoom||1)-.1);changed();render();break;
  case 'zoomSel': tb.view.zoom=1.4;changed();render();focusCell(anchor.r,anchor.c,true);break;
  case 'freeze': S();tb.freeze=(tb.freeze.r||tb.freeze.c)?{r:0,c:0}:{r:anchor.r,c:anchor.c};changed();render();break;
  case 'freezeTop': S();tb.freeze={r:1,c:0};changed();render();break;
  case 'freezeFirst': S();tb.freeze={r:0,c:1};changed();render();break;
  case 'unfreeze': S();tb.freeze={r:0,c:0};changed();render();break;
  case 'split': {const sc=el('xlScroll');if(sc){sc.scrollTop=anchor.r*32;sc.scrollLeft=anchor.c*104}toast('▥ '+ref(anchor.r,anchor.c));break}
  case 'hideSheet': if(w.sheets.filter(s=>!s.hidden).length>1){S();tb.hidden=true;
      w.active=w.sheets.findIndex(s=>!s.hidden);changed();render()}break;
  case 'unhideSheet': {const hidden=w.sheets.map((s,i)=>({s,i})).filter(o=>o.s.hidden);
    if(!hidden.length){toast('—');break}
    const s=panel(t('unhideSheet'),`<div class="xl-list">${hidden.map(o=>
      `<div class="xl-item"><span>${esc(o.s.name)}</span><button type="button" class="xl-btn" data-unhide="${o.i}">${t('unhideSheet')}</button></div>`).join('')}</div>`);
    s.querySelectorAll('[data-unhide]').forEach(b=>b.onclick=()=>{snapshot();
      w.sheets[+b.dataset.unhide].hidden=false;w.active=+b.dataset.unhide;changed();render()});break}
  case 'newWindow': window.open(location.href,'_blank','noopener,noreferrer');break;
  case 'arrange': {const sc=el('xlScroll');if(sc){sc.scrollTop=0;sc.scrollLeft=0}focusCell(0,0);break}
  case 'macros': {const s=panel(t('macros'),`<div class="xl-list">
      ${(w.macros||[]).map((m,i)=>`<div class="xl-item"><span><b>${esc(m.name)}</b> (${m.cmds.length})</span>
        <button type="button" class="xl-btn" data-mrun="${i}">▶</button>
        <button type="button" class="xl-btn" data-mdel="${i}">${x().delete}</button></div>`).join('')||'<p>—</p>'}
      </div><div class="xl-row"><button type="button" class="xl-btn" id="xlMRec">${macroRec?'■ '+t('recordMacro'):'● '+t('recordMacro')}</button></div>`);
    s.querySelector('#xlMRec').onclick=()=>exec('recordMacro');
    s.querySelectorAll('[data-mrun]').forEach(b=>b.onclick=()=>{const m=w.macros[+b.dataset.mrun];
      (m.cmds||[]).forEach(c=>exec(c));toast('▶ '+m.name)});
    s.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=()=>{w.macros.splice(+b.dataset.mdel,1);changed();exec('macros')});
    break}
  case 'recordMacro': if(macroRec){const cmds=macroRec;macroRec=null;
      const name=prompt(t('macros'),'Macro'+((w.macros||[]).length+1));
      if(name){w.macros=w.macros||[];w.macros.push({name,cmds});changed();toast('● '+name)}}
    else{macroRec=[];toast('● '+t('recordMacro'))}break;
  /* ajuda */
  case 'helpBtn': panel(t('helpBtn'),`<p>${L()==='en'?'Type values or formulas (=SUM(A1:A9)). Use the ribbon tabs, right-click cells and sheet tabs, Ctrl+C/V/X/Z/Y/S/F/H, F2 to edit.':'Digite valores ou fórmulas (=SOMA(A1:A9)). Use as guias da faixa, botão direito nas células e guias, Ctrl+C/V/X/Z/Y/S/F/H, F2 para editar.'}</p>`);break;
  case 'training': panel(t('training'),`<div class="xl-list">
      ${['1. =SOMA(B2:B9)','2. Ctrl+C / Ctrl+V','3. Inserir → Gráficos','4. Dados → Filtro','5. Fórmulas → Inserir função'].map(s2=>`<div class="xl-item"><span>${s2}</span></div>`).join('')}</div>`);break;
  case 'whatsNew': panel(t('whatsNew'),`<p>🌙 ${L()==='en'?'New Excel-style ribbon, charts, pivot, validation, conditional formatting, protection, comments and macros.':'Nova faixa estilo Excel, gráficos, tabela dinâmica, validação, formatação condicional, proteção, comentários e macros.'}</p>`);break;
  case 'shortcuts': panel(t('shortcuts'),`<div class="xl-list">
      ${['Ctrl+C/V/X copiar/colar/recortar','Ctrl+Z/Y desfazer/refazer','Ctrl+B/I/U negrito/itálico/sublinhado','Ctrl+S salvar · Ctrl+P imprimir','Ctrl+F localizar · Ctrl+H substituir','Ctrl+A selecionar tudo · Ctrl+Home/End','F2 editar · Alt+letra guias da faixa','Setas/Tab/Enter navegar'].map(s2=>`<div class="xl-item"><span>${s2}</span></div>`).join('')}</div>`);break;
  case 'feedback': location.href='mailto:lunexialunia@gmail.com?subject='+encodeURIComponent('Lunexia — Planilhas');break;
  case 'about': panel(t('about'),`<p>🌙 Lunexia — ${L()==='en'?'one idea, one platform.':'uma ideia, uma plataforma.'}</p>`);break;
  default: toast(cmd);
  }
}
/* ---------- menus das setinhas ---------- */
const chartMenu=type=>()=>[
  [t('charts')+' — '+type,()=>addChart(type)],
  [L()==='en'?'With data labels':'Com rótulos de dados',()=>addChart(type)],
];
const MENUS={
saveAs:()=>[['CSV','exportCsv'],['XLSX','exportXlsx'],['PDF','exportPdf'],['-',null],[t('saveAs'),'saveAs']],
share:()=>[['🔗 '+(L()==='en'?'Copy link':'Copiar link'),'share'],['✉ Email','shareEmail']],
print:()=>[['🖨 '+t('print'),'print'],['PDF','exportPdf'],[t('pageSetup'),()=>pageSetupPanel()]],
export:()=>[['CSV','exportCsv'],['XLSX','exportXlsx'],['PDF','exportPdf']],
templates:()=>[['Orçamento mensal','templateBudget'],['Notas','templateGrades'],['Estoque','templateInventory'],['Cronograma','templateSchedule']],
paste:()=>[['📋 '+t('paste'),'paste'],[L()==='en'?'Values only':'Somente valores','pasteValues'],
  [L()==='en'?'Formats only':'Somente formatos','pasteFormats'],[L()==='en'?'Transpose':'Transpor','pasteTranspose']],
copy:()=>[['⧉ '+t('copy'),'copy'],[L()==='en'?'Copy as picture':'Copiar como imagem','copyAsPicture']],
borders:()=>[['Todas as bordas',()=>styleSel({border:'all'})],['Borda externa',()=>styleSel({border:'outside'})],
  ['Borda inferior',()=>styleSel({border:'bottom'})],['Borda superior',()=>styleSel({border:'top'})],
  ['Borda esquerda',()=>styleSel({border:'left'})],['Borda direita',()=>styleSel({border:'right'})],
  ['Borda inferior dupla',()=>styleSel({border:'doubleBottom'})],['Sem borda',()=>styleSel({border:''})]],
merge:()=>[['Mesclar e centralizar','merge'],['Mesclar','merge'],['Desmesclar','unmerge']],
orientation:()=>[['Horizontal',()=>styleSel({rotate:0})],['Vertical',()=>styleSel({rotate:-90})],
  ['Diagonal',()=>styleSel({rotate:-45})],['Girar para cima',()=>styleSel({rotate:45})]],
condFmt:()=>[['Maior que…',()=>condPanel('gt')],['Menor que…',()=>condPanel('lt')],['Entre…',()=>condPanel('between')],
  ['Igual a…',()=>condPanel('eq')],['Texto contém…',()=>condPanel('text')],['10 primeiros',()=>condPanel('top10')],
  ['Barras de dados',()=>condPanel('databar')],['Escalas de cor',()=>condPanel('colorscale')],
  ['-',null],['Limpar regras',()=>{snapshot();tab().condFmt=[];changed();render()}]],
formatTable:()=>[['Tabela Lunexia','formatTable'],['Linha de totais','tableTotal'],
  ['Converter em intervalo',()=>{snapshot();tab().tables=[];tab().filter=null;changed();render()}]],
cellStyles:()=>[['Normal',()=>styleSel({bold:false,italic:false,bg:'',color:''})],
  ['Título',()=>styleSel({bold:true,size:16,color:'#f7c873'})],
  ['Cabeçalho',()=>styleSel({bold:true,bg:'#6d5cff',color:'#ffffff'})],
  ['Bom',()=>styleSel({bg:'#1d5c3a',color:'#b6ffd2'})],
  ['Ruim',()=>styleSel({bg:'#6e2434',color:'#ffc2c2'})],
  ['Neutro',()=>styleSel({bg:'#6b5a1e',color:'#ffe9a8'})],
  ['Moeda',()=>styleSel({fmt:'currency'})],['Porcentagem',()=>styleSel({fmt:'percent'})]],
insCells:()=>[['Inserir linhas','insRow'],['Inserir colunas','insCol'],['Inserir células (deslocar para baixo)','insCellsDown'],['Inserir planilha','insSheet']],
delCells:()=>[['Excluir linhas','delRow'],['Excluir colunas','delCol'],['Excluir células (deslocar para cima)','delCellsUp'],['Excluir planilha','delSheet']],
formatCells:()=>[['Altura da linha…','rowHeight'],['Largura da coluna…','colWidth'],
  ['Ajuste automático da altura','autofitRow'],['Ajuste automático da largura','autofitCol'],
  ['-',null],['Ocultar linhas','hideRows'],['Reexibir linhas','showRows'],
  ['Ocultar colunas','hideCols'],['Reexibir colunas','showCols'],
  ['-',null],['Cor da guia…','tabColor'],['Proteger planilha','protectSheet'],['Formatar células…','formatCells']],
autosum:()=>[['Σ '+x().sum,()=>autosumFn('sum')],['Média',()=>autosumFn('avg')],['Contar números',()=>autosumFn('count')],
  ['Máximo',()=>autosumFn('max')],['Mínimo',()=>autosumFn('min')],['-',null],['Mais funções…',()=>fxPanel()]],
fill:()=>[['Para baixo','fillDown'],['Para a direita','fillRight'],['Para cima','fillUp'],['Para a esquerda','fillLeft'],['Série…','fillSeries']],
clear:()=>[['Limpar tudo','clearAll'],['Limpar formatos','clearFormats'],['Limpar conteúdo','clearContents'],['Limpar comentários','clearComments']],
sortFilter:()=>[['Classificar A→Z','sortAsc'],['Classificar Z→A','sortDesc'],['Classificação personalizada…','sortCustom'],
  ['-',null],['Filtro','filter'],['Limpar filtro','clearFilter']],
findSelect:()=>[['Localizar…','find'],['Substituir…','replace'],['Ir para…','goTo'],['-',null],
  ['Selecionar tudo','selectAll'],['Fórmulas','selectFormulas'],['Comentários','selectComments'],['Em branco','selectBlanks']],
pictures:()=>[['Este dispositivo…','pictures'],['Da web (URL)…','pictureUrl']],
shapes:()=>[['Retângulo',()=>addShape('rect','■')],['Retângulo arredondado',()=>addShape('round','▢')],
  ['Círculo',()=>addShape('circle','●')],['Estrela',()=>addShape('rect','★')],['Lua',()=>addShape('rect','🌙')]],
icons:()=>[['🌙','📊','📈','⭐','❤','✓','⚠','🎯'].map(i=>[i,()=>{snapshot();setCell(anchor.r,anchor.c,i,true);changed();render()}])].flat(),
chartCol:chartMenu('column'),chartLine:chartMenu('line'),chartPie:chartMenu('pie'),
chartBar:chartMenu('bar'),chartArea:chartMenu('area'),chartScatter:chartMenu('scatter'),
chartMore:()=>[['Rosca',()=>addChart('doughnut')],['Colunas',()=>addChart('column')],['Linhas',()=>addChart('line')]],
sparkline:()=>[['Linha',()=>addSparkline()],['Colunas',()=>addSparkline()],['Remover',()=>styleSel({spark:''})]],
themes:()=>[['Lunexia (azul/roxo)',()=>applyTheme('#6d5cff','#b18cff')],
  ['Oceano',()=>applyTheme('#0e7c86','#4cc9f0')],['Pôr do sol',()=>applyTheme('#e4572e','#f7c873')],
  ['Floresta',()=>applyTheme('#1d7a4f','#80ed99')]],
margins:()=>[['Normais',()=>{tab().print.margins='normal';changed();toast(x().done)}],
  ['Estreitas',()=>{tab().print.margins='narrow';changed();toast(x().done)}],
  ['Largas',()=>{tab().print.margins='wide';changed();toast(x().done)}],
  ['Margens personalizadas…',()=>pageSetupPanel()]],
orient:()=>[['Retrato',()=>{tab().print.orientation='portrait';changed();toast(x().done)}],
  ['Paisagem',()=>{tab().print.orientation='landscape';changed();toast(x().done)}]],
pageSize:()=>['A4','A3','A5','Letter','Legal'].map(s2=>[s2,()=>{tab().print.size=s2;changed();toast(s2)}]),
printArea:()=>[['Definir área de impressão','printArea'],
  ['Limpar área',()=>{snapshot();tab().print.area='';changed();toast(x().done)}]],
breaks:()=>[['Inserir quebra de página',()=>{snapshot();tab().print.breakRow=anchor.r;changed();toast('⤵ '+(anchor.r+1))}],
  ['Remover quebras',()=>{snapshot();delete tab().print.breakRow;changed();toast(x().done)}]],
zoom:()=>[50,75,90,100,125,150,200].map(z=>[z+'%',()=>{tab().view.zoom=z/100;changed();render()}]),
recentFx:()=>{const used=new Set();Object.values(tab().data).forEach(v=>{
    const m=String(v).match(/([A-ZÀ-Ú][A-ZÀ-Ú0-9.]*)\(/gi);if(m)m.forEach(f=>used.add(f.slice(0,-1)))});
  return [...used].slice(0,10).map(f=>[f,()=>startEdit(anchor.r,anchor.c,'='+f+'(')]).concat([['Mais funções…',()=>fxPanel()]])},
financial:()=>fxCat('financial'),logical:()=>fxCat('logical'),textFx:()=>fxCat('textFx'),
dateTime:()=>fxCat('dateTime'),lookup:()=>fxCat('lookup'),mathTrig:()=>fxCat('mathTrig'),
moreFx:()=>[['Estatística',()=>fxPanel()],['Engenharia',()=>fxPanel()],['Informação',()=>fxPanel()],['Todas…',()=>fxPanel()]],
defineName:()=>[['Definir nome…','defineName'],['Gerenciador de nomes','nameMgr']],
useName:()=>{const names=Object.keys(wb().names);
  return names.length?names.map(n=>[n,()=>startEdit(anchor.r,anchor.c,'='+n)])
    :[['—',()=>toast('—')],['Definir nome…','defineName']]},
errorCheck:()=>[['Verificação de erros','errorCheck'],['Rastrear erro','tracePrec']],
calcOpts:()=>[['Automático',()=>toast('▶ ✓')],['Manual',()=>toast('▶ —')],['Calcular agora','calcNow']],
validation:()=>[['Validação de dados…','validation'],
  ['Circular dados inválidos',()=>{let n=0;eachSel((r,c)=>{if(!validateValue(r,c,tab().data[ref(r,c)]??''))n++});toast(n+' ⚠')}],
  ['Limpar validação',()=>{snapshot();tab().validations=[];changed();render()}]],
whatIf:()=>[['Atingir meta…','goalSeek'],['Previsão','forecast']],
group:()=>[['Agrupar linhas','group'],['Desagrupar','ungroup'],['Subtotal','subtotal']],
notes:()=>[['Nova nota','newComment'],['Mostrar comentários','showComments']],
trackChanges:()=>[['Realçar alterações','trackChanges'],['Limpar histórico',()=>{wb().changes=[];changed();toast(x().done)}]],
customViews:()=>[['Normal','normalView'],['Quebra de página','pageBreakView'],['Layout da página','pageLayoutView']],
freeze:()=>[['Congelar painéis','freeze'],['Congelar linha superior','freezeTop'],
  ['Congelar primeira coluna','freezeFirst'],['Descongelar','unfreeze']],
macros:()=>[['Exibir macros','macros'],['Gravar macro','recordMacro']],
sheetList:()=>wb().sheets.map((s,i)=>[(i===wb().active?'✓ ':'')+s.name+(s.hidden?' 🙈':''),()=>{
  snapshot();wb().sheets[i].hidden=false;wb().active=i;changed();render()}]),
ribbonMode:()=>[['✓ '+(L()==='en'?'Classic ribbon':'Faixa clássica'),()=>setRibbonMode('classic'),ribbonMode==='classic'],
  [L()==='en'?'Compact ribbon (single line)':'Faixa compacta (linha única)',()=>setRibbonMode('compact'),ribbonMode==='compact'],
  [L()==='en'?'Hide ribbon':'Ocultar faixa',()=>setRibbonMode('hidden'),ribbonMode==='hidden']],
xlMode:()=>[['✎ '+(L()==='en'?'Editing — make changes directly':'Edição — fazer alterações diretamente'),()=>toast('✎ '+(L()==='en'?'Editing':'Edição')),true],
  ['💬 '+(L()==='en'?'Reviewing — comments':'Revisão — comentários'),()=>exec('showComments')],
  ['👁 '+(L()==='en'?'Viewing — no changes':'Exibição — sem alterações'),()=>{tab().view.mode='view';changed();render();toast('👁')}]],
contextCol:()=>[['✂ '+t('cut'),'cut'],['⧉ '+t('copy'),'copy'],['📋 '+t('paste'),'paste'],['-',null],
  ['Inserir coluna','insCol'],['Excluir coluna','delCol'],['Limpar conteúdo','clearContents'],['-',null],
  ['Ocultar coluna','hideCols'],['Reexibir colunas','showCols'],['Largura da coluna…','colWidth'],
  ['Ajuste automático','autofitCol'],['Formatar células…','formatCells']],
contextRow:()=>[['✂ '+t('cut'),'cut'],['⧉ '+t('copy'),'copy'],['📋 '+t('paste'),'paste'],['-',null],
  ['Inserir linha','insRow'],['Excluir linha','delRow'],['Limpar conteúdo','clearContents'],['-',null],
  ['Ocultar linha','hideRows'],['Reexibir linhas','showRows'],['Altura da linha…','rowHeight'],
  ['Formatar células…','formatCells']],
statusCustomize:()=>['sum','avg','count','min','max'].map(k=>[(statusOpts[k]?'✓ ':'')+x()[k],()=>{
  statusOpts[k]=statusOpts[k]?0:1;localStorage.setItem('lunexia.xlStatus',JSON.stringify(statusOpts));renderStatus()}]),
contextCell:()=>[['✂ '+t('cut'),'cut'],['⧉ '+t('copy'),'copy'],['📋 '+t('paste'),'paste'],
  ['Colar valores','pasteValues'],['-',null],['Inserir linhas','insRow'],['Inserir colunas','insCol'],
  ['Excluir linhas','delRow'],['Excluir colunas','delCol'],['Limpar conteúdo','clearContents'],
  ['-',null],['Novo comentário','newComment'],['Formatar células…','formatCells'],['Link…','link']],
};
function fxCat(cat){return [['Abrir biblioteca…',()=>fxPanel(cat)]]}
function addShape(shape,text){snapshot();tab().objects.push({kind:'shape',shape,text,title:t('shapes'),
  x:70,y:70,w:220,h:130,color:'#6d5cff'});changed();render()}
function addSparkline(){
  const vals=[];eachSel((r,c)=>{const v=cellVal(r,c);if(typeof v==='number')vals.push(v)});
  if(vals.length<2){toast(x().needNum);return}
  snapshot();const tb=tab(),k=ref(anchor.r,sel.c2+1<COLS?sel.c2+1:sel.c2);
  tb.styles[k]=Object.assign({},tb.styles[k],{spark:vals.join(',')});
  changed();render();toast('〰');
}
function applyTheme(a,b){
  snapshot();const tb=tab();
  Object.keys(tb.data).forEach(k=>{const p=parseRef0(k);
    if(p&&p.row===0)tb.styles[k]=Object.assign({},tb.styles[k],{bg:a,color:'#ffffff',bold:true})});
  tb.tabColor=a;changed();render();toast('🎨');
}
function setRibbonMode(m){ribbonMode=m;localStorage.setItem('lunexia.xlRibbon',m);build()}
function fxSuggest(input,anchorEl){
  closeFxSuggest();
  const v=input.value;if(!v.startsWith('='))return;
  const m=v.match(/([A-Za-zÀ-Ú][A-Za-zÀ-Ú0-9.]*)$/);if(!m||m[1].length<1)return;
  const q=m[1].toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const names=(SE().functionNames||[]).filter(n=>n.replace(/[^A-Z0-9]/g,'').startsWith(q.replace(/[^A-Z0-9]/g,''))).slice(0,9);
  if(!names.length)return;
  const box=document.createElement('div');box.className='xl-fx-suggest';box.id='xlFxSuggest';box.setAttribute('role','listbox');
  box.innerHTML=names.map(n=>`<button type="button" role="option" data-fx="${esc(n)}"><b>${esc(n)}</b><span>${L()==='en'?'function':'função'}</span></button>`).join('');
  document.body.appendChild(box);
  const r=(anchorEl||input).getBoundingClientRect();
  box.style.left=Math.max(6,Math.min(r.left,innerWidth-280))+'px';
  box.style.top=Math.min(r.bottom+4,innerHeight-box.offsetHeight-8)+'px';
  box.querySelectorAll('[data-fx]').forEach(b=>b.onmousedown=e=>{e.preventDefault();
    input.value=v.slice(0,v.length-m[1].length)+b.dataset.fx+'(';closeFxSuggest();input.focus()});
}
function closeFxSuggest(){const b=el('xlFxSuggest');if(b)b.remove()}
function syncFormulaButtons(){
  const on=!!editing||document.activeElement===el('xlFormula');
  ['xlFxCancel','xlFxConfirm'].forEach(id=>{const b=el(id);if(b)b.disabled=!on});
}
/* ---------- ligação de eventos ---------- */
function wire(){
  const wrap=el('xlWrap');if(!wrap)return;
  el('xlTitle').addEventListener('input',e=>{proj().title=e.target.value;changed()});
  const delFile=el('xlDeleteFile');
  if(delFile)delFile.onclick=()=>{if(window.LunexiaDelete)window.LunexiaDelete.current('sheet')};
  wrap.addEventListener('click',e=>{
    const tabBtn=e.target.closest('[data-xtab]');
    if(tabBtn){activeTab=tabBtn.dataset.xtab;
      wrap.querySelectorAll('[data-xtab]').forEach(b=>{b.classList.toggle('on',b===tabBtn);b.setAttribute('aria-selected',b===tabBtn)});
      wrap.querySelectorAll('[data-xpanel]').forEach(pn=>pn.classList.toggle('on',pn.dataset.xpanel===activeTab));
      return}
    const menuBtn=e.target.closest('[data-menu]');
    if(menuBtn){e.stopPropagation();openMenu(menuBtn.dataset.menu,menuBtn);return}
    const cmdBtn=e.target.closest('[data-cmd]');
    if(cmdBtn&&!cmdBtn.closest('#xlStatusBar')){exec(cmdBtn.dataset.cmd);return}
    const va=e.target.closest('[data-valid]');
    if(va){const p=parseRef0(va.dataset.valid);
      const vd=(tab().validations||[]).find(v=>p.row>=v.r1&&p.row<=v.r2&&p.col>=v.c1&&p.col<=v.c2);
      if(vd){closeMenus();const m=document.createElement('div');m.className='xl-menu';
        m.innerHTML=vd.items.map(i=>`<button type="button">${esc(i)}</button>`).join('');
        document.body.appendChild(m);const r=va.getBoundingClientRect();
        m.style.left=r.left+'px';m.style.top=(r.bottom+4)+'px';
        m.querySelectorAll('button').forEach(b=>b.onclick=()=>{closeMenus();commitValue(p.row,p.col,b.textContent);render()});
        setTimeout(()=>document.addEventListener('click',()=>closeMenus(),{once:true}),10)}
      return}
  });
  const font=el('xlFont'),fsize=el('xlFontSize'),fmt=el('xlFmt');
  if(font)font.onchange=e=>styleSel({font:e.target.value});
  if(fsize)fsize.onchange=e=>styleSel({size:+e.target.value});
  if(fmt)fmt.onchange=e=>styleSel({fmt:e.target.value});
  const fill=el('xlFill'),fc=el('xlFontColor');
  if(fill)fill.oninput=e=>styleSel({bg:e.target.value});
  if(fc)fc.oninput=e=>styleSel({color:e.target.value});
  const fxC=el('xlFxCancel'),fxOk=el('xlFxConfirm'),fxEx=el('xlFxExpand');
  if(fxC)fxC.onclick=()=>{closeFxSuggest();if(editing){editing=null;render();focusCell(anchor.r,anchor.c)}
    else{const fb=el('xlFormula');delete fb.dataset.xlTyping;
      fb.value=tab().data[ref(anchor.r,anchor.c)]??'';focusCell(anchor.r,anchor.c)}syncFormulaButtons()};
  if(fxOk)fxOk.onclick=()=>{closeFxSuggest();
    if(editing){const r=editing.r,c=editing.c;if(commitEdit())focusCell(r+1,c)}
    else{const fb=el('xlFormula');
      if(commitValue(anchor.r,anchor.c,fb.value.trim())){delete fb.dataset.xlTyping;render();focusCell(anchor.r+1,anchor.c)}
      else fb.focus() /* inválido: preserva o texto digitado */}
    syncFormulaButtons()};
  if(fxEx)fxEx.onclick=()=>{formulaExpanded=!formulaExpanded;build()};
  el('xlFormula').addEventListener('input',e=>{e.target.dataset.xlTyping='1';fxSuggest(e.target,e.target);syncFormulaButtons();
    if(editing){editing.value=e.target.value;const inp=editing.td.querySelector('input');if(inp)inp.value=e.target.value}});
  el('xlFormula').addEventListener('focus',e=>{
    if(!editing&&!e.target.dataset.xlTyping)e.target.value=tab().data[ref(anchor.r,anchor.c)]??'';syncFormulaButtons()});
  el('xlFormula').addEventListener('blur',e=>{
    setTimeout(()=>{if(!editing&&!e.target.dataset.xlTyping)paintSel();syncFormulaButtons()},120)});
  el('xlFormula').addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();
      if(editing){const r=editing.r,c=editing.c;if(commitEdit())focusCell(r+1,c)}
      else if(commitValue(anchor.r,anchor.c,e.target.value.trim())){delete e.target.dataset.xlTyping;render();focusCell(anchor.r+1,anchor.c)}
      /* inválido/protegido: mantém xlTyping e o texto para corrigir */}
    if(e.key==='Escape'){if(el('xlFxSuggest')){closeFxSuggest();return}
      delete e.target.dataset.xlTyping;
      e.target.value=tab().data[ref(anchor.r,anchor.c)]??'';closeFxSuggest();focusCell(anchor.r,anchor.c)}});
  el('xlNameBox').addEventListener('keydown',e=>{
    if(e.key==='Enter'){const v=e.target.value.trim();
      const named=wb().names[v];
      const rg=parseRange0(named?named.split('!').pop():v);
      if(rg){anchor={r:rg.r1,c:rg.c1};sel=rg;render();focusCell(rg.r1,rg.c1,true)}
      else toast('⚠')}});
  el('xlFile').addEventListener('change',e=>{importFile(e.target.files[0]);e.target.value=''});
  el('xlImgFile').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;
    if(!/^image\/(png|jpeg|webp|gif|bmp)$/.test(f.type)||f.size>12*1024*1024){toast('⚠ Escolha uma imagem PNG, JPG, WebP, GIF ou BMP de até 12 MB.');e.target.value='';return;}
    const rd=new FileReader();rd.onload=()=>{snapshot();
      tab().objects.push({kind:'image',src:rd.result,title:f.name,x:70,y:70,w:380,h:260});
      changed();render()};rd.readAsDataURL(f);e.target.value=''});
  const grid=el('xlGrid');let dragging=false;
  grid.addEventListener('mousedown',e=>{
    let td=e.target.closest('td');const th=e.target.closest('th');
    if(td&&editing&&editing.td===td){e.preventDefault();const inp=td.querySelector('input');if(inp)inp.focus();return}
    if(td||th){
      /* clicar em outra célula grava antes o que está sendo editado
         (na célula ou na barra de fórmulas); se a validação/proteção
         recusar, não troca de célula e preserva o texto */
      if(editing){if(!commitEdit()){e.preventDefault();return}}
      else if(!commitFormulaBar()){e.preventDefault();return}
      if(td)td=grid.querySelector(`td[data-r="${td.dataset.r}"][data-c="${td.dataset.c}"]`)||td;
    }
    if(td){const r=+td.dataset.r,c=+td.dataset.c;
      if(lastTapCell&&(lastTapCell.r!==r||lastTapCell.c!==c))lastTapCell=null;
      if(painter){snapshot();tab().styles[ref(r,c)]=Object.assign({},painter);painter=null;changed();render();return}
      if(e.shiftKey)sel={r1:Math.min(anchor.r,r),c1:Math.min(anchor.c,c),r2:Math.max(anchor.r,r),c2:Math.max(anchor.c,c)};
      else{anchor={r,c};sel={r1:r,c1:c,r2:r,c2:c};dragging=true}
      paintSel();td.focus({preventScroll:true});
      const st=selStyle();if(st.link&&e.ctrlKey){const u=window.LunexiaSecurity?window.LunexiaSecurity.safeUrl(st.link):null;if(u)window.open(u,'_blank','noopener,noreferrer');}
    }else if(th&&th.dataset.col!==undefined){const c=+th.dataset.col;
      anchor={r:0,c};sel={r1:0,c1:c,r2:ROWS-1,c2:c};paintSel()}
    else if(th&&th.dataset.row!==undefined){const r=+th.dataset.row;
      anchor={r,c:0};sel={r1:r,c1:0,r2:r,c2:COLS-1};paintSel()}
    else if(th&&th.id==='xlCorner')exec('selectAll');
  });
  grid.addEventListener('mouseover',e=>{if(!dragging)return;const td=e.target.closest('td');if(!td)return;
    const r=+td.dataset.r,c=+td.dataset.c;
    sel={r1:Math.min(anchor.r,r),c1:Math.min(anchor.c,c),r2:Math.max(anchor.r,r),c2:Math.max(anchor.c,c)};paintSel()});
  document.addEventListener('mouseup',()=>dragging=false);
  grid.addEventListener('click',e=>{
    const td=e.target.closest('td');if(!td||editing)return;
    if(e.shiftKey||e.target.closest('.xl-fill-handle,[data-valid]'))return;
    if(!(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches))return;
    const r=+td.dataset.r,c=+td.dataset.c;
    if(sel.r1!==sel.r2||sel.c1!==sel.c2){lastTapCell=null;return}
    /* celular: 1º toque só seleciona (o mousedown já selecionou);
       2º toque na mesma célula abre a edição/teclado */
    if(lastTapCell&&lastTapCell.r===r&&lastTapCell.c===c){lastTapCell=null;startEdit(r,c)}
    else lastTapCell={r,c};
  });
  grid.addEventListener('dblclick',e=>{
    const td=e.target.closest('td');if(td){startEdit(+td.dataset.r,+td.dataset.c);return}
    const th=e.target.closest('th[data-col]');
    if(th){const c=+th.dataset.col;anchor={r:0,c};sel={r1:0,c1:c,r2:ROWS-1,c2:c};exec('autofitCol');return}
    const rh=e.target.closest('th[data-row]');
    if(rh){const v=prompt('px',tab().rowHeights[+rh.dataset.row]||32);
      if(v){snapshot();tab().rowHeights[+rh.dataset.row]=Math.max(18,Math.min(240,+v||32));changed();render()}}
  });
  grid.addEventListener('contextmenu',e=>{
    let td=e.target.closest('td');const th=e.target.closest('th');
    if((td||th)&&!(td&&editing&&editing.td===td)){
      if(editing){if(!commitEdit()){e.preventDefault();return}}
      else if(!commitFormulaBar()){e.preventDefault();return}
      if(td)td=grid.querySelector(`td[data-r="${td.dataset.r}"][data-c="${td.dataset.c}"]`)||td;
    }
    if(th&&th.dataset.col!==undefined){e.preventDefault();const c=+th.dataset.col;
      anchor={r:0,c};sel={r1:0,c1:c,r2:ROWS-1,c2:c};paintSel();openMenu('contextCol',th);return}
    if(th&&th.dataset.row!==undefined){e.preventDefault();const r=+th.dataset.row;
      anchor={r,c:0};sel={r1:r,c1:0,r2:r,c2:COLS-1};paintSel();openMenu('contextRow',th);return}
    if(!td)return;
    e.preventDefault();anchor={r:+td.dataset.r,c:+td.dataset.c};
    if(!(anchor.r>=sel.r1&&anchor.r<=sel.r2&&anchor.c>=sel.c1&&anchor.c<=sel.c2))
      sel={r1:anchor.r,c1:anchor.c,r2:anchor.r,c2:anchor.c};
    paintSel();const m=openMenu('contextCell',td);
    const mini=document.createElement('div');mini.className='xl-mini-toolbar';
    mini.innerHTML=['bold','italic','underline'].map(cmd=>`<button type="button" data-mini="${cmd}" title="${t(cmd)}">${cmd==='bold'?'<b>B</b>':cmd==='italic'?'<i>I</i>':'<u>U</u>'}</button>`).join('')+
      `<button type="button" data-mini="alignL" title="${t('alignL')}">⬅</button>
       <button type="button" data-mini="alignC" title="${t('alignC')}">⬌</button>
       <button type="button" data-mini="borders" title="${t('borders')}">▦</button>
       <button type="button" data-mini="merge" title="${t('merge')}">⬌▾</button>`;
    m.prepend(mini);
    mini.querySelectorAll('[data-mini]').forEach(b=>b.onclick=()=>{closeMenus();exec(b.dataset.mini)});
  });
  /* alça de preenchimento: arrastar copia/série com etiqueta inteligente */
  grid.addEventListener('pointerdown',e=>{
    const h=e.target.closest('.xl-fill-handle');if(!h)return;
    e.preventDefault();e.stopPropagation();
    const src={...sel};let target={r:sel.r2,c:sel.c2};
    const move=ev=>{const td=document.elementFromPoint(ev.clientX,ev.clientY);
      const cell=td&&td.closest?td.closest('td'):null;if(!cell)return;
      target={r:+cell.dataset.r,c:+cell.dataset.c};
      sel={r1:Math.min(src.r1,target.r),c1:Math.min(src.c1,target.c),
           r2:Math.max(src.r2,target.r),c2:Math.max(src.c2,target.c)};paintSel()};
    const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);
      if(target.r===src.r2&&target.c===src.c2){sel=src;paintSel();return}
      const vertical=Math.abs(target.r-src.r2)>=Math.abs(target.c-src.c2);
      const dest=vertical?{r1:src.r1,c1:src.c1,r2:Math.max(src.r2,target.r),c2:src.c2}
                         :{r1:src.r1,c1:src.c1,r2:src.r2,c2:Math.max(src.c2,target.c)};
      const apply=mode=>{snapshot();const tb=tab();
        for(let r=dest.r1;r<=dest.r2;r++)for(let c=dest.c1;c<=dest.c2;c++){
          if(r>=src.r1&&r<=src.r2&&c>=src.c1&&c<=src.c2)continue;
          const sr=src.r1+((r-src.r1)%(src.r2-src.r1+1)),sc=src.c1+((c-src.c1)%(src.c2-src.c1+1));
          if(mode==='formats'){tb.styles[ref(r,c)]=JSON.parse(JSON.stringify(tb.styles[ref(sr,sc)]||{}));continue}
          let v=tb.data[ref(sr,sc)]??'';
          if(mode==='series'){const base=parseFloat(tb.data[ref(src.r1,src.c1)]);
            if(!isNaN(base))v=String(base+(vertical?r-src.r1:c-src.c1))}
          else if(String(v).startsWith('='))v=SE().shiftFormula(v,c-sc,r-sr);
          setCell(r,c,v,true);
          if(mode!=='noFormat')tb.styles[ref(r,c)]=JSON.parse(JSON.stringify(tb.styles[ref(sr,sc)]||{}))}
        sel=dest;changed();render()};
      apply('copy');
      const tag=document.createElement('div');tag.className='xl-menu xl-autofill-tag';
      tag.innerHTML=`<button type="button" data-af="copy">✓ ${L()==='en'?'Copy cells':'Copiar células'}</button>
        <button type="button" data-af="series">${L()==='en'?'Fill series':'Preencher série'}</button>
        <button type="button" data-af="formats">${L()==='en'?'Formatting only':'Somente formatação'}</button>
        <button type="button" data-af="noFormat">${L()==='en'?'Without formatting':'Sem formatação'}</button>`;
      document.body.appendChild(tag);
      const td2=grid.querySelector(`td[data-r="${dest.r2}"][data-c="${dest.c2}"]`);
      const rr=td2?td2.getBoundingClientRect():{left:40,bottom:120};
      tag.style.left=Math.max(6,Math.min(rr.left,innerWidth-280))+'px';
      tag.style.top=Math.min(rr.bottom+6,innerHeight-240)+'px';
      tag.querySelectorAll('[data-af]').forEach(b=>b.onclick=()=>{closeMenus();apply(b.dataset.af)});
      setTimeout(()=>document.addEventListener('click',e2=>{if(!tag.contains(e2.target))tag.remove()},{once:true}),10)};
    addEventListener('pointermove',move);addEventListener('pointerup',up);
  });
  grid.addEventListener('keydown',e=>{
    if(editing&&!editing.td.isConnected)editing=null;
    if(editing){
      const inp=editing.td.querySelector('input');
      if(inp&&document.activeElement!==inp){
        if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
          e.preventDefault();inp.focus();inp.value+=e.key;
          inp.dispatchEvent(new Event('input',{bubbles:true}));}
        else if(e.key==='Backspace'){e.preventDefault();inp.focus();
          inp.value=inp.value.slice(0,-1);inp.dispatchEvent(new Event('input',{bubbles:true}));}
        else if(e.key==='Enter'){e.preventDefault();const r=editing.r,c=editing.c;
          if(commitEdit())focusCell(r+1,c);}
      }
      return;}
    const k=e.key,mod=e.ctrlKey||e.metaKey;
    if(mod&&k.toLowerCase()==='s'){e.preventDefault();exec('save');return}
    if(mod&&k.toLowerCase()==='z'){e.preventDefault();exec('undo');return}
    if(mod&&k.toLowerCase()==='y'){e.preventDefault();exec('redo');return}
    if(mod&&k.toLowerCase()==='c'){e.preventDefault();copySel(false);return}
    if(mod&&k.toLowerCase()==='x'){e.preventDefault();copySel(true);return}
    if(mod&&k.toLowerCase()==='v'){e.preventDefault();pasteSel();return}
    if(mod&&k.toLowerCase()==='a'){e.preventDefault();exec('selectAll');return}
    if(mod&&k.toLowerCase()==='b'){e.preventDefault();exec('bold');return}
    if(mod&&k.toLowerCase()==='i'){e.preventDefault();exec('italic');return}
    if(mod&&k.toLowerCase()==='u'){e.preventDefault();exec('underline');return}
    if(mod&&k.toLowerCase()==='p'){e.preventDefault();exec('print');return}
    if(mod&&k.toLowerCase()==='f'){e.preventDefault();exec('find');return}
    if(mod&&k.toLowerCase()==='h'){e.preventDefault();exec('replace');return}
    if(mod&&k.toLowerCase()==='k'){e.preventDefault();exec('link');return}
    if(mod&&k==='Home'){e.preventDefault();focusCell(0,0);return}
    if(mod&&k==='End'){e.preventDefault();const ex=extent(tab());focusCell(ex.maxR,ex.maxC);return}
    if(mod&&k.startsWith('Arrow')){e.preventDefault();const ex=extent(tab());
      if(k==='ArrowDown')focusCell(ex.maxR,anchor.c);
      if(k==='ArrowUp')focusCell(0,anchor.c);
      if(k==='ArrowRight')focusCell(anchor.r,ex.maxC);
      if(k==='ArrowLeft')focusCell(anchor.r,0);return}
    if(e.altKey&&k.length===1){const map={a:'file',p:'home',n:'insert',l:'pagelayout',m:'formulas',d:'data',r:'review',x:'view',j:'help'};
      const tb2=map[k.toLowerCase()];if(tb2){e.preventDefault();activeTab=tb2;build();return}}
    if(k==='Delete'||k==='Backspace'){e.preventDefault();exec('clearContents');return}
    if(k==='Enter'||k==='F2'){e.preventDefault();startEdit(anchor.r,anchor.c);return}
    if(k==='Escape'){closeMenus();return}
    const moves={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1],
      Tab:[0,e.shiftKey?-1:1],PageDown:[20,0],PageUp:[-20,0]};
    if(moves[k]){e.preventDefault();const[dr,dc]=moves[k];
      const r=Math.max(0,Math.min(ROWS-1,anchor.r+dr)),c=Math.max(0,Math.min(COLS-1,anchor.c+dc));
      if(e.shiftKey&&k.startsWith('Arrow')){sel={r1:Math.min(sel.r1,r),c1:Math.min(sel.c1,c),
        r2:Math.max(sel.r2,r),c2:Math.max(sel.c2,c)};focusCell(r,c,true)}
      else focusCell(r,c);return}
    if(k.length===1&&!mod&&!e.altKey){e.preventDefault();startEdit(anchor.r,anchor.c,k)}
  });
}
/* durante a edição, tecla vale mesmo se o foco caiu para a célula/body */
if(!window.__xlEditKeys){window.__xlEditKeys=true;
  document.addEventListener('keydown',e=>{
    const sec=el('sheets');if(!sec||!sec.classList.contains('active')||!editing)return;
    const t=e.target;
    if(t&&t.classList&&(t.classList.contains('cell-edit')))return;
    if(t&&t.id==='xlFormula')return;
    if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||''))return;
    const inp=editing.td&&editing.td.querySelector('input');
    const cur=inp&&inp.isConnected?inp.value:(editing.value??'');
    if(e.key==='Enter'){e.preventDefault();e.stopPropagation();const r=editing.r,c=editing.c;if(commitEdit())focusCell(r+1,c)}
    else if(e.key==='Tab'){e.preventDefault();e.stopPropagation();const r=editing.r,c=editing.c;if(commitEdit())focusCell(r,c+(e.shiftKey?-1:1))}
    else if(e.key==='Backspace'){e.preventDefault();e.stopPropagation();editing.value=cur.slice(0,-1);
      if(inp){inp.value=editing.value;inp.focus()}const fb=el('xlFormula');if(fb)fb.value=editing.value}
    else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();
      editing.value=cur+e.key;if(inp){inp.value=editing.value;inp.focus();
        if(inp.setSelectionRange)inp.setSelectionRange(inp.value.length,inp.value.length)}
      const fb=el('xlFormula');if(fb)fb.value=editing.value}
  },true);
}
/* atalhos globais quando a grade perde o foco após renderizar */
if(!window.__xlGlobalKeys){window.__xlGlobalKeys=true;
  document.addEventListener('keydown',e=>{
    const sec=el('sheets');if(!sec||!sec.classList.contains('active'))return;
    const tag=(e.target&&e.target.tagName)||'';
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||e.target.isContentEditable)return;
    if(editing&&!editing.td.isConnected)editing=null;
    if(editing)return;
    const mod=e.ctrlKey||e.metaKey;if(!mod)return;
    const k=e.key.toLowerCase();
    const map={a:'selectAll',s:'save',z:'undo',y:'redo',b:'bold',i:'italic',u:'underline',p:'print',f:'find',h:'replace'};
    if(e.key==='Home'){e.preventDefault();focusCell(0,0)}
    else if(e.key==='End'){e.preventDefault();const ex=extent(tab());focusCell(ex.maxR,ex.maxC)}
    else if(map[k]){e.preventDefault();exec(map[k])}
  });
}
/* ---------- inicialização ---------- */
window.LunexiaExcel={build,render,exec,openMenu,
  getState:()=>({sel,anchor,tab:tab().name,sheets:wb().sheets.length}),
  commands:()=>Object.keys(MENUS),
  _test:{bulk:(obj)=>{const tb=tab();Object.assign(tb.data,obj);changed();render()},
    setCell:(r,c,v)=>{snapshot();setCell(r,c,v,true);changed();render()},
    select:(r1,c1,r2,c2)=>{anchor={r:r1,c:c1};sel={r1,c1,r2,c2};paintSel()},
    value:(r,c)=>cellVal(r,c),raw:(r,c)=>tab().data[ref(r,c)],setRibbonMode,ribbonMode:()=>ribbonMode}};
if(el('sheets'))build();
})();
