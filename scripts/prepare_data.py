"""Teilt TrashNet in Training (Version A) und Test (A und B) auf. Feste Seeds, disjunkt.
Test = 30 Bilder je Klasse (Positionen 50-79 nach dem Mischen), Training = alle übrigen."""
import json, random, shutil, sys
from pathlib import Path

src, out = Path(sys.argv[1]), Path(sys.argv[2])
N_TRAIN, N_TEST = 50, 30
CLASSES = ["cardboard", "glass", "metal", "paper", "plastic", "trash"]
rng = random.Random(42)
train_idx, test_flat = {}, []
for c in CLASSES:
    files = sorted(p.name for p in (src / c).glob("*.jpg"))
    rng.shuffle(files)
    te = files[N_TRAIN:N_TRAIN + N_TEST]
    tr = files[:N_TRAIN] + files[N_TRAIN + N_TEST:]  # alle Bilder außer Test
    assert not set(tr) & set(te)
    for split, fs in (("train", tr), ("test", te)):
        d = out / "data" / split / c
        d.mkdir(parents=True, exist_ok=True)
        for f in fs:
            shutil.copy(src / c / f, d / f)
    train_idx[c] = tr
    test_flat += [f"{c}/{f}" for f in te]
rng.shuffle(test_flat)
(out / "data/train/index.json").write_text(json.dumps(train_idx))
(out / "data/test/index.json").write_text(json.dumps(test_flat))
print({c: len(v) for c, v in train_idx.items()}, "test:", len(test_flat))
