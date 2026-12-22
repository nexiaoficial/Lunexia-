/* Lunexia v129 · LX129-AA-8M4Q2 · Criadora: Amanda Ashiley · Todos os direitos reservados. */
/* Lunexia — Central de Ajuda + suporte rápido de respostas.
   Identidade lunar própria; conteúdo honesto, sem prometer o que a
   plataforma estática ainda não faz. */
(function(){
'use strict';
if(window.LunexiaHelp)return;
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}
 l=String(l).slice(0,2);return ['pt','en','es'].indexOf(l)>=0?l:'pt';}
function L(pt,en,es){return lang()==='en'?en:(lang()==='es'?es:pt);}
function T(arr){return lang()==='en'?arr[1]:(lang()==='es'?arr[2]:arr[0]);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function icon(name){return window.LunexiaIcons?window.LunexiaIcons.svg(name,'small'):'🌙';}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}

var CATS=[
 {key:'start',icon:'home',title:['Primeiros passos','Getting started','Primeros pasos']},
 {key:'docs',icon:'doc',title:['Documentos','Documents','Documentos']},
 {key:'sheets',icon:'sheet',title:['Planilhas','Spreadsheets','Hojas de cálculo']},
 {key:'slides',icon:'slides',title:['Apresentações','Presentations','Presentaciones']},
 {key:'ai',icon:'lunia',title:['Experiências com IA','AI experiences','Experiencias con IA']},
 {key:'account',icon:'drafts',title:['Conta e privacidade','Account & privacy','Cuenta y privacidad']},
 {key:'app',icon:'video',title:['Aplicativo e aparelhos','App & devices','Aplicación y aparatos']},
 {key:'support',icon:'form',title:['Suporte / SAC','Support / Help desk','Soporte / SAC']}
];
function catTitle(key){for(var i=0;i<CATS.length;i++)if(CATS[i].key===key)return T(CATS[i].title);return '';}

