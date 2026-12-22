/* node export.js  ->  svg/<job>-<m|f>.svg (10 standalone files) and lineup.jpg (Playwright + Chromium) */
const fs = require("fs"), path = require("path");
require("./ori.js"); require("./heroes.js"); require("./scene.js");
const dir = path.join(__dirname, "svg"); fs.mkdirSync(dir, { recursive: true });
const jobs = ["beginner", "fighter", "ranger", "spellcaster", "supporter"], view = "10 -70 350 620";
for (const j of jobs) for (const s of ["m", "f"]) fs.writeFileSync(path.join(dir, `${j}-${s}.svg`), HEROES[j](s === "f").svg(view, 'width="700" height="1240"'));
(async () => {
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1520 }, deviceScaleFactor: 1.25 });
  await p.setContent(["m", "f"].map(s => `<div style="position:relative;width:1600px;height:760px">${ORI_SCENE().svg("0 0 1600 760", 'width="1600" height="760" style="position:absolute"')}<div style="position:absolute;left:55px;top:128px">${jobs.map(j => HEROES[j](s === "f").svg(view, 'width="332" height="588" style="margin-right:-34px"')).join("")}</div></div>`).join("").replace(/^/, "<body style='margin:0'>"));
  await p.screenshot({ path: path.join(__dirname, "lineup.jpg") }); await b.close();
})();
