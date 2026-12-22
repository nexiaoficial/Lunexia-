/* Lunexia Office — Documentos (sistema tipo Word) e Planilhas (sistema tipo Excel)
   100% no navegador, sem servidor. Tema visual próprio da Lunexia. */
'use strict';
(function(){
const L=()=>{const l=localStorage.getItem('lunexia.lang')||'pt';return['pt','en','es'].includes(l)?l:'pt'};
const TX={
pt:{doc:'Documento',sheet:'Planilha',new:'Novo',save:'Salvar',saved:'Salvo ✓',saving:'Salvando…',words:'palavras',chars:'caracteres',pages:'páginas (est.)',find:'Localizar',replace:'Substituir',replaceAll:'Substituir tudo',close:'Fechar',table:'Tabela',image:'Imagem',link:'Link',pageBreak:'Quebra de página',header:'Cabeçalho',footer:'Rodapé',pageNum:'Nº página',zoom:'Zoom',margins:'Margens',normal:'Normal',narrow:'Estreitas',wide:'Largas',preset:'Modelo',print:'Imprimir / PDF',exportDoc:'Exportar .doc',exportHtml:'Exportar HTML',import:'Importar',undo:'Desfazer',redo:'Refazer',bold:'Negrito',italic:'Itálico',underline:'Sublinhado',strike:'Tachado',alignL:'Esquerda',alignC:'Centro',alignR:'Direita',justify:'Justificar',bullets:'Marcadores',numbers:'Numeração',indent:'Aumentar recuo',outdent:'Diminuir recuo',style:'Estilo',font:'Fonte',size:'Tamanho',color:'Cor do texto',highlight:'Destaque',lineSpacing:'Espaçamento',addRow:'+ Linha',addCol:'+ Coluna',delRow:'Excluir linha',delCol:'Excluir coluna',merge:'Mesclar',unmerge:'Desmesclar',freeze:'Congelar painéis',filter:'Filtro',sortAsc:'Ordenar A→Z',sortDesc:'Ordenar Z→A',fillDown:'Preencher ↓',fillRight:'Preencher →',chart:'Gráfico',bar:'Barras',line:'Linhas',pie:'Pizza',downloadPng:'Baixar PNG',exportCsv:'Exportar CSV',exportXlsx:'Exportar XLSX',importCsv:'Importar CSV/XLSX',sum:'Somar seleção',avg:'Média',count:'Contar',clear:'Limpar',format:'Formato',general:'Geral',number:'Número',currency:'Moeda',percent:'Percentual',date:'Data',borders:'Bordas',wrap:'Quebrar texto',newTab:'Nova aba',rename:'Renomear',duplicate:'Duplicar',del:'Excluir',moveL:'Mover ←',moveR:'Mover →',formulaPh:'Digite um valor ou fórmula, ex.: =SOMA(B2:B9)',docPh:'Escreva aqui…',outline:'Sumário',landscape:'Paisagem',portrait:'Retrato',rowsCols:'Linhas × colunas da tabela',linkUrl:'Endereço do link',found:n=>n+' ocorrência(s) substituída(s)',needSel:'Selecione células com números para o gráfico',xlsxFail:'Não foi possível carregar o suporte XLSX (sem internet?). Use CSV.',imported:'Importado ✓',headerPh:'Cabeçalho do documento',footerPh:'Rodapé do documento',page:'Página',presetNames:{padrao:'Padrão Lunexia',academico:'Acadêmico (ABNT)',relatorio:'Relatório',curriculo:'Currículo',carta:'Carta'}},
en:{doc:'Document',sheet:'Spreadsheet',new:'New',save:'Save',saved:'Saved ✓',saving:'Saving…',words:'words',chars:'characters',pages:'pages (est.)',find:'Find',replace:'Replace',replaceAll:'Replace all',close:'Close',table:'Table',image:'Image',link:'Link',pageBreak:'Page break',header:'Header',footer:'Footer',pageNum:'Page no.',zoom:'Zoom',margins:'Margins',normal:'Normal',narrow:'Narrow',wide:'Wide',preset:'Template',print:'Print / PDF',exportDoc:'Export .doc',exportHtml:'Export HTML',import:'Import',undo:'Undo',redo:'Redo',bold:'Bold',italic:'Italic',underline:'Underline',strike:'Strikethrough',alignL:'Left',alignC:'Center',alignR:'Right',justify:'Justify',bullets:'Bullets',numbers:'Numbering',indent:'Increase indent',outdent:'Decrease indent',style:'Style',font:'Font',size:'Size',color:'Text color',highlight:'Highlight',lineSpacing:'Line spacing',addRow:'+ Row',addCol:'+ Column',delRow:'Delete row',delCol:'Delete column',merge:'Merge',unmerge:'Unmerge',freeze:'Freeze panes',filter:'Filter',sortAsc:'Sort A→Z',sortDesc:'Sort Z→A',fillDown:'Fill ↓',fillRight:'Fill →',chart:'Chart',bar:'Bars',line:'Lines',pie:'Pie',downloadPng:'Download PNG',exportCsv:'Export CSV',exportXlsx:'Export XLSX',importCsv:'Import CSV/XLSX',sum:'Sum selection',avg:'Average',count:'Count',clear:'Clear',format:'Format',general:'General',number:'Number',currency:'Currency',percent:'Percent',date:'Date',borders:'Borders',wrap:'Wrap text',newTab:'New sheet',rename:'Rename',duplicate:'Duplicate',del:'Delete',moveL:'Move ←',moveR:'Move →',formulaPh:'Type a value or formula, e.g. =SUM(B2:B9)',docPh:'Write here…',outline:'Outline',landscape:'Landscape',portrait:'Portrait',rowsCols:'Table rows × columns',linkUrl:'Link address',found:n=>n+' occurrence(s) replaced',needSel:'Select cells with numbers for the chart',xlsxFail:'Could not load XLSX support (offline?). Use CSV.',imported:'Imported ✓',headerPh:'Document header',footerPh:'Document footer',page:'Page',presetNames:{padrao:'Lunexia default',academico:'Academic',relatorio:'Report',curriculo:'Résumé',carta:'Letter'}},
es:{doc:'Documento',sheet:'Hoja de cálculo',new:'Nuevo',save:'Guardar',saved:'Guardado ✓',saving:'Guardando…',words:'palabras',chars:'caracteres',pages:'páginas (est.)',find:'Buscar',replace:'Reemplazar',replaceAll:'Reemplazar todo',close:'Cerrar',table:'Tabla',image:'Imagen',link:'Enlace',pageBreak:'Salto de página',header:'Encabezado',footer:'Pie de página',pageNum:'Nº página',zoom:'Zoom',margins:'Márgenes',normal:'Normal',narrow:'Estrechos',wide:'Anchos',preset:'Plantilla',print:'Imprimir / PDF',exportDoc:'Exportar .doc',exportHtml:'Exportar HTML',import:'Importar',undo:'Deshacer',redo:'Rehacer',bold:'Negrita',italic:'Cursiva',underline:'Subrayado',strike:'Tachado',alignL:'Izquierda',alignC:'Centro',alignR:'Derecha',justify:'Justificar',bullets:'Viñetas',numbers:'Numeración',indent:'Aumentar sangría',outdent:'Reducir sangría',style:'Estilo',font:'Fuente',size:'Tamaño',color:'Color del texto',highlight:'Resaltado',lineSpacing:'Interlineado',addRow:'+ Fila',addCol:'+ Columna',delRow:'Eliminar fila',delCol:'Eliminar columna',merge:'Combinar',unmerge:'Separar',freeze:'Inmovilizar paneles',filter:'Filtro',sortAsc:'Ordenar A→Z',sortDesc:'Ordenar Z→A',fillDown:'Rellenar ↓',fillRight:'Rellenar →',chart:'Gráfico',bar:'Barras',line:'Líneas',pie:'Circular',downloadPng:'Descargar PNG',exportCsv:'Exportar CSV',exportXlsx:'Exportar XLSX',importCsv:'Importar CSV/XLSX',sum:'Sumar selección',avg:'Promedio',count:'Contar',clear:'Borrar',format:'Formato',general:'General',number:'Número',currency:'Moneda',percent:'Porcentaje',date:'Fecha',borders:'Bordes',wrap:'Ajustar texto',newTab:'Nueva hoja',rename:'Renombrar',duplicate:'Duplicar',del:'Eliminar',moveL:'Mover ←',moveR:'Mover →',formulaPh:'Escribe un valor o fórmula, ej.: =SUMA(B2:B9)',docPh:'Escribe aquí…',outline:'Esquema',landscape:'Horizontal',portrait:'Vertical',rowsCols:'Filas × columnas de la tabla',linkUrl:'Dirección del enlace',found:n=>n+' ocurrencia(s) reemplazada(s)',needSel:'Selecciona celdas con números para el gráfico',xlsxFail:'No se pudo cargar el soporte XLSX (¿sin internet?). Usa CSV.',imported:'Importado ✓',headerPh:'Encabezado del documento',footerPh:'Pie de página',page:'Página',presetNames:{padrao:'Predeterminado Lunexia',academico:'Académico',relatorio:'Informe',curriculo:'Currículum',carta:'Carta'}}};
const x=()=>TX[L()];
const SE=()=>window.LunexiaSheet, DT=()=>window.LunexiaDoc;
const el=id=>document.getElementById(id);
function toast(m){if(window.showToast)showToast(m)}
function save(p){if(p)p.updated=Date.now();persist()}

/* ============ DOCUMENTOS ============ */
let docZoom=1,docSaveT=null;
function docSettings(p){p.docSettings=p.docSettings||{zoom:1,margins:'normal',header:'',footer:'',pageNumbers:true,orientation:'portrait',pageSize:'A4',preset:'padrao'};return p.docSettings}
function buildDoc(){
  const s=x(),sec=el('docs');if(!sec)return;
  sec.innerHTML=`<div class="of-wrap">
  <div class="of-head"><div class="brand-mini word">🌙</div>
    <input class="title-input" id="odTitle" aria-label="${s.doc}">
    <span class="of-status" id="odStatus">${s.saved}</span></div>
  <div class="of-ribbon" role="toolbar" aria-label="${s.doc}">
    <div class="of-row">
      <div class="of-group"><button class="of-btn" id="odNew">＋ ${s.new}</button><button class="of-btn" id="odSave">💾 ${s.save}</button>
      <button class="of-btn" id="odUndo" title="${s.undo} (Ctrl+Z)">↶</button><button class="of-btn" id="odRedo" title="${s.redo} (Ctrl+Y)">↷</button>
      <button class="of-btn" id="odFindBtn" title="${s.find} (Ctrl+H)">🔎</button></div>
      <div class="of-group"><label>${s.style}</label><select class="of-sel" id="odStyle">
        <option value="p">${s.doc} ¶</option><option value="h1">Título 1</option><option value="h2">Título 2</option><option value="h3">Título 3</option>
        <option value="blockquote">❝</option><option value="pre">&lt;/&gt;</option></select></div>
      <div class="of-group"><label>${s.font}</label><select class="of-sel" id="odFont">
        ${['Georgia','Arial','Verdana','Times New Roman','Courier New','Trebuchet MS','Segoe UI'].map(f=>`<option>${f}</option>`).join('')}</select>
        <select class="of-sel" id="odSize" aria-label="${s.size}">${[10,11,12,14,16,18,20,24,28,32,36,48].map(n=>`<option ${n===16?'selected':''}>${n}</option>`).join('')}</select></div>
      <div class="of-group">
        <button class="of-btn" data-cmd="bold" title="${s.bold}"><b>B</b></button>
        <button class="of-btn" data-cmd="italic" title="${s.italic}"><i>I</i></button>
        <button class="of-btn" data-cmd="underline" title="${s.underline}"><u>U</u></button>
        <button class="of-btn" data-cmd="strikeThrough" title="${s.strike}"><s>S</s></button>
        <input type="color" class="of-color" id="odColor" value="#101736" title="${s.color}" aria-label="${s.color}">
        <input type="color" class="of-color" id="odHi" value="#fff3a3" title="${s.highlight}" aria-label="${s.highlight}"></div>
      <div class="of-group">
        <button class="of-btn" data-cmd="justifyLeft" title="${s.alignL}">⬅</button>
        <button class="of-btn" data-cmd="justifyCenter" title="${s.alignC}">⬌</button>
        <button class="of-btn" data-cmd="justifyRight" title="${s.alignR}">➡</button>
        <button class="of-btn" data-cmd="justifyFull" title="${s.justify}">☰</button>
        <select class="of-sel" id="odSpacing" aria-label="${s.lineSpacing}"><option value="1">1.0</option><option value="1.15">1.15</option><option value="1.5" selected>1.5</option><option value="2">2.0</option></select></div>
      <div class="of-group">
        <button class="of-btn" data-cmd="insertUnorderedList" title="${s.bullets}">•≡</button>
        <button class="of-btn" data-cmd="insertOrderedList" title="${s.numbers}">1≡</button>
        <button class="of-btn" data-cmd="outdent" title="${s.outdent}">⇤</button>
        <button class="of-btn" data-cmd="indent" title="${s.indent}">⇥</button></div>
    </div>
    <div class="of-row">
      <div class="of-group"><button class="of-btn" id="odTable">▦ ${s.table}</button>
        <button class="of-btn" id="odTableRow">＋↕</button><button class="of-btn" id="odTableCol">＋↔</button>
        <button class="of-btn" id="odTableDelRow">－↕</button><button class="of-btn" id="odTableDelCol">－↔</button>
        <button class="of-btn" id="odImg">🖼 ${s.image}</button><button class="of-btn" id="odLink">🔗 ${s.link}</button>
        <button class="of-btn" id="odBreak">⤵ ${s.pageBreak}</button></div>
      <div class="of-group"><label>${s.preset}</label><select class="of-sel" id="odPreset">
        ${Object.keys(s.presetNames).map(k=>`<option value="${k}">${s.presetNames[k]}</option>`).join('')}</select>
        <label>${s.margins}</label><select class="of-sel" id="odMargins">
        <option value="normal">${s.normal}</option><option value="narrow">${s.narrow}</option><option value="wide">${s.wide}</option></select>
        <select class="of-sel" id="odOrient"><option value="portrait">${s.portrait}</option><option value="landscape">${s.landscape}</option></select></div>
      <div class="of-group"><label>${s.zoom}</label>
        <button class="of-btn" id="odZoomOut">−</button><span id="odZoomVal" style="min-width:48px;text-align:center">100%</span><button class="of-btn" id="odZoomIn">＋</button>
        <button class="of-btn" id="odZoomFit">⛶</button></div>
      <div class="of-group"><button class="of-btn" id="odImport">⬆ ${s.import}</button>
        <button class="of-btn" id="odExportDoc">⬇ .doc</button><button class="of-btn" id="odExportHtml">⬇ HTML</button>
        <button class="of-btn" id="odPrint">🖨 ${s.print}</button></div>
    </div>
  </div>
  <div class="doc-find" id="odFindBar">
    <input class="of-in" id="odFind" placeholder="${s.find}" aria-label="${s.find}">
    <input class="of-in" id="odReplace" placeholder="${s.replace}" aria-label="${s.replace}">
    <button class="of-btn" id="odReplaceAll">${s.replaceAll}</button>
    <button class="of-btn" id="odFindClose">✕ ${s.close}</button></div>
  <div class="doc-outline" id="odOutline" aria-label="${s.outline}"></div>
  <div class="doc-stage" id="odStage">
    <div class="doc-ruler" id="odRuler"><span>0</span><span>5</span><span>10</span><span>15</span><span>21 cm</span></div>
    <div class="doc-page" id="odPage">
      <div class="doc-header" id="odHeader" contenteditable="true" data-ph="${s.headerPh}"></div>
      <div class="doc-body" id="odBody" contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" aria-label="${s.doc}"></div>
      <div class="doc-footer"><span id="odFooter" contenteditable="true" data-ph="${s.footerPh}"></span><span id="odPageNum"></span></div>
    </div>
  </div>
  <div class="of-stats" id="odStats"></div>
  <input type="file" id="odFile" accept=".txt,.html,.htm,.md,.doc" hidden>
  <input type="file" id="odImgFile" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp" hidden>
  </div>`;
  wireDoc();
  if(window.LunexiaWordUI&&window.LunexiaWordUI.mount){try{window.LunexiaWordUI.mount({onCommand:(cmd,args,elm)=>window.LunexiaWordAdapter?window.LunexiaWordAdapter.executeUi(cmd,args,elm):(window.LunexiaWord&&window.LunexiaWord.execute(cmd,args,elm)),getState:()=>window.LunexiaWordAdapter?window.LunexiaWordAdapter.getUiState():(window.LunexiaWord&&window.LunexiaWord.getUiState?window.LunexiaWord.getUiState():{})})}catch(e){console.warn('LunexiaWordUI',e)}}
}
function docP(){return ensureActive('doc')}
function docExec(cmd,val){el('odBody').focus();document.execCommand(cmd,false,val||null);docChanged()}
function docChanged(){
  const p=docP(),st=docSettings(p);
  p.docHtml=el('odBody').innerHTML;st.header=el('odHeader').innerHTML;st.footer=el('odFooter').innerHTML;
  el('odStatus').textContent=(window.LunexiaDraftGuard&&window.LunexiaDraftGuard.isDirty())?'Alterações não salvas':x().saving;updateDocStats();renderOutline();
  clearTimeout(docSaveT);docSaveT=setTimeout(()=>{save(p);el('odStatus').textContent=(window.LunexiaDraftGuard&&window.LunexiaDraftGuard.isDirty())?'Alterações não salvas':x().saved},350);
}
function updateDocStats(){
  const b=el('odBody');if(!b)return;
  const cleanHtml=(window.LunexiaWord&&window.LunexiaWord.getCleanHtml)?window.LunexiaWord.getCleanHtml():b.innerHTML;
  const c=DT()?DT().countWords(cleanHtml):{words:(b.innerText||'').trim().split(/\s+/).filter(Boolean).length,chars:(b.innerText||'').length};
  const pages=Math.max(1,Math.ceil(c.words/450));
  el('odStats').textContent=`${c.words} ${x().words} · ${c.chars} ${x().chars} · ${pages} ${x().pages}`;
  const p=active();if(p&&p.type==='doc'&&docSettings(p).pageNumbers)el('odPageNum').textContent=x().page+' 1 / '+pages;
}
function renderOutline(){
  const o=el('odOutline');if(!o||!DT())return;
  const items=DT().outline(el('odBody').innerHTML);
  o.innerHTML=items.slice(0,12).map(i=>`<button class="of-btn" data-oid="${esc(i.id)}" style="margin-left:${(i.level-1)*10}px">${esc(i.text)}</button>`).join('');
  o.querySelectorAll('button').forEach(b=>b.onclick=()=>{const t=el('odBody').querySelector('#'+CSS.escape(b.dataset.oid));if(t)(t.scrollIntoView&&t.scrollIntoView({behavior:'smooth',block:'start'}))});
}
function applyDocLayout(){
  const p=docP(),st=docSettings(p),page=el('odPage'),stage=el('odStage');
  const land=st.orientation==='landscape';
  const W=land?1123:794,H=land?794:1123;
  const margins={normal:96,narrow:38,wide:113}[st.margins]||96; /* normal = 2,54 cm (1 pol) */
  page.style.width=W+'px';page.style.minHeight=H+'px';page.style.padding=margins+'px';
  let zoom=st.zoom||1;
  const avail=stage.clientWidth-20;
  if(zoom==='fit'||W*zoom>avail)zoom=Math.min(1,avail/W);
  docZoom=zoom;
  page.style.transform=`scale(${zoom})`;
  page.style.marginBottom=((H*zoom)-H+30)+'px';
  el('odRuler').style.width=(W*zoom)+'px';
  el('odZoomVal').textContent=Math.round(zoom*100)+'%';
  let styleEl=el('odPresetCss');
  if(!styleEl){styleEl=document.createElement('style');styleEl.id='odPresetCss';document.head.appendChild(styleEl)}
  styleEl.textContent=DT()?DT().applyStylePreset(st.preset).replace(/\.lunexia-doc/g,'#odBody').replace(/\.doc-page/g,'#odPage').replace(/\.doc-body/g,'#odBody'):'';
}
function renderDoc(){
  if(!el('odBody'))buildDoc();
  const p=docP(),st=docSettings(p);
  el('odTitle').value=p.title||'';
  if(document.activeElement!==el('odBody'))el('odBody').innerHTML=DT()?DT().sanitizeHtml(p.docHtml||'<p></p>'):(p.docHtml||'<p></p>');
  el('odHeader').innerHTML=st.header||'';el('odFooter').innerHTML=st.footer||'';
  el('odMargins').value=st.margins;el('odOrient').value=st.orientation;el('odPreset').value=st.preset;
  applyDocLayout();updateDocStats();renderOutline();
  if(window.LunexiaWord&&window.LunexiaWord.refresh){try{window.LunexiaWord.refresh()}catch(e){}}
  if(window.LunexiaWordUI&&window.LunexiaWordUI.refresh){try{window.LunexiaWordUI.refresh(window.LunexiaWordAdapter?window.LunexiaWordAdapter.getUiState():{})}catch(e){}}
}
function tableCell(){const sel=getSelection();let n=sel&&sel.anchorNode;while(n&&n!==el('odBody')){if(n.nodeName==='TD'||n.nodeName==='TH')return n;n=n.parentNode}return null}
function wireDoc(){
  const body=el('odBody');
  el('odTitle').addEventListener('input',e=>{docP().title=e.target.value;save(docP())});
  body.addEventListener('input',docChanged);
  el('odHeader').addEventListener('input',docChanged);
  el('odFooter').addEventListener('input',docChanged);
  document.querySelectorAll('#docs [data-cmd]').forEach(b=>b.addEventListener('mousedown',e=>{e.preventDefault();docExec(b.dataset.cmd)}));
  el('odUndo').onclick=()=>docExec('undo');el('odRedo').onclick=()=>docExec('redo');
  el('odStyle').onchange=e=>docExec('formatBlock',e.target.value);
  el('odFont').onchange=e=>docExec('fontName',e.target.value);
  el('odSize').onchange=e=>{body.focus();document.execCommand('fontSize',false,'7');
    body.querySelectorAll('font[size="7"]').forEach(f=>{f.removeAttribute('size');f.style.fontSize=e.target.value+'px'});docChanged()};
  el('odColor').oninput=e=>docExec('foreColor',e.target.value);
  el('odHi').oninput=e=>{body.focus();if(!document.execCommand('hiliteColor',false,e.target.value))document.execCommand('backColor',false,e.target.value);docChanged()};
  el('odSpacing').onchange=e=>{body.style.lineHeight=e.target.value;docChanged()};
  el('odNew').onclick=()=>{createProject('doc');showView('docs');renderAll();el('odBody').focus()};
  el('odSave').onclick=()=>{if(window.LunexiaDraftGuard)LunexiaDraftGuard.saveDraft();else{docChanged();save(docP());toast(x().saved)}};
  el('odFindBtn').onclick=()=>{el('odFindBar').classList.toggle('show');el('odFind').focus()};
  el('odFindClose').onclick=()=>el('odFindBar').classList.remove('show');
  el('odReplaceAll').onclick=()=>{
    const f=el('odFind').value;if(!f||!DT())return;
    const r=DT().findReplace(body.innerHTML,f,el('odReplace').value,{});
    body.innerHTML=r.html;docChanged();toast(x().found(r.count))};
  el('odTable').onclick=()=>{const v=prompt(x().rowsCols,'3x3');if(!v)return;const m=v.match(/(\d+)\s*[x×]\s*(\d+)/);if(!m)return;
    docExec('insertHTML',(DT()?DT().tableHtml(+m[1],+m[2],{header:true}):'')+'<p></p>')};
  el('odTableRow').onclick=()=>{const c=tableCell();if(!c)return;const tr=c.parentNode,nr=tr.cloneNode(true);
    nr.querySelectorAll('td,th').forEach(td=>td.innerHTML='');tr.after(nr);docChanged()};
  el('odTableCol').onclick=()=>{const c=tableCell();if(!c)return;const idx=[...c.parentNode.children].indexOf(c);
    c.closest('table').querySelectorAll('tr').forEach(tr=>{const td=document.createElement(tr.children[idx]&&tr.children[idx].tagName==='TH'?'th':'td');tr.children[idx].after(td)});docChanged()};
  el('odTableDelRow').onclick=()=>{const c=tableCell();if(c&&c.closest('table').rows.length>1){c.parentNode.remove();docChanged()}};
  el('odTableDelCol').onclick=()=>{const c=tableCell();if(!c)return;const idx=[...c.parentNode.children].indexOf(c);
    if(c.parentNode.children.length>1){c.closest('table').querySelectorAll('tr').forEach(tr=>tr.children[idx]&&tr.children[idx].remove());docChanged()}};
  el('odImg').onclick=()=>el('odImgFile').click();
  el('odImgFile').onchange=e=>{const f=e.target.files[0];if(!f)return;
    if(!/^image\/(png|jpeg|webp|gif|bmp)$/.test(f.type)||f.size>12*1024*1024){toast('Escolha uma imagem PNG, JPG, WebP, GIF ou BMP de até 12 MB.');e.target.value='';return;}
    const r=new FileReader();
    r.onload=()=>docExec('insertHTML',`<img src="${r.result}" alt="">`);r.readAsDataURL(f);e.target.value=''};
  el('odLink').onclick=()=>{const raw=prompt(x().linkUrl,'https://');const u=window.LunexiaSecurity?window.LunexiaSecurity.safeUrl(raw||''):null;if(u)docExec('createLink',u);else if(raw)toast('⚠ Link inválido. Use https ou e-mail.');};
  el('odBreak').onclick=()=>docExec('insertHTML','<hr class="page-break"><p></p>');
  el('odMargins').onchange=e=>{docSettings(docP()).margins=e.target.value;save(docP());applyDocLayout()};
  el('odOrient').onchange=e=>{docSettings(docP()).orientation=e.target.value;save(docP());applyDocLayout()};
  el('odPreset').onchange=e=>{docSettings(docP()).preset=e.target.value;save(docP());applyDocLayout()};
  const setZoom=z=>{docSettings(docP()).zoom=z;save(docP());applyDocLayout()};
  el('odZoomIn').onclick=()=>setZoom(Math.min(2.5,(docSettings(docP()).zoom==='fit'?docZoom:docSettings(docP()).zoom)+0.1));
  el('odZoomOut').onclick=()=>setZoom(Math.max(0.3,(docSettings(docP()).zoom==='fit'?docZoom:docSettings(docP()).zoom)-0.1));
  el('odZoomFit').onclick=()=>setZoom('fit');
  el('odStage').addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();setZoom(Math.max(0.3,Math.min(2.5,docZoom+(e.deltaY<0?0.08:-0.08))))}},{passive:false});
  let pinch=0;
  el('odStage').addEventListener('touchmove',e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
    if(pinch&&Math.abs(d-pinch)>24){setZoom(Math.max(0.3,Math.min(2.5,docZoom+(d>pinch?0.1:-0.1))));pinch=d}else if(!pinch)pinch=d}},{passive:true});
  el('odStage').addEventListener('touchend',()=>pinch=0);
  el('odImport').onclick=()=>el('odFile').click();
  el('odFile').onchange=e=>{const f=e.target.files[0];if(!f)return;
    if(f.size>5*1024*1024||!/\.(txt|html?|md|doc)$/i.test(f.name)){toast('⚠ Importe TXT, HTML, MD ou DOC de até 5 MB.');e.target.value='';return;}
    f.text().then(txt=>{
    let html;
    if(/\.md$/i.test(f.name)&&DT())html=DT().markdownToHtml(txt);
    else if(/\.html?$|\.doc$/i.test(f.name)){const m=txt.match(/<body[^>]*>([\s\S]*)<\/body>/i);html=m?m[1]:txt}
    else html=DT()?DT().textToHtml(txt):'<p>'+esc(txt)+'</p>';
    body.innerHTML=DT()?DT().sanitizeHtml(html):'<p>'+esc(txt)+'</p>';docP().title=f.name.replace(/\.[^.]+$/,'').slice(0,300);el('odTitle').value=docP().title;
    docChanged();toast(x().imported)});e.target.value=''};
  const exportHtml=ext=>{const p=docP(),st=docSettings(p);
    const html=DT()?DT().buildExportHtml({title:p.title,bodyHtml:body.innerHTML,header:st.header,footer:st.footer,pageNumbers:st.pageNumbers,margins:st.margins,orientation:st.orientation,lang:L()})
      :'<!doctype html><html><head><meta charset="utf-8"></head><body>'+(window.LunexiaSecurity?window.LunexiaSecurity.sanitizeHtml(body.innerHTML):esc(body.innerHTML))+'</body></html>';
    download((p.title||'documento')+ext,html,ext==='.doc'?'application/msword':'text/html')};
  el('odExportDoc').onclick=()=>exportHtml('.doc');
  el('odExportHtml').onclick=()=>exportHtml('.html');
  el('odPrint').onclick=()=>window.print();
  body.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();docChanged();save(docP());toast(x().saved)}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='h'){e.preventDefault();el('odFindBar').classList.add('show');el('odFind').focus()}
    if(e.key==='Tab'){e.preventDefault();docExec(e.shiftKey?'outdent':'indent')}
  });
  window.addEventListener('resize',()=>{if(el('docs').classList.contains('active'))applyDocLayout()});
}

