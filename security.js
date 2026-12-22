/* Lunexia v128 · LX128-AA-7F3K9 · Amanda Ashiley — proteção de origem e incorporação (v128).
   Não é anti-roubo absoluto: impede uso embutido em outro site e avisa
   quando uma cópia é aberta fora do endereço oficial. */
(function(){'use strict';
 var OFFICIAL='https://lunexiaoficial.github.io/Lunexia-/';
 var host=(location.hostname||'').toLowerCase();
 var local=location.protocol==='file:'||host==='localhost'||host==='127.0.0.1'||host==='[::1]'||host.endsWith('.local');
 var official=host==='lunexiaoficial.github.io';
 function cover(title,text){
  function show(){
   if(document.getElementById('lunexia-security-cover'))return;
   var d=document.createElement('div');d.id='lunexia-security-cover';d.setAttribute('role','alert');
   d.style.cssText='position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 50% 0%,#33206f,#070816 62%);color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;text-align:center';
   d.innerHTML='<div style="max-width:520px;background:rgba(15,16,36,.92);border:1px solid rgba(245,196,81,.55);border-radius:22px;padding:28px;box-shadow:0 24px 70px rgba(0,0,0,.45)"><div style="font-size:42px">🌙</div><h1 style="margin:8px 0;font-size:26px">'+title+'</h1><p style="line-height:1.55;color:#ddd9ff">'+text+'</p><p><a href="'+OFFICIAL+'" target="_top" rel="noopener" style="display:inline-block;margin-top:10px;padding:13px 20px;border-radius:12px;background:linear-gradient(135deg,#7657ff,#a77bff);color:#fff;font-weight:800;text-decoration:none">Abrir a Lunexia oficial</a></p><p style="font-size:13px;color:#aaa9c6">© 2026 Lunexia · Criadora: Amanda Ashiley · Todos os direitos reservados.</p></div>';
   (document.body||document.documentElement).appendChild(d);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show,{once:true});else show();
 }
 try{
  if(window.top!==window.self){
   cover('Lunexia oficial','Por segurança, a Lunexia não funciona embutida dentro de outro site. Abra o endereço oficial para continuar.');
   try{window.top.location.replace(OFFICIAL);}catch(e){}
   return;
  }
 }catch(e){cover('Lunexia oficial','Por segurança, a Lunexia não funciona embutida dentro de outro site. Abra o endereço oficial para continuar.');return;}
 if(!official&&!local){
  cover('Este não é o endereço oficial','Esta cópia da Lunexia foi aberta fora do endereço oficial. Para proteger sua conta e seus projetos, use somente a Lunexia oficial.');
 }
 window.LunexiaSecurity={version:'128',official:official,local:local,officialUrl:OFFICIAL};
})();
