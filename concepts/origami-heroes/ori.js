/* ORI: folded-paper SVG builder.
   A sheet is a small relief mesh: vertices [x, y, z] (z = height toward the viewer) and faces (vertex indices).
   Every facet is lit from its real normal, shared edges become crease lines (mountain = light, valley = dark),
   open edges become the cut edge of the paper, and each sheet casts a shadow only on the figure below it. */
(function (G) {
  "use strict";
  /* ---------- colour (OKLab) ---------- */
  const hex = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
  const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  const gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
  function lab(h) {
    const [r, g, b] = hex(h).map(lin);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  }
  function rgb([L, a, b]) {
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return "#" + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]
      .map(v => Math.round(255 * Math.min(1, Math.max(0, gam(Math.max(0, v))))).toString(16).padStart(2, "0")).join("");
  }
  /* d < 0: into shade (cooler, a bit richer), d > 0: into light (warmer, a bit paler) */
  function tone(c, d, warm) {
    let [L, a, b] = lab(c);
    if (warm && d < 0) return rgb([L * (1 + d * .6), a - d * .085, b - d * .03]); // skin stays warm in the shade
    if (d < 0) { const k = -d; L *= 1 - k * .92; a = a * (1 - k * .42) + .012 * k; b = b * (1 - k * .5) - .05 * k; }
    else { L += (1.0 - L) * d; a *= 1 - d * .55; b = b * (1 - d * .5) + .012 * d; }
    return rgb([L, a, b]);
  }
  const mix = (p, q, t) => { const A = lab(p), B = lab(q); return rgb(A.map((v, i) => v + (B[i] - v) * t)); };

  /* ---------- geometry ---------- */
  const LIGHT = (() => { const v = [-.46, -.6, .66], n = Math.hypot(...v); return v.map(q => q / n); })();
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const P2 = (p) => f1(p[0]) + " " + f1(p[1]);
  const path = pts => "M" + pts.map(P2).join("L") + "Z";
  const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  function normal(p) { // Newell, flipped to face the viewer
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); }
    const n = Math.hypot(x, y, z) || 1, s = z < 0 ? -1 : 1; return [s * x / n, s * y / n, s * z / n];
  }
  const cen = p => p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length, s[2] + q[2] / p.length], [0, 0, 0]);
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  /* ---------- washi patterns: [w, h, markup(ink)] ---------- */
  const PAT = {
    asanoha: [18, 31.2, c => `<path d="M0 0L9 5.2L18 0M9 5.2V15.6M0 0V10.4L9 15.6L18 10.4V0M0 10.4L9 5.2L18 10.4M0 31.2L9 26L18 31.2M9 26V15.6M0 31.2V20.8L9 15.6L18 20.8V31.2M0 20.8L9 26L18 20.8M0 10.4V20.8M18 10.4V20.8" fill="none" stroke="${c}" stroke-width=".9"/>`],
    uroko: [14, 12, c => `<path d="M0 12L7 0L14 12Z" fill="${c}"/>`],
    yagasuri: [14, 20, c => `<path d="M0 6L3.5 0V10L0 16ZM7 6L3.5 0V10L7 16ZM7 16L10.5 10V20L7 26ZM14 16L10.5 10V20L14 26ZM7 -4L10.5 -10V0L7 6ZM14 -4L10.5 -10V0L14 6Z" fill="${c}"/>`],
    hoshi: [26, 26, c => `<path d="M6 1L7.4 5.6L12 7L7.4 8.4L6 13L4.6 8.4L0 7L4.6 5.6ZM19 14.5L20 18L23.5 19L20 20L19 23.5L18 20L14.5 19L18 18Z" fill="${c}"/><circle cx="19" cy="5" r="1.1" fill="${c}"/><circle cx="6" cy="20" r="1.1" fill="${c}"/>`],
    seigaiha: [20, 10, c => `<g fill="none" stroke="${c}" stroke-width="1"><path d="M0 10A10 10 0 0 1 20 10M3.6 10A6.4 6.4 0 0 1 16.4 10M7 10A3 3 0 0 1 13 10M-10 5A10 10 0 0 1 10 5M-6.4 5A6.4 6.4 0 0 1 6.4 5M10 5A10 10 0 0 1 30 5M13.6 5A6.4 6.4 0 0 1 26.4 5"/></g>`],
  };

  let uid = 0;
  /* ---------- figure ---------- */
  function Fig(o = {}) {
    const id = "o" + (++uid), out = [], sil = [], defs = [], pats = {};
    const grain = o.grain !== false, soft = o.soft !== false;
    let M = [[1, 0, 0, 1, 0, 0]], zs = [1];
    const top = () => M[M.length - 1];
    const T = p => { const m = top(); return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5], (p[2] || 0) * zs[zs.length - 1]]; };
    const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
    /* run fn in a local frame: move to (x,y), rotate (deg), scale */
    function at(x, y, rot, sc, fn) {
      const r = rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), kx = Array.isArray(sc) ? sc[0] : sc, ky = Array.isArray(sc) ? sc[1] : sc;
      M.push(mul(top(), [c * kx, s * kx, -s * ky, c * ky, x, y])); zs.push(zs[zs.length - 1] * Math.abs(ky)); fn(); M.pop(); zs.pop();
    }
    const raw = s => out.push(s);
    /* turn / scale a group about a pivot */
    const turn = (px, py, rot, sc, fn) => at(px, py, rot, sc, () => at(-px, -py, 0, 1, fn));
    function patRef(name, ink, ang, sq, k) {
      const key = [name, ink, Math.round(ang / 15) * 15, Math.round(sq * 10) / 10, k].join();
      if (!pats[key]) {
        const [w, h, m] = PAT[name], base = id + "b" + name + ink.slice(1);
        if (!pats[base]) { pats[base] = 1; defs.push(`<pattern id="${base}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${m(ink)}</pattern>`); }
        const pid = id + "p" + defs.length; pats[key] = pid;
        const [, , a, s] = key.split(",");
        defs.push(`<pattern id="${pid}" href="#${base}" patternTransform="scale(${k}) rotate(${a}) scale(${s} 1) rotate(${-a})"/>`);
      }
      return `url(#${pats[key]})`;
    }
    /* one sheet of paper.
       c colour, v vertices, f faces ([i,j,k..] or {i:[..], c:'#..', pat, d}), k shading contrast, h height above what is below (shadow),
       pat [name, ink, opacity, scale], line outline opacity, crease crease opacity */
    function sheet(s) {
      const V = s.v.map(T), k = s.k == null ? 1 : s.k, h = s.h == null ? 1 : s.h, edges = new Map();
      const F = s.f.map(f => {
        const o = Array.isArray(f) ? { i: f } : f; let ix = o.i.slice(); let p = ix.map(i => V[i]);
        if (area(p) < 0) { ix.reverse(); p.reverse(); }
        const n = normal(p), lit = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2], d0 = lit - LIGHT[2];
        const d = (d0 > 0 ? d0 * 1.0 : d0 * .62) * k + (o.d || 0) + (s.d || 0);
        const r = { ix, p, n, d, c: o.c || s.c, o, cen: cen(p) };
        ix.forEach((a, j) => { const b = ix[(j + 1) % ix.length], key = a < b ? a + "_" + b : b + "_" + a; (edges.get(key) || edges.set(key, []).get(key)).push([r, a, b]); });
        return r;
      });
      /* outline loops from open edges */
      const next = new Map(); edges.forEach(e => { if (e.length === 1) next.set(e[0][1], e[0][2]); });
      let loops = "";
      while (next.size) { let [st] = next.keys(), cur = st, pts = []; while (next.has(cur)) { pts.push(V[cur]); const n = next.get(cur); next.delete(cur); cur = n; } loops += path(pts); }
      sil.push(loops);
      let g = "";
      if (h > 0) g += `<g clip-path="url(#${id}c)"><path d="${loops}" transform="translate(${f1(2.2 * h)} ${f1(3.4 * h)})" fill="#1b0d38" opacity="${s.sh || .34}"${soft ? ` filter="url(#${id}s${h > 1.6 ? 2 : 1})"` : ""}/></g>`;
      F.forEach(r => { const c = tone(r.c, r.d, s.warm); g += `<path d="${path(r.p)}" fill="${c}" stroke="${c}" stroke-width=".5" stroke-linejoin="round"/>`; });
      F.forEach(r => {
        const pt = r.o.pat === null ? null : r.o.pat || s.pat;
        if (pt) g += `<path d="${path(r.p)}" fill="${patRef(pt[0], pt[1], Math.atan2(r.n[1], r.n[0]) * 180 / Math.PI || 0, Math.max(.45, r.n[2]), pt[3] || 1)}" opacity="${pt[2] || .3}"/>`;
        /* paper never reflects evenly: a slow gradient on every facet */
        g += `<path d="${path(r.p)}" fill="url(#${id}${r.d > .02 ? "l" : "d"})" opacity="${f1((r.d > .02 ? .5 : .8) * (s.grad == null ? 1 : s.grad))}"/>`;
      });
      /* creases and cut edges */
      let mt = "", va = "", eL = "", eD = "";
      edges.forEach(e => {
        const [r, a, b] = e[0], A = V[a], B = V[b], seg = "M" + P2(A) + "L" + P2(B);
        if (e.length > 1) {
          const q = e[1][0], dz = (q.cen[0] - A[0]) * r.n[0] + (q.cen[1] - A[1]) * r.n[1] + (q.cen[2] - A[2]) * r.n[2];
          if (Math.abs(dz) < .05) return; if (dz < 0) mt += seg; else va += seg;
        } else {
          const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L; // outward for clockwise screen order
          if (nx * -.6 + ny * -.8 > .12) eL += seg; else eD += seg;
        }
      });
      const cr = s.crease == null ? 1 : s.crease, ln = s.line == null ? 1 : s.line;
      if (va) g += `<path d="${va}" stroke="${tone(s.c, -.5)}" stroke-width=".8" opacity="${.42 * cr}" fill="none" stroke-linecap="round"/>`;
      if (mt) g += `<path d="${mt}" stroke="#fffdf4" stroke-width=".85" opacity="${.55 * cr}" fill="none" stroke-linecap="round"/>`;
      if (ln) g += `<path d="${loops}" fill="none" stroke="${s.ol || tone(s.c, -.52)}" stroke-width="1" stroke-linejoin="round" opacity="${.85 * ln}"/>`;
      if (eL && ln) g += `<path d="${eL}" transform="translate(.7 .9)" stroke="#fffdf4" stroke-width=".9" opacity="${.6 * ln}" fill="none" stroke-linecap="round"/>`;
      out.push(`<g>${g}</g>`);
    }
    /* flat cut paper (eyes, trims) without a mesh */
    function cut(pts, c, a = {}) { const p = pts.map(T); if (a.sil) sil.push(path(p)); out.push(`<path d="${path(p)}" fill="${c}"${a.st ? ` stroke="${a.st}" stroke-width="${a.w || 1}" stroke-linejoin="round"` : ""}${a.op ? ` opacity="${a.op}"` : ""}/>`); }
    function line(pts, c, w = 1, op = 1) { out.push(`<path d="M${pts.map(T).map(P2).join("L")}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`); }

    /* a folded strip along a centre line: pts [x, y, half width, z?]; ridge: crease position -1..1, rz: ridge height as a share of the width */
    function strip(c, pts, s = {}) {
      const v = [], f = [], n = pts.length, rg = s.ridge || 0, rz = s.rz == null ? .55 : s.rz;
      pts.forEach((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, w = p[2], z = p[3] || 0;
        v.push([p[0] + nx * w, p[1] + ny * w, z], [p[0] + nx * w * rg, p[1] + ny * w * rg, z + w * rz], [p[0] - nx * w, p[1] - ny * w, z]);
      });
      const cf = (i, sd) => s.fc ? s.fc(i, sd) : undefined, add = (ix, i, sd) => { const q = cf(i, sd); f.push(q ? Object.assign({ i: ix }, q) : ix); };
      for (let i = 0; i < n - 1; i++) {
        const A = i * 3, B = A + 3, t0 = pts[i][2] < .01, t1 = pts[i + 1][2] < .01;
        if (t1) { add([A, A + 1, B + 1], i, 0); add([A + 1, A + 2, B + 1], i, 1); }
        else if (t0) { add([A + 1, B, B + 1], i, 0); add([A + 1, B + 1, B + 2], i, 1); }
        else { add([A, A + 1, B + 1, B], i, 0); add([A + 1, A + 2, B + 2, B + 1], i, 1); }
      }
      sheet(Object.assign({}, s, { c, v, f }));
    }
    /* accordion pleats between two polylines (same count); odd points are pushed back; rev: [t, colour] turned-up hem */
    function pleat(c, topP, botP, s = {}) {
      const v = [], f = [], n = topP.length, dz = s.z || 7, rows = s.rev ? [0, s.rev[0], 1] : [0, 1], pz = i => (i % 2 ? -dz : dz) * (s.zf ? s.zf(i) : 1);
      rows.forEach(t => topP.forEach((p, i) => { const q = botP[i]; const zt = pz(i) * (s.zt == null ? .35 : s.zt), zb = pz(i); v.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, (p[2] || 0) * (1 - t) + (q[2] || 0) * t + zt * (1 - t) + zb * t]); }));
      for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n - 1; i++) { const a = r * n + i, ix = [a, a + 1, a + n + 1, a + n]; f.push(r && s.rev ? { i: ix, c: s.rev[1], pat: null } : (s.fc && s.fc(i)) ? Object.assign({ i: ix }, s.fc(i)) : ix); }
      sheet(Object.assign({}, s, { c, v, f }));
    }
    /* double-pointed crystal */
    function gem(c, x, y, w, h, s = {}) {
      const v = [[x, y - h, 0], [x - w, y - h * .35, 0], [x - w * .15, y - h * .28, w], [x + w, y - h * .35, 0], [x - w, y + h * .3, 0], [x - w * .15, y + h * .36, w], [x + w, y + h * .3, 0], [x, y + h, 0]];
      sheet(Object.assign({ c, v, f: [[0, 1, 2], [0, 2, 3], [1, 4, 5, 2], [2, 5, 6, 3], [4, 7, 5], [5, 7, 6]] }, s));
    }
    /* flat star / rosette */
    function star(c, x, y, r0, r1, n, s = {}) {
      const v = [[x, y, s.cz == null ? r1 * .5 : s.cz]], f = [], rot = (s.rot || 0) * Math.PI / 180;
      for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r1 : r0; v.push([x + Math.cos(a) * r, y + Math.sin(a) * r * (s.sy || 1), i % 2 ? 0 : (s.tz || 0)]); }
      for (let i = 0; i < n * 2; i++) f.push(s.fc && s.fc(i) ? Object.assign({ i: [0, 1 + i, 1 + (i + 1) % (n * 2)] }, s.fc(i)) : [0, 1 + i, 1 + (i + 1) % (n * 2)]);
      sheet(Object.assign({}, s, { c, v, f }));
    }
    /* pleated ring (hollow) */
    function ring(c, x, y, r0, r1, n, s = {}) {
      const v = [], f = [], z = s.z || 5;
      for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? -z : z, R = r1 - (i % 2 ? (s.zig || 0) : 0); v.push([x + Math.cos(a) * r0, y + Math.sin(a) * r0, q * .5], [x + Math.cos(a) * R, y + Math.sin(a) * R, q]); }
      for (let i = 0; i < n * 2; i++) { const a = i * 2, b = ((i + 1) % (n * 2)) * 2; f.push([a, a + 1, b + 1, b]); }
      sheet(Object.assign({}, s, { c, v, f }));
    }
    function svg(view, attr = "") {
      /* paper tooth: noise lit from the same side as the folds, plus sparse long fibres */
      const g = grain ? `<filter id="${id}g" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".62 .74" numOctaves="4" seed="4" result="n"/><feDiffuseLighting in="n" surfaceScale=".5" diffuseConstant=".84" lighting-color="#fff" result="l"><feDistantLight azimuth="232" elevation="42"/></feDiffuseLighting><feComposite in="l" in2="SourceAlpha" operator="in" result="u"/><feBlend in="u" in2="SourceGraphic" mode="soft-light"/></filter>` : "";
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" ${attr}><defs><clipPath id="${id}c">${sil.map(d => `<path d="${d}"/>`).join("")}</clipPath>` +
        `<filter id="${id}s1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.5"/></filter><filter id="${id}s2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.4"/></filter>` +
        `<linearGradient id="${id}l" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fffaf0" stop-opacity=".5"/><stop offset=".7" stop-color="#fffaf0" stop-opacity="0"/></linearGradient>` +
        `<linearGradient id="${id}d" x1=".1" y1="0" x2=".7" y2="1"><stop offset=".25" stop-color="#22104a" stop-opacity="0"/><stop offset="1" stop-color="#22104a" stop-opacity=".2"/></linearGradient>${defs.join("")}${g}</defs>` +
        `<g${grain ? ` filter="url(#${id}g)"` : ""}>${out.join("")}</g></svg>`;
    }
    return { sheet, strip, pleat, gem, star, ring, cut, line, at, turn, raw, svg, id };
  }
  G.ORI = { Fig, tone, mix, lerp, PAT };
})(typeof window !== "undefined" ? window : globalThis);
