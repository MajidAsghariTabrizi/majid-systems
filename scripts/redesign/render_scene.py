#!/usr/bin/env python3
"""Render the living-system scene headlessly through the same engine the page uses.
Usage: render_scene.py --concept strata --w 675 --h 900 --out x.png [--layer brain] [--mirror 1] [--growth 1] [--paused 0 --settle 2.0]
The poster set for the site is produced by --poster (1200x1600 and 600x800 WebP)."""
import argparse
import os
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
HARNESS = "file:///" + os.path.join(HERE, "scene", "harness.html").replace("\\", "/")
ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--allow-file-access-from-files"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--concept", default="strata")
    ap.add_argument("--w", type=int, default=675)
    ap.add_argument("--h", type=int, default=900)
    ap.add_argument("--out", default="")
    ap.add_argument("--layer", default="none")
    ap.add_argument("--mirror", default="0")
    ap.add_argument("--growth", default="0")
    ap.add_argument("--paused", default="1")
    ap.add_argument("--reduced", default="1")
    ap.add_argument("--settle", type=float, default=0.0)
    ap.add_argument("--seed", type=int, default=20261129)
    a = ap.parse_args()
    out = a.out or os.path.join(HERE, "_scene_%s_%s.png" % (a.concept, a.layer))
    q = "concept=%s&w=%d&h=%d&layer=%s&mirror=%s&growth=%s&paused=%s&reduced=%s&seed=%d" % (a.concept, a.w, a.h, a.layer, a.mirror, a.growth, a.paused, a.reduced, a.seed)
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        pg = b.new_page(viewport={"width": a.w, "height": a.h}, device_scale_factor=1)
        errs = []
        pg.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
        pg.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        pg.goto(HARNESS + "?" + q)
        pg.wait_for_function("window.__ready === true", timeout=30000)
        if a.settle:
            pg.wait_for_timeout(int(a.settle * 1000))
        info = pg.evaluate("window.__sceneInfo")
        pg.locator("#c").screenshot(path=out)
        b.close()
    im = Image.open(out).convert("RGB")
    import numpy as np
    a = np.asarray(im).astype(np.float64)
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    n = lum.size
    pure_black = float(((a[..., 0] < 8) & (a[..., 1] < 8) & (a[..., 2] < 8)).sum()) / n
    lit = float((lum > 20).sum()) / n
    mean = float(lum.mean())
    print("saved", out, im.size, "| pure black %.1f%% | lit %.2f%% | mean %.2f | gl %s | dbg %s" % (pure_black * 100, lit * 100, mean, info.get("gl"), info.get("dbg")))
    if errs:
        print("console:", errs[:5])


if __name__ == "__main__":
    main()
