#!/usr/bin/env python3
"""Item icons of the 15 rare earths and the Refine Ore from NIIQ's paintings: python3 modular/slice-ores.py   (needs Pillow and numpy)

Reads  modular/items/rare_earth_minerals/<nn>_<Name>.png   (left = shard, right = full ore, transparent ground)
Writes images/items/<id>.webp (ore) and <id>_s.webp (shard), used by the game; the files go by number, in the order of IDS (RE15 in index.html)
Reads  images/items/refine_ore.png (one picture), writes images/items/refine_ore.webp
       and replaces the smaller copies inside wiki.html
After it: cp wiki.html MD/wiki.html"""
import base64, io, json, pathlib
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, WIKI = ROOT / "modular/items/rare_earth_minerals", ROOT / "wiki.html"
IDS = "lanth ceri prase neodym prometh samar europ ore terb dyspro holm erbium thul ytterb lutet".split()
CELL = 192
FILL = (.84, .97)      # longest side in the cell: a shard stays a little smaller than its ore

def cut(im, x0, x1):
    """the painted part between two columns, without the invisible specks of the ground"""
    a = np.array(im.crop((x0, 0, x1, im.height)))
    a[a[..., 3] < 12] = 0
    ys, xs = np.where(a[..., 3] > 24)
    return Image.fromarray(a).crop((xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2))

def cell(im, fill):
    k = CELL * fill / max(im.size); w, h = round(im.width * k), round(im.height * k)
    im = im.convert("RGBa").resize((w, h), Image.LANCZOS).convert("RGBA")      # premultiplied, so no dark or light edge
    out = Image.new("RGBA", (CELL, CELL)); out.paste(im, ((CELL - w) // 2, (CELL - h) // 2)); return out

files = sorted(SRC.glob("*.png")); assert len(files) == len(IDS), len(files)
svg, size = {}, 0
def put(k, c):
    """one finished cell: the file of the game and the smaller copy for the wiki"""
    global size
    p, b = ROOT / f"images/items/{k}.webp", io.BytesIO(); c.save(p, quality=86, method=6); size += p.stat().st_size
    c.convert("RGBa").resize((128, 128), Image.LANCZOS).convert("RGBA").save(b, "WEBP", quality=86, method=6)
    svg[k] = '<svg viewBox="0 0 128 128" aria-hidden="true"><image href="data:image/webp;base64,%s" width="128" height="128"/></svg>' % base64.b64encode(b.getvalue()).decode()

for f, k in zip(files, IDS):
    im = Image.open(f).convert("RGBA"); solid = np.where((np.array(im)[..., 3] > 24).any(0))[0]
    gap = max(range(1, len(solid)), key=lambda j: solid[j] - solid[j - 1])      # the widest empty strip parts shard and ore
    mid = int(solid[gap - 1] + solid[gap]) // 2
    for j, (part, sfx) in enumerate(((cut(im, 0, mid), "_s"), (cut(im, mid, im.width), ""))):
        put(f"mat_{k}{sfx}", cell(part, FILL[j]))
im = Image.open(ROOT / "images/items/refine_ore.png").convert("RGBA"); put("refine_ore", cell(cut(im, 0, im.width), FILL[1]))
L = WIKI.read_text(encoding="utf-8").split("\n"); i = next(i for i, l in enumerate(L) if l.startswith("const ITEMS={")); l = L[i]; a, z = l.index("{"), l.rindex("}") + 1
D = json.loads(l[a:z])
for k in svg: D[k]["svg"] = svg[k]
L[i] = l[:a] + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + l[z:]; WIKI.write_text("\n".join(L), encoding="utf-8")
print(len(svg), "pictures", size // 1024, "KB, wiki", WIKI.stat().st_size // 1024, "KB")
