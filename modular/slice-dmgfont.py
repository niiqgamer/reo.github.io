#!/usr/bin/env python3
"""Origami damage numbers from NIIQ's painting: python3 modular/slice-dmgfont.py   (needs Pillow and numpy)

Reads  modular/FONT_DAMAGE_Origami.png   (red 0-9, gold 0-9, CRITICAL! and OVERLOAD! in en / th / jp, transparent ground)
Writes images/fx/dmg-origami.webp        (one sheet: 5 colour rows of 0-9 and "-", then the 6 words)
and prints DMGO_ART, the size table to paste into index.html.
Rows: 0 red (normal), 1 gold (critical), 2 orange (Overload), 3 blue (weak point), 4 purple (damage taken).
Red and gold are the painting itself; orange is the gold set and blue / purple the red set with the hue moved."""
import json, pathlib
import numpy as np
from PIL import Image, ImageDraw
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "images/fx/dmg-origami.webp"
im = Image.open(ROOT / "modular/FONT_DAMAGE_Origami.png").convert("RGBA")
A = np.array(im); A[A[..., 3] < 24] = 0
DH, WH, PAD = 120, 84, 8                     # height of the tallest digit / word on the sheet, empty border around each glyph
CX = (130, 325, 510, 715, 912)               # centre column of the five digits in a row
BANDS = ((60, 306), (328, 580), (596, 842), (860, 1100))      # red 0-4, red 5-9, gold 0-4, gold 5-9
WBANDS = ((1130, 1245), (1262, 1378), (1400, 1512)); WMID = 490

def grow(mask, seed):
    """the connected part of mask that touches seed"""
    cur = mask & seed
    while True:
        n = cur.copy()
        for _ in range(8):
            d = n.copy(); d[1:] |= n[:-1]; d[:-1] |= n[1:]; d[:, 1:] |= n[:, :-1]; d[:, :-1] |= n[:, 1:]; n = d & mask
        if (n == cur).all(): return cur
        cur = n

def trim(a):
    ys, xs = np.where(a[..., 3] > 40)
    return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

def digit(band, i):
    a = A[band[0]:band[1]].copy(); m = a[..., 3] > 40
    seed = np.zeros_like(m); seed[:, CX[i] - 45:CX[i] + 45] = True
    a[~grow(m, seed)] = 0; return trim(a)

def dash(five):
    """the minus sign: the long paper shard at the top right of the 5"""
    w, h = five.size; m = Image.new("L", five.size, 0)
    ImageDraw.Draw(m).polygon([(w * x, h * y) for x, y in ((.31, .27), (.50, .095), (1, -.01), (.80, .185))], fill=255)
    a = np.array(five); a[np.array(m) == 0] = 0; return trim(a)

def hue(g, src, dst, keep, sat=1, val=1):
    """move the hue: src -> dst (degrees); other hues keep the share `keep` of their distance"""
    h, s, v, = [np.array(c).astype(float) for c in g.convert("RGB").convert("HSV").split()]
    d = (h / 255 * 360 - src + 180) % 360 - 180
    h = ((dst + d * keep) % 360) / 360 * 255
    o = Image.merge("HSV", [Image.fromarray(np.clip(c, 0, 255).astype("uint8")) for c in (h, s * sat, v * val)]).convert("RGB")
    o.putalpha(g.getchannel("A")); return o

def fit(g, k):
    s = (max(1, round(g.width * k)), max(1, round(g.height * k)))
    return g.convert("RGBa").resize(s, Image.LANCZOS).convert("RGBA")

red = [digit(BANDS[i // 5], i % 5) for i in range(10)]; gold = [digit(BANDS[2 + i // 5], i % 5) for i in range(10)]
red.append(dash(red[5])); gold.append(dash(gold[5]))
rows = [red, gold, [hue(g, 40, 19, .55, 1.05, 1.0) for g in gold], [hue(g, 350, 204, -.5, .95, 1.12) for g in red], [hue(g, 350, 278, .5, .8, 1.05) for g in red]]
kd = DH / max(g.height for r in (red, gold) for g in r[:10])
rows = [[fit(g, kd) for g in r] for r in rows]
words = [[trim(A[y0:y1, :WMID].copy()), trim(A[y0:y1, WMID:].copy())] for y0, y1 in WBANDS]
kw = WH / max(g.height for r in words for g in r); words = [[fit(g, kw) for g in r] for r in words]

CW, CH = max(g.width for r in rows for g in r) + PAD * 2, DH + PAD * 2; WCH = WH + PAD * 2
W = max(CW * 11, max(sum(g.width + PAD * 2 for g in r) for r in words)); H = CH * 5 + WCH * 3
sheet = Image.new("RGBA", (W, H)); T = {"cw": CW, "ch": CH, "pad": PAD, "dh": DH, "wh": WH, "d": [], "w": {}}
for r, row in enumerate(rows):
    T["d"].append([[g.width, g.height] for g in row])
    for c, g in enumerate(row): sheet.paste(g, (c * CW + PAD, r * CH + PAD))
for r, (lang, row) in enumerate(zip(("en", "th", "jp"), words)):
    x = PAD; T["w"][lang] = []
    for g in row: y = CH * 5 + r * WCH + PAD; sheet.paste(g, (x, y)); T["w"][lang].append([x, y, *g.size]); x += g.width + PAD * 2
T["d"] = [T["d"][0], T["d"][1]]              # orange shares the sizes of gold, blue and purple those of red
OUT.parent.mkdir(exist_ok=True); sheet.save(OUT, quality=90, method=6)
print("const DMGO_ART=" + json.dumps(T, separators=(",", ":")) + ";"); print(sheet.size, OUT.stat().st_size // 1024, "KB")
