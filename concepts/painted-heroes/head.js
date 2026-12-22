/* Heads for the painted heroes: face, eyes and hair. Head space: chin near (7, 62), eyes at y = 18, crown near y = -100. */
(function (g) {
'use strict';
const { S, brush, samp, rng, tone, mix, lab, lerp, R } = g.PNT;

/* ---- hair: every lock is a tapered blade from the whorl; lines fade out towards the root ---- */
function hairKit(f, col, o = {}) {
  const top = o.top || -100, bot = o.bot || 42, wh = o.whorl || [-4, -74];
  /* shade drifts to a neighbouring hue: gold to amber, red to wine, pink to plum, silver to blue */
  const [, la, lb] = lab(col), dr = lb > .02 && la < .1 ? ['#a4521c', '#5a2612'] : la > .1 ? ['#8c1a34', '#480f2a'] : la > .03 ? ['#a8488c', '#5a2468'] : ['#4a5aa8', '#2b2f6b'];
  const P = { hi: tone(col, .62), lt: tone(col, .3), md: col, dk: mix(tone(col, -.22), dr[0], .24), vd: mix(tone(col, -.42), dr[1], .3) };
  const fill = f.lin([wh[0] - 14, top], [wh[0] + 14, bot], [[0, P.hi], [.3, P.lt], [.62, P.md], [1, P.dk]]);
  const back = f.lin([0, top + 40], [0, bot + 14], [[0, P.dk], [.35, mix(P.md, P.dk, .75)], [1, mix(P.dk, P.vd, .7)]]);
  const edge = f.rad([wh[0], wh[1] + 4], o.fade || 92, [[0, P.vd, 0], [.34, P.vd, 0], [.62, P.vd, .7], [1, P.vd, .95]]);
  const shade = f.rad([wh[0], wh[1]], o.fade || 96, [[0, P.dk, 0], [.36, P.dk, 0], [1, P.vd, .75]]);
  const gloss = f.rad([wh[0], wh[1]], 80, [[0, '#ffffff', .0], [.3, '#ffffff', .75], [.62, '#ffffff', .35], [1, '#ffffff', 0]]);
  const rnd = rng(o.seed || 77), ink = mix(P.vd, f.ink, .62);
  /* outline of one lock: fullest just past the root, then a long hollow taper to a needle tip */
  const mid = l => [l.r].concat(l.c || [], [l.t]);
  const blade = l => brush(mid(l), l.p || [l.w * .5, l.w * .92, l.w, l.w * .82, l.w * .5, l.w * .2, 0], 24);
  const strands = (l, n, bk) => {
    let s = ''; const a = samp(mid(l), 14);
    for (let i = 0; i < n; i++) {
      const k = (i + .5) / n * 2 - 1 + (rnd() - .5) * .4, st = 4 + Math.floor(rnd() * 4), en = 15 - Math.floor(rnd() * 3);
      const q = a.slice(st, en).map((v, j, arr) => { const p = arr[Math.max(0, j - 1)], x = arr[Math.min(arr.length - 1, j + 1)], tx = x[0] - p[0], ty = x[1] - p[1], L = Math.hypot(tx, ty) || 1, e = 1 - Math.pow((j + st) / 14, 1.7); return [v[0] - ty / L * k * l.w * .44 * e, v[1] + tx / L * k * l.w * .44 * e]; });
      if (q.length < 3) continue;
      const lite = rnd() < .4;
      s += `<path d="${brush(q, [0, lite ? 1.1 : .85, 0], 10)}" fill="${lite ? gloss : shade}" opacity="${bk ? .45 : lite ? .85 : .8}"/>`;
    }
    return s;
  };
  return {
    P, fill, back, ink,
    /* several locks painted as one layer. rim = the dark outer contour, cast = soft shadow on what lies under */
    layer(list, k = {}) {
      const ds = list.map(blade), fl = k.back ? back : fill; let s = '';
      if (k.cast && f.faceClip) s += `<g clip-path="${f.faceClip}"><g transform="translate(2.5 5)">${f.soft(ds.join(''), k.castCol || '#cf7a48', k.cast, 2.5)}</g></g>`;
      if (k.rim) s += `<path d="${ds.join('')}" fill="${ink}" stroke="${ink}" stroke-width="${k.rim}" stroke-linejoin="round"/>`;
      const cl = f.clip(ds.join(''));
      list.forEach((l, i) => {
        s += `<path d="${ds[i]}" fill="${fl}" stroke="${edge}" stroke-width="${k.lw || .9}" stroke-linejoin="round"/>`;
        const a = samp(mid(l), 12).slice(4), sh = a.map((v, j) => { const e = 1 - j / a.length; return [v[0] + l.w * .26 * e, v[1] + l.w * .06 * e]; });
        s += `<path d="${brush(sh, [0, l.w * .4, l.w * .3, 0], 14)}" fill="${shade}" opacity=".6" clip-path="${cl}"/>`;
        s += strands(l, k.n == null ? Math.max(2, Math.round(l.w / 4.5)) : k.n, k.back);
      });
      f.put(s);
    },
    dome(d) { f.put(`<path d="${d}" fill="${fill}"/>`); },
    shine(d, o = .5, b = 5) { f.put(f.soft(d, '#ffffff', o, b)); }
  };
}

/* ---- eye: tall painted oval, heavy upper lash ---- */
function eye(f, x, y, w, h, c, o = {}) {
  const lash = o.lash || '#3a1d16', far = o.far ? -1 : 1, open = o.open == null ? 1 : o.open;
  const white = S([[x - w * .52, y + h * .02], [x - w * .34, y - h * .36], [x + w * .05, y - h * .5], [x + w * .4, y - h * .34], [x + w * .52, y + h * .04], [x + w * .36, y + h * .4], [x, y + h * .5], [x - w * .36, y + h * .4]]);
  const cl = f.clip(white), ix = x + (o.look || 0), iw = w * .39, ih = h * .5;
  const iris = f.lin([ix, y - ih], [ix, y + ih], [[0, tone(c, -.66)], [.42, tone(c, -.3)], [.78, tone(c, .12)], [1, tone(c, .42)]]);
  let s = `<g clip-path="${cl}"><path d="${white}" fill="#fff6ec"/>` + f.soft(S([[x - w, y - h], [x + w, y - h], [x + w * .6, y - h * .12], [x, y - h * .26], [x - w * .6, y - h * .12]]), '#b98f86', .6, 2);
  s += `<ellipse cx="${R(ix)}" cy="${R(y + h * .03)}" rx="${R(iw)}" ry="${R(ih)}" fill="${iris}" stroke="${tone(c, -.72)}" stroke-width="${R(w * .055)}"/>`;
  s += `<ellipse cx="${R(ix)}" cy="${R(y - h * .02)}" rx="${R(iw * .46)}" ry="${R(ih * .5)}" fill="${tone(c, -.82)}" opacity=".85"/>`;
  s += f.soft(`M${R(ix - iw * .8)},${R(y + h * .2)}a${R(iw * .8)},${R(h * .2)} 0 0 0 ${R(iw * 1.6)},0z`, tone(c, .7), .75, 1);
  s += f.soft(S([[ix - iw * 1.3, y - ih * 1.2], [ix + iw * 1.3, y - ih * 1.2], [ix + iw * 1.2, y - ih * .45], [ix, y - ih * .62], [ix - iw * 1.2, y - ih * .45]]), '#23100e', .55, 1.5);
  s += `<ellipse cx="${R(ix - iw * .36)}" cy="${R(y - h * .17)}" rx="${R(w * .13)}" ry="${R(h * .115)}" fill="#fff"/><circle cx="${R(ix + iw * .42)}" cy="${R(y + h * .22)}" r="${R(w * .055)}" fill="#fff" opacity=".85"/></g>`;
  const u = -far; /* outer corner side: near eye opens to the left */
  const lid = [[x - u * w * .5, y - h * .16], [x - u * w * .2, y - h * .46], [x + u * w * .16, y - h * .5], [x + u * w * .46, y - h * .22], [x + u * w * .6, y + h * .06]];
  s += `<path d="${brush(lid, [w * .04, w * .12, w * .17, w * .18, w * .03], 18)}" fill="${lash}"/>`;
  if (o.girl) s += `<path d="${brush([[x + u * w * .44, y - h * .24], [x + u * w * .66, y - h * .3], [x + u * w * .8, y - h * .42]], [w * .14, w * .09, 0], 8)}" fill="${lash}"/><path d="${brush([[x + u * w * .52, y - h * .06], [x + u * w * .7, y - h * .06], [x + u * w * .8, y - h * .14]], [w * .1, w * .07, 0], 8)}" fill="${lash}"/>`;
  s += `<path d="${brush([[x + u * w * .52, y + h * .16], [x + u * w * .3, y + h * .46], [x - u * w * .12, y + h * .52]], [w * .05, w * .06, 0], 10)}" fill="${lash}" opacity=".6"/>`;
  s += `<path d="${brush([[x - u * w * .32, y - h * .62], [x + u * w * .12, y - h * .68], [x + u * w * .52, y - h * .46]], [0, w * .055, 0], 10)}" fill="#a8583c" opacity=".7"/>`;
  f.put(s);
}

/* ---- face, three-quarter view towards the right ---- */
function face34(f, o) {
  const k = o.skin, ink = mix(tone(k, -.6), '#3a1710', .55), girl = o.girl;
  const jaw = girl ? 0 : 1.5;
  const d = S([[-41, -30], [-42, 2], [-37.5 - jaw, 21], [-26 - jaw, 40 + jaw], [-9, 53], [6.5, 58.5], [18, 53], [31, 39 + jaw], [39, 22], [43, 4], [42, -30], [0, -64]]);
  f.faceClip = f.clip(S([[-43, -20, 1], [-42, 2], [-37.5, 21], [-26, 40], [-9, 53], [6.5, 58.5], [18, 53], [31, 39], [39, 22], [43, 4], [44, -20, 1]]));
  /* near ear */
  const ear = S([[-37, 4], [-46, 0], [-52, 7], [-50, 20], [-43, 28], [-37, 26]]);
  f.form(ear, { base: tone(k, -.05), c: k, ink, lw: 1.1, vol: [4, 0], sh: '#d98a5e', marks: [f.line([[-39, 8], [-46, 8], [-46, 18]], [0, 1.1, 0], '#b8694a', .8)] });
  f.form(d, {
    base: f.lin([-20, -40], [20, 62], [[0, tone(k, .1)], [.7, k], [1, tone(k, -.06)]]), c: k, ink, lw: 1.25, vol: [5, 0], sh: '#e39a68', so: .5,
    marks: [
      f.soft(S([[-60, -70], [60, -70], [58, 14], [40, 6], [26, 12], [8, 2], [-8, 10], [-24, 4], [-38, 22], [-60, 20]]), '#e08e58', .42, 4),
      f.soft('M-40,30a11,7 0 1 0 22,0a11,7 0 1 0 -22,0z', '#f0835f', girl ? .55 : .36, 4),
      f.soft('M27,31a9,6 0 1 0 18,0a9,6 0 1 0 -18,0z', '#f0835f', girl ? .55 : .36, 4),
      f.soft('M-6,46a12,8 0 1 0 24,0a12,8 0 1 0 -24,0z', '#fffaf0', .5, 5)
    ]
  });
  const e = o.eye, lash = o.lash || '#3a1d16';
  eye(f, -15.5, 19, girl ? 22 : 20.5, girl ? 27 : 24.5, e, { girl, look: 1.2, lash });
  eye(f, 27, 19, girl ? 17.5 : 16.5, girl ? 26 : 24, e, { girl, far: 1, look: .6, lash });
  const pl = (...a) => f.put(f.line(...a));
  /* brows */
  const b = o.brow, bw = girl ? 1.7 : 2.7, m = o.mood || 0;
  pl([[-27, 1 - m], [-17, -3.5], [-6, 0 + m * 2]], [.6, bw, bw * .8], b, .9);
  pl([[19, 0 + m * 2], [27, -3.5], [35, .5 - m]], [bw * .8, bw * .9, .5], b, .9);
  /* nose and mouth */
  pl([[11.5, 33.5], [12.8, 35.8], [10.5, 36.6]], [.3, 1.1, .2], '#c2693f', .8);
  if (o.mouth === 'open') {
    const q = S([[3, 45, 1], [9, 44], [15, 45.5, 1], [13.5, 51], [8.5, 53.5], [4.5, 51]]);
    f.form(q, { base: '#9c3a30', ink: '#6b2a20', lw: .8, vol: [0, 0], marks: [f.soft('M3,52a6,4 0 1 0 12,0a6,4 0 1 0 -12,0z', '#e8806c', .9, 1)] });
  } else {
    pl(o.mouth === 'firm' ? [[4, 45.6], [9, 44.8], [14, 45.8]] : [[4, 44.4], [8.6, 46.4], [14, 44.2]], [.3, 1.35, .3], '#a14b36', .95);
    pl([[6.8, 49.4], [9, 50], [11.2, 49.4]], [0, .9, 0], '#d98a5e', .7);
  }
}

/* ---- hair styles ---- */
/* a lock that leaves the skull near angle a (degrees, 0 = right, 90 = up), sweeps by d and ends at radius r */
const rim = (a, d, r, w, k = {}) => {
  const C = k.c || [0, -30], rx = k.rx || 74, ry = k.ry || 66, q = (t, m) => { const A = t * Math.PI / 180; return [C[0] + Math.cos(A) * rx * m, C[1] - Math.sin(A) * ry * m]; };
  return { r: q(a, .42), c: [q(a + d * .3, .8), q(a + d * .7, .97)], t: q(a + d, r), w };
};
const E = { rx: 73, ry: 68 };
const RING = [[202, 25, 1.03, 21], [188, 26, 1.1, 24], [171, 20, 1.03, 17], [160, 27, 1.11, 25], [142, 20, 1.04, 18], [129, 25, 1.1, 23], [110, 19, 1.05, 18],
  [-22, -25, 1.03, 21], [-9, -25, 1.09, 23], [7, -20, 1.02, 17], [18, -27, 1.11, 25], [37, -19, 1.04, 17], [48, -26, 1.12, 24], [68, -19, 1.05, 18]];
const TOP = [{ r: [-8, -70], c: [[-6, -92], [-12, -101]], t: [-24, -107], w: 17 }, { r: [-2, -70], c: [[1, -94], [-1, -104]], t: [-9, -113], w: 13 }, { r: [6, -70], c: [[12, -94], [15, -101]], t: [26, -106], w: 17 }];
/* front hair shared by all styles.
   rag: how far the outer spikes stick out (0 = sleek), part: x of the parting, side: [near, far] tip height of the cheek locks,
   bang: list of rows, each [x at the hairline, tip x, tip y, width], painted from the first row to the last */
function mane(f, col, o = {}) {
  const h = hairKit(f, col, { seed: o.seed || 9, bot: o.bot }), J = rng(o.seed || 4711), j = k => (J() - .5) * 2 * k, rag = o.rag == null ? 1 : o.rag, px = o.part || 0, slim = o.slim == null ? 1 : o.slim;
  const ring = RING.map(q => rim(q[0], q[1], 1 + (q[2] - 1) * rag, q[3], E));
  if (rag <= .3) f.put(`<path d="${S([[-64, 6], [-73, -36], [-62, -72], [-36, -94], [0, -102], [36, -94], [62, -72], [73, -36], [64, 6], [48, o.under === 0 ? -52 : -20], [-48, o.under === 0 ? -52 : -20]])}" fill="${h.fill}" stroke="${h.ink}" stroke-width="2.2"/>`);
  h.layer(ring.concat(rag > .3 ? TOP.map(l => ({ r: l.r, c: l.c.map(c => [c[0], lerp(-86, c[1], Math.min(rag, 1.15))]), t: [l.t[0] * Math.max(1, rag * .8), lerp(-92, l.t[1], Math.min(rag, 1.15))], w: l.w })) : []), { rim: 2, lw: .8 });
  h.dome(S([[-62, -36], [-59, -64], [-37, -88], [0, -98], [37, -88], [59, -64], [62, -36], [40, -34], [0, -36], [-40, -34]]));
  /* dark roots under the fringe so no skin shows through near the hairline */
  if (o.under !== 0) f.put(`<path d="${S([[-52, -44], [0, -46], [52, -44], [50, -16], [20, -20], [0, -17], [-20, -20], [-50, -14]])}" fill="${h.P.dk}"/>`);
  /* a tuft = one full lock with two slim ones peeling off near its tip */
  const B = (x, x1, y1, x2, y2, tx, ty, w) => {
    const m = { r: [x, -79], c: [[x1, y1], [x2, y2]], t: [tx, ty], w }, p = (sd, k, up) => ({ r: [x + sd * 2, -77], c: [[x1 + sd * w * .22, y1], [x2 + sd * w * .4, y2 - 3]], t: [tx + sd * w * k + j(1.5), ty - up + j(2)], w: w * .55 });
    return slim ? [p(-1, .55, 9 * slim), p(1, .6, 12 * slim), m] : [m];
  };
  const [sn, sf] = o.side || [31, 26], cv = o.curl || 0;
  const long = (sd, y, w) => { const x = sd < 0 ? -55 : 55, e = Math.max(0, y - 30); return e > 6 ? [{ r: [px + sd * 14, -79], c: [[sd * 53, -46], [sd * 60, -4], [x + sd * 2, y * .55 + 6]], t: [x - sd * (6 - cv), y], w: w * 1.02 }, { r: [px + sd * 13, -79], c: [[sd * 50, -46], [sd * 54, -4], [x - sd * 6, y * .5]], t: [x - sd * 14, y * .8], w: w * .7 }] : B(px + sd * 18, sd * 54, -44, sd * 61, -7, sd * 57, y, w); };
  h.layer([].concat(long(-1, sn, 23), long(1, sf, 22), B(px - 14, -44, -46, -49, -8, -42, Math.min(sn, 20), 21), B(px + 14, 45, -46, 51, -12, 45, Math.min(sf, 15), 20)), { cast: .4 });
  (o.bang || BANG.shaggy).forEach(row => h.layer([].concat(...row.map(b => B(px + b[0] * .3, b[0], -49, b[1] + (b[0] - b[1]) * .45, -16, b[1], b[2], b[3]))), { cast: .4 }));
  if (o.fly !== 0) h.layer([{ r: [px - 8, -80], c: [[-27, -54], [-31, -28]], t: [-34, -4], w: 9 }, { r: [px + 6, -80], c: [[12, -54], [11, -30]], t: [15, -9], w: 8 }, { r: [px + 10, -80], c: [[27, -54], [31, -30]], t: [27, -8], w: 9 }], { n: 1 });
  h.shine(S([[-48, -52], [-24, -78], [8, -84], [42, -64], [34, -56], [6, -70], [-22, -62]]), o.shine || .6, 6);
  return h;
}
const BANG = {
  shaggy: [[[-34, -27, 11, 22], [34, 32, 7, 20]], [[-19, -11, 9, 21], [21, 16, 6, 18]], [[1, 6, 19, 19]]],
  /* swept to the right from a near-side parting */
  sweep: [[[-40, -40, 12, 20], [40, 47, 8, 20]], [[-22, -31, 4, 20], [30, 40, 2, 21]], [[8, 27, 3, 24]], [[-8, 9, 1, 24]]],
  /* straight fringe */
  blunt: [[[-34, -34, 7, 22], [36, 37, 4, 20]], [[-19, -19, 6, 21], [22, 24, 5, 19]], [[-3, -3, 7, 21], [11, 11, 6, 18]]],
  /* open forehead, two curtains */
  curtain: [[[-36, -39, 15, 24], [36, 44, 11, 22]], [[-24, -32, 3, 22], [25, 36, 0, 20]], [[-10, -17, -3, 18], [11, 21, -5, 17]]],
  spiky: [[[-36, -34, 8, 22], [36, 41, 3, 20]], [[-20, -20, 11, 22], [24, 28, 9, 20]], [[2, 1, 15, 21]], [[-10, -9, 3, 14]]]
};
/* back hair: list of [x root, y root, x mid, y mid, x tip, y tip, width] */
const back = (f, col, L, o = {}) => hairKit(f, col, { seed: 5, bot: o.bot || 42 }).layer(L.map(q => ({ r: [q[0], q[1]], c: q.length > 7 ? [[q[2], q[3]], [q[7], q[8]]] : [[q[2], q[3]]], t: [q[4], q[5]], w: q[6] })), { back: 1, rim: 2, n: o.n });
const NAPE = [[-30, -30, -58, 0, -65, 32, 22], [28, -30, 55, 0, 61, 28, 20], [-28, -24, -52, 12, -52, 43, 24], [26, -24, 50, 10, 49, 38, 20], [-20, -20, -38, 20, -38, 50, 22], [-10, -20, -24, 24, -25, 52, 18], [20, -10, 38, 20, 36, 45, 18]];
const flow = (len, sp, w, n = 9) => { const q = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, x = u * 52, e = (i % 2) * 14 + ((i * 7) % 5) * 5; q.push([u * 30, -40, x * 1.12 - 4, 10, x * sp - 12, len - Math.abs(u) * len * .16 - e, w, x * 1.18 - 6, len * .55]); } return q.sort((a, b) => Math.abs(b[4]) - Math.abs(a[4])); };
const HAIR = {
  /* short and feathery, like wind-blown snow */
  fluffy: { back: (f, c) => back(f, c, NAPE), front: (f, c) => mane(f, c, {}) },
  bob: { back: (f, c) => back(f, c, [[-34, -30, -70, 6, -56, 58, 30], [32, -30, 64, 4, 52, 54, 28], [-26, -20, -56, 20, -40, 62, 30], [24, -20, 50, 18, 36, 58, 28], [-10, -10, -26, 26, -20, 62, 28], [10, -10, 18, 26, 14, 60, 26]]), front: (f, c) => mane(f, c, { rag: .28, side: [50, 44], bang: BANG.sweep, part: -8, slim: .8, fly: 0 }) },
  crest: { back: (f, c) => back(f, c, [[-30, -30, -62, -8, -84, 20, 26], [-28, -24, -60, 8, -74, 42, 26], [28, -30, 55, 0, 60, 26, 20], [-22, -20, -46, 20, -56, 56, 24], [26, -24, 48, 10, 48, 36, 18], [-12, -20, -30, 24, -34, 58, 20], [18, -10, 34, 20, 34, 44, 18]]), front: (f, c) => mane(f, c, { rag: 1.7, bang: BANG.spiky, seed: 77 }) },
  tail: { back: (f, c, o) => { const w = (o && o.wind) || 0; back(f, c, [[-20, -84, -74, -104, -128 - w, -26, 34, -112 - w * .5, -78], [-20, -80, -70, -88, -112 - w, 14, 36, -104 - w * .5, -44], [-20, -76, -62, -70, -88 - w, 36, 32, -88 - w * .5, -24], [-20, -84, -70, -96, -138 - w, -2, 22, -118 - w * .5, -62]]); back(f, c, NAPE.slice(1)); }, front: (f, c) => { mane(f, c, { rag: .8, bang: BANG.sweep, part: -8, side: [46, 38], seed: 23 }); } },
  shag: { back: (f, c) => back(f, c, NAPE.map(q => [q[0], q[1], q[2], q[3], q[4], q[5] + 8, q[6] + 2])), front: (f, c) => mane(f, c, { rag: .9, bang: BANG.sweep, side: [38, 32], seed: 51 }) },
  braid: { back: (f, c) => back(f, c, NAPE), front: (f, c) => { mane(f, c, { rag: .5, bang: BANG.curtain, under: 0, side: [44, 40], seed: 64 });
    /* plait over the near shoulder */
    const h = hairKit(f, c, { seed: 3, top: -90, bot: 190, whorl: [-50, 10], fade: 170 }), Q = samp([[-50, 22], [-58, 60], [-52, 98], [-44, 128]], 7); let L = [];
    Q.slice(0, 7).forEach((q, i) => { const w = 19 - i * 1.2, sd = i % 2 ? 1 : -1; L.push({ r: [q[0] + sd * w * .62, q[1] - 9], c: [[q[0] + sd * w * .5, q[1] + 6]], t: [q[0] - sd * w * .42, q[1] + 17], w: w, p: [w * .7, w * 1.05, w * 1.1, w * .9, w * .3] }); });
    h.layer([{ r: [-44, 126], c: [[-46, 142]], t: [-52, 160], w: 15 }, { r: [-43, 126], c: [[-40, 142]], t: [-38, 156], w: 13 }], { rim: 2 }); h.layer(L, { rim: 2, n: 2 });
    f.form(S([[-53, 122], [-44, 126], [-35, 122], [-36, 131], [-44, 135], [-52, 131]]), { base: '#3f8a4a', vol: [3, 2], lw: 1.4 });
  } },
  silk: { back: (f, c) => back(f, c, flow(74, .86, 26, 8), { bot: 60 }), front: (f, c) => mane(f, c, { rag: .25, bang: BANG.sweep, part: 6, side: [60, 52], seed: 15, bot: 56 }) },
  long: { back: (f, c) => back(f, c, flow(158, .98, 34, 9), { bot: 130 }), front: (f, c) => mane(f, c, { rag: .25, bang: BANG.blunt, side: [84, 74], seed: 33, bot: 62, slim: .7, fly: 0 }) },
  neat: { back: (f, c) => back(f, c, NAPE.map(q => [q[0], q[1], q[2], q[3], q[4] * .95, q[5], q[6]])), front: (f, c) => mane(f, c, { rag: .45, bang: BANG.curtain, under: 0, part: -10, side: [32, 26], seed: 91 }) },
  wave: { back: (f, c) => back(f, c, flow(140, 1.18, 34, 9), { bot: 120 }), front: (f, c) => mane(f, c, { rag: .25, bang: BANG.curtain, under: 0, side: [88, 78], curl: 14, seed: 12, bot: 66, fly: 0 }) }
};

g.PHEAD = { hairKit, eye, face34, HAIR, mane, BANG };
})(typeof window !== 'undefined' ? window : globalThis);
