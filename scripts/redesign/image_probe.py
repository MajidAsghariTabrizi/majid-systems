#!/usr/bin/env python3
"""Pixel-level probes for screenshots (the agent cannot view images directly).

Usage:
  image_probe.py ascii <img> [cols]
  image_probe.py stats <img>
  image_probe.py palette <img> [k]
  image_probe.py grid <img> [cols rows]      edge-energy map
  image_probe.py diff <imgA> <imgB> [x y w h]
  image_probe.py crop-ascii <img> x y w h [cols]
  image_probe.py mask <img> <thr> [cols]     silhouette of bright regions
"""
import sys

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
RAMP = " .:-=+*#%@"


def load(path):
    im = Image.open(path).convert("RGB")
    return np.asarray(im).astype(np.float64)


def lum(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def block_mean(m, cols, rows):
    h, w = m.shape
    ys = (np.linspace(0, h, rows + 1)).astype(int)
    xs = (np.linspace(0, w, cols + 1)).astype(int)
    out = np.zeros((rows, cols))
    for i in range(rows):
        rr = m[ys[i]:ys[i + 1]]
        for j in range(cols):
            blk = rr[:, xs[j]:xs[j + 1]]
            out[i, j] = blk.mean() if blk.size else 0.0
    return out


def ascii_view(path, cols=120, box=None, lo=None, hi=None):
    a = load(path)
    if box:
        x, y, w, h = box
        a = a[y:y + h, x:x + w]
    H, W = a.shape[:2]
    rows = max(4, int(round(cols * (H / W) / 2.05)))
    m = lum(a)
    g = (a[..., 1] > a[..., 0] * 1.45 + 12) & (a[..., 1] > a[..., 2] * 1.45 + 12) & (a[..., 1] > 70)
    L = block_mean(m, cols, rows)
    G = block_mean(g.astype(np.float64), cols, rows)
    lo = np.percentile(m, 0.5) if lo is None else lo
    hi = np.percentile(m, 99.7) if hi is None else hi
    print("# %s  %dx%d  lum p0.5=%.1f p50=%.1f p99.7=%.1f  (ramp lo=%.1f hi=%.1f)" % (path.replace("\\", "/").split("/")[-1], W, H, np.percentile(m, 0.5), np.percentile(m, 50), np.percentile(m, 99.7), lo, hi))
    for i in range(rows):
        line = []
        for j in range(cols):
            t = (L[i, j] - lo) / max(hi - lo, 1e-6)
            c = RAMP[min(len(RAMP) - 1, max(0, int(t * len(RAMP))))]
            if G[i, j] > 0.22:
                c = "g" if t < 0.75 else "G"
            line.append(c)
        print("".join(line))


def stats(path):
    a = load(path)
    m = lum(a)
    H, W = m.shape
    p = np.percentile(m, [0.5, 1, 5, 10, 25, 50, 75, 90, 95, 99, 99.5, 99.9])
    print("# %s %dx%d" % (path.replace("\\", "/").split("/")[-1], W, H))
    print("lum percentiles:", " ".join("%s=%.1f" % (q, v) for q, v in zip([0.5, 1, 5, 10, 25, 50, 75, 90, 95, 99, 99.5, 99.9], p)))
    print("mean=%.2f  <8:%.1f%%  <16:%.1f%%  <24:%.1f%%  <32:%.1f%%  >128:%.2f%%  >200:%.2f%%  >245:%.3f%%" % (m.mean(), *(100 * (m < t).mean() for t in (8, 16, 24, 32)), *(100 * (m > t).mean() for t in (128, 200, 245))))
    chroma = float(np.mean((a.max(2) - a.min(2)) / np.maximum(a.max(2), 1)))
    print("channel means: r=%.2f g=%.2f b=%.2f  mean chroma/max=%.3f" % (a[..., 0].mean(), a[..., 1].mean(), a[..., 2].mean(), chroma))
    bands = 9
    for i in range(bands):
        blk = m[int(H * i / bands):int(H * (i + 1) / bands)]
        print("  row band %d: mean=%.2f p99=%.1f max=%.0f" % (i, blk.mean(), np.percentile(blk, 99), blk.max()))


def palette(path, k=8):
    a = load(path)
    m = lum(a)
    H, W = m.shape
    sel = a[(m > 20)].astype(np.float32)
    tot = m.size
    if len(sel) < 50:
        print("# too few non-black pixels")
        return
    from sklearn.cluster import KMeans
    km = KMeans(n_clusters=k, n_init=4, random_state=7).fit(sel[:: max(1, len(sel) // 60000)])
    lab = km.predict(sel[:: max(1, len(sel) // 60000)])
    cnt = np.bincount(lab, minlength=k)
    print("# %s palette of non-black pixels (lum>20 = %.2f%% of frame), k=%d" % (path.replace("\\", "/").split("/")[-1], 100 * len(sel) / tot, k))
    for i in np.argsort(-cnt):
        c = km.cluster_centers_[i]
        print("  %5.1f%% of lit  #%02x%02x%02x  lum=%.0f" % (100 * cnt[i] / cnt.sum(), *[int(round(v)) for v in c], 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]))


def grid(path, cols=12, rows=8):
    a = load(path)
    m = lum(a)
    gy, gx = np.gradient(m)
    e = np.hypot(gx, gy)
    E = block_mean(e, cols, rows)
    L = block_mean(m, cols, rows)
    print("# %s edge energy (Sobel mean) per cell; * scale to max; digits = mean luminance/25" % path.replace("\\", "/").split("/")[-1])
    mx = max(E.max(), 1e-6)
    for i in range(rows):
        print(" ".join("%4.1f" % E[i, j] for j in range(cols)), "  |", "".join(str(min(9, int(L[i, j] / 25))) for j in range(cols)))
    print("edge mean=%.3f p95=%.2f max=%.2f" % (e.mean(), np.percentile(e, 95), e.max()))


def diff(pa, pb, box=None):
    a = load(pa)
    b = load(pb)
    if a.shape != b.shape:
        print("# shape mismatch", a.shape, b.shape)
        return
    if box:
        x, y, w, h = box
        a = a[y:y + h, x:x + w]
        b = b[y:y + h, x:x + w]
    d = np.abs(a - b).max(2)
    print("# diff %s vs %s  mean=%.3f  p95=%.1f p99=%.1f max=%.0f  pixels>8: %.2f%%  >24: %.2f%%" % (pa.split("\\")[-1], pb.split("\\")[-1], d.mean(), np.percentile(d, 95), np.percentile(d, 99), d.max(), 100 * (d > 8).mean(), 100 * (d > 24).mean()))


def mask(path, thr=70, cols=120):
    a = load(path)
    m = lum(a)
    H, W = m.shape
    rows = max(4, int(round(cols * (H / W) / 2.05)))
    ys = (np.linspace(0, H, rows + 1)).astype(int)
    xs = (np.linspace(0, W, cols + 1)).astype(int)
    print("# %s bright-pixel share per cell (lum>%d): digits = share*10/9, '.' <5%%" % (path.replace("\\", "/").split("/")[-1], thr))
    for i in range(rows):
        line = []
        for j in range(cols):
            s = (m[ys[i]:ys[i + 1], xs[j]:xs[j + 1]] > thr).mean()
            line.append("." if s < 0.05 else str(min(9, int(round(s * 10)))))
        print("".join(line))


def main():
    cmd = sys.argv[1]
    if cmd == "ascii":
        box = None
        if len(sys.argv) > 6:
            box = tuple(int(v) for v in sys.argv[2:6])
        ascii_view(sys.argv[2] if box is None else sys.argv[2], int(sys.argv[3]) if not box else int(sys.argv[6]) if len(sys.argv) > 6 else 120, box)
    elif cmd == "crop-ascii":
        x, y, w, h = (int(v) for v in sys.argv[3:7])
        ascii_view(sys.argv[2], int(sys.argv[7]) if len(sys.argv) > 7 else 110, (x, y, w, h))
    elif cmd == "stats":
        stats(sys.argv[2])
    elif cmd == "palette":
        palette(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 8)
    elif cmd == "grid":
        grid(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 12, int(sys.argv[4]) if len(sys.argv) > 4 else 8)
    elif cmd == "diff":
        box = tuple(int(v) for v in sys.argv[4:8]) if len(sys.argv) > 7 else None
        diff(sys.argv[2], sys.argv[3], box)
    elif cmd == "mask":
        mask(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 70, int(sys.argv[4]) if len(sys.argv) > 4 else 120)


if __name__ == "__main__":
    main()
