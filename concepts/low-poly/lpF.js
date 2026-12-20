/* Formal low-poly Gadolinium at dusk — develops study A2 (selected). */
(function(){
const A=window.LP_A,T=LP.tri,Q=LP.quad;const R=window.__reo;
const H2=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296};
window.PAL_F=Object.assign({},window.PAL_A2,{road:'#9d97b9',curb:'#d6cfe8',rim:'#7a6ca2',plaza:'#a59ac2',plaza2:'#9a8fb9',
  cryA:'#a982ff',cryB:'#5fdcf4',cryC:'#ffffff',cryEmit:.6,cryEmit2:.38,cryTip2:'#c4adff',dimIds:{tool:.32},plaza:'#9d92ba',plaza2:'#9388b2',rust:'#a8624c',orange:'#d4784a'});
const baseBuilding=A.building,baseProp=Object.assign({},A.prop);
A.building=(S,b,P)=>{if(!P.formal)return baseBuilding(S,b,P);
  const bb=Object.assign({},b);if(b.style==='foundry')bb.roof=P.rust;if(P.dimIds&&P.dimIds[b.id])bb.wall=LP.mixc(b.wall||P.wall,'#5a5478',P.dimIds[b.id]);
  baseBuilding(S,bb,P);const x0=b.x,y0=b.y,x1=b.x+b.w,y1=b.y+b.h,H=b.H;
  if(b.style==='command'){const c=.45;
    // emissive accent fin down the front chamfer (corner x1,y1)
    const fa=[x1-.1-c,y1-.1],fb=[x1-.1,y1-.1-c];const o=.04,mx=(fa[0]+fb[0])/2+o,my=(fa[1]+fb[1])/2+o;
    Q(S,[mx-.12,my+.12,10],[mx+.12,my-.12,10],[mx+.12,my-.12,H*.55],[mx-.12,my+.12,H*.55],'#4aa6a8',{emit:.45,cast:false});
    // entrance steps
    const dx=x0+Math.floor(b.w/2);LP.prism(S,LP.rect(dx-.5,y1,dx+1.3,y1+1.0),0,3,'#c9c2dc','#d9d3ea');LP.prism(S,LP.rect(dx-.4,y1,dx+1.2,y1+.55),3,6,'#c9c2dc','#e2ddf0');
    // rooftop: solar row + vents
    for(let i=0;i<3;i++){const sx=x0+.7+i*.55,sy=y1-1.0;Q(S,[sx,sy,H+14],[sx+.45,sy,H+14],[sx+.45,sy+.5,H+8],[sx,sy+.5,H+8],P.panel,{jit:.05})}
    LP.prism(S,LP.rect(x1-1.1,y0+.5,x1-.6,y0+1.0),H+2,H+12,'#b9c2d6','#d0d7e6');
  }else if(b.style==='biodome'||b.style==='dome'||b.style==='biodome_hab'){const cx=x0+b.w/2,cy=y0+b.h/2,r=b.w/2-.05;
    // warm interior glow ring at the base + garden visible through door
    LP.frustum(S,cx,cy,10,r+.12,r+.12,8,10,'#8a6a50',{emit:.25,cap:false,cast:false},0);
    Q(S,[cx-.32,y1+.62,0],[cx+.32,y1+.62,0],[cx+.32,y1+.62,12],[cx-.32,y1+.62,12],'#ffd890',{emit:.8,cast:false});
  }else if(b.style==='foundry'){Q(S,[x0+.5,y1+.02,0],[x0+1.6,y1+.02,0],[x0+1.6,y1+.02,22],[x0+.5,y1+.02,22],'#ff9a48',{emit:.85,cast:false})}
};
A.prop=Object.assign({},baseProp,{
  lander:(S,s,P)=>{baseProp.lander(S,s,P);const x=s.x+1.5,y=s.y+1.5;
    for(const z of [34,50]){const px=x+.45,py=y+.45;Q(S,[px-.08,py+.08+.02,z],[px+.08+.02,py-.08,z],[px+.08+.02,py-.08,z+8],[px-.08,py+.08+.02,z+8],'#9ff0ff',{emit:.9,cast:false})}
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.3;LP.frustum(S,x+Math.cos(a)*1.05,y+Math.sin(a)*1.05,4,.06,.05,6,30,'#8a90a8')}},
  stall:(S,s,P)=>{const x=s.x+.1,y=s.y+.1;const cols=['#3a8a98','#6a56b0','#3a62b0','#7a5a8c'];const ac=cols[Math.floor(H2(s.x,s.y)*4)];
    LP.prism(S,LP.rect(x,y,x+.8,y+.8),0,22,'#e8ecf6','#cfd6e8');Q(S,[x+.05,y+.82,10],[x+.75,y+.82,10],[x+.75,y+.82,18],[x+.05,y+.82,18],'#ffd890',{emit:.7,cast:false});
    const z=38;Q(S,[x-.15,y-.15,z+6],[x+.95,y-.15,z+6],[x+.95,y+.95,z-6],[x-.15,y+.95,z-6],ac,{jit:.04});
    Q(S,[x-.15,y+.95,z-6],[x+.95,y+.95,z-6],[x+.95,y+.95,z-11],[x-.15,y+.95,z-11],LP.mixc(ac,'#ffffff',.15),{});
    for(const [px,py] of [[x,y+.8],[x+.8,y+.8],[x+.8,y]])LP.frustum(S,px,py,4,.03,.03,22,z-6,P.metal)},
  rover:(S,s,P)=>{const x=s.cx,y=s.cy;LP.prism(S,LP.chamfer(x-.4,y-.28,x+.4,y+.28,.1),6,16,'#e6eaf4','#b8805a');for(const [wx,wy] of [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])LP.frustum(S,x+wx,y+wy,6,.12,.12,0,8,'#3a3a4a')},
  crate:(S,s,P)=>LP.prism(S,LP.rect(s.cx-.3,s.cy-.3,s.cx+.3,s.cy+.3),0,20,'#9a7c62','#b39478')
});
/* scattered faceted rocks and small rare-earth crystal clusters on open ground */
A.scatter=(S,cam,W,H,P)=>{const m=R.MAPS?(R.MAPS.town||R.cur):R.cur,N=m.N,map=m.map;const used=new Set(m.statics.map(s=>s.x+','+s.y));
  const free=(x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const t=map[(y+j)*N+x+i];if(t!==0&&t!==5)return false;if(used.has((x+i)+','+(y+j)))return false}return !m.B.some(b=>x>=b.x-1&&x<b.x+b.w+1&&y>=b.y-1&&y<b.y+b.h+1)};
  for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){if(!A.inFrame(x+.5,y+.5,cam,W,H,60))continue;const r=H2(x*31+7,y*17+3);if(r>.045||!free(x,y))continue;
    const ox=x+.25+H2(x,y*3)*.5,oy=y+.25+H2(x*5,y)*.5;LP.seed(x*977+y*131);const d=Math.hypot(x-49.5,y-49.5);
    if(r<.018&&d>20){const k=.6+H2(x,y)*.6;for(let i=0;i<3;i++){const a=i*2.1+H2(x,i)*1.2;LP.shard(S,[ox+Math.cos(a)*.15,oy+Math.sin(a)*.15,0],[Math.cos(a)*.4,Math.sin(a)*.4,1],(26+i*9)*k,.11*k,5,i%2?'#8a6ae0':'#5ec8e0',{emit:.35,tipCol:'#e8dcff',sink:.3})}}
    else{const k=.5+H2(x*3,y)*.7;LP.blob(S,[ox,oy,2],.32*k,.26*k,10*k,3,5,'#6a5a80',{jit3:.45,rot:r*40,half:true,base:false})}}};
