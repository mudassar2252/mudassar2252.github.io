(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- Split headings into animated words ---- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var outer = document.createElement('span');
      outer.className = 'w';
      var inner = document.createElement('span');
      inner.className = 'wi';
      inner.style.setProperty('--i', i);
      inner.textContent = w + (i < words.length - 1 ? '\u00A0' : '');
      outer.appendChild(inner);
      el.appendChild(outer);
    });
  });

  /* ---- Overlay menu ---- */
  var btn = document.querySelector('.menu-btn');
  var overlay = document.querySelector('.overlay');
  function setMenu(open) {
    if (!btn || !overlay) return;
    overlay.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (btn && overlay) {
    btn.addEventListener('click', function () { setMenu(!overlay.classList.contains('open')); });
    overlay.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- Current page link ---- */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.overlay a[href]').forEach(function (a) {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });

  /* ---- Scroll reveal ---- */
  var rv = document.querySelectorAll('.rv, .mask, [data-split], .bar');
  function reveal(el) {
    el.classList.add('in');
    el.querySelectorAll && el.querySelectorAll('.wi').forEach(function (w) { w.classList.add('in'); });
    if (el.classList.contains('bar')) {
      var f = el.querySelector('.bf');
      if (f) f.style.width = f.getAttribute('data-w') + '%';
    }
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(reveal);
  }
  document.querySelectorAll('.bf').forEach(function (f) {
    if (reduce) f.style.width = f.getAttribute('data-w') + '%';
  });

  /* ---- Parallax (transform only, rAF-throttled) ---- */
  var par = Array.prototype.slice.call(document.querySelectorAll('[data-speed]'));
  var ticking = false;
  function parallax() {
    var y = window.scrollY;
    par.forEach(function (el) {
      var s = parseFloat(el.getAttribute('data-speed')) || 0;
      el.style.transform = 'translate3d(0,' + (y * s).toFixed(1) + 'px,0)' + (el.getAttribute('data-rot') ? ' rotate(' + (y * 0.05).toFixed(1) + 'deg)' : '');
    });
    ticking = false;
  }
  if (!reduce && par.length) {
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(parallax); ticking = true; }
    }, { passive: true });
  }

  /* ---- Custom cursor ---- */
  if (fine && !reduce) {
    document.body.classList.add('has-cursor');
    var c = document.createElement('div');
    c.className = 'cursor';
    c.innerHTML = '<span>View</span>';
    document.body.appendChild(c);
    var x = window.innerWidth / 2, y = window.innerHeight / 2, cx = x, cy = y;
    window.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; }, { passive: true });
    (function loop() {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      c.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('.proj, .pimg, .svc, .steps > div, .contacts a').forEach(function (el) {
      el.addEventListener('mouseenter', function () { c.classList.add('big'); });
      el.addEventListener('mouseleave', function () { c.classList.remove('big'); });
    });
    document.querySelectorAll('a, button, .btn').forEach(function (el) {
      el.addEventListener('mouseenter', function () { c.style.opacity = '.6'; });
      el.addEventListener('mouseleave', function () { c.style.opacity = '1'; });
    });
  }

  var y2 = document.getElementById('year');
  if (y2) y2.textContent = new Date().getFullYear();
})();
