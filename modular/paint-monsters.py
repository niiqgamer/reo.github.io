#!/usr/bin/env python3
"""The 12 monsters drawn by code (maps 4, 5, 8 and 10): python3 modular/paint-monsters.py [id ...]   (needs Pillow, numpy and scipy)

Writes modular/monsters/parts/<id>.webp and images/monsters/<id>.png, and prints the MON_ART lines for MONRIG in index.html.
Each part is painted on its own layer, so nothing has to be cut or filled in behind another part. A kind = parts in drawing order
(name, layer, pivot) and the lid (closed eyes, left out of the picture). Shapes: paintkit.py. Coordinates: source px, looking right, origin at the standing point."""
import sys, pathlib, math
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from paintkit import *
ROOT = pathlib.Path(__file__).resolve().parent.parent
Q = .6

def lids(l, eyes, col, line):
    """closed eyes: a lid over the eye and a curved line"""
    for x, y, r in eyes: l.solid(ell(x, y, r * 1.12, r * 1.12), col, lw=0, shadow=0, R=8); l.flat(tube([(x - r * .8, y + r * .1), (x, y + r * .5), (x + r * .8, y + r * .1)], [4, 5.5, 4]), line, inside=False)
    return l

# ---------------------------------------------------------------- Phosphor Mire
def mirelite():
    """a glowing toadstool: lime cap, cream body with a small face"""
    LN = "#22301a"; P = {}
    def foot(x): l = Layer(3, LN); l.solid(ell(x, -13, 34, 17), "#a9a878", facet=0); return l
    f1, f2 = foot(-42), foot(48)
    b = Layer(11, LN); b.solid(blob((-62, -190), (0, -200), (66, -190), (76, -120), (94, -58), (62, -18), (0, -10), (-62, -18), (-90, -60), (-74, -120)), "#e2deb0", facet=46, fmix=.45, grad=("#a3b070", -95, -5), edge=.35)
    b.flat(ell(4, -200, 90, 34), "#4a5a2a", .55, blur=9)
    for x in (-60, -36, 74): b.flat(tube([(x, -60), (x * 1.05, -30)], [5, 2]), "#8c9458", .6)
    for x in (-10, 54): b.flat(ell(x, -112, 13, 17), "#1d2416"); b.flat(ell(x - 4, -119, 5, 6), "#ffffff"); 
    b.flat(ell(-30, -90, 11, 7), "#e8a08a", .7, blur=2); b.flat(ell(74, -90, 9, 7), "#e8a08a", .7, blur=2)
    b.flat(blob((8, -96, 1), (22, -91), (37, -96, 1), (31, -80), (22, -76), (13, -80)), "#3c2620"); b.flat(ell(22, -80, 6, 4), "#d8756a")
    def arm(x, y, dx): l = Layer(5, LN); l.solid(tube([(x, y), (x + dx * .6, y + 14), (x + dx, y + 6)], [26, 25, 20]), "#cfd094", facet=0); return l
    a1, a2 = arm(-76, -96, -34), arm(80, -94, 34)
    c = Layer(21, LN)
    c.solid(ell(0, -196, 140, 30), "#8fae4a", lw=4.2); 
    for i in range(-9, 10): c.flat(tube([(i * 5, -206), (i * 14, -172)], [2, 3.4]), "#4e6a26", .6)
    c.solid(blob((-172, -204, 1), (-168, -262), (-112, -340), (-10, -378), (98, -344), (160, -266), (172, -206, 1), (150, -190), (110, -204), (74, -188), (30, -204), (-18, -188), (-64, -204), (-108, -188), (-146, -196)), "#9ccb52", facet=62, fmix=.6, grad=("#5b9440", -270, -180), gloss=.25)
    for x, y, rx, ry, r in [(-20, -318, 40, 24, -6), (82, -290, 25, 21, 34), (-104, -272, 27, 22, -40), (22, -246, 24, 15, 0), (-46, -232, 13, 9, 0), (132, -236, 13, 17, 20)]:
        c.solid(ell(x, y, rx, ry, r), "#f3f7c2", lw=2.4, line="#4a7a26", shadow=.12, R=9, grain=.7)
    for x, y, n in [(-108, -190, 30), (74, -188, 38), (-18, -188, 22)]:   # glowing drops of gel
        c.solid(blob((x - 9, y - 6), (x + 9, y - 6), (x + 10, y + n - 10), (x, y + n), (x - 10, y + n - 10)), "#d8ff6a", lw=2.6, line="#4a7a26", shadow=0, gloss=.6)
    s = Layer(31, LN); s.solid(tube([(-118, -300), (-140, -330), (-142, -352)], [16, 13, 12]), "#e2deb0", facet=0); s.solid(blob((-176, -346, 1), (-166, -378), (-140, -392), (-114, -376), (-108, -344, 1), (-142, -336)), "#e06a9a", facet=26, fmix=.5, grad=("#a83c78", -365, -335))
    for x, y, r in [(-150, -374, 6), (-130, -362, 5), (-160, -355, 4)]: s.flat(ell(x, y, r, r * .8), "#ffe6ee")
    return dict(parts=[("f1", f1, (-42, -30)), ("f2", f2, (48, -30)), ("a1", a1, (-74, -98)), ("a2", a2, (80, -96)), ("body", b, (0, -14)), ("sprout", s, (-118, -300)), ("cap", c, (0, -196))],
                lid=lids(Layer(), [(-10, -112, 17), (54, -112, 17)], "#dcd9a8", "#2c3420"))

