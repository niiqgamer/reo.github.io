// Cuts the pearl-white hairstyle sheets into tintable heads: node modular/slice-hair.js   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/HAIRS_*.png     Writes modular/parts/beginner_v2/hair/<style>.webp and prints the V2_HAIRS table used in modular-rig.js.
// Each file has 5 cells side by side: skin + ear, earpiece, hair shape, hair shadow, hair highlight (the last three are masks: white, only the alpha counts).
const fs = require("fs"), path = require("path"), { run, fileUrl } = require("./chrome-run.js");
const OUT = path.join(__dirname, "parts", "beginner_v2", "hair");
// [style id, art scale, x, y, earpiece ring x, y]: a point of BEGINNER_V2_HEAD.png is at (x + px / scale, y + py / scale) in the sheet (fitted on the jaw, cheek and earpiece)
const SHEETS = {
  "HAIRS_01-06": [["m_tousled", 2.2, -12.2, -1.7, 201.6, 406.9], ["m_skinhead", 2.069, 444.6, -34.4, 667.2, 388.4], ["m_crew", 2.069, 924.8, -34.4, 1147.8, 387.4], ["m_undercut", 2.078, -34.3, 448.7, 187, 866.9], ["m_middle", 2.069, 443.2, 446.5, 667.2, 867], ["m_messy", 2.066, 931, 445.5, 1153.9, 866.6]],
  "HAIRS_07-11": [["m_kr_part", 2.281, -76.6, 5.1, 125.1, 390.3], ["m_kr_wavy", 2.299, 366.9, 7.9, 566.9, 389.8], ["m_samurai", 2.327, 802.5, 14.4, 1000.2, 391.7], ["m_long", 2.386, 1236.8, 23.9, 1430.5, 391.4], ["m_dreads", 2.317, 1664.7, 12, 1862.7, 391.6]],
  "HAIRS_12-16": [["f_bob_school", 2.317, -66.4, 16.1, 131.6, 394.9], ["f_aline", 2.335, 371, 19.9, 568.4, 396.1], ["f_shoulder", 2.355, 799.6, 23.1, 995.2, 395.9], ["f_shoulder_bangs", 2.326, 1229.3, 18.5, 1427.2, 396.4], ["f_messy", 2.304, 1661.4, 14.7, 1861.2, 396.1]],
  "HAIRS_17-21": [["f_wavy_short", 2.486, -45, -16.1, 141, 337], ["f_wavy_long", 2.609, 389.5, -12.2, 569, 321.5], ["f_home_bun", 2.549, 842.4, -6.4, 1023.2, 337.9], ["f_long", 2.694, 1293.5, -4.4, 1464.9, 321.3], ["f_dreads_long", 2.615, 1731.4, -4.7, 1908.1, 330.2]],
};

