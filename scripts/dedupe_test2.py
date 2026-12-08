"""Entfernt aus dem Training alle Bilder, die einem Bild aus test oder test2 gleichen (dHash-Abstand <= 4)."""
import json, sys
from pathlib import Path
from PIL import Image
root = Path(sys.argv[1])
def dhash(f, n=8):
    with Image.open(f) as im:
        g = im.convert("L").resize((n + 1, n), Image.BILINEAR); px = list(g.getdata())
    b = 0
    for r in range(n):
        for c in range(n): b = (b << 1) | (px[r*(n+1)+c] > px[r*(n+1)+c+1])
    return b
tests = [dhash(f) for s in ("test", "test2") for f in (root/"data"/s).glob("*/*.jpg")]
idx = json.loads((root/"data/train/index.json").read_text()); removed = 0
for c in idx:
    keep = []
    for f in idx[c]:
        h = dhash(root/"data/train"/c/f)
        if any(bin(h ^ t).count("1") <= 4 for t in tests):
            (root/"data/train"/c/f).unlink(); removed += 1
        else: keep.append(f)
    idx[c] = keep
(root/"data/train/index.json").write_text(json.dumps(idx))
print("aus Training entfernt:", removed, {c: len(v) for c, v in idx.items()}, sum(len(v) for v in idx.values()))
