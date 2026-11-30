"""LCP/CLS/TTFB/bytes/requests for key routes, same shape as _perf_before.json (median of 3 runs).
Usage: python scripts/ia/perf.py --base http://127.0.0.1:4400 --out scripts/ia/_perf_after.json"""
import sys, json, argparse, statistics
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--base", required=True); ap.add_argument("--out", required=True)
a = ap.parse_args()
ROUTES = ["/en/solutions", "/en/solutions/find", "/en/lab", "/en/system", "/en/insights", "/en/about", "/en"]
MODES = {"desktop": (1440, 900, 1), "desktop-4xcpu": (1440, 900, 4), "mobile-4xcpu": (390, 844, 4)}
def measure(b, route, w, h, cpu):
    ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, is_mobile=(w < 500))
    cdp = ctx.new_cdp_session(ctx.new_page())
    if cpu > 1: cdp.send("Emulation.setCPUThrottlingRate", {"rate": cpu})
    pg = ctx.pages[0] if ctx.pages else ctx.new_page()
    reqs = {"n": 0, "kb": 0}
    pg.on("request", lambda r: reqs.__setitem__("n", reqs["n"] + 1))
    pg.on("response", lambda r: reqs.__setitem__("kb", reqs["kb"] + (len(r.body()) if r.headers.get("content-type","").startswith(("text/","application/")) and r.status == 200 else 0)) if False else None)
    resp = pg.goto(a.base + route, wait_until="load", timeout=120000)
    pg.wait_for_timeout(800)
    m = pg.evaluate("""() => new Promise(res => { const po = new PerformanceObserver(list => res(list.getEntries())); po.observe({type:'largest-contentful-paint', buffered:true}); setTimeout(() => res([]), 300); })""")
    lcp = round(max([e.get('startTime', 0) for e in m] or [0]))
    nav = pg.evaluate("() => { const n = performance.getEntriesByType('navigation')[0]; return n ? { ttfb: Math.round(n.responseStart), kb: Math.round(n.transferSize/1024), reqs: performance.getEntriesByType('resource').length } : null }")
    cls = pg.evaluate("() => performance.getEntriesByType('layout-shift').filter(e => e.hadRecentInput === false).reduce((s, e) => s + e.value, 0)")
    ctx.close()
    return {"lcp": lcp, "cls": round(cls, 4), "ttfb": nav["ttfb"] if nav else None, "kb": nav["kb"] if nav else None, "reqs": (nav["reqs"] + 1) if nav else None}
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for mode, (w, h, cpu) in MODES.items():
        out[mode] = {}
        for r in ROUTES:
            runs = [measure(b, r, w, h, cpu) for _ in range(3)]
            med = lambda k: statistics.median([x[k] for x in runs if x[k] is not None]) if any(x[k] is not None for x in runs) else None
            out[mode][r] = {"lcp": int(med("lcp")), "cls": round(med("cls"), 4), "ttfb": int(med("ttfb")), "kb": int(med("kb")), "reqs": int(med("reqs")), "runs": [[x["lcp"], x["cls"]] for x in runs]}
            print("%-14s %-24s LCP %5d ms  CLS %.4f  TTFB %4d  %4d kB  %3d reqs" % (mode, r, out[mode][r]["lcp"], out[mode][r]["cls"], out[mode][r]["ttfb"], out[mode][r]["kb"], out[mode][r]["reqs"]))
json.dump(out, open(a.out, "w", encoding="utf-8"), indent=1)
print("written", a.out)
