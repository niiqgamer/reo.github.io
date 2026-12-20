(function(){const R=window.__reo;
window.PAL_OF=Object.assign({},PAL_OA2,{sheet:['#b98fa8','#b1859f','#c097ae'],feather:1,groundGK:2.3,groundGKT:1.25,hc:13,hm:5,lift:1.6,overlap:.1,
  rim:'#686684',dais:'#56556f',dais2:'#716f8c',collar:'#9893b6',collarTop:'#a6a1c6',cryCast:false,cryJit:.09,cry:'#ccb2ff'});
window.SCENE_OF=(o={})=>{const W=1800,H=1250,cam=o.cam||[39,39];const S=LP.scene();LP.seed(11);const P=Object.assign({},PAL_OF,o.pal||{});
  ORI.build(S,cam,W,H,P);
  const el=.62,L=[-0.35*Math.cos(el),0.94*Math.cos(el),Math.sin(el)];
  const m=R.MAPS?(R.MAPS.town||R.cur):R.cur;
  const points=[{p:[49.5,49.5,150],col:o.cryCol||[.66,.62,1.0],k:o.cryK??1.2,r:7.2,rmax:22,wrap:.6}];
  for(const s of m.statics)if(s.kind==='lamp'&&ORI.inFrame(s.cx,s.cy,cam,W,H,100))points.push({p:[s.cx,s.cy,58],col:[1,.8,.5],k:.4,r:1.2,rmax:3,wrap:.8});
  const cv=LP.renderPaper(S,{W,H,cx:cam[0],cy:cam[1],SS:2,light:L,sun:[.94,.85,.70],amb:[.41,.38,.47],gnd:[.22,.18,.24],jit:.02,smr:4096,points,soft:.8,pcf:1,
    grain:{cloud:.07,fibre:.06,tooth:.06,rough:.36},aoR:10,aoK:.5,folds:{mtn:1.16,val:.78,rim:1.24,back:.72,gain:40,rib:.8},
    grade:(c,x,y)=>{const [cx,cy]=LP.P(49.5,49.5,40);const d=Math.hypot((x-cx)/W,(y-cy)/H*1.2);const v=1.04-.3*Math.min(1,d*d*2.2);return [(c[0]*.95+.03)*v,(c[1]*.935+.026)*v,(c[2]*.92+.03)*v]}});
  const g=cv.getContext('2d');
  const glow=(x,y,r,c,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
  g.globalCompositeOperation='screen';glow(...LP.P(49.5,49.5,40),330,'160,140,255',.22);glow(...LP.P(49.5,49.5,110),120,'235,225,255',.18);
  for(const s of m.statics)if(s.kind==='lamp'){const [x,y]=LP.P(s.cx,s.cy,58);if(x>-60&&x<W+60&&y>-60&&y<H+60)glow(x,y,24,'255,205,130',.32)}
  g.globalCompositeOperation='source-over';
  standees(cv,HEROES(HLIST),L);return cv};
})();
