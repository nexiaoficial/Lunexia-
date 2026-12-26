/* Lunexia v129 · LX129-AA-8M4Q2 · Amanda Ashiley
   Configurações completas com identidade lunar própria.
   Preferências locais por conta/aparelho; honesto onde depende do navegador. */
(function(){
'use strict';
if(window.LunexiaSettings)return;
function lang(){var l='';try{l=localStorage.getItem('lunexia.lang')||''}catch(e){}
 l=String(l).slice(0,2);return ['pt','en','es'].includes(l)?l:'pt';}
function L(pt,en,es){return lang()==='en'?en:(lang()==='es'?es:pt);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
 return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function account(){var u=window.LUNEXIA_USER||{};
 var s=null;try{s=(typeof state!=='undefined'&&state)?state:window.state;}catch(e){s=window.state;}
 var st=(s&&s.settings)||{};
 return {id:u.id||u.email||st.email||'guest',name:u.name||st.displayName||'',
  email:u.email||st.email||'',phone:u.phone||'',picture:u.picture||''};}
function prefKey(){return 'lunexia.preferences.'+account().id;}
var DEFAULTS={theme:'lunar',density:'comfortable',animations:true,fontScale:100,
 contrast:false,strongFocus:false,bigTargets:false,
 reminders:true,sound:false,vibration:true,visitCount:true};
function prefs(){var p;
 try{p=Object.assign({},DEFAULTS,JSON.parse(localStorage.getItem(prefKey())||'{}'));}
 catch(e){p=Object.assign({},DEFAULTS);}
 if(!['lunar','aurora','light'].includes(p.theme))p.theme='lunar';
 if(!['comfortable','compact'].includes(p.density))p.density='comfortable';
 p.fontScale=Math.max(90,Math.min(130,Number(p.fontScale)||100));
 ['animations','contrast','strongFocus','bigTargets','reminders','sound','vibration','visitCount']
  .forEach(function(k){p[k]=typeof p[k]==='boolean'?p[k]:DEFAULTS[k];});
 return p;}
function savePrefs(p){try{localStorage.setItem(prefKey(),JSON.stringify(p));}catch(e){}applyPrefs(p);}
/* Aparência (pedido da Amanda): Lunar é o padrão e segue o aparelho —
   sistema claro vira Claro, sistema escuro vira Aurora, trocando sozinho
   quando o sistema muda. Claro = paleta clara com os escuros da marca;
   Aurora = paleta escura com os claros. Sempre azul-marinho/roxo/lilás/dourado. */
function systemDark(){
 try{return !!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);}
 catch(e){return true;}}
function resolveTheme(choice){
 if(choice==='light')return 'light';
 if(choice==='aurora')return 'aurora';
 return systemDark()?'aurora':'light';}
function applyPrefs(p){
 p=p||prefs();var h=document.documentElement;
 var choice=['lunar','aurora','light'].includes(p.theme)?p.theme:'lunar';
 var resolved=resolveTheme(choice);
 h.dataset.lxThemeChoice=choice;
 h.dataset.lxTheme=resolved;
 h.dataset.lxScheme=resolved==='light'?'light':'dark';
 h.style.colorScheme=resolved==='light'?'light':'dark';
 var meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.setAttribute('content',resolved==='light'?'#f3efff':'#0b1020');
 h.classList.toggle('lx-density-compact',p.density==='compact');
 h.classList.toggle('lx-no-motion',!p.animations);
 h.classList.toggle('lx-contrast',!!p.contrast);
 h.classList.toggle('lx-focus-strong',!!p.strongFocus);
 h.classList.toggle('lx-big-targets',!!p.bigTargets);
 h.style.fontSize=(Number(p.fontScale)||100)+'%';
}
function icon(name){return window.LunexiaIcons?window.LunexiaIcons.svg(name,'small'):'🌙';}
/* Lista agrupada (referência de organização pedida pela Amanda):
   Conta / Preferências / Feedback e sobre, linhas com valor e setinha. */
function sections(){return [
 {key:'account',group:'account',icon:'lunia',title:L('Editar perfil / Administrar conta','Edit profile / Manage account','Editar perfil / Administrar cuenta')},
 {key:'language',group:'prefs',icon:'search',title:L('Idioma do aplicativo','App language','Idioma de la aplicación')},
 {key:'appearance',group:'prefs',icon:'design',title:L('Aparência','Appearance','Apariencia')},
 {key:'lunia',group:'prefs',icon:'lunia',title:L('Robotinha','Robotinha','Robotita')},
 {key:'accessibility',group:'prefs',icon:'photo',title:L('Acessibilidade','Accessibility','Accesibilidad')},
 {key:'notifications',group:'prefs',icon:'email',title:L('Notificações','Notifications','Notificaciones')},
 {key:'help',group:'feedback',icon:'search',title:L('Central de Ajuda','Help Center','Centro de Ayuda')},
 {key:'support',group:'feedback',icon:'form',title:L('Suporte / SAC','Support / Help desk','Soporte / SAC')},
 {key:'privacy',group:'feedback',icon:'drafts',title:L('Privacidade / Centro de Confiança','Privacy / Trust Center','Privacidad / Centro de Confianza')},
 {key:'data',group:'feedback',icon:'database',title:L('Dados e armazenamento','Data & storage','Datos y almacenamiento')},
 {key:'app',group:'feedback',icon:'video',title:L('Aplicativo','App','Aplicación')},
 {key:'about',group:'feedback',icon:'home',title:L('Termos, Políticas e Sobre','Terms, Policies & About','Términos, Políticas y Acerca de')}];}
function groupTitle(g){
 if(g==='account')return L('Conta','Account','Cuenta');
 if(g==='prefs')return L('Preferências','Preferences','Preferencias');
 return L('Feedback e sobre','Feedback & about','Comentarios y acerca de');}
function sectionValue(key){
 var acc=account(),p=prefs();
 if(key==='account')return acc.email||acc.name||L('Visitante','Guest','Visitante');
 if(key==='language')return lang()==='en'?'English':(lang()==='es'?'Español':'Português (Brasil)');
 if(key==='appearance')return p.theme==='light'?L('Claro','Light','Claro'):(p.theme==='aurora'?'Aurora':L('Lunar','Lunar','Lunar'));
 if(key==='accessibility')return (p.fontScale||100)+'%';
 if(key==='notifications')return p.reminders?L('Ligadas','On','Activadas'):L('Desligadas','Off','Desactivadas');
 if(key==='help')return L('Suporte rápido','Quick support','Soporte rápido');
 if(key==='data')return fmtBytes(storageBytes());
 if(key==='app')return '2026.12';
 return '';}
function navHTML(){
 var html='',lastGroup='';
 sections().forEach(function(s){
  if(s.group!==lastGroup){lastGroup=s.group;
   html+='<h4 class="lx-set-group">'+esc(groupTitle(s.group))+'</h4>';}
  var v=sectionValue(s.key);
  html+='<button type="button" role="tab" data-lx-settings-tab="'+s.key+
   '" aria-selected="'+(s.key===activeKey)+'" aria-controls="lx-panel-'+s.key+'">'+
   '<span class="lx-set-icon" aria-hidden="true">'+(s.key==='lunia'&&window.LunexiaRobotinha?
    '<img class="lx-set-robotinha" src="'+window.LunexiaRobotinha.dataUrl()+'" alt="">':icon(s.icon))+'</span>'+
   '<span class="lx-set-title">'+esc(s.title)+'</span>'+
   (v?'<span class="lx-set-value">'+esc(v)+'</span>':'')+
   '<span class="lx-set-chev" aria-hidden="true">›</span></button>';
 });
 html+='<div class="lx-set-account-actions">'+
  '<button type="button" class="lx-set-wide" data-lx-switch-account>'+
  L('Trocar de conta','Switch account','Cambiar de cuenta')+'</button>'+
  '<button type="button" class="lx-set-wide danger" data-lx-logout>'+
  L('Sair','Sign out','Salir')+'</button></div>';
 return html;}
function row(title,desc,control){
 return '<div class="lx-set-row"><div class="lx-set-copy"><strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span></div>'+control+'</div>';}
function selectPref(key,options){
 var p=prefs();
 return '<div class="lx-set-control"><select data-lx-pref="'+key+'" aria-label="'+esc(key)+'">'+
  options.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(p[key])===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+
  '</select></div>';}
function switchPref(key,label){
 var p=prefs();
 return '<label class="lx-switch"><input type="checkbox" data-lx-pref="'+key+'" aria-label="'+esc(label)+'"'+
  (p[key]?' checked':'')+'><i aria-hidden="true"></i></label>';}
function status(panel,msg){
 var el=panel.querySelector('[data-lx-set-status]');
 if(!el){el=document.createElement('div');el.className='lx-set-status';
  el.dataset.lxSetStatus='1';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
  panel.appendChild(el);}
 el.textContent=msg;el.hidden=false;
}
function storageBytes(){
 var total=0;
 try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);
  total+=(k.length+(localStorage.getItem(k)||'').length)*2;}}catch(e){}
 return total;
}
function fmtBytes(n){
 if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(1)+' KB';
 return (n/1048576).toFixed(2)+' MB';}
