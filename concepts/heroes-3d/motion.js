/* motion.js - poses, two-bone inverse kinematics, looping motions and a light cloth step for skirts, capes, scarf and long hair.
   Hands are placed in the space of the chest as it rests, feet in the space of the hero. Angles in degrees, [yaw, pitch, roll]. */
(function (g) {
'use strict';
const { V, clamp, lerp, ss } = GEO, RAD = Math.PI / 180, TAU = Math.PI * 2;
/* 3x4 matrices as { x, y, z, o } (three axes and an origin) keep the maths readable */
const I3 = o => ({ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], o }), rot = (m, v) => [m.x[0] * v[0] + m.y[0] * v[1] + m.z[0] * v[2], m.x[1] * v[0] + m.y[1] * v[1] + m.z[1] * v[2], m.x[2] * v[0] + m.y[2] * v[1] + m.z[2] * v[2]];
const mul = (a, b) => ({ x: rot(a, b.x), y: rot(a, b.y), z: rot(a, b.z), o: V.add(a.o, rot(a, b.o)) }), pt = (m, v) => V.add(m.o, rot(m, v));
const eul = (e, o) => { const [y, p, r] = e.map(v => v * RAD), cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r), Y = { x: [cy, 0, -sy], y: [0, 1, 0], z: [sy, 0, cy], o: [0, 0, 0] }, P = { x: [1, 0, 0], y: [0, cp, sp], z: [0, -sp, cp], o: [0, 0, 0] }, R = { x: [cr, sr, 0], y: [-sr, cr, 0], z: [0, 0, 1], o: [0, 0, 0] }; const m = mul(mul(Y, P), R); m.o = o; return m; };
/* rotation that takes frame (d0, n0) to frame (d1, n1) */
const turn = (d0, n0, d1, n1, o) => { const a = d0, b = V.orth(n0, d0), c = V.cross(a, b), A = d1, B = V.orth(n1, d1), C = V.cross(A, B), col = i => V.add(V.add(V.mul(A, a[i]), V.mul(B, b[i])), V.mul(C, c[i])); return { x: col(0), y: col(1), z: col(2), o }; };
const blend = (a, b, t) => { if (Array.isArray(a)) return a.map((v, i) => blend(v, b[i], t)); if (typeof a === 'number') return a + (b - a) * t; if (a && typeof a === 'object') { const o = {}; for (const k in a) o[k] = b && k in b ? blend(a[k], b[k], t) : a[k]; if (b) for (const k in b) if (!(k in o)) o[k] = b[k]; return o; } return t < .5 ? a : b; };
const over = (a, b) => { if (!b) return a; const o = Object.assign({}, a); for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? over(a[k] || {}, b[k]) : b[k]; return o; };

