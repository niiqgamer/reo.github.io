"""Paint kit for monsters that are drawn by code (paint-monsters.py). Needs Pillow, numpy and scipy.

Every shape is filled like the hand-made paintings: the outline is blown up to a soft volume, cut into flat stone-like facets, lit from
the top left, and gets paint grain, pale chipped edges and a dark contour. Coordinates are source px, origin at the standing point, y down."""
import math, zlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree

SS = 1.5                      # canvas px per source px
X0, Y0, CW, CH = -400, -640, 800, 720   # the canvas in source px
W, H = int(CW * SS), int(CH * SS)
L = np.array([-.52, -.66, .55]); L = L / np.linalg.norm(L)

def hx(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) / 255 if isinstance(c, str) else np.asarray(c, float)
def mix(a, b, t): return hx(a) * (1 - t) + hx(b) * t
def ramp3(c):   # one colour -> shadow, base, light
    if isinstance(c, (tuple, list)) and len(c) == 3 and isinstance(c[0], str): return [hx(x) for x in c]
    c = hx(c); return [np.clip(mix(c * .38, [.10, .07, .20], .22), 0, 1), c, np.clip(mix(c * 1.12, [1, .98, .90], .42), 0, 1)]

# ---------- noise ----------
def _noise(sig, seed):
    n = nd.gaussian_filter(np.random.default_rng(seed).standard_normal((H, W)), sig, mode="wrap"); return n / n.std()
_N = {}
def noise(sig, seed=0):
    k = (sig, seed % 5)
    if k not in _N: _N[k] = _noise(sig, seed % 5 + int(sig * 10))
    return _N[k]

# ---------- shapes: lists of points ----------
def spline(pts, closed=False, n=14):
    """Catmull-Rom through the points; a point with a third value is a sharp corner"""
    P = [np.array(p[:2], float) for p in pts]; S = [len(p) > 2 for p in pts]; m = len(P); out = []
    for i in range(m if closed else m - 1):
        a, b = P[i], P[(i + 1) % m]
        p = P[i - 1] if closed or i else a; q = P[(i + 2) % m] if closed or i + 2 < m else b
        ta = (b - a) * .5 if S[i] else (b - p) * .5; tb = (b - a) * .5 if S[(i + 1) % m] else (q - a) * .5
        for k in range(n):
            t = k / n; out.append((2 * t**3 - 3 * t**2 + 1) * a + (t**3 - 2 * t**2 + t) * ta + (3 * t**2 - 2 * t**3) * b + (t**3 - t**2) * tb)
    if not closed: out.append(P[-1])
    return [tuple(p) for p in out]
def blob(*pts): return spline(pts, True)
def ell(cx, cy, rx, ry=None, rot=0, a0=0, a1=360):
    ry = rx if ry is None else ry; r = math.radians(rot); c, s = math.cos(r), math.sin(r); o = []
    for i in range(73):
        a = math.radians(a0 + (a1 - a0) * i / 72); x, y = math.cos(a) * rx, math.sin(a) * ry; o.append((cx + x * c - y * s, cy + x * s + y * c))
    return o
def tube(pts, ws, n=12, cap=True):
    """a limb along a spline; ws: widths along it"""
    c = spline(pts, n=n); m = len(c); l, r = [], []
    for i, p in enumerate(c):
        a, b = c[max(0, i - 1)], c[min(m - 1, i + 1)]; d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = -(b[1] - a[1]) / d, (b[0] - a[0]) / d
        w = float(np.interp(i / (m - 1), np.linspace(0, 1, len(ws)), ws)) / 2; l.append((p[0] + nx * w, p[1] + ny * w)); r.append((p[0] - nx * w, p[1] - ny * w))
    out = [l + r[::-1]]
    if cap: out += [ell(*c[0], ws[0] / 2), ell(*c[-1], ws[-1] / 2)]
    return Multi(out)
class Multi(list): pass
def many(*s):
    o = []
    for x in s: o += x if isinstance(x, Multi) else [x]
    return Multi(o)
def move(s, dx=0, dy=0, sx=1, sy=1, rot=0, o=(0, 0)):
    r = math.radians(rot); c, q = math.cos(r), math.sin(r)
    f = lambda p: (o[0] + ((p[0] - o[0]) * sx) * c - ((p[1] - o[1]) * sy) * q + dx, o[1] + ((p[0] - o[0]) * sx) * q + ((p[1] - o[1]) * sy) * c + dy)
    return Multi([[f(p) for p in x] for x in s]) if isinstance(s, Multi) else [f(p) for p in s]
def mask(s):
    im = Image.new("L", (W * 2, H * 2)); d = ImageDraw.Draw(im)
    for p in (s if isinstance(s, Multi) else [s]):
        q = [((x - X0) * SS * 2, (y - Y0) * SS * 2) for x, y in p]
        if len(q) > 2: d.polygon(q, fill=255)
    return np.asarray(im.resize((W, H), Image.BOX), np.float32) / 255
