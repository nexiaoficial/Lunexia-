/* Lunexia — Edição rápida com a Lunia (estilo reel: legenda karaokê, B-roll, timeline) */
(function(){
'use strict';
var S={main:null,mainUrl:'',support:[],styles:{reels:true,karaoke:true,zoom:true,broll:true,pausas:false},captions:[],playing:false,raf:0};
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(t){t=Math.max(0,t||0);return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function words(){var el=document.getElementById('qeCaption');return (el?el.value:'').trim().split(/\s+/).filter(Boolean)}
function buildCaptions(){var w=words(),dur=S.main&&S.main.duration?S.main.duration:Math.max(6,w.length*.45);S.captions=[];var per=w.length?dur/w.length:0;w.forEach(function(x,i){S.captions.push({text:x,start:i*per,end:(i+1)*per})});renderTimeline()}
function renderTimeline(){var t=document.getElementById('qeTimeline');if(!t)return;var dur=S.main&&S.main.duration?S.main.duration:10;
 function clip(cls,label,frac,seek){return '<button type="button" class="qe-clip '+cls+'" data-qe-seek="'+seek+'" style="flex:'+Math.max(.4,frac)+'">'+esc(label)+'</button>'}
 var caps=S.captions.length?S.captions.map(function(c){return clip('cap',c.text,(c.end-c.start)/dur*10,c.start)}).join(''):clip('cap','Legenda karaokê',10,0);
 var br=S.support.length?S.support.map(function(s,i){return clip('broll','B-roll '+(i+1),10/S.support.length,i*dur/S.support.length)}).join(''):clip('broll','Envie material de apoio',10,0);
 t.innerHTML='<div class="qe-track"><b>🎬 Vídeo</b>'+clip('',S.main?'Vídeo principal · '+fmt(dur):'Envie o vídeo principal',10,0)+'</div><div class="qe-track"><b>💬 Legenda</b>'+caps+'</div><div class="qe-track"><b>🖼️ Apoio</b>'+br+'</div><div class="qe-track"><b>🔊 Áudio</b>'+clip('audio','Áudio original',10,0)+'</div>';
 t.querySelectorAll('[data-qe-seek]').forEach(function(b){b.onclick=function(){if(S.main){S.main.currentTime=+b.dataset.qeSeek;draw()}}});
}
function cover(ctx,src,W,H,zoom){var sw=src.videoWidth||src.naturalWidth,sh=src.videoHeight||src.naturalHeight;if(!sw)return;var sc=Math.max(W/sw,H/sh)*(zoom||1),w=sw*sc,h=sh*sc;ctx.drawImage(src,(W-w)/2,(H-h)/2,w,h)}
function draw(){var cv=document.getElementById('qeCanvas');if(!cv)return;var ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
 var g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b1026');g.addColorStop(.55,'#4c1d95');g.addColorStop(1,'#c4b5fd');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#f5c542';ctx.beginPath();ctx.arc(W*.82,H*.1,34,0,7);ctx.fill();ctx.fillStyle='#241447';ctx.beginPath();ctx.arc(W*.86,H*.085,30,0,7);ctx.fill();
 var t=S.main?S.main.currentTime:0,dur=S.main&&S.main.duration?S.main.duration:10;
 if(S.main&&S.main.readyState>=2){var z=S.styles.zoom?1+.12*Math.abs(Math.sin(t*.7)):1;cover(ctx,S.main,W,H,z)}
 else{ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='800 34px system-ui';ctx.fillText('🌙 Edição rápida',W/2,H*.42);ctx.font='500 22px system-ui';ctx.fillText('Envie seu vídeo para começar',W/2,H*.48)}
 if(S.styles.broll&&S.support.length){var idx=Math.floor(t/(dur/S.support.length))%S.support.length,it=S.support[idx];
   if(it.el&&(it.el.readyState===undefined||it.el.readyState>=2)){ctx.save();ctx.beginPath();ctx.roundRect(W*.08,H*.12,W*.84,H*.3,24);ctx.clip();cover(ctx,it.el,W,H*.62,1);ctx.restore();ctx.strokeStyle='#f5c542';ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(W*.08,H*.12,W*.84,H*.3,24);ctx.stroke()}}
 var prompt=(document.getElementById('qePrompt')||{}).value||'';
 if(prompt){ctx.fillStyle='rgba(5,8,22,.72)';ctx.beginPath();ctx.roundRect(W*.06,H*.05,W*.88,64,18);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='800 26px system-ui';ctx.fillText(prompt.slice(0,42),W/2,H*.05+42,W*.82)}
 if(S.styles.karaoke&&S.captions.length){var cur=S.captions.findIndex(function(c){return t>=c.start&&t<c.end});if(cur<0)cur=S.captions.length-1;
   var from=Math.max(0,cur-2),slice=S.captions.slice(from,cur+3);ctx.textAlign='center';ctx.font='900 46px system-ui';
   var total=slice.reduce(function(a,c){return a+ctx.measureText(c.text+' ').width},0),x=W/2-total/2;
   slice.forEach(function(c,i){var w=ctx.measureText(c.text+' ').width;ctx.lineWidth=10;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(c.text,x+w/2,H*.84);ctx.fillStyle=(from+i===cur)?'#f5c542':'#fff';ctx.fillText(c.text,x+w/2,H*.84);x+=w})}
 ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(30,H-34,W-60,8);ctx.fillStyle='#f5c542';ctx.fillRect(30,H-34,(W-60)*Math.min(1,dur?t/dur:0),8);
 ctx.fillStyle='#fff';ctx.font='700 20px system-ui';ctx.textAlign='left';ctx.fillText(fmt(t)+' / '+fmt(dur),30,H-48);ctx.textAlign='right';ctx.fillText('Lunexia 🌙',W-30,H-48);
}
function loop(){draw();if(S.playing)S.raf=requestAnimationFrame(loop)}
function status(m){var e=document.getElementById('qeStatus');if(e)e.textContent=m}
async function exportWebM(){var cv=document.getElementById('qeCanvas');if(!cv||!window.MediaRecorder||!cv.captureStream){status('Este navegador não exporta WebM aqui.');return}
 if(!S.main){status('Envie o vídeo principal primeiro. 🌙');return}
 status('Exportando seu vídeo… não feche esta tela.');
 var stream=cv.captureStream(30);
 try{var vs=S.main.captureStream&&S.main.captureStream();if(vs)vs.getAudioTracks().forEach(function(tr){stream.addTrack(tr)})}catch(e){}
 var mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(function(m){try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}});
 var rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6000000}),chunks=[];rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};
 var stopped=new Promise(function(r){rec.onstop=r});S.main.currentTime=0;await S.main.play();S.playing=true;loop();rec.start(200);
 await new Promise(function(r){S.main.onended=r;setTimeout(r,((S.main.duration||10)+1)*1000)});
 rec.stop();await stopped;S.playing=false;
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));a.download='lunexia-edicao-rapida.webm';a.click();status('Vídeo exportado em WebM ✓ Pronto para postar!')}
function panel(){return '<section class="qe-panel" id="qePanel"><h3>⚡ Edição rápida com a Lunia</h3><p>Envie o vídeo + material de apoio, escolha o estilo e a Lunia monta legenda palavra por palavra, B-roll e linha do tempo.</p>'
 +'<div class="qe-grid"><div><canvas class="qe-preview" id="qeCanvas" width="540" height="960"></canvas><div class="qe-row"><button class="qe-btn primary" id="qePlay">▶ Reproduzir</button><button class="qe-btn" id="qeExport">⬇ Exportar WebM</button></div><div class="qe-status" id="qeStatus">Comece enviando o vídeo principal.</div></div>'
 +'<div><label>1 · Vídeo principal</label><div class="qe-row"><label class="qe-btn primary">🎬 Enviar vídeo<input type="file" id="qeMain" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" hidden></label><label class="qe-btn">🖼️ Material de apoio<input type="file" id="qeSupport" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" multiple hidden></label></div><div class="qe-thumbs" id="qeThumbs"></div>'
 +'<label>2 · Como você quer o vídeo?</label><input type="text" id="qePrompt" placeholder="Ex.: Reels dinâmico para divulgar minha empresa" maxlength="200">'
 +'<label>3 · Estilo</label><div class="qe-row" id="qeStyles">'
 +[['reels','📱 Reels 9:16'],['karaoke','💬 Legenda karaokê'],['broll','🖼️ B-roll automático'],['zoom','🔍 Zoom de ênfase'],['pausas','✂️ Cortes nas pausas']].map(function(s){return '<button type="button" class="qe-btn'+(S.styles[s[0]]?' on':'')+'" data-qe-style="'+s[0]+'">'+s[1]+'</button>'}).join('')+'</div>'
 +'<label>4 · Legenda (edite à vontade)</label><textarea id="qeCaption" rows="3" placeholder="Escreva a fala do vídeo ou toque em Ouvir minha voz">Uma ideia, uma plataforma. Crie com a Lunexia!</textarea>'
 +'<div class="qe-row"><button class="qe-btn" id="qeListen">🎤 Ouvir minha voz</button><button class="qe-btn primary" id="qeApply">✨ Aplicar edição da Lunia</button></div>'
 +'<div class="qe-timeline" id="qeTimeline"></div></div></div></section>'}