/* ============ PLANILHAS ============ */
const ROWS=100,COLS=26;
let sel={r1:0,c1:0,r2:0,c2:0},anchor={r:0,c:0},editing=null,clip=null,sheetSaveT=null;
function blankTab(name){return{name:name||'Planilha1',data:{},styles:{},colWidths:{},rowHeights:{},merges:[],freeze:{r:0,c:0},hiddenRows:[],charts:[]}}
function migrateSheet(p){
  if(p.workbook&&Array.isArray(p.workbook.sheets)&&p.workbook.sheets.length){
    p.workbook.sheets.forEach(s=>Object.assign(blankTab(s.name),s)&&Object.keys(blankTab()).forEach(k=>{if(s[k]===undefined)s[k]=blankTab()[k]}));
    return p.workbook;
  }
  const old=p.sheet||{data:{}};
  const tab=blankTab(L()==='en'?'Sheet1':L()==='es'?'Hoja1':'Planilha1');
  tab.data=Object.assign({},old.data||{});
  p.workbook={sheets:[tab],active:0};
  return p.workbook;
}
function sheetP(){const p=ensureActive('sheet');migrateSheet(p);return p}
function wb(){return sheetP().workbook}
function tab(){const w=wb();return w.sheets[Math.min(w.active,w.sheets.length-1)]}
const colName0=c=>SE().colName(c+1);
const parseRef0=s=>{const p=SE().parseRef(s);return p?{row:p.row-1,col:p.col-1}:null};
const ref=(r,c)=>colName0(c)+(r+1);
function buildSheet(){
  if(window.LunexiaExcel){window.LunexiaExcel.build();return}
  const s=x(),sec=el('sheets');if(!sec)return;
  sec.innerHTML=`<div class="of-wrap">
  <div class="of-head"><div class="brand-mini sheet">S</div>
    <input class="title-input" id="osTitle" aria-label="${s.sheet}">
    <span class="of-status" id="osStatus">${s.saved}</span></div>
  <div class="of-ribbon" role="toolbar" aria-label="${s.sheet}">
    <div class="of-row">
      <div class="of-group"><button class="of-btn" id="osNew">＋ ${s.new}</button><button class="of-btn" id="osSave">💾 ${s.save}</button>
      <button class="of-btn" id="osUndo">↶</button><button class="of-btn" id="osRedo">↷</button></div>
      <div class="of-group">
        <button class="of-btn" id="osBold" title="${s.bold}"><b>B</b></button>
        <button class="of-btn" id="osItalic" title="${s.italic}"><i>I</i></button>
        <button class="of-btn" id="osUnder" title="${s.underline}"><u>U</u></button>
        <select class="of-sel" id="osFontSize" aria-label="${s.size}">${[10,11,12,14,16,18,20,24].map(n=>`<option ${n===14?'selected':''}>${n}</option>`).join('')}</select>
        <input type="color" class="of-color" id="osColor" value="#eef1ff" title="${s.color}" aria-label="${s.color}">
        <input type="color" class="of-color" id="osBg" value="#2a3577" title="Fundo" aria-label="Fundo"></div>
      <div class="of-group">
        <button class="of-btn" data-al="left" title="${s.alignL}">⬅</button>
        <button class="of-btn" data-al="center" title="${s.alignC}">⬌</button>
        <button class="of-btn" data-al="right" title="${s.alignR}">➡</button>
        <button class="of-btn" id="osWrap" title="${s.wrap}">↵</button>
        <button class="of-btn" id="osBorders" title="${s.borders}">▦</button></div>
      <div class="of-group"><label>${s.format}</label><select class="of-sel" id="osFmt">
        <option value="general">${s.general}</option><option value="number">${s.number}</option>
        <option value="currency">${s.currency}</option><option value="percent">${s.percent}</option>
        <option value="date">${s.date}</option></select></div>
    </div>
    <div class="of-row">
      <div class="of-group"><button class="of-btn" id="osAddRow">${s.addRow}</button><button class="of-btn" id="osAddCol">${s.addCol}</button>
        <button class="of-btn" id="osDelRow">${s.delRow}</button><button class="of-btn" id="osDelCol">${s.delCol}</button></div>
      <div class="of-group"><button class="of-btn" id="osMerge">${s.merge}</button><button class="of-btn" id="osUnmerge">${s.unmerge}</button>
        <button class="of-btn" id="osFreeze">❄ ${s.freeze}</button>
        <button class="of-btn" id="osFilter">⧩ ${s.filter}</button>
        <button class="of-btn" id="osSortAsc">${s.sortAsc}</button><button class="of-btn" id="osSortDesc">${s.sortDesc}</button></div>
      <div class="of-group"><button class="of-btn" id="osFillDown">${s.fillDown}</button><button class="of-btn" id="osFillRight">${s.fillRight}</button>
        <button class="of-btn" id="osSum">Σ ${s.sum}</button><button class="of-btn" id="osClear">⌫ ${s.clear}</button></div>
      <div class="of-group"><label>${s.chart}</label>
        <button class="of-btn" data-chart="bar">📊 ${s.bar}</button><button class="of-btn" data-chart="line">📈 ${s.line}</button><button class="of-btn" data-chart="pie">🥧 ${s.pie}</button></div>
      <div class="of-group"><button class="of-btn" id="osImport">⬆ ${s.importCsv}</button>
        <button class="of-btn" id="osCsv">⬇ CSV</button><button class="of-btn" id="osXlsx">⬇ XLSX</button></div>
    </div>
  </div>
  <div class="sheet-formula">
    <input class="of-in sheet-namebox" id="osNameBox" value="A1" aria-label="Célula">
    <span style="font-weight:800;font-style:italic">fx</span>
    <input class="of-in" id="osFormula" placeholder="${s.formulaPh}" aria-label="Fórmula">
  </div>
  <div class="sheet-scroll" id="osScroll"><table class="of-grid" id="osGrid" aria-label="${s.sheet}"></table></div>
  <div class="sheet-tabs" id="osTabs"></div>
  <div class="of-stats" id="osStats"></div>
  <input type="file" id="osFile" accept=".csv,.tsv,.txt,.xlsx,.xls" hidden>
  <div class="of-modal" id="osChartModal"><div class="box">
    <h3 id="osChartTitle" style="margin-top:0">${s.chart}</h3>
    <canvas id="osChartCanvas" width="900" height="520"></canvas>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
      <button class="of-btn" id="osChartPng">⬇ ${s.downloadPng}</button>
      <button class="of-btn" id="osChartClose">✕ ${s.close}</button></div>
  </div></div>
  </div>`;
  wireSheet();
}
let undoStack=[],redoStack=[];
function snapshot(){undoStack.push(JSON.stringify(wb()));if(undoStack.length>60)undoStack.shift();redoStack=[]}
function sheetChanged(){const p=sheetP();el('osStatus').textContent=(window.LunexiaDraftGuard&&window.LunexiaDraftGuard.isDirty())?'Alterações não salvas':x().saving;
  clearTimeout(sheetSaveT);sheetSaveT=setTimeout(()=>{p.sheet={rows:ROWS,cols:COLS,data:Object.assign({},tab().data)};save(p);el('osStatus').textContent=(window.LunexiaDraftGuard&&window.LunexiaDraftGuard.isDirty())?'Alterações não salvas':x().saved},300)}