def bogback():
    """a swamp snail: a mossy spiral shell on a long slimy body"""
    LN = "#1d2018"; SK = "#7f9a5a"
    b = Layer(3, LN); b.solid(blob((-226, -6, 1), (-188, -30), (-120, -58), (-20, -84), (62, -96), (104, -150), (124, -196), (168, -212), (206, -186), (208, -142), (188, -96), (190, -46), (204, -12), (180, 0), (0, 2), (-150, 0)), SK, facet=44, fmix=.5, grad=("#c2c08a", -46, 0), edge=.4, gloss=.18)
    for i in range(11): x = -180 + i * 34; b.flat(tube([(x, -2), (x + 6, -13), (x + 3, -24 - (i % 3) * 5)], [6, 4, 2]), "#5d7040", .55)
    for x, y, r in [(150, -120, 7), (138, -96, 5), (166, -86, 6), (126, -72, 5), (-140, -36, 5), (150, -64, 4)]: b.solid(ell(x, y, r, r * .85), "#c8d88a", lw=1.4, line="#4c5c34", shadow=0)
    b.flat(tube([(172, -146), (190, -138), (207, -148)], [3, 5, 3]), "#26301c"); b.flat(ell(158, -150, 11, 7), "#d88a7a", .5, blur=2)
    def stalk(x0, y0, x1, y1): l = Layer(7, LN); l.solid(tube([(x0, y0), ((x0 + x1) / 2 + 4, (y0 + y1) / 2), (x1, y1)], [24, 15, 15]), SK); l.eye(x1, y1 - 14, 23, "#ffb63c", white="#fbf4dc", look=(.3, .05)); return l
    e1, e2 = stalk(148, -196, 128, -270), stalk(190, -190, 214, -258)
    s = Layer(13, LN); cx, cy = -44, -176
    s.solid(blob((-196, -120), (-206, -196), (-160, -286), (-64, -330), (46, -300), (102, -220), (94, -128), (40, -66), (-60, -48), (-146, -66)), "#6b4a34", facet=56, fmix=.75, grad=("#3f3a2c", -150, -50))
    sp = [(cx + 8 + math.cos(a) * r, cy + 4 + math.sin(a) * r * .98) for a, r in [(1.35 - i * .42, 126 * math.exp(-i * .105)) for i in range(26)]]
    s.flat(tube(sp, [20, 17, 12, 8, 5], n=6), "#1c1512", .85); s.seam(sp, [10, 9, 7, 5, 3], "#9be04a", rw=0)
    for i, (x, y) in enumerate([(-130, -112), (-154, -196), (-96, -272), (0, -286), (68, -212), (62, -124)]): s.flat(ell(x, y, 15, 9, i * 60 + 30), "#a87a50", .8); s.flat(ell(x - 2, y - 3, 8, 4, i * 60 + 30), "#d8b080", .7)
    mo = blob((-196, -226), (-168, -300), (-96, -348), (-10, -350), (62, -318), (96, -262), (78, -248), (66, -272, 1), (44, -258), (34, -284, 1), (4, -262), (-14, -296, 1), (-48, -276), (-66, -302, 1), (-100, -262), (-120, -284, 1), (-146, -222), (-160, -250, 1), (-178, -206))
    s.solid(mo, "#6f9a34", facet=24, fmix=.8, grad=("#48702a", -300, -220), shadow=.5)
    for x, y, h, w in [(-74, -340, 46, 46), (-28, -346, 66, 58), (22, -334, 38, 40)]:   # bracket mushrooms
        s.solid(tube([(x, y + 6), (x + 2, y - h + 10)], [13, 10]), "#e8dcb4", lw=3); s.solid(blob((x - w / 2, y - h + 14, 1), (x - w * .36, y - h - 8), (x + 2, y - h - 17), (x + w * .4, y - h - 6), (x + w / 2 + 2, y - h + 14, 1), (x, y - h + 20)), "#e8783a", facet=20, fmix=.5, lw=3.6, grad=("#b04a2a", y - h, y - h + 18)); s.flat(ell(x - 7, y - h - 1, 5, 4), "#ffe2b0"); s.flat(ell(x + 10, y - h + 4, 4, 3), "#ffe2b0")
    return dict(parts=[("e2", e2, (188, -186)), ("body", b, (0, -6)), ("e1", e1, (150, -190)), ("shell", s, (-50, -70))], lid=None)

