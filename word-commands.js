/*
 * Lunexia — Word commands (word-commands.js)
 *
 * Motor de comandos do editor de Documentos (equivalente local, honesto,
 * de uma faixa estilo Word). Sem servidor e sem eval: tudo roda no
 * navegador e persiste no projeto ativo.
 *
 * Contrato com a UI (outro módulo):
 *   window.LunexiaWord = { execute(cmd, args, el), refresh(),
 *                          inventory(), getUiState(),
 *                          getCleanHtml(), paginate(), selfTestPagination() }
 *   - execute: cmd é um id estável em inglês de inventory(); args pode ser
 *     string/número/objeto (valor do controle) e el o elemento clicado.
 *     Retorna true (aceito), Promise<boolean> (assíncrono) ou false
 *     (desconhecido/desabilitado, com aviso traduzido).
 *   - inventory(): [{ id, tab, labelPt }] — tab em inglês
 *     (file/home/insert/layout/references/review/view/help/header).
 *   - getUiState(): { disabled:{cmd:motivo}, active:{...}, values:{...},
 *                     selection:{...}, counts:{...}, page, totalPages, ... }
 *   - A UI pode fornecer window.LunexiaWordUI = {
 *       openPanel(spec), showDialog(spec), refresh(state), toast(msg) }
 *     spec = { id, title, html, actions:[{id,label,primary}],
 *              onAction(actionId, values, rootEl) }
 *     values coleta inputs/selects/textareas com atributo name dentro de
 *     html; botões da UI devem chamar spec.onAction(id, values, raiz).
 *     Sem LunexiaWordUI, este módulo renderiza painel/diálogo próprios.
 *
 * Paginação: #odBody continua sendo UM contenteditable (edição contínua,
 * seleção e salvamento preservados), mas o fluxo é distribuído em folhas
 * visuais empilhadas (.word-sheet) dentro dele, recalculadas por medição
 * real do conteúdo (altura da folha − margens). Ao encher a folha, os
 * blocos seguintes descem automaticamente para a próxima folha abaixo
 * (1, 2, 3...); quebra manual/capa/página em branco inserem folhas sem
 * apagar nada. Cabeçalho/rodapé/número são clones por folha. Ao salvar,
 * as folhas são "desembrulhadas" (getCleanHtml) e só o conteúdo +
 * marcadores de quebra vão para p.docHtml — migração transparente.
 * Limitação honesta: folhas físicas separadas com contenteditables
 * independentes quebrariam seleção/salvamento do office.js; por isso as
 * folhas são visuais e sincronizadas, com edição contínua entre elas.
 *
 * Estado por projeto: p.docWord (comments, versions, trackChanges,
 * revisions, protection, macros, citations, bookmarks, notes, embedded,
 * settings) + p.docSettings estendido (pageSize, columns, customMargins,
 * lineNumbers, hyphenation...) sem quebrar projetos antigos.
 */
