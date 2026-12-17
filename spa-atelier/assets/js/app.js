/* MAISON DE LUNA — portfolio sample interactions */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header state ---------- */
  var head = document.getElementById('site-head');
  var heroMedia = document.querySelector('.hero-media img');
  var spaceBg = document.querySelector('.space-bg img');
  var steps = document.querySelector('.steps');
  var stepsFill = steps ? steps.querySelector('.fill') : null;
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (head) head.classList.toggle('is-stuck', y > 40);

    if (!reduce) {
      if (heroMedia && y < window.innerHeight * 1.2) {
        heroMedia.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
      }
      if (spaceBg) {
        var r = spaceBg.parentNode.getBoundingClientRect();
        var vh = window.innerHeight;
        if (r.bottom > 0 && r.top < vh) {
          var p = (vh - r.top) / (vh + r.height);
          spaceBg.style.transform = 'translate3d(0,' + ((p - 0.5) * -60).toFixed(1) + 'px,0)';
        }
      }
    }

    if (steps && stepsFill) {
      var sr = steps.getBoundingClientRect();
      var vh2 = window.innerHeight;
      var total = steps.offsetHeight - 16;
      var passed = Math.min(Math.max(vh2 * 0.72 - sr.top, 0), total);
      stepsFill.style.height = passed + 'px';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- reveal ---------- */
  var revealItems = document.querySelectorAll('[data-rv]');
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach(function (el) { ro.observe(el); });

    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.step').forEach(function (el) { so.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('.step').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- mobile drawer ---------- */
  var burger = document.getElementById('burger');
  var drawer = document.getElementById('drawer');
  var drawerClose = document.getElementById('drawer-close');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setDrawer(!drawer.classList.contains('is-open')); });
  if (drawerClose) drawerClose.addEventListener('click', function () { setDrawer(false); });
  if (drawer) drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });

  /* ---------- program tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  function selectTab(tab) {
    var idx = tabs.indexOf(tab);
    tabs.forEach(function (t, i) {
      var on = i === idx;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      panels[i].classList.toggle('is-on', on);
      panels[i].setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); n.focus(); selectTab(n); }
    });
  });

  /* ---------- room switcher ---------- */
  var roomBtns = Array.prototype.slice.call(document.querySelectorAll('.room-btn'));
  var roomShots = Array.prototype.slice.call(document.querySelectorAll('.room-shot'));
  var roomCapEn = document.getElementById('room-cap-en');
  var roomCapKo = document.getElementById('room-cap-ko');
  var roomDesc = document.getElementById('room-desc');
  var metaSize = document.getElementById('meta-size');
  var metaCap = document.getElementById('meta-cap');
  var metaFeat = document.getElementById('meta-feat');

  roomBtns.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      roomBtns.forEach(function (b, j) {
        b.classList.toggle('is-on', j === i);
        b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
        roomShots[j].classList.toggle('is-on', j === i);
      });
      if (roomCapEn) roomCapEn.textContent = btn.dataset.en || '';
      if (roomCapKo) roomCapKo.textContent = btn.dataset.ko || '';
      if (roomDesc) roomDesc.textContent = btn.dataset.desc || '';
      if (metaSize) metaSize.textContent = btn.dataset.size || '';
      if (metaCap) metaCap.textContent = btn.dataset.cap || '';
      if (metaFeat) metaFeat.textContent = btn.dataset.feat || '';
    });
  });

  /* ---------- reviews slider ---------- */
  var revTrack = document.getElementById('rev-track');
  var revPrev = document.getElementById('rev-prev');
  var revNext = document.getElementById('rev-next');
  var revItems = revTrack ? revTrack.children.length : 0;
  var revDots = Array.prototype.slice.call(document.querySelectorAll('.rev-dots button'));
  var revIndex = 0;
  function goRev(i) {
    if (!revTrack) return;
    revIndex = (i + revItems) % revItems;
    revTrack.style.transform = 'translate3d(-' + revIndex * 100 + '%,0,0)';
    revDots.forEach(function (d, j) { d.classList.toggle('is-on', j === revIndex); });
    Array.prototype.forEach.call(revTrack.children, function (c, j) {
      c.setAttribute('aria-hidden', j === revIndex ? 'false' : 'true');
    });
  }
  if (revPrev) revPrev.addEventListener('click', function () { goRev(revIndex - 1); });
  if (revNext) revNext.addEventListener('click', function () { goRev(revIndex + 1); });
  revDots.forEach(function (d, i) { d.addEventListener('click', function () { goRev(i); }); });
  if (revTrack) {
    var sx = null;
    revTrack.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    revTrack.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 42) goRev(revIndex + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
    goRev(0);
  }

  /* ---------- reservation form ---------- */
  var form = document.getElementById('res-form');
  var done = document.getElementById('res-done');
  var again = document.getElementById('res-again');
  var toast = document.getElementById('toast');
  var toastTimer;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  window.setMinDate = function (input) {
    if (!input) return;
    var d = new Date();
    d.setDate(d.getDate() + 1);
    var iso = d.toISOString().slice(0, 10);
    input.min = iso;
  };
  var dateInput = document.getElementById('f-date');
  setMinDate(dateInput);

  function mark(el, bad) {
    var f = el.closest('.field');
    if (f) f.classList.toggle('bad', bad);
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var name = form.querySelector('#f-name');
      var tel = form.querySelector('#f-tel');
      var date = form.querySelector('#f-date');
      var time = form.querySelector('#f-time');
      var consent = form.querySelector('#f-consent');

      if (!name.value.trim() || name.value.trim().length < 2) { mark(name, true); ok = false; } else mark(name, false);
      if (!/^01[016789][-\s]?\d{3,4}[-\s]?\d{4}$/.test(tel.value.replace(/\s/g, ''))) { mark(tel, true); ok = false; } else mark(tel, false);
      if (!date.value) { mark(date, true); ok = false; } else mark(date, false);
      if (!time.value) { mark(time, true); ok = false; } else mark(time, false);
      if (!consent.checked) { consent.closest('.consent').classList.add('bad'); ok = false; }
      else consent.closest('.consent').classList.remove('bad');

      if (!ok) { showToast('입력하지 않았거나 형식이 맞지 않는 항목이 있습니다.'); return; }

      var programName = form.querySelector('#f-program');
      var guest = form.querySelector('#f-guest');
      document.getElementById('done-name').textContent = name.value.trim() + ' 님';
      document.getElementById('done-prog').textContent = programName.options[programName.selectedIndex].text;
      document.getElementById('done-when').textContent = date.value.replace(/-/g, '.') + ' ' + time.value;
      document.getElementById('done-guest').textContent = guest.value + '명';

      form.style.display = 'none';
      done.classList.add('show');
      done.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });
  }
  if (again) again.addEventListener('click', function () {
    done.classList.remove('show');
    form.style.display = '';
    form.reset();
    setMinDate(dateInput);
  });

  /* program select prefill from program panels */
  document.querySelectorAll('[data-book]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.getElementById('f-program');
      if (sel) sel.value = a.dataset.book;
    });
  });

  /* year */
  var y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
})();
