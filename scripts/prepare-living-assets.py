"""Create responsive delivery assets from the original generated artwork.

Only crop, resize and encode; the original artistic image is retained intact.
Requires Pillow in the local authoring environment, never in the web runtime.
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil

from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument("source", type=Path)
args = parser.parse_args()
repo = Path(__file__).resolve().parent.parent
output = repo / "public" / "images" / "living-organization"
original = repo / "design" / "living-organization"
output.mkdir(parents=True, exist_ok=True)
original.mkdir(parents=True, exist_ok=True)
shutil.copyfile(args.source, original / "living-tree-master.png")
picture = Image.open(args.source).convert("RGB")
receipts = []

def save(image, name, width, quality):
    height = round(image.height * width / image.width)
    image.resize((width, height), Image.Resampling.LANCZOS).save(output / name, "WEBP", quality=quality, method=6)
    data = (output / name).read_bytes()
    receipts.append({"file": name, "width": width, "height": height, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})

save(picture, "tree-1536.webp", 1536, 83)
save(picture, "tree-1280.webp", 1280, 81)
save(picture, "tree-768.webp", 768, 79)
crop_width = round(picture.height * 2 / 3)
crop_left = min(picture.width - crop_width, round(picture.width * .73 - crop_width / 2))
mobile = picture.crop((crop_left, 0, crop_left + crop_width, picture.height))
save(mobile, "tree-mobile-768.webp", 768, 81)
save(mobile, "tree-mobile-480.webp", 480, 79)
manifest = {"source": "Original artwork generated with the built-in image generation tool", "source_sha256": hashlib.sha256(args.source.read_bytes()).hexdigest(), "original_dimensions": picture.size, "assets": receipts}
(original / "asset-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print(json.dumps(receipts, indent=2))
