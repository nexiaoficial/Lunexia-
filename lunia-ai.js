/* Lunexia v129 · LX129-AA-8M4Q2 · Criadora: Amanda Ashiley · Todos os direitos reservados. */
/* Lunia IA — motor local de intenção, pesquisa pública e geração completa.
   Sem servidor e sem chave: Wikipedia/Wikimedia Commons (CORS) + geração local.
   Não é uma IA generativa de nuvem; quando a pesquisa falha, avisa e não inventa fontes. */
(function(global){
'use strict';
var VERSION='2.1.0';
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function cap(s){s=String(s||'').trim();return s?s.charAt(0).toUpperCase()+s.slice(1):s}
function uid(){return 'lx'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function uniq(a){return Array.from(new Set((a||[]).filter(Boolean)))}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function stripHtml(s){return String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()}
function sentences(text,max){
  var parts=String(text||'').replace(/\s+/g,' ').match(/[^.!?…]+[.!?…]+["')\]]*|[^.!?…]+$/g)||[];
  return parts.map(function(x){return x.trim()}).filter(function(x){return x.length>25}).slice(0,max||99);
}
function currentLang(){
  try{if(typeof lang!=='undefined'&&lang)return lang}catch(e){}
  try{return (localStorage.getItem('lunexia.lang')||'pt').slice(0,2)}catch(e){return 'pt'}
}
var STR={
 pt:{searching:'Pesquisando fontes públicas…',images:'Buscando fotos reais no Wikimedia Commons…',building:'Montando o conteúdo completo…',editing:'Editando o projeto aberto…',done:function(t){return 'Pronto! Pesquisei, montei “'+t+'” com conteúdo completo e já abri para você editar. Quer que eu expanda, resuma, traduza ou adicione imagens? 🌙'},offline:'Não consegui pesquisar agora (sem conexão ou fonte indisponível), então montei uma estrutura completa local sem inventar fatos nem fontes. Quando houver internet, peça “pesquise e expanda” que eu completo com referências.',refs:'Referências',intro:'Introdução',conclusion:'Conclusão',overview:'Visão geral',keyPoints:'Pontos principais',thanks:'Obrigado! 🌙',source:'Fonte',imageCredit:'Imagem',summary:'Resumo',expanded:'Expansão pesquisada',table:'Tabela',chartData:'Dados para gráfico',aspect:'Aspecto',details:'Detalhes',value:'Valor',item:'Item',category:'Categoria',notes:'Observações',total:'Total',quantity:'Quantidade',price:'Preço',hello:'Oi! Eu sou a Lunia 🌙. Peça algo completo — por exemplo: “crie um documento sobre Van Gogh e A Noite Estrelada, com fotos”. Eu pesquiso fontes públicas, monto o conteúdo e abro na tela certa. Também edito o projeto aberto: expanda, resuma, traduza, deixe formal, adicione tabela, gráfico ou imagem.',need:'Me conta o que você quer criar ou editar 🌙',editDone:function(a){return 'Pronto! Apliquei: '+a+'. Quer mais algum ajuste? 🌙'},noProject:'Abra ou crie um projeto primeiro, aí eu edito ele para você 🌙',translateFail:'Não consegui traduzir agora (serviço público indisponível). Mantive o texto original.',formal:'texto mais formal',corrected:'correção de espaçamento, pontuação e repetições',summarized:'resumo',expandedA:'expansão com pesquisa',imageAdded:'imagem com crédito',tableAdded:'tabela',chartAdded:'dados de gráfico'},
 en:{searching:'Searching public sources…',images:'Finding real photos on Wikimedia Commons…',building:'Building the complete content…',editing:'Editing the open project…',done:function(t){return 'Done! I researched and built “'+t+'” with complete content and opened it for you. Want me to expand, summarize, translate or add images? 🌙'},offline:'I could not research right now (no connection or source unavailable), so I built a complete local structure without inventing facts or sources. When online, ask me to “research and expand” and I will add references.',refs:'References',intro:'Introduction',conclusion:'Conclusion',overview:'Overview',keyPoints:'Key points',thanks:'Thank you! 🌙',source:'Source',imageCredit:'Image',summary:'Summary',expanded:'Researched expansion',table:'Table',chartData:'Chart data',aspect:'Aspect',details:'Details',value:'Value',item:'Item',category:'Category',notes:'Notes',total:'Total',quantity:'Quantity',price:'Price',hello:'Hi! I am Lunia 🌙. Ask for something complete — for example: “create a document about Van Gogh and The Starry Night, with photos”. I research public sources, build the content and open the right screen. I also edit the open project: expand, summarize, translate, make formal, add a table, chart or image.',need:'Tell me what you want to create or edit 🌙',editDone:function(a){return 'Done! Applied: '+a+'. Any other adjustment? 🌙'},noProject:'Open or create a project first, then I will edit it 🌙',translateFail:'I could not translate right now (public service unavailable). I kept the original text.',formal:'more formal text',corrected:'spacing, punctuation and repetition fixes',summarized:'summary',expandedA:'researched expansion',imageAdded:'image with credit',tableAdded:'table',chartAdded:'chart data'},
 es:{searching:'Buscando fuentes públicas…',images:'Buscando fotos reales en Wikimedia Commons…',building:'Creando el contenido completo…',editing:'Editando el proyecto abierto…',done:function(t){return '¡Listo! Investigué y creé “'+t+'” con contenido completo y lo abrí para ti. ¿Quieres que lo amplíe, resuma, traduzca o añada imágenes? 🌙'},offline:'No pude investigar ahora (sin conexión o fuente no disponible), así que creé una estructura local completa sin inventar hechos ni fuentes. Con internet, pídeme “investiga y amplía” y añado referencias.',refs:'Referencias',intro:'Introducción',conclusion:'Conclusión',overview:'Visión general',keyPoints:'Puntos principales',thanks:'¡Gracias! 🌙',source:'Fuente',imageCredit:'Imagen',summary:'Resumen',expanded:'Ampliación investigada',table:'Tabla',chartData:'Datos para gráfico',aspect:'Aspecto',details:'Detalles',value:'Valor',item:'Ítem',category:'Categoría',notes:'Observaciones',total:'Total',quantity:'Cantidad',price:'Precio',hello:'¡Hola! Soy Lunia 🌙. Pide algo completo, por ejemplo: “crea un documento sobre Van Gogh y La noche estrellada, con fotos”. Investigo fuentes públicas, creo el contenido y abro la pantalla correcta. También edito el proyecto abierto: amplía, resume, traduce, hazlo formal, añade tabla, gráfico o imagen.',need:'Cuéntame qué quieres crear o editar 🌙',editDone:function(a){return '¡Listo! Apliqué: '+a+'. ¿Otro ajuste? 🌙'},noProject:'Abre o crea un proyecto primero y lo edito 🌙',translateFail:'No pude traducir ahora (servicio público no disponible). Mantuve el texto original.',formal:'texto más formal',corrected:'corrección de espacios, puntuación y repeticiones',summarized:'resumen',expandedA:'ampliación con investigación',imageAdded:'imagen con crédito',tableAdded:'tabla',chartAdded:'datos de gráfico'}
};
function S(l){return STR[l]||STR.pt}

/* ---------- intenção ---------- */
/* Erros comuns de digitação/ditado -> forma canônica (só p/ detectar intenção). */
var TYPO_FIXES=[
 [/\b(planila|planilhaa|planilhas|planihla|planiha)\b/g,'planilha'],
 [/\b(apresntacao|apresentassao|aprezentacao|apresentacaoo|slidee|eslaide|eslides)\b/g,'apresentacao'],
 [/\b(documeto|ducumento|documentoo|documneto|texto|testo)\b/g,'documento'],
 [/\b(vidio|viedo|videu|filminho|clipe)\b/g,'video'],
 [/\b(fto|fotu|fotinha|retrato)\b/g,'foto'],
 [/\b(dezain|desing|disain|convite|cartaz|panfleto)\b/g,'design'],
 [/\b(negosio|negocioo|coisinha|troco)\b/g,'negocio'],
 [/\b(fas|faze|faca|fazr|cria|monta|gera)\b/g,'faca'],
 [/\b(orcamentu|orsamento|gastinhos)\b/g,'orcamento'],
 [/\b(curriculu|curiculo)\b/g,'curriculo'],
 [/\b(configurassao|configuracoes|ajustes|opcoes)\b/g,'configuracoes'],
 [/\b(presupuesto|hoja de calculos)\b/g,'planilha']
];
function fixTypos(n){var s=' '+String(n||'')+' ';TYPO_FIXES.forEach(function(pair){s=s.replace(pair[0],pair[1])});return s.trim()}
var FORMAT_PATTERNS=[
 ['video',/\b(video|reels|animacao|animacion|clip)\b/],
 ['photo',/\b(foto|photo|imagem|imagen|picture|fotografia)\b/],
 ['design',/\b(design|arte|capa|cover|portada|post|flyer|banner|poster)\b/],
 ['form',/\b(formulario|form|inscricao|registro|registration|pesquisa de opiniao|encuesta|survey|questionario)\b/],
 ['tasks',/\b(tarefas?|tasks?|tareas?|planejador|planner|checklist|to ?do|lista de tarefas)\b/],
 ['notes',/\b(notas?|notes?|anotacoes|anotaciones|ideias|ideas)\b/],
 ['email',/\b(e-?mail|correo|carta eletronica|mensagem para|mensaje para)\b/],
 ['database',/\b(banco de dados|database|base de datos|cadastro de|clientes|customers|registros|records)\b/],
 ['sheet',/\b(planilha|spreadsheet|excel|hoja de calculo|orcamento|budget|presupuesto|tabela de dados|gastos|controle financeiro)\b/],
 ['slides',/\b(apresentacao|slides?|presentation|pitch|powerpoint|diapositivas?|seminario)\b/],
 ['doc',/\b(documento|document|word|redacao|artigo|relatorio|trabalho|ensaio|curriculo|proposta comercial|business proposal|propuesta comercial|resumo sobre|pdf)\b/]
];
var EDIT_PATTERNS=[
 ['expand',/\b(expanda|expandir|amplie|ampliar|aprofund|detalhe mais|continue|continuar|pesquise e|research and expand|amplia|expande)\b/],
 ['summarize',/\b(resuma|resumir|resumo|summarize|summary|resume|resumir|sintetize)\b/],
 ['translate',/\b(traduza|traduzir|translate|traduce|traducir|em ingles|em inglês|in english|en ingles|em espanhol|en espanol|em portugues|em português)\b/],
 ['formal',/\b(formal|formaliz|profissional|professional|profesional|academico|acadêmico)\b/],
 ['correct',/\b(corrija|corrigir|correcao|correção|correct|corrige|revisar|revise)\b/],
 ['addImage',/\b(adicion\w*|inclu\w*|coloque|ponha|add|anad\w*|añad\w*).{0,24}\b(imagem|foto|image|photo|imagen)\b|\b(imagem|foto).{0,12}\b(aqui|nisso|nele|nela)\b/],
 ['addTable',/\b(adicion\w*|inclu\w*|coloque|add|anad\w*|añad\w*).{0,24}\b(tabela|table|tabla)\b/],
 ['addChart',/\b(adicion\w*|inclu\w*|coloque|add|anad\w*|añad\w*|crie|gere).{0,24}\b(grafico|gráfico|chart|grafica|gráfica)\b/]
];
function detectFormats(q){
  var n=fixTypos(norm(q)).replace(/\b(com|con|with)\s+(fotos?|imagens|imagenes|images|photos?)\b/g,' '),hits=[];
  FORMAT_PATTERNS.forEach(function(pair){var m=pair[1].exec(n);if(m)hits.push({fmt:pair[0],at:m.index,word:m[0]})});
  hits.sort(function(a,b){return a.at-b.at});
  var found=uniq(hits.map(function(h){return h.fmt}));
  /* Composto só quando os formatos são pedidos juntos ("documento e slides").
     "planilha de notas" é planilha (notas é o tema); "foto para o trabalho" é foto. */
  if(found.length>1){
    var compound=/\b(documento|planilha|apresentacao|slides?|video|foto|design|notas?|tarefas?|formulario|e-?mail|banco de dados|curriculo)\s+(e|and|y|mais|tambem|plus)\s+(um |uma |un |una )?(documento|planilha|apresentacao|slides?|video|foto|design|notas?|tarefas?|formulario|e-?mail|banco de dados|curriculo)\b/.test(n);
    if(!compound)found=[found[0]];
  }
  return found;
}
function detectEdit(q){
  var n=fixTypos(norm(q));
  var create=/\b(crie|criar|cria|faca|faca|monte|monta|gere|gerar|gera|elabore|escreva|create|make|build|write|crea|haz|genera|escribe|quero um|quero uma|preciso de um|preciso de uma)\b/.test(n);
  /* "proposta comercial profissional" / "e-mail profissional" é CRIAÇÃO
     preenchida, não edição formal do projeto aberto: formal só é edição
     com comando explícito (deixe/torne/make it formal) ou sem pedido de criar. */
  var explicitFormal=/\b(deixe|torne|deixa|torna|formalize|formalizar|make it|hazlo|ponlo)\b.{0,24}\b(formal|profissional|professional|profesional)\b/.test(n);
  var creationNoun=/\b(documento|proposta|proposal|propuesta|e-?mail|correo|carta|curriculo|apresentacao|planilha|relatorio)\b/.test(n);
  for(var i=0;i<EDIT_PATTERNS.length;i++){
    if(!EDIT_PATTERNS[i][1].test(n))continue;
    if(create&&EDIT_PATTERNS[i][0]==='summarize'&&/\b(documento|texto)\b/.test(n))continue;
    if(EDIT_PATTERNS[i][0]==='formal'&&!explicitFormal&&(create||creationNoun))continue;
    return EDIT_PATTERNS[i][0]}
  return null;
}
function isBusinessProposal(intent){return /proposta comercial|business proposal|propuesta comercial/.test(norm((intent&&intent.prompt)||''))}
function isBusinessEmail(intent){return intent&&intent.format==='email'&&/apresentacao de empresa|apresentacao.*novo cliente|novo cliente|company presentation|new client|presentacion de empresa|nuevo cliente/.test(norm(intent.prompt||''))}
var ALIASES=[
 [/vangogh|van gogh/g,'Vincent van Gogh'],
 [/ceu estrelado|noite estrelada|starry night|noche estrellada/g,'A Noite Estrelada'],
 [/mona ?lisa/g,'Mona Lisa'],[/leonardo da ?vinci/g,'Leonardo da Vinci']
];
function cleanTopic(q){
  var s=String(q||'').trim().replace(/[?!.]+$/,'');
  s=s.replace(/^(oi|ola|olá|eae|hey|hello|hi|hola|bom dia|boa tarde|boa noite)[,! ]+/i,'');
  s=s.replace(/^lunia[,! ]+/i,'');
  s=s.replace(/^(sou (um |uma )?(aluno|aluna|estudante)[,.]?\s*(e\s+)?)/i,'');
  s=s.replace(/^(por favor[,!]?\s*)?(voce pode|você pode|pode|please|puedes)?\s*/i,'');
  s=s.replace(/^(me ajudar a|me ajuda a|ajudar a|ajuda para|ajuda pra|help me to|help me|ayudame a|ayúdame a)\s+/i,'');
  s=s.replace(/^(quero|preciso de|gostaria de|me faca|me faça|i want|i need|quiero|necesito)\s+/i,'');
  s=s.replace(/^(ajuda|help|ayuda)\s+(para|pra|to|a)\s+/i,'');
  s=s.replace(/^(me ajudar a|me ajuda a|ajudar a)\s+/i,'');
  s=s.replace(/^(crie|criar|cria|faca|faça|faz|fazer|monte|monta|montar|gere|gerar|gera|elabore|escreva|create|make|build|write|crea|haz|genera|escribe)\s+(para mim\s+)?(um|uma|a|an|un|una|o|la|el)?\s*/i,'');
  s=s.replace(/^(um|uma|a|an|un|una|o|la|el)\s+/i,'');
  if(/^(curr[ií]culo|curriculo|resume|résumé|cv)\b/i.test(s)){
    var rest=s.replace(/^(curr[ií]culo|curriculo|resume|résumé|cv)\s*/i,'').replace(/^(completo|completa|profissional)\s*/i,'').trim();
    return cap(('Currículo'+(rest?' '+rest:'')).replace(/\s+/g,' '));
  }
  s=s.replace(/^(documento|planilha|apresentacao|apresentação|slides?|document|spreadsheet|presentation|hoja de calculo|presentacion|presentación|video|vídeo|vidio|foto|fto|photo|imagem|design|dezain|planila|formulario|formulário|form|tarefas?|notas?|e-?mail|banco de dados|database|texto|artigo|relatorio|relatório|trabalho)\s+((completo|completa|complete|profissional|diferente|novo|nova|detalhado|detalhada|simples)\s+)?(sobre|de|da|do|das|dos|about|para|pra|for|del)?\s*/i,'');
  s=s.replace(/^(controlar|controle de|organizar|organizacao de|organização de)\s+/i,function(m){return /controlar/i.test(m)?'Controle de ':m});
  s=s.replace(/^(o|a|os|as)\s+(?=[A-ZÀ-Ýa-zà-ÿ])/i,'');
  s=s.replace(/^(neg[oó]cio|coisa|algo|tro[cç]o|pdf)\s+(pra|para|de|sobre)?\s*/i,'');
  s=s.replace(/^(pra|para)\s+(a|o|uma|um)?\s*/i,'');
  s=s.replace(/\b(com fotos?|com imagens|com tudo|with photos?|with images|con fotos|con imagenes|bem completo|completo|completa)\b/gi,'');
  s=s.replace(/\b(para o trabalho|para trabalho|para a faculdade|para faculdade|para a escola|para escola|for college|for school|para la universidad|para la escuela|para criancas|para crianças|for kids|para ninos|para niños)\b/gi,'');
  s=s.replace(/\b(em formato abnt|nas normas da abnt|abnt|formal|profissional|curto|curta|longo|longa|detalhado|detalhada)\b/gi,'');
  s=s.replace(/^chamad[oa]\s+/i,'');
  s=s.replace(/\s+/g,' ').replace(/^[,.\-–—:; ]+|[,.\-–—:; ]+$/g,'');
  /* especificação não é tema: corta 'com ...' / ': ...' descritivo */
  if(s.length>34){var cut=s.split(/\s+com\s+|\s*:\s*/i)[0];if(cut.trim().length>=8)s=cut.trim()}
  return cap(s)||cap(String(q||'').trim());
}
function isGradesSheet(prompt,topic){
  var n=norm(String(prompt||'')+' '+String(topic||''));
  return /\b(notas?|medias?|calificaciones|promedios?|grades?|averages?)\b/.test(n)
    &&/\b(planilha|spreadsheet|excel|hoja de calculo|turma|alunos?|alumn\w*|students?|class|clase|escola|school|escuela)\b/.test(n);
}
function isSalesSheet(prompt,topic){
  var n=norm(String(prompt||'')+' '+String(topic||''));
  return /\b(vendas?|sales?|ventas?)\b/.test(n)
    &&/\b(planilha|spreadsheet|excel|hoja de calculo|controle|control|loja|store|tienda|negocio|business)\b/.test(n);
}
function shortTitle(topic,format,prompt,lang){
  var n=norm(prompt||''),t=String(topic||'').trim();
  if(/proposta comercial|business proposal|propuesta comercial/.test(n))return lang==='en'?'Business proposal':lang==='es'?'Propuesta comercial':'Proposta comercial';
  if(/orcamento|budget|presupuesto/.test(n))return lang==='en'?'Monthly budget':lang==='es'?'Presupuesto mensual':'Orçamento mensal';
  if(/fluxo de caixa|cash ?flow/.test(n))return 'Fluxo de caixa';
  if(/controle de gastos|gastos mensais/.test(n))return 'Controle de gastos';
  if(/apresentacao de empresa|company presentation/.test(n))return 'Apresentação da empresa';
  if(/contrato/.test(n)&&format==='doc')return 'Contrato';
  if(/ata de reuniao/.test(n))return 'Ata de reunião';
  if(format==='email'&&/apresentacao de empresa|company presentation|presentacion de empresa/.test(n))return lang==='en'?'Company introduction email':lang==='es'?'Correo de presentación':'E-mail de apresentação';
  if(format==='sheet'&&isSalesSheet(prompt,topic)){
    return lang==='en'?'Sales tracker':lang==='es'?'Control de ventas':'Controle de vendas';
  }
  if(format==='sheet'&&isGradesSheet(prompt,topic)){
    if(lang==='en')return /class|students/.test(n)?'Class grades and averages':'Grades and averages';
    if(lang==='es')return /clase|alumn/.test(n)?'Calificaciones de la clase':'Calificaciones y promedios';
    return /turma|alunos/.test(n)?'Notas e médias da turma':'Notas e médias';
  }
  if(/curriculo|resume/.test(norm(t))){
    if(lang==='en')return /first job/.test(n)?'First-job résumé':'Résumé';
    if(lang==='es')return /primer empleo/.test(n)?'Currículum — primer empleo':'Currículum';
    return /primeiro emprego/.test(n)?'Currículo de primeiro emprego':'Currículo';
  }
  t=t.replace(/^(controle de|organizacao de|organização de)\s+/i,'');
  t=t.replace(/\s+(para|pra|for|para la|para el)\s+(a\s+|o\s+|uma\s+|um\s+)?(escola|faculdade|trabalho|aula|school|college|work|escuela|universidad|clase).*$/i,'');
  if(t.length<=48)return cap(t);
  var words=t.split(/\s+/),out='';
  for(var i=0;i<words.length&&i<7;i++){
    var next=out?out+' '+words[i]:words[i];
    if(next.length>46)break;
    out=next;
  }
  out=(out||t.slice(0,46)).replace(/\s+(e|de|da|do|das|dos|para|pra|com|a|o|as|os|and|of|for|with|the|y|con|la|el)$/i,'');
  return cap(out);
}

/* Pedido simples com título/conteúdo dados pela pessoa: respeitar literal,
   sem pesquisar nem encher de texto genérico (correção Jack v150). */
function explicitTitle(q){
  var m=/\b(?:chamad[oa]|titulad[oa]|nomead[oa]|named|called|titulad[oa]|llamad[oa])\s+["“”']?(.+?)(?=\s+com\s+(?:um\s+|uma\s+|o\s+|a\s+)?(?:texto|lista|itens?|conte[uú]do)\b|\s*[:\-–—]\s|\s+para\b|$)/i.exec(String(q||''));
  if(!m)return '';
  var t=m[1].replace(/["“”'.]+$/,'').replace(/\s+/g,' ').trim();
  return t.length>=2&&t.length<=80?cap(t):'';
}
function userContent(q){
  var s=String(q||'');
  var m=/\bcom\s+(?:o\s+|a\s+)?(?:texto|conte[uú]do)\s*:\s*(.+)$/i.exec(s)
      ||/\bcom\s+(?:uma\s+)?lista(?:\s+(?:curta|simples))?\s*:\s*(.+)$/i.exec(s)
      ||/\b(?:lista|itens|tarefas?|items?)\s*:\s*(.+)$/i.exec(s);
  if(!m)return null;
  var raw=m[1].replace(/[.!?]+$/,'').trim();
  if(!raw)return null;
  var isList=/lista|itens|tarefas?|items?/i.test(m[0])||/,|;/.test(raw);
  var items=isList?raw.split(/\s*[,;]\s*|\s+e\s+(?=[A-Za-zÀ-ÿ])/).map(function(x){return cap(x.trim())}).filter(Boolean):[];
  return {text:raw,items:items.length>1?items:[]};
}
function parseIntent(prompt,langOverride){
  var q=String(prompt||'').trim(),n=norm(q),lang=langOverride||detectPromptLang(q,currentLang());
  var edit=detectEdit(q);
  var formats=detectFormats(q);
  var audience=/faculdade|universidade|college|university|universidad/.test(n)?'university':/escola|school|escuela|crianca|criança|kids|ninos|niños/.test(n)?'school':/empresa|negocio|negócio|business|startup|cliente/.test(n)?'business':'general';
  var tone=/formal|academico|acadêmico|abnt/.test(n)?'formal':/divertido|engracado|engraçado|fun|divertido/.test(n)?'fun':/profissional|professional|profesional/.test(n)?'professional':'clear';
  var size=/curto|curta|breve|short|breve|resumid/.test(n)?'short':/longo|longa|detalhado|detalhada|completo|completa|aprofundado|long|detailed|complete/.test(n)?'long':'medium';
  var wantsImages=/foto|imagem|photo|image|imagen|com tudo/.test(n)||true;
  var givenTitle=explicitTitle(q),given=userContent(q);
  var topic=givenTitle||cleanTopic(q);
  if(!givenTitle&&given&&formats[0]==='tasks')topic=lang==='en'?'Task list':lang==='es'?'Lista de tareas':'Lista de tarefas';
  var simpleLocal=!!(givenTitle||given||(/\bsimples\b|\bsimple\b/.test(n)&&given));
  return {prompt:q,lang:lang,edit:edit,formats:formats.length?formats:['doc'],format:formats[0]||'doc',topic:topic,title:givenTitle||shortTitle(topic,formats[0]||'doc',q,lang),givenTitle:givenTitle,userText:given?given.text:'',userItems:given?given.items:[],simpleLocal:simpleLocal,audience:audience,tone:tone,size:given?'short':size,abnt:/abnt/.test(n),wantsImages:wantsImages,compound:formats.length>1};
}
function searchQueries(topic){
  var t=topic,qs=[t];
  ALIASES.forEach(function(pair){if(pair[0].test(norm(t)))qs.push(pair[1])});
  /* combinações conhecidas melhoram a busca da obra + artista */
  if(/van gogh/i.test(t)&&/estrelad|starry/i.test(t))qs.push('A Noite Estrelada Van Gogh','Vincent van Gogh');
  return uniq(qs).slice(0,4);
}

/* ---------- pesquisa pública (Wikipedia + Wikimedia Commons) ---------- */
function fetchJson(url,fetchImpl,timeoutMs){
  var f=fetchImpl||global.fetch;
  if(!f)return Promise.reject(new Error('fetch unavailable'));
  var ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
  var timer=ctrl?setTimeout(function(){ctrl.abort()},timeoutMs||9000):null;
  return f(url,ctrl?{signal:ctrl.signal,referrerPolicy:'strict-origin-when-cross-origin'}:undefined).then(function(r){
    if(timer)clearTimeout(timer);
    if(!r.ok)throw new Error('HTTP '+r.status);
    var len=Number(r.headers&&r.headers.get&&r.headers.get('content-length'));
    if(len>2000000)throw new Error('response too large');
    return r.text().then(function(text){
      if(text.length>2000000)throw new Error('response too large');
      return JSON.parse(text);
    });
  }).catch(function(e){if(timer)clearTimeout(timer);throw e});
}
function wikiUrl(u,lang){
  var s=String(u||'');
  return new RegExp('^https://'+lang+'\\.wikipedia\\.org/[^\\s"<>]+$').test(s)?s:'';
}
function uploadUrl(u){
  var s=String(u||'');
  return /^https:\/\/upload\.wikimedia\.org\/[^\s"'<>]+$/.test(s)?s:'';
}
function parseExtract(extract){
  var sections=[],current={heading:'',paras:[]};
  String(extract||'').split(/\n+/).forEach(function(line){
    line=line.trim();if(!line)return;
    var m=/^(={2,})\s*(.+?)\s*\1$/.exec(line);
    if(m){if(current.heading||current.paras.length)sections.push(current);current={heading:m[2].trim(),paras:[]}}
    else if(line.length>40)current.paras.push(line);
  });
  if(current.heading||current.paras.length)sections.push(current);
  return sections.filter(function(s){return s.paras.length});
}
function wikiSearch(query,lang,fetchImpl){
  if(!/^[a-z-]{2,12}$/.test(lang))lang='pt';
  query=String(query||'').slice(0,200);
  var base='https://'+lang+'.wikipedia.org/w/api.php?origin=*&format=json&action=query&generator=search&gsrnamespace=0&gsrlimit=5&prop=pageimages%7Cinfo&inprop=url&pilimit=max&pithumbsize=1000&gsrsearch='+encodeURIComponent(query);
  return fetchJson(base,fetchImpl).then(function(data){
    var pages=data&&data.query&&data.query.pages?Object.values(data.query.pages):[];
    pages.sort(function(a,b){return (a.index||99)-(b.index||99)});
    /* extracts de artigo inteiro vêm um por vez na API; busca cada título */
    return Promise.all(pages.slice(0,4).map(function(p){
      var u='https://'+lang+'.wikipedia.org/w/api.php?origin=*&format=json&action=query&prop=extracts&explaintext=1&exsectionformat=wiki&titles='+encodeURIComponent(p.title);
      return fetchJson(u,fetchImpl).then(function(d){
        var pg=d&&d.query&&d.query.pages?Object.values(d.query.pages)[0]:null;
        p.extract=pg&&pg.extract||'';
        return p;
      }).catch(function(){p.extract='';return p});
    }));
  }).then(function(pages){
    return pages.filter(function(p){return p.extract&&p.extract.length>200}).map(function(p){
      var pageUrl=wikiUrl(p.fullurl,lang)||('https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(String(p.title).replace(/ /g,'_')));
      var thumb=p.thumbnail?uploadUrl(p.thumbnail.source):'';
      return {title:String(p.title).slice(0,300),url:pageUrl,
        extract:p.extract,sections:parseExtract(p.extract),
        image:thumb?{src:thumb,caption:String(p.title).slice(0,300),credit:'Wikimedia / Wikipedia',page:pageUrl}:null,
        sourceName:'Wikipedia ('+lang.toUpperCase()+')'};
    });
  });
}
function cleanCredit(html){
  var t=stripHtml(html||'').replace(/\s+/g,' ').trim();
  return t.length>140?t.slice(0,137)+'…':t;
}
function commonsImages(query,fetchImpl,limit){
  var url='https://commons.wikimedia.org/w/api.php?origin=*&format=json&action=query&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url%7Cextmetadata%7Cmime&iiurlwidth=1100&gsrsearch='+encodeURIComponent('filetype:bitmap '+query);
  return fetchJson(url,fetchImpl).then(function(data){
    var pages=data&&data.query&&data.query.pages?Object.values(data.query.pages):[];
    pages.sort(function(a,b){return (a.index||99)-(b.index||99)});
    var out=[];
    pages.forEach(function(p){
      var ii=p.imageinfo&&p.imageinfo[0];if(!ii||!/^image\/(jpeg|png|webp)$/.test(ii.mime||''))return;
      var meta=ii.extmetadata||{};
      var title=String(p.title||'').replace(/^File:/,'').replace(/\.[a-z0-9]+$/i,'').replace(/_/g,' ');
      var artist=cleanCredit(meta.Artist&&meta.Artist.value);
      var license=cleanCredit(meta.LicenseShortName&&meta.LicenseShortName.value);
      var src=uploadUrl(ii.thumburl||ii.url);
      var page=/^https:\/\/commons\.wikimedia\.org\/[^\s"'<>]+$/.test(String(ii.descriptionurl||''))?ii.descriptionurl:'';
      if(src)out.push({src:src,caption:title.slice(0,300),credit:[artist,license].filter(Boolean).join(' · ')||'Wikimedia Commons',page:page});
    });
    return out.slice(0,limit||4);
  }).catch(function(){return []});
}

function topicTokens(topic){
  var stop={sobre:1,para:1,com:1,uma:1,um:1,de:1,da:1,do:1,e:1,o:1,a:1,the:1,and:1,about:1,con:1,una:1};
  var toks=norm(topic).split(/[^a-z0-9]+/).filter(function(w){return w.length>2&&!stop[w]});
  if(/van gogh/.test(norm(topic)))toks.push('van','gogh','vincent');
  if(/estrelad|starry/.test(norm(topic)))toks.push('estrelada','starry','noite');
  return uniq(toks);
}
function relevanceScore(text,topic,title){
  var toks=topicTokens(topic),n=' '+norm(text)+' ',nt=' '+norm(title||'')+' ',score=0,hit=0,titleHit=0;
  toks.forEach(function(t){
    var re=new RegExp('[^a-z0-9]'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[^a-z0-9]','g');
    var inTitle=re.test(nt);re.lastIndex=0;
    var count=(n.match(re)||[]).length;
    if(inTitle){score+=6;titleHit++}
    if(count||inTitle)hit++;
    score+=Math.min(count,4);
  });
  if(toks.length&&hit/toks.length<0.6)return 0;
  if(toks.length>1&&!titleHit)return Math.min(score,6);
  return score;
}

function research(topic,lang,fetchImpl,onProgress){
  var queries=searchQueries(topic);
  var netErrors=0;
  var jobs=queries.map(function(q){return wikiSearch(q,lang,fetchImpl).catch(function(){netErrors++;return[]})});
  /* se o idioma local não achar, tenta inglês como reserva;
     se a rede falhou em tudo, não faz a pessoa esperar de novo: estrutura local honesta */
  return Promise.all(jobs).then(function(groups){
    var pages=[];groups.forEach(function(g){g.forEach(function(p){if(!pages.some(function(x){return x.url===p.url}))pages.push(p)})});
    if(!pages.length&&netErrors>=queries.length)throw new Error('offline');
    if(pages.length||lang==='en')return pages;
    return Promise.all(queries.map(function(q){return wikiSearch(q,'en',fetchImpl).catch(function(){return[]})})).then(function(gs){
      var out=[];gs.forEach(function(g){g.forEach(function(p){if(!out.some(function(x){return x.url===p.url}))out.push(p)})});return out;
    });
  }).then(function(pages){
    if(onProgress)onProgress('images');
    var imgJobs=queries.slice(0,3).map(function(q){return commonsImages(q,fetchImpl,4)});
    return Promise.all(imgJobs).then(function(groups){
      var images=[];groups.forEach(function(g){g.forEach(function(im){if(im.src&&!images.some(function(x){return x.src===im.src}))images.push(im)})});
      pages.forEach(function(p){if(p.image&&!images.some(function(x){return x.src===p.image.src}))images.unshift(p.image)});
      pages=pages.map(function(p){p._score=relevanceScore(p.extract,topic,p.title);return p})
        .sort(function(a,b){return b._score-a._score}).filter(function(p,idx,arr){return p._score>=Math.max(12,(arr[0]?arr[0]._score:0)*0.6)});
      images=images.map(function(im){im._score=relevanceScore((im.caption||'')+' '+(im.page||''),topic,im.caption);return im})
        .filter(function(im){return im._score>=12}).sort(function(a,b){return b._score-a._score});
      return {ok:pages.length>0,queries:queries,pages:pages.slice(0,4),images:images.slice(0,6),
        references:pages.slice(0,4).map(function(p){return {title:p.title,url:p.url,source:p.sourceName}})};
    });
  }).catch(function(){
    return {ok:false,queries:queries,pages:[],images:[],references:[]};
  });
}

/* ---------- síntese local a partir da pesquisa ---------- */
function bestSections(researchData,size){
  var max=size==='short'?3:size==='long'?8:5,out=[];
  (researchData.pages||[]).forEach(function(page){
    page.sections.forEach(function(sec){
      if(/referencias|referências|references|bibliografia|ligacoes externas|ligações externas|external links|ver tambem|ver também|see also|notas|notes/i.test(norm(sec.heading)))return;
      var paras=sec.paras.slice(0,size==='long'?3:2).map(function(p){
        var ss=sentences(p,size==='short'?3:6);return ss.join(' ')||p.slice(0,700);
      }).filter(Boolean);
      if(paras.length)out.push({heading:sec.heading||page.title,paras:paras,page:page.title});
    });
  });
  /* evita repetir o mesmo título de seção de páginas diferentes */
  var seen={},dedup=[];
  out.forEach(function(s){var k=norm(s.heading);if(!seen[k]){seen[k]=1;dedup.push(s)}});
  return dedup.slice(0,max);
}
function introParagraph(intent,researchData){
  var first=researchData.pages&&researchData.pages[0];
  if(first){
    var lead=first.sections[0]&&first.sections[0].paras[0];
    var ss=sentences(lead||'',intent.size==='short'?2:4);
    if(ss.length)return ss.join(' ');
  }
  var topic=intent.topic;
  if(intent.lang==='en')return 'This material presents '+topic+' in an organized way: what it is, why it matters, the main points to understand it and how to keep exploring the theme with reliable sources.';
  if(intent.lang==='es')return 'Este material presenta '+topic+' de forma organizada: qué es, por qué importa, los puntos principales para comprenderlo y cómo seguir explorando el tema con fuentes confiables.';
  return 'Este material apresenta '+topic+' de forma organizada: o que é, por que importa, os pontos principais para compreender o tema e como continuar explorando o assunto com fontes confiáveis.';
}
function conclusionParagraph(intent,researchData){
  var heads=bestSections(researchData,'short').map(function(s){return s.heading}).filter(Boolean).slice(0,3);
  if(intent.lang==='en')return 'In summary, '+intent.topic+' becomes clearer when we connect '+(heads.length?heads.join(', '):'context, key facts and interpretation')+'. Revisiting the references below is the best next step to deepen each point with primary and encyclopedic sources.';
  if(intent.lang==='es')return 'En resumen, '+intent.topic+' se comprende mejor al conectar '+(heads.length?heads.join(', '):'contexto, hechos principales e interpretación')+'. Revisar las referencias siguientes es el mejor paso para profundizar cada punto con fuentes enciclopédicas.';
  return 'Em síntese, '+intent.topic+' fica mais claro quando conectamos '+(heads.length?heads.join(', '):'contexto, fatos principais e interpretação')+'. Revisitar as referências abaixo é o melhor próximo passo para aprofundar cada ponto com fontes enciclopédicas e primárias.';
}
function figureHtml(img,lang){
  if(!img||!img.src)return '';
  var credit=[img.caption,img.credit].filter(Boolean).join(' — ');
  return '<figure style="margin:18px 0;text-align:center"><img src="'+esc(img.src)+'" alt="'+esc(img.caption||'')+'" style="max-width:100%;height:auto;border-radius:12px"><figcaption style="font-size:.85em;color:#555;margin-top:6px">'+esc(credit)+(img.page?' · <a href="'+esc(img.page)+'">'+esc(S(lang).source)+'</a>':'')+'</figcaption></figure>';
}
function referencesHtml(researchData,lang){
  if(!researchData.references||!researchData.references.length)return '';
  return '<h2>'+esc(S(lang).refs)+'</h2><ul>'+researchData.references.map(function(r){
    return '<li>'+esc(r.title)+' — '+esc(r.source)+'. <a href="'+esc(r.url)+'">'+esc(r.url)+'</a></li>';
  }).join('')+'</ul>';
}
function isResume(intent){return /curriculo|resume|cv\b/.test(norm(intent.prompt+' '+intent.topic))}
function buildResume(intent){
  var extra=intent.topic.replace(/^curr[ií]culo\s*/i,'').trim();
  return '<h1>Currículo'+(extra?' — '+esc(cap(extra)):'')+'</h1>'
   +'<p><strong>Seu nome completo</strong><br>Cidade, Estado · (00) 00000-0000 · seu@email.com</p>'
   +'<h2>Objetivo</h2><p>Descreva em uma ou duas frases a vaga ou área que você procura'+(extra?' ('+esc(extra)+')':'')+' e o que você pode oferecer.</p>'
   +'<h2>Formação</h2><ul><li><strong>Curso / escola</strong> — instituição, ano de conclusão</li><li>Outros cursos relevantes</li></ul>'
   +'<h2>Experiência</h2><ul><li><strong>Cargo ou atividade</strong> — empresa/projeto, período<br>Descreva suas principais tarefas e resultados.</li></ul>'
   +'<h2>Habilidades</h2><ul><li>Comunicação e trabalho em equipe</li><li>Informática / ferramentas que você domina</li><li>Idiomas</li></ul>'
   +'<p><em>Edite cada campo com seus dados reais. Peça à Lunia: “deixe formal” ou “expanda a experiência”.</em></p>';
}
function buildProposal(intent){
  var lang=intent.lang;
  if(lang==='en')return '<h1>Business proposal</h1><p><strong>Prepared for:</strong> [client/company name] · <strong>Date:</strong> '+new Date().toLocaleDateString('en-US')+'</p>'
   +'<h2>Introduction</h2><p>Thank you for the opportunity to present this proposal. We help companies like yours organize documents, spreadsheets, presentations and communication in one place, with quality and agility.</p>'
   +'<h2>Services</h2><ul><li>Documents and proposals ready to edit and export as PDF</li><li>Financial spreadsheets with formulas and reports</li><li>Presentations, forms and professional email</li><li>Support and follow-up during implementation</li></ul>'
   +'<h2>Investment</h2><p>Starter plan: $ [value]/month · Professional plan: $ [value]/month. Edit the values to your offer; payment terms: [e.g. monthly, by invoice].</p>'
   +'<h2>Timeline</h2><ul><li>Week 1: setup and first materials</li><li>Week 2: review and adjustments</li><li>Week 3: delivery and training</li></ul>'
   +'<h2>Terms and next steps</h2><p>This proposal is valid for 15 days. To accept, reply confirming the chosen plan and we schedule the kickoff. Questions? We are happy to help. 🌙</p>';
  if(lang==='es')return '<h1>Propuesta comercial</h1><p><strong>Preparada para:</strong> [cliente/empresa] · <strong>Fecha:</strong> '+new Date().toLocaleDateString('es-ES')+'</p>'
   +'<h2>Presentación</h2><p>Gracias por la oportunidad de presentar esta propuesta. Ayudamos a empresas como la tuya a organizar documentos, hojas, presentaciones y comunicación en un solo lugar.</p>'
   +'<h2>Servicios</h2><ul><li>Documentos y propuestas listos para editar y exportar en PDF</li><li>Hojas financieras con fórmulas e informes</li><li>Presentaciones, formularios y correo profesional</li><li>Soporte y seguimiento en la implementación</li></ul>'
   +'<h2>Inversión</h2><p>Plan inicial: $ [valor]/mes · Plan profesional: $ [valor]/mes. Edita los valores según tu oferta.</p>'
   +'<h2>Plazos</h2><ul><li>Semana 1: configuración y primeros materiales</li><li>Semana 2: revisión y ajustes</li><li>Semana 3: entrega y capacitación</li></ul>'
   +'<h2>Condiciones y próximos pasos</h2><p>Propuesta válida por 15 días. Para aceptar, responde confirmando el plan y agendamos el inicio. 🌙</p>';
  return '<h1>Proposta comercial</h1><p><strong>Preparada para:</strong> [nome do cliente/empresa] · <strong>Data:</strong> '+new Date().toLocaleDateString('pt-BR')+'</p>'
   +'<h2>Apresentação</h2><p>Obrigada pela oportunidade de apresentar esta proposta. Ajudamos empresas como a sua a organizar documentos, planilhas, apresentações e comunicação em um só lugar, com qualidade e agilidade.</p>'
   +'<h2>Serviços</h2><ul><li>Documentos e propostas prontos para editar e exportar em PDF</li><li>Planilhas financeiras com fórmulas e relatórios</li><li>Apresentações, formulários e e-mail profissional</li><li>Suporte e acompanhamento na implantação</li></ul>'
   +'<h2>Valores</h2><p>Plano inicial: R$ [valor]/mês · Plano profissional: R$ [valor]/mês. Edite os valores conforme a sua oferta; forma de pagamento: [ex.: mensal, via Pix ou boleto].</p>'
   +'<h2>Prazos</h2><ul><li>Semana 1: configuração e primeiros materiais</li><li>Semana 2: revisão e ajustes</li><li>Semana 3: entrega e treinamento</li></ul>'
   +'<h2>Condições e próximos passos</h2><p>Esta proposta vale por 15 dias. Para aceitar, responda confirmando o plano escolhido e agendamos o início. Qualquer dúvida, estamos à disposição. 🌙</p>';
}
function buildDocument(intent,researchData){
  if(intent.userItems&&intent.userItems.length)
    return '<h1>'+esc(intent.title)+'</h1><ul>'+intent.userItems.map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</ul>';
  if(intent.userText)
    return '<h1>'+esc(intent.title)+'</h1>'+intent.userText.split(/\n+/).map(function(par){return '<p>'+esc(par)+'</p>'}).join('');
  if(isResume(intent))return buildResume(intent);
  if(isBusinessProposal(intent))return buildProposal(intent);
  var lang=intent.lang,L=S(lang),secs=bestSections(researchData,intent.size);
  var html='';
  if(intent.abnt){
    html+='<p style="text-align:center"><strong>'+esc(intent.title.toUpperCase())+'</strong></p><p style="text-align:center">Lunexia 🌙</p><p style="text-align:center">'+new Date().getFullYear()+'</p>';
  }
  html+='<h1>'+esc(intent.title)+'</h1>';
  if(researchData.images[0])html+=figureHtml(researchData.images[0],lang);
  html+='<h2>'+esc(L.intro)+'</h2><p>'+esc(introParagraph(intent,researchData))+'</p>';
  if(!secs.length){
    var generic=lang==='en'?['Context and origin','Main characteristics','Importance and legacy','How to explore further']:lang==='es'?['Contexto y origen','Características principales','Importancia y legado','Cómo seguir explorando']:['Contexto e origem','Características principais','Importância e legado','Como continuar explorando'];
    generic.forEach(function(h,i){
      html+='<h2>'+esc(h)+'</h2><p>'+esc(lang==='en'
        ?'Use this section to develop '+intent.topic+' with verified information: dates, people, places and evidence. Ask Lunia to “research and expand” when online to fill it with cited sources.'
        :lang==='es'
        ?'Usa esta sección para desarrollar '+intent.topic+' con información verificada: fechas, personas, lugares y evidencias. Pide a Lunia “investiga y amplía” con internet para completarla con fuentes citadas.'
        :'Use esta seção para desenvolver '+intent.topic+' com informações verificadas: datas, pessoas, lugares e evidências. Peça à Lunia “pesquise e expanda” com internet para preenchê-la com fontes citadas.')+'</p>';
      if(researchData.images[i+1])html+=figureHtml(researchData.images[i+1],lang);
    });
  }else{
    secs.forEach(function(sec,i){
      html+='<h2>'+esc(sec.heading)+'</h2>'+sec.paras.map(function(p){return '<p>'+esc(p)+'</p>'}).join('');
      if(researchData.images[i+1])html+=figureHtml(researchData.images[i+1],lang);
    });
  }
  html+='<h2>'+esc(L.conclusion)+'</h2><p>'+esc(conclusionParagraph(intent,researchData))+'</p>';
  html+=referencesHtml(researchData,lang);
  return html;
}
function bulletsFrom(text,max){return sentences(text,max||4).map(function(s){return s.length>180?s.slice(0,177)+'…':s})}
function buildSlides(intent,researchData){
  if(intent.userItems&&intent.userItems.length)
    return ['<h1>'+esc(intent.title)+'</h1>','<h2>'+esc(intent.title)+'</h2><ul>'+intent.userItems.map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</ul>','<h1>'+esc(S(intent.lang).thanks)+'</h1><p>Lunexia 🌙</p>'];
  if(intent.userText)
    return ['<h1>'+esc(intent.title)+'</h1><p>'+esc(intent.userText)+'</p>','<h1>'+esc(S(intent.lang).thanks)+'</h1><p>Lunexia 🌙</p>'];
  var lang=intent.lang,L=S(lang),secs=bestSections(researchData,intent.size==='short'?'short':'medium');
  var slides=[];
  slides.push('<h1>'+esc(intent.title)+'</h1><p>'+esc(introParagraph(intent,researchData).slice(0,260))+'</p>'+(researchData.images[0]?'<img src="'+esc(researchData.images[0].src)+'" alt="'+esc(researchData.images[0].caption||'')+'" style="max-width:70%;max-height:46%;border-radius:14px">':''));
  slides.push('<h2>'+esc(L.overview)+'</h2><ul>'+bulletsFrom(introParagraph(intent,researchData),4).map(function(b){return '<li>'+esc(b)+'</li>'}).join('')+'</ul>');
  secs.slice(0,intent.size==='long'?7:5).forEach(function(sec,i){
    var bs=bulletsFrom(sec.paras.join(' '),4);
    slides.push('<h2>'+esc(sec.heading)+'</h2><ul>'+bs.map(function(b){return '<li>'+esc(b)+'</li>'}).join('')+'</ul>'+(researchData.images[i+1]?'<img src="'+esc(researchData.images[i+1].src)+'" alt="'+esc(researchData.images[i+1].caption||'')+'" style="max-width:55%;max-height:38%;border-radius:12px">':''));
  });
  slides.push('<h2>'+esc(L.conclusion)+'</h2><p>'+esc(conclusionParagraph(intent,researchData))+'</p>');
  if(researchData.references.length)slides.push('<h2>'+esc(L.refs)+'</h2><ul>'+researchData.references.map(function(r){return '<li>'+esc(r.title)+' — '+esc(r.url)+'</li>'}).join('')+'</ul>');
  slides.push('<h1>'+esc(L.thanks)+'</h1><p>Lunexia 🌙</p>');
  return slides;
}
function parseMoneyItems(prompt){
  var items=[],re=/([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ ]{1,40}?)\s*(?:R\$|\$|€)?\s*(\d+(?:[.,]\d{1,2})?)/g,m;
  while((m=re.exec(prompt))){var name=m[1].trim();if(!/^(de|para|com|e|a|o)$/i.test(name))items.push({name:cap(name),value:parseFloat(m[2].replace(',','.'))})}
  return items.slice(0,12);
}
function buildSheet(intent,researchData){
  var lang=intent.lang,L=S(lang),data={},styles={};
  function set(ref,v,style){data[ref]=String(v);if(style)styles[ref]=style}
  var head={bold:true,bg:'#312e81',color:'#ffffff'};
  var money=parseMoneyItems(intent.prompt);
  var isBudget=/orcamento|orçamento|budget|presupuesto|gastos|despesas|financeiro/.test(norm(intent.prompt));
  var colWidths={A:28,B:52,C:30,D:16,E:16,F:28};
  if(isGradesSheet(intent.prompt,intent.topic)){
    /* Planilha escolar pronta para editar, sempre no idioma do pedido:
       nada de conteúdo genérico de pesquisa nem cabeçalho em outro idioma. */
    var G=lang==='en'
      ?{student:'Student',test:'Test',work:'Assignment',average:'Average',status:'Status',pass:'Passed',retry:'Needs review',classAverage:'Class average',passed:'Students passed',avgFn:'AVERAGE',ifFn:'IF',countFn:'COUNTIF'}
      :lang==='es'
      ?{student:'Alumno',test:'Examen',work:'Trabajo',average:'Promedio',status:'Situación',pass:'Aprobado',retry:'Recuperación',classAverage:'Promedio de la clase',passed:'Alumnos aprobados',avgFn:'PROMEDIO',ifFn:'SI',countFn:'CONTAR.SI'}
      :{student:'Aluno',test:'Prova',work:'Trabalho',average:'Média',status:'Situação',pass:'Aprovado',retry:'Recuperação',classAverage:'Média da turma',passed:'Alunos aprovados',avgFn:'MÉDIA',ifFn:'SE',countFn:'CONT.SE'};
    set('A1',G.student,head);set('B1',G.test+' 1',head);set('C1',G.test+' 2',head);
    set('D1',G.work,head);set('E1',G.average,head);set('F1',G.status,head);
    [['Ana',8,9,8.5],['Bruno',6,7,6.5],['Carla',10,9,9.5],['Diego',5,6,5.5],['Elisa',7,8,7.5]]
      .forEach(function(row,i){
        var r=i+2;
        set('A'+r,row[0]);set('B'+r,row[1],{format:'number'});set('C'+r,row[2],{format:'number'});
        set('D'+r,row[3],{format:'number'});
        set('E'+r,'='+G.avgFn+'(B'+r+':D'+r+')',{bold:true,format:'number'});
        set('F'+r,'='+G.ifFn+'(E'+r+'>=6;"'+G.pass+'";"'+G.retry+'")');
      });
    set('A8',G.classAverage,head);set('E8','='+G.avgFn+'(E2:E6)',{bold:true,format:'number'});
    set('A9',G.passed,head);set('E9','='+G.countFn+'(F2:F6;"'+G.pass+'")',{bold:true});
    colWidths={A:24,B:14,C:14,D:16,E:14,F:18};
  }else if(isSalesSheet(intent.prompt,intent.topic)){
    /* Controle de vendas pronto para editar: modelo próprio, sem pesquisa
       genérica (era isso que trazia “Vendas Novas” da Wikipedia). */
    var V=lang==='en'
      ?{date:'Date',client:'Client',product:'Product',qty:'Qty',price:'Unit price',total:'Total',pay:'Payment',status:'Status',paid:'Paid',pending:'Pending',sum:'Total sales',count:'Sales made',avg:'Average ticket',sumFn:'SUM',countFn:'COUNTA',avgFn:'AVERAGE',examples:[['2026-12-01','Ana','Product A',2,49.9,'Card'],['2026-12-02','Bruno','Product B',1,89.9,'Pix'],['2026-12-03','Carla','Product C',3,29.9,'Cash']]}
      :lang==='es'
      ?{date:'Fecha',client:'Cliente',product:'Producto',qty:'Cant.',price:'Precio unit.',total:'Total',pay:'Pago',status:'Estado',paid:'Pagado',pending:'Pendiente',sum:'Ventas totales',count:'Ventas realizadas',avg:'Ticket promedio',sumFn:'SUMA',countFn:'CONTARA',avgFn:'PROMEDIO',examples:[['2026-12-01','Ana','Producto A',2,49.9,'Tarjeta'],['2026-12-02','Bruno','Producto B',1,89.9,'Transferencia'],['2026-12-03','Carla','Producto C',3,29.9,'Efectivo']]}
      :{date:'Data',client:'Cliente',product:'Produto',qty:'Qtd',price:'Preço unit.',total:'Total',pay:'Pagamento',status:'Situação',paid:'Pago',pending:'Pendente',sum:'Total de vendas',count:'Vendas realizadas',avg:'Ticket médio',sumFn:'SOMA',countFn:'CONT.VALORES',avgFn:'MÉDIA',examples:[['2026-12-01','Ana','Produto A',2,49.9,'Cartão'],['2026-12-02','Bruno','Produto B',1,89.9,'Pix'],['2026-12-03','Carla','Produto C',3,29.9,'Dinheiro']]};
    [V.date,V.client,V.product,V.qty,V.price,V.total,V.pay,V.status].forEach(function(h,i){
      set(String.fromCharCode(65+i)+'1',h,head);
    });
    V.examples.forEach(function(row,i){
      var r=i+2;
      set('A'+r,row[0]);set('B'+r,row[1]);set('C'+r,row[2]);
      set('D'+r,row[3],{format:'number'});set('E'+r,row[4],{format:'currency'});
      set('F'+r,'=D'+r+'*E'+r,{bold:true,format:'currency'});
      set('G'+r,row[5]);set('H'+r,i===2?V.pending:V.paid);
    });
    for(var r2=5;r2<=12;r2++)set('F'+r2,'=D'+r2+'*E'+r2,{format:'currency'});
    set('A14',V.sum,head);set('F14','='+V.sumFn+'(F2:F12)',{bold:true,format:'currency'});
    set('A15',V.count,head);set('F15','='+V.countFn+'(B2:B12)',{bold:true});
    set('A16',V.avg,head);set('F16','='+V.avgFn+'(F2:F12)',{bold:true,format:'currency'});
    colWidths={A:14,B:22,C:26,D:10,E:16,F:16,G:16,H:16};
  }else if(isBudget||money.length>=2){
    set('A1',L.item,head);set('B1',L.category,head);set('C1',L.quantity,head);set('D1',L.price,head);set('E1',L.total,head);set('F1',L.notes,head);
    var rows=money.length?money.map(function(m){return{name:m.name,cat:lang==='en'?'Expense':'Despesa',value:m.value}}):[
      {name:lang==='en'?'Salary / income':'Salário / receitas',cat:lang==='en'?'Income':'Receita',value:0},
      {name:lang==='en'?'Housing':'Moradia',cat:lang==='en'?'Expense':'Despesa',value:0},
      {name:lang==='en'?'Food':'Alimentação',cat:lang==='en'?'Expense':'Despesa',value:0},
      {name:lang==='en'?'Transport':'Transporte',cat:lang==='en'?'Expense':'Despesa',value:0},
      {name:lang==='en'?'Leisure':'Lazer',cat:lang==='en'?'Expense':'Despesa',value:0}];
    rows.forEach(function(it,i){var r=i+2;set('A'+r,it.name);set('B'+r,it.cat||'');set('C'+r,1);set('D'+r,it.value,{format:'currency'});set('E'+r,'=C'+r+'*D'+r,{format:'currency'})});
    var tr=rows.length+2;
    set('A'+tr,L.total,head);set('E'+tr,'=SOMA(E2:E'+(tr-1)+')',{bold:true,format:'currency'});
    set('A'+(tr+2),lang==='en'?'Average':lang==='es'?'Promedio':'Média');set('E'+(tr+2),'=MÉDIA(E2:E'+(tr-1)+')',{format:'currency'});
    set('A'+(tr+3),lang==='en'?'Items':'Itens');set('E'+(tr+3),'=CONT.NÚM(E2:E'+(tr-1)+')');
  }else{
    set('A1',L.aspect,head);set('B1',L.details,head);set('C1',L.source,head);
    var secs=bestSections(researchData,'medium');
    if(secs.length)secs.forEach(function(sec,i){var r=i+2;set('A'+r,sec.heading);set('B'+r,sentences(sec.paras.join(' '),2).join(' ').slice(0,320));set('C'+r,sec.page||'')});
    else{set('A2',intent.topic);set('B2',introParagraph(intent,researchData).slice(0,320));set('C2','')}
    var end=Math.max(2,secs.length+1);
    set('A'+(end+2),lang==='en'?'Topics':lang==='es'?'Temas':'Tópicos');set('B'+(end+2),'=CONT.VALORES(A2:A'+end+')');
    if(researchData.references[0]){set('A'+(end+4),L.refs,head);researchData.references.forEach(function(r,i){set('A'+(end+5+i),r.title);set('B'+(end+5+i),r.url)})}
  }
  var tab={name:lang==='en'?'Sheet1':lang==='es'?'Hoja1':'Planilha1',data:data,styles:styles,colWidths:colWidths,rowHeights:{},merges:[],freeze:{r:1,c:0},hiddenRows:[],charts:[]};
  return {sheet:{rows:100,cols:26,data:data},workbook:{sheets:[tab],active:0}};
}
function buildSuiteData(intent,researchData){
  var lang=intent.lang,L=S(lang),secs=bestSections(researchData,'medium');
  var hasResearch=!!(researchData&&(researchData.pages||[]).length);
  var intro=hasResearch?introParagraph(intent,researchData)
    :(lang==='en'?'About '+intent.topic+'.':lang==='es'?'Sobre '+intent.topic+'.':'Sobre '+intent.topic+'.');
  if(intent.format==='notes'&&(intent.userText||(intent.userItems||[]).length))
    return{body:intent.title+'\n\n'+(intent.userItems.length?intent.userItems.map(function(i){return '- '+i}).join('\n'):intent.userText),tags:intent.topic,color:'#7c6cff',pinned:true};
  if(intent.format==='tasks'&&(intent.userItems||[]).length)
    return{items:intent.userItems.map(function(text,i){return{id:uid(),text:text,done:false,priority:i===0?'high':'normal',due:''}})};
  if(intent.format==='design'&&intent.userText)
    return{format:'landscape',bg:'#312e81',bg2:'#a855f7',elements:[
      {id:uid(),kind:'text',text:intent.title,x:8,y:12,w:84,h:26,color:'#ffffff',size:56,opacity:1},
      {id:uid(),kind:'text',text:intent.userText.slice(0,120),x:10,y:46,w:76,h:22,color:'#e0e7ff',size:28,opacity:1},
      {id:uid(),kind:'shape',text:'🌙 Lunexia',x:34,y:76,w:32,h:14,color:'#7c6cff',size:32,opacity:.95}]};
  switch(intent.format){
    case 'notes':return{body:intent.title+'\n\n'+intro+'\n\n'+secs.map(function(s){return '## '+s.heading+'\n'+s.paras.join('\n')}).join('\n\n')+(researchData.references.length?'\n\n'+L.refs+':\n'+researchData.references.map(function(r){return '- '+r.title+' — '+r.url}).join('\n'):''),tags:intent.topic,color:'#7c6cff',pinned:true};
    case 'tasks':{
      var steps=secs.length?secs.map(function(s){return (lang==='en'?'Study: ':lang==='es'?'Estudiar: ':'Estudar: ')+s.heading}):[intent.topic];
      steps.push(lang==='en'?'Review and deliver':lang==='es'?'Revisar y entregar':'Revisar e entregar');
      return{items:steps.map(function(text,i){return{id:uid(),text:text,done:false,priority:i===0?'high':'normal',due:''}})};
    }
    case 'form':return{description:(hasResearch?intro.slice(0,300):(lang==='en'?'Form: '+intent.title+'. Fill in your details below.':lang==='es'?'Formulario: '+intent.title+'. Completa tus datos abajo.':'Formulário: '+intent.title+'. Preencha seus dados abaixo.')),fields:[
      {id:uid(),label:lang==='en'?'Name':lang==='es'?'Nombre':'Nome',type:'text',required:true,options:''},
      {id:uid(),label:'E-mail',type:'email',required:true,options:''},
      {id:uid(),label:(lang==='en'?'What do you know about ':lang==='es'?'¿Qué sabes sobre ':'O que você sabe sobre ')+intent.topic+'?',type:'long',required:false,options:''},
      {id:uid(),label:lang==='en'?'Interest level':lang==='es'?'Nivel de interés':'Nível de interesse',type:'select',required:false,options:lang==='en'?'Low, Medium, High':lang==='es'?'Bajo, Medio, Alto':'Baixo, Médio, Alto'}],responses:[]};
    case 'email':if(isBusinessEmail(intent)){
      if(lang==='en')return{to:'',subject:'Introduction — [Your company]: documents, spreadsheets and presentations in one place',body:'Hello,\n\nI am [your name], from [your company]. We help companies organize documents, financial spreadsheets, presentations, forms and professional communication in one platform, saving time and keeping everything ready to edit and share.\n\nWhat we can do for you:\n• Business proposals and documents ready to export as PDF\n• Financial spreadsheets with formulas and reports\n• Presentations and client forms\n\nWould you like a short 15-minute call this week so I can show how it would work for your team?\n\nBest regards,\n[Your name]\n[Your company] · [phone/WhatsApp]',template:'blank'};
      if(lang==='es')return{to:'',subject:'Presentación — [Tu empresa]: documentos, hojas y presentaciones en un solo lugar',body:'Hola,\n\nSoy [tu nombre], de [tu empresa]. Ayudamos a empresas a organizar documentos, hojas financieras, presentaciones, formularios y comunicación profesional en una sola plataforma.\n\nLo que podemos hacer por ti:\n• Propuestas comerciales y documentos listos para exportar en PDF\n• Hojas financieras con fórmulas e informes\n• Presentaciones y formularios de clientes\n\n¿Te gustaría una llamada breve de 15 minutos esta semana para mostrarte cómo funcionaría para tu equipo?\n\nSaludos,\n[Tu nombre]\n[Tu empresa] · [teléfono/WhatsApp]',template:'blank'};
      return{to:'',subject:'Apresentação — [Sua empresa]: documentos, planilhas e apresentações em um só lugar',body:'Olá,\n\nSou [seu nome], da [sua empresa]. Ajudamos empresas a organizar documentos, planilhas financeiras, apresentações, formulários e comunicação profissional em uma só plataforma, economizando tempo e deixando tudo pronto para editar e compartilhar.\n\nO que podemos fazer por você:\n• Propostas comerciais e documentos prontos para exportar em PDF\n• Planilhas financeiras com fórmulas e relatórios\n• Apresentações e formulários de clientes\n\nVocê topa uma conversa rápida de 15 minutos esta semana para eu mostrar como funcionaria para a sua equipe?\n\nAtenciosamente,\n[Seu nome]\n[Sua empresa] · [telefone/WhatsApp]',template:'blank'};}
     return{to:'',subject:intent.title,body:(lang==='en'?'Hello,\n\n':lang==='es'?'Hola,\n\n':'Olá,\n\n')+intro+'\n\n'+secs.slice(0,3).map(function(s){return s.heading+': '+sentences(s.paras.join(' '),1).join(' ')}).join('\n')+'\n\n'+conclusionParagraph(intent,researchData)+'\n\n'+(lang==='en'?'Best regards,':lang==='es'?'Saludos,':'Atenciosamente,')+'\nLunexia 🌙',template:'blank'};
    case 'database':return{columns:[L.aspect,L.details,L.source],rows:(secs.length?secs.map(function(s){return[s.heading,sentences(s.paras.join(' '),1).join(' ').slice(0,220),s.page||'']}):[[intent.topic,intro.slice(0,220),'']]),query:''};
    case 'video':{
      var scenes=[{id:uid(),headline:intent.title,text:sentences(intro,1).join(' ').slice(0,140),bg:'#312e81',bg2:'#a855f7',duration:4}];
      if(secs.length)secs.slice(0,5).forEach(function(s){scenes.push({id:uid(),headline:s.heading,text:sentences(s.paras.join(' '),1).join(' ').slice(0,140),bg:'#0f172a',bg2:'#2563eb',duration:4})});
      else (lang==='en'?['Context','Highlights','Why it matters','Next steps']:lang==='es'?['Contexto','Destacados','Por qué importa','Próximos pasos']:['Contexto','Destaques','Por que importa','Próximos passos'])
        .forEach(function(h){scenes.push({id:uid(),headline:h,text:(lang==='en'?'About ':lang==='es'?'Sobre ':'Sobre ')+intent.topic+' — '+(lang==='en'?'edit this scene with your details, or ask Lunia to expand with research.':lang==='es'?'edita esta escena con tus detalles o pide a Lunia ampliar con investigación.':'edite esta cena com seus detalhes ou peça à Lunia pra expandir com pesquisa.'),bg:'#0f172a',bg2:'#2563eb',duration:4})});
      scenes.push({id:uid(),headline:L.thanks,text:'Lunexia 🌙',bg:'#4c1d95',bg2:'#0ea5e9',duration:3});
      return{scenes:scenes};
    }
    case 'photo':return{format:'square',bg:'#1e1b4b',bg2:'#7c3aed',image:researchData.images[0]?researchData.images[0].src:'',rotation:0,filter:'none',adjust:{brightness:100,contrast:100,saturation:100,blur:0,grayscale:0},elements:[{id:uid(),kind:'text',text:intent.title,x:8,y:76,w:84,h:16,color:'#ffffff',size:42,opacity:1}]};
    case 'design':return{format:'landscape',bg:'#312e81',bg2:'#a855f7',elements:[
      {id:uid(),kind:'text',text:intent.title,x:8,y:12,w:84,h:26,color:'#ffffff',size:56,opacity:1},
      {id:uid(),kind:'text',text:sentences(intro,1).join(' ').slice(0,120),x:10,y:46,w:76,h:22,color:'#e0e7ff',size:28,opacity:1},
      {id:uid(),kind:'shape',text:'🌙 Lunexia',x:34,y:76,w:32,h:14,color:'#7c6cff',size:32,opacity:.95}]};
    default:return{};
  }
}
function contentFor(intent,researchData){
  if(intent.format==='doc')return{docHtml:buildDocument(intent,researchData),docSettings:{preset:isResume(intent)?'curriculo':intent.abnt?'abnt':'padrao'}};
  if(intent.format==='slides')return{slides:buildSlides(intent,researchData),slideIndex:0};
  if(intent.format==='sheet')return buildSheet(intent,researchData);
  return{data:buildSuiteData(intent,researchData)};
}

/* ---------- edição por comando ---------- */
function correctText(text){
  var t=String(text||'')
    .replace(/[ \t]+/g,' ').replace(/\s+([,.;:!?])/g,'$1').replace(/([.!?])([A-ZÀ-Ý])/g,'$1 $2')
    .replace(/\b(\w+)(\s+\1\b)+/gi,'$1').replace(/\b(\w+)([.!?])\s+\1\b/gi,'$1$2');
  t=t.replace(/(^\s*[a-zà-ÿ])|([.!?]\s+[a-zà-ÿ])/g,function(m){return m.toUpperCase()});
  return t.trim();
}
function formalizeText(text,lang){
  var t=String(text||'');
  var pairs=lang==='en'
    ?[[/\bhi\b/gi,'Hello'],[/\bthanks\b/gi,'Thank you'],[/\ba lot of\b/gi,'a significant amount of'],[/\bget\b/gi,'obtain']]
    :lang==='es'
    ?[[/\bhola\b/gi,'Estimados'],[/\bgracias\b/gi,'Muchas gracias'],[/\bmucho\b/gi,'considerablemente']]
    :[[/\boi\b/gi,'Olá'],[/\btá\b/gi,'está'],[/\bpra\b/gi,'para'],[/\bpro\b/gi,'para o'],[/\bné\b/gi,''],[/\btipo assim\b/gi,'dessa forma'],[/\ba gente\b/gi,'nós'],[/\bvaleu\b/gi,'muito obrigado'],[/\bmuito legal\b/gi,'muito relevante']];
  pairs.forEach(function(p){t=t.replace(p[0],p[1])});
  return correctText(t);
}
function summarizeText(text,lang){
  var ss=sentences(stripHtml(text),99);
  if(ss.length<=3)return ss.join(' ');
  var freq={};stripHtml(text).toLowerCase().split(/\W+/).forEach(function(w){if(w.length>4)freq[w]=(freq[w]||0)+1});
  var scored=ss.map(function(s,i){var score=s.toLowerCase().split(/\W+/).reduce(function(a,w){return a+(freq[w]||0)},0)/(1+i*.15);return{s:s,i:i,score:score}});
  return scored.sort(function(a,b){return b.score-a.score}).slice(0,3).sort(function(a,b){return a.i-b.i}).map(function(x){return x.s}).join(' ');
}
function translateText(text,targetLang,fetchImpl){
  if(['pt','en','es'].indexOf(targetLang)<0)targetLang='pt';
  var source=targetLang==='en'?'pt':targetLang==='es'?'pt':'en';
  var chunks=[],plain=stripHtml(text).slice(0,20000);
  for(var i=0;i<plain.length;i+=420)chunks.push(plain.slice(i,i+420));
  var parts=new Array(chunks.length),next=0;
  function worker(){
    if(next>=chunks.length)return Promise.resolve();
    var idx=next++,c=chunks[idx];
    var url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(c)+'&langpair='+source+'|'+targetLang;
    return fetchJson(url,fetchImpl,9000)
      .then(function(d){parts[idx]=d&&d.responseData&&d.responseData.translatedText||c})
      .catch(function(){parts[idx]=c})
      .then(worker);
  }
  return Promise.all([worker(),worker(),worker(),worker()])
    .then(function(){return parts.join(' ')});
}
function projectText(p){
  if(!p)return '';
  if(p.type==='doc')return stripHtml(p.docHtml);
  if(p.type==='slides')return (p.slides||[]).map(stripHtml).join('\n');
  if(p.type==='sheet'){var d=(p.workbook&&p.workbook.sheets[0]&&p.workbook.sheets[0].data)||(p.sheet&&p.sheet.data)||{};return Object.keys(d).sort().map(function(k){return k+': '+d[k]}).join('\n')}
  if(p.data)return p.data.body||p.data.description||JSON.stringify(p.data).slice(0,4000);
  return p.title||'';
}
function applyEditToProject(p,action,intent,researchData,translated){
  var lang=intent.lang,L=S(lang);
  if(!p)return null;
  if(p.type==='doc'){
    if(action==='summarize')p.docHtml='<h2>'+esc(L.summary)+'</h2><p>'+esc(summarizeText(p.docHtml,lang))+'</p>'+p.docHtml;
    else if(action==='expand')p.docHtml+=buildDocument(Object.assign({},intent,{title:p.title,topic:p.title}),researchData).replace(/^<h1>.*?<\/h1>/,'<h2>'+esc(L.expanded)+'</h2>');
    else if(action==='addImage'&&researchData.images[0])p.docHtml+=figureHtml(researchData.images[0],lang);
    else if(action==='addTable'){
      var secs=bestSections(researchData,'medium');
      var rows=secs.length?secs.map(function(s){return[s.heading,sentences(s.paras.join(' '),1).join(' ')]}):[[intent.topic,introParagraph(intent,researchData)]];
      p.docHtml+='<h2>'+esc(L.table)+'</h2><table><thead><tr><th>'+esc(L.aspect)+'</th><th>'+esc(L.details)+'</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</tbody></table>';
    }
    else if(action==='addChart'){
      var secs2=bestSections(researchData,'medium');
      p.docHtml+='<h2>'+esc(L.chartData)+'</h2><table><thead><tr><th>'+esc(L.item)+'</th><th>'+esc(L.value)+'</th></tr></thead><tbody>'+(secs2.length?secs2:[[intent.topic]]).map(function(s,i){return '<tr><td>'+esc(s.heading||s[0])+'</td><td>'+(i+1)*10+'</td></tr>'}).join('')+'</tbody></table><p>'+esc(lang==='en'?'Open this data in Spreadsheets to turn it into a chart.':lang==='es'?'Abre estos datos en Hojas de cálculo para convertirlos en gráfico.':'Abra estes dados em Planilhas para transformar em gráfico.')+'</p>';
    }
    else if(action==='translate'&&translated)p.docHtml='<h1>'+esc(p.title)+'</h1>'+translated.split(/\n+/).filter(Boolean).map(function(x){return '<p>'+esc(x)+'</p>'}).join('');
    else if(action==='formal')p.docHtml=p.docHtml.replace(/>([^<]+)</g,function(m,t){return '>'+esc(formalizeText(t,lang))+'<'});
    else if(action==='correct')p.docHtml=p.docHtml.replace(/>([^<]+)</g,function(m,t){return '>'+esc(correctText(t))+'<'});
  }else if(p.type==='slides'){
    p.slides=p.slides||[];
    if(action==='summarize')p.slides.splice(1,0,'<h2>'+esc(L.summary)+'</h2><p>'+esc(summarizeText(projectText(p),lang))+'</p>');
    else if(action==='expand')p.slides=p.slides.concat(buildSlides(Object.assign({},intent,{title:p.title,topic:p.title}),researchData).slice(1,-1));
    else if(action==='addImage'&&researchData.images[0])p.slides.push('<h2>'+esc(researchData.images[0].caption||L.imageCredit)+'</h2><img src="'+esc(researchData.images[0].src)+'" alt="'+esc(researchData.images[0].caption||'')+'" style="max-width:80%;max-height:70%;border-radius:14px"><p>'+esc(researchData.images[0].credit||'')+'</p>');
    else if(action==='addTable'||action==='addChart'){var ss=bestSections(researchData,'short');p.slides.push('<h2>'+esc(action==='addChart'?L.chartData:L.table)+'</h2><ul>'+ss.map(function(s,i){return '<li>'+esc(s.heading)+' — '+(action==='addChart'?(i+1)*10:esc(sentences(s.paras.join(' '),1).join(' ')))+'</li>'}).join('')+'</ul>')}
    else if(action==='translate'&&translated)p.slides=translated.split(/\n+/).filter(Boolean).map(function(x){return '<p>'+esc(x)+'</p>'});
    else if(action==='formal'||action==='correct'){var fn=action==='formal'?formalizeText:correctText;p.slides=p.slides.map(function(s){return s.replace(/>([^<]+)</g,function(m,t){return '>'+esc(fn(t,lang))+'<'})})}
  }else if(p.type==='sheet'){
    var built=buildSheet(Object.assign({},intent,{topic:p.title,prompt:intent.prompt}),researchData);
    if(action==='expand'||action==='addTable'||action==='addChart'){p.workbook=built.workbook;p.sheet=built.sheet}
    else if(action==='summarize'){var d=(p.workbook&&p.workbook.sheets[0].data)||{};d.A30=L.summary;d.B30=summarizeText(projectText(p),lang).slice(0,300)}
  }else if(p.data){
    if(action==='summarize'&&p.data.body)p.data.body=L.summary+':\n'+summarizeText(p.data.body,lang)+'\n\n'+p.data.body;
    else if(action==='expand'){var fresh=buildSuiteData(Object.assign({},intent,{format:p.type,title:p.title,topic:p.title}),researchData);Object.assign(p.data,fresh)}
    else if(action==='addImage'&&researchData.images[0]&&(p.type==='photo'||p.type==='design'))p.data.image=researchData.images[0].src;
    else if(action==='translate'&&translated){if(p.data.body)p.data.body=translated;else if(p.data.description)p.data.description=translated}
    else if((action==='formal'||action==='correct')&&p.data.body)p.data.body=(action==='formal'?formalizeText:correctText)(p.data.body,lang);
  }
  p.updated=Date.now();
  return p;
}

/* ---------- aprendizado local por conta ---------- */
function accountKey(){
  try{var u=global.LunexiaAuth&&global.LunexiaAuth.currentUser&&global.LunexiaAuth.currentUser();return u?u.id:'guest'}catch(e){return 'guest'}
}
function prefsKey(){return 'lunexia.lunia.prefs.'+accountKey()}
function loadPrefs(){
  try{return JSON.parse(localStorage.getItem(prefsKey()))||{formats:{},topics:[],tones:{},history:[]}}catch(e){return{formats:{},topics:[],tones:{},history:[]}}
}
function savePrefs(p){try{localStorage.setItem(prefsKey(),JSON.stringify(p))}catch(e){}}
function learn(intent){
  var p=loadPrefs();
  intent.formats.forEach(function(f){p.formats[f]=(p.formats[f]||0)+1});
  p.tones[intent.tone]=(p.tones[intent.tone]||0)+1;
  if(intent.topic&&p.topics.indexOf(intent.topic)<0)p.topics.unshift(intent.topic);
  p.topics=p.topics.slice(0,12);p.lang=intent.lang;p.audience=intent.audience;
  p.history.unshift({prompt:intent.prompt,format:intent.format,topic:intent.topic,at:Date.now()});
  p.history=p.history.slice(0,30);savePrefs(p);return p;
}
function preferredFormat(p){var best=null,n=-1;Object.keys(p.formats||{}).forEach(function(k){if(p.formats[k]>n){n=p.formats[k];best=k}});return best}

/* ---------- conversa: nome, contexto, ajuda, navegação, esclarecimento ----------
   A Lunia do site é local e honesta: memória só neste aparelho/navegador,
   pesquisa em fontes públicas (Wikipedia/Wikimedia) quando há internet,
   sem voz ao vivo e sem sincronização. Nunca finge o que não faz. */
var FORMAT_LABELS={
 pt:{doc:'📄 Documento',sheet:'📊 Planilha',slides:'🖥️ Slides',video:'🎬 Vídeo',photo:'📸 Foto',design:'🎨 Design'},
 en:{doc:'📄 Document',sheet:'📊 Spreadsheet',slides:'🖥️ Slides',video:'🎬 Video',photo:'📸 Photo',design:'🎨 Design'},
 es:{doc:'📄 Documento',sheet:'📊 Hoja de cálculo',slides:'🖥️ Diapositivas',video:'🎬 Video',photo:'📸 Foto',design:'🎨 Diseño'}
};
function detectPromptLang(q,fallback){
  var n=norm(q);
  /* Português primeiro: "por favor" existe nos dois idiomas e não pode
     transformar um pedido pt-BR (planilha/notas/turma) em espanhol. */
  if(/\b(planilha|notas|medias|turma|aluno|aluna|curriculo|primeiro emprego|preciso de ajuda|minha|meu|video sobre|foto de|por do sol|crie uma|crie um|faca uma|faca um|para a escola|para a faculdade)\b/.test(n))return 'pt';
  if(/\b(please|create|make|how do|where are|thank you|hello|spreadsheet|presentation about|class grades)\b/.test(n))return 'en';
  if(/\b(crea|haz|como creo|donde estan|gracias|hola|presentacion|hoja de calculo|calificaciones|promedios|quiero|necesito)\b/.test(n))return 'es';
  return fallback||currentLang();
}
function userName(){
  try{var u=global.LunexiaAuth&&global.LunexiaAuth.currentUser&&global.LunexiaAuth.currentUser();
    if(u&&u.name)return String(u.name).trim().split(/\s+/)[0]}catch(e){}
  try{if(global.LUNEXIA_USER&&global.LUNEXIA_USER.name)return String(global.LUNEXIA_USER.name).trim().split(/\s+/)[0]}catch(e){}
  try{var st=typeof state!=='undefined'?state:global.state;
    var dn=st&&st.settings&&st.settings.displayName;
    if(dn&&!/usuario lunexia|usuário lunexia/i.test(dn))return String(dn).trim().split(/\s+/)[0]}catch(e){}
  var p=loadPrefs();return p.name||'';
}
function saveContext(patch){
  var p=loadPrefs();Object.keys(patch||{}).forEach(function(k){p[k]=patch[k]});savePrefs(p);return p;
}
function rememberProject(p,intent){
  if(!p)return;
  saveContext({lastProject:{id:p.id,title:p.title,type:p.type,topic:(intent&&intent.topic)||p.title,at:Date.now()},
    lastIntent:intent?{format:intent.format,topic:intent.topic,prompt:intent.prompt}:undefined,pendingClarify:null});
}
function greetingText(lang){
  var name=userName(),prefs=loadPrefs(),last=prefs.lastProject;
  var hi=lang==='en'?'Hi':lang==='es'?'¡Hola':'Oi';
  var base=hi+(name?', '+name:'')+'! '+(lang==='en'?'I am Lunia 🌙, your assistant here on Lunexia. Tell me naturally what you need — “make a budget spreadsheet”, “a document about the Moon with photos” — and I open the right area already filled in for you to edit.'
    :lang==='es'?'Soy Lunia 🌙, tu asistente aquí en Lunexia. Pídeme con naturalidad — “haz una hoja de presupuesto”, “un documento sobre la Luna con fotos” — y abro el área correcta ya completada para editar.'
    :'Eu sou a Lunia 🌙, sua assistente aqui na Lunexia. Me peça do seu jeito — “faz uma planilha de orçamento”, “um documento sobre a Lua com fotos” — que eu abro a área certa já preenchida pra você editar.');
  if(last&&last.title)base+=lang==='en'?' Last time we worked on “'+last.title+'”. Want to continue it, or start something new?'
    :lang==='es'?' La última vez trabajamos en “'+last.title+'”. ¿Quieres continuar o empezar algo nuevo?'
    :' Da última vez a gente mexeu em “'+last.title+'”. Quer continuar ele ou começar algo novo?';
  return base;
}
/* Botões de resposta rápida dentro da conversa (toque executa). */
function injectQuickStyles(){
  if(typeof document==='undefined'||document.querySelector('#luniaQuickStyles'))return;
  var st=document.createElement('style');st.id='luniaQuickStyles';
  st.textContent='.lunia-quick{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}'
    +'.lunia-quick-btn{min-height:44px;padding:10px 14px;border-radius:999px;border:1px solid rgba(167,139,250,.65);'
    +'background:rgba(124,108,255,.16);color:inherit;font:inherit;font-size:.95em;cursor:pointer;touch-action:manipulation}'
    +'.lunia-quick-btn:hover,.lunia-quick-btn:focus-visible{background:rgba(124,108,255,.32);outline:2px solid rgba(167,139,250,.8);outline-offset:2px}'
    +'.lunia-quick-btn:disabled{opacity:.45;cursor:default}';
  document.head.appendChild(st);
}
function homeAiBox(){
  if(typeof document==='undefined')return null;
  var panel=document.querySelector('#luniaPanel');
  if(panel&&panel.classList.contains('show'))return null;
  var box=document.querySelector('#lxHomeAiStatus');
  if(!box){var row=document.querySelector('#home .hero-row');if(!row)return null;
    box=document.createElement('div');box.id='lxHomeAiStatus';box.className='lx-home-ai-status';
    box.setAttribute('role','status');box.setAttribute('aria-live','polite');row.after(box);}
  return box;
}
function mirrorHome(text,buttons){
  var box=homeAiBox();if(!box)return;
  box.hidden=false;box.innerHTML='';
  var span=document.createElement('span');span.textContent='🌙 '+text;box.appendChild(span);
  if(buttons&&buttons.length){var row=document.createElement('div');row.className='lunia-quick';
    buttons.forEach(function(b){var btn=document.createElement('button');btn.type='button';
      btn.className='lunia-quick-btn';btn.textContent=b.label;
      btn.onclick=function(){row.querySelectorAll('button').forEach(function(x){x.disabled=true});if(b.onClick)b.onClick();};
      row.appendChild(btn);});
    box.appendChild(row);}
}
function sayRich(text,buttons){
  mirrorHome(text,buttons);
  injectQuickStyles();
  var log=typeof document!=='undefined'&&document.querySelector('#luniaLog');
  if(!log){say(text);return null}
  var d=document.createElement('div');d.className='msg lunia';
  var span=document.createElement('span');span.textContent=text;d.appendChild(span);
  if(buttons&&buttons.length){
    var row=document.createElement('div');row.className='lunia-quick';
    buttons.forEach(function(b){
      var btn=document.createElement('button');btn.type='button';btn.className='lunia-quick-btn';
      btn.textContent=b.label;if(b.action)btn.setAttribute('data-lunia-action',b.action);
      btn.onclick=function(){
        row.querySelectorAll('button').forEach(function(x){x.disabled=true});
        say(b.label,'user');
        if(b.onClick)b.onClick();
      };
      row.appendChild(btn);
    });
    d.appendChild(row);
  }
  log.appendChild(d);log.scrollTop=1e9;return d;
}
function openArea(target){
  try{
    if(target==='settings'&&global.LunexiaSettings&&global.LunexiaSettings.open){global.LunexiaSettings.open();return true}
    if(target==='help'){
      if(global.LunexiaHelp&&global.LunexiaHelp.openArticle&&global.LunexiaHelp.openArticle('pedir-lunia'))return true;
      if(global.LunexiaSettings&&global.LunexiaSettings.open){global.LunexiaSettings.open('help');return true}
    }
    if(target==='sac'){
      if(global.LunexiaSupport&&global.LunexiaSupport.open){global.LunexiaSupport.open();return true}
      if(global.LunexiaSettings&&global.LunexiaSettings.open){global.LunexiaSettings.open('support');return true}
    }
    if(typeof showView==='function'){showView(target);return true}
  }catch(e){}
  return false;
}
function helpButtonFor(action,lang){
  if(!action)return null;
  var label=Array.isArray(action.label)?(action.label[lang==='en'?1:lang==='es'?2:0]||action.label[0]):action.label;
  return {label:'➡️ '+(label||'Abrir'),action:'help-'+action.type+'-'+action.target,onClick:function(){
    if(action.type==='article'&&global.LunexiaHelp&&global.LunexiaHelp.openArticle)global.LunexiaHelp.openArticle(action.target);
    else if(action.type==='settings'&&global.LunexiaSettings&&global.LunexiaSettings.open)global.LunexiaSettings.open(action.target);
    else if(action.type==='sac')openArea('sac');
    else openArea(action.target);
  }};
}
/* Suporte rápido: usa a Central de Ajuda real quando ela está carregada. */
var HELP_MATCH=[
 [/whatsapp/, 'q-whatsapp'],
 [/instalar|install|instala/, 'q-instalar'],
 [/\bsac\b|suporte|support|soporte|falar com (o|a|um)|atendimento/, 'q-sac'],
 [/onde.*(projeto|arquivo)|where.*project|donde.*proyecto|sincroniz|sync/, 'q-projetos'],
 [/google|entrar|login|senha|password|contrasena/, 'q-google'],
 [/pdf|curriculo/, 'q-pdf'],
 [/como.*(documento|criar)|how.*document|como creo/, 'q-doc'],
 [/pedir.*lunia|ask lunia|pedir a lunia|como.*lunia/, 'q-lunia']
];
var HELP_FALLBACK={
 'q-doc':{pt:'Toque em Documentos → Novo documento, ou me peça aqui: “crie um documento sobre…” que eu monto o texto inicial pra você editar.',en:'Tap Documents → New document, or ask me here: “create a document about…”.',es:'Toca Documentos → Nuevo documento, o pídeme aquí: “crea un documento sobre…”.',action:{type:'article',target:'criar-documento',label:['Ver artigo completo','Read full article','Ver artículo completo']}},
 'q-projetos':{pt:'Por padrão seus projetos ficam neste aparelho. Com sua conta, eles sincronizam automaticamente entre celular e computador com a mesma conta — rascunho só depois de Salvar rascunho.',en:'By default your projects stay on this device. Sign in to Lunexia Cloud and they sync between phone and computer with the same account — drafts only after Save draft.',es:'Por defecto tus proyectos quedan en este aparato. Al entrar en la Nube Lunexia sincronizan entre celular y computadora con la misma cuenta — borradores solo tras Guardar borrador.',action:{type:'settings',target:'data',label:['Abrir Dados e backup','Open Data & backup','Abrir Datos y copia']}},
 'q-whatsapp':{pt:'Ainda não funciono como agente automático no WhatsApp Business. Aqui na Lunexia eu te atendo agora; o WhatsApp oficial da Lunexia atende em horário comercial.',en:'I do not work as an automatic agent in WhatsApp Business yet. I can help you here on Lunexia right now.',es:'Todavía no funciono como agente automático en WhatsApp Business. Aquí en Lunexia te ayudo ahora.',action:{type:'article',target:'ia-disponibilidade',label:['Ver disponibilidade da IA','See AI availability','Ver disponibilidad de la IA']}},
 'q-instalar':{pt:'A opção de instalar aparece na tela de abertura, ao criar conta. No iPhone: Compartilhar → Adicionar à Tela de Início.',en:'The install option appears on the opening screen, when creating an account. On iPhone: Share → Add to Home Screen.',es:'La opción de instalar aparece en la pantalla inicial, al crear cuenta. En iPhone: Compartir → Añadir a pantalla de inicio.',action:{type:'article',target:'instalar',label:['Ver artigo completo','Read full article','Ver artículo completo']}},
 'q-sac':{pt:'Configurações → Suporte / SAC: escolha o tipo, escreva e salve para gerar o protocolo, depois envie pelo e-mail já pronto. Quer que eu abra pra você?',en:'Settings → Support: choose a type, write and save for a protocol, then send by the ready email. Shall I open it?',es:'Configuración → Soporte: elige el tipo, escribe y guarda para generar el protocolo. ¿Lo abro para ti?',action:{type:'sac',target:'support',label:['Abrir o SAC agora','Open support now','Abrir soporte ahora']}},
 'q-pdf':{pt:'Em Documentos há Criar PDF e Criar currículo prontos. Num documento aberto, exporte/imprima e escolha “Salvar como PDF”. Se quiser, eu crio o documento agora e você exporta.',en:'Documents has ready Create PDF and Create résumé. From an open document, export/print and choose “Save as PDF”.',es:'En Documentos hay Crear PDF y Crear currículum listos. En un documento abierto, exporta y elige “Guardar como PDF”.',action:{type:'view',target:'docs',label:['Ir para Documentos','Go to Documents','Ir a Documentos']}},
 'q-google':{pt:'Na tela de abertura, escolha entrar com Google e conclua na janela oficial do Google — a Lunexia não vê a sua senha.',en:'On the opening screen, choose sign in with Google and finish in the official Google window — Lunexia never sees your password.',es:'En la pantalla inicial, elige entrar con Google y termina en la ventana oficial — Lunexia no ve tu contraseña.',action:{type:'article',target:'entrar-google',label:['Ver artigo completo','Read full article','Ver artículo completo']}},
 'q-lunia':{pt:'Me peça com suas palavras: formato + tema, por exemplo “planilha de orçamento mensal” ou “vídeo sobre a festa”. Eu abro a área certa já preenchida. Se ficar vago, eu pergunto com botões rapidinhos.',en:'Ask in your own words: format + topic, e.g. “monthly budget spreadsheet”. I open the right area already filled in.',es:'Pídeme con tus palabras: formato + tema, por ejemplo “hoja de presupuesto mensual”. Abro el área correcta ya completada.',action:{type:'article',target:'pedir-lunia',label:['Ver artigo completo','Read full article','Ver artículo completo']}}
};
function answerHelp(id,lang){
  var entry=null;
  try{var quick=global.LunexiaHelp&&global.LunexiaHelp.quick;
    if(quick)entry=quick.filter(function(x){return x.id===id})[0]}catch(e){}
  var text,action;
  if(entry){var i=lang==='en'?1:lang==='es'?2:0;text=entry.a[i]||entry.a[0];action=entry.action}
  else{var f=HELP_FALLBACK[id];if(!f)return false;text=f[lang]||f.pt;action=f.action}
  var btn=helpButtonFor(action,lang);
  sayRich(text,btn?[btn]:[]);
  return true;
}

/* ---------- comandos da professora (v139) ----------
   /plano /objetivos /sequencia /atividade /avaliacao /adaptar
   Geram documento preenchido e aberto na tela, em linguagem simples.
   BNCC: só afirma código quando é o exemplo conhecido (frações, 6º ano);
   nos outros temas deixa o campo para a professora conferir — sem inventar. */
var TEACHER_COMMANDS=['plano','objetivos','sequencia','atividade','avaliacao','adaptar'];
function parseTeacherCommand(q){
  var raw=String(q||'').trim();
  var m=/^\/(plano|objetivos|sequencia|sequência|atividade|avaliacao|avaliação|adaptar)\b\s*:?\s*(.*)$/i.exec(raw);
  if(!m)return null;
  var cmd=norm(m[1]);
  var rest=(m[2]||'').trim();
  var ano='',duracao='';
  var anoM=/\b(\d{1,2})\s*[ºo°]?\s*ano\b/i.exec(rest);
  if(anoM)ano=anoM[1]+'º ano';
  var durM=/\b(\d{1,3})\s*(min|minutos|aulas?|horas?|h)\b/i.exec(rest);
  if(durM)duracao=durM[1]+' '+durM[2];
  var tema=rest
    .replace(/^(crie|criar|cria|faca|faça|faz|monte|monta|gere|gera|elabore|quero|preciso de|me ajuda a|ajuda a)\s+/i,'')
    .replace(/^(um|uma)\s+(plano de aula|plano|objetivos|sequencia|sequência|atividade|avaliacao|avaliação)\s+/i,'')
    .replace(/^(sobre|de|do|da|para|pra)\s+/i,'')
    .replace(/\bpara\s+(o\s+|a\s+)?\d{1,2}\s*[ºo°]?\s*ano\b/i,'')
    .replace(/\b\d{1,2}\s*[ºo°]?\s*ano\b/i,'')
    .replace(/,?\s*\bcom\s+(objetivos|bncc|etapas|atividades|avaliacao|avaliação)[\s\S]*$/i,'')
    .replace(/[,;]+/g,' ')
    .replace(/\s+/g,' ').replace(/^[,.\-–—:; ]+|[,.\-–—:; ]+$/g,'');
  return {command:cmd,rest:rest,tema:cap(tema),ano:ano,duracao:duracao};
}
function teacherBncc(tc){
  var n=norm(tc.tema+' '+tc.rest);
  if(/fraco/.test(n)&&/6/.test(tc.ano+tc.rest))
    return {codigo:'EF06MA07',texto:'Compreender, comparar e ordenar frações associadas às ideias de partes de inteiros e resultado de divisão, identificando frações equivalentes.'};
  return {codigo:'[conferir código na BNCC]',texto:'Desenvolver, no tema “'+tc.tema+'”, a habilidade da BNCC correspondente ao '+(tc.ano||'ano da turma')+' — confira o código oficial e ajuste esta frase.'};
}
function teacherTitle(tc){
  var base={plano:'Plano de aula',objetivos:'Objetivos de aprendizagem',sequencia:'Sequência da aula',atividade:'Atividade',avaliacao:'Avaliação',adaptar:'Aula adaptada'}[tc.command];
  return base+' — '+tc.tema+(tc.ano?' ('+tc.ano+')':'');
}
function buildTeacherDocument(tc){
  var bncc=teacherBncc(tc),tema=esc(tc.tema),ano=esc(tc.ano||'[ano/turma]'),dur=esc(tc.duracao||'50 minutos');
  var cab='<h1>'+esc(teacherTitle(tc))+'</h1>'
    +'<p><strong>Tema:</strong> '+tema+'<br><strong>Turma:</strong> '+ano+'<br><strong>Duração:</strong> '+dur+'</p>'
    +'<h2>BNCC</h2><p><strong>'+esc(bncc.codigo)+'</strong> — '+esc(bncc.texto)+'</p>';
  var objetivos='<h2>Objetivos</h2><p>Ao final da aula, o aluno vai conseguir:</p><ul>'
    +'<li>Explicar com as próprias palavras o que é '+tema+'.</li>'
    +'<li>Resolver situações simples envolvendo '+tema+', mostrando o raciocínio.</li>'
    +'<li>Relacionar '+tema+' com exemplos do dia a dia.</li></ul>';
  var sequencia='<h2>Sequência da aula</h2><ol>'
    +'<li><strong>Abertura (5 min):</strong> pergunta do dia a dia ligada a '+tema+' para despertar curiosidade.</li>'
    +'<li><strong>Explicação (15 min):</strong> apresentar o conceito com exemplos no quadro, do mais simples ao mais completo.</li>'
    +'<li><strong>Prática guiada (15 min):</strong> resolver 2 ou 3 exemplos junto com a turma.</li>'
    +'<li><strong>Prática em duplas (10 min):</strong> atividade curta em duplas, circulando pela sala.</li>'
    +'<li><strong>Fechamento (5 min):</strong> retomar os objetivos e uma pergunta de saída.</li></ol>';
  var atividade='<h2>Atividade</h2><ol>'
    +'<li>Explique '+tema+' com um exemplo do seu dia a dia.</li>'
    +'<li>Resolva: [questão 1 sobre '+tema+', nível fácil].</li>'
    +'<li>Resolva: [questão 2 sobre '+tema+', nível médio].</li>'
    +'<li>Desafio: crie uma situação-problema usando '+tema+' e troque com um colega.</li></ol>'
    +'<p><em>Edite as questões com os números e exemplos da sua turma.</em></p>';
  var avaliacao='<h2>Avaliação</h2><ul>'
    +'<li><strong>Durante a aula:</strong> observar participação e respostas na prática guiada.</li>'
    +'<li><strong>Atividade:</strong> conferir se o aluno explica o raciocínio, não só o resultado.</li>'
    +'<li><strong>Pergunta de saída:</strong> “O que você aprendeu hoje sobre '+tema+'?”</li>'
    +'<li><strong>Critério:</strong> atingiu o objetivo se explicar e resolver situações simples de '+tema+' com autonomia.</li></ul>';
  var adaptar='<h2>Adaptações</h2><ul>'
    +'<li><strong>Quem precisa de apoio:</strong> exemplos com desenhos e materiais concretos, passos menores, mais tempo e leitura em voz alta das questões.</li>'
    +'<li><strong>Quem já avançou:</strong> desafio extra criando problemas para os colegas e explicando a solução.</li>'
    +'<li><strong>Inclusão:</strong> fonte maior, contraste alto, instruções curtas e uma de cada vez.</li></ul>';
  var fecho='<p><em>Feito com a Lunia na Lunexia 🌙 Edite livremente. Outros comandos: /plano, /objetivos, /sequencia, /atividade, /avaliacao e /adaptar.</em></p>';
  var corpo={plano:objetivos+sequencia+atividade+avaliacao,
    objetivos:objetivos,
    sequencia:sequencia,
    atividade:atividade,
    avaliacao:avaliacao,
    adaptar:objetivos+adaptar+atividade}[tc.command]||objetivos;
  return cab+corpo+fecho;
}

/* Lunia conselheira honesta (Amanda, 2026-12-25): nada de puxa-saco.
   Opinião/ideia/plano -> 3 furos, risco real, alternativa, plano priorizado. */
function isHonestRequest(q){
  var n=fixTypos(norm(q));
  return /\b(furos?|ponto cego|antes de concordar|seja honest\w*|opiniao sincera|opiniao honesta|o que (voce )?acha|vale a pena|devo |deveria|critica (minha|meu|essa|esse)|minha ideia|meu plano|analisa (minha|meu|essa|esse)|blind spots?|flaws?|honest opinion|what do you think|should i|puntos ciegos|que opinas|vale la pena|deberia|sin adular|no me adules)\b/.test(n);
}
function honestIdea(q){
  var s=String(q||'').trim();
  s=s.replace(/^(antes de concordar,?\s*)?(me\s+)?(mostre|mostra|aponte|diga|fala)\s+(os\s+)?(3\s+)?furos?\s+(da|do|de|na|no)?\s*(minha|meu)?\s*(ideia|plano)?\s*[:\-]?\s*/i,'');
  s=s.replace(/^(seja honesta|opiniao sincera|opiniao honesta|o que voce acha|o que você acha|vale a pena|analisa minha ideia|analise minha ideia|critica minha ideia)\s*(de|da|do|sobre)?\s*[:\-]?\s*/i,'');
  s=s.replace(/^(minha ideia e|minha ideia é|meu plano e|meu plano é|pensei em|quero|pretendo)\s+/i,'');
  s=s.replace(/\?+$/,'').trim();
  return s.length>2?cap(s):'sua ideia';
}
function honestAdvice(q,lang){
  var idea=honestIdea(q),n=norm(idea);
  var holes=[];
  function add(cond,pt,en,es){if(cond)holes.push({pt:pt,en:en,es:es})}
  add(!/\b(para|pra|publico|cliente|aluno|professor|empresa|mulher|homem|crianca|jovem|bairro|cidade)\b/.test(n),
    'Ponto cego: quem compra/usa não está nomeado. Sem público claro, a divulgação fala com todo mundo e não convence ninguém.',
    'Blind spot: who buys/uses it is not named. Without a clear audience, promotion speaks to everyone and convinces no one.',
    'Punto ciego: no está nombrado quién compra/usa. Sin público claro, la difusión habla a todos y no convence a nadie.');
  add(!/\b(r\$|reais|preco|valor|custa|cobrar|gratis|invest|orcamento|margem|lucro)\b/.test(n),
    'Furo: custo e preço não entraram na conta. Ideia boa sem número vira gasto disfarçado de plano.',
    'Gap: cost and price are not in the math. A good idea without numbers becomes spending disguised as a plan.',
    'Hueco: costo y precio no entraron en la cuenta. Una buena idea sin números se vuelve gasto disfrazado de plan.');
  add(!/\b(instagram|tiktok|whatsapp|site|loja|rua|feira|indicacao|grupo|anuncio|vender|divulgar)\b/.test(n),
    'Furo: falta o canal de chegada. Como a primeira pessoa fica sabendo e compra/usa?',
    'Gap: the arrival channel is missing. How does the first person find out and buy/use it?',
    'Hueco: falta el canal de llegada. ¿Cómo se entera y compra/usa la primera persona?');
  add(/\b(todo dia|diario|sozinha|sozinho|eu mesma|eu mesmo)\b/.test(n)||!/\b(hora|tempo|semana|prazo|quando|rotina)\b/.test(n),
    'Ponto cego: tempo de execução não foi medido. Se depende só de você todo dia, o plano quebra na primeira semana corrida.',
    'Blind spot: execution time was not measured. If it depends only on you every day, the plan breaks in the first busy week.',
    'Punto ciego: el tiempo de ejecución no fue medido. Si depende solo de ti cada día, el plan se rompe en la primera semana corrida.');
  add(!/\b(teste|testar|amostra|piloto|primeir|validar|encomenda)\b/.test(n),
    'Furo: não há teste pequeno antes do gasto grande. Sem validar com gente real, você descobre o problema depois de pagar.',
    'Gap: no small test before the big spend. Without validating with real people, you find the problem after paying.',
    'Hueco: no hay prueba pequeña antes del gasto grande. Sin validar con gente real, descubres el problema después de pagar.');
  holes=holes.slice(0,3);
  while(holes.length<3)holes.push({pt:'Furo: falta um critério de parar. Defina antes o número que prova que vale continuar — ou cortar sem culpa.',
    en:'Gap: no stop criterion. Define beforehand the number that proves it is worth continuing — or cutting without guilt.',
    es:'Hueco: falta un criterio para parar. Define antes el número que prueba que vale seguir — o cortar sin culpa.'});
  var L3=lang==='en'?'en':lang==='es'?'es':'pt';
  var head={pt:'Vou ser honesta, sem puxa-saco 🌙 Sobre “'+idea+'”: não vou só concordar — olha os furos primeiro.',
    en:'I will be honest, no flattery 🌙 About “'+idea+'”: I will not just agree — look at the gaps first.',
    es:'Seré honesta, sin adular 🌙 Sobre “'+idea+'”: no voy a solo concordar — mira los huecos primero.'}[L3];
  var risk={pt:'⚠️ Risco real: investir tempo/dinheiro antes de provar procura. O prejuízo não é a ideia ser ruim — é descobrir tarde.',
    en:'⚠️ Real risk: investing time/money before proving demand. The loss is not a bad idea — it is finding out late.',
    es:'⚠️ Riesgo real: invertir tiempo/dinero antes de probar demanda. La pérdida no es una mala idea — es descubrirlo tarde.'}[L3];
  var alt={pt:'💡 Alternativa melhor: versão menor e testável em até 7 dias, com público nomeado, preço na ponta do lápis e uma encomenda/uso real antes de ampliar.',
    en:'💡 Better alternative: a smaller version testable within 7 days, with a named audience, price worked out and one real order/use before scaling.',
    es:'💡 Alternativa mejor: versión menor y comprobable en hasta 7 días, con público nombrado, precio calculado y un pedido/uso real antes de ampliar.'}[L3];
  var plan={pt:'📌 Plano priorizado:\n1) Primeiro: nomear público + preço + canal, e oferecer para 5 pessoas reais.\n2) Depois: só ampliar o que tiver resposta/encomenda de verdade.\n3) Cortar: gasto, estoque ou divulgação grande antes do primeiro sim.\n\nA decisão é sua — meu trabalho é não deixar você decidir no escuro. Quer que eu monte esse teste em um documento?',
    en:'📌 Prioritized plan:\n1) First: name audience + price + channel, and offer it to 5 real people.\n2) Then: only scale what gets a real response/order.\n3) Cut: big spending, stock or promotion before the first yes.\n\nThe decision is yours — my job is to not let you decide in the dark. Want me to build this test as a document?',
    es:'📌 Plan priorizado:\n1) Primero: nombrar público + precio + canal, y ofrecerlo a 5 personas reales.\n2) Después: solo ampliar lo que tenga respuesta/pedido real.\n3) Cortar: gasto, stock o difusión grande antes del primer sí.\n\nLa decisión es tuya — mi trabajo es no dejarte decidir a oscuras. ¿Quieres que arme esta prueba en un documento?'}[L3];
  return head+'\n\n'+holes.map(function(h,i){return (i+1)+'. '+h[L3]}).join('\n')+'\n\n'+risk+'\n'+alt+'\n\n'+plan;
}

function classifyPrompt(q,langOverride){
  var raw=String(q||'').trim(),n=fixTypos(norm(raw));
  var lang=detectPromptLang(raw,langOverride||currentLang());
  var tc0=parseTeacherCommand(raw);
  if(tc0)return{kind:'teacher',teacher:tc0,lang:'pt'};
  var formats=detectFormats(raw);
  var isQuestion=/\?/.test(raw)||/^(como|onde|quando|por ?que|o que|quem|qual|posso|consigo|da pra|how|where|when|why|what|who|can i|donde|cuando|que es|quien|puedo)\b/.test(n);
  var createVerb=/\b(faca|criar|crie|cria|monte|monta|gere|gera|quero|preciso|make|create|build|haz|crea|quiero|necesito)\b/.test(n);
  /* nome */
  var nameM=/^(meu nome e|me chama de|pode me chamar de|my name is|call me|me llamo|llamame)\s+([a-zà-ÿ]{2,30})/i.exec(norm(raw))||/^(meu nome é|me chama de|pode me chamar de)\s+([A-Za-zÀ-ÿ]{2,30})/.exec(raw);
  if(nameM)return{kind:'name',name:cap(nameM[2]),lang:lang};
  if(/^(oi|ola|eae|hey|hello|hi|hola|bom dia|boa tarde|boa noite|buenas)[!. ]*$/.test(n))return{kind:'greeting',lang:lang};
  if(/\b(obrigad|valeu|thank|gracias)\b/.test(n)&&!createVerb)return{kind:'thanks',lang:lang};
  if(/\b(quem e voce|o que voce faz|o que voce consegue|seus limites|voz ao vivo|conversar por voz|who are you|what can you do|quien eres|que puedes hacer)\b/.test(n))return{kind:'capabilities',lang:lang};
  if(isHonestRequest(raw))return{kind:'honest',idea:honestIdea(raw),lang:lang};
  /* "preciso de ajuda para criar um vídeo/currículo/foto" é criação, não Central de Ajuda */
  var howQuestion=/^(como|onde|quando|por ?que|how|where|when|why|donde|cuando|por que)\b/.test(n);
  if(formats.length&&!howQuestion&&(createVerb||/\bajud\w*\b/.test(n))){
    var intentC=parseIntent(raw,lang);
    var genericC=/^(documento|planilha|apresentacao|slides?|video|foto|design|pdf|texto)$/i.test(norm(intentC.topic));
    if(genericC&&createVerb)return{kind:'clarify-topic',format:formats[0],lang:lang};
    return{kind:'create',formats:formats,lang:lang};
  }
  /* ajuda / suporte rápido (pergunta ou pedido de ajuda) */
  var wantsHelp=isQuestion||/\b(ajuda|help|ayuda|suporte|support|soporte)\b/.test(n);
  if(wantsHelp){
    for(var i=0;i<HELP_MATCH.length;i++)if(HELP_MATCH[i][0].test(n))return{kind:'help',helpId:HELP_MATCH[i][1],lang:lang};
    if(/\b(ajuda|help|ayuda|central de ajuda)\b/.test(n))return{kind:'nav',target:'help',lang:lang};
  }
  /* navegação direta */
  var navVerb=/\b(abre|abrir|abra|vai para|va para|ir para|leva|mostra|open|go to|show|abre|ve a)\b/.test(n);
  if(/\b(sac|falar com (o )?suporte|contact support|hablar con soporte)\b/.test(n)&&!isQuestion)return{kind:'nav',target:'sac',lang:lang};
  if(navVerb||/^(configuracoes|ajuda|meus projetos|inicio|home)$/.test(n)){
    if(/configuracoes|settings|configuracion/.test(n))return{kind:'nav',target:'settings',lang:lang};
    if(/ajuda|help|ayuda/.test(n))return{kind:'nav',target:'help',lang:lang};
    if(/projetos|projects|proyectos/.test(n))return{kind:'nav',target:'projects',lang:lang};
    if(/inicio|home|tela inicial/.test(n))return{kind:'nav',target:'home',lang:lang};
    if(/\bpdf\b|ferramentas/.test(n))return{kind:'nav',target:'docs',pdf:true,lang:lang};
    if(/documentos|documents/.test(n))return{kind:'nav',target:'docs',lang:lang};
    if(/planilhas|spreadsheets|hojas/.test(n))return{kind:'nav',target:'sheets',lang:lang};
    if(/slides|apresentacoes|presentations/.test(n))return{kind:'nav',target:'slides',lang:lang};
  }
  if(/\b(ferramentas de pdf|criar pdf|gerar pdf|exportar pdf)\b/.test(n)&&!/\bsobre\b/.test(n))return{kind:'nav',target:'docs',pdf:true,lang:lang};
  /* continuação do contexto */
  if(/^(continua|continuar|continue|o mesmo|outro igual|de novo|again|otra vez)\b/.test(n)&&!formats.length)return{kind:'continue',lang:lang};
  /* resposta curta a um esclarecimento pendente: só o formato */
  var prefs=loadPrefs();
  if(prefs.pendingClarify&&formats.length===1&&raw.split(/\s+/).length<=3)
    return{kind:'clarify-answer',format:formats[0],topic:prefs.pendingClarify.topic,lang:lang};
  /* edições novas sobre o projeto atual */
  var renameM=/\b(?:muda|mude|troca|troque|renomeia|renomear|rename|cambia)\b[^:]{0,30}?\b(?:titulo|nome|title|nombre)?\s*(?:para|pra|to|a|:)\s+(.+)$/i.exec(raw);
  if(renameM&&/\b(titulo|nome|renomeia|renomear|rename)\b/.test(n))return{kind:'rename',title:cap(renameM[1].replace(/["“”]/g,'').trim()),lang:lang};
  var addM=/\b(?:adiciona|adicione|acrescenta|inclui|inclua|coloca|coloque|add|anade|añade)\b\s+(?:uma?|un|una)?\s*(secao|seção|slide|linha|topico|tópico|item|section|row|diapositiva|fila)\b\s*(?:sobre|de|com|about|con|:)?\s*(.*)$/i.exec(raw);
  if(addM)return{kind:'add-part',part:norm(addM[1]),topic:cap((addM[2]||'').trim())||'Novo tópico',lang:lang};
  if(detectEdit(raw)&&getActive())return{kind:'edit',lang:lang};
  /* criação */
  if(formats.length){
    var intent0=parseIntent(raw,lang);
    var generic=/^(documento|planilha|apresentacao|slides?|video|foto|design|pdf|texto)$/i.test(norm(intent0.topic));
    if(generic&&createVerb)return{kind:'clarify-topic',format:formats[0],lang:lang};
    return{kind:'create',formats:formats,lang:lang};
  }
  if(createVerb||/\b(negocio|coisa|algo)\b/.test(n)){
    return{kind:'clarify',topic:cleanTopic(raw),lang:lang};
  }
  if(isQuestion)return{kind:'question',topic:cleanTopic(raw.replace(/^(o que é|o que e|quem foi|quem é|quem e|what is|who was|qué es|que es|quién fue|quien fue)\s+/i,'').replace(/\?+$/,'')),lang:lang};
  if(raw.split(/\s+/).length<=4)return{kind:'clarify',topic:cleanTopic(raw),lang:lang};
  return{kind:'unknown',lang:lang};
}
function clarifyButtons(topic,lang){
  var labels=FORMAT_LABELS[lang]||FORMAT_LABELS.pt;
  return ['doc','sheet','slides','video','photo','design'].map(function(fmt){
    return{label:labels[fmt],action:'clarify-'+fmt,onClick:function(){
      saveContext({pendingClarify:null});
      var verb={doc:'crie um documento sobre ',sheet:'crie uma planilha sobre ',slides:'crie uma apresentação sobre ',
        video:'crie um vídeo sobre ',photo:'crie uma foto sobre ',design:'crie um design sobre '}[fmt];
      handlePrompt(verb+topic,{lang:lang,fromQuick:true});
    }};
  });
}
function askClarify(topic,lang){
  topic=topic&&topic.length>1?topic:(lang==='en'?'your idea':lang==='es'?'tu idea':'sua ideia');
  saveContext({pendingClarify:{topic:topic,at:Date.now()}});
  var name=userName();
  var q=lang==='en'?'Of course'+(name?', '+name:'')+'! For “'+topic+'”, what format works best? Tap one and I build it filled in:'
    :lang==='es'?'¡Claro'+(name?', '+name:'')+'! Para “'+topic+'”, ¿qué formato prefieres? Toca uno y lo creo completado:'
    :'Claro'+(name?', '+name:'')+'! Pra “'+topic+'”, qual formato combina mais? Toca num que eu já monto preenchido:';
  sayRich(q,clarifyButtons(topic,lang));
  return{kind:'clarify',topic:topic};
}
function resolveTargetProject(part){
  var activeP=getActive(),prefs=loadPrefs(),last=null;
  try{var st=typeof state!=='undefined'?state:global.state;
    if(st&&prefs.lastProject)last=st.projects.filter(function(x){return x.id===prefs.lastProject.id})[0]||null}catch(e){}
  var want=/linha|row|fila/.test(part||'')?'sheet':/slide|diapositiva/.test(part||'')?'slides':/secao|section/.test(part||'')?'doc':null;
  if(want){
    if(activeP&&activeP.type===want)return activeP;
    if(last&&last.type===want)return last;
  }
  if(activeP&&!/sem título|sem titulo|untitled/i.test(activeP.title||''))return activeP;
  return last||activeP;
}
function applyRename(p,title){
  if(!p||!title)return false;
  p.title=title;
  if(p.type==='doc'&&p.docHtml)p.docHtml=/<h1[^>]*>.*?<\/h1>/i.test(p.docHtml)
    ?p.docHtml.replace(/<h1[^>]*>.*?<\/h1>/i,'<h1>'+esc(title)+'</h1>'):'<h1>'+esc(title)+'</h1>'+p.docHtml;
  if(p.type==='slides'&&p.slides&&p.slides[0])p.slides[0]=/<h1[^>]*>.*?<\/h1>/i.test(p.slides[0])
    ?p.slides[0].replace(/<h1[^>]*>.*?<\/h1>/i,'<h1>'+esc(title)+'</h1>'):'<h1>'+esc(title)+'</h1>'+p.slides[0];
  p.updated=Date.now();return true;
}
function applyAddPart(p,part,topic,lang){
  if(!p)return false;
  var body=lang==='en'?'Key points about '+topic+': context, main facts and next steps — edit freely, or ask me to expand with research.'
    :lang==='es'?'Puntos clave sobre '+topic+': contexto, hechos principales y próximos pasos — edita libremente o pídeme ampliar con investigación.'
    :'Pontos principais sobre '+topic+': contexto, fatos principais e próximos passos — edite à vontade ou me peça pra expandir com pesquisa.';
  if(p.type==='slides'||/slide|diapositiva/.test(part)){
    p.slides=p.slides||[];p.slides.push('<h2>'+esc(topic)+'</h2><ul><li>'+esc(body)+'</li></ul>');
  }else if(p.type==='sheet'||/linha|row|fila/.test(part)){
    var tab=p.workbook&&p.workbook.sheets&&p.workbook.sheets[0];
    if(!tab){p.workbook={sheets:[{name:'Planilha1',data:{},styles:{}}],active:0};tab=p.workbook.sheets[0]}
    tab.data=tab.data||{};
    var maxRow=1;Object.keys(tab.data).forEach(function(k){var m=/^[A-Z]+(\d+)$/.exec(k);if(m)maxRow=Math.max(maxRow,+m[1])});
    var r=maxRow+1;tab.data['A'+r]=topic;tab.data['B'+r]=body;
    if(p.sheet&&p.sheet.data){p.sheet.data['A'+r]=topic;p.sheet.data['B'+r]=body}
  }else if(p.type==='tasks'&&p.data){p.data.items=p.data.items||[];p.data.items.push({id:uid(),text:topic,done:false,priority:'normal',due:''})}
  else if(p.data&&typeof p.data.body==='string'){p.data.body+='\n\n## '+topic+'\n'+body}
  else{p.docHtml=(p.docHtml||'')+'<h2>'+esc(topic)+'</h2><p>'+esc(body)+'</p>'}
  p.updated=Date.now();return true;
}

/* ---------- integração com a interface ---------- */
function getActive(){try{return typeof active==='function'?active():null}catch(e){return null}}
function say(text,who,opts){
  if((who||'lunia')!=='user'&&!(opts&&opts.home===false))mirrorHome(text);
  try{if(typeof luniaSay==='function'){luniaSay(text,who||'lunia');return}}catch(e){}
  var log=document.querySelector('#luniaLog');if(!log)return;
  var d=document.createElement('div');d.className='msg '+(who||'lunia');d.textContent=text;log.appendChild(d);log.scrollTop=1e9;
}
function progressEl(text){
  mirrorHome(text);
  var log=document.querySelector('#luniaLog');if(!log)return{update:function(t){mirrorHome(t)},done:function(){}};
  var d=document.createElement('div');d.className='msg lunia lunia-progress';d.setAttribute('role','status');
  d.innerHTML='<span class="lunia-orb" aria-hidden="true">🌙</span><span class="lunia-progress-text"></span><span class="lunia-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
  d.querySelector('.lunia-progress-text').textContent=text;log.appendChild(d);log.scrollTop=1e9;
  return{update:function(t){mirrorHome(t);d.querySelector('.lunia-progress-text').textContent=t;log.scrollTop=1e9},done:function(){d.remove()}};
}
function closeChatPanel(){
  /* Amanda: minimizar fecha o chat e deixa o cliente mexer no projeto */
  try{
    if(typeof toggleLunia==='function')toggleLunia(false);
    else if(typeof global.toggleLunia==='function')global.toggleLunia(false);
  }catch(e){}
  try{var panel=document.querySelector('#luniaPanel');if(panel){panel.classList.remove('show');panel.classList.remove('lx-compact');panel.setAttribute('aria-hidden','true')}}catch(e){}
}
function chatIsOpen(){
  try{var panel=document.querySelector('#luniaPanel');return !!(panel&&panel.classList.contains('show'))}catch(e){return false}
}
function focusProject(){
  try{
    var view=document.querySelector('.view.active');if(!view)return;
    var el=view.querySelector('#xlGrid td.sel, #xlGrid td, [contenteditable="true"], textarea, input:not([type="hidden"])');
    if(el){el.focus&&el.focus();if(el.click&&el.tagName==='TD')el.click();}
  }catch(e){}
}
/* Amanda: ao criar/editar, a Lunia conversa — diz o que fez, pergunta se
   quer algo a mais ou se já está completo, e dá o botão de minimizar o
   chat para o cliente mexer no projeto (que já abre atrás, visível). */
function converseDone(text,lang){
  if(!chatIsOpen()){say(text);return}
  var L={
    pt:{q:' Quer algo a mais, ou já está completo pra você mexer?',min:'⬇️ Minimizar e mexer no projeto',more:'✨ Quero algo a mais',done:'✅ Está completo',moreAsk:'Me conta o que você quer acrescentar ou mudar que eu faço agora 🌙',toast:'Perfeito! Projeto aberto pra você 🌙'},
    en:{q:' Want anything else, or is it complete for you to edit?',min:'⬇️ Minimize and edit the project',more:'✨ I want something else',done:'✅ It is complete',moreAsk:'Tell me what you want to add or change and I will do it now 🌙',toast:'Perfect! Project open for you 🌙'},
    es:{q:' ¿Quieres algo más, o ya está completo para editar?',min:'⬇️ Minimizar y editar el proyecto',more:'✨ Quiero algo más',done:'✅ Está completo',moreAsk:'Cuéntame qué quieres añadir o cambiar y lo hago ahora 🌙',toast:'¡Perfecto! Proyecto abierto para ti 🌙'}
  }[lang]||null;
  if(!L){say(text);return}
  sayRich(text+L.q,[
    {label:L.min,action:'minimize-project',onClick:function(){closeChatPanel();setTimeout(focusProject,80)}},
    {label:L.more,action:'want-more',onClick:function(){
      try{var panel=document.querySelector('#luniaPanel');if(panel)panel.classList.remove('lx-compact')}catch(e){}
      say(L.moreAsk);
      try{var i=document.querySelector('#luniaInput');if(i)i.focus()}catch(e){}
    }},
    {label:L.done,action:'complete-project',onClick:function(){
      try{if(global.LunexiaDraftGuard&&global.LunexiaDraftGuard.finalize)global.LunexiaDraftGuard.finalize()}catch(e){}
      closeChatPanel();setTimeout(focusProject,80);
      try{if(typeof showToast==='function')showToast(L.toast)}catch(e){}
    }}
  ]);
}
function openProjectView(p){
  var view=p.type==='doc'?'docs':p.type==='sheet'?'sheets':p.type==='slides'?'slides':'studio';
  /* projeto abre atrás, visível; se o chat estava aberto ele vira um
     cartão compacto conversando (não cobre o projeto), senão segue fechado */
  var keepChat=chatIsOpen();
  if(keepChat){
    try{var panel=document.querySelector('#luniaPanel');
      if(panel){panel.classList.add('show');panel.classList.add('lx-compact');panel.setAttribute('aria-hidden','false')}}catch(e){}
  }else closeChatPanel();
  function reassert(){
    try{
      var st=typeof state!=='undefined'?state:global.state;
      var cur=document.querySelector('.view.active');
      /* módulos da área podem criar um rascunho efêmero e roubar o foco;
         se a pessoa continua nesta área, o projeto da Lunia volta a ser o ativo */
      var curP=st&&st.projects.filter(function(x){return x.id===st.activeId})[0];
      if(st&&cur&&cur.id===view&&st.activeId!==p.id&&(!curP||/sem título|sem titulo|untitled/i.test(curP.title||''))&&st.projects.some(function(x){return x.id===p.id})){
        st.activeId=p.id;try{persist()}catch(e){}
        if(global.LunexiaSuite&&global.LunexiaSuite.renderStudio&&!['doc','sheet','slides'].includes(p.type))global.LunexiaSuite.renderStudio();
        if(typeof renderAll==='function')renderAll();
      }
    }catch(e){}
  }
  try{
    var st0=typeof state!=='undefined'?state:global.state;
    if(st0&&st0.projects.some(function(x){return x.id===p.id}))st0.activeId=p.id;
    if(typeof showView==='function')showView(view);
    if(global.LunexiaSuite&&global.LunexiaSuite.renderStudio&&!['doc','sheet','slides'].includes(p.type))global.LunexiaSuite.renderStudio();
    if(typeof renderAll==='function')renderAll();
  }catch(e){}
  reassert();
  if(typeof setTimeout!=='undefined'){setTimeout(reassert,450);setTimeout(reassert,1300)}
}
function createFromIntent(intent,researchData){
  var created=[];
  intent.formats.forEach(function(fmt){
    var one=Object.assign({},intent,{format:fmt});
    var content=contentFor(one,researchData);
    var p;
    try{p=createProject(fmt,intent.title,content)}catch(e){p=null}
    if(p)created.push(p);
  });
  /* Pedir pra Lunia criar é ação explícita: o projeto nasce salvo e
     reabre com o conteúdo (não é rascunho automático de digitação). */
  created.forEach(function(p){
    try{
      var st=typeof state!=='undefined'?state:global.state;
      if(st){st.activeId=p.id}
      /* não salva sozinho: cliente clica Salvar rascunho ou Está completo */
    }catch(e){}
  });
  if(created[0])openProjectView(created[0]);
  return created;
}
function contextualSuggestions(){
  var lang=currentLang(),p=getActive(),prefs=loadPrefs();
  var base={
    pt:['Documento completo sobre Van Gogh e A Noite Estrelada, com fotos','Apresentação sobre energia solar para a faculdade','Planilha de orçamento mensal com fórmulas'],
    en:['Complete document about Van Gogh and The Starry Night, with photos','Presentation about solar energy for college','Monthly budget spreadsheet with formulas'],
    es:['Documento completo sobre Van Gogh y La noche estrellada, con fotos','Presentación sobre energía solar para la universidad','Hoja de presupuesto mensual con fórmulas']
  }[lang]||[];
  if(p){
    var edit=lang==='en'?['Expand this project with research','Summarize this','Add an image','Make it formal']:lang==='es'?['Amplía este proyecto con investigación','Resume esto','Añade una imagen','Hazlo formal']:['Expanda este projeto com pesquisa','Resuma isto','Adicione uma imagem','Deixe formal'];
    return edit.concat(base.slice(0,2));
  }
  if(prefs.lastProject&&prefs.lastProject.title)base.unshift(lang==='en'?'Continue “'+prefs.lastProject.title+'”':lang==='es'?'Continuar “'+prefs.lastProject.title+'”':'Continuar “'+prefs.lastProject.title+'”');
  else if(prefs.topics&&prefs.topics[0])base.unshift((lang==='en'?'Create another project about ':lang==='es'?'Crea otro proyecto sobre ':'Crie outro projeto sobre ')+prefs.topics[0]);
  base.push(lang==='en'?'Before agreeing, show me 3 flaws in my idea: selling cakes on Instagram':lang==='es'?'Antes de concordar, muéstrame 3 huecos de mi idea: vender pasteles por Instagram':'Antes de concordar, mostre 3 furos da minha ideia: vender bolo pelo Instagram');
  return base.slice(0,4);
}
function renderContextualSuggestions(){
  var box=document.querySelector('#luniaSuggestions');if(!box)return;
  box.innerHTML=contextualSuggestions().map(function(s){return '<button type="button" class="chip">'+esc(s)+'</button>'}).join('');
  box.querySelectorAll('.chip').forEach(function(c){c.onclick=function(){var input=document.querySelector('#luniaInput');if(input)input.value=c.textContent;var form=document.querySelector('#luniaForm');if(form)form.requestSubmit()}});
}
var busy=false;
function handlePrompt(prompt,opts){
  opts=opts||{};
  var q=String(prompt||'').trim();
  var intent=parseIntent(q,opts.lang);
  var L=S(intent.lang);
  if(!q){say(L.need);return Promise.resolve(null)}
  if(busy)return Promise.resolve(null);
  /* conversa antes de criar: ajuda, navegação, nome, ambiguidade… */
  var cls=classifyPrompt(q,opts.lang);
  intent.lang=cls.lang||intent.lang;L=S(intent.lang);
  var name=userName();
  if(cls.kind==='teacher'){
    var tc=cls.teacher;
    if(!tc.tema){
      sayRich('Claro, professora! 🌙 Me diz o tema assim: “/'+tc.command+' frações para o 6º ano”. Ou toca num exemplo:',
        [{label:'/'+tc.command+' frações para o 6º ano',action:'teacher-example',onClick:function(){handlePrompt('/'+tc.command+' frações para o 6º ano',{fromQuick:true})}}]);
      return Promise.resolve({kind:'teacher',ok:false,command:tc.command});
    }
    var proj=null;
    try{proj=createProject('doc',teacherTitle(tc),{docHtml:buildTeacherDocument(tc),docSettings:{preset:'padrao'}})}catch(e){proj=null}
    if(!proj){say('Não consegui montar agora, professora. Tenta de novo em instantes 🌙');return Promise.resolve({kind:'teacher',ok:false})}
    try{var stT=typeof state!=='undefined'?state:global.state;if(stT)stT.activeId=proj.id}catch(e){}
    openProjectView(proj);rememberProject(proj,null);renderContextualSuggestions();
    converseDone('Pronto, professora! Montei “'+proj.title+'” já preenchido e abri pra você editar. 🌙','pt');
    return Promise.resolve({kind:'teacher',ok:true,command:tc.command,project:proj});
  }
  if(cls.kind==='name'){
    saveContext({name:cls.name});
    say(intent.lang==='en'?'Lovely to meet you, '+cls.name+'! 🌙 I saved your name only on this device. What shall we create?'
      :intent.lang==='es'?'¡Encantada, '+cls.name+'! 🌙 Guardé tu nombre solo en este aparato. ¿Qué creamos?'
      :'Prazer, '+cls.name+'! 🌙 Guardei seu nome só neste aparelho. O que a gente cria hoje?');
    return Promise.resolve({kind:'name',name:cls.name});
  }
  if(cls.kind==='greeting'){say(greetingText(intent.lang));renderContextualSuggestions();return Promise.resolve({kind:'greeting'})}
  if(cls.kind==='thanks'){say((intent.lang==='en'?'Anytime':intent.lang==='es'?'Cuando quieras':'Imagina')+(name?', '+name:'')+'! 🌙 '+(intent.lang==='en'?'Want me to expand, summarize or create something else?':intent.lang==='es'?'¿Quieres que amplíe, resuma o cree otra cosa?':'Quer que eu expanda, resuma ou crie outra coisa?'));return Promise.resolve({kind:'thanks'})}
  if(cls.kind==='capabilities'){
    say(intent.lang==='en'?'I am Lunia inside Lunexia 🌙. I understand natural requests, ask with quick buttons when something is vague, research public sources (Wikipedia/Wikimedia Commons, always cited) and open documents, spreadsheets, slides, design, photo and video already filled in. Honestly: I run locally in this site — no live voice yet (you can dictate with your phone keyboard), no sync between devices, and your memory with me stays on this device.'
      :intent.lang==='es'?'Soy Lunia dentro de Lunexia 🌙. Entiendo pedidos naturales, pregunto con botones cuando algo es vago, investigo fuentes públicas (Wikipedia/Wikimedia Commons, siempre citadas) y abro documentos, hojas, diapositivas, diseño, foto y video ya completados. Con honestidad: funciono localmente en este sitio — aún sin voz en vivo (puedes dictar con el teclado), sin sincronización y con memoria solo en este aparato.'
      :'Eu sou a Lunia aqui dentro da Lunexia 🌙. Entendo pedidos do seu jeito, pergunto com botões rapidinhos quando algo fica vago, pesquiso fontes públicas (Wikipedia/Wikimedia Commons, sempre citadas) e abro documento, planilha, slides, design, foto e vídeo já preenchidos. Se pedir opinião, sou honesta sem puxa-saco: mostro furos, risco, alternativa e plano priorizado. Sendo honesta: funciono localmente neste site — ainda sem voz ao vivo (dá pra ditar pelo teclado do celular), e minha memória com você fica neste aparelho; seus projetos sincronizam automaticamente com sua conta.');
    return Promise.resolve({kind:'capabilities'});
  }
  if(cls.kind==='honest'){
    sayRich(honestAdvice(q,intent.lang),[
      {label:intent.lang==='en'?'📄 Build the test plan':intent.lang==='es'?'📄 Armar el plan de prueba':'📄 Montar plano do teste',action:'honest-doc',onClick:function(){handlePrompt('crie um documento sobre plano de teste honesto: '+cls.idea,{fromQuick:true})}},
      {label:intent.lang==='en'?'🔎 Show 3 more gaps':intent.lang==='es'?'🔎 Mostrar 3 huecos más':'🔎 Mostrar mais 3 furos',action:'honest-more',onClick:function(){say(honestAdvice(q,intent.lang))}}]);
    return Promise.resolve({kind:'honest',idea:cls.idea});
  }
  if(cls.kind==='help'){answerHelp(cls.helpId,intent.lang);return Promise.resolve({kind:'help',helpId:cls.helpId})}
  if(cls.kind==='nav'){
    var opened=openArea(cls.target);
    var navMsg=cls.pdf?(intent.lang==='en'?'Opening Documents — the PDF tools live there (Create PDF / export as PDF).':intent.lang==='es'?'Abriendo Documentos — ahí están las herramientas de PDF.':'Abrindo Documentos — as ferramentas de PDF ficam lá (Criar PDF / exportar como PDF).')
      :cls.target==='sac'?(intent.lang==='en'?'Opening support (SAC) for you 🌙':intent.lang==='es'?'Abriendo soporte para ti 🌙':'Abrindo o SAC pra você 🌙')
      :cls.target==='help'?(intent.lang==='en'?'Opening the Help Center 🌙':intent.lang==='es'?'Abriendo la Central de Ayuda 🌙':'Abrindo a Central de Ajuda 🌙')
      :cls.target==='settings'?(intent.lang==='en'?'Opening Settings 🌙':intent.lang==='es'?'Abriendo Configuración 🌙':'Abrindo Configurações 🌙')
      :(intent.lang==='en'?'Opening that area for you 🌙':intent.lang==='es'?'Abriendo esa área para ti 🌙':'Abrindo essa área pra você 🌙');
    say(opened?navMsg:(intent.lang==='en'?'I could not open that area here — try the menu, please.':'Não consegui abrir essa área daqui — tenta pelo menu, por favor.'));
    return Promise.resolve({kind:'nav',target:cls.target,opened:opened});
  }
  if(cls.kind==='clarify')return Promise.resolve(askClarify(cls.topic,intent.lang));
  if(cls.kind==='clarify-topic'){
    var topics=intent.lang==='en'?['Résumé','School assignment','Birthday party','Monthly budget']:intent.lang==='es'?['Currículum','Trabajo escolar','Fiesta de cumpleaños','Presupuesto mensual']:['Currículo','Trabalho escolar','Festa de aniversário','Orçamento mensal'];
    sayRich(intent.lang==='en'?'Happy to! About what topic? Tap one or type your own:':intent.lang==='es'?'¡Con gusto! ¿Sobre qué tema? Toca uno o escribe el tuyo:':'Com prazer! Sobre qual tema? Toca num ou escreve o seu:',
      topics.map(function(tp){return{label:tp,action:'topic-'+norm(tp).replace(/\s+/g,'-'),onClick:function(){
        var verb={doc:'crie um documento sobre ',sheet:'crie uma planilha sobre ',slides:'crie uma apresentação sobre ',video:'crie um vídeo sobre ',photo:'crie uma foto sobre ',design:'crie um design sobre '}[cls.format]||'crie um documento sobre ';
        handlePrompt(verb+tp,{lang:intent.lang,fromQuick:true});}}}));
    return Promise.resolve({kind:'clarify-topic',format:cls.format});
  }
  if(cls.kind==='clarify-answer'){
    saveContext({pendingClarify:null});
    var verb2={doc:'crie um documento sobre ',sheet:'crie uma planilha sobre ',slides:'crie uma apresentação sobre ',video:'crie um vídeo sobre ',photo:'crie uma foto sobre ',design:'crie um design sobre ',notes:'crie notas sobre ',tasks:'crie tarefas sobre ',form:'crie um formulário sobre ',email:'crie um e-mail sobre ',database:'crie um banco de dados sobre '}[cls.format]||'crie um documento sobre ';
    return handlePrompt(verb2+cls.topic,{lang:intent.lang,fromQuick:true});
  }
  if(cls.kind==='continue'){
    var prefsC=loadPrefs(),lastC=prefsC.lastProject,projC=null;
    try{var stC=typeof state!=='undefined'?state:global.state;
      if(stC&&lastC)projC=stC.projects.filter(function(x){return x.id===lastC.id})[0]||stC.projects.filter(function(x){return x.title===lastC.title})[0];
      if(projC){stC.activeId=projC.id;try{persist()}catch(e){}openProjectView(projC)}}catch(e){}
    if(projC){say((intent.lang==='en'?'Here it is: “':intent.lang==='es'?'Aquí está: “':'Aqui está: “')+projC.title+'” 🌙 '+(intent.lang==='en'?'Ask me to expand, summarize or add a section.':intent.lang==='es'?'Pídeme ampliar, resumir o añadir una sección.':'Me peça pra expandir, resumir ou adicionar uma seção.'));return Promise.resolve({kind:'continue',project:projC})}
    say(intent.lang==='en'?'I do not have a recent project on this device yet. What shall we create first?':intent.lang==='es'?'Aún no tengo un proyecto reciente en este aparato. ¿Qué creamos primero?':'Ainda não tenho um projeto recente neste aparelho. O que a gente cria primeiro?');
    return Promise.resolve(askClarify('',intent.lang));
  }
  if(cls.kind==='rename'||cls.kind==='add-part'){
    var pEdit=resolveTargetProject(cls.part);
    if(!pEdit){say(L.noProject);return Promise.resolve({kind:cls.kind,ok:false})}
    var okEdit=cls.kind==='rename'?applyRename(pEdit,cls.title):applyAddPart(pEdit,cls.part,cls.topic,intent.lang);
    try{persist()}catch(e){}openProjectView(pEdit);rememberProject(pEdit,null);
    say(L.editDone(cls.kind==='rename'?(intent.lang==='en'?'new title “'+cls.title+'”':intent.lang==='es'?'nuevo título “'+cls.title+'”':'novo título “'+cls.title+'”')
      :(intent.lang==='en'?'new part about '+cls.topic:intent.lang==='es'?'nueva parte sobre '+cls.topic:'nova parte sobre '+cls.topic)));
    renderContextualSuggestions();
    return Promise.resolve({kind:cls.kind,ok:okEdit,project:pEdit});
  }
  if(cls.kind==='question'){
    busy=true;var progQ=progressEl(L.searching);
    return research(cls.topic,intent.lang,opts.fetch,function(){progQ.update(L.images)}).then(function(rd){
      progQ.done();busy=false;
      if(rd.ok&&rd.pages.length){
        var intentQ=parseIntent('documento sobre '+cls.topic,intent.lang);
        var summary=introParagraph(intentQ,rd);
        var srcs=rd.references.map(function(r){return r.title}).join(' · ');
        sayRich(summary+'\n\n'+(intent.lang==='en'?'Sources: ':intent.lang==='es'?'Fuentes: ':'Fontes: ')+srcs,
          [{label:(FORMAT_LABELS[intent.lang]||FORMAT_LABELS.pt).doc,action:'question-doc',onClick:function(){handlePrompt('crie um documento sobre '+cls.topic,{lang:intent.lang,fromQuick:true})}},
           {label:(FORMAT_LABELS[intent.lang]||FORMAT_LABELS.pt).slides,action:'question-slides',onClick:function(){handlePrompt('crie uma apresentação sobre '+cls.topic,{lang:intent.lang,fromQuick:true})}}]);
      }else{
        sayRich(intent.lang==='en'?'I could not confirm that in public sources right now, so I will not invent an answer. I can still build an organized structure for you to fill in:'
          :intent.lang==='es'?'No pude confirmarlo en fuentes públicas ahora, así que no inventaré una respuesta. Puedo crear una estructura organizada:'
          :'Não consegui confirmar isso em fontes públicas agora, então não vou inventar uma resposta. Posso montar uma estrutura organizada pra você preencher:',
          clarifyButtons(cls.topic,intent.lang));
      }
      return{kind:'question',ok:rd.ok};
    }).catch(function(){progQ.done();busy=false;say(L.offline);return{kind:'question',ok:false}});
  }
  if(cls.kind==='unknown'){
    sayRich(intent.lang==='en'?'I want to get this right'+(name?', '+name:'')+' — I did not fully understand. I can create something filled in, answer help questions, or open an area:'
      :intent.lang==='es'?'Quiero hacerlo bien'+(name?', '+name:'')+' — no lo entendí del todo. Puedo crear algo completado, responder ayuda o abrir un área:'
      :'Quero acertar'+(name?', '+name:'')+' — não entendi tudinho. Posso criar algo já preenchido, responder ajuda ou abrir uma área:',
      [{label:intent.lang==='en'?'✨ Create something':intent.lang==='es'?'✨ Crear algo':'✨ Criar algo',action:'unknown-create',onClick:function(){askClarify(cleanTopic(q),intent.lang)}},
       {label:intent.lang==='en'?'❓ Help':intent.lang==='es'?'❓ Ayuda':'❓ Ajuda',action:'unknown-help',onClick:function(){openArea('help')}},
       {label:intent.lang==='en'?'⚙️ Settings':intent.lang==='es'?'⚙️ Configuración':'⚙️ Configurações',action:'unknown-settings',onClick:function(){openArea('settings')}}]);
    return Promise.resolve({kind:'unknown'});
  }
  busy=true;
  learn(intent);
  var prog=progressEl(intent.edit?L.editing:L.searching);
  var finish=function(v){prog.done();busy=false;renderContextualSuggestions();return v};
  var fail=function(e){prog.done();busy=false;say(L.offline);return null};

  if(intent.edit){
    var p=resolveTargetProject('');
    if(!p){prog.done();busy=false;say(L.noProject);return Promise.resolve(null)}
    var topicForResearch=p.title||intent.topic;
    var needResearch=['expand','addImage','addTable','addChart'].includes(intent.edit);
    var researchPromise=needResearch?research(topicForResearch,intent.lang,opts.fetch,function(){prog.update(L.images)}):Promise.resolve({ok:true,pages:[],images:[],references:[]});
    return researchPromise.then(function(rd){
      prog.update(L.building);
      if(intent.edit==='translate'){
        var target=/espanhol|spanish|espanol|español/.test(norm(q))?'es':/portugues|português|portuguese/.test(norm(q))?'pt':'en';
        return translateText(projectText(p),target,opts.fetch).then(function(tr){
          applyEditToProject(p,'translate',intent,rd,tr);
          try{persist()}catch(e){}openProjectView(p);
          converseDone(L.editDone(L.summarized==='resumo'?'tradução':'translation'),intent.lang);
          return finish(p);
        }).catch(function(){say(L.translateFail);return finish(p)});
      }
      applyEditToProject(p,intent.edit,intent,rd);
      try{persist()}catch(e){}openProjectView(p);rememberProject(p,intent);
      var label={expand:L.expandedA,summarize:L.summarized,formal:L.formal,correct:L.corrected,addImage:L.imageAdded,addTable:L.tableAdded,addChart:L.chartAdded}[intent.edit]||intent.edit;
      if(needResearch&&!rd.ok)say(L.offline);
      converseDone(L.editDone(label),intent.lang);
      return finish(p);
    }).catch(fail);
  }

  var explicitTopic=/\bsobre\b|\babout\b|pesquis|research|investiga/.test(norm(q));
  var templateLike=/orcamento|budget|fluxo de caixa|controle|contrato|ata de|carta|post para|apresentacao de empresa|formulario|tarefas|lista de|design|convite/.test(norm(q));
  var localOnly=intent.simpleLocal||isResume(intent)||isBusinessProposal(intent)||isBusinessEmail(intent)||(!explicitTopic&&templateLike)||(intent.format==='sheet'&&(isGradesSheet(intent.prompt,intent.topic)||isSalesSheet(intent.prompt,intent.topic)));
  var creationResearch=localOnly
    ?Promise.resolve({ok:true,local:true,pages:[],images:[],references:[]})
    :research(intent.topic,intent.lang,opts.fetch,function(){prog.update(L.images)});
  return creationResearch.then(function(rd){
    prog.update(L.building);
    var created=createFromIntent(intent,rd);
    if(!created.length)throw new Error('create failed');
    rememberProject(created[0],intent);
    var doneMsg=rd.local
      ?(intent.lang==='en'?'Done! I built “'+created[0].title+'” ready to edit and opened it for you. 🌙'
        :intent.lang==='es'?'¡Listo! Creé “'+created[0].title+'” listo para editar y lo abrí para ti. 🌙'
        :'Pronto! Montei “'+created[0].title+'” já preenchido e abri pra você editar. 🌙')
      :(!rd.ok?(intent.lang==='en'?'I built “'+created[0].title+'” as a local structure, without claiming research, and opened it for you. 🌙':'Montei “'+created[0].title+'” como estrutura local, sem afirmar pesquisa, e abri pra você. 🌙'):L.done(created[0].title));
    if(!rd.ok)say(L.offline);
    else if(rd.references.length)say((intent.lang==='en'?'Sources used: ':intent.lang==='es'?'Fuentes usadas: ':'Fontes usadas: ')+rd.references.map(function(r){return r.title}).join(' · '));
    doneMsg+=' Toque em “Salvar rascunho” para guardar — ainda não está salvo.';converseDone(name?(name+', '+doneMsg.charAt(0).toLowerCase()+doneMsg.slice(1)):doneMsg,intent.lang);
    return finish(created.length===1?created[0]:created);
  }).catch(fail);
}
function init(){
  if(typeof document==='undefined')return;
  /* substitui os handlers antigos sem duplicar mensagens */
  var form=document.querySelector('#luniaForm');
  if(form&&!form.dataset.luniaAi){
    var clone=form.cloneNode(true);clone.dataset.luniaAi='1';form.replaceWith(clone);
    clone.addEventListener('submit',function(e){
      e.preventDefault();
      var input=clone.querySelector('#luniaInput')||document.querySelector('#luniaInput');
      var q=input?input.value.trim():'';
      if(!q){say(S(currentLang()).need);if(input)input.focus();return}
      say(q,'user');if(input)input.value='';
      handlePrompt(q);
    });
  }
  global.generateFromAI=function(){
    var input=document.querySelector('#aiPrompt');
    var q=input?input.value.trim():'';
    if(!q){say(S(currentLang()).need);if(input)input.focus();return}
    say(q,'user');if(input)input.value='';
    handlePrompt(q);
  };
  global.luniaCreate=function(prompt){return handlePrompt(prompt)};
  global.renderSuggestions=renderContextualSuggestions;
  var log=document.querySelector('#luniaLog');
  injectQuickStyles();
  /* Amanda: sem card de saudação na home; a saudação fica só no chat. */
  if(log&&!log.children.length)say(greetingText(currentLang()),'lunia',{home:false});
  renderContextualSuggestions();
  document.addEventListener('change',function(e){if(e.target&&e.target.id==='langSelect')setTimeout(renderContextualSuggestions,0)});
}
var api={version:VERSION,parseIntent:parseIntent,searchQueries:searchQueries,research:research,commonsImages:commonsImages,wikiSearch:wikiSearch,
  buildDocument:buildDocument,buildSlides:buildSlides,buildSheet:buildSheet,buildSuiteData:buildSuiteData,contentFor:contentFor,
  correctText:correctText,formalizeText:formalizeText,summarizeText:summarizeText,translateText:translateText,
  applyEditToProject:applyEditToProject,learn:learn,loadPrefs:loadPrefs,preferredFormat:preferredFormat,
  contextualSuggestions:contextualSuggestions,handlePrompt:handlePrompt,init:init,_parseExtract:parseExtract,_bestSections:bestSections,
  classifyPrompt:classifyPrompt,isHonestRequest:isHonestRequest,honestAdvice:honestAdvice,honestIdea:honestIdea,askClarify:askClarify,answerHelp:answerHelp,openArea:openArea,sayRich:sayRich,
  userName:userName,greetingText:greetingText,applyRename:applyRename,applyAddPart:applyAddPart,fixTypos:fixTypos,
  shortTitle:shortTitle,parseTeacherCommand:parseTeacherCommand,buildTeacherDocument:buildTeacherDocument,teacherTitle:teacherTitle,TEACHER_COMMANDS:TEACHER_COMMANDS,isGradesSheet:isGradesSheet,detectPromptLang:detectPromptLang};
global.LuniaAI=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document!=='undefined'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}
})(typeof window!=='undefined'?window:globalThis);
