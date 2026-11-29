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
      const els = [...document.querySelectorAll('body *')].filter(e => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== 'auto' && getComputedStyle(e).overflowX !== 'scroll' && getComputedStyle(e).overflowX !== 'hidden');
      els.sort((a, b) => (b.scrollWidth - b.clientWidth) - (a.scrollWidth - a.clientWidth));
      const res = els.slice(0, 8).map(e => {
        const s = getComputedStyle(e); const after = getComputedStyle(e, '::after'); const before = getComputedStyle(e, '::before');
        return { tag: e.tagName.toLowerCase(), cls: (e.className || '').toString().slice(0, 50), ex: e.scrollWidth - e.clientWidth, cw: e.clientWidth, text: (e.textContent || '').trim().slice(0, 30), afterContent: after.content.slice(0, 20), afterPos: after.position, beforeContent: before.content.slice(0, 20), beforePos: before.position, ws: s.whiteSpace, txt: s.textOverflow };
      });
      // pseudo-elements positioned outside their parent
      const pseudo = [];
      for (const e of document.querySelectorAll('body *')) { for (const ps of ['::before', '::after']) { const s = getComputedStyle(e, ps); if (s.content && s.content !== 'none' && s.content !== 'normal' && s.position === 'absolute') { const r = e.getBoundingClientRect(); const left = parseFloat(s.left), right = parseFloat(s.right); if ((s.right !== 'auto' && right < 0) || (s.left !== 'auto' && left < 0)) pseudo.push({ tag: e.tagName.toLowerCase(), cls: (e.className || '').toString().slice(0, 40), ps, left: s.left, right: s.right, x: Math.round(r.x), w: Math.round(r.width) }); } } }
      return { res, pseudo: pseudo.slice(0, 10) };
    }""", w), ensure_ascii=False, indent=0))
    b.close()
