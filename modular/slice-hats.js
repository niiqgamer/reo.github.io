// Cleans the painted Beginner hats: node modular/slice-hats.js   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/headgears/BEGINNER_*.png     Writes modular/parts/beginner_v2/hat/<id>.webp and prints their sizes for V2_HATS in modular-rig.js.
// Only the hat itself is kept (the sheets have faint specks around it). The pictures keep the size and the coordinates of the source art.
const fs = require("fs"), path = require("path"), { run, fileUrl } = require("./chrome-run.js");
const HATS = { hat_kindergarten: "Yellow-School-Hat", cap_blue: "Sky-Blue-Cap", hat_hiking: "Camouflage-Bucket-Hat" };

async function slice(list) {
  const out = {};
  for (const [id, url] of list) {
    const im = new Image(); im.src = url; await im.decode();
    const W = im.width, H = im.height, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, W, H), a = d.data, on = new Uint8Array(W * H), st = [(H >> 1) * W + (W >> 1)]; on[st[0]] = 1;
    while (st.length) { const p = st.pop(), x = p % W; for (const q of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < W * H && !on[q] && a[q * 4 + 3] >= 140) { on[q] = 1; st.push(q); } }
    for (let p = 0; p < W * H; p++) if (!on[p]) {       // soft edge: the colour of the hat next to it
      const x = p % W, n = [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W].find((q) => q >= 0 && q < W * H && on[q]);
      if (n === undefined) a[p * 4 + 3] = 0; else for (let i = 0; i < 3; i++) a[p * 4 + i] = a[n * 4 + i];
    }
    g.putImageData(d, 0, 0); out[id] = { url: c.toDataURL("image/webp", 0.92), W, H };
  }
  return out;
}

run(slice, Object.entries(HATS).map(([id, f]) => [id, fileUrl(path.join(__dirname, "headgears", "BEGINNER_" + f + ".png"))])).then((out) => {
  const dir = path.join(__dirname, "parts/beginner_v2/hat"); fs.mkdirSync(dir, { recursive: true });
  for (const id in out) { const f = path.join(dir, id + ".webp"); fs.writeFileSync(f, Buffer.from(out[id].url.split(",")[1], "base64")); console.log(id, out[id].W + "x" + out[id].H, fs.statSync(f).size + " bytes"); }
}).catch((e) => { console.error(e); process.exit(1); });
