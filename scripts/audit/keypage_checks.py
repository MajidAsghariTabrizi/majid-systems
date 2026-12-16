"""Refined mobile/keyboard checks on key pages + Phoenix primary-ledger check (read-only).
Usage: python scripts/audit/keypage_checks.py
"""
import sys, json, re, urllib.request
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
BASE = "https://quantiviq.xyz"
KEY = ["/en", "/fa", "/en/solutions", "/fa/solutions", "/en/solutions/quote-desk", "/fa/solutions/quote-desk", "/en/about", "/fa/about", "/en/contact", "/fa/contact", "/en/insights", "/en/insights/from-org-charts-to-orchestration-charts", "/fa/insights/from-org-charts-to-orchestration-charts", "/en/work", "/en/work/phoenix", "/en/proof", "/en/method", "/en/explore", "/fa/explore", "/en/mind", "/fa/mind", "/en/leadership", "/en/notes", "/en/lab"]
VIEW = r"""() => {
  const w = window.innerWidth; const small = []; let controls = 0;
  for (const e of document.querySelectorAll('a[href],button,[role=button],input,select,summary')) {
    const r = e.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue;
    const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none') continue;
    const inline = e.closest('p,li,td,th,blockquote,dd,dt,h1,h2,h3,h4,h5,h6,span') && e.tagName === 'A' && e.textContent.trim().split(/\s+/).length < 8 && !e.querySelector('span,svg') && getComputedStyle(e).display === 'inline';
    if (inline) continue; controls++;
    if (r.height < 24 || r.width < 24) small.push((e.tagName.toLowerCase()) + ':' + (e.getAttribute('aria-label') || e.textContent.trim().slice(0, 18)) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  const menu = document.querySelector('header button, header [role=button], header a[aria-label*="menu" i], header button[aria-label*="منو"]');
  let menuInfo = null; if (menu) { const r = menu.getBoundingClientRect(); menuInfo = { label: menu.getAttribute('aria-label') || menu.textContent.trim().slice(0, 20) || null, expanded: menu.getAttribute('aria-expanded'), w: Math.round(r.width), h: Math.round(r.height) }; }
  const anim = document.getAnimations().filter((a) => a.playState === 'running').length;
  return { w, over: document.documentElement.scrollWidth > w + 1, controls, small: small.slice(0, 6), smallN: small.length, menuInfo, anim };
}"""
out = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1366, "height": 900}, locale="en-US", reduced_motion="reduce")
    ctx.route("**/_q/**", lambda route: route.abort())
    pg = ctx.new_page()
    for k in KEY:
        try:
            pg.set_viewport_size({"width": 1366, "height": 900})
            pg.goto(BASE + k, wait_until="load", timeout=45000); pg.wait_for_timeout(400)
            # keyboard: first 8 tab stops and whether a focus indicator is drawn
            stops = []
            for _ in range(8):
                pg.keyboard.press("Tab")
                stops.append(pg.evaluate("() => { const e = document.activeElement; if (!e || e === document.body) return 'body'; const s = getComputedStyle(e); const ind = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none'); return (e.tagName.toLowerCase() + (e.getAttribute('aria-label') ? '[' + e.getAttribute('aria-label').slice(0, 16) + ']' : '') + ':' + (e.textContent || '').trim().slice(0, 14) + (ind ? ' +focus' : ' NOFOCUS')); }"))
            v = {}
            for (w, h) in ((375, 812), (320, 640)):
                pg.set_viewport_size({"width": w, "height": h}); pg.wait_for_timeout(200)
                v[str(w)] = pg.evaluate(VIEW)
            out.append({"path": k, "tab": stops, "v375": v["375"], "v320": v["320"]})
        except Exception as e:
            out.append({"path": k, "error": str(e)[:100]})
    b.close()
json.dump(out, open("docs/website-audit/raw/keypage-checks.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for o in out:
    if o.get("error"): print(o["path"], "ERROR", o["error"]); continue
    print(o["path"], "| over375=%s over320=%s controls=%d small=%d %s | menu=%s | anim(reduced)=%d" % (o["v375"]["over"], o["v320"]["over"], o["v375"]["controls"], o["v375"]["smallN"], o["v375"]["small"][:3], o["v375"]["menuInfo"], o["v375"]["anim"]))
    print("   tabs:", " > ".join(o["tab"][:8]))
print("=== PHOENIX PRIMARY LEDGER ===")
raw = "https://raw.githubusercontent.com/MajidAsghariTabrizi/anti-gravity-phoenix-v4/HEAD/"
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "qv-audit"}), timeout=60).read().decode("utf-8", "replace")
try:
    g = get(raw + "docs/evidence/platform-transition-20260802/GATE_STATUS.json")
    print("GATE_STATUS.json", len(g), "chars | 39538 in file:", "39538" in g or "39,538" in g, "|", re.findall(r'"[a-zA-Z_]*(?:decision|total|count)[a-zA-Z_]*"\s*:\s*\d+', g)[:8])
except Exception as e: print("GATE_STATUS error", e)
try:
    d = get(raw + "docs/evidence/platform-transition-20260802/DECISION_LEDGER.ndjson")
    n = d.count("\n") + (0 if d.endswith("\n") else 1)
    print("DECISION_LEDGER.ndjson lines:", n, "| bytes:", len(d))
except Exception as e: print("DECISION_LEDGER error", e)
for f in ("docs/SHADOW_PROFITABILITY_REPORTS.md", "docs/SHADOW_ECONOMICS.md", "docs/PHOENIX_PRELIVE_SHADOW_V5_RELEASE.md"):
    try:
        t = get(raw + f); hits = [m.group(0).strip()[:160] for m in re.finditer(r"[^\n]*(?:39,?538|retire|2026-09-17|total decisions|decisions evaluated)[^\n]*", t, re.I)]
        print(f, len(t), "chars | hits:", hits[:4])
    except Exception as e: print(f, "error", e)
