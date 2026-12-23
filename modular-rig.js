/* ============================================================================
 * Rare Earth Online (REO) — Modular 2.5D Skeletal Rig Engine (MODRIG)
 * ============================================================================
 * - 2-direction (Right / Left via horizontal mirror + smooth 2.5D turn squash)
 *   drawn in 3/4 isometric perspective to match REO's isometric world.
 * - Supports TWO proportion presets on the exact same modular slots:
 *     1) "chibi" (~2.35 heads tall — Ragnarok / Trickster / MapleStory vibe)
 *     2) "sd"    (~3.25 heads tall — modern 2.5D mobile RPG vibe)
 * - 100% procedural skeletal animation (idle, walk, attack, cast, sit, hurt, die)
 *   so adding any new outfit / hair / armor / weapon / wings / fashion item
 *   needs ZERO frame-by-frame spritesheets.
 * - Supports BOTH built-in 2.5D shaded vector parts AND external PNG/SVG images
 *   attached to any bone socket with (ox, oy, scale, rot) anchor offsets.
 * ========================================================================== */
(function (global) {
  "use strict";

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Proportion Presets (Chibi 2.5D vs SD 2.5D) ---------- */
  const PROPORTIONS = {
    chibi: {
      id: "chibi",
      label: "Chibi 2.5D (~2.2 หัว)",
      headR: 22.0,       // head radius (diameter 44 -> crown ~80 -> ~2.1-2.2 heads w/ hair)
      headY: -58,        // neck/head pivot height above feet (feet sit cleanly at y=0)
      torsoY: -22,       // pelvis/hip pivot above feet
      torsoW: 20,
      torsoH: 25,
      shoulderY: -20,    // relative to torso pivot
      shoulderX: 11.0,
      armLen: 18,
      armW: 6.8,
      legX: 5.0,
      legLen: 22,
      legW: 7.4,
      footW: 10.8,
      footH: 6.2,
      eyeScale: 1.04,
      eyeY: 3.2,
      weaponScale: 1.0,
      wingScale: 1.15,
      worldScale: 0.72,  // crown = 57.6, halo = 63.6
    },
    sd: {
      id: "sd",
      label: "SD 2.5D (~3.1 หัว)",
      headR: 17.5,       // head radius (diameter 35 -> crown ~101.5 -> ~3.0-3.1 heads w/ hair)
      headY: -84,
      torsoY: -36,       // feet sit cleanly at y=0
      torsoW: 20.5,
      torsoH: 35,
      shoulderY: -28.5,
      shoulderX: 9.8,
      armLen: 27,
      armW: 6.0,
      legX: 4.5,
      legLen: 36,
      legW: 6.8,
      footW: 10.6,
      footH: 5.6,
      eyeScale: 0.84,
      eyeY: 2.2,
      weaponScale: 1.15,
      wingScale: 1.25,
      worldScale: 0.585, // crown = 59.4, halo = 63.3 (matches Chibi height!)
    },
    v2: {
      id: "v2",
      label: "Beginner V2 (painted art)",
      headR: 18,         // skull of the painted head, so code-drawn hats sit on it
      headY: -91.8,
      torsoY: -42.9,     // hip pivot above the ground (0.065 units per art px)
      torsoW: 20.0,
      torsoH: 32.0,
      shoulderY: -24.0,
      shoulderX: 8.0,
      armLen: 25.6,
      armW: 6.0,
      legX: 4.75,
      legLen: 42.9,
      legW: 7.0,
      footW: 11.0,
      footH: 6.0,
      eyeScale: 0.84,
      eyeY: 2.2,
      weaponScale: 1,
      wingScale: 1.25,
      worldScale: 0.54,  // crown ~61 px, same height as SD
      // joint positions measured on the art (relative to the hip pivot)
      rest: { armF: [-8.0, -23.9], armB: [7.35, -25.35], legF: [-4.2, 0.3], legB: [5.1, -0.3] },
      // knee, heel and toe of each leg (relative to its hip), used to keep the soles on the ground
      feet: { legF: [[-2.8, 16.25], [-9.4, 40.0], [2.6, 43.2]], legB: [[-0.65, 14.2], [-4.8, 35.8], [8.8, 38.4]] },
    },
  };

  /* ---------- Color Palettes ---------- */
  const SKINS = {
    porcelain: { hi: "#fffaf6", base: "#ffede2", shade: "#ebcab8", deep: "#c99e8a", blush: "rgba(255,134,150,0.42)", ol: "#4d2c30", ink: "#4d2c30" },
    light:     { hi: "#fff4ec", base: "#ffdcc6", shade: "#e6af91", deep: "#c28064", blush: "rgba(255,126,142,0.40)", ol: "#4a272a", ink: "#4a272a" },
    warm:      { hi: "#ffe6cb", base: "#f0be92", shade: "#cf9062", deep: "#a3643e", blush: "rgba(240,108,118,0.36)", ol: "#44241e", ink: "#44241e" },
    tan:       { hi: "#ebc094", base: "#cd905d", shade: "#a4683e", deep: "#784424", blush: "rgba(216,94,94,0.32)",  ol: "#381c12", ink: "#381c12" },
    deep:      { hi: "#b87f58", base: "#8a5636", shade: "#643a21", deep: "#422212", blush: "rgba(180,74,80,0.28)",  ol: "#26120a", ink: "#26120a" },
    ebony:     { hi: "#785340", base: "#4d3124", shade: "#331e16", deep: "#1d0f0b", blush: "rgba(155,66,76,0.24)",  ol: "#160a08", ink: "#120806" },
    green:     { hi: "#dbffd0", base: "#86d67c", shade: "#4ea04e", deep: "#2b6830", blush: "rgba(92,210,140,0.34)", ol: "#1b3a1e", ink: "#1b3a1e" },
    blue:      { hi: "#daf6ff", base: "#7cc8f2", shade: "#448ec4", deep: "#24568a", blush: "rgba(110,165,255,0.36)", ol: "#172d4a", ink: "#172d4a" },
    red:       { hi: "#ffc8c4", base: "#e66464", shade: "#b0323a", deep: "#741822", blush: "rgba(255,140,120,0.36)", ol: "#3d1018", ink: "#3d1018" },
    metallic:  { hi: "#ffffff", base: "#d0d8ea", shade: "#8c97b4", deep: "#545e7a", blush: "rgba(155,195,255,0.34)", ol: "#232a3e", ink: "#232a3e", metallic: true },
  };

  const HAIR_COLORS = {
    black:  ["#7d839e", "#383c52", "#171824"],
    brown:  ["#ecc69e", "#9b643b", "#4f2d16"],
    blonde: ["#fff7cc", "#f2cb57", "#ac7418"],
    orange: ["#ffe0b8", "#f07c2e", "#94360a"],
    red:    ["#ffbaa8", "#de4439", "#76141a"],
    pink:   ["#ffe6f3", "#f496c4", "#a94b7d"],
    purple: ["#f2dcff", "#9b64e8", "#482086"],
    blue:   ["#daf3ff", "#56b4ee", "#1d5596"],
    mint:   ["#e2fff3", "#67daa9", "#1d7556"],
    silver: ["#ffffff", "#dcd8f0", "#8e85b8"],
  };

  const EYE_COLORS = {
    black:  ["#a6acc6", "#3d425a", "#141622"],
    brown:  ["#f2cc9e", "#9a6034", "#4a260c"],
    blonde: ["#fff4b8", "#e8a820", "#7c4604"],
    orange: ["#ffdbb0", "#f07224", "#8a2808"],
    red:    ["#ffd2d2", "#e8384a", "#6a0a18"],
    pink:   ["#ffe0f2", "#f278b8", "#8e225c"],
    purple: ["#f6deff", "#b25cf0", "#49198a"],
    blue:   ["#c4f5ff", "#3fb2f0", "#0e4688"],
    mint:   ["#d8fff0", "#42d49a", "#0e6446"],
    silver: ["#ffffff", "#b8c0d8", "#4e566e"],
    // Legacy aliases for saved characters
    green:  ["#d8fff0", "#42d49a", "#0e6446"],
    amber:  ["#fff4b8", "#e8a820", "#7c4604"],
    grey:   ["#ffffff", "#b8c0d8", "#4e566e"],
  };

  const FACES = [
    { id: "normal",   usesEyeColor: true },
    { id: "smile",    usesEyeColor: true },
    { id: "frown",    usesEyeColor: true },
    { id: "angry",    usesEyeColor: true },
    { id: "love",     usesEyeColor: false },
    { id: "sleepy",   usesEyeColor: false },
    { id: "confused", usesEyeColor: true },
    { id: "crazy",    usesEyeColor: false },
    { id: "gaunt",    usesEyeColor: false },
    { id: "eyeroll",  usesEyeColor: true },
  ];

  const HAIR_GROUPS = {
    m: ["m_crew", "m_undercut", "m_messy", "m_kr_part", "m_dreads"],
    f: ["f_bob_school", "f_shoulder_bangs", "f_home_bun", "f_long", "f_dreads_long"],
  };

  const BEGINNER_HATS = ["none", "hat_kindergarten", "cap_blue", "hat_hiking"];

  /* 10 dual-tone Beginner outfit colour pairs (tunic + sleeves + accent trim + matching pants) */
  const OUTFIT_PALETTES = {
    royal:    { c1: "#82b8ff", c2: "#3b6cc6", c3: "#23428a", s1: "#7cb0f8", s2: "#3562bc", sub: "#f6efe0", trim: "#f5d472", belt: "#7a4a28", pants: ["#686486", "#35324e"], sw: ["#3b6cc6", "#f6efe0"] },
    crimson:  { c1: "#ff848e", c2: "#d63648", c3: "#7d1626", s1: "#f57682", s2: "#b8283a", sub: "#fff2d6", trim: "#f7cf62", belt: "#54241c", pants: ["#5a4452", "#2d1f2a"], sw: ["#d63648", "#f7cf62"] },
    emerald:  { c1: "#84e09c", c2: "#329456", c3: "#1b5234", s1: "#78d690", s2: "#287c48", sub: "#f7f2e2", trim: "#f0ca68", belt: "#6b4424", pants: ["#52645a", "#26342e"], sw: ["#329456", "#f7f2e2"] },
    violet:   { c1: "#c89eff", c2: "#7446c8", c3: "#3e2078", s1: "#b88cf5", s2: "#6038ae", sub: "#eef0fa", trim: "#d6dcf2", belt: "#402c62", pants: ["#524a74", "#282240"], sw: ["#7446c8", "#e8ecf8"] },
    sakura:   { c1: "#ffb8d8", c2: "#ea68a2", c3: "#9c2e64", s1: "#ffa6ce", s2: "#d6528e", sub: "#fff8fb", trim: "#ffe498", belt: "#8c4a64", pants: ["#6e5668", "#3c2a3a"], sw: ["#ea68a2", "#fff4f8"] },
    obsidian: { c1: "#686e88", c2: "#2c3044", c3: "#141624", s1: "#5c627a", s2: "#24283a", sub: "#3e4258", trim: "#f4c852", belt: "#1e1c2a", pants: ["#3c3f52", "#1a1c28"], sw: ["#262a3c", "#f4c852"] },
    ivory:    { c1: "#ffffff", c2: "#e8e4f2", c3: "#b6b0cc", s1: "#ffffff", s2: "#d8d3e6", sub: "#fff7dc", trim: "#f0be42", belt: "#8f6234", pants: ["#8c88a4", "#54506a"], sw: ["#f5f2fa", "#f0be42"] },
    sunset:   { c1: "#ffb878", c2: "#ea722c", c3: "#9c3c12", s1: "#ffa862", s2: "#d45e1e", sub: "#2d3a68", trim: "#ffe078", belt: "#54321e", pants: ["#424e76", "#202844"], sw: ["#ea722c", "#2d3a68"] },
    aqua:     { c1: "#9cf6f0", c2: "#2cb8ba", c3: "#146672", s1: "#88ece6", s2: "#229da0", sub: "#f2fffe", trim: "#ffe484", belt: "#3a5a68", pants: ["#4a6878", "#223644"], sw: ["#2cb8ba", "#f2fffe"] },
    cocoa:    { c1: "#cfa076", c2: "#8c5834", c3: "#4e2c18", s1: "#c29268", s2: "#7a4a2a", sub: "#f5e6cc", trim: "#e8bd62", belt: "#4a2814", pants: ["#665448", "#362a24"], sw: ["#8c5834", "#f5e6cc"] },
  };
  const getOutfitPal = key => OUTFIT_PALETTES[key] || OUTFIT_PALETTES.royal;

  const OL = "#251a33";

  /* ---------- Part Catalog (Metadata for UI & Game Mapping) ---------- */
  const CATALOG = {
    hairStyle: [
      { id: "m_skinhead",       label: "Skinhead (สกินเฮด)",              sex: "m" },
      { id: "m_crew",           label: "Buzz Cut (ทรงนักเรียนเกรียน)",     sex: "m" },
      { id: "m_undercut",       label: "High Fade (รองทรงสูง)",           sex: "m" },
      { id: "m_middle",         label: "Center Part (แสกกลางตรง)",        sex: "m" },
      { id: "m_messy",          label: "Messy (หัวฟูยุ่ง)",                sex: "m" },
      { id: "m_kr_part",        label: "Korean Part (ทรงเกาหลีแสกกลาง)",  sex: "m" },
      { id: "m_kr_wavy",        label: "Korean Wavy (ทรงเกาหลีหยักศก)",   sex: "m" },
      { id: "m_samurai",        label: "Samurai Bun (มัดซามูไร)",         sex: "m" },
      { id: "m_long",           label: "Long Straight (ยาวตรง)",          sex: "m" },
      { id: "m_dreads",         label: "Short Dreads (เดรดล็อคสั้น)",      sex: "m" },
      { id: "f_skinhead",       label: "Skinhead (สกินเฮด)",              sex: "f" },
      { id: "f_bob_school",     label: "School Bob (บ็อบสั้นติ่งหู)",      sex: "f" },
      { id: "f_shoulder",       label: "Shoulder (ยาวตรงบ่า)",            sex: "f" },
      { id: "f_shoulder_bangs", label: "Shoulder Bangs (ยาวตรงบ่า หน้าม้า)", sex: "f" },
      { id: "f_messy",          label: "Messy (หัวฟูยุ่ง)",                sex: "f" },
      { id: "f_wavy_short",     label: "Short Wavy (หยักศกสั้น)",          sex: "f" },
      { id: "f_wavy_long",      label: "Long Wavy (หยักศกยาว)",           sex: "f" },
      { id: "f_home_bun",       label: "Home Bun (มัดผมอยู่บ้าน)",        sex: "f" },
      { id: "f_long",           label: "Long Straight (ยาวตรง)",          sex: "f" },
      { id: "f_dreads_long",    label: "Long Dreads (เดรดล็อคยาว)",       sex: "f" },
    ],
    head: [
      { id: "none",             label: "ไม่ใส่ (None)" },
      { id: "hat_kindergarten", label: "Yellow School Hat (หมวกนักเรียนอนุบาลสีเหลือง)" },
      { id: "cap_blue",         label: "Sky Blue Cap (หมวกแก๊ปสีฟ้า)" },
      { id: "hat_hiking",       label: "Camouflage Bucket Hat (หมวกบัคเก็ตลายพราง)" },
      { id: "helm_iron",        label: "Iron Helm (หมวกเหล็กอัศวิน)" },
      { id: "hat_ranger",       label: "Feather Cap (หมวกขนนก)" },
      { id: "hat_wizard",       label: "Wizard Hat (หมวกจอมเวท)" },
      { id: "crown_halo",       label: "Halo Crown (มงกุฎนักบุญ)" },
      { id: "hood_warden",      label: "Death Warden Hood (ฮู้ดกะโหลก)", hidesHair: true, skullFace: true },
      { id: "cat_ears",         label: "Cyber Cat Ears (หูแมวแฟชั่น)" },
    ],
    overhead: [
      { id: "none",         label: "ไม่ใส่ (None)" },
      { id: "sprout",       label: "Sprout Charm (ต้นอ่อนลอยฟ้า)" },
      { id: "battle_crest", label: "Battle Crest (ตราศึกลอยฟ้า)" },
      { id: "hawk_feather", label: "Hawk Feather (ขนเหยี่ยว)" },
      { id: "arcane_orbit", label: "Arcane Orbit (วงโคจรอาคม)" },
      { id: "seraph_halo",  label: "Seraph Halo (รัศมีเซราฟ)" },
    ],
    face: [
      { id: "none",       label: "ไม่ใส่ (None)" },
      { id: "cloth_mask", label: "Cloth Mask (ผ้าปิดปาก)" },
      { id: "visor",      label: "Knight Visor (หน้ากากเหล็ก)" },
      { id: "scout_mask", label: "Scout Goggles (แว่นนักสำรวจ)" },
      { id: "veil",       label: "Mystic Veil (ผ้าคลุมหน้าเวท)" },
      { id: "glasses",    label: "Star Glasses (แว่นแฟชั่น)" },
    ],
    body: [
      { id: "none",         label: "หุ่นเปล่า (Base Body)" },
      { id: "tunic_beg",    label: "Traveler Tunic (เสื้อนักผจญภัย)" },
      { id: "plate_red",    label: "Crimson Plate (เกราะเหล็กอัศวิน)" },
      { id: "vest_ranger",  label: "Hunter Vest (เสื้อคลุมพราน)" },
      { id: "robe_caster",  label: "Arcane Robe (เสื้อคลุมจอมเวท)" },
      { id: "vestment_sup", label: "Cleric Vestment (ชุดนักบวช)" },
      { id: "cloak_warden", label: "Warden Smoke Cloak (ผ้าคลุมผู้คุม)", hidesLegs: true },
      { id: "cyber_jacket", label: "Neon Tech Jacket (แจ็คเก็ตแฟชั่น)" },
    ],
    arm: [
      { id: "none",           label: "ไม่ใส่ (None)" },
      { id: "gloves_cloth",   label: "Cloth Gloves (ถุงมือผ้า)" },
      { id: "gauntlets_iron", label: "Iron Gauntlets (ถุงมือเหล็ก)" },
      { id: "gloves_archer",  label: "Archer Gloves (ถุงมือนักธนู)" },
      { id: "gloves_rune",    label: "Rune Gloves (ถุงมือรูน)" },
      { id: "gloves_holy",    label: "Blessed Gloves (ถุงมือศักดิ์สิทธิ์)" },
    ],
    leg: [
      { id: "none",           label: "หุ่นเปล่า (Base Legs)" },
      { id: "pants_trav",     label: "Traveler Pants (กางเกงนักเดินทาง)" },
      { id: "greaves_plate",  label: "Plate Greaves (เกราะขาเหล็ก)" },
      { id: "leggings_scout", label: "Scout Leggings (กางเกงพราน)" },
      { id: "skirt_mage",     label: "Arcane Skirt (กระโปรงจอมเวท)" },
      { id: "skirt_cleric",   label: "Cleric Skirt (กระโปรงนักบวช)" },
    ],
    foot: [
      { id: "none",           label: "เท้าเปล่า (Bare / Base)" },
      { id: "boots_trav",     label: "Leather Boots (รองเท้าบูท)" },
      { id: "sabatons_plate", label: "Steel Sabatons (รองเท้าเกราะเหล็ก)" },
      { id: "boots_swift",    label: "Swift Boots (รองเท้านักธนู)" },
      { id: "slippers_mage",  label: "Arcane Slippers (รองเท้าจอมเวท)" },
      { id: "sandals_holy",   label: "Holy Sandals (รองเท้านักบวช)" },
    ],
    mainhand: [
      { id: "none",          label: "มือเปล่า (None)",                  kind: "melee" },
      { id: "knife",         label: "Dagger (มีดสั้น)",                 kind: "dagger" },
      { id: "greatsword",    label: "Greatsword (ดาบใหญ่)",             kind: "melee" },
      { id: "longbow",       label: "Longbow (ธนูยาว)",                 kind: "bow" },
      { id: "staff_wood",    label: "Arcane Staff (คทาเวท)",            kind: "magic" },
      { id: "staff_crystal", label: "Frost Crystal Staff (คทาคริสตัล)", kind: "magic" },
      { id: "mace_holy",     label: "Holy Mace (คทา/ค้อนศักดิ์สิทธิ์)", kind: "magic" },
      { id: "scythe_warden", label: "Death Warden Scythe (เคียวแดงดำ)", kind: "melee" },
    ],
    offhand: [
      { id: "none",         label: "ไม่ใส่ (None)" },
      { id: "buckler",      label: "Wood Buckler (โล่กลม)" },
      { id: "tower_shield", label: "Tower Shield (โล่ใหญ่เหล็ก)" },
      { id: "arcane_ward",  label: "Arcane Ward (ลูกแก้วเวท)" },
      { id: "grace_aegis",  label: "Grace Aegis (โล่แสงศักดิ์สิทธิ์)" },
    ],
    back: [
      { id: "none",         label: "ไม่ใส่ (None)" },
      { id: "cape_red",     label: "Crimson Cape (ผ้าคลุมแดง)" },
      { id: "cape_green",   label: "Forest Cape (ผ้าคลุมเขียว)" },
      { id: "wings_light",  label: "Wings of Pure Light (ปีกแสงบริสุทธิ์)" },
      { id: "wings_chains", label: "Warden Chain Wings (ปีกโซ่ตรวน)" },
      { id: "wings_bat",    label: "Shadow Bat Wings (ปีกค้างคาวแฟชั่น)" },
    ],
    aura: [
      { id: "none",              label: "ไม่ใส่ (None)" },
      { id: "aura_faint",        label: "Faint Aura (ออร่าจาง)" },
      { id: "aura_battle",       label: "Battle Aura (ออร่านักรบ)" },
      { id: "aura_wind",         label: "Wind Aura (ออร่าสายลม)" },
      { id: "aura_mana",         label: "Mana Aura (ออร่ามานา)" },
      { id: "aura_holy",         label: "Holy Aura (ออร่าศักดิ์สิทธิ์)" },
      { id: "aura_warden_smoke", label: "Warden Smoke (ควันมืดผู้คุม)" },
    ],
  };

  /* ---------- External PNG / SVG Custom Image Part Registry ----------
   * Any slot can be overridden with a single static PNG/SVG image!
   * Entry format: { img: HTMLImageElement, ox: 0, oy: 0, scale: 1, rot: 0, behind?: false }
   * Default slot socket coordinates are relative to that bone's pivot.
   * ------------------------------------------------------------------- */
  const IMAGE_PARTS = {};
  const PART_LOAD_LISTENERS = [];
  function onPartLoad(fn) {
    if (typeof fn === "function") PART_LOAD_LISTENERS.push(fn);
  }
  function notifyPartLoad(rec) {
    for (const fn of PART_LOAD_LISTENERS) {
      try { fn(rec); } catch (e) {}
    }
  }
  const SOCKET_DEFAULTS = {
    head_base:  { ox: 0, oy: -4,  scale: 1, rot: 0 },
    head:       { ox: 0, oy: -20, scale: 1, rot: 0 },
    overhead:   { ox: 0, oy: -36, scale: 1, rot: 0 },
    face:       { ox: 5, oy: 3,   scale: 1, rot: 0 },
    hair_front: { ox: 0, oy: -4,  scale: 1, rot: 0 },
    hair_back:  { ox: -4, oy: 2,  scale: 1, rot: 0 },
    body:       { ox: 0, oy: -12, scale: 1, rot: 0 },
    arm:        { ox: 0, oy: 8,   scale: 1, rot: 0 },
    leg:        { ox: 0, oy: 10,  scale: 1, rot: 0 },
    leg_full:   { ox: 0, oy: 18,  scale: 1, rot: 0 },
    foot:       { ox: 2, oy: 18,  scale: 1, rot: 0 },
    mainhand:   { ox: 0, oy: 0,   scale: 1, rot: 0 },
    offhand:    { ox: 0, oy: 0,   scale: 1, rot: 0 },
    back:       { ox: -12, oy: -14, scale: 1, rot: 0 },
    aura:       { ox: 0, oy: -28, scale: 1, rot: 0 },
  };

  function registerImagePart(slot, id, srcOrImg, opts = {}) {
    if (!IMAGE_PARTS[slot]) IMAGE_PARTS[slot] = {};
    const def = SOCKET_DEFAULTS[slot] || { ox: 0, oy: 0, scale: 1, rot: 0 };
    const rec = {
      id,
      slot,
      img: null,
      ready: false,
      ox: opts.ox ?? def.ox,
      oy: opts.oy ?? def.oy,
      scale: opts.scale ?? def.scale,
      rot: opts.rot ?? def.rot,
      w: opts.w || 48,
      pair: !!opts.pair,
      isBald: !!opts.isBald,
      filter: opts.filter || "",
      pivot: opts.pivot || null,   // normalized {x, y} shoulder/hip pivot inside limb PNG
      joint: opts.joint || null,   // normalized {x, y, r} elbow/knee split for seamless 2-bone bending
      anchor: !!opts.anchor,       // place the picture by its pivot instead of its centre
      noDim: !!opts.noDim,         // far limb is already shaded in the art
      hand: opts.hand || null,     // V2: {open, fist} hand pictures drawn at the wrist
      tip: opts.tip || null,       // normalized {x, y} fist/ankle attachment point
      _split: null,
    };
    if (typeof srcOrImg === "string") {
      const im = new Image();
      im.onload = () => { rec.ready = true; notifyPartLoad(rec); };
      im.src = srcOrImg;
      rec.img = im;
    } else if (srcOrImg) {
      rec.img = srcOrImg;
      rec.ready = !!(srcOrImg.complete || srcOrImg.width > 0);
      if (!rec.ready && srcOrImg.addEventListener) {
        srcOrImg.addEventListener("load", () => { rec.ready = true; notifyPartLoad(rec); });
      }
    }
    IMAGE_PARTS[slot][id] = rec;
    return rec;
  }

  function getImagePart(slot, id, customOverrides, usePng = true) {
    if (customOverrides && slot in customOverrides) {
      const ov = customOverrides[slot];
      return ov && ov.ready ? ov : null;
    }
    if (!usePng) return null;
    if (!id || id === "none") {
      if (!["arm", "arm_near", "arm_far", "leg_near", "leg_far", "body_base"].includes(slot)) return null;
    }
    const rec = IMAGE_PARTS[slot] && (IMAGE_PARTS[slot][id] || IMAGE_PARTS[slot]["default"]);
    return rec && rec.ready ? rec : null;
  }

  function drawImagePart(ctx, rec) {
    if (!rec || !rec.ready || !rec.img) return false;
    const im = rec.img;
    const nw = im.naturalWidth || im.width || 64;
    const nh = im.naturalHeight || im.height || 64;
    const baseW = rec.w || 48;
    const ratio = nh / Math.max(1, nw);
    const dw = baseW * rec.scale;
    const dh = dw * ratio;
    ctx.save();
    if (rec.filter) {
      ctx.filter = (ctx.filter && ctx.filter !== "none") ? (ctx.filter + " " + rec.filter) : rec.filter;
    }
    ctx.translate(rec.ox, rec.oy);
    if (rec.rot) ctx.rotate(rec.rot);
    if (rec.anchor && rec.pivot) ctx.drawImage(mipFor(ctx, im, dw), -dw * rec.pivot.x, -dh * rec.pivot.y, dw, dh);
    else ctx.drawImage(mipFor(ctx, im, dw), -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
    return true;
  }

  /* Half-size copies of big part pictures: the hero is ~60 px tall in the field, and shrinking
     a 300 px part in one step shimmers. Picks the smallest copy that is still sharp enough. */
  const MIPS = new WeakMap();
  function mipFor(ctx, im, dw) {
    const m = ctx.getTransform(), need = Math.hypot(m.a, m.b) * dw;
    let list = MIPS.get(im);
    if (!list) MIPS.set(im, list = [im]);
    let i = 0, w = im.naturalWidth || im.width;
    while (w * 0.5 >= need && w > 16) {
      if (!list[i + 1]) {
        const p = list[i], c = document.createElement("canvas");
        c.width = Math.max(1, Math.round((p.naturalWidth || p.width) / 2));
        c.height = Math.max(1, Math.round((p.naturalHeight || p.height) / 2));
        const g = c.getContext("2d");
        g.imageSmoothingQuality = "high";
        g.drawImage(p, 0, 0, c.width, c.height);
        list.push(c);
      }
      i++; w *= 0.5;
    }
    return list[i];
  }

  /* ---------- Automatic 2-Bone Circular Joint-Cap Limb Splitter ----------
   * Takes ANY single straight limb PNG (arm or leg) and splits it ONCE on load
   * into Upper + Lower canvases that share an exact circular overlap cap centered
   * on the elbow/knee joint. Bending 0..110 deg leaves ZERO gap & ZERO sharp seam!
   * ------------------------------------------------------------------------ */
  function getSplitLimb(rec) {
    if (!rec || !rec.ready || !rec.img || !rec.joint) return null;
    if (rec._split) return rec._split;
    const im = rec.img;
    const nw = im.naturalWidth || im.width || 64;
    const nh = im.naturalHeight || im.height || 64;
    const jx = rec.joint.x * nw;
    const jy = rec.joint.y * nh;
    const jr = (rec.joint.r || 0.24) * nw;
    const px = (rec.pivot ? rec.pivot.x : 0.5) * nw;
    const py = (rec.pivot ? rec.pivot.y : 0.11) * nh;
    const tx = (rec.tip ? rec.tip.x : 0.5) * nw;
    const ty = (rec.tip ? rec.tip.y : 0.88) * nh;

    const makeSeg = (isUpper) => {
      const c = document.createElement("canvas");
      c.width = nw; c.height = nh;
      const g = c.getContext("2d");
      // 1. Draw UNION mask (rect + circular joint cap)
      g.fillStyle = "#ffffff";
      if (isUpper) g.fillRect(0, 0, nw, jy);
      else g.fillRect(0, jy, nw, nh - jy);
      g.beginPath();
      g.arc(jx, jy, jr, 0, TAU);
      g.fill();
      // 2. Mask the limb image into the union shape
      g.globalCompositeOperation = "source-in";
      g.drawImage(im, 0, 0, nw, nh);
      g.globalCompositeOperation = "source-over";
      return c;
    };

    rec._split = { upper: makeSeg(true), lower: makeSeg(false), nw, nh, px, py, jx, jy, tx, ty };
    return rec._split;
  }

  function drawArticulatedLimb(ctx, rec, lowerRot, isBack, tipDrawFn) {
    const sp = getSplitLimb(rec);
    if (!sp) return false;
    const s = ((rec.w || 16) * (rec.scale || 1)) / Math.max(1, sp.nw);
    const dw = sp.nw * s;
    const dh = sp.nh * s;
    const px = sp.px * s, py = sp.py * s;
    const jx = sp.jx * s, jy = sp.jy * s;
    const tx = sp.tx * s, ty = sp.ty * s;

    ctx.save();
    let flt = isBack && !rec.noDim ? "brightness(0.88)" : "";
    if (rec.filter) flt = flt ? (flt + " " + rec.filter) : rec.filter;
    if (flt) ctx.filter = flt;

    // Place shoulder/hip pivot dead-center at (0, 0)
    ctx.translate(rec.ox || 0, rec.oy || 0);
    if (rec.rot) ctx.rotate(rec.rot);
    ctx.translate(-px, -py);

    // 1. Upper segment (upper arm / thigh + circular joint cap)
    ctx.drawImage(mipFor(ctx, sp.upper, dw), 0, 0, dw, dh);

    // 2. Rotate smoothly around exact elbow/knee center
    ctx.translate(jx, jy);
    if (lowerRot) ctx.rotate(lowerRot);

    // 3. Lower segment (forearm+hand / shin+foot + overlapping circular joint cap)
    ctx.drawImage(mipFor(ctx, sp.lower, dw), -jx, -jy, dw, dh);

    // 4. Optional attached weapon/shield locked directly to the fist tip!
    if (tipDrawFn) {
      ctx.save();
      ctx.filter = "none";
      ctx.translate(tx - jx, ty - jy);
      tipDrawFn();
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  /* ---------- Drawing Primitives (2.5D Shaded) ---------- */
  function roundRectPath(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function gradV(ctx, y0, y1, c0, c1, c2) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, c0);
    if (c2) {
      g.addColorStop(0.55, c1);
      g.addColorStop(1, c2);
    } else {
      g.addColorStop(1, c1);
    }
    return g;
  }

  function gradDiag(ctx, x0, y0, x1, y1, c0, c1, c2) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, c0);
    if (c2) {
      g.addColorStop(0.55, c1);
      g.addColorStop(1, c2);
    } else {
      g.addColorStop(1, c1);
    }
    return g;
  }

  function strokeFill(ctx, fill, stroke = OL, lw = 1.6) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke && lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  function drawCapsule(ctx, x, y0, y1, w, fill, ol = OL, lw = 1.5) {
    const r = w * 0.5;
    roundRectPath(ctx, x - r, y0, w, Math.max(w, y1 - y0), r);
    strokeFill(ctx, fill, ol, lw);
  }

  /* ---------- Easing Curves & Per-Entity Smooth Pose Blending ---------- */
  const easeInOutSine = x => -(Math.cos(Math.PI * clamp(x, 0, 1)) - 1) * 0.5;
  const easeOutCubic  = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const easeOutExpo   = x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x, 0, 1)));
  const easeInQuad    = x => clamp(x, 0, 1) * clamp(x, 0, 1);

  const POSE_CACHE = new Map();

  /* ---------- Fast O(1) Catalog Lookups & Bone-Part Sprite Cache ----------
   * Eliminates per-frame vector path re-rasterization, gradient allocation, and
   * ctx.filter GPU passes in crowded scenes (e.g. Gadolinium Town with 13+ heroes).
   * Each rigid bone segment is baked ONCE at BAKE_DPR resolution and blitted via drawImage().
   * ------------------------------------------------------------------------ */
  const CATALOG_MAP = {
    head:     Object.fromEntries(CATALOG.head.map(x => [x.id, x])),
    body:     Object.fromEntries(CATALOG.body.map(x => [x.id, x])),
    mainhand: Object.fromEntries(CATALOG.mainhand.map(x => [x.id, x])),
  };

  const BAKE_DPR = 3;   // world characters are drawn at 1.6 (CHAR_K in index.html)
  const BAKE_CACHE = new Map();
  function getBakedSprite(key, x0, y0, w, h, drawFn, darken = false) {
    let rec = BAKE_CACHE.get(key);
    if (rec) return rec;
    const cv = document.createElement("canvas");
    cv.width = Math.max(2, Math.ceil(w * BAKE_DPR));
    cv.height = Math.max(2, Math.ceil(h * BAKE_DPR));
    const bctx = cv.getContext("2d");
    bctx.scale(BAKE_DPR, BAKE_DPR);
    bctx.translate(-x0, -y0);
    drawFn(bctx);
    if (darken) {
      bctx.globalCompositeOperation = "source-atop";
      bctx.fillStyle = "rgba(18, 12, 34, 0.17)";
      bctx.fillRect(x0, y0, w, h);
    }
    rec = { cv, x0, y0, w, h };
    if (BAKE_CACHE.size >= 450) BAKE_CACHE.delete(BAKE_CACHE.keys().next().value);
    BAKE_CACHE.set(key, rec);
    return rec;
  }
  function blitBaked(ctx, rec) {
    ctx.drawImage(rec.cv, rec.x0, rec.y0, rec.w, rec.h);
  }

  /* ---------- Original REO SVG Wings of Pure Light (ported from costume-wings.html) ----------
   * Exact 3 feather tiers (11 primary + 9 middle + 7 coverts with quill lines),
   * root cover band, sculpted gold horn, 4-point center star, and delicate golden star-arc crest.
   * Pre-decoded as SVG Image objects -> crisp at any zoom & ultra-fast drawImage() at 60 FPS!
   * ----------------------------------------------------------------------------------------- */
  const LIGHT_WINGS_SVG = (() => {
    const DEG = Math.PI / 180;
    const ARM = q => [1.5 + 13 * q, -1.5 - 11 * q];
    function tier(n, a0, a1, L0, L1, w0, w1, q0, q1, tone) {
      const o = [];
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1), q = q0 + (q1 - q0) * k;
        o.push({ r: ARM(q), a: (a0 + (a1 - a0) * k) * DEG, L: L0 + (L1 - L0) * k, w: w0 + (w1 - w0) * k, tone });
      }
      return o.reverse();
    }
    const TIERS = [
      tier(11, -40, 86, 32, 16, 8.6, 6.6, 1, 0.05, 0),
      tier(9,  -27, 78, 22, 11.5, 7.6, 5.6, 0.86, 0.05, 1),
      tier(7,  -14, 70, 12.5, 7.5, 6.4, 4.6, 0.72, 0.05, 2),
    ];
    function feather(f) {
      const p = [], q = [], N = 12;
      for (let i = 0; i <= N; i++) {
        const t = i / N, a = f.a + 14 * DEG * t;
        const hw = (f.w / 2) * (t < 0.2 ? Math.pow(Math.sin((t / 0.2) * Math.PI / 2), 0.7) : Math.pow(1 - Math.pow((t - 0.2) / 0.8, 2.2), 0.75));
        const x = f.r[0] + Math.cos(f.a + 11 * DEG * t) * f.L * t;
        const y = f.r[1] + Math.sin(f.a + 11 * DEG * t) * f.L * t;
        const nx = -Math.sin(a), ny = Math.cos(a);
        p.push([x - nx * hw * 0.8, y - ny * hw * 0.8]);
        q.push([x + nx * hw * 1.15, y + ny * hw * 1.15]);
      }
      return p.concat(q.reverse());
    }
    const BAND = (() => {
      const p = [], q = [];
      for (let i = 0; i <= 10; i++) {
        const k = i / 10, [x, y] = ARM(k * 1.06), w = 2.6 * (1 - k * 0.35);
        p.push([x - w * 0.45, y - w * 0.9]);
        q.push([x + w * 0.45, y + w * 0.9]);
      }
      return p.concat(q.reverse());
    })();
    const HORN = [[-0.5, 5], [1, 0], [3, -4.5], [6, -9], [9.5, -12.5], [15, -19.5], [11.5, -11], [8, -6.5], [5, -2], [3, 2.5], [1.5, 6.5]];
    const STAR = (cx, cy, w, h) => {
      const o = [];
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 0.28 : 1;
        o.push([cx + Math.cos(a) * w * r, cy + Math.sin(a) * h * r]);
      }
      return o;
    };
    const WING = [
      ...TIERS.map((T, i) => ({ tier: i, parts: T.map(feather), tones: T.map(f => f.tone) })),
      { tier: 3, parts: [BAND], tones: [3] },
      { tier: 4, parts: [HORN], tones: [4] },
    ];
    const VB = [-8, -50, 62, 76], SVGK = 10;
    const smooth = p => {
      let d = `M${((p[0][0] + p[p.length - 1][0]) / 2).toFixed(2)} ${((p[0][1] + p[p.length - 1][1]) / 2).toFixed(2)}`;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        d += ` Q${a[0].toFixed(2)} ${a[1].toFixed(2)} ${((a[0] + b[0]) / 2).toFixed(2)} ${((a[1] + b[1]) / 2).toFixed(2)}`;
      }
      return d + "Z";
    };
    const DEFS = `<defs><linearGradient id="f0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e4e6f6"/><stop offset="1" stop-color="#b9bcdc"/></linearGradient>`
      + `<linearGradient id="f1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef0fa"/><stop offset="1" stop-color="#c9cbe4"/></linearGradient>`
      + `<linearGradient id="f2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f7fd"/><stop offset="1" stop-color="#d9dbef"/></linearGradient>`
      + `<linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#f2c85c"/><stop offset="1" stop-color="#b8862a"/></linearGradient></defs>`;
    function svgOf(parts, tones, feat) {
      let b = "";
      parts.forEach((p, i) => {
        const t = tones[i];
        if (t === 4) {
          b += `<path d="${smooth(p)}" fill="url(#gd)" stroke="#8a5e1c" stroke-width=".35" stroke-linejoin="round"/>`;
        } else {
          b += `<path d="${smooth(p)}" fill="url(#f${Math.min(2, t)})" stroke="#9fa2c8" stroke-width=".3" stroke-linejoin="round"/>`;
          if (feat && feat[i]) {
            const f = feat[i];
            const e = [f.r[0] + Math.cos(f.a + 5 * DEG) * f.L * 0.82, f.r[1] + Math.sin(f.a + 5 * DEG) * f.L * 0.82];
            b += `<path d="M${f.r[0].toFixed(2)} ${f.r[1].toFixed(2)} L${e[0].toFixed(2)} ${e[1].toFixed(2)}" stroke="#c3c6e2" stroke-width=".22" stroke-linecap="round"/>`;
          }
        }
      });
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${VB[2] * SVGK}" height="${VB[3] * SVGK}" viewBox="${VB.join(" ")}">${DEFS}${b}</svg>`;
    }
    const mkImg = s => {
      if (typeof Image === "undefined") return null;
      const im = new Image();
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
      return im;
    };
    const layers = WING.map(P => ({
      tier: P.tier,
      img: mkImg(svgOf(P.parts, P.tones, P.tier < 3 ? TIERS[P.tier] : null)),
    }));
    // Center golden 4-point star + delicate halo star-arc crest from the Wings of Pure Light design
    const starPath = smooth(STAR(0, 2, 2.8, 5.2)).replace(/Q/g, "L");
    const topStar  = smooth(STAR(0, -14.5, 2.6, 3.8)).replace(/Q/g, "L");
    const sideL    = smooth(STAR(-6.2, -11.6, 1.4, 2.0)).replace(/Q/g, "L");
    const sideR    = smooth(STAR(6.2, -11.6, 1.4, 2.0)).replace(/Q/g, "L");
    const crestSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="280" viewBox="-11 -20 22 28">${DEFS}`
      + `<path d="M-8.5 -3.5 A9.5 9.5 0 0 1 8.5 -3.5" fill="none" stroke="url(#gd)" stroke-width="1.05" stroke-linecap="round"/>`
      + `<path d="M-8.5 -3.5 A9.5 9.5 0 0 1 8.5 -3.5" fill="none" stroke="#8a5e1c" stroke-width=".22" stroke-linecap="round"/>`
      + `<path d="${topStar}" fill="url(#gd)" stroke="#8a5e1c" stroke-width=".26" stroke-linejoin="round"/>`
      + `<path d="${sideL}" fill="url(#gd)" stroke="#8a5e1c" stroke-width=".22" stroke-linejoin="round"/>`
      + `<path d="${sideR}" fill="url(#gd)" stroke="#8a5e1c" stroke-width=".22" stroke-linejoin="round"/>`
      + `<path d="${starPath}" fill="url(#gd)" stroke="#8a5e1c" stroke-width=".28" stroke-linejoin="round"/>`
      + `</svg>`;
    const crestImg = mkImg(crestSvg);
    return { layers, crestImg, VB, DEG };
  })();
  function blendPose(key, target, nowSec, still) {
    if (still || !key) return target;
    let prev = POSE_CACHE.get(key);
    if (!prev || Math.abs(nowSec - prev._t) > 0.35) {
      const snap = clonePose(target, nowSec);
      POSE_CACHE.set(key, snap);
      if (POSE_CACHE.size > 80) POSE_CACHE.delete(POSE_CACHE.keys().next().value);
      return target;
    }
    const dt = Math.max(0.001, Math.min(0.06, nowSec - prev._t));
    // Faster blending during snappy strikes, silky ~95ms blend for idle/walk/sit transitions
    const speed = target._speed || (target._snappy ? 26 : 15);
    const a = 1 - Math.exp(-speed * dt);
    const L = (p, q) => p + (q - p) * a;
    const LA = (p, q) => { let d = ((q - p + Math.PI) % TAU + TAU) % TAU - Math.PI; return p + d * a; };

    prev.rootY    = L(prev.rootY,    target.rootY);
    prev.rootRot  = LA(prev.rootRot, target.rootRot);
    prev.torsoX   = L(prev.torsoX,   target.torsoX);
    prev.torsoY   = L(prev.torsoY,   target.torsoY);
    prev.torsoRot = LA(prev.torsoRot,target.torsoRot);
    prev.torsoSX  = L(prev.torsoSX,  target.torsoSX);
    prev.torsoSY  = L(prev.torsoSY,  target.torsoSY);
    prev.headX    = L(prev.headX,    target.headX);
    prev.headY    = L(prev.headY,    target.headY);
    prev.headRot  = LA(prev.headRot, target.headRot);

    for (const k of ["armB", "armF", "legB", "legF"]) {
      prev[k].x    = L(prev[k].x,    target[k].x);
      prev[k].y    = L(prev[k].y,    target[k].y);
      prev[k].rot  = LA(prev[k].rot, target[k].rot);
      prev[k].bend = LA(prev[k].bend,target[k].bend);
    }
    prev.wpnRot      = LA(prev.wpnRot,     target.wpnRot);
    prev.capeWave    = L(prev.capeWave,    target.capeWave);
    prev.wingFlap    = L(prev.wingFlap,    target.wingFlap);
    prev.shadowScale = L(prev.shadowScale, target.shadowScale);
    // Non-interpolated discrete / VFX flags come straight from target
    prev.blink    = target.blink;
    prev.hurtEye  = target.hurtEye;
    prev.hitFlash = target.hitFlash;
    prev.slashArc = target.slashArc;
    prev.thrustFx = target.thrustFx;
    prev.bowDraw  = target.bowDraw;
    prev.castGlow = target.castGlow;
    prev.sitFold  = target.sitFold;
    prev._t = nowSec;
    return prev;
  }

  function clonePose(p, t) {
    return {
      ...p,
      armB: { ...p.armB }, armF: { ...p.armF },
      legB: { ...p.legB }, legF: { ...p.legF },
      _t: t,
    };
  }

  /* Biomechanical 2-bone walk leg solver (Contact -> Down -> Passing -> Up) */
  function walkLegAngles(theta) {
    const s = Math.sin(theta);
    const c = Math.cos(theta);
    // Thigh sweeps forward (-0.52) to back (+0.44); slightly biased forward for energetic 2.5D run
    const hip = -s * 0.50 - 0.04;
    // Knee bends backward (+) mainly during swing/passing phase when c > -0.2, stays softly bent on stance
    const swingKnee = Math.max(0, c + 0.15) * 0.72;
    const stanceKnee = Math.max(0, -c) * 0.16;
    const knee = 0.08 + swingKnee + stanceKnee;
    return { hip, knee };
  }

  /* ---------- Skeletal 2-Bone Pose Solver ----------
   * Computes smooth 2-bone (Shoulder+Elbow, Hip+Knee) transforms with
   * squash & stretch, anticipation, follow-through, and secondary lag.
   * ------------------------------------------------------------------------ */
  function solvePose(state, P) {
    const t = state.time || 0;
    const seed = state.seed || 0;
    const kind = state.kind || "idle";
    const ph = state.phase || 0;
    const u = clamp(state.u || 0, 0, 1);
    const wKind = state.weaponKind || "melee";
    const isDagger = wKind === "dagger";
    const still = !!state.still;

    const pose = {
      rootY: 0, rootRot: 0,
      torsoX: 0, torsoY: P.torsoY, torsoRot: 0,
      torsoSX: 1, torsoSY: 1,
      headX: 0, headY: P.headY - P.torsoY, headRot: 0,
      armB: { x: P.shoulderX * 0.86,  y: P.shoulderY, rot: -0.14, bend: -0.22 },
      armF: { x: -P.shoulderX * 0.94, y: P.shoulderY, rot: 0.12,  bend: -0.26 },
      legB: { x: P.legX * 0.92,       y: -2.5,        rot: 0.06,  bend: 0.06 },
      legF: { x: -P.legX * 0.88,      y: -2.5,        rot: -0.05, bend: 0.08 },
      wpnRot: isDagger ? 2.02 : -0.45,
      capeWave: 0,
      wingFlap: 0,
      blink: false,
      hurtEye: false,
      hitFlash: false,
      slashArc: 0,
      thrustFx: 0,
      bowDraw: 0,
      castGlow: 0,
      sitFold: 0,
      shadowScale: 1,
      _snappy: false,
    };

    if (P.rest) for (const k in P.rest) { pose[k].x = P.rest[k][0]; pose[k].y = P.rest[k][1]; }

    const breathe = still ? 0 : Math.sin(t * 2.5 + seed);
    const breatheLag = still ? 0 : Math.sin(t * 2.5 + seed - 0.55);
    pose.capeWave = still ? 0.2 : Math.sin(t * 3.0 + seed);
    pose.wingFlap = still ? 0.35 : Math.sin(t * 3.4 + seed);
    pose.blink = !still && ((t + seed * 1.7) % 3.9 < 0.13);

    if (kind === "idle" || kind === "blink") {
      if (kind === "blink") pose.blink = true;
      pose.torsoY   += breathe * 1.1;
      pose.torsoSX   = 1 - breathe * 0.012;
      pose.torsoSY   = 1 + breathe * 0.016;
      pose.torsoRot  = breathe * 0.015;
      pose.headY    += breatheLag * 0.55;
      pose.headRot   = breatheLag * 0.028;
      pose.armF.rot  = (isDagger ? 0.02 : 0.12) + breathe * 0.05;
      pose.armF.bend = (isDagger ? -1.02 : -0.26) - breathe * 0.06;
      if (isDagger) pose.wpnRot = 2.02 + breathe * 0.04;
      pose.armB.rot  = -0.14 - breathe * 0.04;
      pose.armB.bend = -0.20 - breathe * 0.05;
      pose.legF.rot  = -0.05;
      pose.legF.bend = 0.09 + Math.max(0, -breathe) * 0.04;
      pose.legB.rot  = 0.07;
      pose.legB.bend = 0.07 + Math.max(0, -breathe) * 0.04;
    } else if (kind === "walk") {
      // Double-frequency smooth contact/passing bounce (no sharp V-bounce!)
      const bob = -Math.cos(ph * 2);            // -1 at down, +1 at passing
      const s = Math.sin(ph);
      const c = Math.cos(ph);

      // The head is fixed to the neck: no torso squash and no head bounce of its own here. At walking speed
      // (~4.4 steps a second) either one reads as the head popping up and down on the body.
      pose.torsoY   += -bob * (P.id !== "chibi" ? 1.3 : 1.1) - 1.0;
      pose.torsoRot  = 0.09 + c * 0.018;
      pose.headRot   = -0.06 - c * 0.012;       // keeps the face almost level while the body sways

      const lf = walkLegAngles(ph);
      const lb = walkLegAngles(ph + Math.PI);
      pose.legF.rot  = lf.hip;
      pose.legF.bend = lf.knee;
      pose.legB.rot  = lb.hip;
      pose.legB.bend = lb.knee;

      // Athletic opposite arm swing with natural elbow curl on upswing
      pose.armF.rot  = s * 0.50 + 0.06;
      pose.armF.bend = -0.32 - Math.max(0, -s) * 0.48 - Math.max(0, s) * 0.12;
      pose.armB.rot  = -s * 0.48 - 0.06;
      pose.armB.bend = -0.30 - Math.max(0, s) * 0.45 - Math.max(0, -s) * 0.12;

      pose.wpnRot   = isDagger
        ? (1.26 - (pose.armF.rot + pose.armF.bend) * 0.85)
        : (-0.38 + s * 0.15);
      pose.capeWave = 0.75 + Math.sin(ph - 0.8) * 0.65;
      pose.wingFlap = Math.sin(t * 5.2 + seed) * 1.1;
      pose.shadowScale = 1 - bob * 0.06;
    } else if (kind === "attack") {
      pose._snappy = true;
      if (wKind === "bow") {
        const draw = u < 0.52 ? easeOutCubic(u / 0.52) : Math.max(0, 1 - easeOutExpo((u - 0.52) / 0.24));
        const recoil = u >= 0.52 && u < 0.78 ? Math.sin(((u - 0.52) / 0.26) * Math.PI) : 0;
        pose.torsoX    = -2.5 * draw - 2.0 * recoil;
        pose.torsoRot  = -0.12 * draw - 0.06 * recoil;
        pose.armB.rot  = -1.42;
        pose.armB.bend = -0.06;
        pose.armF.rot  = lerp(-0.55, -0.95, draw) + recoil * 0.35;
        pose.armF.bend = lerp(-0.35, -1.25, draw);
        pose.legF.rot  = -0.26; pose.legF.bend = 0.22;
        pose.legB.rot  = 0.32;  pose.legB.bend = 0.14;
        pose.bowDraw   = draw;
      } else if (wKind === "magic") {
        const lift = Math.sin(easeInOutSine(u) * Math.PI);
        pose.torsoY   -= lift * 3.8;
        pose.torsoSY   = 1 + lift * 0.03;
        pose.torsoRot  = -0.10 * lift;
        pose.headRot   = -0.08 * lift;
        pose.armF.rot  = lerp(0.12, -1.10, lift);   // arm raises gracefully forward-up
        pose.armF.bend = lerp(-0.26, -0.45, lift);
        pose.armB.rot  = lerp(-0.14, -0.82, lift);
        pose.armB.bend = lerp(-0.22, -0.65, lift);
        pose.wpnRot    = lerp(-0.45, 1.15, lift);   // keeps crystal staff / holy mace pointing UP & FORWARD!
        pose.castGlow  = lift;
      } else if (wKind === "dagger") {
        // 4-phase snappy forward dagger stab (Chamber at waist -> Straight Forward Thrust -> Brief Hold -> Recovery, ZERO spinning!)
        if (u < 0.24) {
          const k = easeOutCubic(u / 0.24);
          pose.torsoX    = -4.5 * k;
          pose.torsoY   += 2.2 * k;
          pose.torsoSX   = 1 + 0.03 * k;
          pose.torsoSY   = 1 - 0.035 * k;
          pose.torsoRot  = -0.13 * k;
          pose.headRot   = 0.08 * k;
          pose.armF.rot  = lerp(0.02, 0.72, k);     // draw elbow straight back behind waist
          pose.armF.bend = lerp(-1.02, -2.12, k);   // tuck forearm level at ribs
          pose.wpnRot    = lerp(2.02, 2.92, k);     // keep blade tip aimed straight forward!
          pose.armB.rot  = lerp(-0.14, -0.36, k);   // offhand guards close to chest
          pose.armB.bend = lerp(-0.20, -0.68, k);
          pose.legF.rot  = lerp(-0.05, -0.22, k);
          pose.legF.bend = lerp(0.09, 0.30, k);
          pose.legB.rot  = lerp(0.07, 0.26, k);
          pose.legB.bend = lerp(0.07, 0.18, k);
        } else if (u < 0.48) {
          const k = easeOutExpo((u - 0.24) / 0.24);
          pose.torsoX    = lerp(-4.5, 10.0, k);
          pose.torsoY   += lerp(2.2, 0.4, k);
          pose.torsoSX   = lerp(1.03, 0.965, k);
          pose.torsoSY   = lerp(0.965, 1.035, k);
          pose.torsoRot  = lerp(-0.13, 0.17, k);
          pose.headRot   = lerp(0.08, -0.10, k);
          // Linear piston thrust: shoulder punches forward while elbow extends straight out (forearm stays level!)
          pose.armF.rot  = lerp(0.72, -1.28, k);
          pose.armF.bend = lerp(-2.12, -0.18, k);
          pose.wpnRot    = lerp(2.92, 2.90, k);     // blade locked straight forward — zero spin!
          pose.armB.rot  = lerp(-0.36, 0.42, k);
          pose.armB.bend = lerp(-0.68, -0.28, k);
          pose.legF.rot  = lerp(-0.22, -0.46, k);
          pose.legF.bend = lerp(0.30, 0.38, k);
          pose.legB.rot  = lerp(0.26, 0.50, k);
          pose.legB.bend = lerp(0.18, 0.14, k);
          pose.thrustFx  = Math.sin(clamp((u - 0.24) / 0.30, 0, 1) * Math.PI);
          pose.capeWave  = 1.25;
        } else if (u < 0.68) {
          // Crisp follow-through hold with slight recoil settle
          const k = easeInOutSine((u - 0.48) / 0.20);
          pose.torsoX    = lerp(10.0, 6.0, k);
          pose.torsoY   += lerp(0.4, 1.6, k);
          pose.torsoSX   = lerp(0.965, 1.02, k);
          pose.torsoSY   = lerp(1.035, 0.98, k);
          pose.torsoRot  = lerp(0.17, 0.10, k);
          pose.headRot   = lerp(-0.10, -0.05, k);
          pose.armF.rot  = lerp(-1.28, -0.96, k);
          pose.armF.bend = lerp(-0.18, -0.44, k);
          pose.wpnRot    = lerp(2.90, 2.78, k);
          pose.armB.rot  = lerp(0.42, 0.18, k);
          pose.armB.bend = -0.26;
          pose.legF.rot  = -0.38; pose.legF.bend = 0.36;
          pose.legB.rot  = 0.42;  pose.legB.bend = 0.16;
          pose.thrustFx  = Math.sin(clamp((u - 0.24) / 0.30, 0, 1) * Math.PI);
        } else {
          // Smooth recovery back to forward-pointing idle grip
          const k = easeInOutSine((u - 0.68) / 0.32);
          pose.torsoX    = lerp(6.0, 0, k);
          pose.torsoY   += lerp(1.6, 0, k);
          pose.torsoSX   = lerp(1.02, 1, k);
          pose.torsoSY   = lerp(0.98, 1, k);
          pose.torsoRot  = lerp(0.10, 0, k);
          pose.headRot   = lerp(-0.05, 0, k);
          pose.armF.rot  = lerp(-0.96, 0.02, k);
          pose.armF.bend = lerp(-0.44, -1.02, k);
          pose.wpnRot    = lerp(2.78, 2.02, k);
          pose.armB.rot  = lerp(0.18, -0.14, k);
          pose.armB.bend = lerp(-0.26, -0.20, k);
          pose.legF.rot  = lerp(-0.38, -0.05, k);
          pose.legF.bend = lerp(0.36, 0.09, k);
          pose.legB.rot  = lerp(0.42, 0.07, k);
          pose.legB.bend = lerp(0.16, 0.07, k);
        }
      } else {
        // 4-phase weighty 2-bone overhead melee cleave (Anticipation BACK -> Explosive Overhead Strike FORWARD -> Settle -> Recovery)
        if (u < 0.26) {
          const k = easeOutCubic(u / 0.26);
          pose.torsoX    = -4.0 * k;
          pose.torsoY   += 3.0 * k;
          pose.torsoSX   = 1 + 0.04 * k;
          pose.torsoSY   = 1 - 0.045 * k;
          pose.torsoRot  = -0.22 * k;
          pose.headRot   = 0.12 * k;
          pose.armF.rot  = lerp(0.12, 2.35, k);    // swing BACK & UP behind shoulder (clear face!)
          pose.armF.bend = lerp(-0.26, -0.65, k);  // elbow cocks back
          pose.wpnRot    = lerp(-0.45, 0.45, k);   // blade raised heroically behind head
          pose.armB.rot  = lerp(-0.14, -0.85, k);  // offhand guards forward
          pose.armB.bend = lerp(-0.22, -0.55, k);
          pose.legF.rot  = lerp(-0.05, -0.26, k);
          pose.legF.bend = lerp(0.09, 0.36, k);
          pose.legB.rot  = lerp(0.07, 0.32, k);
          pose.legB.bend = lerp(0.07, 0.20, k);
        } else if (u < 0.50) {
          const k = easeOutExpo((u - 0.26) / 0.24);
          pose.torsoX    = lerp(-4.0, 9.0, k);
          pose.torsoY   += lerp(3.0, -1.0, k);
          pose.torsoSX   = lerp(1.04, 0.96, k);
          pose.torsoSY   = lerp(0.955, 1.04, k);
          pose.torsoRot  = lerp(-0.22, 0.26, k);
          pose.headRot   = lerp(0.12, -0.14, k);
          // Sweep smoothly OVER THE TOP (+2.35 -> +5.25 = -1.03 forward-right!)
          pose.armF.rot  = lerp(2.35, 5.25, k);
          pose.armF.bend = lerp(-0.65, -0.08, k);  // elbow snaps open on impact!
          pose.wpnRot    = lerp(0.45, 1.45, k);    // blade follows through forward-down!
          pose.armB.rot  = lerp(-0.85, 0.55, k);
          pose.armB.bend = lerp(-0.55, -0.25, k);
          pose.legF.rot  = lerp(-0.26, -0.46, k);
          pose.legF.bend = lerp(0.36, 0.42, k);
          pose.legB.rot  = lerp(0.32, 0.54, k);
          pose.legB.bend = lerp(0.20, 0.14, k);
          pose.slashArc  = Math.sin(((u - 0.26) / 0.24) * Math.PI);
          pose.capeWave  = 1.45;
        } else if (u < 0.72) {
          // Weighty follow-through settle (keep continuous angle near -1.03)
          const k = easeInOutSine((u - 0.50) / 0.22);
          pose.torsoX    = lerp(9.0, 6.0, k);
          pose.torsoY   += lerp(-1.0, 2.2, k);
          pose.torsoSX   = lerp(0.96, 1.03, k);
          pose.torsoSY   = lerp(1.04, 0.97, k);
          pose.torsoRot  = lerp(0.26, 0.16, k);
          pose.headRot   = lerp(-0.14, -0.06, k);
          pose.armF.rot  = lerp(-1.03, -0.88, k);
          pose.armF.bend = lerp(-0.08, -0.22, k);
          pose.wpnRot    = lerp(1.45, 1.55, k);
          pose.armB.rot  = lerp(0.55, 0.30, k);
          pose.armB.bend = -0.26;
          pose.legF.rot  = -0.42; pose.legF.bend = 0.44;
          pose.legB.rot  = 0.48;  pose.legB.bend = 0.18;
        } else {
          // Silky recovery back to idle
          const k = easeInOutSine((u - 0.72) / 0.28);
          pose.torsoX    = lerp(6.0, 0, k);
          pose.torsoY   += lerp(2.2, 0, k);
          pose.torsoSX   = lerp(1.03, 1, k);
          pose.torsoSY   = lerp(0.97, 1, k);
          pose.torsoRot  = lerp(0.16, 0, k);
          pose.headRot   = lerp(-0.06, 0, k);
          pose.armF.rot  = lerp(-0.88, 0.12, k);
          pose.armF.bend = lerp(-0.22, -0.26, k);
          pose.wpnRot    = lerp(1.55, -0.45, k);
          pose.armB.rot  = lerp(0.30, -0.14, k);
          pose.armB.bend = lerp(-0.26, -0.20, k);
          pose.legF.rot  = lerp(-0.42, -0.05, k);
          pose.legF.bend = lerp(0.44, 0.09, k);
          pose.legB.rot  = lerp(0.48, 0.07, k);
          pose.legB.bend = lerp(0.18, 0.07, k);
        }
      }
    } else if (kind === "cast") {
      const pulse = 0.65 + 0.35 * Math.sin(t * 7 + seed);
      pose.torsoY   -= 2.6 + Math.sin(t * 4) * 1.2;
      pose.torsoRot  = -0.06;
      pose.armF.rot  = -1.05 + Math.sin(t * 4) * 0.08;
      pose.armF.bend = -0.42;
      pose.armB.rot  = -0.82;
      pose.armB.bend = -0.62;
      pose.wpnRot    = isDagger ? 2.65 : 1.12;
      pose.castGlow  = pulse;
    } else if (kind === "sit") {
      pose.sitFold   = 1;
      pose.torsoY    = P.torsoY + (P.id === "v2" ? 21 : P.id === "sd" ? 18.5 : 13.0) + breathe * 0.7;
      pose.torsoRot  = 0.04;
      pose.headRot   = breatheLag * 0.025;
      pose.armF.rot  = -0.22;
      pose.armF.bend = -0.52;
      if (isDagger) pose.wpnRot = 2.08;
      pose.armB.rot  = -0.32;
      pose.armB.bend = -0.46;
      // Natural folded seated legs: thighs forward & tucked cleanly under pelvis shorts, knees bent cleanly down!
      pose.legF.x   += 1.8;
      pose.legF.y   -= 1.5;
      pose.legB.x   += 1.0;
      pose.legB.y   -= 1.5;
      pose.legF.rot  = -1.24;
      pose.legF.bend = 1.18;
      pose.legB.rot  = -1.08;
      pose.legB.bend = 1.08;
      pose.shadowScale = 1.16;
    } else if (kind === "hurt") {
      pose._snappy = true;
      const rec = 1 - easeInQuad(u) * 0.55;
      pose.torsoX    = -6.5 * rec;
      pose.torsoY   += 2.5 * rec;
      pose.torsoRot  = -0.26 * rec;
      pose.headRot   = -0.22 * rec;
      pose.armF.rot  = -0.58 * rec;
      pose.armF.bend = -0.78 * rec;
      pose.armB.rot  = 0.48 * rec;
      pose.armB.bend = -0.52 * rec;
      pose.legF.rot  = -0.24 * rec; pose.legF.bend = 0.42 * rec;
      pose.legB.rot  = 0.28 * rec;  pose.legB.bend = 0.32 * rec;
      pose.hurtEye   = true;
      pose.hitFlash  = u < 0.28;
    } else if (kind === "die") {
      const buckle = clamp(u / 0.35, 0, 1);
      const fall   = easeInOutSine(clamp((u - 0.2) / 0.65, 0, 1));
      pose.torsoY   += 8 * buckle;
      pose.rootRot   = -1.50 * fall;
      pose.rootY     = 7 * fall;
      pose.armF.rot  = 0.55 * fall; pose.armF.bend = -0.45 * fall;
      pose.armB.rot  = -0.55 * fall; pose.armB.bend = -0.35 * fall;
      pose.legF.rot  = -0.35 * buckle * (1 - fall * 0.6);
      pose.legF.bend = 0.72 * buckle * (1 - fall * 0.55);
      pose.legB.bend = 0.48 * buckle * (1 - fall * 0.5);
      pose.hurtEye   = true;
      pose.shadowScale = 1 + 0.78 * fall;
    }
    if (P.id === "v2") tuneV2(pose, state, kind, u, breathe);
    return pose;
  }

  /* ---------- Beginner V2: guard stance, shield arm, second attack ----------
   * Arm angles: negative = forward / up. A blade in line with the forearm is wpnRot = PI.
   * ------------------------------------------------------------------------ */
  const keyed = (u, keys) => {           // keys: [time, value, value...] with an ease into each key
    let i = 1;
    while (i < keys.length - 1 && u > keys[i][0]) i++;
    const a = keys[i - 1], b = keys[i], x = clamp((u - a[0]) / (b[0] - a[0]), 0, 1), e = (b.ease || easeInOutSine)(x);
    return a.slice(1).map((v, n) => lerp(v, b[n + 1], e));
  };
  const K = (ease, ...v) => { v.ease = ease; return v; };
  //            time  armF.rot bend  wpnRot torsoX torsoRot headRot legF.rot bend legB.rot bend
  const V2_SLASH = [                       // cocks back past the hip, comes over the top (+2.75 -> +5.7 = -0.6)
    [0,           0.02, -1.02, 2.02,  0,   0,     0,    -0.05, 0.09, 0.07, 0.07],
    K(easeOutCubic, 0.28, 2.75, -0.55, 2.60, -5,  -0.18,  0.10, -0.30, 0.34, 0.24, 0.16),
    K(easeOutCubic, 0.50, 5.70, -0.12, 3.00,  9,   0.20, -0.10, -0.62, 0.46, 0.46, 0.12),
    [0.70,        5.95, -0.30, 3.05,  7,   0.14, -0.06, -0.54, 0.44, 0.40, 0.16],
    [1,           6.303, -1.02, 2.02, 0,   0,     0,    -0.05, 0.09, 0.07, 0.07],
  ];
  // Sword (blade angle = arm + bend + wpnRot, 0 = straight up, positive = towards the front). The blade stays in line
  // with the forearm through both swings; the arm goes once round (+-2 PI), so every key continues the last one.
  const SW = [0.30, -0.62, -0.28];           // idle arm, bend, blade: held low beside the hip, blade up behind the shoulder
  const V2_CLEAVE = [                        // over the head and down in front
    [0,           SW[0], SW[1], SW[2],             0,    0,     0,    -0.05, 0.09, 0.07, 0.07],
    K(easeOutCubic, 0.28, 2.60, -0.55, -2.90,     -5,   -0.20,  0.10, -0.26, 0.36, 0.32, 0.20),
    K(easeOutCubic, 0.50, 5.25, -0.10, -3.12,     10,    0.24, -0.12, -0.62, 0.46, 0.50, 0.12),
    [0.70,        5.45, -0.22, -3.10,              8,    0.17, -0.08, -0.54, 0.44, 0.44, 0.16],
    [1,           SW[0] + TAU, SW[1], SW[2] - TAU, 0,    0,     0,    -0.05, 0.09, 0.07, 0.07],
  ];
  const V2_RISE = [                          // from behind the hip, up and forward
    [0,           SW[0], SW[1], SW[2],             0,    0,     0,    -0.05, 0.09, 0.07, 0.07],
    K(easeOutCubic, 0.28, 1.15, -0.45, -3.00,     -4,    0.10,  0.02, -0.30, 0.44, 0.26, 0.30),
    K(easeOutCubic, 0.50, -1.95, -0.10, -3.14,     9,   -0.04, -0.04, -0.58, 0.40, 0.48, 0.10),
    [0.70,       -2.05, -0.22, -3.20,              7,   -0.03, -0.02, -0.50, 0.40, 0.42, 0.14],
    [1,           SW[0], SW[1], SW[2] - TAU,       0,    0,     0,    -0.05, 0.09, 0.07, 0.07],
  ];
  // Death Warden's scythe: the third value is the tilt of the shaft itself (0 = upright, blade over the head; positive = forward and down)
  const SC = [0.12, -0.40, -0.14];
  const V2_REAP = [                          // from behind the shoulder, over the head and down in front
    [0,           SC[0], SC[1], SC[2],        0,    0,     0,    -0.05, 0.09, 0.07, 0.07],
    K(easeOutCubic, 0.28, 2.40, -0.60, -0.95, -5,   -0.20,  0.10, -0.26, 0.36, 0.32, 0.20),
    K(easeOutCubic, 0.50, 5.15, -0.15, 1.20,  10,    0.24, -0.12, -0.62, 0.46, 0.50, 0.12),
    [0.70,        5.30, -0.25, 1.28,          8,    0.17, -0.08, -0.54, 0.44, 0.44, 0.16],
    [1,           SC[0] + TAU, SC[1], SC[2],  0,    0,     0,    -0.05, 0.09, 0.07, 0.07],
  ];
  const V2_SWEEP = [                         // arm low: drawn back past the hip, then swept out in front
    [0,           SC[0], SC[1], SC[2],        0,    0,     0,    -0.05, 0.09, 0.07, 0.07],
    K(easeOutCubic, 0.28, 0.95, -0.50, -1.10, -4,   -0.10,  0.06, -0.30, 0.44, 0.26, 0.30),
    K(easeOutCubic, 0.50, -1.25, -0.10, 1.05,  9,    0.12, -0.08, -0.58, 0.40, 0.48, 0.10),
    [0.70,       -1.15, -0.20, 1.12,          7,    0.09, -0.05, -0.50, 0.40, 0.42, 0.14],
    [1,           SC[0], SC[1], SC[2],        0,    0,     0,    -0.05, 0.09, 0.07, 0.07],
  ];
  function tuneV2(pose, state, kind, u, breathe) {
    if (state.weaponId === "scythe_warden" && kind !== "die") {
      let tilt = SC[2];
      if (kind === "attack") {
        const v = keyed(u, state.atk ? V2_SWEEP : V2_REAP);
        [pose.armF.rot, pose.armF.bend, tilt, pose.torsoX, pose.torsoRot, pose.headRot, pose.legF.rot, pose.legF.bend, pose.legB.rot, pose.legB.bend] = v;
        pose.torsoSX = pose.torsoSY = 1;
        pose.thrustFx = 0;
        pose.slashArc = Math.sin(clamp((u - 0.28) / 0.34, 0, 1) * Math.PI);
      } else if (kind === "walk") {
        const s = Math.sin(state.phase || 0);
        pose.armF.rot = 0.16 + s * 0.18; pose.armF.bend = -0.40 - s * 0.06; tilt += s * 0.05;
      } else if (kind === "cast") tilt = 0.30;
      else if (kind === "sit") tilt = -1.22;                 // laid back, clear of the ground
      else if (kind === "hurt") tilt = -0.55;
      else { pose.armF.rot = SC[0] + breathe * 0.03; pose.armF.bend = SC[1] - breathe * 0.04; }
      pose.wpnRot = tilt - pose.armF.rot - pose.armF.bend;
    }
    if (state.weaponKind === "magic" || state.weaponKind === "bow") {
      // staff, mace, bow: lean = tilt of the weapon itself (0 = upright, positive = towards the front), whatever the arm does
      const bow = state.weaponKind === "bow", rest = bow ? -0.24 : -0.44;
      const tall = state.weaponId === "staff_crystal";       // the costume staff is about 1.6 times as tall as the hero, with a wide head
      let lean = tall ? rest - 0.16 : rest;
      if (kind === "walk") {                                 // small swing, or the head of the staff passes in front of the face
        const s = Math.sin(state.phase || 0);
        pose.armF.rot = 0.16 + s * 0.22; pose.armF.bend = -0.30 - s * 0.06; lean += s * 0.06;
      }
      else if (kind === "cast") lean = bow ? 0.70 : 0.36;    // forward, clear of the face
      else if (kind === "sit") lean = bow ? -1.15 : tall ? -1.05 : -0.80;      // clear of the ground and the face
      else if (kind === "hurt") lean = bow ? 0.5 : -1.0;
      else if (kind === "attack" && bow) {                   // bow arm straight ahead, the far hand pulls the string
        const up = easeOutCubic(clamp(u / 0.16, 0, 1)) * (1 - easeInOutSine(clamp((u - 0.80) / 0.20, 0, 1))), d = pose.bowDraw;
        pose.armF.rot = lerp(0.12, -1.46, up); pose.armF.bend = lerp(-0.26, -0.08, up);
        pose.armB.rot = lerp(-0.14, lerp(-1.25, 0.35, d), up); pose.armB.bend = lerp(-0.20, lerp(-0.25, -1.95, d), up);
        lean = lerp(rest, 0.02, up) - pose.torsoRot;
      } else if (kind === "attack") {                         // the head of the staff goes round the face: tilted forward while the arm is up, back before it comes down
        const c = pose.castGlow, up = easeInOutSine(clamp((c - 0.35) / 0.4, 0, 1));
        pose.armF.rot = lerp(0.12, -1.30, up); pose.armF.bend = lerp(-0.26, -0.30, up);
        lean = lerp(rest, 0.42, up);
        pose.castGlow = up * c;
      }
      pose.wpnRot = lean - pose.armF.rot - pose.armF.bend;
    }
    if (state.weaponId === "greatsword") {
      if (kind === "attack") {
        const v = keyed(u, state.atk ? V2_RISE : V2_CLEAVE);
        [pose.armF.rot, pose.armF.bend, pose.wpnRot, pose.torsoX, pose.torsoRot, pose.headRot, pose.legF.rot, pose.legF.bend, pose.legB.rot, pose.legB.bend] = v;
        pose.torsoSX = pose.torsoSY = 1;
        pose.thrustFx = 0;
        pose.slashArc = Math.sin(clamp((u - 0.28) / 0.34, 0, 1) * Math.PI);
      } else if (kind === "idle" || kind === "blink") {
        pose.armF.rot = SW[0] + breathe * 0.03; pose.armF.bend = SW[1] - breathe * 0.04; pose.wpnRot = SW[2];
      } else if (kind === "walk") {
        const s = Math.sin(state.phase || 0);
        pose.armF.rot = SW[0] + s * 0.20; pose.armF.bend = SW[1] - s * 0.06; pose.wpnRot = SW[2] - s * 0.09;
      } else if (kind === "sit") {
        pose.armF.rot = 0.30; pose.armF.bend = -0.55; pose.wpnRot = -0.35;
      } else if (kind === "hurt") pose.wpnRot = 0.35;
      else if (kind === "cast") pose.wpnRot = 2.15;   // blade forward, clear of the face
    }
    if (kind === "attack" && state.weaponKind === "dagger" && state.atk) {
      const v = keyed(u, V2_SLASH);
      pose.armF.rot = v[0]; pose.armF.bend = v[1]; pose.wpnRot = v[2];
      pose.torsoX = v[3]; pose.torsoRot = v[4]; pose.headRot = v[5];
      pose.torsoSX = pose.torsoSY = 1;
      pose.legF.rot = v[6]; pose.legF.bend = v[7]; pose.legB.rot = v[8]; pose.legB.bend = v[9];
      pose.thrustFx = 0;
      pose.slashArc = Math.sin(clamp((u - 0.28) / 0.34, 0, 1) * Math.PI);
    }
    if (state.shield && kind !== "die") {
      // shield up in front; pulled in on the wind-up, dropped back a little on the strike
      const strike = kind === "attack" ? Math.sin(clamp((u - 0.2) / 0.6, 0, 1) * Math.PI) : 0;
      const sway = kind === "walk" ? Math.sin(state.phase || 0) * 0.12 : breathe * 0.04;
      pose.armB.rot  = (kind === "hurt" ? -0.85 : -0.45) + sway + strike * 0.35;
      pose.armB.bend = (kind === "sit" ? -0.55 : -0.80) - sway * 0.5;
    }
    if (kind === "attack") {
      pose._speed = 60;                        // swings last ~0.34 s: follow the keys closely
      if (!state.atk && state.weaponId !== "greatsword" && state.weaponId !== "scythe_warden") pose.legF.rot -= 0.14;   // the art stands with the near leg set back
    }
    if (kind === "walk") {                     // the art stands with its legs set back and apart
      pose.legF.rot -= 0.20; pose.legB.rot -= 0.08;
      pose.legF.x += 1.6; pose.legB.x -= 1.4;
    } else if (kind === "sit") {               // on the ground, legs out in front
      pose.torsoY = -7.5 + breathe * 0.4;
      pose.legF.rot = -2.05; pose.legF.bend = 1.02;
      pose.legB.rot = -1.90; pose.legB.bend = 0.72;
    }
    if (kind === "walk" || kind === "attack" || kind === "cast" || kind === "hurt") {
      // drop or lift the hips until the lower sole is exactly on the ground
      const P = PROPORTIONS.v2, ct = Math.cos(pose.torsoRot), st = Math.sin(pose.torsoRot);
      let low = -1e9;
      for (const k in P.feet) {
        const L = pose[k], [kn, ...pts] = P.feet[k], c1 = Math.cos(L.rot), s1 = Math.sin(L.rot), c2 = Math.cos(L.rot + L.bend), s2 = Math.sin(L.rot + L.bend);
        for (const q of pts) {
          const dx = q[0] - kn[0], dy = q[1] - kn[1];
          const x = L.x + kn[0] * c1 - kn[1] * s1 + dx * c2 - dy * s2, y = L.y + kn[0] * s1 + kn[1] * c1 + dx * s2 + dy * c2;
          low = Math.max(low, x * st + y * ct - (P.rest[k][1] + q[1]));
        }
      }
      // walking: follow the soles only partly (they stay within ~1 px of the ground), or the whole body jolts at every step
      pose.torsoY = P.torsoY - (kind === "walk" ? 0.19 + (low - 0.19) * 0.3 : low);
    }
  }

  /* ---------- Individual Slot Renderers (2.5D Shaded) ---------- */

  function drawAura(ctx, id, layer, P, t, seed) {
    if (!id || id === "none") return;
    ctx.save();
    const cy = P.torsoY - P.torsoH * 0.35;
    if (id === "aura_warden_smoke") {
      const count = 8;
      for (let i = 0; i < count; i++) {
        const isFront = i % 2 === 1;
        if ((layer === "front") !== isFront) continue;
        const life = (t * 0.65 + i / count + seed) % 1;
        const ang = (i / count) * TAU + t * 0.6;
        const rx = Math.cos(ang) * (16 + life * 10);
        const ry = -4 - life * 44;
        const r = (6.5 - life * 4.5) * (0.8 + 0.2 * Math.sin(t * 4 + i));
        if (P.id === "v2") {                                  // painted cloak: soft purple wisps instead of flat puffs
          const R = Math.max(3, r * 1.9), g = ctx.createRadialGradient(rx, ry, 0, rx, ry, R), a = Math.sin(life * Math.PI) * 0.5;
          g.addColorStop(0, `rgba(104,58,140,${a})`); g.addColorStop(1, "rgba(104,58,140,0)");
          ctx.fillStyle = g; ctx.fillRect(rx - R, ry - R, R * 2, R * 2);
          continue;
        }
        ctx.fillStyle = `rgba(62,48,92,${(1 - life) * 0.45})`;
        ctx.beginPath();
        ctx.arc(rx, ry, Math.max(1.5, r), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const colMap = {
      aura_faint:  ["rgba(195,220,255,", "#d6ecff"],
      aura_battle: ["rgba(255,95,85,",   "#ff9070"],
      aura_wind:   ["rgba(110,235,180,", "#a8ffe0"],
      aura_mana:   ["rgba(175,120,255,", "#d8b4ff"],
      aura_holy:   ["rgba(255,225,120,", "#fff4b8"],
    };
    const [rgba, spark] = colMap[id] || colMap.aura_faint;

    if (layer === "back") {
      const pulse = 0.88 + 0.12 * Math.sin(t * 3.5 + seed);
      const auraGlow = getBakedSprite("ag|" + id, -46, -50, 92, 100, (bctx) => {
        const rg = bctx.createRadialGradient(0, 0, 4, 0, 0, 44);
        rg.addColorStop(0, rgba + "0.38)");
        rg.addColorStop(0.6, rgba + "0.14)");
        rg.addColorStop(1, rgba + "0)");
        bctx.fillStyle = rg;
        bctx.beginPath();
        bctx.ellipse(0, 0, 42, 48, 0, 0, TAU);
        bctx.fill();
      });
      ctx.save();
      ctx.translate(0, cy);
      ctx.scale(pulse, pulse);
      blitBaked(ctx, auraGlow);
      ctx.restore();

      // Ground rune ring
      ctx.strokeStyle = rgba + "0.55)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -1, 24 * pulse, 7.5 * pulse, 0, 0, TAU);
      ctx.stroke();
    } else {
      // Rising front particles
      ctx.fillStyle = spark;
      for (let i = 0; i < 6; i++) {
        const life = (t * 0.75 + i / 6 + seed * 0.3) % 1;
        const x = Math.sin(life * 5 + i * 2.1) * 20;
        const y = -4 - life * (Math.abs(P.headY) + 18);
        ctx.globalAlpha = Math.sin(life * Math.PI) * 0.85;
        ctx.beginPath();
        ctx.arc(x, y, 2.2 * (1 - life * 0.4), 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBackPiece(ctx, id, P, pose, t, customImg) {
    if (customImg) {
      if (customImg.pair) {
        // Draw far wing (mirrored right, slightly smaller/dimmer) + near wing (left)
        const flap = pose.wingFlap * 0.22;
        ctx.save();
        ctx.translate(4, -P.torsoH * 0.72);
        ctx.scale(-0.76, 0.76);
        ctx.rotate(-0.18 + flap);
        ctx.globalAlpha = 0.88;
        drawImagePart(ctx, customImg);
        ctx.restore();

        ctx.save();
        ctx.translate(-4, -P.torsoH * 0.72);
        ctx.rotate(-0.18 + flap);
        drawImagePart(ctx, customImg);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.rotate(pose.wingFlap * 0.14);
      drawImagePart(ctx, customImg);
      ctx.restore();
      return;
    }
    if (!id || id === "none") return;
    ctx.save();
    const s = P.wingScale;
    const flap = pose.wingFlap;
    const wave = pose.capeWave;

    if (id === "cape_red" || id === "cape_green") {
      const capeSpr = getBakedSprite("bk|" + id + "|" + P.id, -32, -P.torsoH - 6, 44, P.torsoH + 30, (bctx) => {
        const c1 = id === "cape_red" ? "#e0444a" : "#4ea854";
        const c2 = id === "cape_red" ? "#8b1c2e" : "#225832";
        bctx.beginPath();
        bctx.moveTo(-4, -P.torsoH * 0.75);
        bctx.quadraticCurveTo(-18, -P.torsoH * 0.1, -24, 16);
        bctx.lineTo(-10, 13);
        bctx.lineTo(2, 17);
        bctx.quadraticCurveTo(6, -P.torsoH * 0.2, 5, -P.torsoH * 0.75);
        bctx.closePath();
        strokeFill(bctx, gradV(bctx, -P.torsoH, 18, c1, c2), OL, 1.6);
      });
      ctx.translate(0, -P.torsoH * 0.75);
      ctx.rotate(wave * 0.08);
      ctx.translate(0, P.torsoH * 0.75);
      blitBaked(ctx, capeSpr);
    } else if (id === "wings_light") {
      // Original REO SVG "Wings of Pure Light" (3 feather tiers + root band + gold horn + star crest)
      const { layers, crestImg, VB, DEG } = LIGHT_WINGS_SVG;
      const wk = (P.id === "sd" ? 1.52 : 1.24);
      const ph = (t * 0.55) % 1;
      const fl = Math.sin(ph * TAU);
      const tierRot = tierIdx => (13 * fl + (tierIdx === 0 ? 4 * Math.sin((ph - 0.12) * TAU) : tierIdx === 1 ? 2 * Math.sin((ph - 0.06) * TAU) : 0)) * DEG;

      // Subtle center golden star-arc crest peeking behind shoulders
      if (crestImg && crestImg.complete && crestImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(-1, -P.torsoH * 0.72 - fl * 0.9);
        ctx.scale(wk, wk);
        ctx.drawImage(crestImg, -11, -20, 22, 28);
        ctx.restore();
      }

      const drawSvgWing = (dirX, sxK, syK, rotBias, alphaK) => {
        ctx.save();
        ctx.translate(-3.5 * dirX, -P.torsoH * 0.72 - fl * 0.8);
        ctx.scale(dirX * wk * sxK, wk * syK);
        ctx.rotate(rotBias);
        ctx.globalAlpha = alphaK;
        for (let i = 0; i < layers.length; i++) {
          const im = layers[i].img;
          if (!im || !im.complete || im.naturalWidth === 0) continue;
          const th = tierRot(layers[i].tier);
          ctx.save();
          ctx.rotate(th);
          ctx.drawImage(im, VB[0], VB[1], VB[2], VB[3]);
          ctx.restore();
        }
        ctx.restore();
      };
      // Far wing (peeking right in 3/4 view, slightly foreshortened for depth) + Near wing (sweeping left)
      drawSvgWing(1,  0.84, 0.92, -0.05, 0.92);
      drawSvgWing(-1, 1.0,  1.0,   0.04, 1.0);
    } else if (id === "wings_chains") {
      const chainSpr = getBakedSprite("bk|wings_chains", -54, -44, 62, 74, (bctx) => {
        const angles = [-0.75, -0.45, -0.15, 0.18];
        angles.forEach((a0, idx) => {
          const len = 28 + (idx === 1 ? 8 : idx === 0 ? 4 : -2);
          bctx.save();
          bctx.rotate(a0);
          for (let k = 0; k < 6; k++) {
            const lx = -k * (len / 6) - 4;
            const ly = Math.sin(k * 0.7 + idx) * 2.0 + k * 0.7;
            bctx.beginPath();
            bctx.ellipse(lx, ly, 4.2, k % 2 ? 2.1 : 3.2, 0.2, 0, TAU);
            strokeFill(bctx, k % 2 ? "#59607a" : "#8992b0", "#191b28", 1.3);
          }
          bctx.fillStyle = "#c98bff";
          bctx.beginPath();
          bctx.arc(-len - 4, 4, 2.2, 0, TAU);
          bctx.fill();
          bctx.restore();
        });
      });
      const drawChains = (dirX, scaleK) => {
        ctx.save();
        ctx.translate(-2 * dirX, -P.torsoH * 0.6);
        ctx.scale(dirX * s * scaleK, s * scaleK);
        ctx.rotate(Math.sin(t * 2.8) * 0.10);
        blitBaked(ctx, chainSpr);
        ctx.restore();
      };
      drawChains(-1, 0.72);
      drawChains(1, 1.0);
    } else if (id === "wings_bat") {
      const batSpr = getBakedSprite("bk|wings_bat", -42, -28, 48, 44, (bctx) => {
        bctx.beginPath();
        bctx.moveTo(0, 0);
        bctx.quadraticCurveTo(-16, -22, -34, -12);
        bctx.quadraticCurveTo(-24, -2, -26, 7);
        bctx.quadraticCurveTo(-16, 0, -14, 10);
        bctx.quadraticCurveTo(-6, 3, 0, 6);
        bctx.closePath();
        strokeFill(bctx, gradDiag(bctx, 0, -18, -32, 10, "#5a3276", "#311948", "#1a0d2a"), "#140920", 1.5);
      });
      const drawBat = (dirX, scaleK) => {
        ctx.save();
        ctx.translate(-2 * dirX, -P.torsoH * 0.65);
        ctx.scale(dirX * s * scaleK, s * scaleK);
        ctx.rotate(-0.15 + flap * 0.26);
        blitBaked(ctx, batSpr);
        ctx.restore();
      };
      drawBat(-1, 0.75);
      drawBat(1, 1.0);
    }
    ctx.restore();
  }

  function drawLegAndFoot(ctx, legId, footId, P, isBack, customLeg, customFoot, customLegFull, kneeBend = 0, useBake = false, suitKey = "royal") {
    ctx.save();

    if (customLegFull) {
      drawImagePart(ctx, customLegFull);
      ctx.restore();
      return;
    }

    const half = P.legLen * 0.48;
    const sk = (!legId || legId === "pants_trav") ? suitKey : "";

    if (useBake && !customLeg && !customFoot) {
      const uKey = "lu|" + P.id + "|" + (legId || "pants_trav") + "|" + sk + "|" + (isBack ? 1 : 0);
      const lKey = "ll|" + P.id + "|" + (legId || "pants_trav") + "|" + sk + "|" + (footId || "boots_trav") + "|" + (isBack ? 1 : 0);
      const upperSpr = getBakedSprite(uKey, -12, -10, 24, half + 20, (bctx) => {
        drawLegUpperRaw(bctx, legId, P, suitKey);
      }, isBack);
      const lowerSpr = getBakedSprite(lKey, -14, -12, 38, half + 26, (bctx) => {
        drawLegLowerRaw(bctx, legId, footId, P, false, suitKey);
      }, isBack);
      blitBaked(ctx, upperSpr);
      ctx.translate(0, half);
      if (kneeBend) ctx.rotate(kneeBend);
      blitBaked(ctx, lowerSpr);
      ctx.restore();
      return;
    }

    if (customLeg) drawImagePart(ctx, customLeg);
    else drawLegUpperRaw(ctx, legId, P, suitKey);

    ctx.translate(0, half);
    if (kneeBend) ctx.rotate(kneeBend);

    if (!customLeg && !customFoot) {
      drawLegLowerRaw(ctx, legId, footId, P, false, suitKey);
    } else {
      if (!customLeg) drawLegLowerRaw(ctx, legId, null, P, true, suitKey);
      ctx.translate(1.2, half + 0.5);
      if (customFoot) drawImagePart(ctx, customFoot);
    }
    ctx.restore();
  }

  function drawLegUpperRaw(ctx, legId, P, suitKey = "royal") {
    const sp = getOutfitPal(suitKey).pants;
    const legPal = {
      none:           ["#ffe0c8", "#d89c78", null],
      pants_trav:     [sp[0], sp[1], null],
      greaves_plate:  ["#5a5678", "#2d2a44", ["#ffffff", "#cfd8ec", "#6b7696"]],
      leggings_scout: ["#7d5d43", "#3e2b1d", ["#8c6442", "#523620"]],
      skirt_mage:     ["#7a54b2", "#3a1e64", ["#b482f0", "#5a3298"]],
      skirt_cleric:   ["#ffffff", "#d2d0e4", ["#fff5c4", "#d4a030"]],
    };
    const pal = legPal[legId] || legPal.pants_trav;
    const half = P.legLen * 0.48;
    const lw = P.legW;
    drawCapsule(ctx, 0, -3, half + 2.5, lw * 1.06, gradDiag(ctx, -lw * 0.5, 0, lw * 0.6, half, pal[0], pal[1]), OL, 1.5);
  }

  function drawLegLowerRaw(ctx, legId, footId, P, skipFoot = false, suitKey = "royal") {
    const sp = getOutfitPal(suitKey).pants;
    const legPal = {
      none:           ["#ffe0c8", "#d89c78", null],
      pants_trav:     [sp[0], sp[1], null],
      greaves_plate:  ["#5a5678", "#2d2a44", ["#ffffff", "#cfd8ec", "#6b7696"]],
      leggings_scout: ["#7d5d43", "#3e2b1d", ["#8c6442", "#523620"]],
      skirt_mage:     ["#7a54b2", "#3a1e64", ["#b482f0", "#5a3298"]],
      skirt_cleric:   ["#ffffff", "#d2d0e4", ["#fff5c4", "#d4a030"]],
    };
    const pal = legPal[legId] || legPal.pants_trav;
    const half = P.legLen * 0.48;
    const lw = P.legW;

    const shinG = pal[2]
      ? gradDiag(ctx, -lw * 0.5, 0, lw * 0.6, half, pal[2][0], pal[2][1], pal[2][2] || pal[2][1])
      : gradDiag(ctx, -lw * 0.5, 0, lw * 0.6, half, pal[0], pal[1]);
    drawCapsule(ctx, 0, -2.5, half + 2, lw * 0.94, shinG, OL, 1.5);

    if (legId === "greaves_plate") {
      ctx.beginPath();
      ctx.moveTo(-lw * 0.62, -3.5);
      ctx.quadraticCurveTo(1, -6.8, lw * 0.68, -3.0);
      ctx.lineTo(lw * 0.56, 3.8);
      ctx.quadraticCurveTo(1, 6.2, -lw * 0.54, 3.6);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -4, -5, 5, 5, "#ffffff", "#cfd8ec", "#6c7696"), OL, 1.3);
      ctx.strokeStyle = "#f2c652"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-lw * 0.4, -2.2); ctx.quadraticCurveTo(1, -4.0, lw * 0.45, -2.0); ctx.stroke();
    } else if (legId !== "none") {
      ctx.beginPath();
      ctx.ellipse(0.6, 0, lw * 0.46, 3.0, 0, 0, TAU);
      ctx.fillStyle = pal[0];
      ctx.fill();
    }

    if (skipFoot) return;
    ctx.save();
    ctx.translate(1.2, half + 0.5);
    const footPal = {
      none:           ["#ffe0c8", "#d49876", "#c28064"],
      boots_trav:     ["#b87c4c", "#744424", "#f0c868"],
      sabatons_plate: ["#eef3fc", "#7b86a4", "#f2c652"],
      boots_swift:    ["#74b45a", "#36622c", "#d8b468"],
      slippers_mage:  ["#9664d8", "#442278", "#f5d472"],
      sandals_holy:   ["#fff6cc", "#c8922c", "#ffffff"],
    };
    const [fc1, fc2, trim] = footPal[footId] || footPal.boots_trav;
    ctx.beginPath();
    ctx.moveTo(-lw * 0.54, -4.5);
    ctx.lineTo(lw * 0.46, -4.5);
    ctx.quadraticCurveTo(P.footW * 0.92, -3.2, P.footW * 0.88, 2.2);
    ctx.quadraticCurveTo(P.footW * 0.3, 4.6, -lw * 0.58, 2.8);
    ctx.closePath();
    strokeFill(ctx, gradDiag(ctx, -4, -4, 8, 4, fc1, fc2), OL, 1.5);
    ctx.strokeStyle = "#241933"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-lw * 0.48, 2.4); ctx.lineTo(P.footW * 0.78, 2.4); ctx.stroke();
    if (footId !== "none") {
      roundRectPath(ctx, -lw * 0.58, -6.2, lw * 1.16, 3.6, 1.6);
      strokeFill(ctx, trim, OL, 1.1);
    }
    ctx.restore();
  }

  function drawTorso(ctx, bodyId, legId, sex, skin, P, pose, customBody, suitKey = "royal") {
    ctx.save();
    if (customBody) {
      drawImagePart(ctx, customBody);
      ctx.restore();
      return;
    }

    const w = P.torsoW;
    const h = P.torsoH;
    const topY = -h;

    if (bodyId === "cloak_warden") {
      // Floating dark smoke cloak with tattered hem, iron belt & hanging chain
      const sway = pose.capeWave * 3.5;
      ctx.beginPath();
      ctx.moveTo(-w * 0.58, topY);
      ctx.lineTo(w * 0.58, topY);
      ctx.quadraticCurveTo(w * 0.86, -h * 0.12, w * 0.96 + sway * 0.4, P.legLen - 2);
      ctx.lineTo(w * 0.40 + sway * 0.4, P.legLen - 7);
      ctx.lineTo(0 + sway * 0.3, P.legLen);
      ctx.lineTo(-w * 0.45 + sway * 0.3, P.legLen - 6);
      ctx.lineTo(-w * 1.02 + sway * 0.5, P.legLen - 1);
      ctx.quadraticCurveTo(-w * 0.88, -h * 0.12, -w * 0.58, topY);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, topY, P.legLen, "#4c4268", "#27203a", "#141022"), "#0e0a18", 1.7);
      // Mantle collar + iron buckle + glowing ruby
      ctx.beginPath();
      ctx.ellipse(0, topY + 2, w * 0.84, 6.2, 0, 0, TAU);
      strokeFill(ctx, gradV(ctx, topY - 4, topY + 8, "#645886", "#2e2644"), "#141022", 1.5);
      roundRectPath(ctx, -w * 0.56, -h * 0.34, w * 1.12, 4.8, 2);
      strokeFill(ctx, "#352e4a", "#0e0a18", 1.3);
      ctx.fillStyle = "#ff3c58";
      ctx.beginPath(); ctx.arc(3.5, -h * 0.34 + 2.4, 2.6, 0, TAU); ctx.fill();
      ctx.restore();
      return;
    }

    // Studio-detailed 5-Job Palettes (Beginner tunic adapts to chosen 10-pair outfit palette!)
    const begPal = getOutfitPal(suitKey);
    const bodyMap = {
      tunic_beg:    { c1: begPal.c1, c2: begPal.c2, c3: begPal.c3, trim: begPal.trim, belt: begPal.belt, sub: begPal.sub },
      plate_red:    { c1: "#ffffff", c2: "#cfd8ee", c3: "#6b7798", trim: "#d83044", belt: "#56202a", gold: "#f2c652", armor: true },
      vest_ranger:  { c1: "#74be62", c2: "#357038", c3: "#1e4624", trim: "#e6c474", belt: "#6e4220", leather: "#8e5832" },
      robe_caster:  { c1: "#a670e4", c2: "#582c98", c3: "#2c1354", trim: "#f6d676", belt: "#421e74", robe: true },
      vestment_sup: { c1: "#ffffff", c2: "#e2e6f5", c3: "#b2b8d4", trim: "#f2c44c", belt: "#d49824", robe: true },
      cyber_jacket: { c1: "#4c547a", c2: "#262b44", c3: "#141728", trim: "#46f0dc", belt: "#ff5ca8" },
    };
    const pal = bodyMap[bodyId] || bodyMap.tunic_beg;

    const waistW = sex === "f" ? w * 0.44 : w * 0.50;
    const isSkirt = pal.robe || legId === "skirt_mage" || legId === "skirt_cleric" || pal.armor;
    const hemW = pal.robe ? w * 0.80 : isSkirt ? w * 0.72 : w * 0.58;
    const hemY = pal.robe ? 14 : pal.armor ? 11 : isSkirt ? 10 : 5;

    // 1. Base Neck Collar / Mantle
    ctx.beginPath();
    ctx.ellipse(1.0, topY + 2.5, w * 0.52, 4.8, 0, 0, TAU);
    strokeFill(ctx, pal.armor ? pal.trim : pal.trim, OL, 1.3);

    // 2. Sculpted 2.5D Upper Torso & Lower Tunic/Skirt
    ctx.beginPath();
    ctx.moveTo(-w * 0.50, topY + 2);
    ctx.quadraticCurveTo(0, topY - 2.5, w * 0.50, topY + 2);
    ctx.lineTo(waistW, -h * 0.26);
    ctx.lineTo(hemW, hemY);
    ctx.quadraticCurveTo(1, hemY + 4.5, -hemW, hemY);
    ctx.lineTo(-waistW, -h * 0.26);
    ctx.closePath();
    strokeFill(ctx, gradDiag(ctx, -w * 0.5, topY, w * 0.65, hemY, pal.c1, pal.c2, pal.c3), OL, 1.7);

    // 3. Job-Specific Signature Details (makes all 5 REO classes instantly recognizable!)
    if (pal.armor) {
      // Fighter: Crimson skirt under layered steel tassets + gold chest filigree + bevel ridge
      ctx.beginPath();
      ctx.moveTo(-waistW, -h * 0.24);
      ctx.lineTo(waistW, -h * 0.24);
      ctx.lineTo(hemW, hemY);
      ctx.quadraticCurveTo(1, hemY + 4.2, -hemW, hemY);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -h * 0.24, hemY + 4, "#e83c4c", "#821426"), OL, 1.5);
      // Left & Right Steel Tassets
      ctx.beginPath(); ctx.moveTo(-waistW - 1, -h * 0.22); ctx.lineTo(-2, -h * 0.20); ctx.lineTo(-4, hemY - 1); ctx.lineTo(-hemW - 1, hemY - 2); ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -hemW, -h * 0.2, -2, hemY, "#ffffff", "#98a4c0"), OL, 1.3);
      ctx.beginPath(); ctx.moveTo(6, -h * 0.20); ctx.lineTo(waistW + 1, -h * 0.22); ctx.lineTo(hemW + 1, hemY - 2); ctx.lineTo(7, hemY - 1); ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, 6, -h * 0.2, hemW, hemY, "#e4ebf8", "#74809e"), OL, 1.3);
      // Center gold-bordered crimson tabard
      ctx.beginPath(); ctx.moveTo(-1, -h * 0.20); ctx.lineTo(6.5, -h * 0.20); ctx.lineTo(7.5, hemY + 2.5); ctx.lineTo(-2, hemY + 2.5); ctx.closePath();
      strokeFill(ctx, "#d83044", pal.gold, 1.3);
      // Specular chest bevel + diamond crest
      ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(2.5, topY + 4); ctx.lineTo(3.2, -h * 0.34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, topY + 6); ctx.lineTo(7.5, topY + 11); ctx.lineTo(3, topY + 16.5); ctx.lineTo(-1.5, topY + 11); ctx.closePath();
      strokeFill(ctx, pal.trim, pal.gold, 1.3);
      // Sculpted Steel Pauldrons (3/4 near + far)
      ctx.beginPath(); ctx.ellipse(-w * 0.52, topY + 6, 6.8, 5.2, -0.35, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, -w * 0.7, topY + 1, -w * 0.2, topY + 11, "#ffffff", "#98a4c0", "#586280"), OL, 1.4);
      ctx.beginPath(); ctx.ellipse(w * 0.48, topY + 6, 5.6, 4.6, 0.35, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, w * 0.2, topY + 1, w * 0.7, topY + 11, "#dce4f4", "#727e9c"), OL, 1.3);
    } else if (bodyId === "tunic_beg") {
      // Beginner: Accent front vest lapel + diagonal leather adventurer strap + trim
      ctx.beginPath(); ctx.moveTo(-2, topY + 4); ctx.lineTo(6.5, topY + 4); ctx.lineTo(7.5, hemY + 2); ctx.lineTo(-1, hemY + 2); ctx.closePath();
      strokeFill(ctx, pal.sub, pal.trim, 1.2);
      ctx.strokeStyle = pal.belt; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-w * 0.38, topY + 3); ctx.lineTo(waistW * 0.85, -h * 0.28); ctx.stroke();
      ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-hemW + 1, hemY - 0.5); ctx.quadraticCurveTo(1, hemY + 3.5, hemW - 1, hemY - 0.5); ctx.stroke();
    } else if (bodyId === "vest_ranger") {
      // Ranger: Diagonal brown leather chest harness + gold leaf clasp + scout hem
      ctx.strokeStyle = pal.leather; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(-w * 0.42, topY + 3); ctx.lineTo(waistW * 0.9, -h * 0.30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.38, topY + 3); ctx.lineTo(-waistW * 0.8, -h * 0.30); ctx.stroke();
      ctx.beginPath(); ctx.arc(2.5, topY + 12, 3.2, 0, TAU);
      strokeFill(ctx, pal.trim, "#4c3208", 1.1);
      ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-hemW + 1, hemY - 1); ctx.quadraticCurveTo(1, hemY + 3.5, hemW - 1, hemY - 1); ctx.stroke();
    } else if (bodyId === "robe_caster") {
      // Spellcaster: Ornate gold filigree V-trim + glowing cyan-violet arcane brooch + starry hem
      ctx.strokeStyle = pal.trim; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-w * 0.35, topY + 3); ctx.lineTo(2.5, -h * 0.32); ctx.lineTo(w * 0.40, topY + 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2.5, -h * 0.24); ctx.lineTo(3.5, hemY + 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-hemW + 2, hemY - 2); ctx.quadraticCurveTo(1, hemY + 2.5, hemW - 2, hemY - 2); ctx.stroke();
      // Glowing crystal chest gem
      ctx.beginPath(); ctx.arc(2.5, topY + 9, 3.5, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, 0, topY + 6, 5, topY + 12, "#ffffff", "#7ef4ff", "#4884e8"), "#203068", 1.1);
    } else if (bodyId === "vestment_sup") {
      // Supporter: Golden embroidered clerical stole + radiant sun gem + holy blue inner accent
      ctx.beginPath(); ctx.moveTo(-3.5, topY + 3); ctx.lineTo(0.5, topY + 3); ctx.lineTo(0, hemY + 3); ctx.lineTo(-4.5, hemY + 2); ctx.closePath();
      strokeFill(ctx, gradV(ctx, topY, hemY, "#fff5ba", "#e8b434"), "#5c3d0c", 1.1);
      ctx.beginPath(); ctx.moveTo(4.5, topY + 3); ctx.lineTo(8.5, topY + 3); ctx.lineTo(9.5, hemY + 2); ctx.lineTo(5.0, hemY + 3); ctx.closePath();
      strokeFill(ctx, gradV(ctx, topY, hemY, "#fff5ba", "#e8b434"), "#5c3d0c", 1.1);
      ctx.beginPath(); ctx.arc(2.5, topY + 9, 3.6, 0, TAU);
      strokeFill(ctx, "#80e8ff", "#7a5210", 1.2);
    } else if (bodyId === "cyber_jacket") {
      ctx.strokeStyle = "#46f0dc"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-w * 0.42, topY + 3); ctx.quadraticCurveTo(2, topY + 10, w * 0.42, topY + 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, topY + 9); ctx.lineTo(3.5, hemY); ctx.stroke();
    }

    // 4. Sculpted Belt + Gold Buckle
    roundRectPath(ctx, -waistW - 1.2, -h * 0.34, (waistW + 1.2) * 2, 4.8, 2);
    strokeFill(ctx, pal.belt, OL, 1.3);
    roundRectPath(ctx, 0.2, -h * 0.34 - 0.8, 5.4, 6.2, 1.6);
    strokeFill(ctx, gradV(ctx, -h * 0.35, -h * 0.2, "#fff8c4", "#e6b234"), "#52340a", 1.2);
    ctx.fillStyle = pal.armor ? "#e0384c" : "#68e8ff";
    ctx.beginPath(); ctx.arc(2.9, -h * 0.34 + 2.3, 1.5, 0, TAU); ctx.fill();

    ctx.restore();
  }

  function drawArm(ctx, armId, bodyId, skin, P, isBack, customArm, elbowBend = 0, tipDrawFn = null, useBake = false, skinKey = "light", suitKey = "royal") {
    ctx.save();

    if (customArm) {
      drawImagePart(ctx, customArm);
      if (tipDrawFn) {
        ctx.save(); ctx.translate(0, P.armLen - 2); tipDrawFn(); ctx.restore();
      }
      ctx.restore();
      return;
    }

    const half = P.armLen * 0.48;
    const sk = (!bodyId || bodyId === "tunic_beg") ? suitKey : "";

    if (useBake) {
      const uKey = "au|" + P.id + "|" + skinKey + "|" + (bodyId || "tunic_beg") + "|" + sk + "|" + (isBack ? 1 : 0);
      const lKey = "al|" + P.id + "|" + skinKey + "|" + (armId || "none") + "|" + (isBack ? 1 : 0);
      const upperSpr = getBakedSprite(uKey, -10, -8, 20, half + 18, (bctx) => {
        drawArmUpperRaw(bctx, bodyId, skin, P, suitKey);
      }, isBack);
      const lowerSpr = getBakedSprite(lKey, -10, -8, 20, half + 20, (bctx) => {
        drawArmLowerRaw(bctx, armId, skin, P);
      }, isBack);
      blitBaked(ctx, upperSpr);
      ctx.translate(0, half);
      if (elbowBend) ctx.rotate(elbowBend);
      blitBaked(ctx, lowerSpr);
      if (tipDrawFn) {
        ctx.save();
        ctx.translate(0.4, half + 0.5);
        tipDrawFn();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    drawArmUpperRaw(ctx, bodyId, skin, P, suitKey);
    ctx.translate(0, half);
    if (elbowBend) ctx.rotate(elbowBend);
    drawArmLowerRaw(ctx, armId, skin, P);
    if (tipDrawFn) {
      ctx.save();
      ctx.translate(0.4, half + 0.5);
      tipDrawFn();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawArmUpperRaw(ctx, bodyId, skin, P, suitKey = "royal") {
    const bp = getOutfitPal(suitKey);
    const sleeveMap = {
      none:         [skin.hi, skin.base],
      tunic_beg:    [bp.s1, bp.s2],
      plate_red:    ["#f25662", "#9e1c30"],
      vest_ranger:  ["#68b25a", "#2c6030"],
      robe_caster:  ["#9e68dc", "#4e2488"],
      vestment_sup: ["#ffffff", "#cfd4e6"],
      cloak_warden: ["#483e66", "#221c34"],
      cyber_jacket: ["#444c72", "#20243a"],
    };
    const [s1, s2] = sleeveMap[bodyId] || sleeveMap.tunic_beg;
    const half = P.armLen * 0.48;
    const aw = P.armW;
    drawCapsule(ctx, 0, -2.5, half + 2.2, aw * 1.04, gradDiag(ctx, -aw * 0.5, 0, aw * 0.6, half, s1, s2), OL, 1.4);
  }

  function drawArmLowerRaw(ctx, armId, skin, P) {
    const gloveMap = {
      none:           [skin.hi, skin.base, null],
      gloves_cloth:   ["#d8a87c", "#845430", "#f0c868"],
      gauntlets_iron: ["#ffffff", "#828eac", "#f2c652"],
      gloves_archer:  ["#9a663e", "#56341c", "#d8b468"],
      gloves_rune:    ["#be8cf4", "#562c92", "#7cf4ff"],
      gloves_holy:    ["#fff8d4", "#d6a43a", "#ffffff"],
    };
    const [g1, g2, gTrim] = gloveMap[armId] || gloveMap.none;
    const half = P.armLen * 0.48;
    const aw = P.armW;
    if (armId === "gauntlets_iron") {
      ctx.beginPath(); ctx.ellipse(0, 0, aw * 0.62, 3.2, 0, 0, TAU);
      strokeFill(ctx, gradV(ctx, -3, 3, "#ffffff", "#8894b2"), OL, 1.2);
    }
    drawCapsule(ctx, 0, -2.0, half + 1.5, aw * 0.96, gradDiag(ctx, -aw * 0.5, 0, aw * 0.6, half, g1, g2), OL, 1.4);
    if (gTrim) {
      roundRectPath(ctx, -aw * 0.56, -1.8, aw * 1.12, 2.8, 1.2);
      strokeFill(ctx, gTrim, OL, 0.9);
    }
    ctx.beginPath(); ctx.ellipse(0.4, half + 0.8, aw * 0.54, aw * 0.48, 0, 0, TAU);
    strokeFill(ctx, gradDiag(ctx, -2, half - 2, 3, half + 3, g1, g2), OL, 1.3);
  }

  function drawOffhand(ctx, id, P, customImg) {
    if (customImg) {
      drawImagePart(ctx, customImg);
      return;
    }
    if (!id || id === "none") return;
    ctx.save();
    const s = P.weaponScale;
    ctx.scale(s, s);
    if (id === "buckler") {
      ctx.beginPath();
      ctx.ellipse(4, 0, 9, 11, 0.15, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, -4, -9, 10, 9, "#d29a62", "#8a562c"), OL, 1.6);
      ctx.beginPath();
      ctx.ellipse(4, 0, 4.5, 5.5, 0.15, 0, TAU);
      strokeFill(ctx, "#d8dfee", OL, 1.2);
    } else if (id === "tower_shield") {
      roundRectPath(ctx, -4, -14, 15, 28, 5);
      strokeFill(ctx, gradDiag(ctx, -4, -14, 12, 14, "#eef3fc", "#8a95b2", "#525c78"), OL, 1.7);
      ctx.strokeStyle = "#d83c44";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(3.5, -9); ctx.lineTo(3.5, 9);
      ctx.moveTo(-1, -1); ctx.lineTo(8, -1);
      ctx.stroke();
    } else if (id === "arcane_ward") {
      const rg = ctx.createRadialGradient(4, -2, 1, 4, 0, 12);
      rg.addColorStop(0, "#ffffff");
      rg.addColorStop(0.45, "#a682ff");
      rg.addColorStop(1, "rgba(120,60,230,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(4, 0, 12, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#f2d6ff";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(4, 0, 10, 4.5, -0.45, 0, TAU);
      ctx.stroke();
    } else if (id === "grace_aegis") {
      ctx.beginPath();
      ctx.moveTo(4, -13);
      ctx.lineTo(13, -6);
      ctx.lineTo(10, 9);
      ctx.lineTo(4, 14);
      ctx.lineTo(-2, 9);
      ctx.lineTo(-5, -6);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -4, -12, 12, 12, "#fffce0", "#f2c652", "#b8821e"), "#523608", 1.6);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(4, -1, 3.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- Frost Crystal Staff Helpers (matching REO PXS design & scale) ---------- */
  const FROST_OL = "#1c2862";

  function drawFrostGem(ctx, cx, cy, hw, hh, rot = 0, opts = {}) {
    const mid = opts.mid || 0;
    const pur = !!opts.pur;
    const olW = opts.ol != null ? opts.ol : 1.25;
    ctx.save();
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);

    // 4 crisp crystal facets lit from top-left (matching PXS gem palette)
    const facets = [
      { pts: [[0, -hh], [-hw, mid], [0, mid]], fill: "#d8eeff" },                 // top-left bright ice
      { pts: [[0, -hh], [hw, mid],  [0, mid]], fill: "#6f98ec" },                 // top-right cool blue
      { pts: [[-hw, mid], [0, hh],  [0, mid]], fill: pur ? "#d9c8ff" : "#a4ccff" }, // bottom-left sky/lavender
      { pts: [[hw, mid],  [0, hh],  [0, mid]], fill: pur ? "#8b72dc" : "#4a62c6" }, // bottom-right deep shadow
    ];
    for (const f of facets) {
      ctx.beginPath();
      ctx.moveTo(f.pts[0][0], f.pts[0][1]);
      ctx.lineTo(f.pts[1][0], f.pts[1][1]);
      ctx.lineTo(f.pts[2][0], f.pts[2][1]);
      ctx.closePath();
      ctx.fillStyle = f.fill;
      ctx.fill();
    }

    // Inner bright specular bevel on upper-left edge & central vertical ice ridge
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(-hw * 0.44, mid);
    ctx.lineTo(0, mid);
    ctx.closePath();
    ctx.fillStyle = "#eef7ff";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(hw * 0.44, mid);
    ctx.lineTo(0, mid);
    ctx.closePath();
    ctx.fillStyle = "#96beff";
    ctx.fill();

    // Subtle lower lavender-violet sheen on deep bottom-right bevel
    if (pur) {
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(hw * 0.45, mid);
      ctx.lineTo(0, hh);
      ctx.closePath();
      ctx.fillStyle = "#ae96f2";
      ctx.fill();
    }

    // Bright white central ridge line (PXS top ridge highlight)
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(0.9, hw * 0.16);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -hh + Math.min(2.2, hh * 0.14));
    ctx.lineTo(0, mid);
    ctx.stroke();

    // Crisp horizontal & lower facet seam
    ctx.strokeStyle = "rgba(127, 147, 216, 0.72)";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.92, mid);
    ctx.lineTo(hw * 0.92, mid);
    ctx.moveTo(0, mid);
    ctx.lineTo(0, hh * 0.9);
    ctx.stroke();

    // Outer dark navy crystal contour
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(hw, mid);
    ctx.lineTo(0, hh);
    ctx.lineTo(-hw, mid);
    ctx.closePath();
    ctx.strokeStyle = FROST_OL;
    ctx.lineWidth = olW;
    ctx.lineJoin = "round";
    ctx.stroke();

    ctx.restore();
  }

  function drawFrostBlade(ctx, cx, cy, side, sx = 1, sy = 1) {
    // Sweeping silver-ice crescent blade curving outward and upward from the collar (PXS blade silhouette)
    const outer = [[0.8, 2.2], [7.5, -1.0], [13.8, -7.8], [17.6, -16.2], [18.2, -24.8]];
    const inner = [[14.0, -16.4], [10.2, -9.6], [5.4, -4.8], [0.8, -3.0]];
    const pts = [...outer, ...inner].map(([x, y]) => [cx + side * x * sx, cy + y * sy]);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    const g = ctx.createLinearGradient(cx, cy, cx + side * 18 * sx, cy - 24 * sy);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.42, "#e3e7f4");
    g.addColorStop(0.75, "#b4bcd8");
    g.addColorStop(1, "#7c86a8");
    strokeFill(ctx, g, FROST_OL, 1.25);

    // Bright icy-white highlight along the inner sweeping curve
    ctx.strokeStyle = "rgba(255,255,255,0.88)";
    ctx.lineWidth = 1.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + side * 2.4 * sx, cy - 2.6 * sy);
    ctx.quadraticCurveTo(cx + side * 9.5 * sx, cy - 8.2 * sy, cx + side * 15.6 * sx, cy - 19.5 * sy);
    ctx.stroke();
    ctx.restore();
  }

  function drawFrostStar(ctx, x, y, r, alpha = 1) {
    if (alpha <= 0.04 || r <= 0.4) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(x, y);
    const arm = r;
    const waist = r * 0.28;
    // Soft icy sparkle halo so stars visibly twinkle ("น้ำแข็งวิบ ๆ") even at world scale
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, arm * 1.45);
    halo.addColorStop(0, "rgba(215, 245, 255, 0.72)");
    halo.addColorStop(0.5, "rgba(140, 210, 255, 0.25)");
    halo.addColorStop(1, "rgba(140, 210, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, arm * 1.45, 0, TAU);
    ctx.fill();

    // 4-point ice sparkle star (matching PXS crisp cross star!)
    ctx.beginPath();
    ctx.moveTo(0, -arm);
    ctx.lineTo(waist, -waist);
    ctx.lineTo(arm, 0);
    ctx.lineTo(waist, waist);
    ctx.lineTo(0, arm);
    ctx.lineTo(-waist, waist);
    ctx.lineTo(-arm, 0);
    ctx.lineTo(-waist, -waist);
    ctx.closePath();
    ctx.fillStyle = "#a4ccff";
    ctx.fill();
    ctx.strokeStyle = FROST_OL;
    ctx.lineWidth = 0.85;
    ctx.lineJoin = "round";
    ctx.stroke();

    // Bright white inner core cross
    ctx.beginPath();
    ctx.moveTo(0, -arm * 0.65);
    ctx.lineTo(waist * 0.6, -waist * 0.6);
    ctx.lineTo(arm * 0.65, 0);
    ctx.lineTo(waist * 0.6, waist * 0.6);
    ctx.lineTo(0, arm * 0.65);
    ctx.lineTo(-waist * 0.6, waist * 0.6);
    ctx.lineTo(-arm * 0.65, 0);
    ctx.lineTo(-waist * 0.6, -waist * 0.6);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();
  }

  function drawFrostStaffBase(ctx, P) {
    // Full-length Frost Crystal Staff matching REO's PXS design & scale:
    // bottom tip reaches the feet, collar sits near hat brim, giant crystal rises high above the wizard hat!
    const isChibi = P.id === "chibi";
    const bot = isChibi ? 19 : 26;
    const top = -46;

    // 1. Lower guard small crescent blades (near ankles/hem)
    drawFrostBlade(ctx, 0, bot - 5,  1, 0.38, 0.42);
    drawFrostBlade(ctx, 0, bot - 5, -1, 0.38, 0.42);

    // 2. Ice crystal shaft (shaded left-to-right like PXS ice ramp)
    const shaftG = ctx.createLinearGradient(-2.6, 0, 2.6, 0);
    shaftG.addColorStop(0.0, "#d8eeff");
    shaftG.addColorStop(0.32, "#a4ccff");
    shaftG.addColorStop(0.7, "#6f98ec");
    shaftG.addColorStop(1.0, "#4a62c6");
    roundRectPath(ctx, -2.5, top, 5.0, bot - top, 2.0);
    strokeFill(ctx, shaftG, FROST_OL, 1.35);

    // Silver helical ribbon wrapping cleanly around the crystal shaft
    ctx.save();
    ctx.lineCap = "round";
    for (let y = top + 5; y < bot - 3; y += 11) {
      ctx.strokeStyle = "rgba(28, 40, 98, 0.75)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-2.5, y);
      ctx.quadraticCurveTo(0, y + 2.2, 2.5, y + 4.4);
      ctx.stroke();

      ctx.strokeStyle = "#f2f6ff";
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-2.4, y);
      ctx.quadraticCurveTo(0, y + 2.1, 2.4, y + 4.2);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Lower twin faceted pommel gems reaching right down to the ground/feet
    drawFrostGem(ctx, 0, bot + 2.5, 3.6, 5.8, 0, { ol: 1.25 });
    drawFrostGem(ctx, 0, bot + 8.6, 2.2, 4.0, 0, { ol: 1.15 });

    // 4. Upper collar double sweeping silver-ice crescent blades
    drawFrostBlade(ctx, 0, top + 6,  1, 0.62, 0.56);
    drawFrostBlade(ctx, 0, top + 6, -1, 0.62, 0.56);
    drawFrostBlade(ctx, 0, top - 1,  1, 1.24, 1.18);
    drawFrostBlade(ctx, 0, top - 1, -1, 1.24, 1.18);

    // 5. Two angled lavender-ice side crystals flanking the main crystal
    drawFrostGem(ctx, -9.8, top - 22, 4.4, 13.5, -0.44, { pur: true, mid: 2.0, ol: 1.3 });
    drawFrostGem(ctx,  9.8, top - 22, 4.4, 13.5,  0.44, { pur: true, mid: 2.0, ol: 1.3 });

    // 6. Giant central faceted ice crystal towering proudly above the wizard hat!
    drawFrostGem(ctx, 0, top - 29, 10.8, 27.5, 0, { mid: 5.5, pur: true, ol: 1.55 });

    // 7. Nested blue diamond collar gem anchoring crystal & crescent blades
    drawFrostGem(ctx, 0, top + 0.5, 6.2, 5.4, 0, { ol: 1.35 });
    drawFrostGem(ctx, 0, top + 0.5, 2.8, 2.4, 0, { ol: 0.9 });
  }

  function drawFrostStaffFx(ctx, P, t) {
    // Live animated icy-sparkle layer ("น้ำแข็งวิบ ๆ"): pulsing frost halo, sweeping crystal glint,
    // 8 bobbing faceted mini ice shards, and 8 twinkling 4-point ice stars!
    const top = -46;
    const cy = top - 29; // center of giant crystal (-75)
    ctx.save();
    ctx.scale(P.weaponScale, P.weaponScale);

    // 1. Subtle breathing frost aura around the giant crystal
    const auraPulse = 0.16 + 0.09 * Math.sin(t * 3.1);
    const ag = ctx.createRadialGradient(0, cy, 3, 0, cy, 29);
    ag.addColorStop(0, `rgba(215, 244, 255, ${auraPulse})`);
    ag.addColorStop(0.55, `rgba(145, 200, 255, ${auraPulse * 0.5})`);
    ag.addColorStop(1, "rgba(145, 200, 255, 0)");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, cy, 29, 0, TAU);
    ctx.fill();

    // 2. Animated golden-white glint sweeping up the giant central crystal
    const glintCycle = (t * 0.55) % 1;
    if (glintCycle < 0.72) {
      const gy = (cy + 26) - (glintCycle / 0.72) * 54;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, cy - 27.5);
      ctx.lineTo(10.8, cy + 5.5);
      ctx.lineTo(0, cy + 27.5);
      ctx.lineTo(-10.8, cy + 5.5);
      ctx.closePath();
      ctx.clip();
      ctx.translate(0, gy);
      ctx.rotate(-0.24);
      const gg = ctx.createLinearGradient(0, -5, 0, 5);
      gg.addColorStop(0, "rgba(255,251,224,0)");
      gg.addColorStop(0.5, "rgba(255,253,235,0.88)");
      gg.addColorStop(1, "rgba(255,251,224,0)");
      ctx.fillStyle = gg;
      ctx.fillRect(-14, -5, 28, 10);
      ctx.restore();
    }

    // 3. 8 Floating faceted mini ice shards bobbing around the crystal head (PXS SH constellation)
    const shards = [
      [-23, -86, 2.5, 5.6],
      [ 21, -94, 2.3, 5.2],
      [-20, -61, 2.1, 4.6],
      [ 23, -66, 2.4, 5.2],
      [  0, -110, 2.0, 4.5],
      [-27, -103, 1.7, 3.7],
      [ 25, -44, 1.7, 3.7],
      [-24, -39, 1.8, 4.0],
    ];
    for (let k = 0; k < shards.length; k++) {
      const [sx, sy, hw, hh] = shards[k];
      const bob = Math.sin(t * 2.8 + k * 1.7) * 2.2;
      drawFrostGem(ctx, sx, sy + bob, hw, hh, sx * 0.022, { ol: 1.0 });
    }

    // 4. 8 Twinkling 4-point ice star sparkles ("น้ำแข็งวิบ ๆ"!)
    const stars = [
      [-28, -75, 4.8],
      [ 28, -82, 4.8],
      [-10, -116, 3.8],
      [ 13, -112, 4.6],
      [ 28, -51, 3.6],
      [-28, -51, 3.6],
      [-15, -100, 3.8],
      [ 15, -57, 3.4],
    ];
    for (let k = 0; k < stars.length; k++) {
      const [sx, sy, baseR] = stars[k];
      const wave = 0.5 + 0.5 * Math.sin(t * 4.4 + k * 2.15);
      const tw = Math.pow(wave, 1.8);
      if (tw > 0.14) {
        drawFrostStar(ctx, sx, sy + Math.sin(t * 2.2 + k) * 1.0, baseR * (0.52 + 0.62 * tw), 0.3 + 0.7 * tw);
      }
    }

    ctx.restore();
  }

  function drawMainhand(ctx, id, P, pose, t, customImg) {
    if (customImg) {
      ctx.save();
      const s = P.weaponScale;
      ctx.scale(s, s);
      ctx.rotate(pose.wpnRot);
      if (customImg.string) drawV2Bow(ctx, customImg, pose.bowDraw);
      else drawImagePart(ctx, customImg);
      if (customImg.shards) drawV2Shards(ctx, customImg.shards, t);
      if (customImg.head && pose.castGlow > 0.05) {
        if (pose._lateGlow) pose._lateGlow = ctx.getTransform();       // field size: drawn after the dark rim, which would turn the light black
        else drawV2Glow(ctx, customImg, pose.castGlow);
      }
      ctx.restore();
      return;
    }
    if (!id || id === "none") return;
    ctx.save();
    const s = P.weaponScale;
    ctx.scale(s, s);
    ctx.rotate(pose.wpnRot);

    if (id === "knife") {
      // Handle
      roundRectPath(ctx, -2.5, -4, 5, 9, 2);
      strokeFill(ctx, "#7a4a2a", OL, 1.3);
      roundRectPath(ctx, -5, -5, 10, 3, 1.2);
      strokeFill(ctx, "#f0c65a", OL, 1.1);
      // Blade pointing forward-up
      ctx.beginPath();
      ctx.moveTo(-2.5, -5);
      ctx.lineTo(0, -24);
      ctx.lineTo(3.5, -16);
      ctx.lineTo(2.5, -5);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -2, -24, 4, -5, "#ffffff", "#b8c6e0", "#687696"), OL, 1.4);
    } else if (id === "greatsword") {
      roundRectPath(ctx, -2.5, -3, 5, 13, 2);
      strokeFill(ctx, "#6b222a", OL, 1.3);
      roundRectPath(ctx, -9, -6, 18, 4.5, 2);
      strokeFill(ctx, gradV(ctx, -6, -1.5, "#fff0a8", "#c88a28"), OL, 1.3);
      ctx.beginPath();
      ctx.moveTo(-5.2, -6);
      ctx.lineTo(-4.2, -42);
      ctx.lineTo(0, -50);
      ctx.lineTo(4.5, -42);
      ctx.lineTo(5.2, -6);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -5, -48, 6, -6, "#ffffff", "#ced8ec", "#6d7a98"), OL, 1.6);
      // Fuller groove
      ctx.strokeStyle = "#8896b8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(0, -39);
      ctx.stroke();
    } else if (id === "longbow") {
      if (P.id !== "v2") ctx.rotate(pose.bowDraw > 0.05 ? 1.75 : 0.4);   // V2 sets the tilt in tuneV2
      // Curved wooden limbs
      ctx.beginPath();
      ctx.moveTo(2, -26);
      ctx.quadraticCurveTo(18, 0, 2, 26);
      ctx.strokeStyle = OL;
      ctx.lineWidth = 6.2;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.strokeStyle = "#b87c46";
      ctx.lineWidth = 3.4;
      ctx.stroke();
      // String
      const pull = pose.bowDraw * 11;
      ctx.strokeStyle = "#eef2ff";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(2, -24);
      ctx.lineTo(2 - pull, 0);
      ctx.lineTo(2, 24);
      ctx.stroke();
      if (pose.bowDraw > 0.05) {
        ctx.strokeStyle = "#a8ffea";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(2 - pull, 0);
        ctx.lineTo(22 - pull * 0.4, 0);
        ctx.stroke();
      }
    } else if (id === "staff_wood") {
      roundRectPath(ctx, -2.2, -40, 4.4, 58, 2);
      strokeFill(ctx, gradV(ctx, -40, 18, "#b88250", "#684224"), OL, 1.4);
      // Glowing purple gem
      ctx.beginPath();
      ctx.moveTo(0, -52);
      ctx.lineTo(7, -42);
      ctx.lineTo(0, -34);
      ctx.lineTo(-7, -42);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -6, -50, 6, -34, "#ffffff", "#c286ff", "#6830b8"), OL, 1.5);
    } else if (id === "staff_crystal") {
      // Frost Crystal Staff (matching REO's PXS silhouette, scale & twinkling ice crystals!)
      drawFrostStaffBase(ctx, P);
      if (!pose._bakeStatic) {
        ctx.save();
        ctx.scale(1 / s, 1 / s);
        drawFrostStaffFx(ctx, P, t);
        ctx.restore();
      }
    } else if (id === "mace_holy") {
      roundRectPath(ctx, -2.2, -32, 4.4, 46, 2);
      strokeFill(ctx, gradV(ctx, -32, 14, "#fff2ba", "#c68e28"), "#482e0a", 1.4);
      // Winged sun head
      ctx.beginPath();
      ctx.arc(0, -37, 8.5, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, -7, -44, 7, -30, "#ffffff", "#ffe078", "#c8861e"), "#482e0a", 1.5);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-2, -39, 2.5, 0, TAU);
      ctx.fill();
    } else if (id === "scythe_warden") {
      // Giant Two-Handed Death Warden Scythe (tall sweeping blade rising over hood, matching PXK + NIIQ design!)
      // 1. Long dark iron shaft rising high above the hood (from hem +24 up to -90)
      roundRectPath(ctx, -2.5, -90, 5.0, 114, 2.2);
      strokeFill(ctx, gradDiag(ctx, -2.5, -90, 3.5, 24, "#585c74", "#28283a", "#12121e"), "#0a0a12", 1.5);
      // Bottom pommel spike
      ctx.beginPath();
      ctx.moveTo(-2.5, 23); ctx.lineTo(2.5, 23); ctx.lineTo(0, 30); ctx.closePath();
      strokeFill(ctx, "#4c5068", "#0a0a12", 1.2);
      // Crimson wrap bands along shaft
      roundRectPath(ctx, -3.1, -66, 6.2, 4.2, 1.4);
      strokeFill(ctx, "#c82238", "#16060c", 1.1);
      roundRectPath(ctx, -3.1, -4, 6.2, 5.0, 1.4);
      strokeFill(ctx, "#b81e34", "#16060c", 1.1);
      // Spiked black iron collar below the skull (matching PXK spikes)
      for (const sy of [-73, -68, -62]) {
        ctx.beginPath();
        ctx.moveTo(-2.5, sy - 2.2); ctx.lineTo(-8.5, sy); ctx.lineTo(-2.5, sy + 2.2); ctx.closePath();
        strokeFill(ctx, "#464a62", "#0c0c16", 1.1);
        ctx.beginPath();
        ctx.moveTo(2.5, sy - 2.2); ctx.lineTo(8.5, sy); ctx.lineTo(2.5, sy + 2.2); ctx.closePath();
        strokeFill(ctx, "#32364a", "#0c0c16", 1.1);
      }

      // 2. Massive sweeping crimson-black crescent blade arching wide over the character's head!
      // Outer dark obsidian spine with 3 jagged notches
      ctx.beginPath();
      ctx.moveTo(2, -92);
      ctx.quadraticCurveTo(18, -101, 34, -100);
      ctx.lineTo(36, -103); ctx.lineTo(39, -99.5);
      ctx.quadraticCurveTo(52, -97, 65, -75);
      // Concave inner glowing cutting edge sweeping back to socket
      ctx.quadraticCurveTo(44, -88, 22, -84);
      ctx.quadraticCurveTo(11, -82, 2, -80);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, 4, -102, 62, -74, "#ff5c6c", "#b8182e", "#280612"), "#12040a", 1.8);

      // Dark metallic spine ridge along upper edge
      ctx.beginPath();
      ctx.moveTo(2, -92);
      ctx.quadraticCurveTo(22, -100, 40, -98);
      ctx.quadraticCurveTo(54, -95, 64, -76);
      ctx.quadraticCurveTo(51, -90, 36, -92);
      ctx.quadraticCurveTo(18, -94, 2, -87.5);
      ctx.closePath();
      ctx.fillStyle = "rgba(24, 18, 36, 0.72)";
      ctx.fill();

      // Blazing hot crimson-pink inner razor edge glow
      ctx.strokeStyle = "#ff9ea8";
      ctx.lineWidth = 2.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(6, -81.5);
      ctx.quadraticCurveTo(28, -85.5, 45, -86);
      ctx.quadraticCurveTo(56, -84, 63, -76.5);
      ctx.stroke();

      // 3. Iron blade socket & top finial spike
      roundRectPath(ctx, -4.2, -93, 8.4, 10.5, 2.0);
      strokeFill(ctx, gradDiag(ctx, -4, -93, 4, -82, "#767c98", "#34364a"), "#0c0c16", 1.4);
      ctx.beginPath();
      ctx.moveTo(-2.6, -93); ctx.lineTo(2.6, -93); ctx.lineTo(0, -101); ctx.closePath();
      strokeFill(ctx, "#666c86", "#0c0c16", 1.2);

      // 4. Sculpted Skull Emblem right below socket (with glowing red eyes & jaw teeth)
      ctx.beginPath();
      ctx.arc(0, -79.5, 5.4, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, -4, -84, 5, -74, "#f6f2e8", "#c8c0b4"), "#161220", 1.3);
      roundRectPath(ctx, -3.2, -75.5, 6.4, 3.8, 1.2);
      strokeFill(ctx, "#dcd4c6", "#161220", 1.1);
      // Glowing red eyes
      ctx.fillStyle = "#160a14";
      ctx.beginPath(); ctx.arc(-1.8, -79.5, 1.6, 0, TAU); ctx.arc(2.0, -79.5, 1.6, 0, TAU); ctx.fill();
      ctx.fillStyle = "#ff2e48";
      ctx.beginPath(); ctx.arc(-1.7, -79.5, 0.9, 0, TAU); ctx.arc(2.1, -79.5, 0.9, 0, TAU); ctx.fill();
    }

    // Cast magic circle VFX (melee slash arc is drawn once in character-space at step 3h)
    if (pose.castGlow > 0.05) {
      ctx.save();
      ctx.globalAlpha = pose.castGlow * 0.82;
      const gy = id === "staff_crystal" ? -75 : -48;
      const gr = id === "staff_crystal" ? 28 : 22;
      const g = ctx.createRadialGradient(0, gy, 2, 0, gy, gr);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.5, id === "mace_holy" ? "rgba(255,224,110,0.55)" : id === "staff_crystal" ? "rgba(164,218,255,0.68)" : "rgba(155,195,255,0.55)");
      g.addColorStop(1, "rgba(140,120,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, gy, gr, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  /* ---------- Metallic Silver Skin Specular Chrome Overlay ---------- */
  function drawMetallicFill(ctx, r) {
    // Diagonal brushed chrome sheen band
    const sheen = ctx.createLinearGradient(-r * 0.9, -r * 0.9, r * 0.95, r * 0.9);
    sheen.addColorStop(0.0,  "rgba(255, 255, 255, 0.72)");
    sheen.addColorStop(0.24, "rgba(225, 234, 250, 0.25)");
    sheen.addColorStop(0.46, "rgba(96, 108, 138, 0.32)");
    sheen.addColorStop(0.68, "rgba(248, 252, 255, 0.52)");
    sheen.addColorStop(1.0,  "rgba(70, 80, 108, 0.36)");
    ctx.fillStyle = sheen;
    ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);

    // Crisp specular curved reflection on upper-left cheek/temple
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = Math.max(1.8, r * 0.13);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-r * 0.12, -r * 0.12, r * 0.64, Math.PI * 1.12, Math.PI * 1.48);
    ctx.stroke();

    // Subtle cool steel rim reflection along lower-right jawline
    ctx.strokeStyle = "rgba(225, 240, 255, 0.55)";
    ctx.lineWidth = Math.max(1.2, r * 0.08);
    ctx.beginPath();
    ctx.arc(r * 0.08, r * 0.10, r * 0.68, Math.PI * 0.14, Math.PI * 0.44);
    ctx.stroke();
  }

  /* ---------- Dreadlock Rope Helper ---------- */
  function drawDreadLock(ctx, x0, y0, x1, y1, cx, cy, w, hCol, cuff) {
    const [hi, mid, dark] = hCol;
    ctx.save();
    ctx.lineCap = "round";
    // Outer outline
    ctx.strokeStyle = OL;
    ctx.lineWidth = w + 2.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    // Base shade
    ctx.strokeStyle = dark;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    // Mid highlight core
    ctx.strokeStyle = mid;
    ctx.lineWidth = w * 0.68;
    ctx.beginPath();
    ctx.moveTo(x0 - 0.3, y0 - 0.3);
    ctx.quadraticCurveTo(cx - 0.4, cy - 0.3, x1 - 0.3, y1 - 0.3);
    ctx.stroke();
    // Twist bands along the lock
    const steps = Math.max(3, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 4.8));
    ctx.strokeStyle = OL;
    ctx.lineWidth = 1.0;
    for (let i = 1; i < steps; i++) {
      const u = i / steps;
      const iu = 1 - u;
      const px = iu * iu * x0 + 2 * iu * u * cx + u * u * x1;
      const py = iu * iu * y0 + 2 * iu * u * cy + u * u * y1;
      ctx.beginPath();
      ctx.moveTo(px - w * 0.42, py - 0.8);
      ctx.lineTo(px + w * 0.42, py + 1.0);
      ctx.stroke();
    }
    // Optional gold cuff ring
    if (cuff) {
      const u = cuff;
      const iu = 1 - u;
      const px = iu * iu * x0 + 2 * iu * u * cx + u * u * x1;
      const py = iu * iu * y0 + 2 * iu * u * cy + u * u * y1;
      roundRectPath(ctx, px - w * 0.56, py - 1.6, w * 1.12, 3.2, 1.0);
      strokeFill(ctx, gradV(ctx, py - 2, py + 2, "#fff2a8", "#d89a24"), OL, 0.9);
    }
    ctx.restore();
  }

  function drawHairBack(ctx, style, hCol, P, pose, customImg) {
    if (customImg) {
      drawImagePart(ctx, customImg);
      return;
    }
    if (!style || style === "bald" || style === "m_skinhead" || style === "f_skinhead" || style === "m_crew") return;
    const [hi, mid, dark] = hCol;
    const r = P.headR;
    const sway = (pose.capeWave || 0) * 2.8;
    ctx.save();

    if (style === "m_undercut") {
      // Short clean tapered nape
      ctx.beginPath();
      ctx.ellipse(-r * 0.45, -r * 0.15, r * 0.62, r * 0.72, 0.1, 0, TAU);
      strokeFill(ctx, gradV(ctx, -r, r * 0.6, mid, dark), OL, 1.5);
    } else if (style === "m_middle" || style === "m_kr_part") {
      // Neat rounded nape down to ear/neck
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, -r * 0.3);
      ctx.quadraticCurveTo(-r * 1.08, r * 0.35, -r * 0.78, r * 0.78);
      ctx.quadraticCurveTo(-r * 0.15, r * 0.92, r * 0.55, r * 0.62);
      ctx.quadraticCurveTo(r * 0.88, r * 0.2, r * 0.8, -r * 0.3);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.3, r * 0.9, mid, dark), OL, 1.6);
    } else if (style === "m_messy" || style === "spiky") {
      // Wild messy back tufts sticking out behind head & neck
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.5);
      ctx.lineTo(-r * 1.28, -r * 0.32);
      ctx.lineTo(-r * 1.02, 0);
      ctx.lineTo(-r * 1.32, r * 0.36);
      ctx.lineTo(-r * 0.96, r * 0.54);
      ctx.lineTo(-r * 1.08, r * 0.94);
      ctx.lineTo(-r * 0.52, r * 0.82);
      ctx.lineTo(r * 0.45, r * 0.72);
      ctx.lineTo(r * 0.85, -r * 0.25);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.5, r, mid, dark), OL, 1.6);
    } else if (style === "m_kr_wavy") {
      // Fluffy wavy Korean perm back silhouette
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.4);
      ctx.quadraticCurveTo(-r * 1.26, -r * 0.05, -r * 1.04, r * 0.28);
      ctx.quadraticCurveTo(-r * 1.24, r * 0.62, -r * 0.82, r * 0.88);
      ctx.quadraticCurveTo(-r * 0.2, r * 1.02, r * 0.56, r * 0.76);
      ctx.quadraticCurveTo(r * 0.92, r * 0.35, r * 0.82, -r * 0.3);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.4, r, mid, dark), OL, 1.6);
    } else if (style === "m_samurai") {
      // High warrior samurai topknot + flowing ponytail tail
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, -r * 0.72);
      ctx.quadraticCurveTo(-r * 1.55 - sway * 0.7, -r * 1.22, -r * 1.72 - sway * 1.1, -r * 0.12);
      ctx.quadraticCurveTo(-r * 1.66 - sway * 1.2, r * 0.68, -r * 1.24 - sway, r * 1.14);
      ctx.quadraticCurveTo(-r * 1.08 - sway * 0.6, r * 0.45, -r * 0.96, -r * 0.35);
      ctx.quadraticCurveTo(-r * 0.82, -r * 0.62, -r * 0.65, -r * 0.72);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.7, -r * 1.2, -r * 1.6, r * 1.1, hi, mid, dark), OL, 1.6);
      // Samurai topknot loop / bun base
      ctx.beginPath();
      ctx.ellipse(-r * 0.74, -r * 0.82, r * 0.32, r * 0.26, -0.45, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, -r, -r * 1.1, -r * 0.5, -r * 0.6, hi, mid, dark), OL, 1.5);
      // Crimson-gold Samurai cord wrap
      ctx.save();
      ctx.translate(-r * 0.66, -r * 0.74);
      ctx.rotate(-0.55);
      roundRectPath(ctx, -4.4, -2.5, 8.8, 5.0, 2.0);
      strokeFill(ctx, gradV(ctx, -2.5, 2.5, "#ff5868", "#9c1628"), OL, 1.2);
      ctx.strokeStyle = "#ffd970";
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-3.5, 0); ctx.lineTo(3.5, 0); ctx.stroke();
      ctx.restore();
    } else if (style === "m_long") {
      // Masculine long straight back hair past shoulders
      ctx.beginPath();
      ctx.moveTo(-r * 0.94, -r * 0.25);
      ctx.quadraticCurveTo(-r * 1.08 - sway * 0.4, r * 0.82, -r * 0.88 - sway, r * 1.62);
      ctx.lineTo(-r * 0.48 - sway * 0.8, r * 1.48);
      ctx.lineTo(-r * 0.14 - sway * 0.5, r * 1.68);
      ctx.lineTo(r * 0.26 - sway * 0.3, r * 1.48);
      ctx.lineTo(r * 0.64, r * 1.54);
      ctx.quadraticCurveTo(r * 0.84, r * 0.6, r * 0.78, -r * 0.25);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.2, r * 1.7, mid, dark), OL, 1.7);
    } else if (style === "m_dreads") {
      // Short chunky dreadlock ropes hanging around back/sides
      const locks = [
        [-r * 0.82, -r * 0.22, -r * 1.24 - sway * 0.3, r * 0.72, -r * 1.18, r * 0.25, 4.4, 0.68],
        [-r * 0.62, -r * 0.18, -r * 0.96 - sway * 0.2, r * 0.94, -r * 0.92, r * 0.42, 4.4, 0],
        [-r * 0.32, -r * 0.12, -r * 0.58 - sway * 0.1, r * 1.02, -r * 0.56, r * 0.48, 4.3, 0.72],
        [ r * 0.58, -r * 0.18,  r * 0.96,              r * 0.76,  r * 0.92, r * 0.32, 4.0, 0],
      ];
      for (const l of locks) drawDreadLock(ctx, l[0], l[1], l[2], l[3], l[4], l[5], l[6], hCol, l[7]);
    } else if (style === "f_bob_school" || style === "bob") {
      // Classic Thai schoolgirl ear-lobe length crisp bob
      ctx.beginPath();
      ctx.moveTo(-r * 0.94, -r * 0.3);
      ctx.quadraticCurveTo(-r * 1.14, r * 0.22, -r * 1.04, r * 0.62);
      ctx.quadraticCurveTo(-r * 0.85, r * 0.72, -r * 0.62, r * 0.66);
      ctx.lineTo(r * 0.66, r * 0.62);
      ctx.quadraticCurveTo(r * 0.92, r * 0.58, r * 0.96, r * 0.28);
      ctx.quadraticCurveTo(r * 0.94, -r * 0.18, r * 0.76, -r * 0.38);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.3, r * 0.72, mid, dark), OL, 1.65);
    } else if (style === "f_shoulder" || style === "f_shoulder_bangs") {
      // Smooth straight shoulder-length hair
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, -r * 0.25);
      ctx.quadraticCurveTo(-r * 1.12 - sway * 0.3, r * 0.52, -r * 1.02 - sway * 0.5, r * 1.12);
      ctx.quadraticCurveTo(-r * 0.12 - sway * 0.3, r * 1.20, r * 0.82, r * 1.08);
      ctx.quadraticCurveTo(r * 0.96, r * 0.45, r * 0.78, -r * 0.28);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.2, r * 1.2, mid, dark), OL, 1.65);
    } else if (style === "f_messy") {
      // Puffy fluffy wild messy female hair
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.45);
      ctx.quadraticCurveTo(-r * 1.38, -r * 0.22, -r * 1.14, r * 0.18);
      ctx.quadraticCurveTo(-r * 1.44, r * 0.62, -r * 1.06, r * 0.92);
      ctx.lineTo(-r * 1.18, r * 1.14);
      ctx.quadraticCurveTo(-r * 0.62, r * 1.18, -r * 0.25, r * 1.06);
      ctx.quadraticCurveTo(r * 0.35, r * 1.18, r * 0.88, r * 0.96);
      ctx.quadraticCurveTo(r * 1.12, r * 0.56, r * 0.96, r * 0.15);
      ctx.quadraticCurveTo(r * 1.1, -r * 0.24, r * 0.78, -r * 0.42);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.4, r * 1.2, hi, mid, dark), OL, 1.65);
    } else if (style === "f_wavy_short") {
      // Bouncy short wavy bob with scalloped S-waves
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.3);
      ctx.quadraticCurveTo(-r * 1.28, r * 0.02, -r * 1.02, r * 0.34);
      ctx.quadraticCurveTo(-r * 1.32, r * 0.68, -r * 0.98, r * 0.94);
      ctx.quadraticCurveTo(-r * 0.56, r * 1.08, -r * 0.15, r * 0.92);
      ctx.quadraticCurveTo(r * 0.32, r * 1.08, r * 0.86, r * 0.88);
      ctx.quadraticCurveTo(r * 1.14, r * 0.60, r * 0.94, r * 0.28);
      ctx.quadraticCurveTo(r * 1.1, -r * 0.04, r * 0.78, -r * 0.35);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.3, r * 1.05, mid, dark), OL, 1.65);
    } else if (style === "f_wavy_long" || style === "braid") {
      // Lush cascading long wavy hair
      ctx.beginPath();
      ctx.moveTo(-r * 0.94, -r * 0.25);
      ctx.quadraticCurveTo(-r * 1.30 - sway * 0.3, r * 0.18, -r * 1.02 - sway * 0.5, r * 0.58);
      ctx.quadraticCurveTo(-r * 1.34 - sway * 0.8, r * 1.04, -r * 1.00 - sway * 1.0, r * 1.44);
      ctx.quadraticCurveTo(-r * 1.16 - sway * 1.1, r * 1.76, -r * 0.68 - sway * 0.9, r * 1.84);
      ctx.quadraticCurveTo(-r * 0.22 - sway * 0.6, r * 1.68, r * 0.18 - sway * 0.4, r * 1.82);
      ctx.quadraticCurveTo(r * 0.68 - sway * 0.2, r * 1.76, r * 0.84 - sway * 0.2, r * 1.40);
      ctx.quadraticCurveTo(r * 1.06, r * 1.02, r * 0.84, r * 0.56);
      ctx.quadraticCurveTo(r * 1.04, r * 0.16, r * 0.78, -r * 0.28);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.2, r * 1.85, mid, dark), OL, 1.7);
      // Soft wave interior highlight lines
      ctx.strokeStyle = hi;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, r * 0.72);
      ctx.quadraticCurveTo(-r * 1.02 - sway * 0.6, r * 1.1, -r * 0.76 - sway * 0.8, r * 1.48);
      ctx.stroke();
    } else if (style === "f_home_bun" || style === "ponytail") {
      // Cozy loose at-home messy high bun + scrunchie + loose nape wisps
      ctx.beginPath();
      ctx.ellipse(-r * 0.62, -r * 0.92, r * 0.52, r * 0.44, -0.32, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, -r * 1.1, -r * 1.3, -r * 0.1, -r * 0.5, hi, mid, dark), OL, 1.65);
      // Messy bun stray loop
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 1.12);
      ctx.quadraticCurveTo(-r * 1.32, -r * 1.02, -r * 1.14, -r * 0.68);
      ctx.quadraticCurveTo(-r * 0.95, -r * 0.78, -r * 0.85, -r * 0.92);
      ctx.closePath();
      strokeFill(ctx, mid, OL, 1.3);
      // Cute ruffled home scrunchie around bun base
      ctx.save();
      ctx.translate(-r * 0.54, -r * 0.74);
      ctx.rotate(-0.48);
      roundRectPath(ctx, -7.2, -3.2, 14.4, 6.4, 3.2);
      strokeFill(ctx, gradV(ctx, -3, 3, "#ff9eb8", "#d8527a"), OL, 1.2);
      ctx.restore();
      // Loose wispy nape curls
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, r * 0.42);
      ctx.quadraticCurveTo(-r * 1.14, r * 0.78, -r * 0.88, r * 0.98);
      ctx.quadraticCurveTo(-r * 0.68, r * 0.80, -r * 0.64, r * 0.52);
      ctx.closePath();
      strokeFill(ctx, dark, OL, 1.25);
    } else if (style === "f_long" || style === "long" || style === "twin") {
      // Classic long silky straight hair past shoulders
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, -r * 0.24);
      ctx.quadraticCurveTo(-r * 1.14 - sway * 0.4, r * 0.84, -r * 0.98 - sway, r * 1.78);
      ctx.quadraticCurveTo(-r * 0.12 - sway * 0.5, r * 1.92, r * 0.78 - sway * 0.2, r * 1.74);
      ctx.quadraticCurveTo(r * 0.96, r * 0.78, r * 0.78, -r * 0.28);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 0.2, r * 1.9, mid, dark), OL, 1.7);
      // Silky straight sheen
      ctx.strokeStyle = hi;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, r * 0.95);
      ctx.quadraticCurveTo(-r * 0.1, r * 1.08, r * 0.45, r * 0.94);
      ctx.stroke();
    } else if (style === "f_dreads_long") {
      // Long cascading dreadlocks with gold cuffs
      const locks = [
        [-r * 0.86, -r * 0.20, -r * 1.22 - sway * 0.8, r * 1.56, -r * 1.18 - sway * 0.4, r * 0.72, 4.3, 0.55],
        [-r * 0.64, -r * 0.16, -r * 0.92 - sway * 0.7, r * 1.74, -r * 0.90 - sway * 0.3, r * 0.82, 4.4, 0.78],
        [-r * 0.36, -r * 0.10, -r * 0.54 - sway * 0.5, r * 1.80, -r * 0.56 - sway * 0.2, r * 0.86, 4.4, 0],
        [-r * 0.04, -r * 0.08, -r * 0.14 - sway * 0.4, r * 1.82, -r * 0.14 - sway * 0.2, r * 0.88, 4.3, 0.62],
        [ r * 0.34, -r * 0.10,  r * 0.34 - sway * 0.3, r * 1.76,  r * 0.38 - sway * 0.1, r * 0.84, 4.2, 0],
        [ r * 0.66, -r * 0.16,  r * 0.82 - sway * 0.2, r * 1.62,  r * 0.86,              r * 0.74, 4.0, 0.72],
      ];
      for (const l of locks) drawDreadLock(ctx, l[0], l[1], l[2], l[3], l[4], l[5], l[6], hCol, l[7]);
    }
    ctx.restore();
  }

  function drawHeartPath(ctx, cx, cy, sz) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sz * 0.88);
    ctx.bezierCurveTo(cx - sz * 1.35, cy + sz * 0.15, cx - sz * 1.25, cy - sz * 0.95, cx, cy - sz * 0.32);
    ctx.bezierCurveTo(cx + sz * 1.25, cy - sz * 0.95, cx + sz * 1.35, cy + sz * 0.15, cx, cy + sz * 0.88);
    ctx.closePath();
  }

  function drawHeadBaseAndFace(ctx, skin, eyeCol, sex, P, pose, skullFace, faceId = "normal", t = 0) {
    const r = P.headR;
    const ink = skin.ink || skin.ol;
    ctx.save();

    // Neck
    roundRectPath(ctx, -4.5, r * 0.62, 9, 8, 3);
    strokeFill(ctx, skin.shade, skin.ol, 1.3);

    if (skullFace) {
      // Death Warden skull inside hood
      ctx.beginPath();
      ctx.ellipse(1.5, 0, r * 0.78, r * 0.82, 0, 0, TAU);
      strokeFill(ctx, gradDiag(ctx, -r * 0.5, -r * 0.5, r * 0.6, r * 0.7, "#f5f1e6", "#cbc4b4", "#7e766b"), "#181224", 1.7);
      // Sockets + glowing red eyes
      const eyeY = P.eyeY;
      ctx.fillStyle = "#181020";
      ctx.beginPath(); ctx.ellipse(-1.5, eyeY, 4.4, 5.2, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(10.5, eyeY, 3.6, 4.8, 0, 0, TAU); ctx.fill();
      if (!pose.hurtEye) {
        ctx.fillStyle = "#ff2e4c";
        ctx.beginPath(); ctx.arc(-0.8, eyeY, 2.0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(10.8, eyeY, 1.8, 0, TAU); ctx.fill();
      }
      // Teeth
      ctx.strokeStyle = "#483f3b";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(0.5 + i * 2.8, r * 0.42);
        ctx.lineTo(0.5 + i * 2.8, r * 0.64);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // 2.5D Sculpted Chibi/SD Head
    const traceHead = () => {
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.12);
      ctx.bezierCurveTo(-r * 0.92, -r * 1.05, r * 0.94, -r * 1.05, r * 0.92, -r * 0.08);
      if (faceId === "gaunt") {
        // Slightly hollowed gaunt cheeks
        ctx.bezierCurveTo(r * 0.86, r * 0.44, r * 0.44, r * 0.92, r * 0.14, r * 0.94);
        ctx.bezierCurveTo(-r * 0.38, r * 0.92, -r * 0.80, r * 0.46, -r * 0.88, -r * 0.12);
      } else {
        ctx.bezierCurveTo(r * 0.94, r * 0.66, r * 0.45, r * 0.92, r * 0.14, r * 0.92);
        ctx.bezierCurveTo(-r * 0.45, r * 0.92, -r * 0.86, r * 0.56, -r * 0.88, -r * 0.12);
      }
      ctx.closePath();
    };

    traceHead();
    const headGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.35, r * 0.1, 0, 0, r * 1.15);
    headGrad.addColorStop(0, skin.hi);
    headGrad.addColorStop(0.58, skin.base);
    headGrad.addColorStop(1, skin.shade);
    ctx.fillStyle = headGrad;
    ctx.fill();

    // Metallic silver chrome sheen clipped cleanly inside the head!
    if (skin.metallic) {
      ctx.save();
      traceHead();
      ctx.clip();
      drawMetallicFill(ctx, r);
      ctx.restore();
    }

    // Crisp head outline
    traceHead();
    ctx.strokeStyle = skin.ol;
    ctx.lineWidth = 1.7;
    ctx.lineJoin = "round";
    ctx.stroke();

    // Near ear (left-back side in 3/4 view)
    ctx.beginPath();
    ctx.ellipse(-r * 0.88, P.eyeY + 2, 3.8, 5.2, -0.15, 0, TAU);
    strokeFill(ctx, skin.base, skin.ol, 1.4);

    // Expressive 2.5D Anime Eyes & 10 Facial Expressions
    const ey = P.eyeY;
    const es = P.eyeScale;
    const [eHi, eMid, eDark] = eyeCol;
    const f = faceId || "normal";
    const lashCol = "#241730";

    const drawStdEye = (ex, ew, eh, opts = {}) => {
      if (pose.hurtEye) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 0.6, ey - 2.5);
        ctx.lineTo(ex + ew * 0.5, ey);
        ctx.lineTo(ex - ew * 0.6, ey + 2.5);
        ctx.stroke();
        return;
      }
      if (pose.blink && !opts.noBlink) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 0.65, ey + 1);
        ctx.quadraticCurveTo(ex, ey - 2.2, ex + ew * 0.65, ey + 1);
        ctx.stroke();
        return;
      }
      const iw = ew * (opts.irisScale || 0.78);
      const ih = eh * (opts.irisScale || 0.86);
      const iox = opts.irisOX != null ? opts.irisOX : 0.5;
      const ioy = opts.irisOY != null ? opts.irisOY : 0.3;

      // Sclera
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, ey, ew, eh, 0, 0, TAU);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.clip();

      // Iris
      ctx.beginPath();
      ctx.ellipse(ex + iox, ey + ioy, iw, ih, 0, 0, TAU);
      ctx.fillStyle = gradV(ctx, ey + ioy - ih, ey + ioy + ih, eDark, eMid, eHi);
      ctx.fill();

      // Pupil
      ctx.beginPath();
      ctx.ellipse(ex + iox + 0.2, ey + ioy, iw * 0.46, ih * 0.48, 0, 0, TAU);
      ctx.fillStyle = "#191229";
      ctx.fill();

      // Catchlights
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex + iox - iw * 0.32, ey + ioy - ih * 0.36, Math.max(1.1, iw * 0.36), 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + iox + iw * 0.34, ey + ioy + ih * 0.34, Math.max(0.7, iw * 0.20), 0, TAU);
      ctx.fill();

      // Optional upper eyelid shadow / cut (frown / angry)
      if (opts.lidCut) {
        ctx.fillStyle = skin.base;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 1.4, ey - eh * 1.3);
        ctx.lineTo(ex + ew * 1.4, ey - eh * 1.3);
        ctx.lineTo(ex + ew * 1.4, ey - eh * (1 - opts.lidCut) + (opts.lidTilt || 0));
        ctx.lineTo(ex - ew * 1.4, ey - eh * (1 - opts.lidCut) - (opts.lidTilt || 0));
        ctx.closePath();
        ctx.fill();
      }
      // Optional smiling lower-cheek mask (gently lifts ONLY the bottom edge of the eye)
      if (opts.smileLower) {
        ctx.fillStyle = skin.base;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 1.3, ey + eh * 1.3);
        ctx.lineTo(ex - ew * 1.1, ey + eh * 0.94);
        ctx.quadraticCurveTo(ex, ey + eh * 0.56, ex + ew * 1.1, ey + eh * 0.94);
        ctx.lineTo(ex + ew * 1.3, ey + eh * 1.3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Upper eyelash arch or angled lid line
      ctx.strokeStyle = lashCol;
      ctx.lineWidth = sex === "f" ? 2.4 : 2.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (opts.lidCut) {
        const ly = ey - eh * (1 - opts.lidCut);
        ctx.moveTo(ex - ew * 1.05, ly - (opts.lidTilt || 0));
        ctx.lineTo(ex + ew * 1.05, ly + (opts.lidTilt || 0));
      } else {
        ctx.arc(ex, ey + eh * 0.1, ew * 1.05, Math.PI * 1.12, Math.PI * 1.88);
      }
      ctx.stroke();

      // Subtle smiling lower-lid rim along the uplifted cheek edge
      if (opts.smileLower) {
        ctx.strokeStyle = lashCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 0.88, ey + eh * 0.88);
        ctx.quadraticCurveTo(ex, ey + eh * 0.60, ex + ew * 0.88, ey + eh * 0.88);
        ctx.stroke();
      }
    };

    const nearX = -1.5, farX = 11.4;
    const nw = 4.6 * es, nh = 5.4 * es;
    const fw = 3.8 * es, fh = 5.2 * es;

    if (f === "love") {
      // Glowing pink-red heart eyes!
      const drawHeartEye = (ex, sz) => {
        ctx.save();
        drawHeartPath(ctx, ex, ey + 0.4, sz);
        strokeFill(ctx, gradV(ctx, ey - sz, ey + sz, "#ff9ec4", "#ff326a", "#b81042"), "#3b0a1c", 1.3);
        // Glossy shine dot
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex - sz * 0.36, ey - sz * 0.24, sz * 0.26, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + sz * 0.34, ey + sz * 0.22, sz * 0.13, 0, TAU); ctx.fill();
        ctx.restore();
      };
      drawHeartEye(nearX, 4.9 * es);
      drawHeartEye(farX, 4.2 * es);
      // Heavy dreamy blush + cute diagonal lines
      ctx.fillStyle = "rgba(255, 92, 136, 0.56)";
      ctx.beginPath(); ctx.ellipse(-4.6, ey + 6.4, 4.8, 2.5, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(13.2, ey + 6.2, 4.0, 2.2, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(255, 72, 118, 0.72)";
      ctx.lineWidth = 1.0;
      for (const bx of [-6.0, -4.4, 12.2, 13.7]) {
        ctx.beginPath(); ctx.moveTo(bx, ey + 7.2); ctx.lineTo(bx + 1.2, ey + 5.2); ctx.stroke();
      }
      // Ecstatic cat-smile mouth
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(3.0, ey + 8.3);
      ctx.quadraticCurveTo(4.6, ey + 10.6, 6.1, ey + 8.6);
      ctx.quadraticCurveTo(7.6, ey + 10.6, 9.2, ey + 8.3);
      ctx.stroke();

    } else if (f === "sleepy") {
      // Heavy closed droopy sleepy eyes + under-eye bags + yawning 'o' + sleep bubble
      const drawSleepEye = (ex, ew) => {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ex - ew * 0.85, ey + 0.2);
        ctx.quadraticCurveTo(ex, ey + 3.2, ex + ew * 0.85, ey + 0.2);
        ctx.stroke();
        // Droopy lid crease above
        ctx.strokeStyle = "rgba(70,40,60,0.35)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 0.65, ey - 2.0);
        ctx.quadraticCurveTo(ex, ey - 1.2, ex + ew * 0.65, ey - 2.0);
        ctx.stroke();
      };
      drawSleepEye(nearX, nw);
      drawSleepEye(farX, fw);
      // Soft blush
      ctx.fillStyle = skin.blush;
      ctx.beginPath(); ctx.ellipse(-4.5, ey + 6.2, 4.0, 2.0, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(13.2, ey + 6.0, 3.2, 1.8, 0, 0, TAU); ctx.fill();
      // Yawning little 'o' mouth
      ctx.beginPath();
      ctx.ellipse(6.0, ey + 9.2, 2.3, 2.7, 0, 0, TAU);
      strokeFill(ctx, "#d86b82", ink, 1.3);
      // Translucent floating snot/sleep bubble
      const bPop = 1 + 0.14 * Math.sin(t * 2.6);
      ctx.beginPath();
      ctx.arc(10.6, ey + 7.2, 3.1 * bPop, 0, TAU);
      ctx.fillStyle = "rgba(198, 236, 255, 0.52)";
      ctx.fill();
      ctx.strokeStyle = "rgba(130, 192, 240, 0.85)";
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(9.7, ey + 6.2, 0.9, 0, TAU); ctx.fill();

    } else if (f === "crazy") {
      // Unhinged wide white sclera + concentric spiral pinpoint pupils + jagged brows + manic grin!
      const drawCrazyEye = (ex, ew, eh, big) => {
        const s = big ? 1.12 : 0.94;
        // Dark under-eye rim
        ctx.fillStyle = "rgba(38, 20, 64, 0.28)";
        ctx.beginPath(); ctx.ellipse(ex, ey + 1.4, ew * s * 1.08, eh * s * 1.08, 0, 0, TAU); ctx.fill();
        // Huge white sclera
        ctx.beginPath(); ctx.ellipse(ex, ey, ew * s, eh * s, 0, 0, TAU);
        strokeFill(ctx, "#ffffff", "#1e122d", 1.8);
        // Concentric manic ring + pinpoint dot
        ctx.strokeStyle = "#26183a";
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(ex + 0.4, ey, ew * 0.56, 0, TAU); ctx.stroke();
        ctx.fillStyle = "#140b22";
        ctx.beginPath(); ctx.arc(ex + 0.4, ey, 1.5, 0, TAU); ctx.fill();
      };
      drawCrazyEye(nearX, nw, nh, true);
      drawCrazyEye(farX, fw, fh, false);
      // Wild uneven jagged brows
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.7;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(nearX - 4.5, ey - 6.8); ctx.lineTo(nearX + 2.8, ey - 8.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(farX - 2.6, ey - 7.8); ctx.lineTo(farX + 3.6, ey - 5.8); ctx.stroke();
      // Wide toothy manic grin!
      ctx.beginPath();
      ctx.moveTo(1.2, ey + 7.2);
      ctx.quadraticCurveTo(6.2, ey + 8.6, 11.4, ey + 6.8);
      ctx.quadraticCurveTo(9.8, ey + 12.2, 6.2, ey + 12.2);
      ctx.quadraticCurveTo(2.4, ey + 12.0, 1.2, ey + 7.2);
      ctx.closePath();
      strokeFill(ctx, "#ffffff", "#24132e", 1.3);
      // Gritted teeth lines
      ctx.strokeStyle = "#3a2848";
      ctx.lineWidth = 0.95;
      for (const tx of [3.8, 6.2, 8.6]) {
        ctx.beginPath(); ctx.moveTo(tx, ey + 7.6); ctx.lineTo(tx, ey + 11.7); ctx.stroke();
      }

    } else if (f === "gaunt") {
      // Hollow sunken cheeks + dark eye bags + lifeless dull hollow eyes + gaunt flat mouth
      // Hollow cheek shadows
      ctx.fillStyle = "rgba(44, 24, 38, 0.22)";
      ctx.beginPath(); ctx.ellipse(-5.2, ey + 6.8, 3.8, 4.6, 0.22, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12.2, ey + 6.4, 2.8, 4.2, -0.18, 0, TAU); ctx.fill();
      // Heavy dark sunken eye sockets
      const drawGauntEye = (ex, ew, eh) => {
        ctx.fillStyle = "rgba(42, 28, 56, 0.34)";
        ctx.beginPath(); ctx.ellipse(ex, ey + 0.9, ew * 1.18, eh * 1.06, 0, 0, TAU); ctx.fill();
        // Pale dull sclera
        ctx.beginPath(); ctx.ellipse(ex, ey, ew * 0.92, eh * 0.78, 0, 0, TAU);
        strokeFill(ctx, "#d8d6df", "#2a2038", 1.5);
        // Lifeless tiny vacant pupil (no catchlight)
        ctx.fillStyle = "#2b2638";
        ctx.beginPath(); ctx.arc(ex + 0.4, ey + 0.3, 1.55, 0, TAU); ctx.fill();
        // Heavy tired droop lid line
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 0.95, ey - eh * 0.46);
        ctx.lineTo(ex + ew * 0.95, ey - eh * 0.32);
        ctx.stroke();
      };
      drawGauntEye(nearX, nw, nh);
      drawGauntEye(farX, fw, fh);
      // Thin exhausted mouth
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.35;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(3.4, ey + 9.2);
      ctx.quadraticCurveTo(5.2, ey + 8.4, 6.4, ey + 9.4);
      ctx.quadraticCurveTo(7.6, ey + 8.6, 8.8, ey + 9.3);
      ctx.stroke();

    } else if (f === "smile") {
      // Cheerful bright eyes + happy grin + extra rosy cheeks
      drawStdEye(nearX, nw, nh, { smileLower: true });
      drawStdEye(farX, fw, fh, { smileLower: true });
      // Uplifted cheerful brows
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(nearX - 3.6, ey - 6.6); ctx.quadraticCurveTo(nearX, ey - 8.2, nearX + 3.4, ey - 6.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(farX - 2.8, ey - 6.8); ctx.quadraticCurveTo(farX, ey - 8.2, farX + 3.0, ey - 6.4); ctx.stroke();
      // Rosy blush
      ctx.fillStyle = skin.blush;
      ctx.beginPath(); ctx.ellipse(-4.6, ey + 6.2, 4.6, 2.4, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(13.2, ey + 6.0, 3.8, 2.1, 0, 0, TAU); ctx.fill();
      // Cute open D-shaped smile!
      ctx.beginPath();
      ctx.moveTo(3.0, ey + 7.6);
      ctx.lineTo(9.4, ey + 7.6);
      ctx.quadraticCurveTo(8.8, ey + 11.8, 6.2, ey + 11.8);
      ctx.quadraticCurveTo(3.6, ey + 11.8, 3.0, ey + 7.6);
      ctx.closePath();
      strokeFill(ctx, "#df6880", ink, 1.3);

    } else if (f === "frown") {
      // Half-lidded sulky eyes + knitted brows + downturned pout
      drawStdEye(nearX, nw, nh, { lidCut: 0.42, lidTilt: 0.4 });
      drawStdEye(farX, fw, fh, { lidCut: 0.42, lidTilt: -0.4 });
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(nearX - 3.6, ey - 5.6); ctx.lineTo(nearX + 3.4, ey - 4.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(farX - 3.0, ey - 4.6); ctx.lineTo(farX + 3.2, ey - 5.6); ctx.stroke();
      // Downturned pout mouth
      ctx.beginPath();
      ctx.moveTo(3.6, ey + 9.6);
      ctx.quadraticCurveTo(6.1, ey + 7.4, 8.6, ey + 9.6);
      ctx.stroke();

    } else if (f === "angry") {
      // Intense narrowed eyes + sharp V-brows + shouting/gritted frown + anime anger mark
      drawStdEye(nearX, nw, nh * 0.92, { lidCut: 0.46, lidTilt: 2.2, irisScale: 0.72 });
      drawStdEye(farX, fw, fh * 0.92, { lidCut: 0.46, lidTilt: -2.0, irisScale: 0.72 });
      // Sharp V-brows
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(nearX - 4.4, ey - 6.8); ctx.lineTo(nearX + 3.8, ey - 3.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(farX - 3.4, ey - 3.6); ctx.lineTo(farX + 3.8, ey - 6.8); ctx.stroke();
      // Gritted angry open frown
      ctx.beginPath();
      ctx.moveTo(3.0, ey + 10.4);
      ctx.quadraticCurveTo(6.2, ey + 7.2, 9.4, ey + 10.4);
      ctx.quadraticCurveTo(6.2, ey + 11.4, 3.0, ey + 10.4);
      ctx.closePath();
      strokeFill(ctx, "#c84054", ink, 1.35);
      // Small red anger vein cross on temple
      ctx.strokeStyle = "#ff4258";
      ctx.lineWidth = 1.3;
      const ax = -r * 0.48, ay = ey - 7.8;
      ctx.beginPath();
      ctx.moveTo(ax - 2.2, ay - 0.8); ctx.quadraticCurveTo(ax - 0.6, ay - 0.6, ax - 0.8, ay - 2.2);
      ctx.moveTo(ax + 2.2, ay - 0.8); ctx.quadraticCurveTo(ax + 0.6, ay - 0.6, ax + 0.8, ay - 2.2);
      ctx.moveTo(ax - 2.2, ay + 1.0); ctx.quadraticCurveTo(ax - 0.6, ay + 0.6, ax - 0.8, ay + 2.2);
      ctx.moveTo(ax + 2.2, ay + 1.0); ctx.quadraticCurveTo(ax + 0.6, ay + 0.6, ax + 0.8, ay + 2.2);
      ctx.stroke();

    } else if (f === "confused") {
      // Asymmetric bewildered eyes (wide near eye, squinted far eye) + mismatched brows + wavy ~ mouth
      drawStdEye(nearX, nw * 1.08, nh * 1.06, { irisScale: 0.66, irisOX: 0.2, irisOY: -0.2 });
      drawStdEye(farX, fw * 0.94, fh * 0.72, { lidCut: 0.35, lidTilt: -0.6, irisScale: 0.74 });
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.65;
      ctx.lineCap = "round";
      // One high raised arch brow, one low quizzical brow
      ctx.beginPath(); ctx.moveTo(nearX - 4.0, ey - 7.2); ctx.quadraticCurveTo(nearX, ey - 9.4, nearX + 3.6, ey - 6.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(farX - 3.2, ey - 4.6); ctx.lineTo(farX + 3.2, ey - 5.4); ctx.stroke();
      // Wavy confused ~ mouth
      ctx.beginPath();
      ctx.moveTo(2.8, ey + 9.2);
      ctx.quadraticCurveTo(4.5, ey + 7.5, 6.0, ey + 9.2);
      ctx.quadraticCurveTo(7.5, ey + 10.9, 9.2, ey + 8.8);
      ctx.stroke();

    } else if (f === "eyeroll") {
      // Eyes rolled way up into upper lid showing sclera below + unimpressed flat mouth!
      drawStdEye(nearX, nw, nh * 1.02, { irisScale: 0.70, irisOX: 0.2, irisOY: -nh * 0.44, noBlink: true });
      drawStdEye(farX, fw, fh * 1.02, { irisScale: 0.70, irisOX: 0.2, irisOY: -fh * 0.44, noBlink: true });
      // Subtle lower eye outline so the white sclera reads cleanly
      ctx.strokeStyle = lashCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(nearX, ey + 0.2, nw * 0.96, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.beginPath(); ctx.arc(farX, ey + 0.2, fw * 0.96, 0.25, Math.PI - 0.25); ctx.stroke();
      // Unimpressed brows
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(nearX - 3.6, ey - 6.8); ctx.quadraticCurveTo(nearX, ey - 7.8, nearX + 3.5, ey - 6.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(farX - 2.8, ey - 6.2); ctx.lineTo(farX + 3.0, ey - 6.8); ctx.stroke();
      // Flat unimpressed mouth
      ctx.beginPath();
      ctx.moveTo(3.6, ey + 9.0);
      ctx.lineTo(8.8, ey + 8.7);
      ctx.stroke();

    } else {
      // "normal" default classic expressive anime face
      drawStdEye(nearX, nw, nh);
      drawStdEye(farX, fw, fh);
      // Soft cheek blush
      ctx.fillStyle = skin.blush;
      ctx.beginPath(); ctx.ellipse(-4.5, ey + 6.2, 4.2, 2.2, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(13.2, ey + 6.0, 3.4, 2.0, 0, 0, TAU); ctx.fill();
      // Cute subtle mouth
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (pose.hurtEye) {
        ctx.arc(6.0, ey + 9.2, 2.2, 0, TAU);
      } else {
        ctx.moveTo(4.0, ey + 8.5);
        ctx.quadraticCurveTo(6.0, ey + 10.2, 8.0, ey + 8.4);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFaceGear(ctx, id, P, customImg) {
    if (customImg) {
      drawImagePart(ctx, customImg);
      return;
    }
    if (!id || id === "none") return;
    const ey = P.eyeY;
    const r = P.headR;
    ctx.save();
    if (id === "cloth_mask") {
      ctx.beginPath();
      ctx.moveTo(-4, ey + 4.5);
      ctx.quadraticCurveTo(6, ey + 3.5, r * 0.85, ey + 4.5);
      ctx.quadraticCurveTo(r * 0.72, r * 0.92, 5, r * 0.92);
      ctx.quadraticCurveTo(-3, r * 0.85, -4, ey + 4.5);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, ey + 4, r, "#4e5674", "#282c42"), OL, 1.4);
    } else if (id === "visor") {
      roundRectPath(ctx, -7, ey - 4.5, 24, 8.5, 3.5);
      strokeFill(ctx, gradV(ctx, ey - 5, ey + 4, "#dce6f8", "#6f7d9e"), OL, 1.4);
      ctx.fillStyle = "#3ef0ff";
      ctx.fillRect(-3, ey - 1.2, 16, 2.2);
    } else if (id === "scout_mask") {
      ctx.strokeStyle = "#5c3b20";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-r * 0.85, ey); ctx.lineTo(r * 0.85, ey); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-1.5, ey, 5.5, 4.8, 0, 0, TAU);
      strokeFill(ctx, "rgba(110,235,255,0.55)", "#6e4622", 1.8);
      ctx.beginPath(); ctx.ellipse(11.4, ey, 4.6, 4.6, 0, 0, TAU);
      strokeFill(ctx, "rgba(110,235,255,0.55)", "#6e4622", 1.8);
    } else if (id === "veil") {
      ctx.beginPath();
      ctx.moveTo(-4, ey + 4);
      ctx.lineTo(r * 0.88, ey + 4);
      ctx.quadraticCurveTo(r * 0.75, r * 1.15, 5, r * 1.15);
      ctx.quadraticCurveTo(-3, r * 1.05, -4, ey + 4);
      ctx.closePath();
      strokeFill(ctx, "rgba(195,160,255,0.72)", "#583496", 1.3);
    } else if (id === "glasses") {
      ctx.strokeStyle = "#f2c652";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(-1.5, ey, 5.6, 4.8, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(11.4, ey, 4.8, 4.6, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4.1, ey); ctx.lineTo(6.6, ey); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHairFront(ctx, style, hCol, P, customImg) {
    if (customImg) {
      drawImagePart(ctx, customImg);
      return;
    }
    if (!style || style === "bald") return;
    const [hi, mid, dark] = hCol;
    const r = P.headR;
    ctx.save();

    const drawGloss = (cy = -r * 0.05, rad = r * 0.68, a0 = Math.PI * 1.2, a1 = Math.PI * 1.72) => {
      ctx.strokeStyle = "rgba(255,255,255,0.52)";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, cy, rad, a0, a1);
      ctx.stroke();
    };

    if (style === "m_skinhead" || style === "f_skinhead") {
      // Shaved skinhead: soft buzzcut hairline tint + delicate scalp sheen
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.14);
      ctx.bezierCurveTo(-r * 0.91, -r * 1.02, r * 0.92, -r * 1.02, r * 0.90, -r * 0.16);
      ctx.quadraticCurveTo(r * 0.45, -r * 0.48, 0, -r * 0.44);
      ctx.quadraticCurveTo(-r * 0.48, -r * 0.42, -r * 0.72, -r * 0.06);
      ctx.closePath();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = mid;
      ctx.fill();
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
      // Subtle shaved head sheen highlight
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(-r * 0.1, -r * 0.15, r * 0.62, Math.PI * 1.24, Math.PI * 1.56);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (style === "m_crew") {
      // Thai student short crew cut (ทรงนักเรียนเกรียน): tight cropped top, high shaved sides
      // Soft faded side shadow above ear
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.08);
      ctx.lineTo(-r * 0.88, -r * 0.45);
      ctx.lineTo(-r * 0.45, -r * 0.48);
      ctx.quadraticCurveTo(-r * 0.65, -r * 0.15, -r * 0.76, r * 0.06);
      ctx.closePath();
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = dark;
      ctx.fill();
      ctx.restore();
      // Crisp tight short cropped cap on crown
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.36);
      ctx.bezierCurveTo(-r * 0.94, -r * 1.08, r * 0.94, -r * 1.08, r * 0.90, -r * 0.34);
      ctx.lineTo(r * 0.68, -r * 0.40);
      ctx.lineTo(r * 0.46, -r * 0.32);
      ctx.lineTo(r * 0.22, -r * 0.40);
      ctx.lineTo(-r * 0.04, -r * 0.32);
      ctx.lineTo(-r * 0.32, -r * 0.40);
      ctx.lineTo(-r * 0.58, -r * 0.30);
      ctx.lineTo(-r * 0.76, -r * 0.42);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, -r * 0.2, hi, mid, dark), OL, 1.6);
      drawGloss(-r * 0.15, r * 0.68, Math.PI * 1.24, Math.PI * 1.68);

    } else if (style === "m_undercut") {
      // High fade undercut (รองทรงสูง): clean faded sides + sculpted swept-up voluminous top!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-r * 0.89, -r * 0.02);
      ctx.lineTo(-r * 0.90, -r * 0.46);
      ctx.lineTo(-r * 0.48, -r * 0.48);
      ctx.quadraticCurveTo(-r * 0.66, -r * 0.08, -r * 0.78, r * 0.12);
      ctx.closePath();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = dark;
      ctx.fill();
      ctx.restore();
      // Voluminous swept top quiff
      ctx.beginPath();
      ctx.moveTo(-r * 0.86, -r * 0.42);
      ctx.quadraticCurveTo(-r * 1.04, -r * 1.04, -r * 0.24, -r * 1.24);
      ctx.quadraticCurveTo(r * 0.46, -r * 1.32, r * 1.06, -r * 0.72);
      ctx.quadraticCurveTo(r * 1.12, -r * 0.34, r * 0.84, -r * 0.26);
      ctx.quadraticCurveTo(r * 0.42, -r * 0.48, -r * 0.12, -r * 0.40);
      ctx.quadraticCurveTo(-r * 0.56, -r * 0.34, -r * 0.86, -r * 0.42);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.5, -r * 1.25, r * 0.7, -r * 0.2, hi, mid, dark), OL, 1.65);
      // Swept texture lines
      ctx.strokeStyle = dark;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, -r * 0.92); ctx.quadraticCurveTo(r * 0.18, -r * 1.08, r * 0.76, -r * 0.64);
      ctx.moveTo(-r * 0.26, -r * 0.68); ctx.quadraticCurveTo(r * 0.22, -r * 0.84, r * 0.78, -r * 0.46);
      ctx.stroke();
      ctx.globalAlpha = 1;
      drawGloss(-r * 0.28, r * 0.72, Math.PI * 1.24, Math.PI * 1.72);

    } else if (style === "m_middle") {
      // Straight center part (แสกกลางตรง): crisp central part + straight curtain bangs
      ctx.beginPath();
      ctx.moveTo(-r * 0.98, r * 0.24);
      ctx.bezierCurveTo(-r * 1.08, -r * 1.12, r * 1.06, -r * 1.14, r * 0.98, r * 0.12);
      ctx.lineTo(r * 0.76, r * 0.18);
      ctx.lineTo(r * 0.64, -r * 0.34);
      ctx.lineTo(r * 0.36, -r * 0.66); // crisp center part peak
      ctx.lineTo(r * 0.04, -r * 0.12);
      ctx.lineTo(-r * 0.22, r * 0.14);
      ctx.lineTo(-r * 0.48, -r * 0.16);
      ctx.lineTo(-r * 0.68, r * 0.34);
      ctx.quadraticCurveTo(-r * 0.86, r * 0.46, -r * 0.98, r * 0.24);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.4, hi, mid, dark), OL, 1.65);
      // Parting crease line
      ctx.strokeStyle = OL;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.66); ctx.lineTo(r * 0.26, -r * 0.96); ctx.stroke();
      drawGloss(-r * 0.05, r * 0.68, Math.PI * 1.2, Math.PI * 1.7);

    } else if (style === "m_messy" || style === "spiky") {
      // Wild messy fluffy male hair (หัวฟูยุ่ง)
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, r * 0.16);
      ctx.lineTo(-r * 1.24, -r * 0.36);
      ctx.lineTo(-r * 0.86, -r * 0.62);
      ctx.lineTo(-r * 0.82, -r * 1.18);
      ctx.lineTo(-r * 0.30, -r * 0.96);
      ctx.lineTo(r * 0.08, -r * 1.34);
      ctx.lineTo(r * 0.42, -r * 0.98);
      ctx.lineTo(r * 0.92, -r * 1.12);
      ctx.lineTo(r * 0.86, -r * 0.66);
      ctx.lineTo(r * 1.20, -r * 0.46);
      ctx.lineTo(r * 0.96, -r * 0.04);
      // Messy jagged bangs
      ctx.lineTo(r * 0.72, -r * 0.22);
      ctx.lineTo(r * 0.56, r * 0.12);
      ctx.lineTo(r * 0.26, -r * 0.28);
      ctx.lineTo(-r * 0.04, r * 0.14);
      ctx.lineTo(-r * 0.36, -r * 0.24);
      ctx.lineTo(-r * 0.62, r * 0.30);
      ctx.lineTo(-r * 0.82, r * 0.06);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r * 1.2, r * 0.6, r * 0.4, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.1, r * 0.66, Math.PI * 1.22, Math.PI * 1.72);

    } else if (style === "m_kr_part") {
      // Korean middle part / comma hair (ทรงเกาหลีแสกกลาง)
      ctx.beginPath();
      ctx.moveTo(-r * 0.98, r * 0.20);
      ctx.bezierCurveTo(-r * 1.12, -r * 1.18, r * 1.08, -r * 1.22, r * 1.02, -r * 0.04);
      // Right inward-sweeping comma bang
      ctx.quadraticCurveTo(r * 0.92, r * 0.18, r * 0.64, r * 0.06);
      ctx.quadraticCurveTo(r * 0.72, -r * 0.28, r * 0.42, -r * 0.62);
      // Left big swooping comma bang curving inward
      ctx.quadraticCurveTo(r * 0.14, -r * 0.18, r * 0.34, r * 0.10);
      ctx.quadraticCurveTo(-r * 0.08, r * 0.22, -r * 0.36, -r * 0.24);
      ctx.quadraticCurveTo(-r * 0.52, r * 0.16, -r * 0.72, r * 0.34);
      ctx.quadraticCurveTo(-r * 0.88, r * 0.42, -r * 0.98, r * 0.20);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r * 1.1, r * 0.6, r * 0.3, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.12, r * 0.72, Math.PI * 1.2, Math.PI * 1.72);

    } else if (style === "m_kr_wavy") {
      // Korean fluffy wavy perm (ทรงเกาหลีหยักศก)
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, r * 0.16);
      ctx.quadraticCurveTo(-r * 1.26, -r * 0.28, -r * 0.98, -r * 0.68);
      ctx.quadraticCurveTo(-r * 0.96, -r * 1.18, -r * 0.38, -r * 1.14);
      ctx.quadraticCurveTo(r * 0.06, -r * 1.32, r * 0.52, -r * 1.08);
      ctx.quadraticCurveTo(r * 1.06, -r * 1.02, r * 1.04, -r * 0.44);
      ctx.quadraticCurveTo(r * 1.18, -r * 0.14, r * 0.92, r * 0.08);
      // Bouncy curled perm bangs across forehead
      ctx.quadraticCurveTo(r * 0.72, -r * 0.12, r * 0.58, r * 0.14);
      ctx.quadraticCurveTo(r * 0.34, r * 0.04, r * 0.22, -r * 0.20);
      ctx.quadraticCurveTo(r * 0.04, r * 0.16, -r * 0.20, r * 0.12);
      ctx.quadraticCurveTo(-r * 0.36, -r * 0.18, -r * 0.58, r * 0.26);
      ctx.quadraticCurveTo(-r * 0.88, r * 0.42, -r * 1.02, r * 0.16);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r * 1.2, r * 0.6, r * 0.3, hi, mid, dark), OL, 1.65);
      // Soft perm wave curl lines
      ctx.strokeStyle = dark;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.68); ctx.quadraticCurveTo(-r * 0.32, -r * 0.88, -r * 0.12, -r * 0.56);
      ctx.moveTo(r * 0.12, -r * 0.76);  ctx.quadraticCurveTo(r * 0.44, -r * 0.92, r * 0.64, -r * 0.52);
      ctx.stroke();
      ctx.globalAlpha = 1;
      drawGloss(-r * 0.14, r * 0.70, Math.PI * 1.22, Math.PI * 1.68);

    } else if (style === "m_samurai") {
      // Pulled-back warrior crown + two sharp framing warrior strands
      ctx.beginPath();
      ctx.moveTo(-r * 0.94, r * 0.08);
      ctx.bezierCurveTo(-r * 1.04, -r * 1.08, r * 0.98, -r * 1.08, r * 0.92, -r * 0.22);
      // Right warrior strand
      ctx.lineTo(r * 0.98, r * 0.32);
      ctx.lineTo(r * 0.76, -r * 0.26);
      ctx.quadraticCurveTo(r * 0.30, -r * 0.54, -r * 0.28, -r * 0.44);
      // Near warrior strand framing ear/cheek
      ctx.lineTo(-r * 0.56, r * 0.46);
      ctx.lineTo(-r * 0.76, -r * 0.04);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.2, hi, mid, dark), OL, 1.65);
      // Sleek pulled-back streaks toward the topknot
      ctx.strokeStyle = dark;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(r * 0.48, -r * 0.64); ctx.quadraticCurveTo(-r * 0.05, -r * 0.86, -r * 0.56, -r * 0.74);
      ctx.moveTo(r * 0.12, -r * 0.50); ctx.quadraticCurveTo(-r * 0.30, -r * 0.68, -r * 0.64, -r * 0.62);
      ctx.stroke();
      ctx.globalAlpha = 1;
      drawGloss(-r * 0.12, r * 0.68, Math.PI * 1.24, Math.PI * 1.68);

    } else if (style === "m_long") {
      // Masculine long straight front crown + sleek parted bangs + neat jaw-framing side locks (back hair flows behind torso!)
      ctx.beginPath();
      ctx.moveTo(-r * 1.00, r * 0.44);
      ctx.bezierCurveTo(-r * 1.08, -r * 1.12, r * 1.04, -r * 1.14, r * 0.98, r * 0.14);
      ctx.lineTo(r * 0.86, r * 0.58);
      ctx.lineTo(r * 0.70, -r * 0.28);
      ctx.lineTo(r * 0.36, -r * 0.54);
      ctx.lineTo(r * 0.14, r * 0.02);
      ctx.lineTo(-r * 0.16, -r * 0.34);
      ctx.lineTo(-r * 0.48, r * 0.04);
      ctx.lineTo(-r * 0.68, r * 0.74);
      ctx.quadraticCurveTo(-r * 0.92, r * 0.68, -r * 1.00, r * 0.44);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.6, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.05, r * 0.68, Math.PI * 1.2, Math.PI * 1.72);

    } else if (style === "m_dreads") {
      // Short dreadlocks front crown + layered forward/side dreadlock ropes!
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.48, r * 0.96, r * 0.58, 0, Math.PI, TAU);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, -r * 0.3, hi, mid, dark), OL, 1.6);
      const frontLocks = [
        [-r * 0.42, -r * 0.92, -r * 1.08, r * 0.24, -r * 1.04, -r * 0.44, 4.5, 0],
        [-r * 0.14, -r * 0.98, -r * 0.72, r * 0.42, -r * 0.68, -r * 0.32, 4.5, 0.72],
        [ r * 0.16, -r * 0.96, -r * 0.26, r * 0.14, -r * 0.18, -r * 0.44, 4.4, 0],
        [ r * 0.38, -r * 0.90,  r * 0.26, r * 0.08,  r * 0.36, -r * 0.44, 4.3, 0.64],
        [ r * 0.56, -r * 0.78,  r * 0.78, r * 0.06,  r * 0.84, -r * 0.40, 4.1, 0],
        [ r * 0.68, -r * 0.58,  r * 1.02, r * 0.24,  r * 1.06, -r * 0.18, 3.8, 0],
      ];
      for (const l of frontLocks) drawDreadLock(ctx, l[0], l[1], l[2], l[3], l[4], l[5], l[6], hCol, l[7]);

    } else if (style === "f_bob_school" || style === "bob") {
      // Thai schoolgirl short ear-lobe bob (บ็อบสั้นติ่งหู) + straight blunt front bangs
      ctx.beginPath();
      ctx.moveTo(-r * 1.04, r * 0.54);
      ctx.bezierCurveTo(-r * 1.12, -r * 1.14, r * 1.06, -r * 1.16, r * 1.02, r * 0.36);
      ctx.quadraticCurveTo(r * 0.86, r * 0.52, r * 0.78, r * 0.30);
      ctx.lineTo(r * 0.76, -r * 0.14);
      // Straight blunt bangs across forehead
      ctx.lineTo(r * 0.48, -r * 0.10);
      ctx.lineTo(r * 0.42, -r * 0.22);
      ctx.lineTo(r * 0.34, -r * 0.10);
      ctx.lineTo(-r * 0.18, -r * 0.08);
      ctx.lineTo(-r * 0.26, -r * 0.20);
      ctx.lineTo(-r * 0.34, -r * 0.08);
      ctx.lineTo(-r * 0.64, -r * 0.08);
      // Neat straight cheek-framing bob edge to ear-lobe level
      ctx.lineTo(-r * 0.66, r * 0.58);
      ctx.quadraticCurveTo(-r * 0.88, r * 0.68, -r * 1.04, r * 0.54);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.5, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.05, r * 0.68, Math.PI * 1.18, Math.PI * 1.74);

    } else if (style === "f_shoulder") {
      // Shoulder-length straight hair with open parted forehead (front framing stops neatly at jaw so clothes stay clear)
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, r * 0.46);
      ctx.bezierCurveTo(-r * 1.10, -r * 1.14, r * 1.06, -r * 1.16, r * 0.98, r * 0.22);
      ctx.lineTo(r * 0.88, r * 0.66);
      ctx.lineTo(r * 0.72, -r * 0.26);
      ctx.quadraticCurveTo(r * 0.50, -r * 0.56, r * 0.26, -r * 0.68); // clean side-center part
      ctx.quadraticCurveTo(-r * 0.12, -r * 0.46, -r * 0.56, -r * 0.12);
      ctx.lineTo(-r * 0.70, r * 0.74);
      ctx.quadraticCurveTo(-r * 0.94, r * 0.72, -r * 1.02, r * 0.46);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.7, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.05, r * 0.68, Math.PI * 1.2, Math.PI * 1.72);

    } else if (style === "f_shoulder_bangs") {
      // Shoulder-length straight hair WITH full straight front bangs (front locks frame jaw cleanly)
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, r * 0.46);
      ctx.bezierCurveTo(-r * 1.10, -r * 1.14, r * 1.06, -r * 1.16, r * 0.98, r * 0.24);
      ctx.lineTo(r * 0.88, r * 0.68);
      ctx.lineTo(r * 0.74, -r * 0.06);
      // Full cute straight bangs with delicate gaps
      ctx.lineTo(r * 0.46, -r * 0.04);
      ctx.lineTo(r * 0.38, -r * 0.22);
      ctx.lineTo(r * 0.30, -r * 0.04);
      ctx.lineTo(-r * 0.14, -r * 0.02);
      ctx.lineTo(-r * 0.22, -r * 0.20);
      ctx.lineTo(-r * 0.30, -r * 0.02);
      ctx.lineTo(-r * 0.62, -r * 0.04);
      ctx.lineTo(-r * 0.70, r * 0.74);
      ctx.quadraticCurveTo(-r * 0.94, r * 0.72, -r * 1.02, r * 0.46);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.7, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.05, r * 0.68, Math.PI * 1.18, Math.PI * 1.74);

    } else if (style === "f_messy") {
      // Fluffy wild messy female hair (หัวฟูยุ่ง) + signature sticking-up ahoge!
      // Ahoge sprout on top
      ctx.beginPath();
      ctx.moveTo(-r * 0.08, -r * 0.98);
      ctx.quadraticCurveTo(-r * 0.22, -r * 1.54, r * 0.28, -r * 1.44);
      ctx.quadraticCurveTo(r * 0.04, -r * 1.24, r * 0.10, -r * 0.98);
      ctx.closePath();
      strokeFill(ctx, hi, OL, 1.45);
      // Fluffy uneven messy crown + layered wild bangs
      ctx.beginPath();
      ctx.moveTo(-r * 1.04, r * 0.44);
      ctx.lineTo(-r * 1.24, -r * 0.08);
      ctx.lineTo(-r * 0.96, -r * 0.42);
      ctx.lineTo(-r * 1.12, -r * 0.88);
      ctx.quadraticCurveTo(-r * 0.56, -r * 1.16, r * 0.06, -r * 1.14);
      ctx.quadraticCurveTo(r * 0.72, -r * 1.16, r * 1.12, -r * 0.64);
      ctx.lineTo(r * 0.98, -r * 0.32);
      ctx.lineTo(r * 1.16, r * 0.04);
      ctx.lineTo(r * 0.88, r * 0.36);
      ctx.lineTo(r * 0.72, -r * 0.16);
      ctx.lineTo(r * 0.54, r * 0.14);
      ctx.lineTo(r * 0.24, -r * 0.24);
      ctx.lineTo(-r * 0.06, r * 0.12);
      ctx.lineTo(-r * 0.36, -r * 0.20);
      ctx.lineTo(-r * 0.62, r * 0.28);
      ctx.lineTo(-r * 0.76, r * 0.82);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r * 1.1, r * 0.6, r * 0.6, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.08, r * 0.68, Math.PI * 1.2, Math.PI * 1.72);

    } else if (style === "f_wavy_short") {
      // Short bouncy wavy hair (หยักศกสั้น)
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, r * 0.40);
      ctx.quadraticCurveTo(-r * 1.24, -r * 0.08, -r * 1.02, -r * 0.56);
      ctx.bezierCurveTo(-r * 1.02, -r * 1.16, r * 1.04, -r * 1.18, r * 1.02, -r * 0.20);
      ctx.quadraticCurveTo(r * 1.14, r * 0.18, r * 0.88, r * 0.52);
      ctx.quadraticCurveTo(r * 0.70, r * 0.26, r * 0.74, -r * 0.16);
      // Soft curled wavy bangs
      ctx.quadraticCurveTo(r * 0.56, r * 0.14, r * 0.34, -r * 0.22);
      ctx.quadraticCurveTo(r * 0.08, r * 0.16, -r * 0.22, -r * 0.18);
      ctx.quadraticCurveTo(-r * 0.44, r * 0.14, -r * 0.58, r * 0.32);
      // Curled near-cheek wavy lock
      ctx.quadraticCurveTo(-r * 0.48, r * 0.68, -r * 0.76, r * 0.84);
      ctx.quadraticCurveTo(-r * 1.08, r * 0.74, -r * 1.02, r * 0.40);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.6, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.08, r * 0.68, Math.PI * 1.2, Math.PI * 1.72);

    } else if (style === "f_wavy_long" || style === "braid") {
      // Long romantic wavy hair (front cheek curls stay neat at jaw level; long waves flow behind torso!)
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, r * 0.32);
      ctx.bezierCurveTo(-r * 1.12, -r * 1.14, r * 1.08, -r * 1.16, r * 1.00, -r * 0.10);
      // Far wavy cheek curl
      ctx.quadraticCurveTo(r * 1.12, r * 0.34, r * 0.88, r * 0.64);
      ctx.quadraticCurveTo(r * 0.70, r * 0.36, r * 0.76, -r * 0.18);
      // Soft parted wavy bangs
      ctx.quadraticCurveTo(r * 0.54, r * 0.06, r * 0.30, -r * 0.38);
      ctx.quadraticCurveTo(r * 0.04, r * 0.08, -r * 0.32, -r * 0.26);
      ctx.quadraticCurveTo(-r * 0.56, r * 0.08, -r * 0.64, r * 0.34);
      // Near wavy cheek curl
      ctx.quadraticCurveTo(-r * 0.56, r * 0.66, -r * 0.80, r * 0.78);
      ctx.quadraticCurveTo(-r * 1.08, r * 0.66, -r * 1.02, r * 0.32);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.8, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.06, r * 0.70, Math.PI * 1.2, Math.PI * 1.72);

    } else if (style === "f_home_bun" || style === "ponytail") {
      // Cozy at-home bun front: softly gathered crown + airy wispy bangs + loose cheek tendrils
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, r * 0.14);
      ctx.bezierCurveTo(-r * 1.06, -r * 1.10, r * 1.02, -r * 1.12, r * 0.96, -r * 0.14);
      // Loose right wispy cheek tendril
      ctx.quadraticCurveTo(r * 1.04, r * 0.30, r * 0.82, r * 0.58);
      ctx.quadraticCurveTo(r * 0.76, r * 0.18, r * 0.72, -r * 0.22);
      // Soft wispy parted bangs
      ctx.lineTo(r * 0.48, -r * 0.04);
      ctx.lineTo(r * 0.28, -r * 0.34);
      ctx.lineTo(r * 0.04, r * 0.02);
      ctx.lineTo(-r * 0.22, -r * 0.30);
      ctx.lineTo(-r * 0.56, -r * 0.06);
      // Loose near cheek tendril curving gently down
      ctx.quadraticCurveTo(-r * 0.54, r * 0.48, -r * 0.74, r * 0.78);
      ctx.quadraticCurveTo(-r * 0.92, r * 0.48, -r * 0.84, r * 0.14);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.4, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.1, r * 0.66, Math.PI * 1.22, Math.PI * 1.72);

    } else if (style === "f_dreads_long") {
      // Long female dreadlocks: sculpted crown + side-framing front dreads (long cascading dreads sit cleanly behind torso!)
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.46, r * 0.96, r * 0.58, 0, Math.PI, TAU);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, -r * 0.3, hi, mid, dark), OL, 1.6);
      const frontLocks = [
        [-r * 0.46, -r * 0.90, -r * 1.06, r * 0.78, -r * 1.10, -r * 0.08, 4.3, 0.52],
        [-r * 0.16, -r * 0.98, -r * 0.80, r * 0.72, -r * 0.86, -r * 0.14, 4.3, 0.74],
        [ r * 0.18, -r * 0.96, -r * 0.54, r * 0.42, -r * 0.36, -r * 0.28, 4.1, 0],
        [ r * 0.44, -r * 0.86,  r * 0.92, r * 0.64,  r * 1.04, -r * 0.12, 3.9, 0.62],
      ];
      for (const l of frontLocks) drawDreadLock(ctx, l[0], l[1], l[2], l[3], l[4], l[5], l[6], hCol, l[7]);

    } else {
      // "f_long" / default silky long straight crown + anime bangs + neat jaw-framing side locks (long back hair behind torso!)
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, r * 0.46);
      ctx.bezierCurveTo(-r * 1.10, -r * 1.14, r * 1.06, -r * 1.16, r * 0.98, r * 0.16);
      ctx.lineTo(r * 0.88, r * 0.66);
      ctx.lineTo(r * 0.74, -r * 0.16);
      ctx.lineTo(r * 0.52, r * 0.06);
      ctx.lineTo(r * 0.26, -r * 0.24);
      ctx.lineTo(-r * 0.04, r * 0.08);
      ctx.lineTo(-r * 0.36, -r * 0.22);
      ctx.lineTo(-r * 0.64, r * 0.14);
      ctx.lineTo(-r * 0.72, r * 0.76);
      ctx.quadraticCurveTo(-r * 0.96, r * 0.72, -r * 1.02, r * 0.46);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.6, -r, r * 0.6, r * 0.7, hi, mid, dark), OL, 1.65);
      drawGloss(-r * 0.05, r * 0.68, Math.PI * 1.18, Math.PI * 1.74);
    }
    ctx.restore();
  }

  function drawHeadGear(ctx, id, P, customImg) {
    if (customImg) {
      drawImagePart(ctx, customImg);
      return;
    }
    if (!id || id === "none") return;
    const r = P.headR;
    ctx.save();
    if (id === "hat_kindergarten") {
      // Sunny yellow Japanese kindergarten hat (หมวกเหลืองเด็กอนุบาลญี่ปุ่น)
      // Cute white elastic chin strap peeking on the side
      ctx.strokeStyle = "#f4f6ff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, -r * 0.26);
      ctx.quadraticCurveTo(-r * 0.82, r * 0.56, -r * 0.24, r * 0.88);
      ctx.stroke();
      // Full rounded downward-sloping yellow brim
      ctx.beginPath();
      ctx.ellipse(r * 0.04, -r * 0.34, r * 1.30, r * 0.36, 0.04, 0, TAU);
      strokeFill(ctx, gradV(ctx, -r * 0.68, 0, "#ffe464", "#dca018"), OL, 1.65);
      // Rounded sunny yellow dome crown
      ctx.beginPath();
      ctx.arc(0, -r * 0.34, r * 0.96, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(0, -r * 0.18, -r * 0.96, -r * 0.34);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r * 0.7, -r * 1.3, r * 0.8, -r * 0.2, "#fff59a", "#f8c832", "#cf9114"), OL, 1.65);
      // Subtle golden hatband
      ctx.strokeStyle = "#d99212";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.38);
      ctx.quadraticCurveTo(0, -r * 0.24, r * 0.92, -r * 0.38);
      ctx.stroke();
      // Cute top yellow button
      ctx.beginPath();
      ctx.ellipse(0, -r * 1.30, 3.2, 2.0, 0, 0, TAU);
      strokeFill(ctx, "#ffe464", OL, 1.2);
    } else if (id === "cap_blue") {
      // Sporty blue baseball cap (หมวกแก๊ปสีฟ้า)
      ctx.beginPath();
      ctx.arc(0, -r * 0.28, r * 1.02, Math.PI * 1.02, Math.PI * 1.98);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r, -r * 1.2, r, 0, "#86c8ff", "#3874d4", "#1d428f"), OL, 1.7);
      // Subtle panel seam line
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.28);
      ctx.quadraticCurveTo(r * 0.32, -r * 0.84, r * 0.38, -r * 0.30);
      ctx.stroke();
      // Top button
      ctx.beginPath();
      ctx.ellipse(0, -r * 1.30, 2.8, 1.8, 0, 0, TAU);
      strokeFill(ctx, "#86c8ff", OL, 1.2);
      // Curved visor brim sticking right
      ctx.beginPath();
      ctx.ellipse(r * 0.64, -r * 0.28, r * 0.68, r * 0.22, 0.08, 0, TAU);
      strokeFill(ctx, gradV(ctx, -r * 0.45, -r * 0.08, "#3e7be0", "#1f428a"), OL, 1.5);
    } else if (id === "hat_hiking") {
      // Camouflage bucket hat (หมวกบัคเก็ตลายพราง): sloping brim, flat-topped crown, both with camo patches
      const patches = (list) => { for (const [c, x, y, w, h, q] of list) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x * r, y * r, w * r, h * r, q, 0, TAU); ctx.fill(); } };
      const camo = (path, base, list) => {
        path(); strokeFill(ctx, base, OL, 1.7);
        ctx.save(); path(); ctx.clip(); patches(list); ctx.restore();
        path(); ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
      };
      camo(() => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.94, -r * 0.56);
        ctx.quadraticCurveTo(-r * 1.14, -r * 0.34, -r * 1.36, -r * 0.20);
        ctx.quadraticCurveTo(0, r * 0.20, r * 1.40, -r * 0.20);
        ctx.quadraticCurveTo(r * 1.14, -r * 0.34, r * 0.94, -r * 0.56);
        ctx.closePath();
      }, gradV(ctx, -r * 0.56, 0, "#7f8452", "#565c36"), [["#b89d68", -0.86, -0.22, 0.26, 0.12, 0.3], ["#514c44", -0.22, -0.14, 0.30, 0.12, 0], ["#b89d68", 0.42, -0.14, 0.28, 0.12, -0.1], ["#514c44", 1.06, -0.28, 0.20, 0.10, -0.4]]);
      camo(() => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.98, -r * 0.46);
        ctx.quadraticCurveTo(-r * 0.92, -r * 1.02, -r * 0.74, -r * 1.24);
        ctx.quadraticCurveTo(0, -r * 1.46, r * 0.74, -r * 1.24);
        ctx.quadraticCurveTo(r * 0.92, -r * 1.02, r * 0.98, -r * 0.46);
        ctx.quadraticCurveTo(0, -r * 0.20, -r * 0.98, -r * 0.46);
        ctx.closePath();
      }, gradDiag(ctx, -r * 0.8, -r * 1.3, r * 0.8, -r * 0.2, "#979b68", "#767b4b", "#565c36"), [["#b89d68", -0.42, -1.10, 0.34, 0.13, 0.2], ["#514c44", -0.60, -0.74, 0.24, 0.16, 0.5], ["#b89d68", 0.24, -0.72, 0.34, 0.17, -0.3], ["#514c44", 0.66, -0.98, 0.20, 0.15, 0.4], ["#514c44", 0.10, -0.40, 0.26, 0.09, 0], ["#b89d68", -0.76, -0.46, 0.20, 0.09, 0.3]]);
      // Seam of the hatband and two brass eyelets
      ctx.strokeStyle = "rgba(38,34,24,0.6)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.64);
      ctx.quadraticCurveTo(0, -r * 0.40, r * 0.95, -r * 0.64);
      ctx.stroke();
      for (const x of [-0.66, -0.34]) {
        ctx.beginPath(); ctx.arc(x * r, -r * 0.80, 1.3, 0, TAU);
        ctx.fillStyle = "#2c261c"; ctx.fill(); ctx.strokeStyle = "#c79a4c"; ctx.lineWidth = 0.9; ctx.stroke();
      }
    } else if (id === "helm_iron") {
      // Open knight helm + flowing red plume
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, -r * 1.05);
      ctx.quadraticCurveTo(-r * 1.2, -r * 1.75, -r * 1.45, -r * 0.7);
      ctx.quadraticCurveTo(-r * 0.9, -r * 0.95, -r * 0.2, -r * 0.85);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 1.7, -r * 0.7, "#ff6c6c", "#a81c2c"), OL, 1.5);

      ctx.beginPath();
      ctx.arc(0, -r * 0.28, r * 1.08, Math.PI * 0.98, Math.PI * 2.02);
      ctx.lineTo(r * 0.94, r * 0.14);
      ctx.lineTo(r * 0.68, -r * 0.28);
      ctx.lineTo(-r * 0.62, -r * 0.28);
      ctx.lineTo(-r * 0.88, r * 0.30);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r, -r * 1.2, r, r * 0.2, "#ffffff", "#b8c4dc", "#5f6a86"), OL, 1.7);
      // Gold trim band
      ctx.strokeStyle = "#f2c652";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -r * 0.2, r * 1.04, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    } else if (id === "hat_ranger") {
      // Robin-hood feathered cap
      ctx.beginPath();
      ctx.moveTo(-r * 1.15, -r * 0.25);
      ctx.quadraticCurveTo(-r * 0.4, -r * 1.45, r * 1.15, -r * 0.32);
      ctx.quadraticCurveTo(0, -r * 0.05, -r * 1.15, -r * 0.25);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 1.3, -r * 0.2, "#78c864", "#2e6830"), OL, 1.7);
      // Red feather
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.75);
      ctx.quadraticCurveTo(-r * 1.15, -r * 1.65, -r * 1.35, -r * 1.3);
      ctx.quadraticCurveTo(-r * 0.85, -r * 0.95, -r * 0.4, -r * 0.65);
      ctx.closePath();
      strokeFill(ctx, "#ff6858", OL, 1.3);
    } else if (id === "hat_wizard") {
      // Wide brim + crooked pointed hat
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.42, r * 1.48, r * 0.38, -0.05, 0, TAU);
      strokeFill(ctx, gradV(ctx, -r * 0.8, 0, "#7c4cc0", "#3a1d68"), OL, 1.7);
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.48);
      ctx.quadraticCurveTo(-r * 0.35, -r * 1.9, -r * 0.95, -r * 1.95);
      ctx.quadraticCurveTo(r * 0.45, -r * 1.65, r * 0.82, -r * 0.48);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r, -r * 1.9, r, -r * 0.4, "#a872e8", "#582e98", "#2d1452"), OL, 1.7);
      // Gold hatband
      ctx.strokeStyle = "#f5d472";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, -r * 0.52);
      ctx.quadraticCurveTo(0, -r * 0.35, r * 0.8, -r * 0.52);
      ctx.stroke();
    } else if (id === "crown_halo") {
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, -r * 0.75);
      ctx.lineTo(-r * 0.48, -r * 1.22);
      ctx.lineTo(-r * 0.15, -r * 0.94);
      ctx.lineTo(0.5, -r * 1.32);
      ctx.lineTo(r * 0.32, -r * 0.94);
      ctx.lineTo(r * 0.65, -r * 1.18);
      ctx.lineTo(r * 0.68, -r * 0.74);
      ctx.closePath();
      strokeFill(ctx, gradV(ctx, -r * 1.35, -r * 0.7, "#fff8c4", "#f0be42", "#b07616"), "#4c3208", 1.5);
    } else if (id === "hood_warden") {
      // Peaked dark cloak hood framing the skull
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, r * 0.85);
      ctx.quadraticCurveTo(-r * 1.25, -r * 0.95, -r * 0.25, -r * 1.35);
      ctx.quadraticCurveTo(r * 0.95, -r * 1.15, r * 1.12, -r * 0.15);
      ctx.quadraticCurveTo(r * 0.65, -r * 0.65, -r * 0.18, -r * 0.65);
      ctx.quadraticCurveTo(-r * 0.75, -r * 0.25, -r * 0.62, r * 0.88);
      ctx.closePath();
      strokeFill(ctx, gradDiag(ctx, -r, -r * 1.3, r, r, "#564c76", "#2a233d", "#141022"), "#0c0814", 1.8);
    } else if (id === "cat_ears") {
      // Cute cyber cat ears headband
      const drawEar = (cx, flip) => {
        ctx.beginPath();
        ctx.moveTo(cx - 7 * flip, -r * 0.72);
        ctx.lineTo(cx - 2 * flip, -r * 1.38);
        ctx.lineTo(cx + 7 * flip, -r * 0.82);
        ctx.closePath();
        strokeFill(ctx, "#323750", OL, 1.5);
        ctx.beginPath();
        ctx.moveTo(cx - 4 * flip, -r * 0.8);
        ctx.lineTo(cx - 1.5 * flip, -r * 1.22);
        ctx.lineTo(cx + 4 * flip, -r * 0.86);
        ctx.closePath();
        ctx.fillStyle = "#52f4e2";
        ctx.fill();
      };
      drawEar(-r * 0.5, 1);
      drawEar(r * 0.45, -1);
    }
    ctx.restore();
  }

  function drawOverhead(ctx, id, P, t, customImg) {
    if (customImg) {
      ctx.save();
      ctx.translate(0, Math.sin(t * 3.2) * 2.5);
      drawImagePart(ctx, customImg);
      ctx.restore();
      return;
    }
    if (!id || id === "none") return;
    const r = P.headR;
    const bob = Math.sin(t * 3.4) * 2.5;
    ctx.save();
    ctx.translate(0, -r * 1.38 + bob);
    if (id === "sprout") {
      ctx.strokeStyle = "#3a8c3a";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(0, 0, -4, -5); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-7, -6, 6, 3.2, -0.4, 0, TAU); strokeFill(ctx, "#7ee058", "#1d4a1d", 1.2);
      ctx.beginPath(); ctx.ellipse(5, -5, 5.5, 3.0, 0.35, 0, TAU); strokeFill(ctx, "#9ef06e", "#1d4a1d", 1.2);
    } else if (id === "battle_crest") {
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(7, -1); ctx.lineTo(0, 8); ctx.lineTo(-7, -1); ctx.closePath();
      strokeFill(ctx, gradV(ctx, -10, 8, "#ff9a76", "#d82c3a"), "#420b14", 1.4);
    } else if (id === "hawk_feather") {
      ctx.beginPath();
      ctx.ellipse(0, -2, 11, 4, -0.35, 0, TAU);
      strokeFill(ctx, gradV(ctx, -6, 4, "#c8ffe0", "#38b478"), "#12422a", 1.3);
    } else if (id === "arcane_orbit") {
      ctx.strokeStyle = "rgba(180,130,255,0.75)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 5.5, 0, 0, TAU); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = t * 2.8 + i * (TAU / 3);
        ctx.fillStyle = "#e8c8ff";
        ctx.beginPath(); ctx.arc(Math.cos(a) * 18, Math.sin(a) * 5.5, 2.8, 0, TAU); ctx.fill();
      }
    } else if (id === "seraph_halo") {
      // Crisp double-stroke glow (zero ctx.shadowBlur GPU pass!)
      ctx.strokeStyle = "rgba(255, 216, 100, 0.36)";
      ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.ellipse(0, -1, 17, 5.2, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = "#fff5b8";
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(0, -1, 17, 5.2, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- Main Render Function ----------
   * Draws the 2.5D modular hero with feet at (X, Y).
   * - dir: 1 (facing right) or -1 (facing left). Smooth 2.5D turn squash supported via flipX.
   * - scale: world/preview scale (1.0 = REO in-game size; higher for Character Creator / Lab)
   * ------------------------------------------------------------------------ */
  function draw(ctx, X, Y, scale, look, state = {}) {
    if (look.crowd && !state.still && scale <= 2.4 && !state._bake) return drawCrowd(ctx, X, Y, scale, look, state);
    const P = PROPORTIONS[look.proportion] || PROPORTIONS.chibi;
    const skinKey = look.skin === "cosmic" ? "metallic" : (look.skin || "light");
    const skin = SKINS[skinKey] || SKINS.light;
    const suitKey = (look.outfitColor && OUTFIT_PALETTES[look.outfitColor]) ? look.outfitColor : "royal";
    const hCol = Array.isArray(look.hairColor) ? look.hairColor : (HAIR_COLORS[look.hairColor] || HAIR_COLORS.silver);
    const eCol = Array.isArray(look.eyeColor) ? look.eyeColor : (EYE_COLORS[look.eyeColor] || EYE_COLORS.blue);
    const sl = P.id === "v2" && look.usePng !== false ? v2WardenSlots(look.slots || {}) : look.slots || {};
    const cust = look.customParts || null;
    const usePng = look.usePng !== false;
    const useBake = !usePng && !cust && scale <= 2.4;
    const headMeta = CATALOG_MAP.head[sl.head] || {};
    const bodyMeta = CATALOG_MAP.body[sl.body] || {};
    const wpnMeta  = CATALOG_MAP.mainhand[sl.mainhand] || { kind: "melee" };

    // Optional hair color hue filter for painted PNG hair/head
    const hairHueMap = { pink: "", silver: "saturate(0.18) brightness(1.08)", black: "saturate(0.22) brightness(0.68)", brown: "hue-rotate(-325deg) saturate(0.85)", blonde: "hue-rotate(65deg) brightness(1.06)", red: "hue-rotate(20deg) saturate(1.3)", blue: "hue-rotate(210deg) saturate(1.1)", mint: "hue-rotate(155deg) saturate(0.95)" };
    const hTint = (usePng && typeof look.hairColor === "string" && hairHueMap[look.hairColor]) || "";
    const withHairTint = rec => (rec && hTint) ? { ...rec, filter: rec.filter ? (rec.filter + " " + hTint) : hTint } : rec;

    const isV2 = P.id === "v2" && usePng;
    const jobSuit = isV2 && V2_SUITS[look.job] ? look.job : "default";                   // V2: whose arms and legs to draw
    const suit = (j) => (j === "default" || paintedReady(j) ? j : "default");             // the Beginner suit stands in while a suit loads
    const armSuit = isV2 ? suit(V2_BODY_SUIT[sl.body] || jobSuit) : "default", legSuit = isV2 ? suit(V2_LEG_SUIT[sl.leg] || jobSuit) : "default";
    const bodyId = isV2 && V2_BODY_SUIT[sl.body] && armSuit !== V2_BODY_SUIT[sl.body] ? "none" : sl.body;
    const rawPose = solvePose({ ...state, weaponKind: wpnMeta.kind, weaponId: sl.mainhand, shield: sl.offhand && sl.offhand !== "none" }, P);
    const t = state.time || 0;
    const poseKey = state.poseId ? (state.poseId + ":" + P.id) : (state.seed != null ? "ent:" + state.seed + ":" + P.id : null);
    const pose = blendPose(poseKey, rawPose, t, !!state.still);
    const seed = state.seed || 0;
    const sc = scale * P.worldScale;
    const flipX = state.flipX != null ? state.flipX : (state.dir < 0 ? -1 : 1);

    ctx.save();
    ctx.translate(X, Y);

    // 1. Soft 2.5D Isometric Ground Shadow
    if (!state.noShadow) {
      const shW = 19 * sc * pose.shadowScale;
      const shH = 6.2 * sc * pose.shadowScale;
      ctx.fillStyle = "rgba(14, 12, 28, 0.34)";
      ctx.beginPath();
      ctx.ellipse(0, -1 * sc, shW, shH, 0, 0, TAU);
      ctx.fill();
    }

    // Apply scale & 2-sided Left/Right horizontal mirror (+ 2.5D turn squash)
    ctx.scale(sc * flipX, sc);
    ctx.translate(0, pose.rootY);
    if (pose.rootRot) ctx.rotate(pose.rootRot);

    // 2. Back Aura
    drawAura(ctx, sl.aura, "back", P, t, seed);

    // V2 in the field: the painted lines are thinner than a pixel, so draw the hero on its own layer and rim it (see 3g2)
    const field = isV2 && scale <= 2.4 ? v2Layer(ctx, sc, V2_LONG.has(sl.mainhand) ? V2_TALL : look.crowd ? V2_BOX : V2_FULL) : null, screen = ctx;
    if (field) ctx = field.g;

    // 3. Torso Root Transform (with subtle squash & stretch!)
    ctx.save();
    ctx.translate(pose.torsoX, pose.torsoY);
    ctx.rotate(pose.torsoRot);
    if (pose.torsoSX !== 1 || pose.torsoSY !== 1) ctx.scale(pose.torsoSX, pose.torsoSY);

    // 3a. Back slot (Wings / Cape)
    const cloak = isV2 && sl.body === "cloak_warden", handTone = cloak ? "glove" : skinKey;
    if (!state.noWing && isV2 && sl.back === "wings_chains") drawV2Chains(ctx, P, pose, t);
    else if (!state.noWing) {
      drawBackPiece(ctx, sl.back, P, pose, t, getImagePart("back", sl.back, cust, usePng));
    }

    // 3a2. Back Hair (rendered BEHIND torso, shoulders & clothes so long hair flows naturally down the back!)
    if (!headMeta.hidesHair && !isV2) {
      ctx.save();
      ctx.translate(pose.headX, pose.headY);
      ctx.rotate(pose.headRot);
      if (useBake) {
        const hKey = Array.isArray(look.hairColor) ? look.hairColor.join(",") : (look.hairColor || "silver");
        const hbKey = "hb|" + P.id + "|" + (look.hairStyle || "m_undercut") + "|" + hKey;
        const hbSpr = getBakedSprite(hbKey, -66, -74, 132, 160, (bctx) => {
          drawHairBack(bctx, look.hairStyle, hCol, P, { capeWave: 0 }, null);
        });
        blitBaked(ctx, hbSpr);
      } else {
        drawHairBack(ctx, look.hairStyle, hCol, P, pose, withHairTint(getImagePart("hair_back", look.hairStyle, cust, usePng)));
      }
      ctx.restore();
    }

    if (isV2 && !headMeta.hidesHair) {
      const back = v2Head(look, "back", null, false, false, false, state.poseId);
      if (back) { ctx.save(); ctx.translate(pose.headX, pose.headY); ctx.rotate(pose.headRot); drawImagePart(ctx, back); ctx.restore(); }
    }

    // 3b. Far Arm (2-bone shoulder + elbow!) + Offhand (behind torso)
    ctx.save();
    ctx.translate(pose.armB.x, pose.armB.y);
    ctx.rotate(pose.armB.rot);
    const farArmImg = (sl.arm && sl.arm !== "none")
      ? (getImagePart("arm", sl.arm, cust, usePng) || getImagePart("arm_far", armSuit, cust, usePng))
      : getImagePart("arm_far", armSuit, cust, usePng);
    const offImg = isV2 && V2_GEAR[sl.offhand] ? v2Gear(sl.offhand, look.gearLv && look.gearLv.offhand) : getImagePart("offhand", sl.offhand, cust, usePng);
    const drawOffTip = () => {
      if (isV2 && farArmImg && farArmImg.hand) {   // the shield itself is drawn over the torso, see 3e2
        drawImagePart(ctx, v2Hand(offImg ? farArmImg.hand.fist : farArmImg.hand.open, handTone));
        if (offImg) return;
      }
      if (useBake && sl.offhand && sl.offhand !== "none") {
        const ohSpr = getBakedSprite("oh|" + P.id + "|" + sl.offhand, -24, -28, 52, 56, (bctx) => {
          drawOffhand(bctx, sl.offhand, P, null);
        });
        blitBaked(ctx, ohSpr);
      } else {
        drawOffhand(ctx, sl.offhand, P, offImg);
      }
    };
    if (!drawArticulatedLimb(ctx, farArmImg, pose.armB.bend, true, drawOffTip)) {
      drawArm(ctx, sl.arm, sl.body, skin, P, true, farArmImg, pose.armB.bend, drawOffTip, useBake, skinKey, suitKey);
    }
    ctx.restore();

    // 3c. Far Leg + Foot (2-bone hip + knee! Tucked cleanly behind torso)
    if (!bodyMeta.hidesLegs) {
      const hasLegGear = sl.leg && sl.leg !== "none";
      const farLegImg = hasLegGear
        ? (getImagePart("leg_full", sl.leg, cust, usePng) || getImagePart("leg_far", legSuit, cust, usePng))
        : getImagePart("leg_far", legSuit, cust, usePng);
      const nearLegImg = hasLegGear
        ? (getImagePart("leg_full", sl.leg, cust, usePng) || getImagePart("leg_near", legSuit, cust, usePng))
        : getImagePart("leg_near", legSuit, cust, usePng);

      ctx.save();
      ctx.translate(pose.legB.x, pose.legB.y);
      ctx.rotate(pose.legB.rot);
      if (!drawArticulatedLimb(ctx, farLegImg, pose.legB.bend, true)) {
        drawLegAndFoot(ctx, sl.leg, sl.foot, P, true, getImagePart("leg", sl.leg, cust, usePng), getImagePart("foot", sl.foot, cust, usePng), farLegImg, pose.legB.bend, useBake, suitKey);
      }
      ctx.restore();

      // 3d. Near Leg + Foot (2-bone hip + knee!)
      ctx.save();
      ctx.translate(pose.legF.x, pose.legF.y);
      ctx.rotate(pose.legF.rot);
      if (!drawArticulatedLimb(ctx, nearLegImg, pose.legF.bend, false)) {
        drawLegAndFoot(ctx, sl.leg, sl.foot, P, false, getImagePart("leg", sl.leg, cust, usePng), getImagePart("foot", sl.foot, cust, usePng), nearLegImg, pose.legF.bend, useBake, suitKey);
      }
      ctx.restore();
    }

    // 3e. Torso Base + Armor / Outfit
    const bodyBaseImg = getImagePart("body_base", "default", cust, usePng);
    const bodyGearImg = (bodyId && bodyId !== "none") ? getImagePart("body", bodyId, cust, usePng) : null;
    if (bodyBaseImg && (!bodyGearImg || bodyId === "none")) {
      drawImagePart(ctx, bodyBaseImg);
    }
    const bodyIdDraw = (bodyId && bodyId !== "none") ? bodyId : (!bodyBaseImg ? "tunic_beg" : null);
    if (cloak) drawV2Cloak(ctx, pose, t, state);
    else if (bodyIdDraw) {
      if (useBake) {
        const toKey = "to|" + P.id + "|" + (look.sex || "m") + "|" + bodyIdDraw + "|" + (bodyIdDraw === "tunic_beg" ? suitKey : "") + "|" + (sl.leg || "none");
        const toSpr = getBakedSprite(toKey, -34, -P.torsoH - 16, 68, P.torsoH + P.legLen + 30, (bctx) => {
          drawTorso(bctx, bodyIdDraw, sl.leg, look.sex || "m", skin, P, { capeWave: 0 }, null, suitKey);
        });
        blitBaked(ctx, toSpr);
      } else {
        drawTorso(ctx, bodyIdDraw, sl.leg, look.sex || "m", skin, P, pose, bodyGearImg, suitKey);
      }
    }

    // 3e2. V2 shield: follows the far fist but stays upright, in front of the body
    if (isV2 && offImg) {
      const sp = getSplitLimb(farArmImg);
      if (sp) {
        const s = farArmImg.w / sp.nw, B = pose.armB;
        ctx.save();
        ctx.translate(B.x, B.y); ctx.rotate(B.rot);
        ctx.translate((sp.jx - sp.px) * s, (sp.jy - sp.py) * s); ctx.rotate(B.bend);
        ctx.translate((sp.tx - sp.jx) * s, (sp.ty - sp.jy) * s);
        ctx.rotate(-(B.rot + B.bend) * 0.92 - pose.torsoRot * 0.5);
        drawImagePart(ctx, offImg);
        ctx.restore();
      }
    }

    // 3f. Head Bone (Head/Face -> Face Gear -> Hair Front -> Head Gear -> Overhead; back hair is already behind torso at 3a2!)
    ctx.save();
    ctx.translate(pose.headX, pose.headY);
    ctx.rotate(pose.headRot);
    const faceId = look.face || "normal";
    if (isV2 && sl.head === "hood_warden") {
      drawImagePart(ctx, IMAGE_PARTS.head.hood_warden);      // the painted hood has its own skull: no head, face or hair below it
    } else if (useBake) {
      const hKey = Array.isArray(look.hairColor) ? look.hairColor.join(",") : (look.hairColor || "silver");
      const eKey = Array.isArray(look.eyeColor) ? look.eyeColor.join(",") : (look.eyeColor || "blue");
      const hfKey = "hf2|" + P.id + "|" + (look.sex || "m") + "|" + skinKey + "|" + (look.hairStyle || "m_undercut") + "|" + hKey + "|" + faceId + "|" + eKey + "|" + (sl.face || "none") + "|" + (sl.head || "none") + "|" + (pose.blink ? 1 : 0);
      const headSpr = getBakedSprite(hfKey, -66, -74, 132, 148, (bctx) => {
        const staticPose = { capeWave: 0, blink: pose.blink };
        drawHeadBaseAndFace(bctx, skin, eCol, look.sex || "m", P, staticPose, !!headMeta.skullFace, faceId, 0);
        if (!headMeta.skullFace && sl.face && sl.face !== "none") drawFaceGear(bctx, sl.face, P, null);
        if (!headMeta.hidesHair) drawHairFront(bctx, look.hairStyle, hCol, P, null);
        drawHeadGear(bctx, sl.head, P, null);
      });
      blitBaked(ctx, headSpr);
    } else {
      const custHeadBase = isV2 ? v2Head(look, "head", state.kind, pose.blink, !!field, headMeta.hidesHair, state.poseId) : getImagePart("head_base", look.sex || "f", cust, usePng);
      if (custHeadBase || isV2) {
        drawImagePart(ctx, custHeadBase);
        if (!headMeta.skullFace && sl.face && sl.face !== "none") {
          drawFaceGear(ctx, sl.face, P, getImagePart("face", sl.face, cust, usePng));
        }
        if (custHeadBase && custHeadBase.isBald && !headMeta.hidesHair) {
          drawHairFront(ctx, look.hairStyle, hCol, P, withHairTint(getImagePart("hair_front", look.hairStyle, cust, usePng)));
        }
      } else {
        drawHeadBaseAndFace(ctx, skin, eCol, look.sex || "m", P, pose, !!headMeta.skullFace, faceId, t);
        if (!headMeta.skullFace && sl.face && sl.face !== "none") {
          drawFaceGear(ctx, sl.face, P, getImagePart("face", sl.face, cust, usePng));
        }
        if (!headMeta.hidesHair) {
          drawHairFront(ctx, look.hairStyle, hCol, P, getImagePart("hair_front", look.hairStyle, cust, usePng));
        }
      }
      if (isV2 && V2_HATS[sl.head]) drawImagePart(ctx, v2Hat(sl.head, v2Hair(look.hairStyle).id));     // painted hat; nothing until its picture is loaded
      else {
        if (isV2) { ctx.save(); v2HatFit(ctx); }
        drawHeadGear(ctx, sl.head, P, getImagePart("head", sl.head, cust, usePng));
        if (isV2) ctx.restore();
      }
    }
    drawOverhead(ctx, sl.overhead, P, t, getImagePart("overhead", sl.overhead, cust, usePng));
    ctx.restore();

    // 3g. Near Arm (2-bone shoulder + elbow!) + Mainhand Weapon locked to fist!
    ctx.save();
    ctx.translate(pose.armF.x, pose.armF.y);
    ctx.rotate(pose.armF.rot);
    const nearArmImg = (sl.arm && sl.arm !== "none")
      ? (getImagePart("arm", sl.arm, cust, usePng) || getImagePart("arm_near", armSuit, cust, usePng))
      : getImagePart("arm_near", armSuit, cust, usePng);
    const wpnImg = isV2 && V2_GEAR[sl.mainhand] ? v2Gear(sl.mainhand, look.gearLv && look.gearLv.mainhand) : getImagePart("mainhand", sl.mainhand, cust, usePng);
    pose._lateGlow = !!field;
    const drawWpnTip = () => {
      if (useBake && sl.mainhand && sl.mainhand !== "none" && !(sl.mainhand === "longbow" && pose.bowDraw > 0.05) && pose.castGlow <= 0.05) {
        const isScythe = sl.mainhand === "scythe_warden";
        const isFrostStaff = sl.mainhand === "staff_crystal";
        const mhSpr = getBakedSprite(
          "mh|" + P.id + "|" + sl.mainhand,
          isScythe ? -26 : isFrostStaff ? -38 : -42,
          isScythe ? -128 : isFrostStaff ? -128 : -88,
          isScythe ? 114 : isFrostStaff ? 76 : 92,
          isScythe ? 172 : isFrostStaff ? 180 : 126,
          (bctx) => {
            drawMainhand(bctx, sl.mainhand, P, { wpnRot: 0, bowDraw: 0, castGlow: 0, _bakeStatic: true }, 0, null);
          }
        );
        ctx.save();
        ctx.rotate(pose.wpnRot);
        blitBaked(ctx, mhSpr);
        if (isFrostStaff) drawFrostStaffFx(ctx, P, t);
        ctx.restore();
      } else {
        drawMainhand(ctx, sl.mainhand, P, pose, t, wpnImg);
      }
      if (isV2 && nearArmImg && nearArmImg.hand) drawImagePart(ctx, v2Hand(sl.mainhand && sl.mainhand !== "none" ? nearArmImg.hand.fist : nearArmImg.hand.open, handTone));
    };
    if (!drawArticulatedLimb(ctx, nearArmImg, pose.armF.bend, false, drawWpnTip)) {
      drawArm(ctx, sl.arm, sl.body, skin, P, false, nearArmImg, pose.armF.bend, drawWpnTip, useBake, skinKey, suitKey);
    }
    ctx.restore();

    ctx.restore(); // end torso

    // 3g2. V2 layer back to the screen with a dark rim
    if (field) {
      ctx = screen; field.flush(ctx, 0.4);
      const m = pose._lateGlow;
      if (m && m !== true) { ctx.save(); ctx.setTransform(m.a, m.b, m.c, m.d, m.e + field.ox, m.f + field.oy); drawV2Glow(ctx, wpnImg, pose.castGlow); ctx.restore(); }
    }

    // 3h. Character-space Melee VFX (curved cleave arc for heavy blades, crisp linear piercing streak for dagger stab!)
    if (pose.slashArc > 0.05) {
      ctx.save();
      const a = pose.slashArc;
      const arcCol = sl.mainhand === "scythe_warden" ? "#ff3858" : sl.mainhand === "greatsword" ? "#ffbe64" : "#8ee8ff";
      const cy = P.torsoY - P.torsoH * 0.45;
      ctx.globalAlpha = a * 0.72;
      ctx.strokeStyle = arcCol;
      ctx.lineWidth = 11 * a;
      ctx.lineCap = "round";
      const wide = isV2 && sl.mainhand === "scythe_warden" ? 34 : isV2 && sl.mainhand === "greatsword" ? 12 : 0, a0 = wide ? 0.4 : 0;   // the painted sword reaches further; keep the arc off the face
      ctx.beginPath(); ctx.arc(8 + wide / 3, cy, 42 + wide, -1.45 + a0, 0.65); ctx.stroke();
      ctx.globalAlpha = a * 0.92;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3.8 * a;
      ctx.beginPath(); ctx.arc(10 + wide / 3, cy, 42 + wide, -1.25 + a0, 0.55); ctx.stroke();
      ctx.restore();
    } else if (pose.thrustFx > 0.05) {
      ctx.save();
      const a = pose.thrustFx;
      const isGold = !!state.slash;
      const cOuter = isGold ? "#ffbe48" : "#7cd8ff";
      const cMid   = isGold ? "#fff2a6" : "#d6f2ff";
      const cy = P.torsoY + P.shoulderY * 0.78;
      const x0 = P.armLen * 1.15;
      const len = (isGold ? 54 : 40) * (0.45 + 0.55 * a);
      const x1 = x0 + len;
      // Tapered piercing spear flash shooting straight forward from the dagger tip
      ctx.globalAlpha = a * 0.78;
      ctx.fillStyle = cOuter;
      ctx.beginPath();
      ctx.moveTo(x0 - 4, cy);
      ctx.lineTo(x0 + len * 0.28, cy - 5.2 * a);
      ctx.lineTo(x1 + 6, cy);
      ctx.lineTo(x0 + len * 0.28, cy + 5.2 * a);
      ctx.closePath();
      ctx.fill();
      // Bright white-hot piercing core needle
      ctx.globalAlpha = a * 0.95;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(x0, cy);
      ctx.lineTo(x0 + len * 0.30, cy - 2.1 * a);
      ctx.lineTo(x1 + 9, cy);
      ctx.lineTo(x0 + len * 0.30, cy + 2.1 * a);
      ctx.closePath();
      ctx.fill();
      // Parallel wind speed lines
      ctx.globalAlpha = a * 0.65;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0 - 8, cy - 6.5); ctx.lineTo(x0 + len * 0.62, cy - 6.5);
      ctx.moveTo(x0 - 6, cy + 6.5); ctx.lineTo(x0 + len * 0.56, cy + 6.5);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Front Aura / Smoke
    drawAura(ctx, sl.aura, "front", P, t, seed);

    // 5. Hurt white flash
    if (pose.hitFlash) {
      ctx.fillStyle = "rgba(255,255,255,0.38)";
      ctx.beginPath();
      ctx.ellipse(0, P.torsoY - 12, 24, 42, 0, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  /* ---------- Job Presets & REO Game State Adapter ---------- */
  const JOB_DEFAULTS = {
    beginner:    { head: "cap_blue",   overhead: "none",         face: "none",       body: "tunic_beg",    arm: "gloves_cloth",   leg: "pants_trav",     foot: "boots_trav",     mainhand: "knife",      offhand: "buckler",      back: "none",       aura: "none",        hairM: "m_undercut", hairF: "f_bob_school" },
    fighter:     { head: "helm_iron",  overhead: "none",         face: "none",       body: "plate_red",    arm: "gauntlets_iron", leg: "greaves_plate",  foot: "sabatons_plate", mainhand: "greatsword", offhand: "tower_shield", back: "cape_red",   aura: "none",        hairM: "m_messy",    hairF: "f_home_bun" },
    ranger:      { head: "hat_ranger", overhead: "none",         face: "none",       body: "vest_ranger",  arm: "gloves_archer",  leg: "leggings_scout", foot: "boots_swift",    mainhand: "longbow",    offhand: "none",         back: "cape_green", aura: "none",        hairM: "m_kr_wavy",  hairF: "f_wavy_long" },
    spellcaster: { head: "hat_wizard", overhead: "none",         face: "none",       body: "robe_caster",  arm: "gloves_rune",    leg: "skirt_mage",     foot: "slippers_mage",  mainhand: "staff_wood", offhand: "arcane_ward",  back: "none",       aura: "none",        hairM: "m_middle",   hairF: "f_long" },
    caster:      { head: "hat_wizard", overhead: "none",         face: "none",       body: "robe_caster",  arm: "gloves_rune",    leg: "skirt_mage",     foot: "slippers_mage",  mainhand: "staff_wood", offhand: "arcane_ward",  back: "none",       aura: "none",        hairM: "m_middle",   hairF: "f_long" },
    supporter:   { head: "crown_halo", overhead: "none",         face: "none",       body: "vestment_sup", arm: "gloves_holy",    leg: "skirt_cleric",   foot: "sandals_holy",   mainhand: "mace_holy",  offhand: "grace_aegis",  back: "none",       aura: "none",        hairM: "m_kr_part",  hairF: "f_shoulder_bangs" },
    support:     { head: "crown_halo", overhead: "none",         face: "none",       body: "vestment_sup", arm: "gloves_holy",    leg: "skirt_cleric",   foot: "sandals_holy",   mainhand: "mace_holy",  offhand: "grace_aegis",  back: "none",       aura: "none",        hairM: "m_kr_part",  hairF: "f_shoulder_bangs" },
  };

  // Map REO's 14 equipment slots (gParse(id).arch + slot) -> MODRIG part ids
  // Face-gear is stats-only across all classes (never rendered over the face, keeping expressions clear and reducing render work).
  const EQ_PART_MAP = {
    head:     { beginner: "cap_blue",   fighter: "helm_iron",     ranger: "hat_ranger",     spellcaster: "hat_wizard",   supporter: "crown_halo" },
    overhead: { beginner: "sprout",     fighter: "battle_crest",  ranger: "hawk_feather",   spellcaster: "arcane_orbit", supporter: "seraph_halo" },
    aura:     { beginner: "aura_faint", fighter: "aura_battle",   ranger: "aura_wind",      spellcaster: "aura_mana",    supporter: "aura_holy" },
    face:     { beginner: "none",       fighter: "none",          ranger: "none",           spellcaster: "none",         supporter: "none" },
    body:     { beginner: "tunic_beg",  fighter: "plate_red",     ranger: "vest_ranger",    spellcaster: "robe_caster",  supporter: "vestment_sup" },
    arm:      { beginner: "gloves_cloth", fighter: "gauntlets_iron", ranger: "gloves_archer", spellcaster: "gloves_rune", supporter: "gloves_holy" },
    leg:      { beginner: "pants_trav", fighter: "greaves_plate", ranger: "leggings_scout", spellcaster: "skirt_mage",   supporter: "skirt_cleric" },
    foot:     { beginner: "boots_trav", fighter: "sabatons_plate", ranger: "boots_swift",   spellcaster: "slippers_mage", supporter: "sandals_holy" },
    mainhand: { beginner: "knife",      fighter: "greatsword",    ranger: "longbow",        spellcaster: "staff_wood",   supporter: "mace_holy" },
    offhand:  { beginner: "buckler",    fighter: "tower_shield",  ranger: "none",           spellcaster: "arcane_ward",  supporter: "grace_aegis" },
  };

  const COS_PART_MAP = {
    wingWhite:    { back: "wings_light" },
    staffCrystal: { mainhand: "staff_crystal" },
    wardenHood:   { head: "hood_warden" },
    wardenCloak:  { body: "cloak_warden", aura: "aura_warden_smoke" },
    wardenScythe: { mainhand: "scythe_warden", offhand: "none" },
    wardenChains: { back: "wings_chains" },
  };

  const ALL_HAIR_SET = new Set([
    "m_skinhead", "m_crew", "m_undercut", "m_middle", "m_messy", "m_kr_part", "m_kr_wavy", "m_samurai", "m_long", "m_dreads",
    "f_skinhead", "f_bob_school", "f_shoulder", "f_shoulder_bangs", "f_messy", "f_wavy_short", "f_wavy_long", "f_home_bun", "f_long", "f_dreads_long",
  ]);

  function mapHairStyle(style, sex, jobDef, painted) {
    if (painted && V2_HAIRS[style]) return style;
    if (style && ALL_HAIR_SET.has(style)) return style;
    const isF = sex === "f";
    const legacy = {
      spiky: isF ? "f_messy" : "m_messy",
      upright: isF ? "f_messy" : "m_messy",
      fluffy: isF ? "f_messy" : "m_messy",
      curly: isF ? "f_wavy_short" : "m_kr_wavy",
      student: isF ? "f_bob_school" : "m_undercut",
      bald: isF ? "f_skinhead" : "m_skinhead",
      long: isF ? "f_long" : "m_long",
      straight: isF ? "f_long" : "m_long",
      longcurly: isF ? "f_wavy_long" : "m_kr_wavy",
      ponytail: isF ? "f_home_bun" : "m_samurai",
      bob: "f_bob_school",
      bobS: "f_bob_school",
      bobL: "f_shoulder",
      afro: isF ? "f_messy" : "m_messy",
      twin: "f_wavy_short",
      braid: "f_wavy_long",
      m_tousled: "m_messy",      // painted-only styles: nearest code-drawn one
      f_aline: "f_shoulder",
    };
    return (style && legacy[style]) || (isF ? jobDef.hairF : jobDef.hairM);
  }

  function makeJobLook(job, sex = "m", proportion = "chibi", overrides = {}) {
    const jd = JOB_DEFAULTS[job] || JOB_DEFAULTS.beginner;
    return {
      proportion,
      job,
      gearLv: overrides.gearLv || null,
      sex,
      skin: overrides.skin || "light",
      face: overrides.face || "normal",
      hairStyle: overrides.hairStyle || (sex === "f" ? jd.hairF : jd.hairM),
      hairColor: overrides.hairColor || (job === "spellcaster" || job === "caster" ? (sex === "f" ? "pink" : "silver") : job === "supporter" || job === "support" ? "blonde" : job === "fighter" ? "red" : "brown"),
      eyeColor: overrides.eyeColor || (job === "spellcaster" || job === "caster" ? "purple" : job === "ranger" ? "mint" : job === "supporter" || job === "support" ? "blonde" : "blue"),
      slots: {
        head: jd.head, overhead: jd.overhead, face: jd.face, body: jd.body,
        arm: jd.arm, leg: jd.leg, foot: jd.foot, mainhand: jd.mainhand,
        offhand: jd.offhand, back: jd.back, aura: jd.aura,
        ...(overrides.slots || {}),
      },
      customParts: overrides.customParts || null,
    };
  }

  /* Builds a MODRIG look directly from REO's live game state (S.equip + S.cos + S.app) */
  function fromGameState({ arch, sex, app, equip, cos, proportion = "chibi", gParseFn, customParts }) {
    const jd = JOB_DEFAULTS[arch] || JOB_DEFAULTS.beginner;
    const slots = {
      head: "none", overhead: "none", face: "none", body: jd.body,
      arm: "none", leg: jd.leg, foot: jd.foot, mainhand: "none",
      offhand: "none", back: jd.back, aura: "none",
    };

    let headArch = null;
    const gearLv = {};                       // level of each worn piece (painted weapons and shields change with it)
    if (equip && gParseFn) {
      for (const sl of Object.keys(EQ_PART_MAP)) {
        const it = equip[sl];
        if (it && it.id) {
          const parsed = gParseFn(it.id);
          if (sl === "head") headArch = parsed.arch;
          const part = EQ_PART_MAP[sl][parsed.arch];
          if (part) { slots[sl] = part; gearLv[sl] = parsed.L; }
        }
      }
    } else {
      Object.assign(slots, {
        head: jd.head, body: jd.body, arm: jd.arm, leg: jd.leg,
        foot: jd.foot, mainhand: jd.mainhand, offhand: jd.offhand, back: jd.back,
      });
      headArch = arch || "beginner";
    }

    // Apply player's chosen Beginner Hat style when wearing Beginner headgear (or Beginner default)
    if (app && app.hat && BEGINNER_HATS.includes(app.hat)) {
      if ((arch || "beginner") === "beginner" && (headArch === "beginner" || slots.head === "cap_blue" || !equip)) {
        slots.head = app.hat;
      }
    }

    // Costumes visually override equipment slots (just like real MMORPG fashion!)
    if (cos) {
      for (const k of Object.values(cos)) {
        const cm = k && COS_PART_MAP[k];
        if (cm) Object.assign(slots, cm);
      }
    }

    if (proportion === "v2" && V2_SUITS[arch]) {        // the painted suits have no cape or headgear yet, and the code-drawn ones do not match them
      if (slots.back === jd.back) slots.back = "none";
      if (slots.head === EQ_PART_MAP.head[arch]) slots.head = "none";
    }

    return {
      proportion,
      job: arch || "beginner",
      gearLv,
      sex: sex || "m",
      skin: (app && (app.skin === "cosmic" ? "metallic" : app.skin)) || "light",
      face: (app && app.face) || "normal",
      outfitColor: (app && app.suit && OUTFIT_PALETTES[app.suit]) ? app.suit : "royal",
      hairStyle: mapHairStyle(app && app.style, sex || "m", jd, proportion === "v2"),
      hairColor: (app && app.hc) || (arch === "spellcaster" ? (sex === "f" ? "pink" : "silver") : "brown"),
      eyeColor: (app && app.ec) || "blue",
      slots,
      customParts: customParts || null,
    };
  }

  /* ---------- Thumbnail Preview Renderers for Character Creator ---------- */
  function drawHairPreview(ctx, w, h, opts = {}) {
    const P = PROPORTIONS.sd;
    const skin = SKINS[opts.skin] || SKINS.light;
    const hCol = Array.isArray(opts.hairColor) ? opts.hairColor : (HAIR_COLORS[opts.hairColor] || HAIR_COLORS.silver);
    const eCol = Array.isArray(opts.eyeColor) ? opts.eyeColor : (EYE_COLORS[opts.eyeColor] || EYE_COLORS.blue);
    const sex = opts.sex || "m";
    const style = opts.style || (sex === "f" ? "f_bob_school" : "m_undercut");
    const face = opts.face || "normal";
    const pose = { capeWave: 0, blink: false, hurtEye: false };
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    const sc = Math.min(w, h) / 72;
    ctx.translate(w * 0.52, h * 0.48);
    ctx.scale(sc, sc);
    drawHairBack(ctx, style, hCol, P, pose, null);
    drawHeadBaseAndFace(ctx, skin, eCol, sex, P, pose, false, face, 0);
    drawHairFront(ctx, style, hCol, P, null);
    ctx.restore();
  }

  function drawFacePreview(ctx, w, h, opts = {}) {
    const P = PROPORTIONS.chibi;
    const skin = SKINS[opts.skin] || SKINS.light;
    const eCol = Array.isArray(opts.eyeColor) ? opts.eyeColor : (EYE_COLORS[opts.eyeColor] || EYE_COLORS.blue);
    const sex = opts.sex || "m";
    const face = opts.face || "normal";
    const pose = { capeWave: 0, blink: false, hurtEye: false };
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    const sc = Math.min(w, h) / 62;
    ctx.translate(w * 0.46, h * 0.46);
    ctx.scale(sc, sc);
    drawHeadBaseAndFace(ctx, skin, eCol, sex, P, pose, false, face, 0);
    ctx.restore();
  }

  function drawHatPreview(ctx, w, h, opts = {}) {
    const P = PROPORTIONS.sd;
    const skin = SKINS[opts.skin] || SKINS.light;
    const hCol = Array.isArray(opts.hairColor) ? opts.hairColor : (HAIR_COLORS[opts.hairColor] || HAIR_COLORS.silver);
    const eCol = Array.isArray(opts.eyeColor) ? opts.eyeColor : (EYE_COLORS[opts.eyeColor] || EYE_COLORS.blue);
    const sex = opts.sex || "m";
    const style = opts.hairStyle || (sex === "f" ? "f_bob_school" : "m_undercut");
    const face = opts.face || "normal";
    const hat = opts.hat || "none";
    const pose = { capeWave: 0, blink: false, hurtEye: false };
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    const sc = Math.min(w, h) / 76;
    ctx.translate(w * 0.49, h * 0.56);
    ctx.scale(sc, sc);
    drawHairBack(ctx, style, hCol, P, pose, null);
    drawHeadBaseAndFace(ctx, skin, eCol, sex, P, pose, false, face, 0);
    drawHairFront(ctx, style, hCol, P, null);
    drawHeadGear(ctx, hat, P, null);
    ctx.restore();
  }

  /* ---------- Beginner V2 painted art (lazy loaded) ----------
   * Pictures come from modular/BEGINNER_V2_*.png, cut by "node modular/slice-v2.js",
   * which also prints this table (px = width in art pixels, points are 0..1 in the picture).
   * ------------------------------------------------------------------------ */
  const V2_PARTS = {
    body: {"px":332,"pivot":{"x":0.5,"y":0.9305}},
    arm_near: {"px":140,"pivot":{"x":0.4286,"y":0.1617},"joint":{"x":0.3957,"y":0.5915},"tip":{"x":0.4286,"y":0.9999}},
    hand_near: {"px":138,"pivot":{"x":0.4493,"y":0.0706}},
    arm_far: {"px":130,"pivot":{"x":0.5692,"y":0.2143},"joint":{"x":0.5913,"y":0.62},"tip":{"x":0.5692,"y":0.9871}},
    hand_far: {"px":124,"pivot":{"x":0.5645,"y":0.0526}},
    leg_near: {"px":262,"pivot":{"x":0.6489,"y":0.0645},"joint":{"x":0.4847,"y":0.4005},"tip":{"x":0.3244,"y":0.703}},
    leg_far: {"px":246,"pivot":{"x":0.3577,"y":0.0661},"joint":{"x":0.3171,"y":0.3934},"tip":{"x":0.3252,"y":0.6892}},
    fist_near: {"px":96,"pivot":{"x":0.5,"y":0.16}},
    fist_far: {"px":96,"pivot":{"x":0.5,"y":0.16}},
    faces: {"cells":11,"cellHeadPx":409.6,"nose":[0.69375,0.65]},
    faces_field: {"cells":11,"cellHeadPx":409.6,"nose":[0.69375,0.65]},
    knife: {"px":222.2,"pivot":{"x":0.4875,"y":0.7309}},
    shield: {"px":670,"pivot":{"x":0.5174,"y":0.5119}},
  };
  const V2_K = 0.065;                         // rig units per body art pixel
  const V2_HEAD = 0.58;                       // head art scale on the body
  const V2_NOSE = [852 - 660, 926 - 640];     // nose on the head art, relative to the head pivot
  const V2 = { rec: {}, suits: {}, hair: {}, heads: new Map(), last: {}, path: "" };
  let _v2Loaded = false;
  function loadBeginnerV2(basePath = "modular/parts/beginner_v2") {
    if (_v2Loaded) return;
    _v2Loaded = true;
    const p = V2.path = basePath.replace(/\/+$/, "");
    const reg = (slot, id, file, k, extra) => (V2.rec[file] = registerImagePart(slot, id, `${p}/${file}.png`, {
      ox: 0, oy: 0, w: V2_PARTS[file].px * k, anchor: true, noDim: true, ...V2_PARTS[file], ...extra,
    }));
    const joint = (file, r) => ({ joint: { ...V2_PARTS[file].joint, r } });
    for (const h of ["hand_near", "fist_near", "hand_far", "fist_far"]) reg("v2_hand", h, h, V2_K);
    reg("body_base", "default", "body", V2_K);
    reg("body", "tunic_beg", "body", V2_K);
    reg("arm_near", "default", "arm_near", V2_K, { ...joint("arm_near", 0.40), hand: { open: V2.rec.hand_near, fist: V2.rec.fist_near } });
    reg("arm_far", "default", "arm_far", V2_K, { ...joint("arm_far", 0.38), hand: { open: V2.rec.hand_far, fist: V2.rec.fist_far } });
    reg("leg_near", "default", "leg_near", V2_K, joint("leg_near", 0.27));
    reg("leg_far", "default", "leg_far", V2_K, joint("leg_far", 0.27));
    reg("v2_faces", "default", "faces", V2_K);
    reg("v2_faces", "field", "faces_field", V2_K);
    for (const f of ["faces", "faces_field"]) V2.rec[f + "_tint"] = registerImagePart("v2_faces", f + "_tint", `${p}/${f}_tint.png`);
    reg("mainhand", "knife", "knife", V2_K * 0.6);
    reg("offhand", "buckler", "shield", V2_K * 0.5, { ox: 3, oy: -1 });
  }

  /* ---------- Painted jobs (v25n) ----------
   * Every job uses the Beginner skeleton, hands and heads; only the suit and the gear are its own pictures.
   * Table printed by "node modular/slice-jobs.js". Add a job: cut its art there, then list its part ids below.
   * ------------------------------------------------------------------------ */
  const V2_SUITS = {
    fighter: {
      body: {"px":322,"pivot":{"x":0.5031,"y":0.9307}},
      arm_near: {"px":162,"pivot":{"x":0.5926,"y":0.1545},"joint":{"x":0.6146,"y":0.5329,"r":0.333},"tip":{"x":0.5926,"y":0.9999}},
      arm_far: {"px":160,"pivot":{"x":0.4625,"y":0.2217},"joint":{"x":0.3718,"y":0.5834,"r":0.313},"tip":{"x":0.4625,"y":0.9872}},
      leg_near: {"px":260,"pivot":{"x":0.6615,"y":0.0792},"joint":{"x":0.4962,"y":0.409,"r":0.269},"tip":{"x":0.3346,"y":0.7058}},
      leg_far: {"px":246,"pivot":{"x":0.3659,"y":0.0657},"joint":{"x":0.3252,"y":0.391,"r":0.268},"tip":{"x":0.3333,"y":0.6851}},
      sword_10: {"px":186,"pivot":{"x":0.5376,"y":0.8325}},
      sword_20: {"px":200,"pivot":{"x":0.53,"y":0.8338}},
      sword_30: {"px":246,"pivot":{"x":0.5041,"y":0.835}},
      sword_40: {"px":280,"pivot":{"x":0.4929,"y":0.8317}},
      sword_50: {"px":366,"pivot":{"x":0.4863,"y":0.8271}},
      shield_10: {"px":238,"pivot":{"x":0.4958,"y":0.5}},
      shield_20: {"px":268,"pivot":{"x":0.5,"y":0.4982}},
      shield_30: {"px":274,"pivot":{"x":0.4964,"y":0.5}},
      shield_40: {"px":302,"pivot":{"x":0.4967,"y":0.5}},
      shield_50: {"px":364,"pivot":{"x":0.5,"y":0.4986}},
    },
    ranger: {
      body: {"px":328,"pivot":{"x":0.5,"y":0.9307}},
      arm_near: {"px":112,"pivot":{"x":0.6964,"y":0.1086},"joint":{"x":0.7283,"y":0.5076,"r":0.402},"tip":{"x":0.6964,"y":0.9999}},
      arm_far: {"px":120,"pivot":{"x":0.55,"y":0.1451},"joint":{"x":0.4291,"y":0.5424,"r":0.35},"tip":{"x":0.55,"y":0.986}},
      leg_near: {"px":256,"pivot":{"x":0.6563,"y":0.0747},"joint":{"x":0.4375,"y":0.408,"r":0.211},"tip":{"x":0.3242,"y":0.708}},
      leg_far: {"px":246,"pivot":{"x":0.374,"y":0.0659},"joint":{"x":0.3089,"y":0.3922,"r":0.191},"tip":{"x":0.3415,"y":0.6871}},
      bow_10: {"px":190,"pivot":{"x":0.8105,"y":0.5275},"top":{"x":0.1136,"y":0.1098},"bottom":{"x":0.1136,"y":0.8559}},
      bow_20: {"px":218,"pivot":{"x":0.6606,"y":0.5183},"top":{"x":0.1012,"y":0.1031},"bottom":{"x":0.1012,"y":0.8566}},
      bow_30: {"px":234,"pivot":{"x":0.6667,"y":0.5194},"top":{"x":0.1116,"y":0.1009},"bottom":{"x":0.1116,"y":0.8446}},
      bow_40: {"px":250,"pivot":{"x":0.696,"y":0.525},"top":{"x":0.0925,"y":0.0885},"bottom":{"x":0.0925,"y":0.839}},
      bow_50: {"px":336,"pivot":{"x":0.6786,"y":0.5511},"top":{"x":0.1296,"y":0.1857},"bottom":{"x":0.1296,"y":0.806}},
    },
    spellcaster: {
      body: {"px":442,"pivot":{"x":0.5249,"y":0.7402}},
      arm_near: {"px":140,"pivot":{"x":0.6571,"y":0.1757},"joint":{"x":0.6826,"y":0.5447,"r":0.321},"tip":{"x":0.6571,"y":0.9999}},
      arm_far: {"px":138,"pivot":{"x":0.5072,"y":0.2143},"joint":{"x":0.4021,"y":0.5794,"r":0.304},"tip":{"x":0.5072,"y":0.9871}},
      leg_near: {"px":256,"pivot":{"x":0.6563,"y":0.0792},"joint":{"x":0.4375,"y":0.409,"r":0.211},"tip":{"x":0.3242,"y":0.7058}},
      leg_far: {"px":244,"pivot":{"x":0.3689,"y":0.0657},"joint":{"x":0.3033,"y":0.391,"r":0.193},"tip":{"x":0.3361,"y":0.6851}},
      staff_10: {"px":86,"pivot":{"x":0.4884,"y":0.6828},"head":{"x":0.506,"y":0.0834}},
      staff_20: {"px":134,"pivot":{"x":0.4925,"y":0.6822},"head":{"x":0.4779,"y":0.1068}},
      staff_30: {"px":212,"pivot":{"x":0.5283,"y":0.6777},"head":{"x":0.5132,"y":0.1746}},
      staff_40: {"px":244,"pivot":{"x":0.5082,"y":0.712},"head":{"x":0.509,"y":0.226}},
      staff_50: {"px":310,"pivot":{"x":0.4645,"y":0.719},"head":{"x":0.4982,"y":0.2187}},
      shield_10: {"px":256,"pivot":{"x":0.5,"y":0.4937}},
      shield_20: {"px":282,"pivot":{"x":0.4965,"y":0.4976}},
      shield_30: {"px":336,"pivot":{"x":0.494,"y":0.4978}},
      shield_40: {"px":344,"pivot":{"x":0.4942,"y":0.4981}},
      shield_50: {"px":400,"pivot":{"x":0.5,"y":0.4983}},
      icestaff_0: {"px":426,"pivot":{"x":0.4883,"y":0.7658},"head":{"x":0.467,"y":0.227}},
      iceshards_0: {"px":430,"pivot":{"x":0.4744,"y":2.028},"s0":{"x":0.3477,"y":0.1295},"s1":{"x":0.614,"y":0.0814},"s2":{"x":0.0475,"y":0.4171},"s3":{"x":0.7377,"y":0.1999},"s4":{"x":0.1269,"y":0.6251},"s5":{"x":0.9469,"y":0.3889},"s6":{"x":0.1698,"y":0.914},"s7":{"x":0.8445,"y":0.591},"s8":{"x":0.724,"y":0.8971}},
    },
    supporter: {
      body: {"px":366,"pivot":{"x":0.541,"y":0.7966}},
      arm_near: {"px":142,"pivot":{"x":0.5493,"y":0.1472},"joint":{"x":0.5744,"y":0.5289,"r":0.317},"tip":{"x":0.5493,"y":0.9999}},
      arm_far: {"px":126,"pivot":{"x":0.5397,"y":0.175},"joint":{"x":0.4246,"y":0.5584,"r":0.333},"tip":{"x":0.5397,"y":0.9864}},
      leg_near: {"px":252,"pivot":{"x":0.6667,"y":0.0792},"joint":{"x":0.4444,"y":0.409,"r":0.214},"tip":{"x":0.3294,"y":0.7058}},
      leg_far: {"px":244,"pivot":{"x":0.3689,"y":0.0657},"joint":{"x":0.3033,"y":0.391,"r":0.193},"tip":{"x":0.3361,"y":0.6851}},
      scepter_10: {"px":104,"pivot":{"x":0.4615,"y":0.6667},"head":{"x":0.5087,"y":0.105}},
      scepter_20: {"px":146,"pivot":{"x":0.4932,"y":0.6766},"head":{"x":0.5175,"y":0.1308}},
      scepter_30: {"px":188,"pivot":{"x":0.5426,"y":0.6823},"head":{"x":0.5139,"y":0.1638}},
      scepter_40: {"px":262,"pivot":{"x":0.4962,"y":0.6747},"head":{"x":0.5263,"y":0.1839}},
      scepter_50: {"px":324,"pivot":{"x":0.5247,"y":0.6842},"head":{"x":0.5219,"y":0.2198}},
      shield_10: {"px":234,"pivot":{"x":0.4957,"y":0.5}},
      shield_20: {"px":302,"pivot":{"x":0.4967,"y":0.5}},
      shield_30: {"px":356,"pivot":{"x":0.5,"y":0.4978}},
      shield_40: {"px":446,"pivot":{"x":0.4978,"y":0.4982}},
      shield_50: {"px":486,"pivot":{"x":0.4979,"y":0.5}},
    },
    warden: {                                  // costume set, cut by "node modular/slice-warden.js"; the sleeves are the Spellcaster's, dyed
      arm_near: {"px":140,"pivot":{"x":0.6571,"y":0.1757},"joint":{"x":0.6826,"y":0.5447,"r":0.321},"tip":{"x":0.6571,"y":0.9999}},
      arm_far: {"px":138,"pivot":{"x":0.5072,"y":0.2143},"joint":{"x":0.4021,"y":0.5794,"r":0.304},"tip":{"x":0.5072,"y":0.9871}},
      hood: {"px":280,"pivot":{"x":0.625,"y":0.4613}},
      body: {"px":489,"pivot":{"x":0.5521,"y":0.4552}},
      scythe_0: {"px":423,"pivot":{"x":0.3664,"y":0.7138}},
      chain_l: {"px":258,"pivot":{"x":0.9574,"y":0.3244}},
      chain_r: {"px":258,"pivot":{"x":0.0388,"y":0.3197}},
    },
  };
  const V2_BODY_SUIT = { tunic_beg: "default", plate_red: "fighter", vest_ranger: "ranger", robe_caster: "spellcaster", vestment_sup: "supporter", cloak_warden: "warden" };             // worn body part -> suit of the torso and arms
  const V2_LEG_SUIT = { pants_trav: "default", greaves_plate: "fighter", leggings_scout: "ranger", skirt_mage: "spellcaster", skirt_cleric: "supporter" };         // worn leg part -> suit of the legs
  const V2_GEAR = {                                                               // worn weapon / shield -> picture of its gear level
    greatsword:   { job: "fighter", file: "sword",  k: V2_K * 1.15, slot: "mainhand" },
    tower_shield: { job: "fighter", file: "shield", k: V2_K, slot: "offhand", ox: 3, oy: 0 },
    longbow:      { job: "ranger", file: "bow", k: V2_K * 1.1, slot: "mainhand" },
    staff_wood:   { job: "spellcaster", file: "staff", k: V2_K * 1.6, slot: "mainhand", glow: "196,140,255" },   // glow = light of the crystal while casting
    arcane_ward:  { job: "spellcaster", file: "shield", k: V2_K * 0.9, slot: "offhand", ox: 3, oy: 0 },
    staff_crystal: { job: "spellcaster", file: "icestaff", k: V2_K * 1.85, slot: "mainhand", glow: "164,218,255", shards: "iceshards_0" },   // weapon costume, one picture for every level
    scythe_warden: { job: "warden", file: "scythe", k: V2_K * 4, slot: "mainhand" },   // weapon costume, one picture for every level
    mace_holy:    { job: "supporter", file: "scepter", k: V2_K * 1.6, slot: "mainhand", glow: "130,240,190" },
    grace_aegis:  { job: "supporter", file: "shield", k: V2_K * 0.85, slot: "offhand", ox: 3, oy: 0 },
  };
  const V2_JOBS = ["beginner", ...Object.keys(V2_SUITS).filter((j) => j !== "warden")];   // jobs that have painted art
  const v2JobPath = (job) => V2.path.replace(/[^/]+$/, job + "_v2");
  const v2Reg = (job, slot, id, file, k, extra) => {
    const M = V2_SUITS[job][file];
    return registerImagePart(slot, id, `${v2JobPath(job)}/${file}.webp`, { ox: 0, oy: 0, w: M.px * k, anchor: true, noDim: true, ...M, ...extra });
  };
  function loadPainted(job) {                  // Beginner base + the suit of one job
    loadBeginnerV2();
    if (!V2_SUITS[job] || V2.suits[job]) return;
    V2.suits[job] = true;
    const near = V2.rec.arm_near.hand, far = V2.rec.arm_far.hand;
    for (const id in V2_BODY_SUIT) if (V2_BODY_SUIT[id] === job) v2Reg(job, "body", id, "body", job === "warden" ? V2_CLOAK_K : V2_K);
    v2Reg(job, "arm_near", job, "arm_near", V2_K, { hand: near });
    v2Reg(job, "arm_far", job, "arm_far", V2_K, { hand: far });
    if (job === "warden") {                    // no legs of its own (the cloak hides them), but a hood and two chain wings
      v2Reg(job, "head", "hood_warden", "hood", V2_HOOD_K);
      for (const c of ["chain_l", "chain_r"]) v2Reg(job, "v2_fx", c, c, V2_CHAIN_K);
      return;
    }
    v2Reg(job, "leg_near", job, "leg_near", V2_K);
    v2Reg(job, "leg_far", job, "leg_far", V2_K);
  }
  function paintedReady(job) {
    loadPainted(job);
    return ["arm_near", "arm_far", "leg_near", "leg_far"].every((s) => !IMAGE_PARTS[s][job] || IMAGE_PARTS[s][job].ready) && Object.keys(V2_BODY_SUIT).every((id) => V2_BODY_SUIT[id] !== job || IMAGE_PARTS.body[id].ready);
  }
  /* everything one character needs is loaded (other players are drawn in SD until then) */
  function paintedLookReady(look) {
    loadPainted(look.job);
    const h = v2Hair(look.hairStyle);
    return h.ready && Object.values(V2.rec).every((r) => r.ready) && (!V2_SUITS[look.job] || paintedReady(look.job)) && (!V2_HATS[look.slots.head] || v2Hat(look.slots.head).ready) && (!wearsWarden(look.slots) || wardenReady());
  }
  /* ---------- Death Warden costume set (hood, cloak, chain wings; the scythe is in V2_GEAR) ---------- */
  const V2_CLOAK_K = V2_K * 2.15, V2_HOOD_K = V2_K * 2.9, V2_CHAIN_K = V2_K * 3.1;   // rig units per art pixel
  const wearsWarden = (sl) => sl.head === "hood_warden" || sl.body === "cloak_warden" || sl.back === "wings_chains";
  const wardenReady = () => paintedReady("warden") && IMAGE_PARTS.head.hood_warden.ready && IMAGE_PARTS.v2_fx.chain_l.ready && IMAGE_PARTS.v2_fx.chain_r.ready;
  /* until its pictures are loaded, the hero wears what is under the costume */
  function v2WardenSlots(sl) {
    if (!wearsWarden(sl) || wardenReady()) return sl;
    const bare = (id, own) => (id === own ? "none" : id);
    return { ...sl, head: bare(sl.head, "hood_warden"), body: bare(sl.body, "cloak_warden"), back: bare(sl.back, "wings_chains") };
  }
  /* draws a picture in thin bands so it can bend: at(y) gets the height in rig units from the pivot and returns [shift x, new y, stretch x] */
  function drawBands(ctx, rec, n, at) {
    const im = mipFor(ctx, rec.img, rec.w), W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, h = rec.w * H / W, y0 = -rec.pivot.y * h;
    for (let i = 0; i < n; i++) {
      const a = Math.round(H * i / n), b = Math.round(H * (i + 1) / n); if (b <= a) continue;
      const ya = y0 + h * a / H, yb = y0 + h * b / H, [dx, ny, sx] = at((ya + yb) / 2), top = ny - (yb - ya) / 2, over = Math.min(1, H - b);   // one more row of pixels, so no gap shows between bands
      const next = at((ya + yb) / 2 + (yb - ya))[1], dh = Math.abs(next - ny);
      ctx.drawImage(im, 0, a, W, b - a + over, dx - rec.pivot.x * rec.w * sx, top + ((yb - ya) - dh) / 2, rec.w * sx, dh * (1 + over / (b - a)));
    }
  }
  /* the cloak hangs from the shoulders: its hem drifts like smoke, trails behind while walking and spreads on the ground when sitting */
  function drawV2Cloak(ctx, pose, t, state) {
    const rec = IMAGE_PARTS.body.cloak_warden, sit = pose.sitFold, seed = state.seed || 0, still = !!state.still, top = -20;
    const trail = state.kind === "walk" ? -7 : state.kind === "attack" ? -pose.torsoX * 0.6 : 0;
    drawBands(ctx, rec, 36, (y) => {
      const f = Math.max(0, (y - top) / 60), wave = still ? 0 : Math.sin(t * 2.3 + seed - f * 3.4) * 2.6 * f;
      return [wave + trail * f * f - Math.sin(pose.torsoRot) * 30 * f * f, sit && y > top ? top + (y - top) * lerp(1, 0.52, sit) : y, 1 + sit * 0.25 * f];
    });
  }
  function drawV2Chains(ctx, P, pose, t) {
    for (const [id, side] of [["chain_r", 1], ["chain_l", -1]]) {
      ctx.save();
      ctx.translate(side * 3, -P.torsoH * 0.78 - pose.sitFold * 12);
      if (pose.sitFold) ctx.scale(1 - pose.sitFold * 0.15, 1 - pose.sitFold * 0.15);   // off the ground when sitting
      ctx.rotate(side * (0.02 - pose.wingFlap * 0.055));
      drawBands(ctx, IMAGE_PARTS.v2_fx[id], 24, (y) => [Math.sin(pose.wingFlap * 1.3 - y * 0.05) * 1.1 * side, y, 1]);
      ctx.restore();
    }
  }
  /* weapon / shield picture for a gear level (10, 20 ... 50), loaded the first time it is worn */
  function v2Gear(id, level) {
    const G = V2_GEAR[id], tiers = Object.keys(V2_SUITS[G.job]).filter((n) => n.startsWith(G.file + "_")).map((n) => +n.split("_")[1]);
    const lv = tiers.filter((n) => n <= (level || 0)).pop() || tiers[0], key = id + "_" + lv;
    const old = IMAGE_PARTS[G.slot] && IMAGE_PARTS[G.slot][key];
    if (old) return old;
    const M = V2_SUITS[G.job][G.file + "_" + lv];
    return Object.assign(v2Reg(G.job, G.slot, key, G.file + "_" + lv, G.k, { ox: G.ox || 0, oy: G.oy || 0 }), { string: M.top && [M.top, M.bottom], head: M.head, glow: G.glow,
      shards: G.shards && v2Reg(G.job, "v2_fx", G.shards, G.shards, G.k) });
  }
  const v2At = (rec, p) => [(p.x - rec.pivot.x) * rec.w, (p.y - rec.pivot.y) * rec.w * rec.img.naturalHeight / rec.img.naturalWidth];   // point on a gear picture -> rig units from the grip
  /* painted bow: the string (and the Byte arrow while drawing) is not in the picture, so it can be pulled */
  function drawV2Bow(ctx, rec, draw) {
    if (!rec.ready) return;
    const [x0, y0] = v2At(rec, rec.string[0]), [x1, y1] = v2At(rec, rec.string[1]), nx = x0 - draw * 13;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = "round";
    for (const [c, w] of [[OL, 1.5], ["#efe6cf", 0.7]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x0, y0); if (draw > 0.02) ctx.lineTo(nx, 0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    drawImagePart(ctx, rec);
    if (draw > 0.05) {
      const tip = nx + 40;
      for (const [c, w] of [["rgba(90,255,205,0.35)", 4.5], ["#8dffdf", 2], ["#ffffff", 0.8]]) {
        ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(nx, 0); ctx.lineTo(tip, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tip + 5, 0); ctx.lineTo(tip - 1, -2.6); ctx.lineTo(tip - 1, 2.6); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }
  /* Frost Crystal Staff costume: the loose shards float, each at its own pace, and ice sparkles twinkle around the head */
  function drawV2Shards(ctx, rec, t) {
    if (!rec.ready) return;
    const M = V2_SUITS.spellcaster[rec.id], im = mipFor(ctx, rec.img, rec.w), W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, h = rec.w * H / W, u = rec.w / M.px;   // u = rig units per art pixel
    for (let i = 0; M["s" + i]; i++) {
      const p = M["s" + i], [x, y] = v2At(rec, p), hw = 23 * u, hh = 39 * u;
      const sx = clamp(p.x * W - hw / rec.w * W, 0, W), sy = clamp(p.y * H - hh / h * H, 0, H), ex = clamp(p.x * W + hw / rec.w * W, 0, W), ey = clamp(p.y * H + hh / h * H, 0, H);
      ctx.drawImage(im, sx, sy, ex - sx, ey - sy, x + (sx / W - p.x) * rec.w, y + (sy / H - p.y) * h + Math.sin(t * 2.4 + i * 1.7) * 1.3, (ex - sx) / W * rec.w, (ey - sy) / H * h);
    }
    for (const [i, dx, dy] of [[1, 5, -5], [2, -5, -6], [5, 5, 3], [6, -4, 4]]) {
      const [x, y] = v2At(rec, M["s" + i]), k = Math.pow(0.5 + 0.5 * Math.sin(t * 3.6 + i * 2.1), 2);
      if (k < 0.15) continue;
      const r = 1.6 + 2.2 * k, w = r * 0.2;
      ctx.save(); ctx.translate(x + dx, y + dy); ctx.globalAlpha *= k; ctx.fillStyle = "#f2fbff";
      ctx.beginPath(); for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4, q = n % 2 ? w * 1.4 : r; ctx.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  /* light around the crystal of a painted staff or scepter while casting */
  function drawV2Glow(ctx, rec, k) {
    if (!rec.ready) return;
    const [x, y] = v2At(rec, rec.head), r = 15 + rec.w * 0.35, g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.75)"); g.addColorStop(0.35, `rgba(${rec.glow},0.5)`); g.addColorStop(1, `rgba(${rec.glow},0)`);
    ctx.save(); ctx.globalAlpha *= k * 0.85; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
  }

  /* Offscreen layer (device pixels) centred on the hero; flush() draws a dark silhouette around it, then the layer */
  const V2_FULL = { w: 260, h: 260, foot: 0.72 };                 // layer size in rig units, and how far down the feet are
  const V2_TALL = { w: 340, h: 350, foot: 0.75 };                 // with a weapon of V2_LONG
  const V2_LONG = new Set(["staff_crystal", "scythe_warden"]);    // weapon costumes much taller than the hero
  const V2_BOX = { w: 220, h: 220, foot: 0.82 };                  // other players: they never swing a weapon
  function v2Layer(ctx, sc, B) {
    const m = ctx.getTransform(), px = Math.hypot(m.b, m.d), k = Math.min(px, 1024 / B.w), W = Math.ceil(k * B.w), H = Math.ceil(k * B.h);   // px = device px per rig unit
    if (!B.cv) { B.cv = document.createElement("canvas"); B.rim = document.createElement("canvas"); }
    const _v2Cv = B.cv, _v2Rim = B.rim;
    if (_v2Cv.width !== W || _v2Cv.height !== H) { _v2Cv.width = _v2Rim.width = W; _v2Cv.height = _v2Rim.height = H; }
    const g = _v2Cv.getContext("2d"), cx = Math.round(W / 2), cy = Math.round(H * B.foot), ox = Math.round(m.e) - cx, oy = Math.round(m.f) - cy;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    g.setTransform(m.a, m.b, m.c, m.d, m.e - ox, m.f - oy);
    return {
      g, ox, oy,
      flush(to, w) {                       // w = rim width in screen px, whatever the hero size
        const r = _v2Rim.getContext("2d"), d = Math.max(0.35, (w * px) / sc);
        r.globalCompositeOperation = "source-over"; r.clearRect(0, 0, W, H);
        for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) r.drawImage(_v2Cv, x * d, y * d);
        r.globalCompositeOperation = "source-in"; r.fillStyle = OL; r.fillRect(0, 0, W, H);
        to.save(); to.setTransform(1, 0, 0, 1, 0, 0);
        to.drawImage(_v2Rim, ox, oy);
        to.filter = "contrast(1.18) saturate(1.2)";   // small sizes wash the paint out (browsers without canvas filters just skip this)
        to.drawImage(_v2Cv, ox, oy);
        to.restore();
      },
    };
  }

  /* Other players in the field. Painting and rimming a hero every frame is too slow for a full town, so each one keeps
     its finished picture and gets a new one up to 12 times a second (24 while walking). v25t: repainting may use at most an
     eighth of the real time that passes (and 3 players per frame), the most overdue player first. A slow device repaints
     them less often instead of dropping the frame rate of the whole town. */
  const CROWD = { at: -1, n: 0, ms: 0, last: 0, due: [], go: new Set(), map: new Map(), w: 124, h: 126, foot: 0.8 };   // picture size in hero units (scale 1)
  function drawCrowd(ctx, X, Y, scale, look, state) {
    const m = ctx.getTransform(), u = Math.hypot(m.b, m.d) * scale, t = state.time || 0, tall = look.slots && V2_LONG.has(look.slots.mainhand);
    const W = Math.ceil((tall ? 180 : CROWD.w) * u), H = Math.ceil((tall ? 156 : CROWD.h) * u);   // tall: room for the Frost Crystal Staff and the Death Warden's scythe
    const cx = Math.round(W / 2), cy = Math.round(H * CROWD.foot), flip = state.flipX != null ? state.flipX : 1;
    if (CROWD.at !== t) {                      // new frame: refill the time budget and pick who may repaint
      const now = performance.now();
      CROWD.ms = Math.min(4, CROWD.ms + Math.min(100, now - CROWD.last) * 0.12);
      CROWD.at = t; CROWD.n = 0; CROWD.last = now;
      CROWD.go = new Set(CROWD.due.sort((a, b) => b[1] - a[1]).slice(0, 3).map((d) => d[0]));
      CROWD.due = [];
    }
    let R = CROWD.map.get(state.poseId);
    if (!R) {
      for (const [k, r] of CROWD.map) if (Math.abs(t - r.t) > 20) CROWD.map.delete(k);
      CROWD.map.set(state.poseId, (R = { c: document.createElement("canvas"), t: -9 }));
    }
    const fresh = R.look === look && R.c.width === W && R.c.height === H, age = Math.abs(t - R.t);
    const late = age / (state.kind === "walk" ? 0.04 : 0.08) + (R.kind !== state.kind || Math.abs(R.flip - flip) > 0.02 ? 2 : 0);
    if (late > 0.8) CROWD.due.push([state.poseId, late]);
    if (!fresh || (late > 1 && CROWD.go.has(state.poseId) && CROWD.n < 3 && CROWD.ms > 0)) {
      const t0 = performance.now();
      CROWD.n++;
      if (R.c.width !== W || R.c.height !== H) { R.c.width = W; R.c.height = H; }
      const g = R.c.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(u / scale, 0, 0, u / scale, cx, cy);
      draw(g, 0, 0, scale, look, { ...state, _bake: true });
      Object.assign(R, { t, look, flip, kind: state.kind });
      CROWD.ms = Math.max(-20, CROWD.ms - (performance.now() - t0));
    }
    const p = m.transformPoint(new DOMPoint(X, Y));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(R.c, Math.round(p.x) - cx, Math.round(p.y) - cy); ctx.restore();
  }

  /* ---------- Painted heads: 21 hairstyles, any hair / eye / skin colour ----------
   * One picture per style, cut by "node modular/slice-hair.js": 5 cells = skin + ear, earpiece, then masks for
   * the hair shape, its shadow and its highlight. Colours are laid on with blend modes only: reading pixels is
   * blocked when the game is opened from a file. long = hair below the jaw goes behind the body.
   * ------------------------------------------------------------------------ */
  const V2_HAIRS = {
    m_tousled: {"px":1093.4,"pivot":{"x":0.4966,"y":0.5716}},
    m_skinhead: {"px":746.9,"pivot":{"x":0.4947,"y":0.4584}},
    m_crew: {"px":771.7,"pivot":{"x":0.4874,"y":0.4738}},
    m_undercut: {"px":787.6,"pivot":{"x":0.4942,"y":0.49}},
    m_middle: {"px":854.5,"pivot":{"x":0.4896,"y":0.4733}},
    m_messy: {"px":950.4,"pivot":{"x":0.4858,"y":0.504}},
    m_kr_part: {"px":853.1,"pivot":{"x":0.494,"y":0.4609}},
    m_kr_wavy: {"px":926.5,"pivot":{"x":0.4938,"y":0.4726}},
    m_samurai: {"px":858.7,"pivot":{"x":0.5152,"y":0.5389}},
    m_long: {"long":1,"px":921,"pivot":{"x":0.5348,"y":0.3103}},
    m_dreads: {"px":910.6,"pivot":{"x":0.5027,"y":0.4621}},
    f_bob_school: {"px":882.8,"pivot":{"x":0.5261,"y":0.447}},
    f_aline: {"long":1,"px":866.3,"pivot":{"x":0.522,"y":0.3638}},
    f_shoulder: {"long":1,"px":925.5,"pivot":{"x":0.5213,"y":0.3742}},
    f_shoulder_bangs: {"long":1,"px":869.9,"pivot":{"x":0.5242,"y":0.3714}},
    f_messy: {"long":1,"px":1036.8,"pivot":{"x":0.5041,"y":0.4464}},
    f_wavy_short: {"px":939.7,"pivot":{"x":0.5172,"y":0.4688}},
    f_wavy_long: {"long":1,"px":1077.5,"pivot":{"x":0.5556,"y":0.2632}},
    f_home_bun: {"px":1055.3,"pivot":{"x":0.566,"y":0.455}},
    f_long: {"long":1,"px":991.4,"pivot":{"x":0.5829,"y":0.2628}},
    f_dreads_long: {"long":1,"px":1012,"pivot":{"x":0.5783,"y":0.2833}},
  };
  /* ---------- Painted Beginner hats ----------
   * Cleaned by "node modular/slice-hats.js". Points are pixels of the hat art (w x h); at = the hat point that sits on
   * "to" (head-art px), k = head-art px per hat px. cut = a line hidden by the brim: hair above it is erased, so no
   * hairstyle sticks out of the hat. The hats are a little oversized on purpose (NIIQ): k x V2_HAT_SCALE = 1.8, 1.7 would fit the head.
   * ------------------------------------------------------------------------ */
  const V2_HATS = {
    hat_kindergarten: { w: 609, h: 461, at: [300, 330], to: [676, 594], k: 2.0, rot: -0.06, cut: [[-150, 410], [18, 318], [90, 365], [180, 395], [270, 402], [380, 385], [480, 350], [574, 298], [740, 390]] },
    cap_blue:         { w: 633, h: 461, at: [270, 300], to: [654, 548], k: 2.0, rot: -0.22, cut: [[-60, 440], [42, 306], [110, 338], [195, 342], [330, 312], [500, 268], [596, 358], [740, 440]] },
    hat_hiking:       { w: 605, h: 451, at: [300, 330], to: [676, 594], k: 2.0, rot: -0.06, cut: [[-150, 420], [14, 326], [90, 375], [180, 402], [280, 412], [400, 398], [500, 362], [582, 304], [745, 395]] },
  };
  const v2HatAt = (H, x, y) => { const c = Math.cos(H.rot) * H.k, s = Math.sin(H.rot) * H.k, u = x - H.at[0], v = y - H.at[1]; return [H.to[0] + u * c - v * s, H.to[1] + u * s + v * c]; };   // hat px -> head-art px
  /* Thick hair fills an oversized hat, short hair does not: these styles wear a smaller one; the two widest a bigger one, or cut strands float beside the brim (1 = full size) */
  const V2_HAT_SIZE = { m_skinhead: 0.85, m_crew: 0.85, m_undercut: 0.86, m_middle: 0.92, m_kr_part: 0.92, m_samurai: 0.91, m_messy: 0.94, m_kr_wavy: 0.94, f_wavy_long: 1.04, f_home_bun: 1.04 };
  const V2_HAT_BRIM = { hat_kindergarten: [290, 425], cap_blue: [290, 445], hat_hiking: [290, 432] };   // front of the brim (hat px): stays above the eyes at every size
  const V2_HAT_SCALE = 0.9;                   // all painted hats, on top of the size for the hairstyle (v26c: 10% smaller)
  const v2HatSize = (hair) => (V2_HAT_SIZE[hair] || 1) * V2_HAT_SCALE;
  function v2HatFor(id, hair) {               // V2_HATS entry in the size for a hairstyle
    const H = V2_HATS[id], f = v2HatSize(hair);
    if (!H) return H;
    const b = v2HatAt(H, ...V2_HAT_BRIM[id]);
    return { ...H, k: H.k * f, to: H.to.map((v, i) => b[i] + (v - b[i]) * f) };
  }
  function v2Hat(id, hair) {                  // loads a hat the first time it is needed; null = not a painted hat
    if (!V2_HATS[id]) return null;
    const u = V2_K * V2_HEAD, place = (H) => { const o = v2HatAt(H, H.w / 2, H.h / 2); return { ox: (o[0] - 660) * u, oy: (o[1] - 640) * u, w: H.w * H.k * u, rot: H.rot, scale: 1 }; };   // placed by its centre, in rig units from the neck pivot
    const rec = (IMAGE_PARTS.head && IMAGE_PARTS.head[id]) || registerImagePart("head", id, `${V2.path}/hat/${id}.webp`, place(v2HatFor(id)));
    if (!rec.ready || !V2_HAT_SIZE[hair]) return rec;
    const sizes = rec._sizes || (rec._sizes = {});
    return sizes[hair] || (sizes[hair] = { ...rec, ...place(v2HatFor(id, hair)) });
  }
  const V2_JAW = [[-900, 1000], [520, 1000], [600, 1045], [700, 1080], [755, 1092], [800, 1075], [880, 1010], [945, 950], [955, 880], [2200, 880], [2200, 4000], [-900, 4000]];   // head-art px
  const V2_COPPER = ["#ffd0b0", "#dd8054", "#87401f"];   // "orange" on the painted hero = the copper hair of the original art
  const V2_SKIN = [255, 220, 198];            // the painted skin; other tones multiply it
  const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const css = (c, k = 1) => "rgb(" + c.map((v) => Math.round(Math.min(255, v * k))) + ")";
  function v2Hair(id) {                       // loads a style the first time it is needed
    const im = V2_HAIRS[id] ? id : "m_tousled";
    let rec = V2.hair[im];
    if (!rec) {
      rec = V2.hair[im] = { id: im, img: new Image(), ready: false, ...V2_HAIRS[im] };
      rec.img.onload = () => { rec.ready = true; notifyPartLoad(rec); };
      rec.img.src = V2.path + "/hair/" + im + ".webp";
    }
    return rec;
  }
  const v2Styles = (sex) => Object.keys(V2_HAIRS).filter((k) => k[0] === sex);
  const skinMul = (key) => {                   // multiply colour that turns the painted skin into another tone
    if (key === "glove") return [104, 78, 106];                  // the Death Warden cloak: dark gloves
    const s = SKINS[key]; if (!s || key === "light" || key === "porcelain") return null;
    const m = rgbOf(s.base).map((v, i) => v / V2_SKIN[i]), top = Math.max(1, ...m);
    return m.map((v) => (v / top) * 255);
  };

  /* Paints one head on its own canvas. part = "head" or "back" (the hair behind the body); q = size factor for thumbnails */
  function v2Compose(h, o, part, q = 1) {
    const cw = h.img.naturalWidth / 5, ch = h.img.naturalHeight, W = Math.max(1, Math.round(cw * q)), H = Math.max(1, Math.round(ch * q));
    const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; return [c, g]; };
    const [c, g] = mk(), [t, tg] = mk(), r = W / h.px;       // r = canvas px per head-art px
    const cell = (to, n) => to.drawImage(h.img, n * cw, 0, cw, ch, 0, 0, W, H);
    const layer = (paint, alpha = 1, mode = "source-over") => {
      tg.globalCompositeOperation = "source-over"; tg.clearRect(0, 0, W, H); paint();
      g.globalAlpha = alpha; g.globalCompositeOperation = mode; g.drawImage(t, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    };
    const flat = (col) => { tg.globalCompositeOperation = "source-in"; tg.fillStyle = col; tg.fillRect(0, 0, W, H); };
    const px = h.pivot.x * W, py = h.pivot.y * H;
    const [hi, base, sh] = o.hair.map(rgbOf);
    const hair = () => {
      layer(() => { cell(tg, 2); flat(css(base)); });
      layer(() => { cell(tg, 3); flat(css(sh, 0.7)); }, 0.92);
      layer(() => { cell(tg, 4); flat(css(hi)); }, 0.8);
    };
    const under = () => {                      // hair hidden by the hat
      const H = v2HatFor(o.hat, h.id); if (!H) return;
      const L = H.cut.map(([x, y]) => { const p = v2HatAt(H, x, y); return [px + (p[0] - 660) * r, py + (p[1] - 640) * r]; }), a = L[0], b = L[L.length - 1];
      g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(-9, -9); g.lineTo(-9, a[1]);
      for (const p of L) g.lineTo(p[0], p[1]);
      g.lineTo(W + 9, b[1]); g.lineTo(W + 9, -9); g.fill(); g.globalCompositeOperation = "source-over";
    };
    if (part === "back") { hair(); under(); return c; }
    cell(g, 0);
    const mul = skinMul(o.skin);
    if (mul) layer(() => { cell(tg, 0); flat(css(mul)); }, 1, "multiply");
    if (o.skin === "porcelain") layer(() => { cell(tg, 0); flat("#fff"); }, 0.35);
    cell(g, 1);
    hair();
    if (h.long) {
      g.globalCompositeOperation = "destination-out"; g.beginPath();
      V2_JAW.forEach(([x, y], i) => { const X = px + (x - 660) * r, Y = py + (y - 640) * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); });
      g.fill(); g.globalCompositeOperation = "source-over";
    }
    under();
    const fr = o.small ? V2.rec.faces_field : V2.rec.faces, tm = o.small ? V2.rec.faces_field_tint : V2.rec.faces_tint;
    if (o.face != null && fr.ready && tm.ready) {
      const M = V2_PARTS.faces, fw = fr.img.naturalWidth / M.cells, fh = fr.img.naturalHeight, d = M.cellHeadPx * r;
      const at = (to, im, row) => to.drawImage(im, o.face * fw, row * fh, fw, fh, px + V2_NOSE[0] * r - M.nose[0] * d, py + V2_NOSE[1] * r - M.nose[1] * d, d, d);
      at(g, fr.img, 0);
      if (o.eye) {
        const e = rgbOf(o.eye[1]), dark = 1 - (e[0] * 0.3 + e[1] * 0.59 + e[2] * 0.11) / 255;
        layer(() => { at(tg, tm.img, 0); flat(css(e)); }, 1, "color");
        layer(() => { at(tg, tm.img, 0); flat(css(e)); }, Math.min(1, 0.25 + dark * 0.9), "multiply");
      }
      layer(() => { at(tg, tm.img, 1); flat(css(sh, 0.85)); }, 0.85);        // brows follow the hair
    }
    return c;
  }
  const v2Opts = (look) => ({
    hair: Array.isArray(look.hairColor) ? look.hairColor : look.hairColor === "orange" ? V2_COPPER : (HAIR_COLORS[look.hairColor] || V2_COPPER),
    eye: look.eyeColor === "blonde" || !look.eyeColor ? null : (Array.isArray(look.eyeColor) ? look.eyeColor : EYE_COLORS[look.eyeColor] || null),   // gold = as painted
    skin: look.skin === "cosmic" ? "metallic" : (look.skin || "light"),
  });

  /* Head (or the hair behind the body) as an image part, kept for reuse. The action picks the expression: angry in a
     fight, worn out when hit, asleep when sitting or down. small = in the field: the face version with bigger eyes and
     darker lines, because the fine paint blends into the skin there. */
  function v2Head(look, part, kind, blink, small, noHair, who) {
    const h = v2Hair(noHair ? "m_skinhead" : look.hairStyle);
    if (part === "back" && !h.long) return null;
    let i = Math.max(0, FACES.findIndex((f) => f.id === (look.face || "normal")));
    if (kind === "attack" || kind === "cast") i = 3;
    else if (kind === "hurt") i = 8;
    else if (kind === "sit" || kind === "die") i = 5;
    else if (blink && i === 0) i = 10;
    const ok = h.ready && (part === "back" || ["faces", "faces_tint", "faces_field", "faces_field_tint"].every((f) => V2.rec[f].ready));
    const last = part + "|" + (who || "");
    if (!ok) return V2.last[last] || null;    // still loading: keep the previous head of this character for a moment
    const hat = look.slots && !noHair && v2Hat(look.slots.head), hatId = hat && hat.ready ? hat.id : "";
    const key = [part, h.id, hatId, look.hairColor, part === "back" ? "" : [look.eyeColor, look.skin, i, small ? 1 : 0]].join("|") + (look.crowd ? "|c" : "");
    let rec = V2.heads.get(key);
    if (rec) V2.heads.delete(key);            // re-insert: the oldest entry is dropped first
    else rec = { ready: true, img: v2Compose(h, { ...v2Opts(look), face: i, small, hat: hatId }, part, look.crowd ? 0.5 : 1), ox: 0, oy: 0, scale: 1, rot: 0, w: h.px * V2_K * V2_HEAD, pivot: h.pivot, anchor: true };
    V2.heads.set(key, rec);
    if (V2.heads.size > 64) V2.heads.delete(V2.heads.keys().next().value);
    return (V2.last[last] = rec);
  }
  /* hands in the chosen skin tone */
  function v2Hand(rec, skinKey) {
    const mul = skinMul(skinKey);
    if (!mul || !rec.ready) return rec;
    const tones = rec._tones || (rec._tones = {});
    if (!tones[skinKey]) {
      const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = rec.img.naturalWidth; c.height = rec.img.naturalHeight;
      g.fillStyle = css(mul); g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = "multiply"; g.drawImage(rec.img, 0, 0);
      g.globalCompositeOperation = "destination-in"; g.drawImage(rec.img, 0, 0);
      tones[skinKey] = { ...rec, img: c };
    }
    return tones[skinKey];
  }
  /* Creator thumbnails: a painted head fitted into w x h. fit = "hair" (whole hairstyle), "face" (close-up) or "hat" */
  function drawPaintedPreview(ctx, w, h, look, fit) {
    ctx.clearRect(0, 0, w, h);
    loadBeginnerV2();
    const s = v2Hair(look.hairStyle), rec = V2.rec;
    if (!s.ready || !rec.faces_field.ready || !rec.faces_field_tint.ready) return;
    const hat = fit === "hat" ? v2Hat(look.hat, s.id) : null;
    if (hat && !hat.ready) return;
    const o = { ...v2Opts(look), hat: hat ? hat.id : "" };
    const ratio = s.img.naturalHeight / (s.img.naturalWidth / 5), top = s.pivot.y * s.px * ratio, all = s.px * ratio;   // head-art px
    const k = fit === "face" ? w / 760 : fit === "hat" ? h / 1500 : Math.min((w - 6) / Math.max(s.px, 1000), (h - 6) / Math.max(all, 1060));
    const c = v2Compose(s, { ...o, face: Math.max(0, FACES.findIndex((f) => f.id === (look.face || "normal"))), small: fit !== "face" }, "head", Math.min(1, (k * s.px * 1.5) / (s.img.naturalWidth / 5)));
    const X = fit === "face" ? w * 0.36 : fit === "hat" ? w * 0.47 : w * 0.5 + (s.pivot.x - 0.5) * s.px * k, Y = fit === "face" ? h * 0.22 : fit === "hat" ? h * 0.58 : (h - all * k) / 2 + top * k;
    const put = (im) => ctx.drawImage(im, X - s.pivot.x * s.px * k, Y - top * k, s.px * k, all * k);
    ctx.save(); ctx.imageSmoothingQuality = "high";
    if (fit !== "hair") {                     // close-ups sit in a rounded frame, so the cropped hair looks intended
      roundRectPath(ctx, 0, 0, w, h, 14); ctx.fillStyle = "#e6dcf3"; ctx.fill(); ctx.clip();
    }
    if (s.long && fit !== "face") put(v2Compose(s, o, "back", 0.6));
    put(c);
    if (hat) { const u = k / (V2_K * V2_HEAD); ctx.translate(X, Y); ctx.scale(u, u); drawImagePart(ctx, hat); }
    ctx.restore();
  }
  function v2HatFit(ctx) { ctx.translate(0.5, 5.5); ctx.scale(1.14, 1.14); }   // painted hair is wider than the code-drawn skull: pull hats down over it

  global.MODRIG = {
    PROPORTIONS,
    SKINS,
    HAIR_COLORS,
    EYE_COLORS,
    FACES,
    HAIR_GROUPS,
    BEGINNER_HATS,
    OUTFIT_PALETTES,
    CATALOG,
    SOCKET_DEFAULTS,
    IMAGE_PARTS,
    registerImagePart,
    onPartLoad,
    loadBeginnerV2,
    loadPainted,
    paintedLookReady,
    PAINTED_JOBS: V2_JOBS,
    makeJobLook,
    fromGameState,
    draw,
    drawHairPreview,
    drawFacePreview,
    drawHatPreview,
    drawPaintedPreview,
    paintedStyles: v2Styles,
  };
})(window);
