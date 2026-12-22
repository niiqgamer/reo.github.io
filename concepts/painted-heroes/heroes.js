/* PAINTED heroes: five jobs, posed with inverse kinematics and painted with PNT.
   Ground is y = 0, the hero looks to the right. "near" = the side closer to the viewer (screen left), "far" = the other one. */
(function (g) {
'use strict';
const { Fig, S, brush, samp, bone, ik, rng, tone, mix, lerp, add, sub, mul, unit, R } = g.PNT;
const rad = d => d * Math.PI / 180, dir = d => [Math.cos(rad(d)), Math.sin(rad(d))];

/* ---- skeleton ---- */
const LEN = { torso: 114, ua: 58, fa: 52, th: 116, sh: 106 };
function rig(p, girl) {
  const pel = p.pel, up = dir(-90 + p.lean), neck = add(pel, mul(up, LEN.torso)), T = bone(neck, pel);
  const nS = T(.13, girl ? -28 : -33), fS = T(.13, girl ? 25 : 29), nH = T(1, -15), fH = T(1, 14);
  const arm = (s, h, b, l) => { const k = ik(s, h, l ? l[0] : LEN.ua, l ? l[1] : LEN.fa, b == null ? -1 : b); return { s, e: k.mid, w: k.end, U: bone(s, k.mid), F: bone(k.mid, k.end) }; };
  const leg = (h, q, b) => { const k = ik(h, q, LEN.th, LEN.sh, b == null ? 1 : b); return { h, k: k.mid, a: k.end, T: bone(h, k.mid), S: bone(k.mid, k.end), ft: q[2] || 0 }; };
  const hd = p.head || {};
  /* garment frame: same as T, but slimmer at the shoulders and waist for the girls */
  const kw = t => girl ? (t < .3 ? .84 : t < .5 ? lerp(.84, .86, (t - .3) / .2) : t < .85 ? .82 : 1) : 1, B = (t, s, c) => T(t, s * kw(t), c);
  return { p, girl, B, T, neck, pel, na: arm(nS, add(nS, p.nHand), p.nb, p.nL), fa: arm(fS, add(fS, p.fHand), p.fb, p.fL), nl: leg(nH, p.nFoot, p.nk), fl: leg(fH, p.fFoot, p.fk), head: add(add(neck, mul(up, 49)), [4 + (hd.x || 0), hd.y || 0]), tilt: hd.tilt || 0 };
}
const POSE = {
  ready: { pel: [-6, -214], lean: 7, head: { tilt: 2 }, nHand: [-56, 82], fHand: [62, 44], nFoot: [-62, -26, 6], fFoot: [58, -38, 4], sword: 138 },
  guard: { pel: [-6, -214], lean: 5, head: { tilt: 1 }, nHand: [-52, 34], nb: 1, fHand: [56, 52], nFoot: [-66, -26, 6], fFoot: [56, -38, 4], sword: -112 },
  aim: { pel: [-4, -220], lean: 3, head: { tilt: 0, x: 2 }, nHand: [27, 0], nL: [34, 60], fHand: [100, -2], nFoot: [-60, -26, 6], fFoot: [54, -38, 4], sword: 0 },
  cast: { pel: [0, -245], lean: -1, head: { tilt: -2 }, nHand: [-66, 16], nb: 1, fHand: [76, 40], nFoot: [-28, -25, 16], fFoot: [28, -34, 8], sword: -77 },
  bless: { pel: [0, -245], lean: 1, head: { tilt: 3 }, nHand: [-44, 56], nb: 1, fHand: [68, 10], nFoot: [-26, -25, 16], fFoot: [26, -34, 8], sword: -96 },
  idle: { pel: [0, -238], lean: 1, head: { tilt: 0 }, nHand: [-22, 100], fHand: [30, 88], nFoot: [-20, -25, 12], fFoot: [22, -33, 8], sword: 100 }
};

/* ---- body parts ---- */
const legPath = (L, g = 1) => { const T = (t, s) => L.T(t, s * g), K = (t, s) => L.S(t, s * g); return S([T(-.06, 17), T(.3, 23), T(.75, 18), T(1, 15.5), K(.18, 15.5), K(.55, 13), K(1, 10), K(1, -9), K(.55, -14), K(.2, -16), T(.96, -15), T(.6, -18.5), T(.2, -22), T(-.06, -18)]); };
function trousers(f, L, c, o = {}) {
  const T = L.T, K = L.S, d = tone(c, -.5), l = tone(c, .25);
  f.form(legPath(L, o.slim ? .88 : 1), { base: f.lin(T(.5, -22), T(.5, 22), [[0, tone(c, .1)], [.55, c], [1, tone(c, -.18)]]), c, tex: 'cloth', vol: [9, 5], marks: [
    f.soft(brush([T(.05, -16), T(.4, -8), T(.85, -12)], [2, 12, 3]), l, .35, 4),
    f.line([T(.98, -15), T(.93, -4), T(.97, 8)], [.4, 2, 0], d, .8), f.line([K(.06, -15), K(.1, -5), K(.05, 6)], [.4, 1.7, 0], d, .7), f.line([T(.86, -15), T(.8, -6), T(.82, 2)], [.4, 1.5, 0], d, .6),
    f.line([T(.12, 16), T(.24, 6), T(.3, -6)], [.4, 1.6, 0], d, .55), f.line([T(.02, 10), T(.14, 0), T(.18, -10)], [.4, 1.4, 0], d, .5)] });
  if (o.pad) { const q = o.pad, C = L.k, u = unit(add(L.T.u, L.S.u)), M = bone(sub(C, mul(u, 17)), add(C, mul(u, 17)));
    f.form(S([M(0, 8), M(.18, 17), M(.55, 20), M(.86, 14), M(1.02, 6), M(.86, -4), M(.5, -7), M(.14, -3)]), { base: q, tex: 'leather', vol: [6, 4], marks: [f.line([M(.2, 1), M(.5, -1), M(.8, 1)], [0, 1.3, 0], tone(q, .5), .7), f.line([M(.24, 13), M(.55, 15.5), M(.8, 11)], [0, 1.2, 0], tone(q, -.5), .7)] }); }
}
function boot(f, L, c, o = {}) {
  const g = o.slim ? .88 : 1, K = (t, s, k) => L.S(t, s * g, k), A = L.a, F = (() => { const u = dir(L.ft), v = [-u[1], u[0]]; return (x, y, k) => { const q = [A[0] + u[0] * x + v[0] * y, A[1] + u[1] * x + v[1] * y]; if (k) q.push(1); return q; }; })();
  const t0 = o.top == null ? .3 : o.top, d = tone(c, -.5), l = tone(c, .32), cuff = o.cuff || tone(c, .12);
  f.form(S([K(t0, 18, 1), K(.6, 15.5), K(.86, 14), F(17, -5), F(34, 3), F(50, 8), F(58, 15.5), F(57.5, 23), F(48, 26.5), F(22, 25), F(8, 25.5), F(-10, 26.5), F(-18, 22), F(-17.5, 8), K(.84, -14.5), K(.6, -18.5), K(t0, -19.5, 1)]), {
    base: f.lin(K(.5, -20), K(.5, 20), [[0, tone(c, .14)], [.5, c], [1, tone(c, -.2)]]), c, tex: o.steel ? 'metal' : 'leather', vol: [10, 5], marks: [
      f.soft(S([F(20, 4), F(40, 9), F(52, 15), F(38, 14), F(20, 11)]), l, .55, 2.5), f.soft(brush([K(.4, -10), K(.7, -9), K(.95, -7)], [3, 9, 2]), l, .45, 3),
      f.line([F(-17, 19), F(8, 19.5), F(34, 21), F(57, 19)], [1, 1.5, 1.3, 1], d, .85),
      f.line([K(.93, -13), F(4, -1), F(16, -3)], [.4, 2, 0], d, .7), f.line([K(.84, 14), K(.9, 3), K(.86, -5)], [.4, 1.7, 0], d, .6), f.line([K(.74, -16), K(.79, -6), K(.75, 3)], [.4, 1.4, 0], d, .5),
      f.line([F(30, 2), F(33, 11), F(30, 20)], [.3, 1.3, 0], d, .55)] });
  if (o.cuff !== 0) f.form(S([K(t0 - .1, 19, 1), K(t0 + .06, 23), K(t0 + .22, 23.5, 1), K(t0 + .26, 8), K(t0 + .19, 0, 1), K(t0 + .29, -9), K(t0 + .23, -25, 1), K(t0 + .05, -24), K(t0 - .1, -20.5, 1), K(t0 - .06, 0)]), {
    base: cuff, tex: o.steel ? 'metal' : 'leather', vol: [7, 4], marks: [f.line([K(t0 + .19, 0), K(t0 + .08, 2), K(t0, 1)], [1.6, 1.1, 0], d, .8), f.line([K(t0 + .15, 21), K(t0 + .18, 10), K(t0 + .13, 2)], [0, 1.2, 0], tone(cuff, .45), .7), f.line([K(t0 + .16, -22), K(t0 + .2, -11), K(t0 + .13, -2)], [0, 1.2, 0], tone(cuff, .45), .7)] });
  if (o.steel) f.put(trim(f, [K(t0 + .04, -19), K(t0 + .12, 0), K(t0 + .04, 18)], 2.6, GOLD) + trim(f, [K(.8, -15), K(.86, 0), K(.8, 15)], 2.2, GOLD) + f.line([K(t0 + .16, 4), K(.5, 4), K(.78, 3)], [0, 2.4, 0], '#ffffff', .75));
}
const armPath = (A, g = 1) => { const U = (t, s) => A.U(t, s * g), F = (t, s) => A.F(t, s * g); return S([U(-.12, 10), U(.2, 15), U(.7, 13.5), U(1, 12), F(.3, 12), F(1, 9), F(1, -9), F(.3, -12), U(1, -12), U(.7, -13.5), U(.2, -15), U(-.12, -10)]); };
function sleeve(f, A, c, slim) {
  const U = A.U, F = A.F, d = tone(c, -.5);
  f.form(armPath(A, slim ? .88 : 1), { base: f.lin(U(.5, -15), U(.5, 15), [[0, c], [1, tone(c, -.12)]]), c, tex: 'cloth', vol: [8, 5], marks: [
    f.line([U(.96, 12), U(.9, 2), U(.98, -8)], [.4, 1.8, 0], d, .75), f.line([F(.08, 12), F(.12, 2), F(.06, -7)], [.4, 1.5, 0], d, .65), f.line([U(.72, -13), U(.68, -4), U(.76, 5)], [.4, 1.4, 0], d, .6), f.line([U(.3, 14), U(.4, 5), U(.34, -4)], [.3, 1.3, 0], d, .5)] });
}
function glove(f, A, c, o = {}) {
  const F = A.F, d = tone(c, -.5), a = o.from || .22;
  f.form(S([F(a, 15.5, 1), F(.6, 12), F(1.02, 9.5, 1), F(1.02, -9.5, 1), F(.6, -12), F(a, -15.5, 1), F(a + .07, 0)]), { base: f.lin(F(.5, -14), F(.5, 14), [[0, tone(c, .12)], [1, tone(c, -.15)]]), c, tex: 'leather', vol: [7, 4], marks: [
    f.line([F(a + .16, 14), F(a + .22, 0), F(a + .16, -14)], [1, 1.4, 1], d, .75), f.line([F(.72, 11), F(.76, 2), F(.7, -5)], [.3, 1.3, 0], d, .6), f.line([F(.9, 9), F(.93, 0), F(.9, -9)], [1, 1.3, 1], d, .7)] });
}
/* closed hand; g = direction (deg) of the thing it grips */
function fist(f, A, skin, ang, o = {}) {
  const u = A.F.u, C = add(A.w, mul(u, 7)), a = dir(ang), M = bone(sub(C, mul(a, 9.5)), add(C, mul(a, 9.5))), ink = mix(tone(skin, -.6), '#3a1710', .6), l = '#b9683f', side = (a[1] * u[0] - a[0] * u[1]) >= 0 ? 1 : -1;
  const s = v => v * side;
  f.form(S([M(-.02, s(-6)), M(-.06, s(3)), M(.08, s(10)), M(.5, s(11.5)), M(.92, s(10)), M(1.05, s(3)), M(1, s(-6)), M(.5, s(-9))]), { base: o.glove || skin, c: o.glove || skin, ink: o.glove ? f.ink : ink, lw: 1.5, vol: [5, 3], sh: o.glove ? null : '#d98a5e', marks: [.27, .5, .73].map(t => f.line([M(t, s(11)), M(t + .02, s(5)), M(t, s(-1))], [1.3, 1, 0], o.glove ? tone(o.glove, -.5) : l, .85)) });
}

/* ---- things to hold ---- */
function sword(f, c, ang, o = {}) {
  const L = o.len || 128, w = o.w || 8.5, u = dir(ang), M = bone(c, add(c, mul(u, L))), st = o.steel || '#b9bfca', br = o.brass || '#d9a441', gr = o.grip || '#5a3524', at = x => x / L;
  f.form(S([M(at(-22), 3.6), M(at(12), 3.6), M(at(12), -3.6), M(at(-22), -3.6)]), { base: gr, tex: 'leather', vol: [3, 2], marks: [-16, -10, -4, 2, 8].map(x => f.line([M(at(x), 4), M(at(x + 3), -4)], [1.1, 1.1], tone(gr, -.5), .8)) });
  f.form(S([M(at(-22), 4), M(at(-27), 5), M(at(-31), 0), M(at(-27), -5), M(at(-22), -4)]), { base: br, vol: [3, 3] });
  const tip = [M(1, 0, 1)], bl = [M(at(13), w * .8, 1), M(.5, w * .78), M(.86, w * .72, 1), M(1, 0, 1), M(.86, -w * .72, 1), M(.5, -w * .78), M(at(13), -w * .8, 1)];
  f.form(S(bl), { base: f.lin(M(.5, -w), M(.5, w), [[0, tone(st, .55)], [.48, tone(st, .12)], [.52, tone(st, -.24)], [1, tone(st, -.02)]]), c: st, vol: [0, 0], tex: 'metal', marks: [
    f.line([M(at(14), 0), M(.6, 0), M(.9, 0)], [2.4, 2, 0], tone(st, -.4), .55), f.line([M(.24, -w * .5), M(.5, -w * .46), M(.8, -w * .4)], [0, 2, 0], '#ffffff', .85), f.soft(S([M(.62, -w), M(.7, -w), M(.62, w), M(.54, w)]), '#ffffff', .6, 1.5)] });
  f.form(S([M(at(9), 17), M(at(13), 19), M(at(17), 15), M(at(15.5), 0), M(at(17), -15), M(at(13), -19), M(at(9), -17), M(at(10), 0)]), { base: br, vol: [3, 3], marks: [f.line([M(at(12.5), -15), M(at(12), 0), M(at(12.5), 15)], [0, 1.6, 0], '#fff2c4', .8)] });
}
function roundShield(f, C, rx, ry, rot, o = {}) {
  const u = dir(rot), v = [-u[1], u[0]], q = (x, y, k) => { const p = [C[0] + u[0] * x * rx + v[0] * y * ry, C[1] + u[1] * x * rx + v[1] * y * ry]; if (k) p.push(1); return p; };
  const ring = (r, dx = 0) => S(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; const p = q(Math.cos(a) * r, Math.sin(a) * r); return [p[0] + dx, p[1]]; }));
  const m = o.metal || '#e9b22e', fc = o.face || m, d = mix(tone(m, -.5), '#6b3208', .4), e = mix(tone(fc, -.42), '#7a3a08', .35);
  f.form(ring(1, 5), { base: tone(m, -.45), vol: [6, 0] });
  f.form(ring(1), { base: f.lin(q(-.6, -.8), q(.7, .8), [[0, tone(m, .42)], [.4, m], [1, tone(m, -.28)]]), c: m, tex: 'metal', vol: [8, 5], marks: [`<path d="${ring(.86)}" fill="${tone(m, -.5)}" opacity=".75"/>`] });
  /* face: domed plate with an engraved crystal and spread wings */
  const eng = (p, w, a = .8) => { const k = p.map(t => q(...t)); return f.line(k.map(t => add(t, [.9, 1.1])), w, tone(fc, .7), a * .6) + f.line(k, w, e, a); };
  const wing = s => { let r = ''; for (let i = 0; i < 6; i++) { const t = i / 5, a0 = lerp(-.2, .2, t), x1 = lerp(.74, .36, t), y1 = lerp(-.36, .42, t); r += eng([[s * .16, a0 * .7 - .02], [s * lerp(.5, .3, t), lerp(-.2, .3, t) + .02], [s * x1, y1]], [2.2, 1.6, .5], .8); }
    r += eng([[s * .14, -.18], [s * .36, -.36], [s * .75, -.38]], [2.4, 2.4, .5], .9) + eng([[s * .74, -.36], [s * .7, .02], [s * .37, .44]], [.6, 1.4, .6], .55); return r; };
  f.form(ring(.83), { base: f.rad(q(-.3, -.36), rx * 1.5, [[0, tone(fc, .5)], [.35, tone(fc, .12)], [.75, fc], [1, tone(fc, -.22)]]), c: fc, lw: 1, ink: d, tex: 'metal', vol: [7, 4], marks: [
    f.soft(S([q(-.5, -.1), q(0, -.5), q(.55, 0), q(0, .55)]), tone(fc, .5), .35, 8), wing(-1), wing(1),
    `<path d="${S([q(0, -.52, 1), q(.17, -.22, 1), q(.17, .2, 1), q(0, .52, 1), q(-.17, .2, 1), q(-.17, -.22, 1)])}" fill="${tone(fc, .28)}" stroke="${e}" stroke-width="1.7"/>`,
    `<path d="${S([q(0, -.52, 1), q(-.17, -.22, 1), q(-.17, .2, 1), q(0, .52, 1), q(-.03, 0, 1)])}" fill="${tone(fc, .62)}" opacity=".7"/>`,
    eng([[0, -.5], [.03, 0], [0, .5]], [.8, 1.5, .8]), eng([[-.17, -.22], [0, -.13], [.17, -.22]], [.8, 1.3, .8]), eng([[-.17, .2], [0, .28], [.17, .2]], [.8, 1.3, .8])] });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2, p = q(Math.cos(a) * .925, Math.sin(a) * .925); f.put(`<circle cx="${R(p[0])}" cy="${R(p[1])}" r="2.5" fill="${tone(m, .35)}" stroke="${d}" stroke-width="1.1"/>`); }
}

