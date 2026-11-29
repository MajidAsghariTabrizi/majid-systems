import sys
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
from PIL import Image
base = "http://127.0.0.1:4310"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for path, name in (("/en/contact", "contact"), ("/en/solutions", "solutions"), ("/en/insights", "insights")):
        pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
        pg.goto(base + path, wait_until="load", timeout=90000)
        pg.wait_for_timeout(1500)
        pg.screenshot(path="scripts/redesign/_hero_%s.png" % name)
        pg.close()
    b.close()
