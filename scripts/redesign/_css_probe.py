import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
    pg.goto("http://127.0.0.1:4310/en", wait_until="load", timeout=90000)
    pg.wait_for_timeout(2000)
    print(json.dumps(pg.evaluate("""() => {
      const hero = document.querySelector('.lo-hero'); const kids = [...hero.children];
      const cs = getComputedStyle(hero);
      const hdr = document.querySelector('header');
      const sheets = [...document.styleSheets].map(s => (s.href || 'inline').split('/').pop());
      return { heroPad: cs.padding, heroGap: cs.gap, heroH: cs.height, kids: kids.map(k => k.className + ' ' + Math.round(k.getBoundingClientRect().height) + ' y=' + Math.round(k.getBoundingClientRect().y)), headerPos: getComputedStyle(hdr).position, headerH: hdr.getBoundingClientRect().height, loLoaded: sheets.filter(s => s.includes('living')), sheetCount: sheets.length, bodyPad: getComputedStyle(document.body).paddingTop };
    }"""), indent=1))
    b.close()
