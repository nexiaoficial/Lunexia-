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
var DEFAULTS={name:'Lunia',gender:'female',style:'lunexia',skin:'#f2c29b',hairStyle:'curly',hairColor:'#24152f',
 eyeColor:'#6d28d9',glasses:'round',outfit:'blazer',outfitColor:'#4f46e5',
 accessory:'moon',background:'lunar',personality:'warm',phrase:'',useAvatar:true,customized:false};
var SKINS=['#ffe0bd','#ffd7b3','#f2c29b','#e8b088','#d99a6c','#c68642','#a66a35','#8d5524','#6f4423','#54331d','#3b2416','#241611'];
function hairList(g){return g==='male'?[
 ['short',L('Curto clássico','Classic short','Corto clásico')],['curly',L('Cacheado curto','Short curly','Rizado corto')],
 ['buzz',L('Bem curtinho','Buzz cut','Muy corto')],['undercut','Undercut'],
 ['spiky',L('Espetado','Spiky','De puntas')],['sidepart',L('Risca de lado','Side part','Raya al lado')],
 ['wavy',L('Ondulado','Wavy','Ondulado')],['long',L('Longo','Long','Largo')],
 ['bun',L('Coque masculino','Man bun','Moño masculino')],['braids',L('Tranças','Braids','Trenzas')],
 ['mohawk',L('Moicano','Mohawk','Mohicano')],['bald',L('Careca','Bald','Calvo')]]:[
 ['curly',L('Cacheado volumoso','Voluminous curly','Rizado voluminoso')],['long',L('Longo liso','Long straight','Largo liso')],
 ['wavy',L('Longo ondulado','Long wavy','Largo ondulado')],['short',L('Curto','Short','Corto')],
 ['bob',L('Chanel','Bob','Bob')],['bun',L('Coque alto','High bun','Moño alto')],
 ['ponytail',L('Rabo de cavalo','Ponytail','Cola de caballo')],['twintails',L('Duas maria-chiquinhas','Twin tails','Dos coletas')],
 ['braids',L('Tranças','Braids','Trenzas')],['sidebraid',L('Trança lateral','Side braid','Trenza lateral')],
 ['pixie',L('Pixie','Pixie','Pixie')],['afro','Afro']];}
