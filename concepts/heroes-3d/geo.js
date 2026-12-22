/* geo.js - small modelling kit for the 3D heroes: distance-field solids, lofts, tubes, locks, plates.
   Everything ends in one Geo (positions, normals, colours, material data, bone weights). Units: hero is about 3.4 high, y up, faces +z. */
(function (g) {
'use strict';
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), unit: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  mad: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
};
V.orth = (v, d) => V.unit(V.mad(v, d, -V.dot(v, d)));
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const hex = c => Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
/* smooth curve through points (Catmull-Rom), n + 1 samples */
const curve = (p, n) => { const out = [], m = p.length - 1, at = i => p[clamp(i, 0, m)]; for (let i = 0; i <= n; i++) { const f = i / n * m, k = Math.min(m - 1, Math.floor(f)), t = f - k, a = at(k - 1), b = at(k), c = at(k + 1), d = at(k + 2); out.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } return out; };
/* n even steps plus hard edges (each edge twice) */
const cuts = (n, ...e) => { const o = []; for (let i = 0; i <= n; i++) if (!e.some(q => Math.abs(q - i / n) < .35 / n && i && i < n)) o.push(i / n); e.forEach(q => o.push(q, q)); return o.sort((a, b) => a - b); };
/* table lookup with smooth interpolation: rows [x, a, b, ...] */
const table = rows => x => { let i = 0; while (i < rows.length - 2 && x > rows[i + 1][0]) i++; const a = rows[Math.max(0, i - 1)], b = rows[i], c = rows[i + 1], d = rows[Math.min(rows.length - 1, i + 2)], h = c[0] - b[0], t = clamp((x - b[0]) / h); return b.slice(1).map((_, j) => { j++; const s = (p, q) => (q[j] - p[j]) / ((q[0] - p[0]) || 1), m = s(b, c), lim = (u, v) => u * v <= 0 ? 0 : 2 * u * v / (u + v), m0 = b === a ? m : lim(s(a, b), m), m1 = c === d ? m : lim(m, s(c, d)), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * c[j] + (t3 - t2) * h * m1; }); };

/* ---- distance fields: plain functions p -> d ---- */
const D = {
  ball: (c, r) => p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r,
  ell: (c, r) => p => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k0 = Math.sqrt(x * x + y * y + z * z), k1 = Math.hypot(x / r[0], y / r[1], z / r[2]); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; },
  cap: (a, b, ra, rb = ra) => { const d = V.sub(b, a), L = V.dot(d, d); return p => { const q = V.sub(p, a), t = clamp(V.dot(q, d) / L); return Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - lerp(ra, rb, t); }; },
  /* capsule with a radius curve: rs = radii spread along the segment, sq = squash across `side` */
  limb: (a, b, rs, side, sq = 1) => { const d = V.sub(b, a), L = V.dot(d, d), m = rs.length - 1; return p => { let q = V.sub(p, a); if (side) { const s = V.dot(q, side); q = V.mad(q, side, s * (1 / sq - 1)); } const t = clamp(V.dot(q, d) / L), f = t * m, k = Math.min(m - 1, Math.floor(f)), e = f - k, r = lerp(rs[k], rs[k + 1], e * e * (3 - 2 * e)); return (Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - r) * Math.min(1, sq); }; },
  box: (c, h, r = 0) => p => { const x = Math.abs(p[0] - c[0]) - h[0] + r, y = Math.abs(p[1] - c[1]) - h[1] + r, z = Math.abs(p[2] - c[2]) - h[2] + r; return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0) - r; },
  U: (k, ...f) => p => { let d = f[0](p); for (let i = 1; i < f.length; i++) { const e = f[i](p); if (k) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } else d = Math.min(d, e); } return d; },
  I: (k, ...f) => p => { let d = f[0](p); for (let i = 1; i < f.length; i++) { const e = f[i](p); if (k) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * .25; } else d = Math.max(d, e); } return d; },
  not: f => p => -f(p), grow: (f, r) => p => f(p) - r, bump: (f, b) => p => f(p) - b(p),
  half: (n, h) => p => p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - h,
  at: (M, f) => { const m = M.clone().invert().elements; return p => f([m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]); }
};
const grad = (f, p, e) => { const a = f([p[0] + e, p[1] - e, p[2] - e]), b = f([p[0] - e, p[1] - e, p[2] + e]), c = f([p[0] - e, p[1] + e, p[2] - e]), d = f([p[0] + e, p[1] + e, p[2] + e]); return V.unit([a - b - c + d, -a - b + c + d, -a + b - c + d]); };
const snap = (f, p, off = 0) => { let q = p; for (let i = 0; i < 8; i++) { const n = grad(f, q, .004); q = V.mad(q, n, -(f(q) - off) * .9); } return q; };

