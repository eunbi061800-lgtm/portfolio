/* ATELIER DOYEON — interaction layer. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- navigation ---------- */
  var nav = $('.nav');
  var progress = $('.progress i');
  var atFooter = false;
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('scrolled', y > 24);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    }
    var bar = $('.dl-bar');
    if (bar) bar.classList.toggle('show', y > 320 && !atFooter);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* hide the Doorlit bar while the footer is in view */
  var footerEl = $('.footer');
  if (footerEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        atFooter = en.isIntersecting;
        onScroll();
      });
    }, { threshold: 0.02 }).observe(footerEl);
  }

  /* mobile menu */
  var burger = $('.burger');
  var menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.classList.toggle('open', open);
    document.body.classList.toggle('is-locked', open);
    $$('.menu a', menu).forEach(function (a, i) {
      a.style.transitionDelay = open ? (0.18 + i * 0.06) + 's' : '0s';
    });
  }
  if (burger) burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setMenu(false); closeModal(); }
  });

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$('[data-reveal], [data-stagger]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        if (el.hasAttribute('data-stagger')) {
          var d = parseFloat(el.getAttribute('data-stagger')) || 90;
          $$(':scope > *', el).forEach(function (child, i) {
            child.style.transitionDelay = (i * d) + 'ms';
          });
        }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- count up ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1600;
    var t0 = performance.now();
    function tick(now) {
      var p = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(tick);
  }
  var counters = $$('[data-count]');
  if (counters.length) {
    if ('IntersectionObserver' in window && !reduce) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(function (el) { el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || ''); });
    }
  }

  /* ---------- pointer glow ---------- */
  if (fine && !reduce) {
    var glow = document.createElement('div');
    glow.className = 'glow';
    document.body.appendChild(glow);
    var tx = window.innerWidth / 2, ty = window.innerHeight / 2, cx = tx, cy = ty;
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY; glow.classList.add('on');
    }, { passive: true });
    (function loop() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      glow.style.transform = 'translate(' + (cx - 300) + 'px,' + (cy - 300) + 'px)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- 3D tilt ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach(function (el) {
      var max = parseFloat(el.getAttribute('data-tilt')) || 5;
      el.style.transformStyle = 'preserve-3d';
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = 'transform .1s linear';
        el.style.transform = 'perspective(900px) rotateY(' + (px * max).toFixed(2) + 'deg) rotateX(' + (-py * max).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1)';
        el.style.transform = 'perspective(900px) rotateY(0) rotateX(0)';
      });
    });
  }

  /* ---------- parallax ---------- */
  var paras = $$('[data-parallax]');
  if (paras.length && !reduce) {
    var ticking = false;
    function para() {
      paras.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.12;
        var r = el.getBoundingClientRect();
        var mid = r.top + r.height / 2 - window.innerHeight / 2;
        var max = r.height * 0.05;
        var off = Math.max(-max, Math.min(max, -mid * speed));
        el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(para); }
    }, { passive: true });
    para();
  }

  /* ---------- video autoplay assurance ---------- */
  $$('video[data-auto]').forEach(function (v) {
    v.muted = true; v.playsInline = true;
    var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    tryPlay();
    v.addEventListener('canplay', tryPlay, { once: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) v.pause(); else tryPlay();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) tryPlay(); else v.pause(); });
      }, { threshold: 0.15 }).observe(v);
    }
  });

  /* ---------- modal (projects) ---------- */
  var modal = $('#project-modal');
  var lastFocus = null;
  function openModal(id) {
    if (!modal || !window.PROJECT_DATA) return;
    var d = window.PROJECT_DATA[id];
    if (!d) return;
    lastFocus = document.activeElement;
    $('#m-img').src = d.img;
    $('#m-img').alt = d.title + ' 공간 사진';
    $('#m-cat').textContent = d.catLabel;
    $('#m-title').textContent = d.title;
    $('#m-sub').textContent = d.sub;
    $('#m-desc').textContent = d.desc;
    $('#m-area').textContent = d.area;
    $('#m-period').textContent = d.period;
    $('#m-place').textContent = d.place;
    $('#m-year').textContent = d.year;
    $('#m-concept').textContent = d.concept;
    var tags = $('#m-tags'); tags.innerHTML = '';
    d.tags.forEach(function (t) { var s = document.createElement('span'); s.textContent = t; tags.appendChild(s); });
    modal.dataset.current = id;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    setTimeout(function () { $('#m-close').focus(); }, 120);
  }
  window.openProject = openModal;
  function closeModal() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (lastFocus) lastFocus.focus();
  }
  window.closeProjectModal = closeModal;
  if (modal) {
    $('#m-close').addEventListener('click', closeModal);
    $('.backdrop', modal).addEventListener('click', closeModal);
    $('#m-prev').addEventListener('click', function () { step(-1); });
    $('#m-next').addEventListener('click', function () { step(1); });
    function step(dir) {
      var keys = Object.keys(window.PROJECT_DATA);
      var i = keys.indexOf(modal.dataset.current);
      var n = (i + dir + keys.length) % keys.length;
      openModal(keys[n]);
    }
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
  }

  /* ---------- toast ---------- */
  window.toast = function (msg) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('show'); }, 2400);
  };

  /* ---------- year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  document.documentElement.classList.add('js-ready');
})();
