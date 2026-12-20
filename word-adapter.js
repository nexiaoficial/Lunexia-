/* Lunexia Word — adaptador entre a faixa (word-ui.js, 331 comandos) e o
   motor de comandos (word-commands.js, 177 comandos canônicos).
   Cada botão visível cai num handler real, num comportamento interno da
   própria UI (menus/painéis) ou num aviso honesto — nada de botão falso. */
(function () {
  'use strict';
  function W() { return window.LunexiaWord; }
  function UI() { return window.LunexiaWordUI; }
  function lang() {
    var l = 'pt';
    try { l = (localStorage.getItem('lunexia.lang') || 'pt').slice(0, 2); } catch (e) {}
    return (l === 'en' || l === 'es') ? l : 'pt';
  }
  function L3(pt, en, es) { var l = lang(); return l === 'en' ? en : (l === 'es' ? es : pt); }
  function toast(m) {
    if (UI() && UI().toast) UI().toast(m);
    else if (typeof showToast === 'function') showToast(m);
  }
  function exec(cmd, args, el) {
    if (!W()) { toast(L3('Editor ainda carregando…', 'Editor still loading…', 'Editor aún cargando…')); return false; }
    return W().execute(cmd, args, el);
  }

  /* Comandos que só abrem menu na UI (o menu já abriu no clique). */
  var MENU_ONLY = {};
  ['change-case','bullets','numbering','line-spacing','special-indent','borders','select',
   'table','shapes','header','footer','page-number','symbol','margins','orientation',
   'page-size','columns','breaks','line-numbers','position','text-wrap','align-objects',
   'rotate','export-other','tool-search','page-current','dialog-ok','dialog-cancel',
   'dialog-close','panel-close','backstage-back','file-backstage','match-case',
   'whole-word','find-text','replace-text']
    .forEach(function (c) { MENU_ONLY[c] = 1; });

  /* Mapa direto UI -> canônico (args repassados). */
  var MAP = {
    'settings':'header.settings','comments':'header.comments','share':'header.share','account':'header.account',
    'file-new-blank':'file.newBlank','file-open-device':'file.openDevice','file-share':'header.share',
    'share-copy-link':'file.shareCopyLink','share-email':'file.email','share-manage-access':'file.manageAccess',
    'file-create-copy':'file.createCopy','file-download-copy':'file.createCopy','file-save-as':'file.saveAs',
    'file-rename':'file.rename','file-version-history':'file.versionHistory','export-pdf':'file.exportPdf',
    'export-doc':'file.exportDoc','export-html':'file.exportHtml','export-txt':'file.exportTxt','export-md':'file.exportMd',
    'file-print':'file.print','file-page-setup':'file.pageSetup','file-properties':'file.properties','file-close':'file.close',
    'undo':'edit.undo','redo':'edit.redo','paste':'edit.paste','cut':'edit.cut','copy':'edit.copy',
    'format-painter':'format.painter','font-grow':'font.increase','font-shrink':'font.decrease',
    'clear-format':'font.clear','bold':'font.bold','italic':'font.italic','underline':'font.underline',
    'strikethrough':'font.strikethrough','subscript':'font.subscript','superscript':'font.superscript',
    'highlight':'font.highlight','font-color':'font.color','multilevel':'list.multilevel','checklist':'list.checklist',
    'indent-decrease':'para.indentDecrease','indent-increase':'para.indentIncrease','text-direction':'para.directionRtl',
    'show-marks':'para.showMarks','align-left':'para.alignLeft','align-center':'para.alignCenter',
    'align-right':'para.alignRight','align-justify':'para.alignJustify','shading':'para.shading',
    'style-create':'style.create','style-modify':'style.modify','style-clear':'style.clear',
    'find':'edit.find','replace':'edit.replace','select-all':'edit.selectAll','select-objects':'edit.selectObjects',
    'select-similar':'edit.selectSimilar','dictate':'edit.dictate','editor':'home.editor','addins':'home.addIns',
    'cover-page':'insert.coverPage','blank-page':'insert.blankPage','page-break':'insert.pageBreak',
    'table-insert':'insert.table','table-draw':'insert.tableDraw','table-convert-text':'insert.tableConvertText',
    'image-device':'insert.pictureDevice','image-online':'insert.pictureOnline','icons':'insert.icons',
    'smartart':'insert.smartArt','chart':'insert.chart','screenshot':'insert.screenshot','link':'insert.link',
    'bookmark':'insert.bookmark','cross-reference':'insert.crossReference','comment-new':'insert.comment',
    'text-box':'insert.textBox','wordart':'insert.wordArt','signature-line':'insert.signatureLine',
    'date-time':'insert.dateTime','object':'insert.object','equation':'insert.equation',
    'hyphenation':'layout.hyphenation','page-setup':'layout.pageSetup','group-objects':'arrange.group',
    'bring-front':'arrange.bringForward','send-back':'arrange.sendBackward','selection-pane':'arrange.selectionPane',
    'toc-insert':'ref.tocInsert','toc-update':'ref.tocUpdate','toc-remove':'ref.tocRemove',
    'footnote-insert':'ref.footnote','endnote-insert':'ref.endnote','notes-show':'ref.showNotes',
    'citation-insert':'ref.citationInsert','sources-manage':'ref.sourceManage','bibliography':'ref.bibliography',
    'spelling-grammar':'review.editor','thesaurus':'review.thesaurus','word-count':'review.wordCount',
    'accessibility':'review.accessibility','translate':'review.translate','language':'review.language',
    'comment-delete':'comment.delete','comment-previous':'comment.previous','comment-next':'comment.next',
    'comments-show':'comment.show','comment-reply':'comment.reply','comment-resolve':'comment.resolve',
    'track-changes':'track.toggle','compare':'review.compare','protect':'review.protect',
    'reading-mode':'view.readMode','print-layout':'view.printLayout','web-layout':'view.webLayout',
    'outline-view':'view.outline','draft-view':'view.draft','ruler-toggle':'view.ruler',
    'gridlines':'view.gridlines','navigation-pane':'view.navigationPane','zoom-dialog':'view.zoom',
    'zoom-100':'view.zoom100','zoom-one-page':'view.zoomOnePage','zoom-multiple-pages':'view.zoomMultiplePages',
    'zoom-page-width':'view.zoomPageWidth','new-window':'view.newWindow','arrange-all':'view.arrangeAll',
    'split-window':'view.split','macros':'view.macros','help':'help.help','training':'help.training',
    'whats-new':'help.whatsNew','feedback':'help.feedback','shortcuts':'help.shortcuts',
    'page-status':'status.page','pages-separate':'status.pagesSeparate','pages-continuous':'status.pagesContinuous',
    'zoom-fit':'view.zoomPageWidth','zoom-percent':'view.zoom'
  };

  var TEMPLATES = {
    'template-letter':'carta','template-resume':'curriculo','template-report':'relatorio',
    'template-essay':'academico','template-newsletter':'relatorio','template-meeting':'relatorio'
  };
  var STYLES = {
    'normal':'normal','no-spacing':'noSpacing','heading-1':'h1','heading-2':'h2','heading-3':'h3',
    'title':'title','subtitle':'subtitle','quote':'quote','intense-quote':'intenseQuote',
    'reference':'caption','emphasis':'intense','intense-quote':'intense','no-spacing':'noSpacing'
  };

  function panelInput(name) {
    var el = document.querySelector('[data-word-input="' + name + '"]');
    return el ? (el.type === 'checkbox' ? el.checked : el.value) : '';
  }

  function executeUi(cmd, args, el) {
    args = args || {};
    if (!cmd) return false;
    if (MENU_ONLY[cmd]) return true; /* menu/painel já tratado pela UI */
    if (cmd.indexOf('dialog-action:') === 0) return true; /* ação do diálogo, tratada pela UI */
    if (cmd.indexOf('panel-') === 0) return true;
    if (cmd === 'heading-go') return true; /* UI rola até o título */

    /* Arquivo / modelos / recentes */
    if (TEMPLATES[cmd]) return exec('file.newFromTemplate', TEMPLATES[cmd], el);
    if (cmd === 'file-open-recent') return exec('file.openRecent', args.id != null ? String(args.id) : undefined, el);

    /* Colar com opções */
    if (cmd === 'paste-keep-format') return exec('edit.pasteSpecial', 'keep', el);
    if (cmd === 'paste-text-only') return exec('edit.pasteSpecial', 'text', el);

    /* Fonte */
    if (cmd === 'font-family') return exec('font.family', args.value, el);
    if (cmd === 'font-size') return exec('font.size', args.value, el);
    if (cmd === 'font-options') return exec('font.family', undefined, el);
    if (cmd.indexOf('underline-') === 0) return exec('font.underlineStyle', cmd.slice(10), el);
    if (cmd.indexOf('case-') === 0) {
      var cm = { sentence:'font.caseTitle', lower:'font.caseLower', upper:'font.caseUpper',
                 title:'font.caseTitle', toggle:'font.caseToggle' };
      return exec(cm[cmd.slice(5)] || 'font.caseTitle', undefined, el);
    }
    if (cmd === 'highlight-color') return exec('font.highlight', args.color, el);
    if (cmd === 'highlight-none') return exec('font.highlight', 'transparent', el);
    if (cmd === 'shading-color') return exec('para.shading', args.color, el);
    if (cmd === 'shading-none') return exec('para.shading', 'transparent', el);

    /* Listas */
    if (cmd.indexOf('bullet-') === 0) {
      if (cmd === 'bullet-none') return exec('list.bullets', undefined, el);
      return exec('list.multilevel', 'bullet', el);
    }
    if (cmd.indexOf('numbering-') === 0) {
      if (cmd === 'numbering-none') return exec('list.numbering', undefined, el);
      return exec('list.multilevel', cmd.slice(10), el);
    }

    /* Parágrafo */
    if (cmd.indexOf('spacing-') === 0) {
      if (cmd === 'spacing-options') return exec('para.spacing', undefined, el);
      var sp = { '1':'1', '115':'1.15', '15':'1.5', '2':'2' }[cmd.slice(8)];
      return exec('para.lineSpacing', sp || '1.5', el);
    }
    if (cmd === 'indent-first-line') return exec('para.firstLineIndent', undefined, el);
    if (cmd === 'indent-hanging') return exec('para.hangingIndent', undefined, el);
    if (cmd.indexOf('border-') === 0) {
      var bk = { all:'box', none:'none', top:'top', bottom:'bottom', left:'left', right:'left' }[cmd.slice(7)];
      return exec('para.borders', bk || 'box', el);
    }
    if (cmd === 'paragraph-options') return exec('para.dialog', undefined, el);
    if (cmd === 'styles-manage') return exec('style.apply', undefined, el);
    if (cmd.indexOf('style:') === 0) return exec('style.apply', STYLES[cmd.slice(6)] || cmd.slice(6), el);

    /* Inserir */
    if (cmd === 'table-grid') return exec('insert.table', { rows: args.rows || 3, cols: args.cols || 3 }, el);
    if (cmd.indexOf('shape-') === 0) {
      var sh = { rectangle:'rect', circle:'ellipse', triangle:'triangle', line:'line', arrow:'arrow', star:'star' };
      return exec('insert.shapes', sh[cmd.slice(6)] || 'rect', el);
    }
    if (cmd === 'header-edit' || cmd === 'header-different-first') return exec('insert.header', undefined, el);
    if (cmd === 'footer-edit' || cmd === 'footer-different-first') return exec('insert.footer', undefined, el);
    if (cmd === 'header-remove') return exec('insert.header', 'remove', el);
    if (cmd === 'footer-remove') return exec('insert.footer', 'remove', el);
    if (cmd.indexOf('pagenum-') === 0) return exec('insert.pageNumber', cmd.slice(8), el);
    if (cmd.indexOf('symbol-') === 0) {
      if (cmd === 'symbol-more') return exec('insert.symbol', undefined, el);
      var sym = { copyright:'©', registered:'®', trademark:'™', degree:'°', section:'§' }[cmd.slice(7)];
      return exec('insert.symbol', sym || '•', el);
    }

    /* Layout */
    if (cmd.indexOf('margin-') === 0) return exec('layout.margins', cmd.slice(7), el);
    if (cmd.indexOf('orientation-') === 0) return exec('layout.orientation', cmd.slice(12), el);
    if (cmd.indexOf('size-') === 0) {
      var sz = { a4:'A4', a5:'A5', letter:'Letter', legal:'Legal' }[cmd.slice(5)];
      return exec('layout.size', sz || 'A4', el);
    }
    if (cmd.indexOf('columns-') === 0) {
      if (cmd === 'columns-more') return exec('layout.columns', undefined, el);
      return exec('layout.columns', Number(cmd.slice(8)) || 1, el);
    }
    if (cmd.indexOf('break-') === 0) return exec('layout.breaks', cmd.slice(6), el);
    if (cmd.indexOf('line-numbers-') === 0) return exec('layout.lineNumbers', cmd.slice(13), el);
    if (cmd === 'indent-left' || cmd === 'indent-right') return exec('layout.paraIndent', { side: cmd, value: args.value }, el);
    if (cmd === 'spacing-before' || cmd === 'spacing-after') return exec('layout.paraSpacing', { side: cmd, value: args.value }, el);
    if (cmd.indexOf('position-') === 0) {
      var pos = { inline:'inline', 'wrap-square':'float-left', behind:'absolute', front:'absolute' }[cmd.slice(9)];
      return exec('arrange.position', pos || 'inline', el);
    }
    if (cmd.indexOf('wrap-') === 0) {
      var wr = { square:'square-left', tight:'square-left', 'top-bottom':'top-bottom', behind:'inline', front:'inline' }[cmd.slice(5)];
      return exec('arrange.wrap', wr || 'inline', el);
    }
    if (cmd.indexOf('align-obj-') === 0) return exec('arrange.align', cmd.slice(10), el);
    if (cmd.indexOf('rotate-') === 0) {
      var rot = { right:90, left:-90, '180':180 }[cmd.slice(7)];
      return exec('arrange.rotate', rot != null ? rot : 90, el);
    }
    if (cmd === 'flip-horizontal' || cmd === 'flip-vertical') return exec('arrange.rotate', 180, el);
    if (cmd === 'arrange-options') return exec('arrange.selectionPane', undefined, el);

    /* Referências / revisão */
    if (cmd === 'citation-style') return exec('ref.citationStyle', args.value, el);
    if (cmd === 'change-accept' || cmd === 'accept-next') return exec('track.accept', undefined, el);
    if (cmd === 'accept-all') return exec('track.acceptAll', undefined, el);
    if (cmd === 'change-reject' || cmd === 'reject-next') return exec('track.reject', undefined, el);
    if (cmd === 'reject-all') return exec('track.rejectAll', undefined, el);
    if (cmd === 'markup-display') return exec('track.display', args.value, el);

    /* Cabeçalho / status / zoom */
    if (cmd === 'mode') {
      var mm = { edit:'header.modeEdit', review:'header.modeReview', view:'header.modeView' };
      return exec(mm[args.value] || 'header.modeEdit', undefined, el);
    }
    if (cmd === 'zoom') return exec('view.zoom', args.zoom != null ? args.zoom : args.value, el);
    if (cmd === 'zoom-in' || cmd === 'zoom-out') {
      var cur = 1;
      try { cur = (W().getUiState().values || {}).zoom || 1; } catch (e) {}
      if (cur > 3) cur = cur / 100;
      return exec('view.zoom', Math.max(0.25, Math.min(3, cur + (cmd === 'zoom-in' ? 0.1 : -0.1))), el);
    }

    /* Painel localizar/substituir */
    if (cmd === 'find-next' || cmd === 'find-previous') {
      return exec('edit.find', { query: panelInput('find-text'), dir: cmd === 'find-next' ? 1 : -1,
        matchCase: panelInput('match-case'), wholeWord: panelInput('whole-word') }, el);
    }
    if (cmd === 'replace-one' || cmd === 'replace-all') {
      return exec('edit.replace', { query: panelInput('find-text'), replace: panelInput('replace-text'),
        all: cmd === 'replace-all', matchCase: panelInput('match-case'),
        wholeWord: panelInput('whole-word') }, el);
    }

    /* Configurações/conta do painel */
    if (cmd === 'settings-language') return exec('review.language', undefined, el);
    if (cmd === 'settings-theme' || cmd === 'settings-autosave') return exec('header.settings', undefined, el);
    if (cmd === 'account-profile') return exec('header.account', undefined, el);
    if (cmd === 'account-sign-out') {
      toast(L3('Para sair da conta, use o botão Conta no topo da Lunexia.',
        'To sign out, use the Account button at the top of Lunexia.',
        'Para salir, usa el botón Cuenta en la parte superior de Lunexia.'));
      return true;
    }

    if (MAP[cmd]) return exec(MAP[cmd], args && args.color ? args.color : args, el);
    /* Última tentativa: o próprio id pode ser canônico/alias do motor. */
    return exec(cmd, args, el);
  }

  /* Estado no formato que a UI espera, a partir do motor. */
  function getUiState() {
    var s = {};
    try { s = (W() && W().getUiState()) || {}; } catch (e) { s = {}; }
    var counts = s.counts || {}, values = s.values || {};
    var recents = [];
    try {
      if (typeof state !== 'undefined' && state && Array.isArray(state.projects)) {
        recents = state.projects.filter(function (p) { return p.type === 'doc'; })
          .slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); })
          .map(function (p) { return { id: p.id, title: p.title,
            updatedAt: p.updated ? new Date(p.updated).toLocaleDateString() : '' }; });
      }
    } catch (e) {}
    var disabled = {};
    Object.keys(s.disabled || {}).forEach(function (k) { disabled[k] = s.disabled[k]; });
    /* Traduz desabilitados canônicos de volta para ids da UI. */
    Object.keys(MAP).forEach(function (uiId) {
      if (disabled[MAP[uiId]] && !disabled[uiId]) disabled[uiId] = disabled[MAP[uiId]];
    });
    return {
      title: values.title, statusText: values.status, mode: values.mode || 'edit',
      zoom: values.zoom != null ? values.zoom : 1,
      words: counts.words != null ? counts.words : 0,
      page: s.page || 1, pages: s.totalPages || 1,
      language: (values.language || lang()).toUpperCase(),
      recents: recents, font: values.font, fontSize: values.fontSize,
      pageView: values.pagesDisplay || 'separate',
      ruler: values.ruler !== false,
      disabled: disabled,
      active: (function () {
        var raw = s.active || [], list = Array.isArray(raw) ? raw.slice()
          : Object.keys(raw).filter(function (k) { return raw[k]; });
        Object.keys(MAP).forEach(function (uiId) {
          if (list.indexOf(MAP[uiId]) >= 0 && list.indexOf(uiId) < 0) list.push(uiId);
        });
        return list;
      })(),
      comments: s.comments || []
    };
  }

  /* Reconcilia painéis/diálogos: o motor usa spec {title,html,actions,onAction};
     a UI usa openPanel(nome) e showDialog({title,html,actions:[{cmd}]}).
     Traduzimos para a UI; se algo falhar, retornamos false e o motor usa
     o painel próprio dele. */
  function patchUi() {
    var ui = UI();
    if (!ui || ui.__lunexiaAdapterPatched) return;
    ui.__lunexiaAdapterPatched = true;
    var origOpenPanel = ui.openPanel, origShowDialog = ui.showDialog, origRefresh = ui.refresh;
    ui.openPanel = function (spec) {
      if (typeof spec === 'string' || !spec) return origOpenPanel(spec);
      /* Painel rico do motor: usa o diálogo da UI como superfície. */
      return ui.showDialog(spec);
    };
    ui.showDialog = function (spec) {
      if (!spec || typeof spec !== 'object') return origShowDialog(spec);
      var actions = (spec.actions || [{ id: 'close', label: 'OK' }]).map(function (a) {
        return { cmd: 'dialog-action:' + a.id, label: a.label, primary: a.primary };
      });
      var adapted = {
        title: spec.title, html: spec.html, actions: actions,
        onAction: function (cmd, values) {
          var id = String(cmd).replace(/^dialog-action:/, '');
          /* Coleta também campos name= dentro do html do motor. */
          var root = document.getElementById('wordDialog');
          var all = Object.assign({}, values || {});
          if (root) root.querySelectorAll('input[name],select[name],textarea[name]').forEach(function (f) {
            all[f.name] = f.type === 'checkbox' ? f.checked : f.value;
          });
          if (spec.onAction) spec.onAction(id, all, root);
          if (spec.closeOnAction !== false && ui.closeDialog) ui.closeDialog();
        }
      };
      origShowDialog(adapted);
      /* Botões internos data-word-action do html do motor. */
      var root = document.getElementById('wordDialog');
      if (root) {
        root.querySelectorAll('[data-word-action]').forEach(function (b) {
          b.addEventListener('click', function () {
            var all = {};
            root.querySelectorAll('input[name],select[name],textarea[name]').forEach(function (f) {
              all[f.name] = f.type === 'checkbox' ? f.checked : f.value;
            });
            if (spec.onAction) spec.onAction(b.getAttribute('data-word-action'), all, root);
          });
        });
      }
      return true;
    };
    ui.refresh = function (state) {
      /* Estado do motor -> formato da UI; sem estado, usa o adaptado. */
      if (state && (state.counts || state.totalPages != null || state.values)) {
        return origRefresh(getUiState());
      }
      return origRefresh(state || getUiState());
    };
    if (!ui.openTab && ui.setTab) ui.openTab = ui.setTab;
  }
  patchUi();
  document.addEventListener('DOMContentLoaded', patchUi);

  window.LunexiaWordAdapter = { executeUi: executeUi, getUiState: getUiState, MAP: MAP, MENU_ONLY: MENU_ONLY };
})();
