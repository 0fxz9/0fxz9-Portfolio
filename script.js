(function () {
  'use strict';
  try {
    var pageUrl = new URL(window.location.href);
    if (pageUrl.searchParams.has('v')) {
      pageUrl.searchParams.delete('v');
      window.history.replaceState(window.history.state, '', pageUrl.pathname + pageUrl.search + pageUrl.hash);
    }
  } catch (ignore) {}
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
    laptop: {
      title: 'Laptop',
      intro: 'Laptop testing covers keyboard and mouse controls, longer sessions, performance checks, and wide desktop layouts.',
      description: 'Desktop QA checks for performance, keyboard input, and full-size layouts.',
      specs: [
        ['Memory', '8 GB DDR5-4800'],
        ['Processor', 'AMD Ryzen 7 7435HS · 8 cores / 16 threads · up to 4.5 GHz'],
        ['Graphics', 'NVIDIA GeForce RTX 3050 Laptop GPU · 4 GB GDDR6 · up to 75 W'],
        ['Display', '15.6-inch FHD IPS · 1920 × 1080 · 144 Hz'],
        ['Storage', '512 GB M.2 PCIe 4.0 NVMe SSD'],
        ['Connectivity', 'Wi-Fi 6 · Bluetooth 5.2 · Gigabit Ethernet'],
        ['Battery', '48 Wh · 3-cell'],
        ['Ports', 'HDMI 2.1 · USB-C DisplayPort · 3 × USB-A · Ethernet · 3.5 mm audio'],
        ['Operating system', 'Windows 10 Home Single Language']
      ]
    },
    mobile: {
      title: 'Mobile',
      intro: 'Mobile testing covers touch input, compact layouts, readability, and performance on a portable screen.',
      description: 'Phones are among the most-used devices, and smaller screens reveal layout, input, and readability issues.',
      specs: [
        ['Memory', '8 GB LPDDR4X RAM'],
        ['Storage', '256 GB UFS 2.2'],
        ['Processor', 'Snapdragon 695 5G · 8-core Kryo 660 · up to 2.2 GHz'],
        ['Graphics', 'Adreno 619'],
        ['Display', '6.67-inch FHD+ AMOLED · 2400 × 1080 · up to 120 Hz'],
        ['Battery', '5,000 mAh · 67 W turbo charging'],
        ['Connectivity', '5G · Wi-Fi 5 · Bluetooth 5.1']
      ]
    }
  };
  var panel = $('#device-panel'), pt = $('#pt'), pd = $('#pd'), deviceIntro = $('#device-intro'), deviceSpecs = $('#device-specs');
  function setDevice(k) {
    deviceIntro.textContent = info[k].intro;
    panel.classList.add('swap');
    setTimeout(function () {
      pt.textContent = info[k].title;
      pd.textContent = info[k].description;
      deviceIntro.textContent = info[k].intro;
      deviceSpecs.textContent = '';
      info[k].specs.forEach(function (spec) {
        var item = document.createElement('div'), label = document.createElement('dt'), value = document.createElement('dd');
        label.textContent = spec[0]; value.textContent = spec[1]; item.appendChild(label); item.appendChild(value); deviceSpecs.appendChild(item);
      });
      panel.classList.remove('swap');
    }, reduce ? 0 : 200);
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
  setDevice('laptop');

  /* Refresh public Roblox game and group data every minute. */
  var liveCards = $$('.live-card'), groupCards = $$('.group-card[data-group-id]');
  var statsStatus = $('#stats-status');
  var groupVisitTargets = [$('#group-visits-total'), $('#group-visits-summary')].filter(function (target) { return !!target; });
  var numberFormat = new Intl.NumberFormat('en-US');
  var statsBusy = false, groupStatsBusy = false;
  var API_TIMEOUT_MS = 8000;
  function apiJson(url, attempt) {
    attempt = attempt || 0;
    var controller = new AbortController();
    var timeoutId = window.setTimeout(function () { controller.abort(); }, API_TIMEOUT_MS);
    return fetch('https://proxy.cors.dev/' + url, {
      cache: 'no-store',
      credentials: 'omit',
      signal: controller.signal
    }).then(function (response) {
      if (!response.ok) throw new Error('Roblox stats request failed');
      return response.json();
    }).finally(function () {
      window.clearTimeout(timeoutId);
    }).catch(function (error) {
      if (attempt >= 2) throw error;
      return new Promise(function (resolve) { window.setTimeout(resolve, 350 * (attempt + 1)); }).then(function () {
        return apiJson(url, attempt + 1);
      });
    });
  }

  function updateLiveStats() {
    if (statsBusy || !liveCards.length) return;
    statsBusy = true;
    var universeIds = liveCards.map(function (card) { return card.dataset.universeId; }).join(',');
    Promise.all([
      apiJson('https://games.roblox.com/v1/games?universeIds=' + universeIds),
      apiJson('https://games.roblox.com/v1/games/votes?universeIds=' + universeIds).catch(function () { return { data: [] }; })
    ]).then(function (results) {
      var games = results[0].data || [], votes = results[1].data || [], foundCount = 0;
      liveCards.forEach(function (card) {
        var game = games.filter(function (item) { return String(item.id) === card.dataset.universeId; })[0];
        if (!game) {
          card.querySelectorAll('[data-stat]').forEach(function (target) { target.textContent = 'Unavailable'; });
          return;
        }
        foundCount++;
        var vote = votes.filter(function (item) { return String(item.id) === card.dataset.universeId; })[0] || {};
        var values = { visits: game.visits, playing: game.playing, favoritedCount: game.favoritedCount, upVotes: vote.upVotes, downVotes: vote.downVotes, maxPlayers: game.maxPlayers };
        Object.keys(values).forEach(function (key) {
          var target = card.querySelector('[data-stat="' + key + '"]');
          if (target) target.textContent = values[key] == null ? 'Unavailable' : numberFormat.format(values[key]);
        });
        var updated = card.querySelector('[data-stat="updated"]');
        if (updated && game.updated) updated.textContent = 'Last game update: ' + new Date(game.updated).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      });
      statsStatus.textContent = foundCount === liveCards.length
        ? 'Updated ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' · refreshes every 15 seconds'
        : 'Some public game stats are unavailable right now.';
    }).catch(function () {
      statsStatus.textContent = 'Live game stats are temporarily unavailable.';
    }).finally(function () { statsBusy = false; });
  }
  function fetchGroupGames(groupId) {
    var baseUrl = 'https://games.roblox.com/v2/groups/' + groupId + '/games?accessFilter=2&limit=100&sortOrder=Asc';
    function readPage(cursor, games, pageNumber) {
      var url = baseUrl + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '');
      return apiJson(url).then(function (page) {
        if (!page || !Array.isArray(page.data)) throw new Error('Group games response was invalid');
        games = games.concat(page.data);
        if (!page.nextPageCursor) return { data: games, complete: true };
        if (pageNumber >= 10) return { data: games, complete: false };
        return readPage(page.nextPageCursor, games, pageNumber + 1);
      });
    }
    return readPage('', [], 1);
  }
  function updateCommunityStats() {
    if (groupStatsBusy || !groupCards.length) return;
    groupStatsBusy = true;
    var roleRequest = apiJson('https://groups.roblox.com/v2/users/1347211978/groups/roles').catch(function () { return { data: [] }; });
    var groupRequests = groupCards.map(function (card) {
      return Promise.all([
        apiJson('https://groups.roblox.com/v1/groups/' + card.dataset.groupId).catch(function () { return null; }),
        fetchGroupGames(card.dataset.groupId).catch(function () { return null; })
      ]).then(function (results) {
        return { group: results[0], games: results[1] };
      });
    });
    Promise.all([roleRequest, Promise.all(groupRequests)]).then(function (results) {
      var roles = results[0].data || [], groupData = results[1], combinedVisits = 0;
      var completeGameData = true, seenGames = Object.create(null);
      groupCards.forEach(function (card, index) {
        var record = groupData[index], group = record.group, games = record.games;
        var roleTarget = card.querySelector('[data-group-role]');
        var membersTarget = card.querySelector('[data-group-members]');
        if (membersTarget) membersTarget.textContent = group && group.memberCount != null ? numberFormat.format(group.memberCount) : 'Unavailable';
        if (roleTarget) {
          var membership = roles.filter(function (entry) {
            return entry.group && String(entry.group.id) === card.dataset.groupId;
          })[0];
          if (membership && membership.role) roleTarget.textContent = membership.role.name;
          else roleTarget.hidden = true;
        }
        if (!games || !Array.isArray(games.data) || !games.complete) completeGameData = false;
        else games.data.forEach(function (game) {
          var gameId = String(game.id || '');
          if (gameId && !seenGames[gameId]) {
            seenGames[gameId] = true;
            combinedVisits += Number(game.placeVisits) || 0;
          }
        });
      });
      var displayValue = completeGameData ? numberFormat.format(combinedVisits) : 'Unavailable';
      groupVisitTargets.forEach(function (target) { target.textContent = displayValue; });
    }).catch(function () {
      groupCards.forEach(function (card) {
        var membersTarget = card.querySelector('[data-group-members]');
        if (membersTarget) membersTarget.textContent = 'Unavailable';
      });
      groupVisitTargets.forEach(function (target) { target.textContent = 'Unavailable'; });
    }).finally(function () { groupStatsBusy = false; });
  }

  function reviewField(body, label) {
    var lines = String(body || '').replace(/\\r\\n?/g, '\\n').split('\\n');
    var contentStart = -1;
    for (var i = 0; i < lines.length; i++) {
      var header = lines[i].match(/^###\\s+(.+?)\\s*$/);
      if (header && header[1].trim() === label) { contentStart = i + 1; break; }
    }
    if (contentStart < 0) return '';
    var content = [], insideFence = false;
    for (var j = contentStart; j < lines.length; j++) {
      if (/^\\s*`{3}/.test(lines[j])) insideFence = !insideFence;
      if (!insideFence && /^###\\s+/.test(lines[j])) break;
      content.push(lines[j]);
    }
    return content.join('\\n').trim();
  }
  function reviewRobloxUsername(body) {
    var value = reviewField(body, 'Roblox username')
      || reviewField(body, 'Public identifier (Roblox, Discord, or city/country)');
    value = value.replace(/^@/, '').trim();
    return /^[A-Za-z0-9_]{3,20}$/.test(value) ? value : '';
  }
  var robloxProfileCache = Object.create(null);
  function lookupRobloxProfile(username) {
    var key = username.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(robloxProfileCache, key)) return robloxProfileCache[key];
    var lookup = apiJson('https://users.roblox.com/v1/users/search?keyword=' + encodeURIComponent(username) + '&limit=10').then(function (result) {
      var users = result && Array.isArray(result.data) ? result.data : [];
      var exact = users.filter(function (user) {
        return user && typeof user.name === 'string' && user.name.toLowerCase() === key && /^\\d+$/.test(String(user.id));
      })[0];
      if (!exact) return null;
      return 'https://www.roblox.com/users/' + String(exact.id) + '/profile';
    }).then(function (profileUrl) {
      if (profileUrl) robloxProfileCache[key] = Promise.resolve(profileUrl);
      else delete robloxProfileCache[key];
      return profileUrl;
    }).catch(function () {
      delete robloxProfileCache[key];
      return null;
    });
    robloxProfileCache[key] = lookup;
    return lookup;
  }
  var reviewsBusy = false;
  function updateReviews() {
    var reviewList = $('#review-list'), reviewsStatus = $('#reviews-status');
    if (!reviewList || !reviewsStatus || reviewsBusy) return;
    reviewsBusy = true;
    reviewList.setAttribute('aria-busy', 'true');
    var controller = new AbortController();
    var timeoutId = window.setTimeout(function () { controller.abort(); }, API_TIMEOUT_MS);
    fetch('https://api.github.com/repos/0fxz9/0fxz9-Portfolio/issues?state=closed&per_page=100&sort=updated&direction=desc', {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: controller.signal
    }).then(function (response) {
      if (!response.ok) throw new Error('Review list request failed');
      return response.json();
    }).finally(function () {
      window.clearTimeout(timeoutId);
    }).then(function (issues) {
      var approved = (Array.isArray(issues) ? issues : []).filter(function (issue) {
        return !issue.pull_request && issue.state === 'closed' && /^\\[Portfolio review\\]/i.test(issue.title || '');
      }).map(function (issue) {
        var publication = reviewField(issue.body, 'Publication');
        var legacyConsent = /-\\s*\\[x\\]\\s*I agree that this review and identifier may be published if approved\\./i.test(publication);
        var currentConsent = /-\\s*\\[x\\]\\s*I agree that my Roblox username and review may be shown on the portfolio if approved\\./i.test(publication);
        var review = reviewField(issue.body, 'Your review')
          .replace(/^\\x60{3}(?:text)?[ \\t]*\\r?\\n([\\s\\S]*?)\\r?\\n\\x60{3}\\s*$/i, '$1')
          .trim();
        return {
          issue: issue,
          consent: legacyConsent || currentConsent,
          username: reviewRobloxUsername(issue.body),
          review: review
        };
      }).filter(function (item) {
        return item.issue.state_reason === 'completed' && item.consent && item.username && item.review;
      });
      return Promise.all(approved.map(function (item) {
        return lookupRobloxProfile(item.username).then(function (profileUrl) {
          item.profileUrl = profileUrl;
          return item;
        });
      }));
    }).then(function (approved) {
      while (reviewList.firstChild) reviewList.removeChild(reviewList.firstChild);
      approved.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'card review-card';
        var tag = document.createElement('span');
        tag.className = 'num';
        tag.textContent = 'APPROVED REVIEW';
        var name = document.createElement('h3');
        var identity = document.createElement('p');
        identity.className = 'meta review-identity';
        identity.textContent = 'Roblox account';
        if (item.profileUrl) {
          var nameLink = document.createElement('a');
          nameLink.href = item.profileUrl;
          nameLink.target = '_blank';
          nameLink.rel = 'noopener noreferrer';
          nameLink.style.color = 'inherit';
          nameLink.style.textDecoration = 'none';
          nameLink.textContent = item.username;
          name.appendChild(nameLink);
        } else {
          name.textContent = item.username;
        }
        var quote = document.createElement('p');
        quote.className = 'review-quote';
        quote.textContent = item.review;
        card.appendChild(tag);
        card.appendChild(name);
        card.appendChild(identity);
        card.appendChild(quote);
        if (item.profileUrl) {
          var profileLink = document.createElement('a');
          profileLink.className = 'review-source';
          profileLink.href = item.profileUrl;
          profileLink.target = '_blank';
          profileLink.rel = 'noopener noreferrer';
          profileLink.textContent = 'Roblox profile ↗';
          card.appendChild(profileLink);
        }
        reviewList.appendChild(card);
      });
      reviewList.setAttribute('aria-busy', 'false');
      reviewsStatus.textContent = approved.length
        ? numberFormat.format(approved.length) + (approved.length === 1 ? ' approved review.' : ' approved reviews.')
        : 'No approved reviews yet. Be the first to share feedback.';
    }).catch(function () {
      reviewList.setAttribute('aria-busy', 'false');
      reviewsStatus.textContent = 'Approved reviews are temporarily unavailable. You can still submit a review.';
    }).finally(function () { reviewsBusy = false; });
  }
  updateLiveStats(); updateCommunityStats(); updateReviews();
  window.setInterval(updateLiveStats, 15000);
  window.setInterval(updateCommunityStats, 30000);
  window.setInterval(updateReviews, 300000);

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