function download(name,text,type){
 if(!URL.createObjectURL)return;
 var blob=new Blob([text],{type:type||'text/plain;charset=utf-8'});
 var url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(function(){URL.revokeObjectURL(url);},1000);
}
function panelHTML(key){
 var acc=account(),p=prefs();
 if(key==='account')return '<h3>'+L('Conta','Account','Cuenta')+'</h3><p>'+
  L('Seu perfil, workspace e acesso à Lunexia neste aparelho.','Your profile, workspace and Lunexia access on this device.','Tu perfil, espacio de trabajo y acceso a Lunexia en este aparato.')+'</p>'+
  '<dl class="lx-set-kv"><dt>'+L('Nome','Name','Nombre')+'</dt><dd>'+esc(acc.name||L('Visitante','Guest','Visitante'))+'</dd>'+
  '<dt>E-mail</dt><dd>'+esc(acc.email||L('não informado','not provided','no informado'))+'</dd>'+
  (acc.phone?'<dt>'+L('Celular','Mobile','Celular')+'</dt><dd>'+esc(acc.phone)+'</dd>':'')+
  '<dt>'+L('Tipo de acesso','Access type','Tipo de acceso')+'</dt><dd>'+(acc.id==='guest'?L('Visitante (só neste navegador)','Guest (this browser only)','Visitante (solo en este navegador)'):L('Conta Lunexia sincronizada automaticamente','Lunexia account synced automatically','Cuenta Lunexia sincronizada automáticamente'))+'</dd></dl>'+
  '<div data-lx-account-slot></div><div class="lx-set-actions">'+
  '<button type="button" class="primary-btn" data-lx-open-account>'+L('Minha conta / trocar de conta','My account / switch account','Mi cuenta / cambiar de cuenta')+'</button></div>';
 if(key==='language')return '<h3>'+L('Idioma','Language','Idioma')+'</h3><p>'+
  L('Escolha entre todos os idiomas disponíveis. A troca vale para a interface e para a Lunia, sem perder seus projetos.',
    'Choose from all available languages. It applies to the interface and Lunia, without losing your projects.',
    'Elige entre todos los idiomas disponibles. Se aplica a la interfaz y a Lunia, sin perder tus proyectos.')+'</p>'+
  '<div data-lx-settings-language></div>';
 if(key==='appearance')return '<h3>'+L('Aparência','Appearance','Apariencia')+'</h3><p>'+
  L('Tema lunar original da Lunexia, do seu jeito.','Lunexia’s original lunar theme, your way.','Tema lunar original de Lunexia, a tu manera.')+'</p>'+
  row(L('Tema','Theme','Tema'),
   L('Lunar segue o claro/escuro do seu aparelho. Claro usa a paleta clara com os tons escuros da Lunexia; Aurora usa a paleta escura com os tons claros.',
     'Lunar follows your device light/dark mode. Light uses the light palette with Lunexia dark tones; Aurora uses the dark palette with light tones.',
     'Lunar sigue el modo claro/oscuro de tu aparato. Claro usa la paleta clara con los tonos oscuros de Lunexia; Aurora usa la paleta oscura con los tonos claros.'),
   selectPref('theme',[['lunar',L('🌙 Lunar (padrão · segue o aparelho)','🌙 Lunar (default · follows device)','🌙 Lunar (predeterminado · sigue el aparato)')],
    ['aurora',L('✨ Aurora (escuro)','✨ Aurora (dark)','✨ Aurora (oscuro)')],['light',L('☀️ Claro','☀️ Light','☀️ Claro')]]))+
  row(L('Densidade','Density','Densidad'),L('Espaçamento confortável ou compacto.','Comfortable or compact spacing.','Espaciado cómodo o compacto.'),
   selectPref('density',[['comfortable',L('Confortável','Comfortable','Cómoda')],['compact',L('Compacta','Compact','Compacta')]]))+
  row(L('Animações','Animations','Animaciones'),L('Movimentos suaves da lua, órbitas e transições.','Smooth moon, orbit and transition motion.','Movimientos suaves de la luna, órbitas y transiciones.'),
   switchPref('animations',L('Animações','Animations','Animaciones')));
 if(key==='lunia')return '<h3>'+L('Robotinha','Robotinha','Robotita')+'</h3><p>'+
  L('A robotinha no lugar da personagem da IA: feminina nas cores originais ou masculino na paleta dourada, sem fundo e com opções só dela — roupa, cores, acessório e expressão.',
    'The little robot instead of the AI character: female in the original colors or male in the golden palette, transparent and with her own options — outfit, colors, accessory and expression.',
    'La robotita en lugar del personaje de la IA: femenina en los colores originales o masculino en la paleta dorada, sin fondo y con opciones propias.')+
  '</p><div data-lx-character-slot></div>';
 if(key==='accessibility')return '<h3>'+L('Acessibilidade','Accessibility','Accesibilidad')+'</h3><p>'+
  L('Ajustes para enxergar, tocar e navegar com conforto em qualquer aparelho.','Adjustments to see, tap and navigate comfortably on any device.','Ajustes para ver, tocar y navegar con comodidad en cualquier aparato.')+'</p>'+
  row(L('Tamanho do texto','Text size','Tamaño del texto'),L('De 90% a 130%.','From 90% to 130%.','Del 90% al 130%.'),
   '<div class="lx-set-control"><input type="range" min="90" max="130" step="5" value="'+esc(p.fontScale)+'" data-lx-pref="fontScale" aria-label="'+L('Tamanho do texto','Text size','Tamaño del texto')+'"><span data-lx-font-value>'+esc(p.fontScale)+'%</span></div>')+
  row(L('Alto contraste','High contrast','Contraste alto'),L('Reforça cores e bordas.','Strengthens colors and borders.','Refuerza colores y bordes.'),switchPref('contrast',L('Alto contraste','High contrast','Contraste alto')))+
  row(L('Foco bem visível','Strong focus','Foco muy visible'),L('Contorno dourado ao navegar por teclado.','Golden outline for keyboard navigation.','Contorno dorado al navegar con teclado.'),switchPref('strongFocus',L('Foco bem visível','Strong focus','Foco muy visible')))+
  row(L('Botões maiores','Larger buttons','Botones más grandes'),L('Alvos de toque mais altos.','Taller tap targets.','Objetivos táctiles más altos.'),switchPref('bigTargets',L('Botões maiores','Larger buttons','Botones más grandes')))+
  row(L('Reduzir animações','Reduce animations','Reducir animaciones'),L('Desliga movimentos decorativos.','Turns off decorative motion.','Apaga movimientos decorativos.'),
   '<label class="lx-switch"><input type="checkbox" data-lx-reduce-motion aria-label="'+L('Reduzir animações','Reduce animations','Reducir animaciones')+'"'+(!p.animations?' checked':'')+'><i aria-hidden="true"></i></label>');
 if(key==='notifications'){
  var perm=('Notification' in window)?Notification.permission:L('não suportado','not supported','no compatible');
  return '<h3>'+L('Notificações','Notifications','Notificaciones')+'</h3><p>'+
   L('Avisos locais neste aparelho. Sem servidor, a Lunexia não envia push com o site fechado.',
     'Local alerts on this device. Without a server, Lunexia cannot send push with the site closed.',
     'Avisos locales en este aparato. Sin servidor, Lunexia no envía push con el sitio cerrado.')+'</p>'+
   row(L('Permissão do navegador','Browser permission','Permiso del navegador'),L('Estado atual: ','Current state: ','Estado actual: ')+perm,
    '<div class="lx-set-actions" style="margin:0"><button type="button" class="lx-set-secondary" data-lx-notify-permission>'+L('Permitir notificações','Allow notifications','Permitir notificaciones')+'</button>'+
    '<button type="button" class="lx-set-secondary" data-lx-notify-test>'+L('Testar aviso','Test alert','Probar aviso')+'</button></div>')+
   row(L('Lembretes dentro da Lunexia','In-app reminders','Recordatorios en Lunexia'),L('Avisos de tarefas e projetos ao abrir.','Task and project reminders when you open it.','Avisos de tareas y proyectos al abrir.'),switchPref('reminders',L('Lembretes','Reminders','Recordatorios')))+
   row(L('Som dos avisos','Alert sound','Sonido de avisos'),L('Um toque lunar discreto.','A discreet lunar chime.','Un toque lunar discreto.'),switchPref('sound',L('Som','Sound','Sonido')))+
   row(L('Vibração','Vibration','Vibración'),L('Vibrar no celular quando houver aviso.','Vibrate on mobile alerts.','Vibrar en el celular con avisos.'),switchPref('vibration',L('Vibração','Vibration','Vibración')));
 }
 if(key==='privacy')return '<h3>'+L('Privacidade','Privacy','Privacidad')+'</h3><p>'+
  L('Sua conta sincroniza automaticamente entre aparelhos.',
    'Your account syncs automatically across devices.',
    'Tu cuenta se sincroniza automáticamente entre aparatos.')+'</p>'+
  row(L('Rascunhos','Drafts','Borradores'),L('Só salvam quando você clica em “Salvar rascunho” no editor. Digitar não salva sozinho.','They only save when you tap “Save draft” in the editor. Typing never saves by itself.','Solo se guardan al tocar “Guardar borrador” en el editor. Escribir no guarda solo.'),'<span class="lx-set-value">🌙</span>')+
  
  '<div class="lx-set-actions"><a class="lx-set-secondary" style="text-decoration:none" href="privacy.html" target="_blank" rel="noopener noreferrer">'+L('Política de Privacidade','Privacy Policy','Política de Privacidad')+'</a>'+
  '<a class="lx-set-secondary" style="text-decoration:none" href="terms.html" target="_blank" rel="noopener noreferrer">'+L('Termos de Serviço','Terms of Service','Términos de Servicio')+'</a></div>';
 if(key==='data'){
  var bytes=storageBytes(),pct=Math.min(100,Math.round(bytes/(5*1048576)*100));
  return '<h3>'+L('Dados e armazenamento','Data & storage','Datos y almacenamiento')+'</h3><p>'+
   L('Tudo fica local e os dados pessoais são guardados com criptografia AES-256-GCM neste aparelho. Faça backup antes de trocar de aparelho ou limpar o navegador.',
     'Everything stays local and personal data is stored with AES-256-GCM encryption on this device. Back up before switching devices or clearing the browser.',
     'Todo queda local y los datos personales se guardan con cifrado AES-256-GCM en este aparato. Haz copia antes de cambiar de aparato o limpiar el navegador.')+'</p>'+
   '<p>🔒 <strong>'+L('Criptografia ativa','Encryption on','Cifrado activo')+'</strong> · AES-256-GCM · '+
   L('protege os dados parados neste aparelho; mantenha o aparelho e o navegador com senha/bloqueio.',
     'protects data at rest on this device; keep your device and browser locked.',
     'protege los datos en reposo en este aparato; mantén el aparato y el navegador bloqueados.')+'</p>'+
   '<strong>'+L('Uso aproximado neste navegador: ','Approximate use in this browser: ','Uso aproximado en este navegador: ')+fmtBytes(bytes)+'</strong>'+
   '<div class="lx-set-meter" role="img" aria-label="'+esc(fmtBytes(bytes))+'"><i style="width:'+Math.max(2,pct)+'%"></i></div>'+
   '<div class="lx-set-actions">'+
   '<button type="button" class="primary-btn" data-lx-export>'+L('Exportar backup','Export backup','Exportar copia')+'</button>'+
   '<label class="lx-set-secondary lx-set-file">'+L('Importar backup','Import backup','Importar copia')+
   '<input type="file" accept="application/json,.json" data-lx-import></label>'+
   '<button type="button" class="lx-set-secondary" data-lx-clear-cache>'+L('Limpar cache do aplicativo','Clear app cache','Limpiar caché')+'</button>'+
   '<button type="button" class="lx-set-danger" data-lx-reset-prefs>'+L('Restaurar preferências','Reset preferences','Restaurar preferencias')+'</button></div>'+
   '<p>'+L('Este backup é conferido antes de importar: arquivo inválido não muda nada. Como ele é criptografado para este aparelho/navegador, a restauração funciona aqui; guarde o arquivo em lugar seguro.',
     'This backup is checked before importing: an invalid file changes nothing. Because it is encrypted for this device/browser, restore works here; keep the file somewhere safe.',
     'Esta copia se comprueba antes de importar: un archivo inválido no cambia nada. Como está cifrada para este aparato/navegador, la restauración funciona aquí; guarda el archivo en un lugar seguro.')+'</p>';
 }
 if(key==='app'){
  var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  return '<h3>'+L('Aplicativo','App','Aplicación')+'</h3><p>'+
   (standalone?L('Você já está usando a Lunexia como aplicativo instalado. 🎉','You are already using Lunexia as an installed app. 🎉','Ya estás usando Lunexia como aplicación instalada. 🎉')
    :L('A opção de instalar aparece na tela de abertura, ao criar conta — para abrir em tela cheia, com ícone próprio.',
       'The install option appears on the opening screen, when creating an account — full-screen, with its own icon.',
       'La opción de instalar aparece en la pantalla inicial, al crear cuenta, en pantalla completa y con icono propio.'))+'</p>'+
   '<p data-lx-update-state role="status" aria-live="polite">🌙 '+L('Versão atual','Current version','Versión actual')+': <strong>v'+(Number(window.LUNEXIA_VERSION)||188)+'</strong></p>'+
   '<div class="lx-set-actions">'+
   '<button type="button" class="lx-set-secondary" data-lx-update>🔄 '+L('Verificar atualização','Check for updates','Verificar actualización')+'</button>'+
   '<button type="button" class="primary-btn" data-lx-update-now hidden>⬆️ '+L('Atualizar agora','Update now','Actualizar ahora')+'</button></div>'+
   '<p>'+L('No iPhone: Compartilhar → Adicionar à Tela de Início.','On iPhone: Share → Add to Home Screen.','En iPhone: Compartir → Añadir a pantalla de inicio.')+'</p>';
 }
 if(key==='help')return '<div data-lx-help-slot></div>';
 if(key==='support')return '<h3>'+L('Suporte / SAC','Support / Help desk','Soporte / SAC')+'</h3><div data-lx-support-slot></div>';
 return '<h3>'+L('Sobre a Lunexia','About Lunexia','Acerca de Lunexia')+'</h3>'+
  '<p><strong>Lunexia 🌙</strong> · '+L('Uma ideia, uma plataforma. Documentos, planilhas, apresentações, notas, tarefas, formulários, e-mail, banco de dados, design, vídeos e fotos, com a Lunia integrada.',
   'One idea, one platform. Documents, spreadsheets, presentations, notes, tasks, forms, email, database, design, videos and photos, with Lunia built in.',
   'Una idea, una plataforma. Documentos, hojas, presentaciones, notas, tareas, formularios, correo, base de datos, diseño, videos y fotos, con Lunia integrada.')+'</p>'+
  '<dl class="lx-set-kv"><dt>'+L('Versão','Version','Versión')+'</dt><dd data-lx-version-tap>Lunexia Web · v161</dd>'+
  '<dt>'+L('Criadora','Creator','Creadora')+'</dt><dd>Amanda Ashiley</dd>'+
  '<dt>'+L('Suporte','Support','Soporte')+'</dt><dd>lunexialunia@gmail.com</dd></dl>'+
  '<p>'+L('© 2026 Lunexia · Criadora: Amanda Ashiley · Todos os direitos reservados. Use somente o endereço oficial: lunexiaoficial.github.io/Lunexia-/','© 2026 Lunexia · Creator: Amanda Ashiley · All rights reserved. Use only the official address: lunexiaoficial.github.io/Lunexia-/','© 2026 Lunexia · Creadora: Amanda Ashiley · Todos los derechos reservados. Usa solo la dirección oficial: lunexiaoficial.github.io/Lunexia-/')+'</p>'+
  '<div data-lx-creator-slot hidden></div>'+'<div class="lx-set-actions"><button type="button" class="lx-set-secondary" data-lx-tour>'+L('Ver tour de boas-vindas','See welcome tour','Ver tour de bienvenida')+'</button>'+
  '<a class="lx-set-secondary" style="text-decoration:none" href="privacy.html" target="_blank" rel="noopener noreferrer">'+L('Privacidade','Privacy','Privacidad')+'</a>'+
  '<a class="lx-set-secondary" style="text-decoration:none" href="terms.html" target="_blank" rel="noopener noreferrer">'+L('Termos','Terms','Términos')+'</a></div>';
}
function bindPanel(panel,key){
 panel.querySelectorAll('[data-lx-pref]').forEach(function(input){
  input.addEventListener('change',function(){
   var p=prefs(),k=input.dataset.lxPref;
   p[k]=input.type==='checkbox'?input.checked:(k==='fontScale'?Number(input.value):input.value);
   savePrefs(p);
   var fv=panel.querySelector('[data-lx-font-value]');
   if(fv&&k==='fontScale')fv.textContent=input.value+'%';
   status(panel,L('Preferência salva neste aparelho.','Preference saved on this device.','Preferencia guardada en este aparato.'));
  });
  if(input.type==='range')input.addEventListener('input',function(){
   var fv=panel.querySelector('[data-lx-font-value]');if(fv)fv.textContent=input.value+'%';});
 });
 var reduce=panel.querySelector('[data-lx-reduce-motion]');
 if(reduce)reduce.addEventListener('change',function(){
  var p=prefs();p.animations=!reduce.checked;savePrefs(p);
  status(panel,L('Preferência salva neste aparelho.','Preference saved on this device.','Preferencia guardada en este aparato.'));});
 if(key==='help'){
  var helpSlot=panel.querySelector('[data-lx-help-slot]');
  if(helpSlot&&window.LunexiaHelp)window.LunexiaHelp.renderInto(helpSlot);
 }
 if(key==='lunia'){
  var slot=panel.querySelector('[data-lx-character-slot]');
  if(slot&&window.LunexiaCharacter)window.LunexiaCharacter.renderInto(slot,{});
 }
 var openAcc=panel.querySelector('[data-lx-open-account]');
 if(openAcc)openAcc.addEventListener('click',function(){
  var av=document.querySelector('#avatarInitial');if(av)av.click();});
 if(key==='language'){
  var host=panel.querySelector('[data-lx-settings-language]');
  if(host&&window.LunexiaLang&&window.LunexiaLang.mount){
   try{window.LunexiaLang.mount(host);}catch(e){}}
 }
 var perm=panel.querySelector('[data-lx-notify-permission]');
 if(perm)perm.addEventListener('click',function(){
  if(!('Notification' in window)){status(panel,L('Este navegador não suporta notificações.','This browser does not support notifications.','Este navegador no admite notificaciones.'));return;}
  Notification.requestPermission().then(function(result){
   status(panel,L('Permissão de notificações: ','Notification permission: ','Permiso de notificaciones: ')+result);
   render(key,true);});});
 var test=panel.querySelector('[data-lx-notify-test]');
 if(test)test.addEventListener('click',function(){
  var p=prefs();
  if(p.vibration&&navigator.vibrate)navigator.vibrate(80);
  if(p.sound){try{var ctx=new (window.AudioContext||window.webkitAudioContext)();
   var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;
   g.gain.setValueAtTime(.08,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.5);
   o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.5);}catch(e){}}
  if('Notification' in window&&Notification.permission==='granted'){
   new Notification('Lunexia 🌙',{body:L('Aviso de teste do suporte lunar.','Lunar support test alert.','Aviso de prueba del soporte lunar.')});
   status(panel,L('Aviso de teste enviado.','Test alert sent.','Aviso de prueba enviado.'));
  }else status(panel,L('Permita notificações para ver o aviso do sistema; vibração/som foram testados se ativados.',
   'Allow notifications to see the system alert; vibration/sound were tested if enabled.',
   'Permite notificaciones para ver el aviso del sistema; vibración/sonido se probaron si están activados.'));
 });
 var exp=panel.querySelector('[data-lx-export]');
 if(exp)exp.addEventListener('click',function(){
  var data={app:'Lunexia',backupFormat:2,version:'135',exportedAt:new Date().toISOString(),encrypted:'AES-256-GCM',items:{}};
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);
   /* Nunca exporta a chave do aparelho nem registros internos. */
   if(!k||k.indexOf('lunexia')!==0)continue;
   if(k==='lunexia.deviceKey.v1'||k.indexOf('lunexia.enc.v1.')===0||
      k==='lunexia.attempts.v1'||k==='lunexia.securityLog.v1'||k==='lunexia.errors.v1'||
      k.indexOf('lunexia.quarantine.')===0)continue;
   data.items[k]=window.LunexiaSecureStorage?window.LunexiaSecureStorage.raw(k):localStorage.getItem(k);}}catch(e){}
  download('lunexia-backup.json',JSON.stringify(data,null,2),'application/json');
  status(panel,L('Backup exportado. Guarde o arquivo com carinho.','Backup exported. Keep the file safe.','Copia exportada. Guarda el archivo con cariño.'));});
 var imp=panel.querySelector('[data-lx-import]');
 if(imp)imp.addEventListener('change',function(){
  var f=imp.files&&imp.files[0];if(!f)return;
  var invalid=function(){status(panel,L('Arquivo de backup inválido. Nada foi alterado.','Invalid backup file. Nothing was changed.','Archivo de copia inválido. Nada cambió.'));
   if(window.LunexiaSecurity)window.LunexiaSecurity.log('import_rejected');};
  if(f.size>10*1024*1024){invalid();return;}
  f.text().then(function(text){
   var data=JSON.parse(text);
   if(!data||data.app!=='Lunexia'||!data.items||typeof data.items!=='object'||Array.isArray(data.items))throw new Error('invalid');
   var keys=Object.keys(data.items);
   if(!keys.length||keys.length>200)throw new Error('invalid');
   var total=0;
   for(var i=0;i<keys.length;i++){
    var k=keys[i],v=data.items[k];
    if(typeof v!=='string')throw new Error('invalid');
    total+=v.length;if(total>12000000)throw new Error('invalid');
    if(window.LunexiaSecureStorage&&!window.LunexiaSecureStorage.validateImport(k,v))throw new Error('invalid');
    if(!window.LunexiaSecureStorage&&k.indexOf('lunexia.')!==0)throw new Error('invalid');
   }
   if(!confirm(L('Importar este backup e substituir os dados locais da Lunexia neste aparelho?','Import this backup and replace local Lunexia data on this device?','¿Importar esta copia y reemplazar los datos locales de Lunexia en este aparato?')))return;
   /* Foto do estado atual para voltar atrás se algo falhar no meio. */
   var snapshot={};
   keys.forEach(function(k){snapshot[k]=window.LunexiaSecureStorage?window.LunexiaSecureStorage.raw(k):localStorage.getItem(k);});
   try{
    keys.forEach(function(k){
     if(window.LunexiaSecureStorage)window.LunexiaSecureStorage.importRaw(k,data.items[k]);
     else localStorage.setItem(k,data.items[k]);});
   }catch(applyErr){
    keys.forEach(function(k){
     try{
      if(snapshot[k]==null)localStorage.removeItem(k);
      else if(window.LunexiaSecureStorage)window.LunexiaSecureStorage.importRaw(k,snapshot[k]);
      else localStorage.setItem(k,snapshot[k]);
     }catch(e){}});
    throw applyErr;
   }
   if(window.LunexiaSecurity)window.LunexiaSecurity.log('import_ok');
   status(panel,L('Backup importado. Recarregando…','Backup imported. Reloading…','Copia importada. Recargando…'));
   setTimeout(function(){location.reload();},700);
  }).catch(invalid);});
 var clear=panel.querySelector('[data-lx-clear-cache]');
 if(clear)clear.addEventListener('click',function(){
  var done=function(){status(panel,L('Cache do aplicativo limpo. Seus projetos locais não foram apagados.','App cache cleared. Your local projects were not deleted.','Caché limpiada. Tus proyectos locales no se borraron.'));};
  if(window.caches&&caches.keys){caches.keys().then(function(keys){
   return Promise.all(keys.map(function(k){return caches.delete(k);}));}).then(done).catch(done);}
  else done();});
 var reset=panel.querySelector('[data-lx-reset-prefs]');
 if(reset)reset.addEventListener('click',function(){
  try{localStorage.removeItem(prefKey());}catch(e){}
  applyPrefs(DEFAULTS);render(key,true);
  var fresh=document.querySelector('[data-lx-settings-panel="'+key+'"]');
  if(fresh)status(fresh,L('Preferências restauradas.','Preferences reset.','Preferencias restauradas.'));});
 var update=panel.querySelector('[data-lx-update]'),updateNow=panel.querySelector('[data-lx-update-now]'),updateState=panel.querySelector('[data-lx-update-state]');
 function paintUpdate(st){
  if(!updateState||!st)return;
  var cur=Number(st.current)||Number(window.LUNEXIA_VERSION)||188,remote=Number(st.remote)||0;
  if(st.phase==='checking')updateState.innerHTML='⏳ '+L('Carregando… verificando atualização. Versão atual','Loading… checking for updates. Current version','Cargando… verificando actualización. Versión actual')+': <strong>v'+cur+'</strong>';
  else if(st.phase==='applying')updateState.innerHTML='⏳ '+L('Carregando versão nova','Loading new version','Cargando versión nueva')+' <strong>v'+remote+'</strong> · '+L('atual','current','actual')+' v'+cur+'…';
  else if(st.phase==='new'){updateState.innerHTML='⬆️ '+L('Carregou: nova versão','Loaded: new version','Cargó: nueva versión')+' <strong>v'+remote+'</strong> '+L('disponível. Versão atual','available. Current version','disponible. Versión actual')+': <strong>v'+cur+'</strong>';if(updateNow){updateNow.hidden=false;updateNow.dataset.version=String(remote);}}
  else if(st.phase==='latest'){updateState.innerHTML='✅ '+L('Carregou: você já está na última versão','Loaded: you are on the latest version','Cargó: ya estás en la última versión')+' <strong>v'+cur+'</strong>';if(updateNow)updateNow.hidden=true;}
  else if(st.phase==='loaded')updateState.innerHTML='✅ '+L('Carregou a versão','Loaded version','Cargó la versión')+' <strong>v'+cur+'</strong>';
  else if(st.phase==='error')updateState.innerHTML='⚠️ '+L('Não carregou a verificação. Versão atual','Could not load the check. Current version','No cargó la verificación. Versión actual')+': <strong>v'+cur+'</strong>. '+L('Tente de novo.','Try again.','Inténtalo de nuevo.');
  if(update)update.disabled=(st.phase==='checking'||st.phase==='applying');
  if(updateNow)updateNow.disabled=(st.phase==='applying');
 }
 if(updateState){
  if(window.LunexiaUpdates&&window.LunexiaUpdates.state)paintUpdate(window.LunexiaUpdates.state());
  window.addEventListener('lunexia:update-state',function(ev){if(document.body.contains(updateState))paintUpdate(ev.detail);});
 }
 if(update)update.addEventListener('click',function(){
  paintUpdate({phase:'checking',current:Number(window.LUNEXIA_VERSION)||188});
  if(window.LunexiaUpdates&&window.LunexiaUpdates.check)window.LunexiaUpdates.check(true).then(paintUpdate);
  else paintUpdate({phase:'error',current:Number(window.LUNEXIA_VERSION)||188});});
 if(updateNow)updateNow.addEventListener('click',function(){
  var v=Number(updateNow.dataset.version)||0;
  if(window.LunexiaUpdates&&window.LunexiaUpdates.apply)window.LunexiaUpdates.apply(v);});
 var creatorSlot=panel.querySelector('[data-lx-creator-slot]');
 var versionTap=panel.querySelector('[data-lx-version-tap]');
 if(creatorSlot&&versionTap&&window.LunexiaCreatorArea){
  /* Entrada escondida: 7 toques seguidos na versão revelam a área;
     bloquear esconde de novo. Cliente não vê entrada nem dica. */
  var taps=[];
  var reveal=function(){
   creatorSlot.hidden=false;
   window.LunexiaCreatorArea.renderInto(creatorSlot,{onLock:function(){
    creatorSlot.hidden=true;creatorSlot.innerHTML='';taps=[];}});
   creatorSlot.scrollIntoView({block:'nearest',behavior:'smooth'});
  };
  versionTap.style.cursor='default';
  versionTap.addEventListener('click',function(){
   var now=Date.now();
   taps=taps.filter(function(x){return now-x<3000;});
   taps.push(now);
   if(taps.length>=7){taps=[];reveal();}
  });
  window.__lxRevealCreator=reveal;
  if(!window.__lxCreatorShortcutBound){
   window.__lxCreatorShortcutBound=true;
   document.addEventListener('keydown',function(ev){
    var currentTap=document.querySelector('[data-lx-version-tap]');
    if(ev.ctrlKey&&ev.altKey&&String(ev.key||'').toLowerCase()==='l'&&currentTap&&document.body.contains(currentTap)&&window.__lxRevealCreator){
     ev.preventDefault();window.__lxRevealCreator();
    }
   });
  }
 }
 var tour=panel.querySelector('[data-lx-tour]');
 if(tour)tour.addEventListener('click',function(){
  if(window.lunexiaTour)window.lunexiaTour(true);
  else status(panel,L('Tour indisponível agora.','Tour unavailable right now.','Tour no disponible ahora.'));});
}
function moveExisting(hub){
 var profile=document.querySelector('#settings > .settings-box:not(.lx-support):not(.lx-settings-hub)');
 var accountSlot=hub.querySelector('[data-lx-account-slot]');
 if(profile&&accountSlot&&profile.parentElement!==accountSlot){
  var langField=profile.querySelector('[data-lx-settings-lang]');
  if(langField)langField.remove();
  accountSlot.appendChild(profile);
 }
 var support=document.querySelector('#lxSupport');
 var supportSlot=hub.querySelector('[data-lx-support-slot]');
 if(support&&supportSlot&&support.parentElement!==supportSlot)supportSlot.appendChild(support);
}
var activeKey='account';
/* Deep link da ajuda já nasce na seção certa, sem corrida com renders. */
/* abrir o site não restaura Configurações/Ajuda */
function render(keepKey,force){
 var settings=document.querySelector('#settings');if(!settings)return;
 var existing=document.querySelector('#lxSettingsHub');
 if(existing&&!force){moveExisting(existing);
  if(keepKey)select(keepKey,false);
  var helpSlot=existing.querySelector('[data-lx-help-slot]');
  if(helpSlot&&!helpSlot.firstChild&&window.LunexiaHelp)window.LunexiaHelp.renderInto(helpSlot);
  var slot=existing.querySelector('[data-lx-character-slot]');
  if(slot&&!slot.firstChild&&window.LunexiaCharacter)window.LunexiaCharacter.renderInto(slot,{});
  return;}
 if(keepKey)activeKey=keepKey;
 var old=document.querySelector('#lxSettingsHub');
 /* preserva perfil/suporte antes de remontar */
 var profile=document.querySelector('#settings .settings-box:not(.lx-support):not(.lx-settings-hub)');
 var support=document.querySelector('#lxSupport');
 if(profile&&old&&old.contains(profile))settings.appendChild(profile);
 if(support&&old&&old.contains(support))settings.appendChild(support);
 if(old)old.remove();
 var hub=document.createElement('div');
 hub.id='lxSettingsHub';hub.className='settings-box card lx-settings-hub';
 hub.innerHTML='<div class="lx-settings-hero"><span class="lx-settings-orb" aria-hidden="true">🌙</span><div>'+
  '<h2>'+L('Configurações','Settings','Configuración')+'</h2><p>'+
  L('Conta, idioma, aparência, acessibilidade, privacidade e suporte — tudo com a identidade da Lunexia.',
    'Account, language, appearance, accessibility, privacy and support — all with Lunexia’s identity.',
    'Cuenta, idioma, apariencia, accesibilidad, privacidad y soporte, todo con la identidad de Lunexia.')+'</p></div></div>'+
  '<input class="lx-settings-search" type="search" data-lx-settings-search placeholder="'+
   L('Buscar nas configurações…','Search settings…','Buscar en configuración…')+'" aria-label="'+
   L('Buscar nas configurações','Search settings','Buscar en configuración')+'">'+
  '<div class="lx-settings-layout"><nav class="lx-settings-nav" role="tablist" aria-label="'+
   L('Seções de configurações','Settings sections','Secciones de configuración')+'">'+navHTML()+
  '</nav><div class="lx-settings-panels">'+
  '<button type="button" class="lx-settings-back" data-lx-settings-back>‹ '+
   L('Configurações','Settings','Configuración')+'</button>'+
   sections().map(function(s){return '<section class="lx-settings-panel" id="lx-panel-'+s.key+
    '" role="tabpanel" data-lx-settings-panel="'+s.key+'"'+(s.key===activeKey?'':' hidden')+'>'+
    panelHTML(s.key)+'</section>';}).join('')+
  '</div></div>';
 settings.insertBefore(hub,settings.firstChild);
 /* Configurações: só funções de configuração ao clicar —
    caixas duplicadas de perfil/suporte fora da tela. */
 settings.querySelectorAll(':scope > .settings-box:not(.lx-settings-hub)').forEach(function(b){b.hidden=true;b.style.display='none';});
 moveExisting(hub);
 hub.querySelectorAll('[data-lx-settings-panel]').forEach(function(panel){
  bindPanel(panel,panel.dataset.lxSettingsPanel);});
 hub.querySelectorAll('[data-lx-settings-tab]').forEach(function(tab){
  tab.addEventListener('click',function(){select(tab.dataset.lxSettingsTab,true);});});
 var back=hub.querySelector('[data-lx-settings-back]');
 if(back)back.addEventListener('click',function(){setMode('list');
  hub.scrollIntoView&&hub.scrollIntoView({block:'start',behavior:'instant'});});
 hub.querySelectorAll('[data-lx-switch-account]').forEach(function(btn){
  btn.addEventListener('click',function(){
   if(window.LunexiaAuth&&window.LunexiaAuth.switchAccount)window.LunexiaAuth.switchAccount();});});
 hub.querySelectorAll('[data-lx-logout]').forEach(function(btn){
  btn.addEventListener('click',function(){
   if(window.LunexiaAuth&&window.LunexiaAuth.signOut)window.LunexiaAuth.signOut();});});
 if(activeKey==='help')hub.dataset.lxMode='detail';
 var search=hub.querySelector('[data-lx-settings-search]');
 search.addEventListener('input',function(){
  var q=search.value.trim().toLowerCase();
  hub.querySelectorAll('[data-lx-settings-tab]').forEach(function(tab){
   var panel=hub.querySelector('[data-lx-settings-panel="'+tab.dataset.lxSettingsTab+'"]');
   var hit=!q||tab.textContent.toLowerCase().includes(q)||
    (panel&&panel.textContent.toLowerCase().includes(q));
   tab.hidden=!hit;
  });
 });
 applyPrefs();
}
function setMode(mode){
 var hub=document.querySelector('#lxSettingsHub');
 if(hub)hub.dataset.lxMode=mode;}