def puffs(l, cs, col, lw=None, line=None, **k):
    """a cloud: round puffs inside one contour, drawn in order"""
    l.contour(mask(many(*[ell(*c) for c in cs])), lw, line)
    for c in cs: l.solid(ell(*c), col, lw=0, facet=k.get("facet", 0), fmix=.5, shadow=k.get("shadow", .28), grad=k.get("grad"), edge=.5, R=k.get("R", c[2] * .9))
def bolt(x0, y0, x1, y1, w, n=3, amp=.32, seed=1):
    """a lightning zigzag as one closed shape that narrows to its tip"""
    dx, dy = x1 - x0, y1 - y0; d = math.hypot(dx, dy); ux, uy = dx / d, dy / d; a, b = [], []
    for i in range(n * 2):
        t = i / (n * 2 - 1); s = (1 if i % 2 else -1) * d * amp / n * (1 if 0 < i < n * 2 - 1 else .2); ww = w * (1 - t) * .5; tt = t + (.09 if i % 2 else -.05) * (0 < i < n * 2 - 1); cx, cy = x0 + dx * tt - uy * s, y0 + dy * tt + ux * s; a.append((cx - uy * ww, cy + ux * ww)); b.append((cx + uy * ww, cy - ux * ww))
    return a + b[::-1]

