/* Lunexia — Suporte / SAC
   Sem backend: gera protocolo, salva cópia local e abre o e-mail da pessoa
   (mailto) já preenchido para lunexialunia@gmail.com. */
(function(){
'use strict';
if(window.LunexiaSupport)return;
var SUPPORT_EMAIL='lunexialunia@gmail.com';
var MAX_IMAGE=1500000;
var T={
pt:{title:'Suporte / SAC',sub:'Fale com a Lunexia sobre erros, melhorias, reclamações ou elogios. Queremos ouvir você. 🌙',
 note:'Ao enviar, abriremos o aplicativo de e-mail do seu aparelho com a mensagem pronta para '+SUPPORT_EMAIL+'. Confira e toque em enviar por lá. Uma cópia com o protocolo fica salva neste aparelho.',
 type:'Tipo de chamado',choose:'Escolha uma opção',error:'Erro',improvement:'Melhoria',complaint:'Reclamação',praise:'Elogio',other:'Outro',
 subject:'Assunto',subjectPh:'Ex.: botão não abre no celular',message:'Mensagem',messagePh:'Conte o que aconteceu, o que você esperava e, se souber, como repetir o problema.',
 name:'Seu nome (opcional)',namePh:'Como podemos chamar você?',email:'Seu e-mail (opcional)',emailPh:'voce@exemplo.com',
 emailHelp:'Usaremos apenas para responder a este chamado, se você enviar o e-mail.',
 device:'Aparelho e navegador detectados',attach:'Anexar print (opcional)',attachHelp:'Imagem de até 1,5 MB. O print fica na cópia local; ao abrir seu e-mail, anexe a imagem por lá também, porque o navegador não anexa arquivos automaticamente.',
 remove:'Remover print',send:'Enviar por e-mail',save:'Salvar chamado',copy:'Copiar texto do chamado',download:'Baixar cópia',clear:'Limpar formulário',
 history:'Meus chamados neste aparelho',historySub:'Histórico local dos chamados criados aqui. Ele não é enviado automaticamente.',
 empty:'Nenhum chamado salvo ainda.',protocol:'Protocolo',created:'Criado em',reopen:'Abrir e-mail novamente',delete:'Excluir cópia',copied:'Texto copiado. Cole onde quiser.',
 saved:'Chamado salvo neste aparelho com o protocolo ',opened:'Chamado salvo. Abrimos seu e-mail com a mensagem pronta — confira e envie por lá. Protocolo ',
 requiredType:'Escolha o tipo de chamado.',requiredSubject:'Escreva um assunto com pelo menos 3 letras.',requiredMessage:'Escreva uma mensagem com pelo menos 10 letras.',
 invalidEmail:'Digite um e-mail válido ou deixe o campo vazio.',imageType:'Escolha um arquivo de imagem.',imageSize:'A imagem passa de 1,5 MB. Escolha um print menor.',
 deleted:'Cópia do chamado excluída deste aparelho.',cleared:'Formulário limpo.',guide:'Suporte / SAC',openSupport:'Falar com o suporte',
 chars:'caracteres',unknown:'não detectado',screen:'tela',language:'idioma',timezone:'fuso',online:'conexão',on:'online',off:'offline',
 mailSubject:'[Lunexia SAC] ',hello:'Olá, equipe Lunexia!',from:'Nome',reply:'E-mail para resposta',notProvided:'não informado',attachment:'Print selecionado',noAttachment:'nenhum'},
en:{title:'Support / Help desk',sub:'Talk to Lunexia about errors, improvements, complaints or praise. We want to hear from you. 🌙',
 note:'When you send, we will open the email app on your device with the message ready for '+SUPPORT_EMAIL+'. Review it and tap send there. A copy with the protocol stays saved on this device.',
 type:'Ticket type',choose:'Choose an option',error:'Error',improvement:'Improvement',complaint:'Complaint',praise:'Praise',other:'Other',
 subject:'Subject',subjectPh:'E.g. button does not open on my phone',message:'Message',messagePh:'Tell us what happened, what you expected and, if you know, how to repeat the problem.',
 name:'Your name (optional)',namePh:'What should we call you?',email:'Your email (optional)',emailPh:'you@example.com',
 emailHelp:'We will only use it to reply to this ticket, if you send the email.',
 device:'Detected device and browser',attach:'Attach screenshot (optional)',attachHelp:'Image up to 1.5 MB. The screenshot stays in the local copy; when your email opens, attach it there too, because the browser cannot attach files automatically.',
 remove:'Remove screenshot',send:'Send by email',save:'Save ticket',copy:'Copy ticket text',download:'Download copy',clear:'Clear form',
 history:'My tickets on this device',historySub:'Local history of tickets created here. It is not sent automatically.',
 empty:'No saved tickets yet.',protocol:'Protocol',created:'Created on',reopen:'Open email again',delete:'Delete copy',copied:'Text copied. Paste it wherever you like.',
 saved:'Ticket saved on this device with protocol ',opened:'Ticket saved. We opened your email with the message ready — review and send it there. Protocol ',
 requiredType:'Choose the ticket type.',requiredSubject:'Write a subject with at least 3 characters.',requiredMessage:'Write a message with at least 10 characters.',
 invalidEmail:'Enter a valid email or leave the field empty.',imageType:'Choose an image file.',imageSize:'The image is over 1.5 MB. Choose a smaller screenshot.',
 deleted:'Ticket copy deleted from this device.',cleared:'Form cleared.',guide:'Support / Help desk',openSupport:'Talk to support',
 chars:'characters',unknown:'not detected',screen:'screen',language:'language',timezone:'time zone',online:'connection',on:'online',off:'offline',
 mailSubject:'[Lunexia Support] ',hello:'Hello, Lunexia team!',from:'Name',reply:'Reply email',notProvided:'not provided',attachment:'Selected screenshot',noAttachment:'none'},
es:{title:'Soporte / SAC',sub:'Habla con Lunexia sobre errores, mejoras, reclamos o elogios. Queremos escucharte. 🌙',
 note:'Al enviar, abriremos la aplicación de correo de tu aparato con el mensaje listo para '+SUPPORT_EMAIL+'. Revísalo y toca enviar allí. Una copia con el protocolo queda guardada en este aparato.',
 type:'Tipo de solicitud',choose:'Elige una opción',error:'Error',improvement:'Mejora',complaint:'Reclamo',praise:'Elogio',other:'Otro',
 subject:'Asunto',subjectPh:'Ej.: el botón no abre en el celular',message:'Mensaje',messagePh:'Cuéntanos qué pasó, qué esperabas y, si sabes, cómo repetir el problema.',
 name:'Tu nombre (opcional)',namePh:'¿Cómo podemos llamarte?',email:'Tu correo (opcional)',emailPh:'tu@ejemplo.com',
 emailHelp:'Solo lo usaremos para responder a esta solicitud, si envías el correo.',
 device:'Aparato y navegador detectados',attach:'Adjuntar captura (opcional)',attachHelp:'Imagen de hasta 1,5 MB. La captura queda en la copia local; cuando se abra tu correo, adjúntala también allí, porque el navegador no adjunta archivos automáticamente.',
 remove:'Quitar captura',send:'Enviar por correo',save:'Guardar solicitud',copy:'Copiar texto',download:'Descargar copia',clear:'Limpiar formulario',
 history:'Mis solicitudes en este aparato',historySub:'Historial local de solicitudes creadas aquí. No se envía automáticamente.',
 empty:'Aún no hay solicitudes guardadas.',protocol:'Protocolo',created:'Creada el',reopen:'Abrir correo otra vez',delete:'Eliminar copia',copied:'Texto copiado. Pégalo donde quieras.',
 saved:'Solicitud guardada en este aparato con el protocolo ',opened:'Solicitud guardada. Abrimos tu correo con el mensaje listo: revísalo y envíalo allí. Protocolo ',
 requiredType:'Elige el tipo de solicitud.',requiredSubject:'Escribe un asunto con al menos 3 letras.',requiredMessage:'Escribe un mensaje con al menos 10 letras.',
 invalidEmail:'Escribe un correo válido o deja el campo vacío.',imageType:'Elige un archivo de imagen.',imageSize:'La imagen supera 1,5 MB. Elige una captura menor.',
 deleted:'Copia eliminada de este aparato.',cleared:'Formulario limpio.',guide:'Soporte / SAC',openSupport:'Hablar con soporte',
 chars:'caracteres',unknown:'no detectado',screen:'pantalla',language:'idioma',timezone:'zona horaria',online:'conexión',on:'en línea',off:'sin conexión',
 mailSubject:'[Lunexia SAC] ',hello:'¡Hola, equipo Lunexia!',from:'Nombre',reply:'Correo para respuesta',notProvided:'no informado',attachment:'Captura seleccionada',noAttachment:'ninguna'}};
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}
 l=String(l).slice(0,2);if(!T[l])l=(navigator.language||'pt').slice(0,2);return T[l]?l:'pt';}
