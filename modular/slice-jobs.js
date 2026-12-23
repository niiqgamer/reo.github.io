// Cuts the painted job suits and their gear into rig parts: node modular/slice-jobs.js   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/<JOB>_V2_BODY.png, same pose and size as BEGINNER_V2_BODY.png (hands, heads and faces are shared, see slice-v2.js), and the gear sheets
// Writes modular/parts/<job>_v2/*.webp and prints the V2_SUITS table of modular-rig.js.
// All coordinates below are pixels of the source art.
const fs = require("fs"), path = require("path"), { run, fileUrl } = require("./chrome-run.js");

const JOBS = {
  fighter: {
    body: "FIGHTER_V2_BODY.png",
    suit: [330, 432], pants: [520, 670],                  // where to pick the colours that fill the hidden shoulders and hips
    torso: [[430, 100], [620, 100], [609, 205], [626, 222], [650, 248], [664, 275], [668, 300], [674, 335], [668, 380], [652, 402], [648, 440], [644, 485], [662, 515], [668, 535], [694, 545], [694, 625], [684, 672], [664, 676], [640, 716], [600, 724], [556, 718], [500, 724], [440, 716], [424, 700], [376, 672], [370, 630], [400, 550], [420, 490], [452, 474], [440, 440], [416, 430], [420, 408], [442, 385], [430, 366], [448, 345], [453, 312], [440, 284], [420, 262], [394, 248], [402, 226]],
    shoulders: [[[440, 240], [392, 262], [388, 330], [392, 390], [424, 436], [480, 420], [480, 260]], [[606, 212], [660, 236], [676, 300], [672, 370], [650, 420], [620, 400], [606, 260]]],
    armNear: { S: [412, 322], E: [326, 476], W: [213, 662], cap: 54, p: [[345, 232], [402, 238], [424, 262], [446, 284], [460, 312], [454, 346], [436, 364], [446, 385], [424, 414], [392, 456], [376, 500], [356, 530], [262, 680], [250, 676], [178, 636], [150, 610], [230, 440], [296, 400], [296, 330]] },
    armFar: { S: [648, 300], E: [724, 434], W: [834, 566], cap: 50, p: [[618, 200], [655, 200], [724, 236], [726, 340], [770, 380], [840, 470], [880, 520], [872, 548], [866, 545], [804, 584], [780, 580], [684, 494], [652, 430], [650, 385], [656, 340], [650, 290], [632, 250]] },
    legNear: { p: [[380, 684], [424, 697], [482, 676], [530, 640], [552, 700], [552, 716], [526, 800], [518, 900], [512, 1100], [528, 1300], [540, 1400], [280, 1400], [280, 1100], [340, 900], [360, 720]], hip: [470, 708, 80, 56], K: [427, 945], A: [385, 1170], pivot: [470, 695], cap: 70 },
    legFar: { p: [[556, 712], [570, 680], [628, 664], [656, 676], [684, 676], [690, 800], [690, 1000], [780, 1200], [780, 1320], [528, 1320], [522, 1080], [536, 900], [534, 790], [550, 740]], hip: [614, 694, 52, 48], K: [604, 903], A: [606, 1100], pivot: [614, 685], cap: 66 },
    // one weapon and one shield per gear level; the pieces overlap in the sheets, so each one is taken by flood fill from a point inside it
    gear: [
      { sheet: "FIGHTER_SWORD_10-20-30-40-50.png", name: "sword", q: 0.5, items: [   // [grip, tip, pommel]: turned blade-up, held at the grip
        [10, [128, 582], [508, 55], [73, 662]], [20, [530, 582], [915, 52], [478, 660]], [30, [934, 588], [1336, 38], [880, 665]], [40, [1342, 584], [1748, 32], [1293, 665]], [50, [1762, 582], [2164, 8], [1708, 665]]] },
      { sheet: "FIGHTER_SHIELD_10-20-30-40-50.png", name: "shield", q: 0.5, items: [   // [centre]
        [10, [220, 370]], [20, [598, 368]], [30, [1000, 371]], [40, [1426, 364]], [50, [1878, 355]]] },
    ],
  },
  ranger: {
    body: "RANGER_V2_BODY.png",
    suit: [330, 445], pants: [530, 700],
    torso: [[430, 100], [620, 100], [607, 205], [608, 222], [616, 234], [630, 247], [647, 262], [656, 290], [657, 320], [652, 355], [640, 388], [628, 415], [623, 440], [628, 458], [641, 490], [628, 508], [642, 514], [650, 528], [674, 534], [686, 560], [695, 600], [691, 622], [693, 640], [668, 652], [640, 663], [628, 662], [632, 700], [600, 724], [556, 718], [540, 722], [512, 700], [505, 682], [456, 659], [386, 690], [375, 684], [390, 640], [378, 632], [377, 618], [387, 572], [398, 543], [412, 533], [430, 535], [440, 510], [454, 510], [456, 498], [443, 486], [454, 468], [461, 448], [440, 410], [428, 394], [414, 376], [427, 352], [429, 330], [424, 298], [412, 275], [394, 260], [412, 248], [436, 236], [450, 215], [445, 190]],
    shoulders: [[[440, 240], [394, 264], [392, 330], [398, 372], [430, 392], [480, 420], [480, 260]]],
    armNear: { S: [412, 322], E: [326, 476], W: [213, 662], cap: 45, p: [[300, 245], [374, 256], [394, 262], [412, 277], [423, 300], [428, 330], [426, 352], [413, 376], [398, 408], [382, 424], [376, 480], [356, 530], [262, 680], [250, 676], [178, 636], [150, 610], [230, 440], [296, 400], [296, 330]] },
    armFar: { S: [648, 300], E: [724, 434], W: [834, 566], cap: 42, pad: [646, 298, 46, [672, 296]], p: [[636, 244], [690, 246], [724, 300], [726, 340], [770, 380], [840, 470], [880, 520], [872, 548], [866, 545], [804, 584], [780, 580], [700, 500], [680, 450], [655, 412], [634, 386], [648, 360], [655, 330], [654, 290], [642, 262]] },
    legNear: { p: [[376, 696], [400, 688], [456, 664], [480, 676], [504, 688], [530, 645], [552, 700], [534, 728], [526, 800], [518, 900], [512, 1100], [528, 1300], [540, 1400], [280, 1400], [280, 1100], [340, 900], [370, 720]], hip: [470, 708, 80, 56], K: [414, 945], A: [385, 1170], pivot: [470, 695], cap: 54 },
    legFar: { p: [[540, 716], [556, 712], [570, 680], [610, 668], [640, 668], [670, 655], [690, 800], [690, 1000], [780, 1200], [780, 1320], [528, 1320], [522, 1080], [536, 900], [534, 790], [530, 730]], hip: [614, 694, 50, 48], K: [598, 903], A: [606, 1100], pivot: [614, 685], cap: 47 },
    gear: [
      { sheet: "RANGER_BOW_10-20-30-40-50.png", name: "bow", q: 0.5, flip: 1, string: 1, items: [   // [grip, string top, string bottom]: turned string-upright and mirrored (string behind the hand); the string is cut away, the rig draws it
        [10, [82, 437], [305, 120], [135, 748]], [20, [441, 437], [654, 118], [481, 755]], [30, [775, 441], [993, 118], [829, 750]], [40, [1090, 440], [1331, 105], [1168, 745]], [50, [1445, 445], [1703, 170], [1569, 712]]] },
    ],
  },
  // coat and skirt hang over the thighs: they belong to the torso, "under" is the thigh painted in behind them
  spellcaster: {
    body: "SPELLCASTERFIGHTER_V2_BODY.png",
    suit: [388, 280], pants: [560, 660],
    torso: [[430, 100], [626, 100], [624, 205], [620, 230], [630, 238], [640, 262], [644, 284], [664, 288], [668, 306], [660, 322], [656, 350], [650, 376], [638, 402], [630, 425], [625, 455], [640, 476], [651, 505], [646, 524], [654, 540], [662, 530], [690, 532], [701, 610], [698, 625], [707, 655], [702, 672], [718, 700], [736, 745], [742, 762], [736, 792], [715, 832], [692, 858], [684, 850], [684, 832], [657, 803], [656, 762], [650, 744], [644, 720], [600, 724], [556, 718], [500, 726], [487, 760], [442, 792], [412, 827], [392, 882], [382, 878], [338, 847], [310, 806], [305, 784], [316, 750], [342, 690], [364, 652], [363, 640], [380, 610], [398, 590], [400, 568], [412, 545], [420, 533], [438, 518], [434, 505], [446, 476], [457, 470], [456, 455], [444, 425], [430, 416], [422, 398], [418, 378], [410, 362], [436, 334], [432, 316], [438, 302], [474, 295], [452, 264], [426, 242], [436, 230], [444, 222], [442, 190]],
    shoulders: [[[440, 240], [394, 256], [380, 300], [384, 345], [410, 385], [424, 400], [480, 420], [480, 260]]],
    armNear: { S: [412, 322], E: [326, 476], W: [213, 662], cap: 45, p: [[300, 225], [424, 225], [428, 243], [452, 266], [474, 296], [440, 303], [433, 316], [437, 334], [412, 362], [420, 380], [404, 412], [376, 490], [356, 530], [262, 680], [250, 676], [178, 636], [150, 610], [230, 440], [288, 400], [288, 330]] },
    armFar: { S: [648, 300], E: [724, 434], W: [834, 566], cap: 42, pad: [650, 294, 54, [676, 300]], p: [[620, 215], [690, 220], [736, 300], [734, 345], [770, 380], [840, 470], [880, 520], [872, 548], [866, 545], [804, 584], [780, 580], [696, 500], [670, 445], [638, 402], [644, 388], [658, 355], [652, 325], [636, 300], [622, 240]] },
    legNear: { p: [[388, 886], [398, 870], [414, 829], [443, 794], [488, 762], [502, 728], [500, 690], [530, 640], [552, 700], [535, 732], [513, 798], [518, 900], [512, 1100], [528, 1300], [540, 1400], [280, 1400], [280, 1100], [340, 930], [362, 894]], hip: [470, 708, 80, 56], K: [414, 945], A: [385, 1170], pivot: [470, 695], cap: 54,
      under: { p: [[410, 670], [388, 700], [384, 780], [386, 892], [470, 892], [492, 850], [530, 728], [545, 690], [530, 640]], edges: [[[400, 676], [387, 700], [384, 780], [386, 892]]] } },
    legFar: { p: [[556, 712], [570, 680], [628, 664], [642, 700], [652, 745], [657, 765], [656, 800], [653, 814], [660, 900], [690, 1000], [780, 1200], [780, 1320], [528, 1320], [522, 1080], [536, 900], [534, 790], [530, 736]], hip: [614, 694, 50, 48], K: [598, 903], A: [606, 1100], pivot: [614, 685], cap: 47,
      under: { p: [[600, 660], [655, 660], [666, 690], [661, 740], [653, 802], [600, 802]], edges: [[[655, 655], [666, 690], [661, 740], [653, 802]]] } },
    gear: [
      { sheet: "SPELLCASTER_STAFF_10-20-30-40-50.png", name: "staff", q: 0.5, items: [   // [grip, two points along the shaft, crystal, loose pieces]
        [10, [161, 521], [290, 280], [120, 598], [337, 195]], [20, [570, 512], [655, 340], [519, 615], [732, 180]], [30, [988, 505], [1068, 345], [940, 600], [1135, 205]], [40, [1407, 512], [1476, 372], [1358, 612], [1568, 185]], [50, [1846, 510], [1917, 356], [1803, 605], [2020, 155], [[1912, 200]]]] },
      { sheet: "SPELLCASTER_SHIELD_10-20-30-40-50.png", name: "shield", q: 0.5, items: [   // [centre, , , , a point on the art when the centre is open]
        [10, [219, 350]], [20, [621, 342]], [30, [1053, 344], , , , [[1090, 320]]], [40, [1490, 328], , , , [[1528, 300]]], [50, [1940, 323], , , , [[1990, 260]]]] },
      // weapon costume (Frost Crystal Staff): the staff, and its loose shards on their own so they can float (points = shard centres)
      { sheet: "COSTUME_WEAPON_Crystal-Ice-Staff.png", name: "icestaff", q: 0.5, R: 1400, items: [[0, [278, 1080], [836, 126], [110, 1368], [665, 400]]] },
      { sheet: "COSTUME_WEAPON_Crystal-Ice-Staff.png", name: "iceshards", q: 0.5, R: 1400, shards: 1, items: [[0, [278, 1080], [836, 126], [110, 1368], , [[710, 233], [821, 270], [526, 292], [837, 348], [503, 399], [867, 475], [446, 533], [778, 540], [656, 646]]]] },
    ],
  },
  supporter: {
    body: "SUPPORTER_V2_BODY.png",
    suit: [340, 440], pants: [560, 740],
    torso: [[430, 100], [620, 100], [608, 200], [610, 228], [630, 237], [641, 262], [638, 280], [641, 296], [650, 308], [654, 330], [652, 350], [646, 384], [634, 415], [628, 450], [627, 470], [641, 482], [649, 512], [663, 508], [682, 516], [692, 550], [699, 590], [690, 610], [681, 620], [699, 668], [684, 690], [694, 720], [662, 768], [606, 828], [599, 820], [591, 704], [568, 709], [563, 699], [544, 695], [542, 708], [527, 704], [513, 820], [506, 828], [391, 746], [397, 714], [381, 720], [378, 781], [342, 754], [341, 742], [356, 706], [339, 686], [348, 670], [380, 634], [371, 622], [376, 604], [410, 560], [440, 522], [435, 512], [446, 480], [458, 476], [456, 468], [445, 455], [449, 440], [436, 420], [420, 400], [440, 392], [452, 366], [453, 335], [458, 318], [456, 294], [441, 268], [410, 250], [430, 236], [442, 226], [442, 190]],
    shoulders: [[[440, 240], [396, 262], [390, 330], [398, 372], [424, 400], [480, 420], [480, 260]]],
    armNear: { S: [412, 322], E: [326, 476], W: [213, 662], cap: 45, p: [[300, 235], [404, 240], [412, 250], [441, 268], [457, 292], [459, 318], [453, 332], [454, 364], [441, 388], [420, 404], [400, 420], [376, 490], [356, 530], [262, 680], [250, 676], [178, 636], [150, 610], [230, 440], [288, 400], [288, 330]] },
    armFar: { S: [648, 300], E: [724, 434], W: [834, 566], cap: 42, pad: [641, 298, 54, [674, 275]], p: [[622, 226], [690, 226], [730, 290], [728, 340], [770, 380], [840, 470], [880, 520], [872, 548], [866, 545], [804, 584], [780, 580], [692, 490], [672, 450], [638, 402], [638, 392], [648, 388], [653, 345], [642, 310], [636, 290], [640, 262]] },
    legNear: { p: [[374, 786], [378, 724], [393, 716], [391, 748], [506, 831], [530, 831], [518, 900], [512, 1100], [528, 1300], [540, 1400], [280, 1400], [280, 1100], [340, 900]], hip: [470, 708, 80, 56], K: [414, 945], A: [385, 1170], pivot: [470, 695], cap: 54,
      under: { p: [[410, 670], [388, 700], [380, 740], [380, 840], [480, 850], [500, 815], [530, 728], [545, 690], [530, 640]], edges: [[[400, 676], [386, 702], [380, 740], [379, 790]], [[546, 694], [530, 728], [494, 832]]] } },
    legFar: { p: [[530, 712], [592, 708], [601, 824], [608, 832], [665, 768], [672, 800], [690, 1000], [780, 1200], [780, 1320], [528, 1320], [522, 1080], [536, 900], [534, 790]], hip: [614, 694, 50, 48], K: [598, 903], A: [606, 1100], pivot: [614, 685], cap: 47,
      under: { p: [[545, 690], [600, 660], [655, 660], [666, 690], [662, 780], [600, 840], [560, 760], [534, 720]], edges: [[[655, 655], [666, 690], [661, 775]]] } },
    gear: [
      { sheet: "SUPPORTER_SCEPTER_10-20-30-40-50.png", name: "scepter", q: 0.5, items: [   // as the staff
        [10, [161, 490], [240, 305], [117, 595], [280, 222]], [20, [557, 490], [632, 318], [515, 588], [677, 222]], [30, [962, 490], [1030, 335], [914, 598], [1073, 225]], [40, [1382, 480], [1443, 345], [1328, 600], [1507, 222]], [50, [1833, 480], [1890, 350], [1780, 600], [1953, 205]]] },
      { sheet: "SUPPORTER_SHIELD_10-20-30-40-50.png", name: "shield", q: 0.5, items: [
        [10, [175, 378]], [20, [546, 375]], [30, [958, 361]], [40, [1400, 369]], [50, [1904, 353]]] },
    ],
  },
};

