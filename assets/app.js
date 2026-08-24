
/* Filter chips and the search page. No framework and no build step: the pages
   are readable before any of this runs, which is the point. */
(function () {
  'use strict';

  var groups = {};
  document.querySelectorAll('.chip[data-g]').forEach(function (c) {
    (groups[c.dataset.g] = groups[c.dataset.g] || []).push(c);
    c.addEventListener('click', function () {
      groups[c.dataset.g].forEach(function (o) {
        o.setAttribute('aria-pressed', o === c ? 'true' : 'false');
      });
      apply();
    });
  });

  function active(g) {
    var on = (groups[g] || []).filter(function (c) {
      return c.getAttribute('aria-pressed') === 'true';
    })[0];
    return on ? on.dataset.v : '';
  }

  function apply() {
    var lang = active('lang'), fresh = active('fresh'), shown = 0;
    document.querySelectorAll('a.res').forEach(function (r) {
      var ok = (!lang || r.dataset.lang === lang) &&
               (!fresh || r.dataset.fresh === fresh);
      r.classList.toggle('hide', !ok);
      if (ok) shown++;
    });
    document.querySelectorAll('.lesson').forEach(function (b) {
      b.classList.toggle('hide', b.querySelectorAll('a.res:not(.hide)').length === 0);
    });
    var c = document.getElementById('count');
    if (c) c.textContent = shown + ' ta resurs';
  }
  if (Object.keys(groups).length) apply();

  /* ---- search ---- */
  var box = document.getElementById('q');
  if (!box) return;
  var out = document.getElementById('out');
  var cnt = document.getElementById('count');
  var DATA = null;
  var DOT = { '\u{1F7E2}': 'st-g', '\u{1F7E1}': 'st-y', '\u{1F534}': 'st-r' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function hi(text, q) {
    var t = esc(text);
    if (!q) return t;
    var i = t.toLowerCase().indexOf(q);
    if (i < 0) return t;
    return t.slice(0, i) + '<mark>' + t.slice(i, i + q.length) + '</mark>' + t.slice(i + q.length);
  }

  function render(q) {
    if (!DATA) return;
    if (q.length < 2) {
      out.innerHTML = '<div class="empty">Kamida 2 ta harf yozing.<br>' +
        'Masalan: concurrency, WWDC, SwiftData, optional.</div>';
      cnt.textContent = '';
      return;
    }
    var hits = [], i, r;
    for (i = 0; i < DATA.r.length; i++) {
      r = DATA.r[i];
      if (r.s.indexOf(q) >= 0) hits.push(r);
      if (hits.length >= 300) break;
    }
    cnt.textContent = hits.length + (hits.length >= 300 ? '+ ' : ' ') + 'ta topildi';
    if (!hits.length) {
      out.innerHTML = '<div class="empty">Hech narsa topilmadi.<br>' +
        'Boshqa so\u2018z bilan urinib ko\u2018ring.</div>';
      return;
    }
    out.innerHTML = '<div class="lesson"><div class="bd">' + hits.map(function (r) {
      var meta = [esc(r.k), esc(r.g)];
      if (r.p === 'Pullik') meta.push('Pullik');
      if (r.w) meta.push(esc(r.w));
      if (r.n) meta.push(hi(r.n, q));
      return '<a class="res" href="' + esc(r.u) + '" target="_blank" rel="noopener">' +
        '<span class="st ' + (DOT[r.f] || '') + '"></span><span class="rt">' +
        '<span class="rn">' + hi(r.t, q) + '</span>' +
        '<span class="rd">' + meta.join(' \u00b7 ') + '</span></span>' +
        '<span class="go">\u203a</span></a>';
    }).join('') + '</div></div>';
  }

  var timer;
  box.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var q = box.value.trim().toLowerCase();
      render(q);
      try {
        history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname);
      } catch (e) { /* file:// has no history API - harmless */ }
    }, 120);
  });

  if (window.QIDIRUV) {
    DATA = window.QIDIRUV;
    var pre = new URLSearchParams(location.search).get('q') || '';
    if (pre) box.value = pre;
    render(box.value.trim().toLowerCase());
    box.focus();
  } else {
    out.innerHTML = '<div class="empty">Qidiruv ma\u2018lumotlari yuklanmadi.</div>';
  }
})();