def phosphoculus():
    """a night moth with two staring eye spots on its wings"""
    LN = "#1d1626"
    def upper(s):
        l = Layer(5 if s > 0 else 9, LN); f = lambda sh: move(sh, sx=s); W1 = f(blob((14, -232), (60, -300), (138, -372), (214, -392, 1), (226, -330), (212, -270), (224, -236, 1), (176, -196), (100, -170), (26, -188)))
        l.solid(W1, "#7a5a94", facet=48, fmix=.6, R=16, grad=("#4b3a70", -230, -340), edge=.45); k = mask(W1)
        l.flat(f(blob((180, -420), (240, -400), (246, -220), (170, -170), (150, -180), (196, -236), (190, -300), (204, -352))), "#2f2450", .85, inside=k)
        for x, y in [(206, -352), (207, -322), (202, -292), (200, -262), (190, -236), (168, -212)]: l.flat(f(ell(x, y, 6.5)), "#ffd2ee", inside=k)
        for a, b in [((30, -224), (120, -350)), ((30, -214), (190, -330)), ((30, -204), (180, -222)), ((30, -198), (110, -184))]: l.flat(f(tube([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 7), b], [6, 4, 2])), "#a888c4", .75, inside=k)
        cx, cy = 122, -266
        for r, c in [(50, "#241a38"), (44, "#ff8ac8"), (36, "#3a2452"), (31, "#b6f03c")]: l.solid(f(ell(cx, cy, r, r * .94)), c, lw=0, shadow=0, R=8, grain=.8)
        l.flat(f(ell(cx, cy, 20)), "#e9ff9a", .7, blur=5); l.flat(f(ell(cx, cy, 9, 22)), "#160f22"); l.flat(ell(s * cx - 11, cy - 13, 7, 6), "#ffffff", .95); return l
    def lower(s):
        l = Layer(6 if s > 0 else 8, LN); f = lambda sh: move(sh, sx=s); W1 = f(blob((14, -196), (90, -200), (156, -164), (164, -112), (128, -80), (122, -30, 1), (92, -62), (48, -92), (16, -140)))
        l.solid(W1, "#4f8a78", facet=40, fmix=.6, R=13, grad=("#2c5a60", -160, -70), edge=.45); k = mask(W1)
        for r, c in [(23, "#20324a"), (18, "#d8ff6a"), (9, "#20324a")]: l.solid(f(ell(108, -130, r, r * .95)), c, lw=0, shadow=0, R=6)
        for a, b in [((26, -176), (80, -150)), ((26, -164), (90, -84))]: l.flat(f(tube([a, b], [5, 2])), "#9fd0b4", .7, inside=k)
        return l
    b = Layer(21, LN)
    b.solid(blob((-34, -176), (34, -176), (40, -120), (28, -66), (6, -34), (-6, -34), (-28, -66), (-40, -120)), "#e0b878", facet=24, fmix=.5, grad=("#9a6a48", -110, -40))
    for y, w in [(-142, 38), (-118, 39), (-94, 35), (-70, 26)]: b.flat(tube([(-w, y - 6), (0, y + 5), (w, y - 6)], [6, 11, 6]), "#5a3a4a", .85)
    col = []; n = 15
    for i in range(n * 2): a = -math.pi / 2 + i * math.pi / n; r = 1 if i % 2 else .78; col.append((math.cos(a) * 66 * r, -198 + math.sin(a) * 50 * r, 1))
    b.solid(blob(*col), "#fbeed2", facet=17, fmix=.7, grad=("#d8a888", -196, -150))
    h = Layer(31, LN)
    for s in (-1, 1):
        st = spline([(s * 16, -276), (s * 40, -320), (s * 78, -340), (s * 112, -330)], n=8)
        for i, (x, y) in enumerate(st[4:]): q = 15 * math.sin(math.pi * (i + 2) / 24) + 5; h.solid(tube([(x - s * 2, y - q), (x, y), (x - s * 5, y + q)], [3.5, 4.5, 3]), "#ffc27a", lw=2.2, shadow=0, R=3)
        h.solid(tube(st, [9, 7, 4]), "#c8814a", lw=2.6, shadow=0)
    h.solid(blob((-54, -238), (-46, -276), (-18, -292), (18, -292), (46, -276), (54, -238), (34, -208), (0, -200), (-34, -208)), "#f0d8b0", facet=22, fmix=.5, grad=("#c89a78", -240, -205))
    for x in (-24, 30): h.solid(ell(x, -246, 20, 23), "#2a1840", lw=3, shadow=.2, gloss=.5, grain=.4); h.flat(ell(x + 1, -238, 13, 11), "#8ae03a", .55, blur=4); h.flat(ell(x - 6, -254, 6.5, 7.5), "#ffffff"); h.flat(ell(x + 7, -238, 3.5), "#ffffff", .8)
    h.flat(tube([(-3, -218), (3, -214), (10, -218)], [2.5, 4, 2.5]), "#4a2430")
    return dict(parts=[("w3", lower(-1), (-14, -170)), ("w4", lower(1), (14, -170)), ("w1", upper(-1), (-16, -212)), ("w2", upper(1), (16, -212)), ("body", b, (0, -190)), ("head", h, (0, -214))],
                lid=lids(Layer(), [(-24, -246, 21), (30, -246, 21)], "#e4c49c", "#3a2430"))

