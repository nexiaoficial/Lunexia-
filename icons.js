'use strict';
/* Lunexia — ícones originais dos módulos.
   Identidade exclusiva: vidro azul/roxo/lilás, lua crescente como assinatura
   no canto de cada ícone e anel orbital suave. Nenhum logo de terceiros. */
(function(){
var PALETTE={
 doc:['#2563eb','#7c3aed'],sheet:['#0891b2','#2563eb'],slides:['#7c3aed','#db2777'],
 notes:['#9333ea','#f59e0b'],tasks:['#0ea5e9','#22c55e'],form:['#db2777','#7c3aed'],
 email:['#4f46e5','#06b6d4'],database:['#4338ca','#0891b2'],design:['#a21caf','#f472b6'],
 video:['#6d28d9','#ef4444'],photo:['#0284c7','#a855f7'],drafts:['#334155','#7c3aed'],
 lunia:['#312e81','#a855f7'],home:['#1d4ed8','#7c3aed'],projects:['#475569','#2563eb'],
 settings:['#334155','#6366f1'],create:['#7c3aed','#db2777'],more:['#312e81','#7c3aed'],search:['#0f766e','#2563eb']};
var ALIAS={docs:'doc',documentos:'doc',sheets:'sheet',planilhas:'sheet',apresentacoes:'slides',
 notas:'notes',tarefas:'tasks',forms:'form',formularios:'form',mail:'email',db:'database',
 videos:'video',fotos:'photo',rascunhos:'drafts',ai:'lunia',ia:'lunia',inicio:'home',
 projetos:'projects',configuracoes:'settings',busca:'search'};
/* Desenhos próprios (traço branco sobre vidro Lunexia), viewBox 64 */
var GLYPH={
 doc:'<path d="M20 10h16l9 9v35a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" fill="rgba(255,255,255,.16)"/><path d="M36 10v9h9"/><path d="M23 30h16M23 38h16M23 46h10"/>',
 sheet:'<rect x="13" y="13" width="38" height="38" rx="4" fill="rgba(255,255,255,.14)"/><path d="M13 25h38M13 38h38M26 13v38M39 13v38"/><path d="M17 45l7-7 6 4 9-11" stroke="#fde68a"/>',
 slides:'<rect x="10" y="13" width="44" height="30" rx="4" fill="rgba(255,255,255,.14)"/><path d="M17 35l8-9 7 6 10-12" stroke="#fde68a"/><path d="M32 43v6M22 53h20"/>',
 notes:'<path d="M18 10h28v34l-10 10H18a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" fill="rgba(255,255,255,.16)"/><path d="M46 44H36v10"/><path d="M22 23h18M22 31h18M22 39h11"/>',
 tasks:'<rect x="15" y="10" width="34" height="44" rx="5" fill="rgba(255,255,255,.14)"/><path d="M21 23l3 3 5-6M21 37l3 3 5-6" stroke="#bbf7d0"/><path d="M34 23h9M34 37h9M34 48h6"/>',
 form:'<rect x="16" y="9" width="32" height="46" rx="5" fill="rgba(255,255,255,.14)"/><circle cx="24" cy="22" r="3"/><path d="M31 22h11M22 33h20M22 42h13"/><rect x="22" y="47" width="12" height="4" rx="2" fill="url(#GOLDID)" stroke="none"/>',
 email:'<rect x="9" y="16" width="46" height="32" rx="5" fill="rgba(255,255,255,.14)"/><path d="M11 19l21 16 21-16"/><circle cx="46" cy="44" r="6" fill="#f59e0b" stroke="none"/><path d="M49 41a4.5 4.5 0 1 0 0 6 5.5 5.5 0 0 1 0-6z" fill="#312e81" stroke="none"/>',
 database:'<ellipse cx="32" cy="17" rx="17" ry="7" fill="rgba(255,255,255,.18)"/><path d="M15 17v30c0 4 8 7 17 7s17-3 17-7V17"/><path d="M15 32c0 4 8 7 17 7s17-3 17-7"/>',
 design:'<path d="M42 9l13 13L30 47l-16 5 5-16z" fill="rgba(255,255,255,.16)"/><path d="M36 15l13 13"/><circle cx="20" cy="44" r="2.6" fill="url(#GOLDID)" stroke="none"/><path d="M14 56c8-2 14-6 18-12"/>',
 video:'<rect x="9" y="15" width="46" height="34" rx="6" fill="rgba(255,255,255,.14)"/><path d="M17 15v34M47 15v34M9 24h8M9 40h8M47 24h8M47 40h8"/><path d="M28 24l13 8-13 8z" fill="#fff" stroke="none"/>',
 photo:'<rect x="10" y="13" width="44" height="38" rx="5" fill="rgba(255,255,255,.14)"/><circle cx="22" cy="24" r="4" fill="url(#GOLDID)" stroke="none"/><path d="M12 47l13-13 9 8 8-7 10 12"/>',
 drafts:'<path d="M22 14h24v38H22z" fill="rgba(255,255,255,.10)"/><path d="M14 20h24v38H14z" fill="rgba(255,255,255,.18)"/><path d="M20 32h12M20 40h12"/><path d="M42 44l9-9 5 5-9 9-7 2z" fill="url(#GOLDID)" stroke="none"/>',
 lunia:'<path d="M45 6a26 26 0 1 0 13 41A31 31 0 0 1 45 6z" fill="url(#GOLDID)" stroke="rgba(255,243,196,.9)" stroke-width="1.4"/><path d="M40 13a21 21 0 1 0 10 32A25 25 0 0 1 40 13z" fill="rgba(255,255,255,.28)" stroke="none"/><path d="M50 10l2.2 5.8L58 18l-5.8 2.2L50 26l-2.2-5.8L42 18l5.8-2.2z" fill="#fff7d6" stroke="none"/><path d="M18 44l1.2 3.2L22.5 48.5l-3.3 1.3L18 53l-1.2-3.2-3.3-1.3 3.3-1.3z" fill="#fff" stroke="none"/><circle cx="25" cy="18" r="1.8" fill="#fff" stroke="none"/>',
 home:'<path d="M12 30L32 12l20 18"/><path d="M18 27v25h28V27" fill="rgba(255,255,255,.14)"/><path d="M38 20a8 8 0 1 0 5 13 10 10 0 0 1-5-13z" fill="url(#GOLDID)" stroke="none"/>',
 projects:'<path d="M10 20a4 4 0 0 1 4-4h12l5 6h19a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="rgba(255,255,255,.16)"/><path d="M10 28h44"/>',
 settings:'<circle cx="32" cy="32" r="8" fill="rgba(255,255,255,.18)"/><path d="M32 10v8M32 46v8M10 32h8M46 32h8M16 16l6 6M42 42l6 6M48 16l-6 6M22 42l-6 6"/>',
 create:'<circle cx="32" cy="32" r="19" fill="rgba(255,255,255,.16)"/><path d="M32 21v22M21 32h22" stroke-width="5"/>',
 more:'<circle cx="18" cy="32" r="5" fill="#fff" stroke="none"/><circle cx="32" cy="32" r="5" fill="url(#GOLDID)" stroke="none"/><circle cx="46" cy="32" r="5" fill="#fff" stroke="none"/>',
 search:'<circle cx="28" cy="28" r="15" fill="rgba(255,255,255,.14)"/><path d="M40 40l13 13"/><path d="M33 19a9 9 0 1 0 5 15 11 11 0 0 1-5-15z" fill="url(#GOLDID)" stroke="none"/>'};
var uid=0;
function norm(type){type=String(type||'doc').toLowerCase();return ALIAS[type]||type}
function svg(type,size,label){
 type=norm(type); if(!GLYPH[type])type='doc';
 var c=PALETTE[type]||PALETTE.doc, id='lxg'+(++uid);
 var moon=type==='lunia'?'':'<path d="M52 6a7 7 0 1 0 4 11 8.5 8.5 0 0 1-4-11z" fill="url(#GOLDID)"/>';
 return ('<svg class="lx-icon '+(size||'')+'" data-lx-type="'+type+'" viewBox="0 0 64 64" role="img" '+
  (label?'aria-label="'+String(label).replace(/"/g,'&quot;')+'"':'aria-hidden="true"')+
  ' focusable="false"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1">'+
  '<stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient>'+'<linearGradient id="'+id+'gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f7c873"/><stop offset="1" stop-color="#d97706"/></linearGradient></defs>'+
  '<rect x="2" y="2" width="60" height="60" rx="17" fill="url(#'+id+')"/>'+
  '<rect x="2" y="2" width="60" height="60" rx="17" fill="none" stroke="rgba(255,255,255,.45)"/>'+
  '<ellipse cx="32" cy="34" rx="27" ry="11" fill="none" stroke="rgba(255,255,255,.28)" transform="rotate(-16 32 34)"/>'+
  '<g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">'+GLYPH[type]+'</g>'+moon+'</svg>').replace(/GOLDID/g,id+'gold');
}
window.LunexiaIcons={svg:svg,palette:PALETTE,types:Object.keys(GLYPH)};
/* Troca automática de emojis/letras legados que ainda estejam no DOM */
var EMOJI={'📄':'doc','📊':'sheet','🎨':'slides','📝':'notes','✅':'tasks','🗂️':'form','✉️':'email','🗄️':'database','🎬':'video','📸':'photo','🖼️':'photo','📁':'drafts','✨':'lunia','🤖':'lunia','🏠':'home','⚙️':'settings','🌙':'lunia'};
function upgrade(root){
 (root||document).querySelectorAll('.template-emoji,.lx-orbit-icon,.news-icon,.tpl-icon,.shortcut-icon,.search-icon').forEach(function(el){
  if(el.dataset.lxDone)return;
  var t=EMOJI[el.textContent.trim()]; if(!t)return;
  el.dataset.lxDone='1'; el.innerHTML=svg(t,el.classList.contains('lx-orbit-icon')?'orbit':'');
 });
 document.querySelectorAll('[data-lx-icon]').forEach(function(el){if(!el.dataset.lxDone){el.dataset.lxDone='1';el.innerHTML=svg(el.dataset.lxIcon)}});
 document.querySelectorAll('.nav-btn[data-view]').forEach(function(b){
  if(b.dataset.lxDone)return; b.dataset.lxDone='1';
  var first=b.querySelector('span'); if(!first||first.querySelector('svg'))return;
  var map={home:'home',docs:'doc',sheets:'sheet',slides:'slides',projects:'projects',settings:'settings',drafts:'drafts'};
  if(map[b.dataset.view])first.innerHTML=svg(map[b.dataset.view],'small');
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){upgrade()});
else upgrade();
window.LunexiaIcons.upgrade=upgrade;
})();
