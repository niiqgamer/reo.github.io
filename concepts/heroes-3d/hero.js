/* hero.js - skeleton, body, clothes, weapons and hair of the five jobs. H3D.build(job, girl) returns a ready three.js Group */
(function (g) {
'use strict';
const { V, D, Geo, clamp, lerp, ss, rng, hex, curve, cuts, table, snap } = GEO, PI = Math.PI, RAD = PI / 180;
const mixc = (a, b, t) => { a = hex(a); b = hex(b); return a.map((v, i) => v + (b[i] - v) * t); };
const sh = (c, k) => { c = hex(c); return k < 0 ? [c[0] * (1 + k * 1.02), c[1] * (1 + k * 1.05), c[2] * (1 + k * .84)] : mixc(c, [1, .985, .96], k); };
const GOLD = '#dba53c', STEEL = '#aab3c4';

/* ---- skeleton. Every bone rests at a point with no rotation; weights are written as [bone, amount] lists ---- */
class Rig {
  constructor(girl) {
    this.b = []; this.id = {}; this.curtains = []; this.girl = girl;
    const sx = girl ? .265 : .30, hx = girl ? .135 : .145, d = [.766, -.643, 0], A = .43, B = .40; this.A = A; this.B = B;
    const J = this.J = { hips: [0, 1.36, 0], spine: [0, 1.56, 0], chest: [0, 1.80, 0], neck: [0, 2.21, -.01], head: [0, 2.33, .0] };
    for (const [n, s] of [['L', 1], ['R', -1]]) { const S = [s * sx, 2.10, -.01], dd = [s * d[0], d[1], 0], E = V.mad(S, dd, A), W = V.mad(E, dd, B); J['ua' + n] = S; J['fa' + n] = E; J['ha' + n] = W; J['th' + n] = [s * hx, 1.30, 0]; J['sh' + n] = [s * (hx + .012), .74, .015]; J['ft' + n] = [s * (hx + .018), .17, -.02]; this['d' + n] = dd; }
    this.TH = V.len(V.sub(J.shL, J.thL)); this.SH = V.len(V.sub(J.ftL, J.shL));
    const par = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck' }; for (const n in J) this.add(n, J[n], par[n] || null);
  }
  add(n, p, parent) { this.id[n] = this.b.length; this.b.push({ n, p: p.slice(), parent }); return this.b.length - 1; }
  on(n) { const w = [[this.id[n], 1]]; return () => w; }
  torso(p) { const i = this.id, y = p[1], a = ss(1.40, 1.60, y), b = ss(1.66, 1.88, y), c = ss(2.19, 2.32, y); return [[i.hips, 1 - a], [i.spine, a * (1 - b)], [i.chest, a * b * (1 - c)], [i.neck, a * b * c]]; }
  arm(n) { const i = this.id, S = this.J['ua' + n], d = this['d' + n], A = this.A; return p => { const t = V.dot(V.sub(p, S), d), a = ss(-.09, .10, t), b = ss(A - .075, A + .075, t); return [[i.chest, 1 - a], [i['ua' + n], a * (1 - b)], [i['fa' + n], a * b]]; }; }
  leg(n) { const i = this.id, k = this.J['sh' + n][1], f = this.J['ft' + n][1]; return p => { const a = 1 - ss(1.20, 1.38, p[1]), b = 1 - ss(k - .08, k + .08, p[1]), c = 1 - ss(f - .04, f + .07, p[1]); return [[i.hips, 1 - a], [i['th' + n], a * (1 - b)], [i['sh' + n], a * b * (1 - c)], [i['ft' + n], a * b * c]]; }; }
  /* hanging cloth or hair: columns of nodes, simulated in motion.js. cols[c][j] = rest point */
  curtain(name, parent, cols, o = {}) { const ids = cols.map((col, c) => col.slice(0, -1).map((p, j) => this.add(name + c + '_' + j, p, parent))); this.curtains.push(Object.assign({ name, parent, cols, ids, wrap: false }, o)); const nc = cols.length, ns = ids[0].length;
    return (cu, cv) => { const a = o.wrap ? ((Math.floor(cu) % nc) + nc) % nc : clamp(Math.floor(cu), 0, nc - 1), b = o.wrap ? (a + 1) % nc : Math.min(nc - 1, a + 1), t = o.wrap ? cu - Math.floor(cu) : clamp(cu - a), f = clamp(cv - .5, 0, ns - 1), j = Math.min(ns - 1, Math.floor(f)), k = Math.min(ns - 1, j + 1), e = ss(0, 1, f - j); return [[ids[a][j], (1 - t) * (1 - e)], [ids[b][j], t * (1 - e)], [ids[a][k], (1 - t) * e], [ids[b][k], t * e]]; }; }
}
const M4 = (x, y, z, o) => new THREE.Matrix4().set(x[0], y[0], z[0], o[0], x[1], y[1], z[1], o[1], x[2], y[2], z[2], o[2], 0, 0, 0, 1);
/* distance from an axis point to the surface along a horizontal direction */
const ray = (f, c, a) => { const d = [Math.sin(a), 0, Math.cos(a)]; let r = .8; for (let i = 0; i < 40; i++) { const q = f(V.mad(c, d, r)); if (q < .0008) break; r -= q; } return r; };

/* ---- shared state while one hero is built ---- */
class Kit {
  constructor(girl, look) {
    this.girl = girl; this.look = look; this.G = new Geo(); this.R = new Rig(girl); this.fx = [];
    const f = girl ? .94 : 1, J = this.R.J, s = J.uaL[0];
    this.body = D.U(.13, D.ell([0, 1.90, .005], [.262 * f, .29, .188 * f]), D.cap([-s * .74, 2.09, -.015], [s * .74, 2.09, -.015], .098 * f), D.ell([0, 1.64, 0], [.196 * f * (girl ? .93 : 1), .22, .152 * f]), D.ell([0, 1.38, -.01], [.222 * (girl ? 1.0 : .98), .17, .178]));
    if (girl) { const b = this.body; this.body = D.U(.10, b, D.ell([0, 1.94, .115], [.17, .085, .085])); }
    this.headAO = D.ell([0, 2.85, -.02], [.47, .52, .48]);
    this.G.ao = (p, n) => { let a = 1; for (const [f, h, k] of this.occ || []) a *= 1 - clamp((h - f(V.mad(p, n, h))) / h) * k; return a; };
    this.occ = [[p => p[1] < 2.33 ? this.headAO(p) : 1, .22, .55]];
  }
  s(n) { return this.R.J[n]; }
  /* frame of the hand: x = thumb side, y = finger direction, z = palm side */
  hand(n) { const s = n === 'L' ? 1 : -1, d = this.R['d' + n], t = [0, 0, 1], out = V.mul(V.cross(t, d), s); return M4(t, d, V.mul(out, -1), this.s('ha' + n)); }
  /* frame of something held: y = along the grip (thumb side up), x = finger direction */
  grip(n) { const d = this.R['d' + n], y = [0, 0, 1], o = new THREE.Vector3(0, .105, .024).applyMatrix4(this.hand(n)); return M4(d, y, V.cross(d, y), [o.x, o.y, o.z]); }
}

/* ---- body parts ---- */
const P = {
  neck(K) { const { G, R } = K; G.solid(D.U(.05, D.cap([0, 2.08, -.02], [0, 2.46, .0], .088, .092), D.cap([-.12, 2.12, -.02], [.12, 2.12, -.02], .07)), [-.24, 2.0, -.18, .24, 2.5, .2], .022, { c: K.look.skin, k: 'skin', skin: p => R.torso(p), ol: .6 }); },
  pants(K, c, o = {}) { const { G, R } = K, f = K.girl ? .95 : 1; for (const n of ['L', 'R']) { const a = R.J['th' + n], b = R.J['sh' + n], e = R.J['ft' + n], fld = p => .0055 * Math.sin(p[1] * 62 + p[0] * 9 * (n === 'L' ? 1 : -1) + p[2] * 14) * (Math.exp(-(((p[1] - .76) / .09) ** 2)) + .7 * Math.exp(-(((p[1] - 1.18) / .08) ** 2)));
      const fn = D.I(.02, D.bump(D.U(.05, D.limb(V.add(a, [0, .06, -.01]), b, [.142 * f, .137 * f, .112 * f, .094 * f]), D.limb(b, e, [.093 * f, .096 * f, .076 * f])), fld), D.half([0, -1, 0], -(o.lo || .47)), D.half([0, 1, 0], o.hi || 2)); G.solid(fn, [a[0] - .2, .2, -.2, a[0] + .2, 1.5, .2], .024, { c, k: o.k || 'cloth', skin: R.leg(n) }); K['leg' + n] = fn; } },
  boot(K, n, c, o = {}) {
    const { G, R } = K, s = n === 'L' ? 1 : -1, a = R.J['ft' + n], b = R.J['sh' + n], x = a[0], z = a[2], f = K.girl ? .93 : 1, top = o.top || .56, k = o.k || 'leather', w = R.leg(n), W = p => w([p[0], Math.min(p[1], .60), p[2]]);
    const foot = D.U(.075, D.cap([x, .085, z - .045], [x + s * .008, .075, z + .16], .088 * f, .084 * f), D.cap([x + s * .008, .072, z + .16], [x + s * .012, .066, z + .215], .084 * f, .070 * f)), shaft = D.limb([x, .10, z - .005], [b[0], top + .05, b[2] - .012], [.080 * f, .083 * f, .102 * f, .106 * f]);
    const cr = p => (k === 'metal' ? 0 : .006 * Math.sin((p[1] + (p[2] - z) * .45) * 70) * Math.exp(-(((p[1] - .22) / .07) ** 2))), all = D.bump(D.I(.03, D.U(.09, foot, shaft), D.half([0, -1, 0], -.012), D.half([0, 1, 0], top)), cr);
    G.solid(all, [x - .18, -.02, z - .2, x + .18, top + .06, z + .36], .0225, { c, k, skin: W });
    G.solid(D.I(.012, D.grow(foot, .012), D.half([0, 1, 0], .040), D.half([0, -1, 0], 0)), [x - .16, -.03, z - .2, x + .16, .07, z + .36], .018, { c: sh(c, -.5), k: 'leather', skin: R.on('ft' + n), ol: .7 });
    if (o.cuff) { const y0 = top + .035, r0 = .112 * f; G.sheet(36, 9, (u, v) => { const t = u * PI * 2, tri = Math.abs(((u * 2 + .25) % 1) * 2 - 1), dep = .115 + .075 * (1 - tri), r = v < .15 ? r0 - .01 + .02 * Math.sin(v / .15 * PI / 2) : r0 + .01 + .048 * ss(.1, 1, v) + .006 * Math.sin(t * 6 + 1); return [b[0] + Math.sin(t) * r, y0 + .012 * Math.sin(Math.min(1, v / .15) * PI) - dep * v, b[2] - .012 + Math.cos(t) * r]; }, { wrap: 1, th: .018, rim0: 1, c: p => sh(c, .06), ic: sh(c, -.4), k: 'leather', skin: W }); }
    if (o.buckle) { const y = .165; G.ring([x, y + .02, z + .012], V.unit([0, 1, .32]), [.094 * f, .098 * f], .012, { h: .02, c: sh(c, -.42), k: 'leather', skin: R.on('ft' + n), ol: .6 }); }
    K['boot' + n] = all; return all;
  },
  /* sleeve from shoulder to wrist. r = radii, puff adds folds */
  sleeve(K, n, c, o = {}) {
    const { G, R } = K, S = R.J['ua' + n], E = R.J['fa' + n], W = R.J['ha' + n], d = R['d' + n], f = K.girl ? .92 : 1, ru = (o.up || [.108, .106, .092, .086]).map(q => q * f), rf = (o.fo || [.086, .084, .064]).map(q => q * f), amp = o.amp == null ? .0065 : o.amp;
    const fn = D.bump(D.U(.045, D.limb(S, E, ru), D.limb(E, V.mad(W, d, o.end || -.01), rf)), p => { const t = V.dot(V.sub(p, S), d); return amp * Math.sin(t * 46 + p[2] * 24 + p[0] * 5) * (.6 * Math.exp(-(((t - R.A) / .13) ** 2)) + .75); });
    const lo = S.map((v, i) => Math.min(v, W[i]) - .17), hi = S.map((v, i) => Math.max(v, W[i]) + .17); G.solid(fn, [...lo, ...hi], .023, { c, k: o.k || 'cloth', skin: R.arm(n) }); return fn;
  },
  /* round piece along the arm between t0 and t1 of the upper (seg 0) or lower (seg 1) arm */
  cuffRing(K, n, seg, t0, t1, r0, r1, c, o = {}) { const { G, R } = K, A = R.J[(seg ? 'fa' : 'ua') + n], d = R['d' + n], L = seg ? R.B : R.A, f = K.girl ? .92 : 1, up = [0, 0, 1], sd = V.cross(d, up), at = (t, a, r) => { const q = V.mad(A, d, t * L); return V.mad(V.mad(q, up, Math.cos(a) * r), sd, Math.sin(a) * r); }, w = o.rigid ? R.on((seg ? 'fa' : 'ua') + n) : R.arm(n);
    G.sheet(28, o.vs || 6, (u, v) => { const a = u * PI * 2; let r = lerp(r0, r1, v) * f + (o.shape ? o.shape(u, v) : 0); return at(lerp(t0, t1, v) + (o.edge ? o.edge(u, v) : 0), a, r); }, { wrap: 1, flip: 1, th: o.th || .016, rim0: 1, c, ic: o.ic || sh(typeof c === 'function' ? [.4, .3, .3] : c, -.4), k: o.k || 'leather', skin: w, ol: o.ol }); },
  fist(K, n, o = {}) {
    const { G, R } = K, f = [], q = K.girl ? .93 : 1; const F = []; for (let i = 0; i < 4; i++) { const x = .056 - .037 * i, l = [1, 1.06, 1.02, .9][i]; f.push(D.cap([x, .105, -.020], [x, .150 * l, .012], .0245, .0235), D.cap([x, .150 * l, .012], [x, .122 * l, .056], .0235, .022), D.cap([x, .122 * l, .056], [x, .085, .050], .022, .021)); }
    const palm = D.U(.03, D.box([0, .062, -.012], [.070, .060, .036], .032), D.cap([0, -.02, 0], [0, .04, -.005], .050, .056)), th = D.U(.015, D.cap([.050, .028, .012], [.076, .072, .040], .030, .026), D.cap([.076, .072, .040], [.046, .112, .076], .026, .022)), M = K.hand(n).scale(new THREE.Vector3(q, q, q)), fn = D.at(M, D.U(.012, D.U(.010, palm, ...f), th));
    const p = R.J['ha' + n]; G.solid(fn, [p[0] - .24, p[1] - .26, p[2] - .17, p[0] + .24, p[1] + .12, p[2] + .17], .0125, { c: o.c || K.look.skin, k: o.k || (o.c ? 'leather' : 'skin'), skin: R.on('ha' + n), ol: .75, noAO: 1 });
  },
  palm(K, n) { const { G, R } = K, f = [], M = K.hand(n); for (let i = 0; i < 4; i++) { const x = .054 - .036 * i, l = [.94, 1.05, 1, .84][i], fan = (1.5 - i) * .010; f.push(D.cap([x, .105, -.012], [x + fan, .105 + .058 * l, -.008], .0225, .021), D.cap([x + fan, .105 + .058 * l, -.008], [x + fan * 1.8, .105 + .108 * l, .010], .021, .017)); }
    const fn = D.at(M, D.U(.014, D.U(.022, D.box([0, .062, -.012], [.068, .058, .030], .028), D.cap([0, -.02, 0], [0, .04, -.005], .048, .052)), ...f, D.U(.012, D.cap([.050, .030, .004], [.094, .070, .020], .028, .023), D.cap([.094, .070, .020], [.112, .108, .030], .023, .017)))), p = R.J['ha' + n]; G.solid(fn, [p[0] - .27, p[1] - .28, p[2] - .17, p[0] + .27, p[1] + .12, p[2] + .17], .0125, { c: K.look.skin, k: 'skin', skin: R.on('ha' + n), ol: .75, noAO: 1 }); },
  /* close fitting top cut from the body */
  bodice(K, c, o = {}) { const { G, R } = K, lo = o.lo || 1.52, off = o.off || .026, arm = n => D.cap(V.mad(R.J['ua' + n], R['d' + n], .03), V.mad(R.J['ua' + n], R['d' + n], .3), .098), fn = D.I(.036, D.grow(K.body, off), D.half([0, -1, 0], -lo), D.half([0, 1, 0], o.hi || 2.17), D.not(arm('L')), D.not(arm('R'))), b = o.bump ? D.bump(fn, o.bump) : fn; G.solid(b, [-.42, lo - .05, -.32, .42, 2.32, .36], .0225, { c, k: o.k || 'leather', skin: p => R.torso(p) }); K.top = b; return b; },
  belt(K, c, y = 1.55, o = {}) { const { G, R } = K, h = o.h || .034, r = a => ray(K.body, [0, y, 0], a) + (o.off || .040), gold = o.buckle || GOLD;
    G.sheet(44, [0, .12, .5, .88, 1], (u, v) => { const a = u * PI * 2, q = r(a) + .010 * Math.sin(PI * v) ** .5; return [Math.sin(a) * q, y + h - 2 * h * v, Math.cos(a) * q]; }, { wrap: 1, th: .03, rim0: 1, c, k: 'leather', skin: p => R.torso([0, y, 0]) });
    const z = r(0) + (o.bz || .024), q = .052, w = .013; for (const [x, yy, a, b] of [[0, q, q + w, w], [0, -q, q + w, w], [q, 0, w, q], [-q, 0, w, q]]) G.solid(D.box([x, y + yy, z], [a, b, .012], .008), [x - a - .02, y + yy - b - .02, z - .03, x + a + .02, y + yy + b + .02, z + .03], .0085, { c: gold, k: 'metal', skin: () => R.torso([0, y, 0]), ol: .7, noAO: 1 }); },
  /* cloth skirt from the waist. a0..a1 = open range in turns (whole ring if left out) */
  skirt(K, name, c, o) {
    const { G, R } = K, nc = o.cols || 10, ns = o.segs || 2, y0 = o.y0 || 1.56, y1 = o.y1, rx = o.rx, rz = o.rz, wrap = o.a0 == null, a0 = wrap ? 0 : o.a0, a1 = wrap ? 1 : o.a1, rTop = a => ray(K.body, [0, y0, 0], a) + (o.off || .030), prof = o.prof || (v => Math.pow(v, .8)), zc = o.zc || 0;
    const R0 = (a, v) => { const t = rTop(a), e = 1 / Math.hypot(Math.sin(a) / rx, Math.cos(a) / rz); return lerp(t, e, prof(v)); }, nodes = Array.from({ length: nc }, (_, i) => { const u = wrap ? i / nc : lerp(a0, a1, i / (nc - 1)), a = u * PI * 2; return Array.from({ length: ns + 1 }, (_, j) => { const v = j / ns, r = R0(a, v); return [Math.sin(a) * r, lerp(y0, y1, v), Math.cos(a) * r + zc * v]; }); });
    const w = R.curtain(name, 'hips', nodes, Object.assign({ wrap, body: 'legs', stiff: o.stiff || .16 }, o.sim)), us = o.us || 60, hem = o.hem || (() => 0), fold = o.fold == null ? .022 : o.fold, kf = o.kf || 9;
    G.sheet(us, o.vs || 14, (u, v) => { const U = wrap ? u : lerp(a0, a1, u), a = U * PI * 2, vv = Math.floor(v * 1e4 + .5) / 1e4, r = R0(a, vv) + fold * vv * (Math.sin(a * kf + .6) + .35 * Math.sin(a * kf * 2.1 + 2)) + (o.puff || 0) * Math.sin(PI * Math.min(1, vv * 1.4)); return [Math.sin(a) * r, lerp(y0, y1, vv) + hem(U, vv), Math.cos(a) * r + zc * vv]; },
      { wrap, th: o.th || .016, c, ic: o.ic || (typeof c === 'function' ? '#5a4550' : sh(c, -.35)), k: o.k || 'cloth', skin: (p, u, v) => { const q = w((wrap ? u * nc : u * (nc - 1)), clamp(v) * ns); return q; } });
    return { w, R0, a0, a1, nc, ns, wrap, y0, y1, zc, fold, kf, hem };
  },
  cape(K, name, c, o) {
    const { G, R } = K, nc = o.cols || 5, ns = o.segs || 4, w0 = o.w0 || .24, w1 = o.w1 || .52, y0 = o.y0 || 2.13, y1 = o.y1, z0 = o.z0 || -.20, z1 = o.z1 || -.42, at = (u, v) => { const x = (u - .5) * 2, wd = lerp(w0, w1, Math.pow(v, .8)), wrapz = .16 * x * x * (1 - v * .55); return [x * wd, lerp(y0, y1, v) + (1 - x * x) * .02 * (1 - v), lerp(z0, z1, Math.pow(v, .8)) + wrapz]; };
    const w = R.curtain(name, 'chest', Array.from({ length: nc }, (_, i) => Array.from({ length: ns + 1 }, (_, j) => at(i / (nc - 1), j / ns))), { body: 'back', stiff: o.stiff || .05, wind: 1 }), hem = o.hem || (() => 0), kf = o.kf || 4.5;
    G.sheet(o.us || 40, o.vs || 20, (u, v) => { const p = at(u, v), f = (.030 * v + .008) * Math.sin(u * PI * 2 * kf + .8) + .012 * v * Math.sin(u * PI * 2 * kf * 2 + 2); return [p[0], p[1] + hem(u, v), p[2] - f]; }, { flip: 1, th: .016, rim0: 1, c, ic: o.ic || sh(typeof c === 'function' ? '#803038' : c, -.38), k: 'cloth', iao: .85, skin: (p, u, v) => w(u * (nc - 1), clamp(v) * ns) });
  },
  /* shoulder cape / collar piece with a scalloped or pointed hem and a trim band */
  mantle(K, c, o = {}) {
    const { G, R } = K, f = K.girl ? .92 : 1, rx = (o.rx || .425) * f, rz = o.rz || .275, y0 = o.y0 || 2.285, y1 = o.y1 || 1.90, rn = o.rn || .128, tr = o.trim || GOLD, n = o.n || 8, amp = o.amp == null ? .055 : o.amp, tri = o.point, hem = u => { const t = Math.abs(((u * n + (o.ph || 0)) % 1) * 2 - 1); return -(tri ? 1 - t : Math.sqrt(1 - t * t * .96)) * amp; };
    const at = (u, v) => { const a = u * PI * 2, e = 1 / Math.hypot(Math.sin(a) / rx, Math.cos(a) / rz), r = lerp(rn, e, Math.pow(Math.sin(v * PI / 2), .92)) + .010 * v * Math.sin(a * n + 1); return [Math.sin(a) * r, y0 - (y0 - y1) * Math.pow(v, 2.1) + hem(u) * v * v, Math.cos(a) * r - .005]; };
    G.sheet(64, cuts(12, .90, .975), at, { wrap: 1, th: .018, c: (p, u, v) => v > .90 && v < .975 ? tr : c, k: (p, u, v) => v > .90 && v < .975 ? 'metal' : 'cloth', ic: o.ic || sh(c, -.4), skin: p => { const w = ss(.13, .35, Math.abs(p[0])) * .92, y = ss(2.2, 2.34, p[1]) * .5; return [[R.id.chest, 1 - w - y * (1 - w)], [R.id.neck, y * (1 - w)], [R.id['ua' + (p[0] > 0 ? 'L' : 'R')], w]]; } });
  },
  collar(K, c, o = {}) { const { G, R } = K; G.sheet(36, cuts(5, .16), (u, v) => { const a = u * PI * 2, r = lerp(.128, .112, v) + (o.flare || .012) * (1 - v); return [Math.sin(a) * r, (o.y || 2.335) - v * .11 - .025 * Math.cos(a), Math.cos(a) * r - .005]; }, { wrap: 1, th: .016, rim0: 1, c: (p, u, v) => v < .16 ? GOLD : c, k: (p, u, v) => v < .16 ? 'metal' : 'cloth', ic: sh(c, -.3), skin: () => [[R.id.neck, .8], [R.id.chest, .2]] }); },
  /* flat strip lying on the front of the body */
  strip(K, y0, y1, hw, c, off = .040, o = {}) { const { G, R } = K, f = o.base || K.body; G.sheet(cuts(6, .10, .90), 12, (u, v) => { const y = lerp(y0, y1, v), x = (u - .5) * 2 * hw, a = Math.atan2(x, .22), r = ray(f, [0, y, 0], a) + off; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, { th: .012, rim0: 1, c: (p, u) => u < .10 || u > .90 ? GOLD : c, k: (p, u) => u < .10 || u > .90 ? 'metal' : 'cloth', skin: p => R.torso(p), ol: .6 }); },
  bell(K, n, c, ic, o = {}) { P.cuffRing(K, n, 1, o.t0 || .10, o.t1 || 1.02, .094, o.r || .185, (p, u, v) => v > .88 && v < .97 ? GOLD : c, { th: .014, vs: cuts(9, .88, .97), k: (p, u, v) => v > .88 && v < .97 ? 'metal' : 'cloth', shape: (u, v) => .006 * v * Math.sin(u * PI * 12) + .012 * Math.sin(PI * v), edge: (u, v) => v * v * .20 * Math.max(0, Math.cos((u - .5) * PI * 2)), ic }); },
  star(K, M, r, c, skin) { const v = []; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, q = i % 2 ? r * .26 : r; v.push([Math.sin(a) * q, Math.cos(a) * q * (i % 4 === 0 ? 1.2 : 1)]); } K.G.plate(v, .010, { xf: M, c, k: 'metal', skin, ol: .35, noAO: 1 }); },
  scarf(K, c, o = {}) {
    const { G, R } = K, y = o.y || 2.225, tor = (R0, yy, r, ph, dz) => p => { const x = p[0] / 1.10, z = p[2] - dz, a = Math.atan2(x, z), q = Math.hypot(x, z) - R0, h = p[1] - yy + .035 * Math.cos(a) + .010 * Math.sin(a * 3 + ph); return (Math.hypot(q, h * .95) - r - .007 * Math.sin(a * 7 + ph * 2 + h * 40)) * .86; };
    const fn = D.U(.022, tor(.150, y + .035, .054, 0, .0), tor(.176, y - .030, .058, 2, .012)); G.solid(fn, [-.32, y - .2, -.28, .32, y + .16, .32], .0185, { c, k: 'cloth', skin: p => [[R.id.chest, .75], [R.id.neck, .25]] });
    for (const [a0, a1, yy, r] of [[-1.7, .9, .012, .0065], [-.6, 1.9, -.045, .006], [-1.2, .2, .062, .005]]) G.ink(fn, Array.from({ length: 6 }, (_, i) => { const a = lerp(a0, a1, i / 5); return [Math.sin(a) * .28, y + yy - .035 * Math.cos(a), Math.cos(a) * .28]; }), r, { c: sh(c, -.62), skin: () => [[R.id.chest, .75], [R.id.neck, .25]] });
    if (o.tail === 0) return; const wds = [.055, .075, .085, .090, .095], L = o.tail || .62; for (const [s, l, ph] of [[-.05, L, 0], [.05, L * .78, 1.4]]) { const nodes = Array.from({ length: 6 }, (_, i) => [s * (1 + i * .55), y + .02 - i / 5 * l * .55, -.17 - i / 5 * l * .75]), w = R.curtain('scarf' + ph, 'chest', [nodes], { body: 'back', stiff: .02, wind: 2.2 }), cv = curve(nodes, 20);
      G.sheet(8, 20, (u, v) => { const p = cv[Math.round(v * 20)], x = (u - .5) * 2, wd = lerp(.045, .085, ss(0, .7, v)), notch = v > .85 ? (1 - Math.abs(x)) * -.07 * (v - .85) / .15 : 0; return [p[0] + x * wd, p[1] - notch * .5 + .010 * Math.sin(x * 3 + v * 9 + ph), p[2] - notch + .016 * Math.sin(x * 2.4 + ph)]; }, { flip: 1, th: .014, rim0: 1, c, ic: sh(c, -.25), k: 'cloth', iao: .8, skin: (p, u, v) => w(0, clamp(v) * 5) }); }
  }
};

/* ---- head ---- */
const CH = 2.35; /* chin height; the head is 1 unit tall */
const FACE = table([[0, 0, .270, .250], [.012, .060, .315, .170], [.04, .118, .345, .05], [.09, .190, .368, -.06], [.16, .268, .380, -.17], [.25, .342, .386, -.29], [.35, .398, .388, -.39], [.46, .430, .394, -.455], [.58, .442, .402, -.488], [.72, .428, .388, -.470], [.84, .366, .318, -.392], [.93, .256, .206, -.274], [.98, .140, .096, -.152], [1, 0, -.022, -.024]]);
const facePt = (u, y) => { const a = u * PI * 2, [w, f, b] = FACE(y), s = Math.sin(a), c = Math.cos(a), zc = lerp(b, f, .46), e = 2 / (c > 0 ? 2.25 : 2.05), X = Math.sign(s) * Math.pow(Math.abs(s), e) * w, Z = c > 0 ? zc + (f - zc) * Math.pow(c, e) : zc - (zc - b) * Math.pow(-c, e); let z = Z; if (c > 0) { z += .030 * Math.exp(-((X / .026) ** 2) - (((y - .270) / .030) ** 2)) + .012 * Math.exp(-((X / .06) ** 2) - (((y - .155) / .05) ** 2)); for (const q of [-1, 1]) z -= .012 * Math.exp(-(((X - q * .18) / .085) ** 2) - (((y - .42) / .085) ** 2)); } return [X, CH + y, z]; };
function headMesh(K, tex) {
  const { R } = K, G = new Geo(), vs = [0, .004, .012, .024]; for (let i = 2; i <= 48; i++) vs.push(i / 48 * .976); vs.push(.988, .996, 1); const vv = vs.filter((v, i) => !i || v > vs[i - 1]);
  G.sheet(72, vv.slice().reverse(), (u, v) => facePt(u, v), { wrap: 1, pole: 1, c: K.look.skin, k: 'skin', skin: R.on('head'), ol: .8 });
  /* face light comes from a rounder form, so nose and sockets do not break the shading */
  for (let i = 0; i < G.count; i++) { const p = G.p.slice(i * 3, i * 3 + 3), e = V.unit([p[0] / .20, (p[1] - CH - .52) / .34, (p[2] + .02) / .19]), n = V.unit(V.mix(G.n.slice(i * 3, i * 3 + 3), e, p[2] > -.05 ? .72 : .3)); for (let k = 0; k < 3; k++) G.n[i * 3 + k] = n[k]; G.u[i * 2] = p[2] > 0 ? clamp(p[0] + .5, .002, .998) : p[0] > 0 ? .998 : .002; G.u[i * 2 + 1] = clamp(p[1] - CH, .002, .998); if (p[2] > 0) G.m[i * 4 + 2] *= 1 - .8 * Math.exp(-((p[0] / .07) ** 2) - (((p[1] - CH - .275) / .06) ** 2)); /* no ink blot at the nose in profile */ }
  for (const s of [-1, 1]) K.G.solid(D.U(.02, D.ell([s * .428, CH + .385, -.030], [.035, .085, .055]), D.ell([s * .440, CH + .425, -.045], [.034, .050, .055])), [s * .43 - .12, CH + .24, -.16, s * .43 + .12, CH + .56, .10], .017, { c: K.look.skin, k: 'skin', skin: R.on('head'), ol: .7 });
  return G;
}

/* ---- hair: a cap plus tapered locks that start at the crown, follow the skull and then hang or flick ---- */
const HC = [0, CH + .555, -.035], HR = [.470, .490, .492], WH = V.unit([.05, .93, -.36]), WF = V.orth([0, 0, 1], WH), WS = V.cross(WH, WF);
const hdir = (ph, al) => { const s = Math.sin(ph); return V.add(V.mul(WH, Math.cos(ph)), V.add(V.mul(WF, s * Math.cos(al)), V.mul(WS, s * Math.sin(al)))); };
const hpt = (d, r = 1) => { const k = 1 / Math.hypot(d[0] / HR[0], d[1] / HR[1], d[2] / HR[2]); return V.mad(HC, d, k * r); };
const hn = p => V.unit([(p[0] - HC[0]) / HR[0] ** 2, (p[1] - HC[1]) / HR[1] ** 2, (p[2] - HC[2]) / HR[2] ** 2]);
class Hair {
  constructor(K, seed = 7) { this.K = K; this.r = rng(seed); this.n = 0; this.c = K.look.hair; this.head = K.R.on('head'); }
  /* long back hair: a curtain of nodes round the back; returns the weight function for its locks */
  fall(y1, rx, rz, o = {}) { const nc = 7, ns = 4, y0 = CH + .40, A = i => lerp(82, 278, i / (nc - 1)) * RAD, w = this.K.R.curtain('hair', 'head', Array.from({ length: nc }, (_, i) => Array.from({ length: ns + 1 }, (_, j) => { const t = j / ns, a = A(i), k = lerp(1.08, .92, t); return [Math.sin(a) * rx * k, lerp(y0, y1, t), Math.cos(a) * rz * k - .035 - .03 * t]; })), Object.assign({ body: 'hair', stiff: .10, wind: .5, grav: 4 }, o)), hd = this.K.R.id.head;
    return p => { const a = Math.atan2(p[0], p[2] + .035), d = ((a / RAD) + 360) % 360, cu = clamp((d - 82) / 196) * (nc - 1), cv = clamp((y0 - p[1]) / (y0 - y1)) * ns, k = ss(y0 + .02, y0 - .22, p[1]); return k <= 0 ? [[hd, 1]] : [[hd, 1 - k], ...w(cu, cv).map(q => [q[0], q[1] * k])]; }; }
  j(a) { return (this.r() * 2 - 1) * a; }
  cap(o = {}) { const { G } = this.K; if (this.K.hatFit) o = Object.assign({ r: .93 }, o); G.sheet(48, 16, (u, v) => { const al = u * PI * 2, lim = lerp(o.front || 92, o.back || 140, ss(20, o.hi || 120, Math.abs(((u * 360 + 180) % 360) - 180))) * RAD; return hpt(hdir(Math.max(.001, v * lim), al), (o.r || .985)); }, { wrap: 1, pole: 1, flip: 1, c: sh(this.c, -.22), k: 'hair', skin: this.head, th: .02, ol: .6, t: () => .5 }); }
  /* al = angle round the crown in degrees (0 = front, 90 = the hero's left), p0..p1 = polar range on the skull, tail = free length, out = flick */
  lock(al, p0, p1, tail, w, o = {}) {
    const N = o.N || 12, A = al * RAD, pts = [], nr = [], tw = (o.tw || 0) * RAD, l0 = o.lift || .02, l1 = o.lift1 == null ? l0 + .03 : o.lift1, arc = (p1 - p0) * RAD * .49, tot = arc + tail; let p, d, last;
    const steps = Math.max(3, Math.round(N * arc / tot)); for (let i = 0; i <= steps; i++) { const t = i / steps, q = hdir(lerp(p0, p1, t) * RAD, A + tw * t); p = hpt(q, 1 + lerp(l0, l1, t) / .49 - (o.root && i === 0 ? .03 : 0)); pts.push(p); nr.push(hn(p)); }
    d = V.unit(V.sub(pts[steps], pts[steps - 1])); const O = V.unit([nr[steps][0], 0, nr[steps][2]]), rest = N - steps, seg = tail / Math.max(1, rest), aim = V.unit(V.add(V.add([0, -(o.drop == null ? 1 : o.drop), 0], V.mul(O, o.out || 0)), o.push || [0, 0, 0])); for (let i = 1; i <= rest; i++) { const t = i / rest; let e = V.unit(V.mix(d, aim, o.bend == null ? ss(0, .7, t) : o.bend * t)); if (o.curl && t > .55) e = V.unit(V.mad(e, O, o.curl * (t - .55) * 2.2)); p = V.mad(p, e, seg); if (o.wave) p = V.mad(p, V.cross(O, [0, 1, 0]), o.wave * Math.sin(t * 9 + (o.wp || 0)) * ss(0, .3, t)); pts.push(p); last = nr[nr.length - 1]; nr.push(V.orth(V.mix(last, O, .3), e)); }
    if (this.K.hatFit) for (let i = 0; i < pts.length; i++) pts[i] = this.K.hatFit(pts[i]); this.strand(pts, nr, w, o); return p;
  }
  strand(pts, nr, w, o = {}) {
    const id = ++this.n, c = o.c || sh(this.c, (o.k || 0) + this.j(.035)), n = pts.length - 1, h = o.h || w * .46, tip = o.tip == null ? .0 : o.tip, W = o.prof || (t => Math.pow(clamp(t < .32 ? lerp(o.w0 == null ? .55 : o.w0, 1, ss(0, .32, t)) : 1 - Math.pow((t - .32) / .68, 1.7) * (1 - tip)), .85));
    const g0 = this.K.G, i0 = g0.count, pi = new Map(); pts.forEach((p, i) => pi.set(i, p));
    g0.tube(pts, t => [w * W(t), h * W(t)], { n: 7, up: nr, sec: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s > 0 ? s * (1 - .15 * c * c) : s * .42]; }, c, k: 'hair', id: id * .137 % 1, t: (u, v) => v, ol: (p, u, v) => (o.ol == null ? .72 : o.ol) * (1 - .8 * v ** 5), ao: o.ao, skin: o.skin ? (p, u, v) => o.skin(p, v) : this.head });
    /* blend every lock normal with the whole hair volume, so light reads as one mass */
    const bl = o.vol == null ? .55 : o.vol; for (let i = i0; i < g0.count; i++) { const p = [g0.p[i * 3], g0.p[i * 3 + 1], g0.p[i * 3 + 2]], e = p[1] > HC[1] - .25 ? hn(p) : V.unit([p[0], .12, p[2] + .03]), m = V.unit(V.mix([g0.n[i * 3], g0.n[i * 3 + 1], g0.n[i * 3 + 2]], e, bl)); for (let k = 0; k < 3; k++) g0.n[i * 3 + k] = m[k]; }
  }
  row(n, a0, a1, f) { for (let i = 0; i < n; i++) f(lerp(a0, a1, n > 1 ? i / (n - 1) : .5), i, n); }
  /* closes the whorl */
  crown(o = {}) { this.row(o.n || 7, 0, 308, a => this.lock(a + this.j(8), -13, 40 + this.j(6), .05, .066, Object.assign({ lift: .034, lift1: .046, out: .1, w0: .2 }, o))); }
  /* fringe: pointed locks over the forehead; len(x) = free length by angle */
  fringe(o = {}) { const n = o.n || 15, sp = o.spread || 68, L0 = o.len || .165, w = o.w || .056; this.row(n - 2, -sp + 4, sp - 4, a => this.lock(a + this.j(3), 26, 91, L0 * .80 + this.j(.03), w * 1.1, { lift: .010, lift1: .018, k: -.16, out: -.05, bend: .8, ol: .5 })); this.row(n, -sp, sp, (a, i) => { const e = Math.abs(a) / sp, L = L0 * (1 + .55 * e * e) + this.j(.03) + (i % 2 ? .03 : -.01), pt = o.part == null ? 0 : (a > o.part ? 1 : -1) * (o.open || .3); this.lock(a + this.j(2), 9 + this.j(3), 91 + 3 * e, L, w * (1 + this.j(.18)), { lift: .028, lift1: .046 + this.j(.006), tw: (o.sweep || 0) + this.j(5) + pt * 22 * (1 - e), out: -.03 + this.j(.05), push: [Math.sin(a * RAD) * .12 + (o.sweep || 0) * .012 + pt * .5, 0, 0], tip: .02, bend: .8, k: this.j(.04) }); }); }
}
const HAIR = {
  fluffy(h) { h.cap({ back: 128 });
    h.row(19, 60, 300, a => h.lock(a + h.j(4), 60, 116, .23 + h.j(.05), .074, { lift: .0, lift1: .015, k: -.26, out: .10 + h.j(.1), ol: .5 }));
    h.row(22, 58, 302, a => h.lock(a + h.j(4), 34, 102 + h.j(8), .21 + h.j(.05), .072, { lift: .022, lift1: .045, k: -.10, tw: h.j(9), out: .40 + h.j(.25), curl: .5 }));
    h.row(21, 46, 314, a => h.lock(a + h.j(5), 10, 80 + h.j(9), .18 + h.j(.04), .074, { lift: .038, lift1: .068, tw: h.j(12), out: .60 + h.j(.3), curl: .55 }));
    for (const s of [-1, 1]) { h.lock(s * 70, 22, 97, .33, .056, { lift: .03, lift1: .034, push: [s * .05, 0, .10], bend: .9 }); h.lock(s * 78, 28, 99, .27, .056, { lift: .034, lift1: .05, out: .15 }); }
    h.fringe({}); h.crown(); h.row(7, 0, 320, a => h.lock(a + h.j(14), 6, 32 + h.j(8), .10 + h.j(.03), .044, { lift: .034, lift1: .078, out: .6, drop: -.25, bend: .9 }));
  },
  bob(h) { h.cap({ back: 138 });
    h.row(18, 62, 298, a => h.lock(a + h.j(3), 50, 112, .34 + h.j(.03), .080, { lift: .0, lift1: .02, k: -.24, out: -.02, ol: .5 }));
    h.row(26, 54, 306, a => h.lock(a + h.j(3), 10, 106, .37 + h.j(.035), .068, { lift: .034, lift1: .055, tw: h.j(5), out: .16, curl: -.75, N: 16 }));
    for (const s of [-1, 1]) { h.lock(s * 64, 12, 98, .43, .056, { lift: .04, lift1: .05, push: [s * .04, 0, .06], N: 16, bend: .9 }); h.lock(s * 72, 12, 101, .46, .060, { lift: .045, lift1: .06, out: .06, curl: -.5, N: 16 }); }
    h.fringe({ len: .150 }); h.crown(); h.K.ribbon && h.K.ribbon(); },
  crest(h) { h.cap({ back: 126 });
    h.row(18, 64, 296, a => h.lock(a + h.j(4), 60, 114, .20 + h.j(.05), .076, { lift: .0, lift1: .02, k: -.26, out: .3, ol: .5 }));
    h.row(19, 60, 300, a => h.lock(a + h.j(4), 32, 96 + h.j(7), .24 + h.j(.05), .078, { lift: .025, lift1: .06, k: -.08, tw: h.j(9), out: .8 + h.j(.2), drop: .55, curl: .6 }));
    h.row(17, 40, 320, a => h.lock(a + h.j(5), 8, 66 + h.j(8), .25 + h.j(.05), .080, { lift: .04, lift1: .085, tw: h.j(10), out: 1, drop: .1 + h.j(.15), bend: .6, curl: .3 }));
    h.row(10, 70, 290, a => h.lock(a + h.j(8), 2, 34 + h.j(8), .24 + h.j(.05), .066, { lift: .04, lift1: .10, out: .8, drop: -.55, bend: .55 }));
    for (const s of [-1, 1]) h.lock(s * 72, 22, 97, .32, .058, { lift: .03, lift1: .036, push: [s * .05, 0, .12], bend: .9 });
    h.fringe({ sweep: 9, len: .15, w: .062 }); h.row(5, -40, 40, a => h.lock(a, 0, 34 + h.j(6), .20 + h.j(.04), .060, { lift: .04, lift1: .10, out: .5, drop: -.5, push: [.25, 0, 0], bend: .5 })); h.crown(); },
  tail(h) { const { K } = h, T = [0, CH + .80, -.55]; h.cap({ front: 84, back: 122, hi: 145 });
    /* every strand runs over the skull from the hairline to the tie */
    const dT = V.unit(V.sub(T, HC)), over = (d0, r, n) => { const w = Math.acos(clamp(V.dot(d0, dT), -1, 1)), o = []; for (let i = 0; i <= n; i++) { const t = i / n, a = Math.sin((1 - t) * w) / Math.sin(w), b = Math.sin(t * w) / Math.sin(w); o.push(i === n ? T : hpt(V.unit(V.add(V.mul(d0, a), V.mul(dT, b))), r + .02 * t)); } return o; };
    h.row(46, 0, 352, (a, i) => { const s = Math.sin(a * RAD), c = Math.cos(a * RAD), sd = 180 - Math.abs(a - 180), d0 = V.unit([s * .9, lerp(.46, -.98, ss(20, 128, sd)) + h.j(.05), c]), pts = over(d0, 1.028 + (i % 2) * .014, 11); h.strand(pts, pts.map(hn), .074 + h.j(.006), { w0: .8, tip: .42, k: i % 2 ? 0 : -.05 }); });
    for (const s of [-1, 1]) { h.lock(s * 68, 26, 98, .40, .054, { lift: .03, lift1: .036, push: [s * .04, 0, .10], N: 14, bend: .9 }); h.lock(s * 75, 30, 100, .30, .050, { lift: .035, lift1: .04, k: -.06, bend: .9 }); }
    h.fringe({ len: .15, w: .058 });
    const nd = [[0, 0, 0], [0, .10, -.20], [.0, .0, -.42], [.0, -.24, -.55], [.0, -.52, -.60], [0, -.80, -.56]].map(p => V.add(T, p)), w = K.R.curtain('tail', 'head', [nd], { body: 'hair', stiff: .045, wind: .8, grav: 3 }), cv = curve(nd, 16);
    K.G.ring(V.add(T, [0, .03, -.05]), V.unit([0, .3, -1]), .072, .030, { c: GOLD, k: 'metal', skin: h.head, ol: .7, noAO: 1 });
    for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, r = i % 2 ? .115 : .07, L = .82 + h.j(.18), pts = [], nr = [], n = 14; for (let j = 0; j <= n; j++) { const t = j / n * L, q = cv[Math.min(16, Math.round(t * 16))], q2 = curve(nd, 64)[Math.round(t * 64)], sp = Math.sin(PI * Math.pow(t, .6)) * r + .02, o = [Math.cos(a) * sp, Math.sin(a) * sp * .5 * (1 - t), Math.sin(a) * sp * .8]; pts.push(V.add(q2, o)); nr.push(V.unit([Math.cos(a), .25 + Math.sin(a) * .4, Math.sin(a) - .25])); } h.strand(pts, nr, .066, { vol: .15, skin: (p, v) => w(0, v * L * 5), k: i % 2 ? 0 : -.10 }); }
    K.extraHead && K.extraHead(); },
  shag(h) { h.cap({ back: 132 });
    h.row(18, 60, 300, a => h.lock(a + h.j(4), 58, 114, .30 + h.j(.05), .078, { lift: .0, lift1: .015, k: -.26, out: .05, ol: .5 }));
    h.row(24, 56, 304, a => h.lock(a + h.j(4), 30, 104 + h.j(6), .30 + h.j(.06), .072, { lift: .02, lift1: .045, tw: h.j(9), out: .30 + h.j(.2), curl: .55, N: 14 }));
    for (const s of [-1, 1]) { h.lock(s * 68, 24, 98, .38, .056, { lift: .03, lift1: .034, push: [s * .05, 0, .10], bend: .9 }); h.lock(s * 76, 24, 100, .30, .056, { lift: .035, lift1: .045, out: .15 }); }
    h.fringe({ len: .17 }); if (!h.K.hatFit) h.crown(); },
  braid(h) { const { K } = h; h.cap({ back: 134 });
    h.row(24, 58, 302, a => h.lock(a + h.j(3), 30, 108, .13 + h.j(.03), .070, { lift: .015, lift1: .025, out: -.25, tw: a > 180 ? -10 : 10, N: 12 }));
    for (const s of [-1, 1]) { h.lock(s * 67, 24, 98, .42, .052, { lift: .03, lift1: .034, push: [s * .04, 0, .10], N: 14, bend: .9 }); h.lock(s * 74, 24, 100, .34, .052, { lift: .034, lift1: .04, k: -.06 }); }
    h.fringe({ len: .16, part: 8, open: .35 });
    const nd = curve([[.20, CH + .10, -.36], [.27, CH - .12, -.26], [.29, CH - .30, .02], [.25, CH - .50, .22], [.23, CH - .74, .25]], 6), w = K.R.curtain('braid', 'chest', [nd], { body: 'hair', stiff: .22, grav: 3 }), cv = curve(nd, 60), N = 11;
    for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const t0 = (i + (s > 0 ? .5 : 0)) / (N + 1.2), g1 = 1 - .35 * t0, pts = [], nr = []; for (let j = 0; j <= 8; j++) { const e = j / 8, t = clamp(t0 + e * .155), q = cv[Math.round(t * 60)], tn = V.unit(V.sub(cv[Math.min(60, Math.round(t * 60) + 2)], cv[Math.max(0, Math.round(t * 60) - 2)])), out = V.orth([.55, 0, .8], tn), sd = V.cross(tn, out), x = s * lerp(1.15, -.45, ss(0, 1, e)) * .052 * g1; pts.push(V.add(q, V.add(V.mul(sd, x), V.mul(out, (.030 + .022 * Math.sin(PI * e)) * g1)))); nr.push(out); } h.strand(pts, nr, .046 * g1, { h: .040 * g1, vol: 0, w0: .4, tip: .3, skin: (p, v) => w(0, (t0 + v * .155) * 6), k: s * .03, ol: .7 }); }
    { const e = cv[57]; K.G.solid(D.ball(e, .040), [e[0] - .06, e[1] - .06, e[2] - .06, e[0] + .06, e[1] + .06, e[2] + .06], .014, { c: '#3f8a4c', k: 'cloth', skin: () => w(0, 5.6) }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const pts = curve([e, V.add(e, [Math.sin(a) * .04, -.07, Math.cos(a) * .04]), V.add(e, [Math.sin(a) * .015, -.16, Math.cos(a) * .015])], 8); h.strand(pts, pts.map(() => [Math.sin(a), 0, Math.cos(a)]), .030, { vol: 0, skin: () => w(0, 5.9) }); } } },
  silk(h) { h.cap({ back: 138 });
    h.row(18, 62, 298, a => h.lock(a + h.j(2), 50, 112, .40 + h.j(.03), .080, { k: -.24, lift: 0, lift1: .015, out: -.02, ol: .5 }));
    h.row(26, 56, 304, a => h.lock(a + h.j(3), 24, 106, .42 + h.j(.04), .066, { lift: .025, lift1: .042, out: .05, curl: -.3, N: 14 }));
    for (const s of [-1, 1]) { h.lock(s * 62, 20, 98, .46, .054, { lift: .034, lift1: .040, push: [s * .05, 0, .06], N: 14, bend: .9 }); h.lock(s * 70, 20, 100, .52, .056, { lift: .038, lift1: .046, N: 14 }); }
    h.fringe({ part: 0, open: .30, len: .175 }); if (!h.K.hatFit) h.crown(); },
  long(h) { h.cap({ back: 138 }); const w = h.fall(CH - .95, .43, .40);
    h.row(20, 66, 294, a => h.lock(a + h.j(2), 46, 110, 1.02 + h.j(.06), .088, { k: -.22, lift: 0, lift1: .015, out: .05, N: 16, skin: w, ol: .5 }));
    h.row(27, 60, 300, a => h.lock(a + h.j(3), 22, 105, 1.10 + h.j(.09), .072, { lift: .022, lift1: .042, out: .09 + h.j(.04), curl: h.j(.3), N: 18, skin: w }));
    for (const s of [-1, 1]) { h.lock(s * 62, 20, 98, .50, .052, { lift: .034, lift1: .040, push: [s * .05, 0, .08], N: 15, bend: .9 }); h.lock(s * 70, 20, 100, .74, .058, { lift: .038, lift1: .044, push: [s * .12, 0, .12], N: 16 }); }
    h.fringe({ len: .155 }); if (!h.K.hatFit) h.crown(); },
  neat(h) { h.cap({ back: 126 });
    h.row(19, 60, 300, a => h.lock(a + h.j(3), 56, 112, .19 + h.j(.03), .076, { k: -.24, lift: 0, lift1: .012, out: .02, ol: .5 }));
    h.row(24, 56, 304, a => h.lock(a + h.j(4), 10, 98 + h.j(5), .21 + h.j(.04), .072, { lift: .028, lift1: .048, tw: h.j(6) + 6, out: .16 + h.j(.1), curl: .35 }));
    for (const s of [-1, 1]) { h.lock(s * 70, 18, 97, .28, .056, { lift: .034, lift1: .036, push: [s * .04, 0, .08], bend: .9 }); h.lock(s * 77, 18, 98, .22, .054, { lift: .036, lift1: .042, k: -.05 }); }
    h.fringe({ sweep: 12, len: .155 }); h.crown(); },
  wave(h) { h.cap({ back: 138 }); const w = h.fall(CH - .98, .46, .42), wv = ph => (p, t) => [p[0], p[1], p[2]];
    h.row(18, 66, 294, a => h.lock(a + h.j(2), 46, 110, 1.0 + h.j(.05), .096, { k: -.20, lift: 0, lift1: .015, out: .07, N: 16, skin: w, ol: .5 }));
    h.row(25, 58, 302, (a, i) => h.lock(a + h.j(3), 10, 104, 1.06 + h.j(.10), .078, { lift: .030, lift1: .052, out: .10, N: 22, skin: w, wave: .055, wp: i * 1.7 }));
    for (const s of [-1, 1]) { h.lock(s * 63, 14, 98, .56, .054, { lift: .036, lift1: .042, push: [s * .05, 0, .08], N: 18, wave: .034, bend: .9 }); h.lock(s * 70, 14, 100, .82, .062, { lift: .040, lift1: .046, push: [s * .14, 0, .14], N: 20, wave: .046, wp: 2 }); }
    h.fringe({ part: -6, open: .32, len: .165 }); h.crown(); }
};