function bind(){
 document.getElementById('qeMain').onchange=function(e){var f=e.target.files[0];if(!f)return;
  if(!(/^(video\/(mp4|webm|quicktime|x-m4v))$/.test(f.type)||/\.(mp4|webm|mov|m4v)$/i.test(f.name))||f.size>200*1024*1024){
   status('Envie um vídeo MP4, WebM ou MOV de até 200 MB.');e.target.value='';return;}
  if(S.mainUrl)URL.revokeObjectURL(S.mainUrl);S.mainUrl=URL.createObjectURL(f);
  S.main=document.createElement('video');S.main.src=S.mainUrl;S.main.playsInline=true;S.main.crossOrigin='anonymous';
  S.main.onloadedmetadata=function(){buildCaptions();draw();status('Vídeo carregado: '+fmt(S.main.duration)+' ✓ Agora envie o apoio e aplique a edição.')};
  S.main.ontimeupdate=draw};
 document.getElementById('qeSupport').onchange=function(e){
  S.support.forEach(function(s){if(s.url)URL.revokeObjectURL(s.url)});
  S.support=[];var th=document.getElementById('qeThumbs');th.innerHTML='';
  var files=Array.from(e.target.files).slice(0,8).filter(function(f){
   return ((/^image\/(png|jpeg|webp|gif|bmp)$/.test(f.type)||
     /^video\/(mp4|webm|quicktime|x-m4v)$/.test(f.type)||/\.(mp4|webm|mov|m4v)$/i.test(f.name))&&
     f.size<=100*1024*1024);});
  if(!files.length){status('Envie imagens PNG/JPG/WebP ou vídeos MP4/WebM/MOV de até 100 MB cada.');return;}
  files.forEach(function(f){var url=URL.createObjectURL(f),el;
   if(f.type.indexOf('video')===0){el=document.createElement('video');el.src=url;el.muted=true;el.loop=true;el.playsInline=true;el.play().catch(function(){})}
   else{el=document.createElement('img');el.src=url}
   el.onload=draw;el.onloadeddata=draw;th.appendChild(el);S.support.push({el:el,name:String(f.name).slice(0,200),url:url})});
  renderTimeline();draw();status(S.support.length+' material(is) de apoio na linha do tempo ✓')};
 document.querySelectorAll('[data-qe-style]').forEach(function(b){b.onclick=function(){var k=b.dataset.qeStyle;S.styles[k]=!S.styles[k];b.classList.toggle('on',S.styles[k]);draw()}});
 document.getElementById('qePrompt').oninput=draw;
 document.getElementById('qeCaption').oninput=buildCaptions;
 document.getElementById('qeApply').onclick=function(){buildCaptions();draw();status('Edição aplicada ✨ Legenda karaokê, B-roll e zoom na linha do tempo. Reproduza e exporte!')};
 document.getElementById('qePlay').onclick=async function(){if(!S.main){status('Envie o vídeo principal primeiro. 🌙');return}
   if(S.main.paused){await S.main.play();S.playing=true;this.textContent='⏸ Pausar';loop()}else{S.main.pause();S.playing=false;this.textContent='▶ Reproduzir';draw()}};
 document.getElementById('qeExport').onclick=exportWebM;
 document.getElementById('qeListen').onclick=function(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){status('Reconhecimento de voz não disponível neste navegador — escreva a legenda no campo acima.');return}
   var r=new SR();r.lang='pt-BR';r.interimResults=true;status('Ouvindo… fale agora 🎤');
   r.onresult=function(ev){var txt='';for(var i=0;i<ev.results.length;i++)txt+=ev.results[i][0].transcript;
     document.getElementById('qeCaption').value=txt;buildCaptions();draw()};
   r.onend=function(){status('Legenda criada da sua voz ✓ Confira e ajuste se quiser.')};r.start()};
 buildCaptions();draw();
}
function styleBar(){return '<section class="qe-stylebar" id="qeStyleBar"><strong>⚡ Estilos rápidos Lunexia</strong><div class="qe-row">'
 +[['9:16','📱 Reels 9:16'],['4:5','🖼️ Post 4:5'],['1:1','⬛ Quadrado 1:1'],['paleta','🌙 Fundo da paleta'],['legenda','💬 Legenda grande']].map(function(s){return '<button type="button" class="qe-btn" data-qe-fmt="'+s[0]+'">'+s[1]+'</button>'}).join('')
 +'</div><small>Mesmo visual da Edição rápida: paleta marinho → roxo → lilás → lua dourada.</small></section>'}