const STAND = { hip: [0, -.02, 0], hr: [0, 0, 0], sp: [0, 0, 0], ch: [0, 0, 0], nk: [0, 0, 0], hd: [0, 0, 0], R: { h: [-.46, 1.52, .10], e: [-.6, -.3, -.8], g: [0, .1, 1] }, L: { h: [.46, 1.52, .10], e: [.6, -.3, -.8], g: [0, .1, 1] }, fL: { a: [.17, .17, 0], y: 12, p: 0 }, fR: { a: [-.17, .17, 0], y: -12, p: 0 } };
const POSE = {
  ready: over(STAND, { hip: [0, -.13, 0], hr: [-24, 3, 0], sp: [-4, 5, 0], ch: [-6, 4, 0], nk: [10, -4, 0], hd: [18, -4, 0], R: { h: [-.56, 1.66, -.02], e: [-.7, .1, -.9], g: [-.42, -.52, .62] }, L: { h: [.30, 1.80, .42], e: [.9, -.5, -.2], g: [0, 1, .1] }, sd: { n: [.30, .04, .95], u: [-.06, 1, 0], k: .085 }, fL: { a: [.20, .17, .30], y: 8, p: 0 }, fR: { a: [-.25, .17, -.30], y: -52, p: 0 } })
};
/* keys: [time 0..1, pose, ease into this key] */
const EASE = { in: t => t * t * t, out: t => 1 - (1 - t) ** 3, io: t => t * t * (3 - 2 * t), lin: t => t };
const keyed = (K, t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return blend(a[1], b[1], (EASE[b[2]] || EASE.io)(clamp((t - a[0]) / (b[0] - a[0])))); };
const breath = (p, t, k = 1) => { const s = Math.sin(t * TAU), c = Math.cos(t * TAU); return over(p, { hip: V.add(p.hip, [0, -.010 * k + .010 * k * s, 0]), ch: V.add(p.ch, [0, -1.6 * k * s, 0]), hd: V.add(p.hd, [1.4 * k * c, 1.2 * k * s, 0]), R: { h: V.add(p.R.h, [0, .012 * k * s, .006 * c]) }, L: { h: V.add(p.L.h, [0, .012 * k * s, 0]) } }); };
/* run: feet follow a closed path, hips bob twice per stride */
const foot = q => { q -= Math.floor(q); const st = .40; if (q < st) { const t = q / st; return { z: lerp(.32, -.36, t), y: .17 + .11 * ss(.62, 1, t), p: lerp(-16, 0, ss(0, .25, t)) + 40 * ss(.6, 1, t) }; } const t = (q - st) / (1 - st); return { z: lerp(-.36, .32, ss(0, 1, t)) - .10 * Math.sin(Math.PI * t) * (1 - t), y: .17 + .11 * (1 - ss(0, .3, t)) + .36 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 1.3) * (1 - .45 * t), p: lerp(40, 62, ss(0, .3, t)) - 78 * ss(.3, .95, t) }; };
const run = (t, o = {}) => { const l = foot(t), r = foot(t + .5), s = Math.sin((t + .05) * TAU), b = Math.cos((t - .20) * 2 * TAU), k = o.k || 1; return over(STAND, { hip: [0, -.085 - .038 * b, .02], hr: [-7 * s, 8, 2.5 * s], sp: [3 * s, 7, -1.5 * s], ch: [13 * s, 5, 0], nk: [-4 * s, -5, 0], hd: [-6 * s, -8 + 1.5 * b, 0], fL: { a: [.11, l.y, l.z * k], y: 4, p: l.p }, fR: { a: [-.11, r.y, r.z * k], y: -4, p: r.p }, R: { h: [-.46, 1.66 + .04 * Math.abs(s), .06 + .24 * s], e: [-.7, 0, -1], g: [-.30, -.25, .9] }, L: { h: [.36, 1.74 + .03 * b, .24 - .16 * s], e: [.8, -.2, -.8], g: [0, 1, 0] } }); };

const J = {
  beginner: { idle: { d: 2.6, f: t => breath(POSE.ready, t) }, run: { d: .60, f: t => over(run(t), { sd: { n: [.72, .06, .69], u: [0, 1, .1], k: .085 } }) },
    act: { d: 1.15, trail: [.26, .60], f: (t, r) => { const up = over(r, { hip: [-.03, -.10, -.08], hr: [-40, -3, 0], sp: [-10, -3, 0], ch: [-14, -5, 0], nk: [22, 2, 0], hd: [34, 2, 0], R: { h: [-.36, 2.34, -.10], e: [-1, .1, -.1], g: [.05, .62, -.75] }, L: { h: [.26, 1.86, .44], e: [.9, -.5, 0], g: [0, 1, .1] } }), hit = over(r, { hip: [.02, -.17, .17], hr: [4, 9, 0], sp: [8, 9, 0], ch: [14, 8, 0], nk: [-8, -8, 0], hd: [-12, -10, 0], R: { h: [-.10, 1.98, .60], e: [-1, -.2, .1], g: [.25, .10, .95] }, L: { h: [.44, 1.66, .20], e: [.9, -.3, -.6], g: [0, 1, .1] }, sd: { n: [.80, .0, .60], u: [0, 1, 0], k: .085 }, fL: { a: [.20, .17, .44], y: 4, p: 0 }, fR: { a: [-.25, .20, -.34], y: -40, p: 12 } }), end = over(hit, { hip: [.02, -.19, .18], hr: [12, 10, 0], sp: [12, 10, 0], ch: [20, 9, 0], nk: [-14, -8, 0], hd: [-20, -10, 0], R: { h: [.20, 1.60, .46], e: [-.9, -.1, .4], g: [.80, -.50, .34] } });
      return keyed([[0, r], [.28, up, 'out'], [.34, up], [.43, hit, 'in'], [.52, end, 'out'], [.68, end], [1, r]], t); } } }
};