/* ---- weapons and hard props ---- */
const W = {
  sword(K, n, o = {}) {
    const { G, R } = K, X = K.grip(n), skin = R.on('ha' + n), L = o.len || .82, w = o.w || .054, t = .021, q = { xf: X, skin, noAO: 1 }, y0 = .095;
    const at = (y, a, b) => [[a, y, 0], [0, y, b], [-a, y, 0], [0, y, -b]], vs = [...at(y0, w, t), ...at(L - .13, w * .86, t * .85), [0, L, 0]], fs = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fs.push([j, i, i + 4, j + 4]); fs.push([j + 4, i + 4, 8]); } fs.push([0, 1, 2, 3]);
    G.facet(vs, fs, Object.assign({ c: o.c || '#c3cbd8', k: 'metal', ol: .8 }, q));
    G.tube(curve([[-.135, .100, 0], [-.10, .072, 0], [0, .070, 0], [.10, .072, 0], [.135, .100, 0]], 14), v => { const e = Math.abs(v - .5) * 2; return [.019 + .012 * ss(.75, 1, e), .021 + .012 * ss(.75, 1, e)]; }, Object.assign({ c: GOLD, k: 'metal', caps: 1, n: 10, ol: .8 }, q)); G.solid(D.ball([0, 0, 0], 1), [0, 0, 0, 0, 0, 0], 1, q);
    for (const s of [-1, 1]) G.sheet(12, 8, (u, v) => { const a = u * PI * 2, b = v * PI; return [s * .139 + .031 * Math.sin(b) * Math.cos(a), .104 + .031 * Math.cos(b), .031 * Math.sin(b) * Math.sin(a)]; }, Object.assign({ wrap: 1, pole: 1, flip: 1, c: GOLD, k: 'metal', ol: .7 }, q));
    G.tube([[0, -.085, 0], [0, -.04, 0], [0, 0, 0], [0, .04, 0], [0, .062, 0]], .021, Object.assign({ c: o.grip || '#5a3a2a', k: 'leather', n: 10, ol: .8 }, q));
    G.sheet(14, 9, (u, v) => { const a = u * PI * 2, b = v * PI; return [.036 * Math.sin(b) * Math.cos(a), -.108 + .036 * Math.cos(b), .036 * Math.sin(b) * Math.sin(a)]; }, Object.assign({ wrap: 1, pole: 1, flip: 1, c: GOLD, k: 'metal', ol: .8 }, q));
    K.blade = { bone: 'ha' + n, a: new THREE.Vector3(0, .32, 0).applyMatrix4(X).toArray(), b: new THREE.Vector3(0, L, 0).applyMatrix4(X).toArray() };
  },
  roundShield(K, c = '#dfa32c') {
    const { G, R } = K, o = R.J.haL, id = R.add('shield', o, null), skin = R.on('shield'), X = new THREE.Matrix4().makeTranslation(o[0], o[1], o[2]), rad = .37, circ = a => [Math.sin(a) * rad, Math.cos(a) * rad], q = { xf: X, skin, noAO: 1, wrap: 1 }, dk = sh(c, -.30), dome = (x, y) => .075 * (1 - (x * x + y * y) / (rad * rad));
    G.relief(circ, [[0, .02], [.2, .02], [.4, .02], [.6, .02], [.755, .02], [.765, .010], [.80, .010], [.815, .034], [.90, .040], [.975, .030], [1, .010], [1, -.018], [.975, -.030]], Object.assign({ flip: 1, dome, c, k: 'metal', seg: 56 }, q));
    G.relief(circ, [[0, -.035], [.5, -.035], [.975, -.030]], Object.assign({ dome: (x, y) => dome(x, y) * .8, c: '#6a4630', k: 'leather', seg: 40, ol: 0 }, q));
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + .31, x = Math.sin(a) * rad * .895, y = Math.cos(a) * rad * .895; G.solid(D.ball([o[0] + x, o[1] + y, o[2] + .052], .017), [o[0] + x - .03, o[1] + y - .03, o[2] + .02, o[0] + x + .03, o[1] + y + .03, o[2] + .08], .0085, { c: sh(c, .35), k: 'metal', skin, ol: .5, noAO: 1 }); }
    K.crest(X, skin, dome, sh(c, .10), .02);
  },
  heater(K, st, red) {
    const { G, R } = K, o = R.J.haL; R.add('shield', o, null); const skin = R.on('shield'); const X = new THREE.Matrix4().makeTranslation(o[0], o[1], o[2]), hw = .33, hh = .46, ks = [[0, .44], [.5, .455], [.9, .50], [1, .49], [1.0, .10], [.90, -.20], [.60, -.50], [.25, -.72], [0, -.84]], side = curve(ks.map(q => [q[0] * hw, q[1] * hh * 1.0 + .06, 0]), 32), all = [...side, ...side.slice(1, -1).reverse().map(p => [-p[0], p[1], 0])];
    const outl = a => { const f = a / (PI * 2) * all.length, i = Math.floor(f) % all.length, j = (i + 1) % all.length; return V.mix(all[i], all[j], f - Math.floor(f)); }, dome = (x, y) => .085 * (1 - (x / hw) ** 2) + .02 * (1 - (y / hh) ** 2), q = { xf: X, skin, noAO: 1 };
    const face = p => { const x = p[0], y = p[1] - .06; return Math.abs(x) < .052 || Math.abs(y - .02) < .052 ? red : st; };
    G.relief(outl, [[0, .012], ...Array.from({ length: 13 }, (_, i) => [(i + 1) / 14 * .86, .012]), [.865, .004], [.875, .030], [.94, .036], [.99, .026], [1, .006], [1, -.02]], Object.assign({ flip: 1, dome, seg: 128, c: (p, u, v) => v > 14.5 ? GOLD : face(p), k: 'metal' }, q)); G.relief(outl, [[0, -.03], [.5, -.03], [1, -.02]], Object.assign({ dome, c: '#5b3b2c', k: 'leather', seg: 64, ol: 0 }, q));
    const cross = (x0, y0, x1, y1) => G.tube(curve([[x0, y0, 0], [lerp(x0, x1, .5), lerp(y0, y1, .5), 0], [x1, y1, 0]], 16).map(p => [p[0], p[1], dome(p[0], p[1]) + .014]), .0065, Object.assign({ c: GOLD, k: 'metal', n: 6, ol: 0 }, q));
    const yb = .08, w = .055; for (const s of [-1, 1]) { cross(s * w, yb + w, s * w, .235); cross(s * w, yb - w, s * w, -.24); cross(s * w, yb + w, s * hw * .86, yb + w); cross(s * w, yb - w, s * hw * .84, yb - w); }
    K.gem(new THREE.Matrix4().makeTranslation(o[0], o[1] + yb, o[2] + dome(0, yb) + .01), .062, '#5cc6ea', skin);
  }
};
Object.assign(W, {
  bow(K) {
    const { G, R } = K, X = K.grip('L'), skin = R.on('haL'), q = { xf: X, skin, noAO: 1 }, half = s => curve([[0, 0, 0], [.004, s * .10, 0], [-.030, s * .26, 0], [-.105, s * .43, 0], [-.170, s * .56, 0], [-.170, s * .66, 0], [-.125, s * .73, 0]], 26), tip = [-.150, .700, 0];
    for (const s of [-1, 1]) { const p = half(s); G.tube(p, t => { const r = lerp(.024, .011, t); return [r * .8, r * 1.15]; }, Object.assign({ c: '#8a5a34', k: 'wood', n: 8, up: [0, 0, 1], ol: .8, caps: 1 }, q)); for (const t of [6, 15, 23]) G.tube([p[t - 1], p[t], p[t + 1]], .024 - t * .0004, Object.assign({ c: GOLD, k: 'metal', n: 8, ol: .5 }, q));
      const leaf = (t, a, l) => { const o = p[t], d = [Math.sin(a), Math.cos(a) * s], n = [d[1], -d[0]], pt = (e, w) => [o[0] + d[0] * l * e + n[0] * w * l, o[1] + d[1] * l * e + n[1] * w * l]; G.plate([pt(0, 0), pt(.3, .20), pt(.65, .20), pt(1, 0), pt(.65, -.20), pt(.3, -.20)], .014, Object.assign({ c: '#4f9a48', k: 'cloth', ol: .5 }, q)); }; leaf(9, 1.1, .13); leaf(17, .9, .11); }
    G.tube([[0, -.07, 0], [0, -.03, 0], [0, .03, 0], [0, .07, 0]], .029, Object.assign({ c: '#5a3826', k: 'leather', n: 10, ol: .7 }, q));
    const T = new THREE.Vector3(-.150, 0, 0).applyMatrix4(X).toArray(), nk = R.add('nock', T, null), hl = R.id.haL; for (const s of [-1, 1]) G.tube([0, 1].map(e => [tip[0], tip[1] * s * (1 - e), 0]), .0050, { xf: X, c: '#f5edda', k: 'glow', n: 4, ol: .35, noAO: 1, skin: (p, u, v) => v < .5 ? [[hl, 1]] : [[nk, 1]] });
    R.add('arrow', T, null); W.arrow(K, X, T, R.on('arrow')); K.bowRest = T; K.bowGrip = new THREE.Vector3(.02, .035, .03).applyMatrix4(X).toArray();
    K.extra = (M, Q, h) => { const b = R.J.haL, at = p => h.pt(M.haL, V.sub(p, b)), rest = at(T), hr = h.pt(M.haR, V.mul(R.dR, .13)), dr = Q.draw || 0, N = V.mix(rest, hr, dr), g = at(K.bowGrip), a0 = R.dL; M.nock = Object.assign({}, M.haL, { o: N }); const fly = Q.fly || 0, d = V.unit(V.sub(g, N)), s = Q.arrow == null ? 1 : Q.arrow; if (fly > 0 && K.fdir) { M.arrow = Object.assign({}, K.farr, { o: V.mad(K.fpos, K.fdir, fly * 5.5) }); } else { M.arrow = h.turn(a0, [0, 0, 1], d, h.rot(M.haL, [0, 0, 1]), N); K.fdir = d; K.fpos = N; K.farr = M.arrow; } if (s < 1) M.arrow = { x: V.mul(M.arrow.x, s), y: V.mul(M.arrow.y, s), z: V.mul(M.arrow.z, s), o: M.arrow.o }; };
    K.fx.push({ bone: 'arrow', p: V.mad(T, R.dL, 1.0), size: .34, c: '#6fd8ff', by: 'arrow' });
  },
  arrow(K, X, T, skin, o = {}) { const { G, R } = K, M = new THREE.Matrix4().makeTranslation(-.150, 0, 0).premultiply(X), q = { xf: M, skin, noAO: 1 }; G.tube([[0, 0, 0], [.3, 0, 0], [.6, 0, 0], [.94, 0, 0]], .0085, Object.assign({ c: '#c79a62', k: 'wood', n: 6, ol: .5 }, q)); G.facet([[.92, .036, 0], [.92, 0, .022], [.92, -.036, 0], [.92, 0, -.022], [1.09, 0, 0]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [3, 2, 1, 0]].map(f => f.slice().reverse()), Object.assign({ c: '#7fd4f2', k: 'glow', ol: .5 }, q)); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2, y = Math.cos(a), z = Math.sin(a), m = M.clone().multiply(M4([1, 0, 0], [0, y, z], [0, -z, y], [0, 0, 0])); G.plate([[.02, .006], [.05, .042], [.15, .036], [.18, .006]], .006, { xf: m, skin, c: i ? '#f1e6d2' : '#d9603f', k: 'cloth', ol: .35, noAO: 1 }); } },
  staff(K, n, kind) {
    const { G, R } = K, X = K.grip(n), skin = R.on('ha' + n), q = { xf: X, skin, noAO: 1 }, wood = kind === 'moon' ? '#7a5238' : '#d3a24a', lo = -1.60, hi = .74, pts = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [(kind === 'moon' ? .010 : 0) * Math.sin(i * 1.7), lerp(lo, hi, t), (kind === 'moon' ? .010 : 0) * Math.cos(i * 2.1)]; });
    G.tube(pts, t => .024 + (kind === 'moon' ? .003 * Math.sin(t * 40) : 0), Object.assign({ c: wood, k: kind === 'moon' ? 'wood' : 'metal', n: 9, caps: 1, ol: .8 }, q)); const band = (y, r, h) => G.sheet(16, 5, (u, v) => { const a = u * PI * 2; return [Math.sin(a) * (r + .010 * Math.sin(PI * v)), y + h * (.5 - v), Math.cos(a) * (r + .010 * Math.sin(PI * v))]; }, Object.assign({ wrap: 1, c: GOLD, k: 'metal', ol: .6 }, q)); band(hi - .02, .034, .07); band(hi - .16, .029, .035); band(lo + .05, .030, .08); band(.10, .028, .03); band(-.14, .028, .03);
    if (kind === 'moon') { const c = [0, hi + .19, 0], P2 = Array.from({ length: 25 }, (_, i) => { const a = lerp(-2.55, 2.55, i / 24); return [Math.sin(a) * .155, c[1] - Math.cos(a) * .155, 0]; }); G.tube(P2, t => { const e = Math.sin(PI * clamp(t, .015, .985)); return [.010 + .026 * e, .008 + .020 * e]; }, Object.assign({ up: [0, 0, 1], c: GOLD, k: 'metal', n: 8, ol: .8 }, q)); W.crystal(K, [0, c[1] + .01, 0], .060, .175, '#a679f0', q); K.fx.push({ bone: 'ha' + n, p: new THREE.Vector3(...c).applyMatrix4(X).toArray(), size: .42, c: '#b489ff', a: .55 }); }
    else { const c = [0, hi + .17, 0], M = X.clone().multiply(new THREE.Matrix4().makeTranslation(...c)).multiply(M4([0, 0, 1], [0, 1, 0], [-1, 0, 0], [0, 0, 0])), qq = { xf: M, skin, noAO: 1 }; G.ring([0, 0, 0], [0, 0, 1], .150, .024, Object.assign({ c: GOLD, k: 'metal', ol: .8, seg: 32 }, qq)); for (const s of [1, -1]) G.relief(a => [Math.sin(a) * .135, Math.cos(a) * .135], [[0, s * .022], [.5, s * .018], [1, s * .004]], Object.assign({ flip: s > 0, c: '#5cc3ae', k: 'glow', seg: 28, ol: 0 }, qq)); for (const s of [1, -1]) P.star(K, M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, s * .026)), .095, '#ffe08a', skin); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, l = i % 3 === 0 ? .105 : .066, d = [Math.sin(a), Math.cos(a)], e = [d[1], -d[0]], pt = (r, w) => [d[0] * r + e[0] * w, d[1] * r + e[1] * w]; G.plate([pt(.165, .024), pt(.165 + l, 0), pt(.165, -.024)], .022, Object.assign({ c: GOLD, k: 'metal', ol: .7 }, qq)); } K.fx.push({ bone: 'ha' + n, p: new THREE.Vector3(...c).applyMatrix4(X).toArray(), size: .46, c: '#ffe9a0', a: .42 }); }
  },
  crystal(K, c, r, h, col, q) { const n = 6, vs = [], fs = []; for (const [y, k] of [[-h * .55, .55], [h * .30, 1]]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2; vs.push([c[0] + Math.sin(a) * r * k, c[1] + y, c[2] + Math.cos(a) * r * k]); } vs.push([c[0], c[1] + h, c[2]], [c[0], c[1] - h, c[2]]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; fs.push([i, j, j + n, i + n], [i + n, j + n, 12], [j, i, 13]); } K.G.facet(vs, fs, Object.assign({ c: (p, u, v) => sh(col, .12 * Math.sin(v * 40)), k: 'glow', ol: .7 }, q)); }
});
/* ---- hats and head pieces ---- */
const HAT = {
  witch(K, c) { const { G, R } = K, skin = R.on('head'), q = { skin, noAO: 1 }, M = new THREE.Matrix4().makeRotationX(-.13).setPosition(0, CH + .735, -.02); q.xf = M; const gold = (a, b) => (p, u, v) => v > a && v < b, tr = gold(.90, .97);
    G.sheet(64, cuts(12, .90, .97), (u, v) => { const a = u * PI * 2, r = lerp(.44, .86, v), e = Math.sin(a), f = Math.cos(a); return [e * r * 1.0, .035 - .06 * v * v + .055 * v * v * Math.cos(a * 2 + .4) + .02 * v * Math.sin(a * 3), f * r * .98]; }, Object.assign({}, q, { wrap: 1, th: .022, c: (p, u, v) => tr(p, u, v) ? GOLD : c, k: (p, u, v) => tr(p, u, v) ? 'metal' : 'cloth', ic: sh(c, -.30), iao: .8 }));
    const cl = curve([[0, .0, 0], [0, .16, .0], [.0, .34, -.03], [.01, .54, -.09], [.03, .70, -.21], [.06, .755, -.37], [.08, .67, -.52], [.085, .555, -.585]], 34), rr = table([[0, .492], [.12, .455], [.28, .345], [.45, .230], [.62, .145], [.8, .085], [.93, .045], [1, .012]]);
    G.tube(cl, t => { const r = rr(t)[0] + .008 * Math.sin(t * 46); return [r * .985, r * 1.01]; }, Object.assign({}, q, { up: [0, .2, 1], n: 40, c, caps: 0 }));
    G.sheet(56, cuts(6, .14, .86), (u, v) => { const a = u * PI * 2, y = .155 - v * .12, r = .505 - .20 * (y - .035) + .012; return [Math.sin(a) * r * .985, y, Math.cos(a) * r * 1.01 - .008]; }, Object.assign({}, q, { wrap: 1, th: .012, rim0: 1, c: (p, u, v) => v < .14 || v > .86 ? GOLD : sh(c, -.42), k: (p, u, v) => v < .14 || v > .86 ? 'metal' : 'cloth', ol: .6 }));
    K.gem(M.clone().multiply(new THREE.Matrix4().makeTranslation(0, .095, .515)), .062, '#5cd0ea', skin); const st = (a, t, r) => { const p = cl[Math.round(t * 34)], q0 = rr(t)[0] + .022, n = [Math.sin(a), .55, Math.cos(a)]; const N = V.unit(n), U = V.orth([0, 1, 0], N); P.star(K, M.clone().multiply(M4(V.cross(U, N), U, N, [p[0] + Math.sin(a) * q0, p[1], p[2] + Math.cos(a) * q0])), r, '#ffe08a', skin); }; [[.42, .30, .060], [-.42, .40, .050], [1.0, .42, .046], [-1.15, .29, .056], [2.0, .30, .056], [3.4, .30, .060], [4.3, .42, .046], [.10, .53, .042], [2.7, .45, .044]].forEach(a => st(...a));
    fitHat(K, .70, .90); },
  robin(K, c) { const { G, R } = K, skin = R.on('head'), M = new THREE.Matrix4().makeRotationX(-.05).setPosition(0, CH + .70, -.02), q = { skin, noAO: 1, xf: M };
    G.sheet(56, 16, (u, v) => { const a = u * PI * 2, r = Math.sin(v * PI / 2), h = Math.cos(v * PI / 2), z = Math.cos(a) * r, x = Math.sin(a) * r; return [x * .500, .005 + .40 * Math.pow(h, .85) + .045 * z * h - .055 * Math.exp(-((x / .16) ** 2)) * h, z * .525 - .02 * h]; }, Object.assign({}, q, { wrap: 1, pole: 1, c, flip: 0 }));
    const up = (u, v) => { const a = u * PI * 2, f = Math.cos(a), s = Math.abs(Math.sin(a)), front = Math.pow(Math.max(0, f), 5), r = lerp(.505, .64 + .30 * front, v), rise = (.17 * s ** 1.5 + .17 * Math.max(0, -f)) * Math.pow(v, 1.5); return [Math.sin(a) * r * (.99 - .10 * v * s), .012 - .025 * v * (1 - v) * 4 * front + rise - .05 * front * v, f * r * 1.0]; };
    G.sheet(72, cuts(10, .90), up, Object.assign({}, q, { wrap: 1, th: .020, c: (p, u, v) => v > .90 ? sh(c, .16) : sh(c, -.04), ic: sh(c, -.22), iao: .85 }));
    G.sheet(48, 5, (u, v) => { const a = u * PI * 2, y = .085 - v * .075, r = 1.018; return [Math.sin(a) * .500 * r, y, Math.cos(a) * .525 * r]; }, Object.assign({}, q, { wrap: 1, th: .012, rim0: 1, c: '#5a3a28', k: 'leather', ol: .5 }));
    const g0 = [-.47, .10, .20]; K.gem(M.clone().multiply(M4(V.unit([.42, 0, .9]), [0, 1, 0], V.unit([-.9, 0, .42]), [-.475, .06, .215])), .040, '#5cd0ea', skin);
    const cl = curve([[-.50, .06, .12], [-.56, .24, -.04], [-.60, .42, -.28], [-.58, .50, -.56], [-.54, .44, -.78]], 26), red = '#e0512f'; G.sheet(10, 26, (u, v) => { const p = cl[Math.round(v * 26)], t = V.unit(V.sub(cl[Math.min(26, Math.round(v * 26) + 1)], cl[Math.max(0, Math.round(v * 26) - 1)])), n = V.cross(t, [1, 0, 0]), x = (u - .5) * 2, w = .105 * Math.pow(Math.sin(PI * clamp(v * .90 + .07)), .7) * (1 + .10 * Math.sin(v * 44 + x * 2) * Math.abs(x)); return V.add(V.mad(p, V.unit(n), x * w), [-.03 * (1 - x * x), 0, 0]); }, Object.assign({}, q, { th: .012, rim0: 1, c: (p, u, v) => sh(mixc(red, '#f0a050', ss(.6, 1, v) * .6), Math.abs(u - .5) * .2 - .05), ic: sh(red, -.18), iao: .9 })); G.tube(cl.map(p => [p[0] - .036, p[1], p[2]]), t => .010 * (1 - t * .8), Object.assign({}, q, { c: '#fbe3c0', n: 5, ol: .3 }));
    fitHat(K, .64, .88); },
  crown(K) { const { G, R } = K, skin = R.on('head'), M = new THREE.Matrix4().makeRotationX(-.10).setPosition(0, CH + 1.005, -.03), q = { skin, noAO: 1, xf: M }, n = 6, r0 = .215, r1 = .255; G.sheet(72, [0, .18, .36, .55, .75, .9, 1], (u, v) => { const a = u * PI * 2, t = Math.abs(((u * n) % 1) * 2 - 1), h = .065 + .125 * Math.pow(t, 1.4), y = lerp(h, 0, v), r = lerp(r0, r1, y / .19) + .008 * (v > .8 ? 1 : 0); return [Math.sin(a) * r, y, Math.cos(a) * r]; }, Object.assign({ wrap: 1, th: .018, rim0: 1, c: '#e8b23e', k: 'metal', ol: .8 }, q)); G.ring([0, .012, 0], [0, 1, 0], r0 + .012, .014, Object.assign({ c: '#f0c050', k: 'metal', ol: .6, seg: 40 }, q)); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, p = [Math.sin(a) * (r1 + .002), .205, Math.cos(a) * (r1 + .002)]; G.solid(D.at(new THREE.Matrix4(), D.ball(p, .026)), [p[0] - .04, p[1] - .04, p[2] - .04, p[0] + .04, p[1] + .04, p[2] + .04], .011, Object.assign({ c: '#fff2cf', k: 'glow', ol: .6 }, q)); } K.gem(M.clone().multiply(new THREE.Matrix4().makeTranslation(0, .075, .245)), .040, '#5cd0ea', skin); },
  circlet(K) { const { G, R } = K, skin = R.on('head'), q = { skin, noAO: 1 }; G.tube(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * PI * 2; return V.add(hpt(V.unit([Math.sin(a), .22 - .10 * Math.cos(a) * -1 - .06, Math.cos(a)]), 1.165), [0, 0, 0]); }), [.010, .017], Object.assign({ up: [0, 1, 0], c: GOLD, k: 'metal', n: 8, ol: .6 }, q)); const f = hpt(V.unit([0, .26, 1]), 1.19); K.gem(new THREE.Matrix4().makeRotationX(-.2).setPosition(...f), .050, '#e2414a', skin);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const b = hpt(V.unit([s, .20 - i * .02, .10]), 1.13), e = V.add(b, [s * (.10 - i * .012), .30 - i * .085, -.20 - i * .035]), pts = curve([b, V.add(V.mix(b, e, .5), [s * .05, .0, 0]), e], 10); G.tube(pts, t => [.044 * Math.pow(Math.sin(PI * clamp(t * .82 + .12)), .7), .010], Object.assign({ up: [s, 0, 0], c: i % 2 ? '#e4e9f2' : '#ffffff', k: 'cloth', n: 7, ol: .6 }, q)); } },
  ribbon(K, c) { const { G, R } = K, skin = R.on('head'), q = { skin, noAO: 1, k: 'cloth', c }; G.tube(Array.from({ length: 25 }, (_, i) => { const a = lerp(-1.75, 1.75, i / 24); return hpt(V.unit([Math.sin(a), Math.cos(a), .16]), 1.135); }), [.044, .012], Object.assign({}, q, { up: Array.from({ length: 25 }, (_, i) => { const a = lerp(-1.75, 1.75, i / 24); return [Math.sin(a), Math.cos(a), .16]; }), n: 8, ol: .7 }));
    const o = hpt(V.unit([-.42, .92, .14]), 1.17), n = V.unit([-.42, .92, .14]), side = V.orth([1, .1, .1], n), fw = V.cross(side, n), at = (x, y, z) => V.add(o, V.add(V.add(V.mul(side, x), V.mul(n, y)), V.mul(fw, z))); for (const s of [-1, 1]) { G.tube(curve([at(0, .02, 0), at(s * .15, .16, .0), at(s * .30, .20, .0), at(s * .325, .08, .0), at(s * .20, .0, 0), at(0, .0, 0)], 22), t => { const w = Math.sin(PI * clamp(t, .02, .98)); return [.034 + .100 * w, .011]; }, Object.assign({}, q, { up: Array.from({ length: 23 }, (_, i) => { const a = i / 22 * PI * 2; return V.add(V.mul(n, Math.cos(a)), V.mul(side, -s * Math.sin(a))); }), n: 8 })); G.tube(curve([at(0, .02, 0), at(s * .10, .0, -.10), at(s * .20, -.04, -.22)], 8), t => [.030 + .050 * t, .009], Object.assign({}, q, { up: n, n: 8, caps: 1 })); } G.solid(D.ell(at(0, .035, 0), [.052, .050, .052]), at(0, .035, 0).map(v => v - .08).concat(at(0, .035, 0).map(v => v + .08)), .015, Object.assign({}, q, { c: sh(c, -.12) })); }
};
const fitHat = (K, y0, r) => { K.hatFit = p => { const y = p[1] - CH, k = ss(y0 - .14, y0 + .02, y); if (k <= 0) return p; const t = hpt(V.unit([(p[0] - HC[0]), (p[1] - HC[1]), (p[2] - HC[2])]), r + .04); return V.mix(p, V.len(V.sub(p, HC)) > V.len(V.sub(t, HC)) ? t : p, k); }; };
/* winged crystal, the REO shield mark */
Kit.prototype.crest = function (X, skin, dome, c, z) {
  const G = this.G, q = { xf: X, skin, noAO: 1 }, k = [[0, .195], [.045, .085], [.045, -.085], [0, -.195], [-.045, -.085], [-.045, .085]], vs = [...k.map(p => [p[0], p[1], dome(p[0], p[1]) + z]), [0, .10, dome(0, .1) + z + .032], [0, -.10, dome(0, .1) + z + .032]], fs = [[0, 6, 1], [1, 6, 7, 2], [2, 7, 3], [3, 7, 4], [4, 7, 6, 5], [5, 6, 0]].map(f => f.slice().reverse()); G.facet(vs, fs, Object.assign({ c: sh(c, .18), k: 'metal', ol: .6 }, q));
  for (const s of [-1, 1]) [[.062, -.105, .115, -.120, .150, -.175], [.062, -.070, .140, -.065, .195, -.120], [.062, -.030, .160, -.005, .235, -.050], [.062, .015, .175, .060, .262, .030], [.060, .060, .160, .135, .270, .125]].forEach((f, i) => G.tube(curve([[s * f[0], f[1], 0], [s * f[2], f[3], 0], [s * f[4], f[5], 0]], 12).map(p => [p[0], p[1], dome(p[0], p[1]) + z + .001 + i * .0022]), t => [.030 * Math.pow(Math.sin(PI * clamp(t * .80 + .14)), .75), .012], Object.assign({ up: [0, 0, 1], c: i % 2 ? c : sh(c, .10), k: 'metal', n: 7, ol: .5 }, q)));
};
Kit.prototype.gem = function (X, r, c, skin, o = {}) { const n = 4, vs = [], fs = [], ry = r * (o.long || 1.25); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; vs.push([Math.sin(a) * r, Math.cos(a) * ry, 0]); } for (let i = 0; i < n; i++) { const a = i / n * PI * 2; vs.push([Math.sin(a) * r * .5, Math.cos(a) * ry * .5, r * .42]); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; fs.push([j, i, i + n, j + n]); } fs.push([7, 6, 5, 4]); this.G.facet(vs, fs, { xf: X, skin, c, k: 'glow', ol: 0, noAO: 1 }); vs.slice(0, 4).forEach((p, i) => this.G.tube([p, V.mix(p, vs[(i + 1) % 4], .5), vs[(i + 1) % 4]].map(p => [p[0] * 1.10, p[1] * 1.10, .004]), r * .15, { xf: X, skin, c: GOLD, k: 'metal', n: 6, caps: 1, ol: .6, noAO: 1 })); };

