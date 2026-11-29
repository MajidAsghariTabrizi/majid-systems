import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
JS = """
() => new Promise((resolve) => {
  const samples = []; const t0 = performance.now();
  const tick = () => { const h = document.querySelector('.site-header'); const hero = document.querySelector('.q-hero'); const nav = document.querySelector('.site-nav'); const main = document.querySelector('main');
    samples.push({ t: Math.round(performance.now() - t0), header: h ? Math.round(h.getBoundingClientRect().height) : null, heroTop: hero ? Math.round(hero.getBoundingClientRect().y) : null, heroH: hero ? Math.round(hero.getBoundingClientRect().height) : null, mainTop: main ? Math.round(main.getBoundingClientRect().y) : null, cls: h ? h.className : null, bodyCls: document.body.className, htmlCls: document.documentElement.className });
    if (performance.now() - t0 < 3000) setTimeout(tick, 120); else resolve(samples); };
  tick();
})
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True)
    pg = ctx.new_page()
    cdp = ctx.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    pg.goto("http://127.0.0.1:4312/en/contact", wait_until="commit", timeout=120000)
    s = pg.evaluate(JS)
    prev = None
    for x in s:
        key = (x["header"], x["heroTop"], x["heroH"], x["cls"], x["bodyCls"], x["htmlCls"])
        if key != prev:
            print(json.dumps(x)); prev = key
    b.close()