function cellStyle(t,r,c){return t.styles[ref(r,c)]||{}}
function displayVal(t,r,c){
  const v=SE().evaluateCell(wb(),wb().active,ref(r,c));
  const st=cellStyle(t,r,c);
  return{v,text:SE().formatValue(v,st.fmt||'general',L())};
}
function mergeAt(t,r,c){return t.merges.find(m=>r>=m.r1&&r<=m.r2&&c>=m.c1&&c<=m.c2)}
function renderSheet2(){
  if(window.LunexiaExcel){window.LunexiaExcel.render();return}
  if(!el('osGrid'))buildSheet();
  const p=sheetP(),w=wb(),t=tab();
  el('osTitle').value=p.title||'';
  const hidden=new Set(t.hiddenRows||[]);
  let html='<thead><tr><th class="corner" id="osCorner">◢</th>';
  for(let c=0;c<COLS;c++){const wd=t.colWidths[c]||104;
    html+=`<th data-col="${c}" style="width:${wd}px;min-width:${wd}px">${colName0(c)}</th>`}
  html+='</tr></thead><tbody>';
  for(let r=0;r<ROWS;r++){
    if(hidden.has(r))continue;
    const rh=t.rowHeights[r]||32;
    html+=`<tr style="height:${rh}px"><th data-row="${r}">${r+1}</th>`;
    for(let c=0;c<COLS;c++){
      const m=mergeAt(t,r,c);
      if(m&&!(m.r1===r&&m.c1===c))continue;
      const st=cellStyle(t,r,c),d=displayVal(t,r,c);
      const isNum=typeof d.v==='number',isErr=typeof d.v==='string'&&d.v.startsWith('#');
      const css=[st.bold?'font-weight:800':'',st.italic?'font-style:italic':'',st.underline?'text-decoration:underline':'',
        st.size?`font-size:${st.size}px`:'',st.color?`color:${st.color}`:'',st.bg?`background:${st.bg}`:'',
        st.border?'box-shadow:inset 0 0 0 1px #8fa2ff':''].filter(Boolean).join(';');
      const inner=`<div class="cell-in" style="${st.align?`text-align:${st.align}`:''};${st.wrap?'white-space:normal;word-break:break-word':''}">${esc(d.text)}</div>`;
      html+=`<td data-r="${r}" data-c="${c}" tabindex="-1" class="${isNum?'num':''} ${isErr?'err':''}" ${m?`colspan="${m.c2-m.c1+1}" rowspan="${m.r2-m.r1+1}"`:''} style="${css}" aria-label="${ref(r,c)}">${inner}</td>`;
    }
    html+='</tr>';
  }
  el('osGrid').innerHTML=html+'</tbody>';
  applyFreeze();paintSel();renderTabs();updateSheetStats();
}
function applyFreeze(){
  const t=tab(),f=t.freeze||{r:0,c:0};if(!f.r&&!f.c)return;
  const grid=el('osGrid');
  let left=52;const lefts=[];
  for(let c=0;c<f.c;c++){lefts[c]=left;left+=(t.colWidths[c]||104)}
  grid.querySelectorAll('td[data-c],th[data-col]').forEach(n=>{
    const c=+(n.dataset.c??n.dataset.col);
    if(c<f.c){n.classList.add('frozen-r');n.style.left=lefts[c]+'px'}});
  let top=32;const tops=[];
  for(let r=0;r<f.r;r++){tops[r]=top;top+=(t.rowHeights[r]||32)}
  grid.querySelectorAll('td[data-r]').forEach(n=>{const r=+n.dataset.r;
    if(r<f.r){n.style.position='sticky';n.style.top=tops[r]+'px';n.style.zIndex=3;n.style.background='#141c4a'}});
}
function paintSel(){
  const grid=el('osGrid');if(!grid)return;
  grid.querySelectorAll('td').forEach(td=>{
    const r=+td.dataset.r,c=+td.dataset.c;
    td.classList.toggle('sel',r>=sel.r1&&r<=sel.r2&&c>=sel.c1&&c<=sel.c2);
    td.classList.toggle('active',r===anchor.r&&c===anchor.c);
  });
  el('osNameBox').value=sel.r1===sel.r2&&sel.c1===sel.c2?ref(anchor.r,anchor.c)
    :ref(sel.r1,sel.c1)+':'+ref(sel.r2,sel.c2);
  if(document.activeElement!==el('osFormula'))
    el('osFormula').value=tab().data[ref(anchor.r,anchor.c)]??'';
  updateSheetStats();
}
function updateSheetStats(){
  const st=el('osStats');if(!st)return;
  let sum=0,n=0;
  for(let r=sel.r1;r<=sel.r2;r++)for(let c=sel.c1;c<=sel.c2;c++){
    const v=SE().evaluateCell(wb(),wb().active,ref(r,c));
    if(typeof v==='number'){sum+=v;n++}}
  st.textContent=n?`Σ ${SE().formatValue(sum,'number',L())} · ${x().avg} ${SE().formatValue(sum/n,'number',L())} · ${x().count} ${n}`:'';
}
function renderTabs(){
  const w=wb(),box=el('osTabs');if(!box)return;
  box.innerHTML=w.sheets.map((s,i)=>`<button class="sheet-tab ${i===w.active?'on':''}" data-tab="${i}">${esc(s.name)}</button>`).join('')
    +`<button class="sheet-tab" id="osAddTab" title="${x().newTab}">＋</button>`;
  box.querySelectorAll('[data-tab]').forEach(b=>{
    b.onclick=()=>{w.active=+b.dataset.tab;sel={r1:0,c1:0,r2:0,c2:0};anchor={r:0,c:0};sheetChanged();renderSheet2()};
    b.ondblclick=()=>tabMenu(+b.dataset.tab,b);
    b.oncontextmenu=e=>{e.preventDefault();tabMenu(+b.dataset.tab,b)};
  });
  el('osAddTab').onclick=()=>{snapshot();w.sheets.push(blankTab('Planilha'+(w.sheets.length+1)));w.active=w.sheets.length-1;sheetChanged();renderSheet2()};
}
function closeMenus(){document.querySelectorAll('.of-menu').forEach(m=>m.remove())}
function menu(anchorEl,items){
  closeMenus();
  const m=document.createElement('div');m.className='of-menu';m.setAttribute('role','menu');
  m.innerHTML=items.map((it,i)=>`<button data-i="${i}">${it[0]}</button>`).join('');
  document.body.appendChild(m);
  const r=anchorEl.getBoundingClientRect();
  m.style.left=Math.min(r.left,innerWidth-240)+'px';m.style.top=Math.max(8,r.top-m.offsetHeight-6)+'px';
  m.querySelectorAll('button').forEach(b=>b.onclick=()=>{closeMenus();items[+b.dataset.i][1]()});
  setTimeout(()=>document.addEventListener('click',closeMenus,{once:true}),10);
}
function tabMenu(i,btn){
  const w=wb(),s=x();
  menu(btn,[
    [s.rename,()=>{const v=prompt(s.rename,w.sheets[i].name);if(v&&v.trim()){snapshot();w.sheets[i].name=v.trim();sheetChanged();renderTabs()}}],
    [s.duplicate,()=>{snapshot();const c=JSON.parse(JSON.stringify(w.sheets[i]));c.name+=' (cópia)';w.sheets.splice(i+1,0,c);w.active=i+1;sheetChanged();renderSheet2()}],
    [s.moveL,()=>{if(i>0){snapshot();[w.sheets[i-1],w.sheets[i]]=[w.sheets[i],w.sheets[i-1]];w.active=i-1;sheetChanged();renderSheet2()}}],
    [s.moveR,()=>{if(i<w.sheets.length-1){snapshot();[w.sheets[i+1],w.sheets[i]]=[w.sheets[i],w.sheets[i+1]];w.active=i+1;sheetChanged();renderSheet2()}}],
    [s.del,()=>{if(w.sheets.length>1){snapshot();w.sheets.splice(i,1);w.active=Math.max(0,w.active-1);sheetChanged();renderSheet2()}}],
  ]);
}
function setCell(r,c,val){const t=tab();if(val===''||val==null)delete t.data[ref(r,c)];else t.data[ref(r,c)]=String(val)}
function commitEdit(){
  if(!editing)return;
  const{td,r,c}=editing,input=td.querySelector('input');
  const val=input?input.value:'';
  editing=null;
  if(String(tab().data[ref(r,c)]??'')!==val){snapshot();setCell(r,c,val.trim());sheetChanged()}
  renderSheet2();focusCell(r,c);
}
function focusCell(r,c){
  anchor={r,c};sel={r1:r,c1:c,r2:r,c2:c};paintSel();
  const td=el('osGrid').querySelector(`td[data-r="${r}"][data-c="${c}"]`);
  if(td){td.focus({preventScroll:true});(td.scrollIntoView&&td.scrollIntoView({block:'nearest',inline:'nearest'}))}
}
function startEdit(r,c,initial){
  const td=el('osGrid').querySelector(`td[data-r="${r}"][data-c="${c}"]`);if(!td)return;
  editing={td,r,c};td.classList.add('editing');
  const cur=initial!==undefined?initial:(tab().data[ref(r,c)]??'');
  td.innerHTML=`<input class="cell-edit" value="${esc(cur)}" aria-label="${ref(r,c)}">`;
  const input=td.querySelector('input');input.focus();
  if(initial===undefined)input.setSelectionRange(input.value.length,input.value.length);
  input.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Enter'){e.preventDefault();commitEdit();focusCell(Math.min(ROWS-1,r+1),c)}
    else if(e.key==='Tab'){e.preventDefault();commitEdit();focusCell(r,Math.min(COLS-1,c+(e.shiftKey?-1:1)))}
    else if(e.key==='Escape'){editing=null;renderSheet2();focusCell(r,c)}
  });
  input.addEventListener('blur',()=>setTimeout(()=>{if(editing&&editing.td===td)commitEdit()},60));
}
function eachSel(fn){for(let r=sel.r1;r<=sel.r2;r++)for(let c=sel.c1;c<=sel.c2;c++)fn(r,c)}
function styleSel(patch){snapshot();const t=tab();eachSel((r,c)=>{const k=ref(r,c);t.styles[k]=Object.assign({},t.styles[k],patch)});sheetChanged();renderSheet2()}
function shiftData(axis,at,delta){
  const t=tab();
  const moveObj=obj=>{const out={};for(const k in obj){const p=parseRef0(k);if(!p){out[k]=obj[k];continue}
    let{r,c}=p;const v=axis==='row'?r:c;
    if(delta<0&&v===at)continue;
    if(v>=at+(delta<0?1:0)){if(axis==='row')r+=delta;else c+=delta}
    if(r>=0&&c>=0&&r<ROWS&&c<COLS)out[ref(r,c)]=obj[k]}return out};
  t.data=moveObj(t.data);t.styles=moveObj(t.styles);
  t.merges=t.merges.filter(m=>delta>0||(axis==='row'?!(m.r1<=at&&at<=m.r2):!(m.c1<=at&&at<=m.c2)));
}
function sortSel(desc){
  snapshot();const t=tab(),c=anchor.c,rows=[];
  const r1=sel.r1===sel.r2?1:sel.r1,r2=sel.r1===sel.r2?ROWS-1:sel.r2;
  for(let r=r1;r<=r2;r++){const row=[];let any=false;
    for(let cc=0;cc<COLS;cc++){row.push({d:t.data[ref(r,cc)],s:t.styles[ref(r,cc)]});if(row[cc].d!==undefined)any=true}
    if(any)rows.push(row)}
  const val=row=>{const raw=row[c].d;if(raw===undefined)return'';const n=parseFloat(String(raw).replace(',','.'));return isNaN(n)?String(raw).toLowerCase():n};
  rows.sort((a,b)=>{const va=val(a),vb=val(b);const cmp=typeof va==='number'&&typeof vb==='number'?va-vb:String(va).localeCompare(String(vb));return desc?-cmp:cmp});
  rows.forEach((row,i)=>{const r=r1+i;row.forEach((cell,cc)=>{
    if(cell.d===undefined)delete t.data[ref(r,cc)];else t.data[ref(r,cc)]=cell.d;
    if(cell.s)t.styles[ref(r,cc)]=cell.s;else delete t.styles[ref(r,cc)]})});
  sheetChanged();renderSheet2();
}
function drawChart(kind){
  const labels=[],vals=[];
  for(let r=sel.r1;r<=sel.r2;r++)for(let c=sel.c1;c<=sel.c2;c++){
    const v=SE().evaluateCell(wb(),wb().active,ref(r,c));
    if(typeof v==='number'){vals.push(v);labels.push(ref(r,c))}}
  if(!vals.length)return toast(x().needSel);
  el('osChartModal').classList.add('show');
  el('osChartTitle').textContent=x().chart+' — '+tab().name;
  const cv=el('osChartCanvas'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
  const colors=['#6d5cff','#b18cff','#f7c873','#4cc9f0','#f72585','#80ed99','#ff9f1c','#4361ee'];
  const max=Math.max(...vals.map(Math.abs),1);
  if(kind==='pie'){
    const total=vals.reduce((a,b)=>a+Math.abs(b),0)||1;let a=-Math.PI/2;
    vals.forEach((v,i)=>{const sweep=Math.abs(v)/total*Math.PI*2;
      ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.arc(W/2,H/2,190,a,a+sweep);ctx.closePath();
      ctx.fillStyle=colors[i%colors.length];ctx.fill();a+=sweep;
      ctx.fillStyle='#101736';ctx.font='16px sans-serif';
      ctx.fillText(labels[i]+' '+SE().formatValue(v,'number',L()),30,40+i*24)});
  }else{
    const pad=70,bw=(W-pad*2)/vals.length;
    ctx.strokeStyle='#c9d2f2';ctx.beginPath();ctx.moveTo(pad,H-pad);ctx.lineTo(W-pad,H-pad);ctx.stroke();
    if(kind==='line'){ctx.beginPath();ctx.strokeStyle='#6d5cff';ctx.lineWidth=4;
      vals.forEach((v,i)=>{const px=pad+bw*(i+.5),py=H-pad-(v/max)*(H-pad*2);i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.stroke();
      vals.forEach((v,i)=>{const px=pad+bw*(i+.5),py=H-pad-(v/max)*(H-pad*2);
        ctx.beginPath();ctx.arc(px,py,7,0,7);ctx.fillStyle='#f7c873';ctx.fill()});
    }else vals.forEach((v,i)=>{const bh=(v/max)*(H-pad*2);
      ctx.fillStyle=colors[i%colors.length];
      ctx.fillRect(pad+bw*i+6,H-pad-bh,bw-12,bh)});
    ctx.fillStyle='#101736';ctx.font='15px sans-serif';ctx.textAlign='center';
    vals.forEach((v,i)=>{ctx.fillText(labels[i],pad+bw*(i+.5),H-pad+24);
      ctx.fillText(SE().formatValue(v,'number',L()),pad+bw*(i+.5),H-pad-(v/max)*(H-pad*2)-10)});
  }
  tab().charts=tab().charts||[];tab().charts.push({kind,range:ref(sel.r1,sel.c1)+':'+ref(sel.r2,sel.c2),at:Date.now()});
  sheetChanged();
}
function loadXlsxLib(){
  if(window.XLSX)return Promise.resolve(window.XLSX);
  return new Promise((res,rej)=>{
    const sc=document.createElement('script');
    sc.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    sc.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';sc.crossOrigin='anonymous';sc.referrerPolicy='no-referrer';
    sc.onload=()=>res(window.XLSX);sc.onerror=rej;document.head.appendChild(sc);
    setTimeout(()=>{if(!window.XLSX)rej(new Error('timeout'))},12000);
  });
}
function wireSheet(){
  el('osTitle').addEventListener('input',e=>{sheetP().title=e.target.value;sheetChanged()});
  el('osNew').onclick=()=>{createProject('sheet');showView('sheets');undoStack=[];redoStack=[];renderAll()};
  el('osSave').onclick=()=>{if(window.LunexiaDraftGuard)LunexiaDraftGuard.saveDraft();else{sheetChanged();save(sheetP());toast(x().saved)}};
  el('osUndo').onclick=()=>{if(!undoStack.length)return;redoStack.push(JSON.stringify(wb()));sheetP().workbook=JSON.parse(undoStack.pop());sheetChanged();renderSheet2()};
  el('osRedo').onclick=()=>{if(!redoStack.length)return;undoStack.push(JSON.stringify(wb()));sheetP().workbook=JSON.parse(redoStack.pop());sheetChanged();renderSheet2()};
  el('osBold').onclick=()=>styleSel({bold:!cellStyle(tab(),anchor.r,anchor.c).bold});
  el('osItalic').onclick=()=>styleSel({italic:!cellStyle(tab(),anchor.r,anchor.c).italic});
  el('osUnder').onclick=()=>styleSel({underline:!cellStyle(tab(),anchor.r,anchor.c).underline});
  el('osFontSize').onchange=e=>styleSel({size:+e.target.value});
  el('osColor').oninput=e=>styleSel({color:e.target.value});
  el('osBg').oninput=e=>styleSel({bg:e.target.value});
  document.querySelectorAll('#sheets [data-al]').forEach(b=>b.onclick=()=>styleSel({align:b.dataset.al}));
  el('osWrap').onclick=()=>styleSel({wrap:!cellStyle(tab(),anchor.r,anchor.c).wrap});
  el('osBorders').onclick=()=>styleSel({border:!cellStyle(tab(),anchor.r,anchor.c).border});
  el('osFmt').onchange=e=>styleSel({fmt:e.target.value});
  el('osAddRow').onclick=()=>{snapshot();shiftData('row',anchor.r,1);sheetChanged();renderSheet2()};
  el('osAddCol').onclick=()=>{snapshot();shiftData('col',anchor.c,1);sheetChanged();renderSheet2()};
  el('osDelRow').onclick=()=>{snapshot();shiftData('row',anchor.r,-1);sheetChanged();renderSheet2()};
  el('osDelCol').onclick=()=>{snapshot();shiftData('col',anchor.c,-1);sheetChanged();renderSheet2()};
  el('osMerge').onclick=()=>{if(sel.r1===sel.r2&&sel.c1===sel.c2)return;snapshot();
    tab().merges=tab().merges.filter(m=>m.r2<sel.r1||m.r1>sel.r2||m.c2<sel.c1||m.c1>sel.c2);
    tab().merges.push({r1:sel.r1,c1:sel.c1,r2:sel.r2,c2:sel.c2});sheetChanged();renderSheet2()};
  el('osUnmerge').onclick=()=>{snapshot();tab().merges=tab().merges.filter(m=>!(anchor.r>=m.r1&&anchor.r<=m.r2&&anchor.c>=m.c1&&anchor.c<=m.c2));sheetChanged();renderSheet2()};
  el('osFreeze').onclick=()=>{snapshot();const t=tab();
    t.freeze=(t.freeze.r||t.freeze.c)?{r:0,c:0}:{r:anchor.r,c:anchor.c};sheetChanged();renderSheet2()};
  el('osFilter').onclick=()=>{
    const t=tab();
    if(t.hiddenRows&&t.hiddenRows.length){snapshot();t.hiddenRows=[];sheetChanged();renderSheet2();return}
    const v=prompt(x().filter+' — '+colName0(anchor.c),'');if(v===null)return;
    snapshot();t.hiddenRows=[];
    for(let r=1;r<ROWS;r++){const val=String(SE().evaluateCell(wb(),wb().active,ref(r,anchor.c))??'');
      const has=Object.keys(t.data).some(k=>parseRef0(k)&&parseRef0(k).row===r);
      if(has&&!val.toLowerCase().includes(v.toLowerCase()))t.hiddenRows.push(r)}
    sheetChanged();renderSheet2()};
  el('osSortAsc').onclick=()=>sortSel(false);
  el('osSortDesc').onclick=()=>sortSel(true);
  el('osFillDown').onclick=()=>{snapshot();const t=tab();
    for(let c=sel.c1;c<=sel.c2;c++){const src=t.data[ref(sel.r1,c)];
      for(let r=sel.r1+1;r<=sel.r2;r++)setCell(r,c,src&&String(src).startsWith('=')?SE().shiftFormula(src,0,r-sel.r1):src)}
    sheetChanged();renderSheet2()};
  el('osFillRight').onclick=()=>{snapshot();const t=tab();
    for(let r=sel.r1;r<=sel.r2;r++){const src=t.data[ref(r,sel.c1)];
      for(let c=sel.c1+1;c<=sel.c2;c++)setCell(r,c,src&&String(src).startsWith('=')?SE().shiftFormula(src,c-sel.c1,0):src)}
    sheetChanged();renderSheet2()};
  el('osSum').onclick=()=>{snapshot();const t=tab(),r=Math.min(ROWS-1,sel.r2+1);
    setCell(r,sel.c1,'='+({pt:'SOMA',en:'SUM',es:'SUMA'}[L()])+'('+ref(sel.r1,sel.c1)+':'+ref(sel.r2,sel.c2)+')');
    sheetChanged();renderSheet2();focusCell(r,sel.c1)};
  el('osClear').onclick=()=>{snapshot();eachSel((r,c)=>setCell(r,c,''));sheetChanged();renderSheet2()};
  document.querySelectorAll('#sheets [data-chart]').forEach(b=>b.onclick=()=>drawChart(b.dataset.chart));
  el('osChartClose').onclick=()=>el('osChartModal').classList.remove('show');
  el('osChartPng').onclick=()=>{const a=document.createElement('a');a.href=el('osChartCanvas').toDataURL('image/png');a.download='grafico-lunexia.png';a.click()};
  el('osCsv').onclick=()=>{const t=tab();let maxR=0,maxC=0;
    Object.keys(t.data).forEach(k=>{const p=parseRef0(k);if(p){maxR=Math.max(maxR,p.row);maxC=Math.max(maxC,p.col)}});
    const rows=[];for(let r=0;r<=maxR;r++){const row=[];for(let c=0;c<=maxC;c++)row.push(SE().evaluateCell(wb(),wb().active,ref(r,c)));rows.push(row)}
    download((sheetP().title||'planilha')+'-'+t.name+'.csv','\ufeff'+SE().toCSV(rows), 'text/csv;charset=utf-8')};
  el('osXlsx').onclick=async()=>{try{const XLSX=await loadXlsxLib();const book=XLSX.utils.book_new();
      wb().sheets.forEach((t,si)=>{const aoa=[];let maxR=0,maxC=0;
        Object.keys(t.data).forEach(k=>{const p=parseRef0(k);if(p){maxR=Math.max(maxR,p.row);maxC=Math.max(maxC,p.col)}});
        for(let r=0;r<=maxR;r++){const row=[];for(let c=0;c<=maxC;c++){const raw=t.data[ref(r,c)];
          row.push(raw&&String(raw).startsWith('=')?SE().evaluateCell(wb(),si,ref(r,c)):(raw??''))}aoa.push(row)}
        XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(aoa),t.name.slice(0,31))});
      XLSX.writeFile(book,(sheetP().title||'planilha')+'.xlsx');
    }catch(e){toast(x().xlsxFail)}};
  el('osImport').onclick=()=>el('osFile').click();
  el('osFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>10*1024*1024||!/\.(csv|tsv|txt|xlsx|xls)$/i.test(f.name))throw new Error('file');
      const cellValImp=(v,fromXlsx)=>{let s=String(v).slice(0,5000);
        if(fromXlsx&&s.startsWith('='))return "'"+s;
        if(/^\s*[=+\-@]/.test(s)&&!/^=[A-ZÀ-Ú0-9_.,:;()+\-*/%<>=&" ]+$/i.test(s.trim()))return "'"+s.trim();
        return s;};
      const checkSize=sheets=>{if(sheets.length>20)throw new Error('sheets');let cells=0;
        sheets.forEach(aoa=>{if(aoa.length>5000)throw new Error('rows');
          aoa.forEach(row=>{if(row.length>100)throw new Error('cols');cells+=row.length})});
        if(cells>200000)throw new Error('cells');};
      let workbook;
      if(/\.xlsx?$/.test(f.name)){const XLSX=await loadXlsxLib();
        const book=XLSX.read(await f.arrayBuffer());
        const all=book.SheetNames.map(name=>XLSX.utils.sheet_to_json(book.Sheets[name],{header:1,raw:true}));
        checkSize(all);
        workbook={active:0,sheets:book.SheetNames.map((name,si)=>{
          const t=blankTab(String(name).slice(0,31));
          all[si].forEach((row,r)=>row.forEach((v,c)=>{if(v!==undefined&&v!=='')t.data[ref(r,c)]=cellValImp(v,true)}));return t})};
      }else{const rows=SE().parseCSV(await f.text());checkSize([rows]);
        const t=blankTab(f.name.replace(/\.[^.]+$/,'').slice(0,31)||'Planilha1');
        rows.forEach((row,r)=>row.forEach((v,c)=>{if(v!=='')t.data[ref(r,c)]=cellValImp(v,false)}));
        workbook={active:0,sheets:[t]}}
      snapshot();sheetP().workbook=workbook;
      sheetP().title=f.name.replace(/\.[^.]+$/,'').slice(0,300);sheetChanged();renderSheet2();toast(x().imported);
    }catch(err){toast(x().xlsxFail)}
    e.target.value=''};
  el('osFormula').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();
    snapshot();setCell(anchor.r,anchor.c,e.target.value.trim());sheetChanged();renderSheet2();focusCell(Math.min(ROWS-1,anchor.r+1),anchor.c)}});
  el('osNameBox').addEventListener('keydown',e=>{if(e.key==='Enter'){const p=parseRef0(e.target.value.trim().toUpperCase());
    if(p)focusCell(Math.min(ROWS-1,p.row),Math.min(COLS-1,p.col))}});
  const grid=el('osGrid');let dragging=false;
  grid.addEventListener('mousedown',e=>{
    const td=e.target.closest('td'),th=e.target.closest('th');
    if(td){const r=+td.dataset.r,c=+td.dataset.c;
      if(e.shiftKey){sel={r1:Math.min(anchor.r,r),c1:Math.min(anchor.c,c),r2:Math.max(anchor.r,r),c2:Math.max(anchor.c,c)}}
      else{anchor={r,c};sel={r1:r,c1:c,r2:r,c2:c};dragging=true}
      paintSel();td.focus({preventScroll:true})}
    else if(th&&th.dataset.col!==undefined){const c=+th.dataset.col;anchor={r:0,c};sel={r1:0,c1:c,r2:ROWS-1,c2:c};paintSel()}
    else if(th&&th.dataset.row!==undefined){const r=+th.dataset.row;anchor={r,c:0};sel={r1:r,c1:0,r2:r,c2:COLS-1};paintSel()}
    else if(th&&th.id==='osCorner'){anchor={r:0,c:0};sel={r1:0,c1:0,r2:ROWS-1,c2:COLS-1};paintSel()}
  });
  grid.addEventListener('mouseover',e=>{if(!dragging)return;const td=e.target.closest('td');if(!td)return;
    const r=+td.dataset.r,c=+td.dataset.c;
    sel={r1:Math.min(anchor.r,r),c1:Math.min(anchor.c,c),r2:Math.max(anchor.r,r),c2:Math.max(anchor.c,c)};paintSel()});
  document.addEventListener('mouseup',()=>dragging=false);
  grid.addEventListener('dblclick',e=>{const td=e.target.closest('td');if(td)startEdit(+td.dataset.r,+td.dataset.c);
    const th=e.target.closest('th[data-col]');if(th){const c=+th.dataset.col,v=prompt('px',tab().colWidths[c]||104);
      if(v){tab().colWidths[c]=Math.max(48,Math.min(480,+v||104));sheetChanged();renderSheet2()}}
    const rh=e.target.closest('th[data-row]');if(rh){const r=+rh.dataset.row,v=prompt('px',tab().rowHeights[r]||32);
      if(v){tab().rowHeights[r]=Math.max(24,Math.min(240,+v||32));sheetChanged();renderSheet2()}}});
  grid.addEventListener('keydown',e=>{
    if(editing)return;
    const k=e.key;
    if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='s'){e.preventDefault();sheetChanged();save(sheetP());toast(x().saved);return}
    if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='z'){e.preventDefault();el('osUndo').click();return}
    if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='y'){e.preventDefault();el('osRedo').click();return}
    if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='c'){e.preventDefault();copySel();return}
    if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='v'){e.preventDefault();pasteSel();return}
    if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='x'){e.preventDefault();copySel();snapshot();eachSel((r,c)=>setCell(r,c,''));sheetChanged();renderSheet2();return}
    if(k==='Delete'||k==='Backspace'){e.preventDefault();snapshot();eachSel((r,c)=>setCell(r,c,''));sheetChanged();renderSheet2();return}
    if(k==='Enter'||k==='F2'){e.preventDefault();startEdit(anchor.r,anchor.c);return}
    const moves={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1],Tab:[0,e.shiftKey?-1:1],PageDown:[20,0],PageUp:[-20,0]};
    if(moves[k]){e.preventDefault();const[dr,dc]=moves[k];
      const r=Math.max(0,Math.min(ROWS-1,anchor.r+dr)),c=Math.max(0,Math.min(COLS-1,anchor.c+dc));
      if(e.shiftKey&&k.startsWith('Arrow')){sel={r1:Math.min(sel.r1,r),c1:Math.min(sel.c1,c),r2:Math.max(sel.r2,r),c2:Math.max(sel.c2,c)};anchor={r,c};paintSel()}
      else focusCell(r,c);return}
    if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();startEdit(anchor.r,anchor.c,k)}
  });
  function copySel(){
    const rows=[];for(let r=sel.r1;r<=sel.r2;r++){const row=[];
      for(let c=sel.c1;c<=sel.c2;c++)row.push(tab().data[ref(r,c)]??'');rows.push(row)}
    clip={rows,r:sel.r1,c:sel.c1};
    const tsv=rows.map(r=>r.join('\t')).join('\n');
    if(navigator.clipboard)navigator.clipboard.writeText(tsv).catch(()=>{});
  }
  async function pasteSel(){
    let text='';
    try{text=await navigator.clipboard.readText()}catch(e){}
    let rows;
    if(text&&text.includes('\t')||text&&text.includes('\n'))rows=text.replace(/\r/g,'').split('\n').filter((v,i,a)=>!(i===a.length-1&&v==='')).map(r=>r.split('\t'));
    else if(clip)rows=clip.rows;
    else if(text)rows=[[text]];
    else return;
    snapshot();
    rows.forEach((row,dr)=>row.forEach((v,dc)=>{
      const r=anchor.r+dr,c=anchor.c+dc;if(r>=ROWS||c>=COLS)return;
      setCell(r,c,v&&String(v).startsWith('=')&&clip?SE().shiftFormula(v,c-clip.c,r-clip.r):v)}));
    sel={r1:anchor.r,c1:anchor.c,r2:Math.min(ROWS-1,anchor.r+rows.length-1),c2:Math.min(COLS-1,anchor.c+(rows[0]?rows[0].length-1:0))};
    sheetChanged();renderSheet2();
  }
}

