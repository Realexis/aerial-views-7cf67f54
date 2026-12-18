(function () {
  'use strict';
  var all = window.BUILDINGS || [];
  var app = document.getElementById('app');
  var chosen = {};              // which round is showing, per building
  var level = {};               // which v03 level (A, B, C) is in the slider, per building
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ICON = {
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h7v5H4zM13 5h7v5h-7zM4 13h16v6H4z"/></svg>',
    grip: '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M18 16l-6 6 6 6M26 16l6 6-6 6"/></svg>'
  };
  function img(p, alt, lazy) {
    return '<img src="' + p.src + '" width="' + p.w + '" height="' + p.h + '" alt="' + alt + '"' + (lazy ? ' loading="lazy"' : '') + '>';
  }
  function picture(p, alt, full, extra, lazy) {
    return '<button type="button" class="open ' + (extra || '') + '" data-full="' + (full || p).src + '" aria-label="' + alt + ', full screen">' + img(p, alt, lazy) + '</button>';
  }
  function last(list) { return list[list.length - 1]; }
  function link(b) { return '#/' + b.slug; }
  function here() { return all.findIndex(function (b) { return link(b) === location.hash; }); }
  // a round can leave out the stand-alone picture when it did not change: then the one before it is shown
  function aloneOf(b, v) {
    for (var i = b.versions.indexOf(v); i >= 0; i--) if (b.versions[i].alone) return b.versions[i].alone;
    return null;
  }

  function home() {
    document.title = 'Five buildings';
    app.innerHTML = '<div class="home">' + all.map(function (b) {
      return '<a class="tile" href="' + link(b) + '"><span class="tile-picture" style="display:block">' + img(last(b.versions).tile, '') + '</span><span class="tile-name">' + b.name + '</span></a>';
    }).join('') + '</div>';
  }

  function building(i, keepPlace) {
    var b = all[i], n = all.length, before = all[(i + n - 1) % n], after = all[(i + 1) % n];
    var v = b.versions.find(function (x) { return x.v === chosen[b.slug]; }) || last(b.versions);
    var alone = aloneOf(b, v), many = b.versions.length > 1;
    document.title = b.name;
    app.innerHTML =
      '<header class="bar"><h1>' + b.name + '</h1><nav aria-label="Buildings">' +
        '<a class="icon" href="#/" aria-label="All buildings" title="All buildings">' + ICON.grid + '</a>' +
        '<a class="icon" href="' + link(before) + '" aria-label="' + before.name + '" title="' + before.name + '">' + ICON.left + '</a>' +
        '<a class="icon" href="' + link(after) + '" aria-label="' + after.name + '" title="' + after.name + '">' + ICON.right + '</a></nav></header>' +
      levels(b) +
      picture(v.photo, b.name + ' in the aerial photo', null, 'hero') +
      (many ? '<div class="rounds" role="group" aria-label="Version">' + b.versions.map(function (x) {
        return '<button type="button" data-round="' + x.v + '" aria-pressed="' + (x === v) + '">' + x.v + '</button>';
      }).join('') + '</div>' : '') +
      '<section class="part"><div class="compare" style="--x:50%" data-left="' + b.original.full.src + '" data-right="' + v.photo.src + '">' +
        img(b.original.close || b.original.full, 'Original photo') +
        '<div class="over">' + img(v.close || v.photo, 'With ' + b.name) + '</div>' +
        '<div class="handle" role="slider" tabindex="0" aria-label="Compare" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">' + ICON.grip + '</div></div>' +
        '<div class="ends"><span>Original photo</span><span>With the building</span></div></section>' +
      (alone ? '<section class="part alone">' + picture(alone, b.name + ' alone', null, 'board', true) + '</section>' : '') +
      (many ? '<section class="part"><div class="pair">' + b.versions.map(function (x) {
        return '<figure>' + picture(x.close || x.photo, b.name + ' ' + x.v, x.photo, '', true) + '<figcaption>' + x.v + '</figcaption></figure>';
      }).join('') + '</div></section>' : '') +
      '<nav class="onward" aria-label="More buildings"><a href="' + link(before) + '">' + ICON.left + before.name + '</a><a href="' + link(after) + '">' + after.name + ICON.right + '</a></nav>';
    app.querySelectorAll('.compare').forEach(function (box) { compare(box, keepPlace); });
  }

  /* Leigh feedback round: A / B / C side by side, then a slider against the version chosen before */
  function levels(b) {
    var d = (window.LEVELS || {})[b.slug];
    if (!d) return '';
    var cur = d.levels.find(function (x) { return x.L === level[b.slug]; }) || d.levels[0];
    return '<section class="part levels"><div class="trio">' + d.levels.map(function (x) {
        return '<figure>' + picture(x.close, b.name + ' ' + x.L, x.photo) + '<figcaption>' + x.L + '</figcaption></figure>';
      }).join('') + '</div>' +
      '<div class="trio alone3">' + d.levels.map(function (x) {
        return '<figure>' + picture(x.alone, b.name + ' ' + x.L + ' alone', null, 'board', true) + '</figure>';
      }).join('') + '</div></section>' +
      '<section class="part"><div class="rounds" role="group" aria-label="Level">' + d.levels.map(function (x) {
        return '<button type="button" data-level="' + x.L + '" aria-pressed="' + (x === cur) + '">' + x.L + '</button>';
      }).join('') + '</div>' +
      '<div class="compare" style="--x:50%" data-left="' + d.prev.photo.src + '" data-right="' + cur.photo.src + '">' +
        img(d.prev.close, b.name + ' ' + d.prev.v) +
        '<div class="over">' + img(cur.close, b.name + ' ' + cur.L) + '</div>' +
        '<div class="handle" role="slider" tabindex="0" aria-label="Compare" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">' + ICON.grip + '</div></div>' +
      '<div class="ends"><span>' + d.prev.v + '</span><span>' + cur.L + '</span></div></section>';
  }

  /* drag to compare; a plain click opens the side that was clicked */
  function compare(box, still) {
    var handle = box.querySelector('.handle'), x = 50, down = null, touched = false;
    function set(p) {
      x = Math.max(0, Math.min(100, p));
      box.style.setProperty('--x', x + '%');
      handle.setAttribute('aria-valuenow', Math.round(x));
    }
    function at(e) { var r = box.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
    box.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      touched = true; down = { x: e.clientX, y: e.clientY, moved: false, grip: handle.contains(e.target) };
      box.setPointerCapture(e.pointerId); e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - down.x) > 4) down.moved = true;
      if (down.moved) set(at(e));
    });
    box.addEventListener('pointerup', function (e) {
      if (down && !down.moved && !down.grip) viewer.open(at(e) < x ? box.dataset.left : box.dataset.right, false, e);
      down = null;
    });
    box.addEventListener('pointercancel', function () { down = null; });
    handle.addEventListener('keydown', function (e) {
      var step = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[e.key];
      if (step) { touched = true; set(x + step); e.preventDefault(); e.stopPropagation(); }
    });
    if (still || calm) return;
    // one slow sweep when the comparison first comes into view: the building appears
    set(100);
    new IntersectionObserver(function (seen, watch) {
      if (!seen[0].isIntersecting) return;
      watch.disconnect();
      var t0 = null;
      requestAnimationFrame(function go(t) {
        if (touched || !box.isConnected) return;
        t0 = t0 || t; var k = Math.min(1, (t - t0) / 1600), s = 1 - Math.pow(1 - k, 3);
        set(100 - 50 * s);
        if (k < 1) requestAnimationFrame(go);
      });
    }, { threshold: .45 }).observe(box);
  }

  /* full screen: opens fitted, click for real size, drag to move, wheel to zoom */
  var viewer = (function () {
    var root = document.getElementById('viewer'), stage = root.querySelector('.viewer-stage'), pic = stage.querySelector('img'), shut = root.querySelector('.viewer-close');
    var fit = 1, s = 1, x = 0, y = 0, from = null, points = {}, drag = null, pinch = null;
    function real() { return Math.max(1 / (window.devicePixelRatio || 1), fit * 1.6); }
    function draw() {
      var W = stage.clientWidth, H = stage.clientHeight, w = pic.naturalWidth * s, h = pic.naturalHeight * s;
      x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, x));
      y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, y));
      pic.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
      stage.classList.toggle('close-up', s > fit * 1.01);
    }
    function refit() { if (root.hidden || !pic.naturalWidth) return; fit = Math.min(stage.clientWidth / pic.naturalWidth, stage.clientHeight / pic.naturalHeight); s = fit; draw(); }
    function zoom(to, cx, cy) { to = Math.max(fit, Math.min(Math.max(real() * 3, fit), to)); x = cx - (cx - x) * to / s; y = cy - (cy - y) * to / s; s = to; draw(); }
    pic.addEventListener('load', function () { refit(); pic.style.visibility = 'visible'; });
    addEventListener('resize', refit);
    stage.addEventListener('wheel', function (e) { e.preventDefault(); zoom(s * Math.exp(-e.deltaY * .0016), e.clientX, e.clientY); }, { passive: false });
    stage.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      stage.setPointerCapture(e.pointerId); points[e.pointerId] = e;
      var ids = Object.keys(points);
      if (ids.length === 2) { var a = points[ids[0]], b = points[ids[1]]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: s }; drag = null; }
      else drag = { px: e.clientX, py: e.clientY, x: x, y: y, moved: false };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!points[e.pointerId]) return;
      points[e.pointerId] = e;
      var ids = Object.keys(points);
      if (pinch && ids.length === 2) { var a = points[ids[0]], b = points[ids[1]]; zoom(pinch.s * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); return; }
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.px, e.clientY - drag.py) > 4) { drag.moved = true; stage.classList.add('moving'); }
      if (drag.moved) { x = drag.x + e.clientX - drag.px; y = drag.y + e.clientY - drag.py; draw(); }
    });
    function up(e) {
      delete points[e.pointerId]; stage.classList.remove('moving');
      if (pinch) { if (!Object.keys(points).length) pinch = null; return; }
      if (e.type === 'pointerup' && drag && !drag.moved) { if (s > fit * 1.01) { s = fit; draw(); } else zoom(real(), e.clientX, e.clientY); }
      drag = null;
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    function close() { if (root.hidden) return; root.hidden = true; document.body.classList.remove('viewing'); pic.removeAttribute('src'); if (from && from.focus) from.focus({ preventScroll: true }); }
    shut.addEventListener('click', close);
    return {
      open: function (src, board) {
        from = document.activeElement; root.classList.toggle('on-board', !!board); pic.style.visibility = 'hidden';
        root.hidden = false; document.body.classList.add('viewing'); pic.src = src; shut.focus({ preventScroll: true });
      },
      close: close,
      isOpen: function () { return !root.hidden; }
    };
  })();

  app.addEventListener('click', function (e) {
    var o = e.target.closest('.open'), r = e.target.closest('[data-round]'), l = e.target.closest('[data-level]');
    if (l) {
      var k = here(); level[all[k].slug] = l.dataset.level; building(k, true);
      var back = app.querySelector('[data-level="' + l.dataset.level + '"]'); if (back) back.focus({ preventScroll: true });
      return;
    }
    if (o) viewer.open(o.dataset.full, o.classList.contains('board'));
    if (r) {
      var i = here(); chosen[all[i].slug] = r.dataset.round; building(i, true);
      var again = app.querySelector('[data-round="' + r.dataset.round + '"]'); if (again) again.focus({ preventScroll: true });
    }
  });
  addEventListener('keydown', function (e) {
    if (viewer.isOpen()) { if (e.key === 'Escape') viewer.close(); if (e.key === 'Tab') e.preventDefault(); return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var i = here(), n = all.length;
    if (e.key === 'ArrowRight') location.hash = link(all[(i + 1) % n]);
    else if (e.key === 'ArrowLeft') location.hash = link(all[i < 0 ? n - 1 : (i + n - 1) % n]);
    else if (e.key === 'Escape' && i >= 0) location.hash = '#/';
  });
  function show() { viewer.close(); var i = here(); if (i < 0) home(); else building(i); scrollTo(0, 0); }
  addEventListener('hashchange', function () { show(); app.focus({ preventScroll: true }); });
  show();
})();