# ---------------------------------------------------------------- Magnetic Highlands
def galehound():
    """a lean wind wolf: storm-blue fur, white chest, a mane and a tail that blow like clouds"""
    LN = "#18222f"; FUR, DK, WH, CY = "#7f9cba", "#4b6484", "#eaf3f8", "#8af0ff"
    def paw(l, x, c): l.solid(blob((x - 22, -4), (x - 18, -24), (x + 6, -28), (x + 28, -14), (x + 30, -2), (x, 0)), c, lw=3.6); [l.flat(tube([(x + q, -14), (x + q + 4, -3)], [2, 3]), LN, .8) for q in (6, 17)]
    def hind(dx, c, c2): l = Layer(3, LN); l.solid(tube([(-112 + dx, -96), (-140 + dx, -66), (-122 + dx, -18)], [42, 27, 25]), c, facet=24, fmix=.5); paw(l, -118 + dx, c2); l.solid(blob((-168 + dx, -196), (-120 + dx, -230), (-72 + dx, -196), (-66 + dx, -136), (-92 + dx, -84), (-132 + dx, -76), (-146 + dx, -118)), c, facet=38, fmix=.65, grad=(c2, -120, -76)); return l
    def fore(dx, c, c2): l = Layer(7, LN); l.solid(tube([(88 + dx, -186), (96 + dx, -122), (84 + dx, -72), (88 + dx, -18)], [66, 45, 28, 26]), c, facet=30, fmix=.6, grad=(c2, -100, -50)); paw(l, 90 + dx, c2); return l
    l1, l2, l3, l4 = hind(0, FUR, WH), hind(56, DK, "#a9bccd"), fore(52, DK, "#a9bccd"), fore(-6, FUR, WH)
    for l, x, y, s in [(l1, -116, -158, 1), (l4, 90, -170, .8)]:
        l.seam([(x + math.cos(a) * r * s, y + math.sin(a) * r * s) for a, r in [(i * .55 + 2.6, 4 + i * 2.7) for i in range(11)]], [3, 7, 5], CY, rw=1.8)
    b = Layer(11, LN); b.solid(blob((-164, -196), (-140, -246), (-60, -246), (40, -278), (120, -268), (148, -200), (112, -136), (30, -148), (-50, -174), (-120, -158)), FUR, facet=46, fmix=.75, grad=(DK, -200, -262))
    b.solid(blob((150, -230), (146, -170), (112, -134), (40, -146), (-30, -168), (6, -176, 1), (24, -164), (50, -178, 1), (66, -162), (92, -182, 1), (104, -168), (118, -216, 1)), WH, facet=22, fmix=.6, lw=0, shadow=0, inside=mask(blob((-164, -196), (-140, -246), (-60, -246), (40, -278), (120, -268), (148, -200), (112, -136), (30, -148), (-50, -174), (-120, -158))))
    t = Layer(17, LN); t.solid(blob((-124, -230), (-150, -196), (-206, -188), (-262, -214), (-300, -266, 1), (-268, -262), (-306, -330, 1), (-262, -306), (-272, -392, 1), (-226, -338), (-196, -396, 1), (-180, -320), (-170, -270)), FUR, facet=34, fmix=.65, grad=(WH, -260, -360))
    for p in ([(-150, -216), (-204, -226), (-256, -292)], [(-150, -228), (-206, -262), (-240, -350)], [(-146, -240), (-180, -280), (-196, -354)]): t.flat(tube(p, [8, 7, 2]), DK, .7)
    m = Layer(23, LN); m.solid(blob((176, -352), (128, -384), (70, -376), (4, -398, 1), (40, -358), (-44, -356, 1), (12, -326), (-66, -306, 1), (4, -290), (-40, -252, 1), (24, -254), (20, -208, 1), (62, -228), (84, -170, 1), (104, -212), (138, -160, 1), (150, -210), (186, -196, 1), (182, -250)), WH, facet=30, fmix=.7, grad=("#9db7d0", -270, -190))
    for p in ([(130, -350), (70, -352), (24, -374)], [(120, -318), (50, -326), (-20, -346)], [(116, -286), (40, -298), (-36, -300)], [(118, -262), (60, -262), (0, -262)], [(130, -244), (90, -220), (86, -190)]): m.flat(tube(p, [8, 7, 2]), "#7f9cba", .75)
    h = Layer(29, LN)
    h.solid(blob((176, -352), (196, -428, 1), (224, -350)), DK, facet=22, lw=4)
    h.solid(blob((122, -300), (132, -346), (172, -366), (212, -350), (232, -322), (276, -306), (290, -290), (280, -266), (232, -250), (196, -232), (150, -244)), FUR, facet=30, fmix=.75, grad=(DK, -322, -362))
    h.solid(blob((130, -300, 1), (160, -300), (182, -282), (222, -288), (284, -284), (278, -264), (232, -248), (212, -214, 1), (190, -236), (170, -206, 1), (156, -238), (126, -228, 1), (134, -262)), WH, facet=22, fmix=.6, lw=0, shadow=0)
    h.solid(blob((116, -326), (126, -424, 1), (170, -396), (184, -352), (150, -334)), FUR, facet=26, lw=4); h.solid(blob((134, -342), (138, -396, 1), (160, -378), (168, -350)), "#d6a0b4", lw=0, shadow=0, R=6)
    h.solid(blob((272, -312), (292, -306), (294, -290), (278, -288)), "#1c2430", lw=2, gloss=.6, shadow=0); h.flat(tube([(282, -270), (246, -266), (214, -272)], [3, 5, 3]), LN); h.solid(blob((250, -267, 1), (262, -267, 1), (257, -248, 1)), "#fffaf0", lw=2.2, shadow=0)
    h.flat(blob((188, -318, 1), (214, -324), (226, -306, 1), (208, -300)), LN); h.flat(blob((193, -316, 1), (213, -319), (221, -306, 1), (208, -303)), CY); h.flat(ell(211, -311, 3.4, 6), "#10202c"); h.flat(tube([(182, -330), (206, -332), (226, -318)], [4, 7, 3]), DK)
    h.seam([(150, -314), (164, -298), (156, -280)], [2, 6, 2], CY, rw=1.6); 
    d = Layer(1); d.solid(blob((186, -322), (214, -328), (230, -306), (208, -298)), FUR, lw=0, shadow=0, R=6); d.flat(tube([(190, -311), (208, -304), (224, -308)], [3, 5, 3]), LN, inside=False)
    return dict(parts=[("tail", t, (-138, -216)), ("l2", l2, (-64, -180)), ("l3", l3, (140, -180)), ("body", b, (0, 0)), ("l1", l1, (-116, -180)), ("l4", l4, (84, -190)), ("mane", m, (110, -270)), ("head", h, (140, -290))], lid=d)