/* ---- garment helpers ---- */
const steelPaint = (f, a, b, c) => f.lin(a, b, [[0, tone(c, .62)], [.22, tone(c, .3)], [.5, c], [.76, tone(c, -.3)], [.93, tone(c, -.12)], [1, tone(c, .18)]]);
/* raised metal or braid edging that follows a line */
function trim(f, p, w, c) { const m = p.map(q => [q[0], q[1]]); return f.line(m, [w + 2, w + 2.2, w + 2], mix(tone(c, -.6), f.ink, .5), .95) + f.line(m, [w, w, w], c) + f.line(m.map(q => [q[0] - .3, q[1] - w * .22]), [0, w * .42, 0], tone(c, .7), .9); }
/* hanging cloth: pleated skirt or robe between the belt and a hem line */
function skirtShape(r, k) {
  const B = r.B, t0 = k.t || .79, n = k.n || 6, L = B(t0, -30, 1), Rr = B(t0, 28, 1), x0 = k.x[0], x1 = k.x[1], y = k.y, hem = [];
  for (let i = 0; i <= n; i++) { const u = i / n, e = i === 0 || i === n; hem.push([lerp(x0, x1, u) + (e ? 0 : (i % 2 ? 3 : -3)), y + lerp(0, k.tilt == null ? -9 : k.tilt, u) + Math.sin(u * Math.PI) * (k.sag == null ? 10 : k.sag) + (e ? 0 : i % 2 ? -4 : 3), ...(e ? [1] : [])]); }
  const my = lerp(L[1], y, .5), side = (p, x, f) => [lerp(p[0], x, .4) + f, my];
  return { L, Rr, hem, d: S([L].concat([side(L, x0, k.puff ? -k.puff : 4)], hem, [side(Rr, x1, k.puff || -4)], [Rr])) };
}
function skirtBack(f, r, k) { const q = skirtShape(r, k), x0 = k.x[0], x1 = k.x[1]; f.form(S([[x0 + 3, k.y - 4], [lerp(x0, x1, .3), k.y - 17], [lerp(x0, x1, .7), k.y - 21], [x1 - 3, k.y - 11], [lerp(x0, x1, .7), k.y + 2], [lerp(x0, x1, .3), k.y + 6]]), { base: tone(k.lining || k.c, -.45), vol: [0, 0] }); return q; }
function skirt(f, r, k) {
  const q = skirtShape(r, k), c = k.c, d = tone(c, -.52), l = tone(c, .4), m = [], mid = lerp(q.L[0], q.Rr[0], .5);
  q.hem.slice(1, -1).forEach((h, i) => { const u = (i + 1) / (q.hem.length - 1), top = [lerp(q.L[0], q.Rr[0], u), lerp(q.L[1], q.Rr[1], u) + 8], c1 = [lerp(top[0], h[0], .4), lerp(top[1], h[1], .5)];
    if (i % 2 === 0) m.push(f.soft(S([[top[0], top[1]], [c1[0] + 5, c1[1]], [h[0] + 13, h[1] + 8, 1], [h[0] - 1, h[1] + 8, 1], [c1[0], c1[1]]]), d, .55, 3), f.line([top, c1, [h[0], h[1] + 4]], [.4, 2.2, 1.4], d, .8));
    else m.push(f.soft(brush([[top[0], top[1] + 14], c1, [h[0] - 3, h[1]]], [1, 9, 6]), l, .45, 4)); });
  if (k.panel) { const pc = k.panel, a = k.at || [.42, .66], w0 = [lerp(q.L[0], q.Rr[0], a[0]), q.L[1]], w1 = [lerp(q.L[0], q.Rr[0], a[1]), q.Rr[1]], h0 = [lerp(k.x[0], k.x[1], a[0] - .05), k.y + 22], h1 = [lerp(k.x[0], k.x[1], a[1] + .05), k.y + 18], my = lerp(w0[1], h0[1], .5);
    m.push(`<path d="${S([[...w0, 1], [lerp(w0[0], h0[0], .4), my], [...h0, 1], [...h1, 1], [lerp(w1[0], h1[0], .4), my], [...w1, 1]])}" fill="${f.lin(w0, w1, [[0, tone(pc, .12)], [.6, pc], [1, tone(pc, -.25)]])}"/>`,
      trim(f, [w0, [lerp(w0[0], h0[0], .4), my], h0], 3.4, k.trim), trim(f, [w1, [lerp(w1[0], h1[0], .4), my], h1], 3.4, k.trim)); if (k.sign) m.push(k.sign([lerp(h0[0], h1[0], .5), lerp(w0[1], h0[1], .62)])); }
  if (k.trim) m.push(trim(f, q.hem.map(h => [h[0], h[1] - 6]), 3.6, k.trim)); if (k.band) m.push(f.line(q.hem.map(h => [h[0], h[1] - 13]), [1.4, 1.4], k.band, .8));
  f.form(q.d, { base: f.lin([q.L[0] - 10, 0], [q.Rr[0] + 24, 0], [[0, tone(c, .16)], [.5, c], [1, tone(c, -.22)]]), c, tex: 'cloth', vol: [14, 7], marks: m });
}
/* cape blown to the left */
function cape(f, r, k) {
  const T = r.T, w = k.wind || 0, L = k.len || 1.7, c = k.c, d = tone(c, -.55), at = (t, s, x) => { const p = T(t, s); p[0] -= w * Math.max(0, t) * .9; if (x) p.push(1); return p; };
  const P = [at(.02, -10), at(.12, -38), at(L * .5, -72), at(L * .86, -112), at(L, -138, 1), at(L * 1.03, -112), at(L * .97, -92, 1), at(L * 1.08, -66), at(L * 1.03, -44, 1), at(L * 1.12, -20), at(L * 1.05, 4, 1), at(L * .6, 16), at(.12, 28)];
  f.form(S(P), { base: f.lin(at(.4, -80), at(.5, 20), [[0, tone(c, .06)], [1, tone(c, -.3)]]), c, tex: 'cloth', vol: [14, 6], marks: [
    ...[[-26, -96, 1], [-18, -48, 1], [-4, -6, 1]].map(q => f.line([at(.2, q[0]), at(L * .55, lerp(q[0], q[1], .5)), at(L * 1.02, q[1])], [.6, 3, 1.6], d, .7)),
    ...[[-34, -118], [-22, -72], [-10, -28]].map(q => f.soft(brush([at(.25, q[0]), at(L * .55, lerp(q[0], q[1], .52)), at(L, q[1])], [2, 10, 8]), tone(c, .4), .42, 4)), k.trim ? trim(f, P.slice(4, 11).map(q => [q[0], q[1] - 5]), 3, k.trim) : ''] });
}
/* bodice shared by all jobs */
const bodice = (r, t1, top) => { const B = r.B; return S([B(-.02, -15), B(.07, -30), B(.17, -40), B(.36, -35), B(.62, -28), B(t1, -30, 1), B(t1 + .04, 0), B(t1, 28, 1), B(.62, 27), B(.36, 33), B(.17, 35), B(.07, 26), B(-.02, 15, 1), B(top == null ? .24 : top, 6, 1)]); };
const bellSleeve = (f, A, c, tr, o = {}) => { /* wide sleeve: falls straight down from the forearm */
  const U = A.U, F = A.F, w = A.w, dr = o.drop || 30, u = F.u, d = tone(c, -.52), e1 = F(.9, 11), e2 = F(.92, -11), low = [e1, e2].sort((a, b) => b[1] - a[1])[0], hi = low === e1 ? e2 : e1, sd = low === e1 ? 1 : -1;
  const p1 = [w[0] - u[0] * 4 + (o.dx || 0), low[1] + dr], p2 = add(F(.35, sd * 13), [0, dr * .72]);
  f.form(S([[...hi, 1], [hi[0] + u[0] * 3, lerp(hi[1], p1[1], .4)], [...p1, 1], p2, F(.05, sd * 14), F(.2, -sd * 11)]), { base: tone(o.lining || c, -.4), vol: [0, 0] });
  f.form(S([U(-.14, 11), U(.25, 16), U(.75, 15), F(.02, 15 * 1), F(.3, sd > 0 ? 17 : 13), ...(sd > 0 ? [[p2[0], p2[1]], [...p1, 1], [lerp(p1[0], hi[0], .5) - u[0] * 8, lerp(p1[1], hi[1], .5)], [...hi, 1], F(.4, -13)] : [F(.4, 13), [...hi, 1], [lerp(p1[0], hi[0], .5) - u[0] * 8, lerp(p1[1], hi[1], .5)], [...p1, 1], [p2[0], p2[1]], F(.1, -15)]), U(.9, -14), U(.4, -16), U(-.14, -11)]), { base: c, tex: 'cloth', vol: [10, 6], marks: [
    trim(f, [hi, [lerp(p1[0], hi[0], .5) - u[0] * 8, lerp(p1[1], hi[1], .5)], p1].map(q => [q[0] - u[0] * 4, q[1] - u[1] * 4]), 3.2, tr),
    f.line([U(.9, -13), U(.86, -2), U(.96, 9)], [.4, 1.9, 0], d, .75), f.line([F(.3, -sd * 11), F(.38, 0), add(F(.55, sd * 8), [0, dr * .4])], [.4, 2, 0], d, .65), f.line([F(.1, -sd * 8), F(.14, 3), add(F(.3, sd * 8), [0, dr * .5])], [.4, 1.8, 0], d, .6)] });
};
/* short cape over both shoulders */
function mantle(f, r, c, tr, k = {}) {
  const B = r.B, d = tone(c, -.52), hem = [B(.36, -54, 1), B(.46, -34), B(.4, -18, 1), B(.52, 0), B(.42, 14, 1), B(.44, 30), B(.32, 47, 1)];
  f.form(S([B(-.1, -14), B(-.02, -26), B(.1, -43), ...hem, B(.1, 38), B(-.02, 24), B(-.1, 14), B(.03, 3)]), { base: c, tex: 'cloth', vol: [10, 6], marks: [
    trim(f, hem.map(q => [q[0], q[1] - 4]), 3.2, tr), f.line([B(0, -18), B(.18, -20), B(.4, -18)], [.4, 2.2, 1], d, .75), f.line([B(.03, 14), B(.2, 14), B(.42, 14)], [.4, 2.2, 1], d, .75), f.line([B(.02, -24), B(.16, -36), B(.34, -46)], [.4, 1.8, .4], d, .55), f.line([B(.06, 26), B(.18, 32), B(.32, 38)], [.4, 1.8, .4], d, .55), k.marks || ''] });
  f.form(S([B(-.14, -14), B(-.08, -23), B(.05, -18), B(.13, 3), B(.05, 20), B(-.08, 21), B(-.14, 13), B(-.02, 3)]), { base: k.collar || tone(c, .12), tex: 'cloth', vol: [5, 4] });
}
function jewel(f, p, s, c, m) { const q = (x, y) => [p[0] + x * s, p[1] + y * s, 1]; f.form(S([q(0, -1.35), q(1.05, 0), q(0, 1.35), q(-1.05, 0)]), { base: m, vol: [2.5, 2], lw: 1.4 });
  f.form(S([q(0, -.9), q(.68, 0), q(0, .9), q(-.68, 0)]), { base: f.lin(q(-.5, -.7), q(.5, .8), [[0, tone(c, .75)], [.4, c], [1, tone(c, -.45)]]), c, lw: .7, vol: [0, 0], marks: [`<path d="${S([q(0, -.8), q(.2, -.1), q(-.55, 0)])}" fill="#fff" opacity=".75"/>`] }); }