function t(){return T[lang()];}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function account(){
 var u=window.LUNEXIA_USER||{};
 var s=null;try{s=(typeof state!=='undefined'&&state)?state:window.state;}catch(e){s=window.state;}
 var settings=(s&&s.settings)||{};
 return {id:u.id||u.email||settings.email||'guest',
  name:u.name||settings.displayName||'',email:u.email||settings.email||''};
}
function storageKey(){return 'lunexia.support.tickets.'+account().id;}
var TICKET_TYPES=['error','improvement','complaint','praise','other'];
function readTickets(){try{var v=JSON.parse(localStorage.getItem(storageKey())||'[]');
 if(!Array.isArray(v))return[];
 return v.filter(function(x){return x&&typeof x==='object'}).slice(0,50).map(function(x){
  x.protocol=String(x.protocol||'').replace(/[^A-Za-z0-9-]/g,'').slice(0,40);
  x.type=TICKET_TYPES.indexOf(x.type)>=0?x.type:'other';
  x.subject=String(x.subject||'').slice(0,120);
  x.message=String(x.message||'').slice(0,4000);
  x.name=String(x.name||'').slice(0,120);
  x.email=String(x.email||'').slice(0,254);
  x.device=String(x.device||'').slice(0,500);
  x.attachmentName=String(x.attachmentName||'').slice(0,160);
  x.createdAt=Number(x.createdAt)||Date.now();
  if(x.attachment&&!/^data:image\/(png|jpe?g|webp|gif|bmp);base64,/.test(String(x.attachment.dataUrl||'')))x.attachment=null;
  return x;});}catch(e){return[];}}
