/* Lunexia v129 · LX129-AA-8M4Q2 · Criadora: Amanda Ashiley · Todos os direitos reservados. */
(function(){'use strict';if(window.LunexiaBusiness)return;var KEY='lunexia.business.v1',MAX=2000;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function clean(s,max){return String(s==null?'':s).replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,max)}
function slug(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').replace(/-{2,}/g,'-')}
function personSlug(s){var p=slug(s).split('-').filter(Boolean);if(!p.length)return'';if(p.length===1)return p[0];return p[0]+'.'+p[1]}
function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||'{}');
 var seen={},employees=(Array.isArray(d.employees)?d.employees:[]).slice(0,MAX)
  .filter(function(e){return e&&typeof e==='object'}).map(function(e){
   var email=clean(e.email,254).toLowerCase();
   if(email&&seen[email])email='';if(email)seen[email]=1;
   return{id:clean(e.id,80),name:clean(e.name,120),role:clean(e.role,80),dept:clean(e.dept,80),email:email};});
 return{company:clean(d.company,120),codename:clean(d.codename,60),employees:employees};
 }catch(e){return{company:'',codename:'',employees:[]}}}
function save(d){localStorage.setItem(KEY,JSON.stringify(d))}
function domainOf(d){var c=(slug(d.codename)||slug(d.company)).slice(0,63).replace(/-+$/,'');return c.length>=2?c+'.com.br':''}
function emailFor(d,name){var dom=domainOf(d),p=personSlug(name);if(!dom||!p)return'';var base=p+'@'+dom,used={};d.employees.forEach(function(e){if(e.email)used[e.email.toLowerCase()]=1});if(!used[base])return base;for(var i=2;i<10000;i++){var cand=p+i+'@'+dom;if(!used[cand])return cand}return base}
function open(){close();var d=load();var w=document.createElement('div');w.className='lx-biz';w.id='lxBusiness';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
w.innerHTML='<div class="lx-biz-card"><div class="lx-biz-head"><div><h2>Para empresas 🌙</h2><p><strong>Plano empresarial pago</strong> para usar a plataforma Lunexia. O valor é <strong>por mês, por funcionário</strong>, e diminui conforme a equipe cresce — sem cobrança automática dentro do site nesta fase.</p></div><button class="lx-biz-close" aria-label="Fechar">×</button></div>'+
'<div class="lx-biz-grid"><div class="lx-biz-box"><strong>Até 2.000 funcionários</strong><p>A empresa cria um perfil para cada funcionário, um perfil individual por pessoa.</p></div><div class="lx-biz-box"><strong>Só no computador da empresa</strong><p>A empresa conecta e usa os perfis somente pelo computador da empresa.</p></div><div class="lx-biz-box"><strong>E-mail profissional</strong><p>Digite o nome e o codinome da empresa: cada funcionário ganha um endereço no formato <strong>nome.sobrenome@codinome.com.br</strong> — por exemplo, amanda.ashiley@lunexia.com.br.</p></div></div>'+
'<h3>Valores do plano empresarial</h3><p><strong>Preço por mês, por funcionário.</strong> Quanto maior a equipe, menor o valor por pessoa.</p><div class="lx-biz-table-wrap"><table class="lx-biz-table"><thead><tr><th>Funcionários</th><th>Por funcionário/mês</th><th>Exemplo mensal</th></tr></thead><tbody>'+
'<tr><td>1 a 10</td><td><strong>R$ 24,90</strong></td><td>10 = R$ 249,00</td></tr>'+
'<tr><td>11 a 50</td><td><strong>R$ 21,90</strong></td><td>50 = R$ 1.095,00</td></tr>'+
'<tr><td>51 a 200</td><td><strong>R$ 18,90</strong></td><td>100 = R$ 1.890,00</td></tr>'+
'<tr><td>201 a 500</td><td><strong>R$ 16,90</strong></td><td>500 = R$ 8.450,00</td></tr>'+
'<tr><td>501 a 1.000</td><td><strong>R$ 14,90</strong></td><td>1.000 = R$ 14.900,00</td></tr>'+
'<tr><td>1.001 a 2.000</td><td><strong>R$ 12,90</strong></td><td>2.000 = R$ 25.800,00</td></tr>'+
'<tr><td>Acima de 2.000</td><td><strong>Sob consulta</strong></td><td>Negociação por volume</td></tr>'+
'</tbody></table></div><p class="lx-biz-note"><strong>Plano anual:</strong> 15% de desconto pagando o ano antecipado. Exemplo: 1.000 funcionários saem por R$ 14.900,00/mês no mensal ou o equivalente a R$ 12.665,00/mês no anual. Impostos, implantação/treinamento e domínio não estão incluídos e são combinados na contratação, sem surpresa.</p>'+
'<p class="lx-biz-note"><strong>Com franqueza:</strong> nesta fase, os perfis e os endereços criados aqui ficam salvos localmente neste computador da empresa, no navegador, como identificação de acesso de cada funcionário. O endereço só vira caixa de e-mail de verdade — para enviar e receber mensagens — depois que o domínio da empresa estiver registrado e o serviço de e-mail for configurado na contratação. Ainda não há sincronização central, acesso remoto em outros aparelhos nem cobrança automática no site.</p>'+
'<h3>Empresa e e-mail profissional</h3><div class="lx-biz-form"><label>Nome da empresa<input id="lxBizCompany" maxlength="120" value="'+esc(d.company)+'" placeholder="Ex.: Lunexia"></label><label>Codinome da empresa<input id="lxBizCodename" maxlength="60" value="'+esc(d.codename)+'" placeholder="Ex.: lunexia"></label></div>'+
'<p class="lx-biz-domain" id="lxBizDomain"></p>'+
'<h3>Perfil do funcionário</h3><div class="lx-biz-form"><label>Nome do funcionário<input id="lxBizName" maxlength="120" placeholder="Ex.: Amanda Ashiley"></label><label>Cargo<input id="lxBizRole" maxlength="80" placeholder="Cargo"></label><label>Setor<input id="lxBizDept" maxlength="80" placeholder="Setor"></label></div>'+
'<p class="lx-biz-email-preview">E-mail profissional criado: <strong id="lxBizEmailPreview">preencha o codinome da empresa e o nome do funcionário</strong> <button class="lx-biz-copy" id="lxBizCopy" type="button">Copiar</button></p>'+
'<div class="lx-biz-actions"><button class="lx-biz-btn" id="lxBizAdd">Criar perfil do funcionário</button><a class="lx-biz-btn alt" href="mailto:lunexialunia@gmail.com?subject=Plano%20empresarial%20Lunexia">Contratar plano empresarial</a></div>'+
'<p id="lxBizCount"></p><label>Buscar funcionário<input id="lxBizSearch" maxlength="120" placeholder="Digite um nome, cargo, setor ou e-mail"></label><div class="lx-biz-list" id="lxBizList"></div></div>';
document.body.appendChild(w);
function preview(){d.company=clean(w.querySelector('#lxBizCompany').value,120);d.codename=clean(w.querySelector('#lxBizCodename').value,60);save(d);var dom=domainOf(d);w.querySelector('#lxBizDomain').innerHTML=dom?'Domínio da empresa: <strong>@'+esc(dom)+'</strong>':'Digite o nome ou o codinome da empresa para criar o domínio.';var em=emailFor(d,w.querySelector('#lxBizName').value.trim());w.querySelector('#lxBizEmailPreview').textContent=em||'preencha o codinome da empresa e o nome do funcionário';return em}
function render(){var q=(w.querySelector('#lxBizSearch').value||'').toLowerCase();w.querySelector('#lxBizCount').innerHTML='<strong>'+d.employees.length+' de 2.000 perfis criados</strong> neste computador da empresa.';
var rows=d.employees.filter(function(e){return !q||(e.name+' '+e.role+' '+e.dept+' '+e.email).toLowerCase().includes(q)}).slice(0,200);
w.querySelector('#lxBizList').innerHTML=rows.length?rows.map(function(e){return '<div class="lx-biz-person"><div><strong>'+esc(e.name)+'</strong><small>'+esc([e.email,e.role,e.dept].filter(Boolean).join(' · '))+'</small></div><button class="lx-biz-del" data-del="'+esc(e.id)+'">Excluir</button></div>'}).join(''):'<p>Nenhum perfil encontrado.</p>';
w.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){if(!confirm('Excluir este perfil de funcionário?'))return;d.employees=d.employees.filter(function(e){return e.id!==b.dataset.del});save(d);render();preview()}})}
w.querySelector('.lx-biz-close').onclick=close;w.addEventListener('click',function(e){if(e.target===w)close()});
['#lxBizCompany','#lxBizCodename','#lxBizName'].forEach(function(s){w.querySelector(s).oninput=preview});
w.querySelector('#lxBizSearch').oninput=render;
w.querySelector('#lxBizCopy').onclick=function(){var em=preview();if(!em){alert('Preencha o codinome da empresa e o nome do funcionário primeiro.');return}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(em).then(function(){if(window.showToast)showToast('🌙 E-mail copiado: '+em)}).catch(function(){prompt('Copie o e-mail profissional:',em)})}else prompt('Copie o e-mail profissional:',em)};
w.querySelector('#lxBizAdd').onclick=function(){if(d.employees.length>=MAX){alert('Limite de 2.000 perfis atingido.');return}var name=clean(w.querySelector('#lxBizName').value,120);if(!name){alert('Digite o nome do funcionário.');return}var em=preview();if(!em){alert('Digite o nome ou o codinome da empresa para criar o e-mail profissional.');return}
d.employees.push({id:(function(){var s=Date.now().toString(36);try{var b=new Uint8Array(8);crypto.getRandomValues(b);b.forEach(function(x){s+=x.toString(36)});}catch(e){s+=Math.random().toString(36).slice(2,10)}return s})(),name:name,role:clean(w.querySelector('#lxBizRole').value,80),dept:clean(w.querySelector('#lxBizDept').value,80),email:em});save(d);
['#lxBizName','#lxBizRole','#lxBizDept'].forEach(function(s){w.querySelector(s).value=''});render();preview();if(window.showToast)showToast('🌙 Perfil criado: '+em)};
render();preview();var f=w.querySelector('#lxBizCompany');if(f)f.focus()}
function close(){var w=document.getElementById('lxBusiness');if(w)w.remove()}
window.LunexiaBusiness={open:open,close:close,maxEmployees:MAX,emailFor:emailFor,domainOf:domainOf};})();
