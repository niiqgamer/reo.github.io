/* node export.js: rebuilds svg/, img/ and lineup.jpg from paint.js + head.js + heroes.js + ground.js (needs playwright, python3 + Pillow) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const D = __dirname, JOBS = ['beginner', 'fighter', 'ranger', 'spellcaster', 'supporter'], MOVES = { idle: 8, run: 12, strike: 14 }, CW = 460, CH = 502;
(async () => {
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'pnt-')); ['svg', 'img'].forEach(d => fs.mkdirSync(path.join(D, d), { recursive: true }));
  const all = []; /* one browser per part, so the parts really run side by side */
  const open = async (w, h, bg) => { const b = await chromium.launch(); all.push(b); const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<body style="margin:0;background:${bg || 'transparent'}"></body>`); for (const f of ['paint.js', 'head.js', 'heroes.js', 'ground.js']) await p.addScriptTag({ path: path.join(D, f) }); return p; };
  const shot = async (p, js, w, h, out, clear) => { await p.evaluate(s => { document.body.innerHTML = eval(s); }, js); await p.screenshot({ path: path.join(tmp, out), omitBackground: !!clear, clip: { x: 0, y: 0, width: w, height: h } }); };
  const heroes = async g => { const p = await open(675, 930); for (const j of JOBS) { const n = `${j}-${g ? 'f' : 'm'}`; fs.writeFileSync(path.join(D, 'svg', n + '.svg'), await p.evaluate(([j, g, n]) => PHERO.draw(j, g, { id: n.replace('-', '') }), [j, g, n])); await shot(p, `PHERO.draw('${j}',${g},{id:'h',attr:'width=675 height=930'})`, 675, 930, n + '.png', 1); } };
  const move = async m => { const p = await open(CW, CH); for (let i = 0; i < MOVES[m]; i++) await shot(p, `PHERO.frame('beginner',0,'${m}',${i / MOVES[m]},{id:'h',noShadow:false,attr:'width=${CW} height=${CH}'})`, CW, CH, `${m}${i}.png`, 1); };
  const land = async (js, w, h, out) => shot(await open(w, h), js, w, h, out);
  await Promise.all([heroes(0), heroes(1), ...Object.keys(MOVES).map(move), land('PGROUND(1600,900)', 1600, 900, 'ground.png'), land('PGROUND(2100,1500,{edge:1190,seed:88})', 2100, 1500, 'sheet.png')]); await Promise.all(all.map(b => b.close()));
  execFileSync('python3', ['-c', `
import sys,json
from PIL import Image, ImageFilter
T,D,M,CW,CH,J=sys.argv[1],sys.argv[2],json.loads(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),json.loads(sys.argv[6])
for j in J:
    for s in 'mf': Image.open(f'{T}/{j}-{s}.png').save(f'{D}/img/{j}-{s}.webp',quality=90,method=6)
for m,n in M.items():
    o=Image.new('RGBA',(CW*n,CH))
    for i in range(n): o.paste(Image.open(f'{T}/{m}{i}.png').convert('RGBA'),(CW*i,0))
    o.save(f'{D}/img/{m}.webp',quality=86,method=6)
g=Image.open(f'{T}/ground.png').convert('RGB').filter(ImageFilter.GaussianBlur(.7)); g.save(f'{D}/img/ground.jpg',quality=84)
L=Image.open(f'{T}/sheet.png').convert('RGB').filter(ImageFilter.GaussianBlur(.7))
for r,s in enumerate('mf'):
    for i,j in enumerate(J):
        h=Image.open(f'{T}/{j}-{s}.png').convert('RGBA').resize((522,719),Image.LANCZOS); L.paste(h,(-14+[0,392,784,1206,1602][i],12+r*745),h)
L.save(f'{D}/lineup.jpg',quality=88)
`, tmp, D, JSON.stringify(MOVES), String(CW), String(CH), JSON.stringify(JOBS)], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
})();
