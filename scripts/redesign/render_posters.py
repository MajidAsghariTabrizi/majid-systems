#!/usr/bin/env python3
"""Produce the hero poster set from the same engine the page runs (deterministic frame)."""
import os, subprocess, sys
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "scene")
os.makedirs(OUT, exist_ok=True)
for concept in ("strata", "lattice", "stroke"):
    for w, h, tag in ((1200, 1600, "1200"), (600, 800, "600")):
        png = os.path.join(ROOT, "scripts", "redesign", "_poster_%s_%s.png" % (concept, tag))
        subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "redesign", "render_scene.py"), "--concept", concept, "--w", str(w), "--h", str(h), "--layer", "none", "--out", png], check=True, stdout=subprocess.DEVNULL)
        im = Image.open(png).convert("RGB")
        webp = os.path.join(OUT, "%s-poster-%s.webp" % (concept, tag))
        im.save(webp, "WEBP", quality=86, method=6)
        os.remove(png)
        print(webp.replace(ROOT + os.sep, ""), im.size, round(os.path.getsize(webp) / 1024), "KB")
