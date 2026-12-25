#!/usr/bin/env node
/* Make the ready-made map pictures (v28i, see MD/LOADING.md "Ready-made maps").
   Runs the map builder that lives in index.html in headless Chromium, saves the ground chunks and one sprite sheet per set
   as WebP in images/maps/baked/, and writes the BAKED list in index.html.
     node map-bake.js                 make every map in LIST again
     node map-bake.js town:origami    make one again
     node map-bake.js --check         only say which sets are out of date (exit code 1 if any)
   Run it after any change to the TA art code, a map layout or an origami palette, then: cp index.html MD/index.html */
const {chromium} = require("playwright"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const LIST = ["town", "field1", "field2", "field3", "mire", "highland", "geo", "ruins", "abyss", "ashfall", "hollow"].map(id => [id, "origami"]);
/* one set per ground scale: phones draw the ground at 1x, computers at 1.25x (groundScale in index.html) */
const SETS = [{set: "lite", gs: 1, S2: 1.25}, {set: "full", gs: 1.25, S2: 2}];
const QUALITY = .8, HTML = path.join(__dirname, "index.html"), DIR = path.join(__dirname, "images/maps/baked");
const BLOCK = /(\/\* BEGIN BAKED MAPS[^\n]*\*\/\nconst BAKED=)([\s\S]*?)(;\n\/\* END BAKED MAPS \*\/)/;
const sha = x => crypto.createHash("sha1").update(x).digest("hex").slice(0, 8);

const html = () => fs.readFileSync(HTML, "utf8");
/* fingerprint of the drawing code: everything from the TA module's start to the ready-made maps part */
function artCode() {
  const s = html(), a = s.indexOf('const TA={style:"cur"'), b = s.indexOf("/* ---- v28i: ready-made maps");
  if (a < 0 || b < a) throw new Error("TA module not found in index.html");
  return sha(s.slice(a, b));
}

async function open(browser) {
  const page = await browser.newPage({viewport: {width: 1280, height: 720}});
  page.on("pageerror", e => { console.error("page error:", e.message); process.exitCode = 1; });
  await page.addInitScript(() => localStorage.setItem("reo.session.v1", JSON.stringify({v: 1, t: Date.now(), type: "guest", uid: "g1", name: "Guest1", charName: "Arin"})));
  await page.goto("file://" + HTML);
  await page.waitForFunction(() => window.__reo && window.__reo.cur && window.__reo.cur.ground && window.__reo.TA, null, {timeout: 60000});
  return page;
}

async function bake(browser, id, sty, set) {
  const page = await open(browser);
  const r = await page.evaluate(async ([id, sty, set, q]) => {
    window.requestAnimationFrame = () => 0;   // the game loop stops, only the builder runs
    const {TA, MAPS} = window.__reo, m = MAPS[id]; TA.style = sty; TA.making = set; m.ground = null;
    const ME = TA.of(m); ME.gcache = null; ME.built = "";
    for (const it = TA.gen(m); ;) {
      const t = performance.now(); let s;
      do s = it.next(); while (!s.done && s.value !== "wait" && performance.now() - t < 30);
      if (s.done) break; await new Promise(ok => setTimeout(ok, 0));
    }
    const save = c => new Promise((ok, no) => c.toBlob(b => { if (!b || b.type !== "image/webp") return no(new Error("no WebP")); const f = new FileReader(); f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(b); }, "image/webp", q));
    const pics = []; for (const c of m.ground.chunks) pics.push(await save(c.c));
    /* sprite sheet: tallest first, in rows, 4 px apart */
    const W = 2048, G = 4, spr = {}, all = Object.entries(ME.spr).sort((a, b) => b[1].c.height - a[1].c.height); let x = 0, y = 0, rh = 0;
    for (const [k, s] of all) { const w = s.c.width, h = s.c.height; if (w > W) throw new Error("sprite too wide: " + k); if (x + w > W) { x = 0; y += rh + G; rh = 0; } spr[k] = [x, y, w, h, s.x0, s.y0]; x += w + G; rh = Math.max(rh, h); }
    const sheet = document.createElement("canvas"); sheet.width = W; sheet.height = y + rh; const ctx = sheet.getContext("2d");
    for (const [k, s] of all) ctx.drawImage(s.c, spr[k][0], spr[k][1]);
    pics.push(await save(sheet));
    return {pics, spr, sig: TA.sig(m), gs: m.ground.gs};
  }, [id, sty, set, QUALITY]);
  await page.close();
  const files = r.pics.map(p => Buffer.from(p, "base64")), hash = sha(Buffer.concat(files)), n = files.length - 1;
  const rec = {set: set.set, id: hash, gs: r.gs, S2: set.S2, sig: r.sig, src: artCode(), spr: r.spr};
  console.log(`${id} ${sty} ${set.set}: ${files.length} files, ${Math.round(files.reduce((a, f) => a + f.length, 0) / 1024)} KB`);
  return {rec, files: files.map((f, i) => [`${id}-${sty}-${set.set}-${hash}-${i < n ? i : "s"}.webp`, f])};
}

(async () => {
  const args = process.argv.slice(2), check = args.includes("--check"), only = args.filter(a => !a.startsWith("--"));
  const BAKED = new Function("return " + html().match(BLOCK)[2])(), jobs = LIST.filter(([a, b]) => !only.length || only.includes(a + ":" + b));
  if (!jobs.length) throw new Error("not in LIST: " + only.join(", "));
  const browser = await chromium.launch();
  try {
    if (check) {
      const page = await open(browser), src = artCode(); let bad = 0;
      for (const [id, sty] of jobs) {
        const sig = await page.evaluate(id => window.__reo.TA.sig(window.__reo.MAPS[id]), id), have = (BAKED[id] || {})[sty] || [];
        for (const {set} of SETS) {
          const b = have.find(b => b.set === set), n = b && fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.startsWith(`${id}-${sty}-${set}-${b.id}-`)).length : 0;
          const why = !b ? "missing" : b.sig !== sig ? "the map layout changed" : b.src !== src ? "the drawing code changed" : n < 2 ? "files are missing" : "";
          console.log(`${id} ${sty} ${set}: ${why || "up to date"}`); if (why) bad++;
        }
      }
      if (bad) process.exitCode = 1; return;
    }
    fs.mkdirSync(DIR, {recursive: true});
    const one = async ([id, sty]) => {
      const out = await Promise.all(SETS.map(s => bake(browser, id, sty, s)));
      for (const f of fs.readdirSync(DIR)) if (f.startsWith(`${id}-${sty}-`)) fs.unlinkSync(path.join(DIR, f));
      for (const o of out) for (const [name, data] of o.files) fs.writeFileSync(path.join(DIR, name), data);
      (BAKED[id] = BAKED[id] || {})[sty] = out.map(o => o.rec);
    };
    const todo = jobs.slice(); await Promise.all([0, 1].map(async () => { while (todo.length) await one(todo.shift()); }));   // two maps at a time
    fs.writeFileSync(HTML, html().replace(BLOCK, (_, a, __, c) => a + JSON.stringify(BAKED) + c));
    console.log("done. Now: cp index.html MD/index.html");
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
