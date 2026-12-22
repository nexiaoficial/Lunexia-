'use strict';
/* Botão flutuante "Perguntar à Lunia": tela limpa estilo assistente (pedido da Amanda,
   referência de layout das fotos): saudação central, categorias com ícones originais,
   campo "Como posso ajudar?" embaixo e histórico lateral — identidade/paleta Lunexia.
   Chat limpo por padrão;
   tipos de atendimento/ajuda/SAC só atrás do botão ⋯ (três bolinhas).
   Suporte completo:
   tipo de atendimento -> Dúvida rápida (respostas rápidas), Erro/problema,
   Melhoria/sugestão, Reclamação e Elogio (SAC com tipo já escolhido),
   Falar com suporte/SAC (formulário dentro do painel), Central de Ajuda
   e Criar com a Lunia (comandos). Também retém o texto digitado na home
   e no chat após recarregar a página. */
(function(){
if(window.LunexiaFloatingSupport)return;
var T={
 pt:{hello:'Olá! 🌙 Como posso te ajudar?',choose:'Escolha o tipo de atendimento:',
  doubt:'❓ Dúvida rápida',error:'🐞 Erro / problema',improvement:'💡 Melhoria / sugestão',
  complaint:'😕 Reclamação',praise:'💜 Elogio',sac:'✉️ Falar com suporte / SAC',
  create:'✨ Criar com a Lunia',help:'📚 Central de Ajuda',back:'← Voltar ao chat',options:'Opções de atendimento',
  doubtSub:'Toque numa pergunta e a resposta aparece na hora:',greet:'Olá! Eu sou a Lunia 🌙',greetSub:'Descreva sua ideia ou escolha uma das opções abaixo. Eu crio com você.',ph:'Como posso ajudar?',newChat:'Novo chat',today:'Hoje',hist:'Histórico de conversas',histEmpty:'Suas conversas vão aparecer aqui.',attach:'Anexar arquivo',menuHist:'Abrir histórico',delConv:'Excluir conversa',cats:[['slides','Apresentações','Crie uma apresentação sobre '],['doc','Documentos','Crie um documento sobre '],['sheet','Planilhas','Crie uma planilha de '],['design','Design','Crie um design de '],['video','Vídeos','Crie um vídeo sobre '],['photo','Fotos','Crie uma foto de '],['notes','Notas','Crie uma nota sobre '],['tasks','Tarefas','Crie uma lista de tarefas para ']]},
 en:{hello:'Hi! 🌙 How can I help?',choose:'Choose the type of help:',
  doubt:'❓ Quick question',error:'🐞 Error / problem',improvement:'💡 Improvement / suggestion',
  complaint:'😕 Complaint',praise:'💜 Praise',sac:'✉️ Talk to support',
  create:'✨ Create with Lunia',help:'📚 Help Center',back:'← Back to chat',options:'Help options',
  doubtSub:'Tap a question and the answer appears right away:',greet:"Hi! I'm Lunia 🌙",greetSub:'Describe your idea or choose one of the options below. I create with you.',ph:'How can I help?',newChat:'New chat',today:'Today',hist:'Conversation history',histEmpty:'Your conversations will appear here.',attach:'Attach file',menuHist:'Open history',delConv:'Delete conversation',cats:[['slides','Presentations','Create a presentation about '],['doc','Documents','Create a document about '],['sheet','Spreadsheets','Create a spreadsheet of '],['design','Design','Create a design of '],['video','Videos','Create a video about '],['photo','Photos','Create a photo of '],['notes','Notes','Create a note about '],['tasks','Tasks','Create a task list for ']]},
 es:{hello:'¡Hola! 🌙 ¿Cómo puedo ayudarte?',choose:'Elige el tipo de atención:',
  doubt:'❓ Duda rápida',error:'🐞 Error / problema',improvement:'💡 Mejora / sugerencia',
  complaint:'😕 Reclamo',praise:'💜 Elogio',sac:'✉️ Hablar con soporte / SAC',
  create:'✨ Crear con Lunia',help:'📚 Centro de Ayuda',back:'← Volver al chat',options:'Opciones de atención',
  doubtSub:'Toca una pregunta y la respuesta aparece al instante:',greet:'¡Hola! Soy Lunia 🌙',greetSub:'Describe tu idea o elige una de las opciones de abajo. Creo contigo.',ph:'¿Cómo puedo ayudar?',newChat:'Nuevo chat',today:'Hoy',hist:'Historial de conversaciones',histEmpty:'Tus conversaciones aparecerán aquí.',attach:'Adjuntar archivo',menuHist:'Abrir historial',delConv:'Eliminar conversación',cats:[['slides','Presentaciones','Crea una presentación sobre '],['doc','Documentos','Crea un documento sobre '],['sheet','Hojas de cálculo','Crea una hoja de cálculo de '],['design','Diseño','Crea un diseño de '],['video','Videos','Crea un video sobre '],['photo','Fotos','Crea una foto de '],['notes','Notas','Crea una nota sobre '],['tasks','Tareas','Crea una lista de tareas para ']]}
};
function lang(){try{var l=(typeof window.lang!=='undefined'&&window.lang)||document.documentElement.lang||'pt';
 return String(l).slice(0,2)==='en'?'en':String(l).slice(0,2)==='es'?'es':'pt';}catch(e){return 'pt';}}
function t(){return T[lang()];}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function tri(arr){return arr[lang()==='en'?1:lang()==='es'?2:0]||arr[0];}

var panel,menu,pane,dots,current='create';
function commandEls(){
 return ['#luniaLog','#luniaForm'].map(function(s){
  return panel.querySelector(s);}).filter(Boolean);
}

/* ---------- tela limpa: saudação, categorias, histórico lateral ---------- */
var hero,cats,side,histList,currentConv=null,saveTimer=null;
var CONV_KEY='lunexia.lunia.conversations.v1';
function convKey(){
 var u=window.LUNEXIA_USER||{};
 return CONV_KEY+'.'+String(u.id||u.email||'guest').slice(0,120);
}
function normalizeConvs(a){
 if(!Array.isArray(a))return[];
 return a.filter(function(c){return c&&typeof c==='object'}).slice(0,30).map(function(c){
  return {id:String(c.id||'').slice(0,80),title:String(c.title||'').slice(0,120),
   ts:Number(c.ts)||0,
   msgs:(Array.isArray(c.msgs)?c.msgs:[]).slice(0,200).map(function(m){
    return {who:m&&m.who==='user'?'user':'lunia',text:String(m&&m.text||'').slice(0,20000)};})};});
}
function loadConvs(){
 try{
  var key=convKey(),raw=localStorage.getItem(key);
  if(raw==null){
   /* Migra o histórico antigo global para a conta atual, uma vez. */
   var legacy=localStorage.getItem(CONV_KEY);
   if(legacy!=null){
    localStorage.setItem(key,legacy);
    localStorage.removeItem(CONV_KEY);
    raw=legacy;
   }
  }
  return normalizeConvs(JSON.parse(raw||'[]'));
 }catch(e){return[];}
}
function saveConvs(a){try{localStorage.setItem(convKey(),JSON.stringify(normalizeConvs(a)));}catch(e){}}
function syncEmpty(){
 if(!panel)return;
 var log=panel.querySelector('#luniaLog');
 var hasUser=!!(log&&log.querySelector('.msg.user'));
 panel.classList.toggle('lx-empty',!hasUser);
}
function renderHistory(){
 if(!histList)return;
 var convs=loadConvs(),L=t();
 if(!convs.length){histList.innerHTML='<p class="lx-hist-empty">'+esc(L.histEmpty)+'</p>';return;}
 histList.innerHTML=convs.map(function(c){
  return '<div class="lx-hist-item'+(c.id===currentConv?' active':'')+'">'+
   '<button type="button" class="lx-hist-open" data-lx-conv="'+esc(c.id)+'">'+esc(c.title||L.newChat)+'</button>'+
   '<button type="button" class="lx-hist-del" data-lx-del-conv="'+esc(c.id)+'" aria-label="'+esc(L.delConv)+'">×</button></div>';
 }).join('');
 histList.querySelectorAll('[data-lx-conv]').forEach(function(b){
  b.addEventListener('click',function(){openConv(b.getAttribute('data-lx-conv'));});});
 histList.querySelectorAll('[data-lx-del-conv]').forEach(function(b){
  b.addEventListener('click',function(){
   var id=b.getAttribute('data-lx-del-conv');
   saveConvs(loadConvs().filter(function(c){return c.id!==id;}));
   if(currentConv===id)newChat();else renderHistory();
  });});
}
function persistConv(){
 if(!currentConv||!panel)return;
 var log=panel.querySelector('#luniaLog');if(!log)return;
 var msgs=[].map.call(log.querySelectorAll('.msg'),function(m){
  return {who:m.classList.contains('user')?'user':'lunia',text:m.textContent};});
 var convs=loadConvs(),c=convs.find(function(x){return x.id===currentConv;});
 if(!c)return;
 c.msgs=msgs;c.ts=Date.now();
 convs.sort(function(a,b){return (b.ts||0)-(a.ts||0);});
 saveConvs(convs);renderHistory();
}
function schedulePersist(){clearTimeout(saveTimer);saveTimer=setTimeout(persistConv,450);}
function openConv(id){
 var c=loadConvs().find(function(x){return x.id===id;});if(!c)return;
 currentConv=id;
 var log=panel.querySelector('#luniaLog');
 log.innerHTML='';
 (c.msgs||[]).forEach(function(m){
  var d=document.createElement('div');d.className='msg '+(m.who==='user'?'user':'lunia');
  d.textContent=m.text;log.appendChild(d);});
 panel.classList.remove('lx-side-open');panel.classList.remove('lx-compact');
 show('create');syncEmpty();renderHistory();
 log.scrollTop=1e9;
}
function newChat(){
 currentConv=null;
 var log=panel.querySelector('#luniaLog');if(log)log.innerHTML='';
 var input=panel.querySelector('#luniaInput');
 if(input){input.value='';try{localStorage.removeItem('lunexia.lunia.prompt');}catch(e){}}
 panel.classList.remove('lx-side-open');panel.classList.remove('lx-compact');
 show('create');syncEmpty();renderHistory();
 if(input)setTimeout(function(){input.focus();},60);
}
function buildCats(){
 if(!cats)return;
 cats.innerHTML=t().cats.map(function(c){
  var icon=(window.LunexiaIcons&&window.LunexiaIcons.svg)?window.LunexiaIcons.svg(c[0]):'🌙';
  return '<button type="button" class="lx-cat" data-lx-cat="'+esc(c[0])+'" data-lx-prompt="'+esc(c[2])+'">'+
   '<span class="lx-cat-icon" aria-hidden="true">'+icon+'</span><span>'+esc(c[1])+'</span></button>';
 }).join('');
 cats.querySelectorAll('[data-lx-cat]').forEach(function(b){
  b.addEventListener('click',function(){
   var input=panel.querySelector('#luniaInput');if(!input)return;
   input.value=b.getAttribute('data-lx-prompt');
   input.dispatchEvent(new Event('input',{bubbles:true}));
   input.focus();
   try{input.setSelectionRange(input.value.length,input.value.length);}catch(e){}
  });});
}
function refreshCoraTexts(){
 var L=t();
 if(hero)hero.innerHTML='<div class="lx-hero-moon" aria-hidden="true">🌙</div><h3>'+esc(L.greet)+'</h3><p>'+esc(L.greetSub)+'</p>';
 var input=panel&&panel.querySelector('#luniaInput');
 if(input){input.removeAttribute('data-i18n-ph');input.placeholder=L.ph;}
 var nc=panel&&panel.querySelector('[data-lx-new-chat]');if(nc)nc.innerHTML='<span aria-hidden="true">✎</span> '+esc(L.newChat);
 var td=panel&&panel.querySelector('[data-lx-today]');if(td)td.textContent=L.today;
 if(side)side.setAttribute('aria-label',L.hist);
 var at=panel&&panel.querySelector('[data-lx-attach]');if(at)at.setAttribute('aria-label',L.attach);
 var hm=panel&&panel.querySelector('[data-lx-hist-btn]');if(hm)hm.setAttribute('aria-label',L.menuHist);
 buildCats();renderHistory();
}

var pendingAttach=null;
function attachText(file,text,note){
 var clean=String(text||'').replace(/\u0000/g,'').trim();
 var excerpt=clean.slice(0,12000);
 pendingAttach={name:file.name,text:excerpt,note:note||''};
 return excerpt;
}
function xmlText(xml){
 try{var d=new DOMParser().parseFromString(xml,'text/xml');
  return Array.prototype.map.call(d.getElementsByTagName('*'),function(n){
   return /^(t|si|v)$/.test(n.localName)?n.textContent:'';}).filter(Boolean).join(' ');
 }catch(e){return String(xml).replace(/<[^>]+>/g,' ');}
}
async function unzipText(file,names){
 var buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer);
 var eocd=-1;for(var i=buf.length-22;i>=Math.max(0,buf.length-66000);i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break;}}
 if(eocd<0)throw new Error('zip');
 var count=dv.getUint16(eocd+10,true),off=dv.getUint32(eocd+16,true),out=[];
 if(count>2000||off>=buf.length)throw new Error('zip');
 var totalOut=0;
 for(var n=0;n<count;n++){
  if(off+46>buf.length||dv.getUint32(off,true)!==0x02014b50)break;
  var method=dv.getUint16(off+10,true),csize=dv.getUint32(off+20,true),
      usize=dv.getUint32(off+24,true),
      nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true),
      lho=dv.getUint32(off+42,true);
  if(nlen>1024||off+46+nlen>buf.length)throw new Error('zip');
  var name=new TextDecoder().decode(buf.slice(off+46,off+46+nlen));
  if(names.some(function(x){return name===x||name.indexOf(x)===0;})){
   if(out.length>=50||csize>8*1024*1024||usize>16*1024*1024)throw new Error('zip-big');
   if(lho+30>buf.length||dv.getUint32(lho,true)!==0x04034b50)throw new Error('zip');
   var lnlen=dv.getUint16(lho+26,true),lelen=dv.getUint16(lho+28,true),start=lho+30+lnlen+lelen;
   if(start<0||start+csize>buf.length)throw new Error('zip');
   var data=buf.slice(start,start+csize),bytes;
   if(method===0)bytes=data;
   else if(method===8&&window.DecompressionStream){
    var stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    bytes=new Uint8Array(await new Response(stream).arrayBuffer());
   } else continue;
   if(bytes.length>16*1024*1024)throw new Error('zip-big');
   totalOut+=bytes.length;
   if(totalOut>32*1024*1024)throw new Error('zip-big');
   out.push(xmlText(new TextDecoder().decode(bytes)));
  }
  off+=46+nlen+elen+clen;
 }
 return out.join('\n');
}
async function readAttachment(file){
 var name=String(file.name||'').toLowerCase(),type=file.type||'';
 if(file.size>8*1024*1024)throw new Error('big');
 if(type.indexOf('image/')===0&&!/^image\/(png|jpeg|webp|gif|bmp)$/.test(type))throw new Error('type');
 if(/^image\/(png|jpeg|webp|gif|bmp)$/.test(type)){
  var url=await new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){res(fr.result)};fr.onerror=rej;fr.readAsDataURL(file);});
  var dims=await new Promise(function(res){var im=new Image();im.onload=function(){res(im.naturalWidth+'×'+im.naturalHeight)};im.onerror=function(){res('')};im.src=url;});
  pendingAttach={name:String(file.name).slice(0,200),text:'[Imagem anexada: '+String(file.name).slice(0,200)+(dims?', '+dims+' px':'')+']',image:url};
  return pendingAttach;
 }
 var text='';
 if(/\.docx$/.test(name))text=await unzipText(file,['word/document.xml']);
 else if(/\.xlsx$/.test(name))text=await unzipText(file,['xl/sharedStrings.xml','xl/worksheets/']);
 else if(/\.pptx$/.test(name))text=await unzipText(file,['ppt/slides/']);
 else if(/\.pdf$/.test(name)||type==='application/pdf'){
  var pdfBuf=await file.arrayBuffer();
  var head=new Uint8Array(pdfBuf.slice(0,5));
  if(!(head[0]===0x25&&head[1]===0x50&&head[2]===0x44&&head[3]===0x46&&head[4]===0x2d))throw new Error('pdf');
  var raw=new TextDecoder('latin1').decode(pdfBuf),parts=[];
  raw.replace(/\((?:\\.|[^\\)]){2,}\)\s*Tj/g,function(m){parts.push(m.slice(1,m.lastIndexOf(')')).replace(/\\([()\\])/g,'$1'));return m;});
  text=parts.join(' ');
  if(!text.trim())text='[PDF anexado: '+file.name+'. Não consegui extrair texto legível deste PDF no navegador.]';
 }
 else if(type.indexOf('text/')===0||/\.(txt|md|csv|tsv|json|xml|html?|css|js|log)$/.test(name))text=await file.slice(0,256*1024).text();
 else text='[Arquivo anexado: '+file.name+' ('+(type||'tipo desconhecido')+', '+Math.max(1,Math.round(file.size/1024))+' KB). Formato sem leitura de texto no navegador.]';
 attachText(file,text);
 return pendingAttach;
}
function showAttachChip(form,input){
 var old=form.parentElement.querySelector('.lx-attach-chip');if(old)old.remove();
 if(!pendingAttach)return;
 var chip=document.createElement('div');chip.className='lx-attach-chip';chip.setAttribute('role','status');
 chip.innerHTML=(pendingAttach.image?'<img alt="" src="'+esc(pendingAttach.image)+'">':'<span aria-hidden="true">📎</span>')+
  '<span class="lx-attach-name"></span><button type="button" aria-label="Remover anexo">×</button>';
 chip.querySelector('.lx-attach-name').textContent=pendingAttach.name+' · lido pela Lunia';
 chip.querySelector('button').addEventListener('click',function(){pendingAttach=null;chip.remove();input.focus();});
 form.parentElement.insertBefore(chip,form);
}

