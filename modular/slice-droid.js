// Cuts the AI-Droid art into tintable layers: node modular/slice-droid.js   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/ai-droid/AI-Droid-Halo.png (white halo)   Writes modular/ai-droid/parts/droid.webp and prints the DROID_ART table used in index.html.
// Sheet: [halo wings + tail, grey] [disc, its own colours] [gems, grey]. The game tints the two grey cells with the chosen halo colour.
const fs = require("fs"), path = require("path"), { run, fileUrl } = require("./chrome-run.js");

async function slice(url) {
  const Q = 0.36, PAD = 2, MID = [810, 335];                 // sheet px per source px, gap between cells, middle of the disc (the droid's anchor)
  const im = new Image(); im.src = url; await im.decode();
  const W = im.width, H = im.height, n = W * H;
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
  const [, sg] = mk(W, H); sg.drawImage(im, 0, 0);
  const src = sg.getImageData(0, 0, W, H).data;
  // flood over the pixels where ok(p) holds, starting at s
  const flood = (seeds, ok) => { const on = new Uint8Array(n), st = [...seeds]; for (const s of st) on[s] = 1;
    while (st.length) { const p = st.pop(), x = p % W; for (const q of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < n && !on[q] && ok(q)) { on[q] = 1; st.push(q); } } return on; };
  // the disc is the only warm-coloured part; what it encloses (letters, gems) belongs to it
  const warm = flood([330 * W + 720], (p) => src[p * 4 + 3] > 200 && src[p * 4] - src[p * 4 + 2] > 9);
  const out = flood([0], (p) => !warm[p]), disc = new Uint8Array(n), gem = new Uint8Array(n);
  for (let p = 0; p < n; p++) disc[p] = out[p] ? 0 : 1;
  for (const [x, y] of [[808, 275], [692, 362], [874, 405], [964, 336]]) {   // the four gems: colourless light pixels around these points
    const g = flood([y * W + x], (p) => disc[p] && !warm[p] && src[p * 4] > 120); for (let p = 0; p < n; p++) if (g[p]) gem[p] = 1; }
  const cells = { halo: mk(W, H), disc: mk(W, H), gem: mk(W, H) }, bb = {};
  for (const k in cells) {
    const d = cells[k][1].createImageData(W, H), o = d.data; let b = [W, H, 0, 0];
    for (let p = 0; p < n; p++) { const i = p * 4; let a = src[i + 3] < 40 ? 0 : src[i + 3] >= 245 ? 255 : src[i + 3], c = [src[i], src[i + 1], src[i + 2]];
      if (k === "halo") { if (disc[p]) { a = 255; c = [196, 196, 196]; } else { const l = Math.round(c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11); c = [l, l, l]; } }   // the hole under the disc is filled, so the wings can move under it
      else if (k === "disc") { if (!disc[p]) a = 0; }
      else if (!gem[p]) a = 0; else { const l = Math.round(c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11); c = [l, l, l]; }
      if (!a) continue; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = a;
      const x = p % W, y = (p - x) / W; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }
    cells[k][1].putImageData(d, 0, 0); bb[k] = b;
  }
  let x = 0, h = 0; const T = {};
  for (const k in cells) { const b = bb[k], w = Math.ceil((b[2] - b[0] + 1) * Q), hh = Math.ceil((b[3] - b[1] + 1) * Q); T[k] = [x, 0, w, hh, +((b[0] - MID[0]) * Q).toFixed(1), +((b[1] - MID[1]) * Q).toFixed(1)]; x += w + PAD; h = Math.max(h, hh); }
  const [sheet, g] = mk(x - PAD, h);
  for (const k in cells) { const b = bb[k], c = T[k]; g.drawImage(cells[k][0], b[0], b[1], c[2] / Q, c[3] / Q, c[0], 0, c[2], c[3]); }
  return { url: sheet.toDataURL("image/webp", 0.94), T, W: sheet.width, H: sheet.height };
}

run(slice, fileUrl(path.join(__dirname, "ai-droid/AI-Droid-Halo.png"))).then((o) => {
  const dir = path.join(__dirname, "ai-droid/parts"), f = path.join(dir, "droid.webp"); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(f, Buffer.from(o.url.split(",")[1], "base64"));
  console.log(o.W + "x" + o.H, fs.statSync(f).size + " bytes"); console.log("DROID_ART=" + JSON.stringify(o.T).replace(/"/g, ""));
}).catch((e) => { console.error(e); process.exit(1); });
