/* ==========================================================================
   ChauVB (chauvb.dev) — Pixel Seasons artwork
   Pure drawing code: cover landscape, card decorations, footer ground strip,
   logo accessories and section icons. No images, no network requests.
   Exposes window.ChauSeasonsArt; state handling lives in seasons.js.
   ========================================================================== */
(function () {
  /* ---------- Helpers ---------- */
  function rng(seed) {
    var s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function painter(canvas) {
    var g = canvas.getContext('2d');
    var api = {
      g: g,
      clear: function () { g.clearRect(0, 0, canvas.width, canvas.height); },
      rect: function (x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); },
      px: function (x, y, c) { api.rect(x, y, 1, 1, c); },
      disc: function (cx, cy, r, c) {
        for (var dy = -r; dy <= r; dy++) {
          for (var dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r + r * 0.6) api.px(cx + dx, cy + dy, c);
          }
        }
      },
      sprite: function (art, x, y) {
        for (var j = 0; j < art.rows.length; j++) {
          for (var i = 0; i < art.rows[j].length; i++) {
            var c = art.colors[art.rows[j][i]];
            if (c) api.px(x + i, y + j, c);
          }
        }
      }
    };
    return api;
  }

  function svg(art, size) {
    var w = art.rows[0].length, h = art.rows.length, out = '';
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var c = art.colors[art.rows[y][x]];
        if (c) out += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + c + '"/>';
      }
    }
    return '<svg width="' + w * size + '" height="' + h * size + '" viewBox="0 0 ' + w + ' ' + h +
      '" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' + out + '</svg>';
  }

  /* ---------- Sprites ---------- */
  var ART = {
    flower: { rows: ['.pp.pp.', 'pPPpPPp', '.pPyPp.', 'ppyYypp', '.pPyPp.', 'pPPpPPp', '.pp.pp.'],
      colors: { p: '#E879A6', P: '#F9A8D4', y: '#FACC15', Y: '#FEF08A' } },
    glasses: { rows: ['.KKKKKK..KKKKKK.', 'KKbwbbKKKKbwbbKK', 'KKbbbbK..KbbbbKK', '.KbbbK....KbbbK.', '..KKK......KKK..'],
      colors: { K: '#F472B6', b: '#38BDF8', w: '#F0F9FF' } },
    maple: { rows: ['....O....', '...OOO...', '.O.OYO.O.', 'OOOOYOOOO', '.OOYoYOO.', '..OOoOO..', '.OOOoOOO.', '....o....', '....o....'],
      colors: { O: '#EA580C', Y: '#F59E0B', o: '#7C2D12' } },
    beanie: { rows: ['......WW......', '.....WWWW.....', '......WW......', '....RRRRRR....', '...RRrRRrRR...', '..RrRRrRRrRR..', '.RRRRRRRRRRRR.', 'WWWWWWWWWWWWWW', 'WwWwWwWwWwWwWw'],
      colors: { R: '#DC2626', r: '#991B1B', W: '#F1F5F9', w: '#CBD5E1' } },
    sun: { rows: ['y..y..y', '.yyyyy.', '.yYYYy.', 'yyYYYyy', '.yYYYy.', '.yyyyy.', 'y..y..y'],
      colors: { y: '#F59E0B', Y: '#FDE68A' } },
    flake: { rows: ['...w...', '.w.w.w.', '..www..', 'wwwWwww', '..www..', '.w.w.w.', '...w...'],
      colors: { w: '#93C5FD', W: '#FFFFFF' } },
    star: { rows: ['...s...', '..sSs..', 'sssSsss', '.sSSSs.', '..sSs..', '.ss.ss.', 's.....s'],
      colors: { s: '#F97316', S: '#FDBA74' } },
    shell: { rows: ['.wWw.', 'wWwWw', 'wWwWw', '.www.'], colors: { w: '#F5D0C5', W: '#E9A89A' } },
    mushroom: { rows: ['.RRR.', 'RWRRR', 'RRRWR', '..w..', '..w..'], colors: { R: '#DC2626', W: '#FFFFFF', w: '#F5F5F4' } }
  };

  var LEAF_ROWS = [
    ['..O..', '.OOO.', 'OOYOO', '.OoO.', '..o..'],
    ['.OO..', 'OOYO.', '.OOOo'],
    ['..OO', '.OYO', 'OOO.', 'o...']
  ];
  var LEAF_COLORS = [
    { O: '#EA580C', Y: '#FDBA74', o: '#7C2D12' },
    { O: '#DC2626', Y: '#F87171', o: '#7F1D1D' },
    { O: '#D97706', Y: '#FCD34D', o: '#78350F' }
  ];
  function leaf(shape, color) { return { rows: LEAF_ROWS[shape % 3], colors: LEAF_COLORS[color % 3] }; }

  var ACCESSORY = { spring: ['flower', 4], summer: ['glasses', 3], autumn: ['maple', 3], winter: ['beanie', 4] };
  var ICON = { spring: 'flower', summer: 'sun', autumn: 'maple', winter: 'flake' };

  /* ---------- Palettes ---------- */
  var PALETTE = {
    spring: {
      dark: { sky: ['#0E1626', '#14203A', '#1C2B4A', '#27385A'], far: '#22364A', near: '#2C4A3C', ground: '#355E40', ground2: '#447A4C',
        trunk: '#4A3326', canopy: ['#B5617F', '#D987A6', '#F5B8CE'] },
      light: { sky: ['#A9D8F0', '#BCE2F4', '#D0EAF7', '#E4F3FA'], far: '#B4D7C2', near: '#97C795', ground: '#78B867', ground2: '#8DCB78',
        trunk: '#7A5236', canopy: ['#E585A8', '#F4A9C4', '#FFD6E5'] }
    },
    summer: {
      dark: { sky: ['#0B1530', '#111D42', '#182654', '#213066'], sea: '#163A5C', sea2: '#2A5E86', sand: '#6B5A3C', sand2: '#81704C',
        trunk: '#5A4030', canopy: ['#1F5E3A', '#2D7A4A', '#3E9A5C'] },
      light: { sky: ['#6EC1EC', '#84CBF0', '#9DD6F4', '#B8E2F7'], sea: '#2E8BC8', sea2: '#7CC4EE', sand: '#E8D29A', sand2: '#F2E0B0',
        trunk: '#8A5E3C', canopy: ['#2F8A4C', '#3FA65C', '#5CC274'] }
    },
    autumn: {
      dark: { sky: ['#120F1C', '#181423', '#1F192B', '#2A2033'], far: '#3A2E2E', near: '#4A3826', ground: '#5E4526', ground2: '#76572E',
        trunk: '#3E2A1E', canopy: ['#9A3412', '#C2581C', '#E08A2E'], canopy2: ['#8A6A12', '#B58A1E', '#D9AE3A'] },
      light: { sky: ['#F5D9B8', '#F7E1C6', '#F9E9D4', '#FBF1E3'], far: '#E7C79E', near: '#D9AE73', ground: '#C99554', ground2: '#D9A866',
        trunk: '#6B4428', canopy: ['#C2410C', '#EA6A1F', '#F59E4B'], canopy2: ['#B7862A', '#D9A832', '#F2C85A'] }
    },
    winter: {
      dark: { sky: ['#0A0F1C', '#0E1626', '#131D31', '#18253D'], far: '#2A3A52', near: '#6F8299', ground: '#AEBBCB', ground2: '#C9D3DF',
        pine: '#173A2E', pine2: '#21503E', snow: '#DCE4EE' },
      light: { sky: ['#C9DCEC', '#D3E2F0', '#DDE9F4', '#E7EFF7'], far: '#B5C8DA', near: '#DCE6F0', ground: '#F1F5F9', ground2: '#FFFFFF',
        pine: '#2F5D4A', pine2: '#3F7860', snow: '#FFFFFF' }
    }
  };

  /* ---------- Shared scenery pieces ---------- */
  function sky(d, W, H, p) {
    var n = p.sky.length, band = Math.ceil(H * 0.75 / n);
    d.rect(0, 0, W, H, p.sky[n - 1]);
    for (var i = 0; i < n; i++) {
      d.rect(0, i * band, W, band, p.sky[i]);
      if (i === n - 1) continue;
      for (var x = 0; x < W; x += 4) d.px(x + (i % 2) * 2, (i + 1) * band - 1, p.sky[i + 1]);
    }
  }

  function nightSky(d, W, H, r, p) {
    for (var i = 0; i < W / 6; i++) {
      d.px(Math.floor(r() * W), Math.floor(r() * H * 0.5), r() < 0.3 ? '#FFFFFF' : '#7C8BA6');
    }
    var mx = Math.floor(W * 0.86), my = Math.floor(H * 0.25);
    d.disc(mx, my, 4, '#F1E9C6');
    d.disc(mx + 2, my - 1, 3, p.sky[0]);
  }

  function cloud(d, x, y) {
    d.rect(x + 2, y, 6, 1, '#FFFFFF');
    d.rect(x, y + 1, 11, 2, '#FFFFFF');
    d.rect(x + 1, y + 3, 8, 1, '#FFFFFF');
  }

  function hills(d, W, H, base, amp, f, ph, c) {
    for (var x = 0; x < W; x++) {
      var h = base + Math.round(Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.3 + ph * 2) * amp * 0.4);
      d.rect(x, h, 1, H - h, c);
    }
  }

  function speckle(d, W, y0, y1, r, colors, n) {
    for (var i = 0; i < n; i++) {
      d.px(Math.floor(r() * W), y0 + Math.floor(r() * (y1 - y0)), colors[i % colors.length]);
    }
  }

  function roundTree(d, r, x, gy, size, trunk, pal) {
    var rad = size[1], cy = gy - size[0] - rad + 3, off = Math.ceil(rad * 0.6);
    d.rect(x - 1, gy - size[0], 3, size[0], trunk);
    d.px(x - 2, gy - 1, trunk);
    d.px(x + 2, gy - 1, trunk);
    d.disc(x - off, cy + 1, rad - 2, pal[0]);
    d.disc(x + off, cy + 1, rad - 2, pal[0]);
    d.disc(x, cy - 1, rad - 1, pal[0]);
    d.disc(x - 1, cy - 2, rad - 3, pal[1]);
    d.disc(x - off - 1, cy, rad - 4, pal[1]);
    d.rect(x - 1, cy + rad - 3, 3, 2, trunk);
    for (var i = 0; i < rad * 3; i++) {
      d.px(x - rad + 1 + Math.floor(r() * rad * 1.6), cy - rad + 1 + Math.floor(r() * rad * 1.5), pal[2]);
    }
  }

  function pine(d, x, gy, h, colors) {
    var tier = Math.ceil(h / 3);
    d.rect(x, gy - 2, 1, 2, '#3E2A1E');
    for (var i = 0; i < h; i++) {
      var w = Math.floor((i % tier) * 0.9) + 1 + Math.floor(i / tier);
      var y = gy - 2 - h + i;
      d.rect(x - w, y, w * 2 + 1, 1, i % 2 ? colors[0] : colors[1]);
      if (i % tier === 0) d.rect(x - w, y, w + 1, 1, colors[2]);
    }
  }

  function palm(d, x, gy, h, p) {
    for (var k = 0; k < h; k++) {
      d.rect(x + Math.round(Math.sin(k / 6) * 3), gy - k, 2, 1, k % 3 ? p.trunk : '#3B2A1E');
    }
    var tx = x + Math.round(Math.sin(h / 6) * 3), ty = gy - h;
    var fronds = [[-1, 1], [1, 1], [-1, 0.3], [1, 0.3], [0.5, -0.6], [-0.5, -0.6]];
    fronds.forEach(function (f) {
      for (var k = 0; k < 9; k++) {
        var fx = tx + Math.round(f[0] * k), fy = ty + Math.round(f[1] * k * 0.5 + (k * k) / 14);
        d.rect(fx, fy, 2, 1, p.canopy[k < 3 ? 2 : k < 6 ? 1 : 0]);
        if (k > 2 && k < 7) d.px(fx, fy + 1, p.canopy[0]);
      }
    });
    d.disc(tx, ty, 1, '#5A3A1E');
  }

  /* ---------- Cover landscape ---------- */
  function coverSummer(d, W, H, r, p, light) {
    var gy = H - 6, seaY = Math.floor(H * 0.6), sunX = Math.floor(W * 0.7);
    if (light) {
      d.disc(sunX, Math.floor(H * 0.3), 5, '#FFE58A');
      cloud(d, Math.floor(W * 0.2), 5);
      cloud(d, Math.floor(W * 0.5), 9);
    }
    d.rect(0, seaY, W, H - seaY, p.sea);
    for (var i = 0; i < W / 3; i++) {
      d.rect(Math.floor(r() * W), seaY + 1 + Math.floor(r() * (gy - seaY - 2)), 2 + Math.floor(r() * 3), 1, p.sea2);
    }
    if (light) d.rect(sunX - 1, seaY, 3, gy - seaY, '#BFE6FA');
    else d.rect(Math.floor(W * 0.86) - 1, seaY, 2, gy - seaY, '#5C6F8F');
    sailboat(d, Math.floor(W * 0.42), seaY + 2);
    hills(d, W, H, gy, 1, 0.08, 1, p.sand);
    speckle(d, W, gy + 1, H, r, [p.sand2], W / 4);
    palm(d, Math.floor(W * 0.93), gy, 22, p);
    palm(d, Math.floor(W * 0.6), gy, 17, p);
  }

  function sailboat(d, x, y) {
    d.rect(x, y, 7, 1, '#4B3A2A');
    d.rect(x + 1, y + 1, 5, 1, '#4B3A2A');
    for (var s = 0; s < 6; s++) d.rect(x + 3 - Math.floor(s / 2), y - 1 - s, Math.floor(s / 2) + 1, 1, '#F8FAFC');
    d.rect(x + 3, y - 7, 1, 7, '#4B3A2A');
  }

  function coverLand(d, W, H, r, p, season, light) {
    var gy = H - 6;
    if (light && season !== 'winter') {
      cloud(d, Math.floor(W * 0.25), 4);
      cloud(d, Math.floor(W * 0.6), 8);
    }
    if (light) d.disc(Math.floor(W * 0.86), Math.floor(H * 0.25), 4, season === 'winter' ? '#FFF7D6' : '#FFE58A');
    hills(d, W, H, Math.floor(H * 0.55), 3, 0.05, 0.7, p.far);
    hills(d, W, H, Math.floor(H * 0.72), 2, 0.09, 2.1, p.near);
    hills(d, W, H, gy, 1, 0.12, 0.3, p.ground);
    speckle(d, W, gy + 1, H, r, [p.ground2], W / 3);
    if (season === 'spring') coverSpring(d, W, H, r, p, gy);
    else if (season === 'autumn') coverAutumn(d, W, H, r, p, gy);
    else coverWinter(d, W, H, r, p, gy);
  }

  function coverSpring(d, W, H, r, p, gy) {
    [[0.36, 5, 7], [0.5, 4, 5], [0.67, 6, 8], [0.82, 4, 5], [0.95, 5, 7]].forEach(function (t) {
      roundTree(d, r, Math.floor(W * t[0]), gy, [t[1], t[2]], p.trunk, p.canopy);
    });
    speckle(d, W, Math.floor(H * 0.2), gy, r, [p.canopy[1], p.canopy[2]], W / 8);
    speckle(d, W, gy, H, r, [p.canopy[2]], W / 6);
  }

  function coverAutumn(d, W, H, r, p, gy) {
    [[0.35, 5, 7, 0], [0.48, 4, 5, 1], [0.63, 6, 8, 0], [0.78, 4, 5, 1], [0.93, 5, 7, 0]].forEach(function (t) {
      roundTree(d, r, Math.floor(W * t[0]), gy, [t[1], t[2]], p.trunk, t[3] ? p.canopy2 : p.canopy);
    });
    speckle(d, W, gy, H, r, [p.canopy[1], p.canopy2[1], p.canopy[2]], W / 3);
    speckle(d, W, Math.floor(H * 0.3), gy, r, [p.canopy[2]], W / 14);
  }

  function coverWinter(d, W, H, r, p, gy) {
    [[0.3, 12], [0.36, 9], [0.58, 14], [0.64, 10], [0.9, 13], [0.96, 9]].forEach(function (t) {
      pine(d, Math.floor(W * t[0]), gy, t[1], [p.pine, p.pine2, p.snow]);
    });
    var sx = Math.floor(W * 0.76);
    d.disc(sx, gy - 3, 3, p.snow);
    d.disc(sx, gy - 8, 2, p.snow);
    d.px(sx - 1, gy - 9, '#1F2937');
    d.px(sx + 1, gy - 9, '#1F2937');
    d.px(sx, gy - 8, '#F97316');
    d.rect(sx - 2, gy - 11, 5, 1, '#1F2937');
    d.rect(sx - 1, gy - 13, 3, 2, '#1F2937');
    speckle(d, W, 0, gy, r, ['#FFFFFF'], W / 5);
  }

  function drawCover(canvas, season, light, scale) {
    var W = Math.ceil(canvas.clientWidth / scale), H = Math.ceil(canvas.clientHeight / scale);
    canvas.width = W;
    canvas.height = H;
    var d = painter(canvas), p = PALETTE[season][light ? 'light' : 'dark'];
    var r = rng(season.length * 7919 + 13);
    sky(d, W, H, p);
    if (!light) nightSky(d, W, H, r, p);
    if (season === 'summer') coverSummer(d, W, H, r, p, light);
    else coverLand(d, W, H, r, p, season, light);
  }

  /* ---------- Card decorations ---------- */
  var EDGE = 4; // art-pixel row where the card's top border sits

  function cardWinter(d, W, r, light) {
    var snow = light ? '#E3EAF3' : '#E2E8F0';
    var shade = light ? '#B6C6D8' : '#94A3B8';
    for (var x = 3; x < W - 3; x++) {
      var t = Math.max(2, 3 + Math.round(Math.sin(x * 0.17) * 1.1 + Math.sin(x * 0.05 + 1) * 0.9 + r() * 0.5));
      var end = Math.min(x - 3, W - 4 - x);
      if (end < 3) t = Math.min(t, end + 1);
      if (t < 1) continue;
      d.rect(x, EDGE - t + 1, 1, t, snow);
      if (light) d.px(x, EDGE - t, '#8DA4BF');
      d.px(x, EDGE + 1, shade);
    }
    for (var i = 0; i < Math.max(3, W / 40); i++) {
      var ix = 8 + Math.floor(r() * (W - 16)), len = 2 + Math.floor(r() * 3);
      for (var k = 0; k < len; k++) d.px(ix, EDGE + 1 + k, k === len - 1 ? shade : '#DBEAFE');
    }
  }

  function cardAutumn(d, W, r, light, idx) {
    var n = Math.max(3, Math.floor(W / 45));
    for (var i = 0; i < n; i++) {
      var art = leaf(Math.floor(r() * 3), i);
      d.sprite(art, 6 + Math.floor(r() * (W - 14)), EDGE + 1 - art.rows.length + (r() < 0.4 ? 2 : 1));
    }
    var cx = idx % 2 ? 10 : W - 14;
    d.sprite(leaf(0, idx), cx, EDGE - 3);
    d.sprite(leaf(1, idx + 2), cx + 4, EDGE - 1);
    d.sprite(leaf(2, idx + 1), cx - 3, EDGE - 1);
  }

  function cardSpring(d, W, r, light, idx) {
    var cols = ['#F9A8D4', '#F472B6', '#FBCFE8'];
    for (var i = 0; i < W / 30; i++) {
      var x = 5 + Math.floor(r() * (W - 10));
      d.rect(x, EDGE - (r() < 0.5 ? 0 : 1), 2, 1, cols[i % 3]);
      if (r() < 0.5) d.rect(x + 3 + Math.floor(r() * 6), EDGE + 2 + Math.floor(r() * 4), 2, 1, cols[(i + 1) % 3]);
    }
    var fx = [W - 13, Math.floor(W * 0.55), W - 24][idx % 3];
    d.rect(fx - 4, EDGE - 1, 2, 1, '#65A30D');
    d.px(fx - 2, EDGE, '#4D7C0F');
    d.sprite(ART.flower, fx, EDGE - 4);
  }

  function cardSummer(d, W, r, light, idx) {
    var x = [W - 14, W - 30, Math.floor(W * 0.6)][idx % 3];
    d.sprite(ART.star, x, EDGE - 5);
    d.sprite(ART.shell, idx % 2 ? x + 9 : x - 7, EDGE - 2);
  }

  var CARD_DRAW = { winter: cardWinter, autumn: cardAutumn, spring: cardSpring, summer: cardSummer };

  function drawCardDecor(canvas, season, light, scale, idx) {
    var W = Math.ceil(canvas.clientWidth / scale);
    canvas.width = W;
    canvas.height = 12;
    var d = painter(canvas);
    d.clear();
    CARD_DRAW[season](d, W, rng(97 + idx * 131 + season.length), light, idx);
  }

  /* ---------- Footer ground strip ---------- */
  var GROUND = {
    spring: { dark: ['#3B6B45', '#4F8A52', '#2C5236'], light: ['#7FBF6E', '#94CF7D', '#5FA052'] },
    summer: { dark: ['#81704C', '#9A8760', '#6B5A3C'], light: ['#E8D29A', '#F2E0B0', '#D4BA78'] },
    autumn: { dark: ['#76572E', '#8E6A36', '#5E4526'], light: ['#D9A866', '#E6BC7E', '#C08E4E'] },
    winter: { dark: ['#C9D3DF', '#E2E8F0', '#94A3B8'], light: ['#E8EEF5', '#9FB4CC', '#C3D2E2'] }
  };

  function ground(d, W, H, r, col) {
    var top = H - 4;
    for (var x = 0; x < W; x++) {
      var y = top + Math.round(Math.sin(x * 0.11) * 0.7 + Math.sin(x * 0.037 + 2) * 0.8);
      d.rect(x, y, 1, H - y, col[0]);
      d.px(x, y, col[1]);
      if (r() < 0.25) d.px(x, y + 2 + Math.floor(r() * 2), col[2]);
    }
    return top;
  }

  function footerSpring(d, W, top, r, light) {
    var petals = ['#F472B6', '#FFFFFF', '#FACC15', '#F9A8D4'];
    for (var x = 2; x < W - 2; x += 2 + Math.floor(r() * 3)) {
      var h = 1 + Math.floor(r() * 3);
      d.rect(x, top - h, 1, h, light ? '#4D9A3E' : '#5C9B55');
      if (r() >= 0.18) continue;
      var c = petals[Math.floor(r() * 4)], fy = top - h - 3;
      d.rect(x, top - h - 2, 1, 2, '#3F7F3A');
      d.px(x - 1, fy, c);
      d.px(x + 1, fy, c);
      d.px(x, fy - 1, c);
      d.px(x, fy + 1, c);
      d.px(x, fy, '#FDE047');
    }
  }

  function footerSummer(d, W, top, r) {
    var umbrellas = 0;
    for (var x = 10; x < W - 16; x += 28 + Math.floor(r() * 30)) {
      var k = r();
      if (k > 0.75 && umbrellas < 2) {
        umbrella(d, x, top);
        umbrellas++;
        x += 20;
      } else if (k < 0.4) d.sprite(ART.star, x, top - 5);
      else d.sprite(ART.shell, x, top - 3);
    }
  }

  function umbrella(d, x, top) {
    var widths = [3, 7, 11, 13, 13];
    d.rect(x, top - 13, 1, 13, '#78716C');
    for (var j = 0; j < widths.length; j++) {
      for (var i = 0; i < widths[j]; i++) {
        var cx = x - Math.floor(widths[j] / 2) + i;
        d.px(cx, top - 18 + j, Math.floor((cx - x + 7) / 3) % 2 ? '#FACC15' : '#EF4444');
      }
    }
    d.px(x - 6, top - 13, '#EF4444');
    d.px(x + 6, top - 13, '#EF4444');
  }

  function footerAutumn(d, W, top, r) {
    for (var x = 4; x < W - 6; x += 3 + Math.floor(r() * 6)) {
      d.sprite(leaf(Math.floor(r() * 3), Math.floor(r() * 3)), x, top - 2);
    }
    for (var m = 20; m < W - 10; m += 45 + Math.floor(r() * 40)) d.sprite(ART.mushroom, m, top - 5);
  }

  function footerWinter(d, W, top, r, light, col) {
    for (var x = 0; x < W; x += 30 + Math.floor(r() * 25)) {
      var w = 6 + Math.floor(r() * 8);
      for (var i = 0; i < w * 2; i++) {
        var h = Math.round(Math.sin(i / (w * 2) * Math.PI) * 2.5);
        d.rect(x + i, top - h, 1, h, col[0]);
        if (light && h > 0) d.px(x + i, top - h, col[1]);
      }
    }
    var colors = light ? ['#2F5D4A', '#3F7860', '#FFFFFF'] : ['#173A2E', '#21503E', '#FFFFFF'];
    for (var p = 16; p < W - 8; p += 50 + Math.floor(r() * 50)) pine(d, p, top + 1, 11 + Math.floor(r() * 5), colors);
  }

  var FOOTER_DRAW = { spring: footerSpring, summer: footerSummer, autumn: footerAutumn, winter: footerWinter };

  function drawFooter(canvas, season, light, scale) {
    var W = Math.ceil(canvas.clientWidth / scale), H = 26;
    canvas.width = W;
    canvas.height = H;
    var d = painter(canvas), col = GROUND[season][light ? 'light' : 'dark'];
    var r = rng(7 + season.length * 31);
    d.clear();
    var top = ground(d, W, H, r, col);
    FOOTER_DRAW[season](d, W, top, r, light, col);
  }

  /* ---------- Public API ---------- */
  window.ChauSeasonsArt = {
    drawCover: drawCover,
    drawCardDecor: drawCardDecor,
    drawFooter: drawFooter,
    accessorySVG: function (season) { var a = ACCESSORY[season]; return svg(ART[a[0]], a[1]); },
    iconSVG: function (season, size) { return svg(ART[ICON[season]], size || 2); }
  };
})();
