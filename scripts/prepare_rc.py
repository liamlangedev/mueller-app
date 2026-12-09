"""Fügt viola77data/recycling-dataset (Apache-2.0) zum Training hinzu.

Abbildung: aluminium -> metal, hard plastic + soft plastics -> plastic, glass, cardboard, paper.
Nicht übernommen: takeaway cups, batteries, paper towel, polystyrene, disposable plates (keine klare Tonne).
Verworfen werden Dubletten (MD5 oder dHash-Abstand <= 4) zu allen Testbildern und untereinander.
Aufruf: python3 -I scripts/prepare_rc.py <quelle> <projektordner>
"""
import hashlib, json, sys
from pathlib import Path
from PIL import Image

src, root = Path(sys.argv[1]), Path(sys.argv[2])
MAP = {"aluminium": "metal", "hard plastic": "plastic", "soft plastics": "plastic", "glass": "glass", "cardboard": "cardboard", "paper": "paper"}
MAXSIDE = 384

def dhash(im, n=8):
    g = im.convert("L").resize((n + 1, n), Image.BILINEAR); px = list(g.getdata()); b = 0
    for r in range(n):
        for c in range(n): b = (b << 1) | (px[r*(n+1)+c] > px[r*(n+1)+c+1])
    return b

import json as _j
TEST3 = set(_j.loads((root/"data/test3/index.json").read_text())) if (root/"data/test3/index.json").exists() else set()
test_md5, test_h = set(), []
for s in ("test", "test2"):
    for f in (root/"data"/s).glob("*/*.jpg"):
        test_md5.add(hashlib.md5(f.read_bytes()).hexdigest())
        with Image.open(f) as im: test_h.append(dhash(im))
print("Testbilder für Abgleich:", len(test_h))

seen_md5, seen_h = set(), []
idx = json.loads((root/"data/train/index.json").read_text())
added, dropped = {c: 0 for c in set(MAP.values())}, 0
for folder, cls in sorted(MAP.items()):
    for f in sorted((src/folder).glob("*")):
        if f"{cls}/rc_{folder.replace(' ', '_')}_{f.stem}.jpg" in TEST3: dropped += 1; continue
        try:
            raw = f.read_bytes(); m = hashlib.md5(raw).hexdigest()
            if m in test_md5 or m in seen_md5: dropped += 1; continue
            im = Image.open(f); im.load(); im = im.convert("RGB")
        except Exception: dropped += 1; continue
        h = dhash(im)
        if any(bin(h ^ t).count("1") <= 4 for t in test_h) or any(bin(h ^ t).count("1") <= 2 for t in seen_h):
            dropped += 1; continue
        seen_md5.add(m); seen_h.append(h)
        im.thumbnail((MAXSIDE, MAXSIDE))
        name = f"rc_{folder.replace(' ', '_')}_{f.stem}.jpg"
        d = root/"data/train"/cls; d.mkdir(parents=True, exist_ok=True)
        im.save(d/name, quality=88); idx[cls].append(name); added[cls] += 1
(root/"data/train/index.json").write_text(json.dumps(idx))
print("hinzugefügt:", added, "verworfen:", dropped)
print("Training gesamt:", {c: len(v) for c, v in idx.items()}, sum(len(v) for v in idx.values()))