/* fighter: same swordplay, heavier, with the long blade carried on the shoulder */
POSE.guard = over(POSE.ready, { hip: [0, -.16, 0], hr: [-26, 4, 0], R: { h: [-.54, 1.88, .08], e: [-.8, -.7, -.5], g: [-.42, .82, .10] }, L: { h: [.28, 1.80, .46], e: [.9, -.5, -.2], g: [0, 1, .1] }, sd: { n: [.34, .02, .94], u: [-.04, 1, 0], k: .10 }, fL: { a: [.22, .17, .33], y: 8, p: 0 }, fR: { a: [-.27, .17, -.32], y: -54, p: 0 } });
J.fighter = { idle: { d: 2.8, f: t => breath(POSE.guard, t) }, run: { d: .64, f: t => over(run(t, { k: .94 }), { R: { h: [-.50, 1.78, .04 + .16 * Math.sin((t + .05) * TAU)], g: [-.35, .75, -.45] }, sd: { n: [.74, .06, .67], u: [0, 1, .1], k: .10 } }) }, act: { d: 1.3, trail: [.26, .60], f: t => J.beginner.act.f(t, POSE.guard) } };
{ const f0 = J.beginner.act.f; J.beginner.act.f = (t, base) => f0(t, base || POSE.ready); }
/* ranger: side-on, bow arm out, arrow at the cheek */
POSE.aim = over(STAND, { hip: [0, -.10, -.02], hr: [-34, 0, 0], sp: [-9, 0, 0], ch: [-12, 0, 0], nk: [18, 0, 0], hd: [30, -1, 0], L: { h: [.86, 2.10, .60], e: [.2, -.8, -.6], g: [0, 1, 0], d: [.82, 0, .57] }, R: { h: [.16, 2.10, .30], e: [-.8, .25, -.5], g: [-.25, .9, .1], d: [.82, 0, .57] }, fL: { a: [.16, .17, .30], y: 14, p: 0 }, fR: { a: [-.22, .17, -.28], y: -72, p: 0 }, draw: 1, arrow: 1, fly: 0 });
POSE.lower = over(POSE.aim, { hr: [-26, 2, 0], sp: [-6, 2, 0], ch: [-6, 2, 0], nk: [12, -2, 0], hd: [22, -4, 0], L: { h: [.62, 1.78, .52], e: [.5, -.6, -.7], g: [-.25, .95, .1], d: [.6, 0, .8] }, R: { h: [-.42, 1.62, .18], e: [-.8, -.2, -.8], g: [0, .3, 1], d: [0, -.5, .8] }, draw: 0, arrow: 0 });
J.ranger = { idle: { d: 2.8, f: t => breath(POSE.aim, t, .7) }, run: { d: .58, f: t => { const p = run(t), s = Math.sin((t + .05) * TAU); return over(p, { L: { h: [.44, 1.70, .30 - .16 * s], e: [.8, -.2, -.8], g: [-.25, .62, .74], d: [.3, -.5, .8] }, R: { h: [-.40, 1.74, .10 + .26 * s], e: [-.6, -.2, -1], g: [.1, .6, .6] }, draw: 0, arrow: 0, fly: 0 }); } },
  act: { d: 1.7, f: t => { const a = POSE.aim, full = over(a, { sp: [-13, -3, 0], ch: [-17, -3, 0], nk: [22, 2, 0], hd: [34, 1, 0], R: { h: [.08, 2.12, .26], e: [-.8, .3, -.6] } }), rel = over(full, { R: { h: [-.10, 2.14, .16], e: [-.8, .2, -.8] }, sp: [-10, 2, 0], draw: 0 }), rch = over(POSE.lower, { L: { h: [.70, 1.90, .56] }, R: { h: [-.30, 2.36, -.20], e: [-1, .3, -.1], g: [.2, .5, -.6], d: [.3, -.4, -.8] }, hd: [12, -2, 0] }), nock = over(a, { R: { h: [.52, 2.06, .47], e: [-.6, -.5, -.2] }, draw: 0, arrow: 1 });
    const p = keyed([[0, a], [.10, full, 'io'], [.13, rel, 'out'], [.26, rel], [.46, rch, 'io'], [.62, nock, 'io'], [.68, nock], [.90, a, 'io'], [1, a]], t); p.fly = t > .105 && t < .30 ? (t - .105) * 1.7 : 0; p.arrow = t > .30 && t < .60 ? 0 : t >= .60 && t < .66 ? (t - .60) / .06 : 1; if (t > .11 && t < .60) p.draw = 0; else if (t >= .60 && t < .69) p.draw = Math.max(p.draw, .02); return p; } } };
