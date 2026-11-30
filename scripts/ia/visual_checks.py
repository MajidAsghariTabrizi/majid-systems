"""Automated layout / navigation checks on the preview. Output: captures-ia/visual_checks_after.json
Usage: python scripts/ia/visual_checks.py --base http://127.0.0.1:4400"""
import sys, json, argparse
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--base", required=True); ap.add_argument("--out", default="captures-ia/visual_checks_after.json")
a = ap.parse_args()
ROUTES = ["/en", "/fa", "/en/solutions", "/fa/solutions", "/en/solutions/find", "/en/solutions/quote-desk", "/fa/solutions/quote-desk", "/en/system", "/en/method", "/en/services", "/en/explore", "/en/proof", "/en/insights", "/en/about", "/en/leadership", "/fa/leadership", "/en/contact", "/work", "/work/phoenix", "/notes", "/open-source", "/journey", "/profile", "/admin/requests"]
VP = [(1440, 900), (390, 844)]
JS = """() => {
  const de = document.documentElement;
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const txt = (el) => (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
  const header = document.querySelector('header');
  const topNav = [...document.querySelectorAll('.nv-bar a, .nv-bar button')].filter(vis).map(txt);
  const footerGroups = [...document.querySelectorAll('footer nav h2, footer nav h3')].map(txt);
  const clipped = [...document.querySelectorAll('h1,h2,h3,p,a,button,span')].filter((el) => vis(el) && el.children.length === 0 && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) && getComputedStyle(el).overflow !== 'visible').length;
  const links = [...document.querySelectorAll('header a, header button, footer a')].filter(vis);
  const small = links.filter((el) => { const r = el.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).length;
  const heroBtns = [...document.querySelectorAll('.lo-hero .lo-button')].map(txt);
  const sections = ['entry', 'solutions', 'how', 'evidence', 'method', 'founder'].filter((id) => document.getElementById(id));
  const offscreen = [...document.querySelectorAll('body *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > de.clientWidth + 2 && getComputedStyle(el).position !== 'fixed'; }).length;
  return { overflowX: de.scrollWidth - de.clientWidth, h1: document.querySelectorAll('h1').length, topNav, footerGroups, clipped, smallTap: small, links: links.length, heroBtns, sections, offscreen,
    lang: de.lang, dir: de.dir, title: document.title.slice(0, 60) };
}"""
out = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for route in ROUTES:
        for (w, h) in VP:
            c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
            pg = c.new_page()
            r = pg.goto(a.base + route, wait_until="load", timeout=120000); pg.wait_for_timeout(700)
            m = pg.evaluate(JS); m.update({"route": route, "vp": f"{w}x{h}", "status": r.status if r else None})
            if w < 500:
                btn = pg.query_selector(".nv-burger")
                if btn and btn.is_visible():
                    btn.click(); pg.wait_for_timeout(500)
                    m["sheetNav"] = pg.evaluate("() => [...document.querySelectorAll('dialog.nv-sheet[open] .nv-sheet-nav li')].map((el) => (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 30))")
                    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
            c.close(); out.append(m)
            print("%-28s %-9s ovX=%3d h1=%d nav=%d footer=%d clip=%d small=%d/%d off=%d %s" % (route, m["vp"], m["overflowX"], m["h1"], len(m["topNav"]), len(m["footerGroups"]), m["clipped"], m["smallTap"], m["links"], m["offscreen"], ("sheet=" + str(len(m.get("sheetNav", [])))) if "sheetNav" in m else ""))
json.dump(out, open(a.out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("written", a.out)
