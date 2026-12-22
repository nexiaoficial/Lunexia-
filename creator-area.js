/* Lunexia v128 · Área da criadora · Amanda Ashiley · LX128-AA-7F3K9
   A palavra-chave é criada pela criadora neste aparelho. Só o hash
   PBKDF2 com salt é guardado (no armazenamento local criptografado);
   nenhuma palavra fica embutida neste código. */
(function(){
'use strict';
if(window.LunexiaCreatorArea)return;
var KEY='lunexia.creatorArea.v1';
var BUILD='LX128-AA-7F3K9';
var unlocked=false,lockTimer=null;
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}
 l=String(l).slice(0,2);return ['pt','en','es'].includes(l)?l:'pt';}
function L(pt,en,es){return lang()==='en'?en:(lang()==='es'?es:pt);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function b64(bytes){var s='';for(var i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);return btoa(s);}
function unb64(s){var bin=atob(s),b=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return b;}
function record(){
 try{var raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):null;}catch(e){return null;}
}
function saveRecord(r){localStorage.setItem(KEY,JSON.stringify(r));}
async function derive(word,salt,iterations){
 var material=await crypto.subtle.importKey('raw',new TextEncoder().encode(word),'PBKDF2',false,['deriveBits']);
 var bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:salt,iterations:iterations},material,256);
 return new Uint8Array(bits);
}
async function makeRecord(word){
 var salt=new Uint8Array(16);crypto.getRandomValues(salt);
 var iterations=210000;
 var hash=await derive(word,salt,iterations);
 return {v:1,algo:'PBKDF2-SHA256',iterations:iterations,salt:b64(salt),hash:b64(hash),
  fails:0,lockedUntil:0,createdAt:new Date().toISOString()};
}
async function verify(word,r){
 if(!r||!r.salt||!r.hash)return false;
 var hash=await derive(word,unb64(r.salt),Number(r.iterations)||210000);
 var expected=unb64(r.hash),diff=hash.length^expected.length;
 for(var i=0;i<Math.min(hash.length,expected.length);i++)diff|=hash[i]^expected[i];
 return diff===0;
}
function armAutoLock(slot){
 if(lockTimer)clearTimeout(lockTimer);
 lockTimer=setTimeout(function(){unlocked=false;renderInto(slot);},10*60*1000);
}
function honest(){
 return '<p class="lx-creator-note">🛡️ '+L(
  'A palavra-chave protege esta área da criadora neste aparelho. Ela não impede a cópia de um site público; a trava de endereço oficial e a marca de prova ajudam a identificar cópias.',
  'The keyword protects this creator area on this device. It does not prevent copying a public website; the official-address lock and proof mark help identify copies.',
  'La palabra clave protege esta área de la creadora en este aparato. No impide copiar un sitio público; el bloqueo de dirección oficial y la marca de prueba ayudan a identificar copias.')+'</p>';
}
function field(id,label,autocomplete){
 return '<label class="lx-creator-field"><span>'+esc(label)+'</span>'+
  '<input type="password" id="'+id+'" autocomplete="'+autocomplete+'" minlength="8" required></label>';
}
function renderInto(slot){
 if(!slot)return;
 var r=record();
 var head='<div class="lx-creator-head"><span aria-hidden="true">🌙</span><div><h4>'+
  L('Área da criadora','Creator area','Área de la creadora')+'</h4><p>'+
  L('Acesso reservado de Amanda Ashiley neste aparelho.','Reserved access for Amanda Ashiley on this device.','Acceso reservado de Amanda Ashiley en este aparato.')+
  '</p></div></div>';
 if(!r){
  slot.innerHTML='<div class="lx-creator">'+head+
   '<p>'+L('Primeiro acesso aqui: crie sua palavra-chave. Não envie essa palavra para ninguém — nem para a Lunia. Só uma proteção dela fica guardada neste aparelho.',
    'First access here: create your keyword. Do not send it to anyone — not even to Lunia. Only a protection of it is stored on this device.',
    'Primer acceso aquí: crea tu palabra clave. No la envíes a nadie, ni siquiera a Lunia. Solo una protección de ella queda guardada en este aparato.')+'</p>'+
   '<form data-lx-creator-form="setup">'+field('lxCreatorNew',L('Criar palavra-chave (8+ caracteres)','Create keyword (8+ characters)','Crear palabra clave (8+ caracteres)'),'new-password')+
   field('lxCreatorConfirm',L('Confirmar palavra-chave','Confirm keyword','Confirmar palabra clave'),'new-password')+
   '<button type="submit" class="primary-btn">'+L('Criar e entrar','Create and enter','Crear y entrar')+'</button></form>'+
   honest()+'<div class="lx-creator-status" role="status" aria-live="polite" hidden></div></div>';
 }else if(!unlocked){
  var wait=Math.max(0,Math.ceil(((r.lockedUntil||0)-Date.now())/1000));
  slot.innerHTML='<div class="lx-creator">'+head+
   '<form data-lx-creator-form="unlock">'+field('lxCreatorWord',L('Palavra-chave da criadora','Creator keyword','Palabra clave de la creadora'),'current-password')+
   '<button type="submit" class="primary-btn"'+(wait?' disabled':'')+'>'+
   (wait?L('Aguarde ','Wait ','Espera ')+wait+'s':L('Entrar','Enter','Entrar'))+'</button></form>'+
   '<p class="lx-creator-note">'+L('Esqueceu? Sem servidor, não há recuperação por e-mail/SMS. A palavra-chave só pode ser redefinida apagando os dados locais da Lunexia neste navegador — por isso guarde a sua com carinho.',
    'Forgot it? With no server, there is no email/SMS recovery. The keyword can only be reset by clearing Lunexia local data in this browser — keep yours safe.',
    '¿La olvidaste? Sin servidor, no hay recuperación por correo/SMS. Solo se puede restablecer borrando los datos locales de Lunexia en este navegador.')+'</p>'+
   honest()+'<div class="lx-creator-status" role="status" aria-live="polite" hidden></div></div>';
  if(wait)setTimeout(function(){if(!unlocked)renderInto(slot);},Math.min(wait,30)*1000+250);
 }else{
  slot.innerHTML='<div class="lx-creator">'+head+
   '<dl class="lx-set-kv"><dt>'+L('Criadora','Creator','Creadora')+'</dt><dd>Amanda Ashiley</dd>'+
   '<dt>'+L('Versão','Version','Versión')+'</dt><dd>Lunexia Web · v128</dd>'+
   '<dt>'+L('Identidade da versão','Build identity','Identidad de la versión')+'</dt><dd>'+BUILD+'</dd>'+
   '<dt>'+L('Endereço oficial','Official address','Dirección oficial')+'</dt><dd>lunexiaoficial.github.io/Lunexia-/</dd></dl>'+
   '<p>© 2026 Lunexia · Criadora: Amanda Ashiley · '+L('Todos os direitos reservados.','All rights reserved.','Todos los derechos reservados.')+'</p>'+
   '<p class="lx-creator-note">'+L('Recuperação: mantenha a cópia completa da Lunexia guardada fora do site e use somente o endereço oficial. Se algo sair do ar, a cópia guardada permite restaurar a Lunexia.',
    'Recovery: keep the complete Lunexia copy stored outside the website and use only the official address. If anything goes down, the stored copy lets Lunexia be restored.',
    'Recuperación: guarda la copia completa de Lunexia fuera del sitio y usa solo la dirección oficial. Si algo se cae, la copia guardada permite restaurar Lunexia.')+'</p>'+
   '<div class="lx-set-actions"><a class="lx-set-secondary" style="text-decoration:none" href="./" target="_blank" rel="noopener">'+L('Página oficial','Official page','Página oficial')+'</a>'+
   '<a class="lx-set-secondary" style="text-decoration:none" href="privacy.html" target="_blank" rel="noopener">'+L('Privacidade','Privacy','Privacidad')+'</a>'+
   '<a class="lx-set-secondary" style="text-decoration:none" href="integrity.json" target="_blank" rel="noopener">'+L('Integridade da versão','Version integrity','Integridad de la versión')+'</a>'+
   '<button type="button" class="lx-set-secondary" data-lx-creator-lock>'+L('Bloquear área','Lock area','Bloquear área')+'</button></div>'+
   '<details class="lx-creator-change"><summary>'+L('Trocar palavra-chave','Change keyword','Cambiar palabra clave')+'</summary>'+
   '<form data-lx-creator-form="change">'+field('lxCreatorCurrent',L('Palavra-chave atual','Current keyword','Palabra clave actual'),'current-password')+
   field('lxCreatorNext',L('Nova palavra-chave (8+ caracteres)','New keyword (8+ characters)','Nueva palabra clave (8+ caracteres)'),'new-password')+
   field('lxCreatorNextConfirm',L('Confirmar nova palavra-chave','Confirm new keyword','Confirmar nueva palabra clave'),'new-password')+
   '<button type="submit" class="primary-btn">'+L('Trocar palavra-chave','Change keyword','Cambiar palabra clave')+'</button></form></details>'+
   honest()+'<div class="lx-creator-status" role="status" aria-live="polite" hidden></div></div>';
  armAutoLock(slot);
 }
 bind(slot);
}
function status(slot,msg){
 var el=slot.querySelector('.lx-creator-status');
 if(el){el.textContent=msg;el.hidden=false;}
}
function bind(slot){
 var lock=slot.querySelector('[data-lx-creator-lock]');
 if(lock)lock.addEventListener('click',function(){unlocked=false;renderInto(slot);});
 var form=slot.querySelector('[data-lx-creator-form]');
 if(!form)return;
 form.addEventListener('submit',async function(e){
  e.preventDefault();
  var kind=form.dataset.lxCreatorForm;
  var btn=form.querySelector('button[type="submit"]');if(btn)btn.disabled=true;
  try{
   if(!window.crypto||!crypto.subtle)throw new Error('crypto');
   if(kind==='setup'){
    var word=slot.querySelector('#lxCreatorNew').value;
    var confirm=slot.querySelector('#lxCreatorConfirm').value;
    if(word.length<8){status(slot,L('Use pelo menos 8 caracteres.','Use at least 8 characters.','Usa al menos 8 caracteres.'));return;}
    if(word!==confirm){status(slot,L('As palavras-chave não conferem.','Keywords do not match.','Las palabras clave no coinciden.'));return;}
    saveRecord(await makeRecord(word));unlocked=true;renderInto(slot);
    status(slot,L('Palavra-chave criada neste aparelho. Bem-vinda, Amanda Ashiley 🌙','Keyword created on this device. Welcome, Amanda Ashiley 🌙','Palabra clave creada en este aparato. Bienvenida, Amanda Ashiley 🌙'));
   }else if(kind==='unlock'){
    var r=record();if(!r){renderInto(slot);return;}
    if((r.lockedUntil||0)>Date.now()){renderInto(slot);return;}
    var ok=await verify(slot.querySelector('#lxCreatorWord').value,r);
    if(ok){r.fails=0;r.lockedUntil=0;saveRecord(r);unlocked=true;renderInto(slot);}
    else{
     r.fails=(r.fails||0)+1;
     var delay=Math.min(300,Math.pow(2,Math.min(r.fails,8))*2);
     if(r.fails>=3)r.lockedUntil=Date.now()+delay*1000;
     saveRecord(r);renderInto(slot);
     status(slot,L('Palavra-chave incorreta.','Incorrect keyword.','Palabra clave incorrecta.')+
      (r.fails>=3?L(' Aguarde ',' Wait ',' Espera ')+delay+'s.':''));
    }
   }else if(kind==='change'){
    var current=record();
    var okCurrent=await verify(slot.querySelector('#lxCreatorCurrent').value,current);
    if(!okCurrent){status(slot,L('A palavra-chave atual não confere.','Current keyword does not match.','La palabra clave actual no coincide.'));return;}
    var next=slot.querySelector('#lxCreatorNext').value;
    var nextConfirm=slot.querySelector('#lxCreatorNextConfirm').value;
    if(next.length<8){status(slot,L('Use pelo menos 8 caracteres.','Use at least 8 characters.','Usa al menos 8 caracteres.'));return;}
    if(next!==nextConfirm){status(slot,L('As novas palavras-chave não conferem.','New keywords do not match.','Las nuevas palabras clave no coinciden.'));return;}
    saveRecord(await makeRecord(next));unlocked=true;renderInto(slot);
    status(slot,L('Palavra-chave trocada neste aparelho.','Keyword changed on this device.','Palabra clave cambiada en este aparato.'));
   }
  }catch(err){
   status(slot,L('Não foi possível usar a proteção neste navegador.','Protection could not be used in this browser.','No fue posible usar la protección en este navegador.'));
  }finally{
   var fresh=slot.querySelector('button[type="submit"]');
   if(fresh&&kind!=='unlock')fresh.disabled=false;
  }
 });
}
window.LunexiaCreatorArea={renderInto:renderInto,build:BUILD,
 lock:function(){unlocked=false;}};
})();
