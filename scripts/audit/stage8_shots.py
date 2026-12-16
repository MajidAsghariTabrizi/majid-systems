"""Stage 8 QA screenshots of the local production build (owner visual inspection).

  python scripts/audit/stage8_shots.py [--base http://localhost:4400] [--out captures-ia/shots/stage8]

Writes PNGs (never committed: captures-ia/ is gitignored). The analytics endpoint is stubbed with an
empty script so no beacon is sent and no console error is produced.
"""
import sys, os, argparse
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--base", default="http://localhost:4400")
ap.add_argument("--out", default=os.path.join("captures-ia", "shots", "stage8")); a = ap.parse_args()
SHOTS = [
    ("/en", 1440, 900, False), ("/en", 390, 844, True), ("/en", 320, 568, False),
    ("/en/services", 1440, 900, False), ("/en/services", 390, 844, False),
    ("/en/work/phoenix", 1440, 900, False), ("/en/work/phoenix", 390, 844, False),
    ("/en/lab", 1440, 900, False), ("/en/lab", 390, 844, False),
    ("/en/contact", 1440, 900, False), ("/en/contact", 390, 844, True), ("/en/contact", 320, 568, False),
    ("/en/mind", 1440, 900, False),
    ("/fa", 1440, 900, True), ("/fa", 390, 844, False), ("/fa/services", 390, 844, False),
]
os.makedirs(a.out, exist_ok=True)
n = 0
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for path, w, h, full in SHOTS:
        ctx = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
        ctx.route("**/_q/**", lambda r: r.fulfill(status=200, content_type="application/javascript", body=""))
        pg = ctx.new_page()
        pg.goto(a.base + path, wait_until="load", timeout=60000)
        pg.wait_for_timeout(900)
        name = path.strip("/").replace("/", "_") + "-" + str(w) + ("x" + str(h)) + ("-full" if full else "") + ".png"
        pg.screenshot(path=os.path.join(a.out, name), full_page=full)
        print("shot", name, os.path.getsize(os.path.join(a.out, name)) // 1024, "KB")
        n += 1
        ctx.close()
    b.close()
print("SHOTS", n, "->", a.out)
