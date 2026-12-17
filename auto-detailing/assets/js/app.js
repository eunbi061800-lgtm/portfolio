/* MOTORS LAB — interactions */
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
    if (head) head.classList.toggle("is-stuck", window.pageYOffset > 6);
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
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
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
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3000);
  }

  /* ================= gallery filter + lightbox ================= */
  var filters = $$(".filter[data-filter]");
  var cards = $$(".gal-card[data-cat]");
  if (filters.length && cards.length) {
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        filters.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        cards.forEach(function (card) {
          var cats = card.getAttribute("data-cat").split(" ");
          var show = f === "all" || cats.indexOf(f) !== -1;
          if (show) card.removeAttribute("hidden");
          else card.setAttribute("hidden", "");
        });
      });
    });
    filters.forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("is-on") ? "true" : "false"); });
  }

  var lbox = doc.getElementById("lbox");
  if (lbox && cards.length) {
    var lboxImg = doc.getElementById("lboxImg");
    var lboxTitle = doc.getElementById("lboxTitle");
    var lboxDesc = doc.getElementById("lboxDesc");
    var list = [];
    var cur = 0;
    var lastFocus = null;

    function collect() {
      list = cards.filter(function (c) { return !c.hasAttribute("hidden"); });
    }
    function show(i) {
      if (!list.length) return;
      cur = (i + list.length) % list.length;
      var c = list[cur];
      lboxImg.src = c.getAttribute("data-img");
      lboxImg.alt = c.getAttribute("data-title") + " 시공 사진";
      lboxTitle.textContent = c.getAttribute("data-title");
      lboxDesc.textContent = c.getAttribute("data-desc");
    }
    function openLbox(card) {
      collect();
      lastFocus = card;
      show(list.indexOf(card));
      lbox.classList.add("is-on");
      lbox.setAttribute("aria-hidden", "false");
      doc.body.style.overflow = "hidden";
      $(".lbox-close", lbox).focus();
    }
    function closeLbox() {
      lbox.classList.remove("is-on");
      lbox.setAttribute("aria-hidden", "true");
      doc.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    cards.forEach(function (card) {
      card.addEventListener("click", function () { openLbox(card); });
    });
    $(".lbox-close", lbox).addEventListener("click", closeLbox);
    lbox.addEventListener("click", function (e) { if (e.target === lbox) closeLbox(); });
    var prev = doc.getElementById("lboxPrev");
    var next = doc.getElementById("lboxNext");
    if (prev) prev.addEventListener("click", function () { show(cur - 1); });
    if (next) next.addEventListener("click", function () { show(cur + 1); });
    doc.addEventListener("keydown", function (e) {
      if (!lbox.classList.contains("is-on")) return;
      if (e.key === "Escape") closeLbox();
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
  }

  /* ================= estimate calculator ================= */
  var calc = doc.getElementById("calc");
  if (calc) {
    var DATA = {
      ppf: {
        name: "PPF 페인트 보호 필름",
        parts: [
          { id: "front", name: "전면부", sub: "범퍼·본넷·펜더·헤드램프", price: 1390000, days: 1 },
          { id: "side", name: "측면부", sub: "도어 4장·리어펜더", price: 1690000, days: 1 },
          { id: "rear", name: "후면부", sub: "트렁크·리어범퍼", price: 890000, days: 1 },
          { id: "full", name: "전신", sub: "풀 바디", price: 3900000, days: 3 }
        ],
        grades: [
          { id: "std", name: "스탠다드", sub: "7년 보증", add: 0 },
          { id: "prem", name: "프리미엄", sub: "자가복원 10년", add: 450000 },
          { id: "matte", name: "매트 전용", sub: "매트 도장 대응", add: 300000 }
        ]
      },
      wrap: {
        name: "색상 랩핑",
        parts: [
          { id: "full", name: "전신 색상 변경", sub: "도어·본넷·루프 포함", price: 2900000, days: 3 },
          { id: "roof", name: "루프·미러", sub: "부분 포인트", price: 450000, days: 1 },
          { id: "chrome", name: "크롬 블랙아웃", sub: "윈도우 몰딩·엠블럼", price: 380000, days: 1 }
        ],
        grades: [
          { id: "gloss", name: "글로스", sub: "광택", add: 0 },
          { id: "satin", name: "새틴", sub: "반광", add: 250000 },
          { id: "matte", name: "매트", sub: "무광", add: 350000 }
        ]
      },
      coating: {
        name: "유리막 코팅",
        parts: [
          { id: "full", name: "전신 유리막", sub: "9H · 전면 포함", price: 890000, days: 2 },
          { id: "front", name: "전면부 유리막", sub: "본넷·범퍼", price: 390000, days: 1 },
          { id: "glass", name: "유리 발수", sub: "전면·측면·후면", price: 180000, days: 1 }
        ],
        grades: [
          { id: "3y", name: "3년 보증", sub: "기본", add: 0 },
          { id: "5y", name: "5년 보증", sub: "케어 2회 포함", add: 300000 }
        ]
      }
    };
    var CARS = [
      { id: "small", name: "경차·소형", add: -150000 },
      { id: "sedan", name: "세단", add: 0 },
      { id: "suv", name: "SUV", add: 280000 },
      { id: "large", name: "대형 SUV·밴", add: 480000 },
      { id: "import", name: "수입차", add: 350000 }
    ];
    var OPTS = [
      { id: "interior", name: "실내 디테일링", sub: "시트·매트·에어컨", price: 180000 },
      { id: "wheel", name: "휠·캘리퍼 코팅", sub: "4륜", price: 120000 },
      { id: "tint", name: "전면 썬팅", sub: "농도 선택", price: 250000 },
      { id: "head", name: "헤드램프 보호", sub: "PPF 전용", price: 90000 }
    ];
    var state = { svc: "ppf", car: "sedan", part: "front", grade: "std", opts: [] };
    var svcBox = doc.getElementById("svcChips");
    var carBox = doc.getElementById("carChips");
    var partBox = doc.getElementById("partChips");
    var gradeBox = doc.getElementById("gradeChips");
    var optBox = doc.getElementById("optList");
    var outLines = doc.getElementById("outLines");
    var outTotal = doc.getElementById("outTotal");
    var outDays = doc.getElementById("outDays");
    var outSvc = doc.getElementById("outSvc");
    var outCta = doc.getElementById("outCta");

    function won(n) { return "₩" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

    function renderChips(box, items, name, chosen, onChange) {
      box.innerHTML = items.map(function (it) {
        return '<label class="chip"><input type="radio" name="' + name + '" value="' + it.id + '"' +
          (it.id === chosen ? " checked" : "") + '><span>' + it.name +
          (it.sub ? " <small>" + it.sub + "</small>" : "") + "</span></label>";
      }).join("");
      $$("input", box).forEach(function (input) {
        input.addEventListener("change", function () { onChange(input.value); });
      });
    }

    function renderParts() {
      var d = DATA[state.svc];
      renderChips(partBox, d.parts.map(function (p) { return { id: p.id, name: p.name, sub: p.sub }; }), "part", state.part, function (v) {
        state.part = v; update();
      });
      renderChips(gradeBox, d.grades, "grade", state.grade, function (v) { state.grade = v; update(); });
      var hint = doc.getElementById("partHint");
      if (hint) hint.textContent = d.parts.length + "가지";
    }

    function renderOpts() {
      optBox.innerHTML = OPTS.map(function (o) {
        return '<label class="opt"><input type="checkbox" value="' + o.id + '"' +
          (state.opts.indexOf(o.id) !== -1 ? " checked" : "") +
          '><span><strong>' + o.name + '</strong><small>' + o.sub + " · " + won(o.price) + "</small></span></label>";
      }).join("");
      $$("input", optBox).forEach(function (input) {
        input.addEventListener("change", function () {
          var i = state.opts.indexOf(input.value);
          if (input.checked && i === -1) state.opts.push(input.value);
          if (!input.checked && i !== -1) state.opts.splice(i, 1);
          update();
        });
      });
      $$(".opt", optBox).forEach(function (label) {
        var input = $("input", label);
        var sync = function () { label.classList.toggle("is-on", input.checked); };
        input.addEventListener("change", sync);
        sync();
      });
    }

    function update() {
      var d = DATA[state.svc];
      var part = d.parts.filter(function (p) { return p.id === state.part; })[0] || d.parts[0];
      var grade = d.grades.filter(function (g) { return g.id === state.grade; })[0] || d.grades[0];
      var car = CARS.filter(function (c) { return c.id === state.car; })[0] || CARS[1];
      var opts = OPTS.filter(function (o) { return state.opts.indexOf(o.id) !== -1; });
      var optSum = opts.reduce(function (s, o) { return s + o.price; }, 0);
      var total = part.price + grade.add + car.add + optSum;

      var rows = [
        ["기본 · " + d.name + " / " + part.name, won(part.price), false],
        ["차종 · " + car.name, car.add === 0 ? "포함" : (car.add > 0 ? "+" : "−") + won(Math.abs(car.add)), true],
        ["등급 · " + grade.name + " (" + grade.sub + ")", grade.add === 0 ? "포함" : "+" + won(grade.add), true]
      ];
      opts.forEach(function (o) { rows.push(["옵션 · " + o.name, "+" + won(o.price), true]); });

      outLines.innerHTML = rows.map(function (r) {
        return "<div><dt>" + r[0] + "</dt><dd" + (r[2] ? ' class="plus"' : "") + ">" + r[1] + "</dd></div>";
      }).join("");
      outTotal.textContent = won(total);
      outSvc.textContent = d.name;
      var days = part.days + (opts.length ? 0.5 : 0);
      outDays.textContent = "예상 기간 " + (days % 1 ? days.toFixed(1) : days) + "일 · " + car.name + " 기준";

      var q = "?svc=" + state.svc + "&car=" + state.car + "&part=" + state.part +
        "&grade=" + state.grade + "&opts=" + state.opts.join(",") + "&total=" + total;
      if (outCta) outCta.setAttribute("href", "contact.html" + q);
    }

    renderChips(svcBox, [{ id: "ppf", name: "PPF" }, { id: "wrap", name: "색상 랩핑" }, { id: "coating", name: "유리막" }], "svc", state.svc, function (v) {
      state.svc = v;
      state.part = DATA[v].parts[0].id;
      state.grade = DATA[v].grades[0].id;
      renderParts(); update();
    });
    renderChips(carBox, CARS.map(function (c) { return { id: c.id, name: c.name }; }), "car", state.car, function (v) { state.car = v; update(); });
    renderParts();
    renderOpts();
    update();
  }

  /* ================= contact form ================= */
  var form = doc.getElementById("bookForm");
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var svcMap = { ppf: "PPF (페인트 보호 필름)", wrap: "색상 랩핑", coating: "유리막 코팅" };
    var partMap = {
      ppf: { front: "전면부", side: "측면부", rear: "후면부", full: "전신" },
      wrap: { full: "전신 색상 변경", roof: "루프·미러", chrome: "크롬 블랙아웃" },
      coating: { full: "전신 유리막", front: "전면부 유리막", glass: "유리 발수" }
    };
    var estChip = doc.getElementById("estChip");
    if (params.get("svc") && svcMap[params.get("svc")]) {
      var svcSel = doc.getElementById("f-svc");
      if (svcSel) svcSel.value = svcMap[params.get("svc")];
      var total = Number(params.get("total") || 0);
      var partTxt = (partMap[params.get("svc")] || {})[params.get("part")] || "";
      if (estChip && total > 0) {
        estChip.innerHTML = "계산기에서 넘어온 예상 견적 · <b>" + svcMap[params.get("svc")] + (partTxt ? " / " + partTxt : "") +
          " · ₩" + total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "</b><br>상담 시 차량 상태를 확인한 뒤 최종 금액을 확정합니다.";
        estChip.classList.add("is-on");
      }
      var memo = doc.getElementById("f-msg");
      if (memo && partTxt && !memo.value) memo.value = "견적 계산기에서 " + svcMap[params.get("svc")] + " / " + partTxt + "로 계산했습니다.";
    }

    var done = doc.getElementById("bookDone");
    var again = doc.getElementById("bookAgain");

    function setError(input, on) {
      var f = input.closest(".field");
      if (f) f.classList.toggle("has-error", on);
      input.setAttribute("aria-invalid", on ? "true" : "false");
    }
    function validPhone(v) { var d = v.replace(/[^0-9]/g, ""); return d.length >= 9 && d.length <= 11; }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, firstBad = null;
      var checks = [
        ["f-name", function (el) { return el.value.trim().length > 1; }],
        ["f-phone", function (el) { return validPhone(el.value); }],
        ["f-svc", function (el) { return el.value !== ""; }],
        ["f-date", function (el) { return el.value !== ""; }]
      ];
      checks.forEach(function (c) {
        var el = doc.getElementById(c[0]);
        var bad = !c[1](el);
        setError(el, bad);
        if (bad) { ok = false; firstBad = firstBad || el; }
      });
      var consent = doc.getElementById("f-consent");
      var cb = !consent.checked;
      consent.closest(".consent").classList.toggle("has-error", cb);
      if (cb) { ok = false; firstBad = firstBad || consent; }
      if (!ok) {
        toast("필수 항목을 확인해 주세요.");
        if (firstBad) { firstBad.focus({ preventScroll: true }); firstBad.scrollIntoView({ behavior: "smooth", block: "center" }); }
        return;
      }
      var d = doc.getElementById("f-date").value.split("-");
      doc.getElementById("doneName").textContent = doc.getElementById("f-name").value.trim() + " 님";
      doc.getElementById("doneSvc").textContent = doc.getElementById("f-svc").value;
      doc.getElementById("doneDate").textContent = d[0] + "." + d[1] + "." + d[2];
      doc.getElementById("doneCar").textContent = doc.getElementById("f-car").value.trim() || "미입력";
      form.style.display = "none";
      done.hidden = false;
      done.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("예약 문의가 접수되었습니다.");
    });

    ["f-name", "f-phone", "f-svc", "f-date"].forEach(function (id) {
      var el = doc.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === "SELECT" ? "change" : "input", function () { setError(el, false); });
    });
    doc.getElementById("f-consent").addEventListener("change", function () {
      this.closest(".consent").classList.remove("has-error");
    });

    if (again) {
      again.addEventListener("click", function () {
        done.hidden = true;
        form.style.display = "";
        form.reset();
        $$(".has-error", form).forEach(function (el) { el.classList.remove("has-error"); });
        doc.getElementById("f-name").focus();
      });
    }
  }

  var yr = doc.getElementById("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
