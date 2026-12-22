/* Lunexia modelos prontos v97 — só o tópico clicado: categoria -> modelos -> editor preenchido */
(function(){'use strict';
var M={
doc:{n:'Documentos',cats:[['Currículo',['Currículo moderno','Currículo primeiro emprego','Currículo executivo']],['Carta',['Carta formal','Carta de apresentação','Carta de agradecimento']],['Relatório',['Relatório de projeto','Relatório escolar','Relatório financeiro']],['Redação',['Redação dissertativa','Texto de opinião','Resumo de livro']],['Boletim',['Boletim de notas','Boletim informativo','Boletim da turma']],['Ata de reunião',['Ata de reunião','Ata de assembleia','Ata de condomínio']]]},
sheet:{n:'Planilhas',cats:[['Orçamento',['Orçamento mensal','Orçamento de festa','Orçamento de obra']],['Vendas',['Controle de vendas','Fluxo de caixa','Estoque simples']],['Estudos',['Notas e médias','Cronograma de estudos','Controle de faltas']]]},
slides:{n:'Apresentações',cats:[['Empresa',['Pitch de empresa','Apresentação comercial','Resultados do mês']],['Escola',['Trabalho escolar','Seminário','TCC']],['Evento',['Aniversário','Formatura','Lançamento']]]},
notes:{n:'Notas',cats:[['Ideias',['Ideias de negócio','Ideias de conteúdo','Brainstorm']],['Estudo',['Resumo de aula','Revisão prova','Vocabulário']],['Pessoal',['Diário','Gratidão','Metas do ano']]]},
tasks:{n:'Tarefas',cats:[['Dia a dia',['Rotina do dia','Semana organizada','Casa em ordem']],['Trabalho',['Projeto em etapas','Reunião: ações','Entregas da semana']],['Estudos',['Plano de estudos','Trabalho em grupo','Semana de provas']]]},
form:{n:'Formulários',cats:[['Cadastro',['Cadastro de cliente','Inscrição evento','Pesquisa de satisfação']],['Pedidos',['Pedido de orçamento','Encomenda','Agendamento']],['Escola',['Matrícula','Autorização','Avaliação da aula']]]},
email:{n:'E-mail',cats:[['Trabalho',['Proposta comercial','Follow-up','Pedido de reunião']],['Atendimento',['Boas-vindas','Resposta a dúvida','Agradecimento']],['Cobrança',['Lembrete gentil','Segunda via','Confirmação de pagamento']]]},
database:{n:'Banco de dados',cats:[['Clientes',['Clientes','Fornecedores','Contatos']],['Estoque',['Produtos','Equipamentos','Livros']],['Registros',['Atendimentos','Reservas','Alunos']]]},
design:{n:'Design',cats:[['Redes sociais',['Post promoção','Post frase','Capa de destaque']],['Empresa',['Cartão de visita','Panfleto','Certificado']],['Festa',['Convite aniversário','Convite casamento','Cardápio']]]},
video:{n:'Vídeos',cats:[['Reels',['Reels apresentação','Reels dica rápida','Reels bastidores']],['Empresa',['Vídeo comercial','Depoimento','Lançamento']],['Evento',['Convite em vídeo','Retrospectiva','Parabéns']]]},
photo:{n:'Fotos',cats:[['Retrato',['Retrato lunar','Foto perfil','Antes e depois']],['Produto',['Produto destaque','Promoção','Catálogo']],['Viagem',['Cartão viagem','Álbum capa','Recordação']]]}
};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid2(){var s='t'+Date.now().toString(36);try{var b=new Uint8Array(8);crypto.getRandomValues(b);b.forEach(function(x){s+=x.toString(36)});}catch(e){s+=Math.random().toString(36).slice(2,10)}return s}
function content(type,cat,title){
 var lines=[title,'Categoria: '+cat,'Edite este exemplo do seu jeito 🌙'];
 switch(type){
  case 'doc':return{docHtml:'<h1>'+esc(title)+'</h1><p><strong>'+esc(cat)+'</strong> · modelo pronto Lunexia</p><h2>Introdução</h2><p>Comece aqui: conte em poucas linhas o objetivo deste documento.</p><h2>Desenvolvimento</h2><p>Escreva os pontos principais, com exemplos e detalhes importantes.</p><ul><li>Ponto principal 1</li><li>Ponto principal 2</li><li>Ponto principal 3</li></ul><h2>Conclusão</h2><p>Feche com a ideia final e o próximo passo.</p>'};
  case 'sheet':return{sheet:{rows:10,cols:5,data:{A1:'Item',B1:'Categoria',C1:'Quantidade',D1:'Valor',E1:'Total',A2:title,B2:cat,C2:'2',D2:'50',E2:'=C2*D2',A3:'Exemplo 2',B3:cat,C3:'1',D3:'30',E3:'=C3*D3',A4:'Exemplo 3',B4:cat,C4:'3',D4:'20',E4:'=C4*D4',A5:'Total geral',E5:'=SOMA(E2:E4)'}}};
  case 'slides':return{slides:['<h1>'+esc(title)+'</h1><p>'+esc(cat)+' · Uma ideia, uma plataforma 🌙</p>','<h1>O problema</h1><p>Conte aqui a situação que você quer resolver.</p>','<h1>A solução</h1><ul><li>Benefício 1</li><li>Benefício 2</li><li>Benefício 3</li></ul>','<h1>Próximos passos</h1><p>Chame para ação e agradeça 💙💜</p>'],slideIndex:0};
  case 'notes':return{data:{body:lines.join('\n')+'\n\n• Primeira ideia\n• Segunda ideia\n• Próximo passo',tags:cat,color:'#7c6cff',pinned:true}};
  case 'tasks':return{data:{items:['Planejar: '+title,'Fazer a primeira etapa','Revisar e concluir'].map(function(t,i){return{id:uid2(),text:t,done:i===0,priority:i===0?'high':'normal',due:''}})}};
  case 'form':return{data:{description:title+' — preencha e envie 🌙',fields:[{id:uid2(),label:'Nome completo',type:'text',required:true,options:''},{id:uid2(),label:'E-mail',type:'email',required:true,options:''},{id:uid2(),label:'Telefone / WhatsApp',type:'text',required:false,options:''},{id:uid2(),label:'Mensagem',type:'long',required:false,options:''}],responses:[]}};
  case 'email':return{data:{to:'',subject:title,body:'Olá!\n\nEscreva aqui sua mensagem sobre '+title.toLowerCase()+'. Seja claro, gentil e direto.\n\nFico à disposição.\n\nAtenciosamente,\nSeu nome 🌙',template:'blank'}};
  case 'database':return{data:{columns:['Nome','Categoria','Status','Observação'],rows:[[title,cat,'Ativo','Exemplo pronto para editar'],['Exemplo 2',cat,'Pendente','Edite esta linha'],['Exemplo 3',cat,'Concluído','']],query:''}};
  case 'design':case 'photo':return{data:{format:type==='photo'?'square':'portrait',bg:'#17113d',bg2:'#7c3aed',image:'',rotation:0,filter:'none',adjust:{brightness:100,contrast:100,saturation:100,blur:0,grayscale:0},elements:[{id:uid2(),kind:'text',text:title,x:8,y:14,w:84,h:24,color:'#ffffff',size:54,opacity:1},{id:uid2(),kind:'text',text:cat+' 🌙',x:12,y:46,w:76,h:16,color:'#fde68a',size:32,opacity:1},{id:uid2(),kind:'shape',text:'🌙',x:40,y:66,w:20,h:18,color:'#f5c451',size:48,opacity:.95}]}};
  case 'video':return{data:{scenes:[{id:uid2(),headline:title,text:cat+' · modelo pronto',bg:'#17113d',bg2:'#7c3aed',duration:3},{id:uid2(),headline:'Mostre o melhor',text:'Edite esta cena do seu jeito',bg:'#312e81',bg2:'#db2777',duration:3},{id:uid2(),headline:'Lunexia 🌙',text:'Uma ideia, uma plataforma',bg:'#0f172a',bg2:'#2563eb',duration:2}]}};
 }
 return{};
}
var overlay,sheetEl,curType='doc',fromCats=false;
function ensure(){
 if(overlay)return;
 overlay=document.createElement('div');overlay.className='lx-tpl-overlay';overlay.hidden=true;
 overlay.innerHTML='<div class="lx-tpl-sheet" role="dialog" aria-modal="true"></div>';
 overlay.addEventListener('click',function(e){if(e.target===overlay)close()});
 document.body.appendChild(overlay);sheetEl=overlay.firstChild;
}
function close(){if(overlay)overlay.hidden=true}
function preview(type,cat,title){
 var k=(cat+' '+title).toLowerCase(),inner='';
 if(/currículo|curriculo/.test(k))inner='<span class="lx-pv-cv"><i class="lx-pv-avatar">L</i><span><b>Lunia Estelar</b><small>Analista · Belo Horizonte</small></span></span><span class="lx-pv-sec">Experiência</span><small>Atendimento e organização · 2023—hoje</small><span class="lx-pv-skills"><i>Excel</i><i>Comunicação</i><i>Equipe</i></span>';
 else if(/carta/.test(k))inner='<small class="lx-pv-date">Belo Horizonte, 21 de dezembro</small><b>Prezada equipe,</b><small>Agradeço a oportunidade e apresento minha experiência com alegria.</small><small class="lx-pv-sign">Atenciosamente,<br><em>Lunia Estelar</em></small>';
 else if(/relatório|relatorio|resultados/.test(k))inner='<b>'+esc(title)+'</b><span class="lx-pv-kpis"><i><strong>92%</strong><small>meta</small></i><i><strong>+18%</strong><small>vendas</small></i></span><span class="lx-pv-bars"><i style="height:38%"></i><i style="height:62%"></i><i style="height:88%"></i><i style="height:74%"></i></span>';
 else if(/redação|redacao|opinião|resumo de livro|tcc|seminário|trabalho escolar/.test(k))inner='<small class="lx-pv-kicker">TEMA</small><b>A importância da leitura</b><small>Introdução · argumentos · conclusão</small><span class="lx-pv-quote">“Ler amplia o mundo de quem aprende.”</span>';
 else if(/boletim|newsletter|notas|médias/.test(k))inner='<b>Boletim de notas</b><span class="lx-pv-table"><i>Português</i><strong>9,0</strong><i>Matemática</i><strong>8,5</strong><i>História</i><strong>9,5</strong></span><small class="lx-pv-total">Média geral <strong>9,0</strong></small>';
 else if(/ata|reunião|reuniao/.test(k))inner='<b>Ata de reunião</b><small>21/12 · 14h · Equipe Lunexia</small><span class="lx-pv-checks"><i>☑ Pauta aprovada</i><i>☑ Responsáveis definidos</i><i>☐ Próximo encontro</i></span>';
 else if(type==='sheet'||/orçamento|vendas|estoque|fluxo|controle|cronograma/.test(k))inner='<b>'+esc(title)+'</b><span class="lx-pv-table"><i>Item</i><strong>Valor</strong><i>Exemplo</i><strong>R$ 100</strong><i>Total</i><strong>R$ 250</strong></span><small class="lx-pv-total">Fórmulas prontas ✓</small>';
 else if(type==='slides'||/pitch|apresentação|lançamento|formatura|aniversário/.test(k))inner='<span class="lx-pv-slide"><small>'+esc(cat).toUpperCase()+'</small><b>'+esc(title)+'</b><i>Uma ideia, uma plataforma 🌙</i></span><span class="lx-pv-dots"><i></i><i></i><i></i><i></i></span>';
 else if(type==='tasks'||/rotina|semana|projeto|entregas|plano/.test(k))inner='<b>'+esc(title)+'</b><span class="lx-pv-checks"><i>☑ Planejar</i><i>☐ Fazer a primeira etapa</i><i>☐ Revisar e concluir</i></span><span class="lx-pv-progress"><i></i></span>';
 else if(type==='form'||/cadastro|inscrição|pesquisa|pedido|matrícula|agendamento/.test(k))inner='<b>'+esc(title)+'</b><label>Nome completo<span></span></label><label>E-mail<span></span></label><i class="lx-pv-button">Enviar</i>';
 else if(type==='email'||/proposta|follow|boas-vindas|lembrete|pagamento/.test(k))inner='<small>Para: cliente@empresa.com</small><b>'+esc(title)+'</b><small>Olá! Segue nossa proposta com todos os detalhes.</small><i class="lx-pv-button">Responder</i>';
 else if(type==='database'||/clientes|fornecedores|produtos|alunos|reservas/.test(k))inner='<b>'+esc(title)+'</b><span class="lx-pv-table"><i>Lunia Estelar</i><strong>Ativo</strong><i>Lunia Lunar</i><strong>Pendente</strong><i>Lunia Lua</i><strong>Ativo</strong></span>';
 else if(type==='design'||type==='photo'||type==='video'||/post|convite|cartão|panfleto|reels|vídeo|retrato|produto/.test(k))inner='<span class="lx-pv-art"><small>'+esc(cat).toUpperCase()+'</small><b>'+esc(title)+'</b><i>🌙 Lunexia</i></span>';
 else if(type==='notes'||/ideias|diário|metas|gratidão|vocabulário/.test(k))inner='<b>'+esc(title)+'</b><span class="lx-pv-checks"><i>• Primeira ideia</i><i>• Segunda ideia</i><i>• Próximo passo</i></span><span class="lx-pv-skills"><i>'+esc(cat)+'</i></span>';
 else inner='<b>'+esc(title)+'</b><small>'+esc(cat)+' · exemplo pronto para editar</small><span class="lx-pv-quote">Comece pelo exemplo e deixe do seu jeito 🌙</span>';
 return '<span class="lx-tpl-preview lx-real-preview">'+inner+'</span>';
}
function head(title,sub){return '<div class="lx-tpl-head"><h2>🌙 '+esc(title)+'</h2><button class="lx-tpl-close" data-close aria-label="Fechar">✕</button></div><p class="lx-tpl-sub">'+esc(sub)+'</p>'}
function openCats(type){
 ensure();curType=type;fromCats=true;var m=M[type]||M.doc;
 sheetEl.innerHTML=head('Modelos de '+m.n,'Escolha uma categoria — cada uma tem vários modelos prontos.')+
  '<div class="lx-tpl-grid">'+m.cats.map(function(c,i){
   return '<button type="button" class="lx-tpl-card" data-cat="'+i+'">'+preview(type,c[0],c[1][0])+'<strong>'+esc(c[0])+'</strong><small>'+c[1].length+' modelos prontos ›</small></button>'}).join('')+'</div>';
 overlay.hidden=false;bind();
}
function openModels(type,ci){
 var m=M[type],c=m.cats[ci];
 sheetEl.innerHTML=head('Modelos de '+c[0],'Só modelos de '+c[0]+' — toque num modelo: ele abre preenchido, pronto para editar.')+
  '<button type="button" class="lx-tpl-back" data-back>← Voltar</button>'+
  '<div class="lx-tpl-grid">'+c[1].map(function(t){
   return '<button type="button" class="lx-tpl-card" data-model="'+esc(t)+'" data-catname="'+esc(c[0])+'">'+preview(type,c[0],t)+'<strong>'+esc(t)+'</strong><small>Abrir preenchido ›</small></button>'}).join('')+'</div>';
 bind();
}
function bind(){
 sheetEl.querySelector('[data-close]').onclick=close;
 var back=sheetEl.querySelector('[data-back]');if(back)back.onclick=function(){if(fromCats)openCats(curType);else close()};
 sheetEl.querySelectorAll('[data-cat]').forEach(function(b){b.onclick=function(){openModels(curType,+b.dataset.cat)}});
 sheetEl.querySelectorAll('[data-model]').forEach(function(b){b.onclick=function(){use(curType,b.dataset.catname,b.dataset.model)}});
}
function use(type,cat,title){
 close();
 var bs=document.getElementById('wordBackstage');if(bs)bs.hidden=true;
 try{
  var p=(window.LunexiaSuite&&window.LunexiaSuite.createProject)?window.LunexiaSuite.createProject(type,title,content(type,cat,title)):createProject(type,title,content(type,cat,title));
  if(typeof showView==='function')showView(type==='doc'?'docs':type==='sheet'?'sheets':type==='slides'?'slides':'studio');
  if(typeof renderAll==='function')renderAll();
  window.scrollTo(0,0);
  if(typeof showToast==='function')showToast('🌙 Modelo “'+title+'” aberto preenchido — edite do seu jeito');
 }catch(e){if(typeof showToast==='function')showToast('Não consegui abrir o modelo agora.')}
}
window.LunexiaTemplates={open:openCats,openModels:function(type,ci){ensure();curType=type;fromCats=false;overlay.hidden=false;openModels(type,ci)},use:use,data:M,preview:preview};
/* Botão Modelos prontos nos editores + intercepta cartões do Arquivo (Word) */
function addBtn(host,type){
 if(!host||host.querySelector('.lx-tpl-btn'))return;
 var b=document.createElement('button');b.type='button';b.className='lx-tpl-btn';b.textContent='🌙 Modelos prontos';
 b.onclick=function(){openCats(type)};host.appendChild(b);
}
function scan(){
 addBtn(document.querySelector('#docs .toolbar'),'doc');
 addBtn(document.querySelector('#sheets .toolbar'),'sheet');
 addBtn(document.querySelector('#slides .toolbar'),'slides');
 var studio=document.querySelector('#studio');
 if(studio&&studio.classList.contains('active')){
  var p=null;try{p=window.LunexiaDrafts&&window.LunexiaDrafts.ephemeral()}catch(e){}
  var type=(p&&M[p.type])?p.type:'notes';
  var host=studio.querySelector('.toolbar,.suite-toolbar,.studio-head')||studio;
  var old=host.querySelector('.lx-tpl-btn');
  if(old&&old.dataset.type!==type)old.remove();
  addBtn(host,type);var nb=host.querySelector('.lx-tpl-btn');if(nb)nb.dataset.type=type;
 }
}
var WORD_CARDS={
 'file-new-blank':['Documento em branco','Em branco','<span class="lx-pv-blank"><strong>＋</strong><small>Página limpa<br>para começar</small></span>'],
 'template-letter':['Carta','Carta',null,1],
 'template-resume':['Currículo','Currículo',null,0],
 'template-report':['Relatório','Relatório',null,2],
 'template-essay':['Redação','Redação',null,3],
 'template-newsletter':['Boletim','Boletim',null,4],
 'template-meeting':['Ata de reunião','Ata de reunião',null,5]
};
function decorateWordCards(){
 document.querySelectorAll('.word-template[data-word-cmd]').forEach(function(card){
  var info=WORD_CARDS[card.dataset.wordCmd];if(!info||card.dataset.lxPreview)return;
  var pg=card.querySelector('.word-template-page');if(!pg)return;
  pg.innerHTML=info[2]||preview('doc',info[1],info[0]);
  pg.classList.add('lx-word-real');card.dataset.lxPreview='1';
  card.setAttribute('aria-label',info[0]+' — ver modelos prontos');
 });
}
document.addEventListener('click',function(e){
 var card=e.target.closest&&e.target.closest('.word-template[data-word-cmd^="template-"]');
 if(card){e.preventDefault();e.stopPropagation();var info=WORD_CARDS[card.dataset.wordCmd];
  if(info&&typeof info[3]==='number'){ensure();curType='doc';fromCats=false;overlay.hidden=false;openModels('doc',info[3])}
  else openCats('doc')}
},true);
setInterval(function(){scan();decorateWordCards()},700);document.addEventListener('DOMContentLoaded',function(){scan();decorateWordCards()});
})();
