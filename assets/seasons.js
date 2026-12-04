/* ==========================================================================
   ChauVB (chauvb.dev) — Pixel Seasons controller
   - Season follows the calendar month (Mar–May, Jun–Aug, Sep–Nov, Dec–Feb).
   - One header button switches effects between Auto and Off
     (stored locally as localStorage "chauvb-season" = "off").
   - ?season=spring|summer|autumn|winter previews a season (not stored).
   - Respects prefers-reduced-motion and pauses while the tab is hidden.
   Zero tracking, zero third-party calls. Requires seasons-art.js.
   ========================================================================== */
(function () {
  var art = window.ChauSeasonsArt;
  if (!art) return;

  var STORAGE_KEY = 'chauvb-season';
  var SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  var SCALE = 3; // css px per art pixel
  var root = document.documentElement;
  var reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ---------- State ---------- */
  function monthSeason() {
    var m = new Date().getMonth();
    if (m >= 2 && m <= 4) return 'spring';
    if (m >= 5 && m <= 7) return 'summer';
    if (m >= 8 && m <= 10) return 'autumn';
    return 'winter';
  }

  function previewSeason() {
    var match = /[?&]season=([a-z]+)/.exec(window.location.search);
    return match && SEASONS.indexOf(match[1]) !== -1 ? match[1] : null;
  }

  function isOff() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'off';
    } catch (e) {
      return false;
    }
  }

  function setOff(off) {
    try {
      if (off) localStorage.setItem(STORAGE_KEY, 'off');
      else localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* ignore storage restrictions */ }
  }

  function currentSeason() {
    return previewSeason() || monthSeason();
  }

  function isLight() {
    return root.getAttribute('data-theme') === 'light';
  }

  /* ---------- Static decorations ---------- */
  function ensureCanvas(parent, className, first) {
    var c = parent.querySelector(':scope > .' + className);
    if (c) return c;
    c = document.createElement('canvas');
    c.className = className;
    c.setAttribute('aria-hidden', 'true');
    if (first) parent.insertBefore(c, parent.firstChild);
    else parent.appendChild(c);
    return c;
  }

  function renderAccessory(season) {
    var wrap = document.querySelector('.hero-avatar-wrap');
    if (!wrap) return;
    var el = wrap.querySelector('.season-accessory');
    if (!el) {
      el = document.createElement('span');
      el.setAttribute('aria-hidden', 'true');
      wrap.appendChild(el);
    }
    el.className = 'season-accessory season-accessory--' + season;
    el.innerHTML = art.accessorySVG(season);
  }

  function renderSectionIcons(season) {
    document.querySelectorAll('.section-title').forEach(function (title) {
      var icon = title.querySelector('.season-icon');
      if (!icon) {
        icon = document.createElement('span');
        icon.className = 'season-icon';
        icon.setAttribute('aria-hidden', 'true');
        title.insertBefore(icon, title.firstChild);
      }
      icon.innerHTML = art.iconSVG(season, 2);
    });
  }

  function renderStatic(season) {
    var light = isLight();
    var cover = document.querySelector('.season-cover canvas');
    if (cover) art.drawCover(cover, season, light, SCALE);

    document.querySelectorAll('.app-card, .contact-card').forEach(function (card, idx) {
      art.drawCardDecor(ensureCanvas(card, 'season-card-decor', false), season, light, SCALE, idx);
    });

    var footer = document.querySelector('.site-footer');
    if (footer) art.drawFooter(ensureCanvas(footer, 'season-footer-scene', true), season, light, SCALE);

    renderAccessory(season);
    renderSectionIcons(season);
  }

  /* ---------- Falling pixels ---------- */
  var PARTICLES = {
    spring: { colors: ['#F9A8D4', '#F472B6', '#FBCFE8'], vy: 0.5, vx: 0.35 },
    autumn: { colors: ['#EA580C', '#F59E0B', '#B45309'], vy: 0.6, vx: 0.3 },
    winter: { colors: ['#FFFFFF', '#E2E8F0', '#CBD5E1'], lightColors: ['#93C5FD', '#BFDBFE'], vy: 0.45, vx: 0.1 }
  };
  var fx = { canvas: null, ctx: null, list: [], raf: 0, season: null };

  function newParticle(cfg, anywhere) {
    var colors = isLight() && cfg.lightColors ? cfg.lightColors : cfg.colors;
    return {
      x: Math.random() * window.innerWidth,
      y: anywhere ? Math.random() * window.innerHeight : -10,
      size: Math.random() < 0.5 ? 4 : 6,
      phase: Math.random() * 6,
      vy: cfg.vy * (0.6 + Math.random() * 0.8),
      vx: cfg.vx * (0.4 + Math.random()),
      color: colors[Math.floor(Math.random() * colors.length)]
    };
  }

  function stopParticles() {
    if (fx.raf) window.cancelAnimationFrame(fx.raf);
    fx.raf = 0;
    if (fx.ctx) fx.ctx.clearRect(0, 0, fx.canvas.width, fx.canvas.height);
  }

  function startParticles(season) {
    stopParticles();
    fx.season = season;
    var cfg = PARTICLES[season];
    if (!cfg || reducedMotion.matches || document.hidden) return;
    if (!fx.canvas) {
      fx.canvas = ensureCanvas(document.body, 'season-particles', true);
      fx.ctx = fx.canvas.getContext('2d');
    }
    fx.canvas.width = window.innerWidth;
    fx.canvas.height = window.innerHeight;
    fx.list = [];
    var count = Math.min(18, Math.max(8, Math.floor(window.innerWidth / 80)));
    for (var i = 0; i < count; i++) fx.list.push(newParticle(cfg, true));
    fx.raf = window.requestAnimationFrame(tick);
  }

  function tick() {
    var cfg = PARTICLES[fx.season], ctx = fx.ctx;
    ctx.clearRect(0, 0, fx.canvas.width, fx.canvas.height);
    ctx.globalAlpha = isLight() ? 0.8 : 0.65;
    for (var i = 0; i < fx.list.length; i++) {
      var q = fx.list[i];
      q.phase += 0.02;
      q.y += q.vy;
      q.x += q.vx + Math.sin(q.phase) * 0.3;
      if (q.y > window.innerHeight + 10) {
        fx.list[i] = newParticle(cfg, false);
        continue;
      }
      if (q.x > window.innerWidth + 10) q.x = -10;
      var x = Math.round(q.x / 2) * 2, y = Math.round(q.y / 2) * 2;
      ctx.fillStyle = q.color;
      ctx.fillRect(x, y, q.size, q.size);
      if (q.size === 6 && fx.season !== 'winter') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(x, y, 2, 2);
      }
    }
    fx.raf = window.requestAnimationFrame(tick);
  }

  /* ---------- Toggle button ---------- */
  var toggle = document.getElementById('season-toggle');

  function updateToggle(season, off) {
    if (!toggle) return;
    var label = off ? toggle.getAttribute('data-label-off') : toggle.getAttribute('data-label-on');
    toggle.setAttribute('aria-pressed', String(!off));
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('title', label);
    var icon = toggle.querySelector('[data-season-icon]');
    if (icon) icon.innerHTML = art.iconSVG(season, 2);
  }

  /* ---------- Apply ---------- */
  function apply() {
    var season = currentSeason();
    var off = isOff() && !previewSeason();
    root.setAttribute('data-season', off ? 'off' : season);
    updateToggle(season, off);
    if (off) {
      stopParticles();
      return;
    }
    renderStatic(season);
    startParticles(season);
  }

  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      setOff(!isOff());
      apply();
    });
  }

  new MutationObserver(function () {
    if (root.getAttribute('data-season') !== 'off') {
      renderStatic(currentSeason());
      startParticles(currentSeason());
    }
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(apply, 150);
  });
  document.addEventListener('visibilitychange', function () {
    if (root.getAttribute('data-season') === 'off') return;
    if (document.hidden) stopParticles();
    else startParticles(currentSeason());
  });
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', apply);
  }

  apply();
})();
