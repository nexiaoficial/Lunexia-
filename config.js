/* Lunexia — configuração pública do site.
   Login com Google: cole abaixo o Client ID criado gratuitamente no
   Google Cloud Console (APIs e serviços → Credenciais → ID do cliente OAuth,
   tipo "Aplicativo da Web"), autorizando a origem do site publicado
   (ex.: https://lunexiaoficial.github.io). Enquanto estiver vazio, o botão
   "Continuar com Google" avisa que falta configurar — sem simular login.
   O Client ID é público por natureza; nunca coloque aqui um "client secret". */
window.LUNEXIA_GOOGLE_CLIENT_ID = '315629399259-74odhmgekirrp13sicgisa019ni1glbk.apps.googleusercontent.com';

/* Contador de visitas (opcional, gratuito e sem dados pessoais).
   GoatCounter: crie a conta em https://www.goatcounter.com, escolha um
   código (ex.: "lunexia") e cole abaixo só o código. Depois, nas
   configurações do GoatCounter, ative "Allow adding visitor counts on
   your website" para o total aparecer no rodapé da Lunexia.
   Enquanto estiver vazio, o site mostra apenas as visitas "neste
   aparelho", sem fingir número global. */
/* Segurança v129: enquanto os contadores estiverem vazios, os endereços
   deles ficam fora da CSP (menor privilégio). Ao ativar um contador,
   é preciso liberar o endereço dele na CSP das páginas na mesma versão. */
window.LUNEXIA_GOATCOUNTER_CODE = "";
/* Alternativa: Plausible (plausible.io). Cole o domínio cadastrado;
   as estatísticas ficam no painel do Plausible. */
window.LUNEXIA_PLAUSIBLE_DOMAIN = "";

/* Nuvem Firebase (grátis/Spark) — configuração PÚBLICA do app Web.
   Cole aqui o objeto firebaseConfig do Console (apiKey, authDomain,
   projectId, storageBucket, messagingSenderId, appId). Não é senha:
   a proteção vem do login + regras do Firestore (firestore.rules).
   Enquanto estiver null, a nuvem fica desligada e tudo segue local. */
window.LUNEXIA_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAU9T6r1kmH9i0VL9jUioZOAkwa09Bh0m0',
  authDomain: 'lunexia-518311.firebaseapp.com',
  projectId: 'lunexia-518311',
  storageBucket: 'lunexia-518311.firebasestorage.app',
  messagingSenderId: '315629399259',
  appId: '1:315629399259:web:831e17665dc8b0e643b0fe'
};
/* Cota inicial por conta na nuvem gratuita (20 MB). */
window.LUNEXIA_CLOUD_QUOTA_BYTES = 20 * 1024 * 1024;
/* MFA TOTP (v185): codigo pronto; a liberacao final e no projeto
   Firebase (Authentication > Settings > upgrade Identity Platform +
   habilitar TOTP). Sem SMS/Blaze. */
window.LUNEXIA_MFA_TOTP = true;

window.LUNEXIA_VERSION = 188;
window.LUNEXIA_MIN_ANDROID_SHELL = '2.0';
