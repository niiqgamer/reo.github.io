// Cuts the AI-Droid's drill and tents: node modular/slice-droid-fx.js   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/ai-droid/AI-Droid-Halo-to-Drill.gif and AI-Droid-TENT.png
// Writes modular/ai-droid/parts/drill.webp (halo turning into a drill, then 8 frames of the drill turning; grey, tinted by the game) and
// parts/tent0-2.webp (each tent cut into colour zones, grey), and prints the DRILL_ART and TENT_ART tables used in index.html.
const fs = require("fs"), path = require("path"), { run } = require("./chrome-run.js");
const SRC = path.join(__dirname, "ai-droid"), OUT = path.join(SRC, "parts");

/* Tent zones, painted in this order (source px of AI-Droid-TENT.png); a later shape covers an earlier one.
   a, b, c = fabric panels, f = frame / tubes, d = door, t = trim and ground skirt, m = metal (stays grey), g = window or vent (lights up while someone rests).
   P = polygon, L = line [width, points], O = dots [radius, points], K = clips: only the dark pixels inside a box [x, y, w, h] become metal */
const N1 = { 1: [347, 127], 2: [230, 152], 3: [460, 153], 4: [234, 191], 5: [457, 192], 6: [121, 237], 7: [138, 241], 8: [539, 241], 9: [561, 236], 10: [347, 235], 11: [126, 335], 12: [347, 335], 13: [541, 311], 14: [51, 361], 15: [69, 401], 16: [231, 395], 17: [632, 357], 18: [218, 485], 19: [93, 490], 20: [124, 521], 21: [302, 550], 22: [609, 380], 23: [407, 375], 24: [35, 465], 25: [370, 507], 26: [655, 470], 27: [302, 580] };
const n1 = (...k) => k.map((i) => N1[i]);
const TENTS = [
  { box: [10, 95, 675, 535], mid: [347, 490], top: [347, 122], zones: [
    ["a", "P", [[0, 0], [700, 0], [700, 700], [0, 700]]],
    ["b", "P", n1(4, 7, 11, 16, 12, 10)], ["c", "P", [...n1(10, 5, 8, 13), [470, 316], [430, 340], ...n1(23, 12)]], ["c", "P", n1(11, 15, 19, 20, 18, 16)],
    ["c", "P", n1(2, 4, 7, 6)], ["b", "P", [[470, 140], ...n1(3, 5, 8, 9), [575, 225]]], ["b", "P", [...n1(20, 18, 21, 27), [250, 577], [128, 552]]],
    ["c", "P", [...n1(21, 25), [366, 580], [302, 580]]], ["b", "P", [...n1(15, 19, 20), [60, 505], [28, 470]]],
    ["f", "L", [15, n1(4, 7)]], ["f", "L", [15, n1(4, 10, 5, 8)]], ["f", "L", [14, n1(2, 4)]], ["f", "L", [14, n1(3, 5)]], ["f", "L", [15, [N1[1], [290, 142], [255, 165], N1[4]]]], ["f", "L", [15, [N1[1], [405, 143], [437, 165], N1[5]]]],
    ["f", "L", [12, n1(1, 2, 6, 14)]], ["f", "L", [12, n1(1, 3, 9, 17, 26)]], ["f", "L", [13, n1(6, 7, 11, 15, 14)]], ["f", "L", [13, n1(9, 8, 13)]], ["f", "L", [12, [N1[8], [590, 295], N1[17]]]], ["f", "L", [14, n1(10, 12, 23)]],
    ["f", "L", [14, n1(11, 16, 12)]], ["f", "L", [13, n1(16, 18, 21, 25)]], ["f", "L", [13, n1(18, 20, 19, 15, 24)]], ["f", "L", [12, n1(17, 22)]], ["f", "L", [12, n1(14, 24)]], ["f", "L", [16, n1(21, 27)]],
    ["f", "O", [15, n1(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21)]],
    ["t", "P", [[24, 470], [38, 462], [70, 500], [105, 531], [128, 551], [180, 567], [250, 577], [302, 580], [370, 579], [370, 660], [0, 660], [0, 470]]], ["t", "P", [[405, 581], [470, 573], [560, 549], [628, 517], [655, 478], [700, 470], [700, 660], [405, 660]]],
    ["f", "P", [[365, 625], [366, 540], [372, 490], [383, 440], [400, 390], [430, 343], [470, 317], [515, 308], [560, 317], [590, 340], [612, 380], [628, 440], [643, 520], [615, 522], [412, 577], [400, 625]]],
    ["d", "P", [[412, 576], [411, 500], [420, 440], [440, 385], [472, 351], [515, 341], [550, 349], [580, 385], [600, 440], [616, 520], [560, 548], [480, 570]]],
    ["f", "P", [[171, 296], [259, 234], [266, 238], [293, 317], [230, 322], [172, 298]]], ["g", "P", [[184, 294], [215, 284], [250, 295], [278, 313], [230, 309]]],
    ["m", "K", [532, 350, 78, 200]], ["m", "K", [20, 452, 30, 52]], ["m", "K", [95, 533, 38, 48]], ["m", "K", [285, 568, 34, 54]], ["m", "K", [392, 566, 38, 54]], ["m", "K", [616, 506, 38, 44]], ["m", "K", [643, 448, 32, 48]], ["m", "K", [210, 300, 26, 32]] ] },
  { box: [710, 100, 725, 545], mid: [1070, 490], top: [1060, 116], zones: [
    ["a", "P", [[700, 0], [1450, 0], [1450, 700], [700, 700]]],
    ["b", "P", [[868, 226], [910, 221], [960, 240], [1014, 275], [985, 310], [950, 360], [905, 440], [885, 510], [882, 450], [875, 400], [850, 382], [820, 383], [780, 398], [755, 412], [775, 355], [800, 310], [840, 262]]],
    ["c", "P", [[755, 412], [790, 394], [880, 450], [884, 500], [880, 558], [830, 536], [780, 500], [746, 452]]],
    ["c", "P", [[950, 520], [960, 507], [1020, 475], [1100, 452], [1100, 592], [1000, 588], [935, 578]]], ["b", "P", [[1065, 318], [1078, 318], [1130, 356], [1160, 330], [1250, 304], [1292, 312], [1275, 270], [1255, 255], [1210, 250], [1110, 280]]],
    ["t", "P", [[715, 460], [747, 454], [780, 500], [830, 535], [880, 556], [940, 577], [1000, 587], [1100, 589], [1130, 612], [1345, 545], [1400, 497], [1405, 470], [1440, 470], [1440, 660], [715, 660]]],
    ["f", "P", [[712, 395], [735, 320], [760, 270], [800, 208], [850, 165], [900, 135], [960, 112], [1060, 105], [1120, 113], [1165, 138], [1200, 170], [1228, 192], [1205, 183], [1150, 158], [1090, 145], [1040, 150], [990, 165], [930, 195], [880, 228], [840, 265], [800, 315], [775, 360], [756, 408], [750, 452], [712, 450]]],
    ["t", "P", [[712, 390], [728, 391], [756, 409], [752, 450], [750, 480], [715, 485]]], ["t", "P", [[828, 219], [846, 203], [868, 216], [884, 230], [872, 243], [858, 225]]],
    ["f", "P", [[870, 548], [878, 505], [895, 460], [920, 400], [950, 350], [990, 299], [1030, 260], [1080, 226], [1130, 202], [1190, 190], [1245, 195], [1292, 218], [1334, 258], [1370, 310], [1402, 365], [1414, 402], [1396, 412], [1375, 390], [1350, 345], [1320, 305], [1290, 275], [1255, 259], [1210, 255], [1160, 265], [1110, 285], [1070, 315], [1030, 355], [1000, 400], [975, 455], [955, 510], [950, 532], [940, 560], [910, 572], [880, 566]]],
    ["t", "P", [[1012, 273], [1030, 260], [1056, 268], [1076, 290], [1081, 312], [1067, 323], [1060, 300], [1042, 281]]], ["t", "P", [[1243, 195], [1262, 199], [1279, 223], [1281, 240], [1270, 264], [1252, 260], [1267, 240], [1261, 215]]],
    ["t", "P", [[876, 507], [905, 526], [951, 532], [945, 570], [932, 612], [895, 612], [876, 600], [868, 548]]], ["t", "P", [[1375, 389], [1398, 370], [1420, 400], [1430, 490], [1410, 494], [1398, 414]]],
    ["f", "P", [[1087, 500], [1092, 440], [1108, 390], [1140, 348], [1190, 317], [1250, 303], [1300, 317], [1335, 360], [1350, 420], [1352, 500], [1346, 543], [1330, 562], [1200, 602], [1150, 614], [1118, 606], [1098, 582]]],
    ["d", "P", [[1104, 480], [1111, 420], [1131, 375], [1166, 341], [1215, 321], [1260, 317], [1299, 336], [1324, 380], [1337, 440], [1340, 500], [1334, 534], [1290, 561], [1200, 589], [1146, 597], [1116, 574], [1105, 530]]],
    ["g", "P", [[1137, 440], [1145, 405], [1175, 378], [1235, 356], [1262, 352], [1285, 362], [1297, 395], [1290, 430], [1262, 450], [1185, 475], [1160, 475], [1145, 463]]], ["g", "P", [[792, 394], [820, 384], [850, 382], [870, 397], [880, 425], [880, 450], [835, 425]]],
    ["m", "P", [[1347, 402], [1360, 392], [1371, 402], [1380, 458], [1362, 476], [1355, 465]]], ["m", "K", [812, 522, 40, 58]], ["m", "K", [1022, 578, 34, 64]], ["m", "K", [1362, 492, 36, 54]] ] },
  { box: [1465, 85, 680, 540], mid: [1800, 490], top: [1785, 102], zones: [
    ["a", "P", [[1450, 0], [2172, 0], [2172, 700], [1450, 700]]],
    ["c", "P", [[1620, 165], [1640, 140], [1780, 95], [1830, 122], [1871, 175], [1760, 147], [1700, 143]]], ["b", "P", [[1780, 95], [1870, 112], [1970, 155], [1960, 160], [1871, 175], [1850, 148], [1822, 118], [1785, 104]]],
    ["b", "P", [[1725, 194], [1790, 180], [1871, 175], [1800, 245], [1757, 305], [1720, 345], [1654, 389], [1668, 340], [1700, 250]]], ["c", "P", [[1871, 175], [1920, 162], [1965, 158], [1990, 210], [1997, 281], [1955, 273], [1900, 205]]],
    ["b", "P", [[1965, 155], [1995, 220], [1997, 281], [2040, 290], [2075, 303], [2080, 270], [2030, 205]]],
    ["c", "P", [[1712, 200], [1722, 196], [1690, 280], [1665, 340], [1654, 387], [1600, 430], [1540, 495], [1518, 522], [1499, 450], [1502, 390], [1530, 325], [1590, 265], [1650, 230]]],
    ["b", "P", [[1505, 300], [1531, 326], [1500, 395], [1499, 460], [1518, 522], [1475, 490], [1470, 440]]], ["b", "P", [[1654, 389], [1718, 500], [1660, 575], [1563, 468], [1600, 430]]],
    ["c", "P", [[1654, 389], [1720, 345], [1757, 312], [1782, 326], [1822, 410], [1818, 450], [1810, 592], [1800, 593], [1718, 500], [1685, 445]]], ["b", "P", [[2050, 325], [2062, 312], [2095, 325], [2125, 400], [2140, 495], [2085, 525], [2075, 450], [2060, 390]]],
    ["t", "P", [[1460, 485], [1485, 488], [1520, 521], [1560, 541], [1650, 573], [1720, 587], [1800, 593], [1852, 585], [1852, 660], [1460, 660]]], ["t", "P", [[1870, 592], [2000, 577], [2060, 549], [2120, 490], [2160, 490], [2160, 660], [1870, 660]]],
    ["f", "P", [[1845, 615], [1847, 500], [1859, 440], [1884, 385], [1920, 349], [1965, 334], [2010, 342], [2050, 388], [2075, 450], [2092, 537], [2074, 548], [1873, 592], [1876, 615]]],
    ["d", "P", [[1873, 592], [1871, 500], [1880, 445], [1905, 390], [1935, 361], [1970, 350], [2005, 360], [2040, 405], [2060, 460], [2074, 528], [2060, 550], [2010, 577]]],
    ["t", "P", [[1953, 354], [1975, 350], [1996, 410], [2010, 480], [2012, 578], [1998, 580], [1990, 480], [1975, 400]]],
    ["f", "P", [[1755, 313], [1775, 308], [1850, 284], [1950, 273], [2000, 280], [2070, 299], [2096, 318], [2092, 333], [2060, 316], [2000, 304], [1940, 316], [1895, 346], [1868, 359], [1845, 351], [1790, 328]]],
    ["m", "P", [[1979, 475], [2018, 466], [2025, 503], [1985, 513]]], ["m", "L", [15, [[1856, 362], [1838, 410]]]], ["m", "O", [14, [[1834, 425], [1831, 436]]]], ["m", "L", [13, [[2083, 330], [2060, 388]]]], ["m", "O", [10, [[2055, 393], [2058, 402]]]],
    ["g", "P", [[1604, 271], [1640, 279], [1676, 309], [1676, 319], [1630, 313], [1604, 296]]],
    ["m", "K", [1860, 498, 26, 66]], ["m", "K", [2058, 456, 22, 62]], ["m", "K", [1468, 456, 36, 54]], ["m", "K", [1504, 508, 36, 50]], ["m", "K", [1638, 566, 36, 56]], ["m", "K", [1798, 578, 34, 56]], ["m", "K", [2104, 482, 38, 46]] ] },
];

