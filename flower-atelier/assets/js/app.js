/* ATELIER FLORA — page interactions */
(function () {
  "use strict";

  var doc = document;
  var head = doc.getElementById("site-head");
  var navToggle = doc.querySelector(".nav-toggle");
  var mnav = doc.getElementById("mobile-nav");
  var toastEl = doc.getElementById("toast");

  /* ---------- header ---------- */
  var onScroll = function () {
    if (head) head.classList.toggle("is-stuck", window.pageYOffset > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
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
      if (navToggle.getAttribute("aria-expanded") === "true") closeNav();
      else openNav();
    });
    mnav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mnav.classList.contains("is-open")) {
        closeNav();
        navToggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 940 && mnav.classList.contains("is-open")) closeNav();
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = [].slice.call(doc.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- class tabs ---------- */
  var tabs = [].slice.call(doc.querySelectorAll(".tab"));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (panel) {
        panel.classList.toggle("is-on", on);
        if (on) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
      }
    });
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var next = tabs[(index + dir + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3200);
  }

  /* ---------- booking form ---------- */
  var form = doc.getElementById("bookForm");
  var done = doc.getElementById("bookDone");
  var again = doc.getElementById("bookAgain");

  function fieldOf(input) { return input.closest(".field"); }

  function setError(input, on) {
    var f = fieldOf(input);
    if (f) f.classList.toggle("has-error", on);
    input.setAttribute("aria-invalid", on ? "true" : "false");
  }

  function validPhone(v) {
    var digits = v.replace(/[^0-9]/g, "");
    return digits.length >= 9 && digits.length <= 11;
  }

  function validate() {
    var ok = true;
    var firstBad = null;
    var name = doc.getElementById("f-name");
    var phone = doc.getElementById("f-phone");
    var kind = doc.getElementById("f-kind");
    var date = doc.getElementById("f-date");
    var consent = doc.getElementById("f-consent");

    [[name, name.value.trim().length > 1],
     [phone, validPhone(phone.value)],
     [kind, kind.value !== ""],
     [date, date.value !== ""]
    ].forEach(function (pair) {
      var bad = !pair[1];
      setError(pair[0], bad);
      if (bad) { ok = false; firstBad = firstBad || pair[0]; }
    });

    var consBad = !consent.checked;
    consent.closest(".consent").classList.toggle("has-error", consBad);
    if (consBad) {
      ok = false;
      firstBad = firstBad || consent;
    }
    if (firstBad) {
      firstBad.focus({ preventScroll: true });
      firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return ok;
  }

  function prettyDate(v) {
    if (!v) return "-";
    var p = v.split("-");
    return p[0] + "." + p[1] + "." + p[2];
  }

  if (form) {
    ["f-name", "f-phone", "f-kind", "f-date"].forEach(function (id) {
      var el = doc.getElementById(id);
      if (!el) return;
      var ev = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(ev, function () {
        var good = id === "f-phone" ? validPhone(el.value)
          : id === "f-kind" ? el.value !== ""
          : id === "f-date" ? el.value !== ""
          : el.value.trim().length > 1;
        if (good) setError(el, false);
      });
    });
    doc.getElementById("f-consent").addEventListener("change", function () {
      this.closest(".consent").classList.remove("has-error");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        toast("입력하지 않았거나 형식이 맞지 않는 항목이 있습니다.");
        return;
      }
      var name = doc.getElementById("f-name").value.trim();
      doc.getElementById("doneName").textContent = name + " 님";
      doc.getElementById("doneKind").textContent = doc.getElementById("f-kind").value;
      doc.getElementById("doneDate").textContent = prettyDate(doc.getElementById("f-date").value);
      doc.getElementById("donePeople").textContent = doc.getElementById("f-people").value.replace("명", "") + "명";
      form.hidden = true;
      form.style.display = "none";
      done.hidden = false;
      done.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("문의가 접수되었습니다. 영업시간 내에 연락드릴게요.");
    });
  }

  if (again) {
    again.addEventListener("click", function () {
      done.hidden = true;
      form.hidden = false;
      form.style.display = "";
      form.reset();
      [].slice.call(form.querySelectorAll(".has-error")).forEach(function (el) {
        el.classList.remove("has-error");
      });
      doc.getElementById("f-name").focus();
    });
  }

  /* ---------- year ---------- */
  var yr = doc.getElementById("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