def lodeback():
    """an iron bull with a horseshoe magnet for horns"""
    LN = "#1a1620"; IR, DK, RED = "#7d8799", "#474d60", "#d8392e"
    def leg(x, c, c2, w=58): l = Layer(int(x) % 90 + 3, LN); l.solid(tube([(x, -130), (x + 4, -74), (x, -34)], [w + 14, w, w - 10]), c, facet=30, fmix=.8); l.solid(blob((x - 31, -2), (x - 26, -36), (x + 24, -36), (x + 33, -2), (x, 2)), c2, facet=20, R=12); l.flat(tube([(x + 6, -26), (x + 9, -2)], [3, 4]), LN, .9); l.solid(blob((x - 31, -58), (x + 31, -58), (x + 33, -40), (x - 33, -40)), "#b98a3e", R=6, lw=3); return l
    l1, l2, l3, l4 = leg(-134, DK, "#2e3040"), leg(-70, "#343a4c", "#22242f", 50), leg(116, "#343a4c", "#22242f", 50), leg(48, DK, "#2e3040")
    t = Layer(9, LN); t.solid(tube([(-176, -212), (-226, -206), (-240, -150)], [20, 13, 11]), DK); t.solid(ell(-240, -132, 27, 27), IR, facet=17, fmix=.95)
    for a in range(6): t.solid(blob((-240 + math.cos(a) * 24 - math.sin(a) * 8, -132 + math.sin(a) * 24 + math.cos(a) * 8, 1), (-240 + math.cos(a) * 42, -132 + math.sin(a) * 42, 1), (-240 + math.cos(a) * 24 + math.sin(a) * 8, -132 + math.sin(a) * 24 - math.cos(a) * 8, 1)), "#c9d0dc", lw=2.6, shadow=0, R=4)
    b = Layer(13, LN); b.solid(blob((-196, -150), (-192, -214), (-130, -254), (-20, -276), (70, -298), (136, -262), (156, -190), (120, -116), (40, -84), (-70, -80), (-160, -96)), DK, facet=54, fmix=.8)
    for i, (x, y, r, w, h) in enumerate([(-150, -206, -26, 74, 96), (-88, -236, -13, 82, 118), (-18, -252, -7, 86, 132), (58, -262, 4, 92, 142)]):   # overlapping iron plates
        b.solid(move(blob((-w / 2, -h * .34, 1), (0, -h * .46), (w / 2, -h * .34, 1), (w / 2 - 2, h * .32), (w * .1, h * .52, 1), (-w / 2 + 4, h * .36)), x, y, rot=r), IR, facet=40, fmix=.85, R=11, shadow=.55, grad=("#5c6480", y, y + 70))
        for q in (-.3, .3): b.solid(ell(x + w * q, y - h * .27 + q * r, 6.5), "#d9b25a", lw=2, shadow=.2)
    b.seam([(-176, -138), (-120, -122), (-92, -146), (-40, -112), (0, -142), (44, -108), (90, -134)], [4, 11, 11, 4], "#b06aff", rw=2.6)
    h = Layer(29, LN); U = [(118, -396), (118, -330), (134, -286), (178, -266), (222, -286), (238, -330), (238, -396)]
    h.solid(tube(U, [44] * 5, cap=False), RED, facet=34, fmix=.6, gloss=.3, grad=("#96231f", -300, -262)); 
    for x in (118, 238): h.solid(blob((x - 23, -396, 1), (x + 23, -396, 1), (x + 23, -350, 1), (x - 23, -350, 1)), "#dde3ec", R=8, facet=26, fmix=.5, gloss=.35)
    h.solid(blob((96, -250), (136, -290), (200, -284), (238, -246), (246, -196), (228, -150), (184, -128), (136, -146), (106, -190)), DK, facet=34, fmix=.85)
    h.solid(blob((128, -296, 1), (178, -306), (226, -290, 1), (222, -246), (206, -206), (180, -190, 1), (152, -210), (134, -250)), IR, facet=26, fmix=.85, R=9)
    h.solid(blob((158, -186), (200, -194), (240, -180), (248, -148), (226, -120), (184, -116), (156, -138)), "#a5907f", facet=24, fmix=.6)
    for x, y in [(188, -160), (226, -162)]: h.flat(ell(x, y, 7, 9, 20), "#2a1c20")
    h.flat(tube([(180, -132), (206, -128), (230, -134)], [2, 5, 2]), "#2a1c20"); r = ell(208, -140, 17, 20, 0, -20, 200); h.solid(tube(r[::8], [6.5] * 4), "#e2b34a", lw=2.4, R=4, shadow=.3)
    h.solid(blob((104, -262, 1), (56, -286), (44, -256, 1), (72, -238), (110, -232, 1)), DK, facet=20, lw=4)
    for x, y in [(152, -228), (214, -230)]: h.flat(blob((x - 17, y - 9, 1), (x + 15, y - 1 if x < 180 else y - 11, 1), (x + 10, y + 11), (x - 10, y + 9)), "#140f1a"); h.flat(ell(x, y + 1, 9, 7), "#ffd24a"); h.flat(ell(x + 1, y, 4), "#fffbe0")
    h.seam([(180, -298), (176, -272), (184, -250)], [3, 8, 2], "#b06aff", rw=2)
    d = Layer(1)
    for x, y in [(152, -228), (214, -230)]: d.solid(blob((x - 18, y - 11), (x + 17, y - 11), (x + 13, y + 12), (x - 12, y + 12)), DK, lw=0, shadow=0, R=6); d.flat(tube([(x - 15, y + 1), (x, y + 6), (x + 14, y + 1)], [3, 5, 3]), LN, inside=False)
    def scrap(sd, x, y, r): l = Layer(sd, LN); rg = np.random.default_rng(sd); l.solid([(x + math.cos(a) * r * k, y + math.sin(a) * r * k) for a, k in zip(np.arange(6) * 1.047, rg.uniform(.75, 1.15, 6))], "#8d95a6", facet=r * .9, fmix=1, lw=3); return l
    return dict(parts=[("tail", t, (-176, -210)), ("l2", l2, (-70, -130)), ("l3", l3, (116, -130)), ("body", b, (0, -100)), ("l1", l1, (-134, -130)), ("l4", l4, (48, -130)), ("head", h, (110, -210)), ("s0", scrap(3, 178, -384, 17), (178, -384)), ("s1", scrap(8, 82, -424, 12), (82, -424)), ("s2", scrap(12, 270, -428, 13), (270, -428))], lid=d)