window.SCENE_F=(o={})=>{const W=1800,H=1250,cam=o.cam||[39,39];const S=LP.scene();LP.seed(11);const P=Object.assign({},PAL_F,{formal:1},o.pal||{});
  A.build(S,cam,W,H,P);A.scatter(S,cam,W,H,P);
  const el=.42,L=[-0.45*Math.cos(el),0.89*Math.cos(el),Math.sin(el)];
  const m=R.MAPS?(R.MAPS.town||R.cur):R.cur;
  const points=[{p:[49.5,49.5,120],col:[.72,.52,1.0],k:1.85,r:6.4,rmax:24,wrap:.55}];
  for(const s of m.statics)if(s.kind==='lamp'&&A.inFrame(s.cx,s.cy,cam,W,H,100))points.push({p:[s.cx,s.cy,66],col:[.45,.95,1.0],k:.55,r:1.3,rmax:3.6,wrap:.8});
  const cv=LP.render(S,{W,H,cx:cam[0],cy:cam[1],SS:2,light:L,sun:[.98,.6,.4],amb:[.26,.24,.42],gnd:[.16,.1,.2],jit:.04,smr:4096,points,
    grade:(c,x,y)=>{const v=y/H;const k=.86+.14*v;return [c[0]*k,c[1]*k,c[2]*(k*.96+.04)]}});
  const g=cv.getContext('2d');
  const glow=(x,y,r,c,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
  g.globalCompositeOperation='screen';glow(...LP.P(49.5,49.5,130),300,'150,110,255',.30);glow(...LP.P(49.5,49.5,215),95,'220,205,255',.26);
  for(const s of m.statics)if(s.kind==='lamp'){const [x,y]=LP.P(s.cx,s.cy,66);if(x>-60&&x<W+60&&y>-60&&y<H+60)glow(x,y,26,'150,240,255',.35)}
  g.globalCompositeOperation='source-over';
  const hs=HEROES(HLIST);contactShadows(g,hs,L);drawHeroes(cv,hs);return cv};
})();
