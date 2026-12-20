(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Footer year */
  $('#year').textContent = new Date().getFullYear();

  /* Scroll progress and navigation */
  var progress = $('#progress'), nav = $('#nav');
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    progress.style.width = (p * 100) + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Responsive navigation menu */
  var menuToggle = $('#menuToggle'), siteNav = $('#site-nav');
  function setMenuOpen(open) {
    nav.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }
  menuToggle.addEventListener('click', function () {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  $$('.nav nav a').forEach(function (link) {
    link.addEventListener('click', function () { setMenuOpen(false); });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
  document.addEventListener('click', function (event) {
    if (!nav.contains(event.target)) setMenuOpen(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 820) setMenuOpen(false);
  });

  /* Cursor glow */
  var glow = $('#glow');
  window.addEventListener('mousemove', function (e) {
    glow.style.opacity = 1;
    glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
  });
  document.addEventListener('mouseleave', function () { glow.style.opacity = 0; });

  /* Reveal on scroll */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* Counters */
  function setCounter(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    reduce ? (el.textContent = end + suf) : requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        setCounter(en.target);
        cio.unobserve(en.target);
      });
    });
    $$('[data-count]').forEach(function (el) { cio.observe(el); });
  } else {
    $$('[data-count]').forEach(setCounter);
  }

  /* Typewriter role text */
  var roles = ['QA Tester', 'Gameplay QA Tester', 'Release verification tester', 'Player experience tester'];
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

  /* Card tilt and cursor spotlight */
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

  /* Magnetic buttons */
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

  /* Device tabs */
  var info = {
    laptop: ['ASUS TUF Gaming A15', '8 GB RAM · 15.6-inch display.'],
    mobile: ['POCO X4 Pro 5G', '8 GB RAM · 256 GB storage · 6.67-inch FHD+ AMOLED display (up to 120 Hz) · Snapdragon 695 · Adreno 619 · 5,000 mAh battery · 67 W turbo charging.']
  };
  var panel = $('#device-panel'), pt = $('#pt'), pd = $('#pd');
  function setDevice(k) {
    panel.classList.add('swap');
    setTimeout(function () { pt.textContent = info[k][0]; pd.textContent = info[k][1]; panel.classList.remove('swap'); }, reduce ? 0 : 200);
  }
  var tabs = $$('.tab');
  function activateTab(t, moveFocus) {
    tabs.forEach(function (x) {
      var selected = x === t;
      x.classList.toggle('active', selected);
      x.setAttribute('aria-selected', selected ? 'true' : 'false');
      x.setAttribute('tabindex', selected ? '0' : '-1');
    });
    panel.setAttribute('aria-labelledby', t.id);
    setDevice(t.dataset.d);
    if (moveFocus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { activateTab(t, false); });
    t.addEventListener('keydown', function (event) {
      var next = i;
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activateTab(tabs[next], true);
    });
  });
  pt.textContent = info.laptop[0]; pd.textContent = info.laptop[1];

  /* Copy Discord username */
  var cb = $('#copyDiscord'), cs = $('#copyState');
  cb.addEventListener('click', function () {
    var txt = cb.dataset.copy;
    function updateState(message) {
      cs.textContent = message;
      window.setTimeout(function () { cs.textContent = 'Copy'; }, 1800);
    }
    function fallbackCopy() {
      var field = document.createElement('textarea');
      field.value = txt;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      var copied = false;
      try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
      document.body.removeChild(field);
      updateState(copied ? 'Copied' : 'Copy manually');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { updateState('Copied'); }, fallbackCopy);
    } else fallbackCopy();
  });

  /* Refresh public Roblox game stats every minute */
  var liveCards = $('.live-card');
  var totalVisits = $('#total-visits'), statsStatus = $('#stats-status');
  var numberFormat = new Intl.NumberFormat('en-US');
  var statsBusy = false;
  function apiJson(url) {
    return fetch('https://proxy.cors.dev/' + url, { cache: 'no-store', credentials: 'omit' }).then(function (response) {
      if (!response.ok) throw new Error('Roblox stats request failed');
      return response.json();
    });
  }
  function updateLiveStats() {
    if (statsBusy) return;
    statsBusy = true;
    var universeIds = liveCards.map(function (card) { return card.dataset.universeId; }).join(',');
    Promise.all([
      apiJson('https://games.roblox.com/v1/games?universeIds=' + universeIds),
      apiJson('https://games.roblox.com/v1/games/votes?universeIds=' + universeIds).catch(function () { return { data: [] }; })
    ]).then(function (results) {
      var games = results[0].data || [], votes = results[1].data || [], visitTotal = 0, foundCount = 0;
      liveCards.forEach(function (card) {
        var game = games.filter(function (item) { return String(item.id) === card.dataset.universeId; })[0];
        if (!game) {
          card.querySelectorAll('[data-stat]').forEach(function (target) { target.textContent = 'Unavailable'; });
          return;
        }
        visitTotal += Number(game.visits) || 0;
        foundCount++;
        var vote = votes.filter(function (item) { return String(item.id) === card.dataset.universeId; })[0] || {};
        var values = {
          visits: game.visits,
          playing: game.playing,
          favoritedCount: game.favoritedCount,
          upVotes: vote.upVotes,
          downVotes: vote.downVotes,
          maxPlayers: game.maxPlayers
        };
        Object.keys(values).forEach(function (key) {
          var target = card.querySelector('[data-stat="' + key + '"]');
          if (!target) return;
          target.textContent = values[key] == null ? 'Unavailable' : numberFormat.format(values[key]);
        });
        var updated = card.querySelector('[data-stat="updated"]');
        if (updated && game.updated) {
          updated.textContent = 'Last game update: ' + new Date(game.updated).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        }
      });
      totalVisits.textContent = foundCount ? numberFormat.format(visitTotal) : 'Unavailable';
      statsStatus.textContent = foundCount === liveCards.length
        ? 'Updated ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' · refreshes every minute'
         : 'Some public game stats are unavailable right now.';
    }).catch(function () {
      totalVisits.textContent = 'Unavailable';
      liveCards.forEach(function (card) {
        card.querySelectorAll('[data-stat]').forEach(function (target) { target.textContent = 'Unavailable'; });
      });
      statsStatus.textContent = 'Live stats are temporarily unavailable. Use the game links to view current Roblox data.';
    }).finally(function () { statsBusy = false; });
  }
  updateLiveStats();
  window.setInterval(updateLiveStats, 60000);

  /* Connected particle background */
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
      ctx.fillStyle = 'rgba(226,229,233,.42)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill();
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) { ctx.strokeStyle = 'rgba(195,199,204,' + (0.16 * (1 - d / 130)) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      var dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 160) { ctx.strokeStyle = 'rgba(239,241,243,' + (0.22 * (1 - dm / 160)) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
    requestAnimationFrame(draw);
  }
  resize();
  if (!reduce) draw();
})();
