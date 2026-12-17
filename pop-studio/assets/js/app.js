/* PICKLY STUDIO — portfolio sample interactions */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- price table ---------------- */
  var P = {
    pkg: { self: 39000, profile: 79000, concept: 129000 },
    included: { self: 2, profile: 1, concept: 4 },
    extraPerson: 10000,
    time30: 20000,
    time60: 35000,
    print: 3000,
    retouch: 8000,
    film: 15000
  };
  var PNAME = { self: '셀프 스냅 30분', profile: '프로필 스냅 60분', concept: '컨셉 스냅 90분' };
  var won = function (n) { return n.toLocaleString('ko-KR'); };

  /* ---------------- header + mobile nav ---------------- */
  var head = document.querySelector('.site-head');
  var burger = document.getElementById('burger');
  var mnav = document.getElementById('mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mnav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mnav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }
  var lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (head && !(mnav && mnav.classList.contains('open'))) {
      head.classList.toggle('hide', y > 420 && y > lastY);
    }
    lastY = y;
  }, { passive: true });

  /* ---------------- reveal + stamp ---------------- */
  var targets = document.querySelectorAll('[data-rv], .stamp-badge');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* ---------------- marquee: duplicate for seamless loop ---------------- */
  document.querySelectorAll('.mq-track').forEach(function (track) {
    var html = track.innerHTML;
    track.innerHTML = html + html;
  });

  /* ---------------- typing headline ---------------- */
  var typeEl = document.getElementById('typed');
  if (typeEl) {
    var words = ['셀프 포토', '프로필', '컨셉 스냅', '우정 스냅'];
    var wi = 0, ci = 0, deleting = false;
    var tick = function () {
      var w = words[wi];
      ci += deleting ? -1 : 1;
      typeEl.textContent = w.slice(0, ci);
      var delay = deleting ? 55 : 105;
      if (!deleting && ci === w.length) { delay = 1500; deleting = true; }
      else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 320; }
      setTimeout(tick, delay);
    };
    if (reduce) { typeEl.textContent = words[0]; } else { setTimeout(tick, 500); }
  }

  /* ---------------- rooms: theme switcher ---------------- */
  var stage = document.getElementById('stage');
  if (stage) {
    var shots = Array.prototype.slice.call(stage.querySelectorAll('.stage-shot'));
    var themeBtns = Array.prototype.slice.call(document.querySelectorAll('.theme-btn'));
    var out = {
      k: document.getElementById('room-k'),
      name: document.getElementById('room-name'),
      desc: document.getElementById('room-desc'),
      spec1: document.getElementById('spec-1'),
      spec2: document.getElementById('spec-2'),
      spec3: document.getElementById('spec-3'),
      spec4: document.getElementById('spec-4')
    };
    var rooms = {
      butter: { k: 'ROOM 01 · BUTTER', name: '버터 룸', desc: '크림빛 벽과 노란 조명, 둥근 거울과 크롬 소품. 셀프 촬영이 처음이어도 가장 편하게 찍히는 기본 룸입니다.', s: ['2인', '3.2m × 2.8m', '링라이트 2대', '하트 · 풍선 소품'], shot: 0 },
      coral: { k: 'ROOM 02 · CORAL', name: '코랄 룸', desc: '체커보드 바닥과 코랄 벨벳 소파, 하트 미러. 유쾌한 표정이 잘 살아나는 파티 무드 룸입니다.', s: ['3인', '3.4m × 3.0m', '컬러 젤 조명', '체커보드 · 소파'], shot: 1 },
      cobalt: { k: 'ROOM 03 · COBALT', name: '코발트 룸', desc: '일렉트릭 블루 벽과 미러볼, 크롬 스툴. Y2K 무드의 프로필과 단체 컷을 가장 많이 찍는 룸입니다.', s: ['4인', '3.6m × 3.2m', '미러볼 · 스포트', '크롬 스툴 · 미러'], shot: 2 },
      cream: { k: 'ROOM 04 · CREAM', name: '크림 룸', desc: '순백 배경과 자연광. 증명사진부터 커플 프로필까지, 얼굴이 가장 깨끗하게 남는 룸입니다.', s: ['2인', '3.0m × 2.6m', '자연광 · 반사판', '우드 스툴 · 꽃 소품'], shot: 3 }
    };
    var setRoom = function (key) {
      var r = rooms[key];
      if (!r) return;
      document.documentElement.setAttribute('data-theme', key);
      shots.forEach(function (s, i) { s.classList.toggle('on', i === r.shot); });
      themeBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.room === key ? 'true' : 'false'); });
      if (out.k) out.k.textContent = r.k;
      if (out.name) out.name.textContent = r.name;
      if (out.desc) out.desc.textContent = r.desc;
      ['spec1', 'spec2', 'spec3', 'spec4'].forEach(function (id, i) {
        if (out[id]) out[id].textContent = r.s[i];
      });
    };
    themeBtns.forEach(function (b) {
      b.addEventListener('click', function () { setRoom(b.dataset.room); });
    });
    setRoom('butter');
  }

  /* ---------------- calculator (pricing page) ---------------- */
  function renderLines(el, rows) {
    if (!el) return;
    el.innerHTML = rows.map(function (r) {
      return '<div class="' + (r.dim ? 'dim' : '') + '"><span>' + r.k + '</span><b>' + (r.dim ? '0원' : won(r.v) + '원') + '</b></div>';
    }).join('');
  }

  var calcRoot = document.getElementById('calc');
  if (calcRoot) {
    var state = { pkg: 'concept', person: 0, time: 0, print: 0, retouch: 0, film: false };
    var totalEl = calcRoot.querySelector('[data-total]');
    var lineEl = calcRoot.querySelector('[data-lines]');

    var compute = function () {
      var base = P.pkg[state.pkg];
      var t = base;
      var rows = [{ k: PNAME[state.pkg], v: base }];
      if (state.person) { var v1 = state.person * P.extraPerson; t += v1; rows.push({ k: '추가 인원 ' + state.person + '인', v: v1 }); }
      if (state.time) { var v2 = state.time === 30 ? P.time30 : P.time60; t += v2; rows.push({ k: '추가 시간 ' + state.time + '분', v: v2 }); }
      if (state.print) { var v3 = state.print * P.print; t += v3; rows.push({ k: '인화 추가 ' + state.print + '장', v: v3 }); }
      if (state.retouch) { var v4 = state.retouch * P.retouch; t += v4; rows.push({ k: '보정 추가 ' + state.retouch + '장', v: v4 }); }
      if (state.film) { t += P.film; rows.push({ k: '필름 카메라 스캔', v: P.film }); }
      rows.push({ k: '기본 포함 · ' + P.included[state.pkg] + '인 · 보정 기본', v: 0, dim: true });
      return { total: t, rows: rows };
    };
    var paint = function () {
      var r = compute();
      if (totalEl) totalEl.textContent = won(r.total);
      renderLines(lineEl, r.rows);
    };

    calcRoot.querySelectorAll('[data-group="pkg"] .opt-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        calcRoot.querySelectorAll('[data-group="pkg"] .opt-btn').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        state.pkg = b.dataset.value;
        paint();
      });
    });
    calcRoot.querySelectorAll('[data-group="time"] .opt-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        calcRoot.querySelectorAll('[data-group="time"] .opt-btn').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        state.time = parseInt(b.dataset.value, 10);
        paint();
      });
    });
    calcRoot.querySelectorAll('.stepper').forEach(function (st) {
      var key = st.dataset.key;
      var min = parseInt(st.dataset.min || '0', 10);
      var max = parseInt(st.dataset.max || '9', 10);
      var o = st.querySelector('output');
      st.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = parseInt(o.textContent, 10) + (b.dataset.step === 'up' ? 1 : -1);
          v = Math.min(max, Math.max(min, v));
          o.textContent = v;
          state[key] = v;
          paint();
        });
      });
    });
    var filmBox = calcRoot.querySelector('input[data-key="film"]');
    if (filmBox) filmBox.addEventListener('change', function () { state.film = filmBox.checked; paint(); });
    paint();
  }

  /* ---------------- gallery filter + lightbox ---------------- */
  var gal = document.getElementById('gal');
  if (gal) {
    var items = Array.prototype.slice.call(gal.querySelectorAll('.gitem'));
    document.querySelectorAll('.filter').forEach(function (f) {
      f.addEventListener('click', function () {
        document.querySelectorAll('.filter').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        f.setAttribute('aria-pressed', 'true');
        var key = f.dataset.filter;
        items.forEach(function (it) {
          var show = key === 'all' || (it.dataset.tags || '').split(' ').indexOf(key) > -1;
          it.classList.toggle('hide', !show);
        });
        var n = items.filter(function (it) { return !it.classList.contains('hide'); }).length;
        var cnt = document.getElementById('gal-count');
        if (cnt) cnt.textContent = n + '컷';
      });
    });

    var lb = document.getElementById('lightbox');
    var lbImg = document.getElementById('lb-img');
    var lbCap = document.getElementById('lb-cap');
    var lbIdx = 0;
    var visible = function () { return items.filter(function (it) { return !it.classList.contains('hide'); }); };
    var openLb = function (it) {
      var list = visible();
      lbIdx = list.indexOf(it);
      var img = it.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = it.dataset.caption || '';
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    var move = function (d) {
      var list = visible();
      if (!list.length) return;
      lbIdx = (lbIdx + d + list.length) % list.length;
      var it = list[lbIdx];
      var img = it.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = it.dataset.caption || '';
    };
    items.forEach(function (it) {
      it.addEventListener('click', function () { openLb(it); });
      it.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(it); }
      });
    });
    if (lb) {
      var close = function () { lb.classList.remove('open'); document.body.style.overflow = ''; };
      document.getElementById('lb-close').addEventListener('click', close);
      document.getElementById('lb-prev').addEventListener('click', function () { move(-1); });
      document.getElementById('lb-next').addEventListener('click', function () { move(1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowRight') move(1);
        if (e.key === 'ArrowLeft') move(-1);
      });
    }
  }

  /* ---------------- toast ---------------- */
  var toast = document.getElementById('toast');
  var tTimer;
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tTimer);
    tTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  /* ---------------- booking form ---------------- */
  var bookForm = document.getElementById('book-form');
  if (bookForm) {
    var sumPkg = document.getElementById('s-pkg');
    var sumPerson = document.getElementById('s-person');
    var sumPrint = document.getElementById('s-print');
    var sumFilm = document.getElementById('s-film');
    var sumTotal = document.getElementById('s-total');
    var pkgSel = document.getElementById('b-pkg');
    var guestSel = document.getElementById('b-guest');
    var printSel = document.getElementById('b-print');
    var filmChk = document.getElementById('b-film');
    var timeSel = document.getElementById('b-time-extra');

    var bookPaint = function () {
      var pkg = pkgSel.value || 'concept';
      var guests = parseInt(guestSel.value, 10) || 1;
      var extra = Math.max(0, guests - P.included[pkg]);
      var printN = parseInt(printSel.value, 10) || 0;
      var t = P.pkg[pkg] + extra * P.extraPerson + printN * P.print;
      var timeV = parseInt(timeSel.value, 10) || 0;
      if (timeSel.value === '30') t += P.time30;
      if (timeSel.value === '60') t += P.time60;
      if (filmChk && filmChk.checked) t += P.film;

      sumTotal.textContent = won(t);
      document.getElementById('l-pkg').textContent = won(P.pkg[pkg]) + '원';
      document.getElementById('l-person').textContent = extra ? won(extra * P.extraPerson) + '원' : '0원';
      document.getElementById('l-print').textContent = printN ? won(printN * P.print) + '원' : '0원';
      document.getElementById('l-time').textContent = timeV ? won(timeV === 30 ? P.time30 : P.time60) + '원' : '0원';
      document.getElementById('l-film').textContent = (filmChk && filmChk.checked) ? won(P.film) + '원' : '0원';
      document.getElementById('sum-name').textContent = PNAME[pkg];
      document.getElementById('sum-when').textContent = (document.getElementById('b-date').value || '날짜 선택').replace(/-/g, '.') + ' · ' + (document.getElementById('b-clock').value || '시간 선택');
      document.getElementById('sum-guest').textContent = guests + '명';
    };
    [pkgSel, guestSel, printSel, timeSel, filmChk, document.getElementById('b-date'), document.getElementById('b-clock')].forEach(function (el) {
      if (el) { el.addEventListener('change', bookPaint); el.addEventListener('input', bookPaint); }
    });

    var dateInput = document.getElementById('b-date');
    if (dateInput) {
      var d = new Date();
      d.setDate(d.getDate() + 1);
      dateInput.min = d.toISOString().slice(0, 10);
    }
    bookPaint();

    var mark = function (el, bad) { el.closest('.field').classList.toggle('bad', bad); };

    bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var name = bookForm.querySelector('#b-name');
      var tel = bookForm.querySelector('#b-tel');
      var date = bookForm.querySelector('#b-date');
      var clock = bookForm.querySelector('#b-clock');
      var agree = bookForm.querySelector('#b-agree');

      if (!name.value.trim() || name.value.trim().length < 2) { mark(name, true); ok = false; } else mark(name, false);
      if (!/^01[016789][-\s]?\d{3,4}[-\s]?\d{4}$/.test(tel.value.replace(/\s/g, ''))) { mark(tel, true); ok = false; } else mark(tel, false);
      if (!date.value) { mark(date, true); ok = false; } else mark(date, false);
      if (!clock.value) { mark(clock, true); ok = false; } else mark(clock, false);
      if (!agree.checked) { agree.closest('.check-row').style.borderColor = '#FF5A5F'; ok = false; }
      else agree.closest('.check-row').style.borderColor = '';

      if (!ok) { say('빈칸이 있거나 형식이 맞지 않아요. 표시된 항목을 확인해 주세요.'); return; }

      document.getElementById('d-name').textContent = name.value.trim() + ' 님';
      document.getElementById('d-pkg').textContent = PNAME[pkgSel.value];
      document.getElementById('d-when').textContent = date.value.replace(/-/g, '.') + ' ' + clock.value;
      document.getElementById('d-total').textContent = sumTotal.textContent + '원';
      bookForm.style.display = 'none';
      document.getElementById('book-done').classList.add('show');
      document.getElementById('book-done').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });

    var again = document.getElementById('book-again');
    if (again) again.addEventListener('click', function () {
      document.getElementById('book-done').classList.remove('show');
      bookForm.style.display = '';
      bookForm.reset();
      bookPaint();
    });
  }

  /* ---------------- notice popup ---------------- */
  var popup = document.getElementById('notice');
  if (popup) {
    var KEY = 'pickly_notice_hide';
    var today = new Date().toISOString().slice(0, 10);
    var hidden = false;
    try { hidden = localStorage.getItem(KEY) === today; } catch (err) { hidden = false; }
    var closePopup = function () {
      popup.classList.remove('open');
      document.body.style.overflow = '';
    };
    if (!hidden) {
      setTimeout(function () {
        popup.classList.add('open');
        document.body.style.overflow = 'hidden';
      }, 900);
    }
    document.getElementById('notice-close').addEventListener('click', closePopup);
    document.getElementById('notice-ok').addEventListener('click', closePopup);
    document.getElementById('notice-today').addEventListener('change', function (e) {
      try {
        if (e.target.checked) localStorage.setItem(KEY, today);
        else localStorage.removeItem(KEY);
      } catch (err) { /* ignore */ }
    });
    popup.addEventListener('click', function (e) { if (e.target === popup) closePopup(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePopup(); });
    var reopen = document.getElementById('notice-reopen');
    if (reopen) reopen.addEventListener('click', function () {
      popup.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }

  /* ---------------- year ---------------- */
  var y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
})();