const glow = (f, p, s, c, o = .7) => f.put(`<circle cx="${R(p[0])}" cy="${R(p[1])}" r="${s}" fill="${f.rad(p, s, [[0, '#ffffff', o], [.25, tone(c, .55), o * .75], [.6, c, o * .28], [1, c, 0]])}"/>`);
const spark = (p, s, c = '#ffffff', o = 1) => `<path d="M${R(p[0])},${R(p[1] - s)}Q${R(p[0] + s * .1)},${R(p[1] - s * .1)} ${R(p[0] + s * .72)},${R(p[1])}Q${R(p[0] + s * .1)},${R(p[1] + s * .1)} ${R(p[0])},${R(p[1] + s)}Q${R(p[0] - s * .1)},${R(p[1] + s * .1)} ${R(p[0] - s * .72)},${R(p[1])}Q${R(p[0] - s * .1)},${R(p[1] - s * .1)} ${R(p[0])},${R(p[1] - s)}Z" fill="${c}" opacity="${o}"/>`;
/* open hand, fingers along ang */
function palm(f, A, skin, ang, o = {}) {
  const M = bone(add(A.w, mul(A.F.u, 1)), add(add(A.w, mul(A.F.u, 1)), mul(dir(ang), 24))), s = v => v * (o.flip ? -1 : 1), ink = mix(tone(skin, -.6), '#3a1710', .6);
  f.form(S([M(-.06, s(-6)), M(.4, s(-8)), M(.78, s(-7.5)), M(1.02, s(-5.2)), M(1.06, s(-2)), M(1.14, s(1)), M(1.06, s(4)), M(.96, s(6.5)), M(.6, s(8)), M(.7, s(13)), M(.52, s(15.5)), M(.3, s(11)), M(-.06, s(6.5))]), { base: skin, ink, lw: 1.4, vol: [4, 3], sh: '#d98a5e', marks: [f.line([M(1.02, s(-3.4)), M(.62, s(-3))], [1.2, .3], '#b9683f', .85), f.line([M(1.1, s(-.4)), M(.62, s(.4))], [1.2, .3], '#b9683f', .85), f.line([M(1.02, s(3.4)), M(.62, s(3.6))], [1.2, .3], '#b9683f', .85)] });
}
/* long shaft; c = grip point, back/fore = length on both sides */
function shaft(f, c, ang, back, fore, col, w = 4) { const u = dir(ang), M = bone(sub(c, mul(u, back)), add(c, mul(u, fore))), n = 6; const e = [], g2 = []; for (let i = 0; i <= n; i++) { const t = i / n, b = (i % 2 ? .5 : -.4); e.push(M(t, w + b)); g2.unshift(M(t, -w + b)); }
  f.form(S(e.concat(g2)), { base: f.lin(M(.5, -w), M(.5, w), [[0, tone(col, .3)], [.5, col], [1, tone(col, -.35)]]), c: col, tex: 'leather', vol: [2, 0], marks: [f.line([M(.05, -1), M(.4, .6), M(.95, -.6)], [.4, 1.1, .4], tone(col, -.5), .7)] }); return M; }

