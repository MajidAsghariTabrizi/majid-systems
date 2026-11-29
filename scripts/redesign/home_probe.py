#!/usr/bin/env python3
"""Layout + runtime probe for the redesigned home page (DOM geometry, no vision needed)."""
import argparse, json, sys, time
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://127.0.0.1:4310")
ap.add_argument("--path", default="/en")
ap.add_argument("--w", type=int, default=1440)
ap.add_argument("--h", type=int, default=900)
ap.add_argument("--shot", default="")
ap.add_argument("--full", action="store_true")
a = ap.parse_args()

JS = r"""
() => {
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
  const q = (s) => document.querySelector(s);
  const scene = q('.lo-scene');
  const canvas = q('.lo-scene-canvas');
  const cs = canvas ? getComputedStyle(canvas) : null;
  return {
    vw: innerWidth, vh: innerHeight, scrollW: document.documentElement.scrollWidth,
    motion: q('.lo-home')?.getAttribute('data-motion'),
    hero: box(q('.lo-hero')), copy: box(q('.lo-hero-copy')), display: box(q('.lo-display')), intro: box(q('.lo-hero-intro')), actions: box(q('.lo-experience-actions')),
    stage: box(q('.lo-tree-stage')), plane: box(q('.lo-tree-plane')), inspector: box(q('.lo-tree-inspector')), bottom: box(q('.lo-hero-bottom')),
    sceneLive: scene?.classList.contains('is-live'), canvasOpacity: cs?.opacity,
    nodes: [...document.querySelectorAll('.lo-tree-node')].map(n => ({ t: n.textContent.trim(), sel: n.classList.contains('is-selected'), ...box(n) })),
    fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight).filter((v, i, arr) => arr.indexOf(v) === i),
    displayFont: q('.lo-display') ? getComputedStyle(q('.lo-display')).fontFamily.slice(0, 40) + ' / ' + getComputedStyle(q('.lo-display')).fontSize : null,
    bgHero: q('.lo-hero') ? getComputedStyle(q('.lo-hero')).backgroundColor : null,
    headerH: q('header') ? Math.round(q('header').getBoundingClientRect().height) : null,
  };
}
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    ctx = b.new_context(viewport={"width": a.w, "height": a.h}, device_scale_factor=1)
    page = ctx.new_page()
    errors, warns = [], []
    page.on("console", lambda m: (errors if m.type == "error" else warns).append(m.text[:200]) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)[:200]))
    t0 = time.time()
    page.goto(a.base + a.path, wait_until="load", timeout=90000)
    try:
        page.wait_for_selector(".lo-scene.is-live", timeout=8000)
        live = True
    except Exception:
        live = False
    page.wait_for_timeout(3200)
    info = page.evaluate(JS)
    info["liveWaitMs"] = round((time.time() - t0) * 1000)
    info["errors"] = errors[:8]
    info["warns"] = warns[:6]
    # overlaps: copy block vs any node chip
    c = info.get("copy")
    if c:
        info["chipOverlapsCopy"] = [n["t"] for n in info["nodes"] if not (n["x"] + n["w"] <= c["x"] or n["x"] >= c["x"] + c["w"] or n["y"] + n["h"] <= c["y"] or n["y"] >= c["y"] + c["h"])]
    info["planeInsideHero"] = bool(info["plane"] and info["hero"] and info["plane"]["y"] >= info["hero"]["y"] - 1 and info["plane"]["y"] + info["plane"]["h"] <= info["hero"]["y"] + info["hero"]["h"] + 1)
    if a.shot:
        page.screenshot(path=a.shot, full_page=a.full)
    print(json.dumps(info, ensure_ascii=False, indent=1))
    b.close()