def stormwraith():
    """a storm spirit: thundercloud head and fists on a whirlwind, lightning for horns"""
    LN = "#161827"; CL, DK, YE = "#69739a", "#3a4066", "#ffd83c"
    t = Layer(3, LN); W1 = blob((-104, -196), (0, -214), (104, -196), (88, -140), (60, -96), (66, -78), (34, -48), (38, -32), (6, 0, 1), (-4, -26), (-30, -44), (-28, -62), (-62, -88), (-64, -108), (-92, -140))
    t.solid(W1, "#8fa4c4", facet=0, grad=("#56648e", -150, -20)); k = mask(W1)
    for i, (y, w) in enumerate([(-166, 100), (-134, 84), (-100, 62), (-70, 46), (-42, 30)]): t.flat(tube([(-w - 8, y - 12), (-w * .3, y + 11), (w * .5, y + 6), (w + 8, y - 14)], [5, 13, 9, 3]), "#dbe8f4", .85, inside=k); t.flat(tube([(-w, y + 6), (0, y + 24), (w, y + 2)], [2, 8, 2]), DK, .7, inside=k)
    b = Layer(11, LN); puffs(b, [(-74, -230, 52, 44), (74, -232, 52, 44), (-44, -186, 46, 36), (46, -186, 46, 36), (0, -178, 46, 34), (0, -232, 70, 56)], CL, grad=(DK, -220, -160), facet=40)
    b.seam(bolt(10, -256, -8, -166, 34, 2, .5), 0, YE, "#fffbd0", poly=True, rw=3)
    def horn(s): return move(blob((58, -372, 1), (84, -420, 1), (74, -424, 1), (128, -478, 1), (106, -428, 1), (120, -424, 1), (88, -360, 1)), sx=s)
    h = Layer(21, LN); h.solid(many(horn(1), horn(-1)), YE, facet=22, fmix=.4, R=8, gloss=.2, grad=("#ff9a2a", -400, -355))
    puffs(h, [(-70, -350, 44, 40), (72, -352, 44, 40), (-36, -384, 46, 40), (32, -390, 50, 42), (-58, -308, 42, 36), (62, -308, 42, 36), (0, -334, 78, 62)], CL, grad=("#4c5580", -330, -280), facet=40)
    h.flat(ell(6, -322, 72, 40), "#1c1d38", .55, blur=12)
    for x, s in [(-24, 1), (40, -1)]: e = blob((x - 23 * s, -350, 1), (x + 17 * s, -331, 1), (x + 8 * s, -315), (x - 14 * s, -319)); h.seam(e, 0, YE, "#fffde6", poly=True, rw=3)
    h.seam([(-26, -292, 1), (-12, -300, 1), (0, -290, 1), (10, -301, 1), (22, -290, 1), (34, -300, 1), (46, -291, 1), (34, -284, 1), (22, -278, 1), (10, -288, 1), (0, -277, 1), (-12, -286, 1)], 0, YE, "#fff6b0", poly=True, rw=3) if False else h.seam([(p[0], p[1]) for p in [(-28, -296), (-12, -290), (-2, -298), (10, -288), (22, -298), (32, -289), (46, -297), (34, -277), (22, -284), (10, -273), (-2, -284), (-14, -276)]], 0, YE, "#fffbd0", poly=True, rw=3)
    d = Layer(1); 
    for x in (-24, 40): d.solid(ell(x, -331, 27, 22), "#454c78", lw=0, shadow=0, R=8); d.flat(tube([(x - 20, -332), (x, -324), (x + 20, -332)], [4, 7, 4]), "#ffd83c", .8, inside=False)
    def fist(s): 
        l = Layer(33 + s, LN); x = s * 160; l.solid(tube([(s * 116, -226), (s * 140, -200)], [34, 40]), "#8fa4c4"); l.solid(move(blob((-26, -10, 1), (26, -10, 1), (28, 10, 1), (-28, 10, 1)), s * 138, -196, rot=-s * 42), "#e8b440", R=6, facet=14, gloss=.3)
        puffs(l, [(x - 24, -168, 24, 24), (x + 24, -166, 24, 24), (x, -184, 30, 24), (x - 14, -146, 21, 18), (x + 14, -146, 21, 18), (x, -160, 27, 24)], CL, grad=(DK, -165, -130)); return l
    return dict(parts=[("tail", t, (0, -200)), ("a1", fist(-1), (-104, -230)), ("body", b, (0, -200)), ("head", h, (0, -290)), ("a2", fist(1), (104, -230))], lid=d)

