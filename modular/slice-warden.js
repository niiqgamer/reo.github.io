// Cuts the painted Death Warden costume into rig parts: node modular/slice-warden.js   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/COSTUME_ALL_Death-Warden-Suit.png, and the Spellcaster's sleeves (run slice-jobs.js first), which are dyed to match the cloak
// Writes modular/parts/warden_v2/*.webp, the four shop pictures images/costume/warden-*.webp, and prints the "warden" entry of V2_SUITS in modular-rig.js.
// All coordinates below are pixels of the source art.
const fs = require("fs"), path = require("path"), { run, fileUrl } = require("./chrome-run.js");

const PARTS = {   // seeds = points on the art, each piece is taken by flood fill; pivot = the point held by the bone
  hood:    { seeds: [[250, 170]], pivot: [296, 262] },                                                  // centre of the skull
  body:    { seeds: [[700, 350]], pivot: [703, 252] },                                                  // hip of the wearer
  scythe_0: { seeds: [[150, 520]], pivot: [111, 850], tip: [214, 582], end: [62, 975] },                 // hand, two points along the shaft: turned shaft-upright
  chain_l: { seeds: [[492, 628]], pivot: [668, 700] },                                                  // where the wing leaves the back
  chain_r: { seeds: [[866, 628]], pivot: [688, 700] },
};
const ICONS = { hood: ["hood"], cloak: ["body"], scythe: ["scythe_0"], chains: ["chain_l", "chain_r"] };

async function slice([parts, icons, sheetUrl, armUrls]) {
  const out = {}, icon = {}, meta = {}, cuts = {};
  const load = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
  const im = await load(sheetUrl), W = im.width, H = im.height, [, sg] = mk(W, H);
  sg.drawImage(im, 0, 0);
  const a = sg.getImageData(0, 0, W, H).data;
  const piece = seeds => {   // connected solid pixels, plus a soft edge in the colour of the piece (the faint pixels of the sheet have stray colours)
    const seen = new Uint8Array(W * H), st = seeds.map(([x, y]) => y * W + x);
    for (const i of st) { if (a[i * 4 + 3] < 140) throw Error("no art at " + i % W + "," + (i / W | 0)); seen[i] = 1; }
    while (st.length) { const i = st.pop(), x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !seen[j] && a[j * 4 + 3] >= 140) { seen[j] = 1; st.push(j); } }
    const [c, g] = mk(W, H), o = g.createImageData(W, H), b = o.data;
    for (let i = 0; i < seen.length; i++) {
      if (seen[i]) { b.set(a.subarray(i * 4, i * 4 + 4), i * 4); continue; }
      if (a[i * 4 + 3] < 24) continue;
      for (const j of [i - 1, i + 1, i - W, i + W]) if (seen[j]) { b.set([a[j * 4], a[j * 4 + 1], a[j * 4 + 2], a[i * 4 + 3]], i * 4); break; }
    }
    g.putImageData(o, 0, 0); return c;
  };
  const box = c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) if (d[i] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0 - 2, y0 - 2, x1 + 3, y1 + 3]; };
  for (const n in parts) {
    const P = parts[n], R = 700, rot = P.tip ? -Math.atan2(P.tip[0] - P.end[0], P.end[1] - P.tip[1]) : 0, [c, g] = mk(R * 2, R * 2);
    cuts[n] = piece(P.seeds);
    g.translate(R, R); g.rotate(rot); g.translate(-P.pivot[0], -P.pivot[1]); g.drawImage(cuts[n], 0, 0);
    const [x0, y0, x1, y1] = box(c), w = x1 - x0, h = y1 - y0, [o, og] = mk(w, h); og.drawImage(c, -x0, -y0);
    out[n] = o.toDataURL("image/webp", 0.92); meta[n] = { px: w, pivot: { x: +((R - x0) / w).toFixed(4), y: +((R - y0) / h).toFixed(4) } };
  }
  for (const n in armUrls) {   // sleeves: brightness of the Spellcaster's, colours of the cloak from shadow to light
    const s = await load(armUrls[n]), [c, g] = mk(s.width, s.height); g.drawImage(s, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), b = d.data, ramp = [[24, 16, 28], [66, 46, 70], [112, 80, 112], [168, 128, 158]];
    for (let i = 0; i < b.length; i += 4) {
      const v = Math.min(2.999, Math.pow((b[i] * 0.3 + b[i + 1] * 0.59 + b[i + 2] * 0.11) / 255, 0.9) * 3), k = v | 0;
      for (let q = 0; q < 3; q++) b[i + q] = ramp[k][q] + (ramp[k + 1][q] - ramp[k][q]) * (v - k);
    }
    g.putImageData(d, 0, 0); out[n] = c.toDataURL("image/webp", 0.92);
  }
  for (const n in icons) {
    const [c, g] = mk(W, H); for (const p of icons[n]) g.drawImage(cuts[p], 0, 0);
    const [x0, y0, x1, y1] = box(c), w = x1 - x0, h = y1 - y0, k = 248 / Math.max(w, h), [o, og] = mk(256, 256);
    og.drawImage(c, x0, y0, w, h, 128 - w * k / 2, 128 - h * k / 2, w * k, h * k); icon[n] = o.toDataURL("image/webp", 0.9);
  }
  return { out, icon, meta };
}

const arms = {}; for (const n of ["arm_near", "arm_far"]) arms[n] = fileUrl(path.join(__dirname, "parts/spellcaster_v2", n + ".webp"));
run(slice, [PARTS, ICONS, fileUrl(path.join(__dirname, "COSTUME_ALL_Death-Warden-Suit.png")), arms]).then(({ out, icon, meta }) => {
  const save = (f, u) => { fs.writeFileSync(f, Buffer.from(u.split(",")[1], "base64")); console.error(path.basename(f), fs.statSync(f).size); };
  const dir = path.join(__dirname, "parts/warden_v2"); fs.mkdirSync(dir, { recursive: true });
  for (const n in out) save(path.join(dir, n + ".webp"), out[n]);
  for (const n in icon) save(path.join(__dirname, "../images/costume/warden-" + n + ".webp"), icon[n]);
  console.log("    warden: {   // arm_near, arm_far: as the Spellcaster's"); for (const n in meta) console.log(`      ${n}: ${JSON.stringify(meta[n])},`); console.log("    },");
}).catch(e => { console.error(e); process.exit(1); });
