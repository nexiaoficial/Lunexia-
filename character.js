/* Lunexia — personagem original da IA de cada pessoa.
   Criado no cadastro (opcional) e editável em Configurações/Lunia. */
(function(){
'use strict';
if(window.LunexiaCharacter)return;
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}
 l=String(l).slice(0,2);return ['pt','en','es'].includes(l)?l:'pt';}
function L(pt,en,es){return lang()==='en'?en:(lang()==='es'?es:pt);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function accountId(explicit){
 if(explicit)return explicit;
 var u=window.LUNEXIA_USER||{};return u.id||u.email||'guest';}
function key(id){return 'lunexia.aiCharacter.'+accountId(id);}
var DEFAULTS={name:'Lunia',style:'anime',skin:'#f2c29b',hairStyle:'curly',hairColor:'#24152f',
 eyeColor:'#6d28d9',glasses:'round',outfit:'blazer',outfitColor:'#4f46e5',
 accessory:'moon',background:'lunar',personality:'warm',phrase:'',useAvatar:true};
function read(id){try{return Object.assign({},DEFAULTS,JSON.parse(localStorage.getItem(key(id))||'{}'));}
 catch(e){return Object.assign({},DEFAULTS);}}
function save(data,id){try{localStorage.setItem(key(id),JSON.stringify(data));}catch(e){}
 window.LUNEXIA_AI_CHARACTER=data;
 document.dispatchEvent(new CustomEvent('lunexia:characterchange',{detail:data}));
 applyAvatar(data);}
function personalityLabel(v){
 return {warm:L('Acolhedora e animada','Warm and cheerful','Acogedora y animada'),
  professional:L('Profissional e direta','Professional and direct','Profesional y directa'),
  playful:L('Divertida e criativa','Playful and creative','Divertida y creativa'),
  calm:L('Calma e paciente','Calm and patient','Calma y paciente'),
  teacher:L('Professora passo a passo','Step-by-step teacher','Profesora paso a paso')}[v]||v;}
function svg(c){
 c=Object.assign({},DEFAULTS,c||{});
 var bg={lunar:['#0b1230','#312e81','#7c3aed'],aurora:['#062a3a','#0e7490','#7c3aed'],
  sunset:['#2b1055','#9333ea','#f59e0b'],light:['#dbeafe','#ede9fe','#fef3c7']}[c.background]||['#0b1230','#312e81','#7c3aed'];
 var eyeR=c.style==='anime'?17:(c.style==='manga'?15:(c.style==='minimal'?7:11));
 var outline=c.style==='minimal'?'none':'#1e1b4b';
 var strokeW=c.style==='manga'?5:3;
 var hair='';
 if(c.hairStyle==='curly')hair='<circle cx="118" cy="145" r="58" fill="'+c.hairColor+'"/><circle cx="282" cy="145" r="58" fill="'+c.hairColor+'"/><circle cx="145" cy="92" r="55" fill="'+c.hairColor+'"/><circle cx="255" cy="92" r="55" fill="'+c.hairColor+'"/><circle cx="200" cy="72" r="62" fill="'+c.hairColor+'"/>';
 else if(c.hairStyle==='long')hair='<path d="M105 330 V150 Q105 55 200 55 Q295 55 295 150 V330 Q250 300 245 210 H155 Q150 300 105 330Z" fill="'+c.hairColor+'"/>';
 else if(c.hairStyle==='short')hair='<path d="M112 165 Q112 58 200 58 Q288 58 288 165 Q250 105 200 112 Q150 105 112 165Z" fill="'+c.hairColor+'"/>';
 else if(c.hairStyle==='bun')hair='<circle cx="200" cy="48" r="34" fill="'+c.hairColor+'"/><path d="M112 170 Q112 62 200 62 Q288 62 288 170 Q248 108 200 116 Q152 108 112 170Z" fill="'+c.hairColor+'"/>';
 else if(c.hairStyle==='braids')hair='<path d="M112 170 Q112 58 200 58 Q288 58 288 170 Q248 108 200 116 Q152 108 112 170Z" fill="'+c.hairColor+'"/><g fill="'+c.hairColor+'"><circle cx="108" cy="205" r="20"/><circle cx="100" cy="245" r="18"/><circle cx="96" cy="283" r="16"/><circle cx="292" cy="205" r="20"/><circle cx="300" cy="245" r="18"/><circle cx="304" cy="283" r="16"/></g>';
 var glasses='';
 if(c.glasses==='round')glasses='<g fill="none" stroke="#f7c873" stroke-width="6"><circle cx="158" cy="178" r="34"/><circle cx="242" cy="178" r="34"/><path d="M192 178h16M124 172l-22-10M276 172l22-10"/></g>';
 else if(c.glasses==='square')glasses='<g fill="none" stroke="#e0e7ff" stroke-width="6"><rect x="122" y="146" width="72" height="58" rx="14"/><rect x="206" y="146" width="72" height="58" rx="14"/><path d="M194 170h12"/></g>';
 else if(c.glasses==='star')glasses='<g fill="none" stroke="#f7c873" stroke-width="5"><path d="M158 140l10 24 26 3-19 17 5 26-22-13-22 13 5-26-19-17 26-3z"/><path d="M242 140l10 24 26 3-19 17 5 26-22-13-22 13 5-26-19-17 26-3z"/><path d="M184 172h32"/></g>';
 var accessory='';
 if(c.accessory==='moon')accessory='<path d="M292 62a34 34 0 1 0 24 48 27 27 0 1 1-24-48Z" fill="#f7c873"/><circle cx="322" cy="58" r="5" fill="#fff"/>';
 else if(c.accessory==='star')accessory='<path d="M306 48l7 18 19 2-14 13 4 19-16-10-16 10 4-19-14-13 19-2z" fill="#f7c873"/>';
 else if(c.accessory==='earring')accessory='<circle cx="104" cy="224" r="9" fill="none" stroke="#f7c873" stroke-width="5"/><circle cx="296" cy="224" r="9" fill="none" stroke="#f7c873" stroke-width="5"/>';
 else if(c.accessory==='necklace')accessory='<path d="M164 292q36 28 72 0" fill="none" stroke="#f7c873" stroke-width="5"/><path d="M207 318a15 15 0 1 0 10 21 12 12 0 1 1-10-21Z" fill="#f7c873"/>';
 var outfit='';
 if(c.outfit==='blazer')outfit='<path d="M92 400q8-92 62-108l46 54 46-54q54 16 62 108Z" fill="'+c.outfitColor+'"/><path d="M154 292l46 54 46-54-18 108h-56Z" fill="#ede9fe"/><path d="M154 292l46 54-24 54h-58q4-82 36-108Z" fill="rgba(255,255,255,.16)"/>';
 else if(c.outfit==='hoodie')outfit='<path d="M88 400q10-96 112-104 102 8 112 104Z" fill="'+c.outfitColor+'"/><path d="M158 300q42 34 84 0l-12 42q-30 18-60 0Z" fill="rgba(255,255,255,.2)"/><path d="M182 342v34M218 342v34" stroke="#f7c873" stroke-width="6" stroke-linecap="round"/>';
 else if(c.outfit==='dress')outfit='<path d="M150 292h100l48 108H102Z" fill="'+c.outfitColor+'"/><path d="M150 292q50 34 100 0l10 28q-60 30-120 0Z" fill="#f7c873"/>';
 else outfit='<path d="M92 400q8-92 62-108l46 42 46-42q54 16 62 108Z" fill="'+c.outfitColor+'"/><circle cx="200" cy="352" r="24" fill="none" stroke="#f7c873" stroke-width="6"/><path d="M208 338a17 17 0 1 0 12 24 13 13 0 1 1-12-24Z" fill="#f7c873"/>';
 var dots=c.style==='manga'?'<g fill="rgba(255,255,255,.35)">'+
  [40,80,320,360].map(function(x){return [50,95,140].map(function(y){
   return '<circle cx="'+x+'" cy="'+y+'" r="4"/>';}).join('');}).join('')+'</g>':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="'+esc(c.name)+'">'+
  '<defs><linearGradient id="lxCharBg" x1="0" y1="0" x2="1" y2="1">'+
  '<stop offset="0" stop-color="'+bg[0]+'"/><stop offset=".58" stop-color="'+bg[1]+'"/><stop offset="1" stop-color="'+bg[2]+'"/></linearGradient></defs>'+
  '<rect width="400" height="400" fill="url(#lxCharBg)"/>'+
  '<g fill="#fff"><circle cx="42" cy="54" r="3"/><circle cx="76" cy="112" r="2"/><circle cx="344" cy="122" r="3"/><circle cx="362" cy="230" r="2"/><circle cx="34" cy="250" r="2"/></g>'+dots+
  '<circle cx="200" cy="205" r="150" fill="none" stroke="rgba(247,200,115,.55)" stroke-width="3" stroke-dasharray="8 10"/>'+
  hair+
  '<ellipse cx="200" cy="182" rx="82" ry="94" fill="'+c.skin+'" stroke="'+outline+'" stroke-width="'+strokeW+'"/>'+
  '<path d="M118 158q10-78 82-82 72 4 82 82-34-48-82-44-48-4-82 44Z" fill="'+c.hairColor+'"/>'+
  '<ellipse cx="158" cy="180" rx="'+eyeR+'" ry="'+(eyeR+5)+'" fill="#fff"/>'+
  '<ellipse cx="242" cy="180" rx="'+eyeR+'" ry="'+(eyeR+5)+'" fill="#fff"/>'+
  '<circle cx="158" cy="182" r="'+Math.max(5,eyeR-5)+'" fill="'+c.eyeColor+'"/>'+
  '<circle cx="242" cy="182" r="'+Math.max(5,eyeR-5)+'" fill="'+c.eyeColor+'"/>'+
  '<circle cx="162" cy="176" r="4" fill="#fff"/><circle cx="246" cy="176" r="4" fill="#fff"/>'+
  '<path d="M132 146q26-13 52 0M216 146q26-13 52 0" fill="none" stroke="#3b2440" stroke-width="6" stroke-linecap="round"/>'+
  '<path d="M200 190q-7 22 5 28" fill="none" stroke="rgba(120,72,50,.65)" stroke-width="4" stroke-linecap="round"/>'+
  '<ellipse cx="132" cy="226" rx="18" ry="10" fill="rgba(244,114,182,.38)"/>'+
  '<ellipse cx="268" cy="226" rx="18" ry="10" fill="rgba(244,114,182,.38)"/>'+
  '<path d="M172 238q28 24 56 0" fill="none" stroke="#9d3d5c" stroke-width="7" stroke-linecap="round"/>'+
  glasses+outfit+accessory+'</svg>';
}
function dataUrl(c){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(c));}
var officialSrc='';
function applyAvatar(c){
 c=c||read();
 var img=document.querySelector('.lunia-fab img')||document.querySelector('#luniaOfficialImg');
 var cand=img?img.getAttribute('src')||'':'';if(cand.indexOf('data:image/jpeg')===0)officialSrc=cand;
 var src=officialSrc; /* Lunia oficial em todos os lugares da IA */
 document.querySelectorAll('#avatarInitial img,.lx-lunia-photo,.lx-show-lunia,.lunia-head img,.brand-lunia-official,.lx-top-logo img').forEach(function(el){
  if(el.tagName==='IMG'&&src)el.src=src;});
 document.querySelectorAll('.lunia-fab,.lx-lunia-name').forEach(function(el){
  el.setAttribute('aria-label',c.name||'Lunia');});
 window.LUNEXIA_AI_CHARACTER=c;
}
function options(list,value){
 return list.map(function(o){return '<option value="'+esc(o[0])+'"'+(value===o[0]?' selected':'')+'>'+esc(o[1])+'</option>';}).join('');}
