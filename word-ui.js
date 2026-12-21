/* Lunexia Word UI — interface de documentos estilo editor de texto, tema Lunia.
   Uso: LunexiaWordUI.mount({ onCommand(cmd,args,el){}, getState(){} })
   Preserva os IDs existentes (odTitle, odStatus, odBody, odHeader, odFooter,
   odPage, odStage, odRuler, odOutline, odStats, odFile, odImgFile): move
   odTitle/odStatus para o novo cabeçalho e odPage para .word-pages como
   primeira .word-page-sheet, sem apagar nem substituir conteúdo.
   Paginação: várias folhas empilhadas em .word-pages (contínuas ou separadas),
   rolagem entre páginas atualiza a barra de status, cada folha tem
   cabeçalho/rodapé/número próprios e a impressão inclui todas as folhas.
   setPages(n,{headerText,footerText}) acrescenta/reutiliza folhas sem tocar
   no conteúdo das existentes; reduzir n apenas oculta folhas extras. */
(function () {
  'use strict';

  /* ---------------- Rótulos pt/en/es ---------------- */
  var RAW = {
    'tab-file':['Arquivo','File','Archivo'],'tab-home':['Início','Home','Inicio'],
    'tab-insert':['Inserir','Insert','Insertar'],'tab-layout':['Layout','Layout','Disposición'],
    'tab-references':['Referências','References','Referencias'],'tab-review':['Revisão','Review','Revisar'],
    'tab-view':['Exibir','View','Vista'],'tab-help':['Ajuda','Help','Ayuda'],
    'g-clipboard':['Área de transferência','Clipboard','Portapapeles'],'g-font':['Fonte','Font','Fuente'],
    'g-paragraph':['Parágrafo','Paragraph','Párrafo'],'g-styles':['Estilos','Styles','Estilos'],
    'g-editing':['Edição','Editing','Edición'],'g-pages':['Páginas','Pages','Páginas'],
    'g-tables':['Tabelas','Tables','Tablas'],'g-illustrations':['Ilustrações','Illustrations','Ilustraciones'],
    'g-links':['Links','Links','Vínculos'],'g-comments':['Comentários','Comments','Comentarios'],
    'g-headerfooter':['Cabeçalho e rodapé','Header & footer','Encabezado y pie'],
    'g-text':['Texto','Text','Texto'],'g-symbols':['Símbolos','Symbols','Símbolos'],
    'g-pagesetup':['Configurar página','Page setup','Configurar página'],'g-arrange':['Organizar','Arrange','Organizar'],
    'g-toc':['Sumário','Table of contents','Tabla de contenido'],'g-notes':['Notas','Notes','Notas'],
    'g-citations':['Citações e bibliografia','Citations & bibliography','Citas y bibliografía'],
    'g-proofing':['Revisão de texto','Proofing','Corrección'],'g-language':['Idioma','Language','Idioma'],
    'g-tracking':['Controle de alterações','Tracking','Control de cambios'],'g-views':['Modos de exibição','Views','Vistas'],
    'g-show':['Mostrar','Show','Mostrar'],'g-zoom':['Zoom','Zoom','Zoom'],'g-window':['Janela','Window','Ventana'],
    'g-help':['Ajuda','Help','Ayuda'],'g-new':['Novo','New','Nuevo'],'g-open':['Abrir','Open','Abrir'],
    'g-share':['Compartilhar','Share','Compartir'],'g-export':['Salvar e exportar','Save & export','Guardar y exportar'],
    'g-info':['Informações','Info','Información'],
    'tool-search':['Buscar ferramentas','Search tools','Buscar herramientas'],
    'search-none':['Nenhuma ferramenta encontrada','No tools found','No se encontraron herramientas'],
    'settings':['Configurações','Settings','Configuración'],'account':['Conta','Account','Cuenta'],
    'comments':['Comentários','Comments','Comentarios'],'share':['Compartilhar','Share','Compartir'],
    'mode':['Modo','Mode','Modo'],'mode-edit':['Edição','Editing','Edición'],
    'mode-review':['Revisão','Reviewing','Revisión'],'mode-view':['Visualização','Viewing','Visualización'],
    'document':['Documento','Document','Documento'],'more-options':['Mais opções','More options','Más opciones'],
    'custom-color':['Cor personalizada','Custom color','Color personalizado'],
    'page-status':['Página','Page','Página'],'page-of':['de','of','de'],
    'words':['palavras','words','palabras'],'zoom-fit':['Ajustar à página','Fit page','Ajustar a la página'],
    'zoom-percent':['Zoom em porcentagem','Zoom percentage','Porcentaje de zoom'],
    'zoom-in':['Aumentar zoom','Zoom in','Acercar'],'zoom-out':['Diminuir zoom','Zoom out','Alejar'],
    'pages-separate':['Páginas separadas','Separate pages','Páginas separadas'],
    'pages-continuous':['Páginas contínuas','Continuous pages','Páginas continuas'],
    'panel':['Painel','Panel','Panel'],'panel-close':['Fechar painel','Close panel','Cerrar panel'],
    'panel-navigation':['Navegação','Navigation','Navegación'],'panel-find':['Localizar','Find','Buscar'],
    'panel-replace':['Substituir','Replace','Reemplazar'],'panel-headings':['Títulos','Headings','Títulos'],
    'panel-hint':['Use as ferramentas da faixa ou busque um comando no topo.','Use the ribbon tools or search for a command at the top.','Usa las herramientas de la cinta o busca un comando arriba.'],
    'find-next':['Próximo','Next','Siguiente'],'find-previous':['Anterior','Previous','Anterior'],
    'replace-one':['Substituir','Replace','Reemplazar'],'replace-all':['Substituir tudo','Replace all','Reemplazar todo'],
    'match-case':['Diferenciar maiúsculas','Match case','Coincidir mayúsculas'],
    'whole-word':['Palavra inteira','Whole word','Palabra completa'],
    'find-placeholder':['Texto a localizar','Text to find','Texto a buscar'],
    'replace-placeholder':['Substituir por','Replace with','Reemplazar con'],
    'headings-empty':['Nenhum título ainda. Aplique Título 1–3 para navegar.','No headings yet. Apply Heading 1–3 to navigate.','Aún no hay títulos. Aplica Título 1–3 para navegar.'],
    'comments-empty':['Nenhum comentário neste documento.','No comments in this document.','Sin comentarios en este documento.'],
    'comment-reply':['Responder','Reply','Responder'],'comment-resolve':['Resolver','Resolve','Resolver'],
    'dialog-ok':['OK','OK','Aceptar'],'dialog-cancel':['Cancelar','Cancel','Cancelar'],
    'dialog-close':['Fechar diálogo','Close dialog','Cerrar diálogo'],
    'account-profile':['Meu perfil','My profile','Mi perfil'],'account-sign-out':['Sair','Sign out','Cerrar sesión'],
    'settings-language':['Idioma da interface','Interface language','Idioma de la interfaz'],
    'settings-theme':['Tema','Theme','Tema'],'settings-autosave':['Rascunhos: salvar no clique','Drafts: save on tap','Borradores: guardar al tocar'],
    /* Arquivo / backstage */
    'backstage-back':['Voltar','Back','Volver'],'file-new-blank':['Documento em branco','Blank document','Documento en blanco'],
    'template-letter':['Carta','Letter','Carta'],'template-resume':['Currículo','Resume','Currículum'],
    'template-report':['Relatório','Report','Informe'],'template-essay':['Redação','Essay','Ensayo'],
    'template-newsletter':['Boletim','Newsletter','Boletín'],'template-meeting':['Ata de reunião','Meeting notes','Acta de reunión'],
    'file-open-recent':['Abrir recente','Open recent','Abrir reciente'],
    'recents-empty':['Nenhum documento recente.','No recent documents.','Sin documentos recientes.'],
    'file-open-device':['Abrir deste dispositivo','Open from this device','Abrir desde este dispositivo'],
    'file-share':['Compartilhar','Share','Compartir'],'share-copy-link':['Copiar link','Copy link','Copiar vínculo'],
    'share-email':['Compartilhar por e-mail','Share by email','Compartir por correo'],
    'share-manage-access':['Gerenciar acesso','Manage access','Administrar acceso'],
    'file-create-copy':['Criar uma cópia','Create a copy','Crear una copia'],
    'file-download-copy':['Baixar uma cópia','Download a copy','Descargar una copia'],
    'file-save-as':['Salvar como','Save as','Guardar como'],'file-rename':['Renomear','Rename','Cambiar nombre'],
    'file-version-history':['Histórico de versões','Version history','Historial de versiones'],
    'export-pdf':['Exportar como PDF','Export as PDF','Exportar como PDF'],
    'export-other':['Exportar em outro formato','Export in another format','Exportar en otro formato'],
    'export-doc':['Documento (.doc)','Document (.doc)','Documento (.doc)'],
    'export-html':['Página da web (.html)','Web page (.html)','Página web (.html)'],
    'export-txt':['Texto sem formatação (.txt)','Plain text (.txt)','Texto sin formato (.txt)'],
    'export-md':['Markdown (.md)','Markdown (.md)','Markdown (.md)'],
    'file-print':['Imprimir','Print','Imprimir'],'file-page-setup':['Configurar página','Page setup','Configurar página'],
    'file-properties':['Informações e propriedades','Info and properties','Información y propiedades'],
    'file-close':['Fechar documento','Close document','Cerrar documento'],
    'bs-new-sub':['Comece em branco ou a partir de um modelo.','Start blank or from a template.','Empieza en blanco o desde una plantilla.'],
    'bs-open-sub':['Documentos recentes e arquivos do dispositivo.','Recent documents and files from your device.','Documentos recientes y archivos del dispositivo.'],
    'bs-share-sub':['Convide pessoas e controle quem pode editar.','Invite people and control who can edit.','Invita personas y controla quién puede editar.'],
    'bs-export-sub':['Cópias, exportação e impressão.','Copies, exporting and printing.','Copias, exportación e impresión.'],
    'bs-info-sub':['Propriedades e configurações do documento.','Document properties and settings.','Propiedades y configuración del documento.'],
    /* Início */
    'undo':['Desfazer','Undo','Deshacer'],'redo':['Refazer','Redo','Rehacer'],
    'paste':['Colar','Paste','Pegar'],'paste-keep-format':['Manter formatação','Keep formatting','Mantener formato'],
    'paste-text-only':['Somente texto','Text only','Solo texto'],'cut':['Recortar','Cut','Cortar'],
    'copy':['Copiar','Copy','Copiar'],'format-painter':['Pincel de formatação','Format painter','Copiar formato'],
    'font-family':['Fonte','Font','Fuente'],'font-size':['Tamanho da fonte','Font size','Tamaño de fuente'],
    'font-grow':['Aumentar fonte','Increase font size','Aumentar fuente'],
    'font-shrink':['Diminuir fonte','Decrease font size','Reducir fuente'],
    'clear-format':['Limpar formatação','Clear formatting','Borrar formato'],
    'bold':['Negrito','Bold','Negrita'],'italic':['Itálico','Italic','Cursiva'],
    'underline':['Sublinhado','Underline','Subrayado'],'underline-single':['Sublinhado simples','Single underline','Subrayado simple'],
    'underline-double':['Sublinhado duplo','Double underline','Subrayado doble'],
    'underline-dotted':['Sublinhado pontilhado','Dotted underline','Subrayado punteado'],
    'underline-none':['Sem sublinhado','No underline','Sin subrayado'],
    'strikethrough':['Tachado','Strikethrough','Tachado'],'subscript':['Subscrito','Subscript','Subíndice'],
    'superscript':['Sobrescrito','Superscript','Superíndice'],
    'change-case':['Maiúsculas/minúsculas','Change case','Mayúsculas/minúsculas'],
    'case-sentence':['Primeira letra da frase','Sentence case','Tipo oración'],
    'case-lower':['minúsculas','lowercase','minúsculas'],'case-upper':['MAIÚSCULAS','UPPERCASE','MAYÚSCULAS'],
    'case-title':['Primeira Letra De Cada Palavra','Capitalize Each Word','Poner En Mayúscula Cada Palabra'],
    'case-toggle':['aLTERNAR','tOGGLE cASE','aLTERNAR'],
    'highlight':['Destaque','Highlight','Resaltado'],'highlight-none':['Sem destaque','No highlight','Sin resaltado'],
    'highlight-color':['Cor de destaque','Highlight color','Color de resaltado'],
    'font-color':['Cor da fonte','Font color','Color de fuente'],
    'font-options':['Opções de fonte','Font options','Opciones de fuente'],
    'bullets':['Marcadores','Bullets','Viñetas'],'bullet-disc':['Marcador redondo','Round bullet','Viñeta redonda'],
    'bullet-circle':['Marcador vazado','Hollow bullet','Viñeta hueca'],'bullet-square':['Marcador quadrado','Square bullet','Viñeta cuadrada'],
    'bullet-none':['Sem marcadores','No bullets','Sin viñetas'],
    'numbering':['Numeração','Numbering','Numeración'],'numbering-decimal':['1. 2. 3.','1. 2. 3.','1. 2. 3.'],
    'numbering-alpha':['a) b) c)','a) b) c)','a) b) c)'],'numbering-roman':['I. II. III.','I. II. III.','I. II. III.'],
    'numbering-none':['Sem numeração','No numbering','Sin numeración'],
    'multilevel':['Lista multinível','Multilevel list','Lista multinivel'],
    'checklist':['Lista de verificação','Checklist','Lista de verificación'],
    'indent-decrease':['Diminuir recuo','Decrease indent','Reducir sangría'],
    'indent-increase':['Aumentar recuo','Increase indent','Aumentar sangría'],
    'text-direction':['Direção do texto','Text direction','Dirección del texto'],
    'show-marks':['Mostrar marcas ¶','Show marks ¶','Mostrar marcas ¶'],
    'align-left':['Alinhar à esquerda','Align left','Alinear a la izquierda'],
    'align-center':['Centralizar','Center','Centrar'],'align-right':['Alinhar à direita','Align right','Alinear a la derecha'],
    'align-justify':['Justificar','Justify','Justificar'],
    'line-spacing':['Espaçamento entre linhas','Line spacing','Interlineado'],
    'spacing-1':['Simples (1,0)','Single (1.0)','Sencillo (1,0)'],'spacing-115':['1,15','1.15','1,15'],
    'spacing-15':['1,5','1.5','1,5'],'spacing-2':['Duplo (2,0)','Double (2.0)','Doble (2,0)'],
    'spacing-options':['Opções de espaçamento','Spacing options','Opciones de espaciado'],
    'special-indent':['Recuo especial','Special indent','Sangría especial'],
    'indent-first-line':['Primeira linha','First line','Primera línea'],
    'indent-hanging':['Deslocamento','Hanging','Sangría francesa'],
    'borders':['Bordas','Borders','Bordes'],'border-all':['Todas as bordas','All borders','Todos los bordes'],
    'border-none':['Sem borda','No border','Sin borde'],'border-top':['Borda superior','Top border','Borde superior'],
    'border-bottom':['Borda inferior','Bottom border','Borde inferior'],
    'border-left':['Borda esquerda','Left border','Borde izquierdo'],'border-right':['Borda direita','Right border','Borde derecho'],
    'shading':['Sombreamento','Shading','Sombreado'],'shading-none':['Sem sombreamento','No shading','Sin sombreado'],
    'shading-color':['Cor de sombreamento','Shading color','Color de sombreado'],
    'paragraph-options':['Opções de parágrafo','Paragraph options','Opciones de párrafo'],
    'style-normal':['Normal','Normal','Normal'],'style-no-spacing':['Sem Espaçamento','No Spacing','Sin espacio'],
    'style-heading-1':['Título 1','Heading 1','Título 1'],'style-heading-2':['Título 2','Heading 2','Título 2'],
    'style-heading-3':['Título 3','Heading 3','Título 3'],'style-title':['Título','Title','Título'],
    'style-subtitle':['Subtítulo','Subtitle','Subtítulo'],'style-quote':['Citação','Quote','Cita'],
    'style-intense-quote':['Citação intensa','Intense Quote','Cita intensa'],
    'style-reference':['Referência','Reference','Referencia'],'style-emphasis':['Ênfase','Emphasis','Énfasis'],
    'style-sample':['Texto de exemplo','Sample text','Texto de ejemplo'],
    'style-create':['Criar estilo','Create style','Crear estilo'],
    'style-modify':['Modificar estilo','Modify style','Modificar estilo'],
    'style-clear':['Limpar estilo','Clear style','Borrar estilo'],
    'styles-manage':['Gerenciar estilos','Manage styles','Administrar estilos'],
    'find':['Localizar','Find','Buscar'],'replace':['Substituir','Replace','Reemplazar'],
    'select':['Selecionar','Select','Seleccionar'],'select-all':['Selecionar tudo','Select all','Seleccionar todo'],
    'select-objects':['Selecionar objetos','Select objects','Seleccionar objetos'],
    'select-similar':['Selecionar texto semelhante','Select similar text','Seleccionar texto similar'],
    'dictate':['Ditar','Dictate','Dictar'],'editor':['Editor','Editor','Editor'],
    'addins':['Suplementos','Add-ins','Complementos'],
    /* Inserir */
    'cover-page':['Folha de rosto','Cover page','Portada'],'blank-page':['Página em branco','Blank page','Página en blanco'],
    'page-break':['Quebra de página','Page break','Salto de página'],
    'table':['Tabela','Table','Tabla'],'table-grid':['Tabela','Table','Tabla'],
    'table-insert':['Inserir tabela…','Insert table…','Insertar tabla…'],
    'table-draw':['Desenhar tabela','Draw table','Dibujar tabla'],
    'table-convert-text':['Converter texto em tabela','Convert text to table','Convertir texto en tabla'],
    'table-grid-hint':['Escolha linhas e colunas','Choose rows and columns','Elige filas y columnas'],
    'image-device':['Imagens do dispositivo','Pictures from device','Imágenes del dispositivo'],
    'image-online':['Imagens online','Online pictures','Imágenes en línea'],
    'shapes':['Formas','Shapes','Formas'],'shape-rectangle':['Retângulo','Rectangle','Rectángulo'],
    'shape-circle':['Círculo','Circle','Círculo'],'shape-triangle':['Triângulo','Triangle','Triángulo'],
    'shape-line':['Linha','Line','Línea'],'shape-arrow':['Seta','Arrow','Flecha'],'shape-star':['Estrela','Star','Estrella'],
    'icons':['Ícones','Icons','Iconos'],'smartart':['SmartArt','SmartArt','SmartArt'],
    'chart':['Gráfico','Chart','Gráfico'],'screenshot':['Captura de tela','Screenshot','Captura de pantalla'],
    'link':['Link','Link','Vínculo'],'bookmark':['Indicador','Bookmark','Marcador'],
    'cross-reference':['Referência cruzada','Cross-reference','Referencia cruzada'],
    'comment-new':['Novo comentário','New comment','Nuevo comentario'],
    'header':['Cabeçalho','Header','Encabezado'],'header-edit':['Editar cabeçalho','Edit header','Editar encabezado'],
    'header-remove':['Remover cabeçalho','Remove header','Quitar encabezado'],
    'header-different-first':['Primeira página diferente','Different first page','Primera página diferente'],
    'footer':['Rodapé','Footer','Pie de página'],'footer-edit':['Editar rodapé','Edit footer','Editar pie'],
    'footer-remove':['Remover rodapé','Remove footer','Quitar pie'],
    'footer-different-first':['Primeira página diferente','Different first page','Primera página diferente'],
    'page-number':['Número de página','Page number','Número de página'],
    'pagenum-top':['Topo da página','Top of page','Parte superior'],
    'pagenum-bottom':['Fim da página','Bottom of page','Parte inferior'],
    'pagenum-format':['Formatar números de página','Format page numbers','Formato de números de página'],
    'pagenum-remove':['Remover números de página','Remove page numbers','Quitar números de página'],
    'text-box':['Caixa de texto','Text box','Cuadro de texto'],'wordart':['WordArt','WordArt','WordArt'],
    'signature-line':['Linha de assinatura','Signature line','Línea de firma'],
    'date-time':['Data e hora','Date and time','Fecha y hora'],'object':['Objeto','Object','Objeto'],
    'equation':['Equação','Equation','Ecuación'],'symbol':['Símbolo','Symbol','Símbolo'],
    'symbol-copyright':['© Copyright','© Copyright','© Copyright'],
    'symbol-registered':['® Registrado','® Registered','® Registrado'],
    'symbol-trademark':['™ Marca','™ Trademark','™ Marca'],
    'symbol-degree':['° Grau','° Degree','° Grado'],'symbol-section':['§ Seção','§ Section','§ Sección'],
    'symbol-more':['Mais símbolos…','More symbols…','Más símbolos…'],
    /* Layout */
    'margins':['Margens','Margins','Márgenes'],'margin-normal':['Normal','Normal','Normal'],
    'margin-narrow':['Estreita','Narrow','Estrecho'],'margin-wide':['Larga','Wide','Ancho'],
    'margin-custom':['Margens personalizadas…','Custom margins…','Márgenes personalizados…'],
    'orientation':['Orientação','Orientation','Orientación'],
    'orientation-portrait':['Retrato','Portrait','Vertical'],'orientation-landscape':['Paisagem','Landscape','Horizontal'],
    'page-size':['Tamanho da página','Page size','Tamaño de página'],
    'size-a4':['A4','A4','A4'],'size-letter':['Carta','Letter','Carta'],'size-legal':['Ofício','Legal','Oficio'],'size-a5':['A5','A5','A5'],
    'columns':['Colunas','Columns','Columnas'],'columns-1':['Uma','One','Una'],'columns-2':['Duas','Two','Dos'],
    'columns-3':['Três','Three','Tres'],'columns-more':['Mais colunas…','More columns…','Más columnas…'],
    'breaks':['Quebras','Breaks','Saltos'],'break-page':['Página','Page','Página'],
    'break-column':['Coluna','Column','Columna'],'break-section':['Seção','Section','Sección'],
    'line-numbers':['Números de linha','Line numbers','Números de línea'],
    'line-numbers-none':['Nenhum','None','Ninguno'],'line-numbers-continuous':['Contínuo','Continuous','Continuo'],
    'line-numbers-restart':['Reiniciar a cada página','Restart each page','Reiniciar en cada página'],
    'hyphenation':['Hifenização','Hyphenation','Guiones'],'page-setup':['Configurar página','Page setup','Configurar página'],
    'indent-left':['Recuo esquerdo (cm)','Left indent (cm)','Sangría izquierda (cm)'],
    'indent-right':['Recuo direito (cm)','Right indent (cm)','Sangría derecha (cm)'],
    'spacing-before':['Espaçamento antes (pt)','Spacing before (pt)','Espaciado antes (pt)'],
    'spacing-after':['Espaçamento depois (pt)','Spacing after (pt)','Espaciado después (pt)'],
    'position':['Posição','Position','Posición'],'position-inline':['Alinhado ao texto','In line with text','En línea con el texto'],
    'position-wrap-square':['Quadrado','Square','Cuadrado'],'position-behind':['Atrás do texto','Behind text','Detrás del texto'],
    'position-front':['Na frente do texto','In front of text','Delante del texto'],
    'text-wrap':['Quebra de texto','Wrap text','Ajuste de texto'],'wrap-square':['Quadrado','Square','Cuadrado'],
    'wrap-tight':['Justo','Tight','Estrecho'],'wrap-top-bottom':['Superior e inferior','Top and bottom','Arriba y abajo'],
    'wrap-behind':['Atrás do texto','Behind text','Detrás del texto'],'wrap-front':['Na frente do texto','In front of text','Delante del texto'],
    'align-objects':['Alinhar objetos','Align objects','Alinear objetos'],
    'align-obj-left':['Alinhar à esquerda','Align left','Alinear a la izquierda'],
    'align-obj-center':['Centralizar','Align center','Alinear al centro'],
    'align-obj-right':['Alinhar à direita','Align right','Alinear a la derecha'],
    'align-obj-top':['Alinhar na parte superior','Align top','Alinear arriba'],
    'align-obj-middle':['Alinhar no meio','Align middle','Alinear al medio'],
    'align-obj-bottom':['Alinhar na parte inferior','Align bottom','Alinear abajo'],
    'group-objects':['Agrupar','Group','Agrupar'],'rotate':['Girar','Rotate','Girar'],
    'rotate-right':['Girar 90° à direita','Rotate right 90°','Girar 90° a la derecha'],
    'rotate-left':['Girar 90° à esquerda','Rotate left 90°','Girar 90° a la izquierda'],
    'rotate-180':['Girar 180°','Rotate 180°','Girar 180°'],
    'flip-horizontal':['Inverter horizontalmente','Flip horizontally','Voltear horizontalmente'],
    'flip-vertical':['Inverter verticalmente','Flip vertically','Voltear verticalmente'],
    'bring-front':['Trazer para frente','Bring to front','Traer al frente'],
    'send-back':['Enviar para trás','Send to back','Enviar al fondo'],
    'selection-pane':['Painel de seleção','Selection pane','Panel de selección'],
    'arrange-options':['Opções de organização','Arrange options','Opciones de organización'],
    /* Referências */
    'toc-insert':['Inserir sumário','Insert table of contents','Insertar tabla de contenido'],
    'toc-update':['Atualizar sumário','Update table of contents','Actualizar tabla de contenido'],
    'toc-remove':['Remover sumário','Remove table of contents','Quitar tabla de contenido'],
    'footnote-insert':['Inserir nota de rodapé','Insert footnote','Insertar nota al pie'],
    'endnote-insert':['Inserir nota de fim','Insert endnote','Insertar nota al final'],
    'notes-show':['Mostrar notas','Show notes','Mostrar notas'],
    'citation-insert':['Inserir citação','Insert citation','Insertar cita'],
    'sources-manage':['Gerenciar fontes','Manage sources','Administrar fuentes'],
    'bibliography':['Bibliografia','Bibliography','Bibliografía'],
    'citation-style':['Estilo de citação','Citation style','Estilo de cita'],
    /* Revisão */
    'spelling-grammar':['Ortografia e gramática','Spelling & grammar','Ortografía y gramática'],
    'thesaurus':['Sinônimos','Thesaurus','Sinónimos'],'word-count':['Contagem de palavras','Word count','Contar palabras'],
    'accessibility':['Acessibilidade','Accessibility','Accesibilidad'],
    'translate':['Traduzir','Translate','Traducir'],'language':['Idioma','Language','Idioma'],
    'comment-delete':['Excluir comentário','Delete comment','Eliminar comentario'],
    'comment-previous':['Comentário anterior','Previous comment','Comentario anterior'],
    'comment-next':['Próximo comentário','Next comment','Siguiente comentario'],
    'comments-show':['Mostrar comentários','Show comments','Mostrar comentarios'],
    'track-changes':['Controlar alterações','Track changes','Control de cambios'],
    'change-accept':['Aceitar','Accept','Aceptar'],'accept-all':['Aceitar tudo','Accept all','Aceptar todo'],
    'accept-next':['Aceitar e avançar','Accept and move to next','Aceptar y avanzar'],
    'change-reject':['Rejeitar','Reject','Rechazar'],'reject-all':['Rejeitar tudo','Reject all','Rechazar todo'],
    'reject-next':['Rejeitar e avançar','Reject and move to next','Rechazar y avanzar'],
    'markup-display':['Exibição de marcações','Display for review','Mostrar revisiones'],
    'markup-simple':['Marcação simples','Simple markup','Revisiones simples'],
    'markup-all':['Todas as marcações','All markup','Todas las revisiones'],
    'markup-none':['Sem marcações','No markup','Sin revisiones'],
    'compare':['Comparar','Compare','Comparar'],'protect':['Proteger documento','Protect document','Proteger documento'],
    /* Exibir */
    'reading-mode':['Modo de leitura','Reading mode','Modo de lectura'],
    'print-layout':['Layout de impressão','Print layout','Diseño de impresión'],
    'web-layout':['Layout da web','Web layout','Diseño web'],
    'outline-view':['Estrutura de tópicos','Outline view','Vista de esquema'],
    'draft-view':['Rascunho','Draft','Borrador'],'ruler-toggle':['Régua','Ruler','Regla'],
    'gridlines':['Linhas de grade','Gridlines','Líneas de cuadrícula'],
    'navigation-pane':['Painel de navegação','Navigation pane','Panel de navegación'],
    'zoom-dialog':['Zoom…','Zoom…','Zoom…'],'zoom-100':['100%','100%','100%'],
    'zoom-one-page':['Uma página','One page','Una página'],
    'zoom-multiple-pages':['Várias páginas','Multiple pages','Varias páginas'],
    'zoom-page-width':['Largura da página','Page width','Ancho de página'],
    'new-window':['Nova janela','New window','Nueva ventana'],
    'arrange-all':['Organizar tudo','Arrange all','Organizar todo'],
    'split-window':['Dividir','Split','Dividir'],'macros':['Macros','Macros','Macros'],
    /* Ajuda */
    'help':['Ajuda','Help','Ayuda'],'training':['Treinamento','Training','Capacitación'],
    'whats-new':['Novidades','What is new','Novedades'],'feedback':['Enviar feedback','Send feedback','Enviar comentarios'],
    'shortcuts':['Atalhos de teclado','Keyboard shortcuts','Atajos de teclado']
  };
  var LABELS = { pt: {}, en: {}, es: {} };
  Object.keys(RAW).forEach(function (k) {
    LABELS.pt[k] = RAW[k][0]; LABELS.en[k] = RAW[k][1]; LABELS.es[k] = RAW[k][2];
  });
  function lang() {
    var l = 'pt';
    try { l = (localStorage.getItem('lunexia.lang') || 'pt').slice(0, 2).toLowerCase(); } catch (e) {}
    return LABELS[l] ? l : 'pt';
  }
  function t(key) { return LABELS[lang()][key] || LABELS.pt[key] || key; }

  /* ---------------- Estado interno ---------------- */
  var COMMANDS = [], cmdSeen = {}, curTab = 'home', curGroup = '';
  var opts = {}, mounted = false, els = {}, lastState = {}, lastLang = lang();
  var openMenuEl = null, openMenuBtn = null, recentsJSON = '', panelName = 'navigation';
  var dialogAction = null, currentPage = 1, totalPages = 1, scrollTick = false;

  function register(id, kind, labelKey) {
    if (!cmdSeen[id]) {
      cmdSeen[id] = 1;
      COMMANDS.push({ id: id, tab: curTab, group: curGroup, labelKey: labelKey || id, kind: kind || 'button' });
    }
  }
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function labelSpan(key, cls) {
    var s = h('span', cls || 'word-btn-label', t(key));
    s.setAttribute('data-label-key', key);
    return s;
  }
  function fire(cmd, args, el) {
    if (typeof opts.onCommand === 'function') {
      try { opts.onCommand(cmd, args || {}, el || null); }
      catch (e) { if (window.console) console.error('LunexiaWordUI onCommand', cmd, e); }
    }
  }
  function getState() {
    var s = {};
    if (typeof opts.getState === 'function') { try { s = opts.getState() || {}; } catch (e) {} }
    return s;
  }

  /* Botão de comando. o: {icon, small, iconOnly, labelKey, cls, dataset} */
  function btn(cmd, icon, o) {
    o = o || {};
    register(cmd, o.kind || 'button', o.labelKey);
    var b = h('button', 'word-btn' + (o.small ? ' word-btn-sm' : '') + (o.iconOnly ? ' word-btn-icononly' : '') + (o.cls ? ' ' + o.cls : ''));
    b.type = 'button';
    b.setAttribute('data-word-cmd', cmd);
    if (o.labelKey) b.setAttribute('data-label-key-aria', o.labelKey);
    b.title = t(o.labelKey || cmd); b.setAttribute('aria-label', t(o.labelKey || cmd));
    if (icon) { var i = h('span', 'word-ico', icon); i.setAttribute('aria-hidden', 'true'); b.appendChild(i); }
    b.appendChild(labelSpan(o.labelKey || cmd));
    if (o.dataset) Object.keys(o.dataset).forEach(function (k) { b.setAttribute('data-' + k, o.dataset[k]); });
    return b;
  }
  function menuItem(cmd, icon, o) {
    o = o || {};
    register(cmd, 'menu-item', o.labelKey);
    var b = h('button', 'word-menu-item');
    b.type = 'button'; b.setAttribute('data-word-cmd', cmd);
    if (o.labelKey) b.setAttribute('data-label-key-aria', o.labelKey);
    b.title = t(o.labelKey || cmd); b.setAttribute('aria-label', t(o.labelKey || cmd));
    var i = h('span', 'word-ico', icon || ''); i.setAttribute('aria-hidden', 'true'); b.appendChild(i);
    b.appendChild(labelSpan(o.labelKey || cmd));
    if (o.hint) b.appendChild(h('small', '', o.hint));
    if (o.dataset) Object.keys(o.dataset).forEach(function (k) { b.setAttribute('data-' + k, o.dataset[k]); });
    return b;
  }
  function makeMenu(build) {
    var m = h('div', 'word-menu'); m.hidden = true; m.setAttribute('role', 'menu');
    build(m);
    return m;
  }
  function menuHead(key) { var d = h('div', 'word-menu-head', t(key)); d.setAttribute('data-label-key', key); return d; }
  function menuSep() { return h('div', 'word-menu-sep'); }

  function closeMenus() {
    if (openMenuEl) { openMenuEl.hidden = true; openMenuEl = null; }
    if (openMenuBtn) { openMenuBtn.setAttribute('aria-expanded', 'false'); openMenuBtn = null; }
  }
  function toggleMenu(menu, anchor) {
    var was = openMenuEl === menu;
    closeMenus();
    if (was) return;
    menu.hidden = false;
    var r = anchor.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - menu.offsetWidth - 8)) + 'px';
    var top = r.bottom + 6;
    if (top + menu.offsetHeight > window.innerHeight - 8) top = Math.max(8, r.top - menu.offsetHeight - 6);
    menu.style.top = top + 'px';
    openMenuEl = menu; openMenuBtn = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    var first = menu.querySelector('button:not(:disabled),input');
    if (first) first.focus();
  }
  /* Botão que só abre menu (o clique também chama onCommand com kind "menu"). */
  function menuBtn(cmd, icon, build, o) {
    o = o || {};
    var b = btn(cmd, icon, Object.assign({}, o, { kind: 'menu' }));
    var menu = makeMenu(build);
    b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.setAttribute('data-word-menu', '1');
    b._wordMenu = menu;
    var chev = h('span', 'word-ico', '▾'); chev.setAttribute('aria-hidden', 'true');
    chev.style.cssText = 'font-size:11px;min-height:0';
    b.appendChild(chev);
    var wrap = h('span', 'word-split'); wrap.appendChild(b);
    wrap._wordMenu = menu; wrap._wordBtn = b;
    return wrap;
  }
  /* Botão dividido: ação principal + seta com menu de subcomandos. */
  function splitBtn(cmd, icon, build, o) {
    o = o || {};
    var wrap = h('span', 'word-split');
    var main = btn(cmd, icon, o);
    var menu = makeMenu(build);
    var tog = h('button', 'word-split-toggle', '▾');
    tog.type = 'button'; tog.setAttribute('aria-haspopup', 'true'); tog.setAttribute('aria-expanded', 'false');
    tog.setAttribute('data-word-menu-toggle', cmd);
    tog.title = t(cmd) + ' — ' + t('more-options');
    tog.setAttribute('aria-label', t(cmd) + ' — ' + t('more-options'));
    tog._wordMenu = menu;
    wrap.appendChild(main); wrap.appendChild(tog);
    wrap._wordMenu = menu;
    return wrap;
  }
  function collectMenus(root) {
    root.querySelectorAll('*').forEach(function () {});
    (function walk(n) {
      if (n._wordMenu && els.menus && n._wordMenu.parentNode !== els.menus) els.menus.appendChild(n._wordMenu);
      Array.prototype.forEach.call(n.children || [], walk);
    })(root);
  }

  var PALETTE = ['#000000','#434343','#666666','#999999','#cccccc','#ffffff','#c00000','#ff0000',
    '#ed7d31','#ffc000','#ffff00','#92d050','#00b050','#00b0f0','#0070c0','#3b5bdb',
    '#6d4bd8','#9775fa','#b197fc','#e599f7','#f783ac','#ffa8a8','#ffd8a8','#d3f9d8'];
  function paletteInto(menu, cmd, noneCmd) {
    if (noneCmd) menu.appendChild(menuItem(noneCmd, '∅'));
    var grid = h('div', 'word-palette');
    PALETTE.forEach(function (c) {
      register(cmd, 'color');
      var s = h('button', 'word-swatch');
      s.type = 'button'; s.style.background = c;
      s.setAttribute('data-word-cmd', cmd); s.setAttribute('data-word-color', c);
      s.title = t(cmd) + ' ' + c; s.setAttribute('aria-label', t(cmd) + ' ' + c);
      grid.appendChild(s);
    });
    menu.appendChild(grid);
    var lab = h('label', 'word-color-custom');
    lab.appendChild(labelSpan('custom-color'));
    var inp = h('input'); inp.type = 'color'; inp.value = '#6d4bd8';
    inp.setAttribute('data-word-input', cmd + '-custom');
    inp.setAttribute('data-word-color', inp.value);
    inp.setAttribute('aria-label', t('custom-color'));
    lab.appendChild(inp); menu.appendChild(lab);
  }

  function selectEl(name, options, o) {
    o = o || {};
    register(name, 'select', o.labelKey || name);
    var s = h('select', 'word-select' + (o.cls ? ' ' + o.cls : ''));
    s.setAttribute('data-word-select', name);
    s.title = t(o.labelKey || name); s.setAttribute('aria-label', t(o.labelKey || name));
    options.forEach(function (op) {
      var v = Array.isArray(op) ? op[0] : op, lab = Array.isArray(op) ? op[1] : op;
      var node = h('option', '', lab); node.value = v;
      if (Array.isArray(op) && op[2]) node.setAttribute('data-label-key', op[2]);
      s.appendChild(node);
    });
    if (o.value) s.value = o.value;
    return s;
  }
  function numInput(name, value, step) {
    register(name, 'input');
    var lab = h('label', 'word-num');
    lab.appendChild(labelSpan(name));
    var inp = h('input'); inp.type = 'number'; inp.value = value; inp.step = step || '0.1'; inp.min = '0';
    inp.setAttribute('data-word-input', name);
    inp.setAttribute('aria-label', t(name)); inp.title = t(name);
    lab.appendChild(inp);
    return lab;
  }
  function group(key, launcherCmd, build) {
    curGroup = key;
    var g = h('div', 'word-group');
    var body = h('div', 'word-group-body');
    build(body);
    g.appendChild(body);
    var lab = h('div', 'word-group-label');
    lab.appendChild(labelSpan(key));
    if (launcherCmd) {
      register(launcherCmd, 'dialog-launcher');
      var l = h('button', 'word-launcher', '⤢');
      l.type = 'button'; l.setAttribute('data-word-cmd', launcherCmd);
      l.title = t(launcherCmd); l.setAttribute('aria-label', t(launcherCmd));
      lab.appendChild(l);
    }
    g.appendChild(lab);
    return g;
  }
  function col() { return h('div', 'word-group-cols'); }
  function row() { return h('div', 'word-group-row'); }
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  }

  var STYLES = [
    ['normal','style-normal'],['no-spacing','style-no-spacing'],['heading-1','style-heading-1'],
    ['heading-2','style-heading-2'],['heading-3','style-heading-3'],['title','style-title'],
    ['subtitle','style-subtitle'],['quote','style-quote'],['intense-quote','style-intense-quote'],
    ['reference','style-reference'],['emphasis','style-emphasis']
  ];
  function stylesGallery() {
    var gal = h('div', 'word-styles');
    gal.setAttribute('role', 'listbox'); gal.setAttribute('aria-label', t('g-styles'));
    STYLES.forEach(function (st) {
      var cmd = 'style:' + st[0];
      register(cmd, 'style', st[1]);
      var card = h('button', 'word-style-card word-style-' + st[0]);
      card.type = 'button'; card.setAttribute('data-word-cmd', cmd);
      card.setAttribute('data-label-key-aria', st[1]);
      card.title = t(st[1]); card.setAttribute('aria-label', t(st[1]));
      var prev = h('span', 'word-style-preview', 'Aa');
      prev.setAttribute('aria-hidden', 'true');
      card.appendChild(prev);
      card.appendChild(labelSpan(st[1], 'word-style-name'));
      gal.appendChild(card);
    });
    return gal;
  }
  function tableGridInto(menu) {
    menu.appendChild(menuHead('table-grid-hint'));
    var grid = h('div', 'word-table-grid');
    var lab = h('div', 'word-table-grid-label', t('table-grid-hint'));
    for (var r = 1; r <= 8; r++) for (var c = 1; c <= 10; c++) {
      register('table-grid', 'table-grid');
      var cell = h('button', 'word-table-cell');
      cell.type = 'button';
      cell.setAttribute('data-word-cmd', 'table-grid');
      cell.setAttribute('data-rows', r); cell.setAttribute('data-cols', c);
      cell.title = r + ' × ' + c; cell.setAttribute('aria-label', t('table') + ' ' + r + ' × ' + c);
      (function (cell, r, c) {
        cell.addEventListener('mouseenter', function () {
          grid.querySelectorAll('.word-table-cell').forEach(function (x) {
            x.classList.toggle('is-hot', +x.getAttribute('data-rows') <= r && +x.getAttribute('data-cols') <= c);
          });
          lab.textContent = r + ' × ' + c;
        });
      })(cell, r, c);
      grid.appendChild(cell);
    }
    menu.appendChild(grid); menu.appendChild(lab);
    menu.appendChild(menuSep());
    menu.appendChild(menuItem('table-insert', '▦'));
    menu.appendChild(menuItem('table-draw', '✎'));
    menu.appendChild(menuItem('table-convert-text', '⇥'));
  }

  /* ---------------- Faixa: painéis por aba ---------------- */
  function paneHome() {
    curTab = 'home';
    var p = h('div', 'word-pane'); p.setAttribute('data-word-pane', 'home');
    add(p, group('g-clipboard', null, function (b) {
      var c1 = col();
      add(c1, add(row(), btn('undo', '↩', { small: true }), btn('redo', '↪', { small: true })));
      add(c1, splitBtn('paste', '▣', function (m) {
        m.appendChild(menuItem('paste', '▣'));
        m.appendChild(menuItem('paste-keep-format', '❏'));
        m.appendChild(menuItem('paste-text-only', 'T'));
      }));
      var c2 = col();
      add(c2, btn('cut', '✂', { small: true }), btn('copy', '⧉', { small: true }), btn('format-painter', '🖌', { small: true }));
      add(b, c1, c2);
    }));
    add(p, group('g-font', 'font-options', function (b) {
      var c = col();
      add(c, add(row(),
        selectEl('font-family', ['Calibri','Arial','Georgia','Times New Roman','Verdana','Courier New','Lunia Sans'], { cls: 'word-select-font', value: 'Calibri' }),
        selectEl('font-size', ['8','9','10','11','12','14','16','18','20','24','28','36','48','72'], { cls: 'word-select-size', value: '11' }),
        btn('font-grow', 'A+', { small: true, iconOnly: true }), btn('font-shrink', 'A−', { small: true, iconOnly: true }),
        btn('clear-format', 'A⌫', { small: true, iconOnly: true })));
      add(c, add(row(),
        btn('bold', 'B', { small: true, iconOnly: true }), btn('italic', 'I', { small: true, iconOnly: true }),
        splitBtn('underline', 'U', function (m) {
          m.appendChild(menuItem('underline-single', 'U'));
          m.appendChild(menuItem('underline-double', 'U̳'));
          m.appendChild(menuItem('underline-dotted', 'Ụ'));
          m.appendChild(menuItem('underline-none', '∅'));
        }, { small: true, iconOnly: true }),
        btn('strikethrough', 'S', { small: true, iconOnly: true }),
        btn('subscript', 'x₂', { small: true, iconOnly: true }),
        btn('superscript', 'x²', { small: true, iconOnly: true }),
        menuBtn('change-case', 'Aa', function (m) {
          ['case-sentence','case-lower','case-upper','case-title','case-toggle'].forEach(function (k) { m.appendChild(menuItem(k, 'Aa')); });
        }, { small: true, iconOnly: true }),
        splitBtn('highlight', '🖍', function (m) { paletteInto(m, 'highlight-color', 'highlight-none'); }, { small: true, iconOnly: true }),
        splitBtn('font-color', 'A', function (m) { paletteInto(m, 'font-color', null); }, { small: true, iconOnly: true })));
      b.appendChild(c);
    }));
    add(p, group('g-paragraph', 'paragraph-options', function (b) {
      var c = col();
      add(c, add(row(),
        menuBtn('bullets', '•≡', function (m) {
          m.appendChild(menuItem('bullet-disc', '•')); m.appendChild(menuItem('bullet-circle', '○'));
          m.appendChild(menuItem('bullet-square', '▪')); m.appendChild(menuItem('bullet-none', '∅'));
        }, { small: true, iconOnly: true }),
        menuBtn('numbering', '1≡', function (m) {
          m.appendChild(menuItem('numbering-decimal', '1.')); m.appendChild(menuItem('numbering-alpha', 'a)'));
          m.appendChild(menuItem('numbering-roman', 'I.')); m.appendChild(menuItem('numbering-none', '∅'));
        }, { small: true, iconOnly: true }),
        btn('multilevel', '⧉≡', { small: true, iconOnly: true }),
        btn('checklist', '☑', { small: true, iconOnly: true }),
        btn('indent-decrease', '⇤', { small: true, iconOnly: true }),
        btn('indent-increase', '⇥', { small: true, iconOnly: true }),
        btn('text-direction', '⇄', { small: true, iconOnly: true }),
        btn('show-marks', '¶', { small: true, iconOnly: true })));
      add(c, add(row(),
        btn('align-left', '☰', { small: true, iconOnly: true }), btn('align-center', '☰', { small: true, iconOnly: true }),
        btn('align-right', '☰', { small: true, iconOnly: true }), btn('align-justify', '☰', { small: true, iconOnly: true }),
        menuBtn('line-spacing', '↕≡', function (m) {
          ['spacing-1','spacing-115','spacing-15','spacing-2'].forEach(function (k) { m.appendChild(menuItem(k, '↕')); });
          m.appendChild(menuSep()); m.appendChild(menuItem('spacing-options', '⚙'));
        }, { small: true, iconOnly: true }),
        menuBtn('special-indent', '⇥¶', function (m) {
          m.appendChild(menuItem('indent-first-line', '⇥')); m.appendChild(menuItem('indent-hanging', '⇤'));
        }, { small: true, iconOnly: true }),
        menuBtn('borders', '▦', function (m) {
          ['border-all','border-none','border-top','border-bottom','border-left','border-right'].forEach(function (k) { m.appendChild(menuItem(k, '▦')); });
        }, { small: true, iconOnly: true }),
        splitBtn('shading', '▩', function (m) { paletteInto(m, 'shading-color', 'shading-none'); }, { small: true, iconOnly: true })));
      b.appendChild(c);
    }));
    add(p, group('g-styles', 'styles-manage', function (b) {
      var c = col();
      c.appendChild(stylesGallery());
      add(c, add(row(), btn('style-create', '+', { small: true }), btn('style-modify', '✎', { small: true }), btn('style-clear', '⌫', { small: true })));
      b.appendChild(c);
    }));
    add(p, group('g-editing', null, function (b) {
      var c = col();
      add(c, add(row(), btn('find', '⌕', { small: true }), btn('replace', '⇄', { small: true })));
      add(c, add(row(),
        menuBtn('select', '⬚', function (m) {
          m.appendChild(menuItem('select-all', '⬚')); m.appendChild(menuItem('select-objects', '◇'));
          m.appendChild(menuItem('select-similar', '≈'));
        }, { small: true }),
        btn('dictate', '🎙', { small: true }), btn('editor', '✓', { small: true }), btn('addins', '🧩', { small: true })));
      b.appendChild(c);
    }));
    return p;
  }

  function paneInsert() {
    curTab = 'insert';
    var p = h('div', 'word-pane'); p.setAttribute('data-word-pane', 'insert');
    add(p, group('g-pages', null, function (b) {
      add(b, btn('cover-page', '▤'), btn('blank-page', '▢'), btn('page-break', '⤵'));
    }));
    add(p, group('g-tables', 'table-insert', function (b) {
      b.appendChild(menuBtn('table', '▦', tableGridInto));
    }));
    add(p, group('g-illustrations', null, function (b) {
      add(b, btn('image-device', '🖼'), btn('image-online', '🌐'),
        menuBtn('shapes', '◇', function (m) {
          m.appendChild(menuItem('shape-rectangle', '▭')); m.appendChild(menuItem('shape-circle', '○'));
          m.appendChild(menuItem('shape-triangle', '△')); m.appendChild(menuItem('shape-line', '╱'));
          m.appendChild(menuItem('shape-arrow', '➜')); m.appendChild(menuItem('shape-star', '★'));
        }),
        btn('icons', '✦'), btn('smartart', '⬡'), btn('chart', '📊'), btn('screenshot', '▣'));
    }));
    add(p, group('g-links', null, function (b) {
      add(b, btn('link', '🔗'), btn('bookmark', '🔖'), btn('cross-reference', '↗'));
    }));
    add(p, group('g-comments', null, function (b) { b.appendChild(btn('comment-new', '💬')); }));
    add(p, group('g-headerfooter', null, function (b) {
      add(b,
        menuBtn('header', '▔', function (m) {
          m.appendChild(menuItem('header-edit', '✎')); m.appendChild(menuItem('header-different-first', '①'));
          m.appendChild(menuSep()); m.appendChild(menuItem('header-remove', '✕'));
        }),
        menuBtn('footer', '▁', function (m) {
          m.appendChild(menuItem('footer-edit', '✎')); m.appendChild(menuItem('footer-different-first', '①'));
          m.appendChild(menuSep()); m.appendChild(menuItem('footer-remove', '✕'));
        }),
        menuBtn('page-number', '#', function (m) {
          m.appendChild(menuItem('pagenum-top', '↑')); m.appendChild(menuItem('pagenum-bottom', '↓'));
          m.appendChild(menuItem('pagenum-format', '#')); m.appendChild(menuSep());
          m.appendChild(menuItem('pagenum-remove', '✕'));
        }));
    }));
    add(p, group('g-text', null, function (b) {
      add(b, btn('text-box', '⬚'), btn('wordart', 'A'), btn('signature-line', '✍'),
        btn('date-time', '🕐'), btn('object', '⬢'));
    }));
    add(p, group('g-symbols', null, function (b) {
      add(b, btn('equation', 'π'),
        menuBtn('symbol', 'Ω', function (m) {
          ['symbol-copyright','symbol-registered','symbol-trademark','symbol-degree','symbol-section'].forEach(function (k) { m.appendChild(menuItem(k, 'Ω')); });
          m.appendChild(menuSep()); m.appendChild(menuItem('symbol-more', '…'));
        }));
    }));
    return p;
  }

  function paneLayout() {
    curTab = 'layout';
    var p = h('div', 'word-pane'); p.setAttribute('data-word-pane', 'layout');
    add(p, group('g-pagesetup', 'page-setup', function (b) {
      add(b,
        menuBtn('margins', '▭', function (m) {
          ['margin-normal','margin-narrow','margin-wide'].forEach(function (k) { m.appendChild(menuItem(k, '▭')); });
          m.appendChild(menuSep()); m.appendChild(menuItem('margin-custom', '⚙'));
        }),
        menuBtn('orientation', '⟳', function (m) {
          m.appendChild(menuItem('orientation-portrait', '▯')); m.appendChild(menuItem('orientation-landscape', '▭'));
        }),
        menuBtn('page-size', '▤', function (m) {
          ['size-a4','size-letter','size-legal','size-a5'].forEach(function (k) { m.appendChild(menuItem(k, '▤')); });
        }),
        menuBtn('columns', '▥', function (m) {
          ['columns-1','columns-2','columns-3'].forEach(function (k) { m.appendChild(menuItem(k, '▥')); });
          m.appendChild(menuSep()); m.appendChild(menuItem('columns-more', '⚙'));
        }),
        menuBtn('breaks', '⤵', function (m) {
          m.appendChild(menuItem('break-page', '▢')); m.appendChild(menuItem('break-column', '▥'));
          m.appendChild(menuItem('break-section', '§'));
        }),
        menuBtn('line-numbers', '#≡', function (m) {
          ['line-numbers-none','line-numbers-continuous','line-numbers-restart'].forEach(function (k) { m.appendChild(menuItem(k, '#')); });
        }),
        btn('hyphenation', 'A-'), btn('page-setup', '⚙'));
    }));
    add(p, group('g-paragraph', 'paragraph-options', function (b) {
      add(b, numInput('indent-left', '0'), numInput('indent-right', '0'),
        numInput('spacing-before', '0', '1'), numInput('spacing-after', '8', '1'));
    }));
    add(p, group('g-arrange', 'arrange-options', function (b) {
      var c = col();
      add(c, add(row(),
        menuBtn('position', '⬚', function (m) {
          ['position-inline','position-wrap-square','position-behind','position-front'].forEach(function (k) { m.appendChild(menuItem(k, '⬚')); });
        }, { small: true }),
        menuBtn('text-wrap', '☰◇', function (m) {
          ['wrap-square','wrap-tight','wrap-top-bottom','wrap-behind','wrap-front'].forEach(function (k) { m.appendChild(menuItem(k, '◇')); });
        }, { small: true }),
        menuBtn('align-objects', '⇥⬚', function (m) {
          ['align-obj-left','align-obj-center','align-obj-right','align-obj-top','align-obj-middle','align-obj-bottom'].forEach(function (k) { m.appendChild(menuItem(k, '⬚')); });
        }, { small: true })));
      add(c, add(row(),
        btn('group-objects', '⧉', { small: true }),
        menuBtn('rotate', '⟳', function (m) {
          ['rotate-right','rotate-left','rotate-180','flip-horizontal','flip-vertical'].forEach(function (k) { m.appendChild(menuItem(k, '⟳')); });
        }, { small: true }),
        btn('bring-front', '⬆', { small: true }), btn('send-back', '⬇', { small: true }),
        btn('selection-pane', '☰', { small: true })));
      b.appendChild(c);
    }));
    return p;
  }

  function paneReferences() {
    curTab = 'references';
    var p = h('div', 'word-pane'); p.setAttribute('data-word-pane', 'references');
    add(p, group('g-toc', null, function (b) {
      add(b, btn('toc-insert', '☰'), btn('toc-update', '↻'), btn('toc-remove', '✕'));
    }));
    add(p, group('g-notes', null, function (b) {
      add(b, btn('footnote-insert', '¹'), btn('endnote-insert', 'ⁱ'), btn('notes-show', '👁'));
    }));
    add(p, group('g-citations', null, function (b) {
      var c = col();
      add(c, add(row(), btn('citation-insert', '❝', { small: true }), btn('sources-manage', '🗂', { small: true }), btn('bibliography', '📚', { small: true })));
      var lab = h('label', 'word-num'); lab.appendChild(labelSpan('citation-style'));
      lab.appendChild(selectEl('citation-style', ['APA','MLA','Chicago','ABNT','Vancouver'], { value: 'APA' }));
      c.appendChild(lab);
      b.appendChild(c);
    }));
    return p;
  }

  function paneReview() {
    curTab = 'review';
    var p = h('div', 'word-pane'); p.setAttribute('data-word-pane', 'review');
    add(p, group('g-proofing', null, function (b) {
      add(b, btn('editor', '✓'), btn('spelling-grammar', 'abc✓'), btn('thesaurus', '📖'),
        btn('word-count', '#'), btn('accessibility', '♿'));
    }));
    add(p, group('g-language', null, function (b) {
      add(b, btn('translate', '🌐'), btn('language', '文A'));
    }));
    add(p, group('g-comments', null, function (b) {
      var c = col();
      add(c, add(row(), btn('comment-new', '💬', { small: true }), btn('comment-delete', '🗑', { small: true })));
      add(c, add(row(), btn('comment-previous', '◀', { small: true }), btn('comment-next', '▶', { small: true }), btn('comments-show', '👁', { small: true })));
      b.appendChild(c);
    }));
    add(p, group('g-tracking', null, function (b) {
      var c = col();
      add(c, add(row(),
        btn('track-changes', '✎', { small: true }),
        splitBtn('change-accept', '✓', function (m) {
          m.appendChild(menuItem('accept-all', '✓✓')); m.appendChild(menuItem('accept-next', '✓▶'));
        }, { small: true }),
        splitBtn('change-reject', '✕', function (m) {
          m.appendChild(menuItem('reject-all', '✕✕')); m.appendChild(menuItem('reject-next', '✕▶'));
        }, { small: true })));
      var lab = h('label', 'word-num'); lab.appendChild(labelSpan('markup-display'));
      lab.appendChild(selectEl('markup-display', [
        ['simple', t('markup-simple'), 'markup-simple'], ['all', t('markup-all'), 'markup-all'], ['none', t('markup-none'), 'markup-none']
      ], { value: 'simple' }));
      add(c, add(row(), lab, btn('compare', '⇋', { small: true }), btn('protect', '🔒', { small: true })));
      b.appendChild(c);
    }));
    return p;
  }

  function paneView() {
    curTab = 'view';
    var p = h('div', 'word-pane'); p.setAttribute('data-word-pane', 'view');
    add(p, group('g-views', null, function (b) {
      add(b, btn('reading-mode', '📖'), btn('print-layout', '▤'), btn('web-layout', '🌐'),
        btn('outline-view', '☰'), btn('draft-view', '✎'));
    }));
    add(p, group('g-show', null, function (b) {
      add(b, btn('ruler-toggle', '📏'), btn('gridlines', '▦'), btn('navigation-pane', '🧭'));
    }));
    add(p, group('g-zoom', null, function (b) {
      var c = col();
      add(c, add(row(), btn('zoom-dialog', '🔍', { small: true }), btn('zoom-100', '100%', { small: true })));
      add(c, add(row(), btn('zoom-one-page', '▢', { small: true }), btn('zoom-multiple-pages', '▦', { small: true }), btn('zoom-page-width', '⇔', { small: true })));
      b.appendChild(c);
    }));
    add(p, group('g-window', null, function (b) {
      add(b, btn('new-window', '🗔'), btn('arrange-all', '▦'), btn('split-window', '⊟'), btn('macros', '⚙'));
    }));
    return p;
  }

  function paneHelp() {
    curTab = 'help';
    var p = h('div', 'word-pane'); p.setAttribute('data-word-pane', 'help');
    add(p, group('g-help', null, function (b) {
      add(b, btn('help', '?'), btn('training', '🎓'), btn('whats-new', '✦'),
        btn('feedback', '💌'), btn('shortcuts', '⌨'));
    }));
    return p;
  }

  /* ---------------- Cabeçalho, abas, status ---------------- */
  function headBtn(cmd, icon, o) {
    o = o || {};
    curTab = 'header'; curGroup = 'g-share';
    register(cmd, 'button', o.labelKey);
    var b = h('button', 'word-head-btn' + (o.cls ? ' ' + o.cls : ''));
    b.type = 'button'; b.setAttribute('data-word-cmd', cmd);
    b.title = t(o.labelKey || cmd); b.setAttribute('aria-label', t(o.labelKey || cmd));
    if (icon) { var i = h('span', 'word-ico', icon); i.setAttribute('aria-hidden', 'true'); b.appendChild(i); }
    b.appendChild(labelSpan(o.labelKey || cmd));
    return b;
  }
  function buildHeader(titleEl, statusEl) {
    var head = h('div', 'word-header');
    var logo = h('div', 'word-logo', '🌙'); logo.setAttribute('aria-hidden', 'true');
    head.appendChild(logo);
    var tb = h('div', 'word-titlebox');
    tb.appendChild(titleEl); tb.appendChild(statusEl);
    head.appendChild(tb);
    curTab = 'header'; curGroup = 'g-editing'; register('tool-search', 'input');
    var search = h('div', 'word-search');
    var sico = h('span', 'word-search-ico', '⌕'); sico.setAttribute('aria-hidden', 'true');
    var sin = h('input'); sin.type = 'search';
    sin.setAttribute('data-word-input', 'tool-search');
    sin.placeholder = t('tool-search'); sin.setAttribute('aria-label', t('tool-search'));
    var results = h('div', 'word-search-results'); results.hidden = true;
    results.setAttribute('role', 'listbox');
    search.appendChild(sico); search.appendChild(sin); search.appendChild(results);
    head.appendChild(search);
    els.searchInput = sin; els.searchResults = results;
    sin.addEventListener('input', function () { renderSearch(sin.value); });
    sin.addEventListener('focus', function () { if (sin.value.trim()) renderSearch(sin.value); });
    sin.addEventListener('keydown', function (e) { if (e.key === 'Escape') { results.hidden = true; sin.blur(); } });

    var actions = h('div', 'word-head-actions');
    actions.appendChild(headBtn('settings', '⚙'));
    actions.appendChild(headBtn('comments', '💬'));
    curTab = 'header'; curGroup = 'g-share'; register('mode', 'select');
    var mode = h('select', 'word-mode-select');
    mode.setAttribute('data-word-select', 'mode');
    mode.title = t('mode'); mode.setAttribute('aria-label', t('mode'));
    [['edit','mode-edit'],['review','mode-review'],['view','mode-view']].forEach(function (m) {
      var op = h('option', '', t(m[1])); op.value = m[0]; op.setAttribute('data-label-key', m[1]);
      mode.appendChild(op);
    });
    els.modeSelect = mode;
    actions.appendChild(mode);
    actions.appendChild(headBtn('share', '↗', { cls: 'word-share' }));
    var acct = headBtn('account', null);
    var av = h('span', 'word-avatar', 'A'); av.setAttribute('aria-hidden', 'true');
    acct.insertBefore(av, acct.firstChild);
    actions.appendChild(acct);
    head.appendChild(actions);
    return head;
  }
  function renderSearch(q) {
    q = (q || '').trim().toLowerCase();
    var box = els.searchResults;
    box.innerHTML = '';
    if (!q) { box.hidden = true; return; }
    var hits = COMMANDS.filter(function (c) {
      return c.id.toLowerCase().indexOf(q) >= 0 ||
        ['pt','en','es'].some(function (l) { return (LABELS[l][c.labelKey] || '').toLowerCase().indexOf(q) >= 0; });
    }).slice(0, 12);
    if (!hits.length) box.appendChild(h('div', 'word-search-empty', t('search-none')));
    hits.forEach(function (c) {
      var b = h('button');
      b.type = 'button'; b.setAttribute('data-word-cmd', c.id); b.setAttribute('data-word-search-hit', c.tab);
      b.appendChild(h('span', '', t(c.labelKey)));
      b.appendChild(h('small', '', t('tab-' + (c.tab === 'header' || c.tab === 'status' || c.tab === 'panel' ? 'home' : c.tab))));
      box.appendChild(b);
    });
    box.hidden = false;
  }

  var TABS = ['file','home','insert','layout','references','review','view','help'];
  function buildTabs() {
    var bar = h('div', 'word-tabs'); bar.setAttribute('role', 'tablist');
    TABS.forEach(function (tab) {
      var b = h('button', 'word-tab' + (tab === 'file' ? ' word-tab-file' : ''));
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('data-word-tab', tab);
      b.setAttribute('aria-selected', tab === 'home' ? 'true' : 'false');
      b.appendChild(labelSpan('tab-' + tab));
      b.addEventListener('click', function () {
        if (tab === 'file') { openBackstage(); fire('file-backstage', {}, b); }
        else setTab(tab);
      });
      bar.appendChild(b);
    });
    curTab = 'file'; curGroup = 'g-open'; register('file-backstage', 'button', 'tab-file');
    return bar;
  }
  function setTab(tab) {
    if (!mounted || TABS.indexOf(tab) < 0 || tab === 'file') { if (tab === 'file') openBackstage(); return; }
    closeMenus();
    els.tabs.querySelectorAll('[data-word-tab]').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-word-tab') === tab ? 'true' : 'false');
    });
    els.ribbon.querySelectorAll('[data-word-pane]').forEach(function (p) {
      p.classList.toggle('is-open', p.getAttribute('data-word-pane') === tab);
    });
    els.currentTab = tab;
  }

  function statusBtn(cmd, cls, labelKey) {
    curTab = 'status'; curGroup = 'g-zoom';
    register(cmd, 'button', labelKey);
    var b = h('button', 'word-status-btn' + (cls ? ' ' + cls : ''));
    b.type = 'button'; b.setAttribute('data-word-cmd', cmd);
    b.title = t(labelKey || cmd); b.setAttribute('aria-label', t(labelKey || cmd));
    return b;
  }
  function buildStatusbar() {
    var bar = h('div', 'word-statusbar');
    els.stPage = statusBtn('page-status'); bar.appendChild(els.stPage);
    els.stWords = statusBtn('word-count'); bar.appendChild(els.stWords);
    bar.appendChild(h('span', 'word-status-sep'));
    els.stLang = statusBtn('language', 'word-status-hide-sm'); bar.appendChild(els.stLang);
    els.stEditor = statusBtn('editor', 'word-status-hide-sm');
    els.stEditor.appendChild(h('span', '', '✓ ')); els.stEditor.appendChild(labelSpan('editor'));
    bar.appendChild(els.stEditor);
    bar.appendChild(h('span', 'word-status-spacer'));
    els.stSeparate = statusBtn('pages-separate'); els.stSeparate.textContent = '▤▤';
    els.stContinuous = statusBtn('pages-continuous'); els.stContinuous.textContent = '▤';
    bar.appendChild(els.stSeparate); bar.appendChild(els.stContinuous);
    bar.appendChild(h('span', 'word-status-sep'));
    var zoom = h('div', 'word-zoom');
    var minus = statusBtn('zoom-out'); minus.textContent = '−'; zoom.appendChild(minus);
    curTab = 'status'; register('zoom', 'input', 'zoom-percent');
    var slider = h('input'); slider.type = 'range'; slider.min = '30'; slider.max = '250'; slider.value = '100';
    slider.setAttribute('data-word-input', 'zoom');
    slider.setAttribute('aria-label', t('zoom-percent')); slider.title = t('zoom-percent');
    els.zoomSlider = slider; zoom.appendChild(slider);
    var plus = statusBtn('zoom-in'); plus.textContent = '+'; zoom.appendChild(plus);
    els.stZoomPct = statusBtn('zoom-percent', 'word-zoom-pct'); zoom.appendChild(els.stZoomPct);
    els.stZoomFit = statusBtn('zoom-fit'); els.stZoomFit.textContent = '⛶'; zoom.appendChild(els.stZoomFit);
    bar.appendChild(zoom);
    return bar;
  }

  /* ---------------- Backstage (Arquivo) ---------------- */
  function bsRow(cmd, icon, sub) {
    var b = h('button', 'word-bs-row');
    b.type = 'button'; b.setAttribute('data-word-cmd', cmd);
    b.title = t(cmd); b.setAttribute('aria-label', t(cmd));
    var i = h('span', 'word-ico', icon); i.setAttribute('aria-hidden', 'true'); b.appendChild(i);
    var tx = h('span'); tx.appendChild(labelSpan(cmd));
    if (sub) tx.appendChild(h('small', '', sub));
    b.appendChild(tx);
    b.appendChild(h('span', 'word-bs-chev', '›'));
    return b;
  }
  function bsSection(key, subKey, build) {
    var s = h('section', 'word-bs-section'); s.setAttribute('data-bs-section', key);
    var title = h('h2', '', t(key)); title.setAttribute('data-label-key', key); s.appendChild(title);
    var sub = h('p', 'word-bs-sub', t(subKey)); sub.setAttribute('data-label-key', subKey); s.appendChild(sub);
    build(s);
    return s;
  }
  function buildBackstage() {
    curTab = 'file';
    var bs = h('div', 'word-backstage'); bs.id = 'wordBackstage'; bs.hidden = true;
    bs.setAttribute('role', 'dialog'); bs.setAttribute('aria-modal', 'true'); bs.setAttribute('aria-label', t('tab-file'));
    var nav = h('nav', 'word-backstage-nav');
    nav.appendChild(h('div', 'word-logo', '🌙'));
    curGroup = 'g-open'; register('backstage-back', 'button');
    var back = h('button', 'word-bs-nav-btn');
    back.type = 'button'; back.setAttribute('data-word-cmd', 'backstage-back');
    back.appendChild(h('span', '', '←')); back.appendChild(labelSpan('backstage-back'));
    nav.appendChild(back);
    var sections = [
      ['g-new','bs-new-sub'],['g-open','bs-open-sub'],['g-share','bs-share-sub'],
      ['g-export','bs-export-sub'],['g-info','bs-info-sub']
    ];
    sections.forEach(function (sec, idx) {
      var b = h('button', 'word-bs-nav-btn');
      b.type = 'button'; b.setAttribute('data-bs-nav', sec[0]);
      b.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      b.appendChild(labelSpan(sec[0]));
      b.addEventListener('click', function () { showBsSection(sec[0]); });
      nav.appendChild(b);
    });
    bs.appendChild(nav);
    var main = h('div', 'word-backstage-main');

    curGroup = 'g-new';
    main.appendChild(bsSection('g-new', 'bs-new-sub', function (s) {
      var grid = h('div', 'word-bs-grid');
      [['file-new-blank'],['template-letter'],['template-resume'],['template-report'],
       ['template-essay'],['template-newsletter'],['template-meeting']].forEach(function (tpl) {
        register(tpl[0], 'template');
        var card = h('button', 'word-template');
        card.type = 'button'; card.setAttribute('data-word-cmd', tpl[0]);
        card.title = t(tpl[0]); card.setAttribute('aria-label', t(tpl[0]));
        var pg = h('span', 'word-template-page');
        pg.appendChild(h('i')); pg.appendChild(h('i')); pg.appendChild(h('i'));
        card.appendChild(pg); card.appendChild(labelSpan(tpl[0]));
        grid.appendChild(card);
      });
      s.appendChild(grid);
    }));
    curGroup = 'g-open';
    main.appendChild(bsSection('g-open', 'bs-open-sub', function (s) {
      register('file-open-recent', 'button');
      els.recentsList = h('div', 'word-bs-list');
      s.appendChild(els.recentsList);
      var list = h('div', 'word-bs-list'); list.style.marginTop = '14px';
      register('file-open-device', 'button');
      list.appendChild(bsRow('file-open-device', '📂'));
      s.appendChild(list);
    }));
    curGroup = 'g-share';
    main.appendChild(bsSection('g-share', 'bs-share-sub', function (s) {
      var list = h('div', 'word-bs-list');
      ['file-share','share-copy-link','share-email','share-manage-access'].forEach(function (c) {
        register(c, 'button'); list.appendChild(bsRow(c, '↗'));
      });
      s.appendChild(list);
    }));
    curGroup = 'g-export';
    main.appendChild(bsSection('g-export', 'bs-export-sub', function (s) {
      var list = h('div', 'word-bs-list');
      ['file-create-copy','file-download-copy','file-save-as','file-rename',
       'file-version-history','export-pdf'].forEach(function (c) {
        register(c, 'button'); list.appendChild(bsRow(c, '▤'));
      });
      register('export-other', 'menu');
      var other = bsRow('export-other', '⇩');
      other.setAttribute('data-word-menu', '1'); other.setAttribute('aria-haspopup', 'true');
      other._wordMenu = makeMenu(function (m) {
        ['export-doc','export-html','export-txt','export-md'].forEach(function (c) {
          register(c, 'menu-item'); m.appendChild(menuItem(c, '▤'));
        });
      });
      list.appendChild(other);
      register('file-print', 'button'); list.appendChild(bsRow('file-print', '🖨'));
      s.appendChild(list);
    }));
    curGroup = 'g-info';
    main.appendChild(bsSection('g-info', 'bs-info-sub', function (s) {
      var list = h('div', 'word-bs-list');
      ['file-page-setup','file-properties','file-close'].forEach(function (c) {
        register(c, 'button'); list.appendChild(bsRow(c, 'ℹ'));
      });
      s.appendChild(list);
    }));
    bs.appendChild(main);
    els.backstage = bs;
    return bs;
  }
  function showBsSection(key) {
    els.backstage.querySelectorAll('[data-bs-nav]').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-bs-nav') === key ? 'true' : 'false');
    });
    els.backstage.querySelectorAll('[data-bs-section]').forEach(function (s) {
      s.classList.toggle('is-open', s.getAttribute('data-bs-section') === key);
    });
  }
  function openBackstage() {
    if (!els.backstage) return;
    renderRecents(getState().recents || lastState.recents || []);
    els.backstage.hidden = false;
    showBsSection('g-new');
    var back = els.backstage.querySelector('[data-word-cmd="backstage-back"]');
    if (back) back.focus();
  }
  function closeBackstage() { if (els.backstage) els.backstage.hidden = true; }
  function renderRecents(recents) {
    if (!els.recentsList) return;
    var json = JSON.stringify(recents || []);
    if (json === recentsJSON) return;
    recentsJSON = json;
    els.recentsList.innerHTML = '';
    if (!recents || !recents.length) {
      var e = h('div', 'word-bs-empty', t('recents-empty'));
      e.setAttribute('data-label-key', 'recents-empty');
      els.recentsList.appendChild(e);
      return;
    }
    recents.forEach(function (r, idx) {
      var title = typeof r === 'string' ? r : (r.title || r.name || ('Documento ' + (idx + 1)));
      var b = h('button', 'word-bs-row');
      b.type = 'button'; b.setAttribute('data-word-cmd', 'file-open-recent');
      b.setAttribute('data-index', idx);
      if (r && r.id != null) b.setAttribute('data-id', r.id);
      b.title = title; b.setAttribute('aria-label', title);
      var i = h('span', 'word-ico', '🌙'); i.setAttribute('aria-hidden', 'true'); b.appendChild(i);
      var tx = h('span', '', title);
      if (r && (r.updatedAt || r.date)) tx.appendChild(h('small', '', String(r.updatedAt || r.date)));
      b.appendChild(tx); b.appendChild(h('span', 'word-bs-chev', '›'));
      els.recentsList.appendChild(b);
    });
  }

  /* ---------------- Painel lateral ---------------- */
  var PANEL_TABS = ['navigation','find','replace','headings'];
  function buildPanel() {
    curTab = 'panel'; curGroup = 'g-editing';
    /* Pré-registra comandos do painel p/ busca/COMMANDS completos na montagem. */
    ['find-next','find-previous','replace-one','replace-all','comment-reply','comment-resolve',
     'settings-language','settings-theme','settings-autosave','account-profile','account-sign-out']
      .forEach(function (c) { register(c, 'button'); });
    register('match-case', 'input'); register('whole-word', 'input');
    register('find-text', 'input', 'find-placeholder');
    register('replace-text', 'input', 'replace-placeholder');
    register('heading-go', 'button', 'panel-headings');
    var panel = h('aside', 'word-panel'); panel.id = 'wordPanel'; panel.hidden = true;
    panel.setAttribute('aria-label', t('panel'));
    var head = h('div', 'word-panel-head');
    els.panelTitle = h('h2', '', t('panel-navigation'));
    head.appendChild(els.panelTitle);
    register('panel-close', 'button');
    var close = h('button', 'word-panel-close', '✕');
    close.type = 'button'; close.setAttribute('data-word-cmd', 'panel-close');
    close.title = t('panel-close'); close.setAttribute('aria-label', t('panel-close'));
    head.appendChild(close);
    panel.appendChild(head);
    var tabs = h('div', 'word-panel-tabs'); tabs.setAttribute('role', 'tablist');
    PANEL_TABS.forEach(function (name) {
      var cmd = 'panel-' + name;
      register(cmd, 'panel-tab');
      var b = h('button', 'word-panel-tab');
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('data-word-cmd', cmd); b.setAttribute('data-panel-tab', name);
      b.setAttribute('aria-selected', name === 'navigation' ? 'true' : 'false');
      b.appendChild(labelSpan(cmd));
      tabs.appendChild(b);
    });
    panel.appendChild(tabs);
    els.panelBody = h('div', 'word-panel-body');
    panel.appendChild(els.panelBody);
    els.panel = panel;
    return panel;
  }
  function panelBtn(cmd, primary, labelKey) {
    curTab = 'panel'; register(cmd, 'button', labelKey);
    var b = h('button', 'word-panel-btn' + (primary ? ' primary' : ''));
    b.type = 'button'; b.setAttribute('data-word-cmd', cmd);
    b.title = t(labelKey || cmd); b.setAttribute('aria-label', t(labelKey || cmd));
    b.appendChild(labelSpan(labelKey || cmd));
    return b;
  }
  function panelField(name, placeholderKey, type) {
    curTab = 'panel'; register(name, 'input', placeholderKey);
    var lab = h('label', 'word-panel-field');
    lab.appendChild(labelSpan(placeholderKey));
    var inp = h('input'); inp.type = type || 'search';
    inp.setAttribute('data-word-input', name);
    inp.placeholder = t(placeholderKey); inp.setAttribute('aria-label', t(placeholderKey));
    lab.appendChild(inp);
    return lab;
  }
  function headingsFromDoc() {
    var out = [];
    var outline = document.getElementById('odOutline');
    if (outline) {
      outline.querySelectorAll('button,a,li,[data-heading]').forEach(function (n) {
        var tx = (n.textContent || '').trim(); if (tx) out.push(tx);
      });
      if (!out.length) (outline.textContent || '').split('\n').forEach(function (line) {
        if (line.trim()) out.push(line.trim());
      });
    }
    if (!out.length) {
      var body = document.getElementById('odBody');
      if (body) body.querySelectorAll('h1,h2,h3').forEach(function (n) {
        var tx = (n.textContent || '').trim(); if (tx) out.push(tx);
      });
    }
    return out;
  }
  function renderPanel(name) {
    panelName = name;
    var body = els.panelBody;
    body.innerHTML = '';
    els.panel.querySelectorAll('[data-panel-tab]').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-panel-tab') === name ? 'true' : 'false');
    });
    var titleKey = PANEL_TABS.indexOf(name) >= 0 ? 'panel-' + name
      : (LABELS.pt[name] ? name : 'panel-navigation');
    els.panelTitle.textContent = t(titleKey);
    els.panelTitle.setAttribute('data-label-key', titleKey);
    var state = Object.assign({}, lastState, getState());

    if (name === 'find' || name === 'replace') {
      body.appendChild(panelField('find-text', 'find-placeholder'));
      if (name === 'replace') body.appendChild(panelField('replace-text', 'replace-placeholder', 'text'));
      ['match-case','whole-word'].forEach(function (k) {
        curTab = 'panel'; register(k, 'input');
        var lab = h('label', 'word-check');
        var cb = h('input'); cb.type = 'checkbox'; cb.setAttribute('data-word-input', k);
        lab.appendChild(cb); lab.appendChild(labelSpan(k));
        body.appendChild(lab);
      });
      var acts = h('div', 'word-panel-actions');
      acts.appendChild(panelBtn('find-previous'));
      acts.appendChild(panelBtn('find-next', true));
      if (name === 'replace') { acts.appendChild(panelBtn('replace-one')); acts.appendChild(panelBtn('replace-all')); }
      body.appendChild(acts);
      return;
    }
    if (name === 'navigation' || name === 'headings') {
      var heads = (state.headings && state.headings.length) ? state.headings : headingsFromDoc();
      if (!heads.length) {
        var e = h('div', 'word-panel-empty', t('headings-empty'));
        e.setAttribute('data-label-key', 'headings-empty');
        body.appendChild(e);
      } else {
        var list = h('div', 'word-panel-list');
        heads.forEach(function (tx, idx) {
          curTab = 'panel'; register('heading-go', 'button', 'panel-headings');
          var b = h('button', '', typeof tx === 'string' ? tx : (tx.text || tx.title || ''));
          b.type = 'button'; b.setAttribute('data-word-cmd', 'heading-go'); b.setAttribute('data-index', idx);
          list.appendChild(b);
        });
        body.appendChild(list);
      }
      return;
    }
    if (name === 'comments') {
      var acts2 = h('div', 'word-panel-actions');
      acts2.appendChild(panelBtn('comment-new', true));
      body.appendChild(acts2);
      var comments = state.comments || [];
      if (!comments.length) {
        var e2 = h('div', 'word-panel-empty', t('comments-empty'));
        e2.setAttribute('data-label-key', 'comments-empty');
        body.appendChild(e2);
      } else comments.forEach(function (c, idx) {
        var card = h('div', 'word-panel-card');
        card.appendChild(h('strong', '', c.author || c.name || ''));
        card.appendChild(h('p', '', c.text || c.body || ''));
        var row2 = h('div', 'word-panel-actions');
        ['comment-reply','comment-resolve','comment-delete'].forEach(function (cmd) {
          var b = panelBtn(cmd); b.setAttribute('data-index', idx); row2.appendChild(b);
        });
        card.appendChild(row2);
        body.appendChild(card);
      });
      return;
    }
    if (name === 'editor') {
      var list2 = h('div', 'word-panel-list');
      ['spelling-grammar','accessibility','word-count','thesaurus'].forEach(function (cmd) {
        list2.appendChild(panelBtn(cmd));
      });
      body.appendChild(list2);
      return;
    }
    if (name === 'settings') {
      var list3 = h('div', 'word-panel-list');
      ['settings-language','settings-theme','settings-autosave'].forEach(function (cmd) {
        list3.appendChild(panelBtn(cmd));
      });
      body.appendChild(list3);
      return;
    }
    if (name === 'account') {
      var list4 = h('div', 'word-panel-list');
      ['account-profile','account-sign-out'].forEach(function (cmd) { list4.appendChild(panelBtn(cmd)); });
      body.appendChild(list4);
      return;
    }
    var hint = h('p', '', t('panel-hint')); hint.setAttribute('data-label-key', 'panel-hint');
    body.appendChild(hint);
    var acts3 = h('div', 'word-panel-actions');
    acts3.appendChild(panelBtn(name, true));
    body.appendChild(acts3);
  }
  function openPanel(name) {
    if (!els.panel) return;
    renderPanel(name || 'navigation');
    els.panel.hidden = false;
    requestAnimationFrame(function () { els.panel.classList.add('is-open'); });
  }
  function closePanel() {
    if (!els.panel) return;
    els.panel.classList.remove('is-open');
    setTimeout(function () { if (!els.panel.classList.contains('is-open')) els.panel.hidden = true; }, 280);
  }

  /* ---------------- Diálogo e toast ---------------- */
  function buildDialog() {
    curTab = 'panel'; curGroup = 'g-editing';
    register('dialog-ok', 'dialog-action'); register('dialog-cancel', 'dialog-action');
    var wrap = h('div', 'word-dialog-wrap'); wrap.id = 'wordDialog'; wrap.hidden = true;
    var dlg = h('div', 'word-dialog');
    dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    var head = h('div', 'word-dialog-head');
    els.dialogTitle = h('h2', '', '');
    head.appendChild(els.dialogTitle);
    register('dialog-close', 'button');
    var close = h('button', 'word-dialog-close', '✕');
    close.type = 'button'; close.setAttribute('data-word-cmd', 'dialog-close');
    close.title = t('dialog-close'); close.setAttribute('aria-label', t('dialog-close'));
    head.appendChild(close);
    dlg.appendChild(head);
    els.dialogBody = h('div', 'word-dialog-body'); dlg.appendChild(els.dialogBody);
    els.dialogFields = h('div'); dlg.appendChild(els.dialogFields);
    els.dialogActions = h('div', 'word-dialog-actions'); dlg.appendChild(els.dialogActions);
    wrap.appendChild(dlg);
    wrap.addEventListener('mousedown', function (e) { if (e.target === wrap) closeDialog(); });
    els.dialog = wrap;
    return wrap;
  }
  function showDialog(o) {
    if (!els.dialog) return;
    if (typeof o === 'string') o = { message: o };
    o = o || {};
    els.dialogTitle.textContent = o.title || t('document');
    els.dialogBody.innerHTML = '';
    if (o.html) els.dialogBody.innerHTML = o.html;
    else if (o.message || o.body) els.dialogBody.appendChild(h('p', '', o.message || o.body));
    els.dialogFields.innerHTML = '';
    (o.fields || []).forEach(function (f) {
      var lab = h('label', 'word-dialog-field', f.label || f.name);
      var inp;
      if (f.type === 'select') {
        inp = h('select');
        (f.options || []).forEach(function (op) {
          var v = Array.isArray(op) ? op[0] : op;
          var node = h('option', '', Array.isArray(op) ? op[1] : op); node.value = v;
          inp.appendChild(node);
        });
      } else if (f.type === 'textarea') inp = h('textarea');
      else { inp = h('input'); inp.type = f.type || 'text'; }
      inp.name = f.name;
      inp.setAttribute('name', f.name);
      inp.setAttribute('data-word-input', 'dialog-' + f.name);
      if (f.value != null) inp.value = f.value;
      if (f.placeholder) inp.placeholder = f.placeholder;
      lab.appendChild(inp);
      els.dialogFields.appendChild(lab);
    });
    els.dialogActions.innerHTML = '';
    var actions = o.actions && o.actions.length ? o.actions : [
      { cmd: 'dialog-cancel', label: t('dialog-cancel') },
      { cmd: 'dialog-ok', label: t('dialog-ok'), primary: true }
    ];
    dialogAction = typeof o.onAction === 'function' ? o.onAction : null;
    actions.forEach(function (a) {
      curTab = 'panel'; register(a.cmd, 'dialog-action', LABELS.pt[a.cmd] ? a.cmd : 'dialog-ok');
      var b = h('button', 'word-dialog-btn' + (a.primary ? ' primary' : ''), a.label || t(a.cmd));
      b.type = 'button'; b.setAttribute('data-word-cmd', a.cmd);
      b.setAttribute('data-dialog-action', '1');
      els.dialogActions.appendChild(b);
    });
    els.dialog.hidden = false;
    var first = els.dialog.querySelector('.word-dialog-field input,.word-dialog-field select,.word-dialog-field textarea,.word-dialog-btn.primary');
    if (first) first.focus();
  }
  function dialogValues() {
    var values = {};
    els.dialogFields.querySelectorAll('[name]').forEach(function (inp) {
      values[inp.name] = inp.type === 'checkbox' ? inp.checked : inp.value;
    });
    return values;
  }
  function closeDialog() { if (els.dialog) els.dialog.hidden = true; dialogAction = null; }

  function toast(message) {
    if (!els.toasts) return;
    var node = h('div', 'word-toast', String(message));
    node.setAttribute('role', 'status');
    els.toasts.appendChild(node);
    setTimeout(function () {
      node.classList.add('is-leaving');
      setTimeout(function () { node.remove(); }, 300);
    }, 3200);
  }

  /* ---------------- Réguas e paginação ---------------- */
  function buildRuler(horizontal) {
    var r = h('div', 'word-ruler ' + (horizontal ? 'word-ruler-h' : 'word-ruler-v'));
    r.setAttribute('aria-hidden', 'true');
    var max = horizontal ? 21 : 29;
    for (var i = 0; i <= max; i += horizontal ? 2 : 3) {
      var s = h('span', '', String(i));
      if (horizontal) s.style.left = (i * 37.8) + 'px'; else s.style.top = (i * 37.8) + 'px';
      r.appendChild(s);
    }
    return r;
  }
  function sheets() {
    return els.pages ? Array.prototype.slice.call(els.pages.querySelectorAll('.word-page-sheet')) : [];
  }
  function pageLabel(i, total) {
    return t('page-status') + ' ' + i + ' ' + t('page-of') + ' ' + total;
  }
  function decorateSheet(sheet, index, total, headerText, footerText) {
    sheet.setAttribute('data-page-number', index);
    var tag = sheet.querySelector(':scope > .word-page-tag');
    if (!tag) { tag = h('span', 'word-page-tag'); sheet.appendChild(tag); }
    tag.textContent = pageLabel(index, total);
    var num = sheet.querySelector('.word-page-number');
    if (!num) {
      var footer = sheet.querySelector('.word-page-footer,.doc-footer');
      if (footer) { num = h('span', 'word-page-number'); footer.appendChild(num); }
    }
    if (num && num.id !== 'odPageNum') num.textContent = pageLabel(index, total);
    if (num && num.id === 'odPageNum' && !num.textContent) num.textContent = pageLabel(index, total);
    /* Cabeçalho/rodapé textuais só preenchem espaços não editáveis e vazios
       ou criados por nós — nunca substituem conteúdo do usuário. */
    [['.word-page-header', headerText], ['.word-page-footer-text', footerText]].forEach(function (pair) {
      if (pair[1] == null) return;
      var slot = sheet.querySelector(pair[0]);
      if (slot && !slot.isContentEditable) slot.textContent = pair[1];
    });
  }
  function makeSheet(headerText, footerText) {
    var sheet = h('section', 'word-page-sheet');
    var head = h('header', 'word-page-header', headerText || '');
    var body = h('div', 'word-page-body');
    body.setAttribute('contenteditable', 'true');
    var foot = h('footer', 'word-page-footer');
    foot.appendChild(h('span', 'word-page-footer-text', footerText || ''));
    foot.appendChild(h('span', 'word-page-number'));
    sheet.appendChild(head); sheet.appendChild(body); sheet.appendChild(foot);
    return sheet;
  }
  /* Acrescenta/reutiliza folhas sem apagar nem substituir conteúdo existente.
     Reduzir n apenas oculta folhas extras (conteúdo preservado). */
  function setPages(n, o) {
    if (!els.pages) return sheets().length;
    o = o || {};
    n = Math.max(1, Math.round(n) || 1);
    var list = sheets();
    while (list.length < n) {
      var sheet = makeSheet(o.headerText, o.footerText);
      els.pages.appendChild(sheet);
      list.push(sheet);
    }
    list.forEach(function (sheet, i) {
      sheet.hidden = i >= n;
      decorateSheet(sheet, i + 1, n, o.headerText, o.footerText);
    });
    totalPages = n;
    if (currentPage > n) currentPage = n;
    markCurrentSheet();
    updateStatusText();
    return n;
  }
  function markCurrentSheet() {
    sheets().forEach(function (s, i) { s.classList.toggle('is-current', i + 1 === currentPage); });
  }
  function setPageView(view) {
    if (!els.pages) return;
    var continuous = view === 'continuous';
    els.pages.classList.toggle('is-continuous', continuous);
    els.pages.classList.toggle('is-separate', !continuous);
    if (els.stSeparate) els.stSeparate.classList.toggle('is-active', !continuous);
    if (els.stContinuous) els.stContinuous.classList.toggle('is-active', continuous);
  }
  function onStageScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () {
      scrollTick = false;
      var stage = els.stage, list = sheets().filter(function (s) { return !s.hidden; });
      if (!stage || !list.length) return;
      var mid = stage.getBoundingClientRect().top + stage.clientHeight / 2;
      var best = 1, bestDist = Infinity;
      list.forEach(function (s, i) {
        var r = s.getBoundingClientRect();
        var d = Math.abs((r.top + r.bottom) / 2 - mid);
        if (r.top <= mid && r.bottom >= mid) d = 0;
        if (d < bestDist) { bestDist = d; best = i + 1; }
      });
      if (best !== currentPage) {
        currentPage = best;
        markCurrentSheet();
        updateStatusText();
        fire('page-current', { page: currentPage, pages: totalPages }, stage);
      }
    });
  }
  curTab = 'status'; curGroup = 'g-zoom'; register('page-current', 'event', 'page-status');

  /* ---------------- Atualização de estado ---------------- */
  function updateStatusText() {
    if (!els.stPage) return;
    var s = lastState;
    els.stPage.textContent = pageLabel(currentPage, totalPages);
    var words = s.words != null ? s.words : (s.wordCount != null ? s.wordCount : 0);
    els.stWords.textContent = words + ' ' + t('words');
    els.stLang.textContent = s.language || s.lang || lang().toUpperCase();
    var pct = Math.round((s.zoom != null ? (s.zoom > 3 ? s.zoom : s.zoom * 100) : 100));
    els.stZoomPct.textContent = pct + '%';
    if (els.zoomSlider && document.activeElement !== els.zoomSlider) els.zoomSlider.value = pct;
    if (els.pages) els.pages.style.setProperty('--word-zoom', String(pct / 100));
  }
  function applyLabels() {
    lastLang = lang();
    var labelOf = {};
    COMMANDS.forEach(function (c) { labelOf[c.id] = c.labelKey; });
    document.querySelectorAll('.word-ui [data-label-key],.word-panel [data-label-key],' +
      '.word-backstage [data-label-key],.word-menus [data-label-key],.word-dialog-wrap [data-label-key]')
      .forEach(function (n) { n.textContent = t(n.getAttribute('data-label-key')); });
    document.querySelectorAll('[data-word-cmd]').forEach(function (el) {
      if (el.hasAttribute('data-word-color') || el.hasAttribute('data-rows') ||
          el.hasAttribute('data-word-search-hit') || el.getAttribute('data-word-cmd') === 'file-open-recent') return;
      var key = el.getAttribute('data-label-key-aria') || labelOf[el.getAttribute('data-word-cmd')];
      if (key && LABELS.pt[key]) { el.title = t(key); el.setAttribute('aria-label', t(key)); }
    });
    if (els.searchInput) {
      els.searchInput.placeholder = t('tool-search');
      els.searchInput.setAttribute('aria-label', t('tool-search'));
    }
    sheets().forEach(function (s, i) { if (!s.hidden) decorateSheet(s, i + 1, totalPages); });
    updateStatusText();
  }
  function refresh(state) {
    if (state) lastState = Object.assign({}, lastState, state);
    if (!mounted) return;
    var s = lastState;
    if (lang() !== lastLang) applyLabels();
    var titleEl = document.getElementById('odTitle');
    if (s.title != null && titleEl && document.activeElement !== titleEl) titleEl.value = s.title;
    var statusEl = document.getElementById('odStatus');
    var statusText = s.statusText != null ? s.statusText : s.status;
    if (statusText != null && statusEl) statusEl.textContent = statusText;
    if (s.mode && els.modeSelect) els.modeSelect.value = s.mode;
    if (s.pages != null && Math.round(s.pages) !== totalPages) {
      setPages(s.pages, { headerText: s.headerText, footerText: s.footerText });
    }
    if (s.page != null) {
      currentPage = Math.max(1, Math.min(totalPages, Math.round(s.page)));
      markCurrentSheet();
      if (s.scrollToPage) {
        var sheet = sheets()[currentPage - 1];
        if (sheet) (sheet.scrollIntoView&&sheet.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }
    var view = s.pageView || s.pagesView || s.viewMode;
    if (view === 'continuous' || view === 'separate') setPageView(view);
    if (s.ruler != null && els.stageWrap) els.stageWrap.classList.toggle('no-rulers', !s.ruler);
    if (s.recents) renderRecents(s.recents);
    if (s.font) { var fs = els.root.querySelector('[data-word-select="font-family"]'); if (fs) fs.value = s.font; }
    if (s.fontSize) { var fz = els.root.querySelector('[data-word-select="font-size"]'); if (fz) fz.value = String(s.fontSize); }
    var disabled = s.disabled || {}, active = s.active || [];
    document.querySelectorAll('.word-ui [data-word-cmd],.word-menus [data-word-cmd],' +
      '.word-backstage [data-word-cmd],.word-panel [data-word-cmd]').forEach(function (el) {
      var cmd = el.getAttribute('data-word-cmd');
      if (Object.prototype.hasOwnProperty.call(disabled, cmd)) {
        el.disabled = true;
        if (!el.hasAttribute('data-word-base-title')) el.setAttribute('data-word-base-title', el.title || '');
        var reason = disabled[cmd];
        el.title = el.getAttribute('data-word-base-title') + (typeof reason === 'string' && reason ? ' — ' + reason : '');
      } else if (el.disabled) {
        el.disabled = false;
        if (el.hasAttribute('data-word-base-title')) el.title = el.getAttribute('data-word-base-title');
      }
      var isActive = active.indexOf(cmd) >= 0;
      el.classList.toggle('is-active', isActive);
      if (el.classList.contains('word-btn') || el.classList.contains('word-style-card')) {
        el.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      }
    });
    if (els.panel && !els.panel.hidden && (s.comments || s.headings)) renderPanel(panelName);
    updateStatusText();
  }

  /* ---------------- Eventos ---------------- */
  function argsFrom(el) {
    var args = {};
    if (el.hasAttribute('data-rows')) args.rows = +el.getAttribute('data-rows');
    if (el.hasAttribute('data-cols')) args.cols = +el.getAttribute('data-cols');
    if (el.hasAttribute('data-word-color')) args.color = el.getAttribute('data-word-color');
    if (el.hasAttribute('data-index')) args.index = +el.getAttribute('data-index');
    if (el.hasAttribute('data-id')) args.id = el.getAttribute('data-id');
    return args;
  }
  function internal(cmd, el) {
    if (cmd === 'backstage-back') closeBackstage();
    else if (cmd === 'panel-close') closePanel();
    else if (cmd.indexOf('panel-') === 0) openPanel(cmd.slice(6));
    else if (cmd === 'comments' || cmd === 'comments-show') openPanel('comments');
    else if (cmd === 'navigation-pane') openPanel('navigation');
    else if (cmd === 'find') openPanel('find');
    else if (cmd === 'replace') openPanel('replace');
    else if (cmd === 'editor') openPanel('editor');
    else if (cmd === 'settings') openPanel('settings');
    else if (cmd === 'account') openPanel('account');
    else if (cmd === 'selection-pane') openPanel('selection-pane');
    else if (cmd === 'ruler-toggle' && els.stageWrap) els.stageWrap.classList.toggle('no-rulers');
    else if (cmd === 'pages-separate') setPageView('separate');
    else if (cmd === 'pages-continuous') setPageView('continuous');
    else if (cmd === 'zoom-in' || cmd === 'zoom-out') {
      var pct = Math.round((lastState.zoom != null ? (lastState.zoom > 3 ? lastState.zoom : lastState.zoom * 100) : 100));
      pct = Math.max(30, Math.min(250, pct + (cmd === 'zoom-in' ? 10 : -10)));
      lastState.zoom = pct / 100; updateStatusText();
    }
    else if (cmd === 'heading-go') {
      var body = document.getElementById('odBody');
      var heads = body ? body.querySelectorAll('h1,h2,h3') : [];
      var target = heads[+el.getAttribute('data-index')];
      if (target) (target.scrollIntoView&&target.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    }
    else if (/^(file-|template-|export-|share-)/.test(cmd) && cmd !== 'export-other') closeBackstage();
    if (el.hasAttribute('data-word-search-hit')) {
      var tab = el.getAttribute('data-word-search-hit');
      if (TABS.indexOf(tab) > 0) setTab(tab);
      if (els.searchResults) els.searchResults.hidden = true;
    }
  }
  function inWordUI(node) {
    return node && node.closest && node.closest('.word-ui,.word-menus,.word-panel,.word-dialog-wrap,.word-backstage');
  }
  function onClick(e) {
    var toggle = e.target.closest ? e.target.closest('[data-word-menu-toggle]') : null;
    if (toggle && inWordUI(toggle)) {
      e.preventDefault();
      toggleMenu(toggle._wordMenu, toggle);
      return;
    }
    var el = e.target.closest ? e.target.closest('[data-word-cmd]') : null;
    if (!el || !inWordUI(el)) {
      if (!e.target.closest || !e.target.closest('.word-menu,.word-search')) {
        closeMenus();
        if (els.searchResults) els.searchResults.hidden = true;
      }
      return;
    }
    if (el.disabled) return;
    var cmd = el.getAttribute('data-word-cmd');
    if (el.hasAttribute('data-dialog-action')) {
      var values = dialogValues();
      fire(cmd, { values: values }, el);
      if (dialogAction) dialogAction(cmd, values, el);
      closeDialog();
      return;
    }
    if (cmd === 'dialog-close') { fire(cmd, {}, el); closeDialog(); return; }
    var wasInMenu = !!el.closest('.word-menu');
    if (el.hasAttribute('data-word-menu') && el._wordMenu) {
      toggleMenu(el._wordMenu, el);
      fire(cmd, argsFrom(el), el);
      return;
    }
    fire(cmd, argsFrom(el), el);
    internal(cmd, el);
    if (wasInMenu) closeMenus();
  }
  function onChange(e) {
    var sel = e.target.closest ? e.target.closest('[data-word-select]') : null;
    if (sel && inWordUI(sel)) { fire(sel.getAttribute('data-word-select'), { value: sel.value }, sel); return; }
    var inp = e.target.closest ? e.target.closest('[data-word-input]') : null;
    if (!inp || !inWordUI(inp)) return;
    var name = inp.getAttribute('data-word-input');
    if (name === 'tool-search' || name === 'zoom') return;
    if (inp.type === 'color') return; /* tratado no input */
    fire(name, { value: inp.type === 'checkbox' ? inp.checked : inp.value }, inp);
  }
  function onInput(e) {
    var inp = e.target.closest ? e.target.closest('[data-word-input]') : null;
    if (!inp || !inWordUI(inp)) return;
    var name = inp.getAttribute('data-word-input');
    if (name === 'zoom') {
      lastState.zoom = (+inp.value) / 100;
      updateStatusText();
      fire('zoom', { value: +inp.value, zoom: (+inp.value) / 100 }, inp);
    } else if (inp.type === 'color') {
      inp.setAttribute('data-word-color', inp.value);
      fire(name.replace(/-custom$/, ''), { color: inp.value }, inp);
    }
  }
  function onKeydown(e) {
    if (e.key !== 'Escape') return;
    if (openMenuEl) closeMenus();
    else if (els.dialog && !els.dialog.hidden) closeDialog();
    else if (els.backstage && !els.backstage.hidden) closeBackstage();
    else if (els.panel && !els.panel.hidden) closePanel();
  }

  /* ---------------- Montagem ---------------- */
  function ensureDocSkeleton(container) {
    var stage = document.getElementById('odStage');
    if (!stage) {
      stage = h('div', 'doc-stage'); stage.id = 'odStage';
      var ruler = h('div', 'doc-ruler'); ruler.id = 'odRuler';
      var page = h('div', 'doc-page'); page.id = 'odPage';
      var head = h('div', 'doc-header');
      var odHeader = h('span'); odHeader.id = 'odHeader'; odHeader.contentEditable = 'true';
      head.appendChild(odHeader);
      var body = h('div', 'doc-body'); body.id = 'odBody'; body.contentEditable = 'true';
      var foot = h('div', 'doc-footer');
      var odFooter = h('span'); odFooter.id = 'odFooter'; odFooter.contentEditable = 'true';
      var odPageNum = h('span'); odPageNum.id = 'odPageNum';
      foot.appendChild(odFooter); foot.appendChild(odPageNum);
      page.appendChild(head); page.appendChild(body); page.appendChild(foot);
      stage.appendChild(ruler); stage.appendChild(page);
      container.appendChild(stage);
    }
    if (!document.getElementById('odTitle')) {
      var title = h('input', 'title-input'); title.id = 'odTitle';
      container.insertBefore(title, container.firstChild);
    }
    if (!document.getElementById('odStatus')) {
      var st = h('span', 'of-status'); st.id = 'odStatus';
      container.insertBefore(st, container.firstChild);
    }
    return stage;
  }
  function mount(newOpts) {
    opts = Object.assign({}, opts, newOpts || {});
    if (mounted && els.root && document.body.contains(els.root)) { refresh(getState()); return api; }
    if (mounted) { /* rebuild do editor (ex.: troca de idioma) removeu a faixa: remonta */
      mounted = false;
      document.querySelectorAll('.word-panel,.word-dialog,.word-backstage,.word-menus,.word-toasts')
        .forEach(function (n) { n.remove(); });
    }
    var container = opts.root || opts.container || document.getElementById('docs');
    if (typeof container === 'string') container = document.querySelector(container);
    var stage0 = document.getElementById('odStage');
    if (!container) container = stage0 ? stage0.parentNode : document.body;
    els.container = container;
    var stage = ensureDocSkeleton(container);
    els.stage = stage;
    var titleEl = document.getElementById('odTitle');
    var statusEl = document.getElementById('odStatus');
    titleEl.setAttribute('aria-label', t('document'));

    els.menus = h('div', 'word-menus');
    els.toasts = h('div', 'word-toasts');

    var root = h('div', 'word-ui');
    root.appendChild(buildHeader(titleEl, statusEl));
    els.tabs = buildTabs();
    root.appendChild(els.tabs);
    els.ribbon = h('div', 'word-ribbon');
    [paneHome(), paneInsert(), paneLayout(), paneReferences(), paneReview(), paneView(), paneHelp()]
      .forEach(function (p) { els.ribbon.appendChild(p); });
    root.appendChild(els.ribbon);
    els.root = root;

    var parent = stage.parentNode;
    parent.insertBefore(root, stage);

    /* Réguas ao redor da stage existente (odRuler interno é preservado). */
    var wrap = h('div', 'word-stage-wrap');
    parent.insertBefore(wrap, stage);
    wrap.appendChild(h('div', 'word-ruler-corner'));
    wrap.appendChild(buildRuler(true));
    wrap.appendChild(buildRuler(false));
    wrap.appendChild(stage);
    els.stageWrap = wrap;

    /* Paginação: #odPage vira a primeira folha dentro de .word-pages. */
    var page = document.getElementById('odPage');
    var pages = h('div', 'word-pages is-separate');
    if (page && page.parentNode === stage) {
      stage.insertBefore(pages, page);
      page.classList.add('word-page-sheet');
      pages.appendChild(page);
      var dh = page.querySelector('.doc-header'); if (dh) dh.classList.add('word-page-header');
      var df = page.querySelector('.doc-footer'); if (df) df.classList.add('word-page-footer');
      var pn = document.getElementById('odPageNum'); if (pn) pn.classList.add('word-page-number');
    } else if (page) {
      page.classList.add('word-page-sheet');
      page.parentNode.insertBefore(pages, page);
      pages.appendChild(page);
    } else {
      stage.appendChild(pages);
      pages.appendChild(makeSheet());
    }
    els.pages = pages;

    els.statusbar = buildStatusbar();
    els.statusbar.classList.add('word-ui');
    parent.insertBefore(els.statusbar, wrap.nextSibling);

    /* Oculta a interface antiga sem remover nós/IDs. */
    container.querySelectorAll('.of-head,.of-ribbon,.doc-find').forEach(function (n) {
      if (!root.contains(n)) n.classList.add('word-hidden-old');
    });

    document.body.appendChild(buildPanel());
    document.body.appendChild(buildDialog());
    document.body.appendChild(buildBackstage());
    document.body.appendChild(els.menus);
    document.body.appendChild(els.toasts);
    collectMenus(root);
    collectMenus(els.backstage);

    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', closeMenus);
    stage.addEventListener('scroll', onStageScroll, { passive: true });
    window.addEventListener('scroll', onStageScroll, { passive: true });

    mounted = true;
    setTab('home');
    var initial = getState();
    totalPages = Math.max(1, Math.round(initial.pages || 1));
    setPages(totalPages, { headerText: initial.headerText, footerText: initial.footerText });
    setPageView(initial.pageView || initial.pagesView || 'separate');
    refresh(initial);
    return api;
  }

  var api = {
    mount: mount,
    refresh: refresh,
    setTab: setTab,
    openPanel: openPanel,
    closePanel: closePanel,
    showDialog: showDialog,
    closeDialog: closeDialog,
    toast: toast,
    setPages: setPages,
    setPageView: setPageView,
    openBackstage: openBackstage,
    closeBackstage: closeBackstage,
    COMMANDS: COMMANDS,
    LABELS: LABELS
  };
  window.LunexiaWordUI = api;
})();