/* casters: staff planted at one side, spell floating over the open hand */
const stand = over(STAND, { hip: [0, -.015, 0], hr: [-10, 0, 0], sp: [-2, 0, 0], ch: [-4, 0, 0], nk: [6, 0, 0], hd: [10, -3, 0], fL: { a: [.16, .17, .08], y: 14, p: 0 }, fR: { a: [-.17, .17, -.06], y: -26, p: 0 }, orb: 1, op: [0, 0, 0] });
POSE.cast = over(stand, { L: { h: [.62, 1.74, .34], e: [.7, -.6, -.4], g: [.05, 1, -.02], d: [.35, 0, .93] }, R: { h: [-.54, 1.86, .34], e: [-.7, -.8, -.2], g: null, fd: [-.55, .25, .80], pn: [.1, .97, -.1] } });
POSE.bless = over(stand, { R: { h: [-.60, 1.74, .32], e: [-.7, -.6, -.4], g: [-.04, 1, -.02], d: [-.3, 0, .95] }, L: { h: [.56, 1.92, .34], e: [.7, -.8, -.2], g: null, fd: [.60, .30, .74], pn: [-.1, .97, -.1] } });
const bob = (p, t) => over(p, { op: [0, .022 * Math.sin(t * TAU), 0], orb: 1 + .04 * Math.sin(t * TAU * 2) });
const crun = (side, t) => { const s = Math.sin((t + .05) * TAU), p = run(t, { k: .84 }), S = side === 'L' ? 1 : -1, O = side === 'L' ? 'R' : 'L', sw = side === 'L' ? -s : s; return over(p, { [side]: { h: [S * .54, 1.72, .22 + .10 * sw], e: [S * .8, -.3, -.7], g: [S * -.10, .84, .52], d: [S * .3, -.4, .8] }, [O]: { h: [-S * .46, 1.74, .16 - .20 * sw], e: [-S * .8, -.2, -.9], g: null, fd: [-S * .3, .1, .9], pn: [S * .7, .7, 0] }, orb: .55, op: [0, .02, -.05] }); };
J.spellcaster = { idle: { d: 3.2, f: t => bob(breath(POSE.cast, t), t) }, run: { d: .62, f: t => crun('L', t) }, act: { d: 1.6, f: t => { const r = POSE.cast, pull = over(r, { hr: [-24, -2, 0], sp: [-6, -3, 0], ch: [-12, -4, 0], nk: [14, 2, 0], hd: [26, 2, 0], hip: [-.02, -.05, -.06], R: { h: [-.50, 2.12, .02], e: [-.9, -.5, -.5], fd: [-.2, .9, .3], pn: [.2, .4, .9] }, L: { h: [.60, 1.94, .36], g: [.12, 1, -.12] }, orb: 1.45, op: [0, .10, 0] }), push = over(r, { hr: [10, 5, 0], sp: [6, 5, 0], ch: [16, 6, 0], nk: [-8, -5, 0], hd: [-14, -5, 0], hip: [.02, -.08, .08], R: { h: [-.12, 2.04, .74], e: [-.9, -.5, 0], fd: [.0, .85, .5], pn: [0, -.1, 1] }, L: { h: [.62, 1.82, .20], g: [-.05, 1, -.10] }, orb: 1.7, op: [0, -.20, .24] }); const p = keyed([[0, r], [.30, pull, 'io'], [.40, pull], [.50, push, 'in'], [.74, push], [1, r]], t), f = clamp((t - .50) / .22); if (f > 0 && t < .74) { p.op = [0, -.20, .24 + 3.2 * f]; p.orb = 1.7 * (1 - f * f * .8); } if (t >= .74) { p.orb = ss(.80, 1, t); p.op = [0, 0, 0]; } return p; } } };
J.supporter = { idle: { d: 3.2, f: t => bob(breath(POSE.bless, t), t) }, run: { d: .62, f: t => crun('R', t) }, act: { d: 1.8, f: t => { const r = POSE.bless, lift = over(r, { hip: [0, .0, 0], sp: [0, -4, 0], ch: [0, -7, 0], nk: [0, -2, 0], hd: [4, -8, 0], hr: [-4, 0, 0], R: { h: [-.56, 2.20, .36], e: [-1, -.4, -.2], g: [-.10, 1, .10] }, L: { h: [.46, 2.36, .36], e: [1, -.3, -.2], fd: [.2, .9, .3], pn: [-.4, .5, .5] }, orb: 1.9, op: [-.10, .10, .05] }), out = over(lift, { L: { h: [.62, 2.02, .56], e: [1, -.4, -.2], fd: [.3, .2, .95], pn: [0, .9, .3] }, ch: [2, 3, 0], hd: [4, 0, 0], orb: 2.3, op: [0, .10, .10] }); return keyed([[0, r], [.34, lift, 'io'], [.52, lift], [.64, out, 'out'], [.78, out], [1, r]], t); } } };

