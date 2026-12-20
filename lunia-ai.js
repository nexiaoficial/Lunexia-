/* Lunia IA — motor local de intenção, pesquisa pública e geração completa.
   Sem servidor e sem chave: Wikipedia/Wikimedia Commons (CORS) + geração local.
   Não é uma IA generativa de nuvem; quando a pesquisa falha, avisa e não inventa fontes. */
(function(global){
'use strict';
var VERSION='2.0.0';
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
var FORMAT_PATTERNS=[
 ['video',/\b(video|vídeo|reels|animacao|animação|animacion|clip)\b/],
 ['photo',/\b(foto|photo|imagem|imagen|picture|fotografia)\b/],
 ['design',/\b(design|arte|capa|cover|portada|post|flyer|banner|cartaz|poster)\b/],
 ['form',/\b(formulario|formulário|form|inscricao|inscrição|registro|registration|pesquisa de opiniao|encuesta|survey|questionario|questionário)\b/],
 ['tasks',/\b(tarefas?|tasks?|tareas?|planejador|planner|checklist|to ?do|lista de tarefas)\b/],
 ['notes',/\b(notas?|notes?|anotacoes|anotações|anotaciones|ideias|ideas)\b/],
 ['email',/\b(e-?mail|correo|carta eletronica|mensagem para|mensaje para)\b/],
 ['database',/\b(banco de dados|database|base de datos|cadastro de|clientes|customers|registros|records)\b/],
 ['sheet',/\b(planilha|spreadsheet|excel|hoja de calculo|orcamento|orçamento|budget|presupuesto|tabela de dados|gastos|controle financeiro)\b/],
 ['slides',/\b(apresentacao|apresentação|slides?|presentation|pitch|powerpoint|diapositivas?|seminario|seminário)\b/],
 ['doc',/\b(documento|document|word|texto|redacao|redação|artigo|relatorio|relatório|trabalho|ensaio|curriculo|currículo|resumo sobre|documento sobre)\b/]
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
  var n=norm(q),found=[];
  FORMAT_PATTERNS.forEach(function(pair){if(pair[1].test(n))found.push(pair[0])});
  /* "documento e apresentação" = composto; mas "apresentação sobre documento" não */
  if(found.length>1&&!/\b(e|and|y|mais|tambem|também|plus)\b/.test(n))found=[found[0]];
  return uniq(found);
}
function detectEdit(q){
  var n=norm(q);
  var create=/\b(crie|criar|faca|faça|monte|gere|gerar|create|make|build|crea|haz|genera|quero um|quero uma|preciso de um|preciso de uma)\b/.test(n);
  for(var i=0;i<EDIT_PATTERNS.length;i++){if(EDIT_PATTERNS[i][1].test(n)&&!(create&&EDIT_PATTERNS[i][0]==='summarize'&&/\b(documento|texto)\b/.test(n)))return EDIT_PATTERNS[i][0]}
  return null;
}
var ALIASES=[
 [/vangogh|van gogh/g,'Vincent van Gogh'],
 [/ceu estrelado|noite estrelada|starry night|noche estrellada/g,'A Noite Estrelada'],
 [/mona ?lisa/g,'Mona Lisa'],[/leonardo da ?vinci/g,'Leonardo da Vinci']
];
function cleanTopic(q){
  var s=String(q||'').trim();
  s=s.replace(/^(lunia[,!]?\s*)?(por favor[,!]?\s*)?(voce pode|você pode|pode|please|puedes)?\s*/i,'');
  s=s.replace(/^(quero|preciso de|gostaria de|me faca|me faça|i want|i need|quiero|necesito)\s+/i,'');
  s=s.replace(/^(crie|criar|faca|faça|monte|gere|gerar|elabore|escreva|create|make|build|write|crea|haz|genera|escribe)\s+(para mim\s+)?(um|uma|a|an|un|una|o|la|el)?\s*/i,'');
  s=s.replace(/^(um|uma|a|an|un|una|o|la|el)\s+/i,'');
  s=s.replace(/^(documento|planilha|apresentacao|apresentação|slides?|document|spreadsheet|presentation|hoja de calculo|presentacion|presentación|video|vídeo|foto|photo|imagem|design|formulario|formulário|form|tarefas?|notas?|e-?mail|banco de dados|database|texto|artigo|relatorio|relatório|trabalho)\s+(completo|completa|complete|profissional)?\s*(sobre|de|about|sobre|para|for)?\s*/i,'');
  s=s.replace(/\b(com fotos?|com imagens|com tudo|with photos?|with images|con fotos|con imagenes|bem completo|completo|completa)\b/gi,'');
  s=s.replace(/\b(para a faculdade|para faculdade|para a escola|para escola|for college|for school|para la universidad|para la escuela|para criancas|para crianças|for kids|para ninos|para niños)\b/gi,'');
  s=s.replace(/\b(em formato abnt|nas normas da abnt|abnt|formal|profissional|curto|curta|longo|longa|detalhado|detalhada)\b/gi,'');
  s=s.replace(/\s+/g,' ').replace(/^[,.\-–—:; ]+|[,.\-–—:; ]+$/g,'');
  return cap(s)||cap(String(q||'').trim());
}
function parseIntent(prompt,langOverride){
  var q=String(prompt||'').trim(),n=norm(q),lang=langOverride||currentLang();
  var edit=detectEdit(q);
  var formats=detectFormats(q);
  var audience=/faculdade|universidade|college|university|universidad/.test(n)?'university':/escola|school|escuela|crianca|criança|kids|ninos|niños/.test(n)?'school':/empresa|negocio|negócio|business|startup|cliente/.test(n)?'business':'general';
  var tone=/formal|academico|acadêmico|abnt/.test(n)?'formal':/divertido|engracado|engraçado|fun|divertido/.test(n)?'fun':/profissional|professional|profesional/.test(n)?'professional':'clear';
  var size=/curto|curta|breve|short|breve|resumid/.test(n)?'short':/longo|longa|detalhado|detalhada|completo|completa|aprofundado|long|detailed|complete/.test(n)?'long':'medium';
  var wantsImages=/foto|imagem|photo|image|imagen|com tudo/.test(n)||true;
  var topic=cleanTopic(q);
  return {prompt:q,lang:lang,edit:edit,formats:formats.length?formats:['doc'],format:formats[0]||'doc',topic:topic,title:topic.slice(0,90),audience:audience,tone:tone,size:size,abnt:/abnt/.test(n),wantsImages:wantsImages,compound:formats.length>1};
}
function searchQueries(topic){
  var t=topic,qs=[t];
  ALIASES.forEach(function(pair){if(pair[0].test(norm(t)))qs.push(pair[1])});
  t.split(/\s+(?:e|and|y)\s+/i).forEach(function(part){part=part.trim();if(part.length>2)qs.push(part)});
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
  return f(url,ctrl?{signal:ctrl.signal}:undefined).then(function(r){
    if(timer)clearTimeout(timer);
    if(!r.ok)throw new Error('HTTP '+r.status);
    return r.json();
  }).catch(function(e){if(timer)clearTimeout(timer);throw e});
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
      return {title:p.title,url:p.fullurl||('https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_'))),
        extract:p.extract,sections:parseExtract(p.extract),
        image:p.thumbnail?{src:p.thumbnail.source,caption:p.title,credit:'Wikimedia / Wikipedia',page:p.fullurl}:null,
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
      out.push({src:ii.thumburl||ii.url,caption:title,credit:[artist,license].filter(Boolean).join(' · ')||'Wikimedia Commons',page:ii.descriptionurl||''});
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
  var toks=topicTokens(topic),n=norm(text),nt=norm(title||''),score=0;
  toks.forEach(function(t){
    if(nt.indexOf(t)>=0)score+=6;
    var count=n.split(t).length-1;score+=Math.min(count,8);
  });
  return score;
}

function research(topic,lang,fetchImpl,onProgress){
  var queries=searchQueries(topic);
  var jobs=queries.map(function(q){return wikiSearch(q,lang,fetchImpl).catch(function(){return[]})});
  /* se o idioma local não achar, tenta inglês como reserva */
  return Promise.all(jobs).then(function(groups){
    var pages=[];groups.forEach(function(g){g.forEach(function(p){if(!pages.some(function(x){return x.url===p.url}))pages.push(p)})});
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
        .sort(function(a,b){return b._score-a._score}).filter(function(p,idx,arr){return p._score>=Math.max(10,(arr[0]?arr[0]._score:0)*0.45)});
      images=images.map(function(im){im._score=relevanceScore((im.caption||'')+' '+(im.page||''),topic,im.caption);return im})
        .filter(function(im){return im._score>=3}).sort(function(a,b){return b._score-a._score});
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
function buildDocument(intent,researchData){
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
  if(isBudget||money.length>=2){
    set('A1',L.item,head);set('B1',L.category,head);set('C1',L.quantity,head);set('D1',L.price,head);set('E1',L.total,head);set('F1',L.notes,head);
    var rows=money.length?money:[{name:intent.topic,value:0},{name:lang==='en'?'Transport':lang==='es'?'Transporte':'Transporte',value:0},{name:lang==='en'?'Food':lang==='es'?'Alimentación':'Alimentação',value:0}];
    rows.forEach(function(it,i){var r=i+2;set('A'+r,it.name);set('B'+r,intent.topic.slice(0,30));set('C'+r,1);set('D'+r,it.value,{format:'currency'});set('E'+r,'=C'+r+'*D'+r,{format:'currency'})});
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
  var tab={name:lang==='en'?'Sheet1':lang==='es'?'Hoja1':'Planilha1',data:data,styles:styles,colWidths:{A:28,B:52,C:30,D:16,E:16,F:28},rowHeights:{},merges:[],freeze:{r:1,c:0},hiddenRows:[],charts:[]};
  return {sheet:{rows:100,cols:26,data:data},workbook:{sheets:[tab],active:0}};
}
function buildSuiteData(intent,researchData){
  var lang=intent.lang,L=S(lang),secs=bestSections(researchData,'medium');
  var intro=introParagraph(intent,researchData);
  switch(intent.format){
    case 'notes':return{body:intent.title+'\n\n'+intro+'\n\n'+secs.map(function(s){return '## '+s.heading+'\n'+s.paras.join('\n')}).join('\n\n')+(researchData.references.length?'\n\n'+L.refs+':\n'+researchData.references.map(function(r){return '- '+r.title+' — '+r.url}).join('\n'):''),tags:intent.topic,color:'#7c6cff',pinned:true};
    case 'tasks':{
      var steps=secs.length?secs.map(function(s){return (lang==='en'?'Study: ':lang==='es'?'Estudiar: ':'Estudar: ')+s.heading}):[intent.topic];
      steps.push(lang==='en'?'Review and deliver':lang==='es'?'Revisar y entregar':'Revisar e entregar');
      return{items:steps.map(function(text,i){return{id:uid(),text:text,done:false,priority:i===0?'high':'normal',due:''}})};
    }
    case 'form':return{description:intro.slice(0,300),fields:[
      {id:uid(),label:lang==='en'?'Name':lang==='es'?'Nombre':'Nome',type:'text',required:true,options:''},
      {id:uid(),label:'E-mail',type:'email',required:true,options:''},
      {id:uid(),label:(lang==='en'?'What do you know about ':lang==='es'?'¿Qué sabes sobre ':'O que você sabe sobre ')+intent.topic+'?',type:'long',required:false,options:''},
      {id:uid(),label:lang==='en'?'Interest level':lang==='es'?'Nivel de interés':'Nível de interesse',type:'select',required:false,options:lang==='en'?'Low, Medium, High':lang==='es'?'Bajo, Medio, Alto':'Baixo, Médio, Alto'}],responses:[]};
    case 'email':return{to:'',subject:intent.title,body:(lang==='en'?'Hello,\n\n':lang==='es'?'Hola,\n\n':'Olá,\n\n')+intro+'\n\n'+secs.slice(0,3).map(function(s){return s.heading+': '+sentences(s.paras.join(' '),1).join(' ')}).join('\n')+'\n\n'+conclusionParagraph(intent,researchData)+'\n\n'+(lang==='en'?'Best regards,':lang==='es'?'Saludos,':'Atenciosamente,')+'\nLunexia 🌙',template:'blank'};
    case 'database':return{columns:[L.aspect,L.details,L.source],rows:(secs.length?secs.map(function(s){return[s.heading,sentences(s.paras.join(' '),1).join(' ').slice(0,220),s.page||'']}):[[intent.topic,intro.slice(0,220),'']]),query:''};
    case 'video':{
      var scenes=[{id:uid(),headline:intent.title,text:sentences(intro,1).join(' ').slice(0,140),bg:'#312e81',bg2:'#a855f7',duration:4}];
      secs.slice(0,5).forEach(function(s){scenes.push({id:uid(),headline:s.heading,text:sentences(s.paras.join(' '),1).join(' ').slice(0,140),bg:'#0f172a',bg2:'#2563eb',duration:4})});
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
  if(intent.format==='doc')return{docHtml:buildDocument(intent,researchData),docSettings:{preset:intent.abnt?'abnt':'padrao'}};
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
  var source=targetLang==='en'?'pt':targetLang==='es'?'pt':'en';
  var chunks=[],plain=stripHtml(text);
  for(var i=0;i<plain.length;i+=420)chunks.push(plain.slice(i,i+420));
  return Promise.all(chunks.map(function(c){
    var url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(c)+'&langpair='+source+'|'+targetLang;
    return fetchJson(url,fetchImpl,9000).then(function(d){return d&&d.responseData&&d.responseData.translatedText||c});
  })).then(function(parts){return parts.join(' ')});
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

/* ---------- integração com a interface ---------- */
function getActive(){try{return typeof active==='function'?active():null}catch(e){return null}}
function say(text,who){
  try{if(typeof luniaSay==='function'){luniaSay(text,who||'lunia');return}}catch(e){}
  var log=document.querySelector('#luniaLog');if(!log)return;
  var d=document.createElement('div');d.className='msg '+(who||'lunia');d.textContent=text;log.appendChild(d);log.scrollTop=1e9;
}
function progressEl(text){
  var log=document.querySelector('#luniaLog');if(!log)return{update:function(){},done:function(){}};
  var d=document.createElement('div');d.className='msg lunia lunia-progress';d.setAttribute('role','status');
  d.innerHTML='<span class="lunia-orb" aria-hidden="true">🌙</span><span class="lunia-progress-text"></span><span class="lunia-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
  d.querySelector('.lunia-progress-text').textContent=text;log.appendChild(d);log.scrollTop=1e9;
  return{update:function(t){d.querySelector('.lunia-progress-text').textContent=t;log.scrollTop=1e9},done:function(){d.remove()}};
}
function openProjectView(p){
  try{
    if(typeof showView==='function')showView(p.type==='doc'?'docs':p.type==='sheet'?'sheets':p.type==='slides'?'slides':'studio');
    if(global.LunexiaSuite&&global.LunexiaSuite.renderStudio&&!['doc','sheet','slides'].includes(p.type))global.LunexiaSuite.renderStudio();
    if(typeof renderAll==='function')renderAll();
  }catch(e){}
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
  if(prefs.topics&&prefs.topics[0])base.unshift((lang==='en'?'Create another project about ':lang==='es'?'Crea otro proyecto sobre ':'Crie outro projeto sobre ')+prefs.topics[0]);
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
  busy=true;
  learn(intent);
  var prog=progressEl(intent.edit?L.editing:L.searching);
  var finish=function(v){prog.done();busy=false;renderContextualSuggestions();return v};
  var fail=function(e){prog.done();busy=false;say(L.offline);return null};

  if(intent.edit){
    var p=getActive();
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
          say(L.editDone(L.summarized==='resumo'?'tradução':'translation'));
          return finish(p);
        }).catch(function(){say(L.translateFail);return finish(p)});
      }
      applyEditToProject(p,intent.edit,intent,rd);
      try{persist()}catch(e){}openProjectView(p);
      var label={expand:L.expandedA,summarize:L.summarized,formal:L.formal,correct:L.corrected,addImage:L.imageAdded,addTable:L.tableAdded,addChart:L.chartAdded}[intent.edit]||intent.edit;
      say(L.editDone(label));
      if(needResearch&&!rd.ok)say(L.offline);
      return finish(p);
    }).catch(fail);
  }

  return research(intent.topic,intent.lang,opts.fetch,function(){prog.update(L.images)}).then(function(rd){
    prog.update(L.building);
    var created=createFromIntent(intent,rd);
    if(!created.length)throw new Error('create failed');
    say(L.done(created[0].title));
    if(!rd.ok)say(L.offline);
    else if(rd.references.length)say((intent.lang==='en'?'Sources used: ':intent.lang==='es'?'Fuentes usadas: ':'Fontes usadas: ')+rd.references.map(function(r){return r.title}).join(' · '));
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
      if(!q)return;
      say(q,'user');if(input)input.value='';
      handlePrompt(q);
    });
  }
  global.generateFromAI=function(){
    var input=document.querySelector('#aiPrompt');
    var q=input?input.value.trim():'';
    if(!q){if(typeof toggleLunia==='function')toggleLunia(true);say(S(currentLang()).need);return}
    if(typeof toggleLunia==='function')toggleLunia(true);
    say(q,'user');if(input)input.value='';
    handlePrompt(q);
  };
  global.luniaCreate=function(prompt){return handlePrompt(prompt)};
  global.renderSuggestions=renderContextualSuggestions;
  var log=document.querySelector('#luniaLog');
  if(log&&!log.children.length)say(S(currentLang()).hello);
  renderContextualSuggestions();
  document.addEventListener('change',function(e){if(e.target&&e.target.id==='langSelect')setTimeout(renderContextualSuggestions,0)});
}
var api={version:VERSION,parseIntent:parseIntent,searchQueries:searchQueries,research:research,commonsImages:commonsImages,wikiSearch:wikiSearch,
  buildDocument:buildDocument,buildSlides:buildSlides,buildSheet:buildSheet,buildSuiteData:buildSuiteData,contentFor:contentFor,
  correctText:correctText,formalizeText:formalizeText,summarizeText:summarizeText,translateText:translateText,
  applyEditToProject:applyEditToProject,learn:learn,loadPrefs:loadPrefs,preferredFormat:preferredFormat,
  contextualSuggestions:contextualSuggestions,handlePrompt:handlePrompt,init:init,_parseExtract:parseExtract,_bestSections:bestSections};
global.LuniaAI=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document!=='undefined'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}
})(typeof window!=='undefined'?window:globalThis);