function buildCora(){
 if(!panel||panel.querySelector('.lx-lunia-main'))return;
 panel.classList.add('lx-cora');
 var head=panel.querySelector('.lunia-head');
 var log=panel.querySelector('#luniaLog'),form=panel.querySelector('#luniaForm'),
     sug=panel.querySelector('#luniaSuggestions'),input=panel.querySelector('#luniaInput');
 var headImg=head&&head.querySelector('img');
 side=document.createElement('aside');side.className='lx-lunia-side';
 side.innerHTML='<div class="lx-side-brand">'+(headImg?'<img src="'+headImg.src+'" alt="">':'<span aria-hidden="true">🌙</span>')+
  '<div><strong>Lunia</strong><small>Lunexia</small></div></div>'+
  '<button type="button" class="lx-new-chat" data-lx-new-chat></button>'+
  '<p class="lx-side-label" data-lx-today></p><div class="lx-hist" data-lx-hist></div>';
 histList=side.querySelector('[data-lx-hist]');
 side.querySelector('[data-lx-new-chat]').addEventListener('click',newChat);
 var main=document.createElement('div');main.className='lx-lunia-main';
 panel.appendChild(side);panel.appendChild(main);
 if(head){
  var burger=document.createElement('button');burger.type='button';
  burger.className='icon-btn lx-hist-btn';burger.dataset.lxHistBtn='1';burger.textContent='☰';
  burger.addEventListener('click',function(){panel.classList.toggle('lx-side-open');});
  head.insertBefore(burger,head.firstChild);
  main.appendChild(head);
 }
 main.appendChild(menu);main.appendChild(pane);
 hero=document.createElement('div');hero.className='lx-lunia-hero';main.appendChild(hero);
 if(log)main.appendChild(log);
 if(sug)main.appendChild(sug);
 cats=document.createElement('nav');cats.className='lx-lunia-cats';
 cats.setAttribute('aria-label','Categorias');main.appendChild(cats);
 if(form){
  main.appendChild(form);
  if(input){
   input.rows=1;
   var attach=document.createElement('button');attach.type='button';
   attach.className='lx-attach';attach.dataset.lxAttach='1';attach.textContent='+';
   var file=document.createElement('input');file.type='file';file.hidden=true;
   file.accept='image/png,image/jpeg,image/webp,image/gif,image/bmp,.pdf,.docx,.xlsx,.pptx,.txt,.md,.csv,.tsv,.json,.xml,.html,.htm,.log';
   file.setAttribute('aria-hidden','true');file.tabIndex=-1;
   attach.addEventListener('click',function(){file.click();});
   file.addEventListener('change',async function(){
    var chosen=file.files&&file.files[0];file.value='';if(!chosen)return;
    attach.disabled=true;attach.textContent='…';
    try{await readAttachment(chosen);showAttachChip(form,input);}
    catch(e){if(window.LunexiaSecurity)window.LunexiaSecurity.log('file_rejected');pendingAttach={name:String(chosen.name).slice(0,200),text:'[Não consegui ler este arquivo neste navegador. Tente imagem PNG/JPG, PDF, Word, Excel, PowerPoint ou texto de até 8 MB.]'};showAttachChip(form,input);}
    attach.disabled=false;attach.textContent='+';input.focus();});
   form.insertBefore(attach,input);form.appendChild(file);
  }
  form.addEventListener('submit',function(ev){
   if(pendingAttach&&input){
    var ask=input.value.trim();
    if(/resum|analis|explic|o que (diz|tem)|leia|ler/i.test(ask)){
     var att=pendingAttach;pendingAttach=null;
     var chip0=form.parentElement.querySelector('.lx-attach-chip');if(chip0)chip0.remove();
     var log0=panel.querySelector('#luniaLog');
     if(log0){
      var u=document.createElement('div');u.className='msg user';u.textContent=ask+' 📎 '+att.name;log0.appendChild(u);
      var sentences=String(att.text||'').replace(/\s+/g,' ').match(/[^.!?]+[.!?]+/g)||[String(att.text||'').slice(0,600)];
      var a=document.createElement('div');a.className='msg lunia';
      a.textContent='Li o anexo "'+att.name+'" 🌙 Resumo do conteúdo: '+sentences.slice(0,4).join(' ').trim().slice(0,900);
      log0.appendChild(a);log0.scrollTop=1e9;
     }
     input.value='';syncEmpty();schedulePersist();
     if(ev){ev.preventDefault();ev.stopImmediatePropagation();ev.stopPropagation();}
     return;
    }
    input.value=(ask||'Analise o arquivo anexado.')+'\n\n[Conteúdo do anexo "'+pendingAttach.name+'" lido pela Lunia]\n'+pendingAttach.text;
    pendingAttach=null;var chip=form.parentElement.querySelector('.lx-attach-chip');if(chip)chip.remove();
   }
   var v=input?input.value.trim():'';
   if(v&&!currentConv){
    currentConv='c'+Date.now().toString(36);
    var convs=loadConvs();
    convs.unshift({id:currentConv,title:v.slice(0,48),ts:Date.now(),msgs:[]});
    saveConvs(convs);renderHistory();
   }
   setTimeout(function(){syncEmpty();schedulePersist();},80);
  },true);
 }
 if(log)new MutationObserver(function(){syncEmpty();schedulePersist();})
  .observe(log,{childList:true});
 refreshCoraTexts();syncEmpty();
}

