/* ==========================================================================
   S CHEIL — 에스제일산부인과 · 소아청소년과 (multi-page proposal v3)
   header · hero slider · parallax · reveal · tabs · faq · nonpay filter · modals
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- year ---------- */
  $$(".js-year").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- header state + scroll progress + float visibility ---------- */
  var header = $(".site-header");
  var progress = $(".scroll-progress");
  var floatActions = $(".float-actions");
  var heroEl = $(".hero") || $(".subhero");
  var ticking = false;

  function heroBottom() {
    if (!heroEl) return 300;
    var r = heroEl.getBoundingClientRect();
    return r.bottom + (window.scrollY || window.pageYOffset || 0);
  }

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 16);
    if (progress) {
      var max = root.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (floatActions) floatActions.classList.toggle("is-shown", y >= heroBottom() - 1);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* ---------- parallax (rAF, light) ---------- */
  var parallaxEls = $$("[data-parallax]");
  var heroSlidesEl = $(".hero-slides");
  var pTick = false;

  function updateParallax() {
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var host = el.parentElement;
      var rect = host.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.1;
      var offset = (rect.top + rect.height / 2 - vh / 2) * speed * -0.5;
      offset = Math.max(-64, Math.min(64, offset));
      el.style.transform = "translate3d(0," + offset.toFixed(1) + "px,0)";
    });
    if (heroSlidesEl) {
      var y = window.scrollY || window.pageYOffset || 0;
      var sy = Math.min(y, vh) * 0.07;
      heroSlidesEl.style.transform = "translate3d(0," + sy.toFixed(1) + "px,0)";
    }
    pTick = false;
  }
  if (!reduceMotion && (parallaxEls.length || heroSlidesEl)) {
    window.addEventListener("scroll", function () {
      if (!pTick) { pTick = true; window.requestAnimationFrame(updateParallax); }
    }, { passive: true });
    updateParallax();
  }

  /* ---------- mobile nav ---------- */
  var navToggle = $(".nav-toggle");
  var mobileNav = $("#mobile-nav");

  function setNav(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    mobileNav.classList.toggle("is-open", open);
    mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
    body.classList.toggle("nav-open", open);
  }
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    $$("a", mobileNav).forEach(function (el) {
      if (el.hasAttribute("data-modal-open")) return;
      el.addEventListener("click", function () { setNav(false); });
    });
  }

  /* ---------- modals ---------- */
  var activeModal = null;
  var lastFocus = null;

  function openModal(name, trigger) {
    var modal = doc.getElementById("modal-" + name);
    if (!modal) return;
    if (body.classList.contains("nav-open")) setNav(false);
    lastFocus = trigger || doc.activeElement;
    activeModal = modal;
    modal.hidden = false;
    body.classList.add("modal-open");
    var focusTarget = $(".modal-close", modal) || modal;
    window.setTimeout(function () { focusTarget.focus(); }, 40);
  }

  function closeModal() {
    if (!activeModal) return;
    activeModal.hidden = true;
    activeModal = null;
    body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  doc.addEventListener("click", function (e) {
    var opener = e.target.closest("[data-modal-open]");
    if (opener) {
      e.preventDefault();
      openModal(opener.getAttribute("data-modal-open"), opener);
      return;
    }
    var closer = e.target.closest("[data-modal-close]");
    if (closer && activeModal) {
      e.preventDefault();
      closeModal();
    }
  });

  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (activeModal) { closeModal(); return; }
      if (body.classList.contains("nav-open")) setNav(false);
      return;
    }
    if (e.key === "Tab" && activeModal) {
      var focusables = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', activeModal)
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- hero slider (home) ---------- */
  var heroSlides = $$(".hero-slide");
  var pagerBtns = $$(".pager-btn");
  var heroCopy = $("#hero-copy");
  var heroKicker = $("#hero-kicker");
  var heroEn = $("#hero-en");
  var heroTitle = $("#hero-title");
  var heroLead = $("#hero-lead");
  var heroCta2 = $("#hero-cta2");
  var currentSlide = 0;
  var slideTimer = null;
  var slideSwapTimer = null;

  function applySlideContent(slide) {
    if (!slide) return;
    if (heroEn && slide.dataset.en) heroEn.textContent = slide.dataset.en;
    if (heroTitle && slide.dataset.title) heroTitle.innerHTML = slide.dataset.title;
    if (heroLead && slide.dataset.lead) heroLead.textContent = slide.dataset.lead;
    if (heroKicker && slide.dataset.kicker) heroKicker.textContent = slide.dataset.kicker;
    if (heroCta2 && slide.dataset.cta2Href) {
      heroCta2.setAttribute("href", slide.dataset.cta2Href);
      heroCta2.textContent = slide.dataset.cta2Label || "진료 안내 보기";
    }
  }

  function goToSlide(index, immediate) {
    if (!heroSlides.length) return;
    index = ((index % heroSlides.length) + heroSlides.length) % heroSlides.length;
    var prev = currentSlide;
    currentSlide = index;
    heroSlides.forEach(function (s, i) { s.classList.toggle("is-active", i === index); });
    var heroRoot = $(".hero");
    if (heroRoot) heroRoot.classList.toggle("is-slide-1", index === 1);
    pagerBtns.forEach(function (b, i) {
      var on = i === index;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    var slide = heroSlides[index];
    if (immediate || !heroCopy) {
      applySlideContent(slide);
      return;
    }
    if (prev === index) return;
    heroCopy.classList.add("is-swapping");
    window.clearTimeout(slideSwapTimer);
    slideSwapTimer = window.setTimeout(function () {
      applySlideContent(slide);
      heroCopy.classList.remove("is-swapping");
    }, 320);
  }

  function startHeroAuto() {
    if (reduceMotion || heroSlides.length < 2) return;
    stopHeroAuto();
    slideTimer = window.setInterval(function () {
      if (!doc.hidden) goToSlide(currentSlide + 1);
    }, 7000);
  }
  function stopHeroAuto() {
    if (slideTimer) { window.clearInterval(slideTimer); slideTimer = null; }
  }

  if (heroSlides.length) {
    var heroSection = $(".hero");
    pagerBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        goToSlide(parseInt(b.getAttribute("data-slide-to"), 10) || 0);
        stopHeroAuto();
        startHeroAuto();
      });
    });
    if (heroSection) {
      heroSection.addEventListener("pointerenter", stopHeroAuto);
      heroSection.addEventListener("pointerleave", startHeroAuto);
      heroSection.addEventListener("focusin", stopHeroAuto);
      heroSection.addEventListener("focusout", startHeroAuto);
    }
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) stopHeroAuto(); else startHeroAuto();
    });
    startHeroAuto();
  }

  /* ---------- scroll reveal (IntersectionObserver + stagger) ---------- */
  var revealEls = $$("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- today highlight on hours tables ---------- */
  var today = new Date().getDay(); // 0 Sun … 6 Sat
  $$(".hours-row").forEach(function (row) {
    var days = (row.getAttribute("data-days") || "").split(",");
    var match = today !== 0 && days.indexOf(String(today)) !== -1;
    row.classList.toggle("is-today", match);
  });
  $$(".hours-live").forEach(function (live) {
    if (today === 0) live.textContent = "요일별 안내";
  });

  /* ---------- generic tabs (community) ---------- */
  var tabButtons = $$("[data-tab]");
  var tabPanels = $$("[data-panel]");
  function activateTab(name) {
    tabButtons.forEach(function (b) {
      var on = b.getAttribute("data-tab") === name;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.setAttribute("tabindex", on ? "0" : "-1");
    });
    tabPanels.forEach(function (p) {
      p.hidden = p.getAttribute("data-panel") !== name;
    });
  }
  if (tabButtons.length) {
    tabButtons.forEach(function (b) {
      b.addEventListener("click", function () { activateTab(b.getAttribute("data-tab")); });
    });
    var tablist = $(".c-tabs");
    if (tablist) {
      tablist.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var idx = tabButtons.indexOf(doc.activeElement);
        if (idx < 0) return;
        e.preventDefault();
        var next = (idx + (e.key === "ArrowRight" ? 1 : -1) + tabButtons.length) % tabButtons.length;
        tabButtons[next].focus();
        tabButtons[next].click();
      });
    }
    var params = new URLSearchParams(window.location.search);
    var wanted = params.get("tab");
    if (wanted && tabButtons.some(function (b) { return b.getAttribute("data-tab") === wanted; })) {
      activateTab(wanted);
    }
  }

  /* ---------- FAQ accordion ---------- */
  $$(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var panel = doc.getElementById(btn.getAttribute("aria-controls"));
      if (!item || !panel) return;
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      panel.hidden = open;
      item.classList.toggle("is-open", !open);
    });
  });

  /* ---------- notices (dynamic detail modal) ---------- */
  var NOTICES = {
    "notice-open": {
      tag: "NEW",
      title: "12월 소아청소년과 오픈 안내",
      meta: "2026.12 · 공지사항",
      blocks: [
        { p: "2026년 12월, 에스제일산부인과에서 소아청소년과 진료를 시작했습니다. 영유아 건강검진 · 국가예방접종부터 호흡기 · 알레르기, 성장 · 발달까지 아이의 연령에 맞춘 진료를 안내해 드립니다." },
        { p: "* 소아청소년과 세부 진료 항목과 진료시간은 예시이며, 병원 확정 자료 수신 후 최종 반영됩니다.", small: true }
      ]
    },
    "notice-hours": {
      tag: "TIME",
      title: "야간 · 공휴일 진료 안내",
      meta: "진료시간 안내 · 공지사항",
      blocks: [
        { p: "야간과 공휴일에도 아이가 갑자기 아플 때 가까운 곳에서 도움을 받으실 수 있도록 진료시간을 안내해 드립니다." },
        { hours: [["평일", "09:00 – 18:00"], ["야간 (월–금)", "18:00 – 19:00"], ["토요일", "09:00 – 14:00"], ["공휴일", "10:00 – 13:00"]] },
        { p: "* 소아청소년과 진료시간은 병원 확정 후 별도 안내됩니다. 기존 홈페이지 내 공휴일 표기(09시/10시)가 서로 달라 확인 후 최종 통일 예정입니다.", small: true }
      ]
    },
    "notice-duty": {
      tag: "12월",
      title: "12월 당직의 안내",
      meta: "2026.12 · 공지사항",
      blocks: [
        { p: "12월 야간(18:00~19:00) · 공휴일(10:00~13:00) 진료는 당직 의료진 편성에 따라 운영됩니다." },
        { p: "당직 일정은 병원 확정 공지 수신 후 이 게시판에 반영됩니다.", small: true }
      ]
    }
  };

  function openNotice(id) {
    var data = NOTICES[id];
    if (!data) return;
    var tagEl = $("#modal-notice-tag");
    var titleEl = $("#modal-notice-title");
    var metaEl = $("#modal-notice-meta");
    var bodyEl = $("#modal-notice-body");
    if (!bodyEl) return;
    if (tagEl) tagEl.textContent = data.tag;
    if (titleEl) titleEl.textContent = data.title;
    if (metaEl) metaEl.textContent = data.meta;
    bodyEl.textContent = "";
    data.blocks.forEach(function (block) {
      if (block.p) {
        var p = doc.createElement("p");
        p.textContent = block.p;
        if (block.small) p.className = "notice-small";
        bodyEl.appendChild(p);
      }
      if (block.hours) {
        var ul = doc.createElement("ul");
        ul.className = "notice-hours";
        block.hours.forEach(function (pair) {
          var li = doc.createElement("li");
          var s = doc.createElement("span");
          s.textContent = pair[0];
          var strong = doc.createElement("strong");
          strong.textContent = pair[1];
          li.appendChild(s);
          li.appendChild(strong);
          ul.appendChild(li);
        });
        bodyEl.appendChild(ul);
      }
    });
  }

  $$("[data-notice-id]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openNotice(btn.getAttribute("data-notice-id"));
      openModal("notice", btn);
    });
  });

  /* ---------- diagnosis fold bar (home) ---------- */
  var diagBtn = $(".diag-toggle");
  var diagBody = $("#diag-body");
  if (diagBtn && diagBody) {
    diagBtn.addEventListener("click", function () {
      var open = diagBtn.getAttribute("aria-expanded") === "true";
      diagBtn.setAttribute("aria-expanded", open ? "false" : "true");
      diagBody.hidden = open;
      var txt = $(".diag-toggle-text", diagBtn);
      if (txt) txt.textContent = open ? "펼쳐 보기" : "접기";
    });
  }

  /* ---------- non-reimbursable filter + search ---------- */
  var npSearch = $("#np-search");
  var npChips = $$(".np-chip");
  var npRows = $$("#np-tbody tr");
  var npCount = $("#np-count");
  var npEmpty = $("#np-empty");
  var npCat = "all";

  function applyNpFilter() {
    var q = (npSearch && npSearch.value ? npSearch.value : "").trim().toLowerCase();
    var shown = 0;
    npRows.forEach(function (row) {
      var okCat = npCat === "all" || row.getAttribute("data-cat") === npCat;
      var okText = !q || row.textContent.toLowerCase().indexOf(q) !== -1;
      var show = okCat && okText;
      row.hidden = !show;
      if (show) shown += 1;
    });
    if (npCount) npCount.textContent = "총 " + shown + "개 항목 표시 중";
    if (npEmpty) npEmpty.hidden = shown !== 0;
  }
  if (npRows.length) {
    npChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        npCat = chip.getAttribute("data-cat") || "all";
        npChips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        applyNpFilter();
      });
    });
    if (npSearch) npSearch.addEventListener("input", applyNpFilter);
    applyNpFilter();
  }
})();
