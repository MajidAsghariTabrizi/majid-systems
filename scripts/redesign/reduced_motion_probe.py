import sys, json, io
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for reduced, path, name in ((True, "/en", "rm"), (False, "/en", "live"), (True, "/fa", "rm_fa"), (False, "/fa", "live_fa")):
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce" if reduced else "no-preference")
        pg = ctx.new_page()
        pg.goto("http://127.0.0.1:4310" + path, wait_until="load", timeout=90000)
        try:
            pg.wait_for_selector(".lo-scene.is-live", timeout=10000)
        except Exception:
            pass
        pg.wait_for_timeout(2500)
        canvas = pg.query_selector(".lo-tree-hero .lo-scene-canvas")
        shot = canvas.screenshot()
        im = Image.open(io.BytesIO(shot)).convert("RGB")
        pg.screenshot(path="scripts/redesign/_rm_%s_a.png" % name, clip=canvas.bounding_box())
        pg.wait_for_timeout(1500)
        pg.screenshot(path="scripts/redesign/_rm_%s_b.png" % name, clip=canvas.bounding_box())
        info = pg.evaluate("() => ({ live: document.querySelector('.lo-scene').classList.contains('is-live'), motion: document.querySelector('.lo-home').getAttribute('data-motion'), fa: getComputedStyle(document.querySelector('.lo-display')).fontFamily.slice(0, 30), anim: document.getAnimations().filter(a => a.playState === 'running').length })")
        a = np.asarray(Image.open("scripts/redesign/_rm_%s_a.png" % name).convert("RGB")).astype(int)
        bb = np.asarray(Image.open("scripts/redesign/_rm_%s_b.png" % name).convert("RGB")).astype(int)
        print(name, json.dumps(info), "size", im.size, "frame diff (a vs b, 1.5s apart): mean", round(float(np.abs(a - bb).mean()), 3), "max", int(np.abs(a - bb).max()))
        ctx.close()
    b.close()