function show(view,sacType){
 current=view;if(panel)panel.dataset.lxView=view;syncEmpty();
 var isCmd=view==='create';
 if(dots)dots.setAttribute('aria-expanded',view==='menu'?'true':'false');
 commandEls().forEach(function(el){el.style.display=isCmd?'':'none';});
 menu.hidden=view!=='menu';
 pane.hidden=isCmd||view==='menu';
 if(view==='menu'||isCmd){
  returnSac();
  if(isCmd){var input=panel.querySelector('#luniaInput');if(input)setTimeout(function(){input.focus();},60);}
  return;
 }
 pane.innerHTML='<button type="button" class="lx-lunia-tab" data-lx-back style="margin-bottom:12px">'+esc(t().back)+'</button><div data-lx-pane-body></div>';
 pane.querySelector('[data-lx-back]').addEventListener('click',function(){show('create');});
 var body=pane.querySelector('[data-lx-pane-body]');
 if(view==='doubt')renderQuick(body);
 else if(view==='help'){
  if(window.LunexiaHelp&&window.LunexiaHelp.renderInto)window.LunexiaHelp.renderInto(body);
 }
 else if(view==='sac')renderSac(body,sacType);
 pane.scrollTop=0;
}
function renderQuick(body){
 var quick=(window.LunexiaHelp&&window.LunexiaHelp.quick)||[];
 body.innerHTML='<p style="margin:0 0 10px">'+esc(t().doubtSub)+'</p>'+
  '<div class="lx-quick-chips">'+quick.map(function(q){
   return '<button type="button" class="lx-quick-chip" data-lx-q="'+esc(q.id)+'">'+esc(tri(q.q))+'</button>';
  }).join('')+'</div><div data-lx-answer></div>';
 body.querySelectorAll('[data-lx-q]').forEach(function(btn){
  btn.addEventListener('click',function(){
   var q=quick.find(function(x){return x.id===btn.getAttribute('data-lx-q');});
   if(!q)return;
   var ans=body.querySelector('[data-lx-answer]');
   ans.innerHTML='<div class="lx-lunia-quick-answer"><strong>'+esc(tri(q.q))+'</strong><br>'+esc(tri(q.a))+
    (q.action?'<br><button type="button" data-lx-action>'+esc(tri(q.action.label))+'</button>':'')+'</div>';
   var act=ans.querySelector('[data-lx-action]');
   if(act)act.addEventListener('click',function(){runAction(q.action);});
   ans.scrollIntoView({block:'nearest',behavior:'smooth'});
  });
 });
}
function runAction(action){
 if(!action)return;
 if(action.type==='article'){show('help');
  setTimeout(function(){if(window.LunexiaHelp)window.LunexiaHelp.openArticle(action.target);},80);}
 else if(action.type==='sac'){show('sac');}
 else if(action.type==='settings'){
  if(typeof window.toggleLunia==='function')window.toggleLunia(false);
  if(window.LunexiaSettings&&window.LunexiaSettings.open)window.LunexiaSettings.open(action.target);
  else if(typeof window.showView==='function')window.showView('settings');
 }
 else if(action.type==='view'){
  if(typeof window.toggleLunia==='function')window.toggleLunia(false);
  if(typeof window.showView==='function')window.showView(action.target);
 }
}
function renderSac(body,sacType){
 if(window.LunexiaSupport&&window.LunexiaSupport.render)window.LunexiaSupport.render();
 var section=document.querySelector('#lxSupport');
 if(!section){body.innerHTML='<p>✉️ lunexialunia@gmail.com</p>';return;}
 section.dataset.lxInPanel='1';
 body.appendChild(section);
 if(sacType){
  var sel=section.querySelector('[data-support-type]');
  if(sel){sel.value=sacType;sel.dispatchEvent(new Event('change',{bubbles:true}));}
  var subj=section.querySelector('[data-support-subject]');
  if(subj)setTimeout(function(){subj.focus();},80);
 }
}
function returnSac(){
 var section=panel&&panel.querySelector('#lxSupport');
 var settings=document.querySelector('#settings');
 if(section&&settings){delete section.dataset.lxInPanel;settings.appendChild(section);}
}
function buildMenu(){
 var L=t();
 menu.innerHTML='<button type="button" class="lx-lunia-tab" data-lx-to-chat style="margin-bottom:12px">'+esc(L.back)+'</button>'+
  '<p style="margin:2px 0 4px;font-weight:800">'+esc(L.hello)+'</p>'+
  '<p style="margin:0 0 12px;opacity:.85">'+esc(L.choose)+'</p>'+
  [['doubt',L.doubt],['error',L.error],['improvement',L.improvement],
   ['complaint',L.complaint],['praise',L.praise],['sac',L.sac],
   ['help',L.help],['create',L.create]].map(function(o){
   return '<button type="button" class="lx-lunia-tab" data-lx-attend="'+o[0]+'" '+
    'style="display:block;width:100%;text-align:left;margin:0 0 8px;min-height:52px">'+esc(o[1])+'</button>';
  }).join('');
 var toChat=menu.querySelector('[data-lx-to-chat]');
 if(toChat)toChat.addEventListener('click',function(){show('create');});
 menu.querySelectorAll('[data-lx-attend]').forEach(function(btn){
  btn.addEventListener('click',function(){
   var kind=btn.getAttribute('data-lx-attend');
   if(['error','improvement','complaint','praise'].indexOf(kind)>=0)show('sac',kind);
   else show(kind);
  });
 });
}
function install(){
 panel=document.querySelector('#luniaPanel');
 if(!panel||panel.querySelector('[data-lx-attend-menu]'))return !!panel;
 menu=document.createElement('div');menu.className='lx-lunia-pane';menu.dataset.lxAttendMenu='1';menu.hidden=true;
 pane=document.createElement('div');pane.className='lx-lunia-pane';pane.hidden=true;
 var head=panel.querySelector('.lunia-head');
 dots=document.createElement('button');dots.type='button';dots.className='icon-btn lx-lunia-dots';
 dots.textContent='⋯';dots.dataset.lxDots='1';
 dots.setAttribute('aria-label',t().options);dots.setAttribute('aria-haspopup','true');
 dots.setAttribute('aria-expanded','false');
 dots.addEventListener('click',function(){show(current==='menu'?'create':'menu');});
 if(head){var close=head.querySelector('.lunia-close');
  if(close)head.insertBefore(dots,close);else head.appendChild(dots);}
 if(head&&head.nextSibling){panel.insertBefore(menu,head.nextSibling);panel.insertBefore(pane,menu.nextSibling);}
 else{panel.appendChild(menu);panel.appendChild(pane);}
 buildMenu();
 buildCora();
 /* abrir a bolinha mostra somente o chat; opções só nas três bolinhas */
 var fab=document.querySelector('#luniaFab');
 if(fab)fab.addEventListener('click',function(){
  /* reabrir pela bolinha volta à tela limpa inteira, não ao cartão compacto */
  panel.classList.remove('lx-compact');
  setTimeout(function(){if(panel.classList.contains('show')){show('create');syncEmpty();}},30);});
 document.addEventListener('lunexia:langchange',function(){
  buildMenu();refreshCoraTexts();if(dots)dots.setAttribute('aria-label',t().options);});
 show('create');
 return true;
}

