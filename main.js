(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var titles = {
    es: 'Hugo Castillo · Ingeniero de Automatización',
    en: 'Hugo Castillo · Automation Engineer'
  };

  function setLang(l) {
    root.lang = l;
    root.dataset.lang = l;
    document.title = root.getAttribute('data-title-' + l) || titles[l];
    try { localStorage.setItem('lang', l); } catch (e) {}
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }

  setLang(root.dataset.lang === 'en' ? 'en' : 'es');

  document.getElementById('lang-btn').addEventListener('click', function () {
    setLang(root.dataset.lang === 'es' ? 'en' : 'es');
  });

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var links = document.getElementById('nav-links');
  menuBtn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      links.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // System layers: tabs that swap the detail panel
  var layers = document.querySelector('[data-layers]');
  if (layers) {
    var tabs = layers.querySelectorAll('[data-layer]');
    var selectLayer = function (b) {
      var id = b.getAttribute('data-layer');
      Array.prototype.forEach.call(tabs, function (t) {
        var on = t === b;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', on);
      });
      Array.prototype.forEach.call(layers.querySelectorAll('[data-panel]'), function (p) {
        p.hidden = p.getAttribute('data-panel') !== id;
      });
    };
    layers.addEventListener('click', function (e) {
      var b = e.target.closest('[data-layer]');
      if (b) selectLayer(b);
    });
    layers.addEventListener('keydown', function (e) {
      var b = e.target.closest('[data-layer]');
      if (!b || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      var list = Array.prototype.slice.call(tabs), i = list.indexOf(b);
      var next = list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length];
      next.focus(); selectLayer(next); e.preventDefault();
    });
  }

  // Video tour: chapter list drives one player, captions follow the chapter
  var tour = document.querySelector('[data-tour]');
  if (tour) {
    var video = tour.querySelector('video');
    var chapters = Array.prototype.slice.call(tour.querySelectorAll('[data-src]'));
    var rate = 1.5;
    // Narrated chapters play with sound at 1x; subtitles follow the page language
    var voice = false;
    var speed = function () { return voice ? 1 : rate; };
    var showSubs = function () {
      Array.prototype.forEach.call(video.textTracks, function (t) {
        t.mode = t.language === root.dataset.lang ? 'showing' : 'disabled';
      });
    };
    // A data-src with "{lang}" has one narrated file per language
    var current = null;
    var srcFor = function (b) { return b.getAttribute('data-src').replace('{lang}', root.dataset.lang); };
    document.addEventListener('langchange', function () {
      showSubs();
      if (!current || current.getAttribute('data-src').indexOf('{lang}') < 0) return;
      var t = video.currentTime, playing = !video.paused;
      video.src = srcFor(current);
      video.addEventListener('loadedmetadata', function once() {
        video.removeEventListener('loadedmetadata', once);
        video.currentTime = t;
        if (playing) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      });
    });
    var playChapter = function (b, autoplay) {
      current = b;
      chapters.forEach(function (c) { c.classList.toggle('on', c === b); c.setAttribute('aria-current', c === b); });
      voice = b.hasAttribute('data-voice');
      video.muted = !voice;
      Array.prototype.slice.call(video.querySelectorAll('track')).forEach(function (t) { t.remove(); });
      var subs = b.getAttribute('data-subs');
      if (subs) {
        [['es', 'Español'], ['en', 'English']].forEach(function (l) {
          var t = document.createElement('track');
          t.kind = 'subtitles'; t.srclang = l[0]; t.label = l[1]; t.src = subs + '.' + l[0] + '.vtt';
          video.appendChild(t);
        });
      }
      video.src = srcFor(b);
      showSubs();
      video.playbackRate = speed();
      if (autoplay) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    };
    tour.addEventListener('click', function (e) {
      var c = e.target.closest('[data-src]');
      if (c) { playChapter(c, true); return; }
      var r = e.target.closest('[data-rate]');
      if (r) {
        rate = +r.getAttribute('data-rate');
        voice = false;
        video.playbackRate = rate;
        Array.prototype.forEach.call(tour.querySelectorAll('[data-rate]'), function (x) { x.setAttribute('aria-pressed', x === r); });
      }
    });
    video.addEventListener('loadedmetadata', function () { video.playbackRate = speed(); showSubs(); });
    video.addEventListener('ended', function () {
      var i = chapters.findIndex(function (c) { return c.classList.contains('on'); });
      if (i >= 0 && i < chapters.length - 1) playChapter(chapters[i + 1], true);
    });
    playChapter(chapters[0], false);
  }

  // Scroll progress bar
  var bar = document.querySelector('.scroll-progress');
  function onScroll() {
    var total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (total > 0 ? window.scrollY / total : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (!('IntersectionObserver' in window)) return;

  // Highlight the nav link of the section in view
  var navMap = {};
  Array.prototype.forEach.call(links.querySelectorAll('a[href^="#"]'), function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
  var navIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var a = navMap[e.target.id];
      if (a && e.isIntersecting) {
        Object.keys(navMap).forEach(function (k) { navMap[k].classList.remove('active'); });
        a.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(navMap).forEach(function (id) { var s = document.getElementById(id); if (s) navIO.observe(s); });

  // Count-up numbers
  function countUp(n) {
    var to = +n.getAttribute('data-to');
    if (reduced) { n.textContent = to; return; }
    var t0 = performance.now(), dur = 1100;
    (function tick(now) {
      var p = Math.min(1, (now - t0) / dur);
      n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  // Reveal on scroll (classes added by JS, so the page is fully visible without it)
  if (!reduced) {
    var targets = document.querySelectorAll('.section-title, .section-lead, .prose, .stat, .layers, .card, .panel, .step, .timeline > li, .skill, .contact-list');
    var revIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        revIO.unobserve(e.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(targets, function (t) {
      if (t.closest('.hero')) return;
      var sibs = t.parentElement ? Array.prototype.indexOf.call(t.parentElement.children, t) : 0;
      t.style.transitionDelay = Math.min(sibs, 5) * 60 + 'ms';
      t.classList.add('reveal');
      revIO.observe(t);
    });
  }
  var statIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      countUp(e.target);
      statIO.unobserve(e.target);
    });
  }, { threshold: 0.6 });
  Array.prototype.forEach.call(document.querySelectorAll('[data-to]'), function (n) { statIO.observe(n); });

  // Spotlight that follows the pointer on cards
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card, .skill');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  // Hero: status panel "boot" sequence
  var status = document.querySelector('.status-panel');
  if (status && !reduced) {
    Array.prototype.forEach.call(status.querySelectorAll('.kv > *'), function (n, i) {
      n.style.animationDelay = (250 + i * 55) + 'ms';
    });
    status.classList.add('boot');
  }

  // Hero: scrolling process trends drawn on a canvas
  var cv = document.querySelector('.hero-canvas');
  if (cv) {
    var ctx = cv.getContext('2d'), w = 0, h = 0, N = 180, running = true;
    var cs = getComputedStyle(root);
    var traces = [
      { c: cs.getPropertyValue('--accent').trim(), y: 0.30, a: 0.07, v: [], s: 0 },
      { c: cs.getPropertyValue('--ok').trim(), y: 0.55, a: 0.05, v: [], s: 0 },
      { c: cs.getPropertyValue('--info').trim(), y: 0.78, a: 0.06, v: [], s: 0 }
    ];
    var k = 0;
    function sample(tr, i) {
      k++;
      if (i === 0) return Math.sin(k * 0.035) * 0.8 + Math.sin(k * 0.011) * 0.4 + (Math.random() - 0.5) * 0.25;
      if (i === 1) { if (Math.random() < 0.02) tr.s = tr.s > 0 ? -0.7 : 0.7; return tr.s + (Math.random() - 0.5) * 0.15; }
      tr.s = Math.max(-1, Math.min(1, tr.s + (Math.random() - 0.5) * 0.25)); return tr.s;
    }
    traces.forEach(function (tr, i) { for (var j = 0; j < N; j++) tr.v.push(sample(tr, i)); });
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      traces.forEach(function (tr) {
        ctx.strokeStyle = tr.c; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5;
        ctx.beginPath();
        tr.v.forEach(function (v, j) {
          var px = w * j / (N - 1), py = h * tr.y - v * h * tr.a;
          if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        });
        ctx.stroke();
        var last = tr.v[N - 1];
        ctx.globalAlpha = 0.8; ctx.fillStyle = tr.c;
        ctx.beginPath(); ctx.arc(w - 2, h * tr.y - last * h * tr.a, 2.5, 0, 6.3); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    size(); draw();
    window.addEventListener('resize', function () { size(); draw(); });
    if (!reduced) {
      new IntersectionObserver(function (es) { running = es[0].isIntersecting; }).observe(cv);
      setInterval(function () {
        if (!running || document.hidden) return;
        traces.forEach(function (tr, i) { tr.v.shift(); tr.v.push(sample(tr, i)); });
        draw();
      }, 90);
    }
  }
})();
