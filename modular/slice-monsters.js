// Cuts the painted monsters into parts that move: node modular/slice-monsters.js [id ...]   (needs Node 22+ and Google Chrome, no npm packages)
// Reads  modular/monsters/*.png   Writes modular/monsters/parts/<id>.webp (all parts of one monster in one sheet) and images/monsters/<id>.png (wiki, Idle settings),
// and prints the MON_ART table used by MONRIG in index.html.
const fs = require("fs"), path = require("path"), { run, fileUrl } = require("./chrome-run.js");
const SRC = path.join(__dirname, "monsters"), OUT = path.join(SRC, "parts"), PIC = path.join(__dirname, "../images/monsters");
/* All numbers are source pixels. foot: the point that stands on the tile. q: sheet px per source px.
   parts are cut front to back; each one leaves the picture and what stays ("body") is patched, so the next part is cut from the patched picture.
   part: [name, shapes, pivot, fill, grow, fillOnly]
     shapes  polygon [[x, y], ...] or ellipse [cx, cy, rx, ry]
     fill    how many px the hole in the rest is patched from its edge (0 = the hole stays open)
     grow    how many px the part itself continues under its neighbours
     fillOnly shapes the patch is limited to
   lids: closed eyes [cx, cy, rx, ry] with the colour taken at skin; lash: colour of the closing line.
   eye: eyelids of a big eye {box: [x, y, w, h], tex: [x, y, w, h] stone they are made of}; the body lies over their edge. */
const mv = (s, dx, dy) => s.map(p => Array.isArray(p) ? [p[0] + dx, p[1] + dy] : p);
const el = (s, dx, dy) => [s[0] + dx, s[1] + dy, s[2], s[3]];

const jelly = (file, foot, dx, dy) => ({ file, foot, lash: "#2c1838", skin: [225 + dx, 110 + dy], lids: [el([189, 158.5, 16, 17], dx, dy), el([265.6, 150.6, 13, 16.5], dx, dy)], parts: [
  ["bell", [mv([[-40, -40], [400, -40], [400, 190], [330, 205], [318, 226], [300, 232], [280, 226], [266, 214], [240, 226], [200, 233], [160, 227], [133, 213], [115, 232], [90, 239], [60, 234], [38, 215], [28, 190], [-40, 190]], dx, dy)], [180 + dx, 225 + dy], 0, 0],
  ["t3", [mv([[178, 225], [215, 225], [212, 260], [205, 282], [218, 310], [230, 345], [222, 375], [200, 400], [178, 398], [178, 380], [198, 366], [196, 345], [180, 310], [175, 275]], dx, dy)], [196 + dx, 228 + dy], 8, 18],
  ["t2", [mv([[130, 215], [166, 222], [160, 250], [146, 285], [150, 310], [168, 335], [168, 362], [148, 386], [126, 386], [126, 368], [142, 355], [140, 340], [120, 312], [113, 285], [118, 255]], dx, dy)], [146 + dx, 222 + dy], 8, 18],
  ["t1", [mv([[76, 228], [120, 228], [122, 250], [100, 275], [90, 300], [92, 325], [120, 338], [122, 360], [95, 362], [70, 342], [56, 305], [60, 270]], dx, dy)], [98 + dx, 230 + dy], 6, 18],
  ["t5", [mv([[256, 216], [290, 222], [302, 255], [314, 295], [310, 325], [294, 352], [266, 366], [260, 352], [280, 335], [286, 305], [278, 275], [260, 250]], dx, dy)], [272 + dx, 222 + dy], 6, 18],
  ["t4", [mv([[214, 228], [246, 224], [250, 250], [264, 285], [270, 315], [258, 347], [234, 355], [232, 340], [246, 322], [242, 300], [226, 275]], dx, dy)], [230 + dx, 230 + dy], 0, 18]] });

const crawler = (file, foot, head, tusk, legs, lids, skin) => ({ file, foot, skin, lids, lash: "#10141c", parts: [
  ["head", [head, tusk], [head[0] - head[2] * .7, head[1]], 26, 0],
  ["l2", [legs[1][0]], legs[1][1], 22, 0], ["l1", [legs[0][0]], legs[0][1], 22, 0], ["l3", [legs[2][0]], legs[2][1], legs[2][2] ? 0 : 20, legs[2][2] || 0]] });
