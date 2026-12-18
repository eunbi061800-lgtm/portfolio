/* =========================================================
   신뢰파트너 대부중개 — DOORLIT SAMPLE
   navigation · reveal · popup · calculator · accordion · form
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- header ---------------- */
  var header = $('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- mobile nav ---------------- */
  var navToggle = $('.nav-toggle');
  var mobileNav = $('#mobile-nav');

  function setNav(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    mobileNav.classList.toggle('is-open', open);
    mobileNav.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', mobileNav).forEach(function (a) {
      a.addEventListener('click', function () { setNav(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        setNav(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setNav(false);
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseFloat(el.dataset.delay || '0');
        el.style.transitionDelay = delay + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el, i) {
      if (el.classList.contains('p-card')) {
        var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.dataset.delay = String(Math.min(idx, 3) * 70);
      }
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- modal helpers ---------------- */
  var openModals = [];
  var lastFocus = null;

  function focusables(el) {
    return $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])', el)
      .filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
  }

  function openModal(el) {
    if (!el || !el.hidden) return;
    lastFocus = document.activeElement;
    el.hidden = false;
    openModals.push(el);
    document.body.classList.add('is-locked');
    var list = focusables(el);
    var target = $('.modal-close', el) || list[0] || el;
    window.setTimeout(function () { try { target.focus(); } catch (err) {} }, 40);
  }

  function closeModal(el) {
    if (!el || el.hidden) return;
    el.hidden = true;
    openModals = openModals.filter(function (m) { return m !== el; });
    if (!openModals.length) document.body.classList.remove('is-locked');
    if (lastFocus && document.contains(lastFocus)) {
      try { lastFocus.focus({ preventScroll: true }); } catch (err) {}
    }
  }

  document.addEventListener('keydown', function (e) {
    var top = openModals[openModals.length - 1];
    if (!top) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal(top);
      return;
    }
    if (e.key !== 'Tab') return;
    var list = focusables(top);
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ---------------- 기본 팝업 (오늘 하루 보지 않기) ---------------- */
  var popup = $('#notice-popup');
  var POPUP_KEY = 'trustpartner_popup_hidden';

  function todayKey() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  if (popup) {
    var stored = null;
    try { stored = window.localStorage.getItem(POPUP_KEY); } catch (err) {}
    if (stored !== todayKey()) {
      window.setTimeout(function () { openModal(popup); }, reduceMotion ? 250 : 900);
    }
    $$('[data-popup-close]', popup).forEach(function (btn) {
      btn.addEventListener('click', function () { closeModal(popup); });
    });
    var hideBtn = $('[data-popup-hide]', popup);
    if (hideBtn) {
      hideBtn.addEventListener('click', function () {
        try { window.localStorage.setItem(POPUP_KEY, todayKey()); } catch (err) {}
        closeModal(popup);
      });
    }
  }

  /* ---------------- FAQ 아코디언 ---------------- */
  $$('.faq-item').forEach(function (item) {
    var btn = $('.faq-q', item);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      // 한 번에 하나만 열기
      $$('.faq-item.is-open').forEach(function (other) {
        if (other === item) return;
        other.classList.remove('is-open');
        var ob = $('.faq-q', other);
        if (ob) ob.setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    });
  });

  /* ---------------- 월 상환액 계산기 ---------------- */
  var calc = $('#calc');
  if (calc) {
    var amt = $('#amt');
    var rate = $('#rate');
    var amtOut = $('#amtOut');
    var rateOut = $('#rateOut');
    var termOut = $('#termOut');
    var mPay = $('#mPay');
    var tInt = $('#tInt');
    var tPay = $('#tPay');
    var cond = $('#calcCond');
    var term = 36;

    function won(n) {
      return Math.round(n).toLocaleString('ko-KR');
    }
    function amountLabel(v) {
      if (v >= 100000000) {
        var eok = Math.floor(v / 100000000);
        var man = Math.round((v % 100000000) / 10000);
        return eok + '억' + (man ? ' ' + man.toLocaleString('ko-KR') + '만' : '') + '원';
      }
      return Math.round(v / 10000).toLocaleString('ko-KR') + '만원';
    }
    function rateLabel(v) {
      var n = Number(v);
      return '연 ' + (n % 1 === 0 ? n.toFixed(0) : n.toFixed(1)) + '%';
    }
    function paintTrack(input) {
      var min = Number(input.min);
      var max = Number(input.max);
      var p = ((Number(input.value) - min) / (max - min)) * 100;
      input.style.setProperty('--p', p.toFixed(2) + '%');
    }
    function syncChips(groupSel, attr, value) {
      $$(groupSel + ' button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.dataset[attr]) === Number(value)));
      });
    }
    function update() {
      var P = Number(amt.value);
      var annual = Number(rate.value);
      var n = term;
      var r = annual / 100 / 12;
      var monthly = r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));
      var total = Math.round(monthly * n);
      var interest = total - P;

      amtOut.textContent = amountLabel(P);
      rateOut.textContent = rateLabel(annual);
      termOut.textContent = n + '개월';
      mPay.textContent = won(monthly);
      tInt.innerHTML = won(interest) + '<small>원</small>';
      tPay.innerHTML = won(total) + '<small>원</small>';
      cond.textContent = amountLabel(P) + ' · ' + rateLabel(annual) + ' · ' + n + '개월';

      paintTrack(amt);
      paintTrack(rate);
      syncChips('[data-amt]', 'amt', P);
      syncChips('[data-rate]', 'rate', annual);
    }

    amt.addEventListener('input', update);
    rate.addEventListener('input', update);

    $$('[data-amt]').forEach(function (b) {
      b.addEventListener('click', function () {
        amt.value = b.dataset.amt;
        update();
      });
    });
    $$('[data-rate]').forEach(function (b) {
      b.addEventListener('click', function () {
        rate.value = b.dataset.rate;
        update();
      });
    });
    $$('[data-term]').forEach(function (b) {
      b.addEventListener('click', function () {
        term = Number(b.dataset.term);
        $$('[data-term]').forEach(function (o) {
          o.setAttribute('aria-pressed', String(o === b));
        });
        update();
      });
    });

    update();
  }

  /* ---------------- 상담 폼 ---------------- */
  var form = $('#consult-form');
  var thanks = $('#thanks-modal');
  var thanksSummary = $('#thanks-summary');
  var cfStatus = $('#cfStatus');

  if (form) {
    var nameEl = $('#cName');
    var phoneEl = $('#cPhone');
    var amountEl = $('#cAmount');
    var jobEl = $('#cJob');
    var agreeEl = $('#cAgree');
    var consentWrap = $('#consentWrap');

    function fieldBox(input) {
      return input.closest('.cf-field') || input.closest('.cf-consent');
    }
    function setError(input, message) {
      var box = fieldBox(input);
      var err = $('[data-err-for="' + input.id + '"]');
      if (box) box.classList.toggle('is-invalid', !!message);
      if (err) {
        err.textContent = message || '';
        err.classList.toggle('is-on', !!message);
      }
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    function digits(v) { return String(v).replace(/[^0-9]/g, ''); }

    function validate(silent) {
      var ok = true;
      var firstBad = null;

      if (nameEl.value.trim().length < 2) {
        if (!silent) setError(nameEl, '성함을 2자 이상 입력해 주세요.');
        ok = false; firstBad = firstBad || nameEl;
      } else if (!silent) setError(nameEl, '');

      var d = digits(phoneEl.value);
      if (!/^0(1[016789]|2|3[1-3]|4[14]|5[1-5]|6[1-4]|70)\d{7,8}$/.test(d)) {
        if (!silent) setError(phoneEl, '연락처를 정확히 입력해 주세요. (예: 010-1234-5678)');
        ok = false; firstBad = firstBad || phoneEl;
      } else if (!silent) setError(phoneEl, '');

      if (!amountEl.value) {
        if (!silent) setError(amountEl, '희망금액을 선택해 주세요.');
        ok = false; firstBad = firstBad || amountEl;
      } else if (!silent) setError(amountEl, '');

      if (!jobEl.value) {
        if (!silent) setError(jobEl, '직업구분을 선택해 주세요.');
        ok = false; firstBad = firstBad || jobEl;
      } else if (!silent) setError(jobEl, '');

      if (!agreeEl.checked) {
        if (!silent) {
          var err = $('[data-err-for="cAgree"]');
          if (err) { err.textContent = '개인정보 수집·이용에 동의해 주세요.'; err.classList.add('is-on'); }
          if (consentWrap) consentWrap.classList.add('is-invalid');
          agreeEl.setAttribute('aria-invalid', 'true');
        }
        ok = false; firstBad = firstBad || agreeEl;
      } else if (!silent) {
        var err2 = $('[data-err-for="cAgree"]');
        if (err2) { err2.textContent = ''; err2.classList.remove('is-on'); }
        if (consentWrap) consentWrap.classList.remove('is-invalid');
        agreeEl.setAttribute('aria-invalid', 'false');
      }

      if (!ok && firstBad) {
        try { firstBad.focus({ preventScroll: false }); } catch (e) { firstBad.focus(); }
      }
      return ok;
    }

    function maskPhone(v) {
      var d = digits(v);
      if (d.length < 9) return v;
      return d.slice(0, 3) + '-****-' + d.slice(-4);
    }

    [nameEl, phoneEl, amountEl, jobEl].forEach(function (el) {
      el.addEventListener('input', function () {
        if (fieldBox(el) && fieldBox(el).classList.contains('is-invalid')) validate(false);
      });
      el.addEventListener('change', function () {
        if (fieldBox(el) && fieldBox(el).classList.contains('is-invalid')) validate(false);
      });
      el.addEventListener('blur', function () {
        if (!el.value.trim()) return;
        validate(false);
      });
    });

    agreeEl.addEventListener('change', function () {
      if (agreeEl.checked) validate(false);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(false)) {
        if (cfStatus) { cfStatus.classList.remove('is-on'); cfStatus.textContent = ''; }
        return;
      }
      if (thanksSummary) {
        thanksSummary.innerHTML =
          '<div><dt>성함</dt><dd>' + nameEl.value.trim().replace(/[<>&]/g, '') + '</dd></div>' +
          '<div><dt>연락처</dt><dd>' + maskPhone(phoneEl.value) + '</dd></div>' +
          '<div><dt>희망금액</dt><dd>' + amountEl.value + '</dd></div>' +
          '<div><dt>직업구분</dt><dd>' + jobEl.value + '</dd></div>' +
          '<div><dt>상담 비용</dt><dd>0원 (중개수수료 없음)</dd></div>';
      }
      if (cfStatus) {
        cfStatus.textContent = '상담 신청이 접수되었습니다. (시연용 — 실제 전송 없음)';
        cfStatus.classList.add('is-on');
      }
      if (thanks) openModal(thanks);
    });

    if (thanks) {
      $$('[data-thanks-close]', thanks).forEach(function (btn) {
        btn.addEventListener('click', function () { closeModal(thanks); });
      });
    }
  }

  /* ---------------- 팝업 내부 앵커 이동 시 닫기 ---------------- */
  $$('[data-popup-close]').forEach(function (el) {
    if (el.tagName === 'A') {
      el.addEventListener('click', function () { if (popup) closeModal(popup); });
    }
  });
})();
