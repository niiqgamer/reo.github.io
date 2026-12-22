/* PNT: a small painted-look SVG builder (soft volume shading, thin tapered ink, paper grain).
   Every form is a closed smooth path. Volume comes from the form itself: the shade is the part of the
   shape that is NOT covered by a copy pushed towards the light, blurred and clipped back into the shape. */
(function (g) {
'use strict';
const R = v => Math.round(v * 10) / 10;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---- colour (OKLab) ---- */
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
const s2l = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
const l2s = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
const lab = h => {
  const [r, gg, b] = hex(h).map(s2l);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * gg + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * gg + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * gg + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
};
const unlab = ([L, a, b]) => {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]
    .map(v => Math.round(clamp(l2s(clamp(v, 0, 1)), 0, 1) * 255).toString(16).padStart(2, '0')).join('');
};
const mix = (a, b, t) => { const A = lab(a), B = lab(b); return unlab(A.map((v, i) => lerp(v, B[i], t))); };
/* light > 0 brightens towards warm light, < 0 darkens towards a cool violet-brown */
const tone = (c, k) => { const [L, a, b] = lab(c); if (k < 0 && L > .86 && Math.hypot(a, b) < .045) return mix(c, '#6d6893', Math.min(1, -k * 1.2)); /* white cloth shades to lavender, not grey */ return k >= 0 ? unlab([lerp(L, .97, k), a * (1 - k * .55), lerp(b, b * .5 + .035, k)]) : unlab([L * (1 + k), a * (1 + k * .25) + .012 * -k, b * (1 + k * .35) - .02 * -k]); };

/* ---- curves ---- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const len = a => Math.hypot(a[0], a[1]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
/* smooth curve through points; a point [x, y, 1] is a sharp corner */
function segs(p, closed) {
  const n = p.length, out = [], m = closed ? n : n - 1, at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  for (let i = 0; i < m; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = len(sub(c, b)) / 3;
    const tb = b[2] || (!closed && i === 0) ? unit(sub(c, b)) : unit(sub(c, a)), tc = c[2] || (!closed && i === m - 1) ? unit(sub(c, b)) : unit(sub(d, b));
    out.push([b, add(b, mul(tb, L)), sub(c, mul(tc, L)), c]);
  }
  return out;
}
const S = (p, open) => { const q = segs(p, !open); return `M${R(p[0][0])},${R(p[0][1])}` + q.map(s => `C${s.slice(1).map(v => R(v[0]) + ',' + R(v[1])).join(' ')}`).join('') + (open ? '' : 'Z'); };
const bez = (s, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * s[0][k] + 3 * u * u * t * s[1][k] + 3 * u * t * t * s[2][k] + t * t * t * s[3][k]); };
const samp = (p, n) => { const q = segs(p, false), out = []; for (let i = 0; i <= n; i++) { const f = i / n * q.length, k = Math.min(q.length - 1, Math.floor(f)); out.push(bez(q[k], f - k)); } return out; };
/* tapered brush stroke: widths are spread evenly along the curve */
const brush = (p, ws, n = 16) => {
  const q = samp(p, n), L = [], Rr = [];
  q.forEach((v, i) => {
    const t = unit(sub(q[Math.min(n, i + 1)], q[Math.max(0, i - 1)])), f = i / n * (ws.length - 1), k = Math.min(ws.length - 2, Math.floor(f)), w = lerp(ws[k], ws[k + 1], f - k) / 2;
    L.push([v[0] - t[1] * w, v[1] + t[0] * w]); Rr.push([v[0] + t[1] * w, v[1] - t[0] * w]);
  });
  return 'M' + L.concat(Rr.reverse()).map(v => R(v[0]) + ',' + R(v[1])).join('L') + 'Z';
};
const box = d => { const n = d.match(/-?\d*\.?\d+/g).map(Number); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i + 1 < n.length; i += 2) { a = Math.min(a, n[i]); c = Math.max(c, n[i]); b = Math.min(b, n[i + 1]); e = Math.max(e, n[i + 1]); } return [a, b, c, e]; };
/* local frame along a bone: t runs 0..1 from a to b, s is sideways (+ = screen right when the bone points down) */
const bone = (a, b) => { const d = sub(b, a), u = unit(d); const f = (t, s, c) => { const v = [a[0] + d[0] * t + u[1] * s, a[1] + d[1] * t - u[0] * s]; if (c) v.push(1); return v; }; f.u = u; f.L = len(d); f.a = a; f.b = b; return f; };
/* two-bone inverse kinematics: returns the middle joint; bend = +1 / -1 picks the side */
const ik = (a, b, l1, l2, bend) => { const d = sub(b, a), D = clamp(len(d), Math.abs(l1 - l2) + .01, l1 + l2 - .01), u = unit(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return { mid: [a[0] + u[0] * x + u[1] * h * bend, a[1] + u[1] * x - u[0] * h * bend], end: add(a, mul(u, D)) }; };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

let uid = 0;
class Fig {
  constructor(o = {}) { this.k = 'p' + (o.id || (++uid).toString(36)); this.defs = []; this.c = {}; this.out = []; this.n = 0; this.ink = o.ink || '#2a1a17'; this.lw = o.lw || 1.5; this.L = unit(o.light || [-.55, -.83]); }
  def(key, make) { if (!this.c[key]) { const id = this.k + key; this.defs.push(make(id)); this.c[key] = `url(#${id})`; } return this.c[key]; }
  blur(s) { s = Math.round(s * 2) / 2; return this.def('b' + String(s).replace('.', '_'), id => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${s}"/></filter>`); }
  clip(d) { const id = this.k + 'c' + (this.n++); this.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return `url(#${id})`; }
  /* gradient in drawing units */
  lin(a, b, stops) { const id = this.k + 'g' + (this.n++); this.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${R(a[0])}" y1="${R(a[1])}" x2="${R(b[0])}" y2="${R(b[1])}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</linearGradient>`); return `url(#${id})`; }
  rad(c, r, stops) { const id = this.k + 'g' + (this.n++); this.defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${R(c[0])}" cy="${R(c[1])}" r="${R(r)}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</radialGradient>`); return `url(#${id})`; }
  /* brushed grain: slow colour drift plus fine bristle marks, laid on with soft-light */
  tex(name) {
    const T = { cloth: ['.035 .05', 4, .2, 3], leather: ['.06 .08', 5, .25, 11], metal: ['.02 .09', 3, .16, 5], hair: ['.09 .012', 3, .35, 7] }[name]; if (!T) return '';
    return this.def('t' + name, id => `<filter id="${id}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${T[0]}" numOctaves="${T[1]}" seed="${T[3]}" result="n"/><feColorMatrix in="n" type="matrix" values="${`${T[2] * 2} 0 0 0 ${.5 - T[2]} `.repeat(3)}0 0 0 0 1" result="m"/><feBlend in="m" in2="SourceGraphic" mode="soft-light" result="b"/><feComposite in="b" in2="SourceGraphic" operator="in"/></filter>`);
  }
  put(s) { this.out.push(s); return this; }
  path(d, fill, o = 1, x = '') { return `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ''}${x}/>`; }
  soft(d, c, o, b) { return `<path d="${d}" fill="${c}" opacity="${o}" filter="${this.blur(b)}"/>`; }
  line(p, w, c, o = 1) { return this.path(brush(p, w), c || this.ink, o); }
  /* one painted form
     base colour or paint, c = plain colour used for the tones, vol = [shade depth, light depth], marks = svg drawn inside, ink, lw */
  form(d, o) {
    const c = o.c || o.base, [sd, hd] = o.vol || [10, 6], L = this.L, bx = box(d), pad = 60;
    const inv = `M${R(bx[0] - pad)},${R(bx[1] - pad)}H${R(bx[2] + pad)}V${R(bx[3] + pad)}H${R(bx[0] - pad)}Z${d}`, ink = o.ink || this.ink, lw = o.lw == null ? this.lw : o.lw;
    const push = (k, col, op, bl) => `<path d="${inv}" fill="${col}" fill-rule="evenodd" opacity="${op}" transform="translate(${R(L[0] * k)} ${R(L[1] * k)})" filter="${this.blur(bl)}"/>`;
    let s = '';
    if (lw) s += `<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${R(lw * 1.7)}" stroke-linejoin="round" transform="translate(${R(-L[0] * lw * .32)} ${R(-L[1] * lw * .32)})"/>`;
    s += `<g clip-path="${this.clip(d)}"${o.tex ? ` filter="${this.tex(o.tex)}"` : ''}><path d="${d}" fill="${o.base || c}"/>`;
    if (sd) s += push(sd, o.sh || tone(c, -.42), o.so || .62, sd * .5) + push(sd * .4, o.sh || tone(c, -.55), (o.so || .62) * .6, Math.max(1, sd * .2));
    if (hd) s += push(-hd, o.hi || tone(c, .42), o.ho || .5, hd * .45);
    s += (o.marks || []).join('') + '</g>';
    if (o.over) s += o.over.join('');
    this.out.push(s); return this;
  }
  group(attr, fn) { const keep = this.out; this.out = []; fn(); const s = this.out.join(''); this.out = keep; this.out.push(`<g ${attr}>${s}</g>`); return this; }
  svg(view, attr = '') { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" ${attr}><defs>${this.defs.join('')}</defs>${this.out.join('')}</svg>`; }
}
g.PNT = { Fig, S, brush, samp, bone, ik, rng, tone, mix, lab, unlab, add, sub, mul, unit, len, lerp, clamp, box, R };
})(typeof window !== 'undefined' ? window : globalThis);
