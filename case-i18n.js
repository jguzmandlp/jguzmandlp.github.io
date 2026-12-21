/* Idioma de los casos de estudio (ES/EN).
   Usa la misma preferencia que el index (localStorage 'jg_site_lang_v2'), así que
   si el visitante eligió inglés en el portafolio, el caso de estudio abre en inglés.
   Las traducciones de cada página van en window.CASE_EN = { "texto en español": "English text" }. */
(function () {
  var KEY = 'jg_site_lang_v2';
  var root = document.documentElement;
  var lang = 'en';
  try { var v = localStorage.getItem(KEY); if (v === 'es' || v === 'en') lang = v; } catch (e) {}
  if (lang === 'en') root.classList.add('i18n-pending');
  // Si algo falla, nunca dejar la página oculta
  setTimeout(function () { root.classList.remove('i18n-pending'); }, 1500);

  var norm = function (s) { return String(s).replace(/\s+/g, ' ').trim(); };
  var DICT = null, nodes = new WeakMap(), attrs = new WeakMap(), titleEs = null;
  var ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];

  function dict() {
    if (DICT) return DICT;
    DICT = new Map();
    var src = window.CASE_EN || {};
    Object.keys(src).forEach(function (k) { DICT.set(norm(k), src[k]); });
    return DICT;
  }
  function tr(es) { var en = dict().get(norm(es)); return lang === 'en' && en ? en : es; }

  function textNode(n) {
    var rec = nodes.get(n);
    if (!rec) {
      var raw = n.nodeValue, k = norm(raw);
      if (!k) return;
      // Guardar el original en español la primera vez que se ve
      if (!dict().has(k)) return;
      rec = { es: k, lead: raw.match(/^\s*/)[0], trail: raw.match(/\s*$/)[0] };
      nodes.set(n, rec);
    }
    var nv = rec.lead + tr(rec.es) + rec.trail;
    if (n.nodeValue !== nv) n.nodeValue = nv;
  }
  function element(el) {
    var rec = attrs.get(el);
    if (!rec) {
      rec = {};
      ATTRS.forEach(function (a) {
        var val = el.getAttribute(a);
        if (val != null && dict().has(norm(val))) rec[a] = norm(val);
      });
      attrs.set(el, rec);
    }
    Object.keys(rec).forEach(function (a) {
      var nv = tr(rec[a]);
      if (el.getAttribute(a) !== nv) el.setAttribute(a, nv);
    });
  }
  function walk(scope) {
    scope = scope || document.body;
    if (!scope) return;
    if (scope.nodeType === 3) { textNode(scope); return; }
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        return (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.nodeName)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var n; while ((n = w.nextNode())) textNode(n);
    if (scope.nodeType === 1) {
      if (scope.hasAttribute && ATTRS.some(function (a) { return scope.hasAttribute(a); })) element(scope);
      scope.querySelectorAll('[alt],[aria-label],[title],[placeholder]').forEach(element);
    }
  }
  function paintButton() {
    var b = document.getElementById('case-lang-btn');
    if (!b) return;
    b.textContent = lang === 'en' ? 'ES' : 'EN';
    b.setAttribute('aria-label', lang === 'en' ? 'Cambiar a español' : 'Switch to English');
    b.setAttribute('title', lang === 'en' ? 'Español' : 'English');
  }
  function apply() {
    root.lang = lang;
    if (titleEs == null) titleEs = document.title;
    document.title = tr(titleEs);
    walk(document.body);
    paintButton();
    root.classList.remove('i18n-pending');
  }
  function addButton() {
    var ul = document.querySelector('.site-header .nav-links');
    if (!ul || document.getElementById('case-lang-btn')) return;
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#'; a.id = 'case-lang-btn'; a.className = 'nav-lang'; a.setAttribute('role', 'button');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      lang = lang === 'en' ? 'es' : 'en';
      try { localStorage.setItem(KEY, lang); } catch (x) {}
      apply();
      window.dispatchEvent(new Event('resize'));
    });
    li.appendChild(a);
    var cta = ul.querySelector('.btn-nav');
    ul.insertBefore(li, cta ? cta.parentNode : null);
  }
  function start() {
    addButton();
    apply();
    // Textos que el JavaScript de la página agrega después (lightbox, galería, etc.)
    var busy = false;
    new MutationObserver(function (list) {
      if (busy) return;
      busy = true;
      list.forEach(function (m) {
        if (m.type === 'characterData') textNode(m.target);
        m.addedNodes && m.addedNodes.forEach(function (n) { if (n.nodeType === 1 || n.nodeType === 3) walk(n); });
      });
      busy = false;
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.CaseI18N = { lang: function () { return lang; }, t: tr };
})();
