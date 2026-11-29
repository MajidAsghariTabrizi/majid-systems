import sys, numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8")
def metrics(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float64)
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    gx = np.abs(np.diff(lum, axis=1)); gy = np.abs(np.diff(lum, axis=0))
    sob = np.sqrt(gx[:-1, :] ** 2 + gy[:, :-1] ** 2)
    chroma = (a.max(axis=2) - a.min(axis=2)) / np.maximum(1, a.max(axis=2))
    return dict(black=round(float((a < 8).all(axis=2).mean()) * 100, 1), lit=round(float((lum > 20).mean()) * 100, 2), mean=round(float(lum.mean()), 2), sat=round(float((lum > 245).mean()) * 100, 2), sobel_p95=round(float(np.percentile(sob, 95)), 1), chroma=round(float(chroma[lum > 40].mean()) if (lum > 40).any() else 0, 3))
import sys
for name in sys.argv[1:]:
    print(name.split("_")[-2] if "_" in name else name, metrics(name))
