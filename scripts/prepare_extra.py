"""Fügt Bilder aus dem Garbage-Classification-Datensatz (10 Klassen, hier 6 genutzt) zum Training hinzu.

- Testbilder (data/test, TrashNet) bleiben unverändert. Jedes neue Bild, das einem Testbild gleicht
  (gleicher MD5 oder sehr ähnlicher dHash), wird verworfen.
- 30 Bilder je Klasse gehen in data/test2 (zweiter, anderer Testsatz mit vielfältigen Hintergründen).
- Der Rest wird (max. PER_CLASS je Klasse) verkleinert nach data/train/<klasse>/wg_*.jpg kopiert.
Aufruf: python3 -I scripts/prepare_extra.py <ordner_mit_klassenordnern> <projektordner>
"""
import hashlib, json, random, sys
from pathlib import Path
from PIL import Image

src, root = Path(sys.argv[1]), Path(sys.argv[2])
CLASSES = ["cardboard", "glass", "metal", "paper", "plastic", "trash"]
PER_CLASS, N_TEST2, MAXSIDE = 1000, 30, 384
rng = random.Random(7)

def dhash(im, n=8):
    g = im.convert("L").resize((n + 1, n), Image.BILINEAR)
    px = list(g.getdata())
    bits = 0
    for r in range(n):
        for c in range(n):
            bits = (bits << 1) | (px[r * (n + 1) + c] > px[r * (n + 1) + c + 1])
    return bits

def ham(a, b): return bin(a ^ b).count("1")

# Fingerabdrücke aller Testbilder (TrashNet-Test)
test_md5, test_hash = set(), []
for f in (root / "data/test").glob("*/*.jpg"):
    test_md5.add(hashlib.md5(f.read_bytes()).hexdigest())
    with Image.open(f) as im: test_hash.append(dhash(im))
print("Testbilder:", len(test_md5))

train_idx = json.loads((root / "data/train/index.json").read_text())
test2_flat, dropped = [], 0
for c in CLASSES:
    files = sorted((src / c).glob("*"))
    rng.shuffle(files)
    keep = []
    for f in files:
        raw = f.read_bytes()
        if hashlib.md5(raw).hexdigest() in test_md5: dropped += 1; continue
        try:
            im = Image.open(f); im.load(); im = im.convert("RGB")
        except Exception: continue
        h = dhash(im)
        if any(ham(h, t) <= 4 for t in test_hash): dropped += 1; continue
        keep.append((f, im))
    te, tr = keep[:N_TEST2], keep[N_TEST2:N_TEST2 + PER_CLASS]
    for split, items in (("test2", te), ("train", tr)):
        d = root / "data" / split / c; d.mkdir(parents=True, exist_ok=True)
        for i, (f, im) in enumerate(items):
            im = im.copy(); im.thumbnail((MAXSIDE, MAXSIDE))
            name = f"wg_{f.stem}.jpg"; im.save(d / name, quality=88)
            if split == "train": train_idx[c].append(name)
            else: test2_flat.append(f"{c}/{name}")
    print(c, "train +", len(tr), "test2", len(te))
rng.shuffle(test2_flat)
(root / "data/train/index.json").write_text(json.dumps(train_idx))
(root / "data/test2").mkdir(exist_ok=True)
(root / "data/test2/index.json").write_text(json.dumps(test2_flat))
print("verworfen (gleich/ähnlich wie Testbild):", dropped)
print({c: len(v) for c, v in train_idx.items()}, "gesamt", sum(len(v) for v in train_idx.values()))