function bindStyleBar(){document.querySelectorAll('[data-qe-fmt]').forEach(function(b){b.onclick=function(){var stage=document.getElementById('canvasStage');if(!stage)return;var v=b.dataset.qeFmt;
  document.querySelectorAll('[data-qe-fmt]').forEach(function(x){x.classList.remove('on')});b.classList.add('on');
  if(v==='paleta')stage.style.background='linear-gradient(135deg,#0b1026,#4c1d95 55%,#c4b5fd)';
  else if(v==='legenda'){var d=document.createElement('div');d.textContent='Sua legenda aqui ✨';d.style.cssText='position:absolute;left:6%;right:6%;bottom:8%;text-align:center;font:900 clamp(22px,5vw,44px) system-ui;color:#f5c542;text-shadow:0 3px 0 #000,0 6px 18px rgba(0,0,0,.6);pointer-events:none';stage.style.position='relative';stage.appendChild(d)}
  else{stage.style.aspectRatio=v.replace(':','/');stage.style.maxWidth=v==='9:16'?'420px':'720px';stage.style.margin='auto'}}})}
function install(){var vc=document.getElementById('videoCanvas');
 if(vc&&!document.getElementById('qePanel')){var host=vc.closest('.suite-panel')||vc.parentElement;host.insertAdjacentHTML('beforebegin',panel());bind()}
 var stage=document.getElementById('canvasStage');
 if(stage&&!document.getElementById('qeStyleBar')){var h2=stage.closest('.suite-panel')||stage.parentElement;h2.insertAdjacentHTML('beforebegin',styleBar());bindStyleBar()}}
new MutationObserver(function(){install()}).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',install);install();
window.LunexiaQuickEdit={draw:draw,buildCaptions:buildCaptions,state:S};
})();