function outfitList(g){var base=[
 ['blazer',L('Blazer Lunexia','Lunexia blazer','Blazer Lunexia')],
 ['suit',L('Terno elegante','Elegant suit','Traje elegante')],
 ['shirt',L('Camisa social','Dress shirt','Camisa social')],
 ['tshirt',L('Camiseta com lua','Moon t-shirt','Camiseta con luna')],
 ['hoodie',L('Moletom lunar','Lunar hoodie','Sudadera lunar')],
 ['jacket',L('Jaqueta jeans','Denim jacket','Chaqueta vaquera')],
 ['leather',L('Jaqueta de couro','Leather jacket','Chaqueta de cuero')],
 ['sweater',L('Suéter com lua','Moon sweater','Suéter con luna')],
 ['vest',L('Colete orbital','Orbital vest','Chaleco orbital')],
 ['uniform',L('Uniforme Lunexia','Lunexia uniform','Uniforme Lunexia')]];
 if(g!=='male')base.splice(4,0,['dress',L('Vestido orbital','Orbital dress','Vestido orbital')],
  ['gown',L('Vestido de gala','Gala gown','Vestido de gala')],
  ['top',L('Blusa com estrela','Star blouse','Blusa con estrella')]);
 return base;}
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
 var male=c.gender==='male';
 var eyeR=c.style==='anime'?17:(c.style==='manga'?14:(c.style==='lunexia'?15:11));
 var outline='#1e1b4b';
 var strokeW=c.style==='manga'?5:3;
 var hc=c.hairColor,hair='';
 var cap='<path d="M112 170 Q112 58 200 58 Q288 58 288 170 Q248 106 200 114 Q152 106 112 170Z" fill="'+hc+'"/>';
 if(c.hairStyle==='curly')hair=male?
  '<g fill="'+hc+'"><circle cx="132" cy="104" r="38"/><circle cx="172" cy="76" r="42"/><circle cx="218" cy="72" r="44"/><circle cx="260" cy="98" r="38"/><circle cx="200" cy="96" r="46"/></g>':
  '<circle cx="118" cy="145" r="58" fill="'+hc+'"/><circle cx="282" cy="145" r="58" fill="'+hc+'"/><circle cx="145" cy="92" r="55" fill="'+hc+'"/><circle cx="255" cy="92" r="55" fill="'+hc+'"/><circle cx="200" cy="72" r="62" fill="'+hc+'"/>';
 else if(c.hairStyle==='afro')hair='<g fill="'+hc+'"><circle cx="200" cy="105" r="92"/><circle cx="122" cy="140" r="52"/><circle cx="278" cy="140" r="52"/><circle cx="150" cy="66" r="50"/><circle cx="252" cy="66" r="50"/></g>';
 else if(c.hairStyle==='long')hair='<path d="M102 338 V150 Q102 52 200 52 Q298 52 298 150 V338 Q252 304 246 210 H154 Q148 304 102 338Z" fill="'+hc+'"/>';
 else if(c.hairStyle==='wavy')hair='<path d="M104 322q-16-70 4-128Q112 54 200 54q88 0 92 140 20 58 4 128-26-22-44-8 8-58-6-104H154q-14 46-6 104-18-14-44 8Z" fill="'+hc+'"/>';
 else if(c.hairStyle==='bob')hair='<path d="M104 268V148Q108 56 200 56q92 0 96 92v120q-34-20-48-58H152q-14 38-48 58Z" fill="'+hc+'"/>';
 else if(c.hairStyle==='short'||c.hairStyle==='pixie')hair=cap;
 else if(c.hairStyle==='buzz')hair='<path d="M118 150Q122 66 200 66q78 0 82 84-38-42-82-40-44-2-82 40Z" fill="'+hc+'" opacity=".92"/>';
 else if(c.hairStyle==='bald')hair='<ellipse cx="168" cy="104" rx="30" ry="14" fill="rgba(255,255,255,.35)" transform="rotate(-18 168 104)"/>';
 else if(c.hairStyle==='undercut')hair='<path d="M124 138Q130 48 208 46q70 2 76 78-42-30-92-24-42 5-68 38Z" fill="'+hc+'"/><path d="M118 150q4-34 18-52l8 58Z M282 150q-4-34-18-52l-8 58Z" fill="'+hc+'" opacity=".55"/>';
 else if(c.hairStyle==='spiky')hair='<path d="M112 168l14-62 26 34 10-66 30 42 18-58 24 50 30-44 12 58 28-30 6 76q-52-54-110-52-58-2-88 52Z" fill="'+hc+'"/>';
 else if(c.hairStyle==='mohawk')hair='<path d="M178 150q-8-86 22-118 30 32 22 118-22-18-44 0Z" fill="'+hc+'"/>';
 else if(c.hairStyle==='sidepart')hair='<path d="M110 166Q108 56 202 54q90 2 88 112-24-52-78-58-62-6-102 58Z" fill="'+hc+'"/><path d="M150 72q58-14 104 18" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="7" stroke-linecap="round"/>';
 else if(c.hairStyle==='bun')hair='<circle cx="200" cy="44" r="'+(male?27:36)+'" fill="'+hc+'"/>'+cap;
 else if(c.hairStyle==='ponytail')hair=cap+'<path d="M282 96q58 40 34 150-10 44-42 62 16-96-12-176Z" fill="'+hc+'"/><circle cx="282" cy="96" r="13" fill="#f7c873"/>';
 else if(c.hairStyle==='twintails')hair=cap+'<path d="M116 104q-54 54-30 164 8 38 38 54-10-104 14-184Z" fill="'+hc+'"/><path d="M284 104q54 54 30 164-8 38-38 54 10-104-14-184Z" fill="'+hc+'"/><circle cx="116" cy="104" r="12" fill="#f7c873"/><circle cx="284" cy="104" r="12" fill="#f7c873"/>';
 else if(c.hairStyle==='braids')hair=cap+'<g fill="'+hc+'"><circle cx="108" cy="205" r="20"/><circle cx="100" cy="245" r="18"/><circle cx="96" cy="283" r="16"/><circle cx="292" cy="205" r="20"/><circle cx="300" cy="245" r="18"/><circle cx="304" cy="283" r="16"/></g>';
 else if(c.hairStyle==='sidebraid')hair=cap+'<g fill="'+hc+'"><circle cx="292" cy="200" r="21"/><circle cx="302" cy="240" r="19"/><circle cx="306" cy="280" r="17"/><circle cx="304" cy="316" r="14"/></g><circle cx="302" cy="336" r="8" fill="#f7c873"/>';
 else hair=cap;
 var glasses='';
 if(c.glasses==='round')glasses='<g fill="none" stroke="#f7c873" stroke-width="6"><circle cx="158" cy="178" r="34"/><circle cx="242" cy="178" r="34"/><path d="M192 178h16M124 172l-22-10M276 172l22-10"/></g>';
 else if(c.glasses==='square')glasses='<g fill="none" stroke="#e0e7ff" stroke-width="6"><rect x="122" y="146" width="72" height="58" rx="14"/><rect x="206" y="146" width="72" height="58" rx="14"/><path d="M194 170h12"/></g>';
 else if(c.glasses==='star')glasses='<g fill="none" stroke="#f7c873" stroke-width="5"><path d="M158 140l10 24 26 3-19 17 5 26-22-13-22 13 5-26-19-17 26-3z"/><path d="M242 140l10 24 26 3-19 17 5 26-22-13-22 13 5-26-19-17 26-3z"/><path d="M184 172h32"/></g>';
 var accessory='';
 if(c.accessory==='moon')accessory='<path d="M292 62a34 34 0 1 0 24 48 27 27 0 1 1-24-48Z" fill="#f7c873"/><circle cx="322" cy="58" r="5" fill="#fff"/>';
 else if(c.accessory==='star')accessory='<path d="M306 48l7 18 19 2-14 13 4 19-16-10-16 10 4-19-14-13 19-2z" fill="#f7c873"/>';
 else if(c.accessory==='earring')accessory='<circle cx="104" cy="224" r="9" fill="none" stroke="#f7c873" stroke-width="5"/><circle cx="296" cy="224" r="9" fill="none" stroke="#f7c873" stroke-width="5"/>';
 else if(c.accessory==='necklace')accessory='<path d="M164 292q36 28 72 0" fill="none" stroke="#f7c873" stroke-width="5"/><path d="M207 318a15 15 0 1 0 10 21 12 12 0 1 1-10-21Z" fill="#f7c873"/>';
 var oc=c.outfitColor,sw=male?118:104;
 var torso='<path d="M'+(200-sw)+' 400q6-88 '+(sw-34)+' -106l34 34 34-34q'+(sw-34)+' 18 '+sw+' 106Z" fill="'+oc+'"/>';
 var moon='<path d="M208 338a17 17 0 1 0 12 24 13 13 0 1 1-12-24Z" fill="#f7c873"/>';
 var outfit='';
 if(c.outfit==='blazer'||c.outfit==='suit')outfit=torso+'<path d="M158 294l42 50 42-50-14 106h-56Z" fill="#ede9fe"/>'+(c.outfit==='suit'?'<path d="M192 322h16l-8 52Z" fill="#312e81"/><circle cx="200" cy="316" r="7" fill="#f7c873"/>':'<path d="M158 294l42 50-22 56h-50q2-78 30-106Z" fill="rgba(255,255,255,.16)"/>');
 else if(c.outfit==='shirt')outfit=torso+'<path d="M164 292l36 34 36-34-10 24-26 18-26-18Z" fill="#ede9fe"/><path d="M200 334v66" stroke="rgba(30,27,75,.5)" stroke-width="4"/><g fill="#f7c873"><circle cx="200" cy="352" r="4"/><circle cx="200" cy="372" r="4"/><circle cx="200" cy="392" r="4"/></g>';
 else if(c.outfit==='tshirt')outfit=torso+'<path d="M162 292q38 30 76 0l-8 26q-30 18-60 0Z" fill="rgba(255,255,255,.25)"/>'+moon;
 else if(c.outfit==='hoodie')outfit=torso+'<path d="M158 300q42 34 84 0l-12 42q-30 18-60 0Z" fill="rgba(255,255,255,.2)"/><path d="M182 342v34M218 342v34" stroke="#f7c873" stroke-width="6" stroke-linecap="round"/><rect x="162" y="372" width="76" height="28" rx="10" fill="rgba(0,0,0,.18)"/>';
 else if(c.outfit==='jacket'||c.outfit==='leather')outfit=torso+'<path d="M164 292l36 108h-44q-8-66 8-108Z" fill="rgba(255,255,255,.14)"/><path d="M236 292l-36 108h44q8-66-8-108Z" fill="rgba(0,0,0,.16)"/><path d="M200 326v74" stroke="#f7c873" stroke-width="5" stroke-dasharray="7 6"/><path d="M158 292l42 34 42-34-14 30h-56Z" fill="rgba(0,0,0,.25)"/>';
 else if(c.outfit==='dress'||c.outfit==='gown')outfit='<path d="M152 290h96l'+(c.outfit==='gown'?'66':'48')+' 110H'+(c.outfit==='gown'?'86':'102')+'Z" fill="'+oc+'"/><path d="M152 290q48 34 96 0l10 28q-58 30-116 0Z" fill="#f7c873"/><g fill="#fff"><circle cx="168" cy="356" r="3"/><circle cx="224" cy="372" r="3"/><circle cx="198" cy="338" r="2"/></g>';
 else if(c.outfit==='top')outfit=torso+'<path d="M156 294q44 36 88 0l-6 30q-38 24-76 0Z" fill="rgba(255,255,255,.22)"/><path d="M200 336l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2Z" fill="#f7c873"/>';
 else if(c.outfit==='vest')outfit='<path d="M92 400q8-92 62-108l46 42 46-42q54 16 62 108Z" fill="#ede9fe"/><path d="M128 306l38 34-14 60h-56q4-64 32-94Z" fill="'+oc+'"/><path d="M272 306l-38 34 14 60h56q-4-64-32-94Z" fill="'+oc+'"/>'+moon;
 else if(c.outfit==='uniform')outfit=torso+'<path d="M150 292h100l6 26H144Z" fill="#312e81"/><circle cx="200" cy="352" r="27" fill="none" stroke="#f7c873" stroke-width="5"/>'+moon+'<path d="M118 330h34M248 330h34" stroke="#f7c873" stroke-width="6" stroke-linecap="round"/>';
 else outfit=torso+moon;
 var dots=c.style==='manga'?'<g fill="rgba(255,255,255,.4)">'+
  [36,72,328,364].map(function(x){return [44,88,132,176].map(function(y){
   return '<circle cx="'+x+'" cy="'+y+'" r="4"/>';}).join('');}).join('')+'</g>'+
  '<g stroke="rgba(255,255,255,.5)" stroke-width="4" stroke-linecap="round"><path d="M22 70l44 18M378 70l-44 18M22 330l44-18M378 330l-44-18"/></g>':'';
 var styleFx=c.style==='lunexia'?
  '<ellipse cx="200" cy="205" rx="168" ry="62" fill="none" stroke="#f7c873" stroke-width="4" transform="rotate(-16 200 205)"/>'+
  '<path d="M330 96a30 30 0 1 0 21 42 24 24 0 1 1-21-42Z" fill="#f7c873"/>'+
  '<g fill="#fff"><path d="M58 86l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/><path d="M342 268l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/></g>':
  (c.style==='anime'?'<g fill="rgba(255,255,255,.75)"><circle cx="66" cy="92" r="4"/><circle cx="336" cy="84" r="5"/><circle cx="352" cy="300" r="4"/></g>':'');
 var face=male?
  '<path d="M122 150q0-62 78-62t78 62v58q0 52-40 68-38 14-76 0-40-16-40-68Z" fill="'+c.skin+'" stroke="'+outline+'" stroke-width="'+strokeW+'"/>':
  '<ellipse cx="200" cy="182" rx="82" ry="94" fill="'+c.skin+'" stroke="'+outline+'" stroke-width="'+strokeW+'"/>';
 var fringe=c.hairStyle==='bald'?'':'<path d="M118 158q10-78 82-82 72 4 82 82-34-48-82-44-48-4-82 44Z" fill="'+hc+'"/>';
 var lashes=male?'':'<path d="M136 164l-14-8M264 164l14-8M142 154l-10-12M258 154l10-12" stroke="#1e1b4b" stroke-width="5" stroke-linecap="round"/>';
 var blush=male?'':'<ellipse cx="132" cy="226" rx="18" ry="10" fill="rgba(244,114,182,.38)"/><ellipse cx="268" cy="226" rx="18" ry="10" fill="rgba(244,114,182,.38)"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="'+esc(c.name)+'">'+
  '<defs><linearGradient id="lxCharBg" x1="0" y1="0" x2="1" y2="1">'+
  '<stop offset="0" stop-color="'+bg[0]+'"/><stop offset=".58" stop-color="'+bg[1]+'"/><stop offset="1" stop-color="'+bg[2]+'"/></linearGradient></defs>'+
  '<rect width="400" height="400" fill="url(#lxCharBg)"/>'+
  '<g fill="#fff"><circle cx="42" cy="54" r="3"/><circle cx="76" cy="112" r="2"/><circle cx="344" cy="122" r="3"/><circle cx="362" cy="230" r="2"/><circle cx="34" cy="250" r="2"/></g>'+dots+
  '<circle cx="200" cy="205" r="150" fill="none" stroke="rgba(247,200,115,.55)" stroke-width="3" stroke-dasharray="8 10"/>'+
  hair+face+fringe+
  '<ellipse cx="158" cy="180" rx="'+eyeR+'" ry="'+(eyeR+5)+'" fill="#fff"/>'+
  '<ellipse cx="242" cy="180" rx="'+eyeR+'" ry="'+(eyeR+5)+'" fill="#fff"/>'+
  '<circle cx="158" cy="182" r="'+Math.max(5,eyeR-5)+'" fill="'+c.eyeColor+'"/>'+
  '<circle cx="242" cy="182" r="'+Math.max(5,eyeR-5)+'" fill="'+c.eyeColor+'"/>'+
  '<circle cx="162" cy="176" r="4" fill="#fff"/><circle cx="246" cy="176" r="4" fill="#fff"/>'+
  '<path d="M132 146q26-13 52 0M216 146q26-13 52 0" fill="none" stroke="#3b2440" stroke-width="'+(male?9:6)+'" stroke-linecap="round"/>'+lashes+
  '<path d="M200 190q-7 22 5 28" fill="none" stroke="rgba(120,72,50,.65)" stroke-width="4" stroke-linecap="round"/>'+
  blush+
  '<path d="M172 238q28 24 56 0" fill="none" stroke="#9d3d5c" stroke-width="7" stroke-linecap="round"/>'+
  glasses+outfit+accessory+styleFx+'</svg>';
}
function dataUrl(c){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(c));}
var officialSrc='';
function applyAvatar(c){
 c=c||read();
 var img=document.querySelector('.lunia-fab img')||document.querySelector('#luniaOfficialImg');
 var cand=img?img.getAttribute('src')||'':'';if(cand.indexOf('data:image/jpeg')===0)officialSrc=cand;
 var src=officialSrc; /* IA oficial (boneca) nao e trocada pelo personagem criado */
 document.querySelectorAll('#avatarInitial img,.lx-lunia-photo,.lx-show-lunia,.lunia-head>img,.lunia-fab img,.lx-top-client-ai img').forEach(function(el){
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
  field(L('Feminino ou masculino','Female or male','Femenino o masculino'),'<select data-char="gender">'+options([
   ['female',L('Feminino','Female','Femenino')],['male',L('Masculino','Male','Masculino')]],c.gender)+'</select>')+
  field(L('Estilo','Style','Estilo'),'<select data-char="style">'+options([
   ['lunexia','Lunexia'],['anime','Anime'],['manga',L('Mangá','Manga','Manga')]],c.style)+'</select>')+
  field(L('Tom de pele','Skin tone','Tono de piel'),
   '<div class="lx-skin-swatches" role="group" aria-label="'+L('Tons de pele','Skin tones','Tonos de piel')+'">'+
   SKINS.map(function(tone){return '<button type="button" class="lx-skin'+(c.skin===tone?' is-selected':'')+
    '" data-skin="'+tone+'" style="background:'+tone+'" aria-label="'+tone+'"></button>';}).join('')+
   '</div><input type="color" data-char="skin" value="'+esc(c.skin)+'" aria-label="'+L('Cor personalizada','Custom color','Color personalizado')+'">',true)+
  field(L('Cabelo','Hair','Cabello'),'<select data-char="hairStyle">'+options(hairList(c.gender),c.hairStyle)+'</select>')+
  field(L('Cor do cabelo','Hair color','Color del cabello'),'<input type="color" data-char="hairColor" value="'+esc(c.hairColor)+'">')+
  field(L('Cor dos olhos','Eye color','Color de ojos'),'<input type="color" data-char="eyeColor" value="'+esc(c.eyeColor)+'">')+
  field(L('Óculos','Glasses','Gafas'),'<select data-char="glasses">'+options([
   ['round',L('Redondos dourados','Round gold','Redondas doradas')],
   ['square',L('Quadrados','Square','Cuadradas')],['star',L('Estrela','Star','Estrella')],
   ['none',L('Sem óculos','No glasses','Sin gafas')]],c.glasses)+'</select>')+
  field(L('Roupa','Outfit','Ropa'),'<select data-char="outfit">'+options(outfitList(c.gender),c.outfit)+'</select>')+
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
 host.querySelectorAll('[data-skin]').forEach(function(btn){
  btn.addEventListener('click',function(){
   host.querySelector('[data-char="skin"]').value=btn.dataset.skin;
   host.querySelectorAll('[data-skin]').forEach(function(b){b.classList.toggle('is-selected',b===btn);});
   preview();});});
 var genderSel=host.querySelector('[data-char="gender"]');
 genderSel.addEventListener('change',function(){
  var g=genderSel.value,hairSel=host.querySelector('[data-char="hairStyle"]'),
      outSel=host.querySelector('[data-char="outfit"]');
  var hv=hairSel.value,ov=outSel.value;
  hairSel.innerHTML=options(hairList(g),hv);
  if(!hairList(g).some(function(o){return o[0]===hv;}))hairSel.value=g==='male'?'short':'curly';
  outSel.innerHTML=options(outfitList(g),ov);
  if(!outfitList(g).some(function(o){return o[0]===ov;}))outSel.value='blazer';
  preview();});
 preview();
 function status(msg){var el=host.querySelector('[data-char-status]');
  el.textContent=msg;el.hidden=false;}
 host.querySelector('[data-char-form]').addEventListener('submit',function(e){
  e.preventDefault();var data=preview();data.customized=true;save(data,id);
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
  var g=pick(['female','male']);
  host.querySelector('[data-char="gender"]').value=g;
  host.querySelector('[data-char="gender"]').dispatchEvent(new Event('change'));
  var values={style:pick(['lunexia','anime','manga']),skin:pick(SKINS),
   hairStyle:pick(hairList(g).map(function(o){return o[0];})),
   hairColor:pick(['#24152f','#5b341f','#7c2d12','#312e81','#0f766e','#be185d']),
   eyeColor:pick(['#6d28d9','#2563eb','#059669','#92400e','#db2777']),
   glasses:pick(['round','square','star','none']),
   outfit:pick(outfitList(g).map(function(o){return o[0];})),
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
