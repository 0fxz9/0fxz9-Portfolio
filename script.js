(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Año del footer */
  $('#year').textContent = new Date().getFullYear();

  /* Barra de progreso + nav */
  var progress = $('#progress'), nav = $('#nav');
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    progress.style.width = (p * 100) + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Resplandor que sigue al cursor */
  var glow = $('#glow');
  window.addEventListener('mousemove', function (e) {
    glow.style.opacity = 1;
    glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
  });
  document.addEventListener('mouseleave', function () { glow.style.opacity = 0; });

  /* Revelar al hacer scroll */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(function (el, i) {
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    io.observe(el);
  });

  /* Contadores */
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1400, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
        if (p < 1) requestAnimationFrame(step);
      }
      reduce ? (el.textContent = end + suf) : requestAnimationFrame(step);
      cio.unobserve(el);
    });
  });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });

  /* Texto que se escribe solo */
  var roles = ['QA Tester', 'Bug hunter', 'Gameplay tester', 'Defensor del jugador'];
  var typed = $('#typed'), ri = 0, ci = 0, del = false;
  function type() {
    var w = roles[ri];
    typed.textContent = w.slice(0, ci);
    if (!del && ci === w.length) { del = true; return setTimeout(type, 1500); }
    if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; }
    ci += del ? -1 : 1;
    setTimeout(type, del ? 40 : 85);
  }
  reduce ? (typed.textContent = roles[0]) : type();

  /* Tarjetas: inclinación 3D + brillo que sigue el mouse */
  $$('.tilt').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      if (reduce) return;
      var rx = ((y / r.height) - 0.5) * -8, ry = ((x / r.width) - 0.5) * 8;
      card.style.transform = 'perspective(800px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
    });
    card.addEventListener('mouseleave', function () { card.style.transform = ''; });
  });

  /* Botones magnéticos */
  if (!reduce) {
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.25, y = (e.clientY - r.top - r.height / 2) * 0.35;
        b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* Pestañas de dispositivos */
  var info = {
    pc: ['PC', 'Rendimiento con distintas configuraciones, controles de teclado y mouse, y estabilidad en sesiones largas.'],
    laptop: ['Laptop', 'Trackpad, pantallas de menor resolución, consumo de batería y comportamiento con gráficos integrados.'],
    console: ['Consola', 'Navegación de UI con control, zonas muertas de los sticks, legibilidad a distancia y tiempos de carga.'],
    tablet: ['Tablet', 'Escalado de interfaz, orientación de pantalla y controles táctiles en pantallas medianas.'],
    mobile: ['Móvil', 'Botones táctiles, tamaño de texto, rendimiento, temperatura, conexión inestable y notch/áreas seguras.']
  };
  var panel = $('#panel'), pt = $('#pt'), pd = $('#pd');
  function setDevice(k) {
    panel.classList.add('swap');
    setTimeout(function () { pt.textContent = info[k][0]; pd.textContent = info[k][1]; panel.classList.remove('swap'); }, reduce ? 0 : 200);
  }
  $$('.tab').forEach(function (t) {
    t.addEventListener('click', function () {
      $$('.tab').forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      setDevice(t.dataset.d);
    });
  });
  pt.textContent = info.pc[0]; pd.textContent = info.pc[1];

  /* Copiar Discord */
  var cb = $('#copyDiscord'), cs = $('#copyState');
  cb.addEventListener('click', function () {
    var txt = cb.dataset.copy;
    function done() { cs.textContent = '¡copiado!'; setTimeout(function () { cs.textContent = 'copiar'; }, 1600); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, function () { cs.textContent = txt; });
    } else { cs.textContent = txt; }
  });

  /* Fondo de partículas conectadas */
  var cv = $('#bg'), ctx = cv.getContext('2d'), W, H, pts = [], mouse = { x: -999, y: -999 };
  function resize() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    var n = Math.min(80, Math.floor(W * H / 20000));
    pts = [];
    for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
  }
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = 'rgba(0,229,168,.55)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill();
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) { ctx.strokeStyle = 'rgba(124,92,255,' + (0.22 * (1 - d / 130)) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      var dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 160) { ctx.strokeStyle = 'rgba(0,229,168,' + (0.35 * (1 - dm / 160)) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
    requestAnimationFrame(draw);
  }
  resize();
  if (!reduce) draw();
})();