const crLegs = (dx, dy) => [
  [mv([[50, 384], [45, 360], [48, 330], [56, 305], [70, 290], [95, 288], [114, 299], [117, 322], [106, 338], [95, 355], [90, 380], [70, 386]], dx, dy), [88 + dx, 312 + dy]],
  [mv([[169, 385], [170, 345], [176, 322], [193, 309], [215, 313], [228, 328], [227, 345], [219, 360], [215, 394], [200, 402], [178, 401]], dx, dy), [200 + dx, 334 + dy]],
  [mv([[273, 347], [322, 336], [322, 380], [300, 386], [282, 382], [278, 365]], dx, dy), [297 + dx, 345 + dy], 16]];
const crTusk = [[384, 292], [402, 287], [438, 300], [438, 372], [380, 374], [380, 356], [400, 345], [400, 318], [384, 308]];

// the hole in the shell is cut 3 px wider than the white, so no white is left on the shell
const wider = e => { if (!Array.isArray(e[0])) return [e[0], e[1], e[2] + 3, e[3] + 3]; const cx = e.reduce((a, p) => a + p[0], 0) / e.length, cy = e.reduce((a, p) => a + p[1], 0) / e.length; return e.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy); return [x + (x - cx) / d * 3.5, y + (y - cy) / d * 3.5]; }); };
const eyeball = (file, foot, eye, iris, stones, drips, tex, floating) => { const xs = eye.length === 4 && !Array.isArray(eye[0]) ? [eye[0] - eye[2], eye[0] + eye[2]] : [Math.min(...eye.map(p => p[0])), Math.max(...eye.map(p => p[0]))],
  ys = eye.length === 4 && !Array.isArray(eye[0]) ? [eye[1] - eye[3], eye[1] + eye[3]] : [Math.min(...eye.map(p => p[1])), Math.max(...eye.map(p => p[1]))];
  return { file, foot, eye: { box: [xs[0], ys[0], xs[1] - xs[0], ys[1] - ys[0]], tex }, parts: [
    ...stones.map((s, i) => ["s" + i, [s], [s.reduce((a, p) => a + p[0], 0) / s.length, s.reduce((a, p) => a + p[1], 0) / s.length], floating ? 0 : 12, 0]),
    ["iris", [iris], [iris[0], iris[1]], 70, 0], ["ball", [floating ? eye : wider(eye)], [iris[0], iris[1]], 0, 6],
    ...drips.map((s, i) => ["d" + i, [s], [(s[0][0] + s[1][0]) / 2, s[0][1]], 0, 16])] }; };