async function slice(sheets) {
  const HQ = 0.44, PIVOT = [660, 640];                 // output px per head-art px, neck pivot on the head art (same as slice-v2.js)
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, step = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const POD = [[-44, 0], [-36, -42], [-8, -60], [28, -54], [50, -16], [70, 28], [77, 68], [58, 80], [22, 66], [-20, 32]];   // earpiece outline around its ring
  const out = {}, meta = {};
  for (const [url, list] of sheets) {
    const im = new Image(); im.src = url; await im.decode();
    const W = im.width, H = im.height, [, g0] = mk(W, H); g0.drawImage(im, 0, 0);
    const src = g0.getImageData(0, 0, W, H).data;
    for (const [id, S, ox, oy, rx, ry] of list) {
      const pod = (x, y) => { const X = (x - rx) * S * 1.135, Y = (y - ry) * S * 1.135; let c = false; for (let i = 0, j = POD.length - 1; i < POD.length; j = i++) if (POD[i][1] > Y !== POD[j][1] > Y && X < (POD[j][0] - POD[i][0]) * (Y - POD[i][1]) / (POD[j][1] - POD[i][1]) + POD[i][0]) c = !c; return c; };
      // 1. only the picture connected to the face (drops the glow and the specks around it)
      const on = new Uint8Array(W * H), st = [Math.round(oy + 960 / S) * W + Math.round(ox + 780 / S)]; on[st[0]] = 1;
      while (st.length) { const p = st.pop(), x = p % W; for (const q of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < W * H && !on[q] && src[q * 4 + 3] > 150) { on[q] = 1; st.push(q); } }
      const al = p => on[p] ? cl((src[p * 4 + 3] - 120) / 110) : 0;
      // 2. split into skin, earpiece and hair
      const L = p => src[p * 4] * 0.3 + src[p * 4 + 1] * 0.59 + src[p * 4 + 2] * 0.11;
      const hair = new Float32Array(W * H), hist = []; let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let p = 0; p < W * H; p++) if (on[p]) {
        const x = p % W, y = (p - x) / W, R = src[p * 4], G = src[p * 4 + 1], B = src[p * 4 + 2];
        const ear = pod(x, y) && !(G - B < 5 && R - G > 8 && L(p) > 180);   // the earpiece is grey-green, the hair grey-mauve
        hair[p] = ear ? 0 : 1 - step(16, 34, R - B);
        if (hair[p] > 0.9) hist.push(L(p));
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      hist.sort((a, b) => a - b); const pc = q => hist[Math.floor(q * (hist.length - 1))], lo = pc(0.03), mid = pc(0.6), hi0 = pc(0.78), hi1 = pc(0.995);
      x0 -= 2; y0 -= 2; x1 += 3; y1 += 3;
      const w = x1 - x0, h = y1 - y0, cells = [0, 1, 2, 3, 4].map(() => new ImageData(w, h));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const X = x + x0, Y = y + y0; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const p = Y * W + X, a = al(p), m = hair[p], i = (y * w + x) * 4, R = src[p * 4], G = src[p * 4 + 1], B = src[p * 4 + 2], l = L(p); if (!a) continue;
        if (m < 0.97) cells[0].data.set(m > 0.04 ? [214, 158, 130, 255 * a * (m > 0.6 ? 1 - m : 1)] : [R, G, B, 255 * a], i);     // under the hair edge: skin in shadow
        if (pod(X, Y) && m < 0.5 && !(R > 205 && R - B > 38 && R - B < 98)) cells[1].data.set([R, G, B, 255 * a], i);
        cells[2].data.set([255, 255, 255, 255 * a * m], i);
        cells[3].data.set([255, 255, 255, 255 * a * m * cl((mid - l) / (mid - lo)) ** 0.85], i);
        cells[4].data.set([255, 255, 255, 255 * a * m * cl((l - hi0) / (hi1 - hi0))], i);
      }
      const k = S * HQ, ow = Math.round(w * k), oh = Math.round(h * k), [c, g] = mk(ow * 5, oh);
      cells.forEach((d, n) => { const [t, tg] = mk(w, h); tg.putImageData(d, 0, 0); g.drawImage(t, n * ow, 0, ow, oh); });
      out[id] = c.toDataURL("image/webp", 0.9);
      meta[id] = { px: +(w * S).toFixed(1), pivot: { x: +(((ox - x0) * S + PIVOT[0]) / (w * S)).toFixed(4), y: +(((oy - y0) * S + PIVOT[1]) / (h * S)).toFixed(4) } };
    }
  }
  return { out, meta };
}

run(slice, Object.entries(SHEETS).map(([f, l]) => [fileUrl(path.join(__dirname, f + ".png")), l])).then(res => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const n in res.out) fs.writeFileSync(path.join(OUT, n + ".webp"), Buffer.from(res.out[n].split(",")[1], "base64"));
  console.log("const V2_HAIRS = {"); for (const n in res.meta) console.log(`  ${n}: ${JSON.stringify(res.meta[n])},`); console.log("};");
}).catch(e => { console.error(e); process.exit(1); });
