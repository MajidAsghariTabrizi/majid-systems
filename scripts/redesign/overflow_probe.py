import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
w = int(sys.argv[1]); h = int(sys.argv[2]); path = sys.argv[3]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_context(viewport={"width": w, "height": h}).new_page()
    pg.goto("http://127.0.0.1:4310" + path, wait_until="load", timeout=90000)
    pg.wait_for_timeout(1500)
    pg.evaluate("() => new Promise(r => { let y = 0; const t = setInterval(() => { y += 800; scrollTo(0, y); if (y >= document.documentElement.scrollHeight) { clearInterval(t); scrollTo(0, 0); setTimeout(r, 300); } }, 40); })")
    pg.wait_for_timeout(800)
    print(json.dumps(pg.evaluate("""(w) => {
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > w + 1) out.push({ tag: el.tagName.toLowerCase(), cls: (el.className && el.className.baseVal === undefined ? el.className : '').toString().slice(0, 50), right: Math.round(r.right), w: Math.round(r.width), y: Math.round(r.y + scrollY) });
        if (out.length > 12) break;
      }
      const wide = [...document.querySelectorAll('pre, table, code, iframe, svg, canvas, img')].filter(e => e.scrollWidth > e.clientWidth + 2 || e.getBoundingClientRect().width > w + 1).slice(0, 10).map(e => ({ tag: e.tagName.toLowerCase(), cls: (e.className || '').toString().slice(0, 40), sw: e.scrollWidth, cw: e.clientWidth, w: Math.round(e.getBoundingClientRect().width), parent: (e.parentElement.className || '').toString().slice(0, 40) }));
      return { sw: document.documentElement.scrollWidth, bodySw: document.body.scrollWidth, out, wide };
    }""", w), ensure_ascii=False, indent=0))
    b.close()