/* ---- solver ---- */
const setM = (bone, m) => bone.matrix.set(m.x[0], m.y[0], m.z[0], m.o[0], m.x[1], m.y[1], m.z[1], m.o[1], m.x[2], m.y[2], m.z[2], m.o[2], 0, 0, 0, 1);
function limb(S, T, a, b, pole) { const d = V.sub(T, S), L = clamp(V.len(d), Math.abs(a - b) + .02, (a + b) * .9985), u = V.unit(d), x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), p = V.orth(pole, u), E = V.add(V.add(S, V.mul(u, x)), V.mul(p, h)); return { E, W: V.mad(S, u, L), p }; }
function solve(root, P) {
  const U = root.userData, R = U.rig, B = R.J, M = {}, link = (n, par, e) => { M[n] = mul(M[par], eul(e, V.sub(B[n], B[par]))); };
  M.hips = eul(P.hr, V.add(B.hips, P.hip)); link('spine', 'hips', P.sp); link('chest', 'spine', P.ch); link('neck', 'chest', P.nk); link('head', 'neck', P.hd);
  const cp = v => pt(M.chest, V.sub(v, B.chest)), cd = v => rot(M.chest, v);
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const q = P[n], S = cp(B['ua' + n]), r = limb(S, cp(q.h), R.A, R.B, cd(q.e)), d0 = R['d' + n], d1 = V.unit(V.sub(r.E, S)), d2 = V.unit(V.sub(r.W, r.E)), back = [0, 0, -1];
    M['ua' + n] = turn(d0, back, d1, r.p, S); M['fa' + n] = turn(d0, back, d2, r.p, r.E);
    if (q.g) { const t = V.unit(cd(q.g)), d = V.orth(q.d ? cd(q.d) : d2, t); M['ha' + n] = turn([0, 0, 1], d0, t, d, r.W); } else if (q.pn) M['ha' + n] = turn(d0, V.mul(V.cross([0, 0, 1], d0), -s), V.unit(cd(q.fd)), V.unit(cd(q.pn)), r.W); else M['ha' + n] = Object.assign({}, M['fa' + n], { o: r.W });
    const f = P['f' + n], H = pt(M.hips, V.sub(B['th' + n], B.hips)), y = f.y * RAD, fw = V.unit(V.add([Math.sin(y), 0, Math.cos(y)], V.mul(rot(M.hips, [s * .12, 0, 1]), .8))), l = limb(H, f.a, R.TH, R.SH, fw), a0 = V.unit(V.sub(B['sh' + n], B['th' + n])), b0 = V.unit(V.sub(B['ft' + n], B['sh' + n]));
    M['th' + n] = turn(a0, [0, 0, 1], V.unit(V.sub(l.E, H)), l.p, H); M['sh' + n] = turn(b0, [0, 0, 1], V.unit(V.sub(l.W, l.E)), l.p, l.E); M['ft' + n] = eul([f.y, f.p, 0], l.W);
  }
  if (R.id.shield != null && P.sd) { const n = V.unit(cd(P.sd.n)), u = V.orth(cd(P.sd.u), n); M.shield = { x: V.cross(u, n), y: u, z: n, o: V.mad(pt(M.haL, V.mul(R.dL, .09)), n, P.sd.k) }; }
  if (U.K.extra) U.K.extra(M, P, { cp, cd, pt, rot, turn, mul });
  U.M = M; for (const n in M) if (R.id[n] != null) setM(U.bones[R.id[n]], M[n]);
  return M;
}
/* ---- cloth: nodes keep their length, lean towards the rest shape and stay outside the legs and the back ---- */
const seg = (p, a, b) => { const d = V.sub(b, a), t = clamp(V.dot(V.sub(p, a), d) / V.dot(d, d)); return V.sub(p, V.mad(a, d, t)); };
function cloth(root, dt, wind, reset) {
  const U = root.userData, R = U.rig, M = U.M, B = R.J, C = U.cloth || (U.cloth = R.curtains.map(c => ({ c, x: null, v: null })));
  const legs = [], kn = {}; for (const n of ['L', 'R']) { const h = M['th' + n].o, k = M['sh' + n].o, a = M['ft' + n].o; legs.push([h, k, .150, .118], [k, a, .122, .125]); }
  const back = rot(M.chest, [0, 0, -1]), fwd = rot(M.hips, [0, 0, 1]);
  for (const s of C) {
    const { c } = s, par = M[c.parent], pb = B[c.parent], rest = c.cols.map(col => col.map(p => pt(par, V.sub(p, pb))));
    if (!s.x || reset) { s.x = rest.map(r => r.map(p => p.slice())); s.v = rest.map(r => r.map(() => [0, 0, 0])); }
    const X = s.x, nc = X.length, ns = X[0].length; c.len = c.len || c.cols.map(col => col.slice(1).map((p, j) => V.len(V.sub(p, col[j]))));
    for (let i = 0; i < nc; i++) { X[i][0] = rest[i][0]; for (let j = 1; j < ns; j++) {
      const old = X[i][j], ph = U.time * 5.2 + i * .7 - j * .9, w = (c.wind || 0) * wind, st = 1 - Math.pow(1 - (c.stiff || .1) * (1 - .45 * j / ns), dt * 60); let v = V.mul(s.v[i][j], Math.pow(c.damp || .90, dt * 60)); v = V.add(v, V.mul([.30 * w * Math.sin(ph), -(c.grav == null ? 5.5 : c.grav) + .5 * w * Math.sin(ph * 1.3), 0], dt)); if (w) v = V.mad(v, back, w * (2.2 + .8 * Math.sin(ph * .7)) * dt);
      let p = V.mad(old, v, dt); p = V.mix(p, rest[i][j], st); s.v[i][j] = old; X[i][j] = p; } }
    for (let it = 0; it < 2; it++) {
      if (c.body === 'legs') { const D0 = X.map((r, i) => r.map((p, j) => V.sub(p, rest[i][j]))); for (let i = 0; i < nc; i++) for (let j = 1; j < ns; j++) { const a = c.wrap ? (i + nc - 1) % nc : Math.max(0, i - 1), b = c.wrap ? (i + 1) % nc : Math.min(nc - 1, i + 1); X[i][j] = V.add(rest[i][j], V.add(V.mul(D0[i][j], .7), V.mul(V.add(D0[a][j], D0[b][j]), .15))); } }
      for (let i = 0; i < nc; i++) for (let j = 1; j < ns; j++) {
        let p = X[i][j]; const d = V.sub(p, X[i][j - 1]), l = V.len(d) || 1; p = V.mad(X[i][j - 1], d, c.len[i][j - 1] / l);
        if (c.body === 'legs') { const q = c.cols[i][j], out = rot(M.hips, V.unit([q[0], 0, q[2]])); for (const L of legs) for (let k = 0; k < 14; k++) { const e = seg(p, L[0], L[1]), r = Math.max(L[2], L[3]) + .028; if (V.len(e) >= r) break; p = V.mad(p, out, .016); } }
        else { for (const L of [[M.chest.o, M.hips.o, .215], ...legs.map(q => [q[0], q[1], .13])]) { const e = seg(p, L[0], L[1]), n = V.len(e); if (n < L[2]) p = V.mad(p, V.unit(V.mad(V.mul(e, 1 / (n || 1)), back, 1.2)), L[2] - n); } if (c.body === 'hair') { const e = V.sub(p, pt(M.head, [0, .55, -.03])), n = V.len(e); if (n < .47) p = V.mad(p, V.mul(e, 1 / n), .47 - n); } }
        if (p[1] < .03) p[1] = .03; X[i][j] = p;
      }
    }
    for (let i = 0; i < nc; i++) for (let j = 1; j < ns; j++) { s.v[i][j] = V.mul(V.sub(X[i][j], s.v[i][j]), 1 / dt); const l = V.len(s.v[i][j]); if (l > 9) s.v[i][j] = V.mul(s.v[i][j], 9 / l); }
    for (let i = 0; i < nc; i++) for (let j = 0; j < ns - 1; j++) { const a = c.cols[i][j], b = c.cols[i][j + 1], n0 = c.body === 'legs' ? [a[0] || .001, 0, a[2]] : [0, .05, -1], d0 = V.unit(V.sub(b, a)); setM(U.bones[c.ids[i][j]], turn(d0, V.unit(n0), V.unit(V.sub(X[i][j + 1], X[i][j])), rot(par, V.unit(n0)), X[i][j])); }
  }
}
/* ---- playback ---- */
function pose(root, move, t) { const m = J[root.userData.job][move]; return m.f(t - Math.floor(t)); }
function step(root, dt, o = {}) {
  const U = root.userData; if (!U.move) { U.move = 'idle'; U.t = 0; U.time = 0; U.mix = 1; }
  const m = J[U.job][U.move]; U.t += dt / m.d; U.time += dt; if (U.t >= 1) { U.t -= Math.floor(U.t); if (U.move === 'act' && !U.loop) play(root, U.next || 'idle'); }
  let P = pose(root, U.move, U.t); if (U.mix < 1) { U.mix = Math.min(1, U.mix + dt / .18); P = blend(U.from, P, ss(0, 1, U.mix)); } U.P = P;
  const M = solve(root, P), n = Math.max(1, Math.min(4, Math.ceil(dt / .0167 - .2))); for (let i = 0; i < n; i++) cloth(root, dt / n, U.move === 'run' ? 2.1 : .9, false);
  const k = U.K.blade; if (k) { const b = U.rig.J[k.bone], H = U.hist || (U.hist = []), c = J[U.job][U.move].trail; H.push([pt(M[k.bone], V.sub(k.a, b)), pt(M[k.bone], V.sub(k.b, b)), U.time, c && U.t > c[0] && U.t < c[1] ? 1 : 0]); while (H.length && U.time - H[0][2] > .13) H.shift(); ribbon(root); }
  glow(root); const bl = U.time % 3.7; U.blink(bl > 3.5 && bl < 3.62);
}
function play(root, move, loop) { const U = root.userData; if (U.move === move && move !== 'act') return; U.from = U.P || pose(root, move, 0); U.mix = 0; if (move === 'act' && U.move !== 'act') U.next = U.move; U.move = move; U.t = 0; U.loop = loop; }
/* still frame: runs the cloth for a moment first so that it hangs right */
function apply(root, move, t, o = {}) { const U = root.userData, m = J[U.job][move]; U.move = move; U.loop = 1; U.mix = 1; U.cloth = null; U.hist = []; const n = Math.max(40, Math.ceil((o.pre || (m.d > 1.3 ? .9 : m.d * 2)) * 60)); U.time = 1; U.t = t - n / 60 / m.d; U.t -= Math.floor(U.t); for (let i = 0; i < n; i++) step(root, 1 / 60); U.blink(o.blink); }
/* soft glows and four-point sparkles that always face the viewer */
function glow(root) {
  const U = root.userData, L = U.K.fx; if (!L.length) return; if (!U.gl) U.gl = L.map(f => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); b.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(b, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(f.c) }, s: { value: f.size }, a: { value: 1 }, st: { value: f.star || 0 } }, vertexShader: 'uniform float s;varying vec2 u;void main(){u=position.xy;vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.);q.xy+=position.xy*s*.5;q.z+=.06;gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform vec3 c;uniform float a,st;varying vec2 u;void main(){float r=length(u),g=pow(max(0.,1.-r),2.2);if(st>.5){vec2 q=abs(u);float k=1.-smoothstep(.10,.16,q.x*q.y*5.+max(q.x,q.y)*.16);g=k*step(r,1.);}gl_FragColor=vec4(mix(c,vec3(1.),st>.5?.35:g*.5),g*a);}' })); m.frustumCulled = false; m.renderOrder = 6; root.add(m); return m; });
  L.forEach((f, i) => { const m = U.gl[i], M = U.M[f.bone], p = pt(M, V.sub(f.p, U.rig.b[U.rig.id[f.bone]].p)), k = V.len(M.x), tw = f.tw == null ? 1 : .55 + .45 * Math.sin(U.time * 3.1 + f.tw * 1.7); m.position.set(...p); m.material.uniforms.s.value = f.size * k * tw; m.material.uniforms.a.value = f.a || .9; m.visible = k > .02; });
}
/* the light a blade leaves behind */
function ribbon(root) {
  const U = root.userData, H = U.hist, N = 40; if (!U.rib) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 4), 2)); const ix = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } b.setIndex(ix);
    U.rib = new THREE.Mesh(b, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float a=pow(u.x,1.4)*smoothstep(0.,1.,u.y)*.85;gl_FragColor=vec4(mix(vec3(.70,.87,1.),vec3(1.),u.y*u.x),a);}' })); U.rib.frustumCulled = false; U.rib.renderOrder = 5; root.add(U.rib); }
  const p = U.rib.geometry.attributes.position, q = U.rib.geometry.attributes.uv, K = H.filter(h => h[3]); U.rib.visible = K.length > 1; if (K.length < 2) return; const V3 = (k, f) => { const i = Math.min(K.length - 2, Math.floor(f)), e = f - i, a = K[Math.max(0, i - 1)][k], b = K[i][k], c = K[i + 1][k], d = K[Math.min(K.length - 1, i + 2)][k]; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * e + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * e * e + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * e * e * e)); };
  for (let i = 0; i < N; i++) { const f = i / (N - 1); p.setXYZ(i * 2, ...V3(0, f * (K.length - 1))); p.setXYZ(i * 2 + 1, ...V3(1, f * (K.length - 1))); q.setXY(i * 2, f, 0); q.setXY(i * 2 + 1, f, 1); } p.needsUpdate = q.needsUpdate = true;
}
g.M3D = { apply, step, play, solve, J, POSE, STAND, over, run, keyed, breath, blend, pose };
})(typeof window !== 'undefined' ? window : globalThis);