function select(key,focus){
 activeKey=key;
 if(focus)setMode('detail');
 document.querySelectorAll('[data-lx-settings-tab]').forEach(function(tab){
  var on=tab.dataset.lxSettingsTab===key;
  tab.setAttribute('aria-selected',String(on));
  if(on){var nav=tab.parentElement;
   if(nav&&nav.scrollWidth>nav.clientWidth)try{nav.scrollTo({left:tab.offsetLeft-(nav.clientWidth-tab.offsetWidth)/2,behavior:'instant'});}catch(e){}}});
 document.querySelectorAll('[data-lx-settings-panel]').forEach(function(panel){
  panel.hidden=panel.dataset.lxSettingsPanel!==key;});
 if(focus){var panel=document.querySelector('[data-lx-settings-panel="'+key+'"]');
  if(panel)panel.scrollIntoView&&panel.scrollIntoView({block:'nearest',behavior:'instant'});}
}
function open(key){
 if(typeof window.showView==='function')window.showView('settings');
 render(key||activeKey);
 setMode(key?'detail':'list');
 var hub=document.querySelector('#lxSettingsHub');
 if(hub)hub.scrollIntoView&&hub.scrollIntoView({block:'start',behavior:'instant'});
}
function reminderBanner(){
 try{var p=prefs();if(!p.reminders)return;
  if(sessionStorage.getItem('lunexia.reminder.shown'))return;
  var n=0;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';
   if(/project|draft|task|nota/i.test(k))n++;}
  if(!n||!document.body)return;sessionStorage.setItem('lunexia.reminder.shown','1');
  var d=document.createElement('div');d.id='lxReminderBanner';d.setAttribute('role','status');
  d.style.cssText='position:fixed;left:12px;right:12px;top:12px;z-index:99998;background:#171233;color:#fff;border:1px solid #f5c451;border-radius:14px;padding:11px 14px;font:14px system-ui;box-shadow:0 8px 30px rgba(0,0,0,.35)';
  d.innerHTML='🌙 '+L('Você tem projetos e rascunhos esperando por você neste aparelho.','You have projects and drafts waiting on this device.','Tienes proyectos y borradores esperándote en este aparato.')+' <button type="button" aria-label="Fechar" style="float:right;background:transparent;color:#fff;border:0;font-size:16px;cursor:pointer">✕</button>';
  d.querySelector('button').onclick=function(){d.remove()};document.body.appendChild(d);
  if(p.vibration&&navigator.vibrate)navigator.vibrate(60);
  setTimeout(function(){if(d.parentNode)d.remove()},9000);}catch(e){}}
function init(){
 applyPrefs();render();setTimeout(reminderBanner,1800);
 /* Lunar acompanha o claro/escuro do aparelho em tempo real. */
 try{
  var mq=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)');
  if(mq){var onScheme=function(){if(prefs().theme==='lunar')applyPrefs();};
   if(mq.addEventListener)mq.addEventListener('change',onScheme);
   else if(mq.addListener)mq.addListener(onScheme);}
 }catch(e){}
 [600,1600,3200].forEach(function(ms){setTimeout(function(){render(activeKey);},ms);});
 document.addEventListener('lunexia:langchange',function(){setTimeout(function(){render(activeKey,true);},80);});
 document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='langSelect')setTimeout(function(){render(activeKey,true);},120);});
 document.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('[data-view="settings"]'))
   setTimeout(function(){render(activeKey);setMode('list');},100);});
}
window.LunexiaSettings={render:render,open:open,select:select,setMode:setMode,prefs:prefs,applyPrefs:applyPrefs,resolveTheme:resolveTheme,systemDark:systemDark};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
