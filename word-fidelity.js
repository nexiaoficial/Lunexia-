/* Lunexia Documentos — fidelidade ao Word web real da Amanda.
   Módulo complementar: reconcilia a faixa existente com a interface real
   observada (Inserir/Layout/Arquivo/Exibir/Revisão/Ajuda/Referências),
   abas contextuais (Tabela/Imagem/Cabeçalho e Rodapé) e comportamentos.
   Identidade visual própria; nenhum código da Microsoft. */
(function () {
  'use strict';
  var COMMANDS = [];
  function $(id) { return document.getElementById(id); }
  function lang() {
    var l = 'pt';
    try { l = (localStorage.getItem('lunexia.lang') || 'pt').slice(0, 2).toLowerCase(); } catch (e) {}
    return (l === 'en' || l === 'es') ? l : 'pt';
  }
  function L3(pt, en, es) { var l = lang(); return l === 'en' ? en : (l === 'es' ? es : pt); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid(p) { return (p || 'fid') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function toast(m) {
    if (window.LunexiaWordUI && window.LunexiaWordUI.toast) window.LunexiaWordUI.toast(m);
    else if (typeof showToast === 'function') showToast(m);
  }
  function project() {
    var p = null;
    try {
      var cur = (typeof active === 'function') ? active() : null;
      var docsEl = $('docs');
      if (cur && cur.type === 'doc') p = cur;
      else if (docsEl && docsEl.classList.contains('active') &&
               typeof ensureActive === 'function') p = ensureActive('doc');
      else if (typeof state !== 'undefined' && state && Array.isArray(state.projects))
        p = state.projects.find(function (x) { return x.type === 'doc'; }) || null;
    } catch (e) {}
    return p;
  }
  function F() {
    var p = project(); if (!p) return {};
    if (!p.docWord || typeof p.docWord !== 'object') p.docWord = {};
    if (!p.docWord.fidelity || typeof p.docWord.fidelity !== 'object') p.docWord.fidelity = {};
    return p.docWord.fidelity;
  }
  function S() {
    var p = project(); if (!p) return {};
    if (!p.docSettings || typeof p.docSettings !== 'object') p.docSettings = {};
    return p.docSettings;
  }
  function W() { var p = project(); if (!p) return {}; if (!p.docWord || typeof p.docWord !== 'object') p.docWord = {}; return p.docWord; }
  function body() { return $('odBody'); }
  function exec(cmd, args) {
    if (window.LunexiaWord && window.LunexiaWord.execute) return window.LunexiaWord.execute(cmd, args);
    return false;
  }
  function changed() {
    var b = body();
    if (b) b.dispatchEvent(new Event('input', { bubbles: true }));
    if (window.LunexiaWord && window.LunexiaWord.refresh) {
      try { window.LunexiaWord.refresh(); } catch (e) {}
    }
    if (typeof persist === 'function') { try { persist(); } catch (e) {} }
    setTimeout(decorate, 30);
  }
  function saveOnly() {
    if (typeof persist === 'function') { try { persist(); } catch (e) {} }
    decorate();
  }
  function insertHtml(html) {
    var b = body(); if (!b) return false;
    b.focus();
    var ok = false;
    try { ok = document.execCommand('insertHTML', false, html); } catch (e) {}
    if (!ok) {
      var host = b.querySelector('.word-sheet-content') || b;
      var tpl = document.createElement('template'); tpl.innerHTML = html;
      host.appendChild(tpl.content);
    }
    changed();
    return true;
  }
  function insertText(text) {
    var b = body(); if (!b) return false;
    b.focus();
    var ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch (e) {}
    if (!ok) insertHtml(esc(text));
    else changed();
    return true;
  }
  function sel() { return window.getSelection(); }
  function selText() { var s = sel(); return s ? String(s.toString() || '') : ''; }
  function selNode() {
    var s = sel(); if (!s || !s.anchorNode) return null;
    return s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode;
  }
  function inBody(node) { var b = body(); return !!(b && node && b.contains(node)); }
  function download(name, content, type) {
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([content], { type: type || 'text/plain;charset=utf-8' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 800);
      return true;
    } catch (e) { toast(L3('Não foi possível baixar neste navegador.', 'Download not possible in this browser.', 'No se pudo descargar en este navegador.')); return false; }
  }
  function fileBase() {
    var p = project();
    return ((p && p.title) || 'documento').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'documento';
  }
  function cleanHtml() {
    if (window.LunexiaWord && window.LunexiaWord.getCleanHtml) return window.LunexiaWord.getCleanHtml();
    return body() ? body().innerHTML : '';
  }
  function plainText() {
    var tpl = document.createElement('template'); tpl.innerHTML = cleanHtml();
    return (tpl.content.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  }

  /* ---------- diálogos / menus próprios ---------- */
  function closeOverlay() {
    document.querySelectorAll('.fid-overlay,.fid-menu,.fid-context-menu').forEach(function (n) { n.remove(); });
  }
  function dialog(title, html, actions, onAction) {
    closeOverlay();
    var ov = document.createElement('div'); ov.className = 'fid-overlay';
    ov.innerHTML = '<div class="fid-dialog" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
      '<h2>' + esc(title) + '</h2><div class="fid-dialog-body">' + html + '</div>' +
      '<div class="fid-actions">' + (actions || [{ id: 'close', label: L3('Fechar', 'Close', 'Cerrar') }]).map(function (a) {
        return '<button type="button" data-fid-action="' + esc(a.id) + '"' + (a.primary ? ' class="primary"' : '') + '>' + esc(a.label) + '</button>';
      }).join('') + '</div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { ov.remove(); return; }
      var btn = e.target.closest('[data-fid-action]'); if (!btn) return;
      var values = {};
      ov.querySelectorAll('input[name],select[name],textarea[name]').forEach(function (inp) {
        values[inp.name] = inp.type === 'checkbox' ? !!inp.checked : inp.value;
      });
      var id = btn.getAttribute('data-fid-action');
      if (onAction) { if (onAction(id, values, ov) !== false) ov.remove(); }
      else ov.remove();
    });
    var first = ov.querySelector('input,select,textarea,button');
    if (first) try { first.focus(); } catch (e) {}
    return ov;
  }
  function menu(anchor, items) {
    closeOverlay();
    var m = document.createElement('div'); m.className = 'fid-menu'; m.setAttribute('role', 'menu');
    items.forEach(function (it) {
      if (it === '-') { var s = document.createElement('div'); s.className = 'fid-menu-sep'; m.appendChild(s); return; }
      if (it.head) { var hd = document.createElement('div'); hd.className = 'fid-menu-head'; hd.textContent = it.head; m.appendChild(hd); return; }
      var b = document.createElement('button'); b.type = 'button';
      b.setAttribute('data-fid-cmd', it.cmd);
      if (it.args != null) b.setAttribute('data-fid-args', typeof it.args === 'string' ? it.args : JSON.stringify(it.args));
      b.innerHTML = '<span aria-hidden="true">' + esc(it.icon || '•') + '</span><span>' + esc(it.label) + '</span>' +
        (it.on ? '<span aria-hidden="true">✓</span>' : '');
      if (it.disabled) { b.disabled = true; b.title = it.disabled; }
      m.appendChild(b);
    });
    document.body.appendChild(m);
    var r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: 16, bottom: 16, top: 16 };
    m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - m.offsetWidth - 8)) + 'px';
    m.style.top = (r.bottom + 6 + m.offsetHeight > window.innerHeight - 8
      ? Math.max(8, r.top - m.offsetHeight - 6) : r.bottom + 6) + 'px';
    return m;
  }
  function reg(cmd, label) { if (COMMANDS.indexOf(cmd) < 0) COMMANDS.push(cmd); return cmd; }
  function fidBtn(cmd, icon, label, small) {
    reg(cmd, label);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'fid-btn' + (small ? ' fid-small' : '');
    b.setAttribute('data-fid-cmd', cmd);
    b.title = label; b.setAttribute('aria-label', label);
    b.innerHTML = '<span class="fid-ico" aria-hidden="true">' + esc(icon) + '</span><span>' + esc(label) + '</span>';
    return b;
  }
  function fidGroup(label, buttons) {
    var g = document.createElement('div'); g.className = 'fid-group';
    var bd = document.createElement('div'); bd.className = 'fid-group-body';
    buttons.forEach(function (b) { bd.appendChild(b); });
    var lb = document.createElement('div'); lb.className = 'fid-group-label'; lb.textContent = label;
    g.appendChild(bd); g.appendChild(lb);
    return g;
  }
  function pane(name) { return document.querySelector('[data-word-pane="' + name + '"]'); }

  /* ---------- injeção na faixa existente ---------- */
  function addGroup(paneName, label, buttons) {
    var p = pane(paneName); if (!p || p.querySelector('[data-fid-group="' + label + '"]')) return;
    var g = fidGroup(label, buttons); g.setAttribute('data-fid-group', label);
    p.appendChild(g);
  }
  function injectRibbon() {
    if (!document.querySelector('.word-tabs')) return false;
    /* Inserir real */
    addGroup('insert', L3('Mídia e símbolos', 'Media & symbols', 'Medios y símbolos'), [
      fidBtn('fid-drawing', '✏️', L3('Desenho', 'Drawing', 'Dibujo')),
      fidBtn('fid-video-online', '🎬', L3('Vídeo Online', 'Online Video', 'Video en línea')),
      fidBtn('fid-emoji', '😀', 'Emoji'),
      fidBtn('fid-page-count', '#', L3('Contagem de Páginas', 'Page Count', 'Recuento de páginas')),
      fidBtn('fid-toc-insert2', '☰', L3('Sumário', 'Contents', 'Contenido')),
      fidBtn('fid-bookmarks', '🔖', L3('Indicadores', 'Bookmarks', 'Marcadores'))
    ]);
    /* Layout: intervalos + plano de fundo */
    addGroup('layout', L3('Intervalos', 'Breaks', 'Saltos'), [
      fidBtn('fid-breaks-menu', '⤵', L3('Intervalos', 'Breaks', 'Saltos'))
    ]);
    addGroup('layout', L3('Plano de Fundo', 'Page Background', 'Fondo de página'), [
      fidBtn('fid-page-borders', '▦', L3('Bordas de Página', 'Page Borders', 'Bordes de página')),
      fidBtn('fid-page-color', '🎨', L3('Cor da Página', 'Page Color', 'Color de página'))
    ]);
    /* Exibir real */
    addGroup('view', L3('Leitura', 'Reading', 'Lectura'), [
      fidBtn('fid-immersive', '📖', L3('Leitura Avançada', 'Immersive Reader', 'Lector inmersivo')),
      fidBtn('fid-zoom-menu', '🔍', 'Zoom 50–200%')
    ]);
    addGroup('view', L3('Mostrar', 'Show', 'Mostrar'), [
      fidBtn('fid-show-menu', '👁', L3('Mostrar', 'Show', 'Mostrar'), true),
      fidBtn('fid-dark-mode', '🌙', L3('Modo Escuro', 'Dark Mode', 'Modo oscuro'), true),
      fidBtn('fid-page-bg-toggle', '◐', L3('Mudar fundo da página', 'Switch page background', 'Cambiar fondo de página'), true),
      fidBtn('fid-ribbon-style', '☰', L3('Faixa Linha Única/Clássica', 'Single Line/Classic Ribbon', 'Cinta de una línea/clásica'), true)
    ]);
    /* Revisão real */
    addGroup('review', L3('Comentários e controle', 'Comments & tracking', 'Comentarios y control'), [
      fidBtn('fid-comments-filter', '💬', L3('Filtrar comentários', 'Filter comments', 'Filtrar comentarios'), true),
      fidBtn('fid-comments-read-all', '✓✓', L3('Marcar tudo como lido', 'Mark all as read', 'Marcar todo como leído'), true),
      fidBtn('fid-track-menu', '✎', L3('Controlar alterações', 'Track Changes', 'Control de cambios'), true),
      fidBtn('fid-revision-prev', '◀', L3('Anterior', 'Previous', 'Anterior'), true),
      fidBtn('fid-revision-next', '▶', L3('Próxima', 'Next', 'Siguiente'), true),
      fidBtn('fid-stats', '#', L3('Contagem/Estatísticas', 'Count/Statistics', 'Recuento/Estadísticas'), true),
      fidBtn('fid-translate-panel', '🌐', L3('Traduzir', 'Translate', 'Traducir'), true)
    ]);
    /* Ajuda real */
    addGroup('help', L3('Suporte', 'Support', 'Soporte'), [
      fidBtn('fid-help-support', '🛟', L3('Suporte', 'Support', 'Soporte')),
      fidBtn('fid-help-comments', '💬', L3('Comentários', 'Comments', 'Comentarios')),
      fidBtn('fid-help-accessibility', '♿', L3('Acessibilidade', 'Accessibility', 'Accesibilidad')),
      fidBtn('fid-help-news', '✦', L3('Novidades', 'What is new', 'Novedades'))
    ]);
    /* Arquivo real (backstage) */
    injectFile();
    injectContextualTabs();
    injectStatus();
    return true;
  }
  function bsRow(cmd, icon, label) {
    reg(cmd, label);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'word-bs-row';
    b.setAttribute('data-fid-cmd', cmd); b.title = label; b.setAttribute('aria-label', label);
    b.innerHTML = '<span class="word-ico" aria-hidden="true">' + esc(icon) + '</span><span>' + esc(label) + '</span><span class="word-bs-chev">›</span>';
    return b;
  }
  function injectFile() {
    var main = document.querySelector('.word-backstage-main');
    if (!main || main.querySelector('[data-fid-file]')) return;
    var sec = document.createElement('section');
    sec.className = 'word-bs-section is-open'; sec.setAttribute('data-fid-file', '1');
    sec.innerHTML = '<h2>' + esc(L3('Arquivo (Word real)', 'File (real Word)', 'Archivo (Word real)')) + '</h2>' +
      '<p class="word-bs-sub">' + esc(L3('Salvar, copiar link, mover, excluir e exportar nos formatos do Word.', 'Save, copy link, move, delete and export in Word formats.', 'Guardar, copiar vínculo, mover, eliminar y exportar en formatos de Word.')) + '</p>';
    var list = document.createElement('div'); list.className = 'word-bs-list';
    [
      ['fid-file-save', '💾', L3('Salvar', 'Save', 'Guardar')],
      ['fid-file-copy-link', '🔗', L3('Copiar Link', 'Copy Link', 'Copiar vínculo')],
      ['fid-file-rename-inline', '✏️', L3('Renomear', 'Rename', 'Cambiar nombre')],
      ['fid-export-pdf-comments', '📄', L3('Exportar PDF com comentários', 'Export PDF with comments', 'Exportar PDF con comentarios')],
      ['fid-export-odt', '📄', L3('Exportar ODT', 'Export ODT', 'Exportar ODT')],
      ['fid-export-md2', '📝', L3('Exportar Markdown', 'Export Markdown', 'Exportar Markdown')],
      ['fid-file-move', '📁', L3('Mover Arquivo', 'Move File', 'Mover archivo')],
      ['fid-file-delete', '🗑', L3('Excluir', 'Delete', 'Eliminar')],
      ['fid-file-open-app', '↗', L3('Abrir no aplicativo', 'Open in app', 'Abrir en la aplicación')]
    ].forEach(function (r) { list.appendChild(bsRow(r[0], r[1], r[2])); });
    sec.appendChild(list);
    main.appendChild(sec);
  }
  function injectStatus() {
    var bar = document.querySelector('.word-statusbar');
    if (!bar || bar.querySelector('[data-fid-cmd="fid-dark-mode"]')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'word-status-btn';
    b.setAttribute('data-fid-cmd', 'fid-page-bg-toggle');
    b.title = L3('Mudar fundo da página claro/escuro', 'Switch page background light/dark', 'Cambiar fondo de página claro/oscuro');
    b.setAttribute('aria-label', b.title); b.textContent = '◐';
    reg('fid-page-bg-toggle', b.title);
    bar.appendChild(b);
  }

  /* ---------- abas contextuais ---------- */
  var CTX = [
    { id: 'table-design', label: function () { return L3('Design da Tabela', 'Table Design', 'Diseño de tabla'); } },
    { id: 'table-layout', label: function () { return L3('Layout da Tabela', 'Table Layout', 'Disposición de tabla'); } },
    { id: 'picture', label: function () { return L3('Formato de Imagem', 'Picture Format', 'Formato de imagen'); } },
    { id: 'headerfooter', label: function () { return L3('Cabeçalho e Rodapé', 'Header & Footer', 'Encabezado y pie'); } }
  ];
  function ctxPane(id, groups) {
    var p = document.createElement('div');
    p.className = 'word-pane fid-context-pane';
    p.setAttribute('data-word-pane', id); p.setAttribute('data-fid-pane', id);
    groups.forEach(function (g) { p.appendChild(fidGroup(g[0], g[1])); });
    return p;
  }
  function injectContextualTabs() {
    var tabs = document.querySelector('.word-tabs');
    var ribbon = document.querySelector('.word-ribbon');
    if (!tabs || !ribbon || tabs.querySelector('[data-fid-tab]')) return;
    CTX.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'word-tab fid-context-tab';
      b.setAttribute('role', 'tab'); b.setAttribute('data-fid-tab', c.id);
      b.setAttribute('aria-selected', 'false'); b.textContent = c.label();
      b.addEventListener('click', function () { showCtxPane(c.id); });
      tabs.appendChild(b);
    });
    ribbon.appendChild(ctxPane('table-design', [
      [L3('Opções de estilo', 'Style options', 'Opciones de estilo'), [
        fidBtn('fid-tbl-header-row', '▤', L3('Linha de cabeçalho', 'Header row', 'Fila de encabezado'), true),
        fidBtn('fid-tbl-total-row', 'Σ', L3('Linha de totais', 'Total row', 'Fila de totales'), true),
        fidBtn('fid-tbl-banded-rows', '☰', L3('Linhas em tiras', 'Banded rows', 'Filas con bandas'), true),
        fidBtn('fid-tbl-banded-cols', '▥', L3('Colunas em tiras', 'Banded columns', 'Columnas con bandas'), true),
        fidBtn('fid-tbl-first-col', '◧', L3('Primeira coluna', 'First column', 'Primera columna'), true),
        fidBtn('fid-tbl-last-col', '◨', L3('Última coluna', 'Last column', 'Última columna'), true)
      ]],
      [L3('Estilos de tabela', 'Table styles', 'Estilos de tabla'), [
        fidBtn('fid-tbl-style-1', '▦', L3('Lunexia violeta', 'Lunexia violet', 'Lunexia violeta'), true),
        fidBtn('fid-tbl-style-2', '▦', L3('Tiras lilás', 'Lilac bands', 'Bandas lila'), true),
        fidBtn('fid-tbl-style-3', '▦', L3('Linhas simples', 'Simple lines', 'Líneas simples'), true),
        fidBtn('fid-tbl-style-4', '▦', L3('Preto e branco', 'Black & white', 'Blanco y negro'), true),
        fidBtn('fid-tbl-style-0', '▢', L3('Sem estilo', 'No style', 'Sin estilo'), true)
      ]],
      [L3('Bordas e sombreamento', 'Borders & shading', 'Bordes y sombreado'), [
        fidBtn('fid-tbl-borders', '▦', L3('Bordas', 'Borders', 'Bordes'), true),
        fidBtn('fid-tbl-shading', '▩', L3('Sombreamento', 'Shading', 'Sombreado'), true)
      ]]
    ]));
    ribbon.appendChild(ctxPane('table-layout', [
      [L3('Linhas e colunas', 'Rows & columns', 'Filas y columnas'), [
        fidBtn('fid-tbl-insert-above', '⬆', L3('Inserir acima', 'Insert above', 'Insertar arriba'), true),
        fidBtn('fid-tbl-insert-below', '⬇', L3('Inserir abaixo', 'Insert below', 'Insertar abajo'), true),
        fidBtn('fid-tbl-insert-left', '⬅', L3('Inserir à esquerda', 'Insert left', 'Insertar a la izquierda'), true),
        fidBtn('fid-tbl-insert-right', '➡', L3('Inserir à direita', 'Insert right', 'Insertar a la derecha'), true),
        fidBtn('fid-tbl-delete', '🗑', L3('Excluir', 'Delete', 'Eliminar'), true)
      ]],
      [L3('Mesclar', 'Merge', 'Combinar'), [
        fidBtn('fid-tbl-merge', '⬚', L3('Mesclar células', 'Merge cells', 'Combinar celdas'), true),
        fidBtn('fid-tbl-split', '▦', L3('Dividir células', 'Split cells', 'Dividir celdas'), true)
      ]],
      [L3('Alinhamento e tamanho', 'Alignment & size', 'Alineación y tamaño'), [
        fidBtn('fid-tbl-align9', '⊞', L3('Alinhamento (9 posições)', 'Alignment (9 positions)', 'Alineación (9 posiciones)'), true),
        fidBtn('fid-tbl-cell-size', '↔', L3('Tamanho da célula', 'Cell size', 'Tamaño de celda'), true),
        fidBtn('fid-tbl-autofit', '⇔', L3('Ajuste automático', 'AutoFit', 'Autoajuste'), true),
        fidBtn('fid-tbl-distribute', '☰', L3('Distribuir linhas/colunas', 'Distribute rows/columns', 'Distribuir filas/columnas'), true),
        fidBtn('fid-tbl-properties', '⚙', L3('Propriedades', 'Properties', 'Propiedades'), true)
      ]]
    ]));
    ribbon.appendChild(ctxPane('picture', [
      [L3('Estilos de imagem', 'Picture styles', 'Estilos de imagen'), [
        fidBtn('fid-img-style-frame', '🖼', L3('Moldura Lunexia', 'Lunexia frame', 'Marco Lunexia'), true),
        fidBtn('fid-img-style-round', '●', L3('Redonda', 'Round', 'Redonda'), true),
        fidBtn('fid-img-style-shadow', '▣', L3('Sombra', 'Shadow', 'Sombra'), true),
        fidBtn('fid-img-border', '▦', L3('Borda', 'Border', 'Borde'), true),
        fidBtn('fid-img-reset', '↺', L3('Redefinir', 'Reset', 'Restablecer'), true)
      ]],
      [L3('Organizar', 'Arrange', 'Organizar'), [
        fidBtn('fid-img-wrap', '☰', L3('Quebra de texto', 'Wrap text', 'Ajuste de texto'), true),
        fidBtn('fid-img-align', '⇥', L3('Alinhar', 'Align', 'Alinear'), true),
        fidBtn('fid-img-rotate', '⟳', L3('Girar/inverter', 'Rotate/flip', 'Girar/voltear'), true),
        fidBtn('fid-img-crop', '✂', L3('Cortar', 'Crop', 'Recortar'), true),
        fidBtn('fid-img-size', '↔', L3('Tamanho', 'Size', 'Tamaño'), true)
      ]],
      [L3('Formatar', 'Format', 'Formato'), [
        fidBtn('fid-img-format-panel', '⚙', L3('Formatar imagem', 'Format picture', 'Formato de imagen'), true),
        fidBtn('fid-img-draw-over', '✏️', L3('Desenhar sobre', 'Draw over', 'Dibujar encima'), true),
        fidBtn('fid-img-alt', '♿', L3('Texto alternativo', 'Alt text', 'Texto alternativo'), true),
        fidBtn('fid-img-source', '🌐', L3('Fonte da imagem', 'Picture source', 'Origen de la imagen'), true)
      ]]
    ]));
    ribbon.appendChild(ctxPane('headerfooter', [
      [L3('Opções', 'Options', 'Opciones'), [
        fidBtn('fid-hf-different-first', '①', L3('Primeira página diferente', 'Different first page', 'Primera página diferente'), true),
        fidBtn('fid-hf-different-odd-even', '②', L3('Pares e ímpares diferentes', 'Different odd & even', 'Pares e impares diferentes'), true),
        fidBtn('fid-hf-options', '⚙', L3('Opções', 'Options', 'Opciones'), true),
        fidBtn('fid-hf-page-count', '#', L3('Contagem de Páginas', 'Page Count', 'Recuento de páginas'), true)
      ]],
      [L3('Cabeçalho e rodapé', 'Header & footer', 'Encabezado y pie'), [
        fidBtn('fid-hf-edit-header', '▔', L3('Editar cabeçalho', 'Edit header', 'Editar encabezado'), true),
        fidBtn('fid-hf-edit-footer', '▁', L3('Editar rodapé', 'Edit footer', 'Editar pie'), true),
        fidBtn('fid-hf-remove-header', '✕', L3('Remover cabeçalho', 'Remove header', 'Quitar encabezado'), true),
        fidBtn('fid-hf-remove-footer', '✕', L3('Remover rodapé', 'Remove footer', 'Quitar pie'), true),
        fidBtn('fid-hf-close', '✓', L3('Fechar visualização', 'Close view', 'Cerrar vista'), true)
      ]]
    ]));
  }
  function showCtxPane(id) {
    document.querySelectorAll('.word-pane').forEach(function (p) {
      p.classList.toggle('is-open', p.getAttribute('data-word-pane') === id);
    });
    document.querySelectorAll('[data-fid-tab]').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-fid-tab') === id ? 'true' : 'false');
    });
    document.querySelectorAll('[data-word-tab]').forEach(function (b) {
      b.setAttribute('aria-selected', 'false');
    });
  }

  /* ---------- Inserir: Emoji / Vídeo Online / Desenho / Contagem ---------- */
  var EMOJIS = ['😀','😄','😊','😍','🤔','😎','🥳','😴','❤️','💜','💙','✨','⭐','🌙','☀️','🌈','🔥','🎉','👍','👏','🙏','💡','📚','✏️','🎨','🎵','🚀','🌍','🐱','🐶','🌸','🍀'];
  function emojiDialog() {
    dialog('Emoji', '<div class="fid-emoji-grid">' + EMOJIS.map(function (e) {
      return '<button type="button" data-fid-emoji="' + e + '" aria-label="Emoji ' + e + '">' + e + '</button>';
    }).join('') + '</div>', [{ id: 'close', label: L3('Fechar', 'Close', 'Cerrar') }]);
    document.querySelectorAll('[data-fid-emoji]').forEach(function (b) {
      b.addEventListener('click', function () { insertText(b.getAttribute('data-fid-emoji')); });
    });
    return true;
  }
  function parseVideoUrl(raw) {
    var u = String(raw || '').trim().slice(0, 2048);
    var embedCode = u.match(/src=["'](https:\/\/(?:www\.)?(?:youtube-nocookie\.com|youtube\.com|player\.vimeo\.com)\/[^"']+)["']/i);
    if (embedCode) u = embedCode[1];
    var parsed;
    try { parsed = new URL(u); } catch (e) { return null; }
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    var host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be') {
      var id1 = parsed.pathname.slice(1);
      if (/^[A-Za-z0-9_-]{6,}$/.test(id1)) {
        return { provider: 'YouTube', embed: 'https://www.youtube-nocookie.com/embed/' + id1, url: u };
      }
      return null;
    }
    if (host === 'youtube.com' || host === 'www.youtube.com' ||
        host === 'youtube-nocookie.com' || host === 'www.youtube-nocookie.com') {
      var id2 = parsed.searchParams.get('v') || '';
      var pathMatch = parsed.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{6,})$/);
      if (pathMatch) id2 = pathMatch[1];
      if (/^[A-Za-z0-9_-]{6,}$/.test(id2)) {
        return { provider: 'YouTube', embed: 'https://www.youtube-nocookie.com/embed/' + id2, url: u };
      }
      return null;
    }
    if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
      var vm = parsed.pathname.match(/^\/(?:video\/)?(\d+)$/);
      if (vm) return { provider: 'Vimeo', embed: 'https://player.vimeo.com/video/' + vm[1], url: u };
      return null;
    }
    if (/\.(mp4|webm)$/i.test(parsed.pathname)) {
      return { provider: 'MP4/WebM', embed: u, url: u, direct: true };
    }
    return null;
  }
  function videoDialog(args) {
    function apply(raw) {
      var v = parseVideoUrl(raw);
      if (!v) {
        toast(L3('URL de vídeo inválida. Cole um link do YouTube, Vimeo ou arquivo MP4/WebM.',
          'Invalid video URL. Paste a YouTube, Vimeo or MP4/WebM link.',
          'URL de video no válida. Pega un enlace de YouTube, Vimeo o MP4/WebM.'));
        return false;
      }
      var html = '<div class="fid-video" data-word-obj="video" data-video-embed="' + esc(v.embed) +
        '" data-video-url="' + esc(v.url) + '" contenteditable="false">' +
        '<div class="fid-video-fallback">🎬 ' + esc(v.provider) + ' — ' + esc(v.url) + '</div></div><p><br></p>';
      insertHtml(html);
      enhanceVideos();
      toast(L3('Vídeo online incorporado.', 'Online video embedded.', 'Video en línea incorporado.'));
      return true;
    }
    if (args && (args.url || typeof args === 'string')) return apply(args.url || args);
    dialog(L3('Vídeo Online', 'Online Video', 'Video en línea'),
      '<label>' + esc(L3('URL ou código de incorporação (YouTube, Vimeo, MP4/WebM)', 'URL or embed code (YouTube, Vimeo, MP4/WebM)', 'URL o código de inserción (YouTube, Vimeo, MP4/WebM)')) +
      '<input type="url" name="url" placeholder="https://www.youtube.com/watch?v=…"></label><p class="fid-error" data-fid-error></p>',
      [{ id: 'ok', label: L3('Incorporar', 'Embed', 'Insertar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values, ov) {
        if (id !== 'ok') return true;
        if (!parseVideoUrl(values.url)) {
          var e = ov.querySelector('[data-fid-error]');
          if (e) e.textContent = L3('URL inválida: use YouTube, Vimeo ou MP4/WebM em https.',
            'Invalid URL: use YouTube, Vimeo or https MP4/WebM.',
            'URL no válida: usa YouTube, Vimeo o MP4/WebM en https.');
          return false;
        }
        return apply(values.url);
      });
    return true;
  }
  function enhanceVideos() {
    var b = body(); if (!b) return;
    b.querySelectorAll('.fid-video[data-video-embed]').forEach(function (box) {
      if (box.querySelector('iframe,video')) return;
      var src = box.getAttribute('data-video-embed') || '';
      if (!/^https:\/\/(www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]+|player\.vimeo\.com\/video\/\d+|[^\s"'<>]+\.(mp4|webm)(\?[^\s"'<>]*)?)$/i.test(src)) return;
      if (/\.(mp4|webm)(\?|$)/i.test(src)) {
        var vid = document.createElement('video');
        vid.src = src; vid.controls = true; vid.style.width = '100%'; vid.style.height = '100%';
        box.innerHTML = ''; box.appendChild(vid);
      } else {
        var fr = document.createElement('iframe');
        fr.src = src; fr.title = L3('Vídeo online', 'Online video', 'Video en línea');
        fr.setAttribute('allowfullscreen', ''); fr.loading = 'lazy'; fr.referrerPolicy = 'strict-origin-when-cross-origin';
        fr.setAttribute('allow', 'accelerometer; autoplay; encrypted-media; picture-in-picture');
        box.innerHTML = ''; box.appendChild(fr);
      }
    });
  }
  function drawingDialog(targetImg) {
    var ov = dialog(L3('Desenho', 'Drawing', 'Dibujo'),
      '<div class="fid-draw-tools"><label>' + esc(L3('Cor', 'Color', 'Color')) +
      ' <input type="color" name="color" value="#5b4bc4"></label>' +
      '<label>' + esc(L3('Espessura', 'Thickness', 'Grosor')) +
      ' <input type="range" name="size" min="1" max="24" value="4"></label>' +
      '<button type="button" class="fid-chip" data-fid-draw-clear>' + esc(L3('Limpar', 'Clear', 'Borrar')) + '</button>' +
      '<button type="button" class="fid-chip" data-fid-draw-undo>' + esc(L3('Desfazer traço', 'Undo stroke', 'Deshacer trazo')) + '</button></div>' +
      '<canvas class="fid-draw-canvas" width="900" height="450" aria-label="' + esc(L3('Área de desenho', 'Drawing area', 'Área de dibujo')) + '"></canvas>',
      [{ id: 'ok', label: L3('Inserir desenho', 'Insert drawing', 'Insertar dibujo'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values, dlg) {
        if (id !== 'ok') return true;
        var canvas = dlg.querySelector('.fid-draw-canvas');
        var url = '';
        try { url = canvas.toDataURL('image/png'); } catch (e) {}
        if (!url) { toast(L3('Não foi possível gerar o desenho.', 'Could not create the drawing.', 'No se pudo crear el dibujo.')); return false; }
        if (targetImg) {
          targetImg.src = url; targetImg.setAttribute('data-drawn-over', '1'); changed();
        } else {
          insertHtml('<p><img class="word-obj fid-drawing" data-word-obj="picture" alt="' +
            esc(L3('Desenho feito na Lunexia', 'Drawing made in Lunexia', 'Dibujo hecho en Lunexia')) +
            '" src="' + url + '" style="max-width:100%"></p><p><br></p>');
        }
        return true;
      });
    var canvas = ov.querySelector('.fid-draw-canvas');
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return true;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (targetImg && targetImg.src) {
      var im = new Image();
      im.onload = function () { try { ctx.drawImage(im, 0, 0, canvas.width, canvas.height); } catch (e) {} };
      im.src = targetImg.src;
    }
    var strokes = [], drawing = false, last = null;
    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * canvas.width / Math.max(1, r.width),
               y: (e.clientY - r.top) * canvas.height / Math.max(1, r.height) };
    }
    function redraw() {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      strokes.forEach(function (st) {
        ctx.strokeStyle = st.color; ctx.lineWidth = st.size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        st.points.forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
        ctx.stroke();
      });
    }
    canvas.addEventListener('pointerdown', function (e) {
      drawing = true; last = pos(e);
      var color = ov.querySelector('[name=color]').value;
      var size = Number(ov.querySelector('[name=size]').value) || 4;
      strokes.push({ color: color, size: size, points: [last] });
      if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var pt = pos(e), st = strokes[strokes.length - 1];
      st.points.push(pt);
      ctx.strokeStyle = st.color; ctx.lineWidth = st.size; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
      last = pt;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      canvas.addEventListener(ev, function () { drawing = false; });
    });
    ov.querySelector('[data-fid-draw-clear]').addEventListener('click', function () { strokes = []; redraw(); });
    ov.querySelector('[data-fid-draw-undo]').addEventListener('click', function () { strokes.pop(); redraw(); });
    ov._fidStrokes = strokes;
    return true;
  }
  function pageCountInsert(args) {
    var pos = (args && args.position) || 'footer-center';
    var s = S();
    s.pageNumber = { show: true, position: pos, format: 'page-total' };
    s.pageNumbers = true;
    F().pageCount = true;
    insertHtml('<p class="fid-page-count-line">' + esc(L3('Páginas: ', 'Pages: ', 'Páginas: ')) +
      '<span class="fid-pagecount" data-page-count="1">' + totalSheets() + '</span></p>');
    saveOnly();
    toast(L3('Contagem de páginas inserida e número de página ativado.',
      'Page count inserted and page numbering enabled.',
      'Recuento de páginas insertado y numeración activada.'));
    return true;
  }
  function totalSheets() {
    var b = body();
    var n = b ? b.querySelectorAll('.word-sheet').length : 0;
    return Math.max(1, n || 1);
  }

  /* ---------- Layout: intervalos + plano de fundo ---------- */
  function breaksMenu(anchor) {
    menu(anchor, [
      { head: L3('Intervalos', 'Breaks', 'Saltos') },
      { cmd: 'fid-break-page', icon: '▢', label: L3('Página', 'Page', 'Página') },
      { cmd: 'fid-break-column', icon: '▥', label: L3('Coluna', 'Column', 'Columna') },
      { cmd: 'fid-break-continuous', icon: '☰', label: L3('Contínuo', 'Continuous', 'Continuo') },
      { cmd: 'fid-break-next', icon: '⤵', label: L3('Próxima página', 'Next page', 'Página siguiente') },
      { cmd: 'fid-break-even', icon: '②', label: L3('Página par', 'Even page', 'Página par') },
      { cmd: 'fid-break-odd', icon: '①', label: L3('Página ímpar', 'Odd page', 'Página impar') }
    ]);
    return true;
  }
  function insertBreak(kind) {
    if (kind === 'column') return exec('layout.breaks', 'column');
    if (kind === 'continuous') {
      insertHtml('<div class="word-section-break" data-word-break="continuous" contenteditable="false" style="border-top:1px dashed #8b7fd4;margin:10px 0"></div><p><br></p>');
      F().sectionBreak = 'continuous'; saveOnly(); return true;
    }
    if (kind === 'even' || kind === 'odd') {
      var cur = totalSheets();
      var need = (kind === 'even' && cur % 2 === 0) || (kind === 'odd' && cur % 2 === 1);
      exec('insert.pageBreak');
      if (need) exec('insert.pageBreak');
      F().sectionBreak = kind; saveOnly();
      toast(L3('Intervalo de seção inserido (' + (kind === 'even' ? 'página par' : 'página ímpar') + ').',
        'Section break inserted (' + kind + ' page).',
        'Salto de sección insertado (página ' + (kind === 'even' ? 'par' : 'impar') + ').'));
      return true;
    }
    F().sectionBreak = kind === 'next' ? 'next' : 'page';
    return exec('insert.pageBreak');
  }
  function pageBordersDialog(args) {
    function apply(v) {
      var f = F();
      f.pageBorder = { style: v.style || 'none', color: v.color || '#5b4bc4',
        width: Number(v.width) || 2, line: v.line || 'solid' };
      saveOnly();
      toast(L3('Bordas de página aplicadas.', 'Page borders applied.', 'Bordes de página aplicados.'));
      return true;
    }
    if (args && args.style) return apply(args);
    var cur = F().pageBorder || { style: 'none', color: '#5b4bc4', width: 2, line: 'solid' };
    dialog(L3('Bordas de Página', 'Page Borders', 'Bordes de página'),
      '<label>' + esc(L3('Configuração', 'Setting', 'Configuración')) + '<select name="style">' +
      [['none', L3('Sem borda', 'None', 'Sin borde')], ['all', L3('Todas', 'All', 'Todos')],
       ['box', L3('Caixa', 'Box', 'Cuadro')], ['shadow', L3('Sombra', 'Shadow', 'Sombra')],
       ['3d', '3D']].map(function (o) {
        return '<option value="' + o[0] + '"' + (cur.style === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(L3('Estilo da linha', 'Line style', 'Estilo de línea')) + '<select name="line">' +
      [['solid', L3('Sólida', 'Solid', 'Sólida')], ['dashed', L3('Tracejada', 'Dashed', 'Discontinua')],
       ['dotted', L3('Pontilhada', 'Dotted', 'Punteada')], ['double', L3('Dupla', 'Double', 'Doble')]].map(function (o) {
        return '<option value="' + o[0] + '"' + (cur.line === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(L3('Cor', 'Color', 'Color')) + ' <input type="color" name="color" value="' + esc(cur.color) + '"></label>' +
      '<label>' + esc(L3('Largura (pt)', 'Width (pt)', 'Ancho (pt)')) +
      ' <input type="text" name="width" value="' + esc(cur.width) + '"></label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) { if (id === 'ok') apply(values); return true; });
    return true;
  }
  function pageColorDialog(args) {
    function apply(color) {
      F().pageColor = color || '';
      saveOnly();
      toast(color ? L3('Cor da página aplicada.', 'Page color applied.', 'Color de página aplicado.')
        : L3('Cor da página removida.', 'Page color removed.', 'Color de página eliminado.'));
      return true;
    }
    if (args && args.color != null) return apply(args.color);
    dialog(L3('Cor da Página', 'Page Color', 'Color de página'),
      '<label>' + esc(L3('Cor', 'Color', 'Color')) + ' <input type="color" name="color" value="' +
      esc(F().pageColor || '#f4f0ff') + '"></label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'none', label: L3('Sem cor', 'No color', 'Sin color') },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) {
        if (id === 'ok') apply(values.color);
        else if (id === 'none') apply('');
        return true;
      });
    return true;
  }

  /* ---------- Arquivo real ---------- */
  function commentsList() { var w = W(); return Array.isArray(w.comments) ? w.comments : []; }
  function exportPdfComments() {
    var comments = commentsList();
    var extra = comments.length
      ? '<section><h2>' + esc(L3('Comentários', 'Comments', 'Comentarios')) + '</h2><ol>' +
        comments.map(function (c) {
          return '<li><strong>' + esc(c.author || '') + '</strong> — “' + esc(c.quote || '') + '”: ' +
            esc(c.text || '') + (c.resolved ? ' ✓' : '') +
            (c.replies && c.replies.length ? '<ul>' + c.replies.map(function (r) {
              return '<li><strong>' + esc(r.author || '') + '</strong>: ' + esc(r.text || '') + '</li>';
            }).join('') + '</ul>' : '') + '</li>';
        }).join('') + '</ol></section>'
      : '<p>' + esc(L3('Sem comentários.', 'No comments.', 'Sin comentarios.')) + '</p>';
    var html = '<!DOCTYPE html><html lang="' + lang() + '"><head><meta charset="utf-8"><title>' +
      esc(fileBase()) + '</title><style>body{font-family:Georgia,serif;max-width:760px;margin:40px auto;padding:0 24px;line-height:1.6}img{max-width:100%}.word-comment-anchor{background:#fff0b3}</style></head><body>' +
      cleanHtml() + extra + '</body></html>';
    try {
      var url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      var win = window.open(url, '_blank');
      if (win) {
        setTimeout(function () { try { win.focus(); win.print(); } catch (e) {} }, 600);
        toast(L3('Escolha “Salvar como PDF” — os comentários vão ao final.',
          'Choose “Save as PDF” — comments are included at the end.',
          'Elige “Guardar como PDF”: los comentarios van al final.'));
        return true;
      }
    } catch (e) {}
    return download(fileBase() + '-com-comentarios.html', html, 'text/html;charset=utf-8');
  }
  function exportOdt() {
    /* ODT é um zip; sem biblioteca, geramos o content.xml e empacotamos
       com um zip mínimo (método stored, sem compressão) válido. */
    var bodyXml = cleanHtml()
      .replace(/<h1[^>]*>/gi, '<text:h text:outline-level="1">').replace(/<\/h1>/gi, '</text:h>')
      .replace(/<h2[^>]*>/gi, '<text:h text:outline-level="2">').replace(/<\/h2>/gi, '</text:h>')
      .replace(/<h3[^>]*>/gi, '<text:h text:outline-level="3">').replace(/<\/h3>/gi, '</text:h>')
      .replace(/<p[^>]*>/gi, '<text:p>').replace(/<\/p>/gi, '</text:p>')
      .replace(/<br\s*\/?>/gi, '<text:line-break/>')
      .replace(/<strong[^>]*>/gi, '<text:span text:style-name="B">').replace(/<\/strong>/gi, '</text:span>')
      .replace(/<b[^>]*>/gi, '<text:span text:style-name="B">').replace(/<\/b>/gi, '</text:span>')
      .replace(/<em[^>]*>/gi, '<text:span text:style-name="I">').replace(/<\/em>/gi, '</text:span>')
      .replace(/<i[^>]*>/gi, '<text:span text:style-name="I">').replace(/<\/i>/gi, '</text:span>')
      .replace(/<img[^>]*alt="([^"]*)"[^>]*>/gi, '<text:p>[$1]</text:p>')
      .replace(/<(?!\/?text:)[^>]+>/g, '');
    var content = '<?xml version="1.0" encoding="UTF-8"?>' +
      '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" ' +
      'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" ' +
      'xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" ' +
      'xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.2">' +
      '<office:automatic-styles>' +
      '<style:style style:name="B" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style>' +
      '<style:style style:name="I" style:family="text"><style:text-properties fo:font-style="italic"/></style:style>' +
      '</office:automatic-styles><office:body><office:text>' + bodyXml +
      '</office:text></office:body></office:document-content>';
    var manifest = '<?xml version="1.0" encoding="UTF-8"?>' +
      '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">' +
      '<manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/>' +
      '<manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>';
    var zip = makeStoredZip([
      { name: 'mimetype', data: 'application/vnd.oasis.opendocument.text' },
      { name: 'content.xml', data: content },
      { name: 'META-INF/manifest.xml', data: manifest }
    ]);
    return download(fileBase() + '.odt', zip, 'application/vnd.oasis.opendocument.text');
  }
  function crc32(bytes) {
    var table = crc32._t;
    if (!table) {
      table = crc32._t = [];
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        table[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function makeStoredZip(files) {
    var enc = new TextEncoder();
    var chunks = [], central = [], offset = 0;
    files.forEach(function (f) {
      var name = enc.encode(f.name);
      var data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      var crc = crc32(data);
      var head = new DataView(new ArrayBuffer(30));
      head.setUint32(0, 0x04034b50, true); head.setUint16(4, 20, true);
      head.setUint16(6, 0x0800, true); head.setUint16(8, 0, true);
      head.setUint32(14, crc, true);
      head.setUint32(18, data.length, true); head.setUint32(22, data.length, true);
      head.setUint16(26, name.length, true); head.setUint16(28, 0, true);
      chunks.push(new Uint8Array(head.buffer), name, data);
      var cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true);
      cen.setUint16(8, 0x0800, true); cen.setUint16(10, 0, true);
      cen.setUint32(16, crc, true);
      cen.setUint32(20, data.length, true); cen.setUint32(24, data.length, true);
      cen.setUint16(28, name.length, true);
      cen.setUint32(42, offset, true);
      central.push(new Uint8Array(cen.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var centralSize = central.reduce(function (a, c) { return a + c.length; }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, centralSize, true); end.setUint32(16, offset, true);
    return new Blob(chunks.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  }
  function folders() {
    var f = F();
    if (!Array.isArray(f.folders)) f.folders = ['Documentos', 'Trabalho', 'Estudos', 'Pessoal'];
    return f.folders;
  }
  function moveFileDialog(args) {
    var p = project(); if (!p) return false;
    function apply(folder) {
      p.folder = folder; F().folder = folder; saveOnly();
      toast(L3('Arquivo movido para “' + folder + '”.', 'File moved to “' + folder + '”.', 'Archivo movido a “' + folder + '”.'));
      return true;
    }
    if (args && args.folder) return apply(String(args.folder));
    dialog(L3('Mover Arquivo', 'Move File', 'Mover archivo'),
      '<label>' + esc(L3('Pasta de destino', 'Destination folder', 'Carpeta de destino')) +
      '<select name="folder">' + folders().map(function (f) {
        return '<option' + (p.folder === f ? ' selected' : '') + '>' + esc(f) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(L3('Ou nova pasta', 'Or new folder', 'O carpeta nueva')) +
      '<input type="text" name="newFolder" placeholder="' + esc(L3('Nome da pasta', 'Folder name', 'Nombre de la carpeta')) + '"></label>',
      [{ id: 'ok', label: L3('Mover', 'Move', 'Mover'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) {
        if (id !== 'ok') return true;
        var folder = String(values.newFolder || '').trim() || values.folder;
        if (folders().indexOf(folder) < 0) folders().push(folder);
        return apply(folder);
      });
    return true;
  }
  function deleteFileDialog(args) {
    var p = project(); if (!p) return false;
    function apply() {
      try {
        if (typeof state !== 'undefined' && state && Array.isArray(state.projects)) {
          state.projects = state.projects.filter(function (x) { return x.id !== p.id; });
          if (state.activeId === p.id) state.activeId = state.projects[0] ? state.projects[0].id : null;
        }
      } catch (e) {}
      if (typeof persist === 'function') { try { persist(); } catch (e) {} }
      if (typeof renderAll === 'function') { try { renderAll(); } catch (e) {} }
      if (typeof showView === 'function') { try { showView('projects'); } catch (e) {} }
      toast(L3('Documento excluído.', 'Document deleted.', 'Documento eliminado.'));
      return true;
    }
    if (args && args.confirmed) return apply();
    dialog(L3('Excluir documento', 'Delete document', 'Eliminar documento'),
      '<p>' + esc(L3('Excluir “' + (p.title || 'Documento') + '” definitivamente deste aparelho?',
        'Permanently delete “' + (p.title || 'Document') + '” from this device?',
        '¿Eliminar “' + (p.title || 'Documento') + '” definitivamente de este aparato?')) + '</p>',
      [{ id: 'ok', label: L3('Excluir', 'Delete', 'Eliminar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id) { if (id === 'ok') apply(); return true; });
    return true;
  }
  function renameInline() {
    var title = $('odTitle');
    if (title) {
      title.scrollIntoView({block:'center',behavior:'smooth'});title.focus({preventScroll:true});title.select();
      toast(L3('Digite o novo nome no título, no topo.', 'Type the new name in the title at the top.', 'Escribe el nuevo nombre en el título, arriba.'));
      return true;
    }
    return exec('file.rename');
  }
  function openInApp() {
    var html = '<!DOCTYPE html><html lang="' + lang() + '"><head><meta charset="utf-8"><title>' +
      esc(fileBase()) + '</title><style>body{font-family:Georgia,serif;max-width:760px;margin:40px auto;padding:0 24px;line-height:1.6}img{max-width:100%}</style></head><body>' +
      cleanHtml() + '</body></html>';
    download(fileBase() + '.doc', html, 'application/msword');
    toast(L3('Baixei o arquivo para abrir no aplicativo de documentos do seu aparelho (Word/LibreOffice).',
      'Downloaded the file to open in your device document app (Word/LibreOffice).',
      'Descargué el archivo para abrirlo en la aplicación de documentos de tu aparato (Word/LibreOffice).'));
    return true;
  }

  /* ---------- Exibir: Leitura Avançada / zoom / aparência ---------- */
  function syllabify(word) {
    return word.replace(/([aeiouáéíóúâêôãõàèìòùäëïöü]+)/gi, '$1·').replace(/·$/, '');
  }
  function immersiveReader() {
    closeOverlay();
    var f = F();
    var size = f.readerSize || 20, spacing = f.readerSpacing || 1.7;
    var contrast = f.readerContrast || 'normal';
    var ov = document.createElement('div');
    ov.className = 'fid-reader' + (contrast !== 'normal' ? ' contrast-' + contrast : '');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', L3('Leitura Avançada', 'Immersive Reader', 'Lector inmersivo'));
    ov.innerHTML = '<div class="fid-reader-bar"><strong>📖 ' + esc(L3('Leitura Avançada', 'Immersive Reader', 'Lector inmersivo')) + '</strong>' +
      '<button type="button" data-fid-reader="smaller">A−</button>' +
      '<button type="button" data-fid-reader="bigger">A+</button>' +
      '<button type="button" data-fid-reader="spacing">' + esc(L3('Espaçamento', 'Spacing', 'Espaciado')) + '</button>' +
      '<select data-fid-reader-contrast aria-label="' + esc(L3('Contraste', 'Contrast', 'Contraste')) + '">' +
      '<option value="normal">' + esc(L3('Normal', 'Normal', 'Normal')) + '</option>' +
      '<option value="high">' + esc(L3('Alto contraste', 'High contrast', 'Contraste alto')) + '</option>' +
      '<option value="sepia">' + esc(L3('Sépia', 'Sepia', 'Sepia')) + '</option></select>' +
      '<button type="button" data-fid-reader="syllables">' + esc(L3('Sílabas', 'Syllables', 'Sílabas')) + '</button>' +
      '<button type="button" data-fid-reader="grammar">' + esc(L3('Classes gramaticais', 'Parts of speech', 'Categorías gramaticales')) + '</button>' +
      '<button type="button" data-fid-reader="speak">🔊 ' + esc(L3('Ler em voz alta', 'Read aloud', 'Leer en voz alta')) + '</button>' +
      '<button type="button" data-fid-reader="stop">⏹</button>' +
      '<button type="button" data-fid-reader="close">✕ ' + esc(L3('Fechar', 'Close', 'Cerrar')) + '</button></div>' +
      '<div class="fid-reader-body"></div>';
    document.body.appendChild(ov);
    var bodyEl = ov.querySelector('.fid-reader-body');
    var original = cleanHtml();
    function render(mode) {
      bodyEl.style.fontSize = size + 'px';
      bodyEl.style.lineHeight = String(spacing);
      if (mode === 'syllables') {
        bodyEl.innerHTML = '<p>' + plainText().split(/\n+/).map(function (par) {
          return par.split(/\s+/).map(function (w) {
            return '<span class="fid-syl">' + esc(syllabify(w)) + '</span>';
          }).join(' ');
        }).join('</p><p>') + '</p>';
      } else if (mode === 'grammar') {
        var verbs = /^(é|são|foi|era|está|estão|tem|têm|faz|fez|vai|vão|pode|quer|diz|disse|is|are|was|were|has|have|does|did|goes|es|son|fue|está|tiene|hace|va)$/i;
        var adjs = /(oso|osa|ável|ível|ante|ente|ivo|iva|ico|ica|al|ar|er|or)$/i;
        bodyEl.innerHTML = '<p>' + plainText().split(/\n+/).map(function (par) {
          return par.split(/\s+/).map(function (w) {
            var clean = w.replace(/[^\p{L}]/gu, '');
            var cls = verbs.test(clean) ? 'fid-pos-verb'
              : (clean.length > 4 && adjs.test(clean) ? 'fid-pos-adj' : 'fid-pos-noun');
            return '<span class="' + cls + '">' + esc(w) + '</span>';
          }).join(' ');
        }).join('</p><p>') + '</p>' +
          '<p><span class="fid-pos-noun">' + esc(L3('substantivos', 'nouns', 'sustantivos')) + '</span> ' +
          '<span class="fid-pos-verb">' + esc(L3('verbos', 'verbs', 'verbos')) + '</span> ' +
          '<span class="fid-pos-adj">' + esc(L3('adjetivos (aprox.)', 'adjectives (approx.)', 'adjetivos (aprox.)')) + '</span></p>';
      } else {
        bodyEl.innerHTML = original;
      }
    }
    render();
    ov.querySelector('[data-fid-reader-contrast]').value = contrast;
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fid-reader]'); if (!b) return;
      var act = b.getAttribute('data-fid-reader');
      if (act === 'close') { stopSpeech(); ov.remove(); }
      else if (act === 'bigger') { size = Math.min(40, size + 2); F().readerSize = size; render(); saveOnly(); }
      else if (act === 'smaller') { size = Math.max(14, size - 2); F().readerSize = size; render(); saveOnly(); }
      else if (act === 'spacing') { spacing = spacing >= 2.2 ? 1.4 : spacing + 0.3; F().readerSpacing = spacing; render(); saveOnly(); }
      else if (act === 'syllables') render('syllables');
      else if (act === 'grammar') render('grammar');
      else if (act === 'speak') speakText(plainText());
      else if (act === 'stop') stopSpeech();
    });
    ov.querySelector('[data-fid-reader-contrast]').addEventListener('change', function (e) {
      contrast = e.target.value; F().readerContrast = contrast;
      ov.className = 'fid-reader' + (contrast !== 'normal' ? ' contrast-' + contrast : '');
      saveOnly();
    });
    return true;
  }
  function speakText(text) {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      toast(L3('Leitura em voz alta não é oferecida por este navegador.',
        'Read aloud is not offered by this browser.',
        'La lectura en voz alta no está disponible en este navegador.'));
      return false;
    }
    stopSpeech();
    var u = new SpeechSynthesisUtterance(String(text || '').slice(0, 4000));
    u.lang = lang() === 'pt' ? 'pt-BR' : (lang() === 'es' ? 'es-ES' : 'en-US');
    window.speechSynthesis.speak(u);
    return true;
  }
  function stopSpeech() {
    if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (e) {}
  }
  function zoomMenu(anchor) {
    var items = [{ head: 'Zoom' }];
    [50, 75, 90, 100, 110, 125, 150, 175, 200].forEach(function (z) {
      items.push({ cmd: 'fid-zoom-set', args: String(z), icon: '🔍', label: z + '%' });
    });
    items.push('-',
      { cmd: 'fid-zoom-dialog', icon: '⚙', label: L3('Zoom personalizado…', 'Custom zoom…', 'Zoom personalizado…') },
      { cmd: 'fid-zoom-width', icon: '⇔', label: L3('Largura da página', 'Page width', 'Ancho de página') },
      { cmd: 'fid-zoom-one', icon: '▢', label: L3('Uma página', 'One page', 'Una página') });
    menu(anchor, items);
    return true;
  }
  function setZoomPct(pct) {
    var s = S(); s.zoom = Math.max(0.5, Math.min(2, Number(pct) / 100));
    if (window.LunexiaWord && window.LunexiaWord.refresh) window.LunexiaWord.refresh();
    saveOnly();
    return true;
  }
  function showMenu(anchor) {
    var f = F(), w = W(), st = w.settings || {};
    menu(anchor, [
      { head: L3('Mostrar', 'Show', 'Mostrar') },
      { cmd: 'fid-show-separate', icon: '▤▤', label: L3('Separar Páginas', 'Separate Pages', 'Páginas separadas'), on: st.pagesDisplay !== 'continuous' },
      { cmd: 'fid-show-ruler', icon: '📏', label: L3('Régua', 'Ruler', 'Regla'), on: st.ruler !== false },
      { cmd: 'fid-show-navigation', icon: '🧭', label: L3('Navegação', 'Navigation', 'Navegación'), on: !!st.navigation },
      { cmd: 'fid-show-hf', icon: '▔', label: L3('Cabeçalho e Rodapé', 'Header & Footer', 'Encabezado y pie'), on: f.showHeaderFooter !== false },
      { cmd: 'fid-show-footnotes', icon: '¹', label: L3('Notas de Rodapé', 'Footnotes', 'Notas al pie'), on: f.showFootnotes !== false },
      { cmd: 'fid-show-endnotes', icon: 'ⁱ', label: L3('Notas de fim', 'Endnotes', 'Notas al final'), on: f.showEndnotes !== false }
    ]);
    return true;
  }

  /* ---------- Revisão real ---------- */
  function statsDialog() {
    var text = plainText();
    var words = text.trim() ? text.trim().split(/\s+/).length : 0;
    var chars = text.replace(/\s/g, '').length;
    var paras = text.trim() ? text.split(/\n+/).filter(function (p) { return p.trim(); }).length : 0;
    var notes = (W().notes || []);
    var noteWords = notes.reduce(function (a, n) {
      return a + (String(n.text || '').trim() ? String(n.text).trim().split(/\s+/).length : 0);
    }, 0);
    var b = body();
    var lines = b ? Math.max(1, Math.round(b.scrollHeight / 24)) : paras;
    function row(k, v) { return '<div class="fid-stat-row"><span>' + esc(k) + '</span><strong>' + esc(v) + '</strong></div>'; }
    dialog(L3('Contagem de palavras', 'Word Count', 'Recuento de palabras'),
      row(L3('Páginas', 'Pages', 'Páginas'), totalSheets()) +
      row(L3('Palavras', 'Words', 'Palabras'), words) +
      row(L3('Caracteres (sem espaços)', 'Characters (no spaces)', 'Caracteres (sin espacios)'), chars) +
      row(L3('Caracteres (com espaços)', 'Characters (with spaces)', 'Caracteres (con espacios)'), text.length) +
      row(L3('Parágrafos', 'Paragraphs', 'Párrafos'), paras) +
      row(L3('Linhas (estimativa)', 'Lines (estimate)', 'Líneas (estimación)'), lines) +
      '<label class="fid-check"><input type="checkbox" name="includeNotes"> ' +
      esc(L3('Incluir notas de rodapé e de fim', 'Include footnotes and endnotes', 'Incluir notas al pie y al final')) +
      ' (+' + noteWords + ')</label>',
      [{ id: 'close', label: L3('Fechar', 'Close', 'Cerrar'), primary: true }]);
    return true;
  }
  var DICT = {
    'pt-en': { 'o': 'the', 'a': 'the', 'e': 'and', 'de': 'of', 'documento': 'document', 'lua': 'moon', 'céu': 'sky', 'estrelado': 'starry', 'noite': 'night', 'obrigado': 'thank you', 'obrigada': 'thank you', 'olá': 'hello', 'projeto': 'project', 'ideia': 'idea', 'plataforma': 'platform' },
    'en-pt': { 'the': 'o', 'and': 'e', 'of': 'de', 'document': 'documento', 'moon': 'lua', 'sky': 'céu', 'night': 'noite', 'thank': 'obrigado', 'hello': 'olá', 'project': 'projeto', 'idea': 'ideia', 'platform': 'plataforma' },
    'pt-es': { 'o': 'el', 'a': 'la', 'e': 'y', 'de': 'de', 'documento': 'documento', 'lua': 'luna', 'céu': 'cielo', 'noite': 'noche', 'obrigado': 'gracias', 'olá': 'hola', 'projeto': 'proyecto', 'ideia': 'idea', 'plataforma': 'plataforma' },
    'es-pt': { 'el': 'o', 'la': 'a', 'y': 'e', 'de': 'de', 'documento': 'documento', 'luna': 'lua', 'cielo': 'céu', 'noche': 'noite', 'gracias': 'obrigado', 'hola': 'olá', 'proyecto': 'proyecto', 'idea': 'ideia', 'plataforma': 'plataforma' },
    'en-es': { 'the': 'el', 'and': 'y', 'document': 'documento', 'moon': 'luna', 'night': 'noche', 'hello': 'hola' },
    'es-en': { 'el': 'the', 'y': 'and', 'documento': 'document', 'luna': 'moon', 'noche': 'night', 'hola': 'hello' }
  };
  function translateText(text, from, to) {
    var dict = DICT[from + '-' + to] || {};
    var known = 0, total = 0;
    var out = String(text).replace(/[\p{L}]+/gu, function (w) {
      total++;
      var t = dict[w.toLowerCase()];
      if (t) { known++; return /^[A-ZÁÉÍÓÚ]/.test(w) ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
      return w;
    });
    return { text: out, known: known, total: total };
  }
  function translatePanel(scope) {
    var sel = selText();
    var source = scope === 'selection' && sel ? sel : plainText();
    dialog(L3('Traduzir', 'Translate', 'Traducir'),
      '<div class="fid-translate-grid"><label>' + esc(L3('De', 'From', 'De')) +
      '<select name="from"><option value="pt">Português</option><option value="en">English</option><option value="es">Español</option></select></label>' +
      '<label>' + esc(L3('Para', 'To', 'A')) +
      '<select name="to"><option value="en">English</option><option value="pt">Português</option><option value="es">Español</option></select></label></div>' +
      '<label>' + esc(L3('Texto', 'Text', 'Texto')) +
      '<textarea name="source" rows="5">' + esc(source.slice(0, 4000)) + '</textarea></label>' +
      '<label>' + esc(L3('Tradução (dicionário local da Lunexia)', 'Translation (Lunexia local dictionary)', 'Traducción (diccionario local de Lunexia)')) +
      '<textarea name="result" rows="5" readonly></textarea></label>' +
      '<p class="fid-hint">' + esc(L3('Tradução local palavra a palavra, sem enviar seu texto a nenhum servidor. Palavras desconhecidas ficam como estão.',
        'Local word-by-word translation; your text is never sent to a server. Unknown words stay as they are.',
        'Traducción local palabra por palabra, sin enviar tu texto a ningún servidor. Las palabras desconocidas quedan como están.')) + '</p>',
      [{ id: 'translate', label: L3('Traduzir', 'Translate', 'Traducir'), primary: true },
       { id: 'insert', label: L3('Inserir tradução', 'Insert translation', 'Insertar traducción') },
       { id: 'close', label: L3('Fechar', 'Close', 'Cerrar') }],
      function (id, values, ov) {
        if (id === 'translate' || id === 'insert') {
          var r = translateText(values.source, values.from, values.to);
          var ta = ov.querySelector('[name=result]'); if (ta) ta.value = r.text;
          if (id === 'insert') {
            insertHtml('<p>' + esc(r.text).replace(/\n/g, '<br>') + '</p>');
            return true;
          }
          return false;
        }
        return true;
      });
    return true;
  }
  function commentsFilterMenu(anchor) {
    var f = F();
    menu(anchor, [
      { head: L3('Mostrar comentários', 'Show comments', 'Mostrar comentarios') },
      { cmd: 'fid-comments-filter-set', args: 'all', icon: '💬', label: L3('Todos', 'All', 'Todos'), on: (f.commentFilter || 'all') === 'all' },
      { cmd: 'fid-comments-filter-set', args: 'open', icon: '○', label: L3('Abertos', 'Open', 'Abiertos'), on: f.commentFilter === 'open' },
      { cmd: 'fid-comments-filter-set', args: 'resolved', icon: '✓', label: L3('Resolvidos', 'Resolved', 'Resueltos'), on: f.commentFilter === 'resolved' }
    ]);
    return true;
  }
  function applyCommentFilter() {
    var filter = F().commentFilter || 'all';
    var byId = {};
    commentsList().forEach(function (c) { byId[c.id] = c; });
    var b = body(); if (!b) return;
    b.querySelectorAll('.word-comment-anchor,[data-comment-id]').forEach(function (el) {
      var c = byId[el.getAttribute('data-comment-id')];
      var show = filter === 'all' || !c || (filter === 'resolved' ? !!c.resolved : !c.resolved);
      el.style.opacity = show ? '' : '0.35';
      el.classList.toggle('fid-comment-hidden', !show);
    });
    document.querySelectorAll('.word-comment-card,[data-comment-card]').forEach(function (card) {
      var id = card.getAttribute('data-comment-card') || card.getAttribute('data-comment-id');
      var c = byId[id];
      var show = filter === 'all' || !c || (filter === 'resolved' ? !!c.resolved : !c.resolved);
      card.style.display = show ? '' : 'none';
    });
  }
  function trackMenu(anchor) {
    var w = W(), st = w.settings || {};
    menu(anchor, [
      { head: L3('Controlar alterações', 'Track Changes', 'Control de cambios') },
      { cmd: 'fid-track-scope', args: 'off', icon: '○', label: L3('Desativado', 'Off', 'Desactivado'), on: !w.trackChanges },
      { cmd: 'fid-track-scope', args: 'mine', icon: '✎', label: L3('Somente minhas', 'Just mine', 'Solo míos'), on: w.trackChanges && F().trackScope === 'mine' },
      { cmd: 'fid-track-scope', args: 'all', icon: '✎✎', label: L3('Todos', 'Everyone', 'Todos'), on: w.trackChanges && F().trackScope !== 'mine' },
      '-',
      { head: L3('Exibição para revisão', 'Display for review', 'Vista de revisión') },
      { cmd: 'fid-track-display', args: 'simple', icon: '◐', label: L3('Marcação simples', 'Simple markup', 'Marcas simples'), on: (st.revisionDisplay || 'simple') === 'simple' },
      { cmd: 'fid-track-display', args: 'all', icon: '●', label: L3('Todas as marcações', 'All markup', 'Todas las marcas'), on: st.revisionDisplay === 'all' },
      { cmd: 'fid-track-display', args: 'none', icon: '○', label: L3('Sem marcação', 'No markup', 'Sin marcas'), on: st.revisionDisplay === 'none' },
      { cmd: 'fid-track-display', args: 'original', icon: '◑', label: L3('Original', 'Original', 'Original'), on: st.revisionDisplay === 'original' },
      '-',
      { cmd: 'fid-revision-accept-next', icon: '✓', label: L3('Aceitar e passar à próxima', 'Accept and move to next', 'Aceptar y pasar a la siguiente') },
      { cmd: 'fid-revision-reject-next', icon: '✕', label: L3('Rejeitar e passar à próxima', 'Reject and move to next', 'Rechazar y pasar a la siguiente') },
      { cmd: 'fid-revision-accept-all', icon: '✓✓', label: L3('Aceitar todas', 'Accept all', 'Aceptar todas') },
      { cmd: 'fid-revision-reject-all', icon: '✕✕', label: L3('Rejeitar todas', 'Reject all', 'Rechazar todas') }
    ]);
    return true;
  }
  function revisions() { var w = W(); return Array.isArray(w.revisions) ? w.revisions : []; }
  function revisionNav(dir) {
    var revs = revisions().filter(function (r) { return r && !r.resolved; });
    if (!revs.length) {
      toast(L3('Não há alterações controladas para revisar.',
        'There are no tracked changes to review.',
        'No hay cambios controlados para revisar.'));
      return false;
    }
    var idx = F().revisionIndex || 0;
    idx = (idx + dir + revs.length) % revs.length;
    F().revisionIndex = idx;
    var rev = revs[idx];
    toast(L3('Alteração ' + (idx + 1) + ' de ' + revs.length + ': ' + (rev.text || rev.type || ''),
      'Change ' + (idx + 1) + ' of ' + revs.length + ': ' + (rev.text || rev.type || ''),
      'Cambio ' + (idx + 1) + ' de ' + revs.length + ': ' + (rev.text || rev.type || '')));
    saveOnly();
    return true;
  }

  /* ---------- Ajuda real ---------- */
  function helpDialog(kind) {
    var titles = {
      support: L3('Suporte', 'Support', 'Soporte'),
      comments: L3('Comentários', 'Comments', 'Comentarios'),
      accessibility: L3('Acessibilidade', 'Accessibility', 'Accesibilidad'),
      news: L3('Novidades', 'What is new', 'Novedades')
    };
    var bodies = {
      support: L3('A Lunexia funciona 100% neste aparelho, sem servidor. Seus documentos salvam ao tocar em Salvar rascunho. Para falar com a equipe, use o Instagram @lunexia_lunia.',
        'Lunexia runs 100% on this device, with no server. Your documents save automatically in the browser. To reach the team, use Instagram @lunexia_lunia.',
        'Lunexia funciona 100% en este aparato, sin servidor. Tus documentos se guardan automáticamente en el navegador. Para hablar con el equipo, usa Instagram @lunexia_lunia.'),
      comments: L3('Conte para a Lunia o que você achou. Seu comentário fica guardado neste aparelho e pode ser enviado pelo Instagram @lunexia_lunia.',
        'Tell Lunia what you think. Your comment stays on this device and can be sent via Instagram @lunexia_lunia.',
        'Cuéntale a Lunia qué te pareció. Tu comentario queda en este aparato y puede enviarse por Instagram @lunexia_lunia.'),
      accessibility: L3('A Lunexia tem Leitura Avançada com voz, alto contraste, sílabas e classes gramaticais; alvos de toque grandes; navegação por teclado; e respeito a “reduzir movimento”. Use Exibir → Leitura Avançada.',
        'Lunexia has Immersive Reader with voice, high contrast, syllables and parts of speech; large touch targets; keyboard navigation; and reduced-motion support. Use View → Immersive Reader.',
        'Lunexia tiene Lector inmersivo con voz, contraste alto, sílabas y categorías gramaticales; objetivos táctiles grandes; navegación por teclado; y respeto a “reducir movimiento”. Usa Vista → Lector inmersivo.'),
      news: L3('Novidades: abas contextuais de tabela, imagem e cabeçalho/rodapé; Emoji, Vídeo Online e Desenho; bordas e cor de página; Leitura Avançada com voz; modo escuro; contador de visitas discreto.',
        'What is new: contextual table, picture and header/footer tabs; Emoji, Online Video and Drawing; page borders and color; Immersive Reader with voice; dark mode; discreet visit counter.',
        'Novedades: pestañas contextuales de tabla, imagen y encabezado/pie; Emoji, Video en línea y Dibujo; bordes y color de página; Lector inmersivo con voz; modo oscuro; contador de visitas discreto.')
    };
    var extra = kind === 'comments'
      ? '<label>' + esc(L3('Seu comentário', 'Your comment', 'Tu comentario')) +
        '<textarea name="feedback" rows="4"></textarea></label>' : '';
    dialog(titles[kind] || titles.support,
      '<p>' + esc(bodies[kind] || bodies.support) + '</p>' + extra,
      [{ id: 'ok', label: kind === 'comments' ? L3('Guardar comentário', 'Save comment', 'Guardar comentario') : L3('Fechar', 'Close', 'Cerrar'), primary: true }],
      function (id, values) {
        if (kind === 'comments' && values.feedback) {
          var f = F();
          if (!Array.isArray(f.feedback)) f.feedback = [];
          f.feedback.push({ text: String(values.feedback).slice(0, 2000), at: Date.now() });
          saveOnly();
          toast(L3('Comentário guardado neste aparelho. Obrigada!',
            'Comment saved on this device. Thank you!',
            'Comentario guardado en este aparato. ¡Gracias!'));
        }
        return true;
      });
    return true;
  }

  /* ---------- Referências: sumário flutuante + notas ---------- */
  function tocBar() {
    var bar = document.querySelector('.fid-toc-bar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.className = 'fid-toc-bar'; bar.setAttribute('role', 'toolbar');
    bar.innerHTML =
      '<button type="button" data-fid-cmd="fid-toc-update">' + esc(L3('Atualizar sumário', 'Update contents', 'Actualizar contenido')) + '</button>' +
      '<button type="button" data-fid-cmd="fid-toc-options">' + esc(L3('Opções', 'Options', 'Opciones')) + '</button>' +
      '<button type="button" data-fid-cmd="fid-toc-remove">' + esc(L3('Remover sumário', 'Remove contents', 'Quitar contenido')) + '</button>';
    document.body.appendChild(bar);
    return bar;
  }
  function refreshTocBar() {
    var bar = tocBar();
    var node = selNode();
    var toc = node && node.closest ? node.closest('.word-toc,[data-word-toc]') : null;
    var b = body();
    var hasToc = !!(b && b.querySelector('.word-toc,[data-word-toc]'));
    bar.querySelectorAll('button').forEach(function (btn) {
      var cmd = btn.getAttribute('data-fid-cmd');
      btn.disabled = !toc && cmd !== 'fid-toc-options' ? true : !hasToc && cmd !== 'fid-toc-options';
      if (cmd === 'fid-toc-options') btn.disabled = false;
    });
    if (toc) {
      var r = toc.getBoundingClientRect();
      bar.style.left = Math.max(8, r.left) + 'px';
      bar.style.top = Math.max(8, r.top - 48) + 'px';
      bar.classList.add('is-visible');
    } else {
      bar.classList.remove('is-visible');
    }
    return !!toc;
  }
  function tocInsert() {
    var b = body();
    var heads = b ? b.querySelectorAll('h1,h2,h3') : [];
    if (!heads.length) {
      toast(L3('Adicione títulos (Título 1, 2 ou 3) para criar o sumário.',
        'Add headings (Heading 1, 2 or 3) to create the contents.',
        'Agrega títulos (Título 1, 2 o 3) para crear el contenido.'));
      return false;
    }
    return exec('ref.tocInsert');
  }
  function notesEditor(kind) {
    var notes = (W().notes || []).filter(function (n) { return !kind || n.kind === kind || (!n.kind && kind === 'footnote'); });
    var bar = document.querySelector('.fid-notes-editor');
    if (bar) bar.remove();
    bar = document.createElement('div');
    bar.className = 'fid-notes-editor';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', kind === 'endnote'
      ? L3('Notas de fim', 'Endnotes', 'Notas al final')
      : L3('Notas de rodapé', 'Footnotes', 'Notas al pie'));
    var idx = 0;
    function render() {
      var n = notes[idx];
      bar.innerHTML = '<strong>' + esc(kind === 'endnote'
        ? L3('Notas de fim', 'Endnotes', 'Notas al final')
        : L3('Notas de rodapé', 'Footnotes', 'Notas al pie')) + '</strong>' +
        '<button type="button" data-fid-note="prev">◀ ' + esc(L3('Anterior', 'Previous', 'Anterior')) + '</button>' +
        '<span>' + (notes.length ? (idx + 1) + '/' + notes.length : '0/0') + '</span>' +
        '<button type="button" data-fid-note="next">' + esc(L3('Seguinte', 'Next', 'Siguiente')) + ' ▶</button>' +
        '<textarea rows="2" ' + (n ? '' : 'disabled') + ' placeholder="' +
        esc(notes.length ? '' : L3('Nenhuma nota ainda. Use Referências → Inserir nota.',
          'No notes yet. Use References → Insert note.',
          'Aún no hay notas. Usa Referencias → Insertar nota.')) + '">' +
        esc(n ? (n.text || '') : '') + '</textarea>' +
        '<button type="button" data-fid-note="close">✕</button>';
      var ta = bar.querySelector('textarea');
      if (ta && n) ta.addEventListener('input', function () { n.text = ta.value; saveOnly(); });
    }
    render();
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-fid-note]'); if (!btn) return;
      var act = btn.getAttribute('data-fid-note');
      if (act === 'close') bar.remove();
      else if (act === 'prev' && notes.length) { idx = (idx - 1 + notes.length) % notes.length; render(); }
      else if (act === 'next' && notes.length) { idx = (idx + 1) % notes.length; render(); }
    });
    document.body.appendChild(bar);
    return true;
  }

  /* ---------- Tabela contextual ---------- */
  function activeCell() {
    var node = selNode();
    var cell = node && node.closest ? node.closest('td,th') : null;
    if (cell) return cell;
    var b = body();
    return b ? b.querySelector('td,th') : null;
  }
  function activeTable() {
    var cell = activeCell();
    if (cell) return cell.closest('table');
    var b = body();
    return b ? b.querySelector('table') : null;
  }
  function noTable() {
    toast(L3('Clique dentro de uma tabela primeiro.', 'Click inside a table first.', 'Haz clic dentro de una tabla primero.'));
    return false;
  }
  function tblToggle(cls, onMsg, offMsg) {
    var t = activeTable(); if (!t) return noTable();
    var on = t.classList.toggle(cls);
    changed();
    toast(on ? onMsg : offMsg);
    return true;
  }
  function tblHeaderRow() {
    var t = activeTable(); if (!t) return noTable();
    var first = t.rows[0]; if (!first) return false;
    var isHeader = first.cells[0] && first.cells[0].tagName === 'TH';
    Array.prototype.forEach.call(first.cells, function (c) {
      var n = document.createElement(isHeader ? 'td' : 'th');
      n.innerHTML = c.innerHTML;
      ['colspan', 'rowspan', 'style', 'class'].forEach(function (a) {
        if (c.getAttribute(a)) n.setAttribute(a, c.getAttribute(a));
      });
      c.parentNode.replaceChild(n, c);
    });
    t.classList.toggle('fid-tbl-header', !isHeader);
    changed();
    return true;
  }
  function tblStyle(n) {
    var t = activeTable(); if (!t) return noTable();
    t.className = t.className.replace(/\bfid-tbl-style-\d\b/g, '').trim();
    if (n > 0) t.classList.add('fid-tbl-style-' + n);
    changed();
    return true;
  }
  function tblBordersDialog(args) {
    var t = activeTable(); if (!t) return noTable();
    function apply(v) {
      var scope = v.scope || 'table';
      var css = v.style === 'none' ? 'none'
        : (Number(v.width) || 1) + 'px ' + (v.line || 'solid') + ' ' + (v.color || '#5b4bc4');
      var targets = scope === 'cell' ? [activeCell()]
        : Array.prototype.slice.call(t.querySelectorAll('td,th'));
      if (scope === 'table') t.style.border = css === 'none' ? '' : css;
      targets.forEach(function (c) { if (c) c.style.border = css === 'none' ? '' : css; });
      changed();
      return true;
    }
    if (args && args.style) return apply(args);
    dialog(L3('Bordas da tabela', 'Table borders', 'Bordes de tabla'),
      '<label>' + esc(L3('Aplicar a', 'Apply to', 'Aplicar a')) + '<select name="scope">' +
      '<option value="table">' + esc(L3('Tabela inteira', 'Whole table', 'Tabla entera')) + '</option>' +
      '<option value="cell">' + esc(L3('Célula atual', 'Current cell', 'Celda actual')) + '</option></select></label>' +
      '<label>' + esc(L3('Estilo', 'Style', 'Estilo')) + '<select name="line">' +
      '<option value="solid">' + esc(L3('Sólida', 'Solid', 'Sólida')) + '</option>' +
      '<option value="dashed">' + esc(L3('Tracejada', 'Dashed', 'Discontinua')) + '</option>' +
      '<option value="dotted">' + esc(L3('Pontilhada', 'Dotted', 'Punteada')) + '</option>' +
      '<option value="double">' + esc(L3('Dupla', 'Double', 'Doble')) + '</select></label>' +
      '<label>' + esc(L3('Cor', 'Color', 'Color')) + ' <input type="color" name="color" value="#5b4bc4"></label>' +
      '<label>' + esc(L3('Largura (px)', 'Width (px)', 'Ancho (px)')) + ' <input type="text" name="width" value="1"></label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'none', label: L3('Sem bordas', 'No borders', 'Sin bordes') },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) {
        if (id === 'ok') apply(values);
        else if (id === 'none') apply({ style: 'none', scope: values.scope });
        return true;
      });
    return true;
  }
  function tblShadingDialog(args) {
    var t = activeTable(); if (!t) return noTable();
    function apply(color, scope) {
      var targets = scope === 'table'
        ? Array.prototype.slice.call(t.querySelectorAll('td,th'))
        : [activeCell()];
      targets.forEach(function (c) { if (c) c.style.background = color || ''; });
      changed();
      return true;
    }
    if (args && args.color != null) return apply(args.color, args.scope);
    dialog(L3('Sombreamento', 'Shading', 'Sombreado'),
      '<label>' + esc(L3('Aplicar a', 'Apply to', 'Aplicar a')) + '<select name="scope">' +
      '<option value="cell">' + esc(L3('Célula atual', 'Current cell', 'Celda actual')) + '</option>' +
      '<option value="table">' + esc(L3('Tabela inteira', 'Whole table', 'Tabla entera')) + '</option></select></label>' +
      '<label>' + esc(L3('Cor', 'Color', 'Color')) + ' <input type="color" name="color" value="#e7e2ff"></label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'none', label: L3('Sem sombreamento', 'No shading', 'Sin sombreado') },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) {
        if (id === 'ok') apply(values.color, values.scope);
        else if (id === 'none') apply('', values.scope);
        return true;
      });
    return true;
  }
  function tblInsert(dir) {
    var cell = activeCell(), t = activeTable();
    if (!cell || !t) return noTable();
    var row = cell.parentNode;
    if (dir === 'above' || dir === 'below') {
      var cols = row.cells.length;
      var nr = document.createElement('tr');
      for (var i = 0; i < cols; i++) nr.innerHTML += '<td><br></td>';
      if (dir === 'above') row.parentNode.insertBefore(nr, row);
      else row.parentNode.insertBefore(nr, row.nextSibling);
    } else {
      var idx = cell.cellIndex;
      Array.prototype.forEach.call(t.rows, function (r) {
        var c = document.createElement(r.cells[idx] && r.cells[idx].tagName === 'TH' ? 'th' : 'td');
        c.innerHTML = '<br>';
        if (dir === 'left') r.insertBefore(c, r.cells[idx] || null);
        else r.insertBefore(c, r.cells[idx] ? r.cells[idx].nextSibling : null);
      });
    }
    changed();
    return true;
  }
  function tblDeleteMenu(anchor) {
    menu(anchor, [
      { cmd: 'fid-tbl-delete-table', icon: '▦', label: L3('Excluir tabela', 'Delete table', 'Eliminar tabla') },
      { cmd: 'fid-tbl-delete-row', icon: '☰', label: L3('Excluir linha', 'Delete row', 'Eliminar fila') },
      { cmd: 'fid-tbl-delete-col', icon: '▥', label: L3('Excluir coluna', 'Delete column', 'Eliminar columna') }
    ]);
    return true;
  }
  function tblMerge() {
    var cell = activeCell(); if (!cell) return noTable();
    var row = cell.parentNode;
    var next = row.cells[cell.cellIndex + 1];
    if (!next) {
      toast(L3('Não há célula à direita para mesclar.', 'No cell to the right to merge.', 'No hay celda a la derecha para combinar.'));
      return false;
    }
    cell.colSpan = (cell.colSpan || 1) + (next.colSpan || 1);
    if (next.textContent.trim()) cell.innerHTML += ' ' + next.innerHTML;
    next.remove();
    changed();
    return true;
  }
  function tblSplit() {
    var cell = activeCell(); if (!cell) return noTable();
    if ((cell.colSpan || 1) > 1) {
      cell.colSpan = cell.colSpan - 1;
      var c = document.createElement(cell.tagName.toLowerCase());
      c.innerHTML = '<br>';
      cell.parentNode.insertBefore(c, cell.nextSibling);
      changed();
      return true;
    }
    toast(L3('Esta célula não está mesclada.', 'This cell is not merged.', 'Esta celda no está combinada.'));
    return false;
  }
  function tblAlign9(anchor) {
    var items = [{ head: L3('Alinhamento da célula', 'Cell alignment', 'Alineación de celda') }];
    ['top', 'middle', 'bottom'].forEach(function (v) {
      ['left', 'center', 'right'].forEach(function (h) {
        items.push({ cmd: 'fid-tbl-align-set', args: v + '-' + h, icon: '⊞',
          label: v + ' / ' + h });
      });
    });
    menu(anchor, items);
    return true;
  }
  function tblCellSizeDialog(args) {
    var cell = activeCell(); if (!cell) return noTable();
    function apply(w, h) {
      if (w) cell.style.width = Number(w) + 'cm';
      if (h) cell.parentNode.style.height = Number(h) + 'cm';
      changed();
      return true;
    }
    if (args && (args.width || args.height)) return apply(args.width, args.height);
    dialog(L3('Tamanho da célula', 'Cell size', 'Tamaño de celda'),
      '<label>' + esc(L3('Largura (cm)', 'Width (cm)', 'Ancho (cm)')) + ' <input type="text" name="width" value="4"></label>' +
      '<label>' + esc(L3('Altura da linha (cm)', 'Row height (cm)', 'Alto de fila (cm)')) + ' <input type="text" name="height" value="1"></label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) { if (id === 'ok') apply(values.width, values.height); return true; });
    return true;
  }
  function tblAutofitMenu(anchor) {
    menu(anchor, [
      { cmd: 'fid-tbl-autofit-set', args: 'content', icon: '⇔', label: L3('Ajustar ao conteúdo', 'AutoFit contents', 'Autoajustar al contenido') },
      { cmd: 'fid-tbl-autofit-set', args: 'window', icon: '▭', label: L3('Ajustar à janela', 'AutoFit window', 'Autoajustar a la ventana') },
      { cmd: 'fid-tbl-autofit-set', args: 'fixed', icon: '▦', label: L3('Largura fixa', 'Fixed width', 'Ancho fijo') }
    ]);
    return true;
  }
  function tblDistribute() {
    var t = activeTable(); if (!t) return noTable();
    var cols = t.rows[0] ? t.rows[0].cells.length : 0;
    if (cols) {
      Array.prototype.forEach.call(t.rows, function (r) {
        Array.prototype.forEach.call(r.cells, function (c) { c.style.width = (100 / cols) + '%'; });
      });
    }
    var h = 100 / Math.max(1, t.rows.length);
    Array.prototype.forEach.call(t.rows, function (r) { r.style.height = h + '%'; });
    changed();
    toast(L3('Linhas e colunas distribuídas igualmente.', 'Rows and columns distributed evenly.', 'Filas y columnas distribuidas por igual.'));
    return true;
  }
  function tblPropertiesDialog(args) {
    var t = activeTable(); if (!t) return noTable();
    function apply(v) {
      if (v.width) t.style.width = Number(v.width) + '%';
      t.style.marginLeft = v.align === 'center' ? 'auto' : '';
      t.style.marginRight = v.align === 'center' ? 'auto' : '';
      if (v.repeatHeader) t.classList.add('fid-tbl-repeat-header');
      else t.classList.remove('fid-tbl-repeat-header');
      changed();
      return true;
    }
    if (args && (args.width || args.align)) return apply(args);
    dialog(L3('Propriedades da tabela', 'Table properties', 'Propiedades de tabla'),
      '<label>' + esc(L3('Largura (%)', 'Width (%)', 'Ancho (%)')) + ' <input type="text" name="width" value="100"></label>' +
      '<label>' + esc(L3('Alinhamento', 'Alignment', 'Alineación')) + '<select name="align">' +
      '<option value="left">' + esc(L3('Esquerda', 'Left', 'Izquierda')) + '</option>' +
      '<option value="center">' + esc(L3('Centro', 'Center', 'Centro')) + '</option></select></label>' +
      '<label class="fid-check"><input type="checkbox" name="repeatHeader"> ' +
      esc(L3('Repetir linha de cabeçalho', 'Repeat header row', 'Repetir fila de encabezado')) + '</label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) { if (id === 'ok') apply(values); return true; });
    return true;
  }

  /* ---------- Imagem contextual ---------- */
  function activeImage() {
    var node = selNode();
    var img = node && node.closest ? node.closest('img') : null;
    if (img) return img;
    var b = body();
    var sel = b && b.querySelector('img.word-selected,img.fid-selected');
    return sel || (b ? b.querySelector('img') : null);
  }
  function noImage() {
    toast(L3('Clique em uma imagem primeiro.', 'Click a picture first.', 'Haz clic en una imagen primero.'));
    return false;
  }
  function imgStyle(kind) {
    var img = activeImage(); if (!img) return noImage();
    img.classList.remove('fid-img-frame', 'fid-img-round', 'fid-img-shadow');
    if (kind) img.classList.add('fid-img-' + kind);
    changed();
    return true;
  }
  function imgBorderDialog(args) {
    var img = activeImage(); if (!img) return noImage();
    function apply(v) {
      img.style.border = v.style === 'none' ? ''
        : (Number(v.width) || 2) + 'px ' + (v.line || 'solid') + ' ' + (v.color || '#5b4bc4');
      changed();
      return true;
    }
    if (args && args.color) return apply(args);
    dialog(L3('Borda da imagem', 'Picture border', 'Borde de imagen'),
      '<label>' + esc(L3('Cor', 'Color', 'Color')) + ' <input type="color" name="color" value="#5b4bc4"></label>' +
      '<label>' + esc(L3('Largura (px)', 'Width (px)', 'Ancho (px)')) + ' <input type="text" name="width" value="3"></label>' +
      '<label>' + esc(L3('Estilo', 'Style', 'Estilo')) + '<select name="line">' +
      '<option value="solid">' + esc(L3('Sólida', 'Solid', 'Sólida')) + '</option>' +
      '<option value="dashed">' + esc(L3('Tracejada', 'Dashed', 'Discontinua')) + '</option>' +
      '<option value="double">' + esc(L3('Dupla', 'Double', 'Doble')) + '</select></label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'none', label: L3('Sem borda', 'No border', 'Sin borde') },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) {
        if (id === 'ok') apply(values);
        else if (id === 'none') apply({ style: 'none' });
        return true;
      });
    return true;
  }
  function imgWrapMenu(anchor) {
    menu(anchor, [
      { head: L3('Quebra de texto', 'Wrap text', 'Ajuste de texto') },
      { cmd: 'fid-img-wrap-set', args: 'inline', icon: '☰', label: L3('Alinhado ao texto', 'In line with text', 'En línea con el texto') },
      { cmd: 'fid-img-wrap-set', args: 'square-left', icon: '◧', label: L3('Quadrado à esquerda (texto reflui)', 'Square left (text reflows)', 'Cuadrado a la izquierda') },
      { cmd: 'fid-img-wrap-set', args: 'square-right', icon: '◨', label: L3('Quadrado à direita (texto reflui)', 'Square right (text reflows)', 'Cuadrado a la derecha') },
      { cmd: 'fid-img-wrap-set', args: 'top-bottom', icon: '▤', label: L3('Superior e inferior', 'Top and bottom', 'Arriba y abajo') },
      { cmd: 'fid-img-wrap-set', args: 'front', icon: '⬆', label: L3('Na frente do texto', 'In front of text', 'Delante del texto') },
      { cmd: 'fid-img-wrap-set', args: 'behind', icon: '⬇', label: L3('Atrás do texto', 'Behind text', 'Detrás del texto') }
    ]);
    return true;
  }
  function imgWrapSet(mode) {
    var img = activeImage(); if (!img) return noImage();
    img.style.cssFloat = ''; img.style.position = ''; img.style.zIndex = '';
    img.style.display = ''; img.style.margin = '';
    if (mode === 'square-left') { img.style.cssFloat = 'left'; img.style.margin = '0 14px 10px 0'; }
    else if (mode === 'square-right') { img.style.cssFloat = 'right'; img.style.margin = '0 0 10px 14px'; }
    else if (mode === 'top-bottom') { img.style.display = 'block'; img.style.margin = '10px auto'; }
    else if (mode === 'front') { img.style.position = 'relative'; img.style.zIndex = '5'; }
    else if (mode === 'behind') { img.style.position = 'relative'; img.style.zIndex = '-1'; img.style.opacity = img.style.opacity || '0.85'; }
    img.setAttribute('data-wrap', mode);
    changed();
    return true;
  }
  function imgAlignMenu(anchor) {
    menu(anchor, [
      { cmd: 'fid-img-align-set', args: 'left', icon: '⇤', label: L3('Esquerda', 'Left', 'Izquierda') },
      { cmd: 'fid-img-align-set', args: 'center', icon: '↔', label: L3('Centro', 'Center', 'Centro') },
      { cmd: 'fid-img-align-set', args: 'right', icon: '⇥', label: L3('Direita', 'Right', 'Derecha') }
    ]);
    return true;
  }
  function imgRotateMenu(anchor) {
    menu(anchor, [
      { cmd: 'fid-img-rotate-set', args: '90', icon: '⟳', label: L3('Girar 90°', 'Rotate 90°', 'Girar 90°') },
      { cmd: 'fid-img-rotate-set', args: '-90', icon: '⟲', label: L3('Girar −90°', 'Rotate −90°', 'Girar −90°') },
      { cmd: 'fid-img-rotate-set', args: '180', icon: '↻', label: L3('Girar 180°', 'Rotate 180°', 'Girar 180°') },
      { cmd: 'fid-img-flip', args: 'h', icon: '⇋', label: L3('Inverter horizontal', 'Flip horizontal', 'Voltear horizontal') },
      { cmd: 'fid-img-flip', args: 'v', icon: '⇅', label: L3('Inverter vertical', 'Flip vertical', 'Voltear vertical') },
      { cmd: 'fid-img-rotate-set', args: '0', icon: '↺', label: L3('Endireitar', 'Straighten', 'Enderezar') }
    ]);
    return true;
  }
  function imgTransform(img) {
    var rot = Number(img.getAttribute('data-rotate') || 0);
    var fh = img.getAttribute('data-flip-h') === '1' ? -1 : 1;
    var fv = img.getAttribute('data-flip-v') === '1' ? -1 : 1;
    img.style.transform = 'rotate(' + rot + 'deg) scale(' + fh + ',' + fv + ')';
  }
  function imgCropDialog(args) {
    var img = activeImage(); if (!img) return noImage();
    function apply(pct) {
      var p = Math.max(0, Math.min(45, Number(pct) || 0));
      img.style.clipPath = p ? 'inset(' + p + '% ' + p + '% ' + p + '% ' + p + '%)' : '';
      img.setAttribute('data-crop', String(p));
      changed();
      return true;
    }
    if (args && args.pct != null) return apply(args.pct);
    dialog(L3('Cortar imagem', 'Crop picture', 'Recortar imagen'),
      '<label>' + esc(L3('Cortar das bordas (%)', 'Crop from edges (%)', 'Recortar de los bordes (%)')) +
      ' <input type="text" name="pct" value="' + esc(img.getAttribute('data-crop') || '10') + '"></label>',
      [{ id: 'ok', label: L3('Cortar', 'Crop', 'Recortar'), primary: true },
       { id: 'none', label: L3('Sem corte', 'No crop', 'Sin recorte') },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) {
        if (id === 'ok') apply(values.pct);
        else if (id === 'none') apply(0);
        return true;
      });
    return true;
  }
  function imgSizeDialog(args) {
    var img = activeImage(); if (!img) return noImage();
    function apply(v) {
      var w = Number(v.width), h = Number(v.height);
      if (w > 0) img.style.width = w + 'cm';
      if (v.lock) img.style.height = 'auto';
      else if (h > 0) img.style.height = h + 'cm';
      img.style.maxWidth = '100%';
      changed();
      return true;
    }
    if (args && (args.width || args.height)) return apply(args);
    dialog(L3('Tamanho da imagem', 'Picture size', 'Tamaño de imagen'),
      '<label>' + esc(L3('Largura (cm)', 'Width (cm)', 'Ancho (cm)')) + ' <input type="text" name="width" value="10"></label>' +
      '<label>' + esc(L3('Altura (cm)', 'Height (cm)', 'Alto (cm)')) + ' <input type="text" name="height" value="7"></label>' +
      '<label class="fid-check"><input type="checkbox" name="lock" checked> ' +
      esc(L3('Fixar proporção', 'Lock aspect ratio', 'Bloquear relación de aspecto')) + '</label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) { if (id === 'ok') apply(values); return true; });
    return true;
  }
  function imgFormatPanel() {
    var img = activeImage(); if (!img) return noImage();
    closeOverlay();
    var panel = document.createElement('aside');
    panel.className = 'fid-format-panel';
    panel.setAttribute('aria-label', L3('Formatar imagem', 'Format picture', 'Formato de imagen'));
    panel.innerHTML = '<div class="fid-panel-head"><strong>' + esc(L3('Formatar imagem', 'Format picture', 'Formato de imagen')) +
      '</strong><button type="button" data-fid-panel-close>✕</button></div>' +
      '<label>' + esc(L3('Linha (cor da borda)', 'Line (border color)', 'Línea (color de borde)')) +
      ' <input type="color" data-fid-fmt="border" value="#5b4bc4"></label>' +
      '<label>' + esc(L3('Largura (cm)', 'Width (cm)', 'Ancho (cm)')) + ' <input type="text" data-fid-fmt="width" value="10"></label>' +
      '<label>' + esc(L3('Posição', 'Position', 'Posición')) + '<select data-fid-fmt="position">' +
      '<option value="inline">' + esc(L3('Alinhado', 'In line', 'En línea')) + '</option>' +
      '<option value="square-left">' + esc(L3('Quadrado esquerda', 'Square left', 'Cuadrado izquierda')) + '</option>' +
      '<option value="square-right">' + esc(L3('Quadrado direita', 'Square right', 'Cuadrado derecha')) + '</option>' +
      '<option value="front">' + esc(L3('Na frente', 'In front', 'Delante')) + '</option>' +
      '<option value="behind">' + esc(L3('Atrás', 'Behind', 'Detrás')) + '</option></select></label>' +
      '<label>' + esc(L3('Texto alternativo', 'Alt text', 'Texto alternativo')) +
      ' <input type="text" data-fid-fmt="alt" value="' + esc(img.alt || '') + '"></label>' +
      '<label class="fid-check"><input type="checkbox" data-fid-fmt="decorative"' +
      (img.getAttribute('data-decorative') === '1' ? ' checked' : '') + '> ' +
      esc(L3('Decorativa', 'Decorative', 'Decorativa')) + '</label>' +
      '<label>' + esc(L3('Brilho', 'Brightness', 'Brillo')) + ' <input type="range" min="50" max="150" value="100" data-fid-fmt="brightness"></label>' +
      '<label>' + esc(L3('Contraste', 'Contrast', 'Contraste')) + ' <input type="range" min="50" max="150" value="100" data-fid-fmt="contrast"></label>' +
      '<label>' + esc(L3('Cor (saturação)', 'Color (saturation)', 'Color (saturación)')) + ' <input type="range" min="0" max="200" value="100" data-fid-fmt="saturate"></label>' +
      '<label>' + esc(L3('Transparência', 'Transparency', 'Transparencia')) + ' <input type="range" min="0" max="90" value="0" data-fid-fmt="transparency"></label>';
    document.body.appendChild(panel);
    function apply() {
      var get = function (k) { return panel.querySelector('[data-fid-fmt="' + k + '"]'); };
      img.style.border = '3px solid ' + get('border').value;
      var w = Number(get('width').value);
      if (w > 0) { img.style.width = w + 'cm'; img.style.height = 'auto'; img.style.maxWidth = '100%'; }
      img.alt = get('alt').value;
      img.setAttribute('data-decorative', get('decorative').checked ? '1' : '0');
      img.style.filter = 'brightness(' + get('brightness').value + '%) contrast(' +
        get('contrast').value + '%) saturate(' + get('saturate').value + '%)';
      img.style.opacity = String(1 - Number(get('transparency').value) / 100);
      imgWrapSet(get('position').value);
    }
    panel.addEventListener('input', apply);
    panel.addEventListener('change', apply);
    panel.querySelector('[data-fid-panel-close]').addEventListener('click', function () { panel.remove(); });
    return true;
  }
  function imgAltDialog(args) {
    var img = activeImage(); if (!img) return noImage();
    function apply(alt, decorative) {
      img.alt = decorative ? '' : String(alt || '');
      img.setAttribute('data-decorative', decorative ? '1' : '0');
      changed();
      return true;
    }
    if (args && (args.alt != null || args.decorative)) return apply(args.alt, args.decorative);
    dialog(L3('Texto alternativo', 'Alt text', 'Texto alternativo'),
      '<label>' + esc(L3('Descrição da imagem', 'Picture description', 'Descripción de la imagen')) +
      '<textarea name="alt" rows="3">' + esc(img.alt || '') + '</textarea></label>' +
      '<label class="fid-check"><input type="checkbox" name="decorative"' +
      (img.getAttribute('data-decorative') === '1' ? ' checked' : '') + '> ' +
      esc(L3('Marcar como decorativa', 'Mark as decorative', 'Marcar como decorativa')) + '</label>',
      [{ id: 'ok', label: L3('Salvar', 'Save', 'Guardar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) { if (id === 'ok') apply(values.alt, values.decorative); return true; });
    return true;
  }
  function imgSourceMenu(anchor) {
    menu(anchor, [
      { head: L3('Fonte da imagem', 'Picture source', 'Origen de la imagen') },
      { cmd: 'fid-img-source-device', icon: '📱', label: L3('Este dispositivo', 'This device', 'Este dispositivo') },
      { cmd: 'fid-img-source-stock', icon: '🌐', label: L3('Imagens de estoque/web (Wikimedia)', 'Stock/web images (Wikimedia)', 'Imágenes de stock/web (Wikimedia)') },
      { cmd: 'fid-img-source-library', icon: '☁️', label: L3('Minha biblioteca Lunexia (equivalente OneDrive)', 'My Lunexia library (OneDrive equivalent)', 'Mi biblioteca Lunexia (equivalente OneDrive)') }
    ]);
    return true;
  }
  function imgLibrary() {
    var p = project();
    var imgs = [];
    try {
      (state.projects || []).forEach(function (pr) {
        var html = pr.docHtml || '';
        var m = html.match(/<img[^>]+src="([^"]+)"/g) || [];
        m.forEach(function (tag) {
          var src = (tag.match(/src="([^"]+)"/) || [])[1];
          if (src) imgs.push(src);
        });
      });
    } catch (e) {}
    if (!imgs.length) {
      toast(L3('Sua biblioteca Lunexia ainda não tem imagens. Insira uma do dispositivo ou da web primeiro.',
        'Your Lunexia library has no pictures yet. Insert one from this device or the web first.',
        'Tu biblioteca Lunexia aún no tiene imágenes. Inserta una del dispositivo o de la web primero.'));
      return false;
    }
    dialog(L3('Minha biblioteca Lunexia', 'My Lunexia library', 'Mi biblioteca Lunexia'),
      '<div class="fid-library">' + imgs.slice(0, 24).map(function (src, i) {
        return '<button type="button" data-fid-lib="' + i + '"><img alt="" src="' + esc(src) + '"></button>';
      }).join('') + '</div>',
      [{ id: 'close', label: L3('Fechar', 'Close', 'Cerrar') }]);
    document.querySelectorAll('[data-fid-lib]').forEach(function (b) {
      b.addEventListener('click', function () {
        var src = imgs[Number(b.getAttribute('data-fid-lib'))];
        insertHtml('<p><img class="word-obj" data-word-obj="picture" alt="" src="' + esc(src) + '" style="max-width:100%"></p><p><br></p>');
        closeOverlay();
      });
    });
    return true;
  }

  /* ---------- Cabeçalho e Rodapé contextual ---------- */
  function hfEdit(which) {
    var f = F();
    f.hfEditing = which;
    document.body.classList.add('fid-hf-editing');
    refreshContextual();
    var cur = S()[which] || '';
    dialog(which === 'header'
      ? L3('Editar cabeçalho', 'Edit header', 'Editar encabezado')
      : L3('Editar rodapé', 'Edit footer', 'Editar pie'),
      '<label>' + esc(L3('Texto', 'Text', 'Texto')) + '<input type="text" name="text" value="' + esc(cur) + '"></label>' +
      '<p class="fid-hint">' + esc(L3('O corpo do documento fica esmaecido enquanto você edita.',
        'The document body is dimmed while you edit.',
        'El cuerpo del documento se atenúa mientras editas.')) + '</p>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) {
        if (id === 'ok') { S()[which] = values.text; saveOnly(); }
        return true;
      });
    return true;
  }
  function hfClose() {
    F().hfEditing = '';
    document.body.classList.remove('fid-hf-editing');
    refreshContextual();
    toast(L3('Visualização de cabeçalho e rodapé fechada.',
      'Header and footer view closed.',
      'Vista de encabezado y pie cerrada.'));
    return true;
  }
  function hfOptionsDialog(args) {
    function apply(v) {
      var f = F();
      f.headerDistance = Number(v.headerDistance) || 1.25;
      f.footerDistance = Number(v.footerDistance) || 1.25;
      f.hfTemplate = v.template || '';
      if (v.template === 'lunexia') {
        S().header = '🌙 Lunexia';
        S().footer = L3('Feito com a Lunexia', 'Made with Lunexia', 'Hecho con Lunexia');
      } else if (v.template === 'title') {
        S().header = (project() && project().title) || '';
      }
      saveOnly();
      return true;
    }
    if (args && (args.headerDistance || args.template)) return apply(args);
    dialog(L3('Opções de cabeçalho e rodapé', 'Header & footer options', 'Opciones de encabezado y pie'),
      '<label>' + esc(L3('Distância do cabeçalho (cm)', 'Header distance (cm)', 'Distancia del encabezado (cm)')) +
      ' <input type="text" name="headerDistance" value="' + esc(F().headerDistance || 1.25) + '"></label>' +
      '<label>' + esc(L3('Distância do rodapé (cm)', 'Footer distance (cm)', 'Distancia del pie (cm)')) +
      ' <input type="text" name="footerDistance" value="' + esc(F().footerDistance || 1.25) + '"></label>' +
      '<label>' + esc(L3('Modelo', 'Template', 'Plantilla')) + '<select name="template">' +
      '<option value="">' + esc(L3('Nenhum', 'None', 'Ninguno')) + '</option>' +
      '<option value="lunexia">🌙 Lunexia</option>' +
      '<option value="title">' + esc(L3('Título do documento', 'Document title', 'Título del documento')) + '</option></select></label>',
      [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
       { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
      function (id, values) { if (id === 'ok') apply(values); return true; });
    return true;
  }

  /* ---------- decorações de página / cabeçalho / rodapé ---------- */
  var decorating = false;
  function decorate() {
    if (decorating) return;
    decorating = true;
    try {
      var f = F(), s = S(), b = body();
      document.body.classList.toggle('fid-dark', !!f.darkMode);
      document.body.classList.toggle('fid-page-dark', !!f.pageDark);
      document.body.classList.toggle('fid-ribbon-single', !!f.ribbonSingle);
      document.body.classList.toggle('fid-hf-editing', !!f.hfEditing);
      var stage = $('odStage');
      if (stage) stage.classList.toggle('fid-hide-hf', f.showHeaderFooter === false);
      if (!b) return;
      var sheets = b.querySelectorAll('.word-sheet');
      var total = Math.max(1, sheets.length);
      sheets.forEach(function (sheet, i) {
        sheet.classList.remove('fid-border-all', 'fid-border-box', 'fid-border-shadow', 'fid-border-3d');
        var pb = f.pageBorder;
        if (pb && pb.style && pb.style !== 'none') {
          sheet.classList.add('fid-border-' + pb.style);
          sheet.style.setProperty('--fid-border-color', pb.color || '#5b4bc4');
          sheet.style.setProperty('--fid-border-width', (Number(pb.width) || 2) + 'px');
          sheet.style.setProperty('--fid-border-line', pb.line || 'solid');
        }
        if (f.pageColor) sheet.style.background = f.pageColor;
        else if (!f.pageDark) sheet.style.background = '';
        var head = sheet.querySelector('.word-sheet-header');
        var foot = sheet.querySelector('.word-sheet-footer');
        var isFirst = i === 0, isEven = (i + 1) % 2 === 0;
        function hfText(which, fallback) {
          if (isFirst && f.differentFirst) return f[which + 'First'] || '';
          if (f.differentOddEven && isEven) return f[which + 'Even'] || fallback || '';
          return fallback || '';
        }
        if (head && (f.differentFirst || f.differentOddEven)) {
          head.textContent = hfText('header', s.header);
          head.style.display = f.showHeaderFooter === false ? 'none' : '';
        }
        if (foot && (f.differentFirst || f.differentOddEven)) {
          var base = hfText('footer', s.footer);
          var num = s.pageNumber && s.pageNumber.show !== false && s.pageNumbers !== false
            ? L3('Página ', 'Page ', 'Página ') + (i + 1) + L3(' de ', ' of ', ' de ') + total : '';
          foot.textContent = [base, num].filter(Boolean).join('  ·  ');
          foot.style.display = f.showHeaderFooter === false ? 'none' : '';
        }
        if (head) head.style.paddingTop = f.headerDistance ? f.headerDistance + 'cm' : '';
        if (foot) foot.style.paddingBottom = f.footerDistance ? f.footerDistance + 'cm' : '';
      });
      b.querySelectorAll('[data-page-count]').forEach(function (el) { el.textContent = String(total); });
      b.querySelectorAll('.word-footnote,.word-endnote').forEach(function (el) {
        var isEnd = el.classList.contains('word-endnote');
        el.style.display = (isEnd ? f.showEndnotes === false : f.showFootnotes === false) ? 'none' : '';
      });
      enhanceVideos();
      applyCommentFilter();
    } catch (e) { /* decoração nunca quebra o editor */ }
    decorating = false;
  }
  function refreshContextual() {
    var node = selNode();
    var inTable = !!(node && node.closest && node.closest('td,th'));
    var inImg = !!(node && node.closest && node.closest('img')) ||
      !!(body() && body().querySelector('img.word-selected'));
    var inHf = !!F().hfEditing ||
      !!(node && node.closest && node.closest('.word-sheet-header,.word-sheet-footer,#odHeader,#odFooter'));
    var show = { 'table-design': inTable, 'table-layout': inTable, 'picture': inImg, 'headerfooter': inHf };
    document.querySelectorAll('[data-fid-tab]').forEach(function (tab) {
      tab.classList.toggle('is-visible', !!show[tab.getAttribute('data-fid-tab')]);
    });
    if (!inTable && !inImg && !inHf) {
      document.querySelectorAll('.fid-context-pane.is-open').forEach(function (p) {
        p.classList.remove('is-open');
      });
    }
    refreshTocBar();
    decorate();
    return show;
  }

  /* ---------- comportamentos observados no Word real ---------- */
  var lastAction = '';
  function floatCommentBtn() {
    var btn = document.querySelector('.fid-float-comment');
    if (btn) return btn;
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'fid-float-comment';
    btn.setAttribute('data-fid-cmd', 'fid-float-new-comment');
    btn.textContent = '💬 ' + L3('Novo Comentário', 'New Comment', 'Nuevo comentario');
    reg('fid-float-new-comment', btn.textContent);
    document.body.appendChild(btn);
    return btn;
  }
  function refreshFloatComment() {
    var btn = floatCommentBtn();
    var text = selText();
    if (!text) { btn.classList.remove('is-visible'); return false; }
    try {
      var sel = window.getSelection();
      var rect = sel.getRangeAt(0).getBoundingClientRect();
      btn.style.left = Math.max(8, rect.left) + 'px';
      btn.style.top = Math.max(8, rect.bottom + 8) + 'px';
    } catch (e) {}
    btn.classList.add('is-visible');
    return true;
  }
  function contextMenu(e) {
    var b = body();
    if (!b || !b.contains(e.target)) return;
    e.preventDefault();
    closeOverlay();
    var m = document.createElement('div');
    m.className = 'fid-context-menu';
    m.setAttribute('role', 'menu');
    var mini = '<div class="fid-mini-bar">' +
      '<button type="button" data-fid-cmd="fid-ctx-bold"><strong>B</strong></button>' +
      '<button type="button" data-fid-cmd="fid-ctx-italic"><em>I</em></button>' +
      '<button type="button" data-fid-cmd="fid-ctx-underline"><u>U</u></button>' +
      '<button type="button" data-fid-cmd="fid-ctx-highlight">🖍</button>' +
      '<button type="button" data-fid-cmd="fid-ctx-font">A</button></div>';
    var items = [
      ['fid-ctx-cut', '✂', L3('Recortar', 'Cut', 'Cortar')],
      ['fid-ctx-copy', '⧉', L3('Copiar', 'Copy', 'Copiar')],
      ['fid-ctx-paste', '📋', L3('Colar (manter formatação)', 'Paste (keep formatting)', 'Pegar (mantener formato)')],
      ['fid-ctx-paste-plain', '📄', L3('Colar somente texto', 'Paste text only', 'Pegar solo texto')],
      ['fid-float-new-comment', '💬', L3('Novo Comentário', 'New Comment', 'Nuevo comentario')],
      ['fid-ctx-paragraph', '¶', L3('Parágrafo…', 'Paragraph…', 'Párrafo…')],
      ['fid-ctx-list', '☰', L3('Lista', 'List', 'Lista')],
      ['fid-ctx-link', '🔗', L3('Link…', 'Link…', 'Vínculo…')],
      ['fid-ctx-synonyms', '📖', L3('Sinônimos', 'Synonyms', 'Sinónimos')],
      ['fid-ctx-translate', '🌐', L3('Traduzir', 'Translate', 'Traducir')],
      ['fid-ctx-suggested', '✦', L3('Ações sugeridas', 'Suggested actions', 'Acciones sugeridas')]
    ];
    items.forEach(function (it) { reg(it[0], it[2]); });
    m.innerHTML = mini + items.map(function (it) {
      return '<button type="button" role="menuitem" data-fid-cmd="' + it[0] + '">' +
        '<span aria-hidden="true">' + it[1] + '</span> ' + esc(it[2]) + '</button>';
    }).join('');
    document.body.appendChild(m);
    var x = Math.min(e.clientX, window.innerWidth - 280);
    var y = Math.min(e.clientY, window.innerHeight - 420);
    m.style.left = Math.max(8, x) + 'px';
    m.style.top = Math.max(8, y) + 'px';
    m.querySelector('button').focus();
  }
  function renameFromFirstLine() {
    var p = project(); if (!p) return false;
    var title = String(p.title || '');
    var defaults = ['Documento sem título', 'Untitled document', 'Documento sin título', 'Documento', ''];
    if (defaults.indexOf(title) < 0) return false;
    var first = plainText().split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean)[0];
    /* primeira letra digitada NÃO vira título: só linha com sentido */
    if (!first || first.length < 8 || first.split(/\s+/).length < 2) return false;
    p.title = first.slice(0, 80);
    var input = $('odTitle');
    if (input && document.activeElement !== input) input.value = p.title;
    saveOnly();
    return true;
  }
  function cutKeepLine() {
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      toast(L3('Selecione um texto para recortar.', 'Select text to cut.', 'Selecciona texto para cortar.'));
      return false;
    }
    var range = sel.getRangeAt(0);
    var frag = range.cloneContents();
    var holder = document.createElement('div');
    holder.appendChild(frag);
    var html = holder.innerHTML, text = sel.toString();
    if (navigator.clipboard && navigator.clipboard.write && window.ClipboardItem) {
      try {
        navigator.clipboard.write([new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([text], { type: 'text/plain' })
        })]);
      } catch (e) {}
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    range.deleteContents();
    var node = range.startContainer;
    var block = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (block && block.closest) {
      var par = block.closest('p,h1,h2,h3,li,td,th');
      if (par && !par.textContent.trim() && !par.querySelector('img,table')) par.innerHTML = '<br>';
    }
    if (body() && !body().textContent.trim() && !body().querySelector('img,table')) {
      body().innerHTML = '<p><br></p>';
    }
    changed();
    return true;
  }
  function suggestedActions() {
    var text = selText() || plainText().slice(0, 200);
    dialog(L3('Ações sugeridas', 'Suggested actions', 'Acciones sugeridas'),
      '<p>' + esc(text.slice(0, 240)) + '</p>' +
      '<div class="fid-chip-row">' +
      '<button type="button" class="fid-chip" data-fid-cmd="fid-ctx-translate">🌐 ' + esc(L3('Traduzir', 'Translate', 'Traducir')) + '</button>' +
      '<button type="button" class="fid-chip" data-fid-cmd="fid-ctx-synonyms">📖 ' + esc(L3('Sinônimos', 'Synonyms', 'Sinónimos')) + '</button>' +
      '<button type="button" class="fid-chip" data-fid-cmd="fid-float-new-comment">💬 ' + esc(L3('Comentar', 'Comment', 'Comentar')) + '</button>' +
      '<button type="button" class="fid-chip" data-fid-cmd="fid-ctx-link">🔗 ' + esc(L3('Adicionar link', 'Add link', 'Agregar vínculo')) + '</button></div>',
      [{ id: 'close', label: L3('Fechar', 'Close', 'Cerrar') }]);
    return true;
  }
  function dictateNotice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast(L3('Ditado/transcrição precisa de microfone e de um navegador compatível (Chrome/Edge). Permita o microfone nas configurações do navegador.',
        'Dictation/transcription needs a microphone and a compatible browser (Chrome/Edge). Allow the microphone in browser settings.',
        'El dictado/transcripción necesita micrófono y un navegador compatible (Chrome/Edge). Permite el micrófono en la configuración del navegador.'));
      return false;
    }
    toast(L3('🎙 Ouvindo… fale agora. Se o navegador pedir, permita o microfone.',
      '🎙 Listening… speak now. If the browser asks, allow the microphone.',
      '🎙 Escuchando… habla ahora. Si el navegador lo pide, permite el micrófono.'));
    try {
      var rec = new SR();
      rec.lang = lang() === 'pt' ? 'pt-BR' : (lang() === 'es' ? 'es-ES' : 'en-US');
      rec.onresult = function (e) {
        var text = '';
        for (var i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
        if (text) insertText(text);
      };
      rec.onerror = function (e) {
        if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed')) {
          toast(L3('Microfone bloqueado. Permita o microfone para este site nas configurações do navegador.',
            'Microphone blocked. Allow the microphone for this site in browser settings.',
            'Micrófono bloqueado. Permite el micrófono para este sitio en la configuración del navegador.'));
        }
      };
      rec.start();
      return true;
    } catch (e) { return false; }
  }
  function viewModeGuard() {
    var st = W().settings || {};
    if (st.mode === 'view') {
      toast(L3('Você está no modo Exibição. Troque para Edição para alterar o documento.',
        'You are in View mode. Switch to Editing to change the document.',
        'Estás en modo Vista. Cambia a Edición para modificar el documento.'));
      return true;
    }
    return false;
  }

  /* ---------- despacho de comandos ---------- */
  function execute(cmd, args, anchor) {
    reg(cmd);
    var f = F();
    switch (cmd) {
      case 'fid-emoji': return emojiDialog();
      case 'fid-video-online': return videoDialog(args);
      case 'fid-drawing': return drawingDialog(null);
      case 'fid-page-count': case 'fid-hf-page-count': return pageCountInsert(args);
      case 'fid-toc-insert2': return tocInsert();
      case 'fid-bookmarks': return exec('insert.bookmark') || exec('insert.crossReference');
      case 'fid-breaks-menu': return breaksMenu(anchor);
      case 'fid-break-page': return insertBreak('page');
      case 'fid-break-column': return insertBreak('column');
      case 'fid-break-continuous': return insertBreak('continuous');
      case 'fid-break-next': return insertBreak('next');
      case 'fid-break-even': return insertBreak('even');
      case 'fid-break-odd': return insertBreak('odd');
      case 'fid-page-borders': return pageBordersDialog(args);
      case 'fid-page-color': return pageColorDialog(args);
      case 'fid-file-save': return exec('file.save');
      case 'fid-file-copy-link': return exec('file.shareCopyLink');
      case 'fid-file-rename-inline': return renameInline();
      case 'fid-export-pdf-comments': return exportPdfComments();
      case 'fid-export-odt': return exportOdt();
      case 'fid-export-md2': return exec('file.exportMd');
      case 'fid-file-move': return moveFileDialog(args);
      case 'fid-file-delete': return deleteFileDialog(args);
      case 'fid-file-open-app': return openInApp();
      case 'fid-immersive': return immersiveReader();
      case 'fid-zoom-menu': return zoomMenu(anchor);
      case 'fid-zoom-set': return setZoomPct(Number(args));
      case 'fid-zoom-dialog': {
        dialog('Zoom', '<label>Zoom (%) <input type="text" name="pct" value="' +
          Math.round((S().zoom || 1) * 100) + '"></label>',
          [{ id: 'ok', label: L3('Aplicar', 'Apply', 'Aplicar'), primary: true },
           { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
          function (id, values) { if (id === 'ok') setZoomPct(values.pct); return true; });
        return true;
      }
      case 'fid-zoom-width': return exec('view.zoomPageWidth');
      case 'fid-zoom-one': return exec('view.zoomOnePage');
      case 'fid-show-menu': return showMenu(anchor);
      case 'fid-show-separate': {
        var st1 = W().settings || (W().settings = {});
        st1.pagesDisplay = st1.pagesDisplay === 'continuous' ? 'separate' : 'continuous';
        if (window.LunexiaWord && window.LunexiaWord.refresh) window.LunexiaWord.refresh();
        saveOnly(); return true;
      }
      case 'fid-show-ruler': return exec('view.ruler');
      case 'fid-show-navigation': return exec('view.navigationPane');
      case 'fid-show-hf':
        f.showHeaderFooter = f.showHeaderFooter === false ? true : false;
        saveOnly(); return true;
      case 'fid-show-footnotes':
        f.showFootnotes = f.showFootnotes === false ? true : false;
        if (f.showFootnotes) notesEditor('footnote');
        saveOnly(); return true;
      case 'fid-show-endnotes':
        f.showEndnotes = f.showEndnotes === false ? true : false;
        if (f.showEndnotes) notesEditor('endnote');
        saveOnly(); return true;
      case 'fid-dark-mode':
        f.darkMode = !f.darkMode; saveOnly();
        toast(f.darkMode ? L3('Modo Escuro ligado.', 'Dark Mode on.', 'Modo oscuro activado.')
          : L3('Modo Escuro desligado.', 'Dark Mode off.', 'Modo oscuro desactivado.'));
        return true;
      case 'fid-page-bg-toggle':
        f.pageDark = !f.pageDark; saveOnly(); return true;
      case 'fid-ribbon-style':
        f.ribbonSingle = !f.ribbonSingle; saveOnly();
        toast(f.ribbonSingle ? L3('Faixa em Linha Única.', 'Single Line ribbon.', 'Cinta de una línea.')
          : L3('Faixa Clássica.', 'Classic ribbon.', 'Cinta clásica.'));
        return true;
      case 'fid-comments-filter': return commentsFilterMenu(anchor);
      case 'fid-comments-filter-set':
        f.commentFilter = String(args || 'all'); saveOnly(); return true;
      case 'fid-comments-read-all':
        commentsList().forEach(function (c) { c.read = true; });
        saveOnly();
        toast(L3('Todos os comentários marcados como lidos.',
          'All comments marked as read.', 'Todos los comentarios marcados como leídos.'));
        return true;
      case 'fid-track-menu': return trackMenu(anchor);
      case 'fid-track-scope': {
        var w = W(), st = w.settings || (w.settings = {});
        if (args === 'off') {
          w.trackChanges = false;
          if (st.mode === 'review') st.mode = 'edit';
        } else {
          w.trackChanges = true;
          f.trackScope = String(args);
          st.mode = 'review';
        }
        if (window.LunexiaWord && window.LunexiaWord.refresh) window.LunexiaWord.refresh();
        saveOnly(); return true;
      }
      case 'fid-track-display': {
        var st2 = W().settings || (W().settings = {});
        st2.revisionDisplay = String(args || 'simple');
        document.body.setAttribute('data-revision-display', st2.revisionDisplay);
        saveOnly(); return true;
      }
      case 'fid-revision-prev': return revisionNav(-1);
      case 'fid-revision-next': return revisionNav(1);
      case 'fid-revision-accept-next': exec('track.accept'); return revisionNav(1);
      case 'fid-revision-reject-next': exec('track.reject'); return revisionNav(1);
      case 'fid-revision-accept-all': return exec('track.acceptAll');
      case 'fid-revision-reject-all': return exec('track.rejectAll');
      case 'fid-stats': return statsDialog();
      case 'fid-translate-panel': return translatePanel(selText() ? 'selection' : 'document');
      case 'fid-help-support': return helpDialog('support');
      case 'fid-help-comments': return helpDialog('comments');
      case 'fid-help-accessibility': return helpDialog('accessibility');
      case 'fid-help-news': return helpDialog('news');
      case 'fid-toc-update': return exec('ref.tocUpdate');
      case 'fid-toc-remove': return exec('ref.tocRemove');
      case 'fid-toc-options': {
        dialog(L3('Opções do sumário', 'Contents options', 'Opciones de contenido'),
          '<label>' + esc(L3('Níveis de título', 'Heading levels', 'Niveles de título')) +
          '<select name="levels"><option>1</option><option>2</option><option selected>3</option></select></label>',
          [{ id: 'ok', label: L3('Aplicar e atualizar', 'Apply and update', 'Aplicar y actualizar'), primary: true },
           { id: 'cancel', label: L3('Cancelar', 'Cancel', 'Cancelar') }],
          function (id, values) {
            if (id === 'ok') { F().tocLevels = Number(values.levels); saveOnly(); exec('ref.tocUpdate'); }
            return true;
          });
        return true;
      }
      case 'fid-notes-footnote': return notesEditor('footnote');
      case 'fid-notes-endnote': return notesEditor('endnote');
      /* tabela */
      case 'fid-tbl-header-row': return tblHeaderRow();
      case 'fid-tbl-total-row':
        return tblToggle('fid-tbl-total', L3('Linha de totais ligada.', 'Total row on.', 'Fila de totales activada.'),
          L3('Linha de totais desligada.', 'Total row off.', 'Fila de totales desactivada.'));
      case 'fid-tbl-banded-rows':
        return tblToggle('fid-tbl-banded-rows', L3('Linhas em tiras ligadas.', 'Banded rows on.', 'Filas con bandas activadas.'),
          L3('Linhas em tiras desligadas.', 'Banded rows off.', 'Filas con bandas desactivadas.'));
      case 'fid-tbl-banded-cols':
        return tblToggle('fid-tbl-banded-cols', L3('Colunas em tiras ligadas.', 'Banded columns on.', 'Columnas con bandas activadas.'),
          L3('Colunas em tiras desligadas.', 'Banded columns off.', 'Columnas con bandas desactivadas.'));
      case 'fid-tbl-first-col':
        return tblToggle('fid-tbl-first-col', L3('Primeira coluna em destaque.', 'First column emphasized.', 'Primera columna destacada.'),
          L3('Primeira coluna normal.', 'First column normal.', 'Primera columna normal.'));
      case 'fid-tbl-last-col':
        return tblToggle('fid-tbl-last-col', L3('Última coluna em destaque.', 'Last column emphasized.', 'Última columna destacada.'),
          L3('Última coluna normal.', 'Last column normal.', 'Última columna normal.'));
      case 'fid-tbl-style-0': return tblStyle(0);
      case 'fid-tbl-style-1': return tblStyle(1);
      case 'fid-tbl-style-2': return tblStyle(2);
      case 'fid-tbl-style-3': return tblStyle(3);
      case 'fid-tbl-style-4': return tblStyle(4);
      case 'fid-tbl-borders': return tblBordersDialog(args);
      case 'fid-tbl-shading': return tblShadingDialog(args);
      case 'fid-tbl-insert-above': return tblInsert('above');
      case 'fid-tbl-insert-below': return tblInsert('below');
      case 'fid-tbl-insert-left': return tblInsert('left');
      case 'fid-tbl-insert-right': return tblInsert('right');
      case 'fid-tbl-delete': return tblDeleteMenu(anchor);
      case 'fid-tbl-delete-table': {
        var t = activeTable(); if (!t) return noTable();
        t.remove(); changed(); return true;
      }
      case 'fid-tbl-delete-row': {
        var c1 = activeCell(); if (!c1) return noTable();
        c1.parentNode.remove(); changed(); return true;
      }
      case 'fid-tbl-delete-col': {
        var c2 = activeCell(), t2 = activeTable(); if (!c2 || !t2) return noTable();
        var idx = c2.cellIndex;
        Array.prototype.forEach.call(t2.rows, function (r) { if (r.cells[idx]) r.cells[idx].remove(); });
        changed(); return true;
      }
      case 'fid-tbl-merge': return tblMerge();
      case 'fid-tbl-split': return tblSplit();
      case 'fid-tbl-align9': return tblAlign9(anchor);
      case 'fid-tbl-align-set': {
        var c3 = activeCell(); if (!c3) return noTable();
        var parts = String(args || 'middle-center').split('-');
        c3.style.verticalAlign = parts[0];
        c3.style.textAlign = parts[1];
        changed(); return true;
      }
      case 'fid-tbl-cell-size': return tblCellSizeDialog(args);
      case 'fid-tbl-autofit': return tblAutofitMenu(anchor);
      case 'fid-tbl-autofit-set': {
        var t3 = activeTable(); if (!t3) return noTable();
        if (args === 'window') { t3.style.width = '100%'; t3.style.tableLayout = 'auto'; }
        else if (args === 'fixed') { t3.style.tableLayout = 'fixed'; }
        else { t3.style.width = 'auto'; t3.style.tableLayout = 'auto'; }
        changed(); return true;
      }
      case 'fid-tbl-distribute': return tblDistribute();
      case 'fid-tbl-properties': return tblPropertiesDialog(args);
      /* imagem */
      case 'fid-img-style-frame': return imgStyle('frame');
      case 'fid-img-style-round': return imgStyle('round');
      case 'fid-img-style-shadow': return imgStyle('shadow');
      case 'fid-img-border': return imgBorderDialog(args);
      case 'fid-img-reset': {
        var im = activeImage(); if (!im) return noImage();
        im.removeAttribute('style'); im.style.maxWidth = '100%';
        im.classList.remove('fid-img-frame', 'fid-img-round', 'fid-img-shadow');
        ['data-rotate', 'data-flip-h', 'data-flip-v', 'data-crop', 'data-wrap'].forEach(function (a) { im.removeAttribute(a); });
        changed(); return true;
      }
      case 'fid-img-wrap': return imgWrapMenu(anchor);
      case 'fid-img-wrap-set': return imgWrapSet(String(args || 'inline'));
      case 'fid-img-align': return imgAlignMenu(anchor);
      case 'fid-img-align-set': {
        var im2 = activeImage(); if (!im2) return noImage();
        im2.style.display = 'block';
        im2.style.marginLeft = args === 'left' ? '0' : 'auto';
        im2.style.marginRight = args === 'right' ? '0' : 'auto';
        changed(); return true;
      }
      case 'fid-img-rotate': return imgRotateMenu(anchor);
      case 'fid-img-rotate-set': {
        var im3 = activeImage(); if (!im3) return noImage();
        var deg = Number(args) || 0;
        var cur = Number(im3.getAttribute('data-rotate') || 0);
        im3.setAttribute('data-rotate', String(deg === 0 ? 0 : cur + deg));
        imgTransform(im3); changed(); return true;
      }
      case 'fid-img-flip': {
        var im4 = activeImage(); if (!im4) return noImage();
        var attr = args === 'v' ? 'data-flip-v' : 'data-flip-h';
        im4.setAttribute(attr, im4.getAttribute(attr) === '1' ? '0' : '1');
        imgTransform(im4); changed(); return true;
      }
      case 'fid-img-crop': return imgCropDialog(args);
      case 'fid-img-size': return imgSizeDialog(args);
      case 'fid-img-format-panel': return imgFormatPanel();
      case 'fid-img-draw-over': {
        var im5 = activeImage(); if (!im5) return noImage();
        return drawingDialog(im5);
      }
      case 'fid-img-alt': return imgAltDialog(args);
      case 'fid-img-source': return imgSourceMenu(anchor);
      case 'fid-img-source-device': return exec('insert.pictureDevice');
      case 'fid-img-source-stock': return exec('insert.pictureOnline');
      case 'fid-img-source-library': return imgLibrary();
      /* cabeçalho e rodapé */
      case 'fid-hf-different-first': {
        f.differentFirst = !f.differentFirst;
        if (f.differentFirst && f.headerFirst == null) f.headerFirst = '';
        if (f.differentFirst && f.footerFirst == null) f.footerFirst = '';
        saveOnly();
        toast(f.differentFirst ? L3('Primeira página diferente ligada.', 'Different first page on.', 'Primera página diferente activada.')
          : L3('Primeira página diferente desligada.', 'Different first page off.', 'Primera página diferente desactivada.'));
        return true;
      }
      case 'fid-hf-different-odd-even': {
        f.differentOddEven = !f.differentOddEven;
        if (f.differentOddEven && f.headerEven == null) f.headerEven = S().header || '';
        if (f.differentOddEven && f.footerEven == null) f.footerEven = S().footer || '';
        saveOnly();
        toast(f.differentOddEven ? L3('Pares e ímpares diferentes ligados.', 'Different odd & even on.', 'Pares e impares diferentes activados.')
          : L3('Pares e ímpares diferentes desligados.', 'Different odd & even off.', 'Pares e impares diferentes desactivados.'));
        return true;
      }
      case 'fid-hf-options': return hfOptionsDialog(args);
      case 'fid-hf-edit-header': return hfEdit('header');
      case 'fid-hf-edit-footer': return hfEdit('footer');
      case 'fid-hf-remove-header': S().header = ''; saveOnly(); return true;
      case 'fid-hf-remove-footer': S().footer = ''; saveOnly(); return true;
      case 'fid-hf-close': return hfClose();
      /* contexto / comportamentos */
      case 'fid-float-new-comment': {
        closeOverlay();
        if (viewModeGuard()) return false;
        return exec('comment.new') || exec('insert.comment');
      }
      case 'fid-ctx-bold': closeOverlay(); return exec('font.bold');
      case 'fid-ctx-italic': closeOverlay(); return exec('font.italic');
      case 'fid-ctx-underline': closeOverlay(); return exec('font.underline');
      case 'fid-ctx-highlight': closeOverlay(); return exec('font.highlight');
      case 'fid-ctx-font': closeOverlay(); return exec('font.dialog') || exec('home.fontDialog');
      case 'fid-ctx-cut': closeOverlay(); return cutKeepLine();
      case 'fid-ctx-copy': closeOverlay(); return exec('edit.copy');
      case 'fid-ctx-paste': closeOverlay(); return exec('edit.paste', 'formatted');
      case 'fid-ctx-paste-plain': closeOverlay(); return exec('edit.paste', 'plain');
      case 'fid-ctx-paragraph': closeOverlay(); return exec('para.dialog') || exec('layout.paraSpacing');
      case 'fid-ctx-list': closeOverlay(); return exec('list.bullets');
      case 'fid-ctx-link': closeOverlay(); return exec('insert.link');
      case 'fid-ctx-synonyms': closeOverlay(); return exec('review.thesaurus');
      case 'fid-ctx-translate': closeOverlay(); return translatePanel('selection');
      case 'fid-ctx-suggested': closeOverlay(); return suggestedActions();
      case 'fid-dictate': case 'fid-transcribe': return dictateNotice();
      default:
        toast(L3('Comando não reconhecido: ', 'Unknown command: ', 'Comando no reconocido: ') + cmd);
        return false;
    }
  }

  /* ---------- eventos e inicialização ---------- */
  var started = false;
  function start() {
    if (started) return true;
    if (!injectRibbon()) return false;
    started = true;
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-fid-cmd]');
      if (el) {
        e.preventDefault();
        lastAction = el.getAttribute('data-fid-cmd');
        execute(lastAction, el.getAttribute('data-fid-args'), el);
        return;
      }
      if (!e.target.closest('.fid-menu,.fid-dialog,.fid-context-menu,.fid-format-panel,.fid-reader')) {
        document.querySelectorAll('.fid-menu').forEach(function (m) { m.remove(); });
      }
    });
    document.addEventListener('contextmenu', contextMenu);
    document.addEventListener('selectionchange', function () {
      var docsEl = $('docs');
      if (!docsEl || !docsEl.classList.contains('active')) return;
      refreshContextual();
      refreshFloatComment();
    });
    document.addEventListener('keyup', function (e) {
      var docsEl = $('docs');
      if (!docsEl || !docsEl.classList.contains('active')) return;
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'a') refreshFloatComment();
    });
    var b = body();
    if (b) {
      b.addEventListener('input', function () {
        renameFromFirstLine();
        decorate();
      });
      b.addEventListener('paste', function () {
        lastAction = 'paste';
        document.querySelectorAll('[data-word-cmd="edit.redo"],[data-word-cmd="home.redo"]').forEach(function (btn) {
          btn.title = L3('Repetir', 'Repeat', 'Repetir');
          btn.setAttribute('aria-label', btn.title);
          var label = btn.querySelector('.word-btn-label');
          if (label) label.textContent = btn.title;
        });
      });
      b.addEventListener('click', function (e) {
        var sheetHead = e.target.closest('.word-sheet-header');
        var sheetFoot = e.target.closest('.word-sheet-footer');
        if (sheetHead) { F().hfEditing = 'header'; refreshContextual(); }
        else if (sheetFoot) { F().hfEditing = 'footer'; refreshContextual(); }
        refreshContextual();
      });
    }
    decorate();
    refreshContextual();
    return true;
  }
  function boot() {
    if (start()) return;
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (start() || tries > 60) clearInterval(iv);
    }, 250);
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { if (start()) mo.disconnect(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 20000);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.LunexiaWordFidelity = {
    commands: COMMANDS,
    execute: execute,
    refresh: function () { injectRibbon(); return refreshContextual(); },
    decorate: decorate,
    parseVideoUrl: parseVideoUrl,
    translateText: translateText,
    syllabify: syllabify,
    makeStoredZip: makeStoredZip,
    crc32: crc32,
    totalSheets: totalSheets,
    renameFromFirstLine: renameFromFirstLine,
    cutKeepLine: cutKeepLine,
    dictateNotice: dictateNotice,
    start: start
  };
})();