KINDS = dict(mirelite=mirelite, bogback=bogback, phosphoculus=phosphoculus, galehound=galehound, lodeback=lodeback, stormwraith=stormwraith)

if __name__ == "__main__":
    out = []
    for k in [a for a in sys.argv[1:] if a in KINDS] or KINDS:
        m = KINDS[k](); order = [p[0] for p in m["parts"]]; parts = {p[0]: p[1].image() for p in m["parts"]}; piv = {p[0]: p[2] for p in m["parts"]}
        if m.get("lid"): parts["lid"] = m["lid"].image()
        sheet, T, full = pack(parts, piv, order, Q); b = bounds(full); pic = full.crop(b); pic.thumbnail((240, 240), Image.LANCZOS)
        sheet.save(ROOT / f"modular/monsters/parts/{k}.webp", quality=90, method=6); pic.save(ROOT / f"images/monsters/{k}.png", optimize=True)
        h = round(-(b[1] / SS + Y0)); out.append(f"    {k}:{{q:{Q},h:{h},p:{{{','.join(f'{n}:{v}'.replace(' ', '') for n, v in T.items())}}}}}"); print(k, sheet.size, pic.size, file=sys.stderr)
        if "--full" in sys.argv: full.crop(b).save(pathlib.Path(sys.argv[-1]) / f"{k}.png")
    print(",\n".join(out))