var ARTICLES=[
{id:'comecar',cat:'start',related:['pedir-lunia','onde-projetos','instalar'],
 title:['Como começar na Lunexia','How to get started on Lunexia','Cómo empezar en Lunexia'],
 body:{pt:['A Lunexia reúne documentos, planilhas, apresentações, notas, tarefas, formulários, design, vídeos e fotos em um só lugar, com a Lunia integrada.',
  'Na tela inicial, toque em Criar ou escolha um módulo na Guia Rápida. Se preferir, escreva o que você quer no campo da Lunia e ela monta a estrutura inicial para você editar.',
  'Você pode testar sem instalar nada, direto no navegador do celular, tablet ou computador.'],
 en:['Lunexia brings documents, spreadsheets, presentations, notes, tasks, forms, design, videos and photos together, with Lunia built in.',
  'On the home screen, tap Create or pick a module in the Quick Guide. Or type what you want in the Lunia field and she builds the starting structure for you to edit.'],
 es:['Lunexia reúne documentos, hojas de cálculo, presentaciones, notas, tareas, formularios, diseño, videos y fotos en un solo lugar, con Lunia integrada.',
  'En la pantalla inicial, toca Crear o elige un módulo en la Guía Rápida. O escribe lo que quieres en el campo de Lunia y ella arma la estructura inicial.']}},
{id:'onde-projetos',cat:'start',related:['backup','comecar','conta-local'],
 title:['Onde ficam meus projetos','Where my projects are stored','Dónde quedan mis proyectos'],
 body:{pt:['Por padrão, seus projetos ficam salvos neste aparelho. Ao entrar ou criar conta (Google ou e-mail/senha), projetos concluídos e rascunhos salvos sincronizam automaticamente entre celular e computador com a mesma conta.',
  'Um rascunho só é salvo/sincronizado quando você toca em Salvar rascunho: digitar não salva sozinho. Sem nuvem, leve seus dados com Configurações → Dados e armazenamento → Exportar backup.'],
 en:['By default your projects stay on this device. Sign in to Lunexia Cloud (Google or email/password) and finished projects and saved drafts sync between phone and computer with the same account.',
  'A draft is only saved/synced when you tap Save draft: typing does not save by itself. Without cloud, move data via Settings → Data & storage → Export backup.'],
 es:['Tus proyectos quedan guardados en este aparato y navegador. Lunexia aún no tiene servidor, así que no hay sincronización automática.',
  'Un borrador solo se guarda cuando tocas Guardar borrador: escribir no guarda solo. Para llevar tus datos a otro aparato, usa Configuración → Datos → Exportar copia.']}},
{id:'idioma',cat:'start',related:['comecar','acessibilidade','pedir-lunia'],
 title:['Como trocar o idioma','How to change the language','Cómo cambiar el idioma'],
 body:{pt:['Abra Configurações → Idioma e escolha na lista com busca. A troca vale para a interface e para as respostas da Lunia, sem perder seus projetos.',
  'A cobertura varia por idioma: português, inglês e espanhol são os mais completos, e alguns idiomas ainda usam textos em inglês em partes da tela.'],
 en:['Open Settings → Language and pick from the searchable list. It applies to the interface and to Lunia answers, without losing your projects.',
  'Coverage varies by language: Portuguese, English and Spanish are the most complete.'],
 es:['Abre Configuración → Idioma y elige en la lista con búsqueda. Se aplica a la interfaz y a las respuestas de Lunia.',
  'La cobertura varía por idioma: portugués, inglés y español son los más completos.']}},
{id:'criar-documento',cat:'docs',related:['pdf-curriculo','paginas','pedir-lunia'],
 title:['Como criar um documento','How to create a document','Cómo crear un documento'],
 body:{pt:['Toque em Documentos e depois em Novo documento, ou peça para a Lunia: por exemplo, “crie um relatório sobre energia solar”.',
  'O editor funciona como um processador de texto completo: faixa de ferramentas, fontes, alinhamento, listas, tabelas, imagens e atalhos de teclado como Ctrl+C, Ctrl+V e Ctrl+Z.',
  'O documento só salva quando você toca em Salvar rascunho. Digitar não salva sozinho; ao sair com alterações, a Lunexia pergunta se quer salvar.'],
 en:['Tap Documents and then New document, or ask Lunia, for example: “create a report about solar energy”.',
  'The editor works like a full word processor, with keyboard shortcuts such as Ctrl+C, Ctrl+V and Ctrl+Z.',
  'The document is only saved when you tap Save draft. Typing does not save by itself; if you leave with changes, Lunexia asks whether to save.'],
 es:['Toca Documentos y luego Nuevo documento, o pídeselo a Lunia: por ejemplo, “crea un informe sobre energía solar”.',
  'El editor funciona como un procesador de texto completo, con atajos como Ctrl+C, Ctrl+V y Ctrl+Z.',
  'El documento solo se guarda cuando tocas Guardar borrador. Escribir no guarda solo; al salir con cambios, Lunexia pregunta si quieres guardar.']}},
{id:'pdf-curriculo',cat:'docs',related:['criar-documento','paginas','comecar'],
 title:['Criar PDF e currículo','Create a PDF and a résumé','Crear PDF y currículum'],
 body:{pt:['Em Documentos você encontra opções prontas como Criar PDF, Criar currículo, Tipos de currículo e Tipos de documentos, como carta, relatório, contrato e ata.',
  'Para gerar o PDF de um documento aberto, use a opção de exportar/imprimir do editor e escolha “Salvar como PDF” na janela do navegador. Confira as páginas antes de confirmar.'],
 en:['In Documents you will find ready options such as Create PDF, Create résumé, résumé types and document types like letters, reports and contracts.',
  'To make a PDF from an open document, use the editor export/print option and choose “Save as PDF” in the browser dialog.'],
 es:['En Documentos encuentras opciones listas como Crear PDF, Crear currículum y tipos de documentos.',
  'Para generar el PDF, usa exportar/imprimir en el editor y elige “Guardar como PDF”.']}},
{id:'paginas',cat:'docs',related:['criar-documento','pdf-curriculo','backup'],
 title:['Páginas: continuar sem apagar nada','Pages: keep writing without losing content','Páginas: seguir sin borrar nada'],
 body:{pt:['Quando uma página enche, a próxima aparece abaixo automaticamente. Nada do que você já escreveu é apagado.',
  'Você também pode inserir quebra de página, página em branco e capa: elas só adicionam páginas novas, sem mexer no conteúdo anterior.'],
 en:['When a page fills up, the next one appears below automatically. Nothing you wrote is erased.',
  'Page breaks, blank pages and covers only add new pages; they never change earlier content.'],
 es:['Cuando una página se llena, la siguiente aparece abajo automáticamente. Nada se borra.',
  'Los saltos de página y las portadas solo agregan páginas nuevas.']}},
{id:'criar-planilha',cat:'sheets',related:['formulas','modelos-planilha','pedir-lunia'],
 title:['Como criar uma planilha','How to create a spreadsheet','Cómo crear una hoja de cálculo'],
 body:{pt:['Toque em Planilhas e depois em Nova planilha, ou peça para a Lunia montar uma pronta, como “planilha de orçamento mensal”.',
  'A grade funciona como uma planilha de verdade: células, fórmulas, formatação, gráficos e exportação. Toque em uma célula para editar e use a barra de fórmulas para conferir o cálculo.'],
 en:['Tap Spreadsheets and then New spreadsheet, or ask Lunia to build one, such as a monthly budget.',
  'The grid works like a real spreadsheet: cells, formulas, formatting, charts and export.'],
 es:['Toca Hojas de cálculo y luego Nueva hoja, o pide a Lunia que arme una, como un presupuesto mensual.',
  'La cuadrícula funciona como una hoja real: celdas, fórmulas, formato, gráficos y exportación.']}},
{id:'formulas',cat:'sheets',related:['criar-planilha','modelos-planilha','backup'],
 title:['Fórmulas e cálculos','Formulas and calculations','Fórmulas y cálculos'],
 body:{pt:['Comece com o sinal de igual, por exemplo =SOMA(A1:A10), =MÉDIA(B2:B8) ou =A1*B1. Ao confirmar, a célula mostra o resultado e a barra de fórmulas guarda a fórmula.',
  'Se um cálculo mostrar erro, confira se as células citadas têm números e se os parênteses estão fechados.'],
 en:['Start with an equals sign, for example =SUM(A1:A10) or =A1*B1. The cell shows the result and the formula bar keeps the formula.',
  'If a calculation shows an error, check that referenced cells contain numbers and parentheses are closed.'],
 es:['Empieza con el signo igual, por ejemplo =SUMA(A1:A10). La celda muestra el resultado y la barra guarda la fórmula.',
  'Si hay un error, revisa que las celdas tengan números y los paréntesis estén cerrados.']}},
{id:'modelos-planilha',cat:'sheets',related:['criar-planilha','formulas','comecar'],
 title:['Modelos prontos de planilha','Ready spreadsheet templates','Modelos listos de hojas'],
 body:{pt:['Em Planilhas você encontra modelos como orçamento, fluxo de caixa, controle de gastos, clientes, estoque, notas e médias e cronograma.',
  'Abra um modelo, troque os valores de exemplo pelos seus e continue editando. O modelo original continua disponível para usar de novo.'],
 en:['In Spreadsheets you will find templates such as budget, cash flow, expenses, clients, inventory, grades and schedules.',
  'Open a template, replace the sample values with yours and keep editing.'],
 es:['En Hojas de cálculo hay modelos como presupuesto, flujo de caja, gastos, clientes, inventario y notas.',
  'Abre un modelo, cambia los valores de ejemplo por los tuyos y sigue editando.']}},
{id:'criar-slides',cat:'slides',related:['modelos-slides','apresentar','pedir-lunia'],
 title:['Como criar uma apresentação','How to create a presentation','Cómo crear una presentación'],
 body:{pt:['Toque em Slides e depois em Nova apresentação, ou peça para a Lunia: “apresentação sobre energia solar para a faculdade”. Ela monta os slides iniciais para você ajustar.',
  'Toque em um slide para editar textos, trocar o layout, adicionar imagens e reorganizar a ordem.'],
 en:['Tap Slides and then New presentation, or ask Lunia for one and she builds the starting slides for you to adjust.',
  'Tap a slide to edit text, change layout, add images and reorder.'],
 es:['Toca Presentaciones y luego Nueva presentación, o pídesela a Lunia y ella arma las diapositivas iniciales.',
  'Toca una diapositiva para editar textos, cambiar el diseño y agregar imágenes.']}},
{id:'modelos-slides',cat:'slides',related:['criar-slides','apresentar','comecar'],
 title:['Tipos de apresentação','Presentation types','Tipos de presentación'],
 body:{pt:['Em Slides há opções prontas para empresa, pitch, aula, TCC, portfólio e proposta comercial.',
  'Escolha o tipo mais parecido com o seu objetivo: a estrutura de títulos já vem pensada para aquele uso, e você só completa com o seu conteúdo.'],
 en:['Slides includes ready options for companies, pitches, classes, theses, portfolios and proposals.',
  'Pick the type closest to your goal; the title structure is already designed for that use.'],
 es:['En Presentaciones hay opciones para empresa, pitch, clase, tesis, portafolio y propuesta.',
  'Elige el tipo más parecido a tu objetivo y completa con tu contenido.']}},
{id:'apresentar',cat:'slides',related:['criar-slides','modelos-slides','instalar'],
 title:['Apresentar em tela cheia','Present full-screen','Presentar en pantalla completa'],
 body:{pt:['Com a apresentação aberta, use o botão de apresentar para mostrar os slides em tela cheia e avance com toque, setas do teclado ou clique.',
  'Antes de apresentar, confira o tamanho do texto no aparelho que você vai usar: celular, tablet, computador ou TV.'],
 en:['With the presentation open, use the present button for full-screen slides and move with tap, arrow keys or click.',
  'Before presenting, check text size on the device you will use.'],
 es:['Con la presentación abierta, usa el botón de presentar para pantalla completa y avanza con toque o flechas.',
  'Antes de presentar, revisa el tamaño del texto en el aparato que usarás.']}},
{id:'ia-disponibilidade',cat:'ai',related:['pedir-lunia','lunia-whatsapp','atualizar'],
 title:['Sobre a disponibilidade de experiências com IA na Lunexia',
        'About the availability of AI experiences on Lunexia',
        'Sobre la disponibilidad de experiencias con IA en Lunexia'],
 body:{pt:['A Lunia, a IA integrada da Lunexia, está disponível no site e no aplicativo da Lunexia: você pede um documento, planilha ou apresentação e ela monta o conteúdo inicial para você editar.',
  'Alguns recursos variam conforme o aparelho, o navegador e o idioma. Por exemplo, o ditado por voz depende do suporte do navegador, e as respostas mais completas estão em português, inglês e espanhol.',
  'No momento, o Muse/Lunia como agente ainda não está disponível dentro do WhatsApp Business. Enquanto isso, você pode usar a Lunia na Lunexia, falar com a Lunexia pelo WhatsApp Business oficial e pelo e-mail lunexialunia@gmail.com, ou abrir um chamado no Suporte/SAC.',
  'Recomendamos manter o aplicativo e o navegador atualizados para receber as novidades assim que elas chegarem ao seu aparelho.'],
 en:['Lunia, the built-in Lunexia AI, is available on the Lunexia site and app: ask for a document, spreadsheet or presentation and she builds the starting content.',
  'Some features vary by device, browser and language. Voice dictation, for example, depends on browser support, and the most complete answers are in Portuguese, English and Spanish.',
  'At the moment, Muse/Lunia as an agent is not yet available inside WhatsApp Business. Meanwhile, use Lunia on Lunexia, contact Lunexia through the official WhatsApp Business and lunexialunia@gmail.com, or open a support ticket.',
  'Keep the app and browser updated to receive new features as they reach your device.'],
 es:['Lunia, la IA integrada de Lunexia, está disponible en el sitio y la aplicación: pide un documento, hoja o presentación y ella arma el contenido inicial.',
  'Algunos recursos varían según el aparato, el navegador y el idioma. El dictado por voz depende del navegador.',
  'Por el momento, Muse/Lunia como agente aún no está disponible dentro de WhatsApp Business. Mientras tanto, usa Lunia en Lunexia o contacta por el WhatsApp Business oficial, el correo lunexialunia@gmail.com o el soporte.',
  'Mantén la aplicación y el navegador actualizados.']}},
{id:'pedir-lunia',cat:'ai',related:['ia-disponibilidade','criar-documento','personagem'],
 title:['Como pedir algo para a Lunia','How to ask Lunia for something','Cómo pedir algo a Lunia'],
 body:{pt:['Escreva o pedido no campo da Lunia na tela inicial, dizendo o formato e o tema: “documento sobre Van Gogh e A Noite Estrelada”, “planilha de gastos do mês” ou “slides para pitch de uma startup”.',
  'Ela abre o editor certo já com o conteúdo montado. Depois você pode pedir ajustes ou editar direto, do seu jeito.'],
 en:['Type your request in the Lunia field on the home screen, with format and topic, such as a document, a monthly expenses spreadsheet or pitch slides.',
  'She opens the right editor with content already built, and you can ask for changes or edit directly.'],
 es:['Escribe tu pedido en el campo de Lunia, con formato y tema: documento, hoja de gastos o diapositivas de pitch.',
  'Ella abre el editor correcto con el contenido armado y puedes pedir ajustes o editar directamente.']}},
{id:'personagem',cat:'ai',related:['pedir-lunia','ia-disponibilidade','conta-local'],
 title:['Robotinha','Robotinha','Robotita'],
 body:{pt:['Ao criar sua conta, a robotinha da Lunexia te recebe. Ela fica no lugar da personagem da IA, sem fundo: feminina nas cores originais ou masculino na paleta dourada.',
  'Edite quando quiser em Configurações → Robotinha: nome, roupa, cor da roupa, cor da carcaça, olhos, acessório da antena, expressão e personalidade. Sem tom de pele.'],
 en:['When you create your account, the Lunexia little robot welcomes you. She replaces the AI character, transparent: female in the original colors or male in the golden palette.',
  'Edit anytime in Settings → Robotinha: name, outfit, colors, antenna accessory, expression and personality. No skin tone.'],
 es:['Al crear tu cuenta, la robotita de Lunexia te da la bienvenida. Queda en lugar del personaje de la IA, sin fondo: femenina en los colores originales o masculino en la paleta dorada.',
  'Edítala en Configuración → Robotita: nombre, ropa, colores, accesorio, expresión y personalidad. Sin tono de piel.']}},
{id:'lunia-whatsapp',cat:'ai',related:['ia-disponibilidade','sac','atualizar'],
 title:['A Lunia funciona no WhatsApp?','Does Lunia work on WhatsApp?','¿Lunia funciona en WhatsApp?'],
 body:{pt:['Ainda não como agente automático dentro do WhatsApp Business: esse recurso não está disponível no momento, e não temos uma data para prometer.',
  'O WhatsApp Business oficial da Lunexia atende normalmente em horário comercial. Para criar com a Lunia agora, abra a Lunexia no site ou no aplicativo; para suporte, use o SAC ou o e-mail lunexialunia@gmail.com.'],
 en:['Not yet as an automatic agent inside WhatsApp Business: that feature is not available right now, and we have no date to promise.',
  'The official Lunexia WhatsApp Business answers during business hours. To create with Lunia now, open Lunexia on the site or app; for support, use the help desk or lunexialunia@gmail.com.'],
 es:['Todavía no como agente automático dentro de WhatsApp Business: ese recurso no está disponible por ahora.',
  'El WhatsApp Business oficial atiende en horario comercial. Para crear con Lunia, abre Lunexia; para soporte, usa el SAC o lunexialunia@gmail.com.']}},
{id:'entrar-google',cat:'account',related:['conta-local','senha','backup'],
 title:['Como entrar com Google','How to sign in with Google','Cómo entrar con Google'],
 body:{pt:['Na tela de abertura, escolha entrar com Google e conclua na janela oficial do Google. A Lunexia não vê nem guarda a sua senha do Google.',
  'Se a janela não abrir, permita pop-ups para o site e tente de novo. Você também pode criar conta com e-mail ou celular.'],
 en:['On the opening screen, choose sign in with Google and finish in the official Google window. Lunexia never sees or stores your Google password.',
  'If the window does not open, allow pop-ups for the site and try again.'],
 es:['En la pantalla inicial, elige entrar con Google y termina en la ventana oficial de Google. Lunexia no ve tu contraseña.',
  'Si la ventana no abre, permite las ventanas emergentes e inténtalo de nuevo.']}},
{id:'senha',cat:'account',related:['entrar-google','conta-local','sac'],
 title:['Regras da senha da conta','Account password rules','Reglas de la contraseña'],
 body:{pt:['Para conta com e-mail ou celular, a senha precisa ter de 8 a 64 caracteres, com letra maiúscula, minúscula, número e caractere especial, sem espaços, sem sequências óbvias como 123456 e sem repetições como aaa.',
  'A tela mostra as verificações em verde enquanto você digita, com medidor de força e botão de mostrar/ocultar. Entrar com Google não usa essas regras.'],
 en:['For email or mobile accounts, the password needs 8 to 64 characters with uppercase, lowercase, a number and a special character, with no spaces or obvious sequences.',
  'The screen shows green checks as you type, with a strength meter. Google sign-in does not use these rules.'],
 es:['Para cuentas con correo o celular, la contraseña necesita de 8 a 64 caracteres, con mayúscula, minúscula, número y carácter especial, sin secuencias obvias.',
  'La pantalla muestra las verificaciones en verde mientras escribes.']}},
{id:'conta-local',cat:'account',related:['onde-projetos','backup','entrar-google'],
 title:['Conta, privacidade e seus dados','Account, privacy and your data','Cuenta, privacidad y tus datos'],
 body:{pt:['Conta local, projetos e preferências ficam neste aparelho/navegador. Com sua conta, projetos concluídos, rascunhos salvos e perfil sincronizam automaticamente entre aparelhos pela sua conta.',
  'O contador de visitas aparece só para a criadora, sem cookies e sem dados pessoais. Você pode ler a Política de Privacidade e os Termos em Configurações → Privacidade.'],
 en:['Accounts, projects and preferences stay on this device/browser, with no server and no sync between devices for now.',
  'The visit counter is creator-only, with no cookies or personal data. Read the Privacy Policy and Terms in Settings → Privacy.'],
 es:['Cuentas, proyectos y preferencias quedan en este aparato/navegador, sin servidor ni sincronización por ahora.',
  'El contador de visitas es solo para la creadora, sin cookies ni datos personales.']}},
{id:'backup',cat:'account',related:['onde-projetos','conta-local','atualizar'],
 title:['Backup: exportar e importar','Backup: export and import','Copia: exportar e importar'],
 body:{pt:['Em Configurações → Dados e armazenamento, toque em Exportar backup para baixar um arquivo com os dados locais da Lunexia.',
  'Para restaurar ou levar para outro aparelho, use Importar backup e escolha o arquivo. Importar substitui os dados locais depois da sua confirmação, então guarde uma cópia antes.'],
 en:['In Settings → Data & storage, tap Export backup to download a file with your local Lunexia data.',
  'To restore or move to another device, use Import backup. Importing replaces local data after your confirmation.'],
 es:['En Configuración → Datos, toca Exportar copia para descargar tus datos locales.',
  'Para restaurar o cambiar de aparato, usa Importar copia. Importar reemplaza los datos locales tras tu confirmación.']}},
{id:'instalar',cat:'app',related:['atualizar','acessibilidade','comecar'],
 title:['Como instalar o aplicativo','How to install the app','Cómo instalar la aplicación'],
 body:{pt:['Na tela de abertura, ao criar conta, toque em “Instalar o aplicativo”. Se não aparecer, use o menu do navegador: “Instalar aplicativo” ou “Adicionar à Tela de Início”.',
  'No iPhone: Compartilhar → Adicionar à Tela de Início. Instalado, a Lunexia abre em tela cheia, com ícone próprio.'],
 en:['On the opening screen, when creating an account, tap “Install the app”. If it does not appear, use the browser menu: Install app or Add to Home Screen.',
  'On iPhone: Share → Add to Home Screen.'],
 es:['En la pantalla inicial, al crear cuenta, toca “Instalar la aplicación”. Si no aparece, usa el menú del navegador.',
  'En iPhone: Compartir → Añadir a pantalla de inicio.']}},
{id:'atualizar',cat:'app',related:['instalar','ia-disponibilidade','sac'],
 title:['Atualizar e ver novidades','Update and see what is new','Actualizar y ver novedades'],
 body:{pt:['A Lunexia busca a versão mais nova ao abrir. Em Configurações → Aplicativo, toque em Buscar atualização e recarregue se houver novidade.',
  'Se algo parecer antigo, feche e abra de novo ou limpe o cache do aplicativo em Configurações → Dados e armazenamento. Seus projetos locais não são apagados ao limpar o cache.'],
 en:['Lunexia loads the newest version when it opens. In Settings → App, tap Check for updates and reload if needed.',
  'If something looks old, reopen the app or clear the app cache in Settings → Data & storage. Local projects are not deleted.'],
 es:['Lunexia carga la versión más nueva al abrir. En Configuración → Aplicación, busca actualizaciones.',
  'Si algo se ve antiguo, reabre la aplicación o limpia la caché. Tus proyectos no se borran.']}},
{id:'acessibilidade',cat:'app',related:['idioma','instalar','comecar'],
 title:['Acessibilidade e tamanho do texto','Accessibility and text size','Accesibilidad y tamaño del texto'],
 body:{pt:['Em Configurações → Acessibilidade você ajusta o tamanho do texto de 90% a 130%, alto contraste, foco bem visível para teclado, botões maiores e redução de animações.',
  'Em Aparência dá para trocar o tema entre Lunar, Aurora e Claro, e a densidade da tela.'],
 en:['In Settings → Accessibility you can set text size from 90% to 130%, high contrast, strong keyboard focus, larger buttons and reduced animations.',
  'In Appearance you can switch between Lunar, Aurora and Light themes.'],
 es:['En Configuración → Accesibilidad ajustas el texto de 90% a 130%, contraste, foco, botones mayores y animaciones.',
  'En Apariencia cambias entre los temas Lunar, Aurora y Claro.']}},
{id:'sac',cat:'support',related:['resposta-suporte','lunia-whatsapp','atualizar'],
 title:['Como falar com o SAC','How to contact support','Cómo hablar con soporte'],
 body:{pt:['Abra Configurações → Suporte / SAC, escolha o tipo (erro, melhoria, reclamação, elogio ou outro), escreva o assunto e a mensagem e salve: você recebe um número de protocolo e o chamado fica no seu histórico.',
  'Para enviar de verdade, use o botão de e-mail do SAC, que abre a mensagem pronta para lunexialunia@gmail.com, ou fale pelo WhatsApp Business oficial em horário comercial.'],
 en:['Open Settings → Support / Help desk, choose a type (error, improvement, complaint, praise or other), write subject and message and save to get a protocol number.',
  'To actually send it, use the support email button, which opens a ready message to lunexialunia@gmail.com.'],
 es:['Abre Configuración → Soporte / SAC, elige el tipo, escribe asunto y mensaje y guarda para recibir un protocolo.',
  'Para enviarlo, usa el botón de correo, que abre el mensaje listo para lunexialunia@gmail.com.']}},
{id:'resposta-suporte',cat:'support',related:['sac','atualizar','conta-local'],
 title:['Protocolo e histórico de chamados','Protocol and ticket history','Protocolo e historial'],
 body:{pt:['Cada chamado salvo gera um protocolo no formato LX-AAAAMMDD-XXXXXX e fica no histórico do SAC neste aparelho.',
  'Você pode copiar o chamado, baixar uma cópia e excluir itens do histórico. Como ainda não há servidor, o envio acontece pelo e-mail aberto a partir do SAC.'],
 en:['Each saved ticket gets a protocol like LX-YYYYMMDD-XXXXXX and stays in the support history on this device.',
  'You can copy a ticket, download a copy and delete history items. Sending happens through the email opened from support.'],
 es:['Cada caso guardado genera un protocolo LX-AAAAMMDD-XXXXXX y queda en el historial en este aparato.',
  'Puedes copiar, descargar y eliminar casos del historial.']}},
{id:'erro-botao',cat:'support',related:['sac','atualizar','acessibilidade'],
 title:['Algo não funciona: o que fazer','Something is not working: what to do','Algo no funciona: qué hacer'],
 body:{pt:['Primeiro, atualize a Lunexia e tente de novo. Se continuar, anote a tela, o botão e o que aconteceu, e tire um print se puder.',
  'Depois abra o SAC, escolha o tipo Erro, conte o passo a passo e anexe o print. Isso ajuda a corrigir rápido e do jeito certo.'],
 en:['First, update Lunexia and try again. If it continues, note the screen, the button and what happened, with a screenshot if possible.',
  'Then open support, choose Error, describe the steps and attach the screenshot.'],
 es:['Primero actualiza Lunexia e inténtalo de nuevo. Si sigue, anota la pantalla y el botón, con una captura si puedes.',
  'Luego abre soporte, elige Error y cuenta el paso a paso.']}}
];
/* suporte rápido: pergunta -> resposta curta imediata + ação real */
var QUICK=[
{id:'q-doc',q:['Como criar um documento?','How do I create a document?','¿Cómo creo un documento?'],
 a:['Toque em Documentos → Novo documento, ou peça para a Lunia na tela inicial e ela monta o texto inicial para você editar.',
    'Tap Documents → New document, or ask Lunia on the home screen and she builds the starting text.',
    'Toca Documentos → Nuevo documento, o pide a Lunia en la pantalla inicial.'],
 action:{type:'article',target:'criar-documento',label:['Ver artigo completo','Read full article','Ver artículo completo']}},
{id:'q-lunia',q:['Como pedir algo pra Lunia?','How do I ask Lunia?','¿Cómo pido algo a Lunia?'],
 a:['Escreva no campo da Lunia o formato e o tema, por exemplo: “planilha de orçamento mensal”. Ela abre o editor certo já preenchido.',
    'Type the format and topic in the Lunia field, for example: “monthly budget spreadsheet”. She opens the right editor already filled in.',
    'Escribe el formato y el tema en el campo de Lunia, por ejemplo: “hoja de presupuesto mensual”.'],
 action:{type:'view',target:'home',label:['Ir para a tela inicial','Go to home screen','Ir a la pantalla inicial']}},
{id:'q-projetos',q:['Onde ficam meus projetos?','Where are my projects?','¿Dónde están mis proyectos?'],
 a:['Neste aparelho e neste navegador. Ainda não há sincronização entre celular e computador; para levar para outro aparelho, exporte um backup.',
    'On this device and browser. There is no sync yet; export a backup to move to another device.',
    'En este aparato y navegador. Aún no hay sincronización; exporta una copia para cambiar de aparato.'],
 action:{type:'settings',target:'data',label:['Abrir Dados e backup','Open Data & backup','Abrir Datos y copia']}},
{id:'q-google',q:['Como entrar com Google?','How do I sign in with Google?','¿Cómo entro con Google?'],
 a:['Na tela de abertura, escolha entrar com Google e conclua na janela oficial do Google. A Lunexia não vê a sua senha.',
    'On the opening screen, choose sign in with Google and finish in the official Google window.',
    'En la pantalla inicial, elige entrar con Google y termina en la ventana oficial.'],
 action:{type:'article',target:'entrar-google',label:['Ver artigo completo','Read full article','Ver artículo completo']}},
{id:'q-instalar',q:['Como instalar o aplicativo?','How do I install the app?','¿Cómo instalo la aplicación?'],
 a:['Na tela de abertura, ao criar conta, toque em “Instalar o aplicativo”. No iPhone: Compartilhar → Adicionar à Tela de Início.',
    'On the opening screen, when creating an account, tap “Install the app”. On iPhone: Share → Add to Home Screen.',
    'En la pantalla inicial, al crear cuenta, toca “Instalar la aplicación”. En iPhone: Compartir → Añadir a pantalla de inicio.'],
 action:{type:'article',target:'instalar',label:['Ver artigo completo','Read full article','Ver artículo completo']}},
{id:'q-whatsapp',q:['A Lunia funciona no WhatsApp?','Does Lunia work on WhatsApp?','¿Lunia funciona en WhatsApp?'],
 a:['Ainda não como agente automático no WhatsApp Business. Use a Lunia aqui na Lunexia; o WhatsApp oficial atende em horário comercial.',
    'Not yet as an automatic agent in WhatsApp Business. Use Lunia here on Lunexia.',
    'Todavía no como agente automático en WhatsApp Business. Usa Lunia aquí en Lunexia.'],
 action:{type:'article',target:'ia-disponibilidade',label:['Ver disponibilidade da IA','See AI availability','Ver disponibilidad de la IA']}},
{id:'q-sac',q:['Como falar com o SAC?','How do I contact support?','¿Cómo hablo con soporte?'],
 a:['Configurações → Suporte / SAC: escolha o tipo, escreva e salve para gerar protocolo, depois envie pelo e-mail pronto.',
    'Settings → Support: choose a type, write and save for a protocol, then send by the ready email.',
    'Configuración → Soporte: elige el tipo, escribe y guarda para generar protocolo.'],
 action:{type:'sac',target:'support',label:['Abrir o SAC agora','Open support now','Abrir soporte ahora']}},
{id:'q-pdf',q:['Como criar um PDF ou currículo?','How do I create a PDF or résumé?','¿Cómo creo un PDF o currículum?'],
 a:['Em Documentos há Criar PDF e Criar currículo prontos. Num documento aberto, exporte/imprima e escolha “Salvar como PDF”.',
    'Documents has ready Create PDF and Create résumé options. From an open document, export/print and choose “Save as PDF”.',
    'En Documentos hay Crear PDF y Crear currículum listos. En un documento abierto, exporta y elige “Guardar como PDF”.'],
 action:{type:'view',target:'docs',label:['Ir para Documentos','Go to Documents','Ir a Documentos']}}
];