def smooth(t, a, b): t = np.clip((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Layer:
    """one part of a monster"""
    def __init__(s, seed=1, line="#1c1620", lw=4.2): s.rgb = np.zeros((H, W, 3), np.float32); s.a = np.zeros((H, W), np.float32); s.seed = seed; s.line = line; s.lw = lw
    def _next(s): s.seed += 7; return s.seed
    def over(s, col, a):
        a = a[..., None]; A = s.a[..., None]; o = a + A * (1 - a); s.rgb = np.where(o > 1e-5, (col * a + s.rgb * A * (1 - a)) / np.maximum(o, 1e-5), 0).astype(np.float32); s.a = o[..., 0].astype(np.float32)
    def contour(s, m, w=None, col=None):
        w = (s.lw if w is None else w) * SS
        if w <= 0: return
        d = nd.distance_transform_edt(m < .5); s.over(hx(col or s.line), np.clip(w + .5 - d + noise(5, 2) * .35, 0, 1))
    def shade(s, m, amt=.5, dx=5, dy=9, blur=6, clip=None):
        """contact shadow of the shape m on what is already painted"""
        k = nd.gaussian_filter(nd.shift(m, (dy * SS, dx * SS), order=0), blur * SS) * amt; s.rgb *= (1 - np.clip(k, 0, 1))[..., None] * np.array([1, 1, 1.0]) + 0
    def solid(s, shape, col, R=None, facet=0, fmix=.9, grain=1, lw=None, line=None, grad=None, shadow=.45, gloss=0, edge=.6, dim=1, amb=.0, inside=None, tex=1):
        """R: bevel (None = fully round); facet: size of the flat faces; grad: (colour, y from, y to) blended in; inside: keep to this mask"""
        sd = s._next(); m = mask(shape) if not isinstance(shape, np.ndarray) else shape
        if inside is not None: m = m * inside
        if shadow and s.a.max() > 0: s.shade(m, shadow)
        s.contour(m, lw, line)
        ys, xs = np.nonzero(m > .01)
        if not len(ys): return m
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; sl = (slice(max(0, y0 - 2), y1 + 2), slice(max(0, x0 - 2), x1 + 2)); mm = m[sl]
        d = nd.distance_transform_edt(np.pad(mm > .5, 1))[1:-1, 1:-1]; r = max(3, (d.max() if R is None else min(R * SS, d.max()))); t = np.clip(d / r, 0, 1)
        h = r * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)); h = nd.gaussian_filter(h, max(1.2, r * .09)); h = h * .9 + noise(9 * SS, sd)[sl] * .5 * tex
        gy, gx = np.gradient(h); n = np.stack([-gx, -gy, np.full_like(gx, .75)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); e = 0
        if facet:
            f = facet * SS; rg = np.random.default_rng(sd); yy, xx = np.mgrid[0:mm.shape[0], 0:mm.shape[1]].astype(float)
            gyy, gxx = np.mgrid[-1:mm.shape[0] / f + 1, -1:mm.shape[1] / f + 1]; P = np.stack([gxx.ravel(), gyy.ravel()], -1) + rg.uniform(-.42, .42, (gxx.size, 2)); P *= f
            q = np.stack([xx + noise(4 * SS, sd)[sl] * .8, yy + noise(4 * SS, sd + 1)[sl] * .8], -1).reshape(-1, 2); dd, ii = cKDTree(P).query(q, k=2); i0 = ii[:, 0]; w = (mm > .5).ravel().astype(float) + 1e-6
            c = np.stack([np.bincount(i0, w * n[..., k].ravel(), len(P)) for k in range(3)], -1) / np.bincount(i0, w, len(P))[:, None].clip(1e-9); c += rg.normal(0, .085, c.shape); c /= np.linalg.norm(c, axis=-1, keepdims=True).clip(1e-6)
            nf = c[i0].reshape(n.shape); n = n * (1 - fmix) + nf * fmix; n /= np.linalg.norm(n, axis=-1, keepdims=True)
            a, b = P[ii[:, 0]], P[ii[:, 1]]; bd = ((dd[:, 1] ** 2 - dd[:, 0] ** 2) / (2 * np.linalg.norm(a - b, axis=1).clip(1e-6))).reshape(mm.shape)   # distance to the border of the face
            tone = (c @ L); lit = (tone[ii[:, 0]] + tone[ii[:, 1]]).reshape(mm.shape) * .5
            e = np.clip(1.5 * SS - bd, 0, 1) * np.clip(.55 + noise(3 * SS, sd + 2)[sl] * .55, 0, 1) * np.clip(lit + .25, 0, 1) * edge
        lam = n @ L; v = np.clip(.10 + amb + .80 * np.clip(lam * .86 + .22, 0, 1.1), 0, 1) * dim
        c0, c1, c2 = ramp3(col); v = v[..., None]; C = np.where(v < .55, c0 + (c1 - c0) * (v / .55), c1 + (c2 - c1) * np.clip((v - .55) / .45, 0, 1))
        if grad is not None:
            g0, g1, g2 = ramp3(grad[0]); G = np.where(v < .55, g0 + (g1 - g0) * (v / .55), g1 + (g2 - g1) * np.clip((v - .55) / .45, 0, 1)); yy = (np.arange(H)[sl[0]] / SS + Y0)[:, None] + noise(10 * SS, sd)[sl] * 7
            C = C + (G - C) * smooth(yy, grad[1], grad[2])[..., None] if grad[1] < grad[2] else C + (G - C) * (1 - smooth(yy, grad[2], grad[1]))[..., None]
        if facet: C = C + (np.clip(c2 * 1.05 + .06, 0, 1) - C) * e[..., None] * .75
        gr = noise(.8, sd)[sl] * .020 + noise(2.2 * SS, sd + 1)[sl] * .026 + noise(9 * SS, sd + 2)[sl] * .030; C = C * (1 + gr * grain * 1.5)[..., None]
        fl = np.clip(noise(1.6, sd + 3)[sl] - 1.7, 0, 1) * .16 * grain; C = C + (c2 - C) * fl[..., None]                       # light flecks
        C = C * (1 - .30 * np.clip(1 - d / (5 * SS), 0, 1) * np.clip(.35 - lam * .8, 0, 1))[..., None]                         # darker inner rim on the shadow side
        C = C + (c2 - C) * (np.clip(1 - np.abs(d - 3 * SS) / (1.6 * SS), 0, 1) * np.clip(-gy * .9 - gx * .5, 0, 1) * .35 * edge)[..., None]     # lit rim
        if gloss: C = C + (1 - C) * (np.clip(lam, 0, 1) ** 14 * gloss)[..., None]
        F = np.zeros((H, W, 3), np.float32); F[sl] = np.clip(C, 0, 1); s.over(F, m); return m
    def faces(s, fs, col, lw=None, line=None, edge=.8, shadow=.45, grain=1, ew=1.6):
        """a cut stone: fs = [(polygon, tone 0..1)]"""
        sd = s._next(); m = mask(Multi([f[0] for f in fs])); m = np.clip(nd.maximum_filter(m, 3) if len(fs) > 1 else m, 0, 1)
        if shadow and s.a.max() > 0: s.shade(m, shadow)
        s.contour(m, lw, line); c0, c1, c2 = ramp3(col); C = np.zeros((H, W, 3), np.float32); A = np.zeros((H, W), np.float32); E = np.zeros((H, W), np.float32); yy, xx = np.mgrid[0:H, 0:W]
        for p, t in fs:
            q = mask(p); ys, xs = np.nonzero(q > .3)
            if not len(ys): continue
            v = t + .10 * (1 - 2 * (yy - ys.min()) / max(1, np.ptp(ys))) + noise(7 * SS, sd)*.035; v = np.clip(v, 0, 1)[..., None]
            k = np.where(v < .55, c0 + (c1 - c0) * (v / .55), c1 + (c2 - c1) * (v - .55) / .45); q3 = np.clip(nd.maximum_filter(q, 3), 0, 1)[..., None]; C = C * (1 - q3) + k * q3
            im = Image.new("L", (W, H)); ImageDraw.Draw(im).line([((x - X0) * SS, (y - Y0) * SS) for x, y in p + [p[0]]], fill=255, width=max(1, round(ew * SS))); E = np.maximum(E, np.asarray(im, np.float32) / 255 * min(1, t + .25))
        E = nd.gaussian_filter(E, .6) * np.clip(.7 + noise(3 * SS, sd) * .4, 0, 1) * edge; C = C + (np.clip(c2 * 1.08 + .08, 0, 1) - C) * E[..., None]
        C *= (1 + (noise(.8, sd) * .02 + noise(2.2 * SS, sd + 1) * .035) * grain * 1.4)[..., None]; s.over(np.clip(C, 0, 1), m); return m
    def crystal(s, base, tip, w, col, lw=None, line=None, shadow=.45, sh=.62, ew=1.6):
        """a crystal spike from the middle of its base to its tip, w wide"""
        b, t = np.array(base, float), np.array(tip, float); d = t - b; u = d / np.linalg.norm(d); n = np.array([-u[1], u[0]]) * (1 if u[1] < 0 or u[0] > 0 else -1); n = n if n[0] > 0 else -n; k = b + d * sh; w /= 2
        P = lambda q: (float(q[0]), float(q[1])); bl, br, kl, kr = b - n * w * .8, b + n * w * .8, k - n * w, k + n * w; bm, km = b - n * w * .12, k - n * w * .18
        return s.faces([([P(bl), P(kl), P(km), P(bm)], .70), ([P(bm), P(km), P(kr), P(br)], .36), ([P(kl), P(t), P(km)], .95), ([P(km), P(t), P(kr)], .56)], col, lw, line, shadow=shadow, ew=ew)
    def flat(s, shape, col, a=1, blur=0, inside=True, lw=0, line=None, grain=1):
        m = mask(shape) if not isinstance(shape, np.ndarray) else shape
        if blur: m = nd.gaussian_filter(m, blur * SS)
        if isinstance(inside, np.ndarray): m = m * inside
        elif inside: m = m * s.a
        if lw: s.contour(m, lw, line)
        sd = s._next(); C = np.clip(hx(col) * (1 + (noise(.8, sd) * .02 + noise(2.2 * SS, sd) * .035) * grain)[..., None], 0, 1).astype(np.float32); s.over(C, m * a); return m
    def seam(s, pts, w, col, core=None, rim="#120c18", rw=2.2, closed=False, poly=False):
        """a glowing crack: a dark groove, the colour, a pale core"""
        ws = w if isinstance(w, (list, tuple)) else [w * .5, w, w * .5]; sh = tube(pts, ws) if not poly else pts; m = mask(sh) * (s.a > .5)
        s.over(hx(rim), nd.gaussian_filter(np.clip(rw * SS + .5 - nd.distance_transform_edt(m < .5), 0, 1), .6) * s.a * .85); s.flat(m, col, inside=False)
        d = nd.distance_transform_edt(m > .5); s.over(np.clip(hx(core or mix(col, "#ffffff", .6)), 0, 1), m * np.clip(d / (2.4 * SS) - .5, 0, 1) * .8)
        return m
    def halo(s, x, y, r, col, a=.6): 
        yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot(xx / SS + X0 - x, yy / SS + Y0 - y) / r; s.over(hx(col), np.clip(1 - d, 0, 1) ** 2 * a * s.a)
    def erase(s, shape): s.a = s.a * (1 - mask(shape))
    def eye(s, x, y, r, iris, pup="#140c18", white=None, slit=False, lw=3, look=(.25, .1), shine=1):
        """a round eye; white: with a white ball round the iris"""
        if white: s.solid(ell(x, y, r, r * 1.02), white, lw=lw, shadow=.2, grain=.5); ir = r * .62; x += look[0] * r; y += look[1] * r
        else: ir = r
        s.solid(ell(x, y, ir), iris, lw=1.4 if white else lw, shadow=0, grain=.5, amb=.12); s.flat(ell(x, y, ir * (.22 if slit else .56), ir * (.86 if slit else .6)), pup); 
        if shine: s.flat(ell(x - ir * .32, y - ir * .38, ir * .26), "#ffffff", .95)
    def image(s): return Image.fromarray((np.clip(np.dstack([s.rgb, s.a]), 0, 1) * 255 + .5).astype("uint8"), "RGBA")

# ---------- output ----------
def bounds(im):
    b = im.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox(); return b
def pack(parts, piv, order, q, foot=None):
    """parts {name: image} -> sheet, {name: [x, y, w, h, left, top, pivot x, pivot y]}, whole picture"""
    cells = []
    for n, im in parts.items():
        b = bounds(im); l, t = math.floor(b[0] / SS) - 1, math.floor(b[1] / SS) - 1; w, h = math.ceil((b[2] / SS + 1 - l) * q), math.ceil((b[3] / SS + 1 - t) * q)
        cells.append([n, im.resize((w, h), Image.LANCZOS, box=(max(0, l * SS), max(0, t * SS), min(W, (l + w / q) * SS), min(H, (t + h / q) * SS))), w, h, l + X0, t + Y0])
    cells.sort(key=lambda c: -c[3]); mw = max(560, max(c[2] for c in cells) + 12); x = y = 6; rh = 0; pos = []
    for c in cells:
        if x + c[2] + 6 > mw: x, y, rh = 6, y + rh + 6, 0
        pos.append((x, y)); x += c[2] + 6; rh = max(rh, c[3])
    sheet = Image.new("RGBA", (max(p[0] + c[2] for p, c in zip(pos, cells)) + 6, y + rh + 6)); T = {}
    for (px, py), c in zip(pos, cells): sheet.paste(c[1], (px, py)); T[c[0]] = [px, py, c[2], c[3], c[4], c[5], *map(round, piv.get(c[0], (0, 0)))]
    full = Image.new("RGBA", (W, H))
    for n in order: full.alpha_composite(parts[n])
    return sheet, T, full
