import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
    pg.goto("http://127.0.0.1:4310/en/contact", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1200)
    print(json.dumps(pg.evaluate("""() => {
      const els = document.elementsFromPoint(1150, 320).slice(0, 6).map(e => { const s = getComputedStyle(e); return { tag: e.tagName.toLowerCase(), cls: (e.className || '').toString().slice(0, 60), bg: s.backgroundColor, bgi: s.backgroundImage.slice(0, 160), op: s.opacity, mask: s.maskImage.slice(0, 80) }; });
      const grads = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 200 && r.height > 100 && r.y < 900 && getComputedStyle(e).backgroundImage.includes('gradient'); }).slice(0, 8).map(e => ({ tag: e.tagName.toLowerCase(), cls: (e.className || '').toString().slice(0, 50), bgi: getComputedStyle(e).backgroundImage.slice(0, 200), y: Math.round(e.getBoundingClientRect().y), w: Math.round(e.getBoundingClientRect().width) }));
      return { els, grads };
    }"""), ensure_ascii=False, indent=0))
    b.close()
