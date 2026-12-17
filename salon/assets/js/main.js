/* ==========================================================================
   SALON DE MOOD — portfolio sample interactions
   reveal · header · mobile nav · tabs · faq · gallery filter · form/modal
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- year ---------- */
  $$(".js-year").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- header state + scroll progress ---------- */
  var header = $(".site-header");
  var progress = $(".scroll-progress");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (progress) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ---------- scroll reveal ---------- */
  var revealEls = $$("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- mobile nav ---------- */
  var navToggle = $(".nav-toggle");
  var mobileNav = $("#mobile-nav");
  var body = document.body;

  function setMobileNav(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    mobileNav.classList.toggle("is-open", open);
    mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
    body.classList.toggle("nav-open", open);
    body.style.overflow = open ? "hidden" : "";
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      setMobileNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    $$("a", mobileNav).forEach(function (a) {
      a.addEventListener("click", function () { setMobileNav(false); });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) setMobileNav(false);
    });
  }

  /* ---------- active nav link ---------- */
  var navLinks = $$(".nav a");
  var sections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navLinks.forEach(function (a) {
            a.classList.toggle("is-current", a.getAttribute("href") === "#" + id);
          });
        }
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- menu tabs ---------- */
  var tabs = $$(".tab");
  var panels = $$(".tab-panel");

  function activateTab(tab, focus) {
    var id = tab.getAttribute("data-tab");
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.setAttribute("tabindex", on ? "0" : "-1");
    });
    panels.forEach(function (p) {
      var on = p.getAttribute("data-panel") === id;
      if (on) {
        p.hidden = false;
        p.classList.remove("is-in");
        void p.offsetWidth;
        p.classList.add("is-in");
      } else {
        p.hidden = true;
        p.classList.remove("is-in");
      }
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { activateTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        activateTab(next, true);
      }
    });
  });

  /* ---------- FAQ accordion ---------- */
  var faqButtons = $$(".faq-q");

  function openFaq(btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.setAttribute("aria-expanded", "true");
    panel.style.maxHeight = panel.scrollHeight + "px";
  }

  function closeFaq(btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.setAttribute("aria-expanded", "false");
    panel.style.maxHeight = panel.scrollHeight + "px";
    void panel.offsetHeight;
    panel.style.maxHeight = "0px";
  }

  faqButtons.forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;

    if (btn.getAttribute("aria-expanded") === "true") {
      // first item is open by default; let it measure naturally after fonts load
      panel.style.maxHeight = "none";
    }

    btn.addEventListener("click", function () {
      var isOpen = btn.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        if (panel.style.maxHeight === "none") panel.style.maxHeight = panel.scrollHeight + "px";
        void panel.offsetHeight;
        closeFaq(btn);
      } else {
        openFaq(btn);
      }
    });

    panel.addEventListener("transitionend", function (e) {
      if (e.propertyName !== "max-height") return;
      if (btn.getAttribute("aria-expanded") === "true") panel.style.maxHeight = "none";
    });
  });

  window.addEventListener("resize", function () {
    faqButtons.forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      if (!panel) return;
      if (btn.getAttribute("aria-expanded") === "true") panel.style.maxHeight = "none";
    });
  });

  /* ---------- gallery filter ---------- */
  var filterButtons = $$(".filter-btn");
  var gCards = $$(".g-card");
  var gCount = $("#gallery-visible-count");

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });

      var visible = 0;
      gCards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
        var show = filter === "all" || cats.indexOf(filter) !== -1;
        card.classList.toggle("is-hidden", !show);
        card.classList.remove("is-pop");
        if (show) {
          visible += 1;
          if (!reduceMotion) {
            void card.offsetWidth;
            card.style.animationDelay = (visible - 1) * 0.05 + "s";
            card.classList.add("is-pop");
          }
          card.classList.add("is-visible");
        }
      });
      if (gCount) gCount.textContent = String(visible);
    });
  });

  /* ---------- reservation form + modal ---------- */
  var form = $("#reserve-form");
  var modal = $("#reserve-modal");
  var summary = $("#reserve-summary");
  var modalTitle = $("#reserve-modal-title");
  var lastFocus = null;

  var dateInput = $("#rs-date");
  if (dateInput) {
    var now = new Date();
    var iso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = iso;
  }

  function fieldWrap(input) { return input.closest(".field"); }

  function setInvalid(input, invalid) {
    var wrap = fieldWrap(input);
    if (!wrap) return;
    wrap.classList.toggle("is-invalid", invalid);
    input.setAttribute("aria-invalid", invalid ? "true" : "false");
  }

  function validateInput(input) {
    if (!input) return true;
    var val = (input.value || "").trim();
    var ok = true;

    if (input.id === "rs-name") ok = val.length >= 2;
    else if (input.id === "rs-phone") ok = /^01[016789]-?\d{3,4}-?\d{4}$/.test(val.replace(/\s/g, ""));
    else if (input.id === "rs-service" || input.id === "rs-time") ok = val !== "";
    else if (input.id === "rs-date") ok = val !== "" && (!dateInput.min || val >= dateInput.min);
    else if (input.id === "rs-agree") ok = input.checked;

    setInvalid(input, !ok);
    return ok;
  }

  function formatDate(value) {
    if (!value) return "";
    var parts = value.split("-");
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return value;
    try {
      return new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "short" }).format(d);
    } catch (err) {
      return value;
    }
  }

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    body.style.overflow = "hidden";
    var closeBtn = $(".modal-close", modal);
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  if (form) {
    var inputs = $$("input, select, textarea", form);
    inputs.forEach(function (input) {
      input.addEventListener("blur", function () { validateInput(input); });
      input.addEventListener("input", function () { if (fieldWrap(input) && fieldWrap(input).classList.contains("is-invalid")) validateInput(input); });
      input.addEventListener("change", function () { if (fieldWrap(input) && fieldWrap(input).classList.contains("is-invalid")) validateInput(input); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var required = ["#rs-name", "#rs-phone", "#rs-service", "#rs-date", "#rs-time", "#rs-agree"].map(function (s) { return $(s); });
      var firstInvalid = null;
      required.forEach(function (input) {
        var ok = validateInput(input);
        if (!ok && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var rows = [
        ["이름", $("#rs-name").value.trim()],
        ["연락처", $("#rs-phone").value.trim()],
        ["희망 시술", $("#rs-service").value],
        ["담당 디자이너", $("#rs-designer").value || "상관없음 (가능한 디자이너 배정)"],
        ["희망 일시", formatDate($("#rs-date").value) + " " + $("#rs-time").value],
        ["요청사항", ($("#rs-memo").value || "").trim() || "없음"]
      ];

      if (summary) {
        summary.innerHTML = "";
        rows.forEach(function (row) {
          var wrap = document.createElement("div");
          var dt = document.createElement("dt");
          var dd = document.createElement("dd");
          dt.textContent = row[0];
          dd.textContent = row[1];
          wrap.appendChild(dt);
          wrap.appendChild(dd);
          summary.appendChild(wrap);
        });
      }
      if (modalTitle) modalTitle.textContent = $("#rs-name").value.trim() + "님, 예약 상담 신청이 접수되었습니다";

      openModal();
      form.reset();
      inputs.forEach(function (input) { setInvalid(input, false); });
    });
  }

  if (modal) {
    $$("[data-modal-close]", modal).forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (modal && !modal.hidden) closeModal();
    if (navToggle && navToggle.getAttribute("aria-expanded") === "true") setMobileNav(false);
  });

  /* ---------- close mobile nav when viewport goes desktop ---------- */
  window.addEventListener("orientationchange", function () {
    if (window.innerWidth > 920) setMobileNav(false);
  });
})();