/* ---- the five jobs ---- */
const GOLD = '#dcab42', STEEL = '#aab2c0';
const JOBS = {
  beginner(f, r, o) {
    const T = r.T, B = r.B, G = r.girl, blue = '#4f7fb8', lea = '#7b5038', dark = '#4a372e', lin = '#efe3cb', pant = '#4b403c', bt = '#7d4d30', w = o.wind || 0;
    f.form(S([T(.06, -8, 1), T(.05, -34), T(.02, -62), T(.14, -92 - w), T(.1, -112 - w, 1), T(.24, -104 - w), T(.3, -108 - w, 1), T(.28, -78), T(.2, -50), T(.2, -20, 1)]), { base: tone(blue, -.12), tex: 'cloth', vol: [8, 5], marks: [f.line([T(.1, -30), T(.14, -60), T(.2, -96)], [.6, 2, 0], tone(blue, -.5), .7), f.line([T(.06, -40), T(.08, -66), T(.14, -96)], [0, 1.6, 0], tone(blue, .4), .6)] });
    trousers(f, r.fl, tone(pant, -.14), { slim: G }); boot(f, r.fl, tone(bt, -.12), { slim: G });
    sleeve(f, r.fa, tone(lin, -.1), G); glove(f, r.fa, dark);
    trousers(f, r.nl, pant, { pad: '#75665d', slim: G }); boot(f, r.nl, bt, { slim: G });
    f.form(S([B(.78, 0, 1), T(1, 4), T(1.27, 8, 1), T(1.32, 26), T(1.22, 43, 1), T(1, 34), B(.78, 27, 1)]), { base: tone(lea, -.1), tex: 'leather', vol: [9, 5], marks: [f.line([T(.9, 18), T(1.08, 21), T(1.26, 26)], [.4, 1.8, 0], tone(lea, -.5), .7)] });
    f.form(S([B(.78, -29, 1), T(1, -35), T(1.3, -48, 1), T(1.38, -22), T(1.33, 6, 1), T(1.05, 6), B(.78, 7, 1)]), { base: lea, tex: 'leather', vol: [10, 6], marks: [f.line([T(.88, -20), T(1.08, -24), T(1.32, -32)], [.4, 2, 0], tone(lea, -.5), .7), f.line([T(.9, -6), T(1.1, -8), T(1.28, -10)], [.4, 1.7, 0], tone(lea, -.5), .6), f.line([T(1.25, -45), T(1.325, -22), T(1.28, 5)], [1, 1.3, 1], tone(lea, .4), .5)] });
    neck(f, r, o);
    f.form(bodice(r, .84), { base: f.lin(T(.4, -36), T(.4, 34), [[0, tone(lea, .1)], [.6, lea], [1, tone(lea, -.2)]]), c: lea, tex: 'leather', vol: [11, 6], marks: [
      f.line([T(.25, 6), T(.5, 7), T(.86, 6)], [2.2, 1.9, 1.6], tone(lea, -.6), .9), f.line([T(.25, 4), T(.5, 4.6), T(.84, 3.6)], [0, 1.2, 0], tone(lea, .45), .7),
      ...[.33, .45, .57, .69].map(t => f.line([T(t, -1), T(t + .035, 6), T(t + .005, 14)], [2.4, 1.8, 2.4], '#d9c29a', .95)),
      f.line([B(.3, -32), B(.4, -20), B(.55, -16)], [.4, 2, 0], tone(lea, -.5), .7), f.line([B(.74, -27), B(.66, -16), B(.7, -8)], [.4, 1.8, 0], tone(lea, -.5), .6), f.line([B(.34, 32), B(.42, 24), B(.55, 21)], [.4, 1.7, 0], tone(lea, -.5), .6), f.line([B(.76, 25), B(.7, 18), B(.72, 12)], [.4, 1.6, 0], tone(lea, -.5), .6)] });
    belt(f, r, dark, '#d2a24a');
    f.form(S([T(-.1, -21), T(-.02, -29), T(.1, -27), T(.2, -12), T(.25, 4), T(.18, 20), T(.05, 27), T(-.07, 21), T(-.02, 8), T(0, -6)]), { base: blue, tex: 'cloth', vol: [8, 6], marks: [f.line([T(-.04, -24), T(.08, -14), T(.13, 4), T(.02, 22)], [.5, 2, 1.6, 0], tone(blue, -.5), .75), f.line([T(.05, -25), T(.16, -10), T(.19, 5)], [.4, 1.6, 0], tone(blue, -.5), .65), f.line([T(-.01, -25), T(.1, -11), T(.15, 5), T(.08, 20)], [0, 1.4, 1.2, 0], tone(blue, .5), .6)] });
    head(f, r, o, G ? h => ribbon(h, blue) : null);
    roundShield(f, add(r.fa.w, [4, 4]), 50, 56, -6, {});
    sleeve(f, r.na, lin, G); cap(f, r.na, dark, r); glove(f, r.na, dark); sword(f, add(r.na.w, mul(r.na.F.u, 7)), r.p.sword); fist(f, r.na, o.skin, r.p.sword);
  },

  fighter(f, r, o) {
    const T = r.T, B = r.B, G = r.girl, red = '#b8322f', st = STEEL, und = '#4c4350';
    cape(f, r, { c: red, len: 1.66, wind: o.wind || 0, trim: GOLD });
    const legs = (L, k) => { trousers(f, L, tone(und, k), { slim: G }); boot(f, L, tone('#8b94a5', k), { top: .1, cuff: 0, slim: G, steel: 1 }); poleyn(f, L, tone(st, k)); };
    legs(r.fl, -.12);
    sleeve(f, r.fa, tone(und, -.1), G); gauntlet(f, r.fa, tone(st, -.1)); pauldron(f, r.fa, tone(st, -.08));
    legs(r.nl, 0);
    /* tassets left and right, tabard in the middle */
    const plate = (a, k) => f.form(S(a), { base: steelPaint(f, a[1], a[3], tone(st, k)), c: st, tex: 'metal', vol: [6, 3], marks: [trim(f, [a[2], a[3], a[4]].map(q => [q[0], q[1] - 4]), 2.6, GOLD), f.line([a[0], [lerp(a[1][0], a[5][0], .4), a[1][1]], a[2]], [0, 2, 0], '#ffffff', .6)] });
    plate([B(.78, 10, 1), T(1, 14), T(1.16, 16, 1), T(1.22, 34), T(1.12, 45, 1), T(.95, 36), B(.78, 28, 1)], -.1);
    f.form(S([B(.8, -11, 1), T(1.05, -13), T(1.46, -20, 1), T(1.54, -2), T(1.45, 18, 1), T(1.05, 17), B(.8, 16, 1)]), { base: f.lin(T(1, -14), T(1, 18), [[0, tone(red, .14)], [1, tone(red, -.18)]]), c: red, tex: 'cloth', vol: [8, 5], marks: [f.line([T(.9, -2), T(1.15, -4), T(1.46, -6)], [.6, 2.2, 1], tone(red, -.55), .75), f.line([T(.9, 9), T(1.15, 9), T(1.44, 8)], [.6, 1.8, .8], tone(red, -.55), .65), trim(f, [T(1.41, -20), T(1.49, -2), T(1.4, 18)], 3, GOLD), trim(f, [T(.8, -10), T(1.05, -12), T(1.46, -18)], 2, GOLD), trim(f, [T(.8, 15), T(1.05, 16), T(1.45, 16)], 2, GOLD)] });
    plate([B(.78, -30, 1), T(1, -42), T(1.2, -55, 1), T(1.28, -32), T(1.2, -10, 1), T(.98, -8), B(.78, -8, 1)], .02);
    neck(f, r, o);
    f.form(bodice(r, .84, .1), { base: f.lin(T(.3, -38), T(.5, 34), [[0, tone(st, .5)], [.3, tone(st, .2)], [.52, st], [.78, tone(st, -.3)], [1, tone(st, -.05)]]), c: st, tex: 'metal', vol: [10, 4], marks: [
      f.soft(S([B(.2, -28), B(.34, -24), B(.5, -12), B(.36, -6), B(.2, -12)]), '#ffffff', .75, 4), f.line([B(.12, 5), T(.45, 8), B(.84, 5)], [.6, 2.2, .8], tone(st, -.55), .8), f.line([B(.14, 2.6), T(.45, 5.4), B(.82, 2.6)], [0, 1.8, 0], '#ffffff', .9),
      f.line([B(.56, -30), B(.68, -14), B(.66, 5), B(.68, 18), B(.58, 28)], [.6, 2.2, 1.8, 1.8, .5], tone(st, -.55), .75), f.line([B(.59, -30), B(.71, -14), B(.69, 5), B(.71, 18), B(.61, 28)], [0, 1.4, 1, 1, 0], '#ffffff', .7),
      trim(f, [B(.0, -18), B(.13, -10), B(.18, 5), B(.12, 15), B(.0, 18)], 3, GOLD)] });
    jewel(f, T(.36, 6), 9, '#d8313a', GOLD);
    belt(f, r, '#5a2630', GOLD);
    f.form(S([T(-.13, -16), T(-.05, -25), T(.07, -19), T(.14, 4), T(.06, 19), T(-.06, 21), T(-.13, 14), T(-.02, 4)]), { base: red, tex: 'cloth', vol: [6, 5], marks: [f.line([T(-.04, -20), T(.06, -6), T(.04, 16)], [.4, 1.8, 0], tone(red, -.5), .7)] });
    head(f, r, o, G ? h => circlet(h, GOLD, '#d8313a') : null);
    heater(f, add(r.fa.w, [6, 8]), 48, 66, -4, st, red);
    sleeve(f, r.na, und, G); gauntlet(f, r.na, st); sword(f, add(r.na.w, mul(r.na.F.u, 7)), r.p.sword, { len: G ? 168 : 180, w: G ? 11 : 13, grip: '#6a2430' }); fist(f, r.na, o.skin, r.p.sword, { glove: '#8b94a5' }); pauldron(f, r.na, st, 1);
  },

  ranger(f, r, o) {
    const T = r.T, B = r.B, G = r.girl, gr = '#4a7c46', dg = '#335c3a', lea = '#7a5232', tan = '#a9794a', pant = '#5b4c3c';
    cape(f, r, { c: dg, len: 1.18, wind: o.wind || 0 });
    /* quiver */
    const Q = bone(T(.62, -30), T(-.2, -66)); [[-6, '#e9e2cf'], [0, '#d9694a'], [6, '#e9e2cf']].forEach((q, i) => { const a = Q(.9, q[0]), b = Q(1.4 + (i % 2) * .08, q[0] * 1.5), u = unit(sub(b, a)), n = [-u[1], u[0]], at = (t, s) => [lerp(a[0], b[0], t) + n[0] * s, lerp(a[1], b[1], t) + n[1] * s];
      f.put(f.line([a, b], [2.6, 2.6], f.ink)); f.form(S([at(.45, 1), at(.62, 6), at(1, 6.5), at(.94, 0), at(1, -6.5), at(.62, -6), at(.45, -1)]), { base: q[1], vol: [3, 2], lw: 1.3, marks: [f.line([at(.4, 0), at(1, 0)], [1.2, 1.2], tone(q[1], -.5), .8)] }); });
    f.form(S([Q(0, 9), Q(.5, 11.5), Q(1, 13, 1), Q(1.03, 0), Q(1, -13, 1), Q(.5, -11.5), Q(0, -9)]), { base: lea, tex: 'leather', vol: [7, 4], marks: [trim(f, [Q(.9, 13), Q(.93, 0), Q(.9, -13)], 3, GOLD)] });
    trousers(f, r.fl, tone(pant, -.12), { slim: G }); boot(f, r.fl, tone(lea, -.14), { top: .16, slim: G });
    sleeve(f, r.fa, tone('#d9d3b0', -.08), G); glove(f, r.fa, lea);
    trousers(f, r.nl, pant, { slim: G }); boot(f, r.nl, lea, { top: .16, slim: G });
    /* leaf-cut tunic */
    const leaf = (a, b, c, k) => f.form(S([[...a, 1], [lerp(a[0], c[0], .55) - k[1], lerp(a[1], c[1], .55)], [...c, 1], [lerp(b[0], c[0], .55) + k[1], lerp(b[1], c[1], .5)], [...b, 1]]), { base: k[0], tex: 'cloth', vol: [8, 5], marks: [f.line([[lerp(a[0], b[0], .5), lerp(a[1], b[1], .5) + 6], [lerp(lerp(a[0], b[0], .5), c[0], .5) + 1, lerp(a[1], c[1], .5)], c], [.6, 2, .6], tone(k[0], -.5), .75), f.line([[a[0] + 3, a[1] + 8], [lerp(a[0], c[0], .55) - k[1] + 4, lerp(a[1], c[1], .55)], [c[0] - 1, c[1] - 5]], [0, 1.5, 0], tone(k[0], .5), .6)] });
    leaf(B(.8, 6), B(.8, 28), T(1.34, 34), [tone(dg, -.05), 11]); leaf(B(.8, -30), B(.8, -4), T(1.4, -44), [tone(dg, .05), 9]); leaf(B(.8, -20), B(.8, 20), T(1.5, 0), [gr, 13]);
    neck(f, r, o);
    f.form(bodice(r, .84), { base: f.lin(T(.4, -36), T(.4, 34), [[0, tone(gr, .12)], [.6, gr], [1, tone(gr, -.2)]]), c: gr, tex: 'cloth', vol: [11, 6], marks: [
      `<path d="${S([B(.3, -40, 1), B(.36, -14), B(.42, 6), B(.36, 22), B(.3, 38, 1), B(.95, 34, 1), B(.95, -36, 1)])}" fill="${tan}"/>`, f.line([B(.3, -38), B(.36, -14), B(.42, 6), B(.36, 22), B(.3, 36)], [1.6, 2, 1.8, 1.8, 1.6], tone(tan, -.6), .9), f.line([B(.33, -38), B(.39, -14), B(.45, 6), B(.39, 22), B(.33, 36)], [0, 1.4, 1.2, 1.2, 0], tone(tan, .5), .7),
      f.line([T(.44, 6), T(.65, 7), T(.86, 6)], [1.8, 1.8, 1.4], tone(tan, -.6), .85), ...[.5, .6, .7].map(t => f.line([T(t, -1), T(t + .03, 6), T(t, 13)], [2, 1.5, 2], '#f0e2bd', .95)),
      f.soft(S([B(.3, 50), B(.95, 50), B(.95, 14), B(.55, 22)]), tone(tan, -.5), .45, 5)] });
    f.put(trim(f, [B(.05, 24), T(.42, -4), B(.8, -27)], 5, lea)); belt(f, r, '#5a3a24', GOLD);
    mantle(f, r, gr, '#c9b06a', { collar: dg }); jewel(f, T(.09, 4), 6.5, '#3fbf8a', GOLD);
    head(f, r, o, h => featherCap(h, gr));
    bow(f, r, o);
    sleeve(f, r.na, '#d9d3b0', G); glove(f, r.na, lea); fist(f, r.na, o.skin, 90);
  },

  spellcaster(f, r, o) {
    const T = r.T, B = r.B, G = r.girl, pur = '#6a4a9c', dk = '#45306e', lav = '#cdbbe6', bt = '#56406e';
    const sk = G ? { c: pur, x: [-66, 64], y: -92, n: 8, trim: GOLD, lining: '#3a2560', panel: lav, band: '#e9d9a0' } : { c: pur, x: [-84, 80], y: -34, n: 8, trim: GOLD, lining: '#3a2560', panel: lav, band: '#e9d9a0', tilt: -7 };
    sk.sign = p => spark([p[0], p[1]], 11, '#8a62c4', .85) + spark([p[0] - 1, p[1] + 26], 7, '#8a62c4', .7);
    cape(f, r, { c: dk, len: G ? 1.45 : 1.7, wind: (o.wind || 0) - 26 }); skirtBack(f, r, sk);
    boot(f, r.fl, tone(bt, -.1), { top: G ? .4 : .66, cuff: 0, slim: G }); boot(f, r.nl, bt, { top: G ? .4 : .66, cuff: 0, slim: G });
    bellSleeve(f, r.fa, tone(pur, -.1), GOLD, { drop: 30, lining: lav });
    skirt(f, r, sk); neck(f, r, o);
    f.form(bodice(r, .84), { base: f.lin(T(.4, -36), T(.4, 34), [[0, tone(pur, .14)], [.6, pur], [1, tone(pur, -.22)]]), c: pur, tex: 'cloth', vol: [11, 6], marks: [`<path d="${S([B(.2, -6, 1), B(.86, -4, 1), B(.86, 16, 1), B(.2, 16, 1)])}" fill="${lav}"/>`, trim(f, [B(.2, -7), B(.5, -4), B(.86, -4)], 3, GOLD), trim(f, [B(.2, 17), B(.5, 15), B(.86, 15)], 3, GOLD), f.line([B(.45, -28), B(.6, -16), B(.8, -12)], [.4, 1.9, 0], tone(pur, -.5), .7), f.line([B(.45, 28), B(.62, 21), B(.8, 20)], [.4, 1.7, 0], tone(pur, -.5), .6)] });
    belt(f, r, dk, GOLD); bellSleeve(f, r.na, pur, GOLD, { drop: 34, lining: lav }); palm(f, r.na, o.skin, -112, { flip: 1 }); mantle(f, r, dk, GOLD, { collar: pur, marks: spark(B(.22, -34), 6, '#e9d58a', .9) + spark(B(.24, 30), 5, '#e9d58a', .8) }); jewel(f, T(.1, 4), 7.5, '#4fc8e8', GOLD);
    head(f, r, o, h => h.group('transform="translate(0 -6) scale(.93)"', () => witchHat(h, pur, GOLD)));
    /* staff in the far hand, spell in the near one */
    const c = add(r.fa.w, mul(r.fa.F.u, 6)), a = r.p.sword, M = shaft(f, c, a, 150, 104, '#6b4630', 4.2), u = dir(a); crystalTop(f, add(c, mul(u, 104)), a, '#a06cf0'); fist(f, r.fa, o.skin, a);
    if (!o.noFx) { const p = add(r.na.w, [-16, -50]); glow(f, p, 52, '#9a5cff', .85); f.put(orb(f, p, 17, '#9a5cff')); }
  },

  supporter(f, r, o) {
    const T = r.T, B = r.B, G = r.girl, wh = '#efe9df', gd = GOLD, tl = '#4f9aa8', bt = '#cbb894';
    const sk = { c: wh, x: G ? [-80, 76] : [-76, 72], y: G ? -52 : -40, n: 8, trim: gd, lining: '#b9a987', panel: tl, band: gd, tilt: -8, at: [.4, .66] };
    sk.sign = p => `<path d="${S([[p[0], p[1] - 17, 1], [p[0] + 4, p[1] - 4, 1], [p[0] + 12, p[1], 1], [p[0] + 4, p[1] + 4, 1], [p[0], p[1] + 17, 1], [p[0] - 4, p[1] + 4, 1], [p[0] - 12, p[1], 1], [p[0] - 4, p[1] - 4, 1]])}" fill="#f0d387" stroke="#8a6a20" stroke-width=".8"/>`;
    cape(f, r, { c: '#dcd3c4', len: 1.6, wind: (o.wind || 0) - 30, trim: gd }); skirtBack(f, r, sk);
    boot(f, r.fl, tone(bt, -.1), { top: G ? .4 : .66, cuff: 0, slim: G }); boot(f, r.nl, bt, { top: G ? .4 : .66, cuff: 0, slim: G });
    bellSleeve(f, r.fa, tone(wh, -.07), gd, { drop: 28, lining: tl });
    skirt(f, r, sk); neck(f, r, o);
    f.form(bodice(r, .84), { base: f.lin(T(.4, -36), T(.4, 34), [[0, tone(wh, .2)], [.6, wh], [1, tone(wh, -.14)]]), c: wh, tex: 'cloth', vol: [11, 6], marks: [`<path d="${S([B(.2, -7, 1), B(.86, -6, 1), B(.86, 17, 1), B(.2, 17, 1)])}" fill="${tl}"/>`, trim(f, [B(.2, -8), B(.5, -6), B(.86, -6)], 3, gd), trim(f, [B(.2, 18), B(.5, 16), B(.86, 17)], 3, gd), f.line([B(.45, -28), B(.6, -16), B(.8, -12)], [.4, 1.9, 0], tone(wh, -.4), .7), f.line([B(.45, 28), B(.62, 22), B(.8, 21)], [.4, 1.7, 0], tone(wh, -.4), .6)] });
    belt(f, r, '#a5793a', gd); bellSleeve(f, r.na, wh, gd, { drop: 32, lining: tl }); mantle(f, r, wh, gd, { collar: tl }); jewel(f, T(.1, 4), 8, '#4fd0c0', gd);
    head(f, r, o, h => h.group('transform="translate(-3 -82) rotate(-5) scale(.78)"', () => crown(h, gd, '#4fd0c0')));
    palm(f, r.fa, o.skin, -52, {});
    if (!o.noFx) { const p = add(r.fa.w, [24, -48]); glow(f, p, 50, '#ffcf5a', .9); f.put(spark(p, 24, '#fff6d0') + spark(add(p, [-26, 20]), 8, '#fff2b8', .9) + spark(add(p, [22, 24]), 6, '#fff2b8', .8) + spark(add(p, [20, -24]), 9, '#fff2b8', .9)); }
    const a = r.p.sword, c = add(r.na.w, mul(r.na.F.u, 6)), u = dir(a); shaft(f, c, a, 150, 112, '#d3a243', 4); starTop(f, add(c, mul(u, 112)), a, gd, '#4fd0c0'); fist(f, r.na, o.skin, a);
  }
};

