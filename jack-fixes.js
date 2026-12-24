/* v149 correções teste Jack */
(function(){
'use strict';
function fix(){
 document.querySelectorAll('video.lx-show-video,video.lx-gate-video').forEach(function(v){
  if(!v.poster)v.poster='lunexia-apresentacao-poster.jpg';
  v.setAttribute('poster','lunexia-apresentacao-poster.jpg');
 });
 /* data maiúsculas estranhas -> normaliza exibição */
 document.querySelectorAll('*').forEach(function(el){
  if(el.children.length===0&&/^(SEGUNDA|TERÇA|QUARTA|QUINTA|SEXTA|SÁBADO|DOMINGO)-FEIRA/.test(el.textContent||''))
   el.textContent=el.textContent.charAt(0)+el.textContent.slice(1).toLowerCase();
 });
 /* módulos no menu lateral se faltarem */
 var nav=document.querySelector('.sidebar nav,.sidebar,.side-nav,nav[aria-label]');
 if(nav&&!nav.querySelector('[data-lx-module]')){
  [['doc','📄 Documentos'],['sheet','📊 Planilhas'],['slides','🖥️ Apresentações'],['notes','📝 Notas'],['tasks','✅ Tarefas'],['form','🧾 Formulários'],['design','🎨 Design'],['video','🎬 Vídeos'],['photo','📷 Fotos']].forEach(function(m){
   if(nav.textContent.indexOf(m[1].split(' ')[1])>=0)return;
   var b=document.createElement('button');b.type='button';b.dataset.lxModule=m[0];b.textContent=m[1];
   b.onclick=function(){try{if(typeof createProject==='function')createProject(m[0]);if(typeof showView==='function')showView(m[0]==='doc'?'docs':m[0]==='sheet'?'sheets':m[0]==='slides'?'slides':'studio')}catch(e){}};
   nav.appendChild(b);
  });
 }
}
document.addEventListener('click',function(e){
 var btn=e.target.closest&&e.target.closest('button');
 if(btn&&/^\s*Novo projeto\s*$/.test(btn.textContent||'')){
  e.preventDefault();e.stopPropagation();
  var old=document.getElementById('lxNewChooser');if(old)old.remove();
  var d=document.createElement('div');d.id='lxNewChooser';d.setAttribute('role','dialog');d.setAttribute('aria-label','Escolher tipo de projeto');
  d.style.cssText='position:fixed;inset:0;z-index:99998;background:#101a4dcc;display:grid;place-items:center;padding:16px';
  d.innerHTML='<div style="background:#fff;color:#24104f;border-radius:20px;padding:20px;max-width:520px;width:100%"><h2>🌙 Novo projeto</h2><p>Escolha o tipo:</p><div style="display:flex;flex-wrap:wrap;gap:8px">'+
   [['doc','📄 Documento'],['sheet','📊 Planilha'],['slides','🖥️ Apresentação'],['notes','📝 Nota'],['tasks','✅ Tarefas'],['form','🧾 Formulário'],['design','🎨 Design'],['video','🎬 Vídeo'],['photo','📷 Foto']].map(function(m){return '<button type="button" data-new-type="'+m[0]+'" style="border:1px solid #8b5cf6;border-radius:999px;padding:10px 14px;background:#f3efff;font-weight:700;cursor:pointer">'+m[1]+'</button>'}).join('')+
   '</div><button type="button" data-new-close style="margin-top:14px;border:0;background:none;font-weight:700;cursor:pointer">Fechar</button></div>';
  document.body.appendChild(d);
  d.addEventListener('click',function(ev){
   if(ev.target===d||ev.target.closest('[data-new-close]')){d.remove();return}
   var t=ev.target.closest('[data-new-type]');if(!t)return;
   d.remove();
   try{if(typeof createProject==='function')createProject(t.dataset.newType);
    if(typeof showView==='function')showView(t.dataset.newType==='doc'?'docs':t.dataset.newType==='sheet'?'sheets':t.dataset.newType==='slides'?'slides':'studio');}catch(err){}
  });
 }
},true);
/* slides: clique seleciona só bloco clicado, título/subtítulo separados */
document.addEventListener('click',function(e){
 var block=e.target.closest&&e.target.closest('#slideCanvas h1,#slideCanvas h2,#slideCanvas p');
 if(!block)return;
 var sel=window.getSelection();
 if(sel&&sel.toString()&&block.contains(sel.anchorNode))return;
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
setInterval(fix,3000);
window.LunexiaJackFixes={fix:fix,version:149};
})();
