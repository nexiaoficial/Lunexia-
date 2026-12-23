/* Lunexia v129 · LX129-AA-8M4Q2 · Criadora: Amanda Ashiley · Todos os direitos reservados. */
/* Lunexia — robotinha/robotinho sem fundo, com opções próprias editáveis.
   Feminino: cores originais (lilás/roxo). Masculino: paleta dourada. */
(function(){'use strict';if(window.LunexiaRobotinha)return;
var KEY='lunexia.robotinha.outfit';
var OUTFITS=[['dress','Vestido orbital'],['gown','Vestido de gala'],['top','Blusa com estrela'],
 ['blazer','Blazer Lunexia'],['suit','Terno elegante'],['shirt','Camisa social'],
 ['tshirt','Camiseta com lua'],['hoodie','Moletom lunar'],['jacket','Jaqueta jeans'],
 ['leather','Jaqueta de couro'],['sweater','Suéter com lua'],['vest','Colete orbital'],
 ['uniform','Uniforme Lunexia']];
var COLORS=['#7c3aed','#4f46e5','#db2777','#0ea5e9','#f59e0b','#d97706','#10b981','#1e293b','#f8fafc'];
var DEFAULTS={gender:'female',outfit:'dress',color:'#7c3aed',shell:'#ede9fe',
 eyeColor:'#6d28d9',accessory:'moon',expression:'happy',style:'lunexia',emotion:'alegria'};
var PALETTES={
 female:{shell:'#ede9fe',color:'#7c3aed',eyeColor:'#6d28d9',accessory:'moon'},
 male:{shell:'#f7c873',color:'#b45309',eyeColor:'#92400e',accessory:'star'}};
function hex(v,fb){return /^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):fb}
function clean(v){
 v=Object.assign({},DEFAULTS,v||{});
 v.gender=v.gender==='male'?'male':'female';
 if(!OUTFITS.some(function(o){return o[0]===v.outfit}))v.outfit=DEFAULTS.outfit;
 var pal=PALETTES[v.gender];
 v.color=hex(v.color,pal.color);v.shell=hex(v.shell,pal.shell);v.eyeColor=hex(v.eyeColor,pal.eyeColor);
 if(['moon','star','heart','bow','none'].indexOf(v.accessory)<0)v.accessory=pal.accessory;
 if(['happy','love','wink','surprised'].indexOf(v.expression)<0)v.expression='happy';
 if(!/^[a-z]+$/.test(String(v.emotion||'')))v.emotion='alegria';
 if(['lunexia','anime','manga'].indexOf(v.style)<0)v.style='lunexia';
 return v;
}
function read(){try{return clean(JSON.parse(localStorage.getItem(KEY)||'{}'))}
 catch(e){return clean({})}}
function save(v){try{localStorage.setItem(KEY,JSON.stringify(clean(Object.assign(read(),v||{}))))}catch(e){}apply()}
function esc(s){return String(s||'').replace(/[&<>"]/g,'')}
function svg(v){v=clean(Object.assign(read(),v||{}));
 var male=v.gender==='male';
 var c=v.color||(male?PALETTES.male.color:PALETTES.female.color);
 var shell=v.shell||(male?PALETTES.male.shell:PALETTES.female.shell);
 var eye=v.eyeColor||(male?PALETTES.male.eyeColor:PALETTES.female.eyeColor);
 var gold='#f7c873',dark=male?'#4a2c07':'#241a4d';
 var ear=male?'#f59e0b':'#c4b5fd',arm=male?'#fbbf24':'#c4b5fd';
 var body='',moon='<path d="M208 300a20 20 0 1 0 14 28 15 15 0 1 1-14-28Z" fill="'+gold+'"/>';
 var torso='<path d="M112 370q8-96 54-118l34 34 34-34q46 22 54 118Z" fill="'+c+'"/>';
 if(v.outfit==='dress'||v.outfit==='gown')body='<path d="M150 252h100l'+(v.outfit==='gown'?'72':'52')+' 118H'+(v.outfit==='gown'?'78':'98')+'Z" fill="'+c+'"/><path d="M150 252q50 30 100 0l8 24q-58 28-116 0Z" fill="'+gold+'"/><g fill="#fff"><circle cx="168" cy="322" r="4"/><circle cx="228" cy="340" r="4"/><circle cx="200" cy="306" r="3"/></g>';
 else if(v.outfit==='blazer'||v.outfit==='suit')body=torso+'<path d="M162 252l38 44 38-44-12 118h-52Z" fill="#ede9fe"/>'+(v.outfit==='suit'?'<path d="M193 292h14l-7 48Z" fill="#312e81"/><circle cx="200" cy="286" r="7" fill="'+gold+'"/>':'<path d="M162 252l38 44-18 74h-62q4-82 42-118Z" fill="rgba(255,255,255,.18)"/>');
 else if(v.outfit==='shirt')body=torso+'<path d="M164 252l36 32 36-32-10 22-26 16-26-16Z" fill="#ede9fe"/><path d="M200 292v78" stroke="rgba(30,27,75,.5)" stroke-width="4"/><g fill="'+gold+'"><circle cx="200" cy="312" r="4"/><circle cx="200" cy="334" r="4"/><circle cx="200" cy="356" r="4"/></g>';
 else if(v.outfit==='hoodie')body=torso+'<path d="M160 258q40 30 80 0l-10 38q-30 16-60 0Z" fill="rgba(255,255,255,.22)"/><path d="M184 298v32M216 298v32" stroke="'+gold+'" stroke-width="7" stroke-linecap="round"/><rect x="164" y="334" width="72" height="28" rx="10" fill="rgba(0,0,0,.18)"/>';
 else if(v.outfit==='uniform')body='<path d="M112 370q8-96 54-118h68q46 22 54 118Z" fill="'+c+'"/><path d="M150 252h100l6 26H144Z" fill="#312e81"/><circle cx="200" cy="326" r="28" fill="none" stroke="'+gold+'" stroke-width="5"/><path d="M208 308a18 18 0 1 0 13 25 14 14 0 1 1-13-25Z" fill="'+gold+'"/>';
 else if(v.outfit==='jacket'||v.outfit==='leather')body=torso+'<path d="M200 286v84" stroke="'+gold+'" stroke-width="5" stroke-dasharray="8 6"/><path d="M158 252l42 34 42-34-14 30h-56Z" fill="rgba(0,0,0,.28)"/><path d="M164 252l36 118h-44q-8-70 8-118Z" fill="rgba(255,255,255,.15)"/>';
 else if(v.outfit==='vest')body='<path d="M112 370q8-96 54-118l34 36 34-36q46 22 54 118Z" fill="#ede9fe"/><path d="M140 262l34 30-12 78h-48q4-70 26-108Z" fill="'+c+'"/><path d="M260 262l-34 30 12 78h48q-4-70-26-108Z" fill="'+c+'"/>'+moon;
 else if(v.outfit==='top')body=torso+'<path d="M156 254q44 34 88 0l-6 28q-38 22-76 0Z" fill="rgba(255,255,255,.22)"/><path d="M200 298l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2Z" fill="'+gold+'"/>';
 else body=torso+'<path d="M162 252q38 28 76 0l-8 24q-30 16-60 0Z" fill="rgba(255,255,255,.25)"/>'+moon;
 var accessory='';
 if(v.accessory==='moon')accessory='<path d="M216 22a26 26 0 1 0 18 36 20 20 0 1 1-18-36Z" fill="'+gold+'"/>';
 else if(v.accessory==='star')accessory='<path d="M200 14l8 20 21 3-15 15 4 21-18-10-18 10 4-21-15-15 21-3Z" fill="'+gold+'" stroke="'+dark+'" stroke-width="3"/>';
 else if(v.accessory==='heart')accessory='<path d="M200 66C176 44 160 30 160 16c0-10 18-14 28-4l12 12 12-12c10-10 28-6 28 4 0 14-16 28-40 50Z" fill="#ec4899" stroke="'+dark+'" stroke-width="3" transform="translate(0,6) scale(.92) translate(17,0)"/>';
 else if(v.accessory==='bow')accessory='<g fill="#db2777" stroke="'+dark+'" stroke-width="3"><path d="M200 48L158 26q-14 22 0 44Z"/><path d="M200 48l42-22q14 22 0 44Z"/><circle cx="200" cy="48" r="10" fill="'+gold+'"/></g>';
 else accessory='<circle cx="200" cy="48" r="11" fill="'+gold+'" stroke="'+dark+'" stroke-width="3"/>';
 var eyes='';
 if(v.expression==='love')eyes='<g fill="#ec4899"><path d="M168 178c-22-20-34-30-34-42 0-9 15-13 24-4l10 10 10-10c9-9 24-5 24 4 0 12-12 22-34 42Z"/><path d="M232 178c-22-20-34-30-34-42 0-9 15-13 24-4l10 10 10-10c9-9 24-5 24 4 0 12-12 22-34 42Z"/></g>';
 else if(v.expression==='wink')eyes='<circle cx="168" cy="158" r="17" fill="#fff"/><circle cx="168" cy="160" r="9" fill="'+eye+'"/><circle cx="172" cy="154" r="3" fill="#fff"/><path d="M216 158q16-12 32 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>';
 else if(v.expression==='surprised')eyes='<circle cx="168" cy="158" r="19" fill="#fff"/><circle cx="232" cy="158" r="19" fill="#fff"/><circle cx="168" cy="160" r="8" fill="'+eye+'"/><circle cx="232" cy="160" r="8" fill="'+eye+'"/><circle cx="172" cy="152" r="3" fill="#fff"/><circle cx="236" cy="152" r="3" fill="#fff"/>';
 else eyes='<circle cx="168" cy="158" r="17" fill="#fff"/><circle cx="232" cy="158" r="17" fill="#fff"/><circle cx="168" cy="160" r="9" fill="'+eye+'"/><circle cx="232" cy="160" r="9" fill="'+eye+'"/><circle cx="172" cy="154" r="3" fill="#fff"/><circle cx="236" cy="154" r="3" fill="#fff"/>';
 var mouth=v.expression==='surprised'
  ?'<ellipse cx="200" cy="202" rx="13" ry="16" fill="'+gold+'"/>'
  :'<path d="M178 196q22 18 44 0" fill="none" stroke="'+gold+'" stroke-width="7" stroke-linecap="round"/>';
 var fx='';
 if(v.style==='lunexia')fx='<ellipse cx="200" cy="205" rx="178" ry="64" fill="none" stroke="'+gold+'" stroke-width="4" transform="rotate(-16 200 205)"/><g fill="'+gold+'"><path d="M42 92l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/><path d="M348 262l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/></g>';
 else if(v.style==='anime')fx='<g fill="rgba(255,255,255,.85)"><circle cx="52" cy="96" r="5"/><circle cx="350" cy="88" r="6"/><circle cx="360" cy="302" r="5"/></g>';
 else if(v.style==='manga')fx='<g stroke="rgba(124,58,237,.55)" stroke-width="5" stroke-linecap="round"><path d="M18 76l48 20M382 76l-48 20M18 326l48-20M382 326l-48-20"/></g>';
 var lashes=male?'':'<path d="M146 142l-12-9M254 142l12-9" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
 var blush=male?'':'<ellipse cx="146" cy="192" rx="14" ry="8" fill="rgba(244,114,182,.55)"/><ellipse cx="254" cy="192" rx="14" ry="8" fill="rgba(244,114,182,.55)"/>';
 var bowtie=male?'<g fill="'+gold+'" stroke="'+dark+'" stroke-width="3"><path d="M200 262l-34-16v32Z"/><path d="M200 262l34-16v32Z"/><circle cx="200" cy="262" r="8"/></g>':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="'+(male?'Robotinho':'Robotinha')+' da Lunexia sem fundo">'
 +'<style>.lx-j{transform-box:fill-box}@keyframes lxBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}@keyframes lxHead{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes lxArmL{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-16deg)}}@keyframes lxArmR{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(14deg)}}@keyframes lxLegL{0%,100%{transform:rotate(4deg)}50%{transform:rotate(-5deg)}}@keyframes lxLegR{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(4deg)}}@keyframes lxAnt{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}.lx-body{animation:lxBob 3.2s ease-in-out infinite}.lx-head{transform-origin:50% 92%;animation:lxHead 3.2s ease-in-out infinite}.lx-arm-l{transform-origin:88% 12%;animation:lxArmL 1.8s ease-in-out infinite}.lx-arm-r{transform-origin:12% 12%;animation:lxArmR 1.8s ease-in-out infinite}.lx-leg-l{transform-origin:50% 4%;animation:lxLegL 2.4s ease-in-out infinite}.lx-leg-r{transform-origin:50% 4%;animation:lxLegR 2.4s ease-in-out infinite}.lx-ant{transform-origin:50% 96%;animation:lxAnt 2.2s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.lx-j{animation:none!important}}</style><g class="lx-j lx-body">'
 +'<g class="lx-j lx-ant"><path d="M200 58v34" stroke="'+gold+'" stroke-width="8" stroke-linecap="round"/>'+accessory+'</g>'
 +'<g class="lx-j lx-head"><circle cx="104" cy="158" r="22" fill="'+ear+'" stroke="'+dark+'" stroke-width="5"/><circle cx="296" cy="158" r="22" fill="'+ear+'" stroke="'+dark+'" stroke-width="5"/>'
 +'<rect x="108" y="88" width="184" height="156" rx="64" fill="'+shell+'" stroke="'+dark+'" stroke-width="6"/>'
 +'<rect x="128" y="108" width="144" height="116" rx="48" fill="#1b2450"/>'
 +eyes+lashes+blush+mouth+'</g>'
 +'<g class="lx-j lx-arm-l"><path d="M118 282q-52-8-62-58" fill="none" stroke="'+arm+'" stroke-width="24" stroke-linecap="round"/><circle cx="54" cy="216" r="17" fill="'+shell+'" stroke="'+dark+'" stroke-width="5"/></g>'
 +'<g class="lx-j lx-arm-r"><path d="M282 282q46 14 58 52" fill="none" stroke="'+arm+'" stroke-width="24" stroke-linecap="round"/><circle cx="344" cy="340" r="17" fill="'+shell+'" stroke="'+dark+'" stroke-width="5"/></g>'
 +'<g class="lx-j lx-leg-l"><path d="M172 362v22" stroke="'+arm+'" stroke-width="20" stroke-linecap="round"/><ellipse cx="166" cy="390" rx="20" ry="9" fill="'+dark+'"/></g>'
 +'<g class="lx-j lx-leg-r"><path d="M228 362v22" stroke="'+arm+'" stroke-width="20" stroke-linecap="round"/><ellipse cx="234" cy="390" rx="20" ry="9" fill="'+dark+'"/></g>'
 +body+bowtie+fx+'</g></svg>';}
function dataUrl(v){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(v))}
var EMOTION_FILES={alegria:'01.jpg',inspiracao:'02.jpg',orgulho:'03.jpg',confianca:'04.jpg',diversao:'05.jpg',empolgacao:'06.jpg',criatividade:'07.jpg',seguranca:'08.jpg',calma:'09.jpg',comemoracao:'10.jpg',carinho:'11.jpg',concentracao:'12.jpg'};
function emotionSrc(v){v=clean(Object.assign(read(),v||{}));return (window.LUNEXIA_EMOTION_IMAGES||{})[v.emotion]||''}
function apply(){var src=emotionSrc();document.querySelectorAll('.lx-robotinha-img,[data-lx-robotinha]').forEach(function(img){img.src=src;img.style.background='transparent';img.classList.add('lx-client-ai-live')});}
function editor(host){if(!host||host.querySelector('.lx-robot-editor'))return;var v=read();
 var box=document.createElement('section');box.className='lx-robot-editor';
 box.innerHTML='<h3>🤖 Robotinha</h3><p>Feminina nas cores originais ou masculino na paleta dourada, sem fundo.</p>'
 +'<div class="lx-robot-preview"><img data-lx-robotinha alt="Robotinha da Lunexia sem fundo"></div>'
 +'<div class="lx-robot-outfits" role="group" aria-label="Feminino ou masculino">'
 +'<button type="button" data-robot-gender="female" class="'+(v.gender!=='male'?'is-selected':'')+'">Feminino · cor original</button>'
 +'<button type="button" data-robot-gender="male" class="'+(v.gender==='male'?'is-selected':'')+'">Masculino · paleta dourada</button></div>'
 +'<div class="lx-robot-outfits" role="group" aria-label="Roupas da robotinha">'
 +OUTFITS.map(function(o){return'<button type="button" data-robot-outfit="'+o[0]+'" class="'+(v.outfit===o[0]?'is-selected':'')+'">'+o[1]+'</button>'}).join('')+'</div>'
 +'<div class="lx-robot-colors" role="group" aria-label="Cores da roupa">'
 +COLORS.map(function(c){return'<button type="button" data-robot-color="'+c+'" class="'+(v.color===c?'is-selected':'')+'" style="background:'+c+'" aria-label="Cor '+c+'"></button>'}).join('')
 +'<input type="color" data-robot-custom value="'+esc(v.color)+'" aria-label="Cor personalizada"></div>'
 +'<button type="button" class="lx-robot-download">Baixar sem fundo (SVG)</button>';
 host.appendChild(box);apply();
 box.querySelectorAll('[data-robot-gender]').forEach(function(b){b.onclick=function(){
  v.gender=b.dataset.robotGender;Object.assign(v,PALETTES[v.gender]);save(v);
  box.querySelectorAll('[data-robot-gender]').forEach(function(x){x.classList.toggle('is-selected',x===b)});
  box.querySelector('[data-robot-custom]').value=v.color;}});
 box.querySelectorAll('[data-robot-outfit]').forEach(function(b){b.onclick=function(){v.outfit=b.dataset.robotOutfit;save(v);box.querySelectorAll('[data-robot-outfit]').forEach(function(x){x.classList.toggle('is-selected',x===b)})}});
 box.querySelectorAll('[data-robot-color]').forEach(function(b){b.onclick=function(){v.color=b.dataset.robotColor;save(v);box.querySelector('[data-robot-custom]').value=v.color;box.querySelectorAll('[data-robot-color]').forEach(function(x){x.classList.toggle('is-selected',x===b)})}});
 box.querySelector('[data-robot-custom]').addEventListener('input',function(e){v.color=e.target.value;save(v)});
 box.querySelector('.lx-robot-download').onclick=function(){var a=document.createElement('a');a.href=dataUrl(v);a.download='robotinha-lunexia-sem-fundo.svg';a.click()};}
function init(){apply();}
window.LunexiaRobotinha={svg:svg,dataUrl:dataUrl,emotionSrc:emotionSrc,editor:editor,read:read,save:save,
 defaults:DEFAULTS,palettes:PALETTES,outfits:OUTFITS};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
