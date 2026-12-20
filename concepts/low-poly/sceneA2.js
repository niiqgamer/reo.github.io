(function(){
window.PAL_A2=Object.assign({},LP_A.PAL,{grass:['#6e3c7c','#643672','#76427e'],forest:'#4e2c64',road:'#8f89aa',curb:'#c9c2dc',
  plaza:'#a297c0',plaza2:'#988db6',rim:'#5a4c80',dais:'#4a3d72',dais2:'#6e60a0',cryA:'#b48cff',cryB:'#7ff0ff',cryC:'#ffffff',cryEmit:.78,
  vjit:.45,gjit:(x,y)=>{const d=Math.hypot(x-49.5,y-49.5);return .012+.05*Math.max(0,Math.min(1,1-(d-12)/28))},
  guildRoof:1,winCol:'#ffc870',winEmit:.85,lampCol:'#b8fbff',lampEmit:1});
window.contactShadows=(g,hs,L)=>{const ang=Math.atan2(((-L[0])+(-L[1]))*16,((-L[0])-(-L[1]))*32);
  for(const h of hs){const [X,Y]=LP.P(h.x,h.y,4);g.save();g.translate(X,Y+2);g.fillStyle='rgba(24,10,40,.42)';g.beginPath();g.ellipse(0,0,13,5,0,0,Math.PI*2);g.fill();
    g.rotate(ang);g.fillStyle='rgba(24,10,40,.26)';g.beginPath();g.ellipse(26,0,30,6,0,0,Math.PI*2);g.fill();g.restore()}};
window.SCENE_A2=(o={})=>{const W=1800,H=1250,cam=o.cam||[39,39];const S=LP.scene();LP.seed(11);const P=o.pal||PAL_A2;LP_A.build(S,cam,W,H,P);
  const el=.42,L=[-0.45*Math.cos(el),0.89*Math.cos(el),Math.sin(el)];
  const R=window.__reo,m=R.MAPS?(R.MAPS.town||R.cur):R.cur;
  const points=[{p:[49.5,49.5,120],col:[.72,.52,1.0],k:1.7,r:7.5,rmax:24,wrap:.55}];
  for(const s of m.statics)if(s.kind==='lamp'&&LP_A.inFrame(s.cx,s.cy,cam,W,H,100))points.push({p:[s.cx,s.cy,66],col:[.45,.95,1.0],k:.55,r:1.3,rmax:3.6,wrap:.8});
  const cv=LP.render(S,{W,H,cx:cam[0],cy:cam[1],SS:2,light:L,sun:[.98,.6,.4],amb:[.26,.24,.42],gnd:[.16,.1,.2],jit:.04,smr:4096,points,
    grade:(c,x,y)=>{const v=y/H;const k=.86+.14*v;return [c[0]*k,c[1]*k,c[2]*(k*.96+.04)]}});
  const g=cv.getContext('2d');
  const glow=(x,y,r,c,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
  g.globalCompositeOperation='screen';glow(...LP.P(49.5,49.5,130),300,'150,110,255',.32);glow(...LP.P(49.5,49.5,200),110,'220,205,255',.30);
  for(const s of m.statics)if(s.kind==='lamp'){const [x,y]=LP.P(s.cx,s.cy,66);if(x>-60&&x<W+60&&y>-60&&y<H+60)glow(x,y,26,'150,240,255',.35)}
  g.globalCompositeOperation='source-over';
  const hs=HEROES(HLIST);contactShadows(g,hs,L);drawHeroes(cv,hs);return cv};
})();