/* ---- armour ---- */
function poleyn(f, L, c) { const u = unit(add(L.T.u, L.S.u)), M = bone(sub(L.k, mul(u, 18)), add(L.k, mul(u, 18))); f.form(S([M(0, -14), M(-.04, 6), M(.14, 19), M(.5, 25, 1), M(.86, 18), M(1.04, 5), M(1, -14), M(.5, -17)]), { base: steelPaint(f, M(.1, -16), M(.9, 22), c), c, tex: 'metal', vol: [6, 3], marks: [f.line([M(.2, -14), M(.42, 4), M(.5, 24)], [0, 2.2, .4], '#ffffff', .7), f.line([M(.76, -14), M(.66, 4), M(.52, 24)], [.4, 1.8, .4], tone(c, -.55), .7)] }); }
function gauntlet(f, A, c) { const F = A.F; f.form(S([F(.12, 18, 1), F(.5, 13), F(1.03, 10.5, 1), F(1.03, -10.5, 1), F(.5, -13), F(.12, -18, 1), F(.22, 0)]), { base: steelPaint(f, F(.5, -14), F(.5, 14), c), c, tex: 'metal', vol: [5, 2], marks: [trim(f, [F(.2, 17), F(.29, 0), F(.2, -17)], 2.6, GOLD), f.line([F(.62, 12), F(.68, 0), F(.62, -12)], [1, 1.8, 1], tone(c, -.55), .8), f.line([F(.82, 11), F(.87, 0), F(.82, -11)], [1, 1.6, 1], tone(c, -.55), .7), f.line([F(.4, -6), F(.7, -5), F(.95, -4)], [0, 2, 0], '#ffffff', .8)] }); }
function pauldron(f, A, c, big) { const U = A.U, k = big ? 1.12 : 1; [[.5, 18, .3], [.3, 21, .1], [.08, 23, -.3]].forEach((q, i) => f.form(S([U(q[2], 10 * k), U(q[2] + .1, 19 * k), U(q[0], q[1] * k, 1), U(q[0] + .08, 0), U(q[0], -q[1] * k, 1), U(q[2] + .1, -18 * k), U(q[2], -9 * k)]), { base: steelPaint(f, U(-.2, -20), U(.4, 20), c), c, tex: 'metal', vol: [6, 3], marks: [trim(f, [U(q[0] - .07, q[1] * k), U(q[0] + .01, 0), U(q[0] - .07, -q[1] * k)], 2.4, GOLD), i === 2 ? f.soft(S([U(-.2, -10), U(-.05, -14), U(0, -4), U(-.16, 0)]), '#ffffff', .9, 2) : ''] })); }
function heater(f, C, w, h, rot, st, red) {
  const u = dir(rot), v = [-u[1], u[0]], q = (x, y, k) => { const p = [C[0] + u[0] * x * w + v[0] * y * h, C[1] + u[1] * x * w + v[1] * y * h]; if (k) p.push(1); return p; };
  const sh = (s, dx = 0) => S([q(-s, -.82 * s, 1), q(-.4 * s, -.86 * s), q(0, -1 * s, 1), q(.4 * s, -.86 * s), q(s, -.82 * s, 1), q(1.0 * s, 0), q(.62 * s, .62 * s), q(0, 1.05 * s, 1), q(-.62 * s, .62 * s), q(-1.0 * s, 0)].map(p => [p[0] + dx, p[1], ...(p[2] ? [1] : [])]));
  f.form(sh(1, 6), { base: tone(st, -.5), vol: [0, 0] }); f.form(sh(1), { base: steelPaint(f, q(-.8, -.8), q(.8, .8), GOLD), c: GOLD, tex: 'metal', vol: [7, 4] });
  f.form(sh(.86), { base: f.lin(q(-.7, -.7), q(.6, .7), [[0, tone(st, .6)], [.4, tone(st, .15)], [1, tone(st, -.3)]]), c: st, lw: 1.1, tex: 'metal', vol: [8, 4], marks: [
    `<path d="${S([q(-.17, -1, 1), q(.17, -1, 1), q(.15, 1.1, 1), q(-.15, 1.1, 1)])}" fill="${red}"/><path d="${S([q(-1, -.42, 1), q(1, -.42, 1), q(1, -.1, 1), q(-1, -.1, 1)])}" fill="${red}"/>`,
    trim(f, [q(-.17, -1), q(-.16, -.42)], 1.8, GOLD), trim(f, [q(.17, -1), q(.17, -.42)], 1.8, GOLD), trim(f, [q(-1, -.42), q(-.17, -.42)], 1.8, GOLD), trim(f, [q(.17, -.42), q(1, -.42)], 1.8, GOLD), trim(f, [q(-1, -.1), q(-.17, -.1), q(-.15, 1)].slice(0, 2), 1.8, GOLD), trim(f, [q(.17, -.1), q(1, -.1)], 1.8, GOLD), trim(f, [q(-.17, -.1), q(-.15, 1)], 1.8, GOLD), trim(f, [q(.17, -.1), q(.15, 1)], 1.8, GOLD),
    f.soft(S([q(-.8, -.8), q(-.1, -.8), q(-.7, .3)]), '#ffffff', .45, 6), f.soft(S([q(.95, -.6), q(.95, .3), q(.1, 1), q(.5, .3)]), '#3a2a50', .4, 7)] });
  jewel(f, q(0, -.26), 12, '#4fb8e8', GOLD);
}
/* ---- weapons and magic ---- */
function bow(f, r, o) {
  const H = add(r.fa.w, mul(r.fa.F.u, 7)), h = add(r.na.w, mul(r.na.F.u, 6)), a = Math.atan2(H[1] - h[1], H[0] - h[0]), u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], q = (x, y) => [H[0] + u[0] * x + v[0] * y, H[1] + u[1] * x + v[1] * y];
  const wd = '#8a5a30', top = q(-46, -112), bot = q(-46, 112);
  f.put(f.line([top, h], [1.2, 1.2], '#f3efe2') + f.line([bot, h], [1.2, 1.2], '#f3efe2'));
  [-1, 1].forEach(s => { const c = [q(1, 6 * s), q(6, 34 * s), q(-6, 74 * s), q(-38, 104 * s), q(-46, 118 * s), q(-40, 126 * s)]; f.form(brush(c, [10, 9, 8, 6, 5, 1], 26), { base: wd, tex: 'leather', vol: [3, 2], marks: [f.line(c.map(p => add(p, [-1.5, -1])), [1.4, 1.4, 0], tone(wd, .5), .7)] });
    f.form(S([q(8, 30 * s), q(20, 44 * s), q(10, 58 * s), q(0, 62 * s), q(4, 44 * s)]), { base: '#5f9a4e', vol: [4, 3], lw: 1.4, marks: [f.line([q(7, 32 * s), q(9, 46 * s), q(2, 60 * s)], [.4, 1.3, .3], '#2f5a30', .8)] }); f.put(trim(f, [q(-2, 66 * s), q(-12, 64 * s)], 3, GOLD)); });
  /* arrow */
  f.put(f.line([h, q(58, 0)], [3.8, 3.8], f.ink) + f.line([h, q(58, 0)], [2, 2], '#c99a5c'));
  const cy = '#4fd2ff'; if (!o.noFx) glow(f, q(66, 0), 34, cy, .8);
  f.form(S([[...q(82, 0), 1], [...q(56, 7.5), 1], q(61, 0), [...q(56, -7.5), 1]]), { base: f.lin(q(60, -7), q(66, 7), [[0, '#eafaff'], [.5, cy], [1, '#2277b8']]), c: cy, vol: [0, 0], lw: 1.5, ink: '#174a78' });
  f.form(S([q(-4, -11), q(5, -12), q(6, 0), q(5, 12), q(-4, 11), q(-3, 0)]), { base: '#5a3524', tex: 'leather', vol: [3, 2] });
  fist(f, r.fa, o.skin, 90 + a * 57.3);
}
function crystalTop(f, p, ang, c) {
  const u = dir(ang), v = [-u[1], u[0]], q = (x, y, k) => [p[0] + v[0] * x + u[0] * y, p[1] + v[1] * x + u[1] * y, ...(k ? [1] : [])]; glow(f, q(0, 30), 60, c, .75);
  [-1, 1].forEach(s => f.form(brush([q(0, -6), q(17 * s, 6), q(21 * s, 26), q(10 * s, 44)], [8, 7, 5, 0], 22), { base: GOLD, tex: 'metal', vol: [3, 3] }));
  f.form(S([q(0, 60, 1), q(12, 38, 1), q(9, 12, 1), q(0, 3, 1), q(-9, 12, 1), q(-12, 38, 1)]), { base: f.lin(q(-12, 40), q(12, 16), [[0, tone(c, .75)], [.45, c], [1, tone(c, -.45)]]), c, vol: [0, 0], ink: tone(c, -.75), marks: [`<path d="${S([q(0, 60, 1), q(-12, 38, 1), q(-9, 12, 1), q(-3, 30, 1)])}" fill="#fff" opacity=".55"/><path d="${S([q(0, 60, 1), q(12, 38, 1), q(4, 34, 1)])}" fill="#fff" opacity=".28"/>`, f.line([q(-3, 32), q(0, 3)], [1, 1], tone(c, -.6), .5)] });
  f.form(S([q(-9, -10), q(9, -10), q(10, -2), q(0, 3), q(-10, -2)]), { base: GOLD, vol: [3, 3] }); f.put(spark(q(-7, 48), 9));
}
function starTop(f, p, ang, m, c) {
  const u = dir(ang), v = [-u[1], u[0]], q = (x, y, k) => [p[0] + v[0] * x + u[0] * y, p[1] + v[1] * x + u[1] * y, ...(k ? [1] : [])], C = q(0, 28); glow(f, C, 62, '#ffd76a', .7);
  const ringP = (R0, n = 18) => S(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return q(Math.cos(a) * R0, 28 + Math.sin(a) * R0); }));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8, P = (r0, d) => q(Math.cos(a + d) * r0, 28 + Math.sin(a + d) * r0); f.form(S([[...P(26, -.17), 1], [...P(i % 2 ? 37 : 42, 0), 1], [...P(26, .17), 1]]), { base: m, vol: [2, 2], lw: 1.4 }); }
  f.form(ringP(28) + ringP(20.5).replace(/^/, ''), { base: steelPaint(f, q(-24, 50), q(24, 6), m), c: m, tex: 'metal', vol: [4, 3] });
  f.put(`<path d="${ringP(20.5)}" fill="${f.rad(C, 22, [[0, '#ffffff', .9], [.5, tone(c, .5), .75], [1, c, .55]])}" stroke="${f.ink}" stroke-width="1.1"/>`);
  f.form(S([q(0, 46, 1), q(4, 32, 1), q(15, 28, 1), q(4, 24, 1), q(0, 10, 1), q(-4, 24, 1), q(-15, 28, 1), q(-4, 32, 1)]), { base: tone(m, .4), c: m, vol: [2, 2], lw: 1.2 });
  f.form(S([q(-7, -10), q(7, -10), q(9, -2), q(0, 2), q(-9, -2)]), { base: m, vol: [3, 3] });
}
const orb = (f, p, s, c) => `<circle cx="${R(p[0])}" cy="${R(p[1])}" r="${s}" fill="${f.rad([p[0] - s * .3, p[1] - s * .35], s * 1.4, [[0, '#ffffff'], [.3, tone(c, .6)], [.7, c], [1, tone(c, -.35)]])}"/><path d="${brush([[p[0] - s * 1.7, p[1] + s * .5], [p[0] - s * .2, p[1] + s * .75], [p[0] + s * 1.75, p[1] - s * .5]], [0, 3.2, 0], 18)}" fill="#f4e6ff" opacity=".95"/><path d="${brush([[p[0] - s * 1.5, p[1] - s * .75], [p[0] + s * .1, p[1] - s * 1.35], [p[0] + s * 1.5, p[1] - s * .85]], [0, 2.2, 0], 18)}" fill="#e2c4ff" opacity=".8"/>` + spark([p[0] - s * 1.5, p[1] - s * 1.3], 8, '#fff') + spark([p[0] + s * 1.7, p[1] + s * .8], 6, '#fff', .9);