const MONS = {
  lumite: jelly("Gadolinium_Field_01_Lumite", [180, 392], 0, 0),
  nebulite: jelly("Gadolinium_Field_02_Nebulite", [197, 391], 17.5, -1),
  glacilite: { file: "Gadolinium_Field_03_Glacilite", foot: [172, 408], lash: "#12283e", skin: [205, 110], lids: [[165.5, 155, 16, 17], [247.5, 151.5, 14.5, 16.5]], parts: [
    ["bell", [[[-20, -20], [385, -20], [385, 190], [324, 195], [318, 218], [298, 231], [275, 226], [256, 212], [230, 227], [190, 234], [145, 228], [115, 213], [95, 232], [65, 236], [33, 223], [22, 195], [-20, 190]]], [172, 225], 0, 0],
    ["t3", [[[165, 224], [204, 224], [198, 262], [194, 285], [210, 320], [221, 355], [210, 394], [185, 414], [163, 406], [165, 388], [184, 370], [180, 345], [163, 310], [158, 275]]], [184, 228], 8, 18],
    ["t2", [[[108, 212], [156, 222], [150, 255], [134, 280], [134, 305], [152, 335], [156, 365], [142, 394], [115, 401], [101, 390], [104, 372], [122, 360], [118, 340], [100, 310], [95, 280], [100, 250]]], [132, 224], 8, 18],
    ["t1", [[[62, 226], [108, 222], [104, 250], [82, 272], [73, 300], [78, 328], [97, 340], [94, 358], [75, 362], [48, 344], [34, 308], [38, 270]]], [86, 230], 6, 18],
    ["t5", [[[238, 214], [275, 218], [294, 255], [310, 285], [316, 310], [310, 342], [290, 366], [266, 369], [261, 352], [280, 335], [281, 310], [266, 285], [250, 255]]], [257, 218], 6, 18],
    ["t4", [[[202, 225], [238, 218], [242, 255], [260, 285], [266, 320], [256, 354], [234, 370], [218, 360], [222, 345], [236, 330], [232, 305], [212, 275], [200, 255]]], [220, 228], 0, 18]] },
  crawlix: crawler("Gadolinium_Field_01_Crawlix", [225, 394], [353, 270, 71, 75], crTusk, crLegs(0, 0), [[354.6, 240, 20, 21], [394.5, 258, 17, 19], [359.5, 286, 20, 20]], [325, 300]),
  shardback: crawler("Gadolinium_Field_02_Shardback", [248, 394], [382, 269, 72, 75], mv(crTusk, 32, -1), crLegs(21, 1), [[383, 240, 21, 21], [425.5, 256, 17, 20], [391, 285, 21, 21]], [350, 250]),
  rimeback: crawler("Gadolinium_Field_03_Rimeback", [235, 384], [380, 260, 75, 79], [[414, 284], [430, 277], [476, 290], [476, 374], [410, 374], [410, 354], [434, 345], [436, 318], [412, 304]], [
    [[[54, 367], [52, 345], [60, 318], [72, 293], [90, 282], [115, 282], [134, 297], [136, 315], [122, 332], [114, 358], [101, 376], [78, 378], [60, 375]], [98, 306]],
    [[[185, 380], [185, 350], [192, 318], [205, 301], [226, 297], [250, 304], [259, 322], [256, 338], [246, 352], [240, 382], [226, 392], [198, 391]], [222, 322]],
    [[[292, 338], [345, 326], [354, 333], [354, 366], [330, 373], [310, 366], [300, 350]], [325, 338], 16]], [[380, 222, 24, 24], [424, 244, 19, 20], [386, 272, 21, 21]], [340, 250]),
  faultcrawler: crawler("Path_to_the_Geosyncline_Faultcrawler", [235, 356], [395, 218, 72, 72], [[426, 258], [446, 236], [502, 288], [498, 312], [468, 314]], [
    [[[36, 337], [36, 315], [44, 290], [55, 263], [76, 249], [100, 249], [124, 265], [127, 283], [114, 298], [102, 312], [94, 336], [75, 348], [48, 347]], [88, 274]],
    [[[184, 352], [182, 318], [186, 292], [199, 276], [220, 272], [243, 280], [253, 298], [250, 316], [244, 347], [235, 362], [212, 367], [190, 362]], [217, 298]],
    [[[305, 285], [317, 266], [340, 260], [359, 266], [370, 284], [380, 318], [380, 340], [362, 349], [341, 346], [326, 328], [318, 310], [307, 298]], [338, 285]]], [[422.5, 186, 22, 22], [425.7, 229, 22, 22]], [375, 255]),
  magmaback: crawler("Road_to_the_Ruins_Magmaback", [245, 414], [427, 267, 78, 84], [[413, 310], [423, 292], [440, 291], [462, 300], [466, 285], [478, 270], [500, 274], [542, 310], [542, 354], [515, 354], [498, 338], [498, 376], [470, 376], [430, 348]], [
    [[[82, 394], [86, 365], [94, 336], [107, 318], [132, 313], [160, 320], [170, 340], [164, 358], [152, 378], [145, 402], [120, 409], [90, 405]], [128, 340]],
    [[[210, 412], [212, 375], [214, 345], [229, 332], [255, 330], [282, 336], [291, 355], [289, 380], [283, 412], [267, 426], [235, 427], [214, 422]], [250, 355]],
    [[[319, 352], [327, 336], [348, 326], [372, 324], [388, 334], [398, 358], [411, 388], [408, 404], [380, 409], [350, 408], [338, 390], [331, 370]], [360, 350]]], [[437.5, 246.6, 25, 25]], [400, 230]),
  oculoth: eyeball("Gadolinium_Field_01_Oculoth", [200, 382], [[135, 183], [135, 169], [146, 146], [167, 132], [200, 122], [239, 117], [278, 119], [300, 131], [310, 153], [314, 183], [307, 217], [289, 244], [261, 260], [231, 264], [194, 256], [164, 236], [146, 211]], [253.5, 185, 50, 56],
    [[[86, 82], [118, 35], [164, 62], [157, 84], [120, 100]], [[323, 162], [342, 117], [383, 157], [349, 201], [326, 178]], [[16, 231], [57, 185], [95, 226], [60, 271]], [[291, 256], [331, 236], [343, 284], [297, 297]]],
    [[[128, 306], [173, 311], [152, 364], [142, 364]], [[179, 313], [229, 315], [205, 387], [194, 387]], [[230, 314], [272, 305], [252, 360], [240, 360]]], [165, 62, 90, 45]),
  cryoculus: eyeball("Gadolinium_Field_02_Cryoculus", [175, 357], [179, 182.5, 86, 65], [204.7, 177, 45.5, 47.5],
    [[[1, 198], [47, 151], [89, 196], [48, 241]], [[266, 180], [295, 136], [336, 180], [296, 223]]],
    [[[103, 277], [150, 284], [136, 334], [124, 334]], [[149, 285], [200, 287], [180, 362], [166, 362]], [[199, 287], [242, 276], [219, 328], [206, 328]]], [125, 60, 80, 30]),
  magnoculus: eyeball("Gadolinium_Field_03_Magnoculus", [208, 371], [215, 186.5, 86, 64], [240, 181.6, 48, 49.5],
    [[[30, 204], [79, 155], [123, 199], [80, 247]], [[305, 186], [334, 141], [377, 186], [336, 230]]],
    [[[133, 286], [182, 294], [166, 348], [155, 348]], [[181, 294], [236, 297], [214, 376], [201, 376]], [[234, 297], [277, 285], [253, 339], [241, 339]]], [160, 60, 70, 32]),
  gadolith: { ...eyeball("Gadolinium_Field_03_Boss-Gadolith", [350, 818], [[315, 406], [345, 370], [395, 339], [435, 358], [453, 388], [450, 420], [425, 453], [398, 469], [350, 440]], [403, 401, 17, 54],
    [[[318, 174], [354, 17], [395, 174], [357, 222]], [[260, 202], [298, 78], [333, 190], [308, 227]], [[377, 190], [412, 78], [449, 197], [400, 227]],
      [[89, 359], [167, 242], [184, 365], [135, 468]], [[507, 359], [541, 242], [611, 359], [553, 469]], [[87, 505], [118, 449], [151, 499], [118, 558]], [[542, 488], [578, 441], [610, 490], [578, 556]]],
    [[[246, 598], [309, 634], [289, 760]], [[307, 634], [346, 659], [380, 637], [349, 828]], [[377, 637], [436, 598], [399, 760]]], [300, 510, 90, 60], true), q: .75 },
  tidewraith: { file: "Path_to_the_Geosyncline_Tidewraith", foot: [215, 380], skin: [245, 75], lids: [[222, 107, 17, 18], [268, 105, 16, 17]], parts: [["o1", [[80, 172, 33, 33]], [80, 172], 0, 0], ["o2", [[344.5, 170, 30, 30]], [344.5, 170], 0, 0]] },
  cinderling: { file: "Road_to_the_Ruins_Cinderling", foot: [148, 368], skin: [180, 225], lash: "#3a1006", lids: [[145.7, 238, 17, 18], [220, 237, 14, 18]], parts: [] },
  stratagolem: { file: "Path_to_the_Geosyncline_Strata-Golem", foot: [240, 418], parts: [
    ["head", [[[173, 107], [178, 38], [193, 10], [287, 6], [321, 26], [329, 108], [205, 113]]], [252, 110], 16, 0, [[[170, 102], [335, 102], [335, 120], [170, 120]]]],
    ["a1", [[[26, 335], [34, 265], [60, 172], [85, 163], [115, 167], [140, 167], [165, 163], [178, 180], [181, 286], [178, 352], [80, 365]]], [128, 178], 0, 20],
    ["a2", [[[369, 177], [395, 156], [432, 170], [456, 280], [457, 344], [372, 357], [350, 338], [358, 280]]], [398, 182], 0, 20],
    ["l1", [[[140, 306], [250, 303], [249, 419], [172, 428], [128, 402]]], [195, 312], 0, 20], ["l2", [[[250, 304], [354, 298], [362, 405], [286, 418], [249, 398]]], [305, 308], 0, 20]] },
  ashsentinel: { file: "Road_to_the_Ruins_Ashen-Sentinel", foot: [185, 462], parts: [
    ["head", [[[126, 183], [126, 115], [143, 87], [192, 85], [232, 111], [233, 183], [179, 187]]], [180, 182], 14, 0, [[[120, 172], [240, 172], [240, 190], [120, 190]]]],
    ["a1", [[[31, 248], [41, 185], [64, 167], [99, 178], [136, 211], [133, 248], [122, 268], [121, 352], [74, 357], [40, 346], [40, 259]]], [95, 205], 24, 0],
    ["a2", [[[304, 73], [337, 73], [341, 224], [347, 230], [347, 318], [342, 446], [309, 446], [309, 320], [291, 320], [272, 307], [272, 243], [259, 224], [236, 167], [272, 159], [306, 190]]], [262, 195], 0, 16],
    ["halo", [[[55, 4], [270, 4], [270, 128], [233, 168], [128, 171], [99, 166], [55, 128]]], [165, 172], 0, 14],
    ["l1", [[[100, 338], [187, 344], [186, 460], [133, 472], [98, 454]]], [145, 346], 0, 18], ["l2", [[[187, 344], [262, 337], [261, 454], [208, 462], [186, 451]]], [222, 344], 0, 18]] },
  scoriahound: { file: "Ashfall_Ruins_Scoria-Hound", foot: [290, 524], skin: [450, 330], lash: "#120c0c", lids: [[490, 312, 20, 20]], parts: [
    ["head", [[[380, 275], [407, 161], [415, 163], [456, 214], [500, 146], [549, 223], [551, 248], [593, 297], [589, 347], [576, 392], [512, 407], [487, 394], [438, 365], [390, 337], [398, 289]]], [425, 315], 36, 0, [[[370, 262], [600, 262], [600, 410], [370, 410]]]],
    ["l4", [[[285, 430], [326, 396], [359, 416], [375, 471], [395, 479], [398, 523], [335, 539], [294, 527], [289, 487]]], [328, 425], 26, 0],
    ["l1", [[[101, 405], [140, 398], [188, 434], [180, 467], [185, 479], [185, 513], [120, 519], [81, 508], [82, 487], [95, 463], [97, 421]]], [140, 418], 26, 0],
    ["l2", [[[221, 413], [289, 424], [290, 476], [233, 476], [225, 450]]], [255, 425], 0, 18], ["l3", [[[388, 432], [471, 403], [483, 446], [506, 463], [509, 496], [463, 508], [419, 499], [399, 459]]], [430, 425], 0, 18],
    ["tail", [[[82, 50], [145, 31], [182, 99], [163, 155], [118, 180], [112, 215], [122, 240], [150, 262], [128, 292], [116, 322], [97, 320], [56, 275], [43, 215], [56, 165], [89, 136]]], [122, 292], 0, 20]] },
  cinderbow: { file: "Ashfall_Ruins_Scoria-Cinderbow-Revenant", foot: [280, 550], parts: [
    ["arrow", [[[322, 245], [552, 267], [572, 250], [642, 282], [576, 305], [554, 283], [322, 259]]], [322, 251], 12, 0, [[[505, 235], [552, 235], [552, 325], [505, 325]], [[322, 235], [385, 240], [385, 275], [322, 270]]]],
    ["l2", [[[322, 386], [348, 368], [396, 418], [399, 450], [388, 508], [415, 531], [415, 556], [378, 558], [339, 544], [343, 518], [362, 455], [356, 436]]], [338, 388], 14, 0],
    ["l1", [[[240, 402], [272, 385], [274, 432], [254, 476], [214, 518], [212, 558], [146, 558], [148, 530], [172, 512], [216, 455]]], [260, 398], 14, 0],
    ["cape", [[[55, 505], [55, 330], [110, 316], [170, 298], [213, 288], [238, 262], [254, 300], [253, 360], [228, 398], [222, 430], [345, 430], [350, 505]]], [225, 300], 14, 12]] },
  pyromagus: { file: "Ashfall_Ruins_Scoria-Pyroclast-Magus", foot: [185, 582], skin: [209, 150], lids: [[192, 174, 11, 11], [226, 174, 11, 11]], parts: [
    ["staff", [[[255, 30], [370, 30], [372, 113], [326, 146], [324, 182], [313, 243], [309, 291], [303, 348], [294, 394], [278, 388], [277, 291], [277, 267], [291, 182], [289, 146], [255, 105]]], [293, 340], 16, 0],
    ["head", [[[166, 18], [190, 30], [245, 97], [271, 182], [258, 203], [243, 207], [209, 219], [170, 213], [120, 203], [91, 182], [103, 138]]], [195, 205], 18, 0]] },
  magmagk: { file: "Ashfall_Ruins_Scoria-Boss-Magma-Gatekeeper", foot: [400, 800], q: .75, parts: [
    ["gate", [[[18, 610], [20, 274], [50, 266], [133, 252], [279, 332], [279, 387], [260, 398], [260, 704], [227, 701], [133, 677]]], [210, 300], 40, 0],
    ["head", [[[216, 38], [263, 8], [352, 77], [464, 77], [489, 8], [523, 38], [476, 121], [487, 210], [437, 224], [354, 214], [288, 174], [289, 130], [315, 132]]], [395, 215], 24, 0, [[[285, 192], [495, 192], [495, 230], [285, 230]]]],
    ["a2", [[[547, 306], [636, 304], [657, 332], [657, 357], [686, 346], [723, 374], [752, 503], [723, 572], [636, 602], [571, 550], [573, 487], [556, 426], [547, 382]]], [598, 322], 0, 24],
    ["l1", [[[215, 505], [262, 492], [398, 503], [395, 610], [380, 619], [378, 719], [402, 793], [265, 818], [175, 782], [181, 736], [197, 690], [215, 690]]], [330, 512], 0, 24],
    ["l2", [[[413, 597], [420, 550], [443, 572], [487, 500], [542, 476], [566, 542], [572, 597], [585, 686], [639, 758], [514, 786], [397, 749], [414, 691]]], [500, 525], 0, 24]] }
};

