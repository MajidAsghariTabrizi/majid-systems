import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
axe_src = open("scripts/redesign/vendor/axe.min.js", encoding="utf-8").read()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for path, w, h, sel in (("/en/explore", 390, 844, ".sms-label"), ("/en/lab", 1440, 900, ".mute .lab-mono"), ("/journey", 390, 844, ".jv-open-l2")):
        pg = b.new_context(viewport={"width": w, "height": h}).new_page()
        pg.goto("http://127.0.0.1:4310" + path, wait_until="load", timeout=90000)
        pg.wait_for_timeout(1000)
        pg.add_script_tag(content=axe_src)
        res = pg.evaluate("() => axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } }).then(r => r.violations.flatMap(v => v.nodes.slice(0, 2).map(n => (n.any[0] || {}).message || '')))")
        info = pg.evaluate("""(sel) => { const e = document.querySelector(sel); if (!e) return null; const s = getComputedStyle(e); let x = e, chain = []; while (x && chain.length < 4) { const cs = getComputedStyle(x); chain.push((x.className || x.tagName).toString().slice(0, 30) + ' op=' + cs.opacity + ' bg=' + cs.backgroundColor); x = x.parentElement; } return { color: s.color, fs: s.fontSize, fw: s.fontWeight, chain }; }""", sel)
        print(path, json.dumps(res)[:400]); print("   ", json.dumps(info)[:500])
        pg.close()
    b.close()
