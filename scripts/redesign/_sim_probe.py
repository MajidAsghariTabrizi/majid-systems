import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
    pg.goto("http://127.0.0.1:4310/en/explore", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1500)
    el = pg.query_selector("#simulator") or pg.query_selector(".sim-frame") or pg.query_selector("[class*=sim]")
    el.scroll_into_view_if_needed()
    pg.wait_for_timeout(800)
    r = el.bounding_box()
    print("sim box", r, "class", el.get_attribute("class"))
    pg.screenshot(path="scripts/redesign/_sim.png", clip={"x": max(r["x"]-20,0), "y": max(r["y"]-20,0), "width": min(r["width"]+40, 1440), "height": min(r["height"]+40, 900 - max(r["y"]-20,0))})
    # computed surfaces inside the simulator
    print(json.dumps(pg.evaluate("""(sel) => { const root = document.querySelector(sel); const out = {}; for (const e of root.querySelectorAll('*')) { const s = getComputedStyle(e); const bg = s.backgroundColor; if (bg && bg !== 'rgba(0, 0, 0, 0)') { const k = (e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).toString().split(' ')[0] + ' | ' + bg; out[k] = (out[k]||0)+1; } } return Object.entries(out).sort((a,b)=>b[1]-a[1]).slice(0, 18); }""", "#" + (el.get_attribute("id") or "") if el.get_attribute("id") else ".sim-frame"), ensure_ascii=False))
    b.close()