async function slice([gif, png, TENTS]) {
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
  const bytes = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0)), bboxOf = (g, w, h, a0 = 20) => { const d = g.getImageData(0, 0, w, h).data, b = [w, h, -1, -1]; for (let p = 0; p < w * h; p++) if (d[p * 4 + 3] > a0) { const x = p % w, y = (p - x) / w; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; } return b; };
  const pack = (cells, maxW) => { let x = 0, y = 0, rh = 0, W = 0; for (const c of cells) { if (x && x + c.w > maxW) { x = 0; y += rh + 2; rh = 0; } c.x = x; c.y = y; x += c.w + 2; rh = Math.max(rh, c.h); W = Math.max(W, x - 2); } const [s, g] = mk(W, y + rh); for (const c of cells) g.drawImage(c.c, c.sx, c.sy, c.sw, c.sh, c.x, c.y, c.w, c.h); return s; };
  const out = {};
  /* ---- drill ---- */
  { const dec = new ImageDecoder({ data: bytes(gif), type: "image/gif" }); await dec.tracks.ready;
    const DW = 124.2, cells = [];                       // width of the disc in droid.webp: every frame is scaled so its disc has that width
    const add = (c, g, mx, my, k, tip) => { const b = bboxOf(g, c.width, c.height); cells.push({ c, sx: b[0], sy: b[1], sw: b[2] - b[0] + 1, sh: b[3] - b[1] + 1, w: b[2] - b[0] + 1, h: b[3] - b[1] + 1, meta: [+((b[0] - mx) * k).toFixed(1), +((b[1] - my) * k).toFixed(1), +k.toFixed(3), +tip.toFixed(3)] }); };
    for (const f of [3, 4, 5, 6, 7, 8]) {
      const im = (await dec.decode({ frameIndex: f })).image, W = im.displayWidth, H = im.displayHeight, [c, g] = mk(W, H); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, W, H), a = d.data, b = [W, H, 0, 0], row = {};
      for (let p = 0; p < W * H; p++) if (a[p * 4 + 3] > 200 && a[p * 4] - a[p * 4 + 2] > 14) { const x = p % W, y = (p - x) / W; row[y] = row[y] || [x, x]; row[y][1] = x; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
      const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, k = DW / (b[2] - b[0] + 1);
      let tip = [mx, my];
      for (let p = 0; p < W * H; p++) { const i = p * 4, x = p % W, y = (p - x) / W; if (a[i + 3] < 128) { a[i + 3] = 0; continue; }
        const L = 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2], inDisc = row[y] && x >= row[y][0] && x <= row[y][1];
        const v = inDisc ? 0.35 : Math.max(0.07, Math.min(1, (L - 75) / 150)), l = Math.round(255 * Math.pow(v, 0.25)); a[i] = a[i + 1] = a[i + 2] = l; a[i + 3] = 255; if (y > tip[1]) tip = [x, y]; }
      g.putImageData(d, 0, 0); const ang = Math.atan2(tip[0] - mx, tip[1] - my);
      if (f < 8) { add(c, g, mx, my, k, ang); continue; }
      /* turning: a screw looks the same after one groove, so the picture grows from the tip by one groove (R) and fades into the next one, inside the same outline */
      const R = 1.5, F = 8;
      for (let i = 0; i < F; i++) { const [o, og] = mk(W, H), at = (s, al) => { og.globalAlpha = al; og.setTransform(s, 0, 0, s, tip[0] * (1 - s), tip[1] * (1 - s)); og.drawImage(c, 0, 0); og.setTransform(1, 0, 0, 1, 0, 0); og.globalAlpha = 1; };
        og.drawImage(c, 0, 0); og.globalCompositeOperation = "source-atop"; at(Math.pow(R, i / F), 1); at(Math.pow(R, i / F - 1), i / F); add(o, og, mx, my, k, ang); }
      out.tipLen = +(Math.hypot(tip[0] - mx, tip[1] - my) * k).toFixed(1);
    }
    out.drill = pack(cells, 1250).toDataURL("image/webp", 0.92); out.drillT = cells.map((c) => [c.x, c.y, c.w, c.h, ...c.meta]); }
  /* ---- tents ---- */
  const im = new Image(); im.src = "data:image/png;base64," + png; await im.decode(); const Q = 0.8; out.tents = [];
  for (const T of TENTS) { const [X, Y, W, H] = T.box, [art, ag] = mk(W, H); ag.drawImage(im, -X, -Y); const d = ag.getImageData(0, 0, W, H), a = d.data, n = W * H;
    const lab = new Int32Array(n), size = [0], st = []; for (let s = 0; s < n; s++) if (!lab[s] && a[s * 4 + 3] >= 110) { const L = size.length; let c = 0; st.push(s); lab[s] = L; while (st.length) { const p = st.pop(), x = p % W; c++; for (const q of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < n && !lab[q] && a[q * 4 + 3] >= 110) { lab[q] = L; st.push(q); } } size.push(c); }
    const big = size.indexOf(Math.max(...size)), dark = new Uint8Array(n);
    for (let p = 0; p < n; p++) { const i = p * 4, L = 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2]; dark[p] = L < 148 ? 1 : 0; if (lab[p] !== big) { a[i + 3] = 0; continue; } const l = Math.round(255 * Math.pow(Math.min(1, L / 214), 1.35)); a[i] = a[i + 1] = a[i + 2] = l; a[i + 3] = 255; }
    ag.putImageData(d, 0, 0);
    const Z = {}; for (const z of "abcfdtmg") Z[z] = mk(W, H);
    for (const [z, kind, v] of T.zones) { const [s, sg] = mk(W, H); sg.translate(-X, -Y); sg.lineJoin = sg.lineCap = "round"; const line = (p) => { sg.beginPath(); p.forEach(([x, y], i) => i ? sg.lineTo(x, y) : sg.moveTo(x, y)); };
      if (kind === "P") { line(v); sg.closePath(); sg.fill(); } else if (kind === "L") { line(v[1]); sg.lineWidth = v[0]; sg.stroke(); } else if (kind === "O") { for (const [x, y] of v[1]) { sg.beginPath(); sg.arc(x, y, v[0], 0, 7); sg.fill(); } }
      else { const [x0, y0, w, h] = v, e = sg.createImageData(W, H); for (let y = y0 - Y; y < y0 - Y + h; y++) for (let x = x0 - X; x < x0 - X + w; x++) if (x >= 0 && y >= 0 && x < W && y < H && dark[y * W + x]) e.data[(y * W + x) * 4 + 3] = 255; sg.putImageData(e, 0, 0); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 0.6; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) sg.drawImage(s, dx, dy); }
      for (const k in Z) { Z[k][1].globalCompositeOperation = k === z ? "source-over" : "destination-out"; Z[k][1].drawImage(s, 0, 0); } }
    const cells = [], t = {};
    for (const k in Z) { const [c, g] = Z[k]; g.globalCompositeOperation = "source-in"; g.drawImage(art, 0, 0); if (k === "t") { g.globalCompositeOperation = "source-over"; g.drawImage(art, 0, 0); }   // the trim cell is the whole tent: it lies under the others, so no gap shows between zones
      const b = bboxOf(g, W, H); if (b[2] < 0) continue; const sw = b[2] - b[0] + 1, sh = b[3] - b[1] + 1; cells.push({ k, c, sx: b[0], sy: b[1], sw, sh, w: Math.ceil(sw * Q), h: Math.ceil(sh * Q), off: [+((b[0] + X - T.mid[0]) * Q).toFixed(1), +((b[1] + Y - T.mid[1]) * Q).toFixed(1)] }); }
    const sheet = pack([...cells].sort((p, q) => q.h - p.h), 1500); for (const c of cells) t[c.k] = [c.x, c.y, c.w, c.h, ...c.off];
    out.tents.push({ url: sheet.toDataURL("image/webp", 0.88), t, top: Math.round((T.top[1] - T.mid[1]) * Q), tx: Math.round((T.top[0] - T.mid[0]) * Q) }); }
  return out;
}

const b64 = (f) => fs.readFileSync(path.join(SRC, f)).toString("base64"), js = (o) => JSON.stringify(o).replace(/"/g, "");
run(slice, [b64("AI-Droid-Halo-to-Drill.gif"), b64("AI-Droid-TENT.png"), TENTS]).then((o) => {
  fs.mkdirSync(OUT, { recursive: true });
  const w = (f, u) => { fs.writeFileSync(path.join(OUT, f), Buffer.from(u.split(",")[1], "base64")); console.log(f, fs.statSync(path.join(OUT, f)).size + " bytes"); };
  w("drill.webp", o.drill); o.tents.forEach((t, i) => w("tent" + i + ".webp", t.url));
  console.log("DRILL_ART=" + js(o.drillT) + ", DRILL_LEN=" + o.tipLen); console.log("TENT_ART=[" + o.tents.map((t) => `{top:${t.top},tx:${t.tx},z:${js(t.t)}}`).join(",\n ") + "]");
}).catch((e) => { console.error(e); process.exit(1); });
