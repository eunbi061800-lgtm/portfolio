/* STUDIO ARCH — interactions */
(function () {
  "use strict";
  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || doc).querySelectorAll(s)); };

  var head = doc.getElementById("site-head");
  var navToggle = $(".nav-toggle");
  var mnav = doc.getElementById("mobile-nav");
  var toastEl = doc.getElementById("toast");

  function onScroll() {
    if (head) head.classList.toggle("is-stuck", window.pageYOffset > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeNav() {
    if (!mnav) return;
    mnav.classList.remove("is-open");
    mnav.setAttribute("aria-hidden", "true");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "메뉴 열기");
    doc.body.style.overflow = "";
  }
  function openNav() {
    mnav.classList.add("is-open");
    mnav.setAttribute("aria-hidden", "false");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "메뉴 닫기");
    doc.body.style.overflow = "hidden";
  }
  if (navToggle && mnav) {
    navToggle.addEventListener("click", function () {
      navToggle.getAttribute("aria-expanded") === "true" ? closeNav() : openNav();
    });
    mnav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mnav.classList.contains("is-open")) { closeNav(); navToggle.focus(); }
    });
  }

  var revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3200);
  }

  /* ---------- project filter ---------- */
  var filters = $$(".filter[data-filter]");
  var cards = $$(".pcard[data-cat]");
  if (filters.length && cards.length) {
    filters.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.classList.contains("is-on") ? "true" : "false");
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        filters.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        cards.forEach(function (card) {
          var show = f === "all" || card.getAttribute("data-cat") === f;
          if (show) card.removeAttribute("hidden");
          else card.setAttribute("hidden", "");
        });
      });
    });
  }

  /* ---------- consult form ---------- */
  var form = doc.getElementById("consultForm");
  if (form) {
    var done = doc.getElementById("consultDone");
    var again = doc.getElementById("consultAgain");
    var phone = doc.getElementById("c-phone");

    function setError(el, on) {
      var f = el.closest(".field");
      if (f) f.classList.toggle("has-error", on);
      el.setAttribute("aria-invalid", on ? "true" : "false");
    }
    function validPhone(v) { var d = v.replace(/[^0-9]/g, ""); return d.length >= 9 && d.length <= 11; }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, first = null;
      [["c-name", function (el) { return el.value.trim().length > 1; }],
       ["c-phone", function (el) { return validPhone(el.value); }],
       ["c-site", function (el) { return el.value.trim().length > 1; }],
       ["c-type", function (el) { return el.value !== ""; }]
      ].forEach(function (c) {
        var el = doc.getElementById(c[0]);
        var bad = !c[1](el);
        setError(el, bad);
        if (bad) { ok = false; first = first || el; }
      });
      var consent = doc.getElementById("c-consent");
      var cb = !consent.checked;
      consent.closest(".consent").classList.toggle("has-error", cb);
      if (cb) { ok = false; first = first || consent; }
      if (!ok) {
        toast("필수 항목을 확인해 주세요.");
        if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ behavior: "smooth", block: "center" }); }
        return;
      }
      doc.getElementById("doneName").textContent = doc.getElementById("c-name").value.trim() + " 님";
      doc.getElementById("doneType").textContent = doc.getElementById("c-type").value;
      doc.getElementById("doneSite").textContent = doc.getElementById("c-site").value.trim();
      doc.getElementById("doneScale").textContent = doc.getElementById("c-scale").value || "미정";
      form.style.display = "none";
      done.hidden = false;
      done.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("상담 신청이 접수되었습니다.");
    });

    ["c-name", "c-phone", "c-site", "c-type"].forEach(function (id) {
      var el = doc.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === "SELECT" ? "change" : "input", function () { setError(el, false); });
    });
    doc.getElementById("c-consent").addEventListener("change", function () {
      this.closest(".consent").classList.remove("has-error");
    });

    if (again) {
      again.addEventListener("click", function () {
        done.hidden = true;
        form.style.display = "";
        form.reset();
        $$(".has-error", form).forEach(function (el) { el.classList.remove("has-error"); });
        doc.getElementById("c-name").focus();
      });
    }
  }

  /* ---------- newsletter ---------- */
  var news = doc.getElementById("newsForm");
  if (news) {
    var msg = doc.getElementById("newsMsg");
    news.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("input", news);
      var v = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        if (msg) msg.textContent = "이메일 주소 형식을 확인해 주세요.";
        input.focus();
        return;
      }
      if (msg) msg.textContent = "구독이 등록되었습니다. 다음 저널을 보내드릴게요.";
      news.reset();
      toast("저널 구독이 등록되었습니다.");
    });
  }

  var yr = doc.getElementById("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
