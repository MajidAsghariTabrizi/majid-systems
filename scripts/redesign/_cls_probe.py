import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
JS = """
() => new Promise((resolve) => {
  const shifts = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) shifts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(3), src: (e.sources || []).slice(0, 4).map(s => { const n = s.node; const r = n && n.getBoundingClientRect ? n.getBoundingClientRect() : null; return n ? (n.tagName + '.' + (n.className || '').toString().split(' ').slice(0, 2).join('.') + ' y=' + Math.round(r.y) + ' h=' + Math.round(r.height)) : '?'; }), prev: (e.sources || []).slice(0, 2).map(s => s.previousRect && (s.previousRect.y + '->' + (s.currentRect || {}).y)) }); } }).observe({ type: 'layout-shift', buffered: true });
  setTimeout(() => resolve(shifts), 3500);
})
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for base in ("http://127.0.0.1:4302",):
        for i in range(2):
            ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True)
            pg = ctx.new_page()
            cdp = ctx.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 8})
            pg.goto(base + "/en/contact", wait_until="load", timeout=120000)
            print(base[-4:], json.dumps(pg.evaluate(JS))[:1500])
            ctx.close()
    b.close()