/* ---- headgear, in head space ---- */
function ribbon(f, c) {
  f.put(trim(f, [[-60, -52], [-34, -84], [4, -94], [40, -82], [62, -52]], 6, c));
  f.form(S([[-40, -84, 1], [-58, -108], [-84, -110], [-86, -88], [-70, -74]]), { base: c, tex: 'cloth', vol: [7, 5], marks: [f.line([[-42, -84], [-60, -92], [-74, -98]], [.6, 2, 0], tone(c, -.5), .75)] });
  f.form(S([[-40, -84, 1], [-34, -112], [-14, -128], [-2, -112], [-14, -92]]), { base: c, tex: 'cloth', vol: [7, 5], marks: [f.line([[-38, -86], [-26, -100], [-14, -112]], [.6, 2, 0], tone(c, -.5), .75)] });
  f.form(S([[-50, -88], [-42, -96], [-31, -92], [-30, -80], [-40, -74], [-50, -78]]), { base: tone(c, .1), vol: [4, 3] });
}
function circlet(f, m, j) { f.put(trim(f, [[-60, -34], [-34, -30], [2, -26], [36, -31], [60, -36]], 3.6, m)); jewel(f, [4, -26], 7.5, j, m);
  [[0, 0], [6, 8], [12, 16]].forEach((q, i) => f.form(S([[-58 + q[0], -34 + q[1], 1], [-78 + q[0], -52 + q[1]], [-92 + q[0] * 1.6, -72 + q[1] * 1.8, 1], [-70 + q[0], -62 + q[1]], [-52 + q[0], -44 + q[1], 1]]), { base: '#eef0f5', c: '#cfd6e4', vol: [4, 3], lw: 1.4 })); }
