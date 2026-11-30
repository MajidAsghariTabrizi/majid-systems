"""Hero identity check: compare BEFORE vs AFTER viewport screenshots (same route/viewport) with a perceptual hash + mean colour distance.
Usage: python scripts/ia\\hero_similarity.py"""
import sys, os, json
sys.stdout.reconfigure(encoding="utf-8")
from PIL import Image, ImageOps
import numpy as np
B = "captures-ia/shots/before"; A = "captures-ia/shots/after"
def dhash(img, size=16):
    g = np.asarray(ImageOps.grayscale(img.resize((size + 1, size), Image.LANCZOS)), dtype=np.int16)
    return (g[:, 1:] > g[:, :-1]).flatten()
def dist(pa, pb, box=None):
    ia = Image.open(pa).convert("RGB"); ib = Image.open(pb).convert("RGB")
    if ia.size != ib.size: return None
    if box: ia, ib = ia.crop(box), ib.crop(box)
    ha, hb = dhash(ia), dhash(ib)
    ham = int((ha != hb).sum()); bits = ha.size
    ma = np.asarray(ia.resize((64, 64), Image.LANCZOS), dtype=np.float32); mb = np.asarray(ib.resize((64, 64), Image.LANCZOS), dtype=np.float32)
    mad = float(np.abs(ma - mb).mean())
    return {"hamming": ham, "bits": bits, "similarity": round(1 - ham / bits, 3), "meanAbsDiff_0_255": round(mad, 1)}
rows = []
for f in sorted(os.listdir(A)):
    if not f.endswith(".png"): continue
    pb = os.path.join(B, f)
    if not os.path.exists(pb): continue
    name = f[:-4]; route, vp = name.split("_")[-2] + "_" + name.split("_")[-1], None
    w, h = map(int, f[:-4].split("_")[-1].split("x"))
    full = dist(pb, os.path.join(A, f))
    # hero region (top 70%) and the visual right half (tree/scene) for identity
    hero = dist(pb, os.path.join(A, f), (0, 0, w, int(h * 0.7)))
    rows.append({"shot": f, "full": full, "top70": hero})
    print("%-44s full sim %.3f (Δ %.1f)   top70 sim %.3f (Δ %.1f)" % (f, full["similarity"], full["meanAbsDiff_0_255"], hero["similarity"], hero["meanAbsDiff_0_255"]))
json.dump(rows, open("captures-ia/hero_similarity.json", "w", encoding="utf-8"), indent=1)
print("written captures-ia/hero_similarity.json")
