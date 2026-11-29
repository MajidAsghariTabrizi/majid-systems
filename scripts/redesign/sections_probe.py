import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
w = int(sys.argv[1]); h = int(sys.argv[2]); path = sys.argv[3] if len(sys.argv) > 3 else "/en"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_context(viewport={"width": w, "height": h}).new_page()
    pg.goto("http://127.0.0.1:4310" + path, wait_until="load", timeout=90000)
    pg.wait_for_timeout(2000)
    pg.evaluate("() => new Promise(r => { let y = 0; const t = setInterval(() => { y += 600; scrollTo(0, y); if (y > document.documentElement.scrollHeight) { clearInterval(t); scrollTo(0, 0); setTimeout(r, 400); } }, 60); })")
    pg.wait_for_timeout(1500)
    print(json.dumps(pg.evaluate("""() => {
      const sections = [...document.querySelectorAll('.lo-home > section, .lo-home section.lo-section, .lo-home section.lo-closing, main section')].map(s => { const r = s.getBoundingClientRect(); return { cls: s.className.slice(0, 40), id: s.id, y: Math.round(r.y + scrollY), h: Math.round(r.height) }; });
      const boxes = ['.lo-authority', '.loop-flow', '.lo-experience-plate', '.lo-intelligence-list', '.lo-tree-full .lo-tree-inspector', '.lo-closing .lo-display', '.site-footer'].map(s => { const e = document.querySelector(s); if (!e) return [s, null]; const r = e.getBoundingClientRect(); return [s, { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }]; });
      const steps = [...document.querySelectorAll('.loop-step')].map(s => { const r = s.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.width)]; });
      const live2 = document.querySelectorAll('.lo-scene.is-live').length;
      return { docH: document.documentElement.scrollHeight, sections, boxes, steps, live2, headings: [...document.querySelectorAll('.lo-home h2')].map(h => h.textContent.trim().slice(0, 50) + ' @' + Math.round(h.getBoundingClientRect().y + scrollY)) };
    }"""), ensure_ascii=False, indent=0))
    pg.screenshot(path="scripts/redesign/_home_full.png", full_page=True)
    b.close()
