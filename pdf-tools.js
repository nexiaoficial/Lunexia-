/* Lunexia — Ferramentas PDF (identidade própria, 100% no navegador).
   Só promete o que funciona de verdade num site estático:
   - Recentes reais do estado local, abrir documento.
   - Criar PDF pela janela de impressão do navegador ("Salvar como PDF").
   - Abrir/visualizar PDF do aparelho (object URL, sem enviar a servidor).
   - Organizar as seções do documento Lunexia atual (não páginas de PDF externo).
   - Assinatura desenhável -> PNG para baixar e/ou inserir no documento atual.
   - Exportar documento atual (.doc/.html/.txt) e tentar extrair texto de PDF
     simples (streams sem compressão ou FlateDecode) com aviso honesto.
   Auto-instala um botão no topo da view #docs, sem tocar no editor Word. */
'use strict';
(function () {
  if (window.LunexiaPdfTools) return;

  var TX = {
    pt: {
      tools: 'Ferramentas PDF', sub: 'Documentos e PDFs, direto no seu aparelho — sem enviar nada para servidor.',
      open: 'Abrir', close: 'Fechar', recent: 'Recentes', recentHint: 'Seus documentos Lunexia mais recentes, salvos neste aparelho.',
      noRecent: 'Nenhum documento ainda. Crie um novo e ele aparece aqui.', newDoc: 'Novo documento',
      create: 'Criar PDF', createHint: 'Gera o PDF do documento atual pela janela de impressão do navegador: escolha o destino “Salvar como PDF”. É o jeito real de criar PDF num site sem servidor.',
      current: 'Documento atual', savePdf: 'Salvar documento atual como PDF', newThenPdf: 'Criar novo documento (depois salvar como PDF)',
      newHint: 'Escreva no editor e volte aqui em Ferramentas PDF para salvar como PDF.',
      openPdf: 'Abrir PDF', openHint: 'Escolha um PDF do seu aparelho para ver aqui dentro. O arquivo não sai do navegador.',
      choosePdf: 'Escolher PDF do aparelho', closePdf: 'Fechar PDF', newTab: 'Abrir em nova guia',
      notPdf: 'Esse arquivo não parece um PDF. Escolha um arquivo .pdf.',
      organize: 'Organizar páginas', orgHint: 'Honestidade Lunexia: reorganizar páginas de um PDF qualquer exige biblioteca/servidor, então aqui você organiza as seções do seu documento Lunexia atual — mover uma seção muda o documento de verdade e o PDF sai na nova ordem.',
      noSections: 'Seu documento ainda não tem seções. Use Título 1 ou Título 2 no editor, ou adicione uma seção abaixo.',
      addSection: 'Adicionar seção no fim', newSection: 'Nova seção', intro: 'Início do documento',
      up: 'Mover para cima', down: 'Mover para baixo', moved: 'Seção movida ✓ O documento já foi atualizado.',
      sign: 'Preencher e assinar', signHint: 'Desenhe sua assinatura com o dedo ou o mouse. Ela vira uma imagem PNG: baixe ou insira no fim do documento atual. Não é assinatura digital certificada (ICP-Brasil).',
      signHere: 'Desenhe aqui', name: 'Seu nome', date: 'Data', clear: 'Limpar desenho',
      downloadPng: 'Baixar assinatura PNG', insertDoc: 'Inserir no documento atual',
      signFirst: 'Desenhe a assinatura primeiro.', inserted: 'Assinatura inserida no documento ✓',
      convert: 'Converter e exportar', convHint: 'Exporte o documento atual em outros formatos, ou tente extrair o texto do PDF aberto acima.',
      expDoc: 'Exportar .doc', expHtml: 'Exportar HTML', expTxt: 'Exportar texto (.txt)',
      extract: 'Extrair texto do PDF aberto', extractHint: 'Funciona em PDFs simples (texto embutido). PDFs escaneados (imagem) ou com fontes codificadas podem vir vazios ou embaralhados — confira o resultado.',
      needPdf: 'Abra um PDF acima primeiro.', extracting: 'Lendo o PDF…',
      extractFail: 'Não consegui extrair texto confiável deste PDF (pode ser escaneado ou codificado). Você ainda pode visualizá-lo acima.',
      extracted: 'Texto extraído — confira antes de usar:', copy: 'Copiar texto', copied: 'Texto copiado ✓',
      downloadTxt: 'Baixar .txt', exported: 'Arquivo gerado ✓ Veja nos downloads do navegador.',
      words: 'palavras', untitled: 'Documento sem título', signature: 'assinatura', docFallback: 'documento'
    },
    en: {
      tools: 'PDF Tools', sub: 'Documents and PDFs, right on your device — nothing is sent to a server.',
      open: 'Open', close: 'Close', recent: 'Recent', recentHint: 'Your most recent Lunexia documents, saved on this device.',
      noRecent: 'No documents yet. Create a new one and it will show up here.', newDoc: 'New document',
      create: 'Create PDF', createHint: 'Creates a PDF of the current document through the browser print dialog: choose “Save as PDF” as the destination. That is the real way to make a PDF on a serverless site.',
      current: 'Current document', savePdf: 'Save current document as PDF', newThenPdf: 'Create new document (then save as PDF)',
      newHint: 'Write in the editor, then come back to PDF Tools to save as PDF.',
      openPdf: 'Open PDF', openHint: 'Pick a PDF from your device to view it here. The file never leaves your browser.',
      choosePdf: 'Choose PDF from device', closePdf: 'Close PDF', newTab: 'Open in new tab',
      notPdf: 'That file does not look like a PDF. Choose a .pdf file.',
      organize: 'Organize pages', orgHint: 'Honest Lunexia note: rearranging pages of any PDF needs a library/server, so here you organize the sections of your current Lunexia document — moving a section really changes the document and the PDF follows the new order.',
      noSections: 'Your document has no sections yet. Use Heading 1 or 2 in the editor, or add a section below.',
      addSection: 'Add section at the end', newSection: 'New section', intro: 'Start of document',
      up: 'Move up', down: 'Move down', moved: 'Section moved ✓ The document was updated.',
      sign: 'Fill and sign', signHint: 'Draw your signature with finger or mouse. It becomes a PNG image: download it or insert it at the end of the current document. It is not a certified digital signature.',
      signHere: 'Draw here', name: 'Your name', date: 'Date', clear: 'Clear drawing',
      downloadPng: 'Download signature PNG', insertDoc: 'Insert into current document',
      signFirst: 'Draw your signature first.', inserted: 'Signature inserted into the document ✓',
      convert: 'Convert and export', convHint: 'Export the current document in other formats, or try extracting text from the PDF opened above.',
      expDoc: 'Export .doc', expHtml: 'Export HTML', expTxt: 'Export text (.txt)',
      extract: 'Extract text from opened PDF', extractHint: 'Works on simple PDFs (embedded text). Scanned PDFs (images) or encoded fonts may come out empty or garbled — check the result.',
      needPdf: 'Open a PDF above first.', extracting: 'Reading the PDF…',
      extractFail: 'Could not extract reliable text from this PDF (it may be scanned or encoded). You can still view it above.',
      extracted: 'Extracted text — check before using:', copy: 'Copy text', copied: 'Text copied ✓',
      downloadTxt: 'Download .txt', exported: 'File created ✓ Check your browser downloads.',
      words: 'words', untitled: 'Untitled document', signature: 'signature', docFallback: 'document'
    },
    es: {
      tools: 'Herramientas PDF', sub: 'Documentos y PDFs, directo en tu dispositivo — sin enviar nada a un servidor.',
      open: 'Abrir', close: 'Cerrar', recent: 'Recientes', recentHint: 'Tus documentos Lunexia más recientes, guardados en este dispositivo.',
      noRecent: 'Aún no hay documentos. Crea uno nuevo y aparecerá aquí.', newDoc: 'Nuevo documento',
      create: 'Crear PDF', createHint: 'Genera el PDF del documento actual desde la ventana de impresión del navegador: elige el destino “Guardar como PDF”. Es la forma real de crear PDF en un sitio sin servidor.',
      current: 'Documento actual', savePdf: 'Guardar documento actual como PDF', newThenPdf: 'Crear nuevo documento (después guardar como PDF)',
      newHint: 'Escribe en el editor y vuelve a Herramientas PDF para guardarlo como PDF.',
      openPdf: 'Abrir PDF', openHint: 'Elige un PDF de tu dispositivo para verlo aquí. El archivo no sale del navegador.',
      choosePdf: 'Elegir PDF del dispositivo', closePdf: 'Cerrar PDF', newTab: 'Abrir en nueva pestaña',
      notPdf: 'Ese archivo no parece un PDF. Elige un archivo .pdf.',
      organize: 'Organizar páginas', orgHint: 'Honestidad Lunexia: reorganizar páginas de cualquier PDF exige biblioteca/servidor, así que aquí organizas las secciones de tu documento Lunexia actual — mover una sección cambia el documento de verdad y el PDF sale en el nuevo orden.',
      noSections: 'Tu documento aún no tiene secciones. Usa Título 1 o 2 en el editor, o agrega una sección abajo.',
      addSection: 'Agregar sección al final', newSection: 'Nueva sección', intro: 'Inicio del documento',
      up: 'Mover arriba', down: 'Mover abajo', moved: 'Sección movida ✓ El documento se actualizó.',
      sign: 'Completar y firmar', signHint: 'Dibuja tu firma con el dedo o el mouse. Se convierte en imagen PNG: descárgala o insértala al final del documento actual. No es firma digital certificada.',
      signHere: 'Dibuja aquí', name: 'Tu nombre', date: 'Fecha', clear: 'Limpiar dibujo',
      downloadPng: 'Descargar firma PNG', insertDoc: 'Insertar en el documento actual',
      signFirst: 'Dibuja tu firma primero.', inserted: 'Firma insertada en el documento ✓',
      convert: 'Convertir y exportar', convHint: 'Exporta el documento actual en otros formatos, o intenta extraer el texto del PDF abierto arriba.',
      expDoc: 'Exportar .doc', expHtml: 'Exportar HTML', expTxt: 'Exportar texto (.txt)',
      extract: 'Extraer texto del PDF abierto', extractHint: 'Funciona en PDFs simples (texto incrustado). PDFs escaneados (imagen) o con fuentes codificadas pueden salir vacíos o mezclados — revisa el resultado.',
      needPdf: 'Abre un PDF arriba primero.', extracting: 'Leyendo el PDF…',
      extractFail: 'No pude extraer texto confiable de este PDF (puede ser escaneado o codificado). Aún puedes verlo arriba.',
      extracted: 'Texto extraído — revisa antes de usar:', copy: 'Copiar texto', copied: 'Texto copiado ✓',
      downloadTxt: 'Descargar .txt', exported: 'Archivo generado ✓ Revisa las descargas del navegador.',
      words: 'palabras', untitled: 'Documento sin título', signature: 'firma', docFallback: 'documento'
    }
  };
  function lang() {
    var l = '';
    try { l = (localStorage.getItem('lunexia.lang') || '').slice(0, 2); } catch (e) {}
    if (!TX[l]) l = (navigator.language || 'pt').slice(0, 2);
    return TX[l] ? l : 'pt';
  }
  function t() { return TX[lang()]; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(m) { if (typeof window.showToast === 'function') window.showToast(m); }
  function fmtSize(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1).replace('.', ',') + ' KB';
    return (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
  }
  function fileBase() {
    var p = currentProject();
    var base = ((p && p.title) || t().docFallback).replace(/[\\/:*?"<>|]+/g, '-').trim();
    return base || t().docFallback;
  }
  function downloadBlob(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }

  /* ---------- estado / documento atual (sem quebrar o editor) ---------- */
  function appState() {
    try { if (typeof state !== 'undefined' && state && Array.isArray(state.projects)) return state; } catch (e) {}
    try {
      var key = window.LUNEXIA_STATE_KEY || 'lunexia.v2';
      var s = JSON.parse(localStorage.getItem(key) || 'null');
      if (s && Array.isArray(s.projects)) return s;
    } catch (e) {}
    return { projects: [], activeId: null };
  }
  function currentProject() {
    var s = appState();
    var p = null;
    try { if (typeof active === 'function') p = active(); } catch (e) {}
    if (!p || p.type !== 'doc') p = s.projects.filter(function (x) { return x.type === 'doc'; })[0] || p;
    return p;
  }
  function cleanHtml() {
    if (window.LunexiaWord && window.LunexiaWord.getCleanHtml) {
      try { return window.LunexiaWord.getCleanHtml() || '<p></p>'; } catch (e) {}
    }
    var b = document.getElementById('odBody');
    if (b) return b.innerHTML;
    var p = currentProject();
    return (p && p.docHtml) || '<p></p>';
  }
  function plainTextOf(html) {
    var div = document.createElement('div');
    div.style.cssText = 'position:absolute;left:-9999px;top:0;width:600px;visibility:hidden';
    div.innerHTML = html;
    document.body.appendChild(div);
    var txt = (div.innerText || div.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
    div.remove();
    return txt;
  }
  function setDocHtml(html) {
    var b = document.getElementById('odBody');
    if (!b) return false;
    b.innerHTML = html;
    b.dispatchEvent(new Event('input', { bubbles: true }));
    if (window.LunexiaWord && window.LunexiaWord.refresh) {
      try { window.LunexiaWord.refresh(); } catch (e) {}
    }
    return true;
  }
  function goDocs() {
    try { if (typeof showView === 'function') showView('docs'); } catch (e) {}
    try { if (typeof renderAll === 'function') renderAll(); } catch (e) {}
    ensureBar();
  }

  /* ---------- seções do documento (organizar) ---------- */
  function sectionsOf(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html || '<p></p>';
    var nodes = Array.prototype.slice.call(tpl.content.childNodes).filter(function (n) {
      return n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim());
    });
    var sections = [], cur = null;
    nodes.forEach(function (n) {
      var isHead = n.nodeType === 1 && /^H[1-3]$/.test(n.tagName);
      if (isHead || !cur) {
        cur = { title: isHead ? (n.textContent.trim() || t().newSection) : t().intro, nodes: [] };
        sections.push(cur);
      }
      cur.nodes.push(n);
    });
    return sections;
  }
  function moveSection(idx, dir) {
    var sections = sectionsOf(cleanHtml());
    var j = idx + dir;
    if (idx < 0 || j < 0 || idx >= sections.length || j >= sections.length) return false;
    var tmp = sections[idx]; sections[idx] = sections[j]; sections[j] = tmp;
    var html = sections.map(function (s) {
      return s.nodes.map(function (n) {
        return n.nodeType === 1 ? n.outerHTML : esc(n.textContent);
      }).join('');
    }).join('');
    return setDocHtml(html);
  }

  /* ---------- extração de texto de PDF simples ---------- */
  function pdfString(s) {
    var out = '', i = 0;
    while (i < s.length) {
      var c = s[i];
      if (c === '\\') {
        var n = s[i + 1] || '';
        if ('nrtbf'.indexOf(n) >= 0) { out += { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' }[n]; i += 2; }
        else if (n === '(' || n === ')' || n === '\\') { out += n; i += 2; }
        else if (/[0-7]/.test(n)) {
          var oct = s.slice(i + 1, i + 4).match(/^[0-7]{1,3}/)[0];
          out += String.fromCharCode(parseInt(oct, 8)); i += 1 + oct.length;
        } else if (n === '\n' || n === '\r') { i += 2; if (n === '\r' && s[i] === '\n') i++; }
        else { out += n; i += 2; }
      } else { out += c; i++; }
    }
    if (out.charCodeAt(0) === 0xFE && out.charCodeAt(1) === 0xFF) {
      var u = '';
      for (var k = 2; k + 1 < out.length; k += 2) u += String.fromCharCode((out.charCodeAt(k) << 8) | out.charCodeAt(k + 1));
      return u;
    }
    return out;
  }
  function hexString(h) {
    h = h.replace(/\s+/g, '');
    if (h.length % 2) h += '0';
    var out = '';
    for (var i = 0; i < h.length; i += 2) out += String.fromCharCode(parseInt(h.slice(i, i + 2), 16));
    return pdfString(out.replace(/\\/g, '\\\\'));
  }
  function textFromContent(content) {
    var parts = [];
    var re = /\((?:\\.|[^\\()])*\)\s*(?:Tj|'|")|\[(?:[^\]]|\](?!\s*TJ))*\]\s*TJ|<([0-9A-Fa-f\s]+)>\s*Tj|\bT\*|\bTd\b|\bTD\b|\bET\b/g;
    var m;
    while ((m = re.exec(content))) {
      var tok = m[0];
      if (tok === 'T*' || tok === 'Td' || tok === 'TD' || tok === 'ET') { parts.push('\n'); continue; }
      if (m[1] !== undefined) { parts.push(hexString(m[1])); continue; }
      var strs = tok.match(/\((?:\\.|[^\\()])*\)|<([0-9A-Fa-f\s]+)>/g) || [];
      strs.forEach(function (s) {
        if (s[0] === '(') parts.push(pdfString(s.slice(1, -1)));
        else parts.push(hexString(s.slice(1, -1)));
      });
      if (/'$|"$/.test(tok.trim())) parts.push('\n');
    }
    return parts.join('');
  }
  function inflate(bytes, format) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('no-ds'));
    var ds = new DecompressionStream(format);
    var stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Response(stream).arrayBuffer();
  }
  function extractPdfText(arrayBuffer) {
    var bytes = new Uint8Array(arrayBuffer);
    var latin = '';
    var CH = 32768;
    for (var i = 0; i < bytes.length; i += CH) {
      latin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    }
    var jobs = [], re = /stream\r?\n/g, m;
    while ((m = re.exec(latin))) {
      var start = m.index + m[0].length;
      var end = latin.indexOf('endstream', start);
      if (end < 0) break;
      var header = latin.slice(Math.max(0, m.index - 600), m.index);
      var data = bytes.subarray(start, end);
      // remove quebra final antes de endstream
      var trimmed = data;
      while (trimmed.length && (trimmed[trimmed.length - 1] === 10 || trimmed[trimmed.length - 1] === 13)) {
        trimmed = trimmed.subarray(0, trimmed.length - 1);
      }
      jobs.push({ flate: /FlateDecode/.test(header), data: trimmed });
      re.lastIndex = end + 9;
    }
    var chain = Promise.resolve([]);
    jobs.forEach(function (job) {
      chain = chain.then(function (acc) {
        var decode = function (buf) {
          var u = new Uint8Array(buf), s = '';
          for (var k = 0; k < u.length; k += CH) s += String.fromCharCode.apply(null, u.subarray(k, k + CH));
          return s;
        };
        if (!job.flate) { acc.push(decode(job.data)); return acc; }
        return inflate(job.data, 'deflate')
          .catch(function () { return inflate(job.data, 'deflate-raw'); })
          .then(function (buf) { acc.push(decode(buf)); return acc; })
          .catch(function () { return acc; });
      });
    });
    return chain.then(function (streams) {
      var texts = streams.filter(function (s) { return /\bTj\b|\bTJ\b/.test(s); })
        .map(textFromContent);
      var txt = texts.join('\n')
        .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      // descarta resultado obviamente embaralhado (quase só símbolos/controle)
      var letters = (txt.match(/[\p{L}\p{N} ]/gu) || []).length;
      if (txt.length < 2 || letters / Math.max(1, txt.length) < 0.5) return '';
      return txt;
    });
  }

  /* ---------- painel ---------- */
  var mem = { pdfFile: null, pdfUrl: '', sigData: '', extracted: '' };
  var overlay = null, builtLang = '';

  function toolBtn(id, icon, label) {
    return '<button type="button" class="lxpdf-tool" data-lxpdf-goto="' + id + '">' +
      '<span class="lxpdf-tool-ico" aria-hidden="true">' + icon + '</span>' +
      '<span>' + esc(label) + '</span></button>';
  }
  function section(id, icon, title, hint, inner) {
    return '<section class="lxpdf-sec" id="lxpdf-sec-' + id + '">' +
      '<h3><span aria-hidden="true">' + icon + '</span> ' + esc(title) + '</h3>' +
      (hint ? '<p class="lxpdf-hint">' + esc(hint) + '</p>' : '') + inner + '</section>';
  }

  function buildPanel() {
    var x = t();
    builtLang = lang();
    if (overlay) overlay.remove();
    overlay = document.createElement('div');
    overlay.className = 'lxpdf-overlay';
    overlay.id = 'lxpdfOverlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="lxpdf-panel" role="dialog" aria-modal="true" aria-label="' + esc(x.tools) + '">' +
      '<header class="lxpdf-head"><div class="lxpdf-moon" aria-hidden="true">🌙</div>' +
      '<div class="lxpdf-head-txt"><h2>' + esc(x.tools) + '</h2><p>' + esc(x.sub) + '</p></div>' +
      '<button type="button" class="lxpdf-close" data-lxpdf-close aria-label="' + esc(x.close) + '">✕</button></header>' +
      '<nav class="lxpdf-grid" aria-label="' + esc(x.tools) + '">' +
        toolBtn('recent', '🕘', x.recent) + toolBtn('create', '📄', x.create) +
        toolBtn('open', '📂', x.openPdf) + toolBtn('organize', '🗂️', x.organize) +
        toolBtn('sign', '✍️', x.sign) + toolBtn('convert', '🔁', x.convert) +
      '</nav>' +
      section('recent', '🕘', x.recent, x.recentHint, '<div data-lxpdf-recents></div>') +
      section('create', '📄', x.create, x.createHint,
        '<p class="lxpdf-current" data-lxpdf-current></p>' +
        '<div class="lxpdf-actions"><button type="button" class="lxpdf-btn primary" data-lxpdf-print>🖨️ ' + esc(x.savePdf) + '</button>' +
        '<button type="button" class="lxpdf-btn" data-lxpdf-newdoc>＋ ' + esc(x.newThenPdf) + '</button></div>') +
      section('open', '📂', x.openPdf, x.openHint,
        '<input type="file" accept="application/pdf,.pdf" data-lxpdf-file hidden>' +
        '<div class="lxpdf-actions"><button type="button" class="lxpdf-btn primary" data-lxpdf-choose>📂 ' + esc(x.choosePdf) + '</button></div>' +
        '<div data-lxpdf-viewer></div><p class="lxpdf-msg" data-lxpdf-openmsg role="status"></p>') +
      section('organize', '🗂️', x.organize, x.orgHint,
        '<div data-lxpdf-sections></div>' +
        '<div class="lxpdf-actions"><button type="button" class="lxpdf-btn" data-lxpdf-addsec>＋ ' + esc(x.addSection) + '</button></div>' +
        '<p class="lxpdf-msg" data-lxpdf-orgmsg role="status"></p>') +
      section('sign', '✍️', x.sign, x.signHint,
        '<canvas class="lxpdf-signpad" data-lxpdf-pad width="900" height="360" aria-label="' + esc(x.sign) + '"></canvas>' +
        '<p class="lxpdf-signph" data-lxpdf-signph>' + esc(x.signHere) + '</p>' +
        '<div class="lxpdf-signfields">' +
        '<label>' + esc(x.name) + '<input type="text" data-lxpdf-signname autocomplete="name"></label>' +
        '<label>' + esc(x.date) + '<input type="date" data-lxpdf-signdate></label></div>' +
        '<div class="lxpdf-actions">' +
        '<button type="button" class="lxpdf-btn" data-lxpdf-signclear>' + esc(x.clear) + '</button>' +
        '<button type="button" class="lxpdf-btn primary" data-lxpdf-signpng>⬇ ' + esc(x.downloadPng) + '</button>' +
        '<button type="button" class="lxpdf-btn" data-lxpdf-signinsert>✍️ ' + esc(x.insertDoc) + '</button></div>' +
        '<p class="lxpdf-msg" data-lxpdf-signmsg role="status"></p>') +
      section('convert', '🔁', x.convert, x.convHint,
        '<div class="lxpdf-actions">' +
        '<button type="button" class="lxpdf-btn" data-lxpdf-exp="doc">⬇ ' + esc(x.expDoc) + '</button>' +
        '<button type="button" class="lxpdf-btn" data-lxpdf-exp="html">⬇ ' + esc(x.expHtml) + '</button>' +
        '<button type="button" class="lxpdf-btn" data-lxpdf-exp="txt">⬇ ' + esc(x.expTxt) + '</button></div>' +
        '<p class="lxpdf-hint">' + esc(x.extractHint) + '</p>' +
        '<div class="lxpdf-actions"><button type="button" class="lxpdf-btn primary" data-lxpdf-extract>🔎 ' + esc(x.extract) + '</button></div>' +
        '<div data-lxpdf-extracted></div>' +
        '<p class="lxpdf-msg" data-lxpdf-convmsg role="status"></p>') +
      '</div>';
    document.body.appendChild(overlay);
    wirePanel();
    restoreMem();
  }

  function q(sel) { return overlay ? overlay.querySelector(sel) : null; }
  function msg(sel, text) { var el = q(sel); if (el) el.textContent = text || ''; }

  function refreshDynamic() {
    var x = t();
    // recentes
    var s = appState();
    var docs = s.projects.filter(function (p) { return p.type === 'doc'; })
      .slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); }).slice(0, 8);
    var rec = q('[data-lxpdf-recents]');
    if (rec) {
      rec.innerHTML = docs.length ? docs.map(function (p) {
        var when = p.updated ? new Date(p.updated).toLocaleString(lang() === 'pt' ? 'pt-BR' : lang()) : '';
        return '<div class="lxpdf-recent"><span class="lxpdf-recent-ico" aria-hidden="true">📄</span>' +
          '<span class="lxpdf-recent-txt"><strong>' + esc(p.title || x.untitled) + '</strong>' +
          '<small>' + esc(when) + '</small></span>' +
          '<button type="button" class="lxpdf-btn small" data-lxpdf-open-doc="' + esc(p.id) + '">' + esc(x.open) + '</button></div>';
      }).join('')
        : '<p class="lxpdf-empty">' + esc(x.noRecent) + '</p>' +
          '<div class="lxpdf-actions"><button type="button" class="lxpdf-btn" data-lxpdf-newdoc>＋ ' + esc(x.newDoc) + '</button></div>';
      rec.querySelectorAll('[data-lxpdf-open-doc]').forEach(function (b) {
        b.addEventListener('click', function () { openDoc(b.getAttribute('data-lxpdf-open-doc')); });
      });
      var nb = rec.querySelector('[data-lxpdf-newdoc]');
      if (nb) nb.addEventListener('click', newDocFlow);
    }
    // documento atual
    var p = currentProject();
    var words = plainTextOf(cleanHtml()).split(/\s+/).filter(Boolean).length;
    var cur = q('[data-lxpdf-current]');
    if (cur) cur.textContent = x.current + ': ' + ((p && p.title) || x.untitled) + ' · ' + words + ' ' + x.words;
    refreshSections();
  }

  function refreshSections() {
    var x = t(), box = q('[data-lxpdf-sections]');
    if (!box) return;
    var sections = sectionsOf(cleanHtml());
    var hasHead = sections.some(function (s2) { return s2.title !== x.intro; });
    if (!hasHead && sections.length <= 1) {
      box.innerHTML = '<p class="lxpdf-empty">' + esc(x.noSections) + '</p>';
      return;
    }
    box.innerHTML = sections.map(function (s2, i) {
      return '<div class="lxpdf-section-row"><span class="lxpdf-section-num">' + (i + 1) + '</span>' +
        '<span class="lxpdf-section-title">' + esc(s2.title) + '</span>' +
        '<button type="button" class="lxpdf-btn small" data-lxpdf-up="' + i + '" ' + (i === 0 ? 'disabled' : '') +
        ' aria-label="' + esc(x.up) + ': ' + esc(s2.title) + '">↑</button>' +
        '<button type="button" class="lxpdf-btn small" data-lxpdf-down="' + i + '" ' + (i === sections.length - 1 ? 'disabled' : '') +
        ' aria-label="' + esc(x.down) + ': ' + esc(s2.title) + '">↓</button></div>';
    }).join('');
    box.querySelectorAll('[data-lxpdf-up]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (moveSection(+b.getAttribute('data-lxpdf-up'), -1)) { refreshSections(); msg('[data-lxpdf-orgmsg]', x.moved); }
      });
    });
    box.querySelectorAll('[data-lxpdf-down]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (moveSection(+b.getAttribute('data-lxpdf-down'), 1)) { refreshSections(); msg('[data-lxpdf-orgmsg]', x.moved); }
      });
    });
  }

  function openDoc(id) {
    close();
    if (typeof window.suiteOpen === 'function') { window.suiteOpen(id); }
    else {
      var s = appState(); s.activeId = id;
      try { if (typeof persist === 'function') persist(); } catch (e) {}
      goDocs();
    }
    ensureBar();
  }
  function newDocFlow() {
    close();
    if (typeof window.newDoc === 'function') window.newDoc();
    else { try { if (typeof createProject === 'function') createProject('doc'); } catch (e) {} goDocs(); }
    ensureBar();
    toast(t().newHint);
  }
  function printPdf() {
    var p = currentProject();
    close();
    goDocs();
    var oldTitle = document.title;
    if (p && p.title) document.title = p.title;
    document.documentElement.classList.add('lxpdf-printing');
    var restore = function () {
      document.title = oldTitle;
      document.documentElement.classList.remove('lxpdf-printing');
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    setTimeout(function () { window.print(); setTimeout(restore, 800); }, 60);
  }

  /* ---------- assinatura ---------- */
  var drawing = false, lastPt = null, hasInk = false;
  function padCtx() {
    var c = q('[data-lxpdf-pad]');
    return c ? { canvas: c, ctx: c.getContext('2d') } : null;
  }
  function padPoint(e, canvas) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height)
    };
  }
  function wirePad() {
    var pc = padCtx(); if (!pc) return;
    var canvas = pc.canvas, ctx = pc.ctx;
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1b1f4b';
    canvas.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      drawing = true; lastPt = padPoint(e, canvas);
      ctx.beginPath(); ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(lastPt.x + 0.1, lastPt.y + 0.1); ctx.stroke();
      hasInk = true;
      var ph = q('[data-lxpdf-signph]'); if (ph) ph.hidden = true;
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      e.preventDefault();
      var pt = padPoint(e, canvas);
      ctx.beginPath(); ctx.moveTo(lastPt.x, lastPt.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
      lastPt = pt;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      canvas.addEventListener(ev, function () {
        if (drawing) { drawing = false; mem.sigData = canvas.toDataURL('image/png'); }
      });
    });
  }
  function signaturePng() {
    var pc = padCtx(); if (!pc || !hasInk) return '';
    // compõe assinatura + nome/data num PNG final
    var name = (q('[data-lxpdf-signname]') || {}).value || '';
    var dateVal = (q('[data-lxpdf-signdate]') || {}).value || '';
    var dateTxt = '';
    if (dateVal) {
      var d = new Date(dateVal + 'T12:00:00');
      if (!isNaN(d)) dateTxt = d.toLocaleDateString(lang() === 'pt' ? 'pt-BR' : lang());
    }
    var out = document.createElement('canvas');
    out.width = pc.canvas.width;
    out.height = pc.canvas.height + ((name || dateTxt) ? 90 : 10);
    var c = out.getContext('2d');
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, out.width, out.height);
    c.drawImage(pc.canvas, 0, 0);
    if (name || dateTxt) {
      c.strokeStyle = '#8b93b8'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(40, pc.canvas.height + 8); c.lineTo(out.width - 40, pc.canvas.height + 8); c.stroke();
      c.fillStyle = '#1b1f4b'; c.font = '34px Georgia, serif'; c.textAlign = 'center';
      c.fillText([name, dateTxt].filter(Boolean).join(' — '), out.width / 2, pc.canvas.height + 58);
    }
    return out.toDataURL('image/png');
  }

  /* ---------- exportar / extrair ---------- */
  function exportDoc(kind) {
    var x = t(), html = cleanHtml(), base = fileBase();
    if (kind === 'txt') {
      var txt = plainTextOf(html);
      downloadBlob(base + '.txt', new Blob([txt], { type: 'text/plain;charset=utf-8' }));
      msg('[data-lxpdf-convmsg]', x.exported);
      return txt;
    }
    var p = currentProject();
    var full;
    if (window.LunexiaDoc && window.LunexiaDoc.buildExportHtml) {
      try {
        full = window.LunexiaDoc.buildExportHtml({ title: (p && p.title) || base, bodyHtml: html, lang: lang() });
      } catch (e) { full = null; }
    }
    if (!full) {
      full = '<!doctype html><html lang="' + lang() + '"><head><meta charset="utf-8"><title>' +
        esc((p && p.title) || base) + '</title></head><body>' + html + '</body></html>';
    }
    downloadBlob(base + (kind === 'doc' ? '.doc' : '.html'),
      new Blob([full], { type: kind === 'doc' ? 'application/msword' : 'text/html;charset=utf-8' }));
    msg('[data-lxpdf-convmsg]', x.exported);
    return full;
  }
  function renderExtracted() {
    var x = t(), box = q('[data-lxpdf-extracted]');
    if (!box) return;
    if (!mem.extracted) { box.innerHTML = ''; return; }
    box.innerHTML = '<p class="lxpdf-hint">' + esc(x.extracted) + '</p>' +
      '<textarea class="lxpdf-extracted" data-lxpdf-extracted-text readonly rows="8">' + esc(mem.extracted) + '</textarea>' +
      '<div class="lxpdf-actions">' +
      '<button type="button" class="lxpdf-btn" data-lxpdf-copytxt>' + esc(x.copy) + '</button>' +
      '<button type="button" class="lxpdf-btn" data-lxpdf-dltxt>⬇ ' + esc(x.downloadTxt) + '</button></div>';
    box.querySelector('[data-lxpdf-copytxt]').addEventListener('click', function () {
      var ta = box.querySelector('[data-lxpdf-extracted-text]');
      var done = function () { msg('[data-lxpdf-convmsg]', x.copied); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mem.extracted).then(done, function () { ta.select(); document.execCommand('copy'); done(); });
      } else { ta.select(); document.execCommand('copy'); done(); }
    });
    box.querySelector('[data-lxpdf-dltxt]').addEventListener('click', function () {
      var name = mem.pdfFile ? mem.pdfFile.name.replace(/\.pdf$/i, '') : fileBase();
      downloadBlob(name + '.txt', new Blob([mem.extracted], { type: 'text/plain;charset=utf-8' }));
    });
  }
  function runExtract() {
    var x = t();
    if (!mem.pdfFile) { msg('[data-lxpdf-convmsg]', x.needPdf); return Promise.resolve(''); }
    msg('[data-lxpdf-convmsg]', x.extracting);
    return mem.pdfFile.arrayBuffer().then(extractPdfText).then(function (txt) {
      mem.extracted = txt || '';
      renderExtracted();
      msg('[data-lxpdf-convmsg]', txt ? '' : x.extractFail);
      return txt;
    }).catch(function () {
      mem.extracted = ''; renderExtracted();
      msg('[data-lxpdf-convmsg]', x.extractFail);
      return '';
    });
  }

  /* ---------- visualizador de PDF ---------- */
  function renderViewer() {
    var x = t(), box = q('[data-lxpdf-viewer]');
    if (!box) return;
    if (!mem.pdfFile || !mem.pdfUrl) { box.innerHTML = ''; return; }
    box.innerHTML =
      '<p class="lxpdf-pdfmeta">📄 <strong>' + esc(mem.pdfFile.name) + '</strong> · ' + esc(fmtSize(mem.pdfFile.size)) + '</p>' +
      '<iframe class="lxpdf-frame" data-lxpdf-frame referrerpolicy="no-referrer" title="' + esc(mem.pdfFile.name) + '" src="' + mem.pdfUrl + '"></iframe>' +
      '<div class="lxpdf-actions">' +
      '<a class="lxpdf-btn" data-lxpdf-newtab href="' + mem.pdfUrl + '" target="_blank" rel="noopener noreferrer">' + esc(x.newTab) + '</a>' +
      '<button type="button" class="lxpdf-btn" data-lxpdf-closepdf>' + esc(x.closePdf) + '</button></div>';
    box.querySelector('[data-lxpdf-closepdf]').addEventListener('click', closePdf);
  }
  function closePdf() {
    if (mem.pdfUrl) URL.revokeObjectURL(mem.pdfUrl);
    mem.pdfFile = null; mem.pdfUrl = ''; mem.extracted = '';
    renderViewer(); renderExtracted();
    var input = q('[data-lxpdf-file]'); if (input) input.value = '';
  }
  function openPdfFile(file) {
    var x = t();
    if (!file) return false;
    var isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
    if (!isPdf || file.size > 25 * 1024 * 1024) { msg('[data-lxpdf-openmsg]', x.notPdf); return false; }
    return file.slice(0, 5).arrayBuffer().then(function (buf) {
      var b = new Uint8Array(buf);
      if (!(b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 && b[4] === 0x2d)) {
        msg('[data-lxpdf-openmsg]', x.notPdf); return false;
      }
      if (mem.pdfUrl) URL.revokeObjectURL(mem.pdfUrl);
      mem.pdfFile = file;
      mem.pdfUrl = URL.createObjectURL(file);
      mem.extracted = '';
      msg('[data-lxpdf-openmsg]', '');
      renderViewer(); renderExtracted();
      return true;
    }).catch(function () { msg('[data-lxpdf-openmsg]', x.notPdf); return false; });
  }

  function restoreMem() {
    renderViewer(); renderExtracted();
    var date = q('[data-lxpdf-signdate]');
    if (date && !date.value) date.value = new Date().toISOString().slice(0, 10);
    if (mem.sigData) {
      var pc = padCtx();
      if (pc) {
        var img = new Image();
        img.onload = function () { pc.ctx.drawImage(img, 0, 0); hasInk = true; var ph = q('[data-lxpdf-signph]'); if (ph) ph.hidden = true; };
        img.src = mem.sigData;
      }
    }
  }

  function wirePanel() {
    var x = t();
    q('[data-lxpdf-close]').addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    overlay.querySelectorAll('[data-lxpdf-goto]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sec = document.getElementById('lxpdf-sec-' + b.getAttribute('data-lxpdf-goto'));
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    q('[data-lxpdf-print]').addEventListener('click', printPdf);
    overlay.querySelectorAll('#lxpdf-sec-create [data-lxpdf-newdoc]').forEach(function (b) {
      b.addEventListener('click', newDocFlow);
    });
    var input = q('[data-lxpdf-file]');
    q('[data-lxpdf-choose]').addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { openPdfFile(input.files && input.files[0]); });
    q('[data-lxpdf-addsec]').addEventListener('click', function () {
      var html = cleanHtml() + '<h2>' + esc(x.newSection) + '</h2><p></p>';
      if (setDocHtml(html)) { refreshSections(); msg('[data-lxpdf-orgmsg]', ''); }
    });
    wirePad();
    q('[data-lxpdf-signclear]').addEventListener('click', function () {
      var pc = padCtx();
      if (pc) pc.ctx.clearRect(0, 0, pc.canvas.width, pc.canvas.height);
      hasInk = false; mem.sigData = '';
      var ph = q('[data-lxpdf-signph]'); if (ph) ph.hidden = false;
      msg('[data-lxpdf-signmsg]', '');
    });
    q('[data-lxpdf-signpng]').addEventListener('click', function () {
      var png = signaturePng();
      if (!png) { msg('[data-lxpdf-signmsg]', x.signFirst); return; }
      var a = document.createElement('a');
      a.href = png; a.download = x.signature + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      msg('[data-lxpdf-signmsg]', x.exported);
    });
    q('[data-lxpdf-signinsert]').addEventListener('click', function () {
      var png = signaturePng();
      if (!png) { msg('[data-lxpdf-signmsg]', x.signFirst); return; }
      var html = cleanHtml() + '<p><img src="' + png + '" alt="' + esc(x.signature) +
        '" style="max-width:320px;width:70%;height:auto"></p>';
      if (setDocHtml(html)) msg('[data-lxpdf-signmsg]', x.inserted);
    });
    overlay.querySelectorAll('[data-lxpdf-exp]').forEach(function (b) {
      b.addEventListener('click', function () { exportDoc(b.getAttribute('data-lxpdf-exp')); });
    });
    q('[data-lxpdf-extract]').addEventListener('click', runExtract);
  }

  function open() {
    if (!overlay || builtLang !== lang()) buildPanel();
    refreshDynamic();
    overlay.hidden = false;
    document.documentElement.classList.add('lxpdf-open');
    var panel = overlay.querySelector('.lxpdf-panel');
    if (panel) panel.scrollTop = 0;
  }
  function close() {
    if (overlay) overlay.hidden = true;
    document.documentElement.classList.remove('lxpdf-open');
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay && !overlay.hidden) close();
  });

  /* ---------- botão no topo de Documentos (auto-instalação segura) ---------- */
  function ensureBar() {
    var docs = document.getElementById('docs');
    if (!docs) return;
    var existing = docs.querySelector('.lxpdf-bar');
    if (existing) {
      // office.js/word-ui podem mover/apagar filhos de #docs ao remontar:
      // garante a barra sempre como primeiro filho, sem duplicar.
      if (existing.parentNode !== docs || docs.firstChild !== existing) {
        docs.insertBefore(existing, docs.firstChild);
      }
      var lbl = existing.querySelector('[data-lxpdf-bar-label]');
      if (lbl && lbl.textContent !== t().tools) lbl.textContent = t().tools;
      return;
    }
    var bar = document.createElement('div');
    bar.className = 'lxpdf-bar';
    bar.innerHTML = '<button type="button" class="lxpdf-bar-btn" data-lxpdf-open-tools>' +
      '<span aria-hidden="true">🌙📄</span> <span data-lxpdf-bar-label>' + esc(t().tools) + '</span>' +
      '<span class="lxpdf-bar-arrow" aria-hidden="true">›</span></button>';
    bar.querySelector('[data-lxpdf-open-tools]').addEventListener('click', open);
    docs.insertBefore(bar, docs.firstChild);
  }
  function boot() {
    ensureBar();
    // office.js/word-ui podem reconstruir #docs (innerHTML) — recoloca o botão.
    var docs = document.getElementById('docs');
    if (docs && window.MutationObserver) {
      var pending = false;
      new MutationObserver(function () {
        if (pending) return;
        if (!docs.firstChild || !docs.firstChild.classList || !docs.firstChild.classList.contains('lxpdf-bar')) {
          pending = true;
          setTimeout(function () { pending = false; ensureBar(); }, 60);
        }
      }).observe(docs, { childList: true, subtree: true });
    }
    // verificação leve e permanente: se outra parte remontar #docs e levar
    // a barra junto, ela volta em até ~1s, sem duplicar.
    setInterval(ensureBar, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.LunexiaPdfTools = {
    open: open, close: close, ensureBar: ensureBar,
    extractPdfText: extractPdfText, runExtract: runExtract,
    openPdfFile: openPdfFile, closePdf: closePdf,
    signaturePng: signaturePng, exportDoc: exportDoc,
    sections: function () { return sectionsOf(cleanHtml()).map(function (s) { return s.title; }); },
    moveSection: moveSection, printPdf: printPdf
  };
})();
