/* =========================================================
   신뢰파트너 대부중개 — main.js
   hero preview widget · calculator · faq · popup · form
   ========================================================= */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- formatters ---------------- */
  function fmtMan(v) {
    v = Math.round(v);
    if (v >= 10000) {
      var eok = Math.floor(v / 10000), man = v % 10000;
      return eok + "억" + (man ? " " + man.toLocaleString("ko-KR") + "만" : "") + "원";
    }
    return v.toLocaleString("ko-KR") + "만원";
  }
  function fmtWon(n) {
    return Math.round(n).toLocaleString("ko-KR") + "원";
  }
  function fmtRate(v) {
    return (Math.round(v * 10) / 10).toString();
  }
  function monthlyPayment(P, annualRate, months) {
    var r = annualRate / 100 / 12;
    if (r === 0) return P / months;
    return (P * r) / (1 - Math.pow(1 + r, -months));
  }

  /* ---------------- header ---------------- */
  var header = $(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- mobile nav ---------------- */
  var navToggle = $(".nav-toggle"), mobileNav = $("#mobile-nav"), headerEl = $(".site-header");
  if (navToggle && mobileNav) {
    var setNav = function (open) {
      document.body.classList.toggle("nav-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
      mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
      if (headerEl) headerEl.classList.toggle("is-nav-open", open);
    };
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    $$("a", mobileNav).forEach(function (a) {
      a.addEventListener("click", function () { setNav(false); });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNav(false);
    });
  }

  /* ---------------- reveal ---------------- */
  var revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------------- range slider fill ---------------- */
  function syncRange(el) {
    if (!el) return;
    var min = parseFloat(el.min || 0), max = parseFloat(el.max || 100), v = parseFloat(el.value);
    var pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
    el.style.setProperty("--pct", pct.toFixed(2) + "%");
  }
  $$("input[type=range]").forEach(function (el) {
    syncRange(el);
    el.addEventListener("input", function () { syncRange(el); });
  });

  /* =========================================================
     HERO — 한도·금리 미리보기 위젯
     ========================================================= */
  var PV_CONFIG = {
    employee: {
      slider: { label: "연소득", min: 2400, max: 10000, step: 100, value: 4800, fmt: fmtMan },
      chips: {
        label: "신용등급",
        value: "2",
        items: [
          { v: "1", t: "1~2등급" },
          { v: "2", t: "3~4등급" },
          { v: "3", t: "5등급 이하" }
        ]
      },
      limitLabel: "예상 한도",
      monthly: { label: "월 납입액", sub: "1,000만원 · 36개월" },
      calc: function (v, c) {
        var f = { "1": 1.3, "2": 0.95, "3": 0.65 }[c];
        var r = { "1": [5.9, 10.9], "2": [7.2, 14.9], "3": [9.8, 19.9] }[c];
        var limit = Math.min(Math.round((v * f) / 100) * 100, 15000);
        var mid = (r[0] + r[1]) / 2;
        return {
          limit: limit,
          note: "연소득 " + fmtMan(v) + " · " + ({ "1": "1~2등급", "2": "3~4등급", "3": "5등급 이하" }[c]) + " 기준",
          rate: "연 " + fmtRate(r[0]) + "~" + fmtRate(r[1]) + "%",
          monthly: fmtWon(monthlyPayment(10000000, mid, 36))
        };
      }
    },
    business: {
      slider: { label: "연매출", min: 5000, max: 300000, step: 5000, value: 50000, fmt: fmtMan },
      chips: {
        label: "사업 업력",
        value: "u2",
        items: [
          { v: "u1", t: "1년 미만" },
          { v: "u2", t: "1~3년" },
          { v: "u3", t: "3년 이상" }
        ]
      },
      limitLabel: "예상 한도",
      monthly: { label: "월 납입액", sub: "1,000만원 · 36개월" },
      calc: function (v, c) {
        var f = { u1: 0.08, u2: 0.11, u3: 0.15 }[c];
        var r = { u1: [8.5, 20.0], u2: [7.5, 18.0], u3: [6.5, 15.9] }[c];
        var limit = Math.min(Math.round((v * f) / 100) * 100, 30000);
        var mid = (r[0] + r[1]) / 2;
        return {
          limit: limit,
          note: "연매출 " + fmtMan(v) + " · " + ({ u1: "1년 미만", u2: "1~3년", u3: "3년 이상" }[c]) + " 기준",
          rate: "연 " + fmtRate(r[0]) + "~" + fmtRate(r[1]) + "%",
          monthly: fmtWon(monthlyPayment(10000000, mid, 36))
        };
      }
    },
    refi: {
      slider: { label: "기존 대출 잔액", min: 500, max: 20000, step: 100, value: 5000, fmt: fmtMan },
      chips: {
        label: "기존 금리",
        value: "15",
        items: [
          { v: "10", t: "연 10%" },
          { v: "15", t: "연 15%" },
          { v: "19", t: "연 19%" }
        ]
      },
      limitLabel: "통합 가능 한도",
      monthly: { label: "월 절감액", sub: "60개월 기준" },
      calc: function (v, c) {
        var old = parseFloat(c);
        var lo = Math.max(6.9, old - 4.0);
        var hi = Math.min(20, Math.max(lo + 1.2, old - 1.5));
        var mid = (lo + hi) / 2;
        var before = monthlyPayment(v * 10000, old, 60);
        var after = monthlyPayment(v * 10000, mid, 60);
        return {
          limit: Math.min(v, 20000),
          note: "기존 잔액 " + fmtMan(v) + " · 기존 금리 연 " + fmtRate(old) + "% 기준",
          rate: "연 " + fmtRate(lo) + "~" + fmtRate(hi) + "%",
          monthly: "약 " + fmtWon(Math.max(0, before - after))
        };
      }
    }
  };

  var pvState = { tab: "employee", employee: {}, business: {}, refi: {} };
  Object.keys(PV_CONFIG).forEach(function (k) {
    pvState[k] = { slider: PV_CONFIG[k].slider.value, chip: PV_CONFIG[k].chips.value };
  });

  var pvSlider = $("#pvSlider"), pvSliderLabel = $("#pvSliderLabel"), pvSliderOut = $("#pvSliderOut"),
      pvChips = $("#pvChips"), pvLimit = $("#pvLimit"), pvLimitLabel = $("#pvLimitLabel"),
      pvLimitNote = $("#pvLimitNote"), pvRate = $("#pvRate"), pvMonthly = $("#pvMonthly"),
      pvMonthlyLabel = $("#pvMonthlyLabel"), pvTabs = $$(".pv-tabs button");

  function renderPreview() {
    var key = pvState.tab, cfg = PV_CONFIG[key], st = pvState[key];
    if (!cfg || !pvSlider) return;

    pvSlider.min = cfg.slider.min;
    pvSlider.max = cfg.slider.max;
    pvSlider.step = cfg.slider.step;
    pvSlider.value = st.slider;
    pvSlider.setAttribute("aria-label", cfg.slider.label + " 선택");
    syncRange(pvSlider);
    pvSliderLabel.textContent = cfg.slider.label;
    pvSliderOut.textContent = cfg.slider.fmt(st.slider);

    /* chips */
    pvChips.innerHTML = "";
    pvChips.setAttribute("aria-label", cfg.chips.label);
    cfg.chips.items.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.v = it.v;
      b.textContent = it.t;
      b.setAttribute("aria-pressed", st.chip === it.v ? "true" : "false");
      b.addEventListener("click", function () {
        pvState[key].chip = it.v;
        renderPreview();
      });
      pvChips.appendChild(b);
    });

    var out = cfg.calc(st.slider, st.chip);
    pvLimit.textContent = fmtMan(out.limit);
    pvLimitLabel.textContent = cfg.limitLabel;
    pvLimitNote.textContent = out.note;
    pvRate.textContent = out.rate;
    pvMonthly.textContent = out.monthly;
    pvMonthlyLabel.innerHTML = cfg.monthly.label + "<small>" + cfg.monthly.sub + "</small>";

    pvTabs.forEach(function (b) {
      var on = b.dataset.tab === key;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    var panel = $("#pvpanel");
    if (panel) panel.setAttribute("aria-labelledby", "pvtab-" + key);
  }

  if (pvSlider) {
    pvSlider.addEventListener("input", function () {
      pvState[pvState.tab].slider = parseFloat(pvSlider.value);
      pvSliderOut.textContent = PV_CONFIG[pvState.tab].slider.fmt(parseFloat(pvSlider.value));
      var out = PV_CONFIG[pvState.tab].calc(pvState[pvState.tab].slider, pvState[pvState.tab].chip);
      pvLimit.textContent = fmtMan(out.limit);
      pvLimitNote.textContent = out.note;
      pvRate.textContent = out.rate;
      pvMonthly.textContent = out.monthly;
    });

    pvTabs.forEach(function (b, i) {
      b.addEventListener("click", function () {
        pvState.tab = b.dataset.tab;
        renderPreview();
      });
      b.addEventListener("keydown", function (e) {
        var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        var next = pvTabs[(i + dir + pvTabs.length) % pvTabs.length];
        pvState.tab = next.dataset.tab;
        renderPreview();
        next.focus();
      });
    });

    renderPreview();
  }

  /* widget CTA → prefill consult form */
  var pvCta = $("#pvCta");
  if (pvCta) {
    pvCta.addEventListener("click", function () {
      var key = pvState.tab, st = pvState[key];
      var out = PV_CONFIG[key].calc(st.slider, st.chip);
      var limit = out.limit;
      var amtSel = $("#cAmount"), jobSel = $("#cJob"), form = $("#consult-form");
      if (amtSel) {
        var idx = limit <= 1000 ? 1 : limit <= 3000 ? 2 : limit <= 5000 ? 3 : limit <= 10000 ? 4 : 5;
        amtSel.selectedIndex = idx;
      }
      if (jobSel) {
        if (key === "employee") jobSel.value = "직장인";
        else if (key === "business") jobSel.value = "사업자";
        else jobSel.value = "";
      }
      var status = $("#cfStatus");
      if (status) {
        status.textContent = "미리보기 조건이 상담 폼에 입력되었습니다. 성함과 연락처만 남겨 주세요.";
      }
      var target = $("#consult");
      if (target) {
        var top = target.getBoundingClientRect().top + window.scrollY - 78;
        window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
        window.setTimeout(function () {
          var name = $("#cName");
          if (name) name.focus({ preventScroll: true });
        }, reduceMotion ? 60 : 620);
      }
    });
  }

  /* =========================================================
     CALCULATOR
     ========================================================= */
  var amt = $("#amt"), rate = $("#rate"), termOut = $("#termOut"),
      amtOut = $("#amtOut"), rateOut = $("#rateOut"),
      mPay = $("#mPay"), tInt = $("#tInt"), tPay = $("#tPay"), cond = $("#calcCond"),
      barP = $("#barPrincipal"), barI = $("#barInterest"), lgP = $("#lgP"), lgI = $("#lgI");

  if (amt && rate && termOut) {
    var term = parseInt(termOut.textContent, 10) || 36;

    var setPressed = function (groupSelector, attr, val) {
      $$(groupSelector + " [" + attr + "]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute(attr) === String(val) ? "true" : "false");
      });
    };

    var calcAll = function () {
      var P = parseFloat(amt.value), annual = parseFloat(rate.value), n = term;
      var m = monthlyPayment(P, annual, n);
      var total = Math.round(m * n);
      var interest = Math.max(0, total - P);

      amtOut.textContent = fmtMan(P / 10000);
      rateOut.textContent = "연 " + fmtRate(annual) + "%";
      termOut.textContent = n + "개월";
      mPay.textContent = Math.round(m).toLocaleString("ko-KR") + "원";
      tInt.textContent = Math.round(interest).toLocaleString("ko-KR") + "원";
      tPay.textContent = total.toLocaleString("ko-KR") + "원";
      cond.textContent = fmtMan(P / 10000) + " · 연 " + fmtRate(annual) + "% · " + n + "개월";

      var pPct = total > 0 ? (P / total) * 100 : 100;
      if (barP) barP.style.width = pPct.toFixed(2) + "%";
      if (barI) barI.style.width = (100 - pPct).toFixed(2) + "%";
      if (lgP) lgP.textContent = fmtMan(P / 10000);
      if (lgI) lgI.textContent = fmtMan(interest / 10000);
    };

    amt.addEventListener("input", function () {
      setPressed(".c-chips", "data-amt", amt.value);
      calcAll();
    });
    rate.addEventListener("input", function () {
      setPressed(".c-chips", "data-rate", parseFloat(rate.value).toFixed(1));
      calcAll();
    });

    $$("[data-amt]").forEach(function (b) {
      b.addEventListener("click", function () {
        amt.value = b.dataset.amt;
        syncRange(amt);
        setPressed(".c-chips", "data-amt", b.dataset.amt);
        calcAll();
      });
    });
    $$("[data-rate]").forEach(function (b) {
      b.addEventListener("click", function () {
        rate.value = b.dataset.rate;
        syncRange(rate);
        setPressed(".c-chips", "data-rate", parseFloat(b.dataset.rate).toFixed(1));
        calcAll();
      });
    });
    $$("#termGroup [data-term]").forEach(function (b) {
      b.addEventListener("click", function () {
        term = parseInt(b.dataset.term, 10);
        $$("#termGroup [data-term]").forEach(function (x) {
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
        calcAll();
      });
    });

    calcAll();
  }

  /* =========================================================
     FAQ
     ========================================================= */
  var faqItems = $$(".faq-item");
  faqItems.forEach(function (item) {
    var q = $(".faq-q", item), a = $(".faq-a", item);
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var open = item.classList.contains("is-open");
      faqItems.forEach(function (other) {
        var oq = $(".faq-q", other);
        other.classList.remove("is-open");
        if (oq) oq.setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("is-open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* =========================================================
     POPUP (기본 팝업 1개 · 오늘 하루 보지 않기)
     ========================================================= */
  var popup = $("#notice-popup"), POP_KEY = "trustpartner_popup_hidden";
  var todayKey = function () {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  };
  var openModal = function (m) {
    if (!m) return;
    m.hidden = false;
    document.body.style.overflow = "hidden";
    m.focus({ preventScroll: true });
  };
  var closeModal = function (m) {
    if (!m) return;
    m.hidden = true;
    if (!document.querySelector(".modal:not([hidden])")) document.body.style.overflow = "";
  };
  if (popup) {
    var hiddenToday = false;
    try { hiddenToday = localStorage.getItem(POP_KEY) === todayKey(); } catch (e) { hiddenToday = false; }
    if (!hiddenToday) {
      window.setTimeout(function () { openModal(popup); }, reduceMotion ? 150 : 850);
    }
    $$("[data-popup-close]", popup).forEach(function (b) {
      b.addEventListener("click", function () { closeModal(popup); });
    });
    $$("[data-popup-hide]", popup).forEach(function (b) {
      b.addEventListener("click", function () {
        try { localStorage.setItem(POP_KEY, todayKey()); } catch (e) {}
        closeModal(popup);
      });
    });
  }

  /* =========================================================
     CONSULT FORM
     ========================================================= */
  var form = $("#consult-form"), thanks = $("#thanks-modal");
  if (form) {
    var errFor = function (id, msg) {
      var el = document.querySelector('[data-err-for="' + id + '"]');
      var input = document.getElementById(id);
      if (el) {
        el.textContent = msg || "";
        el.classList.toggle("is-on", !!msg);
      }
      if (input) {
        if (msg) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
    };
    var clearAll = function () {
      ["cName", "cPhone", "cAmount", "cJob", "cAgree"].forEach(function (id) { errFor(id, ""); });
    };

    var validate = function () {
      var ok = true;
      var name = $("#cName").value.trim();
      var phone = $("#cPhone").value.replace(/\s/g, "");
      var amountSel = $("#cAmount"), jobSel = $("#cJob"), agree = $("#cAgree");

      if (name.length < 2) { errFor("cName", "성함을 2자 이상 입력해 주세요."); ok = false; }
      else errFor("cName", "");
      if (!/^01[016789]-?\d{3,4}-?\d{4}$/.test(phone)) {
        errFor("cPhone", "휴대폰 번호를 정확히 입력해 주세요. (예: 010-0000-0000)"); ok = false;
      } else errFor("cPhone", "");
      if (!amountSel.value) { errFor("cAmount", "희망금액을 선택해 주세요."); ok = false; }
      else errFor("cAmount", "");
      if (!jobSel.value) { errFor("cJob", "직업구분을 선택해 주세요."); ok = false; }
      else errFor("cJob", "");
      if (!agree.checked) { errFor("cAgree", "개인정보 수집·이용에 동의해 주세요."); ok = false; }
      else errFor("cAgree", "");
      return ok;
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = $("#cfStatus");
      if (!validate()) {
        if (status) status.textContent = "";
        var first = form.querySelector('[aria-invalid="true"]');
        if (first) first.focus({ preventScroll: false });
        return;
      }
      var summary = $("#thanks-summary");
      if (summary) {
        summary.innerHTML =
          "<div><dt>성함</dt><dd>" + escapeHtml($("#cName").value.trim()) + "</dd></div>" +
          "<div><dt>연락처</dt><dd>" + escapeHtml($("#cPhone").value.trim()) + "</dd></div>" +
          "<div><dt>희망금액</dt><dd>" + escapeHtml($("#cAmount").value) + "</dd></div>" +
          "<div><dt>직업구분</dt><dd>" + escapeHtml($("#cJob").value) + "</dd></div>";
      }
      openModal(thanks);
      if (status) status.textContent = "";
      form.reset();
      clearAll();
    });

    form.addEventListener("input", function (e) {
      var id = e.target.id;
      if (id && e.target.getAttribute("aria-invalid") === "true") errFor(id, "");
    });

    if (thanks) {
      $$("[data-thanks-close]", thanks).forEach(function (b) {
        b.addEventListener("click", function () { closeModal(thanks); });
      });
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  /* ---------------- ESC / backdrop for modals ---------------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    $$(".modal:not([hidden])").forEach(function (m) { closeModal(m); });
  });

  /* ---------------- smooth anchor offset ---------------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var top = t.getBoundingClientRect().top + window.scrollY - 78;
      window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      history.replaceState(null, "", id);
    });
  });
})();
