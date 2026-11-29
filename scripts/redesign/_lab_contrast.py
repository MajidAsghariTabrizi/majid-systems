import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
axe_src = open("scripts/redesign/vendor/axe.min.js", encoding="utf-8").read()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
    pg.goto("http://127.0.0.1:4310/en/lab", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1000)
    pg.add_script_tag(content=axe_src)
    res = pg.evaluate("() => axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } }).then(r => r.violations.map(v => v.nodes.map(n => ({ t: n.target[0], msg: (n.any[0] || n.all[0] || {}).message || '' }))))")
    print(json.dumps(res, indent=0)[:1800])
    print(json.dumps(pg.evaluate("() => { const e = document.querySelector('.mute:nth-child(3)'); const s = getComputedStyle(e); const sp = e.querySelector('.lab-mono'); const ss = getComputedStyle(sp); return { rowColor: s.color, rowOp: s.opacity, rowBg: s.backgroundColor, spColor: ss.color, spOp: ss.opacity, spBg: ss.backgroundColor, cls: e.className, parentBg: getComputedStyle(e.parentElement).backgroundColor, parentOp: getComputedStyle(e.parentElement).opacity }; }")))
    b.close()