function featherCap(f, c) {
  f.put(f.soft(S([[-76, -34], [0, -30], [78, -28], [60, -50], [-60, -54]]), '#2a1608', .5, 5));
  /* feather */
  const fe = '#d8593c', Q = samp([[-34, -72], [-72, -100], [-112, -104], [-142, -84]], 12); f.form(S([[-30, -68, 1], [-60, -108], [-104, -124], [-150, -92, 1], [-132, -88], [-124, -78, 1], [-108, -84], [-96, -74, 1], [-80, -80], [-66, -66, 1], [-46, -68]]), { base: f.lin([-40, -80], [-146, -92], [[0, tone(fe, -.2)], [.6, fe], [1, '#f2b04a']]), c: fe, tex: 'hair', vol: [8, 5], marks: [f.line(Q, [2.6, 2, .6], '#fbe3b8', .95), ...[.2, .35, .5, .65, .8].map(t => { const p = Q[Math.round(t * 12)]; return f.line([p, [p[0] - 14, p[1] + 14]], [1.4, 0], tone(fe, -.45), .7) + f.line([p, [p[0] - 16, p[1] - 10]], [1.2, 0], tone(fe, -.45), .55); })] });
  f.form(S([[-76, -46, 1], [-68, -82], [-34, -112], [10, -120], [44, -104], [70, -72], [84, -48, 1], [0, -42]]), { base: f.lin([-40, -110], [40, -44], [[0, tone(c, .22)], [.55, c], [1, tone(c, -.25)]]), c, tex: 'cloth', vol: [13, 7], marks: [f.line([[-30, -108], [-6, -92], [30, -94], [58, -84]], [.4, 2.6, 2, 0], tone(c, -.5), .75), f.line([[-60, -78], [-34, -76], [-10, -82]], [.4, 2, 0], tone(c, -.5), .55)] });
  f.form(S([[-88, -40, 1], [-66, -64], [-20, -68], [30, -66], [72, -58], [112, -34, 1], [70, -38], [20, -40], [-30, -36], [-62, -30]]), { base: f.lin([-60, -66], [60, -34], [[0, tone(c, .1)], [1, tone(c, -.2)]]), c: tone(c, -.08), tex: 'cloth', vol: [7, 5], marks: [f.line([[-84, -41], [-62, -34], [-30, -40], [20, -44], [70, -42], [106, -35]], [1.4, 1.6, 1.4, 1.2], '#c9b06a', .9), f.line([[-60, -60], [-10, -62], [40, -60]], [0, 1.6, 0], tone(c, .5), .6)] });
  jewel(f, [-38, -58], 6, '#3fbf8a', GOLD);
}
function witchHat(f, c, m) {
  f.put(f.soft(S([[-90, -38], [0, -22], [92, -34], [60, -54], [-60, -54]]), '#23123e', .55, 5));
  f.form(S([[-118, -44, 1], [-92, -66], [-40, -78], [20, -80], [76, -70], [116, -50, 1], [84, -36], [30, -28], [-30, -28], [-86, -34]]), { base: f.lin([-60, -80], [40, -28], [[0, tone(c, .16)], [.6, c], [1, tone(c, -.22)]]), c, tex: 'cloth', vol: [10, 6], marks: [trim(f, [[-116, -43], [-84, -36], [-30, -31], [30, -31], [82, -39], [114, -50]], 3.4, m), f.line([[-70, -66], [-50, -52], [-40, -34]], [.4, 2, 0], tone(c, -.5), .6), f.line([[72, -66], [66, -54], [54, -38]], [.4, 2, 0], tone(c, -.5), .6)] });
  f.form(S([[-60, -62, 1], [-54, -98], [-38, -132], [-34, -154], [-58, -170], [-96, -166, 1], [-72, -190], [-30, -198], [2, -178], [18, -140], [44, -100], [60, -64, 1], [30, -52], [-30, -50]]), { base: f.lin([-46, -120], [40, -110], [[0, tone(c, .2)], [.5, c], [1, tone(c, -.3)]]), c, tex: 'cloth', vol: [14, 7], marks: [
    f.line([[-34, -152], [-14, -156], [6, -168]], [.6, 3, 0], tone(c, -.55), .8), f.line([[-37, -136], [-14, -136], [14, -144]], [.6, 2.6, 0], tone(c, -.55), .7), f.line([[-60, -170], [-44, -178], [-22, -178]], [.4, 2.2, 0], tone(c, -.5), .6), f.line([[44, -96], [22, -104], [4, -122]], [.6, 2.2, 0], tone(c, -.5), .6),
    spark([-6, -112], 9, '#f1dc92', .95) + spark([20, -92], 6, '#f1dc92', .85) + spark([-30, -96], 5, '#f1dc92', .8) + spark([-14, -186], 5, '#f1dc92', .8)] });
  f.form(S([[-62, -76, 1], [-30, -64], [30, -65], [61, -78, 1], [64, -58, 1], [30, -46], [-30, -45], [-65, -56, 1]]), { base: '#3d2a66', tex: 'cloth', vol: [5, 3], marks: [trim(f, [[-62, -73], [-30, -61], [30, -62], [62, -75]], 2.4, m), trim(f, [[-65, -58], [-30, -48], [30, -49], [64, -61]], 2.4, m)] });
  jewel(f, [6, -56], 9.5, '#4fc8e8', m);
}
function crown(f, m, j) {
  const y = 0; f.form(S([[-40, y + 2, 1], [-46, y - 28, 1], [-27, y - 13, 1], [-20, y - 40, 1], [-5, y - 14, 1], [2, y - 50, 1], [10, y - 14, 1], [25, y - 38, 1], [31, y - 12, 1], [49, y - 25, 1], [42, y + 3, 1], [20, y + 11], [-18, y + 11]]), { base: steelPaint(f, [-40, y - 30], [40, y + 10], m), c: m, tex: 'metal', vol: [6, 4], marks: [f.line([[-40, y - 3], [-18, y + 5], [20, y + 5], [42, y - 2]], [1.2, 1.6, 1.6, 1.2], tone(m, -.55), .8)] });
  [[-46, -29], [-20, -41], [2, -51], [25, -39], [49, -26]].forEach(q => f.form(S([[q[0] - 4, y + q[1]], [q[0], y + q[1] - 4], [q[0] + 4, y + q[1]], [q[0], y + q[1] + 4]]), { base: '#fdf6e2', c: '#e5d6b0', vol: [1.5, 1], lw: 1.3 })); jewel(f, [2, y - 9], 7, j, m);
}
function neck(f, r, o) { const T = r.T, k = o.skin; f.form(S([T(-.2, -11), T(-.02, -13), T(.12, -18), T(.3, 5), T(.12, 18), T(-.02, 13), T(-.2, 12)]), { base: tone(k, -.04), c: k, ink: mix(tone(k, -.6), '#3a1710', .55), lw: 1.2, vol: [5, 0], sh: '#d98a5e', marks: [f.soft(S([T(-.24, -20), T(-.02, -14), T(.05, 4), T(-.02, 18), T(-.24, 20)]), '#c9713f', .7, 3)] }); }
function belt(f, r, c, m) {
  const T = r.B;
  f.form(S([T(.755, -29.5, 1), T(.79, 0), T(.75, 28, 1), T(.855, 29, 1), T(.9, 0), T(.86, -31, 1)]), { base: c, tex: 'leather', vol: [4, 3], marks: [f.line([T(.78, -28), T(.81, 0), T(.775, 27)], [.6, 1.2, .6], tone(c, .45), .6)] });
  f.form(S([T(.755, 0, 1), T(.75, 15, 1), T(.895, 15.5, 1), T(.905, 0, 1)]), { base: m, vol: [3, 3] });
  f.form(S([T(.79, 4, 1), T(.787, 11, 1), T(.862, 11.5, 1), T(.868, 4, 1)]), { base: tone(c, -.3), lw: .7, vol: [2, 0] });
}
/* leather shoulder cap */
function cap(f, A, c, r) { const U = A.U; f.form(S([U(-.24, 10), U(-.12, 17), U(.16, 19), U(.46, 16.5, 1), U(.42, 0), U(.48, -16.5, 1), U(.18, -18), U(-.12, -15), U(-.24, -8)]), { base: c, tex: 'leather', vol: [9, 6], marks: [f.line([U(.36, 17), U(.32, 0), U(.38, -17)], [1, 1.5, 1], tone(c, -.5), .8), f.line([U(.32, 17), U(.28, 0), U(.34, -17)], [0, 1.2, 0], tone(c, .45), .6)] }); }
function head(f, r, o, hat) {
  const H = g.PHEAD, st = H.HAIR[o.hairStyle] || H.HAIR.fluffy;
  f.group(`transform="translate(${R(r.head[0])} ${R(r.head[1])}) rotate(${r.tilt}) scale(${o.hs || .9})"`, () => {
    H.face34(f, { skin: o.skin, eye: o.eye, brow: tone(o.hair, -.42), girl: o.girl, mood: o.mood || 0, mouth: o.mouth });
    st.front(f, o.hair, o);
    if (hat && !o.noHat) hat(f);
  });
}
/* ---- motion: key poses blended over time, limbs always solved with ik ---- */
const ease = t => t * t * (3 - 2 * t);
const blend = (a, b, t) => { const o = {}; Object.keys(a).forEach(k => { const x = a[k], y = b[k] == null ? x : b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : typeof x === 'object' ? blend(x, y, t) : k === 'nb' || k === 'fb' ? (t < .5 ? x : y) : lerp(x, y, t); }); return o; };
const keyed = (K, t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const v = Math.min(1, Math.max(0, (t - K[i][0]) / (K[i + 1][0] - K[i][0]))), m = K[i][2]; return blend(K[i][1], K[i + 1][1], m === 'in' ? v * v : m === 'lin' ? v : m === 'out' ? 1 - (1 - v) * (1 - v) : ease(v)); };
const RDY = Object.assign({ nb: -1, fb: -1 }, POSE.ready), P = o => Object.assign({}, RDY, o);
const STRIKE = [
  [0, RDY],
  [.26, P({ pel: [-18, -210], lean: -5, head: { tilt: -5 }, nHand: [-46, -58], nb: 1, fHand: [70, 34], sword: 236 })],
  [.38, P({ pel: [-20, -209], lean: -7, head: { tilt: -6 }, nHand: [-42, -66], nb: 1, fHand: [72, 32], sword: 228 }), 'in'],
  [.47, P({ pel: [12, -206], lean: 12, head: { tilt: 3 }, nHand: [90, -54], nb: 1, fHand: [44, 60], sword: 318, fFoot: [82, -44, -8] }), 'lin'],
  [.54, P({ pel: [24, -196], lean: 19, head: { tilt: 6 }, nHand: [100, 36], fHand: [24, 72], sword: 384, fFoot: [94, -38, 4] }), 'out'],
  [.66, P({ pel: [26, -194], lean: 21, head: { tilt: 7 }, nHand: [66, 84], fHand: [20, 74], sword: 422, fFoot: [94, -38, 4] })],
  [1, P({ sword: 498 })]
];
const MOVE = {
  idle: t => { const s = Math.sin(t * Math.PI * 2); return { pose: P({ pel: [-6, -213 + s * 2.6], lean: 7 + s * .5, nHand: [-56, 81 - s * 2], fHand: [62, 43 + s * 2.5], head: { tilt: 2 + s * .8 } }), wind: s * 7 }; },
  run: t => {
    const foot = (u, far) => { u = ((u % 1) + 1) % 1; const gy = far ? -36 : -26; if (u < .4) { const v = u / .4; return [lerp(62, -66, v), gy - (v > .75 ? (v - .75) * 34 : 0), v > .6 ? (v - .6) * 95 : lerp(-12, 0, Math.min(1, v * 4))]; } const v = (u - .4) / .6, e = ease(v); return [lerp(-66, 62, e), gy - 9 - Math.sin(Math.PI * Math.pow(v, .72)) * 66, lerp(44, -14, ease(Math.min(1, v * 1.15)))]; };
    const a = t * Math.PI * 2, b = Math.abs(Math.sin(a + .5)), s = Math.cos(a);
    return { pose: P({ pel: [0, -205 - b * 11], lean: 15 + b * 2, head: { tilt: -4 + s, y: 0 }, nHand: [-30 - s * 34, 66 + s * 8], fHand: [56 + s * 9, 44 - b * 5], nFoot: foot(t, 0), fFoot: foot(t + .5, 1), sword: 150 + s * 16 }), wind: 26 + Math.sin(a * 2) * 9 };
  },
  strike: t => ({ pose: keyed(STRIKE, t), wind: t > .4 && t < .75 ? 28 : 4, mouth: t > .4 && t < .74 ? 'open' : 'firm', mood: 1.6, trail: t > .42 && t < .7 ? t : 0 })
};
/* light left behind by the blade: the area it swept in the last moments */
function trailMark(f, t, girl) { const n = 14, d = .1, A = [], Z = []; for (let i = 0; i <= n; i++) { const r = rig(keyed(STRIKE, t - d * (1 - i / n)), girl), c = add(r.na.w, mul(r.na.F.u, 7)), u = dir(r.p.sword), e = i / n; A.push(add(c, mul(u, 126))); Z.unshift(add(c, mul(u, lerp(118, 58, e)))); }
  const d0 = 'M' + A.concat(Z).map(q => R(q[0]) + ',' + R(q[1])).join('L') + 'Z', g0 = f.lin(A[0], A[n], [[0, '#bfe4ff', 0], [.6, '#dff2ff', .55], [1, '#ffffff', .95]]); f.put(`<path d="${d0}" fill="${g0}"/>` + f.line(A, [0, 2, 4], '#ffffff', .9)); }
