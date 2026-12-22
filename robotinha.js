/* Lunexia — robotinha sem fundo, com opções de roupa editáveis. */
(function(){'use strict';if(window.LunexiaRobotinha)return;
var KEY='lunexia.robotinha.outfit';
var OUTFITS=[['dress','Vestido orbital'],['blazer','Blazer Lunexia'],['hoodie','Moletom lunar'],['uniform','Uniforme Lunexia'],['gown','Vestido de gala'],['tshirt','Camiseta com lua'],['jacket','Jaqueta'],['sweater','Suéter com lua']];
var COLORS=['#7c3aed','#4f46e5','#db2777','#0ea5e9','#f59e0b','#10b981','#1e293b','#f8fafc'];
function read(){try{return Object.assign({outfit:'dress',color:'#7c3aed'},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{outfit:'dress',color:'#7c3aed'}}}
function save(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}apply()}
function esc(s){return String(s||'').replace(/[&<>"]/g,'')}
function svg(v){v=Object.assign(read(),v||{});var c=v.color,gold='#f7c873',dark='#241a4d';
 var body='';
 if(v.outfit==='dress'||v.outfit==='gown')body='<path d="M150 252h100l'+(v.outfit==='gown'?'72':'52')+' 118H'+(v.outfit==='gown'?'78':'98')+'Z" fill="'+c+'"/><path d="M150 252q50 30 100 0l8 24q-58 28-116 0Z" fill="'+gold+'"/><g fill="#fff"><circle cx="168" cy="322" r="4"/><circle cx="228" cy="340" r="4"/><circle cx="200" cy="306" r="3"/></g>';
 else if(v.outfit==='blazer')body='<path d="M112 370q8-96 54-118l34 36 34-36q46 22 54 118Z" fill="'+c+'"/><path d="M162 252l38 44 38-44-12 118h-52Z" fill="#ede9fe"/><path d="M162 252l38 44-18 74h-62q4-82 42-118Z" fill="rgba(255,255,255,.18)"/>';
 else if(v.outfit==='hoodie')body='<path d="M112 370q8-96 54-118l34 30 34-30q46 22 54 118Z" fill="'+c+'"/><path d="M160 258q40 30 80 0l-10 38q-30 16-60 0Z" fill="rgba(255,255,255,.22)"/><path d="M184 298v32M216 298v32" stroke="'+gold+'" stroke-width="7" stroke-linecap="round"/><rect x="164" y="334" width="72" height="28" rx="10" fill="rgba(0,0,0,.18)"/>';
 else if(v.outfit==='uniform')body='<path d="M112 370q8-96 54-118h68q46 22 54 118Z" fill="'+c+'"/><path d="M150 252h100l6 26H144Z" fill="#312e81"/><circle cx="200" cy="326" r="28" fill="none" stroke="'+gold+'" stroke-width="5"/><path d="M208 308a18 18 0 1 0 13 25 14 14 0 1 1-13-25Z" fill="'+gold+'"/>';
 else if(v.outfit==='jacket')body='<path d="M112 370q8-96 54-118l34 34 34-34q46 22 54 118Z" fill="'+c+'"/><path d="M200 286v84" stroke="'+gold+'" stroke-width="5" stroke-dasharray="8 6"/><path d="M158 252l42 34 42-34-14 30h-56Z" fill="rgba(0,0,0,.28)"/><path d="M164 252l36 118h-44q-8-70 8-118Z" fill="rgba(255,255,255,.15)"/>';
 else body='<path d="M112 370q8-96 54-118l34 28 34-28q46 22 54 118Z" fill="'+c+'"/><path d="M162 252q38 28 76 0l-8 24q-30 16-60 0Z" fill="rgba(255,255,255,.25)"/><path d="M208 300a20 20 0 1 0 14 28 15 15 0 1 1-14-28Z" fill="'+gold+'"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Robotinha da Lunexia">'
 +'<path d="M200 58v34" stroke="'+gold+'" stroke-width="8" stroke-linecap="round"/><path d="M216 22a26 26 0 1 0 18 36 20 20 0 1 1-18-36Z" fill="'+gold+'"/>'
 +'<circle cx="104" cy="158" r="22" fill="#c4b5fd" stroke="'+dark+'" stroke-width="5"/><circle cx="296" cy="158" r="22" fill="#c4b5fd" stroke="'+dark+'" stroke-width="5"/>'
 +'<rect x="108" y="88" width="184" height="156" rx="64" fill="#ede9fe" stroke="'+dark+'" stroke-width="6"/>'
 +'<rect x="128" y="108" width="144" height="116" rx="48" fill="#1b2450"/>'
 +'<circle cx="168" cy="158" r="17" fill="#fff"/><circle cx="232" cy="158" r="17" fill="#fff"/><circle cx="168" cy="160" r="9" fill="#6d28d9"/><circle cx="232" cy="160" r="9" fill="#6d28d9"/><circle cx="172" cy="154" r="3" fill="#fff"/><circle cx="236" cy="154" r="3" fill="#fff"/>'
 +'<ellipse cx="146" cy="192" rx="14" ry="8" fill="rgba(244,114,182,.55)"/><ellipse cx="254" cy="192" rx="14" ry="8" fill="rgba(244,114,182,.55)"/>'
 +'<path d="M178 196q22 18 44 0" fill="none" stroke="'+gold+'" stroke-width="7" stroke-linecap="round"/>'
 +'<path d="M118 282q-52-8-62-58" fill="none" stroke="#c4b5fd" stroke-width="24" stroke-linecap="round"/><circle cx="54" cy="216" r="17" fill="#ede9fe" stroke="'+dark+'" stroke-width="5"/>'
 +'<path d="M282 282q46 14 58 52" fill="none" stroke="#c4b5fd" stroke-width="24" stroke-linecap="round"/><circle cx="344" cy="340" r="17" fill="#ede9fe" stroke="'+dark+'" stroke-width="5"/>'
 +body+'</svg>';}
function dataUrl(v){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(v))}
function apply(){var src=dataUrl();document.querySelectorAll('.lx-robotinha-img,[data-lx-robotinha]').forEach(function(img){img.src=src;img.style.background='transparent'});}
function editor(host){if(!host||host.querySelector('.lx-robot-editor'))return;var v=read();
 var box=document.createElement('section');box.className='lx-robot-editor';
 box.innerHTML='<h3>🤖 Robotinha sem fundo</h3><p>Troque a roupa e a cor dela. Ela fica sem fundo, pronta para usar em qualquer tela.</p>'
 +'<div class="lx-robot-preview"><img data-lx-robotinha alt="Robotinha da Lunexia sem fundo"></div>'
 +'<div class="lx-robot-outfits" role="group" aria-label="Roupas da robotinha">'
 +OUTFITS.map(function(o){return'<button type="button" data-robot-outfit="'+o[0]+'" class="'+(v.outfit===o[0]?'is-selected':'')+'">'+o[1]+'</button>'}).join('')+'</div>'
 +'<div class="lx-robot-colors" role="group" aria-label="Cores da roupa">'
 +COLORS.map(function(c){return'<button type="button" data-robot-color="'+c+'" class="'+(v.color===c?'is-selected':'')+'" style="background:'+c+'" aria-label="Cor '+c+'"></button>'}).join('')
 +'<input type="color" data-robot-custom value="'+esc(v.color)+'" aria-label="Cor personalizada"></div>'
 +'<button type="button" class="lx-robot-download">Baixar robotinha sem fundo (SVG)</button>';
 host.appendChild(box);apply();
 box.querySelectorAll('[data-robot-outfit]').forEach(function(b){b.onclick=function(){v.outfit=b.dataset.robotOutfit;save(v);box.querySelectorAll('[data-robot-outfit]').forEach(function(x){x.classList.toggle('is-selected',x===b)})}});
 box.querySelectorAll('[data-robot-color]').forEach(function(b){b.onclick=function(){v.color=b.dataset.robotColor;save(v);box.querySelector('[data-robot-custom]').value=v.color;box.querySelectorAll('[data-robot-color]').forEach(function(x){x.classList.toggle('is-selected',x===b)})}});
 box.querySelector('[data-robot-custom]').addEventListener('input',function(e){v.color=e.target.value;save(v)});
 box.querySelector('.lx-robot-download').onclick=function(){var a=document.createElement('a');a.href=dataUrl(v);a.download='robotinha-lunexia-sem-fundo.svg';a.click()};}
function init(){apply();document.querySelectorAll('.lx-character').forEach(editor);
 new MutationObserver(function(){apply();document.querySelectorAll('.lx-character').forEach(editor)}).observe(document.body,{childList:true,subtree:true});}
window.LunexiaRobotinha={svg:svg,dataUrl:dataUrl,editor:editor,read:read,save:save};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
