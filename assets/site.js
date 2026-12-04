/* ==========================================================================
   ChauVB (chauvb.dev) — Progressive Enhancement & Subtle 4-Season Backdrop
   Zero tracking, zero third-party calls, 100% local calculation.
   - Core brand colors (text, cards, borders, green accent) never change.
   - Automatic 4-season backdrop by calendar month (Mar-May, Jun-Aug,
     Sep-Nov, Dec-Feb) with optional preview switcher in localStorage.
   - Privacy Policy pages (body.policy-page) stay 100% untouched & static.
   ========================================================================== */
(function () {
  var THEME_KEY = 'chauvb-theme';
  var SEASON_KEY = 'chauvb-season';
  var VALID_SEASONS = ['spring', 'summer', 'autumn', 'winter'];

  var root = document.documentElement;
  var body = document.body;
  var isPolicyPage = body && body.classList.contains('policy-page');
  var isEn = (root.getAttribute('lang') || '').toLowerCase().indexOf('en') === 0;

  /* --- 1. Season & Theme Helpers --- */
  function getAutoSeason() {
    var m = new Date().getMonth(); // 0 = Jan ... 11 = Dec
    if (m >= 2 && m <= 4) return 'spring'; // Mar - May
    if (m >= 5 && m <= 7) return 'summer'; // Jun - Aug
    if (m >= 8 && m <= 10) return 'autumn'; // Sep - Nov
    return 'winter'; // Dec - Feb
  }

  function getStoredSeasonPref() {
    try {
      var v = localStorage.getItem(SEASON_KEY);
      if (v === 'off' || v === 'auto' || VALID_SEASONS.indexOf(v) !== -1) {
        return v;
      }
    } catch (e) { /* ignore */ }
    return 'auto';
  }

  function resolveSeason(pref) {
    if (pref === 'off') return 'off';
    if (VALID_SEASONS.indexOf(pref) !== -1) return pref;
    return getAutoSeason();
  }

  function getTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function syncMetaThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    var bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (bg) meta.setAttribute('content', bg);
  }

  /* --- 2. Minimal Icons & Localization for Season Switcher --- */
  var SEASON_ICONS = {
    auto: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 1.8L11.9 7.1L17.2 9L11.9 10.9L10 16.2L8.1 10.9L2.8 9L8.1 7.1L10 1.8Z" fill="currentColor"/><circle cx="15.8" cy="4.2" r="1.4" fill="currentColor" opacity="0.7"/></svg>',
    spring: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="5.5" r="2.8" fill="#E3A7BC"/><circle cx="14.3" cy="8.6" r="2.8" fill="#F2CCD9"/><circle cx="12.6" cy="13.6" r="2.8" fill="#E3A7BC"/><circle cx="7.4" cy="13.6" r="2.8" fill="#F2CCD9"/><circle cx="5.7" cy="8.6" r="2.8" fill="#E3A7BC"/><circle cx="10" cy="10" r="1.9" fill="#EAB308" opacity="0.85"/></svg>',
    summer: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M2.5 13.5C4.6 12.1 6.7 12.1 8.8 13.5C10.9 14.9 13 14.9 15.1 13.5C16.2 12.8 17 12.6 17.8 12.8" stroke="#60A5FA" stroke-width="1.7" stroke-linecap="round"/><path d="M4.5 9.2C6.2 8.2 7.8 8.2 9.5 9.2C11.2 10.2 12.8 10.2 14.5 9.2" stroke="#93C5FD" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/></svg>',
    autumn: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.5L11.7 6.5L15.8 5.6L13.6 9.3L16.7 11.7L12.4 12.6L13 15.8L10 14L7 15.8L7.6 12.6L3.3 11.7L6.4 9.3L4.2 5.6L8.3 6.5L10 2.5Z" fill="#C99D73"/><path d="M10 14V17.8" stroke="#966D43" stroke-width="1.5" stroke-linecap="round"/></svg>',
    winter: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.5V17.5M3.5 6.2L16.5 13.8M16.5 6.2L3.5 13.8" stroke="#93C5FD" stroke-width="1.6" stroke-linecap="round"/></svg>',
    off: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6.2" stroke="currentColor" stroke-width="1.6" opacity="0.7"/><circle cx="10" cy="10" r="2.2" fill="var(--accent)"/></svg>'
  };

  var I18N = isEn ? {
    btnAria: 'Seasonal backdrop',
    short: { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter', off: 'Classic' },
    names: { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' },
    autoTitle: 'Automatic',
    autoSub: function (s) { return 'Now: ' + I18N.names[s]; },
    items: [
      { id: 'spring', title: 'Spring', sub: 'Mar – May · Soft blossoms' },
      { id: 'summer', title: 'Summer', sub: 'Jun – Aug · Calm ocean' },
      { id: 'autumn', title: 'Autumn', sub: 'Sep – Nov · Muted leaves' },
      { id: 'winter', title: 'Winter', sub: 'Dec – Feb · Soft snowfall' }
    ],
    offTitle: 'Off (Minimal)',
    offSub: 'Plain background, no effects'
  } : {
    btnAria: 'Nền theo mùa',
    short: { spring: 'Xuân', summer: 'Hạ', autumn: 'Thu', winter: 'Đông', off: 'Tắt nền' },
    names: { spring: 'Mùa xuân', summer: 'Mùa hè', autumn: 'Mùa thu', winter: 'Mùa đông' },
    autoTitle: 'Tự động theo năm',
    autoSub: function (s) { return 'Hiện tại: ' + I18N.names[s]; },
    items: [
      { id: 'spring', title: 'Mùa xuân', sub: 'Tháng 3 – 5 · Hoa đào dịu' },
      { id: 'summer', title: 'Mùa hè', sub: 'Tháng 6 – 8 · Biển êm dịu' },
      { id: 'autumn', title: 'Mùa thu', sub: 'Tháng 9 – 11 · Lá thu trầm' },
      { id: 'winter', title: 'Mùa đông', sub: 'Tháng 12 – 2 · Tuyết nhẹ' }
    ],
    offTitle: 'Tắt nền mùa',
    offSub: 'Nền trơn gốc, không hiệu ứng'
  };

  /* --- 3. Dark / Light Theme Toggle --- */
  var toggleBtn = document.getElementById('theme-toggle');

  function updateToggleUI(theme) {
    if (!toggleBtn) return;
    var isLight = theme === 'light';
    toggleBtn.setAttribute('aria-pressed', String(isLight));
    var icon = toggleBtn.querySelector('[data-theme-icon]');
    if (icon) {
      icon.textContent = isLight ? '🌙' : '☀️';
    }
    var labelDark = toggleBtn.getAttribute('data-label-dark') || 'Switch to dark theme';
    var labelLight = toggleBtn.getAttribute('data-label-light') || 'Switch to light theme';
    toggleBtn.setAttribute('aria-label', isLight ? labelDark : labelLight);
    toggleBtn.setAttribute('title', isLight ? labelDark : labelLight);
  }

  if (toggleBtn) {
    updateToggleUI(getTheme());
    toggleBtn.addEventListener('click', function () {
      var next = getTheme() === 'light' ? 'dark' : 'light';
      if (next === 'light') {
        root.setAttribute('data-theme', 'light');
      } else {
        root.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) { /* ignore */ }
      updateToggleUI(next);
      syncMetaThemeColor();
    });
  }

  /* --- 4. Sparse, Understated Ambient Canvas (Strictly Behind Cards) --- */
  var canvasEl = null;
  var ctx = null;
  var animId = 0;
  var particles = [];
  var activeParticleSeason = 'off';
  var viewW = 0;
  var viewH = 0;
  var reducedMotionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function ensureCanvas() {
    if (canvasEl || isPolicyPage) return;
    canvasEl = document.createElement('canvas');
    canvasEl.id = 'season-canvas';
    canvasEl.className = 'season-canvas';
    canvasEl.setAttribute('aria-hidden', 'true');
    body.insertBefore(canvasEl, body.firstChild);
    ctx = canvasEl.getContext('2d');
    resizeCanvas();
  }

  function resizeCanvas() {
    if (!canvasEl || !ctx) return;
    viewW = window.innerWidth || document.documentElement.clientWidth || 1024;
    viewH = window.innerHeight || document.documentElement.clientHeight || 768;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = Math.floor(viewW * dpr);
    canvasEl.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticle(season, randomY) {
    var p = {
      x: Math.random() * viewW,
      y: randomY ? Math.random() * viewH : -16 - Math.random() * 32,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.018
    };

    if (season === 'winter') {
      p.kind = 'snow';
      p.r = 1.4 + Math.random() * 2.1;
      p.vy = 0.35 + Math.random() * 0.55;
      p.vx = (Math.random() - 0.5) * 0.25;
      p.sway = 0.28 + Math.random() * 0.35;
      p.alpha = 0.22 + Math.random() * 0.24;
    } else if (season === 'spring') {
      p.kind = 'petal';
      p.r = 3.2 + Math.random() * 2.4;
      p.vy = 0.32 + Math.random() * 0.45;
      p.vx = 0.20 + Math.random() * 0.32;
      p.sway = 0.42 + Math.random() * 0.38;
      p.alpha = 0.26 + Math.random() * 0.22;
      p.color = Math.random() < 0.5 ? '#D6A5B5' : '#EBC3D0';
    } else if (season === 'summer') {
      p.kind = 'mote';
      p.y = randomY ? Math.random() * viewH : viewH + 10;
      p.r = 1.3 + Math.random() * 1.9;
      p.vy = -(0.16 + Math.random() * 0.26);
      p.vx = (Math.random() - 0.5) * 0.18;
      p.sway = 0.2 + Math.random() * 0.24;
      p.alpha = 0.16 + Math.random() * 0.20;
      p.color = Math.random() < 0.6 ? '#93C5FD' : '#D9B382';
    } else if (season === 'autumn') {
      p.kind = 'leaf';
      p.r = 3.8 + Math.random() * 2.6;
      p.vy = 0.38 + Math.random() * 0.48;
      p.vx = 0.16 + Math.random() * 0.30;
      p.sway = 0.45 + Math.random() * 0.40;
      p.alpha = 0.28 + Math.random() * 0.22;
      p.color = Math.random() < 0.5 ? '#B58652' : '#9E6B47';
    }
    return p;
  }

  function seedParticles(season) {
    particles = [];
    if (!viewW || !viewH) resizeCanvas();
    var count = Math.min(16, Math.max(8, Math.floor(viewW / 95)));
    for (var i = 0; i < count; i++) {
      particles.push(createParticle(season, true));
    }
  }

  function renderFrame() {
    if (!ctx || activeParticleSeason === 'off' || document.hidden || reducedMotionMQ.matches) {
      animId = 0;
      return;
    }

    ctx.clearRect(0, 0, viewW, viewH);
    var isLight = getTheme() === 'light';

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.phase += 0.015;
      p.rot += p.rotSpeed;
      p.x += p.vx + Math.sin(p.phase) * p.sway;
      p.y += p.vy;

      if (activeParticleSeason === 'summer') {
        if (p.y < -14) {
          p.y = viewH + 10;
          p.x = Math.random() * viewW;
        }
      } else if (p.y > viewH + 18) {
        particles[i] = createParticle(activeParticleSeason, false);
        continue;
      }
      if (p.x > viewW + 18) p.x = -14;
      if (p.x < -18) p.x = viewW + 14;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;

      if (p.kind === 'snow') {
        ctx.fillStyle = isLight ? '#94B4D1' : '#CBD5E1';
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'mote') {
        var pulse = 0.55 + 0.45 * Math.sin(p.phase * 1.4);
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'petal' || p.kind === 'leaf') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.54, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    animId = window.requestAnimationFrame(renderFrame);
  }

  function stopParticles() {
    if (animId) {
      window.cancelAnimationFrame(animId);
      animId = 0;
    }
    if (ctx && viewW && viewH) {
      ctx.clearRect(0, 0, viewW, viewH);
    }
  }

  function updateParticles(season) {
    activeParticleSeason = season;
    if (isPolicyPage || season === 'off' || reducedMotionMQ.matches) {
      stopParticles();
      return;
    }
    ensureCanvas();
    seedParticles(season);
    if (!animId && !document.hidden) {
      animId = window.requestAnimationFrame(renderFrame);
    }
  }

  /* --- 5. Season Switcher UI Controller --- */
  var seasonBtn = document.getElementById('season-toggle');
  var seasonMenu = document.getElementById('season-menu');
  var currentPref = getStoredSeasonPref();

  function renderSeasonMenu(pref, resolved) {
    if (!seasonBtn) return;
    var iconSlot = seasonBtn.querySelector('[data-season-icon]');
    var labelSlot = seasonBtn.querySelector('[data-season-label]');
    var displayKey = resolved === 'off' ? 'off' : resolved;

    if (iconSlot) iconSlot.innerHTML = SEASON_ICONS[displayKey] || SEASON_ICONS.winter;
    if (labelSlot) labelSlot.textContent = I18N.short[displayKey] || '';
    var fullTitle = I18N.btnAria + ': ' + (pref === 'auto' ? I18N.autoTitle + ' (' + I18N.names[getAutoSeason()] + ')' : (I18N.names[resolved] || I18N.offTitle));
    seasonBtn.setAttribute('aria-label', fullTitle);
    seasonBtn.setAttribute('title', fullTitle);

    if (!seasonMenu) return;
    var autoNow = getAutoSeason();
    var rows = [
      { id: 'auto', icon: SEASON_ICONS.auto, title: I18N.autoTitle, sub: I18N.autoSub(autoNow) }
    ];
    I18N.items.forEach(function (it) {
      rows.push({ id: it.id, icon: SEASON_ICONS[it.id], title: it.title, sub: it.sub });
    });

    var html = '';
    rows.forEach(function (r) {
      var checked = pref === r.id;
      html +=
        '<button type="button" class="season-option" role="menuitemradio" id="season-opt-' + r.id + '" data-season-choice="' + r.id + '" aria-checked="' + String(checked) + '">' +
          '<span class="season-opt-icon" aria-hidden="true">' + r.icon + '</span>' +
          '<span class="season-opt-text"><span>' + r.title + '</span><span class="season-opt-sub">' + r.sub + '</span></span>' +
          '<span class="season-opt-check" aria-hidden="true">✓</span>' +
        '</button>';
    });
    html += '<div class="season-menu-sep" role="separator"></div>';
    var offChecked = pref === 'off';
    html +=
      '<button type="button" class="season-option" role="menuitemradio" id="season-opt-off" data-season-choice="off" aria-checked="' + String(offChecked) + '">' +
        '<span class="season-opt-icon" aria-hidden="true">' + SEASON_ICONS.off + '</span>' +
        '<span class="season-opt-text"><span>' + I18N.offTitle + '</span><span class="season-opt-sub">' + I18N.offSub + '</span></span>' +
        '<span class="season-opt-check" aria-hidden="true">✓</span>' +
      '</button>';

    seasonMenu.innerHTML = html;
  }

  function applySeasonPreference(pref, persist) {
    currentPref = pref;
    var resolved = resolveSeason(pref);
    root.setAttribute('data-season', resolved);

    if (persist) {
      try {
        if (pref === 'auto') {
          localStorage.removeItem(SEASON_KEY);
        } else {
          localStorage.setItem(SEASON_KEY, pref);
        }
      } catch (e) { /* ignore */ }
    }

    syncMetaThemeColor();
    renderSeasonMenu(pref, resolved);
    updateParticles(resolved);
  }

  function closeSeasonMenu(returnFocus) {
    if (!seasonMenu || !seasonBtn) return;
    seasonMenu.hidden = true;
    seasonBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) seasonBtn.focus();
  }

  if (seasonBtn && seasonMenu) {
    seasonBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = seasonMenu.hidden;
      seasonMenu.hidden = !willOpen;
      seasonBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        var activeOpt = seasonMenu.querySelector('[aria-checked="true"]') || seasonMenu.querySelector('.season-option');
        if (activeOpt) activeOpt.focus();
      }
    });

    seasonMenu.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-season-choice]');
      if (!btn) return;
      var choice = btn.getAttribute('data-season-choice');
      applySeasonPreference(choice, true);
      closeSeasonMenu(e.detail === 0);
    });

    seasonMenu.addEventListener('keydown', function (e) {
      var opts = Array.prototype.slice.call(seasonMenu.querySelectorAll('.season-option'));
      if (!opts.length) return;
      var idx = opts.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        opts[(idx + 1) % opts.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        opts[(idx - 1 + opts.length) % opts.length].focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSeasonMenu(true);
      }
    });

    document.addEventListener('click', function (e) {
      if (!seasonMenu.hidden && !seasonMenu.contains(e.target) && !seasonBtn.contains(e.target)) {
        closeSeasonMenu(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !seasonMenu.hidden) {
        closeSeasonMenu(true);
      }
    });
  }

  /* Initialize season state & listeners */
  if (!isPolicyPage) {
    applySeasonPreference(currentPref, false);

    window.addEventListener('resize', function () {
      resizeCanvas();
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopParticles();
      } else if (activeParticleSeason !== 'off' && !reducedMotionMQ.matches && !animId) {
        animId = window.requestAnimationFrame(renderFrame);
      }
    });

    if (reducedMotionMQ.addEventListener) {
      reducedMotionMQ.addEventListener('change', function () {
        updateParticles(resolveSeason(currentPref));
      });
    }
  } else {
    syncMetaThemeColor();
  }

  /* --- 8. Interactive 404 Pixel Grid --- */
  var grid = document.getElementById('pixel-grid-404');
  if (grid) {
    grid.addEventListener('click', function (e) {
      var cell = e.target.closest('.px-cell');
      if (!cell) return;
      var next = cell.getAttribute('data-on') === '1' ? '0' : '1';
      cell.setAttribute('data-on', next);
      cell.setAttribute('aria-pressed', next === '1' ? 'true' : 'false');
    });
  }

  /* --- 9. Policy TOC Scrollspy --- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.policy-toc a[href^="#"]'));
  if (tocLinks.length) {
    var policyMain = document.querySelector('.policy-main');
    var sections = [];
    tocLinks.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var el = id ? document.getElementById(id) : null;
      if (el) sections.push({ id: id, el: el, link: link });
    });

    if (sections.length) {
      var lockedId = null;

      var isPaneScrollable = function () {
        if (!policyMain) return false;
        var style = window.getComputedStyle(policyMain);
        return (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          policyMain.scrollHeight > policyMain.clientHeight + 4;
      };

      var setActive = function (activeId) {
        sections.forEach(function (item) {
          var isMatch = item.id === activeId;
          item.link.classList.toggle('is-active', isMatch);
          if (isMatch) {
            item.link.setAttribute('aria-current', 'location');
          } else {
            item.link.removeAttribute('aria-current');
          }
        });
      };

      var updateActive = function () {
        if (lockedId) {
          setActive(lockedId);
          return;
        }

        if (isPaneScrollable()) {
          var paneRect = policyMain.getBoundingClientRect();
          if (policyMain.scrollHeight - (policyMain.scrollTop + policyMain.clientHeight) <= 24) {
            setActive(sections[sections.length - 1].id);
            return;
          }
          var paneOffset = paneRect.top + 48;
          var paneCurrent = sections[0].id;
          for (var j = 0; j < sections.length; j++) {
            if (sections[j].el.getBoundingClientRect().top <= paneOffset) {
              paneCurrent = sections[j].id;
            } else {
              break;
            }
          }
          setActive(paneCurrent);
          return;
        }

        var scrollBottom = window.innerHeight + window.scrollY;
        var docHeight = document.documentElement.scrollHeight;
        if (docHeight - scrollBottom <= 24) {
          setActive(sections[sections.length - 1].id);
          return;
        }

        var offset = 120;
        var current = sections[0].id;
        for (var i = 0; i < sections.length; i++) {
          if (sections[i].el.getBoundingClientRect().top <= offset) {
            current = sections[i].id;
          } else {
            break;
          }
        }
        setActive(current);
      };

      sections.forEach(function (item) {
        item.link.addEventListener('click', function () {
          lockedId = item.id;
          setActive(item.id);
        });
      });

      var unlockOnManualScroll = function () {
        if (lockedId) {
          lockedId = null;
        }
      };

      var ticking = false;
      var onScroll = function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          updateActive();
          ticking = false;
        });
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      window.addEventListener('wheel', unlockOnManualScroll, { passive: true });
      window.addEventListener('touchmove', unlockOnManualScroll, { passive: true });
      window.addEventListener('keydown', function (e) {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].indexOf(e.key) !== -1) {
          unlockOnManualScroll();
        }
      });
      if (policyMain) {
        policyMain.addEventListener('scroll', onScroll, { passive: true });
        policyMain.addEventListener('pointerdown', unlockOnManualScroll, { passive: true });
      }
      window.addEventListener('hashchange', function () {
        var hashId = window.location.hash ? window.location.hash.slice(1) : '';
        if (hashId && sections.some(function (s) { return s.id === hashId; })) {
          lockedId = hashId;
        }
        updateActive();
      });
      updateActive();
    }
  }
})();
