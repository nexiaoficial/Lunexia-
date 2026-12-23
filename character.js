/* Lunexia — criador da Robotinha (sem fundo).
   Feminino nas cores originais; masculino na paleta dourada.
   Sem tom de pele, cabelo ou opções humanas: só opções da robotinha. */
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
var PALETTES={
 female:{shell:'#ede9fe',outfitColor:'#7c3aed',eyeColor:'#6d28d9',accessory:'moon'},
 male:{shell:'#f7c873',outfitColor:'#b45309',eyeColor:'#92400e',accessory:'star'}};
var DEFAULTS={name:'Robotinha',gender:'female',style:'lunexia',outfit:'dress',
 outfitColor:PALETTES.female.outfitColor,shell:PALETTES.female.shell,
 eyeColor:PALETTES.female.eyeColor,accessory:'moon',expression:'happy',
 personality:'warm',phrase:'',emotion:'alegria',customized:false};

var EMOTIONS=[
 ['alegria','01.jpg','Alegria acolhedora','Warm joy','Alegría acogedora','happy'],
 ['inspiracao','02.jpg','Inspiração','Inspiration','Inspiración','surprised'],
 ['orgulho','03.jpg','Orgulho','Pride','Orgullo','happy'],
 ['confianca','04.jpg','Confiança','Confidence','Confianza','happy'],
 ['diversao','05.jpg','Diversão','Fun','Diversión','wink'],
 ['empolgacao','06.jpg','Empolgação','Excitement','Entusiasmo','happy'],
 ['criatividade','07.jpg','Criatividade','Creativity','Creatividad','happy'],
 ['seguranca','08.jpg','Segurança ao apresentar','Presenting with confidence','Seguridad al presentar','happy'],
 ['calma','09.jpg','Calma','Calm','Calma','happy'],
 ['comemoracao','10.jpg','Comemoração','Celebration','Celebración','love'],
 ['carinho','11.jpg','Carinho e acolhimento','Care and welcome','Cariño y acogida','love'],
 ['concentracao','12.jpg','Concentração','Focus','Concentración','happy']];
