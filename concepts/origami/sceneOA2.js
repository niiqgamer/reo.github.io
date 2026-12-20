(function(){const R=window.__reo;
window.PAL_OA2=Object.assign({},ORI.PAL,{overlap:.07,sheetIns:0,groundGK:2.0,roadCrease:2.2,roadGK:1.3,flatCry:1,
  sheet:['#bb92a9','#b389a1','#c29ab0'],plaza:'#b9aed0',plazaB:'#afa3c8',rim:'#5d6290',dais:'#4b4f7c',dais2:'#676c9a',collar:'#8f89b8',collarTop:'#9d97c4',
  cry:'#cbb0ff',cry2:'#a9e8f4',cryEmit:.95,cryEmit2:.85,road:'#dccdb1',roadFold:'#c3b292'});
window.SCENE_OA2=(o={})=>{const W=1800,H=1250,cam=o.cam||[39,39];const S=LP.scene();LP.seed(11);const P=Object.assign({},PAL_OA2,o.pal||{});
  ORI.build(S,cam,W,H,P);
  const el=o.el??.62,L=[-0.35*Math.cos(el),0.94*Math.cos(el),Math.sin(el)];
  const m=R.MAPS?(R.MAPS.town||R.cur):R.cur;
  const points=[{p:[49.5,49.5,150],col:[.75,.6,1.0],k:1.25,r:7.5,rmax:26,wrap:.6}];
  for(const s of m.statics)if(s.kind==='lamp'&&ORI.inFrame(s.cx,s.cy,cam,W,H,100))points.push({p:[s.cx,s.cy,58],col:[1,.8,.5],k:.35,r:1.2,rmax:3,wrap:.8});
  const cv=LP.renderPaper(S,{W,H,cx:cam[0],cy:cam[1],SS:2,light:L,sun:[.92,.84,.70],amb:[.40,.38,.47],gnd:[.22,.18,.24],jit:.02,smr:4096,points,soft:1.0,pcf:2,
    grain:{cloud:.06,fibre:.05,tooth:.07,rough:.4},aoR:10,aoK:.5,folds:{mtn:1.16,val:.8,rim:1.22,back:.74,gain:30},
    grade:(c,x,y)=>{const [cx,cy]=LP.P(49.5,49.5,40);const d=Math.hypot((x-cx)/W,(y-cy)/H*1.2);const v=1.04-.32*Math.min(1,d*d*2.2);return [(c[0]*.95+.03)*v,(c[1]*.94+.028)*v,(c[2]*.92+.03)*v]}});
  const g=cv.getContext('2d');
  const glow=(x,y,r,c,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
  g.globalCompositeOperation='screen';glow(...LP.P(49.5,49.5,130),320,'170,130,255',.26);glow(...LP.P(49.5,49.5,170),130,'235,225,255',.28);
  for(const s of m.statics)if(s.kind==='lamp'){const [x,y]=LP.P(s.cx,s.cy,58);if(x>-60&&x<W+60&&y>-60&&y<H+60)glow(x,y,22,'255,205,130',.3)}
  g.globalCompositeOperation='source-over';
  standees(cv,HEROES(HLIST),L);return cv};
})();
