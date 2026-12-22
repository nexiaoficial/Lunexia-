/* Lunexia v129 · LX129-AA-8M4Q2 · Criadora: Amanda Ashiley · Todos os direitos reservados. */
/* Lunexia core v118 — guarda de erros e estado de conexão.
   Reescrita: nenhum erro de script derruba a tela em silêncio;
   a cliente vê aviso honesto e o erro fica registrado neste aparelho. */
(function(){'use strict';if(window.LunexiaCore)return;
function log(kind,msg){try{var k='lunexia.errors.v1';var a=JSON.parse(localStorage.getItem(k)||'[]');
 var safe=window.LunexiaSecurity&&window.LunexiaSecurity.redact?window.LunexiaSecurity.redact(msg):String(msg||'').slice(0,200);a.push({at:new Date().toISOString(),kind:String(kind||'error').slice(0,20),msg:safe});localStorage.setItem(k,JSON.stringify(a.slice(-30)));}catch(e){}}
var shown=false;
function warn(){if(shown||!document.body)return;shown=true;
 var d=document.createElement('div');d.setAttribute('role','alert');
 d.style.cssText='position:fixed;left:12px;right:12px;bottom:96px;z-index:99999;background:#171233;color:#fff;border:1px solid #f5c451;border-radius:14px;padding:12px 14px;font:14px system-ui;box-shadow:0 8px 30px rgba(0,0,0,.4)';
 d.innerHTML='🌙 Algo não carregou direito nesta tela. Seus projetos salvos estão seguros neste aparelho. <button type="button" style="margin-left:8px;background:#f5c451;border:0;border-radius:9px;padding:6px 12px;font-weight:700;cursor:pointer">Recarregar</button> <button type="button" aria-label="Fechar" style="background:transparent;color:#fff;border:0;font-size:16px;cursor:pointer">✕</button>';
 var b=d.querySelectorAll('button');b[0].onclick=function(){location.reload()};b[1].onclick=function(){d.remove()};
 document.body.appendChild(d);setTimeout(function(){if(d.parentNode)d.remove()},12000);}
window.addEventListener('error',function(e){log('error',e.message);warn();});
window.addEventListener('unhandledrejection',function(e){log('promise',e.reason&&e.reason.message||e.reason);});
function net(){document.documentElement.dataset.lxOnline=navigator.onLine?'1':'0';}
window.addEventListener('online',net);window.addEventListener('offline',net);net();
window.LunexiaCore={version:'129',errors:function(){try{return JSON.parse(localStorage.getItem('lunexia.errors.v1')||'[]')}catch(e){return[]}}};
})();
