import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
JS = """() => { const pick = (sel) => { const e = document.querySelector(sel); if (!e) return null; const s = getComputedStyle(e); const bg = (x) => { while (x) { const b = getComputedStyle(x).backgroundColor; if (b && b !== 'rgba(0, 0, 0, 0)') return b; x = x.parentElement; } return null; }; return { color: s.color, bg: bg(e), fs: s.fontSize, td: s.textDecorationLine, op: s.opacity, parentColor: e.parentElement ? getComputedStyle(e.parentElement).color : null }; };
  return { idle: pick('.sj-step.idle'), idleDone: pick('.sj-step.done'), labMono: pick('.mute .lab-mono'), link: pick('a[href$="methodology"]'), parent: document.querySelector('a[href$="methodology"]')?.parentElement?.tagName }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for base, path in (("http://127.0.0.1:4301", "/en/explore"), ("http://127.0.0.1:4310", "/en/explore"), ("http://127.0.0.1:4301", "/en/lab"), ("http://127.0.0.1:4310", "/en/lab"), ("http://127.0.0.1:4301", "/en/insights/author"), ("http://127.0.0.1:4310", "/en/insights/author")):
        pg = b.new_context(viewport={"width": 390, "height": 844}).new_page()
        pg.goto(base + path, wait_until="load", timeout=90000)
        pg.wait_for_timeout(1200)
        print(base[-4:], path, json.dumps(pg.evaluate(JS)))
        pg.close()
    b.close()