const KIND = { cloth: 0, leather: 1, metal: 2, skin: 3, hair: 4, glow: 5, wood: 6, stone: 7, leaf: 8 };
class Geo {
  constructor() { this.p = []; this.n = []; this.o = []; this.c = []; this.m = []; this.u = []; this.si = []; this.sw = []; this.i = []; this.ao = null; }
  get count() { return this.p.length / 3; }
  vert(p, n, o, u = 0, v = 0, on = n) {
    if (o.xf) { const e = o.xf.elements, T = (q, w) => [e[0] * q[0] + e[4] * q[1] + e[8] * q[2] + e[12] * w, e[1] * q[0] + e[5] * q[1] + e[9] * q[2] + e[13] * w, e[2] * q[0] + e[6] * q[1] + e[10] * q[2] + e[14] * w]; o.xp = p; p = T(p, 1); n = V.unit(T(n, 0)); on = V.unit(T(on, 0)); }
    const c = hex(typeof o.c === 'function' ? o.c(o.xf ? o.xp : p, u, v) : o.c), k = KIND[typeof o.k === 'function' ? o.k(o.xf ? o.xp : p, u, v) : o.k || 'cloth'];
    let ao = o.ao == null ? 1 : typeof o.ao === 'function' ? o.ao(p, u, v) : o.ao; if (this.ao && !o.noAO) ao *= this.ao(p, n);
    const ol = o.ol == null ? 1 : typeof o.ol === 'function' ? o.ol(p, u, v) : o.ol;
    this.p.push(...p); this.n.push(...n); this.o.push(...on); this.c.push(...c); this.m.push(k, o.t ? o.t(u, v) : v, ol, ao); this.u.push(u, o.id || 0);
    let w = o.skin(p, u, v); if (w.length > 4) w = w.slice().sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const q of w) s += q[1];
    for (let j = 0; j < 4; j++) { this.si.push(w[j] ? w[j][0] : 0); this.sw.push(w[j] ? w[j][1] / s : 0); }
    return this.p.length / 3 - 1;
  }
  /* mesh of a distance field: surface nets, then every vertex is pulled onto the true surface */
  solid(f, bx, h, o) { h *= Geo.q || 1;
    const n = [0, 1, 2].map(k => Math.ceil((bx[k + 3] - bx[k]) / h) + 1), [nx, ny, nz] = n, S = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z), at = (x, y, z) => [bx[0] + x * h, bx[1] + y * h, bx[2] + z * h], B = 4, R = h * B * .87 + h * 2.5;
    for (let z = 0; z < nz; z += B) for (let y = 0; y < ny; y += B) for (let x = 0; x < nx; x += B) {
      const d = f(at(x + 1.5, y + 1.5, z + 1.5)), far = Math.abs(d) > R * 1.35, X = Math.min(nx, x + B), Y = Math.min(ny, y + B), Z = Math.min(nz, z + B);
      for (let c = z; c < Z; c++) for (let b = y; b < Y; b++) for (let a = x; a < X; a++) S[id(a, b, c)] = far ? d : f(at(a, b, c));
    }
    const map = new Int32Array(nx * ny * nz).fill(-1), e = h * .35, step = [1, nx, nx * ny];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const i = id(x, y, z); let neg = 0; const v = []; for (let k = 0; k < 8; k++) { const q = S[i + (k & 1) + (k >> 1 & 1) * nx + (k >> 2 & 1) * nx * ny]; v.push(q); if (q < 0) neg++; }
      if (!neg || neg === 8) continue;
      let c = 0, sx = 0, sy = 0, sz = 0; for (let a = 0; a < 8; a++) for (let ax = 0; ax < 3; ax++) { const b = a | 1 << ax; if (b === a) continue; if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + (ax === 0 ? t : 0); sy += (a >> 1 & 1) + (ax === 1 ? t : 0); sz += (a >> 2 & 1) + (ax === 2 ? t : 0); c++; }
      let p = at(x + sx / c, y + sy / c, z + sz / c), N = grad(f, p, e); for (let r = 0; r < 2; r++) { p = V.mad(p, N, -clamp(f(p), -h, h)); N = grad(f, p, e); }
      map[i] = this.vert(p, N, o, 0, 0);
    }
    const quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; this.i.push(a, b, c, a, c, d); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = id(x, y, z), s = S[i] < 0;
      for (let ax = 0; ax < 3; ax++) { if ((S[i + step[ax]] < 0) === s) continue; const u = step[(ax + 1) % 3], w = step[(ax + 2) % 3], a = map[i - u - w], b = map[i - w], c = map[i], d = map[i - u]; s ? quad(a, b, c, d) : quad(d, c, b, a); }
    }
    return this;
  }
  /* parametric sheet, f(u, v) -> point. us / vs may be counts or lists (a repeated value makes a hard colour edge).
     wrap = closed in u, th = cloth thickness (adds an inside and a rim), ic = inside colour */
  sheet(us, vs, f, o) {
    const list = q => Array.isArray(q) ? q : Array.from({ length: q + 1 }, (_, i) => i / q); us = list(us); vs = list(vs);
    const nu = us.length, nv = vs.length, P = vs.map(v => us.map(u => f(u, v))), wrap = o.wrap, m = nu - 1;
    const dif = (a, b) => V.sub(b, a), N = P.map((row, j) => row.map((p, i) => {
      let i0 = i - 1, i1 = i + 1; if (wrap) { if (i0 < 0) i0 = m - 1; if (i1 > m) i1 = 1; } i0 = Math.max(0, i0); i1 = Math.min(m, i1); while (i0 > 0 && us[i0] === us[i] && i0 !== i) i0--; while (i1 < m && us[i1] === us[i] && i1 !== i) i1++; if (i0 === i && i > 0) i0 = i - 1;
      let j0 = j, j1 = j; while (j0 > 0 && (j0 === j || vs[j0] === vs[j])) j0--; while (j1 < nv - 1 && (j1 === j || vs[j1] === vs[j])) j1++;
      let du = dif(row[i0], row[i1]), dv = dif(P[j0][i], P[j1][i]);
      if (V.len(du) < 1e-5) { const k = j < nv / 2 ? j1 : j0; du = dif(P[k][i0], P[k][i1]); }
      const n = V.cross(dv, du); return V.len(n) < 1e-9 ? [0, j < nv / 2 ? 1 : -1, 0] : V.unit(o.flip ? V.mul(n, -1) : n);
    }));
    if (o.pole) [0, nv - 1].forEach(j => { if (V.len(dif(P[j][0], P[j][m >> 1])) < 1e-4) { const s = N[j].reduce((a, b) => V.add(a, b), [0, 0, 0]); N[j] = N[j].map(() => V.unit(s)); } });
    const shell = (off, sgn, oo) => {
      const id = P.map((row, j) => row.map((p, i) => { const e = j && vs[j] === vs[j - 1] ? 1e-4 : vs[j] === vs[j + 1] ? -1e-4 : 0; const x = i && us[i] === us[i - 1] ? 1e-4 : us[i] === us[i + 1] ? -1e-4 : 0; return this.vert(V.mad(p, N[j][i], off), V.mul(N[j][i], sgn), oo, us[i] + x, vs[j] + e); }));
      for (let j = 0; j < nv - 1; j++) if (vs[j] !== vs[j + 1]) for (let i = 0; i < m; i++) { if (us[i] === us[i + 1]) continue; const a = id[j][i], b = id[j][i + 1], c = id[j + 1][i + 1], d = id[j + 1][i]; (sgn > 0) === !o.flip ? this.i.push(a, d, b, b, d, c) : this.i.push(a, b, d, b, c, d); }
      return id;
    };
    const A = shell(0, 1, o);
    if (o.th) {
      const io = Object.assign({}, o, { c: o.ic || o.c, ao: o.iao == null ? .55 : o.iao }), B = shell(-o.th, -1, io), rim = (a, b) => { for (let i = 0; i < a.length - 1; i++) this.i.push(a[i], b[i], a[i + 1], a[i + 1], b[i], b[i + 1], a[i], a[i + 1], b[i], a[i + 1], b[i + 1], b[i]); };
      rim(A[nv - 1], B[nv - 1]); if (o.rim0) rim(A[0], B[0]); if (!wrap) { rim(A.map(r => r[0]), B.map(r => r[0])); rim(A.map(r => r[m]), B.map(r => r[m])); }
    }
    return this;
  }
  /* tube along points. r(t) number or [w, h]; up = fixed side vector, or a list of normals; sec(a, t) = section shape */
  tube(pts, r, o) {
    const n = pts.length - 1, k = o.n || 8, T = pts.map((_, i) => V.unit(V.sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]))); let u = o.up ? null : V.orth(Math.abs(T[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0], T[0]); const fr = T.map((t, i) => { u = o.up ? V.orth(Array.isArray(o.up[0]) ? o.up[i] : o.up, t) : V.orth(u, t); return [V.cross(t, u), u]; });
    const sec = o.sec || (a => [Math.cos(a), Math.sin(a)]), R = typeof r === 'function' ? r : () => r;
    const us = Array.from({ length: k + 1 }, (_, i) => i / k), pt = (uu, vv) => { const i = Math.round(vv * n), q = R(vv), w = Array.isArray(q) ? q : [q, q], s = sec(uu * Math.PI * 2, vv); return V.mad(V.mad(pts[i], fr[i][0], s[0] * w[0]), fr[i][1], s[1] * w[1]); };
    this.sheet(us, n, pt, Object.assign({}, o, { wrap: 1 }));
    if (o.caps) [0, 1].forEach(e => { const i = e * n, c = this.vert(pts[i], V.mul(T[i], e ? 1 : -1), o, 0, e), ring = us.map(q => this.vert(pt(q, e), V.mul(T[i], e ? 1 : -1), o, q, e)); for (let j = 0; j < k; j++) e ? this.i.push(c, ring[j + 1], ring[j]) : this.i.push(c, ring[j], ring[j + 1]); });
    return this;
  }
  ring(c, ax, R, r, o) { const a = V.orth(Math.abs(ax[1]) < .9 ? [0, 1, 0] : [1, 0, 0], ax), b = V.cross(ax, a), n = o.seg || 28, rx = Array.isArray(R) ? R[0] : R, ry = Array.isArray(R) ? R[1] : R; return this.sheet(n, o.n || 8, (u, v) => { const t = u * Math.PI * 2, d = V.add(V.mul(a, Math.cos(t)), V.mul(b, Math.sin(t))), e = v * Math.PI * 2; const q = V.add(V.mul(a, Math.cos(t) * rx), V.mul(b, Math.sin(t) * ry)); return V.mad(V.mad(V.add(c, q), d, Math.cos(e) * r), ax, Math.sin(e) * (o.h || r)); }, Object.assign({}, o, { wrap: 1 })); }
  /* centre-out relief: outline(a) -> [x, y] at s = 1, prof = [[s, z], ...]; drawn in the xy plane facing +z */
  relief(outline, prof, o) { const vs = prof.map((_, i) => i), at = v => prof[Math.round(clamp(v, 0, prof.length - 1))]; return this.sheet(o.seg || 48, vs, (u, v) => { const q = at(v), e = outline(u * Math.PI * 2); return [e[0] * q[0], e[1] * q[0], q[1] + (o.dome ? o.dome(e[0] * q[0], e[1] * q[0]) : 0)]; }, Object.assign({}, o, { wrap: 1, pole: 1, c: typeof o.c === 'function' ? (p, u, v) => o.c(p, u, v) : o.c })); }
  /* flat faced body: verts, faces (any polygon, counter-clockwise from outside) */
  facet(vs, fs, o) { const on = vs.map(() => [0, 0, 0]), ns = fs.map(f => { let n = [0, 0, 0]; for (let i = 1; i < f.length - 1; i++) n = V.add(n, V.cross(V.sub(vs[f[i]], vs[f[0]]), V.sub(vs[f[i + 1]], vs[f[0]]))); n = V.unit(n); f.forEach(i => { on[i] = V.add(on[i], n); }); return n; }); fs.forEach((f, k) => { const a = f.map((i, j) => this.vert(vs[i], ns[k], o, j / f.length, k / fs.length, V.unit(on[i]))); for (let i = 1; i < a.length - 1; i++) this.i.push(a[0], a[i], a[i + 1]); }); return this; }
  /* thin plate from a flat outline, lying in xy, front at +z */
  plate(out, th, o) { const n = out.length, b = o.bev || 0, c = out.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]), F = out.map(q => { const d = [c[0] - q[0], c[1] - q[1]], l = Math.hypot(...d) || 1; return [q[0] + d[0] / l * b, q[1] + d[1] / l * b, th / 2 + (o.dome ? o.dome(q[0], q[1]) : 0)]; }), M = out.map(q => [q[0], q[1], th / 2 - b + (o.dome ? o.dome(q[0], q[1]) : 0)]), K = out.map(q => [q[0], q[1], -th / 2 + (o.dome ? o.dome(q[0], q[1]) : 0)]), vs = [...F, ...M, ...K], fs = []; const tr = THREE.ShapeUtils.triangulateShape(out.map(q => new THREE.Vector2(q[0], q[1])), []), cw = THREE.ShapeUtils.area(out.map(q => ({ x: q[0], y: q[1] }))) < 0; tr.forEach(t => { fs.push(cw ? [t[2], t[1], t[0]] : t); fs.push((cw ? t : [t[2], t[1], t[0]]).map(i => i + 2 * n)); }); for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = (a, d) => cw ? [a + j, a + i, d + i, d + j] : [a + i, d + i, d + j, a + j]; fs.push(q(0, n)); fs.push(q(n, 2 * n)); } return this.facet(vs, fs, o); }
  /* dark line lying on a solid */
  ink(f, pts, r, o) { const q = curve(pts, o.seg || 14).map(p => snap(f, p, .001)); return this.tube(q, t => r * Math.pow(Math.sin(Math.PI * clamp(t, .02, .98)), o.pw || .6), Object.assign({ n: 5, ol: 0 }, o)); }
  build() {
    const b = new THREE.BufferGeometry(), F = (n, a, k) => b.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k));
    F('position', this.p, 3); F('normal', this.n, 3); F('onormal', this.o, 3); F('color', this.c, 3); F('aM', this.m, 4); F('uv', this.u, 2); F('skinWeight', this.sw, 4); b.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.si), 4)); b.setIndex(new THREE.BufferAttribute(this.count > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return b;
  }
}
g.GEO = { V, D, Geo, cuts, clamp, lerp, ss, rng, hex, curve, table, grad, snap, KIND };
})(typeof window !== 'undefined' ? window : globalThis);
