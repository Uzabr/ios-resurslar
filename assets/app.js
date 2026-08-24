
/* Shared behaviour: filter chips and the search page.
   No framework, no build step - the whole point is that a student on a slow
   connection gets the list, not a loading spinner. */
(function () {
  'use strict';

  /* ---- filter chips (week pages) ---------------------------------- */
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
    var lang = active('lang'), fresh = active('fresh');
    var shown = 0;
    document.querySelectorAll('a.res').forEach(function (r) {
      var ok = (!lang || r.dataset.lang === lang) &&
               (!fresh || r.dataset.fresh === fresh);
      r.classList.toggle('hide', !ok);
      if (ok) shown++;
    });
    /* hide a lesson block that has nothing left to show */
    document.querySelectorAll('.lesson').forEach(function (b) {
      var any = b.querySelectorAll('a.res:not(.hide)').length;
      b.classList.toggle('hide', any === 0);
    });
    var c = document.getElementById('count');
    if (c) c.textContent = shown + ' ta resurs';
  }
  if (Object.keys(groups).length) apply();

  /* ---- search page ------------------------------------------------- */
  var box = document.getElementById('q');
  if (!box) return;
  var out = document.getElementById('out');
  var cnt = document.getElementById('count');
  var DATA = null;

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
        'Masalan: <b>concurrency</b>, <b>WWDC</b>, <b>SwiftData</b>, <b>optional</b>.</div>';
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
    out.innerHTML = hits.map(function (r) {
      var where = r.w ? '<span class="badge">' + esc(r.w) + '</span>' : '';
      return '<a class="res" href="' + esc(r.u) + '" target="_blank" rel="noopener">' +
        '<span class="dot">' + r.f + '</span><span class="rt">' +
        '<span class="rn">' + hi(r.t, q) + '</span>' +
        '<span class="rd">' + esc(r.k) + ' \u00b7 ' + esc(r.g) +
        (r.p === 'Pullik' ? ' \u00b7 <b style="color:var(--amber)">Pullik</b>' : '') +
        (r.n ? ' \u00b7 ' + hi(r.n, q) : '') + '</span>' +
        (r.d ? '<span class="rd" style="margin-top:5px">' + where + '</span>' : '') +
        '</span></a>';
    }).join('');
  }

  var timer;
  function onInput() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var q = box.value.trim().toLowerCase();
      render(q);
      try {
        history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname);
      } catch (e) { /* file:// - no history API, harmless */ }
    }, 120);
  }
  box.addEventListener('input', onInput);

  /* The index arrives as a plain <script> (data/qidiruv.js), not fetch().
     A script tag is not subject to the file:// origin rules, so the search
     works identically whether the site is hosted or opened from a folder. */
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
