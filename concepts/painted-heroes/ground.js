/* Painted ground for the preview: old paving on the left running into a flowering meadow on the right. */
(function (g) {
'use strict';
const { Fig, S, brush, rng, tone, mix, lerp, R } = g.PNT;
g.PGROUND = function (W, H, o = {}) {
  const f = new Fig({ id: 'gr', ink: '#4a4034', lw: 1.6 }), rnd = rng(o.seed || 2024), j = k => (rnd() - .5) * 2 * k, edge = o.edge == null ? W * .56 : o.edge;
  const bank = y => edge + Math.sin(y / 97) * 46 + Math.sin(y / 41) * 16; /* where stone gives way to grass */
  f.put(`<rect width="${W}" height="${H}" fill="#75704a"/>`);
  const wash = (x, y, r, c, op) => f.put(`<circle cx="${R(x)}" cy="${R(y)}" r="${R(r)}" fill="${f.rad([x, y], r, [[0, c, op], [1, c, 0]])}"/>`);
  f.put(f.soft(S([[edge, -40], [edge + 46, H * .3], [edge - 40, H * .6], [edge + 30, H + 40], [W + 60, H + 40], [W + 60, -40]]), '#6b8244', .9, 30));
  for (let i = 0; i < 90; i++) wash(rnd() * W, rnd() * H, 60 + rnd() * 130, ['#8f9a4c', '#5f7a4a', '#a89a58', '#4f6b50', '#8a7a4c'][i % 5], .5);
  /* paving */
  const rh = 104; let row = 0;
  for (let y = -30; y < H + rh; y += rh, row++) { let x = -120 - (row % 2) * 90 - rnd() * 30; while (x < edge + 120) { const w = 150 + rnd() * 110, cx = x + w / 2, cy = y + rh / 2; if (cx < bank(cy) - w * .28) {
    const gx = 7, a = x + gx, b = x + w - gx, t = y + 7 + j(3), u = y + rh - 7 + j(3), c = mix(['#a3968c', '#968b86', '#aa9b89', '#9d9189', '#a89c92'][Math.floor(rnd() * 5)], '#8d8a7a', rnd() * .4);
    const d = S([[a + 12, t + j(3)], [lerp(a, b, .35), t + j(4)], [lerp(a, b, .7), t + j(4)], [b - 12, t + j(3)], [b + j(3), t + 14], [b + j(4), lerp(t, u, .55)], [b + j(3), u - 13], [b - 14, u + j(3)], [lerp(a, b, .6), u + j(4)], [lerp(a, b, .28), u + j(4)], [a + 12, u + j(3)], [a + j(3), u - 14], [a + j(4), lerp(t, u, .5)], [a + j(3), t + 13]]);
    const cr = [[lerp(a, b, .2 + rnd() * .5), t], [lerp(a, b, .3 + rnd() * .4), t + 26], [lerp(a, b, .25 + rnd() * .5), t + 48 + j(10)]];
    f.form(d, { base: f.lin([a, t], [b, u], [[0, tone(c, .16)], [.5, c], [1, tone(c, -.07)]]), c, tex: 'leather', lw: 1.3, ink: '#5c5142', vol: [6, 4], so: .3, ho: .32, marks: [rnd() < .5 ? f.line(cr, [2, 1.4, 0], '#5c5142', .55) : '', f.soft(`M${R(lerp(a, b, .3))},${R(lerp(t, u, .4))}a${R(w * .2)},16 0 1 0 ${R(w * .34)},4z`, tone(c, .4), .35, 6), f.soft(`M${R(a)},${R(u - 10)}a30,12 0 1 0 60,0z`, '#7d8a4a', rnd() * .6, 6)] });
  } x += w; } }
  /* leaves: little fans of tapered blades */
  const tuft = (x, y, s, c, n) => { let q = ''; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.7 + j(.15), l = s * (.7 + rnd() * .5), k = tone(c, (rnd() - .55) * .55); q += `<path d="${brush([[x, y], [x + Math.cos(a) * l * .55, y + Math.sin(a) * l * .55 - l * .1], [x + Math.cos(a) * l, y + Math.sin(a) * l * .72]], [s * .07, s * .3, 0], 8)}" fill="${k}"/>`; } return q; };
  const G0 = ['#8c9a45', '#6f8a45', '#a3a24a', '#5b7a48', '#7f9650', '#4f7355'];
  const G = G0.map(c => mix(c, '#7c8a48', .3));
  let q = `<g opacity=".95">`; const spots = [];
  for (let i = 0; i < W * H / 420; i++) { const y = rnd() * (H + 30), x = rnd() * W, B = bank(y), inG = x > B - 20, r = (y + 30) % rh, gap = r < 12 || r > rh - 10; if (inG || (gap && rnd() < .55)) spots.push([x, y, inG]); }
  spots.sort((a, b) => a[1] - b[1]).forEach(s => { q += tuft(s[0], s[1], s[2] ? 20 + rnd() * 20 : 11 + rnd() * 9, G[Math.floor(rnd() * G.length)], s[2] ? 7 : 5); });
  /* flowers */
  const petal = (x, y, r, c, n) => { let p = ''; const a0 = rnd() * 6; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; p += `<ellipse cx="${R(x + Math.cos(a) * r * .62)}" cy="${R(y + Math.sin(a) * r * .55)}" rx="${R(r * .5)}" ry="${R(r * .34)}" transform="rotate(${R(a * 57.3)} ${R(x + Math.cos(a) * r * .62)} ${R(y + Math.sin(a) * r * .55)})" fill="${tone(c, rnd() * .35)}" stroke="${tone(c, -.45)}" stroke-width=".7"/>`; } return p + `<circle cx="${R(x)}" cy="${R(y)}" r="${R(r * .22)}" fill="#f4dd7a"/>`; };
  for (let i = 0; i < W * H / 21000; i++) { const y = rnd() * H, x = bank(y) + 20 + rnd() * (W - bank(y)); if (rnd() < .62) for (let k = 0; k < 6; k++) q += petal(x + j(17), y + j(17), 7 + rnd() * 3, '#a585cf', 5); else q += petal(x, y, 13, '#dcc948', 5); }
  f.put(q + '</g>');
  return f.svg(`0 0 ${W} ${H}`, o.attr || `width="${W}" height="${H}"`);
};
})(typeof window !== 'undefined' ? window : globalThis);
