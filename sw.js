/* Lunexia v176 · LX129-AA-8M4Q2 · Amanda Ashiley */
/* Lunexia service worker — rede primeiro para nunca prender versão antiga;
   cache só como reserva offline. Suba a versão ao publicar mudanças. */
const CACHE='lunexia-v178';
const CORE=['./','security.js','integrity.json','version.json','core.js','index.html','app.html','privacy.html','terms.html','secure-storage.js','image-editor.html','suite.css','suite.js','responsive.css','extras.js','pwa.js','office.css','office.js','auth.css','auth.js','config.js','cloud.js','cloud.css','motion.css','motion.js','lunia-ai.css','lunia-ai.js','word.css','word-ui.js','word-commands.js','word-adapter.js','sheet-engine.js','doc-tools.js','word-fidelity.css','word-fidelity.js','visits.css','visits.js','responsive-all.css','excel.css','excel.js','platform-plus.css','platform-plus.js','languages.css','icons.css','icons.js','favicon.svg','languages.js','home.css','home.js','support.css','support.js','settings.css','settings.js','creator-area.css','creator-area.js','help.css','help.js','character.css','character.js','mobile-phone.css','studio-gallery.css','studio-gallery.js','pdf-tools.css','pdf-tools.js','draft-guard.css','draft-guard.js','delete-files.css','delete-files.js','lunia-support.css','lunia-support.js','theme.css','quick-edit.css','quick-edit.js','templates.js','templates.css','business.js','business.css','correcao-geral.css','moon-standard.css','moon-standard.js','manifest.json','icon-moon.svg','robotinha.svg','notifications.css','notifications.js','robotinha.css','robotinha.js','robotinha-emocoes.js','cidade.html','cidade-viva.html','cidade-vida-trabalho.html','cidade-sims.html','cidade-aberta.html','cidade-modelo1.js','cidade-escritorio.js','cidade-bairro.js','cidade-updates.json','jack-fixes.css','jack-fixes.js','lunexia-apresentacao-poster.jpg'];
self.addEventListener('install',e=>{
  self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))));
});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>k.startsWith('lunexia-v')&&k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  const noStore=/\/(version\.json|integrity\.json|sw\.js)$/.test(url.pathname);
  if(noStore){e.respondWith(fetch(req,{cache:'no-store'}));return}
  const isImage=/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(url.pathname);
  if(isImage){ /* imagens: cache primeiro, atualiza em segundo plano */
    e.respondWith(caches.match(req).then(hit=>{
      const net=fetch(req).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(cache=>cache.put(req,c))}return r}).catch(()=>hit);
      return hit||net;
    }));
    return;
  }
  /* páginas/código: rede primeiro (versão nova sempre), cache se offline */
  e.respondWith(fetch(req).then(r=>{
    if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(cache=>cache.put(req,c))}
    return r;
  }).catch(async()=>{
    const hit=await caches.match(req,{ignoreSearch:true});
    if(hit)return hit;
    if(req.mode==='navigate')return (await caches.match('app.html'))||(await caches.match('index.html'));
    return Response.error();
  }));
});