var currentId='ia-disponibilidade';
var openCats={ai:true};
function byId(id){for(var i=0;i<ARTICLES.length;i++)if(ARTICLES[i].id===id)return ARTICLES[i];return null;}
function deepLink(id){
 return location.origin+location.pathname+'?ajuda='+encodeURIComponent(id);
}
function feedbackStore(){
 try{return JSON.parse(localStorage.getItem('lunexia.help.feedback')||'{}');}catch(e){return {};}
}
function saveFeedback(id,vote){
 var all=feedbackStore();all[id]={vote:vote,at:new Date().toISOString()};
 try{localStorage.setItem('lunexia.help.feedback',JSON.stringify(all));}catch(e){}
}

function quickHTML(){
 return '<div class="lx-quick" data-lx-quick><h4>⚡ '+L('Suporte rápido','Quick support','Soporte rápido')+'</h4>'+
  '<p>'+L('Respostas rápidas: toque numa pergunta e a resposta aparece na hora, sem sair desta tela.',
          'Quick answers: tap a question and the answer appears right here.',
          'Respuestas rápidas: toca una pregunta y la respuesta aparece al instante.')+'</p>'+
  '<div class="lx-quick-chips">'+QUICK.map(function(q){
   return '<button type="button" class="lx-quick-chip" data-lx-quick-q="'+q.id+'" aria-expanded="false">'+esc(T(q.q))+'</button>';
  }).join('')+'</div>'+
  '<div class="lx-quick-answer" data-lx-quick-answer hidden role="status" aria-live="polite"></div></div>';
}
function catsHTML(query){
 var q=norm(query);
 return CATS.map(function(c){
  var arts=ARTICLES.filter(function(a){
   if(a.cat!==c.key)return false;
   if(!q)return true;
   return norm(T(a.title)+' '+catTitle(a.cat)+' '+(a.body[lang()]||a.body.pt).join(' ')).indexOf(q)>=0;
  });
  if(q&&!arts.length)return '';
  var open=!!openCats[c.key]||!!q;
  return '<div class="lx-help-cat'+(open?' open':'')+'" data-lx-help-cat="'+c.key+'">'+
   '<button type="button" data-lx-help-cat-btn="'+c.key+'" aria-expanded="'+open+'">'+
   '<span class="lx-help-cat-icon" aria-hidden="true">'+icon(c.icon)+'</span>'+
   '<span class="lx-help-cat-name">'+esc(T(c.title))+'</span>'+
   '<span class="lx-help-arrow" aria-hidden="true">▾</span></button>'+
   '<div class="lx-help-articles"'+(open?'':' hidden')+'>'+
   arts.map(function(a){
    return '<button type="button" class="lx-help-article-link" data-lx-help-article="'+a.id+'"'+
     (a.id===currentId?' aria-current="true"':'')+'>'+esc(T(a.title))+'</button>';
   }).join('')+'</div></div>';
 }).join('');
}
function readerHTML(a){
 var paras=(a.body[lang()]||a.body.pt).map(function(p){return '<p>'+esc(p)+'</p>';}).join('');
 var rel=(a.related||[]).map(byId).filter(Boolean);
 return '<p class="lx-help-crumb">'+esc(catTitle(a.cat))+'</p>'+
  '<div class="lx-help-reader-top"><h4>'+esc(T(a.title))+'</h4>'+
  '<button type="button" class="lx-help-btn ghost lx-help-copy" data-lx-help-copy>🔗 '+
   L('Copiar link','Copy link','Copiar enlace')+'</button></div>'+
  '<div class="lx-help-body">'+paras+'</div>'+
  (rel.length?'<div class="lx-help-related"><h5>'+L('Artigos relacionados','Related articles','Artículos relacionados')+'</h5>'+
   '<div class="lx-help-related-list">'+rel.map(function(r){
    return '<button type="button" class="lx-help-article-link" data-lx-help-article="'+r.id+'">'+esc(T(r.title))+'</button>';
   }).join('')+'</div></div>':'')+
  '<div class="lx-help-feedback"><strong>'+L('Conseguimos esclarecer sua dúvida?','Did this answer your question?','¿Pudimos aclarar tu duda?')+'</strong>'+
  '<div class="lx-help-actions" style="margin-top:0">'+
  '<button type="button" class="lx-help-btn primary" data-lx-help-vote="yes">😊 '+L('Sim','Yes','Sí')+'</button>'+
  '<button type="button" class="lx-help-btn ghost" data-lx-help-vote="no">😐 '+L('Não','No','No')+'</button></div>'+
  '<div class="lx-help-feedback-msg" data-lx-help-feedback-msg hidden role="status" aria-live="polite"></div></div>';
}
function renderInto(root){
 if(!root)return;
 root.classList.add('lx-help');
 root.innerHTML=
  '<div class="lx-help-head"><span class="lx-help-moon" aria-hidden="true">🌙</span><div>'+
  '<h3>'+L('Central de Ajuda','Help Center','Centro de Ayuda')+'</h3>'+
  '<p>'+L('Suporte rápido de respostas e artigos da Lunexia, em um só lugar.',
          'Quick answers and Lunexia help articles, in one place.',
          'Respuestas rápidas y artículos de ayuda de Lunexia, en un solo lugar.')+'</p></div></div>'+
  '<input class="lx-help-search" type="search" data-lx-help-search placeholder="🔎 '+
   L('Pesquisar na ajuda…','Search help…','Buscar en la ayuda…')+
   '" aria-label="'+L('Pesquisar na Central de Ajuda','Search the Help Center','Buscar en el Centro de Ayuda')+'">'+
  '<p class="lx-help-count" data-lx-help-count role="status" aria-live="polite"></p>'+
  quickHTML()+
  '<div class="lx-help-layout"><nav class="lx-help-cats" data-lx-help-cats aria-label="'+
   L('Categorias de ajuda','Help categories','Categorías de ayuda')+'">'+catsHTML('')+'</nav>'+
  '<article class="lx-help-reader" data-lx-help-reader>'+readerHTML(byId(currentId)||ARTICLES[0])+'</article></div>';
 bind(root);
}
function refreshCats(root,query){
 var nav=root.querySelector('[data-lx-help-cats]');
 var html=catsHTML(query||'');
 nav.innerHTML=html||'<p class="lx-help-none">'+
  L('Nenhum artigo encontrado. Tente outra palavra ou fale com o SAC.',
    'No articles found. Try another word or contact support.',
    'Ningún artículo encontrado. Prueba otra palabra o habla con soporte.')+
  '</p><div class="lx-help-actions"><button type="button" class="lx-help-btn primary" data-lx-help-gosac>'+
  L('Abrir o SAC','Open support','Abrir soporte')+'</button></div>';
 bindCats(root);
}
function selectArticle(root,id,scroll){
 var a=byId(id);if(!a)return;
 currentId=id;openCats[a.cat]=true;
 var reader=root.querySelector('[data-lx-help-reader]');
 if(reader)reader.innerHTML=readerHTML(a);
 var search=root.querySelector('[data-lx-help-search]');
 refreshCats(root,search?search.value.trim():'');
 bindReader(root);
 try{history.replaceState(null,'','#ajuda/'+id);}catch(e){}
 if(scroll&&reader&&reader.scrollIntoView){
  reader.scrollIntoView({block:'start',behavior:'instant'});
  try{window.scrollBy({top:-76,behavior:'instant'});}catch(e){}
 }
}
function goSettings(key){
 if(window.LunexiaSettings&&window.LunexiaSettings.select)window.LunexiaSettings.select(key,true);
}
function runAction(root,action){
 if(!action)return;
 if(action.type==='article'){selectArticle(root,action.target,true);}
 else if(action.type==='sac'){goSettings('support');}
 else if(action.type==='settings'){goSettings(action.target);}
 else if(action.type==='view'){
  if(typeof window.showView==='function')window.showView(action.target);
  try{window.scrollTo({top:0});}catch(e){}
 }
}
function bindCats(root){
 root.querySelectorAll('[data-lx-help-cat-btn]').forEach(function(btn){
  btn.addEventListener('click',function(){
   var key=btn.dataset.lxHelpCatBtn;
   openCats[key]=!openCats[key];
   var search=root.querySelector('[data-lx-help-search]');
   refreshCats(root,search?search.value.trim():'');
   var again=root.querySelector('[data-lx-help-cat-btn="'+key+'"]');
   if(again)again.focus();
  });
 });
 root.querySelectorAll('[data-lx-help-cats] [data-lx-help-article]').forEach(function(btn){
  btn.addEventListener('click',function(){selectArticle(root,btn.dataset.lxHelpArticle,true);});
 });
 var sac=root.querySelector('[data-lx-help-gosac]');
 if(sac)sac.addEventListener('click',function(){goSettings('support');});
}
function bindReader(root){
 root.querySelectorAll('[data-lx-help-reader] [data-lx-help-article]').forEach(function(btn){
  btn.addEventListener('click',function(){selectArticle(root,btn.dataset.lxHelpArticle,true);});
 });
 var copy=root.querySelector('[data-lx-help-copy]');
 if(copy)copy.addEventListener('click',function(){
  var url=deepLink(currentId);
  var done=function(){copy.textContent='✓ '+L('Link copiado','Link copied','Enlace copiado');};
  if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(url).then(done).catch(function(){fallbackCopy(url);done();});
  }else{fallbackCopy(url);done();}
 });
 root.querySelectorAll('[data-lx-help-vote]').forEach(function(btn){
  btn.addEventListener('click',function(){
   var vote=btn.dataset.lxHelpVote;
   saveFeedback(currentId,vote);
   var msg=root.querySelector('[data-lx-help-feedback-msg]');
   if(!msg)return;
   msg.hidden=false;
   if(vote==='yes'){
    msg.textContent=L('Que bom! Obrigada pelo retorno. 🌙','Great! Thanks for the feedback. 🌙','¡Qué bueno! Gracias por tu respuesta. 🌙');
   }else{
    msg.innerHTML=esc(L('Obrigada por contar. Vamos te ajudar melhor no SAC:',
      'Thanks for telling us. Let support help you better:',
      'Gracias por contarlo. Soporte te ayudará mejor:'))+
     '<div class="lx-help-actions"><button type="button" class="lx-help-btn primary" data-lx-help-gosac2>'+
     L('Abrir o SAC','Open support','Abrir soporte')+'</button></div>';
    var b=msg.querySelector('[data-lx-help-gosac2]');
    if(b)b.addEventListener('click',function(){goSettings('support');});
   }
  });
 });
}
function fallbackCopy(text){
 try{
  var ta=document.createElement('textarea');ta.value=text;
  ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();
  document.execCommand('copy');ta.remove();
 }catch(e){}
}
function bind(root){
 bindCats(root);bindReader(root);
 var search=root.querySelector('[data-lx-help-search]');
 var count=root.querySelector('[data-lx-help-count]');
 search.addEventListener('input',function(){
  var q=search.value.trim(),nq=norm(q);
  refreshCats(root,q);
  var visibleArts=q?ARTICLES.filter(function(a){
   return norm(T(a.title)+' '+catTitle(a.cat)+' '+(a.body[lang()]||a.body.pt).join(' ')).indexOf(nq)>=0;
  }).length:ARTICLES.length;
  var visibleQuick=0;
  root.querySelectorAll('[data-lx-quick-q]').forEach(function(chip){
   var item=null;
   QUICK.forEach(function(x){if(x.id===chip.dataset.lxQuickQ)item=x;});
   var hit=!q||(item&&norm(T(item.q)+' '+T(item.a)).indexOf(nq)>=0);
   chip.hidden=!hit;if(hit)visibleQuick++;
  });
  count.textContent=q?
   L(visibleArts+' artigo(s) e '+visibleQuick+' resposta(s) rápida(s) para “'+q+'”',
     visibleArts+' article(s) and '+visibleQuick+' quick answer(s) for “'+q+'”',
     visibleArts+' artículo(s) y '+visibleQuick+' respuesta(s) rápida(s) para “'+q+'”'):'';
 });
 root.querySelectorAll('[data-lx-quick-q]').forEach(function(chip){
  chip.addEventListener('click',function(){
   var item=null;
   QUICK.forEach(function(x){if(x.id===chip.dataset.lxQuickQ)item=x;});
   if(!item)return;
   var answer=root.querySelector('[data-lx-quick-answer]');
   var wasOpen=chip.getAttribute('aria-expanded')==='true'&&!answer.hidden;
   root.querySelectorAll('[data-lx-quick-q]').forEach(function(c){c.setAttribute('aria-expanded','false');});
   if(wasOpen){answer.hidden=true;answer.innerHTML='';return;}
   chip.setAttribute('aria-expanded','true');
   answer.hidden=false;
   answer.innerHTML='<strong>'+esc(T(item.q))+'</strong><p>'+esc(T(item.a))+'</p>'+
    '<div class="lx-help-actions"><button type="button" class="lx-help-btn primary" data-lx-quick-action>'+
    esc(T(item.action.label))+'</button></div>';
   var btn=answer.querySelector('[data-lx-quick-action]');
   btn.addEventListener('click',function(){runAction(root,item.action);});
  });
 });
}
function articleFromLocation(){
 /* #ajuda/... é resto da navegação anterior: abrir o site cai no Início.
    Deep link explícito é ?ajuda=<artigo>. */
 try{if(/#(?:ajuda|help)\//i.test(location.hash||''))history.replaceState(null,'',location.pathname+location.search);}catch(e){}
 try{
  var q=new URLSearchParams(location.search).get('ajuda');
  if(q&&byId(q))return q;
 }catch(e){}
 return null;
}
function openArticle(id){
 var a=byId(id);if(!a)return false;
 currentId=id;openCats[a.cat]=true;
 if(window.LunexiaSettings&&window.LunexiaSettings.open)window.LunexiaSettings.open('help');
 var root=document.querySelector('[data-lx-help-slot]');
 if(root){if(!root.firstChild)renderInto(root);selectArticle(root,id,true);}
 return true;
}
/* Deep link frio: o artigo precisa vencer gate de conta, tour e renders
   tardios (no vídeo da Amanda o link caiu na Home). Reafirma a abertura
   até o artigo estar de fato visível; depois para, para não lutar com a
   navegação manual dela. */
var deepLinkDone=false;
function deepLinkVisible(id){
 var gate=document.querySelector('#lxGate');
 if(gate&&gate.classList.contains('show'))return false;
 if(document.querySelector('#tourOverlay'))return false;
 var settings=document.querySelector('#settings');
 var panel=document.querySelector('[data-lx-settings-panel="help"]');
 var reader=document.querySelector('[data-lx-help-reader]');
 if(!settings||!settings.classList.contains('active'))return false;
 if(!panel||panel.hidden||!reader)return false;
 var a=byId(id);
 if(!a||reader.textContent.indexOf(T(a.title))<0)return false;
 var r=reader.getBoundingClientRect();
 return r.bottom>0&&r.top<window.innerHeight;
}
function initDeepLink(tries){
 var id=articleFromLocation();
 if(!id||deepLinkDone)return;
 if(window.LunexiaSettings&&document.querySelector('[data-lx-help-slot]'))openArticle(id);
 if(deepLinkVisible(id)){deepLinkDone=true;return;}
 if((tries||0)<80)setTimeout(function(){initDeepLink((tries||0)+1);},400);
}
window.addEventListener('hashchange',function(){
 var id=articleFromLocation();
 if(id){deepLinkDone=false;initDeepLink(0);}
});
window.addEventListener('pageshow',function(){initDeepLink(0);});
window.addEventListener('load',function(){initDeepLink(0);});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){initDeepLink(0);});
else initDeepLink(0);
window.LunexiaHelp={renderInto:renderInto,openArticle:openArticle,
 articles:ARTICLES,quick:QUICK,categories:CATS,deepLink:deepLink};
})();
