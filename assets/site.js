/* ==========================================================================
   ChauVB (chauvb.dev) — Progressive Enhancement Script
   Zero tracking, zero third-party calls.
   Default theme is Dark; light preference is stored locally in localStorage.
   ========================================================================== */
(function () {
  var STORAGE_KEY = 'chauvb-theme';
  var root = document.documentElement;
  var toggleBtn = document.getElementById('theme-toggle');

  function getTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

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
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
        /* ignore storage restrictions */
      }
      updateToggleUI(next);
    });
  }

  /* Optional interactive 404 pixel grid */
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

  /* Policy TOC scrollspy (works for both desktop split-pane .policy-main and mobile window scroll) */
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
