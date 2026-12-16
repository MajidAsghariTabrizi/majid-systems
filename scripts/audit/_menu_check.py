import sys, json
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
JS = r"""() => {
  const q = (s) => Array.from(document.querySelectorAll(s));
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const hdr = document.querySelector('header');
  const btns = (hdr ? q('header button, header [role=button]') : []).filter(vis).map((e) => { const r = e.getBoundingClientRect(); return { label: e.getAttribute('aria-label') || (e.textContent || '').trim().slice(0, 24) || null, expanded: e.getAttribute('aria-expanded'), controls: e.getAttribute('aria-controls'), w: Math.round(r.width), h: Math.round(r.height) }; });
  return { lang: document.documentElement.lang, dir: document.documentElement.dir, main: q('main').length, header: q('header').length, footer: q('footer').length, nav: q('nav').length, navNames: q('nav').map((n) => n.getAttribute('aria-label') || null), skip: !!q('a[href="#main"], a[href="#content"], a.skip-link, a[class*=skip]')[0], headerButtons: btns };
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 375, "height": 812}, is_mobile=True, has_touch=True)
    ctx.route("**/_q/**", lambda route: route.abort())
    pg = ctx.new_page()
    for k in ["/en", "/fa"]:
        pg.goto("https://quantiviq.xyz" + k, wait_until="load", timeout=45000); pg.wait_for_timeout(400)
        print(k, json.dumps(pg.evaluate(JS), ensure_ascii=False))
        btn = pg.locator("header button, header [role=button]").first
        try:
            btn.click(timeout=4000); pg.wait_for_timeout(450)
            print("   after open:", json.dumps(pg.evaluate("() => { const d = Array.from(document.querySelectorAll('[role=dialog], [aria-modal=true]')); return { dialogs: d.length, expanded: (document.querySelector('header button, header [role=button]') || {}).getAttribute ? document.querySelector('header button, header [role=button]').getAttribute('aria-expanded') : null, focusInMenu: !!document.activeElement.closest('[role=dialog], nav[aria-modal], header'), bodyOverflow: getComputedStyle(document.body).overflow }; }"), ensure_ascii=False))
            pg.screenshot(path="docs/website-audit/shots/" + k.strip("/") + "__menu-open-m.jpg", type="jpeg", quality=45)
            pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
            print("   after Escape:", pg.evaluate("() => ({ dialogs: document.querySelectorAll('[role=dialog], [aria-modal=true]').length })"))
        except Exception as e:
            print("   menu interaction error:", str(e)[:140])
    b.close()