function field(label,control,full){
 return '<div class="field'+(full?' full':'')+'"><label>'+esc(label)+'</label>'+control+'</div>';}
function renderInto(host,opts){
 opts=opts||{};if(!host)return;
 var id=opts.accountId||accountId();
 var c=read(id);
 host.innerHTML='<div class="lx-character">'+
  '<div class="lx-character-preview"><div class="lx-character-stage" data-char-stage></div>'+
  '<div class="lx-character-name" data-char-name></div>'+
  '<div class="lx-character-personality" data-char-personality></div></div>'+
  '<form class="lx-character-form" data-char-form>'+
  field(L('Nome da sua IA','Your AI’s name','Nombre de tu IA'),
   '<input data-char="name" maxlength="40" value="'+esc(c.name)+'" autocomplete="off">')+
  field(L('Estilo','Style','Estilo'),'<select data-char="style">'+options([
   ['anime','Anime'],['manga','Mangá colorido'],['realistic',L('Realista suave','Soft realistic','Realista suave')],
   ['minimal',L('Minimalista','Minimalist','Minimalista')]],c.style)+'</select>')+
  field(L('Tom de pele','Skin tone','Tono de piel'),'<input type="color" data-char="skin" value="'+esc(c.skin)+'">')+
  field(L('Cabelo','Hair','Cabello'),'<select data-char="hairStyle">'+options([
   ['curly',L('Cacheado','Curly','Rizado')],['long',L('Longo','Long','Largo')],
   ['short',L('Curto','Short','Corto')],['bun',L('Coque','Bun','Moño')],
   ['braids',L('Tranças','Braids','Trenzas')]],c.hairStyle)+'</select>')+
  field(L('Cor do cabelo','Hair color','Color del cabello'),'<input type="color" data-char="hairColor" value="'+esc(c.hairColor)+'">')+
  field(L('Cor dos olhos','Eye color','Color de ojos'),'<input type="color" data-char="eyeColor" value="'+esc(c.eyeColor)+'">')+
  field(L('Óculos','Glasses','Gafas'),'<select data-char="glasses">'+options([
   ['round',L('Redondos dourados','Round gold','Redondas doradas')],
   ['square',L('Quadrados','Square','Cuadradas')],['star',L('Estrela','Star','Estrella')],
   ['none',L('Sem óculos','No glasses','Sin gafas')]],c.glasses)+'</select>')+
  field(L('Roupa','Outfit','Ropa'),'<select data-char="outfit">'+options([
   ['blazer',L('Blazer Lunexia','Lunexia blazer','Blazer Lunexia')],
   ['hoodie',L('Moletom lunar','Lunar hoodie','Sudadera lunar')],
   ['dress',L('Vestido orbital','Orbital dress','Vestido orbital')],
   ['sweater',L('Suéter com lua','Moon sweater','Suéter con luna')]],c.outfit)+'</select>')+
  field(L('Cor da roupa','Outfit color','Color de la ropa'),'<input type="color" data-char="outfitColor" value="'+esc(c.outfitColor)+'">')+
  field(L('Acessório','Accessory','Accesorio'),'<select data-char="accessory">'+options([
   ['moon',L('Lua dourada','Golden moon','Luna dorada')],['star',L('Estrela','Star','Estrella')],
   ['earring',L('Brincos','Earrings','Pendientes')],['necklace',L('Colar de lua','Moon necklace','Collar de luna')],
   ['none',L('Nenhum','None','Ninguno')]],c.accessory)+'</select>')+
  field(L('Fundo','Background','Fondo'),'<select data-char="background">'+options([
   ['lunar',L('Noite lunar','Lunar night','Noche lunar')],['aurora','Aurora'],
   ['sunset',L('Pôr do sol roxo','Purple sunset','Atardecer morado')],
   ['light',L('Claro','Light','Claro')]],c.background)+'</select>')+
  field(L('Personalidade / jeito de falar','Personality / speaking style','Personalidad / forma de hablar'),
   '<select data-char="personality">'+options([
    ['warm',personalityLabel('warm')],['professional',personalityLabel('professional')],
    ['playful',personalityLabel('playful')],['calm',personalityLabel('calm')],
    ['teacher',personalityLabel('teacher')]],c.personality)+'</select>',true)+
  field(L('Frase de apresentação (opcional)','Intro phrase (optional)','Frase de presentación (opcional)'),
   '<textarea data-char="phrase" maxlength="180" placeholder="'+
   L('Ex.: Oi! Vamos transformar sua ideia em projeto?','E.g. Hi! Shall we turn your idea into a project?','Ej.: ¡Hola! ¿Convertimos tu idea en proyecto?')+
   '">'+esc(c.phrase||'')+'</textarea>',true)+
  '<label class="field full" style="display:flex;gap:10px;align-items:center">'+
   '<input type="checkbox" data-char="useAvatar" style="width:24px;height:24px"'+(c.useAvatar?' checked':'')+'>'+
   '<span>'+L('Usar como avatar da minha IA no site','Use as my AI avatar on the site','Usar como avatar de mi IA en el sitio')+'</span></label>'+
  '<div class="lx-character-actions full">'+
  '<button type="submit" class="primary-btn" data-char-save>'+(opts.signup?
    L('Salvar personagem e continuar','Save character and continue','Guardar personaje y continuar'):
    L('Salvar personagem','Save character','Guardar personaje'))+'</button>'+
  (opts.signup?'<button type="button" class="lx-set-secondary" data-char-skip>'+
    L('Pular por agora','Skip for now','Saltar por ahora')+'</button>':'')+
  '<button type="button" class="lx-set-secondary" data-char-download>'+L('Baixar PNG','Download PNG','Descargar PNG')+'</button>'+
  '<button type="button" class="lx-set-secondary" data-char-random>'+L('Surpreenda-me','Surprise me','Sorpréndeme')+'</button>'+
  '<button type="button" class="lx-set-danger" data-char-restore>'+L('Restaurar Lunia oficial','Restore official Lunia','Restaurar Lunia oficial')+'</button>'+
  '</div><div class="lx-character-status full" data-char-status role="status" aria-live="polite" hidden></div>'+
  '</form></div>';
 function current(){
  var out=Object.assign({},c);
  host.querySelectorAll('[data-char]').forEach(function(input){
   out[input.dataset.char]=input.type==='checkbox'?input.checked:input.value;});
  out.name=(out.name||'Lunia').trim()||'Lunia';
  return out;
 }
 function preview(){
  var data=current();
  host.querySelector('[data-char-stage]').innerHTML=svg(data);
  host.querySelector('[data-char-name]').textContent=data.name;
  host.querySelector('[data-char-personality]').textContent=
   personalityLabel(data.personality)+(data.phrase?' · “'+data.phrase+'”':'');
  return data;
 }
 host.querySelectorAll('[data-char]').forEach(function(input){
  input.addEventListener('input',preview);input.addEventListener('change',preview);});
 preview();
 function status(msg){var el=host.querySelector('[data-char-status]');
  el.textContent=msg;el.hidden=false;}
 host.querySelector('[data-char-form]').addEventListener('submit',function(e){
  e.preventDefault();var data=preview();save(data,id);
  status(L('Personagem salvo nesta conta. 🌙','Character saved to this account. 🌙','Personaje guardado en esta cuenta. 🌙'));
  if(opts.onDone)opts.onDone(data);
 });
 var skip=host.querySelector('[data-char-skip]');
 if(skip)skip.addEventListener('click',function(){if(opts.onDone)opts.onDone(null);});
 host.querySelector('[data-char-download]').addEventListener('click',function(){
  var data=preview(),img=new Image();
  img.onload=function(){
   var canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;
   canvas.getContext('2d').drawImage(img,0,0,1024,1024);
   var a=document.createElement('a');a.download=(data.name||'lunia')+'.png';
   a.href=canvas.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();
   status(L('PNG baixado.','PNG downloaded.','PNG descargado.'));};
  img.src=dataUrl(data);
 });
 host.querySelector('[data-char-random]').addEventListener('click',function(){
  var pick=function(a){return a[Math.floor(Math.random()*a.length)];};
  var values={style:pick(['anime','manga','realistic','minimal']),
   hairStyle:pick(['curly','long','short','bun','braids']),
   hairColor:pick(['#24152f','#5b341f','#7c2d12','#312e81','#0f766e','#be185d']),
   eyeColor:pick(['#6d28d9','#2563eb','#059669','#92400e','#db2777']),
   glasses:pick(['round','square','star','none']),
   outfit:pick(['blazer','hoodie','dress','sweater']),
   outfitColor:pick(['#4f46e5','#2563eb','#7c3aed','#db2777','#0f766e']),
   accessory:pick(['moon','star','earring','necklace','none']),
   background:pick(['lunar','aurora','sunset','light']),
   personality:pick(['warm','professional','playful','calm','teacher'])};
  Object.keys(values).forEach(function(k){
   var input=host.querySelector('[data-char="'+k+'"]');if(input)input.value=values[k];});
  preview();status(L('Novo visual sorteado. Salve se amar. ✨','New look rolled. Save it if you love it. ✨','Nuevo visual sorteado. Guárdalo si te encanta. ✨'));
 });
 host.querySelector('[data-char-restore]').addEventListener('click',function(){
  try{localStorage.removeItem(key(id));}catch(e){}
  var data=Object.assign({},DEFAULTS,{useAvatar:false});
  window.LUNEXIA_AI_CHARACTER=data;applyAvatar(data);
  renderInto(host,opts);
  var fresh=host.querySelector('[data-char-status]');
  if(fresh){fresh.textContent=L('Lunia oficial restaurada.','Official Lunia restored.','Lunia oficial restaurada.');fresh.hidden=false;}
 });
 return host;
}
function init(){
 applyAvatar(read());
 [700,1800,3400].forEach(function(ms){setTimeout(function(){applyAvatar(read());},ms);});
}
window.LunexiaCharacter={renderInto:renderInto,read:read,save:save,svg:svg,
 dataUrl:dataUrl,applyAvatar:applyAvatar,defaults:DEFAULTS};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