/* ---- the five jobs ---- */
const JOBS = {
  beginner(K) {
    const { G, R, girl } = K, blue = '#3f77b8', lea = '#84543a', dark = '#614639', lin = '#f3e8d2', pant = '#4d423f', bt = '#8a5533';
    P.pants(K, pant); P.boot(K, 'L', bt, { cuff: 1 }); P.boot(K, 'R', bt, { cuff: 1 });
    { const k = R.J.shR; G.solid(D.I(.02, D.ell([k[0], k[1] + .01, k[2] + .055], [.078, .092, .062]), D.half([0, 0, -1], -(k[2] + .045))), [k[0] - .12, k[1] - .13, k[2], k[0] + .12, k[1] + .13, k[2] + .15], .016, { c: '#8b7c74', k: 'leather', skin: () => [[R.id.shR, .55], [R.id.thR, .45]] }); G.ring([k[0], k[1] + .01, k[2] - .005], [0, 1, 0], .099, .010, { h: .016, c: sh(dark, -.1), k: 'leather', skin: R.leg('R'), ol: .5 }); }
    P.neck(K); P.sleeve(K, 'L', lin); P.sleeve(K, 'R', lin);
    const top = P.bodice(K, lea, { lo: 1.53, off: .028 });
    for (const s of [-1, 1]) G.ink(top, [[s * .20, 2.10, .3], [s * .17, 1.92, .34], [s * .13, 1.74, .3], [s * .115, 1.58, .3]], .0055, { c: sh(lea, -.55), skin: p => R.torso(p) });
    G.ink(top, [[0, 2.14, .3], [0, 1.95, .3], [0, 1.75, .3], [0, 1.57, .3]], .009, { c: sh(lea, -.72), skin: p => R.torso(p), pw: .2 });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = 1.665 + i * .082; G.tube(curve([[-s * .046, y, .3], [0, y + .026, .3], [s * .046, y + .052, .3]], 6).map(p => snap(top, p, .006)), .0085, { n: 6, caps: 1, c: '#ead6ad', k: 'cloth', ol: .45, skin: p => R.torso(p) }); }
    P.skirt(K, 'skirt', p => lea, { y1: 1.13, rx: girl ? .40 : .375, rz: girl ? .37 : .335, cols: 10, segs: 2, a0: .018, a1: .982, fold: .014, kf: 8, k: 'leather', th: .020, stiff: .30, hem: (u, v) => v * (.022 * Math.sin(u * PI * 2 * 4 + .5) + (Math.abs(((u + .5) % 1) - .5) < .06 ? .05 * (1 - Math.abs(((u + .5) % 1) - .5) / .06) : 0)) });
    P.belt(K, dark, 1.555);
    { const a = 1.05, y = 1.47, r = ray(K.body, [0, 1.5, 0], a) + .085; G.solid(D.I(.02, D.box([Math.sin(a) * r, y, Math.cos(a) * r], [.062, .070, .062], .032)), [Math.sin(a) * r - .1, y - .1, Math.cos(a) * r - .1, Math.sin(a) * r + .1, y + .1, Math.cos(a) * r + .1], .015, { c: sh(lea, .12), k: 'leather', skin: R.on('hips') }); G.ring([Math.sin(a) * r, y + .022, Math.cos(a) * r], [0, 1, 0], .062, .009, { c: dark, k: 'leather', skin: R.on('hips'), ol: .5 }); }
    P.cuffRing(K, 'R', 0, -.20, .46, .128, .122, dark, { th: .02, shape: (u, v) => v < .3 ? -.05 * (1 - v / .3) ** 2 : 0, vs: 9 }); P.cuffRing(K, 'R', 0, .40, .50, .127, .125, sh(dark, .10), { ol: .6 });
    P.cuffRing(K, 'R', 1, .30, .98, .096, .080, dark, { vs: 8, shape: (u, v) => .010 * (1 - v) ** 3 }); P.cuffRing(K, 'R', 1, .27, .36, .102, .101, sh(dark, .14), { ol: .6 }); P.cuffRing(K, 'R', 1, .90, .98, .088, .086, sh(dark, .14), { ol: .6 });
    P.cuffRing(K, 'L', 1, .50, .98, .088, .078, dark, { vs: 6 });
    P.scarf(K, blue); P.fist(K, 'L'); P.fist(K, 'R'); W.roundShield(K); W.sword(K, 'R'); if (girl) K.ribbon = () => HAT.ribbon(K, '#3f77b8');
  },
  fighter(K) {
    const { G, R, girl } = K, red = '#c23a36', st = STEEL, und = '#574b5c', gl = '#98a2b6', edge = (a, b) => (p, u, v) => v > a && v < b;
    P.pants(K, und, { lo: .565 }); for (const n of ['L', 'R']) { P.boot(K, n, gl, { k: 'metal', top: .62 }); const k = R.J['sh' + n], a = R.J['ft' + n], f = girl ? .93 : 1;
      G.solid(D.I(.02, D.ell([k[0], k[1] + .015, k[2] + .030], [.106 * f, .115, .108 * f]), D.half([0, 0, -1], -(k[2] - .045))), [k[0] - .15, k[1] - .15, k[2] - .1, k[0] + .15, k[1] + .17, k[2] + .19], .019, { c: st, k: 'metal', skin: () => [[R.id['sh' + n], .5], [R.id['th' + n], .5]] });
      G.ring([k[0], .622, k[2] - .008], V.unit([0, 1, .1]), .108 * f, .012, { h: .014, c: GOLD, k: 'metal', skin: R.on('sh' + n), ol: .6 }); G.ring([a[0], .245, a[2] + .004], V.unit([0, 1, .15]), .090 * f, .011, { h: .013, c: GOLD, k: 'metal', skin: R.on('sh' + n), ol: .6 }); }
    P.neck(K); for (const n of ['L', 'R']) { P.sleeve(K, n, und); P.cuffRing(K, n, 1, .20, .96, .116, .078, (p, u, v) => v < .14 ? GOLD : st, { k: 'metal', vs: cuts(8, .14), rigid: 1, shape: (u, v) => -.012 * Math.sin(PI * Math.min(1, v * 1.5)), edge: (u, v) => -.10 * (1 - v) ** 2 * Math.max(0, -Math.cos(u * PI * 2)) });
      { const E = R.J['fa' + n], d = R['d' + n]; G.solid(D.ell(V.add(E, [0, 0, -.045]), [.082, .082, .070]), [...E.map(v => v - .15), ...E.map(v => v + .15)], .018, { c: st, k: 'metal', skin: () => [[R.id['fa' + n], .5], [R.id['ua' + n], .5]] }); }
      P.fist(K, n, { c: gl, k: 'metal' });
      P.cuffRing(K, n, 0, .30, .62, .140, .138, (p, u, v) => v > .80 ? GOLD : st, { k: 'metal', vs: cuts(6, .80), rigid: 1, shape: (u, v) => .012 * Math.sin(PI * v) }); P.cuffRing(K, n, 0, .10, .44, .152, .152, (p, u, v) => v > .82 ? GOLD : st, { k: 'metal', vs: cuts(6, .82), rigid: 1, shape: (u, v) => .014 * Math.sin(PI * v) }); P.cuffRing(K, n, 0, -.42, .24, .004, .174, (p, u, v) => v > .90 ? GOLD : st, { k: 'metal', vs: cuts(12, .90), rigid: 1, shape: (u, v) => .174 * Math.sin(Math.min(1, v * 1.02) * PI / 2) - .174 * v }); }
    const ridge = p => p[2] > 0 ? .030 * Math.exp(-((p[0] / .055) ** 2)) * ss(1.5, 1.75, p[1]) + .016 * Math.exp(-(((Math.abs(p[0]) - .115) / .085) ** 2) - (((p[1] - 1.95) / .10) ** 2)) : 0, top = P.bodice(K, st, { k: 'metal', off: .040, lo: 1.54, bump: ridge });
    for (const s of [-1, 1]) G.ink(top, [[s * .235, 2.06, .3], [s * .20, 1.90, .34], [s * .08, 1.80, .36], [0, 1.785, .4]], .0075, { c: sh(st, -.6), skin: p => R.torso(p) });
    G.tube(Array.from({ length: 29 }, (_, i) => { const a = i / 28 * PI * 2; return snap(top, [Math.sin(a) * .20, 2.115 - .055 * Math.cos(a), Math.cos(a) * .24], .004); }), .013, { c: GOLD, k: 'metal', n: 7, ol: .6, skin: p => R.torso(p) });
    { const p = snap(top, [0, 1.93, .4], .006); K.gem(new THREE.Matrix4().makeRotationX(-.1).setPosition(...p), .056, '#e2414a', p => R.torso(p)); }
    const pl = (n, a0, a1, y1) => P.skirt(K, n, (p, u, v) => v > .86 ? GOLD : st, { a0, a1, y1, rx: girl ? .375 : .36, rz: girl ? .35 : .325, cols: 3, segs: 1, us: 12, vs: cuts(7, .86), fold: 0, k: 'metal', th: .022, off: .042, stiff: .4, prof: v => Math.pow(v, .62), hem: (u, v) => { const t = (u - a0) / (a1 - a0); return -.045 * v * Math.sin(PI * t); } });
    pl('pbL', .335, .49, 1.24); pl('pbR', .51, .665, 1.24); pl('pL', .075, .335, 1.18); pl('pR', .665, .925, 1.18);
    P.skirt(K, 'tab', (p, u, v) => u < .11 || u > .89 || v > .93 ? GOLD : red, { a0: -.062, a1: .062, y1: .90, rx: .34, rz: .335, cols: 3, segs: 3, us: cuts(8, .11, .89), vs: cuts(12, .93), fold: 0, off: .056, prof: v => Math.pow(v, .5) * .92, stiff: .12, hem: (u, v) => -.075 * v ** 3 * (1 - Math.abs(u) / .062) });
    P.belt(K, '#6a3038', 1.56, { off: .062, h: .038 });
    P.cape(K, 'cape', (p, u, v) => u < .045 || u > .955 || v > .95 ? GOLD : red, { y1: girl ? .72 : .66, w0: .27, w1: .56, z1: -.50, us: cuts(40, .045, .955), vs: cuts(20, .95), ic: sh(red, -.36) }); P.scarf(K, red, { tail: 0, y: 2.235 });
    R.add; W.heater(K, st, red); W.sword(K, 'R', { len: girl ? .98 : 1.06, w: girl ? .056 : .064, grip: '#7a2f38' }); if (girl) K.extraHead = () => HAT.circlet(K);
  },
  ranger(K) {
    const { G, R, girl } = K, gr = '#4c9048', dg = '#33683f', lea = '#8f6038', tan = '#b98750', pant = '#6a5844';
    P.pants(K, pant); P.boot(K, 'L', lea, { cuff: 1 }); P.boot(K, 'R', lea, { cuff: 1 }); P.neck(K); for (const n of ['L', 'R']) { P.sleeve(K, n, '#c3bb98', { up: [.096, .100, .092, .086] }); P.cuffRing(K, n, 1, .22, .98, .104, .079, sh(lea, -.10), { vs: 8, shape: (u, v) => .012 * (1 - v) ** 3 }); P.cuffRing(K, n, 1, .30, .37, .1005, .0985, GOLD, { ol: .5, k: 'metal' }); P.cuffRing(K, n, 1, .84, .91, .088, .086, GOLD, { ol: .5, k: 'metal' }); }
    const top = P.bodice(K, tan, { off: .028, hi: 2.08 }); G.ink(top, [[0, 2.0, .3], [0, 1.85, .3], [0, 1.70, .3], [0, 1.57, .3]], .008, { c: sh(tan, -.65), skin: p => R.torso(p), pw: .2 }); for (const s of [-1, 1]) G.ink(top, [[s * .2, 2.05, .3], [s * .16, 1.88, .34], [s * .12, 1.70, .3], [s * .11, 1.58, .3]], .0055, { c: sh(tan, -.5), skin: p => R.torso(p) });
    { const st = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * PI * 2, y = 1.86 - .20 * Math.sin(a) * 1, r = ray(top, [0, y, 0], a) + .014; return [Math.sin(a) * r, y, Math.cos(a) * r]; }); G.tube(st, [.012, .034], { up: [0, 1, 0], c: '#64422c', k: 'leather', n: 8, ol: .7, skin: p => R.torso(p) }); }
    const leaf = (nm, y1, off, c, ph, amp) => P.skirt(K, nm, (p, u, v) => v > .93 ? sh(c, .22) : c, { y1, rx: girl ? .40 : .37, rz: girl ? .37 : .335, cols: 8, segs: 2, us: 96, vs: cuts(12, .93), fold: .010, off, stiff: .22, hem: (u, v) => -amp * v * v * (1 - Math.abs(((u * 8 + ph) % 1) * 2 - 1)) + .05 * v * v, ic: sh(c, -.35) }); leaf('leafB', 1.20, .028, dg, .0, .22); leaf('leafA', 1.29, .044, gr, .5, .22);
    P.belt(K, '#5a3a28', 1.555, { off: .056, bz: .052 }); P.mantle(K, gr, { y1: 1.955, point: 1, n: 9, amp: .10, rx: .435, rz: .285 }); P.collar(K, dg, { y: 2.33, flare: .03 }); K.gem(new THREE.Matrix4().makeRotationX(-.5).setPosition(0, 2.155, .215), .040, '#5cd0ea', p => [[R.id.chest, 1]]);
    P.cape(K, 'cape', (p, u, v) => v > .94 ? sh(gr, .1) : dg, { ic: '#24492e', y1: 1.10, w0: .24, w1: .46, z1: -.44, vs: cuts(18, .94), hem: (u, v) => -.05 * v * Math.abs(Math.sin(u * PI * 4)) });
    { const a = V.unit([-.42, .90, -.10]), o = [.12, 1.62, -.30], S = R.on('chest'), at = t => V.mad(o, a, t); G.tube([0, .08, .2, .34, .46, .50].map(at), t => .072 + .014 * t, { c: lea, k: 'leather', n: 14, caps: 1, skin: S }); for (const t of [.05, .44]) G.ring(at(t), a, .084 + .012 * t, .013, { c: GOLD, k: 'metal', skin: S, ol: .6 }); [[.03, .02], [-.032, .012], [.004, -.034], [-.01, .035]].forEach((q, i) => { const s = V.orth([0, 0, 1], a), w = V.cross(a, s), b = V.add(V.mad(V.mad(at(.40), s, q[0]), w, q[1]), [0, 0, 0]), c = i % 2 ? '#e2683f' : '#f3ead8'; G.tube([b, V.mad(b, a, .30)], .008, { c: '#c79a62', k: 'wood', n: 5, ol: .4, skin: S }); for (const k of [0, 1]) { const n = k ? s : w, p = (e, x) => V.mad(V.mad(b, a, e), n, x); G.facet([p(.17, 0), p(.21, .032), p(.33, .032), p(.30, 0), p(.33, -.032), p(.21, -.032)].flatMap(v => [V.mad(v, k ? w : s, .004), V.mad(v, k ? w : s, -.004)]), [[0, 2, 4, 6, 8, 10], [11, 9, 7, 5, 3, 1]], { c, k: 'cloth', skin: S, ol: .5 }); } }); }
    P.fist(K, 'L'); P.fist(K, 'R'); W.bow(K); HAT.robin(K, gr);
  },
  spellcaster(K) {
    const { G, R, girl } = K, pu = '#6f47b0', dp = '#4b2f86', li = '#d9c5f5', M = R.J; P.pants(K, '#4f3f6a', { lo: .40, hi: .70 }); for (const n of ['L', 'R']) { P.boot(K, n, '#6b478f', { top: .50, buckle: 1 }); }
    robe(K, { c: pu, panel: li, ic: '#4a2f72', top: pu, y1: girl ? .40 : .22, trim: GOLD }); for (const n of ['L', 'R']) { P.sleeve(K, n, pu, { fo: [.088, .092, .07], end: -.10 }); P.bell(K, n, pu, '#c9a9ee'); }
    P.cape(K, 'cape', (p, u, v) => v > .95 ? GOLD : dp, { ic: '#7c5ab8', y1: girl ? .74 : .60, w0: .24, w1: .46, z1: -.48, vs: cuts(20, .95) }); P.neck(K); P.mantle(K, dp, { n: 8 }); P.collar(K, dp); K.gem(new THREE.Matrix4().makeRotationX(-.45).setPosition(0, 2.185, .205), .052, '#5cd0ea', () => [[R.id.chest, 1]]);
    for (const [a, r] of [[.62, .036], [-.62, .036], [1.35, .030], [-1.35, .030]]) { const n = V.unit([Math.sin(a), .75, Math.cos(a)]), U = V.orth([0, 1, 0], n), f = girl ? .92 : 1, q = 1 / Math.hypot(Math.sin(a) / (.425 * f), Math.cos(a) / .275) * .90; P.star(K, M4(V.cross(U, n), U, n, [Math.sin(a) * q, 2.075, Math.cos(a) * q + .012]), r, '#ffe08a', p => { const w = ss(.13, .35, Math.abs(p[0])) * .92; return [[R.id.chest, 1 - w], [R.id['ua' + (p[0] > 0 ? 'L' : 'R')], w]]; }); }
    P.fist(K, 'L'); P.palm(K, 'R'); W.staff(K, 'L', 'moon'); HAT.witch(K, pu); K.look.style = girl ? 'long' : 'silk';
    const O = R.add('orb', V.add(M.haR, [0, .3, 0]), null), op = R.b[O].p, sk = R.on('orb'); G.sheet(24, 14, (u, v) => { const a = u * PI * 2, b = v * PI; return V.add(op, [.105 * Math.sin(b) * Math.sin(a), .105 * Math.cos(b), .105 * Math.sin(b) * Math.cos(a)]); }, { wrap: 1, pole: 1, c: '#a56cf0', k: 'glow', skin: sk, ol: .6, noAO: 1 }); G.ring(op, V.unit([.35, 1, .25]), .165, .0065, { c: '#efe0ff', k: 'glow', skin: sk, ol: 0, seg: 36, noAO: 1 });
    K.fx.push({ bone: 'orb', p: op, size: .62, c: '#a765ff', a: .75 }, { bone: 'orb', p: V.add(op, [.20, .16, .05]), size: .15, c: '#ffffff', star: 1, tw: 0 }, { bone: 'orb', p: V.add(op, [-.22, .05, .08]), size: .12, c: '#ffffff', star: 1, tw: 2 }, { bone: 'orb', p: V.add(op, [.05, .27, -.04]), size: .10, c: '#ffffff', star: 1, tw: 4 });
    K.extra = (Mx, Q, h) => { const s = Q.orb == null ? 1 : Q.orb, y = U => U, p = V.add(h.pt(Mx.haR, V.mul(R.dR, .12)), V.add([0, .25, 0], Q.op ? h.cd(Q.op) : [0, 0, 0])); Mx.orb = { x: [s, 0, 0], y: [0, s, 0], z: [0, 0, s], o: p }; };
  },
  supporter(K) {
    const { G, R, girl } = K, wh = '#f6f1ea', te = '#2f93a0', M = R.J; P.pants(K, '#cfc3b4', { lo: .40, hi: .70 }); for (const n of ['L', 'R']) P.boot(K, n, '#c9b391', { top: .50, buckle: 1 });
    robe(K, { c: wh, panel: te, ic: '#a9b6cf', top: wh, y1: girl ? .34 : .22, trim: GOLD, star: 1 }); for (const n of ['L', 'R']) { P.sleeve(K, n, wh, { fo: [.088, .092, .07], end: -.10 }); P.bell(K, n, wh, '#2f8c98'); }
    P.cape(K, 'cape', (p, u, v) => v > .95 ? GOLD : wh, { y1: girl ? .80 : .66, w0: .24, w1: .44, z1: -.47, vs: cuts(20, .95), ic: '#8fc3c6' }); P.neck(K); P.mantle(K, wh, { n: 8, ic: '#8fc3c6' }); P.collar(K, te); K.gem(new THREE.Matrix4().makeRotationX(-.45).setPosition(0, 2.185, .205), .052, '#5cd0ea', () => [[R.id.chest, 1]]);
    P.fist(K, 'R'); P.palm(K, 'L'); W.staff(K, 'R', 'sun');
    const O = R.add('orb', V.add(M.haL, [0, .3, 0]), null), op = R.b[O].p; K.fx.push({ bone: 'orb', p: op, size: .60, c: '#ffe48a', a: .55 }, { bone: 'orb', p: op, size: .44, c: '#fffbe0', star: 1, a: 1 }, { bone: 'orb', p: V.add(op, [.17, .15, .05]), size: .15, c: '#fff6c8', star: 1, tw: 1 }, { bone: 'orb', p: V.add(op, [-.16, -.10, .08]), size: .13, c: '#fff6c8', star: 1, tw: 3 });
    K.extra = (Mx, Q, h) => { const s = Q.orb == null ? 1 : Q.orb, p = V.add(h.pt(Mx.haL, V.mul(R.dL, .12)), V.add([0, .24, 0], Q.op ? h.cd(Q.op) : [0, 0, 0])); Mx.orb = { x: [s, 0, 0], y: [0, s, 0], z: [0, 0, s], o: p }; }; HAT.crown(K);
  }
};
/* long robe: bodice, skirt with a front panel, chest strip, belt */
function robe(K, o) {
  const { G, R, girl } = K, w = .052, pn = u => Math.min(u, 1 - u), e1 = w, e2 = w + .012;
  P.bodice(K, o.top, { k: 'cloth', off: .026, lo: 1.50, hi: 2.08 }); P.strip(K, 2.12, 1.55, .075, o.panel, .036);
  const S = P.skirt(K, 'robe', (p, u, v) => { const d = pn(u); return (v > .905 && v < .93) || (v > .955 && v < .985) || (d > e1 && d < e2) ? GOLD : d < e1 ? o.panel : o.c; }, { y1: o.y1, rx: girl ? .43 : .45, rz: girl ? .41 : .42, cols: 12, segs: 3, us: cuts(84, e1, e2, 1 - e2, 1 - e1), vs: cuts(18, .905, .93, .955, .985), fold: .024, kf: 9, off: .034, stiff: .09, ic: o.ic, k: 'cloth', prof: v => Math.pow(v, .78), hem: (u, v) => .012 * v * Math.sin(u * PI * 18) });
  for (const [v, r, y] of (o.star ? [[.62, .070]] : [[.70, .052], [.80, .034]])) { const q = S.R0(0, v) + .024 * v * (Math.sin(.6) + .35 * Math.sin(2)) + .010, M = M4([1, 0, 0], V.unit([0, 1, -.16]), V.unit([0, .16, 1]), [0, lerp(1.56, o.y1, v), q]); P.star(K, M, r, o.star ? '#f3c552' : '#b99be8', () => S.w(0, v * 3)); }
  P.belt(K, '#6d4630', 1.555, { off: .050 });
}
const DEF = {
  beginner: { hair: '#b9d0f2', eye: '#9a5426', style: ['fluffy', 'bob'] }, fighter: { hair: '#d8463a', eye: '#3a86c8', style: ['crest', 'tail'], mood: 1.6, mouth: 'firm' }, ranger: { hair: '#9a6440', eye: '#4a9a48', style: ['shag', 'braid'], mood: .8 },
  spellcaster: { hair: '#d3c9f4', hairG: '#f0a8c8', eye: '#8558d0', style: ['silk', 'long'] }, supporter: { hair: '#f0c667', eye: '#2f97a8', style: ['neat', 'wave'] }
};
function build(job, girl = 0, opt = {}) {
  const dd = DEF[job], look = Object.assign({ skin: '#fde0bd', girl }, dd, girl && dd.hairG ? { hair: dd.hairG } : 0, opt), K = new Kit(girl, look); JOBS[job](K);
  const Hg = headMesh(K), st = look.style; HAIR[Array.isArray(st) ? st[girl ? 1 : 0] : st](new Hair(K, 11));
  const root = new THREE.Group(), body = K.G.build(), hd = Hg.build(), bones = K.R.b.map(b => { const o = new THREE.Bone(); o.matrixAutoUpdate = false; o.matrix.makeTranslation(...b.p); root.add(o); return o; }), skel = new THREE.Skeleton(bones, K.R.b.map(b => new THREE.Matrix4().makeTranslation(-b.p[0], -b.p[1], -b.p[2])));
  const tex = [LOOK.face(look, 0), LOOK.face(look, 1)], mb = LOOK.paint(), mf = LOOK.paint(tex[0]), mo = LOOK.outline(); mf.uniforms.uFace.value = tex[0];
  const add = (geo, m, sd) => { const s = new THREE.SkinnedMesh(geo, m); s.bind(skel, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = s.receiveShadow = sd; root.add(s); return s; };
  add(body, mb, true); add(hd, mf, true); const o1 = add(body, mo, false), o2 = add(hd, mo, false);
  Object.assign(root.userData, { K, rig: K.R, bones, skel, mats: [mb, mf, mo], face: mf, tex, job, girl, tris: (body.index.count + hd.index.count) / 3, blink(b) { mf.uniforms.uFace.value = tex[b ? 1 : 0]; }, dispose() { body.dispose(); hd.dispose(); tex.forEach(t => t.dispose()); [mb, mf, mo].forEach(m => m.dispose()); skel.dispose(); } });
  return root;
}
g.H3D = { build, HAT, Kit, Rig, P, W, HAIR, Hair, JOBS, DEF, sh, mixc, ray, M4, GOLD, STEEL, CH, HC, HR, hpt, hdir, hn };
})(typeof window !== 'undefined' ? window : globalThis);