function writeTickets(list){try{localStorage.setItem(storageKey(),JSON.stringify(list.slice(0,50)));return true;}
 catch(e){return false;}}
function deviceInfo(){
 var L=t(),ua=navigator.userAgent||L.unknown;
 var tz=L.unknown;try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz;}catch(e){}
 return ua+' · '+L.screen+' '+(window.screen?screen.width+'×'+screen.height:L.unknown)+
  ' · '+L.language+' '+(navigator.language||L.unknown)+' · '+L.timezone+' '+tz+
  ' · '+L.online+' '+(navigator.onLine?L.on:L.off);
}
function protocol(){
 var d=new Date(),pad=function(n){return String(n).padStart(2,'0');};
 var rand='';try{var a=new Uint32Array(1);crypto.getRandomValues(a);rand=a[0].toString(36).toUpperCase();}
 catch(e){rand=Math.random().toString(36).slice(2).toUpperCase();}
 return 'LX-'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'-'+(rand+'0000').slice(0,6);
}
function typeLabel(type){return t()[TICKET_TYPES.indexOf(type)>=0?type:'other']||type;}
function ticketText(ticket){
 var L=t();
 return L.hello+'\n\n'+L.protocol+': '+ticket.protocol+'\n'+L.type+': '+typeLabel(ticket.type)+
  '\n'+L.subject+': '+ticket.subject+'\n\n'+ticket.message+'\n\n'+L.from+': '+(ticket.name||L.notProvided)+
  '\n'+L.reply+': '+(ticket.email||L.notProvided)+'\n'+L.device+': '+ticket.device+
  '\n'+L.attachment+': '+(ticket.attachmentName||L.noAttachment)+'\n'+L.created+': '+new Date(ticket.createdAt).toLocaleString();
}
function mailto(ticket){
 return 'mailto:'+SUPPORT_EMAIL+'?subject='+encodeURIComponent(t().mailSubject+ticket.protocol+' · '+typeLabel(ticket.type)+' · '+ticket.subject)+
  '&body='+encodeURIComponent(ticketText(ticket));
}
var attachment=null; /* {name,type,size,dataUrl} */
function values(root){
 return {type:root.querySelector('[data-support-type]').value,
  subject:root.querySelector('[data-support-subject]').value.trim().slice(0,120),
  message:root.querySelector('[data-support-message]').value.trim().slice(0,4000),
  name:root.querySelector('[data-support-name]').value.trim().slice(0,120),
  email:root.querySelector('[data-support-email]').value.trim().slice(0,254)};
}
function setError(root,key,msg){
 var input=root.querySelector('[data-support-'+key+']');
 var err=root.querySelector('[data-support-error="'+key+'"]');
 if(input)input.setAttribute('aria-invalid',msg?'true':'false');
 if(err)err.textContent=msg||'';
 return !msg;
}
function validate(root,focus){
 var v=values(root),L=t(),ok=true,first=null;
 var checks=[
  ['type',v.type?'':L.requiredType],
  ['subject',v.subject.length>=3?'':L.requiredSubject],
  ['message',v.message.length>=10?'':L.requiredMessage],
  ['email',(!v.email||(v.email.length<=254&&/^[^\s@<>()\[\]\\,;:"']+@[^\s@<>()\[\]\\,;:"']+\.[^\s@<>()\[\]\\,;:"']{2,}$/.test(v.email)))?'':L.invalidEmail]];
 checks.forEach(function(c){var good=setError(root,c[0],c[1]);
  if(!good){ok=false;if(!first)first=root.querySelector('[data-support-'+c[0]+']');}});
 if(!ok&&focus&&first)first.focus();
 return ok?v:null;
}
function status(root,msg){
 var el=root.querySelector('[data-support-status]');
 el.textContent=msg;el.hidden=false;
}
function buildTicket(root){
 var v=validate(root,true);if(!v)return null;
 return {protocol:protocol(),type:v.type,subject:v.subject,message:v.message,
  name:v.name,email:v.email,device:deviceInfo(),createdAt:Date.now(),
  attachmentName:attachment?attachment.name:'',
  attachment:attachment&&attachment.dataUrl?{name:attachment.name,type:attachment.type,dataUrl:attachment.dataUrl}:null};}
