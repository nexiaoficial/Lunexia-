/* Lunexia — contador de visitas PRIVADO: só a criadora vê números/gráfico.
   Visitante e outras contas não veem nenhum número de visitas.
   - Sem backend e sem chave: conta visitas NESTE aparelho (localStorage),
     claramente rotulado, sem fingir número global.
   - Global (opcional, gratuito): GoatCounter — basta preencher
     window.LUNEXIA_GOATCOUNTER_CODE em config.js. O GoatCounter não usa
     cookies nem coleta dados pessoais; o total público vem de
     https://SEU-CODIGO.goatcounter.com/counter/TOTAL.json (ative
     "Allow adding visitor counts on your website" nas configurações).
   - Alternativa: Plausible — preencha window.LUNEXIA_PLAUSIBLE_DOMAIN;
     as estatísticas ficam no painel do Plausible (a API exige chave,
     que nunca deve ficar no site público).
   - Offline/PWA: qualquer falha de rede só esconde o total global;
     o contador local continua funcionando. */
(function () {
  'use strict';
  var KEY = 'lunexia.visits.v1';
  var SESSION_KEY = 'lunexia.visits.session';
  var CREATOR_EMAIL = 'lunexialunia@gmail.com';
  function currentEmail() {
    var u = window.LUNEXIA_USER;
    if (u && u.email) return String(u.email).trim().toLowerCase();
    try {
      var store = JSON.parse(localStorage.getItem('lunexia.auth.v1') || 'null');
      if (store && store.session && !store.session.guest && Array.isArray(store.users)) {
        var found = store.users.find(function (x) { return x.id === store.session.userId; });
        if (found && found.email) return String(found.email).trim().toLowerCase();
      }
    } catch (e) {}
    return '';
  }
  function isCreator() {
    /* Número só aparece com a área reservada desbloqueada neste aparelho;
       criar conta local com o e-mail da criadora não mostra estatística. */
    var unlocked = false;
    try { unlocked = sessionStorage.getItem('lunexia.creatorUnlocked.v1') === '1'; } catch (e) {}
    if (window.LunexiaCreatorArea && window.LunexiaCreatorArea.isUnlocked) {
      unlocked = unlocked && window.LunexiaCreatorArea.isUnlocked();
    }
    var expected = String(window.LUNEXIA_CREATOR_EMAIL || CREATOR_EMAIL).trim().toLowerCase();
    return unlocked && !!expected && currentEmail() === expected;
  }
  function L3(pt, en, es) {
    var l = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase();
    return l === 'en' ? en : (l === 'es' ? es : pt);
  }
  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && typeof s.visits === 'number') return s;
      }
    } catch (e) {}
    return { visits: 0, days: [], perDay: {}, firstAt: null };
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function record(now) {
    var s = read();
    var counted = false;
    try{for(var i=0;i<localStorage.length;i++){var pk=localStorage.key(i);
      if(pk&&pk.indexOf('lunexia.preferences.')===0){var pp=JSON.parse(localStorage.getItem(pk)||'{}');
        if(pp.visitCount===false)return {visits:s.visits,uniqueDays:s.days.length,perDay:s.perDay||{},firstAt:s.firstAt,counted:false,disabled:true};}}}catch(e){}
    try {
      if (!sessionStorage.getItem(SESSION_KEY)) {
        sessionStorage.setItem(SESSION_KEY, '1');
        counted = true;
      }
    } catch (e) { counted = true; }
    if (counted) {
      var d = now ? new Date(now) : new Date();
      var day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
        '-' + String(d.getDate()).padStart(2, '0');
      s.visits += 1;
      if (!s.perDay || typeof s.perDay !== 'object') s.perDay = {};
      s.perDay[day] = (s.perDay[day] || 0) + 1;
      if (s.days.indexOf(day) < 0) s.days.push(day);
      if (!s.firstAt) s.firstAt = d.toISOString();
      save(s);
    }
    return { visits: s.visits, uniqueDays: s.days.length, perDay: s.perDay || {}, firstAt: s.firstAt, counted: counted };
  }
  function fmt(n) {
    try { return Number(n).toLocaleString(); } catch (e) { return String(n); }
  }
  function badge() {
    var el = document.querySelector('.lunexia-visits');
    if (el) return el;
    el = document.createElement('div');
    el.className = 'lunexia-visits';
    el.setAttribute('role', 'note');
    var host = document.querySelector('footer, .site-footer, #accountPanel, .account-panel, main, .app');
    if (host && host.tagName === 'FOOTER') host.appendChild(el);
    else document.body.appendChild(el);
    return el;
  }
  function render(local, global) {
    if (!isCreator()) {
      var existing = document.querySelector('.lunexia-visits');
      if (existing) existing.remove();
      return null;
    }
    var el = badge();
    var parts = [];
    if (global && global.total != null) {
      parts.push('🌙 ' + fmt(global.total) + ' ' + L3('visitas', 'visits', 'visitas'));
      if (global.unique != null) {
        parts.push('≈ ' + fmt(global.unique) + ' ' +
          L3('visitantes únicos', 'unique visitors', 'visitantes únicos'));
      }
    } else if (window.LUNEXIA_PLAUSIBLE_DOMAIN) {
      parts.push('🌙 ' + L3('Visitas no painel Plausible', 'Visits in the Plausible dashboard', 'Visitas en el panel de Plausible'));
    }
    parts.push(fmt(local.visits) + ' ' +
      L3('visitas neste aparelho', 'visits on this device', 'visitas en este aparato') +
      ' · ' + fmt(local.uniqueDays) + ' ' +
      L3('dias de visita', 'visit days', 'días de visita'));
    el.textContent = parts.join('  ·  ');
    el.title = L3(
      'Contador respeitoso à privacidade: sem cookies e sem dados pessoais. O número “neste aparelho” fica só no seu navegador.',
      'Privacy-friendly counter: no cookies and no personal data. The “on this device” number stays only in your browser.',
      'Contador respetuoso con la privacidad: sin cookies ni datos personales. El número “en este aparato” queda solo en tu navegador.');
    return el;
  }
  function loadGoatCounter(code, local) {
    try {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://gc.zgo.at/count.js';
      s.setAttribute('data-goatcounter', 'https://' + code + '.goatcounter.com/count');
      document.head.appendChild(s);
    } catch (e) {}
    if (!window.fetch || !isCreator()) return;
    fetch('https://' + code + '.goatcounter.com/counter/TOTAL.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        var total = data.count != null ? String(data.count).replace(/[^\d]/g, '') : null;
        var unique = data.count_unique != null ? String(data.count_unique).replace(/[^\d]/g, '') : null;
        render(local, {
          total: total === '' ? null : Number(total),
          unique: unique === '' || unique == null ? null : Number(unique)
        });
      })
      .catch(function () { /* offline: mantém só o contador local */ });
  }
  function loadPlausible(domain) {
    try {
      var s = document.createElement('script');
      s.defer = true;
      s.src = 'https://plausible.io/js/script.js';
      s.setAttribute('data-domain', domain);
      document.head.appendChild(s);
    } catch (e) {}
  }
  function start() {
    var local = record();
    render(local, null);
    var code = String(window.LUNEXIA_GOATCOUNTER_CODE || '').trim()
      .replace(/^https?:\/\//, '').replace(/\.goatcounter\.com.*$/, '').replace(/[^\w-]/g, '');
    var domain = String(window.LUNEXIA_PLAUSIBLE_DOMAIN || '').trim().toLowerCase();
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) domain = '';
    if (code) loadGoatCounter(code, local);
    else if (domain) loadPlausible(domain);
    return local;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  document.addEventListener('lunexia:creator-unlocked', function () { render(record(), null); });
  document.addEventListener('lunexia:creator-locked', function () {
    var existing = document.querySelector('.lunexia-visits');
    if (existing) existing.remove();
  });
  window.LunexiaVisits = { record: record, read: read, render: render, start: start, isCreator: isCreator };
})();