async function slice([jobs, urls]) {
  const Q = 0.5, OL = "#2e2523", out = {}, meta = {};
  const load = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
  const clean = im => { const [c, g] = mk(im.width, im.height); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 3; i < a.length; i += 4) if (a[i] < 24) a[i] = 0; g.putImageData(d, 0, 0); return c; };
  const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const cut = (im, p, feather = 0) => { const [c, g] = mk(im.width, im.height); if (feather) g.filter = `blur(${feather}px)`; poly(g, p); g.fill(); g.filter = "none"; g.globalCompositeOperation = "source-in"; g.drawImage(im, 0, 0); return c; };
  // the connected piece around a point, without the specks and faint fringe of the sheet
  const piece = (im, [sx, sy]) => {
    const W = im.width, H = im.height, d = im.getContext("2d").getImageData(0, 0, W, H), a = d.data, seen = new Uint8Array(W * H), st = [sy * W + sx];
    if (a[st[0] * 4 + 3] < 140) throw Error("no art at " + sx + "," + sy);
    seen[st[0]] = 1;
    while (st.length) { const i = st.pop(), x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !seen[j] && a[j * 4 + 3] >= 140) { seen[j] = 1; st.push(j); } }
    // keep the soft edge: faint pixels touching the piece, in the colour of the piece
    const [c, g] = mk(W, H), o = g.createImageData(W, H), b = o.data;
    for (let i = 0; i < seen.length; i++) {
      if (seen[i]) { b.set(a.subarray(i * 4, i * 4 + 4), i * 4); continue; }
      if (!a[i * 4 + 3]) continue;
      for (const j of [i - 1, i + 1, i - W, i + W]) if (seen[j]) { b.set([a[j * 4], a[j * 4 + 1], a[j * 4 + 2], a[i * 4 + 3]], i * 4); break; }
    }
    g.putImageData(o, 0, 0); return c;
  };
  // takes the painted bow string away: thin runs of pixels along the line from a to b
  const unstring = (c, a, b) => {
    const g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height), on = (x, y) => d.data[(y * c.width + x) * 4 + 3] > 0;
    for (let y = a[1] - 30; y <= b[1] + 30; y++) {
      const cx = Math.round(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      for (let x = cx - 8; x <= cx + 8; x++) {
        if (!on(x, y)) continue;
        let e = x, s = x; while (on(e + 1, y)) e++; while (on(s - 1, y)) s--;
        if (e - s < 9) for (let i = s; i <= e; i++) d.data[(y * c.width + i) * 4 + 3] = 0;
        x = e;
      }
    }
    g.putImageData(d, 0, 0);
  };
  for (const job in jobs) {
    const J = jobs[job], T = meta[job] = {}, files = out[job] = {};
    const body = clean(await load(urls[J.body]));
    const avg = ([x, y], r = 7) => { const d = body.getContext("2d").getImageData(x - r, y - r, r * 2, r * 2).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += d[i + k]; return `rgb(${s.map(v => Math.round(v / (d.length / 4)))})`; };
    const SUIT = avg(J.suit), PANTS = avg(J.pants);
    const emit = (name, layer, { pivot, rot = 0, q = Q, pts = {}, cap, flip, R = 1000 }) => {
      const [c, g] = mk(R * 2 * q, R * 2 * q);
      g.scale(q, q); g.translate(R, R); if (flip) g.scale(-1, 1); g.rotate(rot); g.translate(-pivot[0], -pivot[1]); g.drawImage(layer, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
      for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) if (d[i] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x0 < 1 || y0 < 1 || x1 > c.width - 2 || y1 > c.height - 2) throw Error(name + " is cut off: raise R");
      x0 -= 2; y0 -= 2; x1 += 3; y1 += 3; const w = x1 - x0, h = y1 - y0, [o, og] = mk(w, h); og.drawImage(c, -x0, -y0);
      const at = ([x, y]) => { const dx = x - pivot[0], dy = y - pivot[1], cs = Math.cos(rot), sn = Math.sin(rot); return { x: +((((flip ? -1 : 1) * (dx * cs - dy * sn) + R) * q - x0) / w).toFixed(4), y: +(((dx * sn + dy * cs + R) * q - y0) / h).toFixed(4) }; };
      files[name] = o.toDataURL("image/webp", 0.92); T[name] = { px: +(w / q).toFixed(1), pivot: at(pivot) }; for (const k in pts) T[name][k] = at(pts[k]);
      if (cap) T[name].joint.r = +(cap * q / w).toFixed(3);          // radius of the elbow / knee cap
    };
    {   // torso with the shoulders painted in under the arms
      const [c, g] = mk(body.width, body.height); g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = OL; g.fillStyle = SUIT;
      for (const s of J.shoulders) { poly(g, s); g.fill(); g.stroke(); }
      g.drawImage(cut(body, J.torso, 2), 0, 0); emit("body", c, { pivot: [535, 690] });
    }
    for (const [name, A, back] of [["arm_near", J.armNear], ["arm_far", J.armFar, 1]]) {   // turned so the bone points straight down
      const [c, g] = mk(body.width, body.height);
      if (back) {   // round shoulder behind the far arm: it fills the gap to the torso when the arm swings (pad = [x, y, r, where to pick its colour])
        const [x, y, r, at] = A.pad || [...A.S, 44];
        g.fillStyle = at ? avg(at, 4) : SUIT; g.strokeStyle = OL; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
      }
      g.drawImage(cut(body, A.p), 0, 0);
      emit(name, c, { pivot: A.S, rot: Math.atan2(A.W[0] - A.S[0], A.W[1] - A.S[1]), pts: { joint: A.E, tip: A.W }, cap: A.cap });
    }
    for (const [name, L] of [["leg_near", J.legNear], ["leg_far", J.legFar]]) {
      const [c, g] = mk(body.width, body.height); g.fillStyle = PANTS; g.beginPath(); g.ellipse(...L.hip, 0, 0, 7); g.fill();
      if (L.under) {
        poly(g, L.under.p); g.fill(); g.strokeStyle = OL; g.lineWidth = 5; g.lineJoin = g.lineCap = "round";
        for (const e of L.under.edges) { g.beginPath(); e.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      }
      g.drawImage(cut(body, L.p, 1), 0, 0); emit(name, c, { pivot: L.pivot, pts: { joint: L.K, tip: L.A }, cap: L.cap });
    }
    for (const G of J.gear) {
      const sheet = clean(await load(urls[G.sheet]));
      for (const [lv, at, tip, end, head, more] of G.items) {
        const c = piece(sheet, G.shards || (more && !tip) ? more[0] : at);
        if (more && tip) for (const m of more) c.getContext("2d").drawImage(piece(sheet, m), 0, 0);
        if (G.string) unstring(c, tip, end);
        emit(G.name + "_" + lv, c, { pivot: at, rot: tip ? -Math.atan2(tip[0] - end[0], end[1] - tip[1]) : 0, q: G.q, R: G.R, flip: G.flip, pts: G.string ? { top: tip, bottom: end } : G.shards ? Object.fromEntries(more.map((m, i) => ["s" + i, m])) : head ? { head } : {} });
      }
    }
  }
  return { out, meta };
}

const urls = {}; for (const j in JOBS) for (const f of [JOBS[j].body, ...JOBS[j].gear.map(g => g.sheet)]) urls[f] = fileUrl(path.join(__dirname, f));
run(slice, [JOBS, urls]).then(({ out, meta }) => {
  console.log("  const V2_SUITS = {");
  for (const j in out) {
    const dir = path.join(__dirname, "parts", j + "_v2"); fs.mkdirSync(dir, { recursive: true });
    for (const n in out[j]) fs.writeFileSync(path.join(dir, n + ".webp"), Buffer.from(out[j][n].split(",")[1], "base64"));
    console.log(`    ${j}: {`); for (const n in meta[j]) console.log(`      ${n}: ${JSON.stringify(meta[j][n])},`); console.log("    },");
  }
  console.log("  };");
}).catch(e => { console.error(e); process.exit(1); });
