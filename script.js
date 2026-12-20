(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  $('#year').textContent = new Date().getFullYear();

  var progress = $('#progress'), nav = $('#nav');
  function onScroll() {
    var h = document.documentElement;
    progress.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1) * 100) + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var menuToggle = $('#menuToggle');
  function setMenuOpen(open) {
    nav.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }
  menuToggle.addEventListener('click', function () { setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true'); });
  $$('.nav nav a').forEach(function (link) { link.addEventListener('click', function () { setMenuOpen(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') { setMenuOpen(false); menuToggle.focus(); }
  });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenuOpen(false); });
  window.addEventListener('resize', function () { if (innerWidth > 820) setMenuOpen(false); });

  var glow = $('#glow');
  window.addEventListener('mousemove', function (e) {
    glow.style.opacity = 1; glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
  });
  document.addEventListener('mouseleave', function () { glow.style.opacity = 0; });

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else $$('.reveal').forEach(function (el) { el.classList.add('in'); });

  function setCounter(el) {
    var end = +el.dataset.count, suffix = el.dataset.suffix || '', start;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / 1400, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    if (reduce) el.textContent = end + suffix; else requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { setCounter(en.target); cio.unobserve(en.target); } });
    });
    $$('[data-count]').forEach(function (el) { cio.observe(el); });
  } else $$('[data-count]').forEach(setCounter);

  var roles = ['QA Tester', 'Gameplay QA Tester', 'Release verification tester', 'Player experience tester'];
  var typed = $('#typed'), ri = 0, ci = 0, del = false;
  function type() {
    var word = roles[ri]; typed.textContent = word.slice(0, ci);
    if (!del && ci === word.length) { del = true; return setTimeout(type, 1500); }
    if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; }
    ci += del ? -1 : 1; setTimeout(type, del ? 40 : 85);
  }
  if (reduce) typed.textContent = roles[0]; else type();

  $$('.tilt').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
      if (!reduce) {
        var rx = ((y / r.height) - .5) * -8, ry = ((x / r.width) - .5) * 8;
        card.style.transform = 'perspective(800px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
      }
    });
    card.addEventListener('mouseleave', function () { card.style.transform = ''; });
  });
  if (!reduce) $$('.magnetic').forEach(function (b) {
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) * .25, y = (e.clientY - r.top - r.height / 2) * .35;
      b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
    b.addEventListener('mouseleave', function () { b.style.transform = ''; });
  });

  var info = {
    laptop: ['ASUS TUF Gaming A15', '8 GB RAM · 15.6-inch display.'],
    mobile: ['POCO X4 Pro 5G', '8 GB RAM · 256 GB storage · 6.67-inch FHD+ AMOLED display (up to 120 Hz) · Snapdragon 695 · Adreno 619 · 5,000 mAh battery · 67 W turbo charging.']
  };
  var panel = $('#device-panel'), pt = $('#pt'), pd = $('#pd'), tabs = $$('.tab');
  function setDevice(key) {
    panel.classList.add('swap');
    setTimeout(function () { pt.textContent = info[key][0]; pd.textContent = info[key][1]; panel.classList.remove('swap'); }, reduce ? 0 : 200);
  }
  function activateTab(tab, moveFocus) {
    tabs.forEach(function (item) {
      var selected = item === tab;
      item.classList.toggle('active', selected); item.setAttribute('aria-selected', selected ? 'true' : 'false'); item.setAttribute('tabindex', selected ? '0' : '-1');
    });
    panel.setAttribute('aria-labelledby', tab.id); setDevice(tab.dataset.d); if (moveFocus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activateTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var next = i;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      else return;
      e.preventDefault(); activateTab(tabs[next], true);
    });
  });
  pt.textContent = info.laptop[0]; pd.textContent = info.laptop[1];

  var copyButton = $('#copyDiscord'), copyState = $('#copyState');
  copyButton.addEventListener('click', function () {
    var value = copyButton.dataset.copy;
    function show(message) { copyState.textContent = message; setTimeout(function () { copyState.textContent = 'Copy'; }, 1800); }
    function fallback() {
      var field = document.createElement('textarea'); field.value = value; field.setAttribute('readonly', '');
      field.style.position = 'fixed'; field.style.opacity = '0'; document.body.appendChild(field); field.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(field); show(ok ? 'Copied' : 'Copy manually');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).then(function () { show('Copied'); }, fallback);
    else fallback();
  });

  /* Load public Roblox stats for every game card. */
  var liveCards = $$('.live-card');
  var totalVisits = $('#total-visits'), statsStatus = $('#stats-status'), numberFormat = new Intl.NumberFormat('en-US'), statsBusy = false;
  function apiJson(url) {
    return fetch('https://proxy.cors.dev/' + url, { cache: 'no-store', credentials: 'omit' }).then(function (response) {
      if (!response.ok) throw new Error('Roblox stats request failed'); return response.json();
    });
  }
  function updateLiveStats() {
    if (statsBusy || !liveCards.length) return; statsBusy = true;
    var ids = liveCards.map(function (card) { return card.dataset.universeId; }).join(',');
    Promise.all([
      apiJson('https://games.roblox.com/v1/games?universeIds=' + ids),
      apiJson('https://games.roblox.com/v1/games/votes?universeIds=' + ids).catch(function () { return { data: [] }; })
    ]).then(function (results) {
      var games = results[0].data || [], votes = results[1].data || [], sum = 0, found = 0;
      liveCards.forEach(function (card) {
        var game = games.filter(function (item) { return String(item.id) === card.dataset.universeId; })[0];
        if (!game) { card.querySelectorAll('[data-stat]').forEach(function (el) { el.textContent = 'Unavailable'; }); return; }
        sum += Number(game.visits) || 0; found++;
        var vote = votes.filter(function (item) { return String(item.id) === card.dataset.universeId; })[0] || {};
        var values = { visits: game.visits, playing: game.playing, favoritedCount: game.favoritedCount, upVotes: vote.upVotes, downVotes: vote.downVotes, maxPlayers: game.maxPlayers };
        Object.keys(values).forEach(function (key) {
          var el = card.querySelector('[data-stat="' + key + '"]');
          if (el) el.textContent = values[key] == null ? 'Unavailable' : numberFormat.format(values[key]);
        });
        var updated = card.querySelector('[data-stat="updated"]');
        if (updated && game.updated) updated.textContent = 'Last game update: ' + new Date(game.updated).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      });
      totalVisits.textContent = found ? numberFormat.format(sum) : 'Unavailable';
      statsStatus.textContent = found === liveCards.length
        ? 'Updated ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' · refreshes every minute'
        : 'Some public game stats are unavailable right now.';
    }).catch(function () {
      totalVisits.textContent = 'Unavailable';
      liveCards.forEach(function (card) { card.querySelectorAll('[data-stat]').forEach(function (el) { el.textContent = 'Unavailable'; }); });
      statsStatus.textContent = 'Live stats are temporarily unavailable. Use the game links to view current Roblox data.';
    }).finally(function () { statsBusy = false; });
  }
  updateLiveStats(); window.setInterval(updateLiveStats, 60000);

  var canvas = $('#bg'), ctx = canvas.getContext('2d'), W, H, points = [], mouse = { x: -999, y: -999 };
  function resize() {
    W = canvas.width = innerWidth; H = canvas.height = innerHeight;
    var count = Math.min(80, Math.floor(W * H / 20000)); points = [];
    for (var i = 0; i < count; i++) points.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
  }
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < points.length; i++) {
      var p = points[i]; p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = 'rgba(226,229,233,.42)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill();
      for (var j = i + 1; j < points.length; j++) {
        var q = points[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) { ctx.strokeStyle = 'rgba(195,199,204,' + (.16 * (1 - d / 130)) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      var dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 160) { ctx.strokeStyle = 'rgba(239,241,243,' + (.22 * (1 - dm / 160)) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
    requestAnimationFrame(draw);
  }
  resize(); if (!reduce) draw();
})();
