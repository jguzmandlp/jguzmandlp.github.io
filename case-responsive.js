/* Menú de celular/tablet y diagramas deslizables para los casos de estudio. */
(function () {
  var header = document.querySelector('.site-header');
  var inner = header && header.querySelector('.nav-inner');
  var menu = inner && inner.querySelector('.nav-links');
  var es = function () { return window.CaseI18N ? window.CaseI18N.lang() === 'es' : /^es/.test(document.documentElement.lang); };

  if (menu) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cs-burger';
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bars" d="M4 7h16M4 12h16M4 17h16"/><path class="x" d="M6 6l12 12M18 6L6 18"/></svg>';
    var set = function (open) {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', es() ? (open ? 'Cerrar menú' : 'Abrir menú') : (open ? 'Close menu' : 'Open menu'));
    };
    // Colores tomados del header de cada caso
    var link = menu.querySelector('a:not(.btn-nav)');
    btn.style.color = link ? getComputedStyle(link).color : '#fff';
    var bg = getComputedStyle(header).backgroundColor;
    var mq = window.matchMedia('(max-width:1180px)');
    var paint = function () { menu.style.background = mq.matches ? bg : ''; set(false); };
    inner.appendChild(btn);
    menu.setAttribute('data-lenis-prevent', '');
    document.documentElement.classList.add('cs-menu');
    paint();
    if (mq.addEventListener) mq.addEventListener('change', paint);
    btn.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && a.id !== 'case-lang-btn') set(false);
    });
    document.addEventListener('click', function (e) { if (!header.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  var hints = [];
  document.querySelectorAll('.main svg[role="img"]').forEach(function (svg) {
    var box = svg.parentElement;
    if (!svg.viewBox.baseVal || svg.viewBox.baseVal.width < 600) return;
    box.classList.add('cs-diagram');
    var hint = document.createElement('p');
    hint.className = 'cs-hint';
    box.before(hint);
    hints.push(hint);
  });
  var label = function () {
    hints.forEach(function (h) { h.textContent = es() ? 'Desliza el diagrama hacia los lados' : 'Swipe the diagram sideways'; });
  };
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // La primera vez que se ve, cada diagrama parte centrado (ahí está su nodo inicial)
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
        io.unobserve(el);
      });
    });
    hints.forEach(function (h) { io.observe(h.nextElementSibling); });
  }
  window.addEventListener('load', function () {
    label();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  });
})();
