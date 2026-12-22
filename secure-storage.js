/* Lunexia v129 · LX129-AA-8M4Q2 · Criadora: Amanda Ashiley · Todos os direitos reservados. */
/* Lunexia — criptografia dos dados do usuário neste aparelho.
   AES-256-GCM autenticado (IV aleatório a cada gravação) para projetos,
   conta, empresas/funcionários, conversas, suporte e dados pessoais.
   A chave aleatória fica neste navegador/aparelho: protege os dados parados
   contra leitura casual/cópia sem a chave, mas não substitui senha do
   aparelho nem protege contra alguém usando o navegador já desbloqueado.
   Idioma, tema de abertura e flags de interface sem dados pessoais ficam
   legíveis para o app abrir rápido. */
(function(){
'use strict';
if(window.LunexiaSecureStorage)return;
var RAW=window.localStorage;
if(!RAW)return;
var rawGet=RAW.getItem.bind(RAW),rawSet=RAW.setItem.bind(RAW),
    rawRemove=RAW.removeItem.bind(RAW),rawKey=RAW.key.bind(RAW),rawClear=RAW.clear.bind(RAW);
var PREFIX='lunexia.enc.v1.',KEY_NAME='lunexia.deviceKey.v1',MAGIC='LXENC1.';
var cache=new Map(),physical=new Map(),errors=[],pending=new Map(),flushTimer=null;

/* ---------- utilidades de bytes/base64 ---------- */
function utf8(s){return new TextEncoder().encode(String(s));}
function fromUtf8(b){return new TextDecoder().decode(b);}
function b64(bytes){var s='';for(var i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(s);}
function unb64(s){var bin=atob(s),b=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return b;}
function b64url(bytes){return b64(bytes).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function concat(a,b){var out=new Uint8Array(a.length+b.length);out.set(a);out.set(b,a.length);return out;}
function randomBytes(n){var b=new Uint8Array(n);crypto.getRandomValues(b);return b;}

/* ---------- AES-256 (só cifrar bloco; GCM usa CTR) ---------- */
var SBOX=new Uint8Array([99,124,119,123,242,107,111,197,48,1,103,43,254,215,171,118,202,130,201,125,250,89,71,240,173,212,162,175,156,164,114,192,183,253,147,38,54,63,247,204,52,165,229,241,113,216,49,21,4,199,35,195,24,150,5,154,7,18,128,226,235,39,178,117,9,131,44,26,27,110,90,160,82,59,214,179,41,227,47,132,83,209,0,237,32,252,177,91,106,203,190,57,74,76,88,207,208,239,170,251,67,77,51,133,69,249,2,127,80,60,159,168,81,163,64,143,146,157,56,245,188,182,218,33,16,255,243,210,205,12,19,236,95,151,68,23,196,167,126,61,100,93,25,115,96,129,79,220,34,42,144,136,70,238,184,20,222,94,11,219,224,50,58,10,73,6,36,92,194,211,172,98,145,149,228,121,231,200,55,109,141,213,78,169,108,86,244,234,101,122,174,8,186,120,37,46,28,166,180,198,232,221,116,31,75,189,139,138,112,62,181,102,72,3,246,14,97,53,87,185,134,193,29,158,225,248,152,17,105,217,142,148,155,30,135,233,206,85,40,223,140,161,137,13,191,230,66,104,65,153,45,15,176,84,187,22]);
function xtime(a){return ((a<<1)^(a&128?27:0))&255;}
function gmul(a,b){var r=0;while(b){if(b&1)r^=a;a=xtime(a);b>>=1;}return r;}
var RCON=[1,2,4,8,16,32,64];
var TE0=new Uint32Array(256),TE1=new Uint32Array(256),TE2=new Uint32Array(256),TE3=new Uint32Array(256);
for(var ti=0;ti<256;ti++){var sv=SBOX[ti],s2=gmul(sv,2),s3=gmul(sv,3);
 TE0[ti]=((s2<<24)|(sv<<16)|(sv<<8)|s3)>>>0;
 TE1[ti]=((s3<<24)|(s2<<16)|(sv<<8)|sv)>>>0;
 TE2[ti]=((sv<<24)|(s3<<16)|(s2<<8)|sv)>>>0;
 TE3[ti]=((sv<<24)|(sv<<16)|(s3<<8)|s2)>>>0;}
function expandKey(key){
 var w=new Uint32Array(60),i;
 for(i=0;i<8;i++)w[i]=((key[i*4]<<24)|(key[i*4+1]<<16)|(key[i*4+2]<<8)|key[i*4+3])>>>0;
 for(i=8;i<60;i++){
  var t=w[i-1];
  if(i%8===0)t=(((SBOX[(t>>16)&255]^RCON[i/8-1])<<24)|(SBOX[(t>>8)&255]<<16)|(SBOX[t&255]<<8)|SBOX[(t>>>24)&255])>>>0;
  else if(i%8===4)t=((SBOX[(t>>>24)&255]<<24)|(SBOX[(t>>16)&255]<<16)|(SBOX[(t>>8)&255]<<8)|SBOX[t&255])>>>0;
  w[i]=(w[i-8]^t)>>>0;
 }
 return w;
}
function encryptBlock(w,input){
 var s0=(((input[0]<<24)|(input[1]<<16)|(input[2]<<8)|input[3])^w[0])>>>0;
 var s1=(((input[4]<<24)|(input[5]<<16)|(input[6]<<8)|input[7])^w[1])>>>0;
 var s2=(((input[8]<<24)|(input[9]<<16)|(input[10]<<8)|input[11])^w[2])>>>0;
 var s3=(((input[12]<<24)|(input[13]<<16)|(input[14]<<8)|input[15])^w[3])>>>0;
 for(var round=1;round<14;round++){
  var k=round*4;
  var t0=(TE0[(s0>>>24)&255]^TE1[(s1>>16)&255]^TE2[(s2>>8)&255]^TE3[s3&255]^w[k])>>>0;
  var t1=(TE0[(s1>>>24)&255]^TE1[(s2>>16)&255]^TE2[(s3>>8)&255]^TE3[s0&255]^w[k+1])>>>0;
  var t2=(TE0[(s2>>>24)&255]^TE1[(s3>>16)&255]^TE2[(s0>>8)&255]^TE3[s1&255]^w[k+2])>>>0;
  var t3=(TE0[(s3>>>24)&255]^TE1[(s0>>16)&255]^TE2[(s1>>8)&255]^TE3[s2&255]^w[k+3])>>>0;
  s0=t0;s1=t1;s2=t2;s3=t3;
 }
 var out=new Uint8Array(16);
 var f0=(((SBOX[(s0>>>24)&255]<<24)|(SBOX[(s1>>16)&255]<<16)|(SBOX[(s2>>8)&255]<<8)|SBOX[s3&255])^w[56])>>>0;
 var f1=(((SBOX[(s1>>>24)&255]<<24)|(SBOX[(s2>>16)&255]<<16)|(SBOX[(s3>>8)&255]<<8)|SBOX[s0&255])^w[57])>>>0;
 var f2=(((SBOX[(s2>>>24)&255]<<24)|(SBOX[(s3>>16)&255]<<16)|(SBOX[(s0>>8)&255]<<8)|SBOX[s1&255])^w[58])>>>0;
 var f3=(((SBOX[(s3>>>24)&255]<<24)|(SBOX[(s0>>16)&255]<<16)|(SBOX[(s1>>8)&255]<<8)|SBOX[s2&255])^w[59])>>>0;
 [f0,f1,f2,f3].forEach(function(v,c){out[c*4]=(v>>>24)&255;out[c*4+1]=(v>>16)&255;out[c*4+2]=(v>>8)&255;out[c*4+3]=v&255;});
 return out;
}

/* ---------- AES-GCM ---------- */
function blockToBigInt(b){var n=0n;for(var i=0;i<16;i++)n=(n<<8n)|BigInt(b[i]);return n;}
function bigIntToBlock(n){var b=new Uint8Array(16);for(var i=15;i>=0;i--){b[i]=Number(n&255n);n>>=8n;}return b;}
function ghashMultiply(x,y){
 var z=0n,v=y,R=0xe1000000000000000000000000000000n;
 for(var i=0;i<128;i++){
  if((x>>BigInt(127-i))&1n)z^=v;
  v=(v&1n)?((v>>1n)^R):(v>>1n);
 }
 return z;
}
var ghashCacheH=null,ghashTables=null;
function ghashTable(H){
 if(ghashCacheH===H&&ghashTables)return ghashTables;
 var basis=[],v=H,R=0xe1000000000000000000000000000000n,i,j;
 for(i=0;i<128;i++){basis.push(v);v=(v&1n)?((v>>1n)^R):(v>>1n);}
 ghashTables=[];
 for(i=0;i<16;i++){
  var table=new Array(256);table[0]=0n;
  for(j=1;j<256;j++){
   var low=j&-j,bit=31-Math.clz32(low);
   table[j]=table[j^low]^basis[i*8+(7-bit)];
  }
  ghashTables.push(table);
 }
 ghashCacheH=H;return ghashTables;
}
function ghash(H,aad,cipher){
 var tables=ghashTable(H),y=0n;
 function multiplyBlock(block){
  var x=y^blockToBigInt(block),bytes=bigIntToBlock(x),z=0n;
  for(var i=0;i<16;i++)z^=tables[i][bytes[i]];
  y=z;
 }
 function absorb(data){
  for(var off=0;off<data.length;off+=16){
   var block=new Uint8Array(16);block.set(data.subarray(off,Math.min(off+16,data.length)));
   multiplyBlock(block);
  }
 }
 absorb(aad);absorb(cipher);
 var lens=new Uint8Array(16),view=new DataView(lens.buffer);
 view.setUint32(4,aad.length*8);view.setUint32(12,cipher.length*8);
 multiplyBlock(lens);
 return y;
}
function ctrCrypt(w,j0,data){
 var out=new Uint8Array(data.length),counter=new Uint8Array(j0);
 for(var off=0;off<data.length;off+=16){
  var n=((counter[12]<<24)|(counter[13]<<16)|(counter[14]<<8)|counter[15])>>>0;
  n=(n+1)>>>0;
  counter[12]=(n>>>24)&255;counter[13]=(n>>>16)&255;counter[14]=(n>>>8)&255;counter[15]=n&255;
  var stream=encryptBlock(w,counter),take=Math.min(16,data.length-off);
  for(var i=0;i<take;i++)out[off+i]=data[off+i]^stream[i];
 }
 return out;
}
function aesGcmEncrypt(w,iv,plain,aad){
 var H=blockToBigInt(encryptBlock(w,new Uint8Array(16)));
 var j0=new Uint8Array(16);j0.set(iv);j0[15]=1;
 var cipher=ctrCrypt(w,j0,plain);
 var s=ghash(H,aad,cipher),mask=encryptBlock(w,j0),tag=new Uint8Array(16),sb=bigIntToBlock(s);
 for(var i=0;i<16;i++)tag[i]=sb[i]^mask[i];
 return concat(cipher,tag);
}
function aesGcmDecrypt(w,iv,cipherAndTag,aad){
 if(cipherAndTag.length<16)throw new Error('envelope curto');
 var cipher=cipherAndTag.subarray(0,cipherAndTag.length-16),tag=cipherAndTag.subarray(cipherAndTag.length-16);
 var H=blockToBigInt(encryptBlock(w,new Uint8Array(16)));
 var j0=new Uint8Array(16);j0.set(iv);j0[15]=1;
 var sb=bigIntToBlock(ghash(H,aad,cipher)),mask=encryptBlock(w,j0),diff=0;
 for(var i=0;i<16;i++)diff|=sb[i]^mask[i]^tag[i];
 if(diff!==0)throw new Error('autenticação falhou');
 return ctrCrypt(w,j0,cipher);
}

/* ---------- chave do aparelho e nomes opacos ---------- */
var deviceKey=null,expanded=null;
try{
 var savedKey=rawGet(KEY_NAME);
 if(savedKey){deviceKey=unb64(savedKey);if(deviceKey.length!==32)deviceKey=null;}
 if(!deviceKey){deviceKey=randomBytes(32);rawSet(KEY_NAME,b64(deviceKey));}
 expanded=expandKey(deviceKey);
}catch(e){errors.push('chave do aparelho indisponível');}
var AAD=utf8('LunexiaSecureStorage.v1');
function physicalName(logical){
 if(!expanded)return PREFIX+b64url(utf8(logical));
 var H=blockToBigInt(encryptBlock(expanded,new Uint8Array(16)));
 var digest=bigIntToBlock(ghash(H,AAD,utf8(logical)));
 return PREFIX+b64url(digest);
}
function encryptValue(logical,value){
 if(!expanded)throw new Error('criptografia indisponível neste navegador');
 var iv=randomBytes(12);
 var plain=utf8(JSON.stringify({k:logical,v:String(value)}));
 return MAGIC+b64(iv)+'.'+b64(aesGcmEncrypt(expanded,iv,plain,AAD));
}
function decryptEnvelope(envelope){
 var parts=String(envelope).split('.');
 if(parts.length!==3||parts[0]+'.'!==MAGIC)throw new Error('formato inválido');
 var plain=aesGcmDecrypt(expanded,unb64(parts[1]),unb64(parts[2]),AAD);
 var data=JSON.parse(fromUtf8(plain));
 if(!data||typeof data.k!=='string'||typeof data.v!=='string')throw new Error('conteúdo inválido');
 return data;
}
function isSensitive(key){
 key=String(key);
 if(key==='userName')return true;
 if(key.indexOf('lunexia.')!==0)return false;
 if(key===KEY_NAME||key.indexOf(PREFIX)===0)return false;
 if(key==='lunexia.lang'||key.indexOf('lunexia.lang.')===0)return false;
 if(key==='lunexia.tourDone'||key==='lunexia.xlRibbon'||key==='lunexia.xlStatus')return false;
 if(key.indexOf('lunexia.home.collapsed.')===0)return false;
 return true;
}
function writeEncrypted(logical,value){
 var name=physicalName(logical);
 rawSet(name,encryptValue(logical,value));
 var old=physical.get(logical);
 if(old&&old!==name){try{rawRemove(old);}catch(e){}}
 physical.set(logical,name);
 try{rawRemove(logical);}catch(e){}
}
function flushPending(){
 if(flushTimer){clearTimeout(flushTimer);flushTimer=null;}
 var items=Array.from(pending.entries());pending.clear();
 items.forEach(function(item){try{writeEncrypted(item[0],item[1]);}catch(e){errors.push('gravação cifrada falhou');}});
}
function storeEncrypted(logical,value,immediate){
 value=String(value);cache.set(logical,value);
 if(!immediate&&value.length>65536){
  pending.set(logical,value);
  if(flushTimer)clearTimeout(flushTimer);
  flushTimer=setTimeout(flushPending,250);
  return;
 }
 pending.delete(logical);writeEncrypted(logical,value);
}
window.addEventListener('pagehide',flushPending);
window.addEventListener('beforeunload',flushPending);
if(window.document)document.addEventListener('visibilitychange',function(){if(document.hidden)flushPending();});

/* Migração: lê envelopes e dados antigos em texto, cifra e apaga o texto. */
(function migrate(){
 if(!expanded)return;
 var names=[];for(var i=0;rawKey(i)!=null;i++){var k=rawKey(i);if(k)names.push(k);}
 names.forEach(function(name){
  if(name.indexOf(PREFIX)!==0)return;
  try{
   var data=decryptEnvelope(rawGet(name));
   cache.set(data.k,data.v);physical.set(data.k,name);
   var expected=physicalName(data.k);
   if(expected!==name)storeEncrypted(data.k,data.v,true);
  }catch(e){errors.push('registro cifrado não pôde ser aberto');}
 });
 names.forEach(function(name){
  if(!isSensitive(name))return;
  var value=rawGet(name);if(value==null)return;
  if(!cache.has(name))cache.set(name,value);
  try{storeEncrypted(name,cache.get(name),true);}
  catch(e){errors.push('migração não concluída');}
 });
})();


/* ---------- migração versionada dos dados locais (v129) ----------
   Roda uma vez, preserva projetos/contas e nunca apaga o original:
   registro ilegível fica intacto e ganha cópia de quarentena; se algo
   falhar, a versão não avança e a migração tenta de novo na próxima
   abertura (todas as etapas são idempotentes). */
var DATA_VERSION = 2, VERSION_KEY = 'lunexia.dataVersion.v1';
var migrationStatus = { from: null, to: DATA_VERSION, ok: true, failures: 0 };
function migStr(v, max) { return typeof v === 'string' ? v.slice(0, max || 500) : ''; }
function migJson(key, failures) {
  if (!cache.has(key)) return undefined;
  try { return JSON.parse(cache.get(key)); }
  catch (e) {
    failures.count++;
    try {
      var qk = 'lunexia.quarantine.' + key.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 80) + '.' + Date.now();
      if (!cache.has(qk)) storeEncrypted(qk, cache.get(key), true);
    } catch (_e) {}
    return undefined;
  }
}
function migWrite(key, value, before) {
  var after = JSON.stringify(value);
  if (after !== before) storeEncrypted(key, after, true);
}
(function migrateData() {
  if (!expanded) { migrationStatus.ok = false; return; }
  var current = 1;
  try { current = Number(cache.get(VERSION_KEY)) || 1; } catch (e) {}
  migrationStatus.from = current;
  if (current >= DATA_VERSION) return;
  var failures = { count: 0 };
  try {
    /* Conta: forma dos usuários e expiração da sessão antiga. */
    var authBefore = cache.get('lunexia.auth.v1');
    var auth = migJson('lunexia.auth.v1', failures);
    if (auth && Array.isArray(auth.users)) {
      auth.users = auth.users.filter(function (u) { return u && typeof u === 'object' && typeof u.id === 'string'; })
        .slice(0, 50).map(function (u) {
          u.name = migStr(u.name, 120); u.email = migStr(u.email, 254);
          u.phone = migStr(u.phone, 24); u.recoveryEmail = migStr(u.recoveryEmail, 254);
          u.recoveryPhone = migStr(u.recoveryPhone, 24);
          if (u.picture && !/^https:\/\//.test(String(u.picture))) u.picture = '';
          return u;
        });
      if (auth.session && typeof auth.session === 'object') {
        var at = Number(auth.session.at) || Date.now();
        if (!auth.session.expiresAt) auth.session.expiresAt = at + 30 * 24 * 60 * 60 * 1000;
        if (!auth.session.lastActivity) auth.session.lastActivity = at;
        if (!auth.session.guest && !auth.users.some(function (u) { return u.id === auth.session.userId; })) {
          auth.session = null;
        }
      } else auth.session = null;
      migWrite('lunexia.auth.v1', auth, authBefore);
    }
    /* Projetos de cada conta/visitante: só tipos e limites, conteúdo fica. */
    Array.from(cache.keys()).forEach(function (key) {
      if (key !== 'lunexia.v2' && key.indexOf('lunexia.v2.u.') !== 0) return;
      var before = cache.get(key), state = migJson(key, failures);
      if (!state || !Array.isArray(state.projects)) return;
      state.projects = state.projects.filter(function (pr) { return pr && typeof pr === 'object'; })
        .map(function (pr) {
          pr.id = migStr(pr.id, 80) || ('p' + Math.random().toString(36).slice(2, 10));
          pr.title = migStr(pr.title, 300);
          pr.type = migStr(pr.type, 30) || 'doc';
          if (typeof pr.docHtml !== 'string') pr.docHtml = '';
          if (!Array.isArray(pr.slides)) pr.slides = [];
          pr.slides = pr.slides.filter(function (s) { return typeof s === 'string'; }).slice(0, 500);
          pr.slideIndex = Math.max(0, Math.min(Number(pr.slideIndex) || 0, Math.max(0, pr.slides.length - 1)));
          return pr;
        });
      if (!state.settings || typeof state.settings !== 'object') state.settings = {};
      ['displayName', 'workspaceName', 'bio', 'email'].forEach(function (f) {
        state.settings[f] = migStr(state.settings[f], f === 'bio' ? 500 : 160);
      });
      migWrite(key, state, before);
    });
    /* Empresas: limites e e-mails únicos. */
    var bizBefore = cache.get('lunexia.business.v1');
    var biz = migJson('lunexia.business.v1', failures);
    if (biz && typeof biz === 'object') {
      biz.company = migStr(biz.company, 120); biz.codename = migStr(biz.codename, 60);
      var seenMail = {};
      biz.employees = (Array.isArray(biz.employees) ? biz.employees : []).slice(0, 2000)
        .filter(function (e) { return e && typeof e === 'object'; }).map(function (e) {
          e.id = migStr(e.id, 80); e.name = migStr(e.name, 120);
          e.role = migStr(e.role, 80); e.dept = migStr(e.dept, 80);
          e.email = migStr(e.email, 254).toLowerCase();
          if (e.email && seenMail[e.email]) e.email = '';
          if (e.email) seenMail[e.email] = 1;
          return e;
        });
      migWrite('lunexia.business.v1', biz, bizBefore);
    }
    /* Notificações, conversas e suporte: forma e limites. */
    var notifBefore = cache.get('lunexia.notifications.v1');
    var notifs = migJson('lunexia.notifications.v1', failures);
    if (Array.isArray(notifs)) {
      var types = { chat: 1, creation: 1, version: 1, support: 1, lunexia: 1 };
      notifs = notifs.filter(function (n) { return n && typeof n === 'object'; }).slice(0, 60)
        .map(function (n) {
          n.type = types[n.type] ? n.type : 'lunexia';
          n.title = migStr(n.title, 120); n.body = migStr(n.body, 240);
          n.at = Number(n.at) || Date.now(); n.read = !!n.read;
          return n;
        });
      migWrite('lunexia.notifications.v1', notifs, notifBefore);
    }
    var convBefore = cache.get('lunexia.lunia.conversations.v1');
    var convs = migJson('lunexia.lunia.conversations.v1', failures);
    if (Array.isArray(convs)) {
      convs = convs.filter(function (c) { return c && typeof c === 'object'; }).slice(0, 30)
        .map(function (c) {
          c.id = migStr(c.id, 80); c.title = migStr(c.title, 120);
          c.msgs = (Array.isArray(c.msgs) ? c.msgs : []).slice(0, 200).map(function (m) {
            return { who: m && m.who === 'user' ? 'user' : 'lunia', text: migStr(m && m.text, 20000) };
          });
          return c;
        });
      migWrite('lunexia.lunia.conversations.v1', convs, convBefore);
    }
    Array.from(cache.keys()).forEach(function (key) {
      if (key.indexOf('lunexia.support.tickets.') !== 0) return;
      var before = cache.get(key), tickets = migJson(key, failures);
      if (!Array.isArray(tickets)) return;
      tickets = tickets.filter(function (x) { return x && typeof x === 'object'; }).slice(0, 50)
        .map(function (x) {
          x.protocol = migStr(x.protocol, 40).replace(/[^A-Za-z0-9-]/g, '');
          x.subject = migStr(x.subject, 120); x.message = migStr(x.message, 4000);
          x.name = migStr(x.name, 120); x.email = migStr(x.email, 254);
          if (x.attachment && !/^data:image\/(png|jpe?g|webp|gif|bmp);base64,/.test(String(x.attachment.dataUrl || ''))) {
            x.attachment = null;
          }
          return x;
        });
      migWrite(key, tickets, before);
    });
  } catch (e) { failures.count++; }
  migrationStatus.failures = failures.count;
  if (failures.count) {
    migrationStatus.ok = false;
    errors.push('migração de dados aguardando nova tentativa');
    if (window.LunexiaSecurity) window.LunexiaSecurity.log('migration_failed');
    return;
  }
  try {
    storeEncrypted(VERSION_KEY, String(DATA_VERSION), true);
    if (window.LunexiaSecurity) window.LunexiaSecurity.log('migration_ok');
  } catch (e) { migrationStatus.ok = false; }
})();

function virtualKeys(){
 var keys=[],seen=new Set();
 for(var i=0;rawKey(i)!=null;i++){
  var k=rawKey(i);
  if(!k||k===KEY_NAME||k.indexOf(PREFIX)===0||isSensitive(k))continue;
  if(!seen.has(k)){seen.add(k);keys.push(k);}
 }
 cache.forEach(function(_,k){if(!seen.has(k)){seen.add(k);keys.push(k);}});
 return keys;
}
var api={
 getItem:function(key){
  key=String(key);
  if(!isSensitive(key))return rawGet(key);
  if(cache.has(key))return cache.get(key);
  var legacy=rawGet(key);
  if(legacy!=null){try{storeEncrypted(key,legacy);}catch(e){}return legacy;}
  return null;
 },
 setItem:function(key,value){
  key=String(key);value=String(value);
  if(!isSensitive(key)){rawSet(key,value);return;}
  storeEncrypted(key,value);
 },
 removeItem:function(key){
  key=String(key);
  if(!isSensitive(key)){rawRemove(key);return;}
  cache.delete(key);pending.delete(key);
  var name=physical.get(key)||physicalName(key);physical.delete(key);
  rawRemove(name);rawRemove(key);
 },
 clear:function(){cache.clear();physical.clear();rawClear();
  try{rawSet(KEY_NAME,b64(deviceKey));}catch(e){}},
 key:function(index){var keys=virtualKeys();return index>=0&&index<keys.length?keys[index]:null;},
 get length(){return virtualKeys().length;}
};
try{
 var proto=Object.getPrototypeOf(RAW);
 var lengthDesc=Object.getOwnPropertyDescriptor(proto,'length');
 function onlyLocal(fn,fallback){return function(){if(this!==RAW)return fallback.apply(this,arguments);return fn.apply(null,arguments);};}
 Object.defineProperty(proto,'getItem',{value:onlyLocal(api.getItem,rawGet),configurable:true,writable:true});
 Object.defineProperty(proto,'setItem',{value:onlyLocal(api.setItem,rawSet),configurable:true,writable:true});
 Object.defineProperty(proto,'removeItem',{value:onlyLocal(api.removeItem,rawRemove),configurable:true,writable:true});
 Object.defineProperty(proto,'clear',{value:onlyLocal(api.clear,rawClear),configurable:true,writable:true});
 Object.defineProperty(proto,'key',{value:onlyLocal(api.key,rawKey),configurable:true,writable:true});
 if(lengthDesc&&lengthDesc.get)Object.defineProperty(proto,'length',{get:function(){return this===RAW?virtualKeys().length:lengthDesc.get.call(this);},configurable:true});
}catch(e){errors.push('armazenamento não pôde ser protegido');}
/* Outra aba gravou: atualiza a memória com o envelope novo. */
window.addEventListener('storage',function(e){
 if(!e.key||e.key.indexOf(PREFIX)!==0)return;
 if(e.newValue==null){
  physical.forEach(function(name,logical){if(name===e.key){physical.delete(logical);cache.delete(logical);}});
  return;
 }
 try{var data=decryptEnvelope(e.newValue);pending.delete(data.k);cache.set(data.k,data.v);physical.set(data.k,e.key);}catch(_e){}
});
window.LunexiaSecureStorage={
 version:1,algorithm:'AES-256-GCM',errors:errors,
 isSensitive:isSensitive,
 flush:flushPending,
 raw:function(key){flushPending();key=String(key);return isSensitive(key)?rawGet(physical.get(key)||physicalName(key)):rawGet(key);},
 validateImport:function(key,value){
  key=String(key);value=String(value);
  if(key===KEY_NAME||key.indexOf(PREFIX)===0)return false;
  if(key!=='userName'&&!/^lunexia\.[A-Za-z0-9._-]{1,180}$/.test(key))return false;
  if(value.length>4000000)return false;
  if(isSensitive(key)&&value.indexOf(MAGIC)===0){
   try{return decryptEnvelope(value).k===key;}catch(e){return false;}
  }
  return true;
 },
 importRaw:function(key,value){
  key=String(key);value=String(value);
  if(!window.LunexiaSecureStorage.validateImport(key,value))throw new Error('backup inválido');
  if(isSensitive(key)&&value.indexOf(MAGIC)===0){
   var data=decryptEnvelope(value);
   if(data.k!==key)throw new Error('backup de outra chave');
   cache.set(key,data.v);physical.set(key,physicalName(key));
   rawSet(physical.get(key),value);rawRemove(key);return;
  }
  api.setItem(key,value);
 },
 status:function(){return{algorithm:'AES-256-GCM',protectedRecords:cache.size,dataVersion:DATA_VERSION,migration:migrationStatus,errors:errors.slice()};}
};
})();
