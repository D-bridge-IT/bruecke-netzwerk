(function () {
  'use strict';
  var T = window.BRUECKE_I18N;
  var NAMES = { de: 'Deutsch', ru: 'Русский', uk: 'Українська', tr: 'Türkçe', ar: 'العربية', pl: 'Polski' };
  var RTL = ['ar'];
  var MAIL = 'info@d-bridge.eu';
  var pick = 'u';
  var lang = 'de';

  document.documentElement.classList.add('js');

  function saved() {
    try { return localStorage.getItem('bruecke_lang'); } catch (e) { return null; }
  }
  function remember(l) {
    try { localStorage.setItem('bruecke_lang', l); } catch (e) { /* privat */ }
  }
  function initial() {
    var s = saved();
    if (s && T[s]) return s;
    var nav = (navigator.language || 'de').slice(0, 2).toLowerCase();
    return T[nav] ? nav : 'de';
  }
  function t(k) {
    var v = T[lang][k];
    return v === undefined ? T.de[k] : v;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.textContent = html;
    return e;
  }

  function render() {
    var root = document.documentElement;
    root.lang = lang;
    root.dir = RTL.indexOf(lang) >= 0 ? 'rtl' : 'ltr';
    document.title = t('doc_title');

    document.querySelectorAll('[data-i]').forEach(function (n) { n.textContent = t(n.getAttribute('data-i')); });

    document.querySelectorAll('[data-list]').forEach(function (ul) {
      ul.textContent = '';
      t(ul.getAttribute('data-list')).forEach(function (pair) {
        var li = el('li');
        li.appendChild(el('b', '', pair[0]));
        li.appendChild(el('span', '', pair[1]));
        ul.appendChild(li);
      });
    });

    document.querySelectorAll('[data-cards]').forEach(function (box) {
      box.textContent = '';
      t('cards_' + box.getAttribute('data-cards')).forEach(function (c, i) {
        var card = el('article', 'card');
        card.appendChild(el('span', 'n', String(i + 1)));
        card.appendChild(el('h3', '', c[0]));
        card.appendChild(el('p', '', c[1]));
        box.appendChild(card);
      });
    });

    var road = document.querySelector('[data-road]');
    road.textContent = '';
    t('road').forEach(function (s) {
      var li = el('li');
      li.appendChild(el('b', '', s[0]));
      li.appendChild(el('span', '', s[1]));
      road.appendChild(li);
    });

    updateMail();
    observe();
  }

  function updateMail() {
    var which = { u: 'UnternehmerBrücke', b: 'ArbeitsBrücke', p: t('join_p') }[pick];
    var subject = 'Mitmachen: ' + which;
    var body = t('mail_body').replace('{x}', which);
    document.getElementById('joinBtn').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    document.querySelectorAll('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pick') === pick)); });
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function observe() {
    document.querySelectorAll('.reveal:not(.in)').forEach(function (n) { if (io) io.observe(n); else n.classList.add('in'); });
    // Sicherheitsnetz: Inhalt nie dauerhaft unsichtbar lassen
    setTimeout(function () { document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('in'); }); }, 1500);
  }

  var sel = document.getElementById('lang');
  Object.keys(NAMES).forEach(function (k) {
    var o = el('option', '', NAMES[k]);
    o.value = k;
    sel.appendChild(o);
  });
  lang = initial();
  sel.value = lang;
  sel.addEventListener('change', function () { lang = sel.value; remember(lang); render(); });
  document.querySelectorAll('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () { pick = b.getAttribute('data-pick'); updateMail(); });
  });
  render();
})();
