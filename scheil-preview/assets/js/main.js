/* ==========================================================================
   S CHEIL — 에스제일산부인과 · 소아청소년과 리뉴얼 제안 시안
   mode switch · header · mobile nav · notice/contact modal · diag toggle · reveal
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };

  /* ---------- year ---------- */
  $$(".js-year").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- mode switch (산부인과 ↔ 소아청소년과) ---------- */
  var modeBtns = $$("[data-mode-btn]");
  var mainEl = $("#main");

  function setMode(mode, silent) {
    if (mode !== "obgy" && mode !== "ped") return;
    root.setAttribute("data-mode", mode);
    modeBtns.forEach(function (b) {
      var on = b.getAttribute("data-mode-btn") === mode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (mainEl && !silent) {
      mainEl.classList.remove("mode-anim");
      void mainEl.offsetWidth;
      mainEl.classList.add("mode-anim");
      window.setTimeout(function () { mainEl.classList.remove("mode-anim"); }, 520);
    }
  }

  modeBtns.forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.getAttribute("data-mode-btn")); });
  });
  $$("[data-target-mode]").forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.getAttribute("data-target-mode")); });
  });
  setMode(root.getAttribute("data-mode") || "obgy", true);

  /* ---------- header state + scroll progress ---------- */
  var header = $(".site-header");
  var progress = $(".scroll-progress");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 6);
    if (progress) {
      var max = root.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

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
    if (open) { var c = $(".modal:not([hidden])"); if (c) return; }
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    $$("a, button", mobileNav).forEach(function (el) {
      if (el.hasAttribute("data-modal-open")) return;
      el.addEventListener("click", function () { setNav(false); });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1140 && body.classList.contains("nav-open")) setNav(false);
    });
  }

  /* ---------- modals (공지사항 · 진료 예약/상담) ---------- */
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

  /* ---------- diagnosis memo toggle ---------- */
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

  /* ---------- today hours highlight ---------- */
  var today = new Date().getDay(); // 0 Sun … 6 Sat
  $$(".hours-row").forEach(function (row) {
    var days = (row.getAttribute("data-days") || "").split(",");
    var match = today !== 0 && days.indexOf(String(today)) !== -1;
    row.classList.toggle("is-today", match);
  });
  var live = $(".hours-live");
  if (live && today === 0) live.textContent = "요일별 안내";

  /* ---------- scroll reveal ---------- */
  var revealEls = $$("[data-reveal]");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }
})();
