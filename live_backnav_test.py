#!/usr/bin/env python3
"""라이브 검증: 포트폴리오 샘플 열람 → 뒤로가기 복귀 UX + 가격표/폼 문구 반영 확인.

  export LD_LIBRARY_PATH=/workspace/.libs/usr/lib/x86_64-linux-gnu:/workspace/.libs/lib/x86_64-linux-gnu:/workspace/.libs/usr/lib
  python3 work/portfolio/live_backnav_test.py
"""
from playwright.sync_api import sync_playwright

V2B = "https://doorlit.kr/portfolio/preview-v2-b/"
LIST = "https://doorlit.kr/portfolio/"
OUT = "/workspace/downloads/doorlit_renewal_v2/"
results = []


def settle(pg):
    """페이지 스크롤(부드러운 스크롤 포함)이 멈출 때까지 대기."""
    prev = -1
    for _ in range(20):
        y = pg.evaluate("window.pageYOffset")
        if y == prev:
            return y
        prev = y
        pg.wait_for_timeout(150)
    return prev


def chk(name, ok, extra=""):
    results.append((name, ok, extra))
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + extra if extra else ""))


def run(pg, vp_name):
    print("\n=== viewport:", vp_name)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)

    # ---------- A. 목록/모달 기본 ----------
    pg.goto(V2B, wait_until="load")
    pg.wait_for_timeout(900)
    chk("[%s] 새 탭 링크 없음(샘플 카드)" % vp_name,
        pg.evaluate("""() => [...document.querySelectorAll('.pcard-media')].filter(a=>a.target==='_blank').length""") == 0)

    # 모달 열기 → 히스토리 상태
    pg.evaluate("document.querySelector('button[data-pf-open].pf-allbtn').click()")
    pg.wait_for_timeout(350)
    chk("[%s] 모달 열림" % vp_name, pg.evaluate("document.getElementById('pfModal').classList.contains('is-open')"))
    chk("[%s] 히스토리 상태 push" % vp_name, pg.evaluate("!!(history.state && history.state.pfModal)"))

    # 뒤로가기 → 페이지 이탈 없이 모달만 닫힘
    pg.go_back()
    pg.wait_for_timeout(500)
    chk("[%s] 뒤로가기: URL 유지" % vp_name, pg.url.startswith(V2B))
    chk("[%s] 뒤로가기: 모달 닫힘" % vp_name,
        not pg.evaluate("document.getElementById('pfModal').classList.contains('is-open')"))

    # ---------- B. 모달 → food 탭 → 카드 → 샘플 → 뒤로 ----------
    settle(pg)
    pg.evaluate("document.getElementById('portfolio').scrollIntoView()")
    settle(pg)
    pg.evaluate("document.querySelector('button[data-pf-open].pf-allbtn').click()")
    pg.wait_for_timeout(350)
    pg.evaluate("document.querySelector('#pfModal .tab[data-mcat=\"food\"]').click()")
    pg.wait_for_timeout(700)
    pg.evaluate("document.getElementById('pfModalScroll').scrollTop = 260")
    pg.wait_for_timeout(150)
    stored_scroll = pg.evaluate("document.getElementById('pfModalScroll').scrollTop")
    y_before = pg.evaluate("window.pageYOffset")
    with pg.expect_navigation():
        pg.evaluate("""document.querySelector('#mGrid .pcard[data-mcat="food"] .pcard-media').click()""")
    pg.wait_for_timeout(400)
    chk("[%s] 모달 카드: 같은 창에서 샘플 이동" % vp_name, pg.url.startswith("https://doorlit.kr/portfolio/cafe/"), pg.url)
    chk("[%s] 모달 카드: 직전 상태 저장" % vp_name,
        pg.evaluate("!!sessionStorage.getItem('doorlit:pfReturn')"))

    pg.go_back()
    pg.wait_for_timeout(1200)
    chk("[%s] 샘플 뒤로: preview-v2-b 복귀" % vp_name, pg.url.startswith(V2B), pg.url)
    chk("[%s] 샘플 뒤로: 모달 복원" % vp_name,
        pg.evaluate("document.getElementById('pfModal').classList.contains('is-open')"))
    chk("[%s] 샘플 뒤로: food 탭 복원" % vp_name,
        pg.evaluate("document.querySelector('#pfModal .tab.is-on').getAttribute('data-mcat')") == "food")
    restored = pg.evaluate("document.getElementById('pfModalScroll').scrollTop")
    chk("[%s] 샘플 뒤로: 모달 스크롤 복원" % vp_name, abs(restored - stored_scroll) <= 24,
        "stored=%s restored=%s" % (stored_scroll, restored))
    y_after = pg.evaluate("window.pageYOffset")
    chk("[%s] 샘플 뒤로: 본문 스크롤 복원" % vp_name, abs(y_after - y_before) <= 60, "before=%s after=%s" % (y_before, y_after))

    # 복원된 모달에서 뒤로가기 → 모달만 닫힘
    pg.go_back()
    pg.wait_for_timeout(500)
    chk("[%s] 복원 후 뒤로가기: 모달 닫힘·URL 유지" % vp_name,
        pg.url.startswith(V2B) and not pg.evaluate("document.getElementById('pfModal').classList.contains('is-open')"))

    # ---------- C. 대표 5종 카드 → 샘플 → 뒤로 ----------
    pg.goto(V2B, wait_until="load")
    pg.wait_for_timeout(700)
    settle(pg)
    pg.evaluate("document.getElementById('portfolio').scrollIntoView()")
    settle(pg)
    y2 = pg.evaluate("window.pageYOffset")
    with pg.expect_navigation():
        pg.evaluate("document.querySelector('#portfolio .pf-showcase .pcard[data-key=\"clinic\"] .pcard-media').click()")
    pg.wait_for_timeout(400)
    chk("[%s] 대표 카드: 같은 창에서 샘플 이동" % vp_name, "/portfolio/clinic/" in pg.url, pg.url)
    pg.go_back()
    pg.wait_for_timeout(900)
    chk("[%s] 대표 카드 뒤로: preview 복귀" % vp_name, pg.url.startswith(V2B), pg.url)
    y3 = pg.evaluate("window.pageYOffset")
    chk("[%s] 대표 카드 뒤로: 스크롤 유지" % vp_name, abs(y3 - y2) <= 80, "before=%s after=%s" % (y2, y3))

    # ---------- D. 닫기 버튼: 뒤로가기 한 번이면 페이지 이탈 ----------
    pg.goto(V2B, wait_until="load")
    pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('button[data-pf-open].pf-allbtn').click()")
    pg.wait_for_timeout(350)
    pg.click("#pfModal .pfmodal__close")
    pg.wait_for_timeout(600)
    chk("[%s] 닫기 후 히스토리 정리" % vp_name, pg.evaluate("!(history.state && history.state.pfModal)"))

    # ---------- E. /portfolio/ 목록 ----------
    pg.goto(LIST, wait_until="load")
    pg.wait_for_timeout(700)
    chk("[%s] 목록: 새 탭 링크 없음" % vp_name,
        pg.evaluate("""() => [...document.querySelectorAll('.work-grid .card')].filter(a=>a.target==='_blank').length""") == 0)
    with pg.expect_navigation():
        pg.evaluate("document.querySelector('.work-grid .card').click()")
    pg.wait_for_timeout(400)
    chk("[%s] 목록 카드: 같은 창에서 이동" % vp_name, "/portfolio/" in pg.url and "/portfolio/preview" not in pg.url, pg.url)
    pg.go_back()
    pg.wait_for_timeout(800)
    chk("[%s] 목록 카드 뒤로: 목록 복귀" % vp_name, pg.url.rstrip('/') == LIST.rstrip('/'), pg.url)

    # ---------- F. 문구·범위 반영 ----------
    pg.goto(V2B, wait_until="load")
    pg.wait_for_timeout(700)
    txt = pg.evaluate("document.body.innerText")
    chk("[%s] 새 탭 문구 제거" % vp_name, "새 탭에서" not in txt and "새 창에서" not in txt)
    chk("[%s] DELUXE·PREMIUM 기획 포함 표기" % vp_name,
        pg.evaluate("""() => ['DELUXE','PREMIUM'].every(n => {
            const card=[...document.querySelectorAll('#pricing .pcard-p')].find(c=>c.querySelector('.p-name').textContent.trim()===n);
            return card && card.innerText.includes('기획·문구·이미지 구성 포함');
        })"""))
    chk("[%s] 가격표 폼 범위: MINI 미포함 / 나머지 포함" % vp_name,
        pg.evaluate("""() => {
            const cards=[...document.querySelectorAll('#pricing .pcard-p')];
            const by=n=>cards.find(c=>c.querySelector('.p-name').textContent.trim()===n).innerText;
            return by('MINI').includes('폼 미포함') && ['ONE PAGE','STANDARD','DELUXE','PREMIUM'].every(n=>by(n).includes('단순 예약·문의 신청 폼'));
        }"""))
    for prod, expect in [("mini", "미포함"), ("onepage", "단순 예약·문의 신청 폼"), ("deluxe", "단순 예약·문의 신청 폼")]:
        pg.evaluate("""p => document.querySelector('#optList .opt[data-product="'+p+'"]').click()""", prod)
        pg.wait_for_timeout(150)
        meta = pg.evaluate("document.getElementById('ctMeta').innerText")
        chk("[%s] 계산기 %s 문구" % (vp_name, prod.upper()), expect in meta, meta.split("\n")[0][:70])

    # ---------- G. 모달 → 문의폼으로 이동 ----------
    pg.goto(V2B, wait_until="load")
    pg.wait_for_timeout(700)
    pg.evaluate("document.querySelector('button[data-pf-open].pf-allbtn').click()")
    pg.wait_for_timeout(350)
    pg.evaluate("document.querySelector('#pfModal [data-pf-contact]').click()")
    pg.wait_for_timeout(2200)
    chk("[%s] 문의폼 이동: 모달 닫힘" % vp_name,
        not pg.evaluate("document.getElementById('pfModal').classList.contains('is-open')"))
    top = pg.evaluate("Math.round(document.getElementById('contact').getBoundingClientRect().top)")
    chk("[%s] 문의폼 이동: 문의 섹션 도착" % vp_name, -50 <= top <= 260, "contactTop=%s" % top)
    chk("[%s] 문의폼 이동: 첫 입력창 포커스" % vp_name, pg.evaluate("document.activeElement.id") == "fBrand")
    chk("[%s] 문의폼 이동: 히스토리 정리" % vp_name, pg.evaluate("!(history.state && history.state.pfModal)"))

    chk("[%s] 콘솔/페이지 에러 0" % vp_name, len(errs) == 0, str(errs[:3]))
    return errs


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1440, "height": 950})
    pg = ctx.new_page()
    run(pg, "PC")

    m = b.new_context(**p.devices["iPhone 13"])
    mp = m.new_page()
    run(mp, "MO")

    b.close()

fails = [r for r in results if not r[1]]
print("\n%d checks, %d failed" % (len(results), len(fails)))
for f in fails:
    print("FAILED:", f[0], f[2])
