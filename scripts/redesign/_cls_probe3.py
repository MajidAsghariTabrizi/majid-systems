import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
JS = """
() => new Promise((resolve) => {
  const snap = () => [...document.querySelectorAll('main > *, main .q-hero > *, .container-narrow, .container-narrow > *')].map(e => { const r = e.getBoundingClientRect(); return (e.tagName + '.' + (e.className || '').toString().split(' ').slice(0, 2).join('.')) + ' y=' + Math.round(r.y) + ' h=' + Math.round(r.height); });
  const samples = []; const t0 = performance.now(); let prev = snap();
  const tick = () => { const cur = snap(); if (cur.join('|') !== prev.join('|')) { samples.push({ t: Math.round(performance.now() - t0), diff: cur.filter((c, i) => c !== prev[i]).slice(0, 8), gone: prev.filter(p => !cur.includes(p)).slice(0, 4) }); prev = cur; }
    if (performance.now() - t0 < 3200) setTimeout(tick, 60); else resolve(samples); };
  tick();
})
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True)
    pg = ctx.new_page()
    cdp = ctx.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    pg.goto("http://127.0.0.1:4312/en/contact", wait_until="commit", timeout=120000)
    for s in pg.evaluate(JS):
        print(json.dumps(s)[:900])
    b.close()