function saveTicket(root){
 var v=validate(root,true);if(!v)return null;
 var ticket={protocol:protocol(),type:v.type,subject:v.subject,message:v.message,
  name:v.name,email:v.email,device:deviceInfo(),createdAt:Date.now(),
  attachmentName:attachment?attachment.name:'',
  attachment:attachment&&attachment.dataUrl?{name:attachment.name,type:attachment.type,dataUrl:attachment.dataUrl}:null};
 var list=readTickets();list.unshift(ticket);
 if(!writeTickets(list)&&ticket.attachment){
  ticket.attachment=null;list[0]=ticket;writeTickets(list);
 }
 renderHistory(root);
 try{if(window.LunexiaNotify)window.LunexiaNotify('support','Chamado '+ticket.protocol+' registrado. A resposta do suporte aparecerá aqui e no seu e-mail.','Suporte Lunexia')}catch(e){}
 return ticket;
}
function renderHistory(root){
 var host=root.querySelector('[data-support-history-list]');if(!host)return;
 var L=t(),list=readTickets();
 host.innerHTML=list.length?list.map(function(ticket){
  return '<article class="lx-support-ticket" data-ticket="'+esc(ticket.protocol)+'">'+
   '<div class="lx-support-ticket-top"><span class="lx-support-protocol">'+esc(L.protocol)+' '+esc(ticket.protocol)+'</span>'+
   '<span>'+esc(L.created)+' '+esc(new Date(ticket.createdAt).toLocaleString())+'</span></div>'+
   '<span class="lx-support-type">'+esc(typeLabel(ticket.type))+'</span>'+
   '<strong>'+esc(ticket.subject)+'</strong><p>'+esc(ticket.message)+'</p>'+
   (ticket.attachment&&ticket.attachment.dataUrl?'<img class="lx-support-preview" alt="" src="'+esc(ticket.attachment.dataUrl)+'">':'')+
   '<div class="lx-support-ticket-actions">'+
   '<button type="button" class="lx-support-secondary" data-support-reopen="'+esc(ticket.protocol)+'">'+esc(L.reopen)+'</button>'+
   '<button type="button" class="lx-support-secondary" data-support-copy-ticket="'+esc(ticket.protocol)+'">'+esc(L.copy)+'</button>'+
   '<button type="button" class="lx-support-danger" data-support-delete="'+esc(ticket.protocol)+'">'+esc(L.delete)+'</button>'+
   '</div></article>';}).join('')
  :'<p class="lx-support-empty">'+esc(L.empty)+'</p>';
 host.querySelectorAll('[data-support-reopen]').forEach(function(b){
  b.addEventListener('click',function(){
   var ticket=readTickets().find(function(x){return x.protocol===b.dataset.supportReopen;});
   if(ticket)window.location.href=mailto(ticket);});});
 host.querySelectorAll('[data-support-copy-ticket]').forEach(function(b){
  b.addEventListener('click',function(){
   var ticket=readTickets().find(function(x){return x.protocol===b.dataset.supportCopyTicket;});
   if(ticket)copyText(root,ticketText(ticket));});});
 host.querySelectorAll('[data-support-delete]').forEach(function(b){
  b.addEventListener('click',function(){
   if(!confirm(t().delete+'?'))return;
   writeTickets(readTickets().filter(function(x){return x.protocol!==b.dataset.supportDelete;}));
   renderHistory(root);status(root,t().deleted);});});
}
function copyText(root,text){
 function done(){status(root,t().copied);}
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(text).then(done).catch(function(){fallback();});
 }else fallback();
 function fallback(){
  var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');}catch(e){}
  ta.remove();done();
 }
}
function download(ticket){
 if(!URL.createObjectURL)return;
 var blob=new Blob([ticketText(ticket)],{type:'text/plain;charset=utf-8'});
 var url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='lunexia-sac-'+String(ticket.protocol||'').replace(/[^A-Za-z0-9-]/g,'')+'.txt';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(function(){URL.revokeObjectURL(url);},1000);
}
function field(key,label,control,help,full){
 return '<div class="field'+(full?' full':'')+'"><label for="lxSupport-'+key+'">'+esc(label)+'</label>'+control+
  (help?'<div class="lx-support-help" id="lxSupport-'+key+'-help">'+esc(help)+'</div>':'')+
  '<div class="lx-support-error" data-support-error="'+key+'" role="alert"></div></div>';
}
function render(){
 var settings=document.querySelector('#settings');if(!settings)return;
 var old=document.querySelector('#lxSupport');
 var draft=null;
 if(old){draft=values(old);old.remove();}
 var L=t(),acc=account();
 var section=document.createElement('section');
 section.id='lxSupport';section.className='settings-box card lx-support';
 section.setAttribute('aria-labelledby','lxSupportTitle');
 section.innerHTML=
  '<div class="lx-support-head"><span class="lx-support-badge" aria-hidden="true">💬</span><div>'+
  '<h2 id="lxSupportTitle">'+esc(L.title)+'</h2><p>'+esc(L.sub)+'</p></div></div>'+
  '<div class="lx-support-note">'+esc(L.note)+'</div>'+
  '<form data-support-form novalidate><div class="lx-support-grid">'+
  field('type',L.type,'<select id="lxSupport-type" data-support-type required aria-describedby="lxSupport-type-help">'+
   '<option value="">'+esc(L.choose)+'</option>'+
   ['error','improvement','complaint','praise','other'].map(function(k){
    return '<option value="'+k+'">'+esc(L[k])+'</option>';}).join('')+'</select>','',false)+
  field('subject',L.subject,'<input id="lxSupport-subject" data-support-subject maxlength="120" required placeholder="'+esc(L.subjectPh)+'">','',false)+
  field('message',L.message,'<textarea id="lxSupport-message" data-support-message maxlength="4000" required placeholder="'+esc(L.messagePh)+'"></textarea>'+
   '<div class="lx-support-count"><span data-support-count>0</span>/4000 '+esc(L.chars)+'</div>','',true)+
  field('name',L.name,'<input id="lxSupport-name" data-support-name autocomplete="name" maxlength="120" placeholder="'+esc(L.namePh)+'">','',false)+
  field('email',L.email,'<input id="lxSupport-email" data-support-email type="email" autocomplete="email" maxlength="160" placeholder="'+esc(L.emailPh)+'" aria-describedby="lxSupport-email-help">',L.emailHelp,false)+
  '<div class="field full"><label>'+esc(L.device)+'</label><div class="lx-support-device" data-support-device>'+esc(deviceInfo())+'</div></div>'+
  '<div class="field full"><label for="lxSupport-file">'+esc(L.attach)+'</label>'+
   '<div class="lx-support-file"><input id="lxSupport-file" data-support-file type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp" aria-describedby="lxSupport-file-help">'+
   '<img class="lx-support-preview" data-support-preview alt="" hidden>'+
   '<button type="button" class="lx-support-secondary" data-support-remove-file hidden>'+esc(L.remove)+'</button></div>'+
   '<div class="lx-support-help" id="lxSupport-file-help">'+esc(L.attachHelp)+'</div>'+
   '<div class="lx-support-error" data-support-error="file" role="alert"></div></div>'+
  '</div><div class="lx-support-actions">'+
  '<button type="submit" class="primary-btn" data-support-send>'+esc(L.send)+'</button>'+
  '<button type="button" class="lx-support-secondary" data-support-save>'+esc(L.save)+'</button>'+
  '<button type="button" class="lx-support-secondary" data-support-copy>'+esc(L.copy)+'</button>'+
  '<button type="button" class="lx-support-secondary" data-support-download>'+esc(L.download)+'</button>'+
  '<button type="button" class="lx-support-danger" data-support-clear>'+esc(L.clear)+'</button>'+
  '</div><div class="lx-support-status" data-support-status role="status" aria-live="polite" hidden></div></form>'+
  '<div class="lx-support-history"><h3>'+esc(L.history)+'</h3>'+
  '<p class="lx-support-empty">'+esc(L.historySub)+'</p><div data-support-history-list></div></div>';
 settings.appendChild(section);

 var nameInput=section.querySelector('[data-support-name]');
 var emailInput=section.querySelector('[data-support-email]');
 if(acc.name&&!/^Usuário Lunexia$|^Lunexia User$/.test(acc.name))nameInput.value=acc.name;
 if(acc.email)emailInput.value=acc.email;
 if(draft){
  section.querySelector('[data-support-type]').value=draft.type;
  section.querySelector('[data-support-subject]').value=draft.subject;
  section.querySelector('[data-support-message]').value=draft.message;
  if(draft.name)nameInput.value=draft.name;
  if(draft.email)emailInput.value=draft.email;
 }
 var msg=section.querySelector('[data-support-message]');
 var count=section.querySelector('[data-support-count]');
 function updateCount(){count.textContent=String(msg.value.length);}
 msg.addEventListener('input',updateCount);updateCount();

 ['type','subject','message','email'].forEach(function(key){
  var input=section.querySelector('[data-support-'+key+']');
  input.addEventListener('input',function(){setError(section,key,'');});
  input.addEventListener('change',function(){setError(section,key,'');});
 });

 var file=section.querySelector('[data-support-file]');
 var preview=section.querySelector('[data-support-preview]');
 var remove=section.querySelector('[data-support-remove-file]');
 function showAttachment(){
  if(attachment&&attachment.dataUrl){preview.src=attachment.dataUrl;preview.hidden=false;remove.hidden=false;}
  else{preview.removeAttribute('src');preview.hidden=true;remove.hidden=true;}
 }
 file.addEventListener('change',function(){
  var f=file.files&&file.files[0];attachment=null;showAttachment();
  var err=section.querySelector('[data-support-error="file"]');err.textContent='';
  if(!f)return;
  if(!/^image\/(png|jpeg|webp|gif|bmp)$/.test(f.type)){err.textContent=t().imageType;file.value='';return;}
  if(f.size>MAX_IMAGE){err.textContent=t().imageSize;file.value='';return;}
  var reader=new FileReader();
  reader.onload=function(){attachment={name:f.name,type:f.type,size:f.size,dataUrl:String(reader.result||'')};showAttachment();};
  reader.readAsDataURL(f);
 });
 remove.addEventListener('click',function(){attachment=null;file.value='';showAttachment();});
 showAttachment();

 section.querySelector('[data-support-form]').addEventListener('submit',function(e){
  e.preventDefault();
  var ticket=saveTicket(section);if(!ticket)return;
  status(section,t().opened+ticket.protocol+'.');
  window.location.href=mailto(ticket);
 });
 section.querySelector('[data-support-save]').addEventListener('click',function(){
  var ticket=saveTicket(section);if(ticket)status(section,t().saved+ticket.protocol+'.');
 });
 section.querySelector('[data-support-copy]').addEventListener('click',function(){
  var ticket=buildTicket(section);if(ticket){copyText(section,ticketText(ticket));}
 });
 section.querySelector('[data-support-download]').addEventListener('click',function(){
  var ticket=buildTicket(section);if(ticket){download(ticket);status(section,t().copied);}
 });
 section.querySelector('[data-support-clear]').addEventListener('click',function(){
  section.querySelector('[data-support-form]').reset();attachment=null;showAttachment();updateCount();
  ['type','subject','message','email'].forEach(function(k){setError(section,k,'');});
  section.querySelector('[data-support-error="file"]').textContent='';
  status(section,t().cleared);
 });
 renderHistory(section);
 renderGuideShortcut();
}
function openSupport(){
 if(window.LunexiaSettings&&window.LunexiaSettings.open){window.LunexiaSettings.open('support');render();
  if(window.LunexiaSettings.render)window.LunexiaSettings.render('support');}
 else{if(typeof window.showView==='function')window.showView('settings');render();}
 var section=document.querySelector('#lxSupport');
 if(section){
  section.scrollIntoView&&section.scrollIntoView({behavior:'smooth',block:'start'});
  var first=section.querySelector('[data-support-type]');
  setTimeout(function(){if(first)first.focus();},350);
 }
 var sidebar=document.querySelector('#sidebar');
 if(sidebar&&window.innerWidth<=900)sidebar.classList.remove('open','show');
}
function renderGuideShortcut(){
 var guide=document.querySelector('#lxQuickGuide');if(!guide)return;
 var old=guide.querySelector('[data-support-guide]');if(old)old.remove();
 var topic=document.createElement('div');
 topic.className='lx-guide-topic';topic.dataset.supportGuide='1';
 topic.innerHTML='<button type="button" class="lx-guide-head lx-guide-support" aria-expanded="false">'+
  '<span aria-hidden="true">💬</span><span>'+esc(t().guide)+'</span><span class="lx-guide-chev" aria-hidden="true">▾</span></button>'+
  '<div class="lx-guide-panel"><div class="lx-guide-items">'+
  '<button type="button" class="lx-guide-item" data-support-open><span aria-hidden="true">✉️</span><span>'+esc(t().openSupport)+'</span></button>'+
  '</div></div>';
 guide.appendChild(topic);
 var head=topic.querySelector('.lx-guide-head');
 head.addEventListener('click',function(){
  var open=!topic.classList.contains('is-open');
  topic.classList.toggle('is-open',open);
  head.setAttribute('aria-expanded',String(open));
 });
 topic.querySelector('[data-support-open]').addEventListener('click',openSupport);
}
function init(){
 render();
 [500,1500,3000].forEach(function(ms){setTimeout(render,ms);});
 document.addEventListener('lunexia:langchange',function(){setTimeout(render,60);});
 document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='langSelect')setTimeout(render,100);});
 document.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('[data-view="settings"]'))setTimeout(render,80);});
}
window.LunexiaSupport={render:render,open:openSupport,readTickets:readTickets,mailto:mailto,protocol:protocol};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