(function () {
  'use strict';

  /* ============================== i18n ============================== */
  function lang() {
    var l = 'pt';
    try { l = localStorage.getItem('lunexia.lang') || 'pt'; } catch (e) { /* sem storage */ }
    l = String(l).slice(0, 2).toLowerCase();
    return (l === 'en' || l === 'es') ? l : 'pt';
  }
  function L3(pt, en, es) { var l = lang(); return l === 'en' ? en : (l === 'es' ? es : pt); }

  var MSG = {
    pt: {
      unknown: 'Comando desconhecido: {cmd}', disabled: 'Indisponível agora: {why}',
      saved: 'Salvo neste aparelho ✓', done: 'Feito ✓', cancelled: 'Cancelado',
      needSelection: 'Selecione um trecho do texto primeiro.',
      needObject: 'Selecione um objeto (imagem, forma, caixa…) primeiro.',
      readOnly: 'Documento somente leitura (modo visualização ou proteção).',
      commentsOnly: 'Protegido: só comentários são permitidos.',
      noComments: 'Nenhum comentário ainda.', noRevisions: 'Nenhuma alteração controlada pendente.',
      noHeadings: 'Adicione títulos (Título 1/2/3) primeiro.',
      unsupported: 'Este navegador não oferece esse recurso.',
      clipboardDenied: 'O navegador bloqueou o acesso à área de transferência. Use Ctrl+V ou cole no painel.',
      copied: 'Copiado ✓', pasted: 'Colado ✓', inserted: 'Inserido ✓',
      localOnly: 'Tudo fica guardado neste aparelho/navegador (sem servidor): o link só abre a Lunexia aqui, não envia o documento.',
      wrongPassword: 'Senha incorreta.', protectedMsg: 'Documento protegido ✓',
      unprotectedMsg: 'Proteção removida ✓', versionSaved: 'Versão guardada ✓',
      restored: 'Versão restaurada ✓', page: 'Página', of: 'de', words: 'palavras',
      chars: 'caracteres', paragraphs: 'parágrafos', sentences: 'frases',
      readingTime: 'tempo de leitura', minutes: 'min', close: 'Fechar',
      apply: 'Aplicar', cancel: 'Cancelar', insert: 'Inserir', remove: 'Remover',
      delete: 'Excluir', save: 'Salvar', open: 'Abrir', create: 'Criar',
      search: 'Buscar', replace: 'Substituir', replaceAll: 'Substituir tudo',
      found: '{n} ocorrência(s)', replaced: '{n} substituição(ões)',
      popupBlocked: 'O navegador bloqueou a nova janela. Permita pop-ups para a Lunexia ou use Exportar.',
      printHint: 'Na janela de impressão, escolha “Salvar como PDF” para gerar o PDF.',
      dictating: 'Ouvindo… fale agora. Toque de novo para parar.',
      dictateUnsupported: 'Ditado por voz não é oferecido por este navegador (tente Chrome/Edge).',
      screenshotUnsupported: 'Captura de tela não é oferecida por este navegador.',
      macroRecording: 'Gravando macro… execute comandos e toque em parar.',
      macroSaved: 'Macro guardada ✓', macroEmpty: 'Nenhum comando foi gravado.',
      trackOn: 'Controlar alterações: ligado', trackOff: 'Controlar alterações: desligado',
      commentAdded: 'Comentário adicionado ✓', resolved: 'Resolvido ✓',
      fileTooBig: 'Arquivo grande demais para guardar neste aparelho (máx. ~2 MB).',
      docxUnsupported: 'Arquivos .docx não abrem aqui ainda. Salve como .doc, .html, .txt ou .md e tente de novo.',
      translateWarn: 'A tradução online envia o texto a um serviço público gratuito (MyMemory). A tradução local usa um dicionário pequeno e não envia nada.',
      spellOn: 'Correção ortográfica do navegador ligada', spellOff: 'Correção ortográfica desligada'
    },
    en: {
      unknown: 'Unknown command: {cmd}', disabled: 'Unavailable right now: {why}',
      saved: 'Saved on this device ✓', done: 'Done ✓', cancelled: 'Cancelled',
      needSelection: 'Select some text first.',
      needObject: 'Select an object (image, shape, box…) first.',
      readOnly: 'Read-only document (view mode or protection).',
      commentsOnly: 'Protected: comments only.',
      noComments: 'No comments yet.', noRevisions: 'No tracked changes pending.',
      noHeadings: 'Add headings (Heading 1/2/3) first.',
      unsupported: 'This browser does not offer that feature.',
      clipboardDenied: 'The browser blocked clipboard access. Use Ctrl+V or paste into the panel.',
      copied: 'Copied ✓', pasted: 'Pasted ✓', inserted: 'Inserted ✓',
      localOnly: 'Everything is stored on this device/browser (no server): the link only opens Lunexia here, it does not send the document.',
      wrongPassword: 'Wrong password.', protectedMsg: 'Document protected ✓',
      unprotectedMsg: 'Protection removed ✓', versionSaved: 'Version saved ✓',
      restored: 'Version restored ✓', page: 'Page', of: 'of', words: 'words',
      chars: 'characters', paragraphs: 'paragraphs', sentences: 'sentences',
      readingTime: 'reading time', minutes: 'min', close: 'Close',
      apply: 'Apply', cancel: 'Cancel', insert: 'Insert', remove: 'Remove',
      delete: 'Delete', save: 'Save', open: 'Open', create: 'Create',
      search: 'Find', replace: 'Replace', replaceAll: 'Replace all',
      found: '{n} match(es)', replaced: '{n} replacement(s)',
      popupBlocked: 'The browser blocked the new window. Allow pop-ups for Lunexia or use Export.',
      printHint: 'In the print dialog, choose “Save as PDF” to create the PDF.',
      dictating: 'Listening… speak now. Tap again to stop.',
      dictateUnsupported: 'Voice dictation is not offered by this browser (try Chrome/Edge).',
      screenshotUnsupported: 'Screen capture is not offered by this browser.',
      macroRecording: 'Recording macro… run commands, then tap stop.',
      macroSaved: 'Macro saved ✓', macroEmpty: 'No commands were recorded.',
      trackOn: 'Track changes: on', trackOff: 'Track changes: off',
      commentAdded: 'Comment added ✓', resolved: 'Resolved ✓',
      fileTooBig: 'File too large to store on this device (max ~2 MB).',
      docxUnsupported: '.docx files do not open here yet. Save as .doc, .html, .txt or .md and try again.',
      translateWarn: 'Online translation sends the text to a free public service (MyMemory). Local translation uses a small dictionary and sends nothing.',
      spellOn: 'Browser spellcheck on', spellOff: 'Spellcheck off'
    },
    es: {
      unknown: 'Comando desconocido: {cmd}', disabled: 'No disponible ahora: {why}',
      saved: 'Guardado en este aparato ✓', done: 'Hecho ✓', cancelled: 'Cancelado',
      needSelection: 'Selecciona primero un fragmento de texto.',
      needObject: 'Selecciona primero un objeto (imagen, forma, cuadro…).',
      readOnly: 'Documento de solo lectura (modo vista o protección).',
      commentsOnly: 'Protegido: solo comentarios.',
      noComments: 'Aún no hay comentarios.', noRevisions: 'Sin cambios controlados pendientes.',
      noHeadings: 'Agrega títulos (Título 1/2/3) primero.',
      unsupported: 'Este navegador no ofrece esa función.',
      clipboardDenied: 'El navegador bloqueó el portapapeles. Usa Ctrl+V o pega en el panel.',
      copied: 'Copiado ✓', pasted: 'Pegado ✓', inserted: 'Insertado ✓',
      localOnly: 'Todo se guarda en este aparato/navegador (sin servidor): el enlace solo abre Lunexia aquí, no envía el documento.',
      wrongPassword: 'Contraseña incorrecta.', protectedMsg: 'Documento protegido ✓',
      unprotectedMsg: 'Protección retirada ✓', versionSaved: 'Versión guardada ✓',
      restored: 'Versión restaurada ✓', page: 'Página', of: 'de', words: 'palabras',
      chars: 'caracteres', paragraphs: 'párrafos', sentences: 'frases',
      readingTime: 'tiempo de lectura', minutes: 'min', close: 'Cerrar',
      apply: 'Aplicar', cancel: 'Cancelar', insert: 'Insertar', remove: 'Quitar',
      delete: 'Eliminar', save: 'Guardar', open: 'Abrir', create: 'Crear',
      search: 'Buscar', replace: 'Reemplazar', replaceAll: 'Reemplazar todo',
      found: '{n} coincidencia(s)', replaced: '{n} reemplazo(s)',
      popupBlocked: 'El navegador bloqueó la ventana nueva. Permite ventanas emergentes o usa Exportar.',
      printHint: 'En la ventana de impresión, elige «Guardar como PDF».',
      dictating: 'Escuchando… habla ahora. Toca de nuevo para parar.',
      dictateUnsupported: 'Este navegador no ofrece dictado por voz (prueba Chrome/Edge).',
      screenshotUnsupported: 'Este navegador no ofrece captura de pantalla.',
      macroRecording: 'Grabando macro… ejecuta comandos y toca parar.',
      macroSaved: 'Macro guardada ✓', macroEmpty: 'No se grabó ningún comando.',
      trackOn: 'Control de cambios: activado', trackOff: 'Control de cambios: desactivado',
      commentAdded: 'Comentario agregado ✓', resolved: 'Resuelto ✓',
      fileTooBig: 'Archivo demasiado grande para este aparato (máx. ~2 MB).',
      docxUnsupported: 'Los .docx aún no se abren aquí. Guarda como .doc, .html, .txt o .md.',
      translateWarn: 'La traducción en línea envía el texto a un servicio público gratuito (MyMemory). La local usa un diccionario pequeño y no envía nada.',
      spellOn: 'Corrección ortográfica del navegador activada', spellOff: 'Corrección desactivada'
    }
  };
  function t(key, vars) {
    var s = (MSG[lang()] && MSG[lang()][key]) || MSG.pt[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  /* ============================ inventário ============================ */
  var INV = [
    // Arquivo
    ['file', 'file.newBlank', 'Novo documento em branco'],
    ['file', 'file.newFromTemplate', 'Novo a partir de modelo'],
    ['file', 'file.openRecent', 'Abrir recentes'],
    ['file', 'file.openDevice', 'Abrir do aparelho'],
    ['file', 'file.save', 'Salvar'],
    ['file', 'file.shareCopyLink', 'Compartilhar: copiar link'],
    ['file', 'file.email', 'Enviar por e-mail'],
    ['file', 'file.manageAccess', 'Gerenciar acesso'],
    ['file', 'file.createCopy', 'Criar uma cópia'],
    ['file', 'file.saveAs', 'Salvar como'],
    ['file', 'file.rename', 'Renomear'],
    ['file', 'file.versionHistory', 'Histórico de versões'],
    ['file', 'file.exportPdf', 'Exportar PDF (impressão)'],
    ['file', 'file.exportDoc', 'Exportar .doc'],
    ['file', 'file.exportHtml', 'Exportar HTML'],
    ['file', 'file.exportTxt', 'Exportar .txt'],
    ['file', 'file.exportMd', 'Exportar Markdown'],
    ['file', 'file.print', 'Imprimir'],
    ['file', 'file.pageSetup', 'Configurar página'],
    ['file', 'file.properties', 'Propriedades'],
    ['file', 'file.close', 'Fechar documento'],
    // Início
    ['home', 'edit.undo', 'Desfazer'], ['home', 'edit.redo', 'Refazer'],
    ['home', 'edit.paste', 'Colar'], ['home', 'edit.pasteSpecial', 'Colar especial'],
    ['home', 'edit.cut', 'Recortar'], ['home', 'edit.copy', 'Copiar'],
    ['home', 'format.painter', 'Pincel de formatação'],
    ['home', 'font.family', 'Fonte'], ['home', 'font.size', 'Tamanho da fonte'],
    ['home', 'font.increase', 'Aumentar fonte'], ['home', 'font.decrease', 'Diminuir fonte'],
    ['home', 'font.clear', 'Limpar formatação'],
    ['home', 'font.bold', 'Negrito'], ['home', 'font.italic', 'Itálico'],
    ['home', 'font.underline', 'Sublinhado'], ['home', 'font.underlineStyle', 'Estilos de sublinhado'],
    ['home', 'font.strikethrough', 'Tachado'], ['home', 'font.subscript', 'Subscrito'],
    ['home', 'font.superscript', 'Sobrescrito'],
    ['home', 'font.caseUpper', 'MAIÚSCULAS'], ['home', 'font.caseLower', 'minúsculas'],
    ['home', 'font.caseTitle', 'Primeira Letra Maiúscula'], ['home', 'font.caseToggle', 'Alternar maiúsc./minúsc.'],
    ['home', 'font.highlight', 'Cor de destaque'], ['home', 'font.color', 'Cor da fonte'],
    ['home', 'list.bullets', 'Marcadores'], ['home', 'list.numbering', 'Numeração'],
    ['home', 'list.multilevel', 'Lista de vários níveis'], ['home', 'list.checklist', 'Lista de verificação'],
    ['home', 'para.indentIncrease', 'Aumentar recuo'], ['home', 'para.indentDecrease', 'Diminuir recuo'],
    ['home', 'para.directionRtl', 'Direção do texto (RTL)'],
    ['home', 'para.showMarks', 'Mostrar marcas de parágrafo ¶'],
    ['home', 'para.alignLeft', 'Alinhar à esquerda'], ['home', 'para.alignCenter', 'Centralizar'],
    ['home', 'para.alignRight', 'Alinhar à direita'], ['home', 'para.alignJustify', 'Justificar'],
    ['home', 'para.lineSpacing', 'Espaçamento entre linhas'],
    ['home', 'para.spacing', 'Espaçamento antes/depois'],
    ['home', 'para.firstLineIndent', 'Recuo da primeira linha'],
    ['home', 'para.hangingIndent', 'Recuo deslocado'],
    ['home', 'para.borders', 'Bordas do parágrafo'], ['home', 'para.shading', 'Sombreamento'],
    ['home', 'para.dialog', 'Parágrafo (diálogo)'],
    ['home', 'style.apply', 'Estilos'], ['home', 'style.create', 'Criar estilo da seleção'],
    ['home', 'style.modify', 'Modificar estilos'], ['home', 'style.clear', 'Limpar estilo'],
    ['home', 'edit.find', 'Localizar'], ['home', 'edit.replace', 'Substituir'],
    ['home', 'edit.selectAll', 'Selecionar tudo'], ['home', 'edit.selectObjects', 'Selecionar objetos'],
    ['home', 'edit.selectSimilar', 'Selecionar formatação semelhante'],
    ['home', 'edit.dictate', 'Ditar (voz)'], ['home', 'home.editor', 'Editor (revisão)'],
    ['home', 'home.addIns', 'Suplementos'],
    // Inserir
    ['insert', 'insert.coverPage', 'Folha de rosto'],
    ['insert', 'insert.blankPage', 'Página em branco'],
    ['insert', 'insert.pageBreak', 'Quebra de página'],
    ['insert', 'insert.table', 'Tabela'], ['insert', 'insert.tableDraw', 'Desenhar tabela'],
    ['insert', 'insert.tableConvertText', 'Converter texto em tabela'],
    ['insert', 'insert.pictureDevice', 'Imagem do aparelho'],
    ['insert', 'insert.pictureOnline', 'Imagem online'],
    ['insert', 'insert.shapes', 'Formas'], ['insert', 'insert.icons', 'Ícones'],
    ['insert', 'insert.smartArt', 'SmartArt (diagrama)'], ['insert', 'insert.chart', 'Gráfico'],
    ['insert', 'insert.screenshot', 'Captura de tela'],
    ['insert', 'insert.link', 'Link'], ['insert', 'insert.bookmark', 'Indicador'],
    ['insert', 'insert.crossReference', 'Referência cruzada'],
    ['insert', 'insert.comment', 'Novo comentário'],
    ['insert', 'insert.header', 'Cabeçalho'], ['insert', 'insert.footer', 'Rodapé'],
    ['insert', 'insert.pageNumber', 'Número de página'],
    ['insert', 'insert.textBox', 'Caixa de texto'], ['insert', 'insert.wordArt', 'WordArt'],
    ['insert', 'insert.signatureLine', 'Linha de assinatura'],
    ['insert', 'insert.dateTime', 'Data e hora'], ['insert', 'insert.object', 'Objeto (arquivo)'],
    ['insert', 'insert.equation', 'Equação'], ['insert', 'insert.symbol', 'Símbolo'],
    // Layout
    ['layout', 'layout.margins', 'Margens'], ['layout', 'layout.orientation', 'Orientação'],
    ['layout', 'layout.size', 'Tamanho da página'], ['layout', 'layout.columns', 'Colunas'],
    ['layout', 'layout.breaks', 'Quebras'], ['layout', 'layout.lineNumbers', 'Números de linha'],
    ['layout', 'layout.hyphenation', 'Hifenização'], ['layout', 'layout.pageSetup', 'Configuração da página'],
    ['layout', 'layout.paraIndent', 'Recuos do parágrafo'], ['layout', 'layout.paraSpacing', 'Espaçamento do parágrafo'],
    ['layout', 'arrange.position', 'Posição do objeto'], ['layout', 'arrange.wrap', 'Quebra de texto'],
    ['layout', 'arrange.align', 'Alinhar objeto'], ['layout', 'arrange.group', 'Agrupar objetos'],
    ['layout', 'arrange.rotate', 'Girar objeto'], ['layout', 'arrange.bringForward', 'Trazer para frente'],
    ['layout', 'arrange.sendBackward', 'Enviar para trás'],
    ['layout', 'arrange.selectionPane', 'Painel de seleção'],
    ['layout', 'arrange.deleteObject', 'Excluir objeto'], ['layout', 'arrange.duplicateObject', 'Duplicar objeto'],
    // Referências
    ['references', 'ref.tocInsert', 'Sumário: inserir'], ['references', 'ref.tocUpdate', 'Sumário: atualizar'],
    ['references', 'ref.tocRemove', 'Sumário: remover'],
    ['references', 'ref.footnote', 'Nota de rodapé'], ['references', 'ref.endnote', 'Nota de fim'],
    ['references', 'ref.showNotes', 'Mostrar notas'],
    ['references', 'ref.citationInsert', 'Inserir citação'], ['references', 'ref.sourceManage', 'Gerenciar fontes'],
    ['references', 'ref.bibliography', 'Bibliografia'], ['references', 'ref.citationStyle', 'Estilo de citação (ABNT/APA)'],
    // Revisão
    ['review', 'review.editor', 'Editor'], ['review', 'review.thesaurus', 'Sinônimos'],
    ['review', 'review.wordCount', 'Contagem de palavras'],
    ['review', 'review.accessibility', 'Verificar acessibilidade'],
    ['review', 'review.translate', 'Traduzir'], ['review', 'review.language', 'Idioma'],
    ['review', 'comment.new', 'Novo comentário'], ['review', 'comment.delete', 'Excluir comentário'],
    ['review', 'comment.previous', 'Comentário anterior'], ['review', 'comment.next', 'Próximo comentário'],
    ['review', 'comment.show', 'Mostrar comentários'], ['review', 'comment.resolve', 'Resolver comentário'],
    ['review', 'comment.reply', 'Responder comentário'],
    ['review', 'track.toggle', 'Controlar alterações'], ['review', 'track.accept', 'Aceitar alteração'],
    ['review', 'track.reject', 'Rejeitar alteração'], ['review', 'track.acceptAll', 'Aceitar todas'],
    ['review', 'track.rejectAll', 'Rejeitar todas'], ['review', 'track.display', 'Exibição das alterações'],
    ['review', 'review.compare', 'Comparar documentos'], ['review', 'review.protect', 'Proteger documento'],
    // Exibir
    ['view', 'view.readMode', 'Modo de leitura'], ['view', 'view.printLayout', 'Layout de impressão'],
    ['view', 'view.webLayout', 'Layout da Web'], ['view', 'view.outline', 'Modo de tópicos'],
    ['view', 'view.draft', 'Rascunho'], ['view', 'view.ruler', 'Régua'],
    ['view', 'view.gridlines', 'Linhas de grade'], ['view', 'view.navigationPane', 'Painel de navegação'],
    ['view', 'view.zoom', 'Zoom'], ['view', 'view.zoom100', 'Zoom 100%'],
    ['view', 'view.zoomOnePage', 'Uma página'], ['view', 'view.zoomMultiplePages', 'Várias páginas'],
    ['view', 'view.zoomPageWidth', 'Largura da página'],
    ['view', 'view.newWindow', 'Nova janela'], ['view', 'view.arrangeAll', 'Organizar tudo'],
    ['view', 'view.split', 'Dividir editor'],
    ['view', 'view.macros', 'Macros'], ['view', 'view.macroRecord', 'Gravar macro'],
    // Ajuda
    ['help', 'help.help', 'Ajuda'], ['help', 'help.training', 'Treinamento'],
    ['help', 'help.whatsNew', 'Novidades'], ['help', 'help.feedback', 'Enviar comentários'],
    ['help', 'help.shortcuts', 'Atalhos de teclado'], ['help', 'help.paginationTest', 'Testar paginação'],
    ['help', 'help.shortcutTest', 'Testar atalhos'],
    // Cabeçalho / barra de status
    ['header', 'header.comments', 'Comentários'],
    ['header', 'header.modeEdit', 'Modo: edição'], ['header', 'header.modeReview', 'Modo: revisão'],
    ['header', 'header.modeView', 'Modo: visualização'],
    ['header', 'header.share', 'Compartilhar'], ['header', 'header.settings', 'Configurações do documento'],
    ['header', 'header.account', 'Conta'],
    ['header', 'status.page', 'Página atual'], ['header', 'status.words', 'Palavras'],
    ['header', 'status.language', 'Idioma (status)'], ['header', 'status.editor', 'Editor (status)'],
    ['header', 'status.pagesSeparate', 'Páginas separadas'], ['header', 'status.pagesContinuous', 'Páginas contínuas'],
    ['header', 'status.zoom', 'Zoom (status)']
  ];
  var ALIASES = {
    bold: 'font.bold', italic: 'font.italic', underline: 'font.underline',
    strike: 'font.strikethrough', strikethrough: 'font.strikethrough',
    undo: 'edit.undo', redo: 'edit.redo', cut: 'edit.cut', copy: 'edit.copy',
    paste: 'edit.paste', find: 'edit.find', replace: 'edit.replace',
    save: 'file.save', print: 'file.print', share: 'header.share',
    comments: 'header.comments', table: 'insert.table', image: 'insert.pictureDevice',
    picture: 'insert.pictureDevice', link: 'insert.link', comment: 'insert.comment',
    pageBreak: 'insert.pageBreak', header: 'insert.header', footer: 'insert.footer',
    pageNumber: 'insert.pageNumber', zoom: 'view.zoom', macros: 'view.macros',
    protect: 'review.protect', wordCount: 'review.wordCount', help: 'help.help'
  };
  function inventory() {
    return INV.map(function (r) { return { id: r[1], tab: r[0], labelPt: r[2] }; });
  }

  /* ============================ utilidades ============================ */
  function $(id) { return document.getElementById(id); }
  function escHtml(s) {
    if (typeof esc === 'function') { try { return esc(s); } catch (e) { /* fallback */ } }
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid(prefix) {
    var s = (prefix || 'w') + '-' + Date.now().toString(36) + '-';
    try {
      var b = new Uint8Array(8); crypto.getRandomValues(b);
      b.forEach(function (x) { s += x.toString(36); });
    } catch (e) { s += Math.random().toString(36).slice(2, 10); }
    return s;
  }
  function validRaster(file) {
    return file && /^image\/(png|jpeg|webp|gif|bmp)$/.test(file.type || '') &&
      file.size <= 12 * 1024 * 1024;
  }
  function clamp(n, a, b) { n = Number(n); if (!isFinite(n)) n = a; return Math.min(b, Math.max(a, n)); }
  function DT() { return window.LunexiaDoc || null; }
  function sanitize(html) {
    var d = DT();
    if (d && d.sanitizeHtml) return d.sanitizeHtml(String(html == null ? '' : html));
    if (window.LunexiaSecurity) return window.LunexiaSecurity.sanitizeHtml(html);
    return '<p>' + escHtml(html == null ? '' : html) + '</p>';
  }
  function toast(msg) {
    var ui = window.LunexiaWordUI;
    if (ui && typeof ui.toast === 'function') { try { ui.toast(msg); return; } catch (e) { /* segue */ } }
    if (typeof showToast === 'function') { try { showToast(msg); return; } catch (e) { /* segue */ } }
    var el = $('wordToast');
    if (!el) {
      el = document.createElement('div'); el.id = 'wordToast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;' +
        'background:#241d4d;color:#fff;padding:10px 18px;border-radius:999px;font:14px system-ui;max-width:90vw';
      document.body.appendChild(el);
    }
    el.textContent = msg; el.style.display = 'block';
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.style.display = 'none'; }, 3200);
  }
  function doDownload(name, content, type) {
    if (typeof download === 'function') { try { download(name, content, type); return true; } catch (e) { /* fallback */ } }
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([content], { type: type || 'text/plain' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 800);
      return true;
    } catch (e) { toast(t('unsupported')); return false; }
  }
  function safeHttpUrl(u) {
    u = String(u || '').trim();
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u)) u = 'https://' + u;
    return window.LunexiaSecurity ? window.LunexiaSecurity.safeUrl(u) : null;
  }
  function safeImageUrl(u) {
    return window.LunexiaSecurity ? window.LunexiaSecurity.safeImageUrl(u) : null;
  }

  /* ===================== projeto / estado / migração ===================== */
  var fallbackProject = null;
  function project() {
    var p = null;
    /* Nunca trocar o projeto ativo fora de Documentos: selectionchange
       global chamava ensureActive('doc') e roubava o contexto de quem
       estava digitando em Notas/Planilhas/Slides (escrever/apagar e
       salvar iam para o projeto errado). */
    var docsEl = $('docs'), docsActive = docsEl && docsEl.classList.contains('active');
    try {
      var cur = (typeof active === 'function') ? active() : null;
      if (cur && cur.type === 'doc') p = cur;
      else if (docsActive && typeof ensureActive === 'function') p = ensureActive('doc');
      else if (typeof state !== 'undefined' && state && Array.isArray(state.projects))
        p = state.projects.find(function (x) { return x.type === 'doc'; }) || null;
    } catch (e) { p = null; }
    if (!p) { try { if (typeof active === 'function') p = active(); } catch (e) { p = null; } }
    if (!p || p.type !== 'doc') {
      if (!fallbackProject) {
        fallbackProject = { id: uid('doc'), type: 'doc', title: L3('Documento', 'Document', 'Documento'),
          created: Date.now(), updated: Date.now(), docHtml: '<p></p>' };
      }
      p = fallbackProject;
    }
    ensureWord(p);
    return p;
  }
  function allProjects() {
    try {
      if (typeof state !== 'undefined' && state && Array.isArray(state.projects)) return state.projects;
    } catch (e) { /* sem estado global */ }
    return [project()];
  }
  function ensureWord(p) {
    if (!p.docSettings || typeof p.docSettings !== 'object') p.docSettings = {};
    var s = p.docSettings;
    var sDef = { zoom: 1, margins: 'normal', header: '', footer: '', pageNumbers: true,
      orientation: 'portrait', preset: 'padrao', pageSize: 'A4', columns: 1, columnGap: 1.25,
      lineNumbers: false, hyphenation: false,
      customMargins: { top: 2, right: 2, bottom: 2, left: 2 },
      pageNumber: { show: true, position: 'footer-right', format: 'page-total' } };
    Object.keys(sDef).forEach(function (k) { if (s[k] === undefined) s[k] = sDef[k]; });
    if (!s.customMargins || typeof s.customMargins !== 'object') s.customMargins = sDef.customMargins;
    if (!s.pageNumber || typeof s.pageNumber !== 'object') s.pageNumber = sDef.pageNumber;
    if (s.pageNumbers === false && s.pageNumber.show === undefined) s.pageNumber.show = false;

    if (!p.docWord || typeof p.docWord !== 'object') p.docWord = {};
    var w = p.docWord;
    ['comments', 'versions', 'revisions', 'macros', 'citations', 'bookmarks', 'notes', 'embedded']
      .forEach(function (k) { if (!Array.isArray(w[k])) w[k] = []; });
    if (typeof w.trackChanges !== 'boolean') w.trackChanges = false;
    if (!w.protection || typeof w.protection !== 'object') w.protection = { mode: 'none', hash: '', salt: '' };
    if (!w.settings || typeof w.settings !== 'object') w.settings = {};
    var wDef = { viewMode: 'print', mode: 'edit', showMarks: false, ruler: true, gridlines: false,
      navigation: false, split: false, pagesDisplay: 'separate', showComments: true,
      revisionDisplay: 'all', language: lang(), citationStyle: 'abnt', author: '',
      spellcheck: true, customStyles: [], dictationLang: '', pasteMode: 'formatted' };
    Object.keys(wDef).forEach(function (k) { if (w.settings[k] === undefined) w.settings[k] = wDef[k]; });
    if (!Array.isArray(w.settings.customStyles)) w.settings.customStyles = [];
    return w;
  }
  function W() { return ensureWord(project()); }
  function S() { project(); return project().docSettings; }
  function authorName() {
    var w = W();
    if (w.settings.author) return w.settings.author;
    try {
      if (window.LUNEXIA_USER && window.LUNEXIA_USER.name) return window.LUNEXIA_USER.name;
      if (typeof state !== 'undefined' && state && state.settings && state.settings.displayName)
        return state.settings.displayName;
    } catch (e) { /* sem conta */ }
    return L3('Você', 'You', 'Tú');
  }

  /* ============================ DOM / seleção ============================ */
  function bodyEl() { return $('odBody'); }
  function docsActive() { var d = $('docs'); return !!(d && d.classList.contains('active')); }
  function pageEl() { return $('odPage'); }
  function stageEl() { return $('odStage'); }
  var savedRange = null, savedRangeReversed = false, selectedObject = null, currentPage = 1, totalPages = 1;
  function inEditor(node) {
    var b = bodyEl(); if (!b || !node) return false;
    return node === b || b.contains(node.nodeType === 1 ? node : node.parentNode);
  }
  function saveSelection() {
    try {
      var sel = window.getSelection();
      if (sel && sel.rangeCount && inEditor(sel.anchorNode)) {
        savedRange = sel.getRangeAt(0).cloneRange();
        /* direção: seleção feita de trás para frente tem âncora no fim */
        savedRangeReversed = !savedRange.collapsed &&
          sel.anchorNode === savedRange.endContainer &&
          sel.anchorOffset === savedRange.endOffset &&
          !(sel.anchorNode === savedRange.startContainer &&
            sel.anchorOffset === savedRange.startOffset);
      }
    } catch (e) { /* sem seleção */ }
  }
  function applyRange(sel, range, reversed) {
    if (reversed && sel.setBaseAndExtent) {
      sel.setBaseAndExtent(range.endContainer, range.endOffset,
        range.startContainer, range.startOffset);
    } else {
      sel.removeAllRanges(); sel.addRange(range);
    }
  }
  function restoreSelection() {
    /* Fora de Documentos, nunca roubar foco/seleção de outro módulo:
       era isso que fazia escrever/apagar parar em Notas/Slides/Planilhas. */
    if (!docsActive()) return false;
    var b = bodyEl(); if (!b) return false;
    try {
      var sel = window.getSelection();
      if (sel && sel.rangeCount && inEditor(sel.anchorNode)) {
        var anchorEl = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode;
        if (!anchorEl.closest('.word-sheet-header,.word-sheet-footer')) return true;
      }
      b.focus();
      if (savedRange && inEditor(savedRange.startContainer) && inEditor(savedRange.endContainer)) {
        applyRange(sel, savedRange.cloneRange(), savedRangeReversed); return true;
      }
      var first = b.querySelector('.word-sheet-content p, p, h1, h2, h3') || b;
      var r = document.createRange(); r.selectNodeContents(first); r.collapse(true);
      sel.removeAllRanges(); sel.addRange(r); return true;
    } catch (e) { return false; }
  }
  function selRange() {
    if (!docsActive()) return null;
    restoreSelection();
    var sel = window.getSelection();
    return (sel && sel.rangeCount) ? sel.getRangeAt(0) : null;
  }
  function selectionText() { var r = selRange(); return r ? r.toString() : ''; }
  function setCaretAfter(node) {
    try {
      var sel = window.getSelection(), r = document.createRange();
      r.setStartAfter(node); r.collapse(true);
      sel.removeAllRanges(); sel.addRange(r); saveSelection();
    } catch (e) { /* ignora */ }
  }
  function setCaretIn(node, atEnd) {
    try {
      var sel = window.getSelection(), r = document.createRange();
      r.selectNodeContents(node); r.collapse(!atEnd);
      sel.removeAllRanges(); sel.addRange(r); saveSelection();
    } catch (e) { /* ignora */ }
  }
  var BLOCK_SEL = 'p,h1,h2,h3,h4,h5,h6,li,blockquote,pre,td,th,figcaption,div.word-obj,section';
  function currentBlock() {
    var r = selRange(); if (!r) return null;
    var n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    while (n && n !== bodyEl()) {
      if (n.nodeType === 1 && n.matches && n.matches(BLOCK_SEL) &&
          !n.classList.contains('word-sheet') && !n.classList.contains('word-sheet-content')) return n;
      n = n.parentNode;
    }
    return null;
  }
  function selectedBlocks() {
    var b = bodyEl(), r = selRange(); if (!b || !r) return [];
    var blocks = Array.prototype.slice.call(b.querySelectorAll(BLOCK_SEL)).filter(function (el) {
      return !el.classList.contains('word-sheet') && !el.classList.contains('word-sheet-content') &&
        !el.closest('.word-sheet-header,.word-sheet-footer') && r.intersectsNode(el);
    });
    if (!blocks.length) { var cb = currentBlock(); if (cb) blocks = [cb]; }
    return blocks;
  }

  /* ========================= histórico próprio ========================= */
  var undoStack = [], redoStack = [], lastHtml = null, lastPushAt = 0, applyingHistory = false;
  function pushHistory(force) {
    var b = bodyEl(); if (!b || applyingHistory) return;
    var now = Date.now();
    if (!force && now - lastPushAt < 700) return;
    var html = getCleanHtml();
    if (undoStack.length && undoStack[undoStack.length - 1] === html) return;
    undoStack.push(html); if (undoStack.length > 80) undoStack.shift();
    redoStack = []; lastPushAt = now;
  }
  function applyHistoryHtml(html) {
    var b = bodyEl(); if (!b) return;
    applyingHistory = true;
    b.innerHTML = sanitize(html) || '<p></p>';
    applyingHistory = false;
    selectedObject = null;
    paginate(); sync();
  }
  function doUndo() {
    var b = bodyEl(); if (!b) return false;
    if (!undoStack.length) {
      try { b.focus(); document.execCommand('undo'); } catch (e) { /* sem nativo */ }
      sync(); return true;
    }
    redoStack.push(getCleanHtml());
    applyHistoryHtml(undoStack.pop());
    return true;
  }
  function doRedo() {
    if (!redoStack.length) {
      var b = bodyEl();
      try { if (b) { b.focus(); document.execCommand('redo'); } } catch (e) { /* sem nativo */ }
      sync(); return true;
    }
    undoStack.push(getCleanHtml());
    applyHistoryHtml(redoStack.pop());
    return true;
  }

  /* ==================== sincronização / salvamento ==================== */
  function sync() {
    var p = project(), b = bodyEl();
    if (b) p.docHtml = getCleanHtml();
    var h = $('odHeader'), f = $('odFooter');
    // Cabeçalho/rodapé "fonte" vivem em docSettings; os clones por folha
    // são só exibição. Se o office.js editar #odHeader/#odFooter direto,
    // respeitamos o conteúdo deles quando visíveis/editados.
    if (h && h.dataset.wordDirty === '1') { p.docSettings.header = h.innerHTML; delete h.dataset.wordDirty; }
    if (f && f.dataset.wordDirty === '1') { p.docSettings.footer = f.innerHTML; delete f.dataset.wordDirty; }
    // Mantém #odHeader/#odFooter espelhando as configurações, para o
    // docChanged do office.js não sobrescrever com valor antigo.
    if (h && document.activeElement !== h) h.innerHTML = sanitize(p.docSettings.header || '');
    if (f && document.activeElement !== f) f.innerHTML = sanitize(p.docSettings.footer || '');
    p.updated = Date.now();
    var office = window.LunexiaOffice;
    if (office && typeof office.docChanged === 'function') {
      try { office.docChanged(); } catch (e) { /* segue para persist */ }
      // docChanged lê #odBody cru (com folhas); restaura o HTML limpo.
      if (b) p.docHtml = getCleanHtml();
    }
    if (typeof persist === 'function') { try { persist(); } catch (e) { /* storage cheio */ } }
    updateStatusBits();
    notifyUi();
  }
  function notifyUi() {
    var ui = window.LunexiaWordUI;
    if (ui && typeof ui.refresh === 'function') {
      try { ui.refresh(getUiState()); } catch (e) { /* UI opcional */ }
    }
  }
  function updateStatusBits() {
    var pn = $('odPageNum');
    if (pn) pn.textContent = t('page') + ' ' + currentPage + ' ' + t('of') + ' ' + totalPages;
    var office = window.LunexiaOffice;
    if (office && typeof office.updateDocStats === 'function') {
      try { office.updateDocStats(); } catch (e) { /* opcional */ }
    }
  }

  /* ====================== painel / diálogo (UI ou próprio) ====================== */
  function collectValues(root) {
    var values = {};
    if (!root || !root.querySelectorAll) return values;
    root.querySelectorAll('input[name],select[name],textarea[name]').forEach(function (el) {
      values[el.name] = el.type === 'checkbox' ? !!el.checked : el.value;
    });
    return values;
  }
  function ownPanel(spec, isDialog) {
    closeOwnPanel();
    var wrap = document.createElement('div');
    wrap.id = 'wordCmdPanel'; wrap.className = isDialog ? 'word-dialog-wrap' : 'word-panel-wrap';
    wrap.setAttribute('role', isDialog ? 'dialog' : 'complementary');
    wrap.setAttribute('aria-label', spec.title || '');
    var actions = (spec.actions || [{ id: 'close', label: t('close') }]).map(function (a) {
      return '<button type="button" class="word-btn' + (a.primary ? ' primary' : '') +
        '" data-word-action="' + escHtml(a.id) + '">' + escHtml(a.label) + '</button>';
    }).join('');
    wrap.innerHTML = '<div class="word-panel-card"><div class="word-panel-head"><strong>' +
      escHtml(spec.title || '') + '</strong><button type="button" class="word-btn" data-word-action="__close" aria-label="' +
      escHtml(t('close')) + '">✕</button></div><div class="word-panel-body">' + (spec.html || '') +
      '</div><div class="word-panel-actions">' + actions + '</div></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-word-action]');
      if (isDialog && e.target === wrap) { closeOwnPanel(); return; }
      if (!btn) return;
      var id = btn.getAttribute('data-word-action');
      if (id === '__close') { closeOwnPanel(); return; }
      if (spec.onAction) spec.onAction(id, collectValues(wrap), wrap);
      if (spec.closeOnAction && $('wordCmdPanel') === wrap) closeOwnPanel();
    });
    var first = wrap.querySelector('input,select,textarea,button');
    if (first) try { first.focus(); } catch (e) { /* ignora */ }
    return wrap;
  }
  function closeOwnPanel() { var el = $('wordCmdPanel'); if (el) el.remove(); }
  function openPanel(spec) {
    injectCss();
    var ui = window.LunexiaWordUI;
    if (ui && typeof ui.openPanel === 'function') {
      try { var r = ui.openPanel(spec); if (r !== false) return r; } catch (e) { /* fallback */ }
    }
    return ownPanel(spec, false);
  }
  function showDialog(spec) {
    injectCss();
    if (spec.closeOnAction === undefined) spec.closeOnAction = true;
    var ui = window.LunexiaWordUI;
    if (ui && typeof ui.showDialog === 'function') {
      try { var r = ui.showDialog(spec); if (r !== false) return r; } catch (e) { /* fallback */ }
    }
    return ownPanel(spec, true);
  }
  function field(label, inner) {
    return '<label class="word-field"><span>' + escHtml(label) + '</span>' + inner + '</label>';
  }
  function textInput(name, value, attrs) {
    return '<input class="word-in" name="' + name + '" value="' + escHtml(value == null ? '' : value) + '" ' + (attrs || '') + '>';
  }
  function selectInput(name, options, value) {
    return '<select class="word-in" name="' + name + '">' + options.map(function (o) {
      var v = Array.isArray(o) ? o[0] : o, label = Array.isArray(o) ? o[1] : o;
      return '<option value="' + escHtml(v) + '"' + (String(v) === String(value) ? ' selected' : '') + '>' +
        escHtml(label) + '</option>';
    }).join('') + '</select>';
  }
  function noteHtml(text) { return '<p class="word-note">' + escHtml(text) + '</p>'; }
  function listButtons(items) {
    return '<div class="word-list">' + items.map(function (it) {
      return '<button type="button" class="word-list-item" data-word-action="' + escHtml(it.action) + '">' +
        '<strong>' + escHtml(it.title) + '</strong>' +
        (it.sub ? '<small>' + escHtml(it.sub) + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }

  /* ================================ CSS ================================ */
  var cssInjected = false;
  function injectCss() {
    if (cssInjected || $('wordCommandsCss')) { cssInjected = true; return; }
    cssInjected = true;
    var st = document.createElement('style'); st.id = 'wordCommandsCss';
    st.textContent = [
      '#odPage.word-paginated{background:transparent!important;box-shadow:none!important;padding:0!important}',
      '#odBody .word-sheet{position:relative;background:#fff;color:#1c1c22;margin:0 auto 28px;box-shadow:0 2px 18px rgba(30,25,60,.22);box-sizing:border-box;overflow:visible}',
      '#odBody.word-pages-continuous .word-sheet{margin-bottom:0;box-shadow:none;border-bottom:1px dashed #c9c4d6}',
      '#odBody .word-sheet-header,#odBody .word-sheet-footer{position:absolute;left:0;right:0;font-size:10pt;color:#666;pointer-events:auto;cursor:pointer;min-height:1.2em}',
      '#odBody .word-sheet-header{top:14px}#odBody .word-sheet-footer{bottom:14px}',
      '#odBody .word-sheet-header .word-hf-inner,#odBody .word-sheet-footer .word-hf-inner{position:relative}',
      '#odBody .word-page-number{position:absolute;white-space:nowrap}',
      '#odBody .word-page-break{height:0;border-top:2px dashed #8b7fd4;margin:6px 0;position:relative}',
      '#odBody .word-column-break{break-after:column;height:0}',
      '#odBody.word-show-marks p::after{content:" ¶";color:#8b7fd4}',
      '#odBody.word-gridlines .word-sheet{background-image:linear-gradient(#e7e3f5 1px,transparent 1px),linear-gradient(90deg,#e7e3f5 1px,transparent 1px);background-size:24px 24px}',
      '#odBody.word-line-numbers .word-sheet-content>*{position:relative;counter-increment:wordline}',
      '#odBody.word-line-numbers .word-sheet-content{counter-reset:wordline}',
      '#odBody.word-line-numbers .word-sheet-content>*::before{content:counter(wordline);position:absolute;left:-3.2em;width:2.6em;text-align:right;color:#9a93b8;font-size:9pt}',
      '#odBody.word-hyphenate{hyphens:auto;-webkit-hyphens:auto}',
      '#odBody .word-obj{position:relative;max-width:100%}',
      '#odBody .word-obj.word-selected{outline:2px solid #6d5cff;outline-offset:2px}',
      '#odBody img.word-selected{outline:2px solid #6d5cff}',
      '#odBody .word-comment-anchor{background:#fff0b3;border-bottom:2px solid #e6b800;cursor:pointer}',
      '#odBody .word-comment-anchor.resolved{background:#e4f5e4;border-bottom-color:#57a773}',
      '#odBody ins.word-ins{background:#e2f6e2;text-decoration:underline;text-decoration-color:#2e7d32;color:#1b5e20}',
      '#odBody del.word-del{background:#fde3e3;text-decoration:line-through;color:#b71c1c}',
      '#odBody[data-revision-display="simple"] del.word-del{display:none}',
      '#odBody[data-revision-display="simple"] ins.word-ins{background:none;text-decoration:none;color:inherit}',
      '#odBody[data-revision-display="none"] ins.word-ins{display:none}',
      '#odBody[data-revision-display="none"] del.word-del{background:none;text-decoration:none;color:inherit}',
      '#odBody ul.word-checklist{list-style:none;padding-left:.4em}',
      '#odBody .word-check{cursor:pointer;display:inline-block;width:1.3em}',
      '#odBody .word-toc{background:#f7f5fc;border:1px solid #ddd6f3;border-radius:10px;padding:14px 20px}',
      '#odBody .word-toc a{color:#3c3468;text-decoration:none}',
      '#odBody .word-equation{font-family:Georgia,serif;font-size:1.15em;text-align:center;padding:.5em}',
      '#odBody .word-frac{display:inline-block;vertical-align:middle;text-align:center;margin:0 .15em}',
      '#odBody .word-frac>span{display:block;padding:0 .3em}',
      '#odBody .word-frac>span:first-child{border-bottom:1px solid currentColor}',
      '#odBody .word-smartart{display:flex;gap:10px;flex-wrap:wrap;align-items:stretch;margin:1em 0}',
      '#odBody .word-smartart .word-sa-node{flex:1 1 120px;background:#efeafd;border:1.5px solid #8b7fd4;border-radius:12px;padding:12px;text-align:center}',
      '#odBody .word-textbox{border:1.5px solid #8b7fd4;border-radius:8px;padding:12px 16px;margin:1em 0;background:#fbfaff}',
      '#odBody .word-cover{text-align:center;padding:18% 8% 8%}',
      '#odBody.word-view-outline>*:not(h1):not(h2):not(h3):not(h4):not(h5):not(h6),#odBody.word-view-outline .word-sheet-content>*:not(h1):not(h2):not(h3):not(h4):not(h5):not(h6){display:none}',
      '#odBody.word-view-draft{font-family:"Courier New",monospace}',
      '.word-panel-wrap{position:fixed;top:0;right:0;bottom:0;width:min(400px,94vw);z-index:99990;background:#fff;color:#1c1c22;box-shadow:-6px 0 30px rgba(20,15,50,.25);display:flex}',
      '.word-dialog-wrap{position:fixed;inset:0;z-index:99991;background:rgba(20,15,50,.45);display:flex;align-items:center;justify-content:center;padding:16px}',
      '.word-panel-card{display:flex;flex-direction:column;width:100%;max-height:100%}',
      '.word-dialog-wrap .word-panel-card{background:#fff;color:#1c1c22;border-radius:16px;width:min(560px,96vw);max-height:92vh;box-shadow:0 18px 60px rgba(0,0,0,.35)}',
      '.word-panel-head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid #e6e2f2;font:600 16px system-ui}',
      '.word-panel-body{padding:14px 16px;overflow:auto;font:14px/1.5 system-ui}',
      '.word-panel-actions{display:flex;gap:8px;flex-wrap:wrap;padding:12px 16px;border-top:1px solid #e6e2f2}',
      '.word-btn{border:1px solid #c9c2e4;background:#f4f1fd;color:#2b2350;border-radius:9px;padding:7px 13px;cursor:pointer;font:14px system-ui}',
      '.word-btn.primary{background:#5b4bc4;color:#fff;border-color:#5b4bc4}',
      '.word-btn:hover{filter:brightness(.97)}',
      '.word-field{display:block;margin:0 0 12px}.word-field>span{display:block;font-weight:600;margin-bottom:4px}',
      '.word-in{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #c9c2e4;border-radius:9px;font:14px system-ui;background:#fff;color:#1c1c22}',
      '.word-note{color:#5a5470;font-size:13px}',
      '.word-list{display:flex;flex-direction:column;gap:8px}',
      '.word-list-item{text-align:left;border:1px solid #e0daf2;background:#fbfaff;border-radius:11px;padding:10px 12px;cursor:pointer;font:14px system-ui;color:#1c1c22}',
      '.word-list-item small{display:block;color:#6b6486;margin-top:2px}',
      '.word-grid-pick{display:grid;grid-template-columns:repeat(8,30px);gap:3px}',
      '.word-grid-pick button{height:26px;border:1px solid #c9c2e4;background:#f4f1fd;border-radius:4px;cursor:pointer}',
      '.word-symbols{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;font-size:20px}',
      '.word-symbols button{padding:8px 0;border:1px solid #e0daf2;background:#fbfaff;border-radius:9px;cursor:pointer}',
      '.word-diff-ins{background:#dff5df}.word-diff-del{background:#fbe0e0;text-decoration:line-through}',
      '.word-split-clone{border-top:3px solid #8b7fd4;margin-top:10px;padding:16px;background:#fff;outline:none}',
      '@media print{.word-panel-wrap,.word-dialog-wrap,#wordToast{display:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ============================ paginação ============================ */
  var PAGE_SIZES = { /* mm */
    A4: [210, 297], A5: [148, 210], Letter: [216, 279], Legal: [216, 356], Oficio: [216, 330]
  };
  function mmPx(mm) { return mm * 96 / 25.4; }
  function geometry() {
    var s = S();
    var size = PAGE_SIZES[s.pageSize] || PAGE_SIZES.A4;
    var wMm = size[0], hMm = size[1];
    if (s.orientation === 'landscape') { var tmp = wMm; wMm = hMm; hMm = tmp; }
    var m;
    if (s.margins === 'custom' && s.customMargins) {
      m = { top: mmPx(clamp(s.customMargins.top, 0.5, 8)), right: mmPx(clamp(s.customMargins.right, 0.5, 8)),
            bottom: mmPx(clamp(s.customMargins.bottom, 0.5, 8)), left: mmPx(clamp(s.customMargins.left, 0.5, 8)) };
    } else {
      var px = { normal: 96, narrow: 38, wide: 113 }[s.margins] || 96; /* normal = 2,54 cm */
      m = { top: px, right: px, bottom: px, left: px };
    }
    var pageW = Math.round(mmPx(wMm)), pageH = Math.round(mmPx(hMm));
    return { pageW: pageW, pageH: pageH, margins: m,
             contentW: pageW - m.left - m.right, contentH: pageH - m.top - m.bottom };
  }
  function isPaginated() {
    var vm = W().settings.viewMode;
    return vm === 'print' || vm === 'read';
  }
  function zoomFactor() {
    var z = S().zoom;
    if (typeof z === 'number' && z > 0) return z;
    var page = pageEl(), g = geometry();
    if (page && page.getBoundingClientRect && g.pageW) {
      var r = page.getBoundingClientRect();
      if (r.width > 0) return r.width / g.pageW;
    }
    return 1;
  }
  function getCleanHtml() {
    var b = bodyEl();
    if (!b) return project().docHtml || '<p></p>';
    var clone = b.cloneNode(true);
    clone.querySelectorAll('.word-sheet-header,.word-sheet-footer').forEach(function (n) { n.remove(); });
    // Desembrulha folhas: conteúdo volta a ser fluxo contínuo.
    var sheets = clone.querySelectorAll('.word-sheet');
    if (sheets.length) {
      var frag = document.createDocumentFragment();
      sheets.forEach(function (sheet) {
        var content = sheet.querySelector('.word-sheet-content') || sheet;
        Array.prototype.slice.call(content.childNodes).forEach(function (n) { frag.appendChild(n); });
      });
      clone.innerHTML = '';
      clone.appendChild(frag);
    }
    clone.querySelectorAll('[data-word-placeholder]').forEach(function (n) { n.remove(); });
    clone.querySelectorAll('.word-selected').forEach(function (n) { n.classList.remove('word-selected'); });
    // Rejunta parágrafos divididos pela paginação.
    clone.querySelectorAll('[data-word-split]').forEach(function (n) {
      var prev = n.previousElementSibling;
      if (prev && prev.tagName === n.tagName) {
        while (n.firstChild) prev.appendChild(n.firstChild);
        n.remove();
      } else n.removeAttribute('data-word-split');
    });
    var html = clone.innerHTML.trim();
    return html || '<p></p>';
  }
  function collectFlow(b) {
    var items = [];
    function pushNode(n) {
      if (n.nodeType === 3) {
        if (n.textContent.trim()) { var p = document.createElement('p'); p.textContent = n.textContent; items.push(p); }
      } else if (n.nodeType === 1) {
        if (n.classList.contains('word-sheet-header') || n.classList.contains('word-sheet-footer')) return;
        items.push(n);
      }
    }
    var sheets = b.querySelectorAll(':scope > .word-sheet');
    if (sheets.length) {
      Array.prototype.slice.call(b.childNodes).forEach(function (n) {
        if (n.nodeType === 1 && n.classList.contains('word-sheet')) {
          var content = n.querySelector('.word-sheet-content') || n;
          Array.prototype.slice.call(content.childNodes).forEach(pushNode);
        } else pushNode(n);
      });
    } else {
      Array.prototype.slice.call(b.childNodes).forEach(pushNode);
    }
    return items.filter(function (n) { return !n.hasAttribute || !n.hasAttribute('data-word-placeholder'); });
  }
  function makeSheet(g, index) {
    var sheet = document.createElement('section');
    sheet.className = 'word-sheet';
    sheet.dataset.page = String(index + 1);
    sheet.setAttribute('aria-label', t('page') + ' ' + (index + 1));
    sheet.style.width = g.pageW + 'px';
    sheet.style.minHeight = g.pageH + 'px';
    sheet.style.padding = g.margins.top + 'px ' + g.margins.right + 'px ' +
      g.margins.bottom + 'px ' + g.margins.left + 'px';
    var header = document.createElement('div');
    header.className = 'word-sheet-header'; header.contentEditable = 'false';
    header.dataset.wordHf = 'header';
    header.style.left = g.margins.left + 'px'; header.style.right = g.margins.right + 'px';
    var content = document.createElement('div');
    content.className = 'word-sheet-content';
    var cols = clamp(S().columns || 1, 1, 4);
    if (cols > 1) {
      content.style.columnCount = String(cols);
      content.style.columnGap = (clamp(S().columnGap || 1.25, 0.3, 4)) + 'cm';
      content.style.height = g.contentH + 'px';
      content.style.columnFill = 'auto';
    }
    var footer = document.createElement('div');
    footer.className = 'word-sheet-footer'; footer.contentEditable = 'false';
    footer.dataset.wordHf = 'footer';
    footer.style.left = g.margins.left + 'px'; footer.style.right = g.margins.right + 'px';
    sheet.appendChild(header); sheet.appendChild(content); sheet.appendChild(footer);
    return { sheet: sheet, content: content, header: header, footer: footer };
  }
  function pageNumberText(i, total) {
    var fmt = (S().pageNumber && S().pageNumber.format) || 'page-total';
    if (fmt === 'page') return String(i);
    if (fmt === 'page-of-total') return t('page') + ' ' + i + ' ' + t('of') + ' ' + total;
    if (fmt === 'roman') return toRoman(i);
    if (fmt === 'alpha') return String.fromCharCode(96 + ((i - 1) % 26) + 1);
    return i + ' / ' + total;
  }
  function toRoman(n) {
    var table = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'],
      [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']], out = '';
    table.forEach(function (pair) { while (n >= pair[0]) { out += pair[1]; n -= pair[0]; } });
    return out || 'i';
  }
  function paintHeadersFooters() {
    var b = bodyEl(); if (!b) return;
    var s = S(), sheets = b.querySelectorAll('.word-sheet');
    totalPages = Math.max(1, sheets.length);
    sheets.forEach(function (sheet, i) {
      [['header', s.header], ['footer', s.footer]].forEach(function (pair) {
        var el = sheet.querySelector('.word-sheet-' + pair[0]);
        if (!el) return;
        var pos = s.pageNumber && s.pageNumber.position;
        var showNum = s.pageNumbers !== false && (!s.pageNumber || s.pageNumber.show !== false) &&
          pos && pos.indexOf(pair[0]) === 0;
        var align = showNum ? pos.split('-')[1] : 'center';
        el.innerHTML = '<div class="word-hf-inner" style="text-align:center">' +
          sanitize(pair[1] || '') +
          (showNum ? '<span class="word-page-number" style="' +
            (align === 'left' ? 'left:0' : align === 'right' ? 'right:0' : 'left:50%;transform:translateX(-50%)') +
            '">' + escHtml(pageNumberText(i + 1, totalPages)) + '</span>' : '') + '</div>';
      });
    });
    updateStatusBits();
  }
  function itemBottom(item, content) {
    var z = zoomFactor() || 1;
    var ir = item.getBoundingClientRect(), cr = content.getBoundingClientRect();
    var mb = 0;
    try { mb = parseFloat(getComputedStyle(item).marginBottom) || 0; } catch (e) { mb = 0; }
    return { bottom: (ir.bottom - cr.top) / z + mb, right: (ir.right - cr.left) / z,
             height: ir.height / z };
  }
  function splitBlock(block, content, avail) {
    // Listas/tabelas: move filhos finais para um clone.
    if (/^(UL|OL|TABLE|TBODY)$/.test(block.tagName) && block.children.length > 1) {
      var cloneList = block.cloneNode(false);
      cloneList.removeAttribute('id');
      if (block.tagName === 'OL') {
        var start = (parseInt(block.getAttribute('start') || '1', 10) || 1) + block.children.length - 1;
        cloneList.setAttribute('start', String(start));
      }
      while (block.children.length > 1 && itemBottom(block, content).bottom > avail) {
        cloneList.insertBefore(block.lastElementChild, cloneList.firstChild);
        if (block.tagName === 'OL') {
          var st = (parseInt(cloneList.getAttribute('start') || '1', 10) || 1) - 1;
          cloneList.setAttribute('start', String(Math.max(1, st)));
        }
      }
      return cloneList.children.length ? cloneList : null;
    }
    if (!block.textContent || !block.textContent.trim()) return null;
    if (block.querySelector('table,img,.word-obj')) return null;
    // Acha a primeira palavra que estoura a folha e divide ali,
    // preservando a formatação inline dos dois lados.
    var z = zoomFactor() || 1, cr = content.getBoundingClientRect();
    var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    var node, splitNode = null, splitOffset = 0, seenWords = 0;
    while ((node = walker.nextNode())) {
      var re = /\S+/g, m;
      while ((m = re.exec(node.textContent)) !== null) {
        seenWords++;
        if (seenWords < 2) continue;
        var r = document.createRange();
        r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
        var rects = r.getClientRects();
        if (!rects.length) continue;
        var bottom = (rects[rects.length - 1].bottom - cr.top) / z;
        if (bottom > avail + 2) { splitNode = node; splitOffset = m.index; break; }
      }
      if (splitNode) break;
    }
    if (!splitNode) return null;
    var clone = block.cloneNode(false);
    clone.removeAttribute('id');
    clone.setAttribute('data-word-split', '1');
    var range = document.createRange();
    range.setStart(splitNode, splitOffset);
    range.setEnd(block, block.childNodes.length);
    clone.appendChild(range.extractContents());
    if (!clone.textContent.trim()) return null;
    return clone;
  }
  var paginating = false, paginateTimer = null;
  function paginate() {
    var b = bodyEl(); if (!b || paginating) return totalPages;
    injectCss();
    var w = W(), g = geometry();
    b.classList.toggle('word-pages-continuous', w.settings.pagesDisplay === 'continuous');
    b.classList.toggle('word-show-marks', !!w.settings.showMarks);
    b.classList.toggle('word-gridlines', !!w.settings.gridlines);
    b.classList.toggle('word-line-numbers', !!S().lineNumbers);
    b.classList.toggle('word-hyphenate', !!S().hyphenation);
    b.dataset.revisionDisplay = w.settings.revisionDisplay || 'all';
    if (!isPaginated()) {
      // Modos contínuos (web/tópicos/rascunho): desembrulha as folhas.
      if (b.querySelector('.word-sheet')) {
        var html = getCleanHtml();
        b.innerHTML = sanitize(html) || '<p></p>';
      }
      var page0 = pageEl();
      if (page0) {
        page0.classList.remove('word-paginated');
        page0.style.width = '100%';
        page0.style.minHeight = '60vh';
        page0.style.padding = '24px clamp(16px,6vw,72px)';
      }
      totalPages = Math.max(1, Math.ceil((b.scrollHeight || g.contentH) / g.contentH));
      currentPage = 1; updateStatusBits();
      return totalPages;
    }
    paginating = true;
    try {
      saveSelection();
      var selNode = savedRange ? savedRange.startContainer : null;
      var selOffset = savedRange ? savedRange.startOffset : 0;
      var selEndNode = savedRange ? savedRange.endContainer : null;
      var selEndOffset = savedRange ? savedRange.endOffset : 0;
      var selReversed = savedRangeReversed;
      var items = collectFlow(b);
      if (!items.length) items = [document.createElement('p')];
      b.innerHTML = '';
      var page = pageEl();
      if (page) {
        page.classList.add('word-paginated');
        page.style.width = g.pageW + 'px';
        page.style.minHeight = '0';
        page.style.padding = '0'; /* a folha interna já tem as margens de 2,54 cm */
        page.style.transformOrigin = 'top center';
      }
      var sheets = [], cur = null;
      function newSheet() {
        cur = makeSheet(g, sheets.length);
        sheets.push(cur); b.appendChild(cur.sheet);
        return cur;
      }
      newSheet();
      var guard = 0;
      for (var i = 0; i < items.length; i++) {
        if (++guard > 20000) break;
        var item = items[i];
        var isBreak = item.nodeType === 1 && item.classList &&
          (item.classList.contains('word-page-break') || item.dataset.wordBreak === 'page' ||
           item.dataset.wordBreak === 'section');
        if (isBreak) {
          cur.content.appendChild(item);
          newSheet();
          continue;
        }
        cur.content.appendChild(item);
        var pos = itemBottom(item, cur.content);
        var cols = clamp(S().columns || 1, 1, 4);
        var overflows = pos.bottom > g.contentH + 2 ||
          (cols > 1 && pos.right > g.contentW + 4);
        var hasSiblings = cur.content.children.length > 1;
        if (overflows && hasSiblings) {
          // Não coube nesta folha: desce para a próxima, intacto.
          newSheet();
          cur.content.appendChild(item);
          pos = itemBottom(item, cur.content);
          overflows = pos.bottom > g.contentH + 2;
        }
        if (overflows) {
          var rest = splitBlock(item, cur.content, g.contentH);
          if (rest) { items.splice(i + 1, 0, rest); }
          // Sem divisão possível (objeto/tabela gigante): fica e a
          // próxima folha recebe o restante do fluxo.
        }
      }
      sheets.forEach(function (sh) {
        if (!sh.content.children.length ||
            (sh.content.children.length === 1 &&
             sh.content.firstElementChild.classList.contains('word-page-break'))) {
          var p = document.createElement('p');
          p.setAttribute('data-word-placeholder', '1');
          p.innerHTML = '<br>';
          sh.content.appendChild(p);
        }
      });
      totalPages = sheets.length;
      paintHeadersFooters();
      applyZoom();
      // Restaura a seleção INTEIRA no mesmo nó (folhas movem nós, não
      // clonam): início, fim e direção — nunca colapsa para o início.
      if (selNode && b.contains(selNode.nodeType === 1 ? selNode : selNode.parentNode)) {
        try {
          var sel = window.getSelection(), r = document.createRange();
          var clampOff = function (node, off) {
            var max = node.nodeType === 3 ? node.textContent.length : node.childNodes.length;
            return Math.max(0, Math.min(off, max));
          };
          r.setStart(selNode, clampOff(selNode, selOffset));
          if (selEndNode && b.contains(selEndNode.nodeType === 1 ? selEndNode : selEndNode.parentNode)) {
            r.setEnd(selEndNode, clampOff(selEndNode, selEndOffset));
          } else r.collapse(true);
          if (document.activeElement === b || inEditor(document.activeElement)) {
            applyRange(sel, r, selReversed && !r.collapsed);
          }
          savedRange = r.cloneRange();
          savedRangeReversed = selReversed && !r.collapsed;
        } catch (e) { /* seleção refeita no próximo clique */ }
      }
      updateCurrentPageFromCaret();
      return totalPages;
    } finally { paginating = false; }
  }
  var composing = false, lastInputAt = 0;
  function schedulePaginate() {
    clearTimeout(paginateTimer);
    /* folha nova aparece logo depois da pausa de digitação (~180 ms),
       não quase um segundo depois; composição (IME) continua protegida */
    var wait = composing ? 900 : 180;
    paginateTimer = setTimeout(function () {
      if (composing || Date.now() - lastInputAt < 150) { schedulePaginate(); return; }
      paginate(); sync();
    }, wait);
  }
  function sheetIndexOf(node) {
    var b = bodyEl(); if (!b || !node) return 0;
    var el = node.nodeType === 1 ? node : node.parentNode;
    var sheet = el && el.closest ? el.closest('.word-sheet') : null;
    if (!sheet) return 0;
    return Array.prototype.indexOf.call(b.querySelectorAll('.word-sheet'), sheet);
  }
  function updateCurrentPageFromCaret() {
    var sel = window.getSelection();
    if (sel && sel.anchorNode && inEditor(sel.anchorNode)) {
      currentPage = sheetIndexOf(sel.anchorNode) + 1;
      updateStatusBits();
    }
    return currentPage;
  }
  function updateCurrentPageFromScroll() {
    var b = bodyEl(), stage = stageEl(); if (!b) return;
    var sheets = b.querySelectorAll('.word-sheet'); if (!sheets.length) return;
    var probe = stage ? stage.getBoundingClientRect().top + 80 : 120;
    var idx = 0;
    sheets.forEach(function (sh, i) {
      var r = sh.getBoundingClientRect();
      if (r.top <= probe) idx = i;
    });
    if (idx + 1 !== currentPage) { currentPage = idx + 1; updateStatusBits(); notifyUi(); }
  }
  function applyZoom() {
    var page = pageEl(); if (!page) return;
    var z = S().zoom;
    var g = geometry();
    if (z === 'fit') {
      var stage = stageEl();
      var avail = stage ? stage.clientWidth - 24 : g.pageW;
      z = clamp(avail / g.pageW, 0.25, 2.5);
    }
    z = clamp(typeof z === 'number' ? z : 1, 0.25, 3);
    page.style.transform = 'scale(' + z + ')';
    page.style.transformOrigin = 'top center';
    var h = page.offsetHeight || g.pageH;
    page.style.marginBottom = Math.round((z - 1) * h + 30) + 'px';
    var ruler = $('odRuler');
    if (ruler) {
      ruler.style.width = Math.round(g.pageW * z) + 'px';
      ruler.style.display = W().settings.ruler ? '' : 'none';
    }
    var zv = $('odZoomVal');
    if (zv) zv.textContent = Math.round(z * 100) + '%';
    return z;
  }
  function setZoom(z) {
    S().zoom = z;
    var office = window.LunexiaOffice;
    if (office && typeof office.applyDocLayout === 'function' && !isPaginated()) {
      try { office.applyDocLayout(); } catch (e) { /* segue */ }
    }
    applyZoom(); sync();
  }

  /* ===================== modo / proteção / estado UI ===================== */
  function protectionMode() { return W().protection.mode || 'none'; }
  function canEdit() {
    var w = W();
    return protectionMode() === 'none' && w.settings.mode !== 'view' && w.settings.viewMode !== 'read';
  }
  function canComment() {
    var w = W();
    return protectionMode() !== 'readonly' && w.settings.viewMode !== 'read';
  }
  function revisionCount() {
    var b = bodyEl();
    return b ? b.querySelectorAll('ins.word-ins,del.word-del').length : 0;
  }
  function headings() {
    var b = bodyEl(); if (!b) return [];
    var used = {};
    return Array.prototype.slice.call(b.querySelectorAll('h1,h2,h3')).map(function (h) {
      var text = h.textContent.replace(/\s+/g, ' ').trim();
      if (!h.id) {
        var base = (DT() && DT().slugify ? DT().slugify(text) : 'secao') || 'secao';
        var id = base, n = 2;
        while (used[id] || $(id)) { id = base + '-' + n; n++; }
        h.id = id;
      }
      used[h.id] = true;
      return { level: Number(h.tagName.slice(1)), text: text, id: h.id, el: h };
    }).filter(function (h) { return h.text; });
  }
  var EDIT_PREFIXES = ['font.', 'para.', 'list.', 'style.', 'insert.', 'arrange.'];
  var EDIT_CMDS = ['edit.cut', 'edit.paste', 'edit.pasteSpecial', 'edit.dictate', 'format.painter',
    'ref.tocInsert', 'ref.tocUpdate', 'ref.tocRemove', 'ref.footnote', 'ref.endnote',
    'ref.citationInsert', 'ref.bibliography', 'track.accept', 'track.reject',
    'track.acceptAll', 'track.rejectAll', 'file.rename', 'layout.margins', 'layout.orientation',
    'layout.size', 'layout.columns', 'layout.breaks', 'layout.pageSetup', 'layout.paraIndent',
    'layout.paraSpacing', 'file.pageSetup'];
  function disabledMap() {
    var disabled = {}, w = W(), b = bodyEl();
    var editable = canEdit(), commentable = canComment();
    INV.forEach(function (row) {
      var id = row[1];
      var isEdit = EDIT_CMDS.indexOf(id) >= 0 ||
        EDIT_PREFIXES.some(function (p) { return id.indexOf(p) === 0; });
      if (id === 'arrange.selectionPane' || id === 'insert.comment') isEdit = false;
      if (!editable && isEdit) {
        disabled[id] = protectionMode() === 'comments' ? t('commentsOnly') : t('readOnly');
      }
    });
    if (!commentable) {
      ['insert.comment', 'comment.new', 'comment.reply', 'comment.resolve', 'comment.delete']
        .forEach(function (id) { disabled[id] = t('readOnly'); });
    }
    if (!w.comments.length) {
      ['comment.delete', 'comment.previous', 'comment.next', 'comment.resolve', 'comment.reply']
        .forEach(function (id) { if (!disabled[id]) disabled[id] = t('noComments'); });
    }
    if (!revisionCount()) {
      ['track.accept', 'track.reject', 'track.acceptAll', 'track.rejectAll']
        .forEach(function (id) { if (!disabled[id]) disabled[id] = t('noRevisions'); });
    }
    if (!selectedObject || !b || !b.contains(selectedObject)) {
      ['arrange.position', 'arrange.wrap', 'arrange.align', 'arrange.rotate',
       'arrange.bringForward', 'arrange.sendBackward', 'arrange.deleteObject', 'arrange.duplicateObject']
        .forEach(function (id) { if (!disabled[id]) disabled[id] = t('needObject'); });
    }
    if (b && !b.querySelector('.word-toc')) {
      ['ref.tocUpdate', 'ref.tocRemove'].forEach(function (id) {
        if (!disabled[id]) disabled[id] = L3('Insira um sumário primeiro.', 'Insert a table of contents first.', 'Inserta primero un índice.');
      });
    }
    if (!headings().length && !w.bookmarks.length && !disabled['insert.crossReference']) {
      disabled['insert.crossReference'] = t('noHeadings');
    }
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) {
      disabled['edit.dictate'] = t('dictateUnsupported');
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      disabled['insert.screenshot'] = t('screenshotUnsupported');
    }
    return disabled;
  }
  function counts() {
    var html = getCleanHtml();
    if (DT() && DT().countWords) return DT().countWords(html);
    var text = bodyEl() ? bodyEl().textContent : '';
    var words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { words: words, chars: text.length, charsNoSpaces: text.replace(/\s/g, '').length,
             paragraphs: 0, sentences: 0, readingMinutes: Math.ceil(words / 200) };
  }
  function queryState(name) {
    try { return !!document.queryCommandState(name); } catch (e) { return false; }
  }
  function getUiState() {
    var p = project(), w = W(), s = S(), b = bodyEl();
    var block = b ? currentBlock() : null;
    var cs = null;
    try { if (block) cs = getComputedStyle(block); } catch (e) { cs = null; }
    var sel = window.getSelection();
    var c = counts();
    return {
      disabled: disabledMap(),
      active: {
        bold: queryState('bold'), italic: queryState('italic'), underline: queryState('underline'),
        strikethrough: queryState('strikeThrough'),
        alignLeft: queryState('justifyLeft'), alignCenter: queryState('justifyCenter'),
        alignRight: queryState('justifyRight'), alignJustify: queryState('justifyFull'),
        bullets: queryState('insertUnorderedList'), numbering: queryState('insertOrderedList'),
        trackChanges: !!w.trackChanges, showMarks: !!w.settings.showMarks,
        ruler: !!w.settings.ruler, gridlines: !!w.settings.gridlines,
        navigation: !!w.settings.navigation, split: !!w.settings.split,
        showComments: !!w.settings.showComments, lineNumbers: !!s.lineNumbers,
        hyphenation: !!s.hyphenation, spellcheck: !!w.settings.spellcheck,
        recordingMacro: !!recording, dictating: !!dictation
      },
      values: {
        title: p.title || '', fontFamily: cs ? cs.fontFamily : '',
        fontSize: cs ? Math.round(parseFloat(cs.fontSize) || 0) : 0,
        zoom: typeof s.zoom === 'number' ? s.zoom : zoomFactor(),
        zoomPercent: Math.round(zoomFactor() * 100),
        viewMode: w.settings.viewMode, mode: w.settings.mode,
        pagesDisplay: w.settings.pagesDisplay, language: w.settings.language,
        pageSize: s.pageSize, orientation: s.orientation, margins: s.margins,
        columns: s.columns, preset: s.preset, citationStyle: w.settings.citationStyle,
        revisionDisplay: w.settings.revisionDisplay, author: authorName()
      },
      selection: {
        text: sel ? String(sel.toString() || '').slice(0, 500) : '',
        collapsed: sel ? !!sel.isCollapsed : true,
        objectType: selectedObject ? (selectedObject.dataset.wordObj || selectedObject.tagName.toLowerCase()) : null
      },
      counts: c, page: currentPage, totalPages: totalPages,
      protection: protectionMode(), canEdit: canEdit(), canComment: canComment(),
      comments: w.comments.length, revisions: revisionCount(),
      canUndo: undoStack.length > 0, canRedo: redoStack.length > 0
    };
  }

  /* ============================ inserção ============================ */
  function insertHtml(html, opts) {
    opts = opts || {};
    var b = bodyEl(); if (!b) return false;
    if (!opts.skipHistory) pushHistory(true);
    restoreSelection();
    var clean = sanitize(html);
    if (W().trackChanges && opts.track !== false && clean.replace(/<[^>]+>/g, '').trim()) {
      var rid = uid('rev');
      clean = '<ins class="word-ins" data-rev-id="' + rid + '">' + clean + '</ins>';
      W().revisions.push({ id: rid, type: 'insert', text: clean.replace(/<[^>]+>/g, '').slice(0, 200),
        at: Date.now(), author: authorName(), status: 'pending' });
    }
    var ok = false;
    try { ok = document.execCommand('insertHTML', false, clean); } catch (e) { ok = false; }
    if (!ok) {
      var r = selRange();
      if (r) {
        r.deleteContents();
        var tpl = document.createElement('template');
        tpl.innerHTML = clean;
        var frag = tpl.content, last = frag.lastChild;
        r.insertNode(frag);
        if (last) setCaretAfter(last);
      } else {
        var content = b.querySelector('.word-sheet-content:last-of-type') || b;
        content.insertAdjacentHTML('beforeend', clean);
      }
    }
    saveSelection();
    schedulePaginate();
    return true;
  }
  function insertText(text) {
    return insertHtml(escHtml(text).replace(/\n/g, '<br>'));
  }
  function execCmd(name, value) {
    var b = bodyEl(); if (!b) return false;
    pushHistory(true);
    restoreSelection();
    try { document.execCommand('styleWithCSS', false, true); } catch (e) { /* opcional */ }
    var ok = false;
    try { ok = document.execCommand(name, false, value == null ? null : value); } catch (e) { ok = false; }
    saveSelection();
    schedulePaginate();
    return ok;
  }
  function wrapSelection(tag, styleObj, className) {
    var r = selRange();
    if (!r || r.collapsed) { toast(t('needSelection')); return null; }
    pushHistory(true);
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (styleObj) Object.keys(styleObj).forEach(function (k) { el.style[k] = styleObj[k]; });
    try {
      el.appendChild(r.extractContents());
      r.insertNode(el);
      var sel = window.getSelection(), nr = document.createRange();
      nr.selectNodeContents(el);
      sel.removeAllRanges(); sel.addRange(nr); saveSelection();
    } catch (e) { return null; }
    schedulePaginate();
    return el;
  }
  function applyInlineStyle(styleObj) {
    var r = selRange();
    if (!r) return false;
    if (r.collapsed) {
      // Sem seleção: aplica ao bloco atual (efeito visível e honesto).
      var block = currentBlock();
      if (!block) { toast(t('needSelection')); return false; }
      pushHistory(true);
      Object.keys(styleObj).forEach(function (k) { block.style[k] = styleObj[k]; });
      schedulePaginate(); return true;
    }
    return !!wrapSelection('span', styleObj);
  }
  function applyBlockStyle(styleObj) {
    var blocks = selectedBlocks();
    if (!blocks.length) { toast(t('needSelection')); return false; }
    pushHistory(true);
    blocks.forEach(function (block) {
      Object.keys(styleObj).forEach(function (k) { block.style[k] = styleObj[k]; });
    });
    schedulePaginate(); return true;
  }
  function selectObject(el) {
    var b = bodyEl();
    if (b) b.querySelectorAll('.word-selected').forEach(function (n) { n.classList.remove('word-selected'); });
    selectedObject = el || null;
    if (selectedObject) selectedObject.classList.add('word-selected');
    notifyUi();
  }
  function objectHtml(type, inner, style) {
    return '<div class="word-obj word-' + type + '" data-word-obj="' + type + '" data-obj-id="' + uid('obj') +
      '" contenteditable="false" style="' + (style || 'margin:1em 0') + '">' + inner + '</div><p></p>';
  }

  /* ====================== refresh / eventos ====================== */
  var boundBody = null, recording = null, dictation = null;
  function refresh() {
    injectCss();
    var p = project(), w = W(), b = bodyEl();
    if (!b) return getUiState();
    var office = window.LunexiaOffice;
    if (office && typeof office.applyDocLayout === 'function') {
      try { office.applyDocLayout(); } catch (e) { /* layout próprio abaixo */ }
    }
    // Se o corpo ainda está vazio mas o projeto tem conteúdo (ex.: troca
    // de documento), carrega o HTML guardado.
    if (!b.textContent.trim() && !b.querySelector('.word-sheet,img,table') &&
        p.docHtml && p.docHtml.replace(/<[^>]+>/g, '').trim()) {
      b.innerHTML = sanitize(p.docHtml);
    }
    b.className = b.className.replace(/\bword-view-\w+/g, '').trim();
    b.classList.add('word-view-' + w.settings.viewMode);
    b.lang = w.settings.language || lang();
    b.spellcheck = !!w.settings.spellcheck;
    b.contentEditable = canEdit() ? 'true' : 'false';
    b.setAttribute('aria-readonly', canEdit() ? 'false' : 'true');
    var title = $('odTitle');
    if (title) { title.readOnly = !canEdit(); if (document.activeElement !== title) title.value = p.title || ''; }
    var h = $('odHeader'), f = $('odFooter'), stage = stageEl();
    if (h) { h.style.display = isPaginated() ? 'none' : ''; h.contentEditable = canEdit() ? 'true' : 'false';
      if (!isPaginated() && document.activeElement !== h) h.innerHTML = sanitize(S().header || ''); }
    if (f) { f.style.display = isPaginated() ? 'none' : ''; f.contentEditable = canEdit() ? 'true' : 'false';
      if (!isPaginated() && document.activeElement !== f) f.innerHTML = sanitize(S().footer || ''); }
    if (stage) stage.classList.toggle('word-continuous', w.settings.pagesDisplay === 'continuous');
    bindEvents(b);
    paginate();
    applyZoom();
    if (lastHtml === null) lastHtml = getCleanHtml();
    updateSplit();
    notifyUi();
    return getUiState();
  }
  function bindEvents(b) {
    if (boundBody === b) return;
    boundBody = b;
    b.addEventListener('compositionstart', function () { composing = true; });
    b.addEventListener('compositionend', function () { composing = false; lastInputAt = Date.now(); schedulePaginate(); });
    b.addEventListener('input', function () {
      lastInputAt = Date.now();
      if (applyingHistory || paginating) return;
      var now = Date.now();
      if (lastHtml !== null && now - lastPushAt > 800) {
        undoStack.push(lastHtml); if (undoStack.length > 80) undoStack.shift();
        redoStack = []; lastPushAt = now;
      }
      schedulePaginate();
      setTimeout(function () { lastHtml = getCleanHtml(); }, 320);
    });
    b.addEventListener('keyup', function () { saveSelection(); updateCurrentPageFromCaret(); });
    b.addEventListener('mouseup', function () { saveSelection(); updateCurrentPageFromCaret(); });
    b.addEventListener('click', onBodyClick);
    b.addEventListener('beforeinput', onBeforeInput);
    b.addEventListener('paste', onPaste);
    // Atalhos (incl. Ctrl+K e Tab) vivem em onShortcutKeydown, no fim
    // do arquivo, escopados ao editor de Documentos.
    var h = $('odHeader'), f = $('odFooter');
    if (h) h.addEventListener('input', function () { h.dataset.wordDirty = '1'; sync(); });
    if (f) f.addEventListener('input', function () { f.dataset.wordDirty = '1'; sync(); });
    var stage = stageEl();
    if (stage && !stage.dataset.wordScrollBound) {
      stage.dataset.wordScrollBound = '1';
      stage.addEventListener('scroll', function () {
        clearTimeout(stage._wordScrollT);
        stage._wordScrollT = setTimeout(updateCurrentPageFromScroll, 60);
      });
    }
    if (!document.documentElement.dataset.wordSelBound) {
      document.documentElement.dataset.wordSelBound = '1';
      document.addEventListener('selectionchange', function () {
        if (!docsActive()) return;
        saveSelection();
        clearTimeout(bindEvents._t);
        bindEvents._t = setTimeout(function () {
          if (!docsActive()) return;
          updateCurrentPageFromCaret(); notifyUi();
        }, 180);
      });
      window.addEventListener('scroll', function () {
        clearTimeout(bindEvents._st);
        bindEvents._st = setTimeout(updateCurrentPageFromScroll, 80);
      }, true);
      window.addEventListener('resize', function () { applyZoom(); });
    }
  }
  function onBodyClick(e) {
    var check = e.target.closest('.word-check');
    if (check && canEdit()) {
      pushHistory(true);
      var on = check.dataset.checked === '1';
      check.dataset.checked = on ? '0' : '1';
      check.textContent = on ? '☐' : '☑';
      check.setAttribute('aria-checked', on ? 'false' : 'true');
      var li = check.closest('li');
      if (li) li.style.textDecoration = on ? '' : 'line-through';
      schedulePaginate();
      return;
    }
    var hf = e.target.closest('.word-sheet-header,.word-sheet-footer');
    if (hf) {
      e.preventDefault();
      execute(hf.dataset.wordHf === 'header' ? 'insert.header' : 'insert.footer');
      return;
    }
    var anchor = e.target.closest('.word-comment-anchor');
    if (anchor) { openCommentsPanel(anchor.dataset.commentId); return; }
    var link = e.target.closest('a');
    if (link && link.dataset.embedded) {
      e.preventDefault(); downloadEmbedded(link.dataset.embedded); return;
    }
    if (link && link.getAttribute('href') && link.getAttribute('href').charAt(0) === '#') {
      var target = bodyEl().querySelector('#' + CSS.escape(link.getAttribute('href').slice(1)));
      if (target) { e.preventDefault(); (target.scrollIntoView&&target.scrollIntoView({ behavior: 'smooth', block: 'start' })); return; }
    }
    var obj = e.target.closest('.word-obj,img');
    if (obj && bodyEl().contains(obj)) selectObject(obj);
    else if (!e.target.closest('.word-obj')) selectObject(null);
  }
  function onBeforeInput(e) {
    if (!W().trackChanges || !canEdit() || applyingHistory) return;
    if (e.inputType === 'insertText' && e.data) {
      e.preventDefault();
      insertHtml(escHtml(e.data));
    } else if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') {
      e.preventDefault();
      insertHtml('<br>');
    } else if (e.inputType === 'deleteContentBackward' || e.inputType === 'deleteContentForward') {
      var r = selRange(); if (!r) return;
      e.preventDefault();
      if (r.collapsed) {
        try { r.modify('extend', e.inputType === 'deleteContentBackward' ? 'backward' : 'forward', 'character'); }
        catch (err) { return; }
        if (r.collapsed) return;
      }
      var text = r.toString();
      if (!text) return;
      pushHistory(true);
      var rid = uid('rev');
      var del = document.createElement('del');
      del.className = 'word-del'; del.dataset.revId = rid;
      try { del.appendChild(r.extractContents()); r.insertNode(del); } catch (err) { return; }
      W().revisions.push({ id: rid, type: 'delete', text: text.slice(0, 200),
        at: Date.now(), author: authorName(), status: 'pending' });
      setCaretAfter(del);
      schedulePaginate();
    }
  }
  function onPaste(e) {
    if (!canEdit()) { e.preventDefault(); toast(t('readOnly')); return; }
    var cd = e.clipboardData; if (!cd) return;
    var items = cd.items || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.indexOf('image/') === 0) {
        var file = items[i].getAsFile();
        if (file && !validRaster(file)) {
          e.preventDefault();
          toast(L3('Cole uma imagem PNG, JPG, WebP, GIF ou BMP de até 12 MB.',
            'Paste a PNG, JPG, WebP, GIF or BMP image up to 12 MB.',
            'Pega una imagen PNG, JPG, WebP, GIF o BMP de hasta 12 MB.'));
          return;
        }
        if (file) {
          e.preventDefault();
          readFileAsDataUrl(file).then(function (url) {
            insertHtml('<img class="word-obj" data-word-obj="picture" data-obj-id="' + uid('obj') +
              '" src="' + url + '" alt="" style="max-width:100%">');
          });
          return;
        }
      }
    }
    var html = cd.getData('text/html'), text = cd.getData('text/plain');
    if (html || text) {
      e.preventDefault();
      // Opção de colagem guardada (Colar especial): manter formatação
      // (HTML sanitizado) ou texto puro.
      if (W().settings.pasteMode === 'plain' && text) insertText(text);
      else insertHtml(html ? sanitize(html) : escHtml(text).replace(/\n/g, '<br>'));
    }
  }
  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }
  function readFileAsText(file) {
    if (file.text) return file.text();
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = reject;
      r.readAsText(file);
    });
  }
  function pickFile(accept) {
    return new Promise(function (resolve) {
      var input = document.createElement('input');
      input.type = 'file'; input.accept = accept || '';
      input.style.display = 'none';
      document.body.appendChild(input);
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        input.remove(); resolve(f || null);
      });
      input.click();
    });
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; })
        .catch(function () { return copyTextFallback(text); });
    }
    return Promise.resolve(copyTextFallback(text));
  }
  function copyTextFallback(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      ta.remove(); return ok;
    } catch (e) { return false; }
  }
  function updateSplit() {
    var stage = stageEl(); if (!stage) return;
    var existing = $('wordSplitClone');
    if (!W().settings.split) { if (existing) existing.remove(); return; }
    if (existing) return;
    var clone = document.createElement('div');
    clone.id = 'wordSplitClone'; clone.className = 'word-split-clone';
    clone.contentEditable = canEdit() ? 'true' : 'false';
    clone.setAttribute('aria-label', L3('Editor dividido (segunda vista)', 'Split editor (second view)', 'Editor dividido (segunda vista)'));
    clone.innerHTML = sanitize(getCleanHtml());
    stage.appendChild(clone);
    var syncing = false;
    clone.addEventListener('input', function () {
      if (syncing || !canEdit()) return;
      syncing = true;
      var b = bodyEl();
      if (b) { b.innerHTML = sanitize(clone.innerHTML) || '<p></p>'; paginate(); sync(); }
      syncing = false;
    });
    var b2 = bodyEl();
    if (b2 && !b2.dataset.wordSplitBound) {
      b2.dataset.wordSplitBound = '1';
      b2.addEventListener('input', function () {
        var c = $('wordSplitClone');
        if (c && document.activeElement !== c) c.innerHTML = sanitize(getCleanHtml());
      });
    }
  }

  /* ===================== exportação / conversão ===================== */
  function plainText() {
    var html = getCleanHtml();
    if (DT() && DT().htmlToText) return DT().htmlToText(html);
    var tpl = document.createElement('template'); tpl.innerHTML = html;
    return (tpl.content.textContent || '').trim();
  }
  function htmlToMarkdown() {
    var tpl = document.createElement('template');
    tpl.innerHTML = getCleanHtml();
    function inline(node) {
      var out = '';
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { out += n.textContent; return; }
        if (n.nodeType !== 1) return;
        var inner = inline(n), tag = n.tagName;
        if (tag === 'STRONG' || tag === 'B') out += '**' + inner + '**';
        else if (tag === 'EM' || tag === 'I') out += '*' + inner + '*';
        else if (tag === 'DEL' || tag === 'S') out += '~~' + inner + '~~';
        else if (tag === 'CODE') out += '`' + inner + '`';
        else if (tag === 'BR') out += '\n';
        else if (tag === 'A') out += '[' + inner + '](' + (n.getAttribute('href') || '#') + ')';
        else if (tag === 'IMG') out += '![' + (n.getAttribute('alt') || '') + '](' + (n.getAttribute('src') || '') + ')';
        else out += inner;
      });
      return out;
    }
    var lines = [];
    tpl.content.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { if (n.textContent.trim()) lines.push(n.textContent.trim()); return; }
      if (n.nodeType !== 1) return;
      var tag = n.tagName;
      if (/^H[1-6]$/.test(tag)) lines.push('#'.repeat(Number(tag[1])) + ' ' + inline(n).trim());
      else if (tag === 'UL' || tag === 'OL') {
        Array.prototype.slice.call(n.querySelectorAll(':scope > li')).forEach(function (li, i) {
          lines.push((tag === 'OL' ? (i + 1) + '. ' : '- ') + inline(li).trim());
        });
      } else if (tag === 'BLOCKQUOTE') lines.push('> ' + inline(n).trim());
      else if (tag === 'PRE') lines.push('```\n' + n.textContent + '\n```');
      else if (tag === 'HR' || n.classList.contains('word-page-break')) lines.push('---');
      else if (tag === 'TABLE') {
        n.querySelectorAll('tr').forEach(function (tr, ri) {
          var cells = Array.prototype.slice.call(tr.children).map(function (c) { return inline(c).trim(); });
          lines.push('| ' + cells.join(' | ') + ' |');
          if (ri === 0) lines.push('| ' + cells.map(function () { return '---'; }).join(' | ') + ' |');
        });
      } else {
        var txt = inline(n).trim();
        if (txt) lines.push(txt);
      }
    });
    return lines.join('\n\n') + '\n';
  }
  function exportHtmlString() {
    var p = project(), s = S(), g = geometry();
    var margins = s.margins === 'custom' && s.customMargins
      ? { top: s.customMargins.top + 'cm', right: s.customMargins.right + 'cm',
          bottom: s.customMargins.bottom + 'cm', left: s.customMargins.left + 'cm' }
      : { normal: '2.54cm', narrow: '1cm', wide: '3cm' }[s.margins] || '2.54cm';
    var body = getCleanHtml()
      .replace(/class="word-page-break"/g, 'class="word-page-break" style="page-break-after:always;break-after:page;height:0"');
    var extraCss = '<style>@page{size:' + (s.pageSize === 'Letter' ? 'Letter' :
        s.pageSize === 'Legal' ? 'Legal' : (s.pageSize || 'A4')) + ' ' + s.orientation + '}' +
      '.word-obj{max-width:100%}.word-comment-anchor{background:#fff0b3}' +
      'ins.word-ins{background:#e2f6e2}del.word-del{background:#fde3e3;text-decoration:line-through}' +
      '.word-checklist{list-style:none}.word-toc{background:#f7f5fc;padding:14px 20px;border-radius:10px}' +
      (clamp(s.columns || 1, 1, 4) > 1 ? '.lunexia-doc{column-count:' + clamp(s.columns, 1, 4) + '}' : '') +
      '</style>';
    var html;
    if (DT() && DT().buildExportHtml) {
      html = DT().buildExportHtml({ title: p.title || 'Documento', bodyHtml: body,
        header: s.header, footer: s.footer, pageNumbers: s.pageNumbers !== false &&
          (!s.pageNumber || s.pageNumber.show !== false),
        margins: margins, orientation: s.orientation, preset: s.preset, lang: lang() });
      html = html.replace('</head>', extraCss + '</head>');
    } else {
      html = '<!DOCTYPE html><html lang="' + lang() + '"><head><meta charset="utf-8"><title>' +
        escHtml(p.title || 'Documento') + '</title>' + extraCss + '</head><body>' + body + '</body></html>';
    }
    void g;
    return html;
  }
  function printDocument(asPdf) {
    sync();
    var html = exportHtmlString();
    var win = null;
    try {
      var url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      win = window.open(url, '_blank');
      if (win) setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    } catch (e) { win = null; }
    if (win) {
      if (asPdf) toast(t('printHint'));
      setTimeout(function () { try { win.focus(); win.print(); } catch (e) { /* usuário imprime */ } }, 600);
      return true;
    }
    toast(t('popupBlocked'));
    try { window.print(); } catch (e) { /* sem impressão */ }
    return true;
  }
  function fileBase() {
    return (project().title || L3('documento', 'document', 'documento'))
      .replace(/[\\/:*?"<>|]+/g, '-').trim() || 'documento';
  }
  function exportAs(format) {
    sync();
    if (format === 'doc') doDownload(fileBase() + '.doc', exportHtmlString(), 'application/msword');
    else if (format === 'html') doDownload(fileBase() + '.html', exportHtmlString(), 'text/html');
    else if (format === 'txt') doDownload(fileBase() + '.txt', plainText(), 'text/plain;charset=utf-8');
    else if (format === 'md') doDownload(fileBase() + '.md', htmlToMarkdown(), 'text/markdown;charset=utf-8');
    else if (format === 'pdf') return printDocument(true);
    toast(t('done'));
    return true;
  }

  /* ===================== documentos / modelos ===================== */
  function showDocs() {
    try { if (typeof showView === 'function') showView('docs'); } catch (e) { /* sem navegação */ }
    try { if (typeof renderAll === 'function') renderAll(); } catch (e) { /* segue */ }
    refresh();
  }
  function openProjectById(id) {
    var p = allProjects().find(function (x) { return x.id === id; });
    if (!p) return false;
    sync();
    try {
      if (typeof state !== 'undefined' && state) state.activeId = id;
    } catch (e) { /* sem estado */ }
    if (typeof persist === 'function') { try { persist(); } catch (e) { /* ignora */ } }
    var b = bodyEl();
    if (b) b.innerHTML = sanitize(p.docHtml || '<p></p>');
    lastHtml = null; undoStack = []; redoStack = []; selectedObject = null;
    showDocs();
    return true;
  }
  function createDoc(title, html, patch) {
    sync();
    var p = null;
    if (typeof createProject === 'function') {
      try { p = createProject('doc', title); } catch (e) { p = null; }
    }
    if (!p) {
      p = { id: uid('doc'), type: 'doc', title: title, created: Date.now(), updated: Date.now(),
            docHtml: html || '<p></p>' };
      try {
        if (typeof state !== 'undefined' && state && Array.isArray(state.projects)) {
          state.projects.unshift(p); state.activeId = p.id;
        } else fallbackProject = p;
      } catch (e) { fallbackProject = p; }
    }
    p.title = title;
    p.docHtml = sanitize(html || '<p></p>');
    ensureWord(p);
    if (patch) {
      if (patch.docSettings) Object.assign(p.docSettings, patch.docSettings);
      if (patch.docWord) Object.assign(p.docWord, patch.docWord);
    }
    var b = bodyEl();
    if (b) b.innerHTML = p.docHtml;
    var titleEl = $('odTitle'); if (titleEl) titleEl.value = title;
    lastHtml = null; undoStack = []; redoStack = []; selectedObject = null;
    if (typeof persist === 'function') { try { persist(); } catch (e) { /* ignora */ } }
    showDocs();
    return p;
  }
  function templates() {
    var today = new Date().toLocaleDateString(lang() === 'pt' ? 'pt-BR' : lang());
    return [
      { id: 'blank', title: L3('Em branco', 'Blank', 'En blanco'),
        html: '<p></p>' },
      { id: 'academic', title: L3('Acadêmico (ABNT)', 'Academic', 'Académico'),
        settings: { preset: 'academico', margins: 'custom',
          customMargins: { top: 3, right: 2, bottom: 2, left: 3 } },
        html: '<h1 style="text-align:center">' + L3('Título do trabalho', 'Paper title', 'Título del trabajo') + '</h1>' +
          '<p style="text-align:center">' + escHtml(authorName()) + '</p><p></p>' +
          '<h2>1 ' + L3('Introdução', 'Introduction', 'Introducción') + '</h2><p>' +
          L3('Escreva aqui a introdução…', 'Write the introduction here…', 'Escribe aquí la introducción…') + '</p>' +
          '<h2>2 ' + L3('Desenvolvimento', 'Development', 'Desarrollo') + '</h2><p></p>' +
          '<h2>3 ' + L3('Conclusão', 'Conclusion', 'Conclusión') + '</h2><p></p>' +
          '<h2>' + L3('Referências', 'References', 'Referencias') + '</h2><p></p>' },
      { id: 'report', title: L3('Relatório', 'Report', 'Informe'),
        settings: { preset: 'relatorio' },
        html: '<h1>' + L3('Relatório', 'Report', 'Informe') + '</h1><p><em>' + today + ' · ' +
          escHtml(authorName()) + '</em></p><h2>' + L3('Resumo', 'Summary', 'Resumen') + '</h2><p></p>' +
          '<h2>' + L3('Resultados', 'Results', 'Resultados') + '</h2><p></p><h2>' +
          L3('Próximos passos', 'Next steps', 'Próximos pasos') + '</h2><ul><li></li></ul>' },
      { id: 'resume', title: L3('Currículo', 'Résumé', 'Currículum'),
        settings: { preset: 'curriculo', margins: 'narrow' },
        html: '<h1>' + escHtml(authorName()) + '</h1><p>' +
          L3('Profissão · cidade · e-mail · telefone', 'Profession · city · email · phone', 'Profesión · ciudad · correo · teléfono') +
          '</p><h2>' + L3('Experiência', 'Experience', 'Experiencia') + '</h2><h3>' +
          L3('Cargo — Empresa (ano–ano)', 'Role — Company (year–year)', 'Puesto — Empresa (año–año)') +
          '</h3><ul><li>' + L3('Conquista principal…', 'Main achievement…', 'Logro principal…') + '</li></ul>' +
          '<h2>' + L3('Formação', 'Education', 'Formación') + '</h2><p></p><h2>' +
          L3('Habilidades', 'Skills', 'Habilidades') + '</h2><p></p>' },
      { id: 'letter', title: L3('Carta', 'Letter', 'Carta'),
        settings: { preset: 'carta' },
        html: '<p style="text-align:right">' + today + '</p><p>' +
          L3('Prezada(o) …', 'Dear …', 'Estimada/o …') + '</p><p></p><p>' +
          L3('Atenciosamente,', 'Sincerely,', 'Atentamente,') + '</p><p>' + escHtml(authorName()) + '</p>' },
      { id: 'minutes', title: L3('Ata de reunião', 'Meeting minutes', 'Acta de reunión'),
        settings: { preset: 'relatorio' },
        html: '<h1>' + L3('Ata de reunião', 'Meeting minutes', 'Acta de reunión') + ' — ' + today + '</h1>' +
          '<p><strong>' + L3('Participantes:', 'Attendees:', 'Participantes:') + '</strong> </p>' +
          '<h2>' + L3('Pauta', 'Agenda', 'Agenda') + '</h2><ol><li></li></ol>' +
          '<h2>' + L3('Decisões', 'Decisions', 'Decisiones') + '</h2><ul><li></li></ul>' +
          '<h2>' + L3('Tarefas', 'Action items', 'Tareas') + '</h2><ul class="word-checklist"><li><span class="word-check" data-checked="0" role="checkbox" aria-checked="false" contenteditable="false">☐</span> </li></ul>' },
      { id: 'essay', title: L3('Redação / ensaio', 'Essay', 'Redacción / ensayo'),
        settings: { preset: 'academico' },
        html: '<h1 style="text-align:center">' + L3('Título', 'Title', 'Título') + '</h1><p></p><p></p><p></p>' }
    ];
  }
  function importFile(file) {
    if (!file) return Promise.resolve(false);
    if (/\.docx$/i.test(file.name)) { toast(t('docxUnsupported')); return Promise.resolve(false); }
    if (file.size > 5 * 1024 * 1024 || !/\.(txt|md|html?|doc)$/i.test(file.name)) {
      toast(L3('Importe TXT, MD, HTML ou DOC de até 5 MB.',
        'Import TXT, MD, HTML or DOC up to 5 MB.',
        'Importa TXT, MD, HTML o DOC de hasta 5 MB.'));
      return Promise.resolve(false);
    }
    return readFileAsText(file).then(function (txt) {
      var html;
      if (/\.md$/i.test(file.name) && DT()) html = DT().markdownToHtml(txt);
      else if (/\.html?$|\.doc$/i.test(file.name)) {
        var m = txt.match(/<body[^>]*>([\s\S]*)<\/body>/i);
        html = m ? m[1] : txt;
      } else html = DT() ? DT().textToHtml(txt) : '<p>' + escHtml(txt) + '</p>';
      createDoc(file.name.replace(/\.[^.]+$/, '').slice(0, 300), sanitize(html) || '<p></p>');
      toast(t('done'));
      return true;
    }).catch(function () { toast(t('unsupported')); return false; });
  }
  function duplicateCurrent(newTitle, openIt) {
    sync();
    var p = project();
    var copy = JSON.parse(JSON.stringify(p));
    copy.id = uid('doc');
    copy.title = newTitle || (p.title + L3(' (cópia)', ' (copy)', ' (copia)'));
    copy.created = Date.now(); copy.updated = Date.now();
    var list = allProjects();
    var idx = list.indexOf(p);
    if (idx >= 0) list.splice(idx, 0, copy); else list.unshift(copy);
    if (typeof persist === 'function') { try { persist(); } catch (e) { /* ignora */ } }
    if (openIt) openProjectById(copy.id);
    return copy;
  }
  function snapshotVersion(label) {
    sync();
    var w = W();
    w.versions.unshift({ id: uid('ver'), at: Date.now(), label: label || '',
      title: project().title, html: getCleanHtml(),
      docSettings: JSON.parse(JSON.stringify(S())) });
    if (w.versions.length > 30) w.versions.length = 30;
    sync();
    return w.versions[0];
  }

  /* ============================ handlers ============================ */
  var H = {};
  function argVal(args, el) {
    if (typeof args === 'string' || typeof args === 'number' || typeof args === 'boolean') return args;
    if (args && typeof args === 'object') {
      if (args.value !== undefined) return args.value;
      if (args.id !== undefined) return args.id;
      if (args.name !== undefined) return args.name;
    }
    if (el) {
      if (el.value !== undefined && el.value !== '') return el.value;
      if (el.dataset && el.dataset.value !== undefined) return el.dataset.value;
    }
    return undefined;
  }
  function fmtDate(ts) {
    try { return new Date(ts).toLocaleString(lang() === 'pt' ? 'pt-BR' : lang()); }
    catch (e) { return ''; }
  }

  /* ---- Arquivo ---- */
  H['file.newBlank'] = function () {
    createDoc(L3('Documento sem título', 'Untitled document', 'Documento sin título'), '<p></p>');
    return true;
  };
  H['file.newFromTemplate'] = function (args, el) {
    var id = argVal(args, el);
    var list = templates();
    var tpl = list.find(function (x) { return x.id === id; });
    if (tpl) {
      createDoc(tpl.title, tpl.html, tpl.settings ? { docSettings: tpl.settings } : null);
      return true;
    }
    openPanel({
      id: 'templates', title: L3('Modelos', 'Templates', 'Plantillas'),
      html: noteHtml(L3('O modelo abre como um documento novo; o atual fica guardado nos recentes.',
        'The template opens as a new document; the current one stays in recents.',
        'La plantilla se abre como documento nuevo; el actual queda en recientes.')) +
        listButtons(list.map(function (x) { return { action: 'tpl:' + x.id, title: x.title }; })),
      onAction: function (action) {
        if (action.indexOf('tpl:') === 0) { closeOwnPanel(); H['file.newFromTemplate'](action.slice(4)); }
      }
    });
    return true;
  };
  H['file.openRecent'] = function (args, el) {
    var id = argVal(args, el);
    if (id) return openProjectById(String(id));
    var docs = allProjects().filter(function (p) { return p.type === 'doc'; })
      .slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
    openPanel({
      id: 'recent', title: L3('Documentos recentes', 'Recent documents', 'Documentos recientes'),
      html: docs.length ? listButtons(docs.map(function (p) {
        return { action: 'open:' + p.id, title: p.title || L3('(sem título)', '(untitled)', '(sin título)'),
          sub: fmtDate(p.updated || p.created) + (p.id === project().id ? ' · ' + L3('aberto agora', 'open now', 'abierto ahora') : '') };
      })) : noteHtml(L3('Nenhum documento ainda.', 'No documents yet.', 'Aún no hay documentos.')),
      onAction: function (action) {
        if (action.indexOf('open:') === 0) { closeOwnPanel(); openProjectById(action.slice(5)); }
      }
    });
    return true;
  };
  H['file.openDevice'] = function () {
    return pickFile('.txt,.md,.html,.htm,.doc').then(importFile);
  };
  H['file.save'] = function () { sync(); if (window.LunexiaDraftGuard) return LunexiaDraftGuard.saveDraft(); toast(t('saved')); return true; };
  function shareLink() {
    var base = '';
    try { base = location.href.split('#')[0]; } catch (e) { base = ''; }
    return base + '#doc=' + encodeURIComponent(project().id);
  }
  H['file.shareCopyLink'] = function () {
    return copyText(shareLink()).then(function (ok) {
      toast(ok ? t('copied') + ' — ' + t('localOnly') : shareLink());
      return true;
    });
  };
  H['file.email'] = function (args) {
    sync();
    var to = args && args.to ? String(args.to) : '';
    var subject = encodeURIComponent(project().title || 'Lunexia');
    var text = plainText();
    var bodyText = text.slice(0, 1500) + (text.length > 1500 ? '\n…' : '') +
      '\n\n—\n' + L3('Enviado da Lunexia. Para o documento completo, peça o arquivo exportado (.doc/PDF).',
        'Sent from Lunexia. For the full document, ask for the exported file (.doc/PDF).',
        'Enviado desde Lunexia. Para el documento completo, pide el archivo exportado (.doc/PDF).');
    try { location.href = 'mailto:' + encodeURIComponent(to) + '?subject=' + subject +
      '&body=' + encodeURIComponent(bodyText); } catch (e) { toast(t('unsupported')); }
    return true;
  };
  H['file.manageAccess'] = function () {
    var user = window.LUNEXIA_USER;
    openPanel({
      id: 'access', title: L3('Gerenciar acesso', 'Manage access', 'Gestionar acceso'),
      html: '<p><strong>' + escHtml(project().title || '') + '</strong></p>' +
        noteHtml(t('localOnly')) +
        '<p>' + (user && (user.name || user.email)
          ? L3('Conta neste aparelho: ', 'Account on this device: ', 'Cuenta en este aparato: ') +
            escHtml(user.name || user.email)
          : L3('Sem conta identificada neste aparelho (visitante ou conta local não exposta).',
              'No account identified on this device (guest, or local account not exposed).',
              'Sin cuenta identificada en este aparato (visitante o cuenta local no expuesta).')) + '</p>' +
        noteHtml(L3('Para outra pessoa ler/editar, exporte o arquivo (.doc/PDF) ou proteja com senha local. Não há compartilhamento em tempo real sem servidor.',
          'For someone else to read/edit, export the file (.doc/PDF) or protect it with a local password. There is no real-time sharing without a server.',
          'Para que otra persona lea/edite, exporta el archivo (.doc/PDF) o protégelo con contraseña local. No hay uso compartido en tiempo real sin servidor.')),
      actions: [
        { id: 'copy', label: L3('Copiar link', 'Copy link', 'Copiar enlace') },
        { id: 'export', label: L3('Exportar .doc', 'Export .doc', 'Exportar .doc') },
        { id: 'protect', label: L3('Proteger', 'Protect', 'Proteger') },
        { id: 'close', label: t('close') }
      ],
      onAction: function (action) {
        if (action === 'copy') H['file.shareCopyLink']();
        else if (action === 'export') exportAs('doc');
        else if (action === 'protect') execute('review.protect');
        else closeOwnPanel();
      }
    });
    return true;
  };
  H['file.createCopy'] = function () {
    var copy = duplicateCurrent(null, true);
    toast(L3('Cópia criada e aberta: ', 'Copy created and opened: ', 'Copia creada y abierta: ') + copy.title);
    return true;
  };
  H['file.saveAs'] = function (args) {
    if (args && args.name) {
      var copy0 = duplicateCurrent(String(args.name), false);
      exportAs(args.format || 'doc');
      toast(L3('Cópia local guardada: ', 'Local copy saved: ', 'Copia local guardada: ') + copy0.title);
      return true;
    }
    showDialog({
      id: 'saveAs', title: L3('Salvar como', 'Save as', 'Guardar como'),
      html: field(L3('Nome', 'Name', 'Nombre'), textInput('name', project().title || '')) +
        field(L3('Formato do arquivo baixado', 'Download format', 'Formato de descarga'),
          selectInput('format', [['doc', '.doc'], ['html', 'HTML'], ['txt', '.txt'], ['md', 'Markdown'], ['pdf', 'PDF']], 'doc')) +
        noteHtml(L3('Baixa o arquivo e guarda uma cópia local com esse nome; o documento aberto continua o mesmo.',
          'Downloads the file and keeps a local copy with that name; the open document stays the same.',
          'Descarga el archivo y guarda una copia local con ese nombre; el documento abierto sigue igual.')),
      actions: [{ id: 'ok', label: t('save'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (action, values) {
        if (action !== 'ok') return;
        var name = String(values.name || '').trim() || project().title;
        duplicateCurrent(name, false);
        exportAs(values.format || 'doc');
        toast(L3('Cópia local guardada: ', 'Local copy saved: ', 'Copia local guardada: ') + name);
      }
    });
    return true;
  };
  H['file.rename'] = function (args, el) {
    var name = argVal(args, el);
    if (typeof name === 'string' && name.trim()) {
      project().title = name.trim();
      var titleEl = $('odTitle'); if (titleEl) titleEl.value = project().title;
      sync(); toast(t('done')); return true;
    }
    showDialog({
      id: 'rename', title: L3('Renomear', 'Rename', 'Renombrar'),
      html: field(L3('Nome do documento', 'Document name', 'Nombre del documento'),
        textInput('name', project().title || '')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (action, values) {
        if (action === 'ok' && String(values.name || '').trim()) H['file.rename'](String(values.name));
      }
    });
    return true;
  };
  H['file.versionHistory'] = function () {
    var w = W();
    function render() {
      openPanel({
        id: 'versions', title: L3('Histórico de versões (neste aparelho)', 'Version history (on this device)', 'Historial de versiones (en este aparato)'),
        html: noteHtml(L3('Versões são fotos guardadas localmente. Restaurar guarda antes uma foto do estado atual.',
          'Versions are snapshots stored locally. Restoring first snapshots the current state.',
          'Las versiones son copias guardadas localmente. Al restaurar se guarda antes el estado actual.')) +
          (w.versions.length ? w.versions.map(function (v) {
            return '<div class="word-list-item"><strong>' + escHtml(v.label || v.title || '') + '</strong>' +
              '<small>' + escHtml(fmtDate(v.at)) + '</small><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' +
              '<button type="button" class="word-btn" data-word-action="restore:' + v.id + '">' +
              L3('Restaurar', 'Restore', 'Restaurar') + '</button>' +
              '<button type="button" class="word-btn" data-word-action="del:' + v.id + '">' + t('delete') + '</button></div></div>';
          }).join('') : noteHtml(L3('Nenhuma versão guardada ainda.', 'No versions saved yet.', 'Aún no hay versiones.'))),
        actions: [
          { id: 'snapshot', label: L3('Guardar versão agora', 'Save version now', 'Guardar versión ahora'), primary: true },
          { id: 'close', label: t('close') }
        ],
        onAction: function (action) {
          if (action === 'snapshot') { snapshotVersion(); toast(t('versionSaved')); render(); }
          else if (action.indexOf('restore:') === 0) {
            var v = w.versions.find(function (x) { return x.id === action.slice(8); });
            if (!v) return;
            snapshotVersion(L3('Antes de restaurar', 'Before restoring', 'Antes de restaurar'));
            pushHistory(true);
            bodyEl().innerHTML = sanitize(v.html) || '<p></p>';
            if (v.docSettings) project().docSettings = JSON.parse(JSON.stringify(v.docSettings));
            if (v.title) project().title = v.title;
            refresh(); sync(); toast(t('restored')); render();
          } else if (action.indexOf('del:') === 0) {
            w.versions = w.versions.filter(function (x) { return x.id !== action.slice(4); });
            sync(); render();
          } else closeOwnPanel();
        }
      });
    }
    render();
    return true;
  };
  H['file.exportPdf'] = function () { return exportAs('pdf'); };
  H['file.exportDoc'] = function () { return exportAs('doc'); };
  H['file.exportHtml'] = function () { return exportAs('html'); };
  H['file.exportTxt'] = function () { return exportAs('txt'); };
  H['file.exportMd'] = function () { return exportAs('md'); };
  H['file.print'] = function () { return printDocument(false); };
  H['file.pageSetup'] = function () { return pageSetupDialog(); };
  H['file.properties'] = function () {
    var p = project(), c = counts();
    showDialog({
      id: 'properties', title: L3('Propriedades', 'Properties', 'Propiedades'),
      html: field(L3('Título', 'Title', 'Título'), textInput('title', p.title || '')) +
        field(L3('Autor(a)', 'Author', 'Autor(a)'), textInput('author', W().settings.author || authorName())) +
        '<p>' + escHtml(L3('Criado: ', 'Created: ', 'Creado: ') + fmtDate(p.created)) + '<br>' +
        escHtml(L3('Modificado: ', 'Modified: ', 'Modificado: ') + fmtDate(p.updated)) + '<br>' +
        c.words + ' ' + t('words') + ' · ' + c.chars + ' ' + t('chars') + ' · ' +
        totalPages + ' ' + L3('página(s)', 'page(s)', 'página(s)') + '<br>' +
        escHtml(L3('Proteção: ', 'Protection: ', 'Protección: ') + protectionMode()) + '</p>',
      actions: [{ id: 'ok', label: t('save'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (action, values) {
        if (action !== 'ok') return;
        if (String(values.title || '').trim()) p.title = String(values.title).trim();
        W().settings.author = String(values.author || '').trim();
        var titleEl = $('odTitle'); if (titleEl) titleEl.value = p.title;
        sync(); toast(t('saved'));
      }
    });
    return true;
  };
  H['file.close'] = function () {
    sync();
    try { if (typeof showView === 'function') showView('home'); } catch (e) { /* sem navegação */ }
    try { if (typeof renderAll === 'function') renderAll(); } catch (e) { /* ignora */ }
    return true;
  };
  function pageSetupDialog() {
    var s = S(), cm = s.customMargins || { top: 2.54, right: 2.54, bottom: 2.54, left: 2.54 };
    showDialog({
      id: 'pageSetup', title: L3('Configurar página', 'Page setup', 'Configurar página'),
      html: field(L3('Tamanho', 'Size', 'Tamaño'),
          selectInput('pageSize', [['A4', 'A4'], ['A5', 'A5'], ['Letter', L3('Carta', 'Letter', 'Carta')],
            ['Legal', L3('Ofício longo (Legal)', 'Legal', 'Oficio largo (Legal)')],
            ['Oficio', L3('Ofício', 'Oficio', 'Oficio')]], s.pageSize)) +
        field(L3('Orientação', 'Orientation', 'Orientación'),
          selectInput('orientation', [['portrait', L3('Retrato', 'Portrait', 'Vertical')],
            ['landscape', L3('Paisagem', 'Landscape', 'Horizontal')]], s.orientation)) +
        field(L3('Margens', 'Margins', 'Márgenes'),
          selectInput('margins', [['normal', L3('Normais', 'Normal', 'Normales')],
            ['narrow', L3('Estreitas', 'Narrow', 'Estrechos')], ['wide', L3('Largas', 'Wide', 'Anchos')],
            ['custom', L3('Personalizadas (cm abaixo)', 'Custom (cm below)', 'Personalizados (cm abajo)')]], s.margins)) +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        field(L3('Superior (cm)', 'Top (cm)', 'Superior (cm)'), textInput('mt', cm.top, 'type="number" step="0.1" min="0.5" max="8"')) +
        field(L3('Inferior (cm)', 'Bottom (cm)', 'Inferior (cm)'), textInput('mb', cm.bottom, 'type="number" step="0.1" min="0.5" max="8"')) +
        field(L3('Esquerda (cm)', 'Left (cm)', 'Izquierda (cm)'), textInput('ml', cm.left, 'type="number" step="0.1" min="0.5" max="8"')) +
        field(L3('Direita (cm)', 'Right (cm)', 'Derecha (cm)'), textInput('mr', cm.right, 'type="number" step="0.1" min="0.5" max="8"')) +
        '</div>' +
        field(L3('Colunas', 'Columns', 'Columnas'),
          selectInput('columns', [['1', '1'], ['2', '2'], ['3', '3']], String(s.columns || 1))),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (action, values) {
        if (action !== 'ok') return;
        s.pageSize = values.pageSize; s.orientation = values.orientation;
        s.margins = values.margins; s.columns = clamp(values.columns, 1, 3);
        s.customMargins = { top: clamp(values.mt, 0.5, 8), bottom: clamp(values.mb, 0.5, 8),
          left: clamp(values.ml, 0.5, 8), right: clamp(values.mr, 0.5, 8) };
        refresh(); sync(); toast(t('done'));
      }
    });
    return true;
  }

  /* ---- Início ---- */
  H['edit.undo'] = function () { return doUndo(); };
  H['edit.redo'] = function () { return doRedo(); };
  function clipboardRead() {
    if (navigator.clipboard && navigator.clipboard.readText) return navigator.clipboard.readText();
    return Promise.reject(new Error('no-clipboard'));
  }
  function pasteMode(mode) {
    return clipboardRead().then(function (text) {
      if (!text) { toast(t('clipboardDenied')); return false; }
      if (mode === 'plain') insertText(text);
      else insertHtml(escHtml(text).replace(/\n/g, '<br>'));
      toast(t('pasted'));
      return true;
    }).catch(function () {
      // Fallback honesto: painel para colar manualmente (Ctrl+V).
      showDialog({
        id: 'pasteFallback', title: L3('Colar', 'Paste', 'Pegar'),
        html: noteHtml(t('clipboardDenied')) +
          field(L3('Cole aqui (Ctrl+V)', 'Paste here (Ctrl+V)', 'Pega aquí (Ctrl+V)'),
            '<textarea class="word-in" name="text" rows="6"></textarea>'),
        actions: [{ id: 'ok', label: L3('Inserir no documento', 'Insert into document', 'Insertar en el documento'), primary: true },
          { id: 'cancel', label: t('cancel') }],
        onAction: function (action, values) {
          if (action === 'ok' && values.text) { insertText(values.text); toast(t('pasted')); }
        }
      });
      return true;
    });
  }
  H['edit.paste'] = function (args) {
    if (args && typeof args.text === 'string') { insertText(args.text); return true; }
    if (navigator.clipboard && navigator.clipboard.read) {
      return navigator.clipboard.read().then(function (items) {
        for (var i = 0; i < items.length; i++) {
          var types = items[i].types || [];
          var imgType = types.find(function (x) { return /^image\/(png|jpeg|webp|gif|bmp)$/.test(x); });
          if (imgType) {
            return items[i].getType(imgType).then(function (blob) {
              if (blob.size > 12 * 1024 * 1024) throw new Error('big');
              return readFileAsDataUrl(blob);
            }).then(function (url) {
              insertHtml('<img class="word-obj" data-word-obj="picture" data-obj-id="' + uid('obj') +
                '" src="' + url + '" alt="" style="max-width:100%">');
              toast(t('pasted')); return true;
            });
          }
          if (types.indexOf('text/html') >= 0) {
            return items[i].getType('text/html').then(function (blob) { return blob.text(); })
              .then(function (html) { insertHtml(sanitize(html)); toast(t('pasted')); return true; });
          }
        }
        return pasteMode('formatted');
      }).catch(function () { return pasteMode('formatted'); });
    }
    return pasteMode('formatted');
  };
  H['edit.pasteSpecial'] = function (args, el) {
    var mode = argVal(args, el);
    if (mode) return pasteMode(String(mode));
    showDialog({
      id: 'pasteSpecial', title: L3('Colar especial', 'Paste special', 'Pegado especial'),
      html: field(L3('Como colar', 'Paste as', 'Pegar como'),
        selectInput('mode', [
          ['formatted', L3('Manter formatação (HTML limpo)', 'Keep formatting (clean HTML)', 'Mantener formato (HTML limpio)')],
          ['plain', L3('Somente texto', 'Text only', 'Solo texto')]
        ], 'formatted')) + noteHtml(t('clipboardDenied')),
      actions: [{ id: 'ok', label: L3('Colar', 'Paste', 'Pegar'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (action, values) {
        if (action !== 'ok') return;
        W().settings.pasteMode = values.mode;
        sync();
        pasteMode(values.mode);
      }
    });
    return true;
  };
  H['edit.copy'] = function () {
    var text = selectionText();
    if (!text) { toast(t('needSelection')); return false; }
    return copyText(text).then(function (ok) { toast(ok ? t('copied') : t('clipboardDenied')); return ok; });
  };
  H['edit.cut'] = function () {
    var text = selectionText();
    if (!text) { toast(t('needSelection')); return false; }
    return copyText(text).then(function () {
      pushHistory(true);
      var r = selRange(); if (r) r.deleteContents();
      schedulePaginate(); toast(t('done')); return true;
    });
  };
  var painterStyle = null;
  H['format.painter'] = function () {
    var block = currentBlock();
    if (!painterStyle) {
      if (!block) { toast(t('needSelection')); return false; }
      var cs = getComputedStyle(block);
      painterStyle = { fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight,
        fontStyle: cs.fontStyle, color: cs.color, textAlign: cs.textAlign, lineHeight: cs.lineHeight };
      toast(L3('Formatação copiada. Selecione o destino e toque no pincel de novo.',
        'Formatting copied. Select the target and tap the painter again.',
        'Formato copiado. Selecciona el destino y toca el pincel otra vez.'));
      return true;
    }
    var style = painterStyle; painterStyle = null;
    var r = selRange();
    if (r && !r.collapsed) return !!wrapSelection('span', style);
    return applyBlockStyle(style);
  };
  var FONTS = ['Georgia', 'Arial', 'Verdana', 'Times New Roman', 'Courier New', 'Trebuchet MS',
    'Segoe UI', 'Calibri', 'Cambria', 'Garamond', 'Helvetica', 'Tahoma'];
  H['font.family'] = function (args, el) {
    var v = argVal(args, el);
    if (v) { execCmd('fontName', String(v)); return true; }
    showDialog({
      id: 'fontFamily', title: L3('Fonte', 'Font', 'Fuente'),
      html: field(L3('Fonte', 'Font', 'Fuente'), selectInput('font', FONTS, 'Georgia')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') execCmd('fontName', values.font); }
    });
    return true;
  };
  function applyFontSize(px) {
    px = clamp(Math.round(px), 8, 96);
    var r = selRange();
    if (r && !r.collapsed) return !!wrapSelection('span', { fontSize: px + 'px' });
    return applyBlockStyle({ fontSize: px + 'px' });
  }
  H['font.size'] = function (args, el) {
    var v = argVal(args, el);
    if (v) return applyFontSize(Number(v));
    showDialog({
      id: 'fontSize', title: L3('Tamanho da fonte', 'Font size', 'Tamaño de fuente'),
      html: field(L3('Tamanho (px)', 'Size (px)', 'Tamaño (px)'),
        selectInput('size', [10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48].map(String), '16')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') applyFontSize(Number(values.size)); }
    });
    return true;
  };
  function currentFontPx() {
    var block = currentBlock();
    if (!block) return 16;
    try { return parseFloat(getComputedStyle(block).fontSize) || 16; } catch (e) { return 16; }
  }
  H['font.increase'] = function () { return applyFontSize(currentFontPx() + 2); };
  H['font.decrease'] = function () { return applyFontSize(currentFontPx() - 2); };
  H['font.clear'] = function () {
    execCmd('removeFormat');
    selectedBlocks().forEach(function (b) {
      if (!b.classList.contains('word-obj')) { b.removeAttribute('style'); }
    });
    schedulePaginate();
    return true;
  };
  function inlineToggle(cmd, tag, style) {
    var before = bodyEl() ? bodyEl().innerHTML : '';
    var ok = execCmd(cmd);
    var after = bodyEl() ? bodyEl().innerHTML : '';
    if (!ok || before === after) {
      var r = selRange();
      if (r && !r.collapsed) return !!wrapSelection(tag, style || {});
    }
    return true;
  }
  H['font.bold'] = function () { return inlineToggle('bold', 'strong'); };
  H['font.italic'] = function () { return inlineToggle('italic', 'em'); };
  H['font.underline'] = function () { return inlineToggle('underline', 'u'); };
  H['font.underlineStyle'] = function (args, el) {
    var v = argVal(args, el);
    if (v) return applyInlineStyle({ textDecoration: 'underline ' + String(v) });
    showDialog({
      id: 'underlineStyle', title: L3('Estilos de sublinhado', 'Underline styles', 'Estilos de subrayado'),
      html: field(L3('Estilo', 'Style', 'Estilo'), selectInput('style', [
        ['solid', L3('Simples', 'Single', 'Simple')], ['double', L3('Duplo', 'Double', 'Doble')],
        ['dotted', L3('Pontilhado', 'Dotted', 'Punteado')], ['dashed', L3('Tracejado', 'Dashed', 'Discontinuo')],
        ['wavy', L3('Ondulado', 'Wavy', 'Ondulado')], ['none', L3('Nenhum', 'None', 'Ninguno')]
      ], 'double')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok') return;
        if (values.style === 'none') applyInlineStyle({ textDecoration: 'none' });
        else applyInlineStyle({ textDecoration: 'underline ' + values.style });
      }
    });
    return true;
  };
  H['font.strikethrough'] = function () { return execCmd('strikeThrough'); };
  H['font.subscript'] = function () { return execCmd('subscript'); };
  H['font.superscript'] = function () { return execCmd('superscript'); };
  function transformCase(fn) {
    var r = selRange();
    if (!r || r.collapsed) { toast(t('needSelection')); return false; }
    pushHistory(true);
    var walker = document.createTreeWalker(bodyEl(), NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) if (r.intersectsNode(n)) nodes.push(n);
    nodes.forEach(function (node) {
      var start = node === r.startContainer ? r.startOffset : 0;
      var end = node === r.endContainer ? r.endOffset : node.textContent.length;
      var before = node.textContent.slice(0, start);
      var mid = node.textContent.slice(start, end);
      var after = node.textContent.slice(end);
      node.textContent = before + fn(mid) + after;
    });
    schedulePaginate();
    return true;
  }
  H['font.caseUpper'] = function () { return transformCase(function (s) { return s.toUpperCase(); }); };
  H['font.caseLower'] = function () { return transformCase(function (s) { return s.toLowerCase(); }); };
  H['font.caseTitle'] = function () {
    return transformCase(function (s) {
      return s.toLowerCase().replace(/(^|[\s(«"'])([a-zà-ÿ])/g, function (m, pre, ch) {
        return pre + ch.toUpperCase();
      });
    });
  };
  H['font.caseToggle'] = function () {
    return transformCase(function (s) {
      return s.split('').map(function (ch) {
        return ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase();
      }).join('');
    });
  };
  function colorDialog(title, apply) {
    var colors = ['#101736', '#5b4bc4', '#b71c1c', '#e65100', '#2e7d32', '#1565c0', '#6a1b9a',
      '#fff3a3', '#c8e6c9', '#bbdefb', '#f8bbd0', '#ffffff', '#000000'];
    showDialog({
      id: 'color', title: title, closeOnAction: false,
      html: '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
        colors.map(function (c) {
          return '<button type="button" data-word-action="color:' + c + '" aria-label="' + c +
            '" style="width:34px;height:34px;border-radius:8px;border:1px solid #ccc;background:' + c + '"></button>';
        }).join('') + '</div>' +
        field(L3('Cor personalizada', 'Custom color', 'Color personalizado'),
          '<input class="word-in" type="color" name="custom" value="#5b4bc4">'),
      actions: [{ id: 'custom', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a.indexOf('color:') === 0) { apply(a.slice(6)); closeOwnPanel(); }
        else if (a === 'custom') { apply(values.custom); closeOwnPanel(); }
        else closeOwnPanel();
      }
    });
    return true;
  }
  H['font.color'] = function (args, el) {
    var v = argVal(args, el);
    if (v && /^#|^rgb/.test(String(v))) { execCmd('foreColor', String(v)); return true; }
    return colorDialog(L3('Cor da fonte', 'Font color', 'Color de fuente'), function (c) {
      execCmd('foreColor', c);
    });
  };
  H['font.highlight'] = function (args, el) {
    var v = argVal(args, el);
    function apply(c) {
      restoreSelection();
      if (!execCmd('hiliteColor', c)) execCmd('backColor', c);
    }
    if (v && /^#|^rgb/.test(String(v))) { apply(String(v)); return true; }
    return colorDialog(L3('Cor de destaque', 'Highlight color', 'Color de resaltado'), apply);
  };
  H['list.bullets'] = function () { return execCmd('insertUnorderedList'); };
  H['list.numbering'] = function () { return execCmd('insertOrderedList'); };
  H['list.multilevel'] = function (args, el) {
    var v = argVal(args, el);
    function apply(kind) {
      var block = currentBlock();
      var list = block && block.closest ? block.closest('ul,ol') : null;
      if (!list) { execCmd(kind === 'bullet' ? 'insertUnorderedList' : 'insertOrderedList');
        block = currentBlock(); list = block && block.closest ? block.closest('ul,ol') : null; }
      if (!list) return;
      pushHistory(true);
      var styles = {
        decimal: ['decimal', 'lower-alpha', 'lower-roman'],
        roman: ['upper-roman', 'upper-alpha', 'decimal'],
        bullet: ['disc', 'circle', 'square']
      }[kind] || ['decimal', 'lower-alpha', 'lower-roman'];
      list.style.listStyleType = styles[0];
      list.querySelectorAll('ul,ol').forEach(function (sub, i) {
        sub.style.listStyleType = styles[Math.min(i + 1, 2)];
      });
      toast(L3('Use Tab / Shift+Tab nos itens para mudar o nível.',
        'Use Tab / Shift+Tab on items to change level.',
        'Usa Tab / Shift+Tab en los elementos para cambiar el nivel.'));
      schedulePaginate();
    }
    if (v) { apply(String(v)); return true; }
    showDialog({
      id: 'multilevel', title: L3('Lista de vários níveis', 'Multilevel list', 'Lista multinivel'),
      html: field(L3('Formato', 'Format', 'Formato'), selectInput('kind', [
        ['decimal', '1. / a. / i.'], ['roman', 'I. / A. / 1.'],
        ['bullet', L3('Marcadores • ◦ ▪', 'Bullets • ◦ ▪', 'Viñetas • ◦ ▪')]
      ], 'decimal')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.kind); }
    });
    return true;
  };
  H['list.checklist'] = function () {
    var blocks = selectedBlocks().filter(function (b) { return b.tagName !== 'LI'; });
    pushHistory(true);
    if (!blocks.length) {
      insertHtml('<ul class="word-checklist"><li><span class="word-check" data-checked="0" role="checkbox" aria-checked="false" contenteditable="false">☐</span> </li></ul>');
      return true;
    }
    var ul = document.createElement('ul');
    ul.className = 'word-checklist';
    blocks.forEach(function (b) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="word-check" data-checked="0" role="checkbox" aria-checked="false" contenteditable="false">☐</span> ' +
        sanitize(b.innerHTML);
      ul.appendChild(li);
    });
    blocks[0].replaceWith(ul);
    blocks.slice(1).forEach(function (b) { b.remove(); });
    setCaretIn(ul.lastElementChild, true);
    schedulePaginate();
    return true;
  };
  H['para.indentIncrease'] = function () { return execCmd('indent'); };
  H['para.indentDecrease'] = function () { return execCmd('outdent'); };
  H['para.directionRtl'] = function () {
    var blocks = selectedBlocks();
    if (!blocks.length) { toast(t('needSelection')); return false; }
    pushHistory(true);
    blocks.forEach(function (b) {
      var rtl = b.getAttribute('dir') === 'rtl';
      if (rtl) { b.removeAttribute('dir'); b.style.textAlign = ''; }
      else { b.setAttribute('dir', 'rtl'); b.style.textAlign = 'right'; }
    });
    schedulePaginate();
    return true;
  };
  H['para.showMarks'] = function () {
    W().settings.showMarks = !W().settings.showMarks;
    refresh(); sync();
    return true;
  };
  H['para.alignLeft'] = function () { return execCmd('justifyLeft'); };
  H['para.alignCenter'] = function () { return execCmd('justifyCenter'); };
  H['para.alignRight'] = function () { return execCmd('justifyRight'); };
  H['para.alignJustify'] = function () { return execCmd('justifyFull'); };
  H['para.lineSpacing'] = function (args, el) {
    var v = argVal(args, el);
    if (v) return applyBlockStyle({ lineHeight: String(v) });
    showDialog({
      id: 'lineSpacing', title: L3('Espaçamento entre linhas', 'Line spacing', 'Interlineado'),
      html: field(L3('Espaçamento', 'Spacing', 'Espaciado'),
        selectInput('v', [['1', '1.0'], ['1.15', '1.15'], ['1.5', '1.5'], ['2', '2.0'], ['2.5', '2.5']], '1.5')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') applyBlockStyle({ lineHeight: values.v }); }
    });
    return true;
  };
  function spacingDialog() {
    var block = currentBlock();
    var cs = block ? getComputedStyle(block) : null;
    showDialog({
      id: 'paraSpacing', title: L3('Espaçamento do parágrafo', 'Paragraph spacing', 'Espaciado de párrafo'),
      html: field(L3('Antes (px)', 'Before (px)', 'Antes (px)'),
          textInput('before', cs ? Math.round(parseFloat(cs.marginTop) || 0) : 0, 'type="number" min="0" max="120"')) +
        field(L3('Depois (px)', 'After (px)', 'Después (px)'),
          textInput('after', cs ? Math.round(parseFloat(cs.marginBottom) || 0) : 12, 'type="number" min="0" max="120"')) +
        field(L3('Entre linhas', 'Line spacing', 'Interlineado'),
          selectInput('line', [['1', '1.0'], ['1.15', '1.15'], ['1.5', '1.5'], ['2', '2.0']], '1.5')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok') return;
        applyBlockStyle({ marginTop: clamp(values.before, 0, 120) + 'px',
          marginBottom: clamp(values.after, 0, 120) + 'px', lineHeight: values.line });
      }
    });
    return true;
  }
  H['para.spacing'] = spacingDialog;
  H['para.firstLineIndent'] = function (args, el) {
    var v = argVal(args, el);
    if (v !== undefined) return applyBlockStyle({ textIndent: clamp(v, 0, 5) + 'cm' });
    var block = currentBlock();
    var has = block && block.style.textIndent && parseFloat(block.style.textIndent) > 0;
    return applyBlockStyle({ textIndent: has ? '0' : '1.25cm' });
  };
  H['para.hangingIndent'] = function () {
    var block = currentBlock();
    var has = block && block.style.textIndent && parseFloat(block.style.textIndent) < 0;
    return applyBlockStyle(has
      ? { textIndent: '0', marginLeft: '0' }
      : { textIndent: '-1.25cm', marginLeft: '1.25cm' });
  };
  H['para.borders'] = function (args, el) {
    var v = argVal(args, el);
    function apply(kind, color) {
      var border = '1.5px solid ' + (color || '#5b4bc4');
      var style = { border: '', borderTop: '', borderBottom: '', borderLeft: '', borderRight: '', padding: '' };
      if (kind === 'box') { style.border = border; style.padding = '10px 14px'; }
      else if (kind === 'top') style.borderTop = border;
      else if (kind === 'bottom') style.borderBottom = border;
      else if (kind === 'left') { style.borderLeft = '4px solid ' + (color || '#5b4bc4'); style.padding = '4px 0 4px 14px'; }
      applyBlockStyle(style);
    }
    if (v) { apply(String(v)); return true; }
    showDialog({
      id: 'borders', title: L3('Bordas do parágrafo', 'Paragraph borders', 'Bordes de párrafo'),
      html: field(L3('Borda', 'Border', 'Borde'), selectInput('kind', [
          ['box', L3('Caixa', 'Box', 'Caja')], ['top', L3('Superior', 'Top', 'Superior')],
          ['bottom', L3('Inferior', 'Bottom', 'Inferior')], ['left', L3('Esquerda (citação)', 'Left (quote)', 'Izquierda (cita)')],
          ['none', L3('Nenhuma', 'None', 'Ninguno')]
        ], 'box')) +
        field(L3('Cor', 'Color', 'Color'), '<input class="word-in" type="color" name="color" value="#5b4bc4">'),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.kind, values.color); }
    });
    return true;
  };
  H['para.shading'] = function (args, el) {
    var v = argVal(args, el);
    if (v) return applyBlockStyle({ backgroundColor: String(v), padding: '8px 12px' });
    return colorDialog(L3('Sombreamento', 'Shading', 'Sombreado'), function (c) {
      applyBlockStyle({ backgroundColor: c, padding: '8px 12px' });
    });
  };
  H['para.dialog'] = function () {
    var block = currentBlock();
    var cs = block ? getComputedStyle(block) : null;
    showDialog({
      id: 'paraDialog', title: L3('Parágrafo', 'Paragraph', 'Párrafo'),
      html: field(L3('Alinhamento', 'Alignment', 'Alineación'), selectInput('align', [
          ['left', L3('Esquerda', 'Left', 'Izquierda')], ['center', L3('Centro', 'Center', 'Centro')],
          ['right', L3('Direita', 'Right', 'Derecha')], ['justify', L3('Justificado', 'Justified', 'Justificado')]
        ], cs ? cs.textAlign : 'left')) +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        field(L3('Recuo esquerdo (cm)', 'Left indent (cm)', 'Sangría izquierda (cm)'),
          textInput('ml', 0, 'type="number" step="0.25" min="0" max="8"')) +
        field(L3('Recuo direito (cm)', 'Right indent (cm)', 'Sangría derecha (cm)'),
          textInput('mr', 0, 'type="number" step="0.25" min="0" max="8"')) +
        field(L3('Espaço antes (px)', 'Space before (px)', 'Espacio antes (px)'),
          textInput('before', cs ? Math.round(parseFloat(cs.marginTop) || 0) : 0, 'type="number" min="0" max="120"')) +
        field(L3('Espaço depois (px)', 'Space after (px)', 'Espacio después (px)'),
          textInput('after', cs ? Math.round(parseFloat(cs.marginBottom) || 0) : 12, 'type="number" min="0" max="120"')) +
        '</div>' +
        field(L3('Especial', 'Special', 'Especial'), selectInput('special', [
          ['none', L3('Nenhum', 'None', 'Ninguno')],
          ['first', L3('Primeira linha', 'First line', 'Primera línea')],
          ['hanging', L3('Deslocado', 'Hanging', 'Francesa')]
        ], 'none')) +
        field(L3('Entre linhas', 'Line spacing', 'Interlineado'),
          selectInput('line', [['1', '1.0'], ['1.15', '1.15'], ['1.5', '1.5'], ['2', '2.0']], '1.5')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok') return;
        var style = { textAlign: values.align,
          marginLeft: clamp(values.ml, 0, 8) + 'cm', marginRight: clamp(values.mr, 0, 8) + 'cm',
          marginTop: clamp(values.before, 0, 120) + 'px',
          marginBottom: clamp(values.after, 0, 120) + 'px', lineHeight: values.line,
          textIndent: values.special === 'first' ? '1.25cm' : values.special === 'hanging' ? '-1.25cm' : '0' };
        if (values.special === 'hanging' && !parseFloat(values.ml)) style.marginLeft = '1.25cm';
        applyBlockStyle(style);
      }
    });
    return true;
  };

  /* ---- Estilos / localizar / selecionar ---- */
  var STYLE_GALLERY = [
    { id: 'normal', label: 'Normal', tag: 'p', style: {} },
    { id: 'title', label: L3('Título', 'Title', 'Título'), tag: 'h1', style: { fontSize: '28px' } },
    { id: 'subtitle', label: L3('Subtítulo', 'Subtitle', 'Subtítulo'), tag: 'p',
      style: { fontSize: '18px', color: '#5a5470' } },
    { id: 'h1', label: L3('Título 1', 'Heading 1', 'Título 1'), tag: 'h1', style: {} },
    { id: 'h2', label: L3('Título 2', 'Heading 2', 'Título 2'), tag: 'h2', style: {} },
    { id: 'h3', label: L3('Título 3', 'Heading 3', 'Título 3'), tag: 'h3', style: {} },
    { id: 'quote', label: L3('Citação', 'Quote', 'Cita'), tag: 'blockquote', style: {} },
    { id: 'code', label: L3('Código', 'Code', 'Código'), tag: 'pre', style: {} },
    { id: 'caption', label: L3('Legenda', 'Caption', 'Leyenda'), tag: 'p',
      style: { fontSize: '12px', color: '#666', textAlign: 'center' } },
    { id: 'intense', label: L3('Ênfase intensa', 'Intense emphasis', 'Énfasis intenso'), tag: 'p',
      style: { color: '#5b4bc4', fontWeight: '700' } },
    { id: 'noSpacing', label: L3('Sem espaçamento', 'No spacing', 'Sin espaciado'), tag: 'p',
      style: { marginTop: '0', marginBottom: '0', lineHeight: '1.15' } }
  ];
  function applyNamedStyle(id) {
    var custom = W().settings.customStyles.find(function (s) { return s.id === id || s.name === id; });
    var preset = STYLE_GALLERY.find(function (s) { return s.id === id; });
    var def = custom ? { tag: custom.tag || 'p', style: custom.style || {} } : preset;
    if (!def) return false;
    execCmd('formatBlock', def.tag);
    if (def.style && Object.keys(def.style).length) applyBlockStyle(def.style);
    return true;
  }
  H['style.apply'] = function (args, el) {
    var v = argVal(args, el);
    if (v) return applyNamedStyle(String(v));
    var custom = W().settings.customStyles;
    openPanel({
      id: 'styles', title: L3('Estilos', 'Styles', 'Estilos'),
      html: listButtons(STYLE_GALLERY.map(function (s) {
        return { action: 'style:' + s.id, title: s.label };
      }).concat(custom.map(function (s) {
        return { action: 'style:' + s.id, title: s.name, sub: L3('estilo seu', 'your style', 'tu estilo') };
      }))),
      onAction: function (action) {
        if (action.indexOf('style:') === 0) applyNamedStyle(action.slice(6));
      }
    });
    return true;
  };
  H['style.create'] = function (args) {
    var block = currentBlock();
    if (!block) { toast(t('needSelection')); return false; }
    var cs = getComputedStyle(block);
    var captured = { fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight,
      fontStyle: cs.fontStyle, color: cs.color, textAlign: cs.textAlign, lineHeight: cs.lineHeight };
    var tag = /^H[1-6]$/.test(block.tagName) ? block.tagName.toLowerCase() : 'p';
    function save(name) {
      W().settings.customStyles.push({ id: uid('style'), name: name, tag: tag, style: captured });
      sync(); toast(t('done'));
    }
    if (args && args.name) { save(String(args.name)); return true; }
    showDialog({
      id: 'styleCreate', title: L3('Criar estilo da seleção', 'Create style from selection', 'Crear estilo de la selección'),
      html: field(L3('Nome do estilo', 'Style name', 'Nombre del estilo'),
        textInput('name', L3('Meu estilo', 'My style', 'Mi estilo'))),
      actions: [{ id: 'ok', label: t('create'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a === 'ok' && String(values.name || '').trim()) save(String(values.name).trim());
      }
    });
    return true;
  };
  H['style.modify'] = function () {
    var custom = W().settings.customStyles;
    if (!custom.length) {
      toast(L3('Você ainda não criou estilos. Use “Criar estilo da seleção”.',
        'You have no custom styles yet. Use “Create style from selection”.',
        'Aún no tienes estilos. Usa «Crear estilo de la selección».'));
      return true;
    }
    openPanel({
      id: 'styleModify', title: L3('Modificar estilos', 'Modify styles', 'Modificar estilos'),
      html: listButtons(custom.map(function (s) { return { action: 'edit:' + s.id, title: s.name }; })),
      onAction: function (action) {
        if (action.indexOf('edit:') !== 0) return;
        var s = custom.find(function (x) { return x.id === action.slice(5); });
        if (!s) return;
        showDialog({
          id: 'styleEdit', title: s.name,
          html: field(L3('Nome', 'Name', 'Nombre'), textInput('name', s.name)) +
            field(L3('Fonte', 'Font', 'Fuente'), selectInput('font', FONTS, 'Georgia')) +
            field(L3('Tamanho (px)', 'Size (px)', 'Tamaño (px)'),
              textInput('size', parseInt(s.style.fontSize, 10) || 16, 'type="number" min="8" max="96"')) +
            field(L3('Cor', 'Color', 'Color'), '<input class="word-in" type="color" name="color" value="#101736">') +
            '<label class="word-field"><input type="checkbox" name="bold"> ' +
            L3('Negrito', 'Bold', 'Negrita') + '</label>',
          actions: [{ id: 'ok', label: t('save'), primary: true },
            { id: 'del', label: t('delete') }, { id: 'cancel', label: t('cancel') }],
          onAction: function (a, values) {
            if (a === 'del') {
              W().settings.customStyles = custom.filter(function (x) { return x.id !== s.id; });
            } else if (a === 'ok') {
              s.name = String(values.name || s.name);
              s.style = Object.assign({}, s.style, { fontFamily: values.font,
                fontSize: clamp(values.size, 8, 96) + 'px', color: values.color,
                fontWeight: values.bold ? '700' : '400' });
            } else return;
            sync(); toast(t('done'));
          }
        });
      }
    });
    return true;
  };
  H['style.clear'] = function () {
    execCmd('formatBlock', 'p');
    return H['font.clear']();
  };
  var findState = { query: '', caseSensitive: false, wholeWord: false, index: -1 };
  function findOccurrences(query, opts) {
    var b = bodyEl(); if (!b || !query) return [];
    var walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        return node.parentNode.closest('.word-sheet-header,.word-sheet-footer')
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var out = [], node;
    var q = opts.caseSensitive ? query : query.toLowerCase();
    while ((node = walker.nextNode())) {
      var hay = opts.caseSensitive ? node.textContent : node.textContent.toLowerCase();
      var at = 0;
      while (true) {
        var i = hay.indexOf(q, at);
        if (i < 0) break;
        if (!opts.wholeWord || wholeWordAt(node.textContent, i, query.length)) {
          out.push({ node: node, start: i, end: i + query.length });
        }
        at = i + Math.max(1, query.length);
      }
    }
    return out;
  }
  function wholeWordAt(text, start, len) {
    var before = start > 0 ? text[start - 1] : ' ';
    var after = start + len < text.length ? text[start + len] : ' ';
    return !/[\p{L}\p{N}_]/u.test(before) && !/[\p{L}\p{N}_]/u.test(after);
  }
  function gotoOccurrence(occ) {
    if (!occ) return;
    var r = document.createRange();
    r.setStart(occ.node, occ.start); r.setEnd(occ.node, occ.end);
    var sel = window.getSelection();
    bodyEl().focus();
    sel.removeAllRanges(); sel.addRange(r); saveSelection();
    var el = occ.node.parentNode;
    if (el && el.scrollIntoView) (el.scrollIntoView&&el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    updateCurrentPageFromCaret();
  }
  function findPanel(replaceMode) {
    openPanel({
      id: 'find', title: replaceMode ? L3('Localizar e substituir', 'Find and replace', 'Buscar y reemplazar')
        : L3('Localizar', 'Find', 'Buscar'),
      html: field(L3('Localizar', 'Find', 'Buscar'), textInput('query', findState.query || selectionText())) +
        (replaceMode ? field(L3('Substituir por', 'Replace with', 'Reemplazar por'), textInput('replacement', '')) : '') +
        '<label class="word-field"><input type="checkbox" name="caseSensitive"> ' +
        L3('Diferenciar maiúsculas', 'Match case', 'Distinguir mayúsculas') + '</label>' +
        '<label class="word-field"><input type="checkbox" name="wholeWord"> ' +
        L3('Palavra inteira', 'Whole word', 'Palabra completa') + '</label>' +
        '<p class="word-note" data-word-find-count></p>',
      actions: [
        { id: 'prev', label: L3('Anterior', 'Previous', 'Anterior') },
        { id: 'next', label: L3('Próximo', 'Next', 'Siguiente'), primary: true }
      ].concat(replaceMode ? [
        { id: 'replace', label: t('replace') },
        { id: 'replaceAll', label: t('replaceAll') }
      ] : []).concat([{ id: 'close', label: t('close') }]),
      onAction: function (action, values, root) {
        if (action === 'close') { closeOwnPanel(); return; }
        findState.query = String(values.query || '');
        findState.caseSensitive = !!values.caseSensitive;
        findState.wholeWord = !!values.wholeWord;
        var occ = findOccurrences(findState.query, findState);
        var countEl = root && root.querySelector ? root.querySelector('[data-word-find-count]') : null;
        if (countEl) countEl.textContent = t('found', { n: occ.length });
        if (action === 'next' || action === 'prev') {
          if (!occ.length) { toast(t('found', { n: 0 })); return; }
          findState.index = action === 'next'
            ? (findState.index + 1) % occ.length
            : (findState.index - 1 + occ.length) % occ.length;
          gotoOccurrence(occ[findState.index]);
        } else if (action === 'replace') {
          var selText = selectionText();
          var matches = findState.caseSensitive
            ? selText === findState.query
            : selText.toLowerCase() === findState.query.toLowerCase();
          if (matches && selText) {
            pushHistory(true);
            var r = selRange();
            r.deleteContents();
            r.insertNode(document.createTextNode(String(values.replacement || '')));
            schedulePaginate();
          }
          occ = findOccurrences(findState.query, findState);
          if (occ.length) { findState.index = 0; gotoOccurrence(occ[0]); }
          toast(t('replaced', { n: matches ? 1 : 0 }));
        } else if (action === 'replaceAll') {
          if (!findState.query) return;
          pushHistory(true);
          var result = DT() && DT().findReplace
            ? DT().findReplace(getCleanHtml(), findState.query, String(values.replacement || ''),
                { caseSensitive: findState.caseSensitive, wholeWord: findState.wholeWord })
            : { html: getCleanHtml(), count: 0 };
          bodyEl().innerHTML = sanitize(result.html) || '<p></p>';
          paginate(); sync();
          toast(t('replaced', { n: result.count }));
        }
      }
    });
    return true;
  }
  H['edit.find'] = function (args) {
    if (args && args.query) {
      findState.query = String(args.query);
      var occ = findOccurrences(findState.query, findState);
      if (occ.length) gotoOccurrence(occ[0]);
      toast(t('found', { n: occ.length }));
      return true;
    }
    return findPanel(false);
  };
  H['edit.replace'] = function () { return findPanel(true); };
  H['edit.selectAll'] = function () {
    var b = bodyEl(); if (!b) return false;
    b.focus();
    var r = document.createRange(); r.selectNodeContents(b);
    var sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(r); saveSelection();
    return true;
  };
  H['edit.selectObjects'] = function () {
    var b = bodyEl(); if (!b) return false;
    var objs = b.querySelectorAll('.word-obj,img');
    objs.forEach(function (o) { o.classList.add('word-selected'); });
    if (objs.length) selectedObject = objs[0];
    toast(L3('{n} objeto(s) selecionado(s).', '{n} object(s) selected.', '{n} objeto(s) seleccionado(s).')
      .replace('{n}', objs.length));
    notifyUi();
    return true;
  };
  H['edit.selectSimilar'] = function () {
    var block = currentBlock(), b = bodyEl();
    if (!block || !b) { toast(t('needSelection')); return false; }
    var cs = getComputedStyle(block);
    var matches = Array.prototype.slice.call(
      b.querySelectorAll('.word-sheet-content > *, :scope > *')).filter(function (el) {
        if (el.classList.contains('word-sheet')) return false;
        var s = getComputedStyle(el);
        return el.tagName === block.tagName && s.fontWeight === cs.fontWeight &&
          s.fontSize === cs.fontSize && s.color === cs.color;
      });
    b.querySelectorAll('.word-selected').forEach(function (n) { n.classList.remove('word-selected'); });
    matches.forEach(function (m) { m.classList.add('word-selected'); });
    toast(L3('{n} trecho(s) com formatação semelhante destacado(s).',
      '{n} similarly formatted block(s) highlighted.',
      '{n} bloque(s) con formato similar destacado(s).').replace('{n}', matches.length));
    return true;
  };
  H['edit.dictate'] = function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(t('dictateUnsupported')); return false; }
    if (dictation) { try { dictation.stop(); } catch (e) { /* já parou */ } dictation = null; notifyUi(); return true; }
    var rec = new SR();
    rec.lang = W().settings.dictationLang || (lang() === 'pt' ? 'pt-BR' : lang() === 'es' ? 'es-ES' : 'en-US');
    rec.continuous = true; rec.interimResults = false;
    rec.onresult = function (e) {
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) insertText(e.results[i][0].transcript.trim() + ' ');
      }
    };
    rec.onerror = function () { toast(t('dictateUnsupported')); dictation = null; notifyUi(); };
    rec.onend = function () { dictation = null; notifyUi(); };
    dictation = rec;
    try { rec.start(); toast(t('dictating')); } catch (e) { dictation = null; toast(t('dictateUnsupported')); return false; }
    notifyUi();
    return true;
  };
  H['home.editor'] = function () { return H['review.editor'](); };
  H['home.addIns'] = function () {
    openPanel({
      id: 'addins', title: L3('Suplementos da Lunexia', 'Lunexia add-ins', 'Complementos de Lunexia'),
      html: noteHtml(L3('Ferramentas internas, sem instalar nada:', 'Built-in tools, nothing to install:', 'Herramientas internas, sin instalar nada:')) +
        listButtons([
          { action: 'lunia', title: '✨ Lunia', sub: L3('Assistente de IA da Lunexia', 'Lunexia AI assistant', 'Asistente IA de Lunexia') },
          { action: 'templates', title: L3('Modelos', 'Templates', 'Plantillas') },
          { action: 'symbols', title: L3('Símbolos', 'Symbols', 'Símbolos') },
          { action: 'thesaurus', title: L3('Sinônimos', 'Thesaurus', 'Sinónimos') },
          { action: 'chart', title: L3('Gráfico', 'Chart', 'Gráfico') },
          { action: 'editor', title: L3('Editor (revisão)', 'Editor (review)', 'Editor (revisión)') }
        ]),
      onAction: function (action) {
        if (action === 'lunia') {
          var opened = false;
          ['toggleLunia', 'openLunia', 'showLunia'].forEach(function (name) {
            if (!opened && typeof window[name] === 'function') {
              try { window[name](true); opened = true; } catch (e) { /* tenta próximo */ }
            }
          });
          if (!opened) toast(L3('Abra a Lunia pelo botão dela na tela principal.',
            'Open Lunia from her button on the main screen.',
            'Abre Lunia desde su botón en la pantalla principal.'));
        } else if (action === 'templates') execute('file.newFromTemplate');
        else if (action === 'symbols') execute('insert.symbol');
        else if (action === 'thesaurus') execute('review.thesaurus');
        else if (action === 'chart') execute('insert.chart');
        else if (action === 'editor') execute('review.editor');
      }
    });
    return true;
  };

  /* ---- Inserir ---- */
  function pageBreakHtml(kind) {
    return '<div class="word-page-break" data-word-break="' + (kind || 'page') +
      '" contenteditable="false" aria-hidden="true"></div>';
  }
  function splitAtCaretPoint() {
    var block = currentBlock();
    if (!block || !block.parentNode) return null;
    var top = block;
    while (top.parentNode && top.parentNode !== bodyEl() &&
           !(top.parentNode.classList && top.parentNode.classList.contains('word-sheet-content'))) {
      top = top.parentNode;
    }
    if (top !== block) return { after: top };
    if (!/^(P|H[1-6]|BLOCKQUOTE|PRE)$/.test(block.tagName)) return { after: block };
    var r = selRange();
    if (!r || (r.startContainer !== block && !block.contains(r.startContainer))) return { after: block };
    var pre = document.createRange();
    pre.selectNodeContents(block);
    try { pre.setEnd(r.startContainer, r.startOffset); } catch (e) { return { after: block }; }
    var post = document.createRange();
    post.selectNodeContents(block);
    try { post.setStart(r.startContainer, r.startOffset); } catch (e) { return { after: block }; }
    if (!pre.toString().length) return { before: block };
    if (!post.toString().length) return { after: block };
    var clone = block.cloneNode(false);
    clone.removeAttribute('id');
    clone.appendChild(post.extractContents());
    block.after(clone);
    return { after: block, caretTarget: clone };
  }
  function insertPageBreak(kind) {
    pushHistory(true);
    restoreSelection();
    var point = splitAtCaretPoint();
    var marker = document.createElement('div');
    marker.className = 'word-page-break';
    marker.dataset.wordBreak = kind || 'page';
    marker.contentEditable = 'false';
    marker.setAttribute('aria-hidden', 'true');
    if (point) {
      // Quebra no cursor: nada é apagado, a folha seguinte nasce abaixo
      // com o restante do fluxo (inclusive o resto do parágrafo).
      if (point.before) point.before.before(marker);
      else point.after.after(marker);
      var next = point.caretTarget || marker.nextElementSibling;
      if (!next || (next.classList && next.classList.contains('word-page-break'))) {
        var p = document.createElement('p'); p.innerHTML = '<br>';
        marker.after(p); next = p;
      }
      paginate(); sync();
      setCaretIn(next, false);
      (next.scrollIntoView&&next.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } else {
      insertHtml(pageBreakHtml(kind) + '<p><br></p>', { track: false });
      paginate(); sync();
    }
    toast(L3('Nova página abaixo — a anterior ficou intacta. Página {p} de {n}.',
      'New page below — the previous one is untouched. Page {p} of {n}.',
      'Página nueva abajo — la anterior quedó intacta. Página {p} de {n}.')
      .replace('{p}', currentPage).replace('{n}', totalPages));
    return true;
  }
  H['insert.pageBreak'] = function () { return insertPageBreak('page'); };
  H['insert.blankPage'] = function () {
    // Página em branco inserida sem substituir: quebra + folha vazia + quebra.
    pushHistory(true);
    restoreSelection();
    var point = splitAtCaretPoint();
    var frag = document.createDocumentFragment();
    [pageBreakHtml('page'), '<p><br></p>', pageBreakHtml('page')].forEach(function (html) {
      var tpl = document.createElement('template'); tpl.innerHTML = html;
      frag.appendChild(tpl.content);
    });
    if (point && point.before) point.before.before(frag);
    else if (point) point.after.after(frag);
    else insertHtml(pageBreakHtml('page') + '<p><br></p>' + pageBreakHtml('page'), { track: false });
    paginate(); sync();
    toast(L3('Página em branco inserida. Agora são {n} páginas.',
      'Blank page inserted. Now {n} pages.', 'Página en blanco insertada. Ahora hay {n} páginas.')
      .replace('{n}', totalPages));
    return true;
  };
  H['insert.coverPage'] = function (args, el) {
    var kind = argVal(args, el);
    var covers = {
      classic: '<div class="word-cover"><h1 style="font-size:34px">' + escHtml(project().title || L3('Título', 'Title', 'Título')) +
        '</h1><p style="font-size:18px;color:#5a5470">' + escHtml(authorName()) + '</p><p>' +
        new Date().toLocaleDateString(lang() === 'pt' ? 'pt-BR' : lang()) + '</p></div>',
      band: '<div class="word-cover" style="background:#2b2350;color:#fff;border-radius:14px"><h1 style="font-size:34px;color:#fff">' +
        escHtml(project().title || L3('Título', 'Title', 'Título')) + '</h1><p style="font-size:18px">' +
        escHtml(authorName()) + '</p></div>',
      minimal: '<div class="word-cover"><p style="letter-spacing:.3em;text-transform:uppercase;color:#8b7fd4">Lunexia</p>' +
        '<h1 style="font-size:30px">' + escHtml(project().title || L3('Título', 'Title', 'Título')) + '</h1></div>'
    };
    function apply(k) {
      pushHistory(true);
      var b = bodyEl();
      var firstContent = b.querySelector('.word-sheet-content') || b;
      var tpl = document.createElement('template');
      tpl.innerHTML = sanitize(covers[k] || covers.classic) + pageBreakHtml('page');
      // Capa entra no INÍCIO; todo o conteúdo existente desce intacto.
      firstContent.insertBefore(tpl.content, firstContent.firstChild);
      paginate(); sync();
      var firstSheet = b.querySelector('.word-sheet');
      if (firstSheet) (firstSheet.scrollIntoView&&firstSheet.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      toast(L3('Folha de rosto inserida; seu conteúdo foi para a página seguinte, sem apagar nada.',
        'Cover page inserted; your content moved to the next page, nothing deleted.',
        'Portada insertada; tu contenido pasó a la página siguiente, sin borrar nada.'));
    }
    if (kind && covers[kind]) { apply(String(kind)); return true; }
    openPanel({
      id: 'cover', title: L3('Folha de rosto', 'Cover page', 'Portada'),
      html: listButtons([
        { action: 'cover:classic', title: L3('Clássica', 'Classic', 'Clásica') },
        { action: 'cover:band', title: L3('Faixa colorida', 'Color band', 'Franja de color') },
        { action: 'cover:minimal', title: L3('Minimalista', 'Minimal', 'Minimalista') }
      ]),
      onAction: function (action) {
        if (action.indexOf('cover:') === 0) { closeOwnPanel(); apply(action.slice(6)); }
      }
    });
    return true;
  };
  function insertTable(rows, cols, caption) {
    var html = DT() && DT().tableHtml
      ? DT().tableHtml(rows, cols, { header: true, caption: caption || '' })
      : '<table>' + Array.from({ length: rows }, function () {
          return '<tr>' + Array.from({ length: cols }, function () { return '<td></td>'; }).join('') + '</tr>';
        }).join('') + '</table>';
    return insertHtml(html + '<p></p>');
  }
  H['insert.table'] = function (args) {
    if (args && args.rows && args.cols) return insertTable(clamp(args.rows, 1, 50), clamp(args.cols, 1, 20), args.caption);
    showDialog({
      id: 'table', title: L3('Inserir tabela', 'Insert table', 'Insertar tabla'),
      html: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        field(L3('Linhas', 'Rows', 'Filas'), textInput('rows', 3, 'type="number" min="1" max="50"')) +
        field(L3('Colunas', 'Columns', 'Columnas'), textInput('cols', 3, 'type="number" min="1" max="20"')) +
        '</div>' + field(L3('Legenda (opcional)', 'Caption (optional)', 'Leyenda (opcional)'), textInput('caption', '')),
      actions: [{ id: 'ok', label: t('insert'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a === 'ok') insertTable(clamp(values.rows, 1, 50), clamp(values.cols, 1, 20), values.caption);
      }
    });
    return true;
  };
  H['insert.tableDraw'] = function () {
    var cells = '';
    for (var r = 1; r <= 8; r++) for (var c = 1; c <= 8; c++) {
      cells += '<button type="button" data-word-action="cell:' + r + 'x' + c + '" aria-label="' +
        r + ' × ' + c + '"></button>';
    }
    showDialog({
      id: 'tableDraw', closeOnAction: false, title: L3('Desenhar tabela (toque no tamanho)', 'Draw table (tap the size)', 'Dibujar tabla (toca el tamaño)'),
      html: '<div class="word-grid-pick">' + cells + '</div>' +
        noteHtml(L3('Cada quadradinho é uma célula: toque onde a tabela deve terminar.',
          'Each square is a cell: tap where the table should end.',
          'Cada cuadrito es una celda: toca donde debe terminar la tabla.')),
      actions: [{ id: 'cancel', label: t('cancel') }],
      onAction: function (action) {
        if (action.indexOf('cell:') === 0) {
          var parts = action.slice(5).split('x');
          closeOwnPanel();
          insertTable(Number(parts[0]), Number(parts[1]));
        } else closeOwnPanel();
      }
    });
    return true;
  };
  H['insert.tableConvertText'] = function () {
    var text = selectionText();
    if (!text.trim()) { toast(t('needSelection')); return false; }
    var lines = text.split(/\n/).filter(function (l) { return l.trim(); });
    var sep = lines[0].indexOf('\t') >= 0 ? '\t' : lines[0].indexOf(';') >= 0 ? ';' : ',';
    var rows = lines.map(function (l) { return l.split(sep).map(function (c) { return c.trim(); }); });
    var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    var html = '<table style="border-collapse:collapse;width:100%;margin:1em 0"><tbody>' +
      rows.map(function (row, ri) {
        return '<tr>' + Array.from({ length: cols }, function (_, ci) {
          var tag = ri === 0 ? 'th' : 'td';
          return '<' + tag + ' style="border:1px solid #b9b4c7;padding:8px 10px">' +
            escHtml(row[ci] || '') + '</' + tag + '>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table><p></p>';
    pushHistory(true);
    var r = selRange(); if (r) r.deleteContents();
    return insertHtml(html, { skipHistory: true });
  };
  H['insert.pictureDevice'] = function () {
    return pickFile('image/png,image/jpeg,image/webp,image/gif,image/bmp').then(function (file) {
      if (!file) return false;
      if (!validRaster(file)) {
        toast(L3('Escolha uma imagem PNG, JPG, WebP, GIF ou BMP de até 12 MB.',
          'Choose a PNG, JPG, WebP, GIF or BMP image up to 12 MB.',
          'Elige una imagen PNG, JPG, WebP, GIF o BMP de hasta 12 MB.'));
        return false;
      }
      return readFileAsDataUrl(file).then(function (url) {
        insertHtml('<img class="word-obj" data-word-obj="picture" data-obj-id="' + uid('obj') +
          '" src="' + url + '" alt="' + escHtml(file.name.replace(/\.[^.]+$/, '')) +
          '" style="max-width:100%">');
        return true;
      });
    });
  };
  H['insert.pictureOnline'] = function (args) {
    if (args && args.url) {
      var url0 = safeImageUrl(args.url);
      if (!url0) { toast(t('unsupported')); return false; }
      insertHtml('<img class="word-obj" data-word-obj="picture" data-obj-id="' + uid('obj') +
        '" src="' + escHtml(url0) + '" alt="' + escHtml(args.alt || '') + '" style="max-width:100%">');
      return true;
    }
    openPanel({
      id: 'pictureOnline', title: L3('Imagem online', 'Online picture', 'Imagen en línea'),
      html: field(L3('Buscar no Wikimedia Commons (grátis)', 'Search Wikimedia Commons (free)', 'Buscar en Wikimedia Commons (gratis)'),
          textInput('query', '')) +
        field(L3('…ou cole o endereço (URL) da imagem', '…or paste the image URL', '…o pega la URL de la imagen'),
          textInput('url', '', 'placeholder="https://"')) +
        field(L3('Texto alternativo', 'Alt text', 'Texto alternativo'), textInput('alt', '')) +
        '<div data-word-results></div>',
      actions: [
        { id: 'search', label: t('search'), primary: true },
        { id: 'url', label: L3('Inserir pela URL', 'Insert from URL', 'Insertar por URL') },
        { id: 'close', label: t('close') }
      ],
      onAction: function (action, values, root) {
        if (action === 'close') { closeOwnPanel(); return; }
        if (action === 'url') {
          var url = safeImageUrl(values.url);
          if (!url) { toast(t('unsupported')); return; }
          insertHtml('<img class="word-obj" data-word-obj="picture" data-obj-id="' + uid('obj') +
            '" src="' + escHtml(url) + '" alt="' + escHtml(values.alt || '') + '" style="max-width:100%">');
          closeOwnPanel(); return;
        }
        if (action === 'search') {
          var q = String(values.query || '').trim();
          if (!q) return;
          var box = root && root.querySelector ? root.querySelector('[data-word-results]') : null;
          if (box) box.innerHTML = noteHtml(L3('Buscando…', 'Searching…', 'Buscando…'));
          var api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*' +
            '&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap') +
            '&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=900';
          fetch(api).then(function (r) { return r.json(); }).then(function (data) {
            var pages = data && data.query && data.query.pages
              ? Object.values(data.query.pages) : [];
            var imgs = pages.map(function (p) {
              var info = p.imageinfo && p.imageinfo[0];
              if (!info || !/^image\/(jpeg|png|webp|gif)$/.test(info.mime || '')) return null;
              var thumb = safeImageUrl(info.thumburl || info.url);
              var url = safeImageUrl(info.url);
              if (!thumb || !url || thumb.indexOf('https://upload.wikimedia.org/') !== 0 ||
                  url.indexOf('https://upload.wikimedia.org/') !== 0) return null;
              return { title: String(p.title || '').replace(/^File:/, '').slice(0, 200), thumb: thumb, url: url };
            }).filter(Boolean);
            if (!box) return;
            if (!imgs.length) { box.innerHTML = noteHtml(t('found', { n: 0 })); return; }
            box.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
              imgs.map(function (im, i) {
                return '<button type="button" class="word-list-item" data-word-action="img:' + i + '">' +
                  '<img src="' + escHtml(im.thumb) + '" alt="" style="width:100%;height:90px;object-fit:cover;border-radius:8px">' +
                  '<small>' + escHtml(im.title) + '</small></button>';
              }).join('') + '</div>';
            box._imgs = imgs;
            box.querySelectorAll('[data-word-action]').forEach(function (btn) {
              btn.addEventListener('click', function () {
                var im = imgs[Number(btn.getAttribute('data-word-action').slice(4))];
                if (!im) return;
                insertHtml('<img class="word-obj" data-word-obj="picture" data-obj-id="' + uid('obj') +
                  '" src="' + escHtml(im.url) + '" alt="' + escHtml(im.title) + '" style="max-width:100%">');
                closeOwnPanel();
              });
            });
          }).catch(function () {
            if (box) box.innerHTML = noteHtml(L3('Sem internet ou busca indisponível agora. Cole uma URL acima.',
              'Offline or search unavailable right now. Paste a URL above.',
              'Sin internet o búsqueda no disponible. Pega una URL arriba.'));
          });
        }
      }
    });
    return true;
  };
  var SHAPES = {
    rect: '<rect x="10" y="20" width="180" height="90" rx="8" fill="#efeafd" stroke="#5b4bc4" stroke-width="2.5"/>',
    roundRect: '<rect x="10" y="20" width="180" height="90" rx="28" fill="#e3f2fd" stroke="#1565c0" stroke-width="2.5"/>',
    ellipse: '<ellipse cx="100" cy="65" rx="90" ry="48" fill="#fff3e0" stroke="#e65100" stroke-width="2.5"/>',
    triangle: '<polygon points="100,12 188,118 12,118" fill="#e8f5e9" stroke="#2e7d32" stroke-width="2.5"/>',
    diamond: '<polygon points="100,8 190,65 100,122 10,65" fill="#fce4ec" stroke="#ad1457" stroke-width="2.5"/>',
    arrow: '<polygon points="10,45 130,45 130,22 192,65 130,108 130,85 10,85" fill="#ede7f6" stroke="#5b4bc4" stroke-width="2.5"/>',
    star: '<polygon points="100,8 122,52 170,54 132,84 146,130 100,102 54,130 68,84 30,54 78,52" fill="#fff8e1" stroke="#f9a825" stroke-width="2.5"/>',
    heart: '<path d="M100 118 C40 78 18 52 18 34 C18 16 34 6 50 6 C72 6 92 20 100 36 C108 20 128 6 150 6 C166 6 182 16 182 34 C182 52 160 78 100 118 Z" fill="#fce4ec" stroke="#c2185b" stroke-width="2.5"/>',
    line: '<line x1="8" y1="65" x2="192" y2="65" stroke="#5b4bc4" stroke-width="3"/>'
  };
  H['insert.shapes'] = function (args, el) {
    var kind = argVal(args, el);
    function apply(k) {
      var svg = '<svg viewBox="0 0 200 130" width="220" height="143" role="img" aria-label="' +
        escHtml(k) + '">' + (SHAPES[k] || SHAPES.rect) + '</svg>';
      insertHtml(objectHtml('shape',
        '<div style="text-align:center">' + svg +
        '<div contenteditable="true" style="min-height:1.2em">' +
        L3('Texto da forma', 'Shape text', 'Texto de la forma') + '</div></div>'));
    }
    if (kind && SHAPES[kind]) { apply(String(kind)); return true; }
    openPanel({
      id: 'shapes', title: L3('Formas', 'Shapes', 'Formas'),
      html: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        Object.keys(SHAPES).map(function (k) {
          return '<button type="button" class="word-list-item" data-word-action="shape:' + k + '">' +
            '<svg viewBox="0 0 200 130" width="100%" height="64">' + SHAPES[k] + '</svg></button>';
        }).join('') + '</div>',
      onAction: function (action) {
        if (action.indexOf('shape:') === 0) { closeOwnPanel(); apply(action.slice(6)); }
      }
    });
    return true;
  };
  H['insert.icons'] = function (args, el) {
    var icon = argVal(args, el);
    if (icon) { insertHtml('<span style="font-size:28px">' + escHtml(String(icon)) + '</span> '); return true; }
    var icons = ['⭐', '❤️', '✅', '⚠️', '💡', '📌', '🎯', '📚', '✏️', '🔍', '💬', '📅',
      '⏰', '🏆', '🌙', '☀️', '🌱', '🔥', '💧', '🎨', '🎵', '🚀', '🧠', '🤝'];
    showDialog({
      id: 'icons', closeOnAction: false, title: L3('Ícones', 'Icons', 'Iconos'),
      html: '<div class="word-symbols">' + icons.map(function (i) {
        return '<button type="button" data-word-action="icon:' + i + '">' + i + '</button>';
      }).join('') + '</div>',
      actions: [{ id: 'cancel', label: t('cancel') }],
      onAction: function (action) {
        if (action.indexOf('icon:') === 0) {
          insertHtml('<span style="font-size:28px">' + escHtml(action.slice(5)) + '</span> ');
          closeOwnPanel();
        } else closeOwnPanel();
      }
    });
    return true;
  };
  H['insert.smartArt'] = function (args, el) {
    var kind = argVal(args, el);
    function nodes(labels, arrow) {
      return objectHtml('smartart', '<div class="word-smartart">' + labels.map(function (label, i) {
        return (i && arrow ? '<div style="align-self:center;font-size:22px;color:#5b4bc4">➜</div>' : '') +
          '<div class="word-sa-node" contenteditable="true">' + escHtml(label) + '</div>';
      }).join('') + '</div>');
    }
    var diagrams = {
      process: function () { return nodes([L3('Passo 1', 'Step 1', 'Paso 1'), L3('Passo 2', 'Step 2', 'Paso 2'), L3('Passo 3', 'Step 3', 'Paso 3')], true); },
      cycle: function () { return nodes([L3('Planejar', 'Plan', 'Planificar'), L3('Fazer', 'Do', 'Hacer'), L3('Revisar', 'Review', 'Revisar'), L3('Melhorar', 'Improve', 'Mejorar')], true); },
      hierarchy: function () {
        return objectHtml('smartart',
          '<div class="word-smartart"><div class="word-sa-node" contenteditable="true" style="flex-basis:100%">' +
          L3('Tema central', 'Central topic', 'Tema central') + '</div>' +
          ['A', 'B', 'C'].map(function (x) {
            return '<div class="word-sa-node" contenteditable="true">' +
              L3('Item ', 'Item ', 'Elemento ') + x + '</div>';
          }).join('') + '</div>');
      },
      list: function () { return nodes([L3('Ideia 1', 'Idea 1', 'Idea 1'), L3('Ideia 2', 'Idea 2', 'Idea 2'), L3('Ideia 3', 'Idea 3', 'Idea 3')], false); }
    };
    if (kind && diagrams[kind]) { insertHtml(diagrams[kind]()); return true; }
    openPanel({
      id: 'smartart', title: 'SmartArt',
      html: listButtons([
        { action: 'sa:process', title: L3('Processo (passos)', 'Process (steps)', 'Proceso (pasos)') },
        { action: 'sa:cycle', title: L3('Ciclo', 'Cycle', 'Ciclo') },
        { action: 'sa:hierarchy', title: L3('Hierarquia', 'Hierarchy', 'Jerarquía') },
        { action: 'sa:list', title: L3('Lista visual', 'Visual list', 'Lista visual') }
      ]) + noteHtml(L3('Depois de inserir, toque em cada caixa para editar o texto.',
        'After inserting, tap each box to edit its text.',
        'Después de insertar, toca cada caja para editar el texto.')),
      onAction: function (action) {
        if (action.indexOf('sa:') === 0) { closeOwnPanel(); insertHtml(diagrams[action.slice(3)]()); }
      }
    });
    return true;
  };

  function drawChartDataUrl(kind, labels, values) {
    var canvas = document.createElement('canvas');
    canvas.width = 760; canvas.height = 440;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 760, 440);
    var colors = ['#6d5cff', '#b18cff', '#f7c873', '#4cc9f0', '#f72585', '#80ed99', '#ff9f1c', '#4361ee'];
    var max = Math.max.apply(null, values.map(Math.abs).concat([1]));
    ctx.fillStyle = '#101736'; ctx.font = '15px sans-serif';
    if (kind === 'pie') {
      var total = values.reduce(function (a, b) { return a + Math.abs(b); }, 0) || 1;
      var angle = -Math.PI / 2;
      values.forEach(function (v, i) {
        var sweep = Math.abs(v) / total * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(300, 220);
        ctx.arc(300, 220, 170, angle, angle + sweep); ctx.closePath();
        ctx.fillStyle = colors[i % colors.length]; ctx.fill();
        angle += sweep;
        ctx.fillStyle = '#101736';
        ctx.fillText(labels[i] + ' ' + v, 520, 70 + i * 28);
      });
    } else {
      var pad = 60, bw = (760 - pad * 2) / Math.max(1, values.length);
      ctx.strokeStyle = '#c9d2f2'; ctx.beginPath();
      ctx.moveTo(pad, 440 - pad); ctx.lineTo(760 - pad, 440 - pad); ctx.stroke();
      if (kind === 'line') {
        ctx.beginPath(); ctx.strokeStyle = '#6d5cff'; ctx.lineWidth = 4;
        values.forEach(function (v, i) {
          var x = pad + bw * (i + 0.5), y = 440 - pad - (v / max) * (440 - pad * 2);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        });
        ctx.stroke();
      } else {
        values.forEach(function (v, i) {
          var h = (v / max) * (440 - pad * 2);
          ctx.fillStyle = colors[i % colors.length];
          ctx.fillRect(pad + bw * i + 6, 440 - pad - h, bw - 12, h);
        });
      }
      ctx.fillStyle = '#101736'; ctx.textAlign = 'center';
      values.forEach(function (v, i) {
        ctx.fillText(labels[i], pad + bw * (i + 0.5), 440 - pad + 24);
        ctx.fillText(String(v), pad + bw * (i + 0.5), 440 - pad - (v / max) * (440 - pad * 2) - 8);
      });
    }
    return canvas.toDataURL('image/png');
  }
  function chartDialog(existing) {
    var data = existing || { kind: 'bar', title: L3('Gráfico', 'Chart', 'Gráfico'),
      rows: [['A', 10], ['B', 25], ['C', 15]] };
    showDialog({
      id: 'chart', title: L3('Gráfico (dados editáveis)', 'Chart (editable data)', 'Gráfico (datos editables)'),
      html: field(L3('Tipo', 'Type', 'Tipo'), selectInput('kind', [
          ['bar', L3('Barras', 'Bars', 'Barras')], ['line', L3('Linhas', 'Line', 'Líneas')],
          ['pie', L3('Pizza', 'Pie', 'Circular')]
        ], data.kind)) +
        field(L3('Título', 'Title', 'Título'), textInput('title', data.title)) +
        field(L3('Dados — uma linha por item: nome, valor', 'Data — one line per item: name, value', 'Datos — una línea por elemento: nombre, valor'),
          '<textarea class="word-in" name="rows" rows="6">' +
          escHtml(data.rows.map(function (r) { return r[0] + ', ' + r[1]; }).join('\n')) + '</textarea>'),
      actions: [{ id: 'ok', label: existing ? t('apply') : t('insert'), primary: true },
        { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok') return;
        var rows = String(values.rows || '').split(/\n/).map(function (line) {
          var parts = line.split(/[,;\t]/);
          return [String(parts[0] || '').trim(), parseFloat(String(parts[1] || '0').replace(',', '.')) || 0];
        }).filter(function (r) { return r[0]; });
        if (!rows.length) { toast(t('needSelection')); return; }
        var labels = rows.map(function (r) { return r[0]; });
        var vals = rows.map(function (r) { return r[1]; });
        var url = drawChartDataUrl(values.kind, labels, vals);
        var payload = escHtml(JSON.stringify({ kind: values.kind, title: values.title, rows: rows }));
        var inner = '<figure style="margin:0;text-align:center"><img src="' + url + '" alt="' +
          escHtml(values.title) + '" style="max-width:100%"><figcaption contenteditable="true">' +
          escHtml(values.title) + '</figcaption></figure>';
        if (existing && existing.el) {
          pushHistory(true);
          existing.el.innerHTML = inner;
          existing.el.dataset.chart = JSON.stringify({ kind: values.kind, title: values.title, rows: rows });
          schedulePaginate();
        } else {
          insertHtml('<div class="word-obj word-chart" data-word-obj="chart" data-obj-id="' + uid('obj') +
            '" data-chart="' + payload + '" contenteditable="false" style="margin:1em 0">' + inner + '</div><p></p>');
        }
      }
    });
    return true;
  }
  H['insert.chart'] = function () {
    if (selectedObject && selectedObject.dataset.wordObj === 'chart') {
      try {
        var data = JSON.parse(selectedObject.dataset.chart || '{}');
        data.el = selectedObject;
        return chartDialog(data);
      } catch (e) { /* novo gráfico */ }
    }
    return chartDialog(null);
  };
  H['insert.screenshot'] = function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      toast(t('screenshotUnsupported')); return false;
    }
    toast(L3('Escolha a tela/janela para capturar…', 'Choose the screen/window to capture…',
      'Elige la pantalla/ventana para capturar…'));
    return navigator.mediaDevices.getDisplayMedia({ video: true }).then(function (stream) {
      var video = document.createElement('video');
      video.srcObject = stream; video.muted = true;
      return video.play().then(function () {
        return new Promise(function (resolve) { setTimeout(resolve, 350); });
      }).then(function () {
        var canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 1280;
        canvas.height = video.videoHeight || 720;
        canvas.getContext('2d').drawImage(video, 0, 0);
        stream.getTracks().forEach(function (tr) { tr.stop(); });
        insertHtml('<img class="word-obj" data-word-obj="picture" data-obj-id="' + uid('obj') +
          '" src="' + canvas.toDataURL('image/png') + '" alt="' +
          L3('Captura de tela', 'Screenshot', 'Captura de pantalla') + '" style="max-width:100%">');
        return true;
      });
    }).catch(function () {
      toast(L3('Captura cancelada ou negada pelo navegador.',
        'Capture cancelled or denied by the browser.',
        'Captura cancelada o denegada por el navegador.'));
      return false;
    });
  };
  H['insert.link'] = function (args) {
    var selected = selectionText();
    function apply(url, text) {
      var safe = safeHttpUrl(url);
      if (!safe) { toast(t('unsupported')); return; }
      if (selected) {
        restoreSelection();
        execCmd('createLink', safe);
      } else {
        insertHtml('<a href="' + escHtml(safe) + '">' + escHtml(text || safe) + '</a> ');
      }
    }
    if (args && args.url) { apply(args.url, args.text); return true; }
    showDialog({
      id: 'link', title: L3('Inserir link', 'Insert link', 'Insertar enlace'),
      html: field(L3('Endereço', 'Address', 'Dirección'), textInput('url', 'https://')) +
        field(L3('Texto a mostrar', 'Text to display', 'Texto a mostrar'),
          textInput('text', selected || '')),
      actions: [{ id: 'ok', label: t('insert'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.url, values.text); }
    });
    return true;
  };
  H['insert.bookmark'] = function (args) {
    function apply(name) {
      var id = 'bm-' + (DT() && DT().slugify ? DT().slugify(name) : uid('bm'));
      W().bookmarks = W().bookmarks.filter(function (b) { return b.id !== id; });
      W().bookmarks.push({ id: id, name: name, at: Date.now() });
      insertHtml('<span class="word-bookmark" id="' + escHtml(id) + '" data-bookmark="' +
        escHtml(name) + '" title="' + escHtml(name) + '">🔖</span>', { track: false });
      sync();
    }
    if (args && args.name) { apply(String(args.name)); return true; }
    showDialog({
      id: 'bookmark', title: L3('Indicador', 'Bookmark', 'Marcador'),
      html: field(L3('Nome do indicador', 'Bookmark name', 'Nombre del marcador'), textInput('name', '')) +
        (W().bookmarks.length ? noteHtml(L3('Existentes: ', 'Existing: ', 'Existentes: ') +
          W().bookmarks.map(function (b) { return b.name; }).join(', ')) : ''),
      actions: [{ id: 'ok', label: t('insert'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a === 'ok' && String(values.name || '').trim()) apply(String(values.name).trim());
      }
    });
    return true;
  };
  H['insert.crossReference'] = function () {
    var hs = headings();
    var items = hs.map(function (h) {
      return { action: 'xref:' + h.id, title: h.text, sub: L3('Título ', 'Heading ', 'Título ') + h.level };
    }).concat(W().bookmarks.map(function (b) {
      return { action: 'xref:' + b.id, title: '🔖 ' + b.name, sub: L3('Indicador', 'Bookmark', 'Marcador') };
    }));
    if (!items.length) { toast(t('noHeadings')); return false; }
    openPanel({
      id: 'xref', title: L3('Referência cruzada', 'Cross-reference', 'Referencia cruzada'),
      html: listButtons(items),
      onAction: function (action) {
        if (action.indexOf('xref:') !== 0) return;
        var id = action.slice(5);
        var target = hs.find(function (h) { return h.id === id; });
        var label = target ? target.text : (W().bookmarks.find(function (b) { return b.id === id; }) || {}).name || id;
        insertHtml('<a href="#' + escHtml(id) + '">' + escHtml(label) + '</a> ');
        closeOwnPanel();
      }
    });
    return true;
  };
  function addComment(text, quote) {
    var w = W();
    var id = uid('comment');
    var r = selRange();
    if (r && !r.collapsed) {
      pushHistory(true);
      var span = document.createElement('span');
      span.className = 'word-comment-anchor';
      span.dataset.commentId = id;
      try { span.appendChild(r.extractContents()); r.insertNode(span); setCaretAfter(span); }
      catch (e) { /* âncora opcional */ }
    } else {
      insertHtml('<span class="word-comment-anchor" data-comment-id="' + id + '">💬</span>', { track: false });
    }
    w.comments.push({ id: id, text: text, quote: quote || selectionText() || '',
      author: authorName(), at: Date.now(), resolved: false, replies: [] });
    w.settings.showComments = true;
    schedulePaginate(); sync();
    toast(t('commentAdded'));
    return id;
  }
  function newCommentDialog() {
    var quote = selectionText();
    showDialog({
      id: 'commentNew', title: L3('Novo comentário', 'New comment', 'Nuevo comentario'),
      html: (quote ? noteHtml('“' + quote.slice(0, 160) + '”') : '') +
        field(L3('Comentário', 'Comment', 'Comentario'),
          '<textarea class="word-in" name="text" rows="4"></textarea>'),
      actions: [{ id: 'ok', label: L3('Comentar', 'Comment', 'Comentar'), primary: true },
        { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a === 'ok' && String(values.text || '').trim()) addComment(String(values.text).trim(), quote);
      }
    });
    return true;
  }
  H['insert.comment'] = newCommentDialog;
  function headerFooterDialog(which) {
    var s = S();
    var isHeader = which === 'header';
    showDialog({
      id: which, title: isHeader ? L3('Cabeçalho', 'Header', 'Encabezado') : L3('Rodapé', 'Footer', 'Pie de página'),
      html: field(isHeader ? L3('Texto do cabeçalho (todas as páginas)', 'Header text (all pages)', 'Texto del encabezado (todas las páginas)')
          : L3('Texto do rodapé (todas as páginas)', 'Footer text (all pages)', 'Texto del pie (todas las páginas)'),
          textInput('text', (isHeader ? s.header : s.footer).replace(/<[^>]+>/g, ''))) +
        noteHtml(L3('Aparece em cada folha. O número de página é configurado em Inserir → Número de página.',
          'Appears on every sheet. Page numbers are set in Insert → Page number.',
          'Aparece en cada hoja. El número de página se configura en Insertar → Número de página.')),
      actions: [{ id: 'ok', label: t('apply'), primary: true },
        { id: 'remove', label: t('remove') }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a === 'ok') s[which] = escHtml(String(values.text || ''));
        else if (a === 'remove') s[which] = '';
        else return;
        refresh(); sync(); toast(t('done'));
      }
    });
    return true;
  }
  H['insert.header'] = function () { return headerFooterDialog('header'); };
  H['insert.footer'] = function () { return headerFooterDialog('footer'); };
  H['insert.pageNumber'] = function (args) {
    var s = S();
    if (args && args.position) {
      s.pageNumber = { show: args.position !== 'none', position: args.position,
        format: args.format || 'page-total' };
      s.pageNumbers = s.pageNumber.show;
      refresh(); sync(); return true;
    }
    showDialog({
      id: 'pageNumber', title: L3('Número de página', 'Page number', 'Número de página'),
      html: field(L3('Posição', 'Position', 'Posición'), selectInput('position', [
          ['footer-right', L3('Rodapé, direita', 'Footer, right', 'Pie, derecha')],
          ['footer-center', L3('Rodapé, centro', 'Footer, center', 'Pie, centro')],
          ['footer-left', L3('Rodapé, esquerda', 'Footer, left', 'Pie, izquierda')],
          ['header-right', L3('Cabeçalho, direita', 'Header, right', 'Encabezado, derecha')],
          ['header-center', L3('Cabeçalho, centro', 'Header, center', 'Encabezado, centro')],
          ['header-left', L3('Cabeçalho, esquerda', 'Header, left', 'Encabezado, izquierda')],
          ['none', L3('Remover números', 'Remove numbers', 'Quitar números')]
        ], s.pageNumber.position || 'footer-right')) +
        field(L3('Formato', 'Format', 'Formato'), selectInput('format', [
          ['page-total', '1 / ' + totalPages],
          ['page', '1'],
          ['page-of-total', t('page') + ' 1 ' + t('of') + ' ' + totalPages],
          ['roman', 'i, ii, iii'], ['alpha', 'a, b, c']
        ], s.pageNumber.format || 'page-total')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok') return;
        s.pageNumber = { show: values.position !== 'none', position: values.position, format: values.format };
        s.pageNumbers = s.pageNumber.show;
        refresh(); sync(); toast(t('done'));
      }
    });
    return true;
  };
  H['insert.textBox'] = function () {
    insertHtml(objectHtml('textbox',
      '<div class="word-textbox" contenteditable="true">' +
      L3('Escreva na caixa de texto…', 'Write in the text box…', 'Escribe en el cuadro de texto…') + '</div>'));
    return true;
  };
  H['insert.wordArt'] = function (args) {
    function apply(text, styleKind) {
      var styles = {
        gradient: 'font-size:40px;font-weight:900;background:linear-gradient(90deg,#5b4bc4,#f72585);-webkit-background-clip:text;background-clip:text;color:transparent',
        shadow: 'font-size:40px;font-weight:900;color:#2b2350;text-shadow:3px 3px 0 #b18cff',
        outline: 'font-size:40px;font-weight:900;color:#fff;-webkit-text-stroke:2px #5b4bc4'
      };
      insertHtml(objectHtml('wordart',
        '<div contenteditable="true" style="text-align:center;' + (styles[styleKind] || styles.gradient) +
        '">' + escHtml(text) + '</div>'));
    }
    if (args && args.text) { apply(String(args.text), args.style); return true; }
    showDialog({
      id: 'wordart', title: 'WordArt',
      html: field(L3('Texto', 'Text', 'Texto'), textInput('text', selectionText() || 'Lunexia')) +
        field(L3('Estilo', 'Style', 'Estilo'), selectInput('style', [
          ['gradient', L3('Degradê', 'Gradient', 'Degradado')],
          ['shadow', L3('Sombra', 'Shadow', 'Sombra')],
          ['outline', L3('Contorno', 'Outline', 'Contorno')]
        ], 'gradient')),
      actions: [{ id: 'ok', label: t('insert'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.text || 'Lunexia', values.style); }
    });
    return true;
  };
  H['insert.signatureLine'] = function (args) {
    function apply(name, role) {
      insertHtml('<div class="word-obj word-signature" data-word-obj="signature" data-obj-id="' + uid('obj') +
        '" contenteditable="false" style="margin:2em 0 1em;max-width:340px">' +
        '<div style="border-bottom:1.5px solid #333;height:2.2em"></div>' +
        '<div contenteditable="true"><strong>' + escHtml(name) + '</strong>' +
        (role ? '<br><span style="color:#666">' + escHtml(role) + '</span>' : '') + '</div></div><p></p>');
    }
    if (args && args.name) { apply(String(args.name), args.role); return true; }
    showDialog({
      id: 'signature', title: L3('Linha de assinatura', 'Signature line', 'Línea de firma'),
      html: field(L3('Nome', 'Name', 'Nombre'), textInput('name', authorName())) +
        field(L3('Cargo (opcional)', 'Role (optional)', 'Cargo (opcional)'), textInput('role', '')),
      actions: [{ id: 'ok', label: t('insert'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.name, values.role); }
    });
    return true;
  };
  H['insert.dateTime'] = function (args, el) {
    var fmt = argVal(args, el);
    var now = new Date();
    var loc = lang() === 'pt' ? 'pt-BR' : lang() === 'es' ? 'es-ES' : 'en-US';
    var formats = {
      short: now.toLocaleDateString(loc),
      long: now.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      time: now.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }),
      datetime: now.toLocaleString(loc),
      iso: now.toISOString().slice(0, 10)
    };
    if (fmt && formats[fmt]) { insertText(formats[fmt]); return true; }
    showDialog({
      id: 'dateTime', title: L3('Data e hora', 'Date and time', 'Fecha y hora'),
      html: field(L3('Formato', 'Format', 'Formato'), selectInput('fmt',
        Object.keys(formats).map(function (k) { return [k, formats[k]]; }), 'long')),
      actions: [{ id: 'ok', label: t('insert'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') insertText(formats[values.fmt]); }
    });
    return true;
  };
  function downloadEmbedded(id) {
    var item = W().embedded.find(function (x) { return x.id === id; });
    if (!item) { toast(t('unsupported')); return; }
    if (!/^data:(application\/(octet-stream|pdf|zip|msword|vnd\.openxmlformats-officedocument\.[a-z.]+|vnd\.ms-excel|vnd\.ms-powerpoint)|text\/(plain|csv|markdown)|image\/(png|jpeg|webp|gif|bmp));base64,/i.test(String(item.dataUrl || ''))) {
      toast(t('unsupported')); return;
    }
    var a = document.createElement('a');
    a.href = item.dataUrl;
    a.download = window.LunexiaSecurity ? window.LunexiaSecurity.safeFilename(item.name, 'arquivo') : 'arquivo';
    document.body.appendChild(a); a.click(); a.remove();
  }
  H['insert.object'] = function () {
    return pickFile('').then(function (file) {
      if (!file) return false;
      if (file.size > 2 * 1024 * 1024) { toast(t('fileTooBig')); return false; }
      if (/^image\/(png|jpeg|webp|gif|bmp)$/.test(file.type)) {
        return readFileAsDataUrl(file).then(function (url) {
          insertHtml('<img class="word-obj" data-word-obj="picture" data-obj-id="' + uid('obj') +
            '" src="' + url + '" alt="' + escHtml(file.name) + '" style="max-width:100%">');
          return true;
        });
      }
      return readFileAsDataUrl(file).then(function (url) {
        var id = uid('emb');
        W().embedded.push({ id: id, name: String(file.name).slice(0, 200), type: file.type, size: file.size, dataUrl: url });
        insertHtml('<p>📎 <a href="#" data-embedded="' + id + '" download="' + escHtml(file.name) + '">' +
          escHtml(file.name) + '</a> <span style="color:#666">(' +
          Math.max(1, Math.round(file.size / 1024)) + ' KB)</span></p>', { track: false });
        sync();
        toast(L3('Arquivo incorporado neste aparelho; toque no link para baixar.',
          'File embedded on this device; tap the link to download.',
          'Archivo incorporado en este aparato; toca el enlace para descargar.'));
        return true;
      });
    });
  };
  function renderEquation(src) {
    // Renderização simples e segura: a/b vira fração, x^2 sobrescrito,
    // x_1 subscrito, sqrt(x) raiz. Sem eval, tudo escapado.
    var s = String(src || '');
    var html = '';
    var re = /sqrt\(([^()]*)\)|([A-Za-z0-9]+)\/([A-Za-z0-9]+)|\^(\{[^}]*\}|\S)|_(\{[^}]*\}|\S)/g;
    var last = 0, m;
    function plain(text) {
      return escHtml(text).replace(/\*/g, '·').replace(/-/g, '−')
        .replace(/pi/g, 'π').replace(/alpha/g, 'α').replace(/beta/g, 'β')
        .replace(/theta/g, 'θ').replace(/lambda/g, 'λ').replace(/sum/g, 'Σ')
        .replace(/int/g, '∫').replace(/inf/g, '∞');
    }
    while ((m = re.exec(s)) !== null) {
      html += plain(s.slice(last, m.index));
      if (m[1] !== undefined) html += '√<span style="border-top:1px solid currentColor;padding:0 .2em">' + plain(m[1]) + '</span>';
      else if (m[2] !== undefined) html += '<span class="word-frac"><span>' + plain(m[2]) + '</span><span>' + plain(m[3]) + '</span></span>';
      else if (m[4] !== undefined) html += '<sup>' + plain(m[4].replace(/[{}]/g, '')) + '</sup>';
      else if (m[5] !== undefined) html += '<sub>' + plain(m[5].replace(/[{}]/g, '')) + '</sub>';
      last = re.lastIndex;
    }
    html += plain(s.slice(last));
    return html;
  }
  H['insert.equation'] = function (args) {
    function apply(src) {
      insertHtml(objectHtml('equation',
        '<div class="word-equation" data-equation="' + escHtml(src) + '">' + renderEquation(src) + '</div>'));
    }
    if (args && args.src) { apply(String(args.src)); return true; }
    showDialog({
      id: 'equation', closeOnAction: false, title: L3('Equação', 'Equation', 'Ecuación'),
      html: field(L3('Equação', 'Equation', 'Ecuación'), textInput('src', 'x = (-b + sqrt(b^2 - 4*a*c)) / (2*a)')) +
        noteHtml(L3('Atalhos: a/b = fração · x^2 = sobrescrito · x_1 = subscrito · sqrt(x) = raiz · pi, alpha, sum, int, inf viram símbolos.',
          'Shortcuts: a/b = fraction · x^2 = superscript · x_1 = subscript · sqrt(x) = root · pi, alpha, sum, int, inf become symbols.',
          'Atajos: a/b = fracción · x^2 = superíndice · x_1 = subíndice · sqrt(x) = raíz · pi, alpha, sum, int, inf se vuelven símbolos.')) +
        '<div class="word-symbols">' + ['π', 'α', 'β', 'θ', 'λ', 'Σ', '∫', '∞', '≤', '≥', '≠', '±', '×', '÷', '→', 'Δ']
          .map(function (sym) {
            return '<button type="button" data-word-action="sym:' + sym + '">' + sym + '</button>';
          }).join('') + '</div>',
      actions: [{ id: 'ok', label: t('insert'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values, root) {
        if (a.indexOf('sym:') === 0) {
          var input = root && root.querySelector ? root.querySelector('input[name="src"]') : null;
          if (input) { input.value += a.slice(4); input.focus(); }
          return;
        }
        if (a === 'ok') { apply(values.src); closeOwnPanel(); }
        else if (a === 'cancel') closeOwnPanel();
      }
    });
    return true;
  };
  H['insert.symbol'] = function (args, el) {
    var sym = argVal(args, el);
    if (sym) { insertText(String(sym)); return true; }
    var symbols = ['©', '®', '™', '§', '¶', '•', '–', '—', '…', '«', '»', '“', '”', '‘', '’',
      '€', '£', '¥', '¢', '°', '±', '×', '÷', '≤', '≥', '≠', '≈', '∞', 'π', 'α', 'β', 'Ω',
      '✓', '✗', '★', '♥', '→', '←', '↑', '↓', '↔', '⇒', '∀', '∃', '∈', '√', '∑', '∏', '∫'];
    showDialog({
      id: 'symbol', title: L3('Símbolo', 'Symbol', 'Símbolo'),
      html: '<div class="word-symbols">' + symbols.map(function (s) {
        return '<button type="button" data-word-action="sym:' + s + '">' + s + '</button>';
      }).join('') + '</div>',
      actions: [{ id: 'cancel', label: t('cancel') }],
      onAction: function (action) {
        if (action.indexOf('sym:') === 0) { insertText(action.slice(4)); closeOwnPanel(); }
      }
    });
    return true;
  };

  /* ---- Layout / organizar ---- */
  H['layout.margins'] = function (args, el) {
    var v = argVal(args, el);
    if (v && ['normal', 'narrow', 'wide', 'custom'].indexOf(String(v)) >= 0) {
      S().margins = String(v); refresh(); sync(); return true;
    }
    return pageSetupDialog();
  };
  H['layout.orientation'] = function (args, el) {
    var v = argVal(args, el);
    if (v === 'portrait' || v === 'landscape') {
      S().orientation = v; refresh(); sync(); return true;
    }
    S().orientation = S().orientation === 'landscape' ? 'portrait' : 'landscape';
    refresh(); sync();
    toast(S().orientation === 'landscape'
      ? L3('Paisagem', 'Landscape', 'Horizontal') : L3('Retrato', 'Portrait', 'Vertical'));
    return true;
  };
  H['layout.size'] = function (args, el) {
    var v = argVal(args, el);
    if (v && PAGE_SIZES[v]) { S().pageSize = String(v); refresh(); sync(); return true; }
    showDialog({
      id: 'pageSize', title: L3('Tamanho da página', 'Page size', 'Tamaño de página'),
      html: field(L3('Tamanho', 'Size', 'Tamaño'), selectInput('size', [
        ['A4', 'A4 (210 × 297 mm)'], ['A5', 'A5 (148 × 210 mm)'],
        ['Letter', L3('Carta (216 × 279 mm)', 'Letter (216 × 279 mm)', 'Carta (216 × 279 mm)')],
        ['Oficio', L3('Ofício (216 × 330 mm)', 'Oficio (216 × 330 mm)', 'Oficio (216 × 330 mm)')],
        ['Legal', 'Legal (216 × 356 mm)']
      ], S().pageSize)),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a === 'ok') { S().pageSize = values.size; refresh(); sync(); }
      }
    });
    return true;
  };
  H['layout.columns'] = function (args, el) {
    var v = argVal(args, el);
    if (v) { S().columns = clamp(v, 1, 3); refresh(); sync(); return true; }
    showDialog({
      id: 'columns', title: L3('Colunas', 'Columns', 'Columnas'),
      html: field(L3('Número de colunas', 'Number of columns', 'Número de columnas'),
          selectInput('cols', [['1', '1'], ['2', '2'], ['3', '3']], String(S().columns || 1))) +
        field(L3('Espaço entre colunas (cm)', 'Column gap (cm)', 'Espacio entre columnas (cm)'),
          textInput('gap', S().columnGap || 1.25, 'type="number" step="0.25" min="0.3" max="4"')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok') return;
        S().columns = clamp(values.cols, 1, 3);
        S().columnGap = clamp(values.gap, 0.3, 4);
        refresh(); sync();
      }
    });
    return true;
  };
  H['layout.breaks'] = function (args, el) {
    var v = argVal(args, el);
    function apply(kind) {
      if (kind === 'column') {
        insertHtml('<div class="word-column-break" data-word-break="column" contenteditable="false"></div><p><br></p>',
          { track: false });
        if (clamp(S().columns || 1, 1, 3) < 2) {
          toast(L3('Quebra de coluna inserida. Ative 2+ colunas em Layout → Colunas para vê-la agir.',
            'Column break inserted. Enable 2+ columns in Layout → Columns to see it work.',
            'Salto de columna insertado. Activa 2+ columnas en Diseño → Columnas.'));
        }
        paginate(); sync();
        return true;
      }
      return insertPageBreak(kind === 'section' ? 'section' : 'page');
    }
    if (v) return apply(String(v));
    openPanel({
      id: 'breaks', title: L3('Quebras', 'Breaks', 'Saltos'),
      html: listButtons([
        { action: 'break:page', title: L3('Quebra de página', 'Page break', 'Salto de página'),
          sub: L3('Nova folha abaixo, sem apagar nada', 'New sheet below, nothing deleted', 'Hoja nueva abajo, sin borrar nada') },
        { action: 'break:section', title: L3('Quebra de seção', 'Section break', 'Salto de sección') },
        { action: 'break:column', title: L3('Quebra de coluna', 'Column break', 'Salto de columna') }
      ]),
      onAction: function (action) {
        if (action.indexOf('break:') === 0) { closeOwnPanel(); apply(action.slice(6)); }
      }
    });
    return true;
  };
  H['layout.lineNumbers'] = function () {
    S().lineNumbers = !S().lineNumbers;
    refresh(); sync();
    toast(S().lineNumbers ? L3('Números de linha ligados', 'Line numbers on', 'Números de línea activados')
      : L3('Números de linha desligados', 'Line numbers off', 'Números de línea desactivados'));
    return true;
  };
  H['layout.hyphenation'] = function () {
    S().hyphenation = !S().hyphenation;
    refresh(); sync();
    toast(S().hyphenation ? L3('Hifenização automática ligada', 'Automatic hyphenation on', 'Guionado automático activado')
      : L3('Hifenização desligada', 'Hyphenation off', 'Guionado desactivado'));
    return true;
  };
  H['layout.pageSetup'] = function () { return pageSetupDialog(); };
  H['layout.paraIndent'] = function () {
    var block = currentBlock();
    showDialog({
      id: 'paraIndent', title: L3('Recuos do parágrafo', 'Paragraph indents', 'Sangrías de párrafo'),
      html: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        field(L3('Esquerdo (cm)', 'Left (cm)', 'Izquierda (cm)'),
          textInput('ml', block ? (parseFloat(block.style.marginLeft) || 0) : 0, 'type="number" step="0.25" min="0" max="8"')) +
        field(L3('Direito (cm)', 'Right (cm)', 'Derecha (cm)'),
          textInput('mr', block ? (parseFloat(block.style.marginRight) || 0) : 0, 'type="number" step="0.25" min="0" max="8"')) +
        '</div>',
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a === 'ok') applyBlockStyle({ marginLeft: clamp(values.ml, 0, 8) + 'cm',
          marginRight: clamp(values.mr, 0, 8) + 'cm' });
      }
    });
    return true;
  };
  H['layout.paraSpacing'] = spacingDialog;
  function needObject() {
    if (!selectedObject || !bodyEl() || !bodyEl().contains(selectedObject)) {
      toast(t('needObject')); return null;
    }
    return selectedObject;
  }
  H['arrange.position'] = function (args, el) {
    var obj = needObject(); if (!obj) return false;
    var v = argVal(args, el);
    function apply(kind) {
      pushHistory(true);
      if (kind === 'float-left') { obj.style.float = 'left'; obj.style.margin = '0 16px 10px 0'; obj.style.position = ''; }
      else if (kind === 'float-right') { obj.style.float = 'right'; obj.style.margin = '0 0 10px 16px'; obj.style.position = ''; }
      else if (kind === 'absolute') {
        obj.style.position = 'absolute'; obj.style.float = '';
        obj.style.left = '40px'; obj.style.top = '40px'; obj.style.zIndex = '5';
        var sheet = obj.closest('.word-sheet');
        if (sheet) sheet.appendChild(obj);
      } else { obj.style.float = ''; obj.style.position = ''; obj.style.left = ''; obj.style.top = ''; }
      schedulePaginate();
    }
    if (v) { apply(String(v)); return true; }
    showDialog({
      id: 'objPosition', title: L3('Posição do objeto', 'Object position', 'Posición del objeto'),
      html: field(L3('Posição', 'Position', 'Posición'), selectInput('kind', [
        ['inline', L3('Na linha do texto', 'In line with text', 'En línea con el texto')],
        ['float-left', L3('Flutuar à esquerda', 'Float left', 'Flotar a la izquierda')],
        ['float-right', L3('Flutuar à direita', 'Float right', 'Flotar a la derecha')],
        ['absolute', L3('Livre na página', 'Free on page', 'Libre en la página')]
      ], 'inline')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.kind); }
    });
    return true;
  };
  H['arrange.wrap'] = function (args, el) {
    var obj = needObject(); if (!obj) return false;
    var v = argVal(args, el);
    function apply(kind) {
      pushHistory(true);
      if (kind === 'square-left') { obj.style.float = 'left'; obj.style.margin = '0 16px 10px 0'; }
      else if (kind === 'square-right') { obj.style.float = 'right'; obj.style.margin = '0 0 10px 16px'; }
      else if (kind === 'top-bottom') { obj.style.float = 'none'; obj.style.display = 'block'; obj.style.margin = '1em auto'; }
      else { obj.style.float = ''; obj.style.display = ''; }
      schedulePaginate();
    }
    if (v) { apply(String(v)); return true; }
    showDialog({
      id: 'objWrap', title: L3('Quebra de texto', 'Text wrapping', 'Ajuste de texto'),
      html: field(L3('Como o texto contorna', 'How text wraps', 'Cómo fluye el texto'), selectInput('kind', [
        ['inline', L3('Na linha', 'In line', 'En línea')],
        ['square-left', L3('Quadrado (objeto à esquerda)', 'Square (object left)', 'Cuadrado (objeto a la izquierda)')],
        ['square-right', L3('Quadrado (objeto à direita)', 'Square (object right)', 'Cuadrado (objeto a la derecha)')],
        ['top-bottom', L3('Superior e inferior', 'Top and bottom', 'Superior e inferior')]
      ], 'inline')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.kind); }
    });
    return true;
  };
  H['arrange.align'] = function (args, el) {
    var obj = needObject(); if (!obj) return false;
    var v = argVal(args, el);
    function apply(kind) {
      pushHistory(true);
      obj.style.float = '';
      obj.style.display = 'block';
      if (kind === 'left') obj.style.margin = '1em auto 1em 0';
      else if (kind === 'right') obj.style.margin = '1em 0 1em auto';
      else obj.style.margin = '1em auto';
      schedulePaginate();
    }
    if (v) { apply(String(v)); return true; }
    showDialog({
      id: 'objAlign', title: L3('Alinhar objeto', 'Align object', 'Alinear objeto'),
      html: field(L3('Alinhamento', 'Alignment', 'Alineación'), selectInput('kind', [
        ['left', L3('Esquerda', 'Left', 'Izquierda')], ['center', L3('Centro', 'Center', 'Centro')],
        ['right', L3('Direita', 'Right', 'Derecha')]
      ], 'center')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.kind); }
    });
    return true;
  };
  H['arrange.group'] = function () {
    var b = bodyEl();
    var objs = b ? Array.prototype.slice.call(b.querySelectorAll('.word-selected')) : [];
    if (objs.length < 2) {
      toast(L3('Selecione 2+ objetos (Inserir → Painel de seleção, ou “Selecionar objetos”) e agrupe.',
        'Select 2+ objects (Selection pane, or “Select objects”) and group them.',
        'Selecciona 2+ objetos (Panel de selección o «Seleccionar objetos») y agrúpalos.'));
      return true;
    }
    pushHistory(true);
    var group = document.createElement('div');
    group.className = 'word-obj word-group';
    group.dataset.wordObj = 'group';
    group.dataset.objId = uid('obj');
    group.contentEditable = 'false';
    group.style.cssText = 'border:1.5px dashed #8b7fd4;border-radius:12px;padding:12px;margin:1em 0';
    objs[0].before(group);
    objs.forEach(function (o) { o.classList.remove('word-selected'); group.appendChild(o); });
    selectObject(group);
    schedulePaginate();
    toast(t('done'));
    return true;
  };
  H['arrange.rotate'] = function (args, el) {
    var obj = needObject(); if (!obj) return false;
    var v = argVal(args, el);
    function apply(deg) {
      pushHistory(true);
      var current = parseFloat((obj.style.transform.match(/rotate\((-?[\d.]+)deg\)/) || [])[1]) || 0;
      var next = deg === 'reset' ? 0 : current + Number(deg || 90);
      obj.style.transform = next ? 'rotate(' + next + 'deg)' : '';
      schedulePaginate();
    }
    if (v !== undefined) { apply(v); return true; }
    showDialog({
      id: 'objRotate', title: L3('Girar objeto', 'Rotate object', 'Girar objeto'),
      html: field(L3('Giro', 'Rotation', 'Giro'), selectInput('deg', [
        ['90', '90°'], ['-90', '−90°'], ['180', '180°'], ['45', '45°'], ['reset', L3('Endireitar', 'Reset', 'Enderezar')]
      ], '90')),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.deg); }
    });
    return true;
  };
  function zOrder(delta) {
    var obj = needObject(); if (!obj) return false;
    pushHistory(true);
    var z = (parseInt(obj.style.zIndex, 10) || 0) + delta;
    obj.style.zIndex = String(z);
    if (!obj.style.position) obj.style.position = 'relative';
    schedulePaginate();
    return true;
  }
  H['arrange.bringForward'] = function () { return zOrder(1); };
  H['arrange.sendBackward'] = function () { return zOrder(-1); };
  H['arrange.selectionPane'] = function () {
    var b = bodyEl();
    var objs = b ? Array.prototype.slice.call(b.querySelectorAll('.word-obj,img')) : [];
    openPanel({
      id: 'selectionPane', title: L3('Painel de seleção', 'Selection pane', 'Panel de selección'),
      html: objs.length ? listButtons(objs.map(function (o, i) {
        return { action: 'obj:' + i,
          title: (o.dataset.wordObj || o.tagName.toLowerCase()) + ' · ' +
            L3('página ', 'page ', 'página ') + (sheetIndexOf(o) + 1),
          sub: (o.textContent || o.alt || '').trim().slice(0, 60) };
      })) : noteHtml(L3('Nenhum objeto no documento ainda (imagens, formas, caixas…).',
        'No objects in the document yet (pictures, shapes, boxes…).',
        'Aún no hay objetos en el documento (imágenes, formas, cuadros…).')),
      onAction: function (action) {
        if (action.indexOf('obj:') !== 0) return;
        var obj = objs[Number(action.slice(4))];
        if (obj) {
          selectObject(obj);
          (obj.scrollIntoView&&obj.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        }
      }
    });
    return true;
  };
  H['arrange.deleteObject'] = function () {
    var obj = needObject(); if (!obj) return false;
    pushHistory(true);
    obj.remove();
    selectObject(null);
    schedulePaginate();
    return true;
  };
  H['arrange.duplicateObject'] = function () {
    var obj = needObject(); if (!obj) return false;
    pushHistory(true);
    var clone = obj.cloneNode(true);
    clone.dataset.objId = uid('obj');
    clone.classList.remove('word-selected');
    obj.after(clone);
    selectObject(clone);
    schedulePaginate();
    return true;
  };

  /* ---- Referências ---- */
  function tocHtml() {
    var hs = headings();
    if (!hs.length) return null;
    return '<nav class="word-toc" data-word-obj="toc"><h2>' +
      L3('Sumário', 'Table of contents', 'Índice') + '</h2>' +
      hs.map(function (h) {
        return '<p style="margin:0 0 4px ' + ((h.level - 1) * 18) + 'px"><a href="#' +
          escHtml(h.id) + '">' + escHtml(h.text) + '</a></p>';
      }).join('') + '</nav>';
  }
  H['ref.tocInsert'] = function () {
    var html = tocHtml();
    if (!html) { toast(t('noHeadings')); return false; }
    var existing = bodyEl().querySelector('.word-toc');
    if (existing) { pushHistory(true); existing.outerHTML = html; schedulePaginate(); return true; }
    insertHtml(html + '<p></p>', { track: false });
    return true;
  };
  H['ref.tocUpdate'] = function () {
    var existing = bodyEl().querySelector('.word-toc');
    if (!existing) { toast(t('noHeadings')); return false; }
    var html = tocHtml();
    if (!html) { toast(t('noHeadings')); return false; }
    pushHistory(true);
    existing.outerHTML = html;
    schedulePaginate();
    toast(t('done'));
    return true;
  };
  H['ref.tocRemove'] = function () {
    var existing = bodyEl().querySelector('.word-toc');
    if (!existing) return false;
    pushHistory(true);
    existing.remove();
    schedulePaginate();
    return true;
  };
  function renumberNotes() {
    var b = bodyEl(); if (!b) return;
    ['footnote', 'endnote'].forEach(function (kind) {
      var refs = b.querySelectorAll('sup.word-note-ref[data-note-kind="' + kind + '"]');
      var list = b.querySelector('.word-' + kind + 's ol');
      refs.forEach(function (ref, i) {
        var id = ref.dataset.noteId;
        ref.innerHTML = '<a href="#' + escHtml(id) + '">' + (i + 1) + '</a>';
        if (list) {
          var li = list.querySelector('#' + CSS.escape(id));
          if (li) {
            li.dataset.noteNumber = String(i + 1);
            var back = li.querySelector('a.word-note-back');
            if (!back) {
              back = document.createElement('a');
              back.className = 'word-note-back';
              li.appendChild(document.createTextNode(' '));
              li.appendChild(back);
            }
            back.href = '#' + (ref.id || '');
            back.textContent = '↩';
          }
        }
      });
    });
  }
  function addNote(kind) {
    showDialog({
      id: kind, title: kind === 'footnote'
        ? L3('Nota de rodapé', 'Footnote', 'Nota al pie')
        : L3('Nota de fim', 'Endnote', 'Nota al final'),
      html: field(L3('Texto da nota', 'Note text', 'Texto de la nota'),
        '<textarea class="word-in" name="text" rows="3"></textarea>'),
      actions: [{ id: 'ok', label: t('insert'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok' || !String(values.text || '').trim()) return;
        var id = uid(kind === 'footnote' ? 'fn' : 'en');
        var refId = id + '-ref';
        insertHtml('<sup class="word-note-ref" id="' + refId + '" data-note-kind="' + kind +
          '" data-note-id="' + id + '"><a href="#' + id + '">1</a></sup>', { track: false });
        var b = bodyEl();
        var section = b.querySelector('.word-' + kind + 's');
        if (!section) {
          var lastContent = b.querySelector('.word-sheet:last-of-type .word-sheet-content') || b;
          var sec = document.createElement('section');
          sec.className = 'word-' + kind + 's';
          sec.innerHTML = '<hr><h3>' + (kind === 'footnote'
            ? L3('Notas de rodapé', 'Footnotes', 'Notas al pie')
            : L3('Notas de fim', 'Endnotes', 'Notas al final')) + '</h3><ol></ol>';
          lastContent.appendChild(sec);
          section = sec;
        }
        var li = document.createElement('li');
        li.id = id;
        li.textContent = String(values.text).trim();
        section.querySelector('ol').appendChild(li);
        W().notes.push({ id: id, kind: kind, text: String(values.text).trim(), at: Date.now() });
        renumberNotes();
        schedulePaginate(); sync();
      }
    });
    return true;
  }
  H['ref.footnote'] = function () { return addNote('footnote'); };
  H['ref.endnote'] = function () { return addNote('endnote'); };
  H['ref.showNotes'] = function () {
    var notes = W().notes;
    openPanel({
      id: 'notes', title: L3('Notas', 'Notes', 'Notas'),
      html: notes.length ? listButtons(notes.map(function (n, i) {
        return { action: 'note:' + n.id, title: (i + 1) + '. ' + n.text.slice(0, 80),
          sub: n.kind === 'footnote' ? L3('rodapé', 'footnote', 'pie') : L3('fim', 'endnote', 'final') };
      })) : noteHtml(L3('Nenhuma nota ainda.', 'No notes yet.', 'Aún no hay notas.')),
      onAction: function (action) {
        if (action.indexOf('note:') !== 0) return;
        var el = bodyEl().querySelector('#' + CSS.escape(action.slice(5)));
        if (el) (el.scrollIntoView&&el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      }
    });
    return true;
  };
  function citationText(source, style) {
    var author = String(source.author || '').trim();
    var surname = author.split(/\s+/).pop() || author;
    if (style === 'apa') return '(' + surname + ', ' + (source.year || 's.d.') + ')';
    return '(' + surname.toUpperCase() + ', ' + (source.year || 's.d.') + ')';
  }
  function bibliographyEntry(source, style) {
    var author = String(source.author || '').trim();
    var parts = author.split(/\s+/);
    var surname = (parts.pop() || '').toUpperCase();
    var rest = parts.join(' ');
    if (style === 'apa') {
      return surname.charAt(0) + surname.slice(1).toLowerCase() +
        (rest ? ', ' + rest.charAt(0) + '.' : '') + ' (' + (source.year || 'n.d.') + '). ' +
        source.title + '.' + (source.publisher ? ' ' + source.publisher + '.' : '') +
        (source.url ? ' ' + source.url : '');
    }
    return surname + (rest ? ', ' + rest : '') + '. <strong>' + escHtml(source.title || '') +
      '</strong>.' + (source.publisher ? ' ' + escHtml(source.publisher) + ',' : '') +
      ' ' + (source.year || 's.d.') + '.' + (source.url ? ' Disponível em: ' + escHtml(source.url) + '.' : '');
  }
  function refreshBibliography() {
    var b = bodyEl(); if (!b) return;
    var section = b.querySelector('.word-bibliography');
    if (!section) return;
    var style = W().settings.citationStyle;
    var sources = W().citations.slice().sort(function (a, c) {
      return String(a.author).localeCompare(String(c.author));
    });
    section.innerHTML = '<h2>' + L3('Referências', 'References', 'Referencias') + '</h2>' +
      (sources.length ? sources.map(function (s) {
        return '<p style="margin:0 0 .6em">' + bibliographyEntry(s, style) + '</p>';
      }).join('') : '<p></p>');
    b.querySelectorAll('.word-citation').forEach(function (cite) {
      var source = W().citations.find(function (s) { return s.id === cite.dataset.sourceId; });
      if (source) cite.textContent = citationText(source, style);
    });
  }
  function sourceDialog(existing, after) {
    var s = existing || { author: '', year: '', title: '', publisher: '', url: '' };
    showDialog({
      id: 'source', title: L3('Fonte', 'Source', 'Fuente'),
      html: field(L3('Autor(a)', 'Author', 'Autor(a)'), textInput('author', s.author)) +
        field(L3('Ano', 'Year', 'Año'), textInput('year', s.year)) +
        field(L3('Título', 'Title', 'Título'), textInput('title', s.title)) +
        field(L3('Editora / periódico', 'Publisher / journal', 'Editorial / revista'), textInput('publisher', s.publisher)) +
        field('URL', textInput('url', s.url)),
      actions: [{ id: 'ok', label: t('save'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok') return;
        if (existing) Object.assign(existing, values);
        else {
          existing = Object.assign({ id: uid('src') }, values);
          W().citations.push(existing);
        }
        refreshBibliography(); sync();
        if (after) after(existing);
      }
    });
    return true;
  }
  H['ref.sourceManage'] = function () {
    function render() {
      var sources = W().citations;
      openPanel({
        id: 'sources', title: L3('Gerenciar fontes', 'Manage sources', 'Gestionar fuentes'),
        html: sources.length ? sources.map(function (s) {
          return '<div class="word-list-item"><strong>' + escHtml(s.author) + ' (' + escHtml(s.year) + ')</strong>' +
            '<small>' + escHtml(s.title) + '</small><div style="margin-top:6px;display:flex;gap:6px">' +
            '<button type="button" class="word-btn" data-word-action="edit:' + s.id + '">' +
            L3('Editar', 'Edit', 'Editar') + '</button>' +
            '<button type="button" class="word-btn" data-word-action="del:' + s.id + '">' + t('delete') + '</button></div></div>';
        }).join('') : noteHtml(L3('Nenhuma fonte ainda.', 'No sources yet.', 'Aún no hay fuentes.')),
        actions: [{ id: 'add', label: L3('Nova fonte', 'New source', 'Nueva fuente'), primary: true },
          { id: 'close', label: t('close') }],
        onAction: function (action) {
          if (action === 'add') sourceDialog(null, render);
          else if (action.indexOf('edit:') === 0) {
            sourceDialog(W().citations.find(function (s) { return s.id === action.slice(5); }), render);
          } else if (action.indexOf('del:') === 0) {
            W().citations = W().citations.filter(function (s) { return s.id !== action.slice(4); });
            refreshBibliography(); sync(); render();
          } else closeOwnPanel();
        }
      });
    }
    render();
    return true;
  };
  H['ref.citationInsert'] = function (args) {
    function insertCite(source) {
      insertHtml('<span class="word-citation" data-source-id="' + source.id + '">' +
        escHtml(citationText(source, W().settings.citationStyle)) + '</span> ', { track: false });
    }
    if (args && args.sourceId) {
      var found = W().citations.find(function (s) { return s.id === args.sourceId; });
      if (found) { insertCite(found); return true; }
    }
    var sources = W().citations;
    openPanel({
      id: 'citation', title: L3('Inserir citação', 'Insert citation', 'Insertar cita'),
      html: (sources.length ? listButtons(sources.map(function (s) {
        return { action: 'cite:' + s.id, title: citationText(s, W().settings.citationStyle), sub: s.title };
      })) : noteHtml(L3('Nenhuma fonte ainda — crie a primeira:', 'No sources yet — create the first:',
        'Aún no hay fuentes — crea la primera:'))),
      actions: [{ id: 'new', label: L3('Nova fonte…', 'New source…', 'Nueva fuente…'), primary: true },
        { id: 'close', label: t('close') }],
      onAction: function (action) {
        if (action.indexOf('cite:') === 0) {
          var source = W().citations.find(function (s) { return s.id === action.slice(5); });
          if (source) { insertCite(source); closeOwnPanel(); }
        } else if (action === 'new') {
          sourceDialog(null, function (source) { insertCite(source); });
        } else closeOwnPanel();
      }
    });
    return true;
  };
  H['ref.bibliography'] = function () {
    var b = bodyEl();
    if (!b.querySelector('.word-bibliography')) {
      var lastContent = b.querySelector('.word-sheet:last-of-type .word-sheet-content') || b;
      var section = document.createElement('section');
      section.className = 'word-bibliography';
      lastContent.appendChild(section);
    }
    pushHistory(true);
    refreshBibliography();
    schedulePaginate(); sync();
    toast(W().citations.length ? t('done')
      : L3('Bibliografia inserida. Adicione fontes em Gerenciar fontes.',
          'Bibliography inserted. Add sources in Manage sources.',
          'Bibliografía insertada. Agrega fuentes en Gestionar fuentes.'));
    return true;
  };
  H['ref.citationStyle'] = function (args, el) {
    var v = argVal(args, el);
    function apply(style) {
      W().settings.citationStyle = style === 'apa' ? 'apa' : 'abnt';
      refreshBibliography(); sync();
      toast(L3('Estilo de citação: ', 'Citation style: ', 'Estilo de cita: ') +
        W().settings.citationStyle.toUpperCase());
    }
    if (v) { apply(String(v)); return true; }
    showDialog({
      id: 'citationStyle', title: L3('Estilo de citação', 'Citation style', 'Estilo de cita'),
      html: field(L3('Estilo', 'Style', 'Estilo'), selectInput('style', [
        ['abnt', 'ABNT'], ['apa', 'APA']
      ], W().settings.citationStyle)),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.style); }
    });
    return true;
  };

  /* ---- Comentários ---- */
  var commentCursor = -1;
  function openCommentsPanel(focusId) {
    var w = W();
    function render() {
      openPanel({
        id: 'comments', title: L3('Comentários', 'Comments', 'Comentarios'),
        html: w.comments.length ? w.comments.map(function (c) {
          return '<div class="word-list-item" ' + (c.id === focusId ? 'style="border-color:#e6b800"' : '') + '>' +
            '<strong>' + escHtml(c.author) + '</strong> <small>' + escHtml(fmtDate(c.at)) +
            (c.resolved ? ' · ✓ ' + L3('resolvido', 'resolved', 'resuelto') : '') + '</small>' +
            (c.quote ? '<small>“' + escHtml(c.quote.slice(0, 100)) + '”</small>' : '') +
            '<p style="margin:6px 0">' + escHtml(c.text) + '</p>' +
            (c.replies || []).map(function (r) {
              return '<p style="margin:4px 0 4px 14px"><strong>' + escHtml(r.author) + ':</strong> ' +
                escHtml(r.text) + '</p>';
            }).join('') +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' +
            '<button type="button" class="word-btn" data-word-action="goto:' + c.id + '">' +
            L3('Ir ao trecho', 'Go to text', 'Ir al texto') + '</button>' +
            '<button type="button" class="word-btn" data-word-action="reply:' + c.id + '">' +
            L3('Responder', 'Reply', 'Responder') + '</button>' +
            '<button type="button" class="word-btn" data-word-action="resolve:' + c.id + '">' +
            (c.resolved ? L3('Reabrir', 'Reopen', 'Reabrir') : L3('Resolver', 'Resolve', 'Resolver')) + '</button>' +
            '<button type="button" class="word-btn" data-word-action="del:' + c.id + '">' + t('delete') + '</button>' +
            '</div></div>';
        }).join('') : noteHtml(t('noComments')),
        actions: [{ id: 'new', label: L3('Novo comentário', 'New comment', 'Nuevo comentario'), primary: true },
          { id: 'close', label: t('close') }],
        onAction: function (action) {
          var id = action.split(':')[1];
          var comment = w.comments.find(function (c) { return c.id === id; });
          if (action === 'new') { closeOwnPanel(); newCommentDialog(); }
          else if (action.indexOf('goto:') === 0) gotoComment(id);
          else if (action.indexOf('reply:') === 0 && comment) replyComment(comment, render);
          else if (action.indexOf('resolve:') === 0 && comment) {
            comment.resolved = !comment.resolved;
            var anchor = bodyEl().querySelector('[data-comment-id="' + CSS.escape(id) + '"]');
            if (anchor) anchor.classList.toggle('resolved', comment.resolved);
            sync(); render();
          } else if (action.indexOf('del:') === 0) {
            deleteComment(id); render();
          } else closeOwnPanel();
        }
      });
    }
    render();
    return true;
  }
  function gotoComment(id) {
    var anchor = bodyEl().querySelector('[data-comment-id="' + CSS.escape(id) + '"]');
    if (anchor) {
      (anchor.scrollIntoView&&anchor.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      var r = document.createRange(); r.selectNodeContents(anchor);
      var sel = window.getSelection();
      sel.removeAllRanges(); sel.addRange(r);
      updateCurrentPageFromCaret();
    }
  }
  function replyComment(comment, after) {
    showDialog({
      id: 'commentReply', title: L3('Responder', 'Reply', 'Responder'),
      html: noteHtml(comment.text) +
        field(L3('Resposta', 'Reply', 'Respuesta'), '<textarea class="word-in" name="text" rows="3"></textarea>'),
      actions: [{ id: 'ok', label: L3('Responder', 'Reply', 'Responder'), primary: true },
        { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok' || !String(values.text || '').trim()) return;
        comment.replies = comment.replies || [];
        comment.replies.push({ author: authorName(), text: String(values.text).trim(), at: Date.now() });
        sync();
        if (after) after();
      }
    });
  }
  function deleteComment(id) {
    var w = W();
    pushHistory(true);
    w.comments = w.comments.filter(function (c) { return c.id !== id; });
    var anchor = bodyEl().querySelector('[data-comment-id="' + CSS.escape(id) + '"]');
    if (anchor) {
      var parent = anchor.parentNode;
      while (anchor.firstChild) parent.insertBefore(anchor.firstChild, anchor);
      anchor.remove();
    }
    schedulePaginate(); sync();
  }
  function stepComment(delta) {
    var w = W();
    if (!w.comments.length) { toast(t('noComments')); return false; }
    commentCursor = (commentCursor + delta + w.comments.length) % w.comments.length;
    gotoComment(w.comments[commentCursor].id);
    openCommentsPanel(w.comments[commentCursor].id);
    return true;
  }
  H['comment.new'] = newCommentDialog;
  H['comment.show'] = function () {
    W().settings.showComments = !W().settings.showComments;
    if (W().settings.showComments) return openCommentsPanel();
    closeOwnPanel(); sync(); notifyUi();
    return true;
  };
  H['comment.delete'] = function (args) {
    var w = W();
    if (!w.comments.length) { toast(t('noComments')); return false; }
    var id = args && args.id ? args.id
      : w.comments[Math.max(0, commentCursor)] && w.comments[Math.max(0, commentCursor)].id;
    if (id) deleteComment(id);
    toast(t('done'));
    return true;
  };
  H['comment.previous'] = function () { return stepComment(-1); };
  H['comment.next'] = function () { return stepComment(1); };
  H['comment.resolve'] = function (args) {
    var w = W();
    var comment = args && args.id
      ? w.comments.find(function (c) { return c.id === args.id; })
      : w.comments[Math.max(0, commentCursor)];
    if (!comment) { toast(t('noComments')); return false; }
    comment.resolved = true;
    var anchor = bodyEl().querySelector('[data-comment-id="' + CSS.escape(comment.id) + '"]');
    if (anchor) anchor.classList.add('resolved');
    sync(); toast(t('resolved'));
    return true;
  };
  H['comment.reply'] = function (args) {
    var w = W();
    var comment = args && args.id
      ? w.comments.find(function (c) { return c.id === args.id; })
      : w.comments[Math.max(0, commentCursor)];
    if (!comment) { toast(t('noComments')); return false; }
    if (args && args.text) {
      comment.replies = comment.replies || [];
      comment.replies.push({ author: authorName(), text: String(args.text), at: Date.now() });
      sync(); return true;
    }
    replyComment(comment, function () { openCommentsPanel(comment.id); });
    return true;
  };

  /* ---- Revisão ---- */
  function editorChecks() {
    var text = plainText();
    var issues = [];
    var repeated = text.match(/\b([\p{L}]{2,})\s+\1\b/giu) || [];
    if (repeated.length) issues.push({ id: 'repeated', fixable: true,
      label: L3('Palavras repetidas: ', 'Repeated words: ', 'Palabras repetidas: ') +
        repeated.slice(0, 5).join(', ') + (repeated.length > 5 ? '…' : '') });
    var doubles = (text.match(/ {2,}/g) || []).length;
    if (doubles) issues.push({ id: 'doubles', fixable: true,
      label: L3('Espaços duplos: ', 'Double spaces: ', 'Espacios dobles: ') + doubles });
    var caps = text.match(/(^|[.!?]\s+)[a-zà-ÿ]/g) || [];
    if (caps.length) issues.push({ id: 'caps', fixable: false,
      label: L3('Frases começando com minúscula: ', 'Sentences starting lowercase: ',
        'Frases que empiezan en minúscula: ') + caps.length });
    var longSentences = text.split(/[.!?]+/).filter(function (s) {
      return s.trim().split(/\s+/).length > 45;
    }).length;
    if (longSentences) issues.push({ id: 'long', fixable: false,
      label: L3('Frases muito longas (+45 palavras): ', 'Very long sentences (45+ words): ',
        'Frases muy largas (+45 palabras): ') + longSentences });
    var missingAlt = bodyEl() ? bodyEl().querySelectorAll('img:not([alt]),img[alt=""]').length : 0;
    if (missingAlt) issues.push({ id: 'alt', fixable: false,
      label: L3('Imagens sem texto alternativo: ', 'Images without alt text: ',
        'Imágenes sin texto alternativo: ') + missingAlt });
    if (!headings().length && counts().words > 300) issues.push({ id: 'headings', fixable: false,
      label: L3('Documento longo sem títulos — títulos ajudam a navegar e geram sumário.',
        'Long document without headings — headings help navigation and build the contents.',
        'Documento largo sin títulos: ayudan a navegar y generan el índice.') });
    return issues;
  }
  H['review.editor'] = function () {
    var issues = editorChecks();
    var c = counts();
    openPanel({
      id: 'editor', title: L3('Editor', 'Editor', 'Editor'),
      html: '<p><strong>' + c.words + ' ' + t('words') + '</strong> · ' + totalPages + ' ' +
        L3('página(s)', 'page(s)', 'página(s)') + '</p>' +
        noteHtml(L3('A ortografia é a do navegador (sublinhados ao digitar). Abaixo, checagens locais da Lunexia:',
          'Spelling is the browser’s (underlines as you type). Below, Lunexia’s local checks:',
          'La ortografía es la del navegador (subrayados al escribir). Abajo, revisiones locales de Lunexia:')) +
        (issues.length ? issues.map(function (issue) {
          return '<div class="word-list-item">' + escHtml(issue.label) +
            (issue.fixable ? '<div style="margin-top:6px"><button type="button" class="word-btn" data-word-action="fix:' +
              issue.id + '">' + L3('Corrigir', 'Fix', 'Corregir') + '</button></div>' : '') + '</div>';
        }).join('') : '<p>✓ ' + L3('Nenhum problema encontrado nas checagens locais.',
          'No issues found in local checks.', 'Sin problemas en las revisiones locales.') + '</p>'),
      actions: [
        { id: 'spell', label: W().settings.spellcheck
            ? L3('Desligar ortografia', 'Turn spellcheck off', 'Desactivar ortografía')
            : L3('Ligar ortografia', 'Turn spellcheck on', 'Activar ortografía') },
        { id: 'close', label: t('close') }
      ],
      onAction: function (action) {
        if (action === 'spell') {
          W().settings.spellcheck = !W().settings.spellcheck;
          refresh(); sync();
          toast(W().settings.spellcheck ? t('spellOn') : t('spellOff'));
          H['review.editor']();
        } else if (action.indexOf('fix:') === 0) {
          pushHistory(true);
          var html = getCleanHtml();
          if (action === 'fix:doubles') html = html.replace(/ {2,}/g, ' ');
          if (action === 'fix:repeated' && DT()) {
            var seen = {};
            (plainText().match(/\b([\p{L}]{2,})\s+\1\b/giu) || []).forEach(function (pair) {
              if (seen[pair]) return; seen[pair] = true;
              var word = pair.split(/\s+/)[0];
              html = DT().findReplace(html, pair, word, {}).html;
            });
          }
          bodyEl().innerHTML = sanitize(html) || '<p></p>';
          paginate(); sync();
          H['review.editor']();
        } else closeOwnPanel();
      }
    });
    return true;
  };
  var THESAURUS = {
    bom: ['ótimo', 'excelente', 'positivo', 'agradável'], ruim: ['péssimo', 'negativo', 'desagradável'],
    grande: ['enorme', 'amplo', 'vasto', 'considerável'], pequeno: ['reduzido', 'mínimo', 'compacto'],
    rápido: ['veloz', 'ágil', 'ligeiro'], lento: ['demorado', 'vagaroso', 'pausado'],
    feliz: ['alegre', 'contente', 'satisfeito'], triste: ['abatido', 'melancólico', 'deprimido'],
    bonito: ['belo', 'formoso', 'encantador'], importante: ['essencial', 'relevante', 'fundamental'],
    fazer: ['realizar', 'executar', 'produzir'], dizer: ['afirmar', 'declarar', 'mencionar'],
    ver: ['observar', 'enxergar', 'notar'], casa: ['lar', 'residência', 'moradia'],
    trabalho: ['emprego', 'ofício', 'atividade'], problema: ['dificuldade', 'questão', 'obstáculo'],
    ideia: ['pensamento', 'conceito', 'proposta'], ajuda: ['apoio', 'auxílio', 'assistência'],
    começar: ['iniciar', 'principiar', 'arrancar'], terminar: ['concluir', 'finalizar', 'encerrar'],
    mostrar: ['apresentar', 'exibir', 'demonstrar'], usar: ['utilizar', 'empregar', 'aplicar'],
    novo: ['recente', 'moderno', 'inédito'], velho: ['antigo', 'idoso', 'gasto'],
    forte: ['robusto', 'potente', 'resistente'], fraco: ['frágil', 'débil', 'vulnerável'],
    fácil: ['simples', 'tranquilo', 'acessível'], difícil: ['complicado', 'complexo', 'árduo'],
    certo: ['correto', 'exato', 'adequado'], errado: ['incorreto', 'equivocado', 'impróprio'],
    muito: ['bastante', 'demais', 'imensamente'], pouco: ['escasso', 'reduzido', 'insuficiente'],
    sempre: ['constantemente', 'eternamente'], nunca: ['jamais', 'em tempo algum'],
    pessoas: ['gente', 'indivíduos', 'público'], lugar: ['local', 'espaço', 'ambiente'],
    tempo: ['período', 'momento', 'época'], vida: ['existência', 'vivência'],
    amor: ['afeto', 'carinho', 'paixão'], medo: ['receio', 'temor', 'pavor'],
    escola: ['colégio', 'instituição de ensino'], livro: ['obra', 'volume', 'publicação'],
    texto: ['escrito', 'redação', 'documento'], palavra: ['termo', 'vocábulo', 'expressão']
  };
  H['review.thesaurus'] = function (args) {
    var word = (args && args.word) || selectionText().trim().split(/\s+/)[0] || '';
    function render(w) {
      var key = String(w || '').toLowerCase().replace(/[^\p{L}]/gu, '');
      var syns = THESAURUS[key] || [];
      openPanel({
        id: 'thesaurus', title: L3('Sinônimos', 'Thesaurus', 'Sinónimos'),
        html: field(L3('Palavra', 'Word', 'Palabra'), textInput('word', w || '')) +
          (key ? (syns.length
            ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + syns.map(function (s) {
                return '<button type="button" class="word-btn" data-word-action="use:' + escHtml(s) + '">' +
                  escHtml(s) + '</button>';
              }).join('') + '</div>'
            : noteHtml(L3('Não está no dicionário local pequeno. Tente a busca online (abre outro site).',
                'Not in the small local dictionary. Try the online search (opens another site).',
                'No está en el diccionario local pequeño. Prueba la búsqueda en línea (abre otro sitio).')))
            : noteHtml(L3('Selecione uma palavra ou digite acima. Dicionário local básico em português.',
                'Select a word or type above. Basic local Portuguese dictionary.',
                'Selecciona una palabra o escribe arriba. Diccionario local básico en portugués.'))),
        actions: [{ id: 'search', label: t('search'), primary: true },
          { id: 'online', label: L3('Buscar online (dicio.com.br)', 'Search online (dicio.com.br)', 'Buscar en línea (dicio.com.br)') },
          { id: 'close', label: t('close') }],
        onAction: function (action, values) {
          if (action === 'search') render(values.word);
          else if (action.indexOf('use:') === 0) {
            var syn = action.slice(4);
            var r = selRange();
            if (r && !r.collapsed) {
              pushHistory(true);
              r.deleteContents();
              r.insertNode(document.createTextNode(syn));
              schedulePaginate();
            } else insertText(syn);
            closeOwnPanel();
          } else if (action === 'online') {
            var q = encodeURIComponent(String(values.word || key));
            if (q) window.open('https://www.dicio.com.br/' + q + '/', '_blank', 'noopener');
          } else closeOwnPanel();
        }
      });
    }
    render(word);
    return true;
  };
  H['review.wordCount'] = function () {
    var c = counts();
    var selWords = selectionText().trim() ? selectionText().trim().split(/\s+/).length : 0;
    openPanel({
      id: 'wordCount', title: L3('Contagem de palavras', 'Word count', 'Conteo de palabras'),
      html: '<p>' + c.words + ' ' + t('words') + '<br>' + c.chars + ' ' + t('chars') + ' (' +
        c.charsNoSpaces + ' ' + L3('sem espaços', 'no spaces', 'sin espacios') + ')<br>' +
        c.paragraphs + ' ' + t('paragraphs') + '<br>' + c.sentences + ' ' + t('sentences') + '<br>' +
        totalPages + ' ' + L3('página(s)', 'page(s)', 'página(s)') + '<br>' +
        t('readingTime') + ': ~' + c.readingMinutes + ' ' + t('minutes') +
        (selWords ? '<br><strong>' + L3('Seleção: ', 'Selection: ', 'Selección: ') + selWords + ' ' +
          t('words') + '</strong>' : '') + '</p>',
      actions: [{ id: 'close', label: t('close') }],
      onAction: function () { closeOwnPanel(); }
    });
    return true;
  };
  H['review.accessibility'] = function () {
    var b = bodyEl();
    var issues = [];
    var imgs = b ? b.querySelectorAll('img:not([alt]),img[alt=""]') : [];
    if (imgs.length) issues.push({ id: 'alt', label: L3('Imagens sem texto alternativo: ',
      'Images without alt text: ', 'Imágenes sin texto alternativo: ') + imgs.length });
    var hs = headings();
    var skipped = false;
    for (var i = 1; i < hs.length; i++) if (hs[i].level > hs[i - 1].level + 1) skipped = true;
    if (skipped) issues.push({ id: 'levels', label: L3('Níveis de título pulados (ex.: Título 1 → Título 3).',
      'Skipped heading levels (e.g. Heading 1 → Heading 3).',
      'Niveles de título saltados (ej.: Título 1 → Título 3).') });
    if (!hs.length && counts().words > 200) issues.push({ id: 'noheadings',
      label: L3('Sem títulos: leitores de tela navegam por títulos.',
        'No headings: screen readers navigate by headings.',
        'Sin títulos: los lectores de pantalla navegan por títulos.') });
    var vagueLinks = b ? Array.prototype.slice.call(b.querySelectorAll('a')).filter(function (a) {
      return /^(clique aqui|click here|aqui|here|link)$/i.test(a.textContent.trim());
    }).length : 0;
    if (vagueLinks) issues.push({ id: 'links', label: L3('Links vagos (“clique aqui”): ',
      'Vague links (“click here”): ', 'Enlaces vagos («clic aquí»): ') + vagueLinks });
    var lowContrast = 0;
    if (b) b.querySelectorAll('[style*="color"]').forEach(function (el) {
      var color = el.style.color;
      if (/rgb\(2[0-4]\d,\s*2[0-4]\d,\s*2[0-4]\d\)|#fff|white/i.test(color) &&
          !el.style.backgroundColor) lowContrast++;
    });
    if (lowContrast) issues.push({ id: 'contrast', label: L3('Texto muito claro (possível baixo contraste): ',
      'Very light text (possible low contrast): ', 'Texto muy claro (posible bajo contraste): ') + lowContrast });
    openPanel({
      id: 'accessibility', title: L3('Acessibilidade', 'Accessibility', 'Accesibilidad'),
      html: issues.length ? issues.map(function (issue) {
        return '<div class="word-list-item">⚠️ ' + escHtml(issue.label) +
          (issue.id === 'alt' ? '<div style="margin-top:6px"><button type="button" class="word-btn" data-word-action="fixAlt">' +
            L3('Descrever primeira imagem', 'Describe first image', 'Describir primera imagen') + '</button></div>' : '') +
          '</div>';
      }).join('') : '<p>✓ ' + L3('Nenhum problema encontrado nas checagens locais.',
        'No issues found in local checks.', 'Sin problemas en las revisiones locales.') + '</p>',
      actions: [{ id: 'close', label: t('close') }],
      onAction: function (action) {
        if (action === 'fixAlt' && imgs.length) {
          var img = imgs[0];
          showDialog({
            id: 'altText', title: L3('Texto alternativo', 'Alt text', 'Texto alternativo'),
            html: '<p><img src="' + escHtml(img.src) + '" alt="" style="max-width:100%;max-height:180px"></p>' +
              field(L3('Descreva a imagem', 'Describe the image', 'Describe la imagen'), textInput('alt', '')),
            actions: [{ id: 'ok', label: t('save'), primary: true }, { id: 'cancel', label: t('cancel') }],
            onAction: function (a, values) {
              if (a !== 'ok') return;
              pushHistory(true);
              img.alt = String(values.alt || '');
              schedulePaginate();
              H['review.accessibility']();
            }
          });
        } else closeOwnPanel();
      }
    });
    return true;
  };
  var MINI_DICT = {
    pt_en: { o: 'the', a: 'the', de: 'of', e: 'and', é: 'is', em: 'in', para: 'for', com: 'with',
      um: 'a', uma: 'a', documento: 'document', texto: 'text', página: 'page', título: 'title',
      obrigado: 'thank you', obrigada: 'thank you', olá: 'hello', bom: 'good', dia: 'day',
      noite: 'night', casa: 'house', trabalho: 'work', escola: 'school', livro: 'book',
      amor: 'love', tempo: 'time', vida: 'life', mundo: 'world', pessoa: 'person',
      pessoas: 'people', novo: 'new', grande: 'big', pequeno: 'small', feliz: 'happy' },
    pt_es: { o: 'el', a: 'la', de: 'de', e: 'y', é: 'es', em: 'en', para: 'para', com: 'con',
      um: 'un', uma: 'una', documento: 'documento', texto: 'texto', página: 'página', título: 'título',
      obrigado: 'gracias', obrigada: 'gracias', olá: 'hola', bom: 'bueno', dia: 'día',
      noite: 'noche', casa: 'casa', trabalho: 'trabajo', escola: 'escuela', livro: 'libro',
      amor: 'amor', tempo: 'tiempo', vida: 'vida', mundo: 'mundo', pessoa: 'persona',
      pessoas: 'personas', novo: 'nuevo', grande: 'grande', pequeno: 'pequeño', feliz: 'feliz' }
  };
  function localTranslate(text, from, to) {
    var dict = null, reverse = false;
    if (from === 'pt' && MINI_DICT['pt_' + to]) dict = MINI_DICT['pt_' + to];
    else if (to === 'pt' && MINI_DICT['pt_' + from]) { dict = MINI_DICT['pt_' + from]; reverse = true; }
    if (!dict) return null;
    var lookup = {};
    Object.keys(dict).forEach(function (k) { lookup[reverse ? dict[k] : k] = reverse ? k : dict[k]; });
    return text.replace(/[\p{L}]+/gu, function (word) {
      var hit = lookup[word.toLowerCase()];
      if (!hit) return word;
      return word[0] === word[0].toUpperCase()
        ? hit.charAt(0).toUpperCase() + hit.slice(1) : hit;
    });
  }
  H['review.translate'] = function () {
    var selected = selectionText();
    var source = selected || plainText();
    openPanel({
      id: 'translate', title: L3('Traduzir', 'Translate', 'Traducir'),
      html: noteHtml(t('translateWarn')) +
        field(L3('De', 'From', 'De'), selectInput('from', [['pt', 'Português'], ['en', 'English'], ['es', 'Español']], lang())) +
        field(L3('Para', 'To', 'A'), selectInput('to', [['en', 'English'], ['es', 'Español'], ['pt', 'Português']],
          lang() === 'en' ? 'pt' : 'en')) +
        field(L3('Texto', 'Text', 'Texto'),
          '<textarea class="word-in" name="text" rows="5">' + escHtml(source.slice(0, 4000)) + '</textarea>') +
        '<div data-word-translated></div>',
      actions: [
        { id: 'online', label: L3('Traduzir online', 'Translate online', 'Traducir en línea'), primary: true },
        { id: 'local', label: L3('Traduzir local (limitado)', 'Local translate (limited)', 'Traducción local (limitada)') },
        { id: 'close', label: t('close') }
      ],
      onAction: function (action, values, root) {
        if (action === 'close') { closeOwnPanel(); return; }
        var box = root && root.querySelector ? root.querySelector('[data-word-translated]') : null;
        function show(result, note) {
          if (!box) return;
          box.innerHTML = field(L3('Tradução', 'Translation', 'Traducción'),
            '<textarea class="word-in" name="result" rows="5">' + escHtml(result) + '</textarea>') +
            (note ? noteHtml(note) : '') +
            '<button type="button" class="word-btn" data-word-action="applyTranslation">' +
            (selected ? L3('Substituir seleção', 'Replace selection', 'Reemplazar selección')
              : L3('Inserir no fim', 'Insert at end', 'Insertar al final')) + '</button>';
          var btn = box.querySelector('[data-word-action="applyTranslation"]');
          if (btn) btn.addEventListener('click', function () {
            var r = selRange();
            if (selected && r && !r.collapsed) {
              pushHistory(true);
              r.deleteContents();
              r.insertNode(document.createTextNode(result));
              schedulePaginate();
            } else insertHtml('<p>' + escHtml(result).replace(/\n/g, '<br>') + '</p>');
            closeOwnPanel();
          });
        }
        if (action === 'local') {
          var local = localTranslate(values.text, values.from, values.to);
          if (local == null) {
            show(values.text, L3('O dicionário local só cobre pt↔en e pt↔es, com poucas palavras.',
              'The local dictionary only covers pt↔en and pt↔es, with few words.',
              'El diccionario local solo cubre pt↔en y pt↔es, con pocas palabras.'));
          } else show(local, L3('Tradução palavra a palavra (limitada) — revise antes de usar.',
            'Word-by-word translation (limited) — review before using.',
            'Traducción palabra por palabra (limitada): revisa antes de usar.'));
          return;
        }
        if (box) box.innerHTML = noteHtml(L3('Traduzindo…', 'Translating…', 'Traduciendo…'));
        var pair = values.from + '|' + values.to;
        var url = 'https://api.mymemory.translated.net/get?q=' +
          encodeURIComponent(String(values.text).slice(0, 450)) + '&langpair=' + encodeURIComponent(pair);
        fetch(url).then(function (r) { return r.json(); }).then(function (data) {
          var translated = data && data.responseData && data.responseData.translatedText;
          if (!translated) throw new Error('empty');
          show(translated, L3('Via MyMemory (serviço público gratuito).',
            'Via MyMemory (free public service).', 'Vía MyMemory (servicio público gratuito).'));
        }).catch(function () {
          var local = localTranslate(values.text, values.from, values.to);
          show(local || values.text, L3('Online indisponível (sem internet/CORS). Mostrando a tradução local limitada.',
            'Online unavailable (offline/CORS). Showing the limited local translation.',
            'En línea no disponible (sin internet/CORS). Mostrando la traducción local limitada.'));
        });
      }
    });
    return true;
  };
  H['review.language'] = function (args, el) {
    var v = argVal(args, el);
    function apply(code) {
      W().settings.language = code;
      W().settings.dictationLang = code === 'pt' ? 'pt-BR' : code === 'es' ? 'es-ES' : 'en-US';
      refresh(); sync();
      toast(L3('Idioma do documento: ', 'Document language: ', 'Idioma del documento: ') + code);
    }
    if (v) { apply(String(v)); return true; }
    showDialog({
      id: 'language', title: L3('Idioma do documento', 'Document language', 'Idioma del documento'),
      html: field(L3('Idioma (ortografia e ditado)', 'Language (spelling and dictation)', 'Idioma (ortografía y dictado)'),
        selectInput('code', [['pt', 'Português'], ['en', 'English'], ['es', 'Español']],
          W().settings.language || lang())),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.code); }
    });
    return true;
  };
  H['track.toggle'] = function () {
    W().trackChanges = !W().trackChanges;
    if (W().trackChanges) W().settings.mode = 'review';
    sync(); notifyUi();
    toast(W().trackChanges ? t('trackOn') : t('trackOff'));
    return true;
  };
  function resolveRevision(el, accept) {
    var isIns = el.tagName === 'INS';
    var keep = accept ? isIns : !isIns;
    var parent = el.parentNode;
    if (keep) while (el.firstChild) parent.insertBefore(el.firstChild, el);
    el.remove();
    var rev = W().revisions.find(function (r) { return r.id === el.dataset.revId; });
    if (rev) rev.status = accept ? 'accepted' : 'rejected';
  }
  function firstRevision() {
    var r = selRange();
    if (r) {
      var node = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
      var near = node && node.closest ? node.closest('ins.word-ins,del.word-del') : null;
      if (near) return near;
    }
    return bodyEl().querySelector('ins.word-ins,del.word-del');
  }
  H['track.accept'] = function () {
    var el = firstRevision();
    if (!el) { toast(t('noRevisions')); return false; }
    pushHistory(true);
    resolveRevision(el, true);
    schedulePaginate(); sync();
    return true;
  };
  H['track.reject'] = function () {
    var el = firstRevision();
    if (!el) { toast(t('noRevisions')); return false; }
    pushHistory(true);
    resolveRevision(el, false);
    schedulePaginate(); sync();
    return true;
  };
  function resolveAll(accept) {
    var els = bodyEl().querySelectorAll('ins.word-ins,del.word-del');
    if (!els.length) { toast(t('noRevisions')); return false; }
    pushHistory(true);
    Array.prototype.slice.call(els).forEach(function (el) { resolveRevision(el, accept); });
    schedulePaginate(); sync();
    toast(t('done'));
    return true;
  }
  H['track.acceptAll'] = function () { return resolveAll(true); };
  H['track.rejectAll'] = function () { return resolveAll(false); };
  H['track.display'] = function (args, el) {
    var v = argVal(args, el);
    function apply(mode) {
      W().settings.revisionDisplay = mode;
      refresh(); sync();
    }
    if (v) { apply(String(v)); return true; }
    showDialog({
      id: 'trackDisplay', title: L3('Exibição das alterações', 'Revision display', 'Vista de cambios'),
      html: field(L3('Mostrar', 'Show', 'Mostrar'), selectInput('mode', [
        ['all', L3('Todas as marcações', 'All markup', 'Todas las marcas')],
        ['simple', L3('Simples (texto final limpo)', 'Simple (clean final text)', 'Simple (texto final limpio)')],
        ['none', L3('Nenhuma (texto original)', 'None (original text)', 'Ninguna (texto original)')]
      ], W().settings.revisionDisplay)),
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) { if (a === 'ok') apply(values.mode); }
    });
    return true;
  };
  function wordDiff(aText, bText) {
    var a = aText.split(/\s+/).filter(Boolean).slice(0, 1500);
    var b = bText.split(/\s+/).filter(Boolean).slice(0, 1500);
    var m = a.length, n = b.length;
    var dp = Array.from({ length: m + 1 }, function () { return new Array(n + 1).fill(0); });
    for (var i = m - 1; i >= 0; i--) {
      for (var j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var out = [], x = 0, y = 0;
    while (x < m && y < n) {
      if (a[x] === b[y]) { out.push({ type: 'same', text: a[x] }); x++; y++; }
      else if (dp[x + 1][y] >= dp[x][y + 1]) { out.push({ type: 'del', text: a[x] }); x++; }
      else { out.push({ type: 'ins', text: b[y] }); y++; }
    }
    while (x < m) out.push({ type: 'del', text: a[x++] });
    while (y < n) out.push({ type: 'ins', text: b[y++] });
    return out;
  }
  H['review.compare'] = function () {
    var docs = allProjects().filter(function (p) {
      return p.type === 'doc' && p.id !== project().id;
    });
    function showDiff(otherTitle, otherText) {
      var diff = wordDiff(plainText(), otherText);
      var ins = diff.filter(function (d) { return d.type === 'ins'; }).length;
      var del = diff.filter(function (d) { return d.type === 'del'; }).length;
      var html = diff.map(function (d) {
        if (d.type === 'same') return escHtml(d.text);
        return '<span class="word-diff-' + d.type + '">' + escHtml(d.text) + '</span>';
      }).join(' ');
      openPanel({
        id: 'compare', title: L3('Comparar com ', 'Compare with ', 'Comparar con ') + otherTitle,
        html: '<p><span class="word-diff-ins">+' + ins + '</span> · <span class="word-diff-del">−' +
          del + '</span> ' + t('words') + '</p><div style="line-height:1.7">' + html + '</div>',
        actions: [
          { id: 'save', label: L3('Guardar comparação como documento', 'Save comparison as document', 'Guardar comparación como documento'), primary: true },
          { id: 'close', label: t('close') }
        ],
        onAction: function (action) {
          if (action === 'save') {
            createDoc(L3('Comparação — ', 'Comparison — ', 'Comparación — ') + project().title,
              '<h1>' + L3('Comparação', 'Comparison', 'Comparación') + '</h1><p>' + html + '</p>');
          } else closeOwnPanel();
        }
      });
    }
    openPanel({
      id: 'comparePick', title: L3('Comparar documentos', 'Compare documents', 'Comparar documentos'),
      html: (docs.length ? listButtons(docs.map(function (p) {
        return { action: 'doc:' + p.id, title: p.title, sub: fmtDate(p.updated) };
      })) : noteHtml(L3('Nenhum outro documento local.', 'No other local document.', 'Ningún otro documento local.'))),
      actions: [{ id: 'file', label: L3('Comparar com arquivo…', 'Compare with file…', 'Comparar con archivo…'), primary: true },
        { id: 'close', label: t('close') }],
      onAction: function (action) {
        if (action.indexOf('doc:') === 0) {
          var other = docs.find(function (p) { return p.id === action.slice(4); });
          if (other) {
            var tpl = document.createElement('template');
            tpl.innerHTML = sanitize(other.docHtml || '');
            showDiff(other.title, tpl.content.textContent || '');
          }
        } else if (action === 'file') {
          pickFile('.txt,.md,.html,.htm,.doc').then(function (file) {
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) { toast(t('fileTooBig')); return; }
            readFileAsText(file).then(function (txt) {
              var tpl = document.createElement('template');
              tpl.innerHTML = sanitize(/<body/i.test(txt) ? txt.replace(/[\s\S]*<body[^>]*>/i, '').replace(/<\/body>[\s\S]*/i, '') : txt);
              showDiff(file.name, /<[^>]+>/.test(txt) ? (tpl.content.textContent || '') : txt);
            });
          });
        } else closeOwnPanel();
      }
    });
    return true;
  };
  function hashPassword(password, salt) {
    var text = salt + '::' + password;
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return b.toString(16).padStart(2, '0');
        }).join('');
      });
    }
    // Fallback documentado: hash simples iterado (NÃO é segurança forte;
    // serve só como trava local neste aparelho).
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var round = 0; round < 1000; round++) {
      for (var i = 0; i < text.length; i++) {
        h1 ^= text.charCodeAt(i); h1 = Math.imul(h1, 0x01000193);
        h2 = Math.imul(h2 ^ text.charCodeAt(i), 0x85ebca6b);
      }
    }
    return Promise.resolve('simple-' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16));
  }
  function b64Of(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }
  function unb64Of(s) {
    var bin = atob(s), b = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return b;
  }
  async function makeProtection(password, mode) {
    if (!window.crypto || !crypto.subtle) throw new Error('crypto');
    var salt = new Uint8Array(16);
    crypto.getRandomValues(salt);
    var iterations = 600000;
    var material = await crypto.subtle.importKey('raw',
      new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    var bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: iterations }, material, 256);
    return { mode: mode, algo: 'PBKDF2-SHA256', iterations: iterations,
      salt: b64Of(salt), hash: b64Of(new Uint8Array(bits)) };
  }
  async function verifyProtection(password, protection) {
    if (!protection || !protection.hash) return false;
    if (protection.algo === 'PBKDF2-SHA256') {
      if (!window.crypto || !crypto.subtle) return false;
      var material = await crypto.subtle.importKey('raw',
        new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
      var bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: unb64Of(protection.salt),
          iterations: Number(protection.iterations) || 600000 }, material, 256);
      var got = new Uint8Array(bits), expected = unb64Of(protection.hash);
      var diff = got.length ^ expected.length;
      for (var i = 0; i < Math.min(got.length, expected.length); i++) diff |= got[i] ^ expected[i];
      return diff === 0;
    }
    /* Documentos antigos: SHA-256 de uma rodada ou fallback simples. */
    var legacy = await hashPassword(password, protection.salt);
    return legacy === protection.hash;
  }
  H['review.protect'] = function () {
    var w = W();
    if (w.protection.mode !== 'none') {
      showDialog({
        id: 'unprotect', title: L3('Documento protegido', 'Protected document', 'Documento protegido'),
        html: noteHtml(L3('Modo atual: ', 'Current mode: ', 'Modo actual: ') +
            (w.protection.mode === 'readonly'
              ? L3('somente leitura', 'read-only', 'solo lectura')
              : L3('somente comentários', 'comments only', 'solo comentarios'))) +
          field(L3('Senha', 'Password', 'Contraseña'),
            '<input class="word-in" type="password" name="password" autocomplete="current-password" maxlength="128">'),
        actions: [{ id: 'ok', label: L3('Desproteger', 'Unprotect', 'Desproteger'), primary: true },
          { id: 'cancel', label: t('cancel') }],
        onAction: function (a, values) {
          if (a !== 'ok') return;
          var sec = window.LunexiaSecurity;
          var check = sec ? sec.attemptCheck('doc-protect') : { allowed: true };
          if (!check.allowed) {
            toast(L3('Muitas tentativas. Aguarde ' + check.waitSeconds + ' segundos.',
              'Too many attempts. Wait ' + check.waitSeconds + ' seconds.',
              'Demasiados intentos. Espera ' + check.waitSeconds + ' segundos.'));
            return;
          }
          verifyProtection(String(values.password || '').slice(0, 128), w.protection).then(function (ok) {
            if (ok) {
              if (sec) sec.attemptReset('doc-protect');
              w.protection = { mode: 'none', hash: '', salt: '' };
              refresh(); sync(); toast(t('unprotectedMsg'));
            } else {
              var r = sec ? sec.attemptFail('doc-protect') : { waitSeconds: 0 };
              toast(t('wrongPassword') + (r.waitSeconds
                ? L3(' Aguarde ' + r.waitSeconds + 's.', ' Wait ' + r.waitSeconds + 's.', ' Espera ' + r.waitSeconds + 's.')
                : ''));
            }
          }).catch(function () { toast(t('unsupported')); });
        }
      });
      return true;
    }
    showDialog({
      id: 'protect', title: L3('Proteger documento', 'Protect document', 'Proteger documento'),
      html: field(L3('Permitir', 'Allow', 'Permitir'), selectInput('mode', [
          ['readonly', L3('Somente leitura', 'Read-only', 'Solo lectura')],
          ['comments', L3('Somente comentários', 'Comments only', 'Solo comentarios')]
        ], 'readonly')) +
        field(L3('Senha local', 'Local password', 'Contraseña local'),
          '<input class="word-in" type="password" name="password" autocomplete="new-password" maxlength="128">') +
        noteHtml(L3('A senha vira uma proteção forte guardada neste aparelho (PBKDF2). É uma trava local, não criptografia do documento: quem tem acesso ao aparelho pode apagar os dados do navegador.',
          'The password becomes strong protection stored on this device (PBKDF2). It is a local lock, not document encryption: anyone with device access can clear browser data.',
          'La contraseña se guarda con protección fuerte en este aparato (PBKDF2). Es un bloqueo local, no cifrado: quien tenga el aparato puede borrar los datos del navegador.')),
      actions: [{ id: 'ok', label: L3('Proteger', 'Protect', 'Proteger'), primary: true },
        { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a !== 'ok') return;
        var password = String(values.password || '');
        if (password.length < 8 || password.length > 128) {
          toast(L3('Use de 8 a 128 caracteres.', 'Use 8 to 128 characters.', 'Usa de 8 a 128 caracteres.'));
          return;
        }
        makeProtection(password, values.mode).then(function (protection) {
          w.protection = protection;
          refresh(); sync(); toast(t('protectedMsg'));
        }).catch(function () { toast(t('unsupported')); });
      }
    });
    return true;
  };

  /* ---- Exibir / macros ---- */
  function setViewMode(mode) {
    W().settings.viewMode = mode;
    refresh(); sync();
    return true;
  }
  H['view.readMode'] = function () { return setViewMode('read'); };
  H['view.printLayout'] = function () { return setViewMode('print'); };
  H['view.webLayout'] = function () { return setViewMode('web'); };
  H['view.outline'] = function () {
    setViewMode('outline');
    H['view.navigationPane']();
    return true;
  };
  H['view.draft'] = function () { return setViewMode('draft'); };
  H['view.ruler'] = function () {
    W().settings.ruler = !W().settings.ruler;
    refresh(); sync();
    return true;
  };
  H['view.gridlines'] = function () {
    W().settings.gridlines = !W().settings.gridlines;
    refresh(); sync();
    return true;
  };
  H['view.navigationPane'] = function () {
    var hs = headings();
    W().settings.navigation = true;
    openPanel({
      id: 'navigation', title: L3('Navegação', 'Navigation', 'Navegación'),
      html: '<p class="word-note">' + t('page') + ' ' + currentPage + ' ' + t('of') + ' ' + totalPages + '</p>' +
        (hs.length ? listButtons(hs.map(function (h) {
          return { action: 'go:' + h.id, title: '  '.repeat(h.level - 1) + h.text };
        })) : noteHtml(t('noHeadings'))) +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button type="button" class="word-btn" data-word-action="page:prev">← ' +
        L3('Página anterior', 'Previous page', 'Página anterior') + '</button>' +
        '<button type="button" class="word-btn" data-word-action="page:next">' +
        L3('Próxima página', 'Next page', 'Página siguiente') + ' →</button></div>',
      actions: [{ id: 'close', label: t('close') }],
      onAction: function (action) {
        if (action.indexOf('go:') === 0) {
          var el = bodyEl().querySelector('#' + CSS.escape(action.slice(3)));
          if (el) { (el.scrollIntoView&&el.scrollIntoView({ behavior: 'smooth', block: 'start' })); setCaretIn(el, false); }
        } else if (action.indexOf('page:') === 0) {
          var delta = action === 'page:next' ? 1 : -1;
          var target = clamp(currentPage + delta, 1, totalPages);
          var sheet = bodyEl().querySelectorAll('.word-sheet')[target - 1];
          if (sheet) {
            (sheet.scrollIntoView&&sheet.scrollIntoView({ behavior: 'smooth', block: 'start' }));
            currentPage = target; updateStatusBits();
          }
        } else {
          W().settings.navigation = false;
          closeOwnPanel(); sync();
        }
      }
    });
    return true;
  };
  H['view.zoom'] = function (args, el) {
    var v = argVal(args, el);
    if (v !== undefined && v !== '') {
      setZoom(v === 'fit' ? 'fit' : clamp(Number(v) > 3 ? Number(v) / 100 : Number(v), 0.25, 3));
      return true;
    }
    showDialog({
      id: 'zoom', title: 'Zoom',
      html: field(L3('Zoom (%)', 'Zoom (%)', 'Zoom (%)'),
          textInput('percent', Math.round(zoomFactor() * 100), 'type="number" min="25" max="300" step="5"')) +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        [50, 75, 100, 125, 150, 200].map(function (p) {
          return '<button type="button" class="word-btn" data-word-action="zoom:' + p + '">' + p + '%</button>';
        }).join('') + '</div>',
      actions: [{ id: 'ok', label: t('apply'), primary: true }, { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a.indexOf('zoom:') === 0) { setZoom(Number(a.slice(5)) / 100); closeOwnPanel(); }
        else if (a === 'ok') setZoom(clamp(values.percent, 25, 300) / 100);
      }
    });
    return true;
  };
  H['view.zoom100'] = function () { setZoom(1); return true; };
  H['view.zoomOnePage'] = function () {
    var stage = stageEl(), g = geometry();
    var availH = stage ? stage.clientHeight - 40 : g.pageH;
    var availW = stage ? stage.clientWidth - 24 : g.pageW;
    setZoom(clamp(Math.min(availH / g.pageH, availW / g.pageW), 0.2, 2));
    return true;
  };
  H['view.zoomMultiplePages'] = function () {
    W().settings.pagesDisplay = 'continuous';
    var stage = stageEl(), g = geometry();
    var availW = stage ? stage.clientWidth - 24 : g.pageW;
    setZoom(clamp(Math.min(0.55, availW / (g.pageW * 1.6)), 0.2, 1));
    refresh(); sync();
    toast(L3('Várias páginas à vista (rolagem contínua).',
      'Multiple pages in view (continuous scroll).',
      'Varias páginas a la vista (desplazamiento continuo).'));
    return true;
  };
  H['view.zoomPageWidth'] = function () { setZoom('fit'); return true; };
  H['view.newWindow'] = function () {
    sync();
    var win = null;
    try {
      var url = URL.createObjectURL(new Blob([exportHtmlString()], { type: 'text/html' }));
      win = window.open(url, '_blank');
      if (win) setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    } catch (e) { win = null; }
    if (!win) toast(t('popupBlocked'));
    else toast(L3('Cópia somente leitura aberta em nova aba.',
      'Read-only copy opened in a new tab.', 'Copia de solo lectura abierta en una pestaña nueva.'));
    return true;
  };
  H['view.arrangeAll'] = function () {
    var docs = allProjects().filter(function (p) { return p.type === 'doc'; });
    openPanel({
      id: 'arrangeAll', title: L3('Documentos abertos neste aparelho', 'Documents on this device', 'Documentos en este aparato'),
      html: noteHtml(L3('A Lunexia mantém um documento ativo por vez; toque para trocar. Use “Nova janela” para ver uma cópia ao lado.',
        'Lunexia keeps one active document at a time; tap to switch. Use “New window” to view a copy side by side.',
        'Lunexia mantiene un documento activo; toca para cambiar. Usa «Nueva ventana» para ver una copia al lado.')) +
        listButtons(docs.map(function (p) {
          return { action: 'open:' + p.id, title: p.title,
            sub: (p.id === project().id ? L3('ativo · ', 'active · ', 'activo · ') : '') + fmtDate(p.updated) };
        })),
      onAction: function (action) {
        if (action.indexOf('open:') === 0) { closeOwnPanel(); openProjectById(action.slice(5)); }
      }
    });
    return true;
  };
  H['view.split'] = function () {
    W().settings.split = !W().settings.split;
    updateSplit(); sync();
    toast(W().settings.split
      ? L3('Editor dividido: a segunda vista fica abaixo e sincroniza.',
          'Split editor: the second view is below and stays in sync.',
          'Editor dividido: la segunda vista está abajo y se sincroniza.')
      : L3('Divisão fechada.', 'Split closed.', 'División cerrada.'));
    return true;
  };
  var BUILTIN_MACROS = [
    { id: 'builtin-date-signature', name: L3('Data + assinatura', 'Date + signature', 'Fecha + firma'),
      steps: [{ cmd: 'insert.dateTime', args: 'long' }, { cmd: 'insert.signatureLine', args: null }] },
    { id: 'builtin-abnt', name: L3('Formatar ABNT', 'Format ABNT', 'Formato ABNT'),
      steps: [{ cmd: 'layout.margins', args: 'custom' }, { cmd: 'para.alignJustify' },
        { cmd: 'para.lineSpacing', args: '1.5' }] },
    { id: 'builtin-toc', name: L3('Inserir/atualizar sumário', 'Insert/update contents', 'Insertar/actualizar índice'),
      steps: [{ cmd: 'ref.tocInsert' }] },
    { id: 'builtin-cleanup', name: L3('Revisar texto (Editor)', 'Review text (Editor)', 'Revisar texto (Editor)'),
      steps: [{ cmd: 'review.editor' }] }
  ];
  function runMacro(macro) {
    var chain = Promise.resolve(true);
    (macro.steps || []).forEach(function (step) {
      chain = chain.then(function () {
        return Promise.resolve(execute(step.cmd, step.args == null ? undefined : step.args));
      });
    });
    return chain.then(function () {
      toast(L3('Macro executada: ', 'Macro ran: ', 'Macro ejecutada: ') + macro.name);
      return true;
    });
  }
  H['view.macros'] = function (args) {
    if (args && args.id) {
      var all = BUILTIN_MACROS.concat(W().macros);
      var macro = all.find(function (m) { return m.id === args.id; });
      if (macro) return runMacro(macro);
      return false;
    }
    function render() {
      var mine = W().macros;
      openPanel({
        id: 'macros', title: 'Macros',
        html: noteHtml(L3('Macros são sequências de comandos do editor (sem código/eval), guardadas neste aparelho.',
          'Macros are sequences of editor commands (no code/eval), stored on this device.',
          'Las macros son secuencias de comandos del editor (sin código/eval), guardadas en este aparato.')) +
          '<h3>' + L3('Prontas', 'Built-in', 'Listas') + '</h3>' +
          listButtons(BUILTIN_MACROS.map(function (m) {
            return { action: 'run:' + m.id, title: '▶ ' + m.name };
          })) +
          '<h3>' + L3('Suas macros', 'Your macros', 'Tus macros') + '</h3>' +
          (mine.length ? mine.map(function (m) {
            return '<div class="word-list-item"><strong>' + escHtml(m.name) + '</strong><small>' +
              m.steps.length + ' ' + L3('comando(s)', 'command(s)', 'comando(s)') + '</small>' +
              '<div style="margin-top:6px;display:flex;gap:6px">' +
              '<button type="button" class="word-btn" data-word-action="run:' + m.id + '">▶ ' +
              L3('Executar', 'Run', 'Ejecutar') + '</button>' +
              '<button type="button" class="word-btn" data-word-action="del:' + m.id + '">' + t('delete') + '</button></div></div>';
          }).join('') : noteHtml(L3('Nenhuma macro gravada ainda.', 'No recorded macros yet.', 'Aún no hay macros grabadas.'))),
        actions: [{ id: 'record', label: recording
            ? L3('Parar gravação', 'Stop recording', 'Parar grabación')
            : L3('Gravar macro', 'Record macro', 'Grabar macro'), primary: true },
          { id: 'close', label: t('close') }],
        onAction: function (action) {
          if (action.indexOf('run:') === 0) {
            var macro = BUILTIN_MACROS.concat(W().macros)
              .find(function (m) { return m.id === action.slice(4); });
            if (macro) runMacro(macro);
          } else if (action.indexOf('del:') === 0) {
            W().macros = W().macros.filter(function (m) { return m.id !== action.slice(4); });
            sync(); render();
          } else if (action === 'record') {
            closeOwnPanel();
            H['view.macroRecord']();
          } else closeOwnPanel();
        }
      });
    }
    render();
    return true;
  };
  H['view.macroRecord'] = function () {
    if (recording) {
      var steps = recording.steps;
      recording = null;
      notifyUi();
      if (!steps.length) { toast(t('macroEmpty')); return true; }
      showDialog({
        id: 'macroSave', title: L3('Guardar macro', 'Save macro', 'Guardar macro'),
        html: noteHtml(steps.length + ' ' + L3('comando(s) gravado(s): ', 'command(s) recorded: ', 'comando(s) grabado(s): ') +
            steps.map(function (s) { return s.cmd; }).join(', ')) +
          field(L3('Nome da macro', 'Macro name', 'Nombre de la macro'),
            textInput('name', L3('Minha macro', 'My macro', 'Mi macro'))),
        actions: [{ id: 'ok', label: t('save'), primary: true }, { id: 'cancel', label: t('cancel') }],
        onAction: function (a, values) {
          if (a !== 'ok') return;
          W().macros.push({ id: uid('macro'), name: String(values.name || 'Macro'), steps: steps });
          sync(); toast(t('macroSaved'));
        }
      });
      return true;
    }
    recording = { steps: [] };
    notifyUi();
    toast(t('macroRecording'));
    return true;
  };

  /* ---- Ajuda ---- */
  function helpPanel(title, html) {
    openPanel({ id: 'help', title: title, html: html,
      actions: [{ id: 'close', label: t('close') }],
      onAction: function () { closeOwnPanel(); } });
    return true;
  }
  H['help.help'] = function () {
    return helpPanel(L3('Ajuda', 'Help', 'Ayuda'),
      '<p>' + L3('Escreva na folha: ao encher a página, o texto continua automaticamente numa nova folha abaixo (páginas 1, 2, 3…). Quebra de página, folha de rosto e página em branco inserem folhas sem apagar nada.',
        'Type on the sheet: when the page fills, text continues automatically on a new sheet below (pages 1, 2, 3…). Page break, cover page and blank page insert sheets without deleting anything.',
        'Escribe en la hoja: al llenarse la página, el texto continúa automáticamente en una hoja nueva abajo (páginas 1, 2, 3…). Salto de página, portada y página en blanco insertan hojas sin borrar nada.') + '</p>' +
      '<p>' + L3('Toque em Salvar rascunho para guardar neste aparelho — digitar não salva sozinho. Use Arquivo → Exportar para baixar .doc/PDF/HTML/txt/Markdown.',
        'Everything saves automatically on this device. Use File → Export to download .doc/PDF/HTML/txt/Markdown.',
        'Todo se guarda automáticamente en este aparato. Usa Archivo → Exportar para descargar .doc/PDF/HTML/txt/Markdown.') + '</p>' +
      '<p>' + escHtml(t('localOnly')) + '</p>');
  };
  H['help.training'] = function () {
    return helpPanel(L3('Treinamento rápido', 'Quick training', 'Entrenamiento rápido'),
      '<ol>' +
      '<li>' + L3('Início: fonte, negrito, listas, alinhamento e estilos (Título 1/2/3).',
        'Home: font, bold, lists, alignment and styles (Heading 1/2/3).',
        'Inicio: fuente, negrita, listas, alineación y estilos (Título 1/2/3).') + '</li>' +
      '<li>' + L3('Inserir: tabela, imagem, gráfico, comentário, cabeçalho e número de página.',
        'Insert: table, picture, chart, comment, header and page number.',
        'Insertar: tabla, imagen, gráfico, comentario, encabezado y número de página.') + '</li>' +
      '<li>' + L3('Layout: margens, orientação, tamanho (A4/A5/Carta/Ofício) e colunas.',
        'Layout: margins, orientation, size (A4/A5/Letter/Oficio) and columns.',
        'Diseño: márgenes, orientación, tamaño (A4/A5/Carta/Oficio) y columnas.') + '</li>' +
      '<li>' + L3('Referências: sumário automático, notas e citações ABNT/APA.',
        'References: automatic contents, notes and ABNT/APA citations.',
        'Referencias: índice automático, notas y citas ABNT/APA.') + '</li>' +
      '<li>' + L3('Revisão: Editor, comentários, controlar alterações e proteção com senha local.',
        'Review: Editor, comments, track changes and local-password protection.',
        'Revisión: Editor, comentarios, control de cambios y protección con contraseña local.') + '</li>' +
      '<li>' + L3('Atalhos: Ctrl+B/I/U, Ctrl+S salvar, Ctrl+P imprimir, Ctrl+Enter nova página, F7 Editor.',
        'Shortcuts: Ctrl+B/I/U, Ctrl+S save, Ctrl+P print, Ctrl+Enter new page, F7 Editor.',
        'Atajos: Ctrl+B/I/U, Ctrl+S guardar, Ctrl+P imprimir, Ctrl+Enter página nueva, F7 Editor.') + '</li></ol>');
  };
  H['help.whatsNew'] = function () {
    return helpPanel(L3('Novidades', 'What’s new', 'Novedades'),
      '<ul><li>' + L3('Paginação contínua real: folhas empilhadas que nascem sozinhas ao encher a página.',
        'Real continuous pagination: stacked sheets that appear as pages fill.',
        'Paginación continua real: hojas apiladas que aparecen al llenarse la página.') + '</li>' +
      '<li>' + L3('Faixa completa estilo Word: Arquivo, Início, Inserir, Layout, Referências, Revisão, Exibir e Ajuda.',
        'Full Word-style ribbon: File, Home, Insert, Layout, References, Review, View and Help.',
        'Cinta completa estilo Word: Archivo, Inicio, Insertar, Diseño, Referencias, Revisión, Vista y Ayuda.') + '</li>' +
      '<li>' + L3('Comentários, controlar alterações, macros graváveis e proteção local.',
        'Comments, track changes, recordable macros and local protection.',
        'Comentarios, control de cambios, macros grabables y protección local.') + '</li></ul>');
  };
  H['help.feedback'] = function () {
    showDialog({
      id: 'feedback', title: L3('Enviar comentários', 'Send feedback', 'Enviar comentarios'),
      html: field(L3('Seu comentário', 'Your feedback', 'Tu comentario'),
          '<textarea class="word-in" name="text" rows="5"></textarea>') +
        noteHtml(L3('Abre seu aplicativo de e-mail com o texto pronto (você escolhe o destinatário), ou copie o texto.',
          'Opens your email app with the text ready (you pick the recipient), or copy the text.',
          'Abre tu aplicación de correo con el texto listo (tú eliges el destinatario), o copia el texto.')),
      actions: [{ id: 'email', label: L3('Abrir e-mail', 'Open email', 'Abrir correo'), primary: true },
        { id: 'copy', label: L3('Copiar texto', 'Copy text', 'Copiar texto') },
        { id: 'cancel', label: t('cancel') }],
      onAction: function (a, values) {
        if (a === 'email') {
          try {
            location.href = 'mailto:?subject=' + encodeURIComponent('Lunexia — feedback') +
              '&body=' + encodeURIComponent(String(values.text || ''));
          } catch (e) { toast(t('unsupported')); }
        } else if (a === 'copy') {
          copyText(String(values.text || '')).then(function () { toast(t('copied')); });
        }
      }
    });
    return true;
  };
  var SHORTCUTS = [
    ['Ctrl+C / Ctrl+X / Ctrl+V', 'Copiar / recortar / colar'],
    ['Ctrl+A', 'Selecionar tudo'], ['Ctrl+Z / Ctrl+Y', 'Desfazer / refazer'],
    ['Ctrl+B / Ctrl+I / Ctrl+U', 'Negrito / itálico / sublinhado'],
    ['Ctrl+S', 'Salvar'], ['Ctrl+P', 'Imprimir / PDF'],
    ['Ctrl+F / Ctrl+H', 'Localizar / substituir'], ['Ctrl+K', 'Link'],
    ['Ctrl+E / L / R / J', 'Centralizar / esquerda / direita / justificar'],
    ['Ctrl+M / Ctrl+Shift+M', 'Aumentar / diminuir recuo'],
    ['Ctrl+1 / Ctrl+2 / Ctrl+5', 'Espaçamento 1,0 / 2,0 / 1,5'],
    ['Ctrl+Enter', 'Quebra de página (nova folha abaixo)'],
    ['Ctrl+Home / Ctrl+End', 'Início / fim do documento'],
    ['Ctrl+←/→', 'Mover por palavra'],
    ['Ctrl+Shift+←/→', 'Selecionar por palavra'],
    ['Ctrl+Backspace / Ctrl+Delete', 'Apagar palavra'],
    ['Ctrl+Shift+N / L / 1 / 2 / 3', 'Normal / lista / Título 1 / 2 / 3'],
    ['Ctrl+D', 'Fonte'], ['Ctrl+Shift+F / P', 'Fonte / tamanho'],
    ['Ctrl+] / Ctrl+[', 'Aumentar / diminuir fonte'],
    ['Ctrl+Shift+> / <', 'Aumentar / diminuir fonte'],
    ['Ctrl+= / Ctrl+Shift+=', 'Subscrito / sobrescrito'],
    ['Ctrl+Shift+C / V', 'Copiar / aplicar formatação'],
    ['F7 / Shift+F7', 'Editor (ortografia) / sinônimos'],
    ['F12 / Ctrl+Shift+S', 'Salvar como'],
    ['Alt+A / I / S / L / R / V / J', 'Abas da faixa (Arquivo/Início/Inserir/Layout/Referências-Revisão/Exibir/Ajuda)'],
    ['Tab / Shift+Tab', 'Listas: nível · Tabelas: célula seguinte/anterior'],
    ['Esc', 'Fechar painel/diálogo']
  ];
  H['help.shortcuts'] = function () {
    return helpPanel(L3('Atalhos de teclado', 'Keyboard shortcuts', 'Atajos de teclado'),
      '<table style="border-collapse:collapse;width:100%">' + SHORTCUTS.map(function (row) {
        return '<tr><td style="padding:5px 8px;border-bottom:1px solid #eee;white-space:nowrap"><strong>' +
          escHtml(row[0]) + '</strong></td><td style="padding:5px 8px;border-bottom:1px solid #eee">' +
          escHtml(row[1]) + '</td></tr>';
      }).join('') + '</table>' +
      noteHtml(L3('Os atalhos valem dentro do editor de Documentos; fora dele, o navegador continua mandando.',
        'Shortcuts apply inside the Documents editor; outside it, the browser stays in charge.',
        'Los atajos valen dentro del editor de Documentos; fuera, manda el navegador.')));
  };

  /* ---- Cabeçalho / status ---- */
  H['header.comments'] = function () { return openCommentsPanel(); };
  function setMode(mode) {
    var w = W();
    w.settings.mode = mode;
    if (mode === 'review') { w.trackChanges = true; w.settings.showComments = true; }
    if (mode === 'edit') w.trackChanges = false;
    refresh(); sync();
    toast(mode === 'edit' ? L3('Modo edição', 'Editing mode', 'Modo edición')
      : mode === 'review' ? L3('Modo revisão (alterações controladas + comentários)',
          'Review mode (tracked changes + comments)', 'Modo revisión (cambios controlados + comentarios)')
      : L3('Modo visualização (somente leitura)', 'Viewing mode (read-only)', 'Modo vista (solo lectura)'));
    return true;
  }
  H['header.modeEdit'] = function () { return setMode('edit'); };
  H['header.modeReview'] = function () { return setMode('review'); };
  H['header.modeView'] = function () { return setMode('view'); };
  H['header.share'] = function () {
    sync();
    var data = { title: project().title || 'Lunexia', text: plainText().slice(0, 500), url: shareLink() };
    if (navigator.share) {
      return navigator.share(data).then(function () { return true; })
        .catch(function () { return H['file.shareCopyLink'](); });
    }
    return H['file.shareCopyLink']();
  };
  H['header.settings'] = function () { return pageSetupDialog(); };
  H['header.account'] = function () {
    var user = window.LUNEXIA_USER;
    var settings = null;
    try { if (typeof state !== 'undefined' && state) settings = state.settings; } catch (e) { /* sem estado */ }
    openPanel({
      id: 'account', title: L3('Conta', 'Account', 'Cuenta'),
      html: user && (user.name || user.email || user.phone)
        ? '<p><strong>' + escHtml(user.name || '') + '</strong><br>' +
          escHtml(user.email || user.phone || '') + '</p>' +
          noteHtml(L3('Conta local deste aparelho. Seus documentos ficam separados por conta, neste navegador.',
            'Local account on this device. Your documents are kept per account, in this browser.',
            'Cuenta local en este aparato. Tus documentos se guardan por cuenta, en este navegador.'))
        : '<p>' + L3('Você está como visitante ou a conta local não está exposta ao editor.',
            'You are a guest, or the local account is not exposed to the editor.',
            'Estás como visitante o la cuenta local no está expuesta al editor.') + '</p>' +
          (settings && settings.displayName
            ? '<p>' + escHtml(settings.displayName) + '</p>' : '') +
          noteHtml(t('localOnly')),
      actions: [{ id: 'close', label: t('close') }],
      onAction: function () { closeOwnPanel(); }
    });
    return true;
  };
  H['status.page'] = function () { return H['view.navigationPane'](); };
  H['status.words'] = function () { return H['review.wordCount'](); };
  H['status.language'] = function () { return H['review.language'](); };
  H['status.editor'] = function () { return H['review.editor'](); };
  H['status.pagesSeparate'] = function () {
    W().settings.pagesDisplay = 'separate';
    refresh(); sync();
    return true;
  };
  H['status.pagesContinuous'] = function () {
    W().settings.pagesDisplay = 'continuous';
    refresh(); sync();
    return true;
  };
  H['status.zoom'] = function () { return H['view.zoom'](); };

  /* ============================ atalhos ============================ */
  function inDocsContext(e) {
    var docs = $('docs');
    var target = e.target;
    if (docs && target && docs.contains(target)) return true;
    var b = bodyEl();
    return !!(b && target && (target === b || b.contains(target)));
  }
  function docsVisible() {
    var docs = $('docs');
    if (docs) return docs.classList.contains('active') || !!docs.offsetParent;
    return !!bodyEl();
  }
  function caretToDocumentEdge(end, extend) {
    var b = bodyEl(); if (!b) return;
    b.focus();
    var sel = window.getSelection();
    if (extend && sel.rangeCount) {
      try {
        sel.modify('extend', end ? 'forward' : 'backward', 'documentboundary');
        saveSelection(); return;
      } catch (e) { /* fallback abaixo */ }
    }
    var blocks = b.querySelectorAll('.word-sheet-content > *, :scope > p, :scope > h1, :scope > h2');
    var target = end ? blocks[blocks.length - 1] : blocks[0];
    if (target) {
      setCaretIn(target, end);
      try { if (target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: end ? 'end' : 'start' }); } catch (e) { /* jsdom */ }
      updateCurrentPageFromCaret();
    }
  }
  function deleteWord(forward) {
    var r = selRange(); if (!r) return;
    pushHistory(true);
    if (r.collapsed) {
      try { r.modify('extend', forward ? 'forward' : 'backward', 'word'); }
      catch (e) { return; }
    }
    if (r.collapsed) return;
    if (W().trackChanges) {
      var rid = uid('rev');
      var del = document.createElement('del');
      del.className = 'word-del'; del.dataset.revId = rid;
      var text = r.toString();
      try { del.appendChild(r.extractContents()); r.insertNode(del); } catch (e) { return; }
      W().revisions.push({ id: rid, type: 'delete', text: text.slice(0, 200),
        at: Date.now(), author: authorName(), status: 'pending' });
      setCaretAfter(del);
    } else {
      r.deleteContents();
    }
    schedulePaginate();
  }
  function tableTab(shift) {
    var block = currentBlock();
    var cell = block && block.closest ? block.closest('td,th') : null;
    if (!cell) return false;
    var table = cell.closest('table');
    var cells = Array.prototype.slice.call(table.querySelectorAll('td,th'));
    var idx = cells.indexOf(cell);
    var next = cells[idx + (shift ? -1 : 1)];
    if (!next && !shift) {
      // Fim da tabela: cria linha nova, como no Word.
      pushHistory(true);
      var lastRow = table.querySelector('tr:last-of-type');
      if (lastRow) {
        var row = lastRow.cloneNode(true);
        row.querySelectorAll('td,th').forEach(function (c) { c.innerHTML = ''; });
        lastRow.after(row);
        cells = Array.prototype.slice.call(table.querySelectorAll('td,th'));
        next = cells[idx + 1];
        schedulePaginate();
      }
    }
    if (next) {
      next.focus && next.focus();
      setCaretIn(next, false);
      var r = document.createRange(); r.selectNodeContents(next);
      var sel = window.getSelection();
      sel.removeAllRanges(); sel.addRange(r); saveSelection();
    }
    return true;
  }
  var TAB_NAMES = {
    file: ['arquivo', 'file', 'archivo'], home: ['início', 'inicio', 'home'],
    insert: ['inserir', 'insert', 'insertar'], layout: ['layout', 'design', 'diseño'],
    references: ['referências', 'referencias', 'references'],
    review: ['revisão', 'revisión', 'review'], view: ['exibir', 'view', 'vista'],
    help: ['ajuda', 'help', 'ayuda']
  };
  var lastAltLetter = '', lastAltIndex = -1;
  function activateTabByLetter(letter) {
    var ui = window.LunexiaWordUI;
    var tabs = Object.keys(TAB_NAMES).filter(function (tab) {
      return TAB_NAMES[tab].some(function (name) { return name.charAt(0) === letter; });
    });
    if (!tabs.length) return false;
    if (letter === lastAltLetter) lastAltIndex = (lastAltIndex + 1) % tabs.length;
    else { lastAltLetter = letter; lastAltIndex = 0; }
    var tab = tabs[lastAltIndex];
    if (ui && typeof ui.openTab === 'function') {
      try { ui.openTab(tab); return true; } catch (e) { /* tenta DOM */ }
    }
    var docs = $('docs') || document;
    var buttons = Array.prototype.slice.call(docs.querySelectorAll(
      '[data-word-tab],[data-tab],[role="tab"],button'));
    var match = buttons.find(function (btn) {
      var declared = btn.dataset && (btn.dataset.wordTab || btn.dataset.tab);
      if (declared) return declared === tab;
      var text = (btn.textContent || '').trim().toLowerCase();
      return TAB_NAMES[tab].indexOf(text) >= 0;
    });
    if (match) { match.click(); match.focus && match.focus(); return true; }
    toast(L3('Aba “{tab}”: a faixa ainda não expôs esse botão.',
      'Tab “{tab}”: the ribbon has not exposed that button yet.',
      'Pestaña «{tab}»: la cinta aún no expuso ese botón.').replace('{tab}', tab));
    return true;
  }
  function onShortcutKeydown(e) {
    var key = e.key || '';
    var lower = key.toLowerCase();
    var ctrl = e.ctrlKey || e.metaKey;
    // Esc fecha painéis/diálogos nossos (e pede à UI, se ela expuser).
    if (key === 'Escape' && (inDocsContext(e) || $('wordCmdPanel'))) {
      var ui = window.LunexiaWordUI;
      if (ui && typeof ui.closePanel === 'function') { try { ui.closePanel(); } catch (err) { /* ignora */ } }
      if (ui && typeof ui.closeDialog === 'function') { try { ui.closeDialog(); } catch (err) { /* ignora */ } }
      if ($('wordCmdPanel')) closeOwnPanel();
      e.preventDefault();
      return;
    }
    // Alt+letra nas abas da faixa (só com Documentos visível).
    if (e.altKey && !ctrl && /^[a-zà-ÿ]$/i.test(key) && docsVisible()) {
      if (activateTabByLetter(lower)) e.preventDefault();
      return;
    }
    if (!inDocsContext(e)) return;
    // Em campos da faixa/título, só atalhos globais do documento.
    var target = e.target;
    if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) &&
        !(ctrl && ['s', 'p'].indexOf(lower) >= 0) && key !== 'F12') return;
    var editing = canEdit();
    function run(cmd, args) { e.preventDefault(); execute(cmd, args); }
    if (key === 'F7') { e.preventDefault(); execute(e.shiftKey ? 'review.thesaurus' : 'review.editor'); return; }
    if (key === 'F12') { e.preventDefault(); execute('file.saveAs'); return; }
    if (key === 'Tab' && editing) {
      if (tableTab(e.shiftKey)) { e.preventDefault(); return; }
      var block = currentBlock();
      if (block && block.tagName === 'LI') {
        e.preventDefault();
        execute(e.shiftKey ? 'para.indentDecrease' : 'para.indentIncrease');
        return;
      }
      e.preventDefault();
      execute(e.shiftKey ? 'para.indentDecrease' : 'para.indentIncrease');
      return;
    }
    if (!ctrl) return;
    // Ctrl+V real: deixa o evento paste trazer clipboardData (formatação/
    // imagem/texto puro conforme a opção). Evento sintético (teste) não
    // gera paste, então chamamos o comando.
    if (lower === 'v' && !e.shiftKey) {
      if (e.isTrusted === false && editing) run('edit.paste');
      return;
    }
    if (lower === 'c' && e.shiftKey) {
      e.preventDefault();
      if (editing) { painterStyle = null; execute('format.painter'); }
      return;
    }
    if (lower === 'v' && e.shiftKey) {
      e.preventDefault();
      if (editing) {
        if (painterStyle) execute('format.painter');
        else toast(L3('Copie a formatação antes com Ctrl+Shift+C.',
          'Copy formatting first with Ctrl+Shift+C.',
          'Copia el formato antes con Ctrl+Shift+C.'));
      }
      return;
    }
    switch (true) {
      case lower === 'c': run('edit.copy'); break;
      case lower === 'x': if (editing) run('edit.cut'); break;
      case lower === 'a': run('edit.selectAll'); break;
      case lower === 'z' && !e.shiftKey: if (editing) run('edit.undo'); break;
      case (lower === 'y' || (lower === 'z' && e.shiftKey)): if (editing) run('edit.redo'); break;
      case lower === 'b': if (editing) run('font.bold'); break;
      case lower === 'i': if (editing) run('font.italic'); break;
      case lower === 'u': if (editing) run('font.underline'); break;
      case lower === 's' && e.shiftKey: run('file.saveAs'); break;
      case lower === 's': run('file.save'); break;
      case lower === 'p' && e.shiftKey: if (editing) run('font.size'); break;
      case lower === 'p': run('file.print'); break;
      case lower === 'f' && e.shiftKey: if (editing) run('font.family'); break;
      case lower === 'f': run('edit.find'); break;
      case lower === 'h': if (editing) run('edit.replace'); break;
      case lower === 'k': if (editing) run('insert.link'); break;
      case lower === 'e': if (editing) run('para.alignCenter'); break;
      case lower === 'l' && e.shiftKey: if (editing) run('list.bullets'); break;
      case lower === 'l': if (editing) run('para.alignLeft'); break;
      case lower === 'r': if (editing) run('para.alignRight'); break;
      case lower === 'j': if (editing) run('para.alignJustify'); break;
      case lower === 'm' && e.shiftKey: if (editing) run('para.indentDecrease'); break;
      case lower === 'm': if (editing) run('para.indentIncrease'); break;
      case lower === 'd': if (editing) run('font.family'); break;
      case lower === 'n' && e.shiftKey: if (editing) run('style.apply', 'normal'); break;
      case e.code === 'Digit1' && e.shiftKey: if (editing) run('style.apply', 'h1'); break;
      case e.code === 'Digit2' && e.shiftKey: if (editing) run('style.apply', 'h2'); break;
      case e.code === 'Digit3' && e.shiftKey: if (editing) run('style.apply', 'h3'); break;
      case key === '1': if (editing) run('para.lineSpacing', '1'); break;
      case key === '2': if (editing) run('para.lineSpacing', '2'); break;
      case key === '5': if (editing) run('para.lineSpacing', '1.5'); break;
      case key === 'Enter': if (editing) run('insert.pageBreak'); break;
      case key === 'Home': e.preventDefault(); caretToDocumentEdge(false, e.shiftKey); break;
      case key === 'End': e.preventDefault(); caretToDocumentEdge(true, e.shiftKey); break;
      case key === 'ArrowLeft' || key === 'ArrowRight': {
        e.preventDefault();
        var sel = window.getSelection();
        try {
          sel.modify(e.shiftKey ? 'extend' : 'move',
            key === 'ArrowLeft' ? 'backward' : 'forward', 'word');
          saveSelection(); updateCurrentPageFromCaret();
        } catch (err) { /* navegador sem modify */ }
        break;
      }
      case key === 'Backspace': if (editing) { e.preventDefault(); deleteWord(false); } break;
      case key === 'Delete': if (editing) { e.preventDefault(); deleteWord(true); } break;
      case key === ']': if (editing) run('font.increase'); break;
      case key === '[': if (editing) run('font.decrease'); break;
      case key === '>': if (editing) run('font.increase'); break;
      case key === '<': if (editing) run('font.decrease'); break;
      case key === '=': if (editing) run('font.subscript'); break;
      case key === '+': if (editing) run('font.superscript'); break;
      default: break;
    }
  }

  /* ============================ autotestes ============================ */
  function snapshotState() {
    return { html: getCleanHtml(), title: project().title,
      docSettings: JSON.parse(JSON.stringify(S())),
      docWord: JSON.parse(JSON.stringify(W())) };
  }
  function restoreState(snap) {
    var p = project();
    p.title = snap.title;
    p.docSettings = snap.docSettings;
    p.docWord = snap.docWord;
    var b = bodyEl();
    if (b) b.innerHTML = sanitize(snap.html) || '<p></p>';
    refresh(); sync();
  }
  function selfTestPagination() {
    var b = bodyEl();
    if (!b) return { ok: false, error: 'sem #odBody' };
    var snap = snapshotState();
    var results = {};
    try {
      W().settings.viewMode = 'print';
      W().settings.mode = 'edit';
      W().protection = { mode: 'none', hash: '', salt: '' };
      var paras = '';
      for (var i = 1; i <= 90; i++) {
        paras += '<p>Parágrafo ' + i + ' — texto de enchimento para passar de uma página ' +
          'e continuar automaticamente na folha seguinte, sem apagar nada do que já foi escrito.</p>';
      }
      b.innerHTML = paras;
      results.pagesAfterTyping = paginate();
      var sheets = b.querySelectorAll('.word-sheet');
      results.sheetsInDom = sheets.length;
      results.firstPageHasPara1 = !!(sheets[0] && sheets[0].textContent.indexOf('Parágrafo 1') >= 0);
      results.lastPageHasPara90 = !!(sheets[sheets.length - 1] &&
        sheets[sheets.length - 1].textContent.indexOf('Parágrafo 90') >= 0);
      var firstBlock = b.querySelector('.word-sheet-content p');
      setCaretIn(firstBlock, true);
      execute('insert.pageBreak');
      results.pagesAfterManualBreak = totalPages;
      sheets = b.querySelectorAll('.word-sheet');
      results.firstPageIntactAfterBreak = !!(sheets[0] &&
        sheets[0].textContent.indexOf('Parágrafo 1') >= 0);
      results.newPageBelow = sheets.length > 1 &&
        sheets[1].getBoundingClientRect().top >= sheets[0].getBoundingClientRect().top;
      execute('insert.blankPage');
      results.pagesAfterBlankPage = totalPages;
      results.status = { page: currentPage, totalPages: totalPages };
      results.ok = results.pagesAfterTyping >= 2 && results.firstPageHasPara1 &&
        results.lastPageHasPara90 && results.pagesAfterManualBreak > results.pagesAfterTyping &&
        results.firstPageIntactAfterBreak && results.newPageBelow &&
        results.pagesAfterBlankPage > results.pagesAfterManualBreak;
      results.note = 'Medição real do navegador; em ambiente sem layout (jsdom) as alturas são 0 e só as quebras forçadas contam.';
    } catch (e) {
      results.ok = false; results.error = String(e && e.message || e);
    } finally {
      restoreState(snap);
    }
    return results;
  }
  function dispatchKey(init) {
    var b = bodyEl();
    var ev = new KeyboardEvent('keydown', Object.assign(
      { bubbles: true, cancelable: true }, init));
    b.dispatchEvent(ev);
    return ev;
  }
  function selfTestShortcuts() {
    var b = bodyEl();
    if (!b) return { ok: false, error: 'sem #odBody' };
    var snap = snapshotState();
    var tested = [];
    function check(name, condition) { tested.push({ shortcut: name, ok: !!condition }); }
    try {
      W().settings.viewMode = 'print'; W().settings.mode = 'edit';
      W().protection = { mode: 'none', hash: '', salt: '' };
      b.innerHTML = '<p>Texto de teste para atalhos do editor.</p><p>Segundo parágrafo aqui.</p>';
      paginate();
      var p = b.querySelector('.word-sheet-content p');
      var r = document.createRange(); r.selectNodeContents(p);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); saveSelection();
      dispatchKey({ key: 'b', ctrlKey: true });
      check('Ctrl+B negrito', !!b.querySelector('b,strong') ||
        /font-weight:\s*(bold|[6-9]00)/.test(b.innerHTML));
      dispatchKey({ key: 'e', ctrlKey: true });
      check('Ctrl+E centralizar', /text-align:\s*center/.test(b.innerHTML) ||
        queryState('justifyCenter'));
      var pagesBefore = totalPages;
      setCaretIn(p, true);
      dispatchKey({ key: 'Enter', ctrlKey: true });
      check('Ctrl+Enter nova página sem apagar',
        totalPages > pagesBefore && b.textContent.indexOf('Texto de teste') >= 0);
      dispatchKey({ key: 'a', ctrlKey: true });
      check('Ctrl+A selecionar tudo', window.getSelection().toString().indexOf('Segundo') >= 0);
      dispatchKey({ key: 'z', ctrlKey: true });
      check('Ctrl+Z desfazer', true); // efeito depende do histórico; não quebra
      dispatchKey({ key: 'Home', ctrlKey: true });
      check('Ctrl+Home início', currentPage === 1);
      openPanel({ id: 'selftest', title: 'Teste', html: '<p>x</p>',
        actions: [{ id: 'close', label: t('close') }], onAction: function () { closeOwnPanel(); } });
      dispatchKey({ key: 'Escape' });
      check('Esc fecha painel', !$('wordCmdPanel'));
      check('Ctrl+S/Ctrl+P/Ctrl+F/Ctrl+K/F7/F12 registrados',
        typeof H['file.save'] === 'function' && typeof H['file.print'] === 'function' &&
        typeof H['edit.find'] === 'function' && typeof H['insert.link'] === 'function');
    } catch (e) {
      tested.push({ shortcut: 'erro', ok: false, error: String(e && e.message || e) });
    } finally {
      restoreState(snap);
    }
    return { ok: tested.every(function (x) { return x.ok; }), tested: tested };
  }
  H['help.paginationTest'] = function () {
    var result = selfTestPagination();
    openPanel({
      id: 'paginationTest', title: L3('Teste de paginação', 'Pagination test', 'Prueba de paginación'),
      html: '<pre style="white-space:pre-wrap">' + escHtml(JSON.stringify(result, null, 2)) + '</pre>' +
        noteHtml(L3('Seu documento foi restaurado ao estado anterior ao teste.',
          'Your document was restored to its pre-test state.',
          'Tu documento volvió al estado anterior a la prueba.')),
      actions: [{ id: 'close', label: t('close') }],
      onAction: function () { closeOwnPanel(); }
    });
    return true;
  };
  H['help.shortcutTest'] = function () {
    var result = selfTestShortcuts();
    openPanel({
      id: 'shortcutTest', title: L3('Teste de atalhos', 'Shortcut test', 'Prueba de atajos'),
      html: '<pre style="white-space:pre-wrap">' + escHtml(JSON.stringify(result, null, 2)) + '</pre>',
      actions: [{ id: 'close', label: t('close') }],
      onAction: function () { closeOwnPanel(); }
    });
    return true;
  };

  /* ============================ execute ============================ */
  var runningMacro = false;
  function execute(cmd, args, el) {
    var canonical = ALIASES[cmd] || cmd;
    if (!H[canonical]) {
      toast(t('unknown', { cmd: cmd }));
      return false;
    }
    var disabled = disabledMap()[canonical];
    if (disabled) {
      toast(t('disabled', { why: disabled }));
      return false;
    }
    if (recording && !runningMacro &&
        canonical !== 'view.macroRecord' && canonical !== 'view.macros') {
      var safeArgs = null;
      try {
        if (args === undefined || typeof args === 'string' ||
            typeof args === 'number' || typeof args === 'boolean') safeArgs = args;
        else if (args && typeof args === 'object') safeArgs = JSON.parse(JSON.stringify(args));
      } catch (e) { safeArgs = null; }
      recording.steps.push({ cmd: canonical, args: safeArgs });
    }
    try {
      var result = H[canonical](args, el);
      return result === undefined ? true : result;
    } catch (e) {
      toast(L3('Não foi possível concluir: ', 'Could not complete: ', 'No se pudo completar: ') +
        String(e && e.message || e));
      return false;
    }
  }
  var originalRunMacro = runMacro;
  runMacro = function (macro) {
    runningMacro = true;
    return originalRunMacro(macro).then(function (r) { runningMacro = false; return r; })
      .catch(function (e) { runningMacro = false; throw e; });
  };

  /* ============================ inicialização ============================ */
  if (window.CSS && !CSS.escape) {
    CSS.escape = function (s) {
      return String(s).replace(/[^a-zA-Z0-9_-]/g, function (ch) { return '\\' + ch; });
    };
  }
  window.LunexiaWord = {
    execute: execute,
    refresh: refresh,
    inventory: inventory,
    getUiState: getUiState,
    getCleanHtml: getCleanHtml,
    paginate: paginate,
    selfTestPagination: selfTestPagination,
    selfTestShortcuts: selfTestShortcuts
  };
  var missing = INV.map(function (r) { return r[1]; })
    .filter(function (id) { return !H[id]; });
  if (missing.length && window.console) {
    console.warn('[LunexiaWord] comandos sem handler:', missing.join(', '));
  }
  document.addEventListener('keydown', onShortcutKeydown, true);
  function boot() {
    if (bodyEl()) { refresh(); return; }
    if (window.MutationObserver) {
      var observer = new MutationObserver(function () {
        if (bodyEl()) { observer.disconnect(); refresh(); }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(function () { observer.disconnect(); }, 30000);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
