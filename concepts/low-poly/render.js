/* Renders the Low-poly Gadolinium concept sample.
   Usage (from this folder): node render.js   ->  gadolinium-low-poly-sample.png
   Draws inside the real game page so the town layout, props and pixel-hero sprites are the game's own. */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('reo.session.v1',JSON.stringify({v:1,t:Date.now(),type:'guest',uid:'g1',name:'Guest1',charName:'Arin'}));localStorage.setItem('reo.authLang','th')});
await p.goto('file://'+path.resolve(__dirname,'../../index.html'));
await p.waitForFunction(()=>window.__reo&&window.__reo.cur&&window.__reo.cur.ground,{timeout:60000});
await p.evaluate(()=>window.__reo.closeCreator());await p.waitForTimeout(600);
for(const f of ['lp3d.js','lpA.js','sceneA.js','sceneA2.js','lpF.js'])await p.addScriptTag({path:path.join(__dirname,f)});
for(let i=0;i<8;i++){await p.evaluate(()=>warmHeroes());await p.waitForTimeout(300)}   // warm the sprite caches
const url=await p.evaluate(()=>window.SCENE_F().toDataURL('image/png'));
fs.writeFileSync(path.join(__dirname,'gadolinium-low-poly-sample.png'),Buffer.from(url.split(',')[1],'base64'));
console.log(errs.length?errs:'ok');await b.close()})();
