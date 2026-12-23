// Cuts the painted town NPC art into game images: node modular/npc/slice-npc.js   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/npc/NPC_*.png   Writes modular/npc/parts/<id>.webp (body, floating prop and closed eyes in one sheet) and modular/npc/parts/<id>_face.webp
// (dialogue portrait, transparent), and prints the NPC_ART table used by TOWN_NPC in index.html.
const fs = require("fs"), path = require("path"), { run, fileUrl } = require("../chrome-run.js");
const OUT = path.join(__dirname, "parts");
// All numbers are source pixels. foot: point that stands on the tile. top: crown. face: portrait square [x, y, size].
// prop: outline of the part that floats on its own. eyes: [skin patch outline, closed lash [from, control, to], lash width]. skin: where the eyelid colour is taken.
const at = (ox, oy, pts) => pts.map(([x, y]) => [ox + x / 3.5, oy + y / 3.5]);      // eye points were read off a 3.5x zoom
const eye = (ox, oy, patch, lash, w) => [at(ox, oy, patch), at(ox, oy, lash), w];
const NPCS = {
  helper: { file: "NPC_Archetype-Helper-Sera", foot: [500, 1500], face: [258, 16, 458], lash: "#33202f", skin: [560, 274],
    prop: [[735, 215], [882, 215], [882, 330], [838, 398], [815, 412], [795, 412], [775, 400], [735, 375]],
    eyes: [eye(460, 180, [[65, 268], [110, 228], [180, 210], [240, 214], [272, 236], [290, 247], [255, 295], [215, 315], [170, 322], [125, 305], [95, 290]], [[62, 275], [170, 335], [286, 250]], 3.4),
      eye(460, 180, [[415, 215], [430, 180], [460, 150], [500, 135], [520, 150], [518, 185], [505, 215], [470, 245], [440, 250], [418, 235]], [[416, 225], [455, 262], [515, 195]], 3)] },
  lumi: { file: "NPC_Guide-Lumi", foot: [465, 1502], face: [190, 4, 510], lash: "#33202f", skin: [538, 262],
    eyes: [eye(430, 180, [[60, 235], [75, 190], [110, 140], [180, 110], [250, 112], [300, 150], [322, 195], [310, 240], [270, 290], [215, 308], [150, 290], [100, 262]], [[60, 235], [190, 330], [318, 215]], 4),
      eye(430, 180, [[525, 215], [530, 150], [560, 105], [600, 85], [640, 95], [655, 130], [655, 190], [630, 240], [580, 272], [545, 262]], [[528, 225], [575, 290], [652, 185]], 3.6)] },
  narvis: { file: "NPC_Narvis", foot: [505, 1500], face: [228, 4, 455], lash: "#2c2226", skin: [538, 221],
    prop: [[656, 115], [900, 115], [900, 300], [830, 362], [806, 398], [788, 411], [774, 411], [755, 398], [735, 370], [656, 355]],
    eyes: [eye(430, 150, [[95, 235], [105, 200], [150, 172], [210, 163], [270, 180], [296, 196], [280, 225], [230, 262], [175, 272], [130, 262]], [[80, 232], [175, 290], [290, 200]], 3.2),
      eye(430, 150, [[430, 190], [450, 150], [490, 118], [530, 100], [550, 110], [545, 150], [520, 195], [470, 218], [440, 212]], [[432, 200], [480, 232], [550, 140]], 3)] },
  veyra: { file: "NPC_Captain_Veyra", foot: [430, 1480], face: [215, 4, 470], lash: "#2e1a1c", skin: [464, 215],
    eyes: [eye(370, 140, [[75, 225], [90, 200], [130, 192], [175, 205], [205, 245], [195, 285], [160, 297], [120, 280], [90, 250]], [[78, 228], [140, 310], [205, 262]], 3.2),
      eye(370, 140, [[345, 185], [365, 140], [420, 105], [490, 97], [520, 105], [510, 150], [490, 195], [440, 220], [380, 215], [352, 205]], [[345, 190], [430, 250], [520, 135]], 3.4)] },
  bors: { file: "NPC_Bors-the-Merchant", foot: [640, 1288], face: [395, 0, 480], eyes: [] },
};

