/* =========================================================
   솥담 SOOTDAM — app.js
   navigation · motion · popup · calculator · filters · modals · form
   ========================================================= */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------------- header / progress ---------------- */
  var header = $('.header');
  var progress = $('.progress');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('scrolled', y > 12);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- active nav ---------------- */
  var current = (location.pathname.split('/').pop() || 'index.html');
  $$('.nav-link, .drawer-single, .drawer-panel a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    var base = href.split('#')[0].split('?')[0];
    if (base === current && a.classList.contains('nav-link')) a.setAttribute('aria-current', 'page');
  });

  /* ---------------- mobile drawer ---------------- */
  var drawer = $('#drawer');
  var scrim = $('#drawer-scrim');
  var menuBtn = $('#menu-toggle');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    if (scrim) scrim.classList.toggle('open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }
    document.body.classList.toggle('no-scroll', open);
  }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    setDrawer(!drawer.classList.contains('open'));
  });
  if (scrim) scrim.addEventListener('click', function () { setDrawer(false); });
  var drawerClose = $('.drawer-close');
  if (drawerClose) drawerClose.addEventListener('click', function () { setDrawer(false); });
  $$('.drawer-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = btn.nextElementSibling;
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      if (panel) panel.style.maxHeight = isOpen ? '0px' : (panel.scrollHeight + 'px');
    });
  });
  $$('#drawer a').forEach(function (a) {
    a.addEventListener('click', function () { setDrawer(false); });
  });

  /* ---------------- scroll reveal ---------------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------- ratio bars ---------------- */
  var ratioLists = $$('.ratio-list');
  if (ratioLists.length) {
    if ('IntersectionObserver' in window && !reduced) {
      var ioRatio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ioRatio.unobserve(e.target); } });
      }, { threshold: 0.25 });
      ratioLists.forEach(function (el) { ioRatio.observe(el); });
    } else {
      ratioLists.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------------- counters ---------------- */
  function formatNum(val, decimals) {
    var n = decimals ? Number(val).toFixed(decimals) : Math.round(val).toString();
    var parts = n.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    if (isNaN(target)) return;
    if (reduced) { el.textContent = prefix + formatNum(target, decimals) + suffix; return; }
    var dur = 1400, start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + formatNum(target * eased, decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var ioCount = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); ioCount.unobserve(e.target); }
      });
    }, { threshold: 0.55 });
    counters.forEach(function (el) { ioCount.observe(el); });
  } else {
    counters.forEach(function (el) { runCounter(el); });
  }

  /* ---------------- generic modal helpers ---------------- */
  var lastFocus = null;
  function openModal(modal) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add('open');
    document.body.classList.add('no-scroll');
    var closeBtn = modal.querySelector('.modal-close, button');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
    if (!$('.modal.open') && !(drawer && drawer.classList.contains('open'))) document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.modal').forEach(function (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.classList.contains('modal-backdrop')) closeModal(modal);
    });
    $$('[data-modal-close]', modal).forEach(function (b) {
      b.addEventListener('click', function () { closeModal(modal); });
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (drawer && drawer.classList.contains('open')) setDrawer(false);
    var open = $('.modal.open');
    if (open) closeModal(open);
  });

  /* ---------------- notice popup ---------------- */
  var popup = $('#notice-popup');
  if (popup) {
    var today = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var todayKey = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
    var hiddenUntil = null;
    try { hiddenUntil = localStorage.getItem('sotdam_popup_hidden'); } catch (err) {}
    if (hiddenUntil !== todayKey) {
      setTimeout(function () { openModal(popup); }, reduced ? 300 : 900);
    }
    $$('[data-popup-close]', popup).forEach(function (b) {
      b.addEventListener('click', function () { closeModal(popup); });
    });
    var hideBtn = $('[data-popup-hide]', popup);
    if (hideBtn) hideBtn.addEventListener('click', function () {
      try { localStorage.setItem('sotdam_popup_hidden', todayKey); } catch (err) {}
      closeModal(popup);
    });
  }

  /* ---------------- profit calculator ---------------- */
  var calcRange = $('#calc-pyeong');
  if (calcRange) {
    var AREAS = {
      office:      { name: '오피스·역세권', daily: 7.4, rent: 15.0, fit: 1.05 },
      residential: { name: '주거·아파트',   daily: 6.4, rent: 10.0, fit: 0.97 },
      univ:        { name: '대학가·유동',   daily: 6.9, rent: 12.0, fit: 1.00 },
      newtown:     { name: '신도시·프리미엄', daily: 7.2, rent: 13.0, fit: 1.10 }
    };
    var areaKey = 'office';
    var areaBtns = $$('.area-btn[data-area]');
    var outPyeong = $('#calc-pyeong-out');

    function won(m) {
      m = Math.round(m);
      if (m >= 10000) {
        var e = Math.floor(m / 10000);
        var r = m % 10000;
        return e + '억' + (r > 0 ? ' ' + r.toLocaleString() : '') + '만원';
      }
      return m.toLocaleString() + '만원';
    }
    function man(m) { return Math.round(m).toLocaleString() + '만'; }
    function compute(p, a) {
      var fitout = 380 * p * a.fit;
      var kitchen = (2600 + 24 * p) * a.fit;
      var hall = (480 + 20 * p) * a.fit;
      var fixedItems = { sign: 450, fee: 600, edu: 180, stock: 350, pos: 300, mkt: 250 };
      var subtotal = fitout + kitchen + hall + fixedItems.sign + fixedItems.fee + fixedItems.edu + fixedItems.stock + fixedItems.pos + fixedItems.mkt;
      var reserve = subtotal * 0.05;
      var total = subtotal + reserve;

      var sales = p * a.daily * 30;
      var food = sales * 0.32;
      var staffCount = Math.max(2, Math.ceil(p / 7));
      var staff = staffCount * 280;
      var rent = p * a.rent;
      var util = p * 2.2 + rent * 0.08;
      var royalty = sales * 0.03;
      var etc = sales * 0.06 + 30;
      var depr = total * 0.85 / 60;
      var costs = food + staff + rent + util + royalty + etc + depr;
      var net = sales - costs;
      var fixed = staff + rent + util + 30 + depr;
      var bep = fixed / (1 - (0.32 + 0.03 + 0.06));
      var roi = net > 0 ? (net * 12 / total) * 100 : 0;
      var payback = net > 0 ? total / net : 0;
      return {
        total: total, sales: sales, food: food, staff: staff, staffCount: staffCount,
        rent: rent, util: util, royalty: royalty, etc: etc, depr: depr,
        costs: costs, net: net, bep: bep, roi: roi, payback: payback
      };
    }
    function renderCalc() {
      var p = parseInt(calcRange.value, 10) || 15;
      var a = AREAS[areaKey];
      var r = compute(p, a);
      if (outPyeong) outPyeong.innerHTML = p + '<small>평</small>';
      var pct = ((p - calcRange.min) / (calcRange.max - calcRange.min)) * 100;
      calcRange.style.setProperty('--pct', pct + '%');

      var setText = function (id, txt) { var el = $(id); if (el) el.textContent = txt; };
      setText('#calc-sales', won(r.sales));
      setText('#calc-net', won(r.net));
      setText('#calc-roi', r.roi.toFixed(1) + '%');
      setText('#calc-payback', r.net > 0 ? r.payback.toFixed(1) + '개월' : '-');
      setText('#calc-bep', won(r.bep));
      var totalEl = $('#calc-total-val');
      if (totalEl) totalEl.textContent = won(r.total);
      setText('#calc-area-name', a.name);
      setText('#calc-staff', r.staffCount + '명');

      var rows = [
        ['food', r.food], ['staff', r.staff], ['rent', r.rent + r.util],
        ['royalty', r.royalty], ['etc', r.etc], ['depr', r.depr]
      ];
      rows.forEach(function (pair) {
        var key = pair[0], val = pair[1];
        var vEl = $('#bd-' + key);
        if (vEl) vEl.textContent = man(val) + '원';
        var bEl = $('#bd-bar-' + key);
        if (bEl) bEl.style.width = Math.min(100, (val / r.sales) * 100) + '%';
      });
      var costRatio = $('#calc-cost-ratio');
      if (costRatio) costRatio.textContent = r.net > 0 ? ((r.net / r.sales) * 100).toFixed(1) + '%' : '0%';
    }
    calcRange.addEventListener('input', renderCalc);
    areaBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        areaKey = btn.getAttribute('data-area');
        areaBtns.forEach(function (b) { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        renderCalc();
      });
    });
    renderCalc();
  }

  /* ---------------- case filter + modal ---------------- */
  var caseCards = $$('.case-card');
  var caseModal = $('#case-modal');
  if (caseCards.length) {
    var state = { region: 'all', size: 'all' };
    var countEl = $('#case-count');
    var emptyEl = $('#case-empty');
    function applyCaseFilter() {
      var visible = 0;
      caseCards.forEach(function (card) {
        var okR = state.region === 'all' || card.getAttribute('data-region') === state.region;
        var okS = state.size === 'all' || card.getAttribute('data-size') === state.size;
        var show = okR && okS;
        card.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });
      if (countEl) countEl.textContent = visible;
      if (emptyEl) emptyEl.style.display = visible === 0 ? 'block' : 'none';
    }
    $$('.filter-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var group = chip.getAttribute('data-filter');
        state[group] = chip.getAttribute('data-value');
        $$('.filter-chip[data-filter="' + group + '"]').forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        applyCaseFilter();
      });
    });
    function openCase(card) {
      if (!caseModal) return;
      var d = card.dataset;
      var set = function (sel, val) { var el = $(sel); if (el) el.textContent = val || ''; };
      var img = $('#cm-img'); if (img) { img.src = d.img; img.alt = d.name + ' 매장'; }
      set('#cm-region', d.regionLabel);
      set('#cm-title', d.name);
      set('#cm-sub', d.sizeLabel + ' · ' + d.open + ' 오픈');
      set('#cm-pyeong', d.pyeong + '평');
      set('#cm-sales', d.sales + '만원');
      set('#cm-profit', d.profit + '만원');
      set('#cm-payback', d.payback + '개월');
      set('#cm-quote', d.quote);
      set('#cm-owner', d.owner + ' 점주');
      set('#cm-point', d.point);
      set('#cm-item', d.item);
      set('#cm-staff', d.staff);
      set('#cm-open', d.open);
      openModal(caseModal);
    }
    caseCards.forEach(function (card) {
      card.addEventListener('click', function () { openCase(card); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCase(card); }
      });
    });
    applyCaseFilter();
  }

  /* ---------------- notice category filter ---------------- */
  var noticeItems = $$('.notice-item');
  if (noticeItems.length) {
    $$('.notice-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var cat = chip.getAttribute('data-cat');
        $$('.notice-chip').forEach(function (c) { c.classList.toggle('active', c === chip); });
        noticeItems.forEach(function (it) {
          it.classList.toggle('is-hidden', cat !== 'all' && it.getAttribute('data-cat') !== cat);
        });
      });
    });
  }

  /* ---------------- library modal ---------------- */
  var libModal = $('#library-modal');
  $$('.lib-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!libModal) return;
      var t = $('#lib-modal-title'), d = $('#lib-modal-desc');
      if (t) t.textContent = btn.getAttribute('data-title') || '자료실';
      if (d) d.textContent = btn.getAttribute('data-desc') || '';
      openModal(libModal);
    });
  });

  /* ---------------- FAQ accordion ---------------- */
  $$('.acc-item').forEach(function (item) {
    var q = $('.acc-q', item);
    var a = $('.acc-a', item);
    if (!q || !a) return;
    q.addEventListener('click', function () {
      var open = item.classList.contains('open');
      // close siblings in the same list
      $$('.acc-item.open', item.parentElement).forEach(function (other) {
        if (other === item) return;
        other.classList.remove('open');
        var oq = $('.acc-q', other), oa = $('.acc-a', other);
        if (oq) oq.setAttribute('aria-expanded', 'false');
        if (oa) oa.style.maxHeight = '0px';
      });
      item.classList.toggle('open', !open);
      q.setAttribute('aria-expanded', open ? 'false' : 'true');
      a.style.maxHeight = open ? '0px' : (a.scrollHeight + 'px');
    });
  });
  window.addEventListener('resize', function () {
    $$('.acc-item.open .acc-a').forEach(function (a) { a.style.maxHeight = a.scrollHeight + 'px'; });
  });

  /* ---------------- contact form ---------------- */
  var form = $('#consult-form');
  if (form) {
    var confirmModal = $('#confirm-modal');
    // preselect type from query string (?type=seminar | library | visit)
    try {
      var params = new URLSearchParams(location.search);
      var typeParam = params.get('type');
      if (typeParam) {
        var radio = form.querySelector('input[name="type"][value="' + typeParam + '"]');
        if (radio) radio.checked = true;
      }
    } catch (err) {}

    function fieldOf(el) { return el.closest('.field') || el.closest('.consent-field'); }
    function setError(el, msg) {
      var f = fieldOf(el);
      if (!f) return;
      f.classList.add('is-invalid');
      el.setAttribute('aria-invalid', 'true');
      var err = $('.err', f);
      if (err) err.textContent = msg;
    }
    function clearError(el) {
      var f = fieldOf(el);
      if (!f) return;
      f.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    }
    function validateField(el) {
      var name = el.name;
      var v = (el.value || '').trim();
      if (name === 'name') {
        if (v.length < 2) { setError(el, '성함을 2자 이상 입력해 주세요.'); return false; }
      } else if (name === 'phone') {
        if (!/^01[016789]-?\d{3,4}-?\d{4}$/.test(v)) { setError(el, '휴대폰 번호 형식으로 입력해 주세요. (예: 010-1234-5678)'); return false; }
      } else if (name === 'email') {
        if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError(el, '이메일 형식이 올바르지 않습니다.'); return false; }
      } else if (name === 'region') {
        if (!v) { setError(el, '희망 지역을 선택해 주세요.'); return false; }
      } else if (name === 'pyeong') {
        if (!v) { setError(el, '희망 평수를 선택해 주세요.'); return false; }
      } else if (name === 'budget') {
        if (!v) { setError(el, '예상 투자 예산을 선택해 주세요.'); return false; }
      } else if (name === 'message') {
        if (v.length < 10) { setError(el, '문의 내용을 10자 이상 입력해 주세요.'); return false; }
      } else if (name === 'consent') {
        if (!el.checked) { setError(el, '개인정보 수집 및 이용에 동의해 주세요.'); return false; }
      }
      clearError(el);
      return true;
    }
    var fields = $$('input[name], select[name], textarea[name]', form).filter(function (el) {
      return ['name', 'phone', 'email', 'region', 'pyeong', 'budget', 'message'].indexOf(el.name) !== -1;
    });
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { validateField(el); });
      el.addEventListener('input', function () { if (fieldOf(el) && fieldOf(el).classList.contains('is-invalid')) validateField(el); });
      el.addEventListener('change', function () { if (fieldOf(el) && fieldOf(el).classList.contains('is-invalid')) validateField(el); });
    });
    var consent = form.querySelector('input[name="consent"]');
    if (consent) consent.addEventListener('change', function () { if (consent.checked) validateField(consent); });
    // simple phone auto-format
    var phoneEl = form.querySelector('input[name="phone"]');
    if (phoneEl) phoneEl.addEventListener('input', function () {
      var d = phoneEl.value.replace(/[^0-9]/g, '').slice(0, 11);
      if (d.length > 7) phoneEl.value = d.replace(/(\d{3})(\d{3,4})(\d{4})/, '$1-$2-$3');
      else if (d.length > 3) phoneEl.value = d.replace(/(\d{3})(\d{1,4})/, '$1-$2');
      else phoneEl.value = d;
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, firstBad = null;
      fields.forEach(function (el) {
        if (!validateField(el)) { ok = false; if (!firstBad) firstBad = el; }
      });
      if (consent && !validateField(consent)) { ok = false; if (!firstBad) firstBad = consent; }
      if (!ok) {
        if (firstBad) {
          firstBad.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
          firstBad.focus({ preventScroll: true });
        }
        return;
      }
      // build receipt
      var now = new Date();
      var ymd = now.getFullYear() + '' + pad(now.getMonth() + 1) + pad(now.getDate());
      var rand = String(Math.floor(1000 + Math.random() * 9000));
      var no = 'SD-' + ymd + '-' + rand;
      var typeEl = form.querySelector('input[name="type"]:checked');
      var typeLabel = typeEl ? (typeEl.getAttribute('data-label') || typeEl.value) : '가맹 상담';
      var timeStr = now.getFullYear() + '.' + pad(now.getMonth() + 1) + '.' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
      var set = function (sel, val) { var el = $(sel); if (el) el.textContent = val; };
      set('#rc-no', no);
      set('#rc-name', form.querySelector('[name="name"]').value.trim());
      set('#rc-phone', form.querySelector('[name="phone"]').value.trim());
      set('#rc-region', form.querySelector('[name="region"]').value + ' · ' + form.querySelector('[name="pyeong"]').value);
      set('#rc-type', typeLabel);
      set('#rc-time', timeStr);
      openModal(confirmModal);
      form.reset();
      $$('.field.is-invalid, .consent-field.is-invalid', form).forEach(function (f) { f.classList.remove('is-invalid'); });
    });
  }
})();
