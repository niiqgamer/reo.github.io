#!/usr/bin/env python3
"""New monster kinds from the existing paintings: python3 modular/recolor-monsters.py [id ...]   (needs Pillow and numpy)

Reads  modular/monsters/parts/<base>.webp and images/monsters/<base>.png
Writes modular/monsters/parts/<id>.webp   and images/monsters/<id>.png
The parts keep their place in the sheet, so a new kind shares the MON_ART table of its base (KIN in MONRIG, index.html).
When a kind gets its own painting: add it to slice-monsters.js and take it out of KINDS and KIN.

A kind is a list of rules. A rule picks pixels by hue (degrees, may wrap), saturation and value (0-1) with soft edges, then
sets the hue and scales saturation / value: (hue from, hue to, sat min, sat max, val min, val max, new hue, sat x, sat +, val x).
The first rule that fits wins; pixels no rule fits keep their colour."""
import sys, pathlib
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
ANY = (0, 360)
KINDS = {
    # Phosphor Mire
    "mirelite": ("lumite", [(*ANY, .10, 1, 0, 1, 84, 1.15, .08, 1.0)]),
    "bogback": ("shardback", [(5, 60, .22, 1, .35, 1, 346, 1.0, .02, 1.0), (300, 345, .45, 1, .55, 1, 62, 1.0, 0, 1.05), (240, 345, .12, 1, 0, 1, 78, .72, 0, 1.0)]),
    "phosphoculus": ("oculoth", [(8, 32, .72, 1, .45, 1, 92, .92, 0, 1.0), (30, 48, .42, 1, .5, 1, 318, .8, 0, 1.05), (0, 60, .16, 1, 0, .75, 162, .85, 0, .95)]),
    # Magnetic Highlands
    "galehound": ("scoriahound", [(12, 55, .72, 1, .55, 1, 188, .75, 0, 1.08), (0, 60, .12, 1, 0, .75, 214, .85, 0, 1.18)]),
    "lodeback": ("magmaback", [(8, 55, .70, 1, .5, 1, 276, .72, 0, 1.0), (0, 60, .10, 1, 0, .7, 208, .42, 0, 1.45)]),
    "stormwraith": ("tidewraith", [(170, 230, .06, 1, .3, 1, 46, .95, .06, 1.02)]),
    # Abyssal Trench
    "deepling": ("cinderling", [(0, 28, .55, 1, .35, 1, 214, .9, 0, .95), (28, 70, .30, 1, .5, 1, 178, .72, 0, 1.0), (0, 40, .1, 1, 0, .4, 230, 1.0, 0, 1.0)]),
    "drownbow": ("cinderbow", [(18, 50, .55, 1, .45, 1, 172, .8, 0, 1.0), (340, 18, .25, 1, 0, .6, 196, 1.0, 0, 1.15), (20, 60, .05, .45, .5, 1, 168, .8, .03, .98), (*ANY, .05, 1, 0, .5, 214, 1.0, .05, 1.05)]),
    "trenchsentinel": ("ashsentinel", [(28, 60, .50, 1, .4, 1, 168, .8, 0, 1.0), (0, 60, .04, .6, 0, .8, 208, 1.5, .16, 1.15)]),
    # Promethium Hollow
    "isocrawler": ("faultcrawler", [(150, 210, .15, 1, .45, 1, 104, 1.35, .1, 1.0), (0, 80, .03, .5, 0, .72, 272, 1.3, .16, .92)]),
    "halfmagus": ("pyromagus", [(20, 60, .50, 1, .45, 1, 128, .75, 0, 1.02), (340, 20, .30, 1, 0, .7, 268, .85, 0, 1.15), (0, 60, .08, .7, 0, .6, 262, .7, 0, 1.0)]),
    "promcolossus": ("stratagolem", [(140, 200, .12, 1, .4, 1, 96, 1.4, .12, 1.0), (15, 60, .34, 1, .5, 1, 112, 1.1, .1, .95), (0, 60, .04, .6, 0, 1, 262, .8, .12, .72)]),
}

def hsv(rgb):
    mx, mn = rgb.max(-1), rgb.min(-1); d = mx - mn; s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    r, g, b = np.moveaxis(rgb, -1, 0); dd = np.maximum(d, 1e-6)
    h = np.where(mx == r, (g - b) / dd % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) * 60
    return np.where(d > 1e-6, h, 0), s, mx

def rgb_of(h, s, v):
    k = (np.array([5., 3., 1.]) + h[..., None] / 60) % 6
    return v[..., None] * (1 - s[..., None] * np.clip(np.minimum(k, 4 - k), 0, 1))

def soft(x, a, b, e):   # 1 inside a..b, falls to 0 over e outside; an edge at the end of the range is not softened
    return np.clip((x - a) / e + 1, 0, 1) * np.clip((b - x) / e + 1, 0, 1)

def recolor(im, rules):
    a = np.asarray(im.convert("RGBA")).astype(float) / 255; rgb = a[..., :3]; h, s, v = hsv(rgb)
    out, left = np.zeros_like(rgb), np.ones(h.shape)
    for h0, h1, s0, s1, v0, v1, nh, sm, sa, vm in rules:
        span, off = (h1 - h0) % 360 or 360, (h - h0) % 360
        wh = np.ones(h.shape) if span == 360 else np.maximum(soft(off, 0, span, 8), soft(off - 360, 0, span, 8))
        w = left * wh * soft(s, s0, s1, .08) * soft(v, v0, v1, .08)
        out += w[..., None] * rgb_of(np.full(h.shape, float(nh)), np.clip(s * sm + sa, 0, 1), np.clip(v * vm, 0, 1)); left = left - w
    a[..., :3] = out + left[..., None] * rgb
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype("uint8"), "RGBA")

for kid in sys.argv[1:] or KINDS:
    base, rules = KINDS[kid]
    recolor(Image.open(ROOT / f"modular/monsters/parts/{base}.webp"), rules).save(ROOT / f"modular/monsters/parts/{kid}.webp", quality=88, method=6)
    recolor(Image.open(ROOT / f"images/monsters/{base}.png"), rules).save(ROOT / f"images/monsters/{kid}.png", optimize=True)
    print(kid, "from", base)