const DEF = {
  beginner: { pose: 'ready', hair: '#b9cbea', eye: '#8a4a22', hairStyle: ['fluffy', 'bob'] }, fighter: { pose: 'guard', hair: '#c0392f', eye: '#3f7fb8', hairStyle: ['crest', 'tail'], mood: 1.5, mouth: 'firm' },
  ranger: { pose: 'aim', hair: '#8a5a36', eye: '#4c8a4a', hairStyle: ['shag', 'braid'], mood: .8, mouth: 'firm' }, spellcaster: { pose: 'cast', hair: '#c9c6dc', hairG: '#e6a3bd', eye: '#7d55c0', hairStyle: ['silk', 'long'] },
  supporter: { pose: 'bless', hair: '#e8bf62', eye: '#3d8f9e', hairStyle: ['neat', 'wave'] }
};
function draw(job, girl, o = {}) {
  const D = DEF[job]; o = Object.assign({ skin: '#fbdcae', girl }, D, girl && D.hairG ? { hair: D.hairG } : 0, o);
  if (Array.isArray(o.hairStyle)) o.hairStyle = o.hairStyle[girl ? 1 : 0];
  const f = new Fig({ id: o.id, lw: 1.9 }), r = rig(typeof o.pose === 'object' ? o.pose : POSE[o.pose], girl);
  if (!o.noShadow) f.put(f.soft(`M-88,-8a92,17 0 1 0 184,0a92,17 0 1 0 -184,0z`, '#1d1626', .55, 5));
  const st = g.PHEAD.HAIR[o.hairStyle] || g.PHEAD.HAIR.fluffy;
  f.group(`transform="translate(${R(r.head[0])} ${R(r.head[1])}) rotate(${r.tilt}) scale(${o.hs || .9})"`, () => st.back(f, o.hair, o));
  JOBS[job](f, r, o);
  if (o.trail) trailMark(f, o.trail, girl);
  return f.svg(o.view || '-220 -590 450 620', o.attr || '');
}
/* one animation frame, t = 0..1 */
const frame = (job, girl, move, t, o = {}) => draw(job, girl, Object.assign({ view: '-255 -560 540 590' }, MOVE[move](t), o));
g.PHERO = { draw, frame, rig, POSE, MOVE, JOBS, DEF };
})(typeof window !== 'undefined' ? window : globalThis);