async function slice(list) {
  const PAD = 6, one = async ([id, M]) => {
    const Q = M.q || .6, im = new Image(); im.src = M.url; await im.decode();
    const W = im.width, H = im.height, n = W * H;
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
    const trace = (g, s) => { g.beginPath(); if (Array.isArray(s[0])) { s.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); } else g.ellipse(s[0], s[1], s[2], s[3], 0, 0, 7); };
    const mask = shapes => { const [, g] = mk(W, H); g.fillStyle = "#000"; for (const s of shapes) { trace(g, s); g.fill(); } const d = g.getImageData(0, 0, W, H).data, m = new Uint8Array(n); for (let p = 0; p < n; p++) m[p] = d[p * 4 + 3] > 127 ? 1 : 0; return m; };
    const [, sg] = mk(W, H); sg.drawImage(im, 0, 0);
    const body = sg.getImageData(0, 0, W, H).data, orig = new Uint8Array(n);
    for (let p = 0; p < n; p++) { const a = body[p * 4 + 3]; body[p * 4 + 3] = a < 40 ? 0 : a >= 245 ? 255 : a; }   // drop the faint leftovers of the old background
    { const lab = new Int32Array(n), size = [0], st = [];                                                          // and tiny loose islands
      for (let s = 0; s < n; s++) if (!lab[s] && body[s * 4 + 3]) { const L = size.length; let k = 0; st.push(s); lab[s] = L;
        while (st.length) { const p = st.pop(), x = p % W; k++; for (const q of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < n && !lab[q] && body[q * 4 + 3]) { lab[q] = L; st.push(q); } } size.push(k); }
      for (let p = 0; p < n; p++) if (size[lab[p]] < 300) body[p * 4 + 3] = 0; }
    for (let p = 0; p < n; p++) orig[p] = body[p * 4 + 3] > 200 ? 1 : 0;
    /* spread the colours of img into the pixels where to[p] is set, ring by ring; the outer er px of img next to the hole (outline of the part that left) are painted over */
    const spread = (img, to, dist, er) => {
      const done = new Uint8Array(n); for (let p = 0; p < n; p++) done[p] = img[p * 4 + 3] > 200 ? 1 : 0;
      const nb = p => { const x = p % W; return [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W, x ? p - W - 1 : -1, x < W - 1 ? p + W + 1 : -1, x ? p + W - 1 : -1, x < W - 1 ? p - W + 1 : -1].filter(q => q >= 0 && q < n); };
      let rim = []; for (let p = 0; p < n; p++) if (to[p] && !done[p]) rim.push(p);
      const extra = new Uint8Array(n); let fr = rim; for (let e = 0; e < er; e++) { const nx = []; for (const p of fr) for (const q of nb(p)) if (done[q]) { done[q] = 0; extra[q] = 1; nx.push(q); } fr = nx; }
      let todo = []; for (let p = 0; p < n; p++) if ((to[p] || extra[p]) && !done[p] && nb(p).some(q => done[q])) todo.push(p);
      for (let r = 0; r < dist + er && todo.length; r++) { const put = [];
        for (const p of todo) { let c = [0, 0, 0], k = 0; for (const q of nb(p)) if (done[q]) { for (let i = 0; i < 3; i++) c[i] += img[q * 4 + i]; k++; } put.push([p, c.map(v => v / k)]); }
        const nx = new Set(); for (const [p, c] of put) { for (let i = 0; i < 3; i++) img[p * 4 + i] = c[i]; img[p * 4 + 3] = 255; done[p] = 1; }
        for (const [p] of put) for (const q of nb(p)) if (!done[q] && (to[q] || extra[q])) nx.add(q); todo = [...nx]; }
    };
    /* loose crumbs go; in the body also the hairlines that are left of a part's outline (an opening of 2 px next to the holes) */
    const tidy = (img, open) => {
      if (open) { const near = new Uint8Array(n); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; if (orig[p] && !img[p * 4 + 3]) for (let j = -9; j <= 9; j += 3) for (let i = -9; i <= 9; i += 3) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H) for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) if (X + a < W && Y + b < H) near[(Y + b) * W + X + a] = 1; } }
        const R = 2, solid = new Uint8Array(n), keep = new Uint8Array(n); for (let y = R; y < H - R; y++) for (let x = R; x < W - R; x++) { let ok = 1; for (let j = -R; j <= R && ok; j++) for (let i = -R; i <= R; i++) if (!img[((y + j) * W + x + i) * 4 + 3]) { ok = 0; break; } solid[y * W + x] = ok; }
        for (let y = R; y < H - R; y++) for (let x = R; x < W - R; x++) if (solid[y * W + x]) for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) { const p = (y + j) * W + x + i; if (p >= 0 && p < n) keep[p] = 1; }
        for (let p = 0; p < n; p++) if (near[p] && !keep[p]) img[p * 4 + 3] = 0; }
      const lab = new Int32Array(n), size = [0], st = [];
      for (let s = 0; s < n; s++) if (!lab[s] && img[s * 4 + 3]) { const L = size.length; let k = 0; st.push(s); lab[s] = L; while (st.length) { const p = st.pop(), x = p % W; k++; for (const q of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < n && !lab[q] && img[q * 4 + 3]) { lab[q] = L; st.push(q); } } size.push(k); }
      const top = Math.max(...size); for (let p = 0; p < n; p++) if (lab[p] && size[lab[p]] < Math.min(600, top * .5)) img[p * 4 + 3] = 0; };
    const cells = [], add = (name, img, piv) => { const b = [W, H, 0, 0]; for (let p = 0; p < n; p++) if (img[p * 4 + 3] > 20) { const x = p % W, y = (p - x) / W; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }
      if (b[2] < b[0]) return; const [c, g] = mk(W, H); g.putImageData(new ImageData(img, W, H), 0, 0); cells.push({ name, c, b, piv }); };
    const pic = (() => { const b = [W, H, 0, 0]; for (let p = 0; p < n; p++) if (body[p * 4 + 3] > 40) { const x = p % W, y = (p - x) / W; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x + 1); b[3] = Math.max(b[3], y + 1); }
      const [a, ag] = mk(W, H); ag.putImageData(new ImageData(new Uint8ClampedArray(body), W, H), 0, 0); const w = b[2] - b[0], h = b[3] - b[1], k = Math.min(1, 240 / Math.max(w, h)), [c, g] = mk(Math.round(w * k), Math.round(h * k)); g.drawImage(a, b[0], b[1], w, h, 0, 0, c.width, c.height);
      M.top = b[1]; return c.toDataURL("image/png"); })();
    const px = ([x, y]) => { const c = [0, 0, 0]; let k = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const p = ((y + j | 0) * W + (x + i | 0)) * 4; for (let q = 0; q < 3; q++) c[q] += body[p + q]; k++; } return c.map(v => v / k); };
    // closed eyes
    if (M.lids) { const [c, g] = mk(W, H), s = px(M.skin), rgb = k => `rgb(${s.map(v => Math.round(Math.min(255, v * k))).join()})`;
      for (const [x, y, rx, ry] of M.lids) { g.save(); g.filter = "blur(1px)"; g.fillStyle = rgb(1); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.restore();
        if (M.lash) { g.strokeStyle = M.lash; g.lineWidth = Math.max(3, rx * .24); g.lineCap = "round"; g.beginPath(); g.moveTo(x - rx * .8, y); g.quadraticCurveTo(x, y + ry * .75, x + rx * .8, y - ry * .05); g.stroke(); } }
      add("lid", g.getImageData(0, 0, W, H).data, [0, 0]); }
    if (M.eye) { const [bx, by, bw, bh] = M.eye.box, [tx, ty, tw, th] = M.eye.tex, cut = by + bh * .58;
      for (const [name, y0, y1] of [["up", by - 4, cut], ["low", cut - 3, by + bh + 4]]) { const [c, g] = mk(W, H); g.save(); g.beginPath(); g.ellipse(bx + bw / 2, by + bh / 2, bw / 2 + 9, bh / 2 + 9, 0, 0, 7); g.clip(); g.beginPath(); g.rect(bx - 10, y0, bw + 20, y1 - y0); g.clip();
        g.save(); g.drawImage(im, tx, ty, tw, th, bx - 10, by - 10, bw + 20, bh + 20);
        const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, name === "up" ? "rgba(10,10,16,.55)" : "rgba(10,10,16,.75)"); gr.addColorStop(.5, "rgba(10,10,16,.12)"); gr.addColorStop(1, "rgba(10,10,16,.35)"); g.fillStyle = gr; g.fillRect(bx - 10, y0, bw + 20, y1 - y0);
        g.fillStyle = "#14121a"; if (name === "up") g.fillRect(bx - 10, cut - 6, bw + 20, 6); g.restore(); g.restore(); add(name, g.getImageData(0, 0, W, H).data, [0, name === "up" ? y0 : y1]); } }
    for (const [name, shapes, piv, fill, grow, only] of M.parts) {
      const m = mask(shapes), part = new Uint8ClampedArray(n * 4), hole = new Uint8Array(n), lim = only ? mask(only) : null, leg = /^l\d/.test(name), low = piv[1] + (leg ? 16 : 1e9);
      for (let p = 0; p < n; p++) if (m[p] && body[p * 4 + 3]) { for (let i = 0; i < 4; i++) part[p * 4 + i] = body[p * 4 + i]; body[p * 4 + 3] = 0; hole[p] = orig[p] && (!lim || lim[p]) && p < low * W ? 1 : 0; }
      if (fill) spread(body, hole, fill, 3);
      if (grow) { const to = new Uint8Array(n), wide = /ball|cape|tail|halo/.test(name); let x0 = W, x1 = 0; for (let p = 0; p < n; p++) if (part[p * 4 + 3] && p < (piv[1] + 14) * W) { x0 = Math.min(x0, p % W); x1 = Math.max(x1, p % W); } for (let p = 0; p < n; p++) to[p] = orig[p] && !m[p] && (name === "ball" || p < (piv[1] + 6) * W) && (wide || (p % W >= x0 && p % W <= x1)) ? 1 : 0; spread(part, to, grow, 0); }
      tidy(part); add(name, part, piv);
    }
    tidy(body, true); add("body", body, [M.foot[0], M.foot[1]]);
    // shelf packing, tallest first
    const R = cells.map(c => { const x = c.b[0] - 1, y = c.b[1] - 1; return { ...c, x, y, w: Math.ceil((c.b[2] + 2 - x) * Q), h: Math.ceil((c.b[3] + 2 - y) * Q) }; }).sort((a, b) => b.h - a.h);
    const maxW = Math.max(512, ...R.map(r => r.w + PAD * 2)); let X = PAD, Y = PAD, sh = 0, sw = 0; for (const r of R) { if (X + r.w + PAD > maxW) { X = PAD; Y += sh + PAD; sh = 0; } r.X = X; r.Y = Y; X += r.w + PAD; sh = Math.max(sh, r.h); sw = Math.max(sw, X); }
    const [sheet, g] = mk(sw, Y + sh + PAD), p = {};
    for (const r of R) { g.drawImage(r.c, r.x, r.y, r.w / Q, r.h / Q, r.X, r.Y, r.w, r.h); p[r.name] = [r.X, r.Y, r.w, r.h, Math.round(r.x - M.foot[0]), Math.round(r.y - M.foot[1]), Math.round(r.piv[0] - M.foot[0]), Math.round(r.piv[1] - M.foot[1])]; }
    return [id, { url: sheet.toDataURL("image/webp", .92), pic, size: sheet.width + "x" + sheet.height, art: { q: Q, h: M.foot[1] - M.top, p } }];
  };
  const res = []; for (const m of list) res.push(await one(m)); return Object.fromEntries(res);
}

const want = process.argv.slice(2).filter(a => MONS[a]), ids = want.length ? want : Object.keys(MONS), chunks = [[], [], [], []];
ids.forEach((id, i) => chunks[i % 4].push([id, { ...MONS[id], url: fileUrl(path.join(SRC, MONS[id].file + ".png")) }]));
Promise.all(chunks.filter(c => c.length).map(c => run(slice, c))).then(rs => {
  const o = Object.assign({}, ...rs), png = u => Buffer.from(u.split(",")[1], "base64"); fs.mkdirSync(OUT, { recursive: true });
  for (const id of ids) { const b = png(o[id].url); fs.writeFileSync(path.join(OUT, id + ".webp"), b); fs.writeFileSync(path.join(PIC, id + ".png"), png(o[id].pic)); console.error(id, o[id].size, (b.length / 1024).toFixed(0) + " KB"); }
  console.log("  const MON_ART={\n" + ids.map(id => `    ${id}:{q:${o[id].art.q},h:${Math.round(o[id].art.h)},p:{${Object.entries(o[id].art.p).map(([k, v]) => `${k}:[${v}]`).join(",")}}}`).join(",\n") + "\n  };");
}).catch(e => { console.error(e); process.exit(1); });