function emotionOf(id){return EMOTIONS.find(function(e){return e[0]===id;})||EMOTIONS[0];}
function emotionName(e){return lang()==='en'?e[3]:(lang()==='es'?e[4]:e[2]);}
function emotionSrc(id){return (window.LUNEXIA_EMOTION_IMAGES||{})[emotionOf(id)[0]]||'';}
function defaultName(gender){return gender==='male'?'Robotinho':'Robotinha';}
function outfitList(gender){
 var female=[
  ['dress',L('Vestido orbital','Orbital dress','Vestido orbital')],
  ['gown',L('Vestido de gala','Gala gown','Vestido de gala')],
  ['top',L('Blusa com estrela','Star blouse','Blusa con estrella')]];
 var base=[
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
 return gender==='male'?base:female.concat(base);}
function migrate(raw){
 var c=Object.assign({},DEFAULTS,raw||{});
 c.gender=c.gender==='male'?'male':'female';
 if(!c.name||c.name==='Lunia'||c.name==='Robotinha'||c.name==='Robotinho')
  c.name=defaultName(c.gender);
 if(!outfitList(c.gender).some(function(o){return o[0]===c.outfit;}))
  c.outfit=c.gender==='male'?'blazer':'dress';
 /* Migração do criador humano antigo para as paletas da robotinha. */
 if(raw&&(raw.skin||raw.hairStyle||raw.glasses)){
  var p=PALETTES[c.gender];
  c.shell=p.shell;c.eyeColor=p.eyeColor;c.accessory=p.accessory;
  if(!raw.outfitColor||raw.outfitColor==='#4f46e5')c.outfitColor=p.outfitColor;
 }
 delete c.skin;delete c.hairStyle;delete c.hairColor;delete c.glasses;
 delete c.background;delete c.useAvatar;
 c.name=String(c.name||defaultName(c.gender)).replace(/[\u0000-\u001f\u007f]/g,'').slice(0,40);
 c.phrase=String(c.phrase||'').slice(0,180);
 if(!['lunexia','anime','manga'].includes(c.style))c.style='lunexia';
 if(!['happy','love','wink','surprised'].includes(c.expression))c.expression='happy';
 c.emotion=emotionOf(c.emotion)[0];
 if(!['moon','star','heart','bow','none'].includes(c.accessory))c.accessory=PALETTES[c.gender].accessory;
 if(!['warm','professional','playful','calm','teacher'].includes(c.personality))c.personality='warm';
 ['outfitColor','shell','eyeColor'].forEach(function(k){
  if(!/^#[0-9a-f]{6}$/i.test(String(c[k]||'')))c[k]=PALETTES[c.gender][k]||DEFAULTS[k];});
 c.customized=!!c.customized;
 return c;}
function read(id){
 try{return migrate(JSON.parse(localStorage.getItem(key(id))||'{}'));}
 catch(e){return migrate({});}}
function robotData(c){return {gender:c.gender,outfit:c.outfit,color:c.outfitColor,
 shell:c.shell,eyeColor:c.eyeColor,accessory:c.accessory,
 expression:c.expression,style:c.style,emotion:c.emotion};}
function save(data,id){
 data=migrate(data);data.customized=true;
 try{localStorage.setItem(key(id),JSON.stringify(data));}catch(e){}
 window.LUNEXIA_AI_CHARACTER=data;
 if(window.LunexiaRobotinha)window.LunexiaRobotinha.save(robotData(data));
 document.dispatchEvent(new CustomEvent('lunexia:characterchange',{detail:data}));
 applyAvatar(data);return data;}
function personalityLabel(v){
 return {warm:L('Acolhedora e animada','Warm and cheerful','Acogedora y animada'),
  professional:L('Profissional e direta','Professional and direct','Profesional y directa'),
  playful:L('Divertida e criativa','Playful and creative','Divertida y creativa'),
  calm:L('Calma e paciente','Calma e paciente','Calma y paciente'),
  teacher:L('Professora passo a passo','Step-by-step teacher','Profesora paso a paso')}[v]||v;}
function svg(c){
 c=migrate(c||{});
 if(window.LunexiaRobotinha)return window.LunexiaRobotinha.svg(robotData(c));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="'+esc(c.name)+'"></svg>';}
function dataUrl(c){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(c));}
var officialSrc='';
function applyAvatar(c){
 /* Quando a cliente cria a IA dela, é essa IA (emoção escolhida, articulada)
    que aparece automaticamente em todo o site e no app. Sem criação,
    fica a Lunia oficial modelo 2. */
 c=migrate(c||read());
 var img=document.querySelector('.lunia-fab img')||document.querySelector('#luniaOfficialImg');
 var cand=img?img.getAttribute('src')||'':'';
 if(cand.indexOf('data:image/jpeg')===0&&!img.classList.contains('lx-client-ai-live'))officialSrc=cand;
 var clientSrc=c.customized?emotionSrc(c.emotion):'';
 var src=clientSrc||officialSrc;
 if(src)document.querySelectorAll(
  '#avatarInitial img,.lx-lunia-photo,.lx-show-lunia,.lunia-head>img,.lunia-fab img,.lx-top-client-ai img,.lx-robotinha-img,[data-lx-robotinha]'
 ).forEach(function(el){
  if(el.tagName!=='IMG')return;
  if(el.getAttribute('src')!==src)el.src=src;
  el.classList.toggle('lx-client-ai-live',!!clientSrc);
  if(clientSrc){el.alt=c.name+' · '+emotionName(emotionOf(c.emotion));el.title=c.name;}
 });
 window.LUNEXIA_AI_CHARACTER=c;
}
function options(list,value){
 return list.map(function(o){return '<option value="'+esc(o[0])+'"'+
  (value===o[0]?' selected':'')+'>'+esc(o[1])+'</option>';}).join('');}
function field(label,control,full){
 return '<div class="field'+(full?' full':'')+'"><label>'+esc(label)+'</label>'+control+'</div>';}
function swatches(target,colors,value){
 return '<div class="lx-skin-swatches" role="group">'+colors.map(function(color){
  return '<button type="button" class="lx-skin'+(value===color?' is-selected':'')+
   '" data-swatch-target="'+target+'" data-swatch="'+color+'" style="background:'+color+
   '" aria-label="'+color+'"></button>';}).join('')+'</div>';}
function renderInto(host,opts){
 opts=opts||{};if(!host)return;
 var id=opts.accountId||accountId();
 var c=read(id);
 var outfitColors=['#7c3aed','#4f46e5','#db2777','#0ea5e9','#f59e0b','#d97706','#b45309','#10b981','#1e293b','#f8fafc'];
 var shellColors=['#ede9fe','#ddd6fe','#fbcfe8','#bfdbfe','#f7c873','#fbbf24','#f59e0b','#fef3c7','#e2e8f0','#1e293b'];
 host.innerHTML='<div class="lx-character lx-character-robotinha">'+
  '<div class="lx-character-preview"><div class="lx-character-stage lx-robotinha-stage" data-char-stage></div>'+
  '<div class="lx-character-name" data-char-name></div>'+
  '<div class="lx-character-personality" data-char-personality></div></div>'+
  '<form class="lx-character-form" data-char-form>'+
  field(L('Nome','Name','Nombre'),
   '<input data-char="name" maxlength="40" value="'+esc(c.name)+'" autocomplete="off">')+
  field(L('Feminino ou masculino','Female or male','Femenino o masculino'),
   '<select data-char="gender">'+options([
    ['female',L('Feminino · cor original','Female · original colors','Femenino · color original')],
    ['male',L('Masculino · paleta dourada','Male · golden palette','Masculino · paleta dorada')]],
    c.gender)+'</select>',true)+
  field(L('Estilo','Style','Estilo'),'<select data-char="style">'+options([
   ['lunexia','Lunexia'],['anime','Anime'],['manga',L('Mangá','Manga','Manga')]],c.style)+'</select>')+
  field(L('Expressão','Expression','Expresión'),'<select data-char="expression">'+options([
   ['happy',L('Feliz','Happy','Feliz')],['love',L('Apaixonada','In love','Enamorada')],
   ['wink',L('Piscando','Winking','Guiñando')],['surprised',L('Surpresa','Surprised','Sorprendida')]],
   c.expression)+'</select>')+
  field(L('Emoção da robotinha — toque para escolher','Little robot emotion — tap to choose','Emoción de la robotita — toca para elegir'),
   '<input type="hidden" data-char="emotion" value="'+esc(c.emotion)+'"><div class="lx-emotion-grid" role="radiogroup" aria-label="'+esc(L('Emoções da robotinha','Little robot emotions','Emociones de la robotita'))+'">'+
   EMOTIONS.map(function(e){return '<button type="button" role="radio" aria-checked="'+(c.emotion===e[0])+'" data-emotion="'+e[0]+'" class="lx-emotion-card'+(c.emotion===e[0]?' is-selected':'')+'"><img src="'+emotionSrc(e[0])+'" alt="" loading="lazy"><span>'+esc(emotionName(e))+'</span></button>';}).join('')+'</div>',true)+
  field(L('Roupa','Outfit','Ropa'),
   '<select data-char="outfit">'+options(outfitList(c.gender),c.outfit)+'</select>',true)+
  field(L('Cor da roupa','Outfit color','Color de la ropa'),
   swatches('outfitColor',outfitColors,c.outfitColor)+
   '<input type="color" data-char="outfitColor" value="'+esc(c.outfitColor)+'">',true)+
  field(L('Cor da carcaça','Shell color','Color de la carcasa'),
   swatches('shell',shellColors,c.shell)+
   '<input type="color" data-char="shell" value="'+esc(c.shell)+'">',true)+
  field(L('Cor dos olhos','Eye color','Color de ojos'),
   '<input type="color" data-char="eyeColor" value="'+esc(c.eyeColor)+'">')+
  field(L('Acessório da antena','Antenna accessory','Accesorio de la antena'),
   '<select data-char="accessory">'+options([
    ['moon',L('Lua dourada','Golden moon','Luna dorada')],
    ['star',L('Estrela dourada','Golden star','Estrella dorada')],
    ['heart',L('Coração','Heart','Corazón')],['bow',L('Laço','Bow','Lazo')],
    ['none',L('Bolinha','Little ball','Bolita')]],c.accessory)+'</select>')+
  field(L('Personalidade / jeito de falar','Personality / speaking style','Personalidad / forma de hablar'),
   '<select data-char="personality">'+options([
    ['warm',personalityLabel('warm')],['professional',personalityLabel('professional')],
    ['playful',personalityLabel('playful')],['calm',personalityLabel('calm')],
    ['teacher',personalityLabel('teacher')]],c.personality)+'</select>',true)+
  field(L('Frase de apresentação (opcional)','Intro phrase (optional)','Frase de presentación (opcional)'),
   '<textarea data-char="phrase" maxlength="180" placeholder="'+
   L('Ex.: Oi! Vamos criar juntas?','E.g. Hi! Shall we create together?','Ej.: ¡Hola! ¿Creamos juntas?')+
   '">'+esc(c.phrase||'')+'</textarea>',true)+
  '<div class="lx-character-actions full">'+
  '<button type="submit" class="primary-btn" data-char-save>'+(opts.signup?
    L('Salvar robotinha e continuar','Save little robot and continue','Guardar robotita y continuar'):
    L('Salvar robotinha','Save little robot','Guardar robotita'))+'</button>'+
  (opts.signup?'<button type="button" class="lx-set-secondary" data-char-skip>'+
    L('Pular por agora','Skip for now','Saltar por ahora')+'</button>':'')+
  '<button type="button" class="lx-set-secondary" data-char-download>'+L('Baixar PNG sem fundo','Download transparent PNG','Descargar PNG sin fondo')+'</button>'+
  '<button type="button" class="lx-set-secondary" data-char-download-svg>'+L('Baixar SVG sem fundo','Download transparent SVG','Descargar SVG sin fondo')+'</button>'+
  '<button type="button" class="lx-set-secondary" data-char-random>'+L('Surpreenda-me','Surprise me','Sorpréndeme')+'</button>'+
  '<button type="button" class="lx-set-danger" data-char-restore>'+L('Restaurar Robotinha padrão','Restore default Robotinha','Restaurar Robotita predeterminada')+'</button>'+
  '</div><div class="lx-character-status full" data-char-status role="status" aria-live="polite" hidden></div>'+
  '</form></div>';
 function input(name){return host.querySelector('[data-char="'+name+'"]');}
 function current(){
  var out=Object.assign({},c);
  host.querySelectorAll('[data-char]').forEach(function(el){out[el.dataset.char]=el.value;});
  out.name=(out.name||'').trim()||defaultName(out.gender);
  return migrate(out);
 }
 function markSwatches(data){
  host.querySelectorAll('[data-swatch]').forEach(function(btn){
   btn.classList.toggle('is-selected',data[btn.dataset.swatchTarget]===btn.dataset.swatch);});}
 function preview(){
  var data=current();
  host.querySelector('[data-char-stage]').innerHTML='<img class="lx-emotion-preview" src="'+emotionSrc(data.emotion)+'" alt="'+esc(emotionName(emotionOf(data.emotion)))+'">';
  host.querySelector('[data-char-name]').textContent=data.name;
  host.querySelector('[data-char-personality]').textContent=
   emotionName(emotionOf(data.emotion))+' · '+personalityLabel(data.personality)+(data.phrase?' · “'+data.phrase+'”':'');
  var saveBtn=host.querySelector('[data-char-save]');
  if(saveBtn&&!opts.signup)saveBtn.textContent=data.gender==='male'?
   L('Salvar robotinho','Save little robot','Guardar robotito'):
   L('Salvar robotinha','Save little robot','Guardar robotita');
  markSwatches(data);
  return data;
 }
 host.querySelectorAll('[data-char]').forEach(function(el){
  el.addEventListener('input',preview);el.addEventListener('change',preview);});
 host.querySelectorAll('[data-swatch]').forEach(function(btn){
  btn.addEventListener('click',function(){
   input(btn.dataset.swatchTarget).value=btn.dataset.swatch;preview();});});
 host.querySelectorAll('[data-emotion]').forEach(function(btn){
  btn.addEventListener('click',function(){
   input('emotion').value=btn.dataset.emotion;
   input('expression').value=emotionOf(btn.dataset.emotion)[5];
   host.querySelectorAll('[data-emotion]').forEach(function(x){
    var on=x===btn;x.classList.toggle('is-selected',on);x.setAttribute('aria-checked',on);});
   preview();status(L('Emoção escolhida: ','Emotion chosen: ','Emoción elegida: ')+emotionName(emotionOf(btn.dataset.emotion))+L('. Toque em Salvar robotinha para guardar.','. Tap Save little robot to keep it.','. Toca Guardar robotita para guardarla.'));});});
 input('gender').addEventListener('change',function(){
  var gender=input('gender').value,p=PALETTES[gender];
  var outfitSel=input('outfit'),oldOutfit=outfitSel.value;
  outfitSel.innerHTML=options(outfitList(gender),oldOutfit);
  if(!outfitList(gender).some(function(o){return o[0]===oldOutfit;}))
   outfitSel.value=gender==='male'?'blazer':'dress';
  input('shell').value=p.shell;
  input('outfitColor').value=p.outfitColor;
  input('eyeColor').value=p.eyeColor;
  input('accessory').value=p.accessory;
  if(['','Lunia','Robotinha','Robotinho'].includes(input('name').value.trim()))
   input('name').value=defaultName(gender);
  preview();
 });
 preview();
 function status(msg){var el=host.querySelector('[data-char-status]');
  el.textContent=msg;el.hidden=false;}
 host.querySelector('[data-char-form]').addEventListener('submit',function(e){
  e.preventDefault();var data=save(preview(),id);
  status(data.gender==='male'?
   L('Robotinho salvo nesta conta, na paleta dourada. ✨','Little robot saved to this account, in the golden palette. ✨','Robotito guardado en esta cuenta, en la paleta dorada. ✨'):
   L('Robotinha salva nesta conta, nas cores originais. 🌙','Little robot saved to this account, in the original colors. 🌙','Robotita guardada en esta cuenta, en los colores originales. 🌙'));
  if(opts.onDone)opts.onDone(data);
 });
 var skip=host.querySelector('[data-char-skip]');
 if(skip)skip.addEventListener('click',function(){if(opts.onDone)opts.onDone(null);});
 host.querySelector('[data-char-download]').addEventListener('click',function(){
  var data=preview(),img=new Image();
  img.onload=function(){
   var canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;
   canvas.getContext('2d').drawImage(img,0,0,1024,1024);
   var a=document.createElement('a');a.download=(data.name||'robotinha')+'-sem-fundo.png';
   a.href=canvas.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();
   status(L('PNG sem fundo baixado.','Transparent PNG downloaded.','PNG sin fondo descargado.'));};
  img.src=dataUrl(data);
 });
 host.querySelector('[data-char-download-svg]').addEventListener('click',function(){
  var data=preview(),a=document.createElement('a');
  a.href=dataUrl(data);a.download=(data.name||'robotinha')+'-sem-fundo.svg';
  document.body.appendChild(a);a.click();a.remove();
  status(L('SVG sem fundo baixado.','Transparent SVG downloaded.','SVG sin fondo descargado.'));
 });
 host.querySelector('[data-char-random]').addEventListener('click',function(){
  var pick=function(a){return a[Math.floor(Math.random()*a.length)];};
  var gender=pick(['female','male']);
  input('gender').value=gender;
  input('gender').dispatchEvent(new Event('change'));
  var values={
   style:pick(['lunexia','anime','manga']),
   emotion:pick(EMOTIONS.map(function(e){return e[0];})),expression:pick(['happy','love','wink','surprised']),
   outfit:pick(outfitList(gender).map(function(o){return o[0];})),
   outfitColor:gender==='male'?pick(['#b45309','#d97706','#92400e','#1e293b','#7c2d12']):
    pick(['#7c3aed','#4f46e5','#db2777','#0ea5e9','#9333ea']),
   shell:gender==='male'?pick(['#f7c873','#fbbf24','#f59e0b','#fef3c7']):
    pick(['#ede9fe','#ddd6fe','#fbcfe8','#bfdbfe']),
   eyeColor:gender==='male'?pick(['#92400e','#b45309','#78350f']):
    pick(['#6d28d9','#2563eb','#db2777','#059669']),
   accessory:gender==='male'?pick(['star','moon','none']):pick(['moon','heart','bow','star']),
   personality:pick(['warm','professional','playful','calm','teacher'])};
  Object.keys(values).forEach(function(k){if(input(k))input(k).value=values[k];});
  host.querySelectorAll('[data-emotion]').forEach(function(x){var on=x.dataset.emotion===input('emotion').value;x.classList.toggle('is-selected',on);x.setAttribute('aria-checked',on);});preview();status(L('Novo visual sorteado. Salve se amar. ✨','New look rolled. Save it if you love it. ✨','Nuevo visual sorteado. Guárdalo si te encanta. ✨'));
 });
 host.querySelector('[data-char-restore]').addEventListener('click',function(){
  try{localStorage.removeItem(key(id));}catch(e){}
  var data=migrate({});
  window.LUNEXIA_AI_CHARACTER=data;
  if(window.LunexiaRobotinha)window.LunexiaRobotinha.save(robotData(data));
  applyAvatar(data);renderInto(host,opts);
  var fresh=host.querySelector('[data-char-status]');
  if(fresh){fresh.textContent=L('Robotinha padrão restaurada, nas cores originais.','Default Robotinha restored, in the original colors.','Robotita predeterminada restaurada, en los colores originales.');fresh.hidden=false;}
 });
 return host;
}
function init(){
 applyAvatar(read());
 [700,1800,3400].forEach(function(ms){setTimeout(function(){applyAvatar(read());},ms);});
 if(window.MutationObserver&&document.body){
  var pending=false;
  new MutationObserver(function(){
   if(pending)return;pending=true;
   setTimeout(function(){pending=false;applyAvatar(read());},250);
  }).observe(document.body,{childList:true,subtree:true});
 }
 document.addEventListener('lunexia:characterchange',function(e){applyAvatar(e.detail);});
}
window.LunexiaCharacter={renderInto:renderInto,read:read,save:save,svg:svg,emotions:EMOTIONS,emotionSrc:emotionSrc,
 dataUrl:dataUrl,applyAvatar:applyAvatar,defaults:DEFAULTS,palettes:PALETTES};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
