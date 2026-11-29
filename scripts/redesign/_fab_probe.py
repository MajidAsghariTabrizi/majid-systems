import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for base in ("http://127.0.0.1:4302", "http://127.0.0.1:4312"):
        pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
        pg.goto(base + "/en", wait_until="load", timeout=120000)
        for t in (300, 1500, 3000):
            pg.wait_for_timeout(t if t == 300 else t - (300 if t == 1500 else 1500))
            print(base[-4:], "t=%d" % t, json.dumps(pg.evaluate("() => { const d = document.querySelector('.mind-dock'); const f = document.querySelector('.mind-fab'); const cta = document.querySelector('.nav-cta'); const lr = document.querySelector('.loop-return'); const cs = (e) => e ? getComputedStyle(e) : null; return { dock: !!d, dockCls: d ? d.className : null, dockDisp: d ? cs(d).display : null, dockOp: d ? cs(d).opacity : null, fabText: f ? f.innerText.trim() : null, ctaDisp: cta ? cs(cta).display : null, loopReturnDisp: lr ? cs(lr).display : null, loopReturnText: lr ? lr.innerText.trim() : null }; }"), ensure_ascii=False))
        pg.close()
    b.close()
