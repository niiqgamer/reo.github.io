// Cuts the BEGINNER_V2 art into rig parts: node modular/slice-v2.js   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/BEGINNER_V2_{BODY,FACES}.png + BEGINNER_KNIFE_SHIELD.png   (heads and hair: slice-hair.js)
// Writes modular/parts/beginner_v2/*.png and prints the V2_PARTS table used by loadBeginnerV2() in modular-rig.js.
// All coordinates below are pixels of the source art.
const fs = require("fs"), path = require("path"), { run, fileUrl } = require("./chrome-run.js");
const OUT = path.join(__dirname, "parts", "beginner_v2");

async function slice(src) {
  const Q = 0.5;                       // output px per body px
  const HS = 0.58, HQ = 0.44;          // head art scale on the body, head output px per head-art px
  const load = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
  const clean = im => { const [c, g] = mk(im.width, im.height); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 3; i < a.length; i += 4) if (a[i] < 24) a[i] = 0; g.putImageData(d, 0, 0); return c; };
  const [bodyI, facesI, gearI] = await Promise.all(src.map(load));
  const body = clean(bodyI), gear = clean(gearI), faces = facesI;
  const avg = (x, y, r = 8) => { const d = body.getContext("2d").getImageData(x - r, y - r, r * 2, r * 2).data; const s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += d[i + k]; return `rgb(${s.map(v => Math.round(v / (d.length / 4)))})`; };
  const TEAL = avg(390, 370), PANTS = avg(520, 670), OL = "#2e2523";
  const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  // picture limited to a polygon (optional soft edge)
  const cut = (im, p, feather = 0) => { const [c, g] = mk(im.width, im.height); if (feather) g.filter = `blur(${feather}px)`; poly(g, p); g.fill(); g.filter = "none"; g.globalCompositeOperation = "source-in"; g.drawImage(im, 0, 0); return c; };
  const out = {}, meta = {};
  // place a full-size layer in its own trimmed file, turned by `rot` around `pivot`; keeps the named points as 0..1 positions
  const emit = (name, layer, { pivot, rot = 0, q = Q, pts = {} }) => {
    const R = 1000, [c, g] = mk(R * 2 * q, R * 2 * q);
    g.scale(q, q); g.translate(R, R); g.rotate(rot); g.translate(-pivot[0], -pivot[1]); g.drawImage(layer, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) if (d[i] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 -= 2; y0 -= 2; x1 += 3; y1 += 3; const w = x1 - x0, h = y1 - y0, [o, og] = mk(w, h); og.drawImage(c, -x0, -y0);
    const at = ([x, y]) => { const dx = x - pivot[0], dy = y - pivot[1], cs = Math.cos(rot), sn = Math.sin(rot); return { x: +(((dx * cs - dy * sn + R) * q - x0) / w).toFixed(4), y: +(((dx * sn + dy * cs + R) * q - y0) / h).toFixed(4) }; };
    out[name] = o.toDataURL("image/png"); meta[name] = { px: +(w / q).toFixed(1), pivot: at(pivot) }; for (const k in pts) meta[name][k] = at(pts[k]);
  };

  /* ---- torso: jacket, belt, pouches, pelvis; shoulders are repainted under the arms ---- */
  {
    const [c, g] = mk(body.width, body.height); g.lineJoin = "round"; g.lineCap = "round"; g.lineWidth = 5; g.strokeStyle = OL;
    g.fillStyle = TEAL;
    g.beginPath(); g.moveTo(446, 228); g.quadraticCurveTo(392, 250, 384, 320); g.quadraticCurveTo(386, 390, 419, 440); g.lineTo(480, 420); g.lineTo(480, 260); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(606, 212); g.quadraticCurveTo(664, 236, 672, 300); g.quadraticCurveTo(672, 370, 652, 420); g.lineTo(620, 400); g.lineTo(606, 260); g.closePath(); g.fill(); g.stroke();
    // jacket + collar + neck, without the sleeves
    g.drawImage(cut(body, [[430, 100], [620, 100], [609, 205], [612, 214], [652, 262], [656, 345], [649, 400], [650, 425], [668, 470], [672, 540], [700, 560], [700, 650], [660, 668], [668, 684], [640, 716], [600, 724], [556, 718], [500, 724], [440, 716], [392, 690], [370, 670], [380, 540], [404, 520], [402, 480], [418, 432], [443, 414], [455, 378], [450, 340], [441, 316], [468, 288], [440, 262], [434, 236], [438, 205]], 2), 0, 0);
    emit("body", c, { pivot: [535, 690] });
  }
  /* ---- arms, turned so the bone points straight down; hands are separate files ---- */
  const nearCut = [[178, 636], [250, 676]], farCut = [[804, 584], [866, 545]];
  {
    const S = [412, 322], E = [306, 494], W = [213, 662];
    const [c, g] = mk(body.width, body.height);
    g.drawImage(cut(body, [[410, 236], [440, 262], [470, 288], [441, 318], [452, 345], [457, 378], [446, 412], [420, 440], [392, 500], [330, 620], [262, 680], nearCut[1], nearCut[0], [150, 610], [230, 440], [330, 280]]), 0, 0);
    const rot = Math.atan2(S[0] - W[0], W[1] - S[1]) * -1;
    emit("arm_near", c, { pivot: S, rot, pts: { joint: E, tip: W } });
    emit("hand_near", cut(body, [nearCut[0], nearCut[1], [262, 760], [180, 820], [90, 800], [90, 700]]), { pivot: W, rot });
  }
  {
    const S = [648, 300], E = [748, 438], W = [834, 566];
    const [c, g] = mk(body.width, body.height);
    g.fillStyle = TEAL; g.strokeStyle = OL; g.lineWidth = 5; g.beginPath(); g.arc(648, 300, 46, 0, 7); g.fill(); g.stroke();
    g.drawImage(cut(body, [[618, 214], [660, 225], [745, 340], [830, 440], [880, 520], [872, 548], farCut[1], farCut[0], [780, 580], [700, 500], [652, 424], [652, 385], [660, 345], [655, 262]]), 0, 0);
    const rot = Math.atan2(W[0] - S[0], W[1] - S[1]);
    emit("arm_far", c, { pivot: S, rot, pts: { joint: E, tip: W } });
    emit("hand_far", cut(body, [farCut[0], farCut[1], [950, 600], [950, 700], [880, 710], [800, 680]]), { pivot: W, rot });
  }
  /* ---- legs: the hip that the pouches hide is painted in ---- */
  const leg = (name, p, hip, K, A, pivot) => {
    const [c, g] = mk(body.width, body.height); g.fillStyle = PANTS; g.beginPath(); g.ellipse(hip[0], hip[1], hip[2], hip[3], 0, 0, 7); g.fill();
    g.drawImage(cut(body, p, 1), 0, 0); emit(name, c, { pivot, pts: { joint: K, tip: A } });
  };
  leg("leg_near", [[380, 700], [440, 708], [500, 704], [520, 690], [556, 700], [556, 716], [520, 900], [512, 1100], [528, 1300], [540, 1400], [280, 1400], [280, 1100], [340, 900], [360, 720]], [470, 708, 80, 56], [427, 945], [385, 1170], [470, 695]);
  leg("leg_far", [[556, 712], [570, 680], [640, 668], [676, 662], [690, 800], [690, 1000], [780, 1200], [780, 1320], [528, 1320], [522, 1080], [536, 900], [532, 790], [552, 740]], [614, 694, 52, 48], [604, 903], [606, 1100], [614, 685]);

  /* ---- fists for holding gear (the art only has open hands) ---- */
  const fist = (name, flip) => {
    const [c, g] = mk(140, 140); g.translate(70, 20); g.scale(flip, 1); g.lineJoin = g.lineCap = "round";
    const gr = g.createLinearGradient(-36, 0, 40, 70); gr.addColorStop(0, "#fbd5b6"); gr.addColorStop(0.6, "#f3c09c"); gr.addColorStop(1, "#dda07c");
    g.beginPath(); g.moveTo(-26, -8); g.bezierCurveTo(-40, 14, -44, 40, -36, 58); g.bezierCurveTo(-30, 76, -8, 78, 4, 77); g.bezierCurveTo(24, 77, 38, 70, 40, 52); g.bezierCurveTo(42, 32, 34, 10, 25, -8); g.closePath();
    g.fillStyle = gr; g.fill(); g.strokeStyle = "#6b4030"; g.lineWidth = 5; g.stroke();
    g.lineWidth = 3.2; g.strokeStyle = "#a9694c"; for (const x of [-18, 1, 20]) { g.beginPath(); g.moveTo(x, 73); g.quadraticCurveTo(x - 1, 60, x + 1, 50); g.stroke(); }
    g.beginPath(); g.moveTo(37, 34); g.quadraticCurveTo(20, 28, 12, 40); g.stroke();
    emit(name, c, { pivot: [70, 20] });
  };
  fist("fist_near", 1); fist("fist_far", -1);

  /* ---- the ten faces and a blink, aligned on the nose ---- */
  // masks for the eye and brow colour: row 1 = iris, row 2 = brows (white, only the alpha counts)
  const tintMask = (g, W, H) => {
    const d = g.getImageData(0, 0, W, H).data, [c, cg] = mk(W, H * 2), o = cg.createImageData(W, H * 2);
    for (let i = 0; i < d.length; i += 4) {
      const R = d[i], G = d[i + 1], B = d[i + 2], y = i / 4 / W / H; if (y > 0.72) break;
      if (R > G && G - B > 26 && R - G < 62) o.data.set([255, 255, 255, d[i + 3] * Math.min(1, (G - B - 26) / 14)], i);
      if (R - G > 34 && G < 150) o.data.set([255, 255, 255, d[i + 3] * Math.min(1, (R - G - 34) / 14)], i + d.length);
    }
    cg.putImageData(o, 0, 0); return c.toDataURL("image/png");
  };
  const NOSE = [[275, 262], [664, 255], [1055, 260], [1447, 262], [1848, 258], [265, 645], [662, 648], [1053, 638], [1443, 647], [1842, 646]];
  const FS = 1.28, fq = HQ * FS, CW = Math.round(320 * fq), CH = Math.round(320 * fq), [fc, fg] = mk(CW * 11, CH);
  NOSE.forEach(([x, y], i) => fg.drawImage(faces, x - 222, y - 208, 320, 320, i * CW, 0, CW, CH));
  // blink = face 0 with painted closed lids
  fg.save(); fg.translate(10 * CW, 0); fg.scale(CW / 320, CH / 320); fg.drawImage(faces, 275 - 222, 262 - 208, 320, 320, 0, 0, 320, 320);
  fg.clearRect(0, 100, 155, 98); fg.clearRect(215, 86, 80, 92); fg.lineCap = "round"; fg.strokeStyle = "#4b2f25";
  fg.lineWidth = 8; fg.beginPath(); fg.moveTo(22, 150); fg.quadraticCurveTo(80, 186, 136, 160); fg.stroke(); fg.beginPath(); fg.moveTo(230, 150); fg.quadraticCurveTo(256, 164, 282, 138); fg.stroke();
  fg.lineWidth = 5; fg.beginPath(); fg.moveTo(30, 156); fg.lineTo(14, 160); fg.moveTo(276, 142); fg.lineTo(288, 142); fg.stroke(); fg.restore();
  out.faces = fc.toDataURL("image/png"); meta.faces = { cells: 11, cellHeadPx: 320 * FS, nose: [222 / 320, 208 / 320] };
  out.faces_tint = tintMask(fg, CW * 11, CH);

  /* ---- the same faces for the small in-game size (an eye is ~5 px wide there): bigger eyes, darker lash lines, white eye whites, richer iris ---- */
  {
    const W = CW * 11, EX = 1.25, EY = 1.5, INK = 2.5, [a, g] = mk(W, CH);
    // [x, y, w, h] of the near eye + brow, far eye + brow, nose and mouth in a cell (0..1), [cx, cy] = the point it grows around
    const PART = [[0, 0, 0.52, 0.72, 0.30, 0.47, EX, EY], [0.52, 0, 0.48, 0.60, 0.79, 0.44, EX, EY], [0.52, 0.60, 0.48, 0.12, 0.7, 0.65, 1, 1], [0, 0.72, 1, 0.28, 0.6, 0.81, 1.25, 1.25]];
    for (let i = 0; i < 11; i++) {
      g.save(); g.beginPath(); g.rect(i * CW, 0, CW, CH); g.clip();
      for (const [x, y, w, h, cx, cy, kx, ky] of PART) g.drawImage(fc, (i + x) * CW, y * CH, w * CW, h * CH, (i + cx + (x - cx) * kx) * CW, (cy + (y - cy) * ky) * CH, w * CW * kx, h * CH * ky);
      g.restore();
    }
    out.faces_field_tint = tintMask(g, W, CH);
    const d = g.getImageData(0, 0, W, CH), q = d.data, [m, mg] = mk(W, CH), md = mg.createImageData(W, CH);
    for (let i = 0; i < q.length; i += 4) {
      const R = q[i], G = q[i + 1], B = q[i + 2], l = R * 0.3 + G * 0.59 + B * 0.11, eyes = i < CH * 0.72 * W * 4;
      md.data.set([48, 20, 22, !eyes ? 0 : 255 * Math.max(0, Math.min(1, (100 - l) / 35)) * q[i + 3] / 255], i);                  // lash lines only: the sigh puff would turn into a blot
      if (l > 175 && R - B < 60) q[i] = q[i + 1] = q[i + 2] = 255;                                                    // eye white, catchlight
      else if (R > G && G - B > 38 && R - G < 62) { q[i] = Math.min(255, R * 1.12 + 10); q[i + 1] = G * 0.98; q[i + 2] = B * 0.35; }   // iris
      else if (R - G > 45 && l >= 90) { q[i] = R * 0.78; q[i + 1] = G * 0.62; q[i + 2] = B * 0.6; }                   // brows, mouth
    }
    g.putImageData(d, 0, 0); mg.putImageData(md, 0, 0);
    const [o, og] = mk(W, CH);
    for (let r = INK; r > 0; r -= 1.5) for (let t = 0; t < 12; t++) og.drawImage(m, Math.cos(t * Math.PI / 6) * r, Math.sin(t * Math.PI / 6) * r);
    og.drawImage(a, 0, 0); og.drawImage(a, 0, 0); og.globalAlpha = 0.6; og.drawImage(m, 0, 0);
    out.faces_field = o.toDataURL("image/png"); meta.faces_field = meta.faces;
  }

  /* ---- gear: knife turned blade-up with the grip at its pivot, shield upright ---- */
  emit("knife", cut(gear, [[0, 0], [880, 0], [880, 887], [0, 887]]), { pivot: [325, 590], rot: -46.6 * Math.PI / 180, q: 0.36 });
  emit("shield", cut(gear, [[900, 0], [1774, 0], [1774, 887], [900, 887]]), { pivot: [1300, 440], q: 0.3 });
  return { out, meta, HS };
}

run(slice, ["BEGINNER_V2_BODY", "BEGINNER_V2_FACES", "BEGINNER_KNIFE_SHIELD"].map(n => fileUrl(path.join(__dirname, n + ".png")))).then(res => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const n in res.out) fs.writeFileSync(path.join(OUT, n + ".png"), Buffer.from(res.out[n].split(",")[1], "base64"));
  console.log("const V2_PARTS = {"); for (const n in res.meta) console.log(`  ${n}: ${JSON.stringify(res.meta[n])},`); console.log("};");
}).catch(e => { console.error(e); process.exit(1); });
