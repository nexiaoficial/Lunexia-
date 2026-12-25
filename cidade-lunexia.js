/* Cidade Lunexia v151 Modelo 2 elite — cidade pixel-art isométrica original no final da página.
   Equipe viva: prédios=setores/projetos, bonequinhos=agentes nomeados,
   confete=conclusão, fumaça=erro, noite pelo relógio real, carros voadores. */
(function(){
'use strict';if(window.__cidadeLunexia)return;window.__cidadeLunexia=true;
var AGENTS=[
['Lunia','Gerente','Produto','🌙','Coordenar equipe e rotina','#ffd95e','#7c3aed'],
['Marina Prado','Estrategista de Produto','Produto','🧭','Priorizar roadmap','#f2c09a','#2563eb'],
['Rafael Costa','Construtor Site/App','Engenharia','👨🏽‍💻','Evoluir site e app','#b97a56','#0ea5e9'],
['Yuna Sato','Técnico Site','Engenharia','👩🏻‍💻','Saúde do site','#ffd9b3','#ec4899'],
['Arjun Mehta','Técnico App/PWA','Engenharia','📱','App e atualização','#a66a42','#22c55e'],
['Helena Duarte','Login/Nuvem','Engenharia','☁️','Login e sincronização','#f2c09a','#8b5cf6'],
['Caio Mendes','Qualidade/Testes','Engenharia','🧪','Testar antes de publicar','#e8b48c','#f59e0b'],
['Valentina Rocha','Segurança Hacker Ético','Segurança','🛡️','Defesa e auditoria','#ffd9b3','#111827'],
['Eduardo Lins','Design e Marca','Design','🎨','Identidade Lunexia','#c98a5e','#db2777'],
['Beatriz Nunes','Conteúdo','Conteúdo','✍️','Criar conteúdo','#f2c09a','#06b6d4'],
['Theo Park','Preditora de Viralidade','Conteúdo','🔮','Analisar peças','#ffd9b3','#7c3aed'],
['Aisha Bello','Growth Orgânico','Marketing','🌱','Crescimento orgânico','#7a4a2b','#16a34a'],
['Sofia Almeida','Prospector Empresas','Vendas','🔎','Empresas e oportunidades','#e8b48c','#ea580c'],
['Priya Nair','Pesquisador','Dados','🔬','Pesquisa e referências','#b97a56','#0891b2'],
['Marcos Vieira','Vendedor/Propostas','Vendas','🤝','Propostas comerciais','#c98a5e','#1d4ed8'],
['Nia Santos','Analista Orçamentos','Orçamentos','🧮','Analisar orçamentos','#7a4a2b','#9333ea'],
['Mei Chen','Precificador','Orçamentos','💹','Preços oficiais','#ffd9b3','#dc2626'],
['Lucas Ferreira','Follow-up','Orçamentos','🔁','Retornos programados','#f2c09a','#059669'],
['André Baptiste','Negociador Empresas','Vendas','💼','Negociação','#8a5a3b','#334155'],
['Clara Monteiro','Margem/Risco','Financeiro','⚠️','Margem e risco','#ffd9b3','#b45309'],
['Diego Ramos','Atendimento','Atendimento','💬','Suporte aos clientes','#c98a5e','#0284c7'],
['Hiro Tanaka','Financeiro','Financeiro','💎','Números e caixa','#ffd9b3','#0f766e'],
['Fatima Diallo','Jurídico/Registro','Jurídico','⚖️','Registro e regras','#8a5a3b','#6d28d9'],
['Ingrid Larsen','Dados/Qualidade','Dados','📊','Métricas e qualidade','#ffe3c2','#0369a1'],
['Omar Haddad','Parcerias','Parcerias','🌐','Parcerias e collabs','#a66a42','#be185d']];
/* prédios: setor, ícone, gx, gy, largura, profundidade, altura, cor */
var BUILDINGS=[
['Produto','🏛️',0,0,2,2,120,'#312e81'],['Atendimento','💬',3,0,2,2,140,'#1e3a8a'],
['Design','🎨',0,3,2,2,150,'#581c87'],['Conteúdo','✨',3,3,2,2,160,'#155e75'],
['Engenharia','🛠️',6,0,3,2,190,'#172554'],['Segurança','🛡️',6,3,2,2,170,'#111827'],
['Dados','📊',9,3,2,2,180,'#1e3a8a'],['Marketing','📣',12,0,2,2,155,'#14532d'],
['Parcerias','🌐',15,0,2,2,145,'#831843'],['Vendas','🤝',12,3,2,2,160,'#7c2d12'],
['Financeiro','💎',15,3,2,2,175,'#713f12'],['Jurídico','⚖️',0,6,2,2,158,'#4c1d95'],
['Orçamentos','🧮',15,6,2,2,185,'#581c87']];
var STATES=['trabalhando','trabalhando','concluido','trabalhando','aguardando','ocioso','trabalhando','concluido'];
var LABEL={trabalhando:'Trabalhando',concluido:'Concluído',erro:'Erro',aguardando:'Aguardando chefe',ocioso:'Descansando'};
var W=1600,H=980,OX=800,OY=260,TW=76,TH=38;
var view='cidade',sector='Produto',filter='todos',query='',selected=null;
var cam={s:.95,x:40,y:8},hoverAgent=-1,drag=null,particles=[],smoke=[],visible=false,raf=0,lastT=0,prevState={};
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function stateFor(i){var slot=Math.floor(Date.now()/45000);if((i+slot)%23===0)return'erro';return STATES[(i+slot)%STATES.length]}
function nightNow(){var h=new Date().getHours();return h<6||h>=18}
function iso(x,y){return[OX+(x-y)*(TW/2),OY+(x+y)*(TH/2)]}
function buildingOf(name){for(var i=0;i<BUILDINGS.length;i++)if(BUILDINGS[i][0]===name)return BUILDINGS[i];return BUILDINGS[0]}
function localData(){var out={metas:0,pedidos:0,reunioes:0,memorias:0};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/meta|goal/i.test(k))out.metas++;if(/pedido|request/i.test(k))out.pedidos++;if(/reuni|meeting/i.test(k))out.reunioes++;if(/memor|human/i.test(k))out.memorias++}}catch(e){}return out}
/* posição viva de cada agente em coordenadas de grade */
var pos=AGENTS.map(function(a,i){var b=buildingOf(a[2]);return{x:b[2]+b[4]/2,y:b[3]+b[5]+0.7,phase:i*1.37,moving:0}});
function targetFor(i,t){
 var a=AGENTS[i],st=stateFor(i),b=buildingOf(a[2]);
 if(st==='trabalhando')return{x:b[2]+0.4+(i%3)*0.7+Math.sin(t/2600+i)*0.25,y:b[3]+b[5]+0.55};
 if(st==='erro')return{x:b[2]+b[4]/2,y:b[3]+b[5]+0.8};
 if(st==='aguardando'){var p=buildingOf('Produto');return{x:p[2]+0.5+(i%4)*0.45,y:p[3]+p[5]+0.9+Math.floor(i/8)*0.35}}
 /* concluído/ocioso: passeia na praça do lago */
 var ang=t/(st==='concluido'?5200:9000)+i*2.4;
 return{x:8.5+Math.cos(ang)*2.1,y:7.6+Math.sin(ang)*1.15};
}
function burst(x,y,n){if(reduced)return;for(var i=0;i<(n||42);i++)particles.push({x:x,y:y,vx:(Math.random()-.5)*7,vy:-Math.random()*7-3,g:.22,life:70+Math.random()*40,c:['#ffd95e','#c9b8ff','#22d3ee','#f472b6','#4ade80'][i%5],r:3+Math.random()*4,rot:Math.random()*6})}
function poly(ctx,pts,fill){ctx.beginPath();pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
function shade(hex,f){var n=parseInt(hex.slice(1),16),r=Math.min(255,((n>>16)&255)*f),g=Math.min(255,((n>>8)&255)*f),b=Math.min(255,(n&255)*f);return'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
function drawSky(ctx,t,night){
 var g=ctx.createLinearGradient(0,0,0,H);
 if(night){g.addColorStop(0,'#05082e');g.addColorStop(.55,'#1b1050');g.addColorStop(1,'#3b1d73')}
 else{g.addColorStop(0,'#7ec8f2');g.addColorStop(.55,'#bfe6fb');g.addColorStop(1,'#e9e2ff')}
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(night){ctx.fillStyle='#ffe58a';for(var i=0;i<90;i++){var sx=(i*173)%W,sy=(i*97)%330;ctx.globalAlpha=.35+((i*37)%60)/100;ctx.fillRect(sx,sy,3,3)}ctx.globalAlpha=1}
 /* lua dourada Lunexia */
 ctx.save();ctx.shadowColor='#ffd95e';ctx.shadowBlur=night?46:22;ctx.fillStyle='#ffd95e';
 ctx.beginPath();ctx.arc(1435,105,42,0,7);ctx.fill();ctx.shadowBlur=0;
 ctx.fillStyle=night?'#0a0f3d':'#8fd0f5';ctx.beginPath();ctx.arc(1462,92,38,0,7);ctx.fill();ctx.restore();
 if(!night){ctx.fillStyle='#fff7ae';ctx.beginPath();ctx.arc(150,92,38,0,7);ctx.fill()}
 /* nuvens pixel */
 ctx.fillStyle=night?'rgba(201,184,255,.35)':'rgba(255,255,255,.92)';
 [[240,90],[620,60],[1050,120],[420,150]].forEach(function(c,ci){var cx=((c[0]+t/(reduced?1e9:90)*(ci%2?1:.6))%(W+260))-130;
  [[0,0,120,26],[26,-16,74,26],[58,4,90,22]].forEach(function(r){ctx.fillRect(cx+r[0],c[1]+r[1],r[2],r[3])})});
 /* skyline elite distante (Modelo 2) */
 ctx.fillStyle=night?'rgba(23,16,80,.88)':'rgba(76,85,160,.45)';
 [[30,210,54,150],[105,150,42,210],[165,235,70,125],[1240,190,58,170],[1330,130,44,230],[1405,225,76,135],[1500,165,50,195]].forEach(function(b){ctx.fillRect(b[0],b[1],b[2],b[3]);poly(ctx,[[b[0],b[1]],[b[0]+b[2]/2,b[1]-34],[b[0]+b[2],b[1]]],ctx.fillStyle)});
 if(night){ctx.fillStyle='rgba(255,217,94,.8)';for(var wi=0;wi<70;wi++)ctx.fillRect(35+(wi*211)%1530,170+(wi*83)%165,4,6)}
 /* montanhas ao fundo */
 poly(ctx,[[0,330],[180,150],[330,300],[470,170],[640,330]],night?'#1e2a6e':'#7aa7d9');
 poly(ctx,[[900,330],[1080,140],[1240,300],[1390,180],[1600,330]],night?'#232f78':'#86b2de');
 ctx.fillStyle=night?'#c9b8ff':'#ffffff';
 [[180,150],[470,170],[1080,140],[1390,180]].forEach(function(p){poly(ctx,[[p[0]-34,p[1]+38],[p[0],p[1]],[p[0]+34,p[1]+38],[p[0]+12,p[1]+26],[p[0],p[1]+40],[p[0]-14,p[1]+24]],ctx.fillStyle)});
}
function tileType(x,y){
 if(x===5||x===11||y===5||y===10)return'road';
 if(x>=7&&x<=10&&y>=6&&y<=9)return'plaza';
 if(x===4||x===6||x===10||x===12||y===4||y===6||y===9||y===11)return'walk';
 return'grass';
}
function drawGround(ctx,night){
 /* palco preenchido: chão até as bordas, sem vazio lilás dominando */
 ctx.fillStyle=night?'#173f2c':'#67b96f';ctx.fillRect(-500,300,W+1000,H);
 ctx.fillStyle=night?'#1d4d33':'#74c47a';ctx.fillRect(-500,430,W+1000,H);
 for(var y=-3;y<17;y++)for(var x=-3;x<20;x++){
  var p=iso(x,y),pts=[[p[0],p[1]],[p[0]+TW/2,p[1]+TH/2],[p[0],p[1]+TH],[p[0]-TW/2,p[1]+TH/2]],tp=tileType(x,y);
  var c=tp==='road'?(night?'#23204a':'#3a3f5c'):tp==='walk'?(night?'#4a4480':'#cfc8e8'):tp==='plaza'?((x+y)%2?(night?'#14532d':'#57b06a'):(night?'#166534':'#65c178')):((x+y)%2?(night?'#1d4d33':'#6fbf73'):(night?'#175c36':'#7ccb7f'));
  poly(ctx,pts,c);
  ctx.strokeStyle=night?'rgba(201,184,255,.14)':'rgba(20,60,40,.14)';ctx.stroke();
  if(tp==='road'){ctx.fillStyle='#ffe58a';var cx=p[0],cy=p[1]+TH/2;
   if(y===5||y===10)ctx.fillRect(cx-14,cy-2,28,4);else ctx.fillRect(cx-2,cy-7,4,14)}
 }
 /* faixas de pedestre */
 ctx.fillStyle='rgba(255,255,255,.85)';
 [[5,5],[11,5],[5,10],[11,10]].forEach(function(c){var p=iso(c[0],c[1]);for(var i=-2;i<3;i++)ctx.fillRect(p[0]+i*13-4,p[1]+TH/2-12,8,24)});
}
function drawRoute(ctx,night){
 /* rua contínua casas -> Mercado -> prédios de trabalho, com calçada e faixas */
 var route=[[0.2,12.5],[4,12.5],[7,12.5],[10.2,12.5],[13.6,12.5],[16.3,12.5],[16.3,9.2],[13,9.2],[11,7],[11,5],[8,5],[5,5],[5,2.6],[2,2.6]].map(function(q){return iso(q[0],q[1])});
 ctx.lineJoin='round';ctx.lineCap='round';
 ctx.strokeStyle=night?'#55507f':'#d8d2ee';ctx.lineWidth=54;ctx.beginPath();
 route.forEach(function(q,i){i?ctx.lineTo(q[0],q[1]+18):ctx.moveTo(q[0],q[1]+18)});ctx.stroke();
 ctx.strokeStyle=night?'#24204c':'#3a3f5c';ctx.lineWidth=40;ctx.beginPath();
 route.forEach(function(q,i){i?ctx.lineTo(q[0],q[1]+18):ctx.moveTo(q[0],q[1]+18)});ctx.stroke();
 ctx.strokeStyle=night?'#d946ef':'#a855f7';ctx.lineWidth=5;ctx.shadowColor='#d946ef';ctx.shadowBlur=night?16:6;
 [-19,19].forEach(function(off){ctx.beginPath();route.forEach(function(q,i){i?ctx.lineTo(q[0],q[1]+18+off):ctx.moveTo(q[0],q[1]+18+off)});ctx.stroke()});ctx.shadowBlur=0;
 ctx.strokeStyle='#ffe58a';ctx.lineWidth=4;ctx.setLineDash([22,18]);ctx.beginPath();
 route.forEach(function(q,i){i?ctx.lineTo(q[0],q[1]+18):ctx.moveTo(q[0],q[1]+18)});ctx.stroke();ctx.setLineDash([]);
}
function drawTree(ctx,x,y,s,night){
 var p=iso(x,y);ctx.fillStyle='#6b4423';ctx.fillRect(p[0]-3,p[1]-16*s,6,18*s);
 ctx.fillStyle=night?'#14532d':'#1e8a4c';
 [[-18,-44,36,22],[-13,-62,26,22],[-7,-78,15,18]].forEach(function(r){ctx.fillRect(p[0]+r[0]*s,p[1]+r[1]*s,r[2]*s,r[3]*s)});
 ctx.fillStyle=night?'#22c55e':'#4ade80';ctx.fillRect(p[0]-12*s,p[1]-56*s,8*s,8*s);ctx.fillRect(p[0]+5*s,p[1]-40*s,8*s,8*s);
}
function drawLamp(ctx,x,y,night){
 var p=iso(x,y);ctx.strokeStyle='#1f2440';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0],p[1]-52);ctx.stroke();
 if(night){var g=ctx.createRadialGradient(p[0],p[1]-56,2,p[0],p[1]-56,58);g.addColorStop(0,'rgba(255,217,94,.85)');g.addColorStop(1,'rgba(255,217,94,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p[0],p[1]-56,58,0,7);ctx.fill()}
 ctx.fillStyle=night?'#ffd95e':'#e5e7eb';ctx.beginPath();ctx.arc(p[0],p[1]-56,7,0,7);ctx.fill();
}
function drawPlaza(ctx,t,night){
 /* lago */
 var c=iso(8.5,7.4);ctx.save();ctx.translate(c[0],c[1]+20);
 ctx.fillStyle=night?'#0e3a6e':'#38b6e8';ctx.beginPath();ctx.ellipse(0,0,150,58,0,0,7);ctx.fill();
 ctx.fillStyle=night?'#155e9e':'#7dd3fc';ctx.beginPath();ctx.ellipse(-24,-10,96,34,0,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=3;
 for(var i=0;i<4;i++){ctx.beginPath();ctx.ellipse(Math.sin(t/700+i)*40,-8+i*13,34+i*12,9+i*3,0,0,7);ctx.stroke()}
 /* fonte */
 ctx.fillStyle='#c9b8ff';ctx.fillRect(-7,-52,14,40);ctx.beginPath();ctx.ellipse(0,-12,34,12,0,0,7);ctx.fill();
 ctx.strokeStyle=night?'#a5f3fc':'#e0f2fe';ctx.lineWidth=4;
 for(var j=-2;j<3;j++){ctx.beginPath();ctx.moveTo(0,-58);ctx.quadraticCurveTo(j*22,-86,j*34,-34);ctx.stroke()}
 ctx.restore();
 /* playground + bancos */
 var s=iso(10.3,8.8);ctx.strokeStyle='#dc2626';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(s[0]-34,s[1]);ctx.lineTo(s[0]-10,s[1]-52);ctx.lineTo(s[0]+30,s[1]-8);ctx.stroke();
 ctx.fillStyle='#f59e0b';ctx.fillRect(s[0]-8,s[1]-56,42,8);
 [[7.2,9.3],[9.8,6.4]].forEach(function(b){var p=iso(b[0],b[1]);ctx.fillStyle='#8a5a3b';ctx.fillRect(p[0]-26,p[1]-8,52,8);ctx.fillRect(p[0]-26,p[1]-22,52,7)});
 [[6.7,6.3],[10.4,6.2],[6.8,9.4],[10.5,9.5],[8.5,9.7]].forEach(function(p){drawTree(ctx,p[0],p[1],1,night)});
}

/* casa humana detalhada pixel: telhado, varanda, jardim, cerca, caixa de correio */
function drawHouse(ctx,gx,gy,wall,roof,sign,night,t,garage){
 var p=iso(gx,gy),x=p[0],y=p[1]+26;
 ctx.fillStyle='rgba(20,16,60,.14)';ctx.beginPath();ctx.ellipse(x+4,y+3,58,10,0,0,7);ctx.fill();
 /* jardim + caminho de pedras */
 ctx.fillStyle=night?'#175c36':'#57b06a';ctx.beginPath();ctx.ellipse(x,y+2,92,24,0,0,7);ctx.fill();
 ctx.fillStyle='#e7ddc8';[0,1,2].forEach(function(i){ctx.beginPath();ctx.ellipse(x-6+i*4,y-2+i*7,15-i*2,5,0,0,7);ctx.fill()});
 /* cerca branca */
 ctx.fillStyle='#ffffff';for(var f=-4;f<5;f++){if(f===0)continue;ctx.fillRect(x+f*19-3,y-16-Math.abs(f)*2,6,20)}
 ctx.fillRect(x-84,y-12,72,4);ctx.fillRect(x+14,y-12,72,4);
 /* flores do jardim */
 ['#f472b6','#ffd95e','#c9b8ff','#fb7185','#ffffff'].forEach(function(c,i){
  ctx.fillStyle=c;var fx=x-70+i*34,fy=y-4+(i%2)*8;ctx.fillRect(fx,fy,6,6);ctx.fillRect(fx+2,fy-4,3,4);
  ctx.fillStyle='#1e8a4c';ctx.fillRect(fx+2,fy+5,2,7)});
 /* paredes frente + lateral (isométrico) */
 ctx.fillStyle=shade(wall,night?.72:1);ctx.fillRect(x-58,y-78,92,78);
 poly(ctx,[[x+34,y-78],[x+72,y-96],[x+72,y-18],[x+34,y]],shade(wall,night?.5:.78));
 /* tijolinhos / textura */
 ctx.fillStyle='rgba(0,0,0,.08)';for(var r2=0;r2<5;r2++)for(var c2=0;c2<6;c2++)ctx.fillRect(x-54+c2*15+(r2%2)*7,y-72+r2*15,9,3);
 /* telhado com telhas + chaminé com fumacinha de casa */
 poly(ctx,[[x-70,y-78],[x-12,y-124],[x+46,y-78]],shade(roof,night?.75:1));
 poly(ctx,[[x-12,y-124],[x+26,y-140],[x+84,y-96],[x+46,y-78]],shade(roof,night?.55:.8));
 ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=2;
 for(var tl=1;tl<5;tl++){ctx.beginPath();ctx.moveTo(x-70+tl*13,y-78-tl*2);ctx.lineTo(x-12+tl*4,y-124+tl*9);ctx.stroke()}
 ctx.fillStyle='#9a3412';ctx.fillRect(x+38,y-132,16,30);
 if(!reduced)for(var sm=0;sm<3;sm++){var ph=((t/1400)+sm*.33)%1;
  ctx.fillStyle='rgba(255,255,255,'+(0.5*(1-ph))+')';
  ctx.beginPath();ctx.arc(x+46+Math.sin(t/700+sm)*6*ph,y-138-ph*42,6+ph*10,0,7);ctx.fill()}
 /* painel solar no telhado */
 ctx.save();ctx.translate(x-24,y-99);ctx.rotate(-.32);ctx.fillStyle='#075985';ctx.fillRect(-24,-13,48,26);
 ctx.fillStyle='#38bdf8';for(var spx=0;spx<3;spx++)for(var spy=0;spy<2;spy++)ctx.fillRect(-21+spx*15,-10+spy*12,12,9);
 ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2;ctx.strokeRect(-24,-13,48,26);ctx.restore();
 /* janelas com cortina, veneziana e floreira */
 [[x-48,y-62],[x+8,y-62]].forEach(function(wd){
  ctx.fillStyle=night?'#ffd95e':'#bfe6fb';if(night){ctx.shadowColor='#ffd95e';ctx.shadowBlur=12}
  ctx.fillRect(wd[0],wd[1],26,30);ctx.shadowBlur=0;
  ctx.fillStyle='#ffffff';ctx.fillRect(wd[0],wd[1],7,20);ctx.fillRect(wd[0]+19,wd[1],7,20);
  ctx.strokeStyle='#7c4a21';ctx.lineWidth=3;ctx.strokeRect(wd[0],wd[1],26,30);
  ctx.fillStyle=shade(roof,1);ctx.fillRect(wd[0]-9,wd[1],7,30);ctx.fillRect(wd[0]+28,wd[1],7,30);
  ctx.fillStyle='#db2777';ctx.fillRect(wd[0]-2,wd[1]+30,30,6);
  ctx.fillStyle='#f472b6';ctx.fillRect(wd[0]+2,wd[1]+25,6,6);ctx.fillRect(wd[0]+16,wd[1]+25,6,6)});
 /* porta com guirlanda, maçaneta, degraus e varanda */
 ctx.fillStyle='#5b3413';ctx.fillRect(x-24,y-48,28,48);
 ctx.fillStyle=shade(roof,1.1);ctx.fillRect(x-20,y-44,20,18);
 ctx.strokeStyle='#1e8a4c';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x-10,y-34,7,0,7);ctx.stroke();
 ctx.fillStyle='#ef4444';ctx.fillRect(x-12,y-28,4,4);
 ctx.fillStyle='#ffd95e';ctx.beginPath();ctx.arc(x+1,y-22,3,0,7);ctx.fill();
 ctx.fillStyle='#cbbfa5';ctx.fillRect(x-30,y-4,40,5);ctx.fillRect(x-34,y+1,48,5);
 ctx.fillStyle=shade(roof,night?.8:1);poly(ctx,[[x-40,y-52],[x+22,y-52],[x+30,y-62],[x-32,y-62]],ctx.fillStyle);
 ctx.fillStyle='#7c4a21';ctx.fillRect(x-38,y-52,5,50);ctx.fillRect(x+18,y-52,5,50);
 /* luzinhas da varanda à noite */
 if(night){for(var li=0;li<6;li++){ctx.fillStyle=['#ffd95e','#f472b6','#67e8f9'][li%3];
  ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x-34+li*12,y-50+Math.sin(li*2)*3,3,0,7);ctx.fill()}ctx.shadowBlur=0}
 /* caixa de correio */
 ctx.fillStyle='#7c4a21';ctx.fillRect(x+52,y-26,4,26);
 ctx.fillStyle='#6d28d9';ctx.beginPath();ctx.roundRect(x+42,y-42,26,17,6);ctx.fill();
 ctx.fillStyle='#ffffff';ctx.fillRect(x+48,y-37,14,4);
 /* garagem / lojinha lateral */
 if(garage){ctx.fillStyle=shade(wall,night?.6:.9);ctx.fillRect(x+72,y-52,52,52);
  poly(ctx,[[x+66,y-52],[x+98,y-74],[x+130,y-52]],shade(roof,night?.7:1));
  ctx.fillStyle='#94a3b8';ctx.fillRect(x+80,y-42,36,42);
  ctx.strokeStyle='#64748b';for(var gl=0;gl<4;gl++){ctx.beginPath();ctx.moveTo(x+80,y-32+gl*10);ctx.lineTo(x+116,y-32+gl*10);ctx.stroke()}}
 /* casa moderna elite: vidro, piscina do jardim e borda neon lilás */
 ctx.fillStyle=night?'rgba(125,211,252,.55)':'rgba(186,230,253,.75)';ctx.fillRect(x-54,y-70,18,58);ctx.fillRect(x+16,y-70,14,58);
 ctx.strokeStyle=night?'#e879f9':'#a855f7';ctx.lineWidth=3;ctx.shadowColor='#d946ef';ctx.shadowBlur=night?12:4;
 ctx.beginPath();ctx.moveTo(x-58,y-78);ctx.lineTo(x+34,y-78);ctx.lineTo(x+72,y-96);ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle=night?'#0369a1':'#38bdf8';ctx.beginPath();ctx.ellipse(x+62,y+8,30,9,0,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x+62,y+8,20,5,0,0,7);ctx.stroke();
 if(sign){ctx.font='800 16px system-ui';var tw=ctx.measureText(sign).width+22;
  ctx.fillStyle='#ffffffee';ctx.strokeStyle='#ffd95e';ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(x-tw/2,y-152,tw,27,8);ctx.fill();ctx.stroke();
  ctx.fillStyle='#24104f';ctx.textAlign='center';ctx.fillText(sign,x,y-134)}
}

function drawBuilding(ctx,b,t,night){
 var name=b[0],icon=b[1],gx=b[2],gy=b[3],w=b[4],d=b[5],h=b[6],col=b[7];
 var A=iso(gx,gy),B=iso(gx+w,gy),C=iso(gx+w,gy+d),D=iso(gx,gy+d);
 function up(p){return[p[0],p[1]-h]}
 var hasErr=AGENTS.some(function(a,i){return a[2]===name&&stateFor(i)==='erro'});
 var hasDone=AGENTS.some(function(a,i){return a[2]===name&&stateFor(i)==='concluido'});
 /* sombra */
 poly(ctx,[[D[0]+8,D[1]+4],[C[0]+8,C[1]+4],[C[0]+24,C[1]+14],[D[0]+24,D[1]+14]],'rgba(20,16,60,.13)');
 poly(ctx,[D,C,up(C),up(D)],shade(col,night?.62:.82));       /* face esquerda/frente */
 poly(ctx,[C,B,up(B),up(C)],shade(col,night?.45:.62));       /* face direita */
 poly(ctx,[up(A),up(B),up(C),up(D)],shade(col,night?.85:1.18)); /* telhado */
 ctx.strokeStyle='rgba(255,217,94,.55)';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(up(D)[0],up(D)[1]);ctx.lineTo(up(C)[0],up(C)[1]);ctx.lineTo(up(B)[0],up(B)[1]);ctx.stroke();
 /* janelas nas duas faces */
 function windows(P,Q){
  var cols=Math.max(2,Math.round(w*1.6)),rows=Math.max(3,Math.round(h/42));
  for(var r=0;r<rows;r++)for(var cix=0;cix<cols;cix++){
   var fx=(cix+.5)/cols,fy=(r+.65)/(rows+.4);
   var x=P[0]+(Q[0]-P[0])*fx,y=P[1]+(Q[1]-P[1])*fx-h*fy;
   var lit=night?((r*7+cix*3+gx)%4!==0):((r+cix)%5===0);
   ctx.fillStyle=lit?'#ffd95e':(night?'#1e2a5e':'#bfe6fb');
   if(lit&&night){ctx.shadowColor='#ffd95e';ctx.shadowBlur=9}else ctx.shadowBlur=0;
   ctx.fillRect(x-7,y-9,14,18);
   ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.85)';
   ctx.fillRect(x-7,y-9,4,11);ctx.fillRect(x+3,y-9,4,11); /* cortinas */
   if((r+cix)%3===0){ctx.fillStyle='#db2777';ctx.fillRect(x-8,y+9,16,4);
    ctx.fillStyle='#f472b6';ctx.fillRect(x-6,y+6,4,4);ctx.fillRect(x+2,y+6,4,4)} /* floreira */
  }ctx.shadowBlur=0;
 }
 windows(D,C);windows(C,B);
 /* Modelo 2 elite: vidro navy/roxo, neon vertical, terraços verdes e cascata */
 ctx.save();ctx.globalAlpha=.28;poly(ctx,[D,C,up(C),up(D)],'#38bdf8');poly(ctx,[C,B,up(B),up(C)],'#7c3aed');ctx.restore();
 ctx.strokeStyle=night?'#e879f9':'#a855f7';ctx.lineWidth=4;ctx.shadowColor='#d946ef';ctx.shadowBlur=night?18:7;
 [D,C,B].forEach(function(P){ctx.beginPath();ctx.moveTo(P[0],P[1]-6);ctx.lineTo(P[0],P[1]-h+8);ctx.stroke()});
 ctx.beginPath();ctx.moveTo(up(D)[0],up(D)[1]);ctx.lineTo(up(C)[0],up(C)[1]);ctx.lineTo(up(B)[0],up(B)[1]);ctx.stroke();ctx.shadowBlur=0;
 for(var tr=0;tr<3;tr++){var ty=D[1]-h*(.34+tr*.22),tx=(D[0]+C[0])/2+(tr%2?18:-18);
  ctx.fillStyle=night?'#166534':'#22c55e';ctx.beginPath();ctx.ellipse(tx,ty,22,7,0,0,7);ctx.fill();
  ctx.fillStyle='#f472b6';ctx.fillRect(tx-18,ty-7,6,6);ctx.fillRect(tx+12,ty-5,6,6)}
 if(name==='Dados'){
  ctx.strokeStyle=night?'#a5f3fc':'#7dd3fc';ctx.lineWidth=9;ctx.shadowColor='#38bdf8';ctx.shadowBlur=night?16:6;
  ctx.beginPath();var wx=(C[0]+B[0])/2;ctx.moveTo(wx,up(C)[1]+18);ctx.quadraticCurveTo(wx+18,(up(C)[1]+C[1])/2,wx,C[1]-8);ctx.stroke();ctx.shadowBlur=0;
  ctx.fillStyle=night?'#075985':'#38bdf8';ctx.beginPath();ctx.ellipse(wx,C[1]-2,34,10,0,0,7);ctx.fill()}
 if(name==='Produto'){var mp=[(up(A)[0]+up(C)[0])/2,(up(A)[1]+up(C)[1])/2-54];
  ctx.save();ctx.shadowColor='#ffd95e';ctx.shadowBlur=night?42:20;ctx.fillStyle='#ffd95e';
  ctx.beginPath();ctx.arc(mp[0],mp[1],34,0,7);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle=night?'#171050':'#7ec8f2';ctx.beginPath();ctx.arc(mp[0]+16,mp[1]-9,29,0,7);ctx.fill();ctx.restore()}
 /* porta + toldo */
 var door=[(D[0]+C[0])/2,(D[1]+C[1])/2];
 ctx.fillStyle='#101a4d';ctx.fillRect(door[0]-13,door[1]-38,26,38);
 ctx.fillStyle='#ffd95e';ctx.fillRect(door[0]-20,door[1]-46,40,8);
 /* detalhes de telhado: painel solar, antena, heliporto voador */
 var rc=[(up(A)[0]+up(C)[0])/2,(up(A)[1]+up(C)[1])/2];
 ctx.save();ctx.translate(rc[0]-14,rc[1]+2);ctx.rotate(-.28);ctx.fillStyle='#075985';ctx.fillRect(-30,-14,60,28);
 ctx.fillStyle='#38bdf8';for(var bpx=0;bpx<4;bpx++)for(var bpy=0;bpy<2;bpy++)ctx.fillRect(-27+bpx*15,-11+bpy*13,12,10);
 ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2;ctx.strokeRect(-30,-14,60,28);ctx.restore();
 ctx.strokeStyle='#e5e7eb';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(rc[0]+38,rc[1]-4);ctx.lineTo(rc[0]+38,rc[1]-46);ctx.stroke();
 ctx.fillStyle=(Math.floor(t/500)%2)?'#ffd95e':'#b45309';ctx.beginPath();ctx.arc(rc[0]+38,rc[1]-50,5,0,7);ctx.fill();
 if(name==='Engenharia'||name==='Orçamentos'||name==='Dados'||name==='Segurança'){ctx.strokeStyle='#ffd95e';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(rc[0]-2,rc[1]+2,30,13,0,0,7);ctx.stroke();
  ctx.fillStyle='#ffd95e';ctx.font='800 15px system-ui';ctx.textAlign='center';ctx.fillText('H',rc[0]-2,rc[1]+7)}
 /* letreiro do setor/projeto */
 var label=(name==='Produto'?'🏛️ PREFEITURA · Produto':icon+' '+name);
 ctx.font='800 17px system-ui';var tw=ctx.measureText(label).width+26;
 var lx=rc[0]-tw/2,ly=up(A)[1]-58;
 ctx.fillStyle=night?'#101a4dee':'#ffffffee';ctx.strokeStyle='#ffd95e';ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(lx,ly,tw,32,9);ctx.fill();ctx.stroke();
 ctx.fillStyle=night?'#ffffff':'#24104f';ctx.textAlign='center';ctx.fillText(label,rc[0],ly+22);
 var stIcon=hasErr?'⚠':hasDone?'✓':'●',stCol=hasErr?'#dc2626':hasDone?'#16a34a':'#2563eb';
 ctx.fillStyle=stCol;ctx.beginPath();ctx.arc(lx+tw+18,ly+16,14,0,7);ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';
 ctx.font='900 17px system-ui';ctx.fillText(stIcon,lx+tw+18,ly+22);
 if(hasDone&&!reduced&&Math.random()<.012)burst(rc[0],ly-6,26);
 if(hasErr){ /* fumaça escura de erro */
  for(var i=0;i<5;i++){var ph=((t/900)+i*.22)%1;
   ctx.fillStyle='rgba(30,30,40,'+(0.55*(1-ph))+')';
   ctx.beginPath();ctx.arc(rc[0]+18+Math.sin(t/600+i)*10*ph,ly-14-ph*86,13+ph*24,0,7);ctx.fill()}
  
 }
 return{x:rc[0],y:rc[1],top:ly,bottom:C[1],left:Math.min(D[0],A[0])-10,right:Math.max(B[0],C[0])+10,name:name};
}
function drawPerson(ctx,x,y,a,st,t,moving,scale,showName){
 var s=scale||1,bob=moving&&!reduced?Math.abs(Math.sin(t/130+a[0].length))*3:0;
 var idx=AGENTS.indexOf(a);if(idx<0)idx=99;
 var isLunia=a[0]==='Lunia',isAmanda=a[0]==='Amanda';
 var hairCols=['#3b2314','#111827','#6b4423','#92400e','#374151','#7c2d12','#1f2937','#a16207'];
 var hair=(isLunia||isAmanda)?'#2b1a12':hairCols[idx%hairCols.length];
 var hairStyle=(isLunia||isAmanda)?0:idx%5; /* 0 longo cacheado,1 curto,2 coque,3 espetado,4 raspado+antena */
 var robot=idx%7; /* parte robótica diferenciada de cada funcionário */
 var pants=['#24104f','#1e3a5f','#334155','#3b0764','#0f766e','#7c2d12'][idx%6];
 ctx.fillStyle='rgba(20,16,60,.15)';ctx.beginPath();ctx.ellipse(x,y+3,11*s,3.5*s,0,0,7);ctx.fill();
 var swing=moving&&!reduced?Math.sin(t/130+a[0].length)*7:0;
 /* cabelo longo atrás do corpo */
 if(hairStyle===0){ctx.fillStyle=hair;
  ctx.fillRect(x-13*s,y-62*s-bob,26*s,42*s);
  for(var hc=0;hc<4;hc++){ctx.beginPath();ctx.arc(x-11*s+hc*7*s,y-20*s-bob,5*s,0,7);ctx.fill()}}
 /* pernas articuladas (uma pode ser robótica) + sapatos */
 [[-8,swing,robot===1],[2,-swing,robot===6]].forEach(function(leg){
  var lx=x+leg[0]*s+leg[1]*s*.6;
  ctx.fillStyle=leg[2]?'#9fb3c8':pants;ctx.fillRect(lx,y-17*s-bob,6*s,15*s);
  if(leg[2]){ctx.fillStyle='#67e8f9';ctx.fillRect(lx,y-11*s-bob,6*s,2.5*s);
   ctx.fillStyle='#334155';ctx.beginPath();ctx.arc(lx+3*s,y-9*s-bob,3*s,0,7);ctx.fill()}
  ctx.fillStyle=leg[2]?'#475569':'#111827';ctx.fillRect(lx-1*s,y-3*s-bob,9*s,3.5*s)});
 /* corpo: roupa variada, cinto, crachá da Lunexia */
 ctx.fillStyle=isLunia?'#2563eb':a[6];ctx.fillRect(x-10*s,y-39*s-bob,20*s,24*s);
 if(isLunia){ctx.fillStyle='#7c3aed';poly(ctx,[[x-10*s,y-16*s-bob],[x+10*s,y-16*s-bob],[x+14*s,y-4*s-bob],[x-14*s,y-4*s-bob]],'#7c3aed')}
 ctx.fillStyle='#ffd95e';ctx.fillRect(x-10*s,y-39*s-bob,20*s,4*s);
 ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(x-2*s,y-35*s-bob,4*s,13*s); /* zíper/camisa */
 ctx.fillStyle='#24104f';ctx.fillRect(x-10*s,y-19*s-bob,20*s,3.5*s);
 ctx.fillStyle='#ffd95e';ctx.fillRect(x-2.5*s,y-19*s-bob,5*s,3.5*s);
 ctx.fillStyle='#ffffff';ctx.fillRect(x+4*s,y-32*s-bob,5*s,7*s); /* crachá */
 ctx.fillStyle='#7c3aed';ctx.fillRect(x+5*s,y-31*s-bob,3*s,3*s);
 if(idx%4===2){ctx.fillStyle='#f472b6';ctx.fillRect(x-9*s,y-42*s-bob,18*s,5*s)} /* cachecol */
 /* braços articulados (um pode ser robótico metálico) + mãos */
 [[-15,swing,robot===5],[10,-swing,robot===0]].forEach(function(arm){
  var ax=x+arm[0]*s,ay=y-37*s-bob+arm[1]*s*.5;
  ctx.fillStyle=arm[2]?'#9fb3c8':(isLunia?'#2563eb':a[6]);ctx.fillRect(ax,ay,5*s,13*s);
  ctx.fillStyle=arm[2]?'#cbd5e1':a[5];ctx.fillRect(ax,ay+13*s,5*s,6*s);
  if(arm[2]){ctx.fillStyle='#67e8f9';ctx.fillRect(ax,ay+8*s,5*s,2.5*s);
   ctx.fillStyle='#334155';ctx.beginPath();ctx.arc(ax+2.5*s,ay+13*s,3*s,0,7);ctx.fill();
   ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(ax+2.5*s,ay+17*s,2*s,0,7);ctx.fill()}});
 if(robot===4){ctx.fillStyle='#9fb3c8';ctx.beginPath();ctx.arc(x+11*s,y-39*s-bob,6*s,0,7);ctx.fill();
  ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(x+11*s,y-39*s-bob,2.5*s,0,7);ctx.fill()} /* ombro robótico */
 /* pescoço (anel robótico em alguns) + cabeça humana */
 ctx.fillStyle=robot===3?'#9fb3c8':a[5];ctx.fillRect(x-3.5*s,y-45*s-bob,7*s,7*s);
 if(robot===3){ctx.fillStyle='#67e8f9';ctx.fillRect(x-4.5*s,y-42*s-bob,9*s,2.5*s)}
 ctx.fillStyle=a[5];ctx.fillRect(x-9*s,y-63*s-bob,18*s,19*s);
 ctx.fillRect(x-11*s,y-54*s-bob,2.5*s,6*s);ctx.fillRect(x+8.5*s,y-54*s-bob,2.5*s,6*s); /* orelhas */
 if(robot===3){ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(x+10*s,y-51*s-bob,2.5*s,0,7);ctx.fill()} /* fone/luz */
 /* metade do rosto robótica em alguns: placa metálica + olho brilhante */
 if(robot===2){ctx.fillStyle='#b8c7d9';ctx.fillRect(x+1*s,y-63*s-bob,8*s,19*s);
  ctx.strokeStyle='#64748b';ctx.lineWidth=1.2*s;ctx.strokeRect(x+1*s,y-63*s-bob,8*s,19*s);
  ctx.fillStyle='#22d3ee';ctx.shadowColor='#22d3ee';ctx.shadowBlur=7*s;
  ctx.beginPath();ctx.arc(x+5*s,y-53*s-bob,2.4*s,0,7);ctx.fill();ctx.shadowBlur=0}
 /* cabelo por estilo */
 ctx.fillStyle=hair;
 if(hairStyle===0){ctx.fillRect(x-10*s,y-66*s-bob,20*s,9*s);
  for(var c1=0;c1<4;c1++){ctx.beginPath();ctx.arc(x-8*s+c1*5.5*s,y-58*s-bob,4*s,0,7);ctx.fill()}}
 else if(hairStyle===1){ctx.fillRect(x-9*s,y-65*s-bob,18*s,7*s);ctx.fillRect(x-9*s,y-60*s-bob,4*s,8*s)}
 else if(hairStyle===2){ctx.fillRect(x-9*s,y-65*s-bob,18*s,6*s);
  ctx.beginPath();ctx.arc(x,y-68*s-bob,6*s,0,7);ctx.fill()}
 else if(hairStyle===3){for(var sp2=0;sp2<4;sp2++)poly(ctx,[[x-9*s+sp2*5*s,y-62*s-bob],[x-6*s+sp2*5*s,y-72*s-bob],[x-3*s+sp2*5*s,y-62*s-bob]],hair)}
 else{ctx.fillRect(x-9*s,y-64*s-bob,18*s,3.5*s);
  ctx.strokeStyle='#9fb3c8';ctx.lineWidth=2*s;ctx.beginPath();ctx.moveTo(x+6*s,y-64*s-bob);ctx.lineTo(x+9*s,y-74*s-bob);ctx.stroke();
  ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(x+9*s,y-75*s-bob,2.6*s,0,7);ctx.fill()}
 /* rosto: olhos, sorriso, bochecha; óculos em alguns */
 ctx.fillStyle='#1f2937';
 if(robot!==2)ctx.fillRect(x+3*s,y-54*s-bob,3*s,3.5*s);
 ctx.fillRect(x-6*s,y-54*s-bob,3*s,3.5*s);
 ctx.strokeStyle='#7c2d12';ctx.lineWidth=1.6*s;ctx.beginPath();
 ctx.arc(x,y-49*s-bob,3.6*s,.15*Math.PI,.85*Math.PI);ctx.stroke();
 ctx.fillStyle='rgba(244,114,182,.55)';
 ctx.beginPath();ctx.arc(x-6.5*s,y-49*s-bob,2.4*s,0,7);ctx.fill();
 if(robot!==2){ctx.beginPath();ctx.arc(x+6.5*s,y-49*s-bob,2.4*s,0,7);ctx.fill()}
 if(idx%5===3){ctx.strokeStyle='#24104f';ctx.lineWidth=1.8*s;
  ctx.strokeRect(x-8*s,y-57*s-bob,7*s,7*s);ctx.strokeRect(x+1*s,y-57*s-bob,7*s,7*s)}
 if(isLunia){ctx.font=(16*s)+'px system-ui';ctx.textAlign='center';ctx.fillText('🌙',x+13*s,y-64*s-bob)}
 if(isAmanda){ctx.font=(17*s)+'px system-ui';ctx.textAlign='center';ctx.fillText('👑',x,y-70*s-bob)}
 /* nome sobre a cabeça + estado */
 ctx.fillStyle={trabalhando:'#22c55e',concluido:'#f59e0b',erro:'#ef4444',aguardando:'#eab308',ocioso:'#94a3b8'}[st];
 ctx.beginPath();ctx.arc(x+13*s,y-66*s-bob,5.5*s,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='900 '+(9*s)+'px system-ui';ctx.textAlign='center';
 ctx.fillText(st==='concluido'?'✓':st==='erro'?'!':'●',x+13*s,y-62.5*s-bob);
 if(showName){var nm=a[0].split(' ')[0];
  ctx.font='800 '+(14*s)+'px system-ui';var tw=ctx.measureText(nm).width+14*s;
  ctx.fillStyle='rgba(255,255,255,.96)';ctx.beginPath();ctx.roundRect(x-tw/2,y-94*s-bob,tw,20*s,9*s);ctx.fill();
  ctx.strokeStyle='#ffd95e';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#24104f';ctx.textAlign='center';ctx.fillText(nm,x,y-80*s-bob)}
 if(st==='erro'){ctx.font=(20*s)+'px system-ui';ctx.fillText('💨',x+22*s,y-54*s-bob)}
 if(st==='concluido'){ctx.font=(17*s)+'px system-ui';ctx.fillText('🎉',x-24*s,y-54*s-bob)}
}
function drawCar(ctx,gx,gy,dir,color,night,fly){
 var p=iso(gx,gy),y=p[1]+10-(fly?150+Math.sin(gx*2)*10:0);
 if(fly){ctx.strokeStyle='rgba(217,70,239,.85)';ctx.lineWidth=6;ctx.shadowColor='#d946ef';ctx.shadowBlur=14;ctx.beginPath();
  ctx.moveTo(p[0]-dir*110,y+10);ctx.lineTo(p[0]-dir*34,y+4);ctx.stroke();ctx.shadowBlur=0;
  ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(p[0],p[1]+16,44,11,0,0,7);ctx.fill()}
 ctx.save();ctx.translate(p[0],y);ctx.scale(dir,1);
 ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-42,-20,84,24,9);ctx.fill();
 ctx.fillStyle=shade(color.startsWith('#')?color:'#64748b',1.25);ctx.beginPath();ctx.roundRect(-24,-36,46,20,8);ctx.fill();
 ctx.fillStyle=night?'#ffe58a':'#bfe6fb';ctx.fillRect(-18,-32,16,13);ctx.fillRect(4,-32,14,13);
 if(!fly){ctx.fillStyle='#111827';[-26,24].forEach(function(wx){ctx.beginPath();ctx.arc(wx,5,10,0,7);ctx.fill();
  ctx.fillStyle='#e5e7eb';ctx.beginPath();ctx.arc(wx,5,4,0,7);ctx.fill();ctx.fillStyle='#111827'})}
 else{ctx.fillStyle='#67e8f9';ctx.fillRect(-38,6,76,5)}
 if(night){var g=ctx.createRadialGradient(46,-8,2,96,-4,58);g.addColorStop(0,'rgba(255,229,138,.8)');g.addColorStop(1,'rgba(255,229,138,0)');
  ctx.fillStyle=g;poly(ctx,[[42,-14],[112,-26],[112,14],[42,0]],g)}
 ctx.fillStyle='#fff7ae';ctx.fillRect(38,-13,7,7);
 ctx.restore();
}
function drawCity(ctx,t){
 var night=nightNow();
 drawSky(ctx,t,night);
 ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.s,cam.s);
 drawGround(ctx,night);drawPlaza(ctx,t,night);
 /* árvores e postes nas calçadas */
 [[0.4,5.6],[4.4,5.6],[6.4,5.6],[10.4,5.6],[12.4,5.6],[16.4,5.6],[0.4,10.6],[4.4,10.6],[12.4,10.6],[16.4,10.6],[5.6,0.4],[5.6,8.4],[11.6,2.4],[11.6,12.4],[2.4,12.6],[8.5,12.6],[14.5,12.6]].forEach(function(p){drawTree(ctx,p[0],p[1],.9,night)});
 [[5.55,2],[5.55,7.5],[11.55,2],[11.55,7.5],[2,5.55],[8.5,5.55],[14.5,5.55],[2,10.55],[8.5,10.55],[14.5,10.55]].forEach(function(p){drawLamp(ctx,p[0],p[1],night)});
 /* bairro de casas humanas detalhadas */
 drawHouse(ctx,1,11.7,'#e0e7ff','#312e81','🏠 Casa da equipe',night,t,false);
 drawHouse(ctx,4,11.9,'#fae8ff','#7e22ce','☕ Café Lunexia',night,t,false);
 drawHouse(ctx,7,11.7,'#dbeafe','#1d4ed8','🏠',night,t,true);
 drawHouse(ctx,10.2,11.9,'#dcfce7','#166534','🛒 Mercado',night,t,false);
 drawHouse(ctx,13.6,11.7,'#ede9fe','#5b21b6','🏠',night,t,true);
 drawHouse(ctx,16.3,8.6,'#ffedd5','#9a3412','🏠',night,t,false);
 drawHouse(ctx,0.2,8.6,'#ffe4e6','#881337','🏠',night,t,false);
 drawRoute(ctx,night);
 /* prédios ordenados por profundidade + agentes entre eles */
 var boxes=BUILDINGS.map(function(b){return b}).sort(function(a,b){return(a[2]+a[3])-(b[2]+b[3])});
 window.__lxcBoxes=boxes.map(function(b){return drawBuilding(ctx,b,t,night)});
 /* carros no chão */
 var sp=reduced?0:t/1000;
 drawCar(ctx,((sp*1.15)%21)-2,5.5,1,'#facc15',night,false);
 drawCar(ctx,19-((sp*.85+6)%21),10.5,-1,'#38bdf8',night,false);
 drawCar(ctx,5.5,((sp*.7+3)%17)-1.5,1,'#f472b6',night,false);
 /* agentes andando */
 var order=AGENTS.map(function(a,i){return i}).sort(function(i,j){return(pos[i].x+pos[i].y)-(pos[j].x+pos[j].y)});
 window.__lxcAgents=[];
 order.forEach(function(i){
  var a=AGENTS[i],st=stateFor(i);
  if(prevState[i]&&prevState[i]!=='concluido'&&st==='concluido'){var pp=iso(pos[i].x,pos[i].y);burst(pp[0],pp[1]-70,40)}
  prevState[i]=st;
  var tg=targetFor(i,t),dx=tg.x-pos[i].x,dy=tg.y-pos[i].y,dist=Math.hypot(dx,dy);
  pos[i].moving=dist>.12?1:0;
  if(!reduced&&dist>.02){var step=Math.min(dist,.016);pos[i].x+=dx/dist*step;pos[i].y+=dy/dist*step}
  var p=iso(pos[i].x,pos[i].y);
  var dim=(filter!=='todos'&&filter!==st)||(query&&a.join(' ').toLowerCase().indexOf(query)<0);
  ctx.globalAlpha=dim?.22:1;
  drawPerson(ctx,p[0],p[1]+16,a,st,t,pos[i].moving,.92,hoverAgent===i||selected===i||!!query);
  ctx.globalAlpha=1;
  window.__lxcAgents.push({i:i,x:p[0],y:p[1]-24});
 });
 /* Amanda, a chefe, recebendo a equipe na Prefeitura */
 var amp=iso(1,3.1);drawPerson(ctx,amp[0],amp[1]+16,['Amanda','Chefe','Produto','👑','Comandar a Lunexia','#c98a5e','#7c3aed'],'trabalhando',t,0,.98,hoverAgent===-2||selected===-2);
 window.__lxcAgents.push({i:-2,x:amp[0],y:amp[1]-24});
 /* carros voadores + drones (tecnologia elite) */
 drawCar(ctx,((sp*1.7)%23)-3,2.2,1,'#22d3ee',night,true);
 drawCar(ctx,20-((sp*1.35+9)%23),7.8,-1,'#a78bfa',night,true);
 drawCar(ctx,((sp*2.1+14)%23)-3,11.8,1,'#ffd95e',night,true);
 [[3.5,3.5],[13.5,8.5],[8.5,1.2],[16.5,10.5]].forEach(function(d,di){var p=iso(d[0]+Math.sin(t/1600+di*3)*.8,d[1]);
  ctx.font='30px system-ui';ctx.textAlign='center';ctx.fillText('🛸',p[0],p[1]-190+Math.sin(t/500+di)*8)});
 /* confetes */
 particles=particles.filter(function(p){return p.life>0});
 particles.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.life--;p.rot+=.15;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.c;ctx.fillRect(-p.r,-p.r/2,p.r*2,p.r);ctx.restore()});
 ctx.restore();
}
function drawInterior(ctx,t){
 var night=nightNow(),list=AGENTS.map(function(a,i){return[a,i]}).filter(function(x){return x[0][2]===sector});
 ctx.fillStyle=night?'#141038':'#2a1a5e';ctx.fillRect(0,0,W,H);
 ctx.fillStyle=night?'#241a52':'#4c3a8f';ctx.fillRect(70,70,W-140,H-140);
 /* piso quadriculado de cima */
 for(var y=0;y<10;y++)for(var x=0;x<16;x++){ctx.fillStyle=(x+y)%2?(night?'#2d2160':'#5b4aa8'):(night?'#261b54':'#6653b8');
  ctx.fillRect(90+x*90,90+y*80,88,78)}
 /* janela grande com a cidade/noite */
 ctx.fillStyle=night?'#070b33':'#bfe6fb';ctx.fillRect(120,105,520,150);
 ctx.strokeStyle='#ffd95e';ctx.lineWidth=5;ctx.strokeRect(120,105,520,150);
 ctx.font='44px system-ui';ctx.fillText(night?'🌙':'☀️',560,165);
 ctx.font='30px system-ui';ctx.fillText('🏙️ 🚗 🌳',150,230);
 /* quadro de metas */
 ctx.fillStyle='#ffffff';ctx.fillRect(1010,105,470,150);ctx.strokeStyle='#8b5cf6';ctx.strokeRect(1010,105,470,150);
 ctx.fillStyle='#24104f';ctx.font='800 30px system-ui';ctx.textAlign='left';
 ctx.fillText('🎯 Meta do setor',1040,155);
 ctx.font='600 24px system-ui';ctx.fillText('Avançar '+sector+' hoje',1040,200);
 ctx.fillText('Confete = concluído 🎉',1040,238);
 /* tapete */
 ctx.fillStyle='#6d28d9';ctx.beginPath();ctx.ellipse(800,700,430,120,0,0,7);ctx.fill();
 ctx.strokeStyle='#ffd95e';ctx.lineWidth=4;ctx.stroke();
 ctx.font='800 34px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';
 ctx.fillText('🏢 Interior · '+sector,800,712);
 /* mesas com computadores + agentes */
 window.__lxcAgents=[];
 list.forEach(function(x,idx){
  var a=x[0],i=x[1],st=stateFor(i);
  var cols=Math.min(3,list.length),row=Math.floor(idx/3),col=idx%3;
  var dx=300+col*500,dy=390+row*270;
  ctx.fillStyle='#8a5a3b';ctx.beginPath();ctx.roundRect(dx-150,dy,300,86,14);ctx.fill();
  ctx.fillStyle='#a06a42';ctx.beginPath();ctx.roundRect(dx-150,dy,300,26,14);ctx.fill();
  ctx.fillStyle='#111827';ctx.fillRect(dx-62,dy-74,124,80);
  ctx.fillStyle=st==='erro'?'#7f1d1d':night?'#164e7e':'#7dd3fc';ctx.fillRect(dx-54,dy-66,108,64);
  ctx.fillStyle='#fff';ctx.font='700 17px system-ui';ctx.textAlign='center';
  ctx.fillText(st==='erro'?'⚠️ erro':st==='concluido'?'🎉 feito!':'▦▦▦ trabalho',dx,dy-28);
  ctx.fillStyle='#24104f';ctx.fillRect(dx-46,dy+18,92,16); /* teclado */
  ctx.fillStyle='#334155';ctx.beginPath();ctx.roundRect(dx-34,dy+52,68,58,12);ctx.fill(); /* cadeira */
  ctx.fillStyle='#475569';ctx.beginPath();ctx.roundRect(dx-34,dy+52,68,20,10);ctx.fill();
  drawPerson(ctx,dx,dy+118,a,st,t,0,1.15,true);
  window.__lxcAgents.push({i:i,x:dx,y:dy+70});
  /* balão de fala com a tarefa */
  ctx.font='600 16px system-ui';var task=a[4].length>30?a[4].slice(0,29)+'…':a[4];var tw=Math.min(300,ctx.measureText(task).width+26);
  ctx.fillStyle='#ffffffee';ctx.beginPath();ctx.roundRect(dx-tw/2,dy-158,tw,38,14);ctx.fill();
  ctx.fillStyle='#24104f';ctx.fillText(task,dx,dy-133);
 });
 /* sofá, estante de livros, fotos da equipe e café — escritório humano */
 ctx.fillStyle='#6d28d9';ctx.beginPath();ctx.roundRect(120,560,240,86,20);ctx.fill();
 ctx.fillStyle='#8b5cf6';ctx.beginPath();ctx.roundRect(140,578,92,52,14);ctx.fill();ctx.beginPath();ctx.roundRect(244,578,92,52,14);ctx.fill();
 ctx.fillStyle='#ffd95e';ctx.fillRect(196,592,44,34);
 ctx.font='34px system-ui';ctx.fillText('☕',392,620);
 ctx.fillStyle='#7c4a21';ctx.fillRect(1260,560,220,120);
 ['#ef4444','#f59e0b','#22c55e','#0ea5e9','#db2777','#7c3aed'].forEach(function(c,i){ctx.fillStyle=c;ctx.fillRect(1280+i*32,580,24,52)});
 ctx.fillStyle='#ffffff';ctx.fillRect(660,105,120,92);ctx.strokeStyle='#ffd95e';ctx.lineWidth=4;ctx.strokeRect(660,105,120,92);
 ctx.font='40px system-ui';ctx.fillText('🌙👑',720,158);ctx.font='700 16px system-ui';ctx.fillStyle='#24104f';ctx.fillText('família Lunexia',720,186);
 /* plantas e porta */
 ctx.font='54px system-ui';ctx.fillText('🪴',140,860);ctx.fillText('🪴',1460,860);
 ctx.fillStyle='#101a4d';ctx.fillRect(730,852,140,58);ctx.fillStyle='#ffd95e';ctx.font='800 22px system-ui';ctx.fillText('🚪 SAÍDA',800,890);
 particles=particles.filter(function(p){return p.life>0});
 particles.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.life--;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.r*2,p.r)});
}
function detail(html){var el=document.querySelector('#lxCidade .lxc-detail');if(el)el.innerHTML=html}
function showAgent(i){
 selected=i;var a=AGENTS[i],st=stateFor(i),d=localData();
 detail('<h3>'+a[3]+' '+esc(a[0])+'</h3><p><b>'+esc(a[1])+'</b> · setor '+esc(a[2])+'</p><p>Status: <b>'+LABEL[st]+'</b>'+(st==='erro'?' 💨 fumaça de erro no prédio':'')+(st==='concluido'?' 🎉 confete — passeando na praça':'')+(st==='aguardando'?' 🟡 esperando a chefe na Prefeitura':'')+'</p><p>Tarefa atual: '+esc(a[4])+'.</p><p>🎯 Meta: avançar '+esc(a[2])+' hoje · 🙏 Pedidos locais: '+d.pedidos+' · 📅 Reuniões locais: '+d.reunioes+' · 🧠 Memória local: '+d.memorias+'</p><button type="button" id="lxcGoOffice">🏢 Ver interior de '+esc(a[2])+'</button>');
 var b=document.getElementById('lxcGoOffice');if(b)b.onclick=function(){setView('interior',a[2])};
}
function showSector(name){
 var list=AGENTS.map(function(a,i){return[a,i]}).filter(function(x){return x[0][2]===name});
 detail('<h3>🏢 '+esc(name)+'</h3>'+list.map(function(x){return '<p>'+x[0][3]+' <b>'+esc(x[0][0])+'</b> — '+esc(x[0][1])+' · '+LABEL[stateFor(x[1])]+'<br><small>'+esc(x[0][4])+'</small></p>'}).join('')+'<button type="button" id="lxcGoOffice">🏢 Entrar no escritório</button>');
 var b=document.getElementById('lxcGoOffice');if(b)b.onclick=function(){setView('interior',name)};
}
function setView(v,sec){
 view=v;if(sec)sector=sec;
 document.querySelectorAll('#lxCidade [data-view]').forEach(function(b){b.classList.toggle('on',b.dataset.view===v)});
 document.querySelectorAll('#lxCidade [data-cam]').forEach(function(b){b.classList.remove('on')});
 if(v==='cidade'){cam={s:.95,x:40,y:8};detail('<h3>🌙 Cidade Lunexia</h3><p>Passe o mouse ou toque num bonequinho para ver o nome; toque num prédio para entrar. Arraste para passear, use +/− ou a rodinha para zoom. Confete = conclusão · fumaça = erro · à noite postes, faróis e janelas acendem pelo relógio real.</p>')}
 else{burst(800,300,36);showSector(sector)}
 draw(performance.now());
}
function clampCam(){
 /* nunca perder a cidade fora da faixa ao arrastar/zoom */
 var minX=W-1600*cam.s-260,maxX=260,minY=H-980*cam.s-220,maxY=220;
 cam.x=Math.max(Math.min(cam.x,maxX),Math.min(minX,maxX));
 cam.y=Math.max(Math.min(cam.y,maxY),Math.min(minY,maxY));
 if(cam.s<=.8){cam.x=(W-1600*cam.s)/2;cam.y=(H-980*cam.s)/2}
}
function stats(){
 var counts={trabalhando:0,concluido:0,erro:0,aguardando:0,ocioso:0};
 AGENTS.forEach(function(a,i){counts[stateFor(i)]++});
 var now=new Date(),d=localData(),el=document.querySelector('#lxCidade .lxc-stats');
 if(el)el.innerHTML='<span>👑 Amanda · chefe</span><span>🌙 Lunia · gerente</span><span>'+(nightNow()?'🌙 Noite':'☀️ Dia')+' '+now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'</span><span>🟢 '+counts.trabalhando+' trabalhando</span><span>🎉 '+counts.concluido+' concluído</span><span>🔴 '+counts.erro+' erro</span><span>🟡 '+counts.aguardando+' aguardando</span><span>🎯 metas locais '+d.metas+'</span><span>🙏 pedidos '+d.pedidos+'</span><span>📅 reuniões '+d.reunioes+'</span>';
 var root=document.getElementById('lxCidade');if(root)root.classList.toggle('night',nightNow());
}
var canvas,ctx;
function draw(t){
 if(!ctx)return;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
 if(view==='interior')drawInterior(ctx,t);else drawCity(ctx,t);
}
function loop(t){
 if(!visible){raf=0;return}
 if(reduced){draw(t);stats();raf=0;return}
 draw(t);
 if(t-lastT>4000){lastT=t;stats()}
 raf=requestAnimationFrame(loop);
}
function init(){
 var root=document.createElement('section');root.id='lxCidade';root.setAttribute('aria-label','Cidade Lunexia — equipe viva');
 root.innerHTML='<div class="lxc-head"><div><h2>🏙️ Cidade Lunexia</h2><p>Equipe viva no final da página · Amanda chefe · Lunia gerente · toque num agente ou prédio</p></div></div>'
 +'<div class="lxc-tools"><input class="lxc-search" type="search" placeholder="Buscar agente/setor" aria-label="Buscar agente ou setor">'
 +'<select class="lxc-filter" aria-label="Filtrar estado"><option value="todos">Todos estados</option><option value="trabalhando">Trabalhando</option><option value="concluido">Concluído</option><option value="erro">Erro</option><option value="aguardando">Aguardando</option><option value="ocioso">Descansando</option></select>'
 +'<button type="button" data-view="cidade" class="on">🏙️ Cidade</button><button type="button" data-cam="rua">🚗 Rua</button><button type="button" data-cam="praca">🌳 Praça</button><button type="button" data-view="interior">🏢 Escritório</button>'
 +'<button type="button" data-z="out" aria-label="Diminuir zoom">−</button><button type="button" data-z="in" aria-label="Aumentar zoom">＋</button></div>'
 +'<div class="lxc-stats"></div>'
 +'<div class="lxc-stage"><span class="lxc-live">● AO VIVO</span><canvas width="'+W+'" height="'+H+'" aria-label="Cidade pixel-art isométrica com os 25 agentes da Lunexia"></canvas>'
 +'<div class="lxc-legend">🎉 confete = tarefa concluída · 💨 fumaça = erro · 🟡 aguardando a chefe<br>🚀 Modelo 2 elite · torres de vidro · heliportos · carros voadores · 🌙 noite pelo relógio real</div></div>'
 +'<div class="lxc-detail"><h3>🌙 Bem-vinda à cidade, chefe</h3><p>Role até aqui no final da página e veja a equipe viva. Toque num bonequinho ou prédio, arraste para passear e use +/− para zoom.</p></div>';
 var host=document.querySelector('.main')||document.body;host.appendChild(root); /* sempre no FINAL da página aberta, sem alterar o restante */
 canvas=root.querySelector('canvas');ctx=canvas.getContext('2d');
 stats();draw(performance.now());burst(800,260,44);
 root.querySelector('.lxc-search').oninput=function(e){query=e.target.value.toLowerCase();draw(performance.now())};
 root.querySelector('.lxc-filter').onchange=function(e){filter=e.target.value;draw(performance.now())};
 root.querySelectorAll('[data-view]').forEach(function(b){b.onclick=function(){setView(b.dataset.view,b.dataset.view==='interior'?sector:null)}});
 root.querySelectorAll('[data-cam]').forEach(function(b){b.onclick=function(){
   view='cidade';
   document.querySelectorAll('#lxCidade [data-view]').forEach(function(x){x.classList.toggle('on',x.dataset.view==='cidade')});
   document.querySelectorAll('#lxCidade [data-cam]').forEach(function(x){x.classList.toggle('on',x===b)});
   if(b.dataset.cam==='rua'){cam={s:1.9,x:-520,y:-560};detail('<h3>🚗 Rua</h3><p>Vista aproximada da rua principal ligando casas, Mercado e prédios.</p>')}
   else{cam={s:1.9,x:-720,y:-620};detail('<h3>🌳 Praça</h3><p>Vista aproximada da praça, lago e playground.</p>')}
   draw(performance.now())}});
 root.querySelectorAll('[data-z]').forEach(function(b){b.onclick=function(){
   if(view!=='cidade')setView('cidade');
   var old=cam.s,ns=Math.max(.55,Math.min(2.8,cam.s+(b.dataset.z==='in'?.25:-.25)));
   /* zoom ancorado no centro: diminuir realmente afasta e recentra */
   cam.x=W/2-(W/2-cam.x)*(ns/old);cam.y=H/2-(H/2-cam.y)*(ns/old);cam.s=ns;
   clampCam();
   detail('<h3>🔎 Zoom '+Math.round(ns*100)+'%</h3><p>Arraste para passear. Rua e Praça aproximam; Cidade volta à vista inteira.</p>');
   draw(performance.now())}});
 function toWorld(e){var r=canvas.getBoundingClientRect();
   var x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
   return view==='interior'?{x:x,y:y}:{x:(x-cam.x)/cam.s,y:(y-cam.y)/cam.s}}
 var downAt=null,moved=false;
 canvas.addEventListener('pointerdown',function(e){downAt={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};moved=false;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',function(e){
   if(!downAt){var hp=toWorld(e),hb=null,hd=1e9;
     (window.__lxcAgents||[]).forEach(function(a){var d=Math.hypot(a.x-hp.x,a.y-hp.y);if(d<hd){hd=d;hb=a}});
     var nh=(hb&&hd<62)?hb.i:-1;if(nh!==hoverAgent){hoverAgent=nh;canvas.style.cursor=nh>-10&&nh!==-1?'pointer':'grab';draw(performance.now())}return}
   if(view==='interior')return;
   var r=canvas.getBoundingClientRect(),k=W/r.width;
   var dx=(e.clientX-downAt.x)*k,dy=(e.clientY-downAt.y)*k;
   if(Math.abs(dx)+Math.abs(dy)>7)moved=true;
   cam.x=downAt.cx+dx;cam.y=downAt.cy+dy;clampCam();draw(performance.now())});
 canvas.addEventListener('pointerup',function(e){
   var wasDrag=moved;downAt=null;if(wasDrag)return;
   var p=toWorld(e),best=null,bd=1e9;
   (window.__lxcAgents||[]).forEach(function(a){var d=Math.hypot(a.x-p.x,a.y-p.y);if(d<bd){bd=d;best=a}});
   if(best&&bd<70){if(best.i===-2){selected=-2;detail('<h3>👑 Amanda</h3><p><b>Chefe</b> · dona da Lunexia</p><p>Recebendo a equipe na Prefeitura. Lunia é a gerente que coordena a cidade.</p>');draw(performance.now())}else showAgent(best.i);return}
   if(view==='cidade'){var hit=(window.__lxcBoxes||[]).filter(function(b){return p.x>=b.left&&p.x<=b.right&&p.y>=b.top&&p.y<=b.bottom}).pop();
     if(hit){showSector(hit.name);return}}
 });
 canvas.addEventListener('wheel',function(e){e.preventDefault();if(view!=='cidade')return;
   var r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width*W,my=(e.clientY-r.top)/r.height*H;
   var old=cam.s,ns=Math.max(.55,Math.min(2.8,cam.s+(e.deltaY<0?.15:-.15)));
   cam.x=mx-(mx-cam.x)*(ns/old);cam.y=my-(my-cam.y)*(ns/old);cam.s=ns;clampCam();draw(performance.now())},{passive:false});
 if('IntersectionObserver' in window){
   new IntersectionObserver(function(en){visible=en[0].isIntersecting;
     if(visible&&!raf){stats();raf=requestAnimationFrame(loop)}}).observe(root);
 }else{visible=true;raf=requestAnimationFrame(loop)}
 window.LunexiaCidade={agentes:AGENTS,predios:BUILDINGS,estado:stateFor,
   abrir:function(){root.scrollIntoView({behavior:'smooth'});stats();draw(performance.now())},
   interior:function(s){setView('interior',s||sector);root.scrollIntoView({behavior:'smooth'})}};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
