import sys
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
    pg.goto("http://127.0.0.1:4312/en/explore", wait_until="load", timeout=120000)
    pg.wait_for_timeout(1500)
    el = pg.query_selector(".sim-frame")
    el.scroll_into_view_if_needed()
    pg.wait_for_timeout(800)
    bb = el.bounding_box()
    print("sim-frame box", {k: round(v) for k, v in bb.items()})
    el.screenshot(path="scripts/redesign/_sim_prod.png")
    # exercise: click the second role chip, then a journey step, and confirm state changes (engine untouched)
    chips = pg.query_selector_all(".role-chip")
    chips[1].click(); pg.wait_for_timeout(600)
    print("after role click:", pg.evaluate("() => ({ on: [...document.querySelectorAll('.role-chip')].findIndex(c => c.classList.contains('on')), pressed: [...document.querySelectorAll('.role-chip')].map(c => c.getAttribute('aria-pressed')).join(',') })"))
    b.close()
