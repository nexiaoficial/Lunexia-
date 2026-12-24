/* Cidade Lunexia v146 — cidade pixel-art isométrica original no final da página.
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
['Produto','🏛️',0,0,2,2,150,'#6d28d9'],['Atendimento','💬',3,0,2,2,115,'#0284c7'],
['Design','🎨',0,3,2,2,105,'#db2777'],['Conteúdo','✨',3,3,2,2,140,'#0891b2'],
['Engenharia','🛠️',6,0,3,2,225,'#1d4ed8'],['Segurança','🛡️',6,3,2,2,170,'#111827'],
['Dados','📊',9,3,2,2,150,'#0369a1'],['Marketing','📣',12,0,2,2,150,'#16a34a'],
['Parcerias','🌐',15,0,2,2,130,'#be185d'],['Vendas','🤝',12,3,2,2,160,'#ea580c'],
['Financeiro','💎',15,3,2,2,190,'#b45309'],['Jurídico','⚖️',0,6,2,2,120,'#6d28d9'],
['Orçamentos','🧮',15,6,2,2,205,'#9333ea']];
var STATES=['trabalhando','trabalhando','concluido','trabalhando','aguardando','ocioso','trabalhando','concluido'];
var LABEL={trabalhando:'Trabalhando',concluido:'Concluído',erro:'Erro',aguardando:'Aguardando chefe',ocioso:'Descansando'};
var W=1600,H=980,OX=800,OY=96,TW=76,TH=38;
var view='cidade',sector='Produto',filter='todos',query='',selected=null;
var cam={s:1,x:0,y:0},drag=null,particles=[],smoke=[],visible=false,raf=0,lastT=0,prevState={};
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
 for(var y=0;y<14;y++)for(var x=0;x<17;x++){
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
function drawBuilding(ctx,b,t,night){
 var name=b[0],icon=b[1],gx=b[2],gy=b[3],w=b[4],d=b[5],h=b[6],col=b[7];
 var A=iso(gx,gy),B=iso(gx+w,gy),C=iso(gx+w,gy+d),D=iso(gx,gy+d);
 function up(p){return[p[0],p[1]-h]}
 var hasErr=AGENTS.some(function(a,i){return a[2]===name&&stateFor(i)==='erro'});
 var hasDone=AGENTS.some(function(a,i){return a[2]===name&&stateFor(i)==='concluido'});
 /* sombra */
 poly(ctx,[[D[0]+16,D[1]+8],[C[0]+16,C[1]+8],[C[0]+52,C[1]+30],[D[0]+52,D[1]+30]],'rgba(0,0,0,.18)');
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
  }ctx.shadowBlur=0;
 }
 windows(D,C);windows(C,B);
 /* porta + toldo */
 var door=[(D[0]+C[0])/2,(D[1]+C[1])/2];
 ctx.fillStyle='#101a4d';ctx.fillRect(door[0]-13,door[1]-38,26,38);
 ctx.fillStyle='#ffd95e';ctx.fillRect(door[0]-20,door[1]-46,40,8);
 /* detalhes de telhado: painel solar, antena, heliporto voador */
 var rc=[(up(A)[0]+up(C)[0])/2,(up(A)[1]+up(C)[1])/2];
 ctx.fillStyle='#0ea5e9';poly(ctx,[[rc[0]-44,rc[1]+4],[rc[0]-8,rc[1]-14],[rc[0]+22,rc[1]+2],[rc[0]-14,rc[1]+20]],'#0ea5e9');
 ctx.strokeStyle='#e5e7eb';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(rc[0]+38,rc[1]-4);ctx.lineTo(rc[0]+38,rc[1]-46);ctx.stroke();
 ctx.fillStyle=(Math.floor(t/500)%2)?'#ef4444':'#7f1d1d';ctx.beginPath();ctx.arc(rc[0]+38,rc[1]-50,5,0,7);ctx.fill();
 if(name==='Engenharia'||name==='Orçamentos'){ctx.strokeStyle='#ffd95e';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(rc[0]-2,rc[1]+2,30,13,0,0,7);ctx.stroke();
  ctx.fillStyle='#ffd95e';ctx.font='800 15px system-ui';ctx.textAlign='center';ctx.fillText('H',rc[0]-2,rc[1]+7)}
 /* letreiro do setor/projeto */
 var label=(name==='Produto'?'🏛️ PREFEITURA · Produto':icon+' '+name);
 ctx.font='800 19px system-ui';var tw=ctx.measureText(label).width+26;
 var lx=rc[0]-tw/2,ly=up(A)[1]-58;
 ctx.fillStyle=night?'#101a4dee':'#ffffffee';ctx.strokeStyle='#ffd95e';ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(lx,ly,tw,32,9);ctx.fill();ctx.stroke();
 ctx.fillStyle='#24104f';ctx.textAlign='center';ctx.fillText(label,rc[0],ly+22);
 if(hasDone&&!reduced&&Math.random()<.012)burst(rc[0],ly-6,26);
 if(hasErr){ /* fumaça escura de erro */
  for(var i=0;i<5;i++){var ph=((t/900)+i*.22)%1;
   ctx.fillStyle='rgba(30,30,40,'+(0.55*(1-ph))+')';
   ctx.beginPath();ctx.arc(rc[0]+18+Math.sin(t/600+i)*10*ph,ly-14-ph*86,13+ph*24,0,7);ctx.fill()}
  ctx.font='26px system-ui';ctx.fillText('⚠️',rc[0]+tw/2+16,ly+22);
 }
 return{x:rc[0],y:rc[1],top:ly,bottom:C[1],left:Math.min(D[0],A[0])-10,right:Math.max(B[0],C[0])+10,name:name};
}
function drawPerson(ctx,x,y,a,st,t,moving,scale){
 var s=scale||1,bob=moving&&!reduced?Math.abs(Math.sin(t/130+a[0].length))*3:0;
 ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(x,y+3,15*s,5*s,0,0,7);ctx.fill();
 var swing=moving&&!reduced?Math.sin(t/130+a[0].length)*7:0;
 ctx.fillStyle='#24104f';
 ctx.fillRect(x-8*s+swing*s*.6,y-16*s-bob,6*s,16*s);
 ctx.fillRect(x+2*s-swing*s*.6,y-16*s-bob,6*s,16*s);
 ctx.fillStyle=a[6];ctx.fillRect(x-10*s,y-38*s-bob,20*s,24*s);           /* corpo/uniforme */
 ctx.fillStyle='#ffd95e';ctx.fillRect(x-10*s,y-38*s-bob,20*s,4*s);
 ctx.fillStyle=a[5];
 ctx.fillRect(x-15*s,y-36*s-bob+swing*s*.5,5*s,18*s);                    /* braços */
 ctx.fillRect(x+10*s,y-36*s-bob-swing*s*.5,5*s,18*s);
 ctx.fillRect(x-9*s,y-58*s-bob,18*s,19*s);                               /* cabeça pixel */
 ctx.fillStyle='#2b2118';ctx.fillRect(x-9*s,y-60*s-bob,18*s,7*s);        /* cabelo */
 ctx.fillRect(x-5*s,y-48*s-bob,3*s,3*s);ctx.fillRect(x+3*s,y-48*s-bob,3*s,3*s);
 if(a[0]==='Lunia'){ctx.font=(17*s)+'px system-ui';ctx.textAlign='center';ctx.fillText('🌙',x,y-62*s-bob)}
 /* nome sobre a cabeça + estado */
 var nm=a[0].split(' ')[0];
 ctx.font='800 '+(14*s)+'px system-ui';var tw=ctx.measureText(nm).width+14*s;
 ctx.fillStyle='rgba(255,255,255,.94)';ctx.beginPath();ctx.roundRect(x-tw/2,y-88*s-bob,tw,20*s,9*s);ctx.fill();
 ctx.fillStyle='#24104f';ctx.textAlign='center';ctx.fillText(nm,x,y-74*s-bob);
 ctx.fillStyle={trabalhando:'#22c55e',concluido:'#f59e0b',erro:'#ef4444',aguardando:'#eab308',ocioso:'#94a3b8'}[st];
 ctx.beginPath();ctx.arc(x+tw/2-2,y-84*s-bob,5*s,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 if(st==='erro'){ctx.font=(20*s)+'px system-ui';ctx.fillText('💨',x+20*s,y-52*s-bob)}
 if(st==='concluido'){ctx.font=(17*s)+'px system-ui';ctx.fillText('🎉',x-22*s,y-52*s-bob)}
}
function drawCar(ctx,gx,gy,dir,color,night,fly){
 var p=iso(gx,gy),y=p[1]+10-(fly?150+Math.sin(gx*2)*10:0);
 if(fly){ctx.strokeStyle='rgba(103,232,249,.75)';ctx.lineWidth=4;ctx.beginPath();
  ctx.moveTo(p[0]-dir*86,y+8);ctx.lineTo(p[0]-dir*34,y+4);ctx.stroke();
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
 /* casas/lojas decorativas no bairro de baixo */
 [['🏠',1,11.6,'#f59e0b'],['☕ Café',4,11.8,'#db2777'],['🏠',7,11.6,'#0ea5e9'],['🛒 Mercado',10,11.8,'#16a34a'],['🏠',13.5,11.6,'#9333ea']].forEach(function(hs){
  var p=iso(hs[1],hs[2]);ctx.fillStyle=shade(hs[3],night?.7:1);ctx.fillRect(p[0]-42,p[1]-52,84,52);
  poly(ctx,[[p[0]-52,p[1]-52],[p[0],p[1]-88],[p[0]+52,p[1]-52]],night?'#3b1d73':'#6d28d9');
  ctx.fillStyle=night?'#ffd95e':'#bfe6fb';ctx.fillRect(p[0]-28,p[1]-38,18,18);ctx.fillRect(p[0]+12,p[1]-38,18,18);
  ctx.font='700 15px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(hs[0],p[0],p[1]-58)});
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
  drawPerson(ctx,p[0],p[1]+16,a,st,t,pos[i].moving,1);
  ctx.globalAlpha=1;
  window.__lxcAgents.push({i:i,x:p[0],y:p[1]-24});
 });
 /* carros voadores + drones (tecnologia elite) */
 drawCar(ctx,((sp*1.7)%23)-3,2.2,1,'#22d3ee',night,true);
 drawCar(ctx,20-((sp*1.35+9)%23),7.8,-1,'#a78bfa',night,true);
 drawCar(ctx,((sp*2.1+14)%23)-3,11.8,1,'#ffd95e',night,true);
 [[3.5,3.5],[13.5,8.5]].forEach(function(d,di){var p=iso(d[0]+Math.sin(t/1600+di*3)*.8,d[1]);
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
  var dx=300+col*500,dy=360+row*250;
  ctx.fillStyle='#8a5a3b';ctx.beginPath();ctx.roundRect(dx-150,dy,300,86,14);ctx.fill();
  ctx.fillStyle='#a06a42';ctx.beginPath();ctx.roundRect(dx-150,dy,300,26,14);ctx.fill();
  ctx.fillStyle='#111827';ctx.fillRect(dx-62,dy-74,124,80);
  ctx.fillStyle=st==='erro'?'#7f1d1d':night?'#164e7e':'#7dd3fc';ctx.fillRect(dx-54,dy-66,108,64);
  ctx.fillStyle='#fff';ctx.font='700 17px system-ui';ctx.textAlign='center';
  ctx.fillText(st==='erro'?'⚠️ erro':st==='concluido'?'🎉 feito!':'▦▦▦ trabalho',dx,dy-28);
  ctx.fillStyle='#24104f';ctx.fillRect(dx-46,dy+18,92,16); /* teclado */
  drawPerson(ctx,dx,dy+118,a,st,t,0,1.25);
  window.__lxcAgents.push({i:i,x:dx,y:dy+70});
  /* balão de fala com a tarefa */
  ctx.font='600 19px system-ui';var tw=Math.min(360,ctx.measureText(a[4]).width+30);
  ctx.fillStyle='#ffffffee';ctx.beginPath();ctx.roundRect(dx-tw/2,dy-168,tw,40,14);ctx.fill();
  ctx.fillStyle='#24104f';ctx.fillText(a[4],dx,dy-142);
 });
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
 if(v==='cidade'){cam={s:1,x:0,y:0};detail('<h3>🌙 Cidade Lunexia</h3><p>Toque num bonequinho ou prédio. Arraste para passear, use +/− ou a rodinha para zoom. Confete = conclusão · fumaça = erro · à noite postes, faróis e janelas acendem pelo relógio real.</p>')}
 else{burst(800,300,36);showSector(sector)}
 draw(performance.now());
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
 +'<div class="lxc-legend">🎉 confete = tarefa concluída · 💨 fumaça = erro · 🟡 aguardando a chefe<br>🚀 carros voadores · 🌙 noite pelo relógio real</div></div>'
 +'<div class="lxc-detail"><h3>🌙 Bem-vinda à cidade, chefe</h3><p>Role até aqui no final da página e veja a equipe viva. Toque num bonequinho ou prédio, arraste para passear e use +/− para zoom.</p></div>';
 var host=document.querySelector('.main')||document.body;host.appendChild(root); /* sempre no FINAL da página aberta, sem alterar o restante */
 canvas=root.querySelector('canvas');ctx=canvas.getContext('2d');
 stats();draw(performance.now());burst(800,260,44);
 root.querySelector('.lxc-search').oninput=function(e){query=e.target.value.toLowerCase();draw(performance.now())};
 root.querySelector('.lxc-filter').onchange=function(e){filter=e.target.value;draw(performance.now())};
 root.querySelectorAll('[data-view]').forEach(function(b){b.onclick=function(){setView(b.dataset.view,b.dataset.view==='interior'?sector:null)}});
 root.querySelectorAll('[data-cam]').forEach(function(b){b.onclick=function(){
   view='cidade';document.querySelectorAll('#lxCidade [data-view]').forEach(function(x){x.classList.toggle('on',x.dataset.view==='cidade')});
   if(b.dataset.cam==='rua')cam={s:1.9,x:-520,y:-560};else cam={s:1.9,x:-720,y:-620};
   draw(performance.now())}});
 root.querySelectorAll('[data-z]').forEach(function(b){b.onclick=function(){
   cam.s=Math.max(.6,Math.min(2.6,cam.s+(b.dataset.z==='in'?.2:-.2)));draw(performance.now())}});
 function toWorld(e){var r=canvas.getBoundingClientRect();
   var x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
   return view==='interior'?{x:x,y:y}:{x:(x-cam.x)/cam.s,y:(y-cam.y)/cam.s}}
 var downAt=null,moved=false;
 canvas.addEventListener('pointerdown',function(e){downAt={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};moved=false;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',function(e){if(!downAt||view==='interior')return;
   var r=canvas.getBoundingClientRect(),k=W/r.width;
   var dx=(e.clientX-downAt.x)*k,dy=(e.clientY-downAt.y)*k;
   if(Math.abs(dx)+Math.abs(dy)>7)moved=true;
   cam.x=downAt.cx+dx;cam.y=downAt.cy+dy;draw(performance.now())});
 canvas.addEventListener('pointerup',function(e){
   var wasDrag=moved;downAt=null;if(wasDrag)return;
   var p=toWorld(e),best=null,bd=1e9;
   (window.__lxcAgents||[]).forEach(function(a){var d=Math.hypot(a.x-p.x,a.y-p.y);if(d<bd){bd=d;best=a}});
   if(best&&bd<70){showAgent(best.i);return}
   if(view==='cidade'){var hit=(window.__lxcBoxes||[]).filter(function(b){return p.x>=b.left&&p.x<=b.right&&p.y>=b.top&&p.y<=b.bottom}).pop();
     if(hit){showSector(hit.name);return}}
 });
 canvas.addEventListener('wheel',function(e){e.preventDefault();
   cam.s=Math.max(.6,Math.min(2.6,cam.s+(e.deltaY<0?.12:-.12)));draw(performance.now())},{passive:false});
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