async function slice(list) {
  const Q = 0.36, FACE = 304, PAD = 2;                   // sheet px per source px, portrait size, gap between cells
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
  const outline = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const box = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const out = {}, meta = {};
  for (const [id, N] of list) {
    const im = new Image(); im.src = N.url; await im.decode();
    const W = im.width, H = im.height, [body, bg] = mk(W, H); bg.drawImage(im, 0, 0);
    let d = bg.getImageData(0, 0, W, H);                 // drop the faint leftovers of the old background
    for (let i = 3; i < d.data.length; i += 4) { const a = d.data[i]; d.data[i] = a < 40 ? 0 : a >= 250 ? 255 : a; }
    // keep only pieces that belong to the figure: tiny loose islands go
    { const lab = new Int32Array(W * H), size = [0], st = [];
      for (let s = 0; s < W * H; s++) if (!lab[s] && d.data[s * 4 + 3]) { const L = size.length; let n = 0; st.push(s); lab[s] = L;
        while (st.length) { const p = st.pop(), x = p % W; n++; for (const q of [x && p - 1, x < W - 1 && p + 1, p - W, p + W]) if (q > 0 && q < W * H && !lab[q] && d.data[q * 4 + 3]) { lab[q] = L; st.push(q); } }
        size.push(n); }
      for (let p = 0; p < W * H; p++) if (lab[p] && size[lab[p]] < 400) d.data[p * 4 + 3] = 0; }
    bg.putImageData(d, 0, 0);
    let prop = null, pb = null;
    if (N.prop) {
      const [pc, pg] = mk(W, H); outline(pg, N.prop); pg.clip(); pg.drawImage(body, 0, 0); prop = pc; pb = box(N.prop);
      bg.save(); outline(bg, N.prop); bg.clip(); bg.clearRect(0, 0, W, H); bg.restore();
    }
    let lid = null, lb = null;
    if (N.eyes.length) {
      const [lc, lg] = mk(W, H); lid = lc; lb = [1e9, 1e9, 0, 0];
      const px = (x, y) => [...bg.getImageData(Math.round(x), Math.round(y), 1, 1).data];
      for (const [patch, lash, w] of N.eyes) {
        const b = box(patch), c = px(...N.skin), rgb = k => `rgb(${c.slice(0, 3).map(v => Math.round(v * k)).join()})`;
        const gr = lg.createLinearGradient(0, b[1], 0, b[3]); gr.addColorStop(0, rgb(0.95)); gr.addColorStop(1, rgb(1));
        lg.save(); lg.filter = "blur(1.2px)"; outline(lg, patch); lg.fillStyle = gr; lg.fill(); lg.lineWidth = 3; lg.strokeStyle = gr; lg.stroke(); lg.restore();
        lg.beginPath(); lg.moveTo(...lash[0]); lg.quadraticCurveTo(...lash[1], ...lash[2]); lg.lineWidth = w; lg.lineCap = "round"; lg.strokeStyle = N.lash; lg.stroke();
        lb = [Math.min(lb[0], b[0] - 6), Math.min(lb[1], b[1] - 6), Math.max(lb[2], b[2] + 6), Math.max(lb[3], b[3] + 10)];
      }
    }
    d = bg.getImageData(0, 0, W, H).data;
    const bb = [W, H, 0, 0]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 20) { if (x < bb[0]) bb[0] = x; if (x > bb[2]) bb[2] = x; if (y < bb[1]) bb[1] = y; if (y > bb[3]) bb[3] = y; }
    const cells = [[body, bb], [prop, pb], [lid, lb]].filter(c => c[0]).map(([c, b]) => { const x = Math.floor(b[0]) - 3, y = Math.floor(b[1]) - 3; return { c, x, y, w: Math.ceil((b[2] + 3 - x) * Q), h: Math.ceil((b[3] + 3 - y) * Q) }; });
    const side = Math.max(0, ...cells.slice(1).map(c => c.w)), [sheet, sg] = mk(cells[0].w + (side && side + PAD), cells[0].h);
    let sy = 0; const rects = cells.map((c, i) => { const X = i ? cells[0].w + PAD : 0, Y = i ? sy : 0; sg.drawImage(c.c, c.x, c.y, c.w / Q, c.h / Q, X, Y, c.w, c.h); if (i) sy += c.h + PAD; return [X, Y, c.w, c.h, +((c.x - N.foot[0]) * Q).toFixed(1), +((c.y - N.foot[1]) * Q).toFixed(1)]; });
    out[id] = sheet.toDataURL("image/webp", 0.9);
    const [fc, fg] = mk(FACE, FACE), [fx, fy, fs] = N.face; fg.drawImage(body, fx, fy, fs, fs, 0, 0, FACE, FACE);
    out[id + "_face"] = fc.toDataURL("image/webp", 0.9);
    meta[id] = { h: +((N.foot[1] - bb[1]) * Q).toFixed(1), body: rects[0], prop: prop ? rects[1] : null, lid: lid ? rects[rects.length - 1] : null };
  }
  return { out, meta };
}

run(slice, Object.entries(NPCS).map(([id, n]) => [id, { ...n, url: fileUrl(path.join(__dirname, n.file + ".png")) }])).then(({ out, meta }) => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const k in out) { const b = Buffer.from(out[k].split(",")[1], "base64"); fs.writeFileSync(path.join(OUT, k + ".webp"), b); console.log(k + ".webp", (b.length / 1024).toFixed(0) + " KB"); }
  console.log("NPC_ART={\n" + Object.entries(meta).map(([k, v]) => `  ${k}:${JSON.stringify(v).replace(/"(\w+)":/g, "$1:")}`).join(",\n") + "\n}");
}).catch(e => { console.error(e); process.exit(1); });
