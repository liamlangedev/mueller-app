"""Fügt alistairking/recyclable-and-household-waste-classification (MIT) zum Training hinzu.

Abbildung auf die Tonnen-Klassen. Kleidung und Schuhe bleiben draußen, weil es dafür keine Tonne in der App gibt. Restmüll bekommt Styropor, beschichtete Becher und Essensreste (Eierschalen, Kaffeesatz, Teebeutel, Essen).
Dubletten zu allen Testsätzen (test, test2, test3) werden verworfen, pro Klasse maximal CAP Fotos.
Aufruf: python3 -I scripts/prepare_al.py <quelle> <projektordner>
"""
import hashlib, json, random, sys
from pathlib import Path
from PIL import Image

src, root = Path(sys.argv[1]), Path(sys.argv[2])
MAP = {
 "glass": ["glass_beverage_bottles", "glass_cosmetic_containers", "glass_food_jars"],
 "metal": ["aluminum_soda_cans", "aluminum_food_cans", "steel_food_cans", "aerosol_cans"],
 "cardboard": ["cardboard_boxes", "cardboard_packaging"],
 "paper": ["office_paper", "newspaper", "magazines"],
 "plastic": ["plastic_shopping_bags", "plastic_detergent_bottles", "plastic_cup_lids", "plastic_straws",
             "plastic_water_bottles", "plastic_trash_bags", "plastic_food_containers", "plastic_soda_bottles",
             "disposable_plastic_cutlery"],
 "trash": ["styrofoam_cups", "styrofoam_food_containers", "paper_cups", "food_waste", "eggshells", "coffee_grounds", "tea_bags"],
}
CAP, MAXSIDE = 500, 384
CAP_BY = {"trash": 900}  # Restmüll nimmt auch Essensreste auf
rng = random.Random(11)

def dhash(im, n=8):
    g = im.convert("L").resize((n + 1, n), Image.BILINEAR); px = list(g.getdata()); b = 0
    for r in range(n):
        for c in range(n): b = (b << 1) | (px[r*(n+1)+c] > px[r*(n+1)+c+1])
    return b

test_md5, test_h = set(), []
for s in ("test", "test2", "test3"):
    for f in (root/"data"/s).glob("*/*.jpg"):
        test_md5.add(hashlib.md5(f.read_bytes()).hexdigest())
        with Image.open(f) as im: test_h.append(dhash(im))
print("Testbilder für Abgleich:", len(test_h))

idx = json.loads((root/"data/train/index.json").read_text())
seen_md5, seen_h = set(), []
added, dropped = {c: 0 for c in MAP}, 0
for cls, folders in MAP.items():
    files = []
    for folder in folders: files += [(folder, f) for f in sorted(p for p in (src/"images"/"images"/folder).rglob("*") if p.is_file())]
    rng.shuffle(files)
    for folder, f in files:
        if added[cls] >= CAP_BY.get(cls, CAP): break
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
        name = f"al_{folder}_{f.stem}.jpg"
        d = root/"data/train"/cls; d.mkdir(parents=True, exist_ok=True)
        im.save(d/name, quality=88); idx[cls].append(name); added[cls] += 1
(root/"data/train/index.json").write_text(json.dumps(idx))
print("hinzugefügt:", added, "verworfen:", dropped)
print("Training gesamt:", {c: len(v) for c, v in idx.items()}, sum(len(v) for v in idx.values()))
