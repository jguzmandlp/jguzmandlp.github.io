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
  if (document.documentElement.classList.contains('cs-touch')) { intro(); gallery(); }

  /* Intro: botón de reproducir/pausar. iOS bloquea la reproducción automática en modo de ahorro
     de batería: en ese caso queda el botón grande y un toque activa los dos videos. */
  function intro() {
    var first = document.getElementById('frame-logo');
    var second = document.getElementById('frame-dispositivos') || document.getElementById('frame-escritorio');
    if (!first || !second) return;
    var players = [];
    [[first, first.querySelector('.intro-video')], [second, second.id === 'frame-dispositivos' && second.querySelector('video')]].forEach(function (pair) {
      if (pair[1]) players.push(player(pair[0], pair[1]));
    });

    function player(box, v) {
      var p = { blocked: false, visible: false, stopped: false };
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cs-play';
      b.innerHTML = '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
      v.classList.add('cs-video');
      v.removeAttribute('autoplay');
      box.appendChild(b);
      p.paint = function () {
        var off = p.stopped || p.blocked;
        b.classList.toggle('is-paused', off);
        b.setAttribute('aria-label', es() ? (off ? 'Reproducir video' : 'Pausar video') : (off ? 'Play video' : 'Pause video'));
      };
      p.play = function () {
        var r = v.play();
        if (r) r.then(function () { p.blocked = false; p.paint(); }, function (e) {
          if (e.name === 'NotAllowedError') { p.blocked = true; p.paint(); }
        });
      };
      p.sync = function () { if (p.visible && !p.stopped) p.play(); else v.pause(); };
      // Un toque en cualquier parte del bloque reproduce o pausa
      box.addEventListener('click', function () {
        if (p.stopped || p.blocked) {
          p.stopped = false;
          p.play();
          players.forEach(function (o) { if (o !== p) { o.play(); o.sync(); } });
        } else { p.stopped = true; v.pause(); }
        p.paint();
      });
      p.paint();
      new IntersectionObserver(function (e) { p.visible = e[e.length - 1].isIntersecting; p.sync(); }, { threshold: .25 }).observe(box);
      return p;
    }
    new MutationObserver(function () { players.forEach(function (p) { p.paint(); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  /* Galería: carrusel nativo. Cada flecha o deslizada avanza exactamente una foto. */
  function gallery() {
    var sec = document.getElementById('galeria');
    var view = sec && sec.querySelector('.g-viewport');
    if (!view) return;
    var items = [].slice.call(view.querySelectorAll('.g-item'));
    var bar = sec.querySelector('.g-progress i');
    var end = document.getElementById('g-end');
    var gal = document.createElement('div');
    gal.className = 'cs-gal';
    view.before(gal);
    gal.appendChild(view);
    var count = document.createElement('span');
    count.className = 'cs-count';
    sec.appendChild(count);
    var arrow = function (cls, d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cs-arrow ' + cls;
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
      gal.appendChild(b);
      return b;
    };
    var prev = arrow('cs-prev', 'M15 5l-7 7 7 7'), next = arrow('cs-next', 'M9 5l7 7-7 7');
    // Alto según la foto más vertical: si todas son horizontales, no sobra fondo
    var tall = Math.max.apply(null, items.map(function (f) { var im = f.querySelector('img'); return im ? im.getAttribute('height') / im.getAttribute('width') || 0 : 0; }));
    if (tall) view.style.setProperty('--g-h', Math.min(133, tall * 100).toFixed(1) + 'vw');
    var idx = 0, goal = 0;
    var paint = function () {
      count.textContent = (idx + 1) + ' / ' + items.length;
      bar.style.width = (idx + 1) / items.length * 100 + '%';
      prev.disabled = idx === 0;
      next.disabled = idx === items.length - 1;
      prev.setAttribute('aria-label', es() ? 'Foto anterior' : 'Previous photo');
      next.setAttribute('aria-label', es() ? 'Foto siguiente' : 'Next photo');
    };
    var near = function () { // las fotos vecinas se cargan antes de llegar a ellas
      [idx, idx + 1, idx - 1].forEach(function (i) { var im = items[i] && items[i].querySelector('img'); if (im) im.loading = 'eager'; });
    };
    var step = function (d) {
      goal = Math.max(0, Math.min(items.length - 1, goal + d));
      view.scrollTo({ left: goal * view.clientWidth, behavior: 'smooth' });
    };
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    var idle;
    view.addEventListener('scroll', function () {
      var i = Math.max(0, Math.min(items.length - 1, Math.round(view.scrollLeft / view.clientWidth)));
      if (i !== idx) { idx = i; paint(); near(); }
      clearTimeout(idle);
      idle = setTimeout(function () { goal = idx; }, 150);
    }, { passive: true });
    if (window.ResizeObserver) { // al girar el equipo se mantiene la misma foto
      var w = view.clientWidth;
      new ResizeObserver(function () { if (view.clientWidth !== w) { w = view.clientWidth; view.scrollLeft = goal * w; } }).observe(view);
    }
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { near(); io.disconnect(); } }, { rootMargin: '100% 0px' });
      io.observe(sec);
    }
    end.setAttribute('aria-hidden', 'false');
    end.querySelectorAll('button,a').forEach(function (el) { el.tabIndex = 0; });
    document.getElementById('g-top').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  window.addEventListener('load', function () {
    label();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  });
})();