/* ============ integração ============ */
const origRenderAll2=renderAll,origApplyLang2=applyLang,origSaveCurrent=saveCurrent;
renderAll=function(){origRenderAll2();const p=active();
  if(p&&p.type==='doc'&&el('docs').classList.contains('active'))renderDoc();
  if(p&&p.type==='sheet'&&el('sheets').classList.contains('active'))renderSheet2()};
applyLang=function(){origApplyLang2();
  const p=active();
  if(el('odBody')&&p&&p.type==='doc'){p.docHtml=el('odBody').innerHTML}
  buildDoc();buildSheet();
  if(p&&p.type==='doc')renderDoc();
  if(p&&p.type==='sheet')renderSheet2()};
saveCurrent=function(notify){const p=active();
  if(p&&p.type==='doc'&&el('odBody')){p.docHtml=el('odBody').innerHTML;save(p)}
  else if(p&&p.type==='sheet'){sheetChanged();save(p)}
  else origSaveCurrent(false);
  if(notify)toast(x().saved)};
window.newDoc=function(){createProject('doc');showView('docs');renderAll();el('odBody')&&el('odBody').focus()};
window.exportDoc=function(){if(el('odExportDoc'))el('odExportDoc').click()};
window.newSheet=function(){createProject('sheet');showView('sheets');renderAll()};
window.renderSheet=function(){renderSheet2()};
window.exportSheet=function(){if(el('osCsv'))el('osCsv').click()};
window.addRow=function(){if(el('osAddRow'))el('osAddRow').click()};
window.addColumn=function(){if(el('osAddCol'))el('osAddCol').click()};
window.sumSelected=function(){if(el('osSum'))el('osSum').click()};
buildDoc();buildSheet();
const p0=active();
if(p0&&p0.type==='doc')renderDoc();
if(p0&&p0.type==='sheet')renderSheet2();
window.addEventListener('beforeunload',()=>{try{persist()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{persist()}catch(e){}});
window.LunexiaOffice={renderDoc,renderSheet:renderSheet2,migrateSheet,buildDoc,buildSheet,docChanged,applyDocLayout,updateDocStats,docSettings,docP};
})();
