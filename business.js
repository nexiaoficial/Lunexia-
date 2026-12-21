(function(){'use strict';if(window.LunexiaBusiness)return;var KEY='lunexia.business.v1',MAX=2000;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||'{}');return{company:d.company||'',employees:Array.isArray(d.employees)?d.employees.slice(0,MAX):[]}}catch(e){return{company:'',employees:[]}}}
function save(d){localStorage.setItem(KEY,JSON.stringify(d))}
function open(){close();var d=load();var w=document.createElement('div');w.className='lx-biz';w.id='lxBusiness';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
w.innerHTML='<div class="lx-biz-card"><div class="lx-biz-head"><div><h2>Para empresas 🌙</h2><p><strong>Plano empresarial pago</strong> para usar a plataforma Lunexia. O valor é definido na contratação, sob consulta — sem cobrança automática dentro do site nesta fase.</p></div><button class="lx-biz-close" aria-label="Fechar">×</button></div>'+
'<div class="lx-biz-grid"><div class="lx-biz-box"><strong>Até 2.000 funcionários</strong><p>A empresa cria um perfil para cada funcionário, um perfil individual por pessoa.</p></div><div class="lx-biz-box"><strong>Só no computador da empresa</strong><p>A empresa conecta e usa os perfis somente pelo computador da empresa.</p></div><div class="lx-biz-box"><strong>Contratação direta</strong><p>Fale com a Lunexia para fechar o plano pago da sua empresa.</p></div></div>'+
'<p class="lx-biz-note"><strong>Com franqueza:</strong> nesta fase, os perfis ficam salvos localmente neste computador da empresa, no navegador. Ainda não há sincronização central, acesso remoto dos funcionários em outros aparelhos, administração à distância nem cobrança automática no site.</p>'+
'<h3>Perfil da empresa e funcionários</h3><div class="lx-biz-form"><label>Nome da empresa<input id="lxBizCompany" value="'+esc(d.company)+'" placeholder="Nome da empresa"></label><label>Nome do funcionário<input id="lxBizName" placeholder="Nome completo"></label><label>Cargo<input id="lxBizRole" placeholder="Cargo"></label><label>Setor<input id="lxBizDept" placeholder="Setor"></label><label>E-mail<input id="lxBizEmail" type="email" placeholder="nome@empresa.com.br"></label></div>'+
'<div class="lx-biz-actions"><button class="lx-biz-btn" id="lxBizAdd">Criar perfil do funcionário</button><a class="lx-biz-btn alt" href="mailto:lunexialunia@gmail.com?subject=Plano%20empresarial%20Lunexia">Contratar plano empresarial</a></div>'+
'<p id="lxBizCount"></p><label>Buscar funcionário<input id="lxBizSearch" placeholder="Digite um nome, cargo ou setor"></label><div class="lx-biz-list" id="lxBizList"></div></div>';
document.body.appendChild(w);
function render(){var q=(w.querySelector('#lxBizSearch').value||'').toLowerCase();w.querySelector('#lxBizCount').innerHTML='<strong>'+d.employees.length+' de 2.000 perfis criados</strong> neste computador da empresa.';
var rows=d.employees.filter(function(e){return !q||(e.name+' '+e.role+' '+e.dept+' '+e.email).toLowerCase().includes(q)}).slice(0,200);
w.querySelector('#lxBizList').innerHTML=rows.length?rows.map(function(e){return '<div class="lx-biz-person"><div><strong>'+esc(e.name)+'</strong><small>'+esc([e.role,e.dept,e.email].filter(Boolean).join(' · '))+'</small></div><button class="lx-biz-del" data-del="'+esc(e.id)+'">Excluir</button></div>'}).join(''):'<p>Nenhum perfil encontrado.</p>';
w.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){if(!confirm('Excluir este perfil de funcionário?'))return;d.employees=d.employees.filter(function(e){return e.id!==b.dataset.del});save(d);render()}})}
w.querySelector('.lx-biz-close').onclick=close;w.addEventListener('click',function(e){if(e.target===w)close()});
w.querySelector('#lxBizCompany').oninput=function(e){d.company=e.target.value.trim();save(d)};
w.querySelector('#lxBizSearch').oninput=render;
w.querySelector('#lxBizAdd').onclick=function(){if(d.employees.length>=MAX){alert('Limite de 2.000 perfis atingido.');return}var name=w.querySelector('#lxBizName').value.trim();if(!name){alert('Digite o nome do funcionário.');return}
d.company=w.querySelector('#lxBizCompany').value.trim();d.employees.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),name:name,role:w.querySelector('#lxBizRole').value.trim(),dept:w.querySelector('#lxBizDept').value.trim(),email:w.querySelector('#lxBizEmail').value.trim()});save(d);
['#lxBizName','#lxBizRole','#lxBizDept','#lxBizEmail'].forEach(function(s){w.querySelector(s).value=''});render();if(window.showToast)showToast('🌙 Perfil do funcionário criado')};
render();var f=w.querySelector('#lxBizCompany');if(f)f.focus()}
function close(){var w=document.getElementById('lxBusiness');if(w)w.remove()}
window.LunexiaBusiness={open:open,close:close,maxEmployees:MAX};})();