/* ---------- reter texto digitado após recarregar ---------- */
function retain(selector,key){
 var el=document.querySelector(selector);if(!el||el.dataset.lxRetain)return;
 el.dataset.lxRetain='1';
 try{var saved=localStorage.getItem(key);
  if(saved&&!el.value)el.value=saved;}catch(e){}
 el.addEventListener('input',function(){
  try{if(el.value)localStorage.setItem(key,el.value);
   else localStorage.removeItem(key);}catch(e){}
 });
 var form=el.closest('form');
 if(form)form.addEventListener('submit',function(){
  try{localStorage.removeItem(key);}catch(e){}});
}
function retainAll(){
 retain('#aiPrompt','lunexia.home.prompt');
 retain('#luniaInput','lunexia.lunia.prompt');
 var input=document.querySelector('#luniaInput');
 if(input&&!input.dataset.lxEnter){
  input.dataset.lxEnter='1';
  input.addEventListener('keydown',function(e){
   if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();
    var form=input.closest('form');if(form)form.requestSubmit();}
  });
 }
}
function init(){
 install();retainAll();
 var tries=0;var iv=setInterval(function(){
  tries++;var ok=install();retainAll();
  if((ok&&document.querySelector('#aiPrompt'))||tries>40)clearInterval(iv);
 },400);
 /* home é remontada: reter de novo quando o campo reaparecer */
 var pending=false;
 new MutationObserver(function(){
  if(pending)return;pending=true;
  setTimeout(function(){pending=false;retainAll();},600);
 }).observe(document.body,{childList:true,subtree:true});
}
window.LunexiaFloatingSupport={show:show,install:install};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
