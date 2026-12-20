/* Study A — sunlit low-poly diorama (3D meshes). Uses the game's own town map + statics. */
(function(){
const R=window.__reo;const T=LP.tri,Q=LP.quad;
const tm=()=>{const M=R.MAPS?(R.MAPS.town||R.cur):R.cur;return M};
const H2=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296};
const vnoise=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi;const s=t=>t*t*(3-2*t);const a=H2(xi,yi),b=H2(xi+1,yi),c=H2(xi,yi+1),d=H2(xi+1,yi+1);return a+(b-a)*s(fx)+(c-a)*s(fy)+(a-b-c+d)*s(fx)*s(fy)};
window.LP_A={};
const A=window.LP_A;
A.PAL={grass:['#9a3f8f','#86358a','#a8498e'],forest:'#6a2f7e',road:'#aaa4c6',curb:'#d8d2ea',plaza:'#b9aed2',plaza2:'#a99dc6',rim:'#6a5a92',
  wall:'#eef2fa',trim:'#2c3a5c',glass:'#3a5b9a',glassLit:'#8fd8ff',cryA:'#a77bff',cryB:'#6fe8ff',cryC:'#f2e8ff',dais:'#5b4c86',dais2:'#8a7cb8',
  trunk:'#5a3d6e',leafA:'#2fb3a3',leafB:'#3d8fd6',leafC:'#9b6bd6',orange:'#f08a3a',panel:'#284a8a',metal:'#b9c2d6'};
A.inFrame=(x,y,cam,W,H,m=260)=>{const sx=(x-y-(cam[0]-cam[1]))*32,sy=(x+y-(cam[0]+cam[1]))*16;return Math.abs(sx)<W/2+m&&sy>-H/2-m-140&&sy<H/2+m};
A.build=(S,cam,W,H,pal)=>{const P=pal||A.PAL;const m=tm(),N=m.N,map=m.map;const tp=(x,y)=>(x<0||y<0||x>=N||y>=N)?0:map[y*N+x];
  const isR=(x,y)=>tp(x,y)===1,isP=(x,y)=>tp(x,y)===2,isW=(x,y)=>tp(x,y)===3;
  const blds=m.B;const inB=(x,y,pad=0)=>blds.some(b=>x>=b.x-pad&&x<b.x+b.w+pad&&y>=b.y-pad&&y<b.y+b.h+pad);
  const flatNear=(x,y)=>{for(let j=-1;j<=0;j++)for(let i=-1;i<=0;i++){const t=tp(x+i,y+j);if(t===1||t===2||t===3||inB(x+i,y+j,1))return true}return false};
  /* terrain: vertex heights on tile grid */
  const hv=(x,y)=>flatNear(x,y)?0:(vnoise(x*.35,y*.35)*6+H2(x*7,y*3)*3.5);
  const vj=(x,y)=>(P.vjit&&!flatNear(x,y)&&!flatNear(x+1,y)&&!flatNear(x,y+1)&&!flatNear(x+1,y+1))?[(H2(x*5+1,y*9)-.5)*P.vjit,(H2(x*3,y*7+2)-.5)*P.vjit]:[0,0];
  const V=(x,y)=>{const j=vj(x,y);return [x+j[0],y+j[1],hv(x,y)]};
  const gcol=(x,y)=>{const n=vnoise(x*.12+3,y*.12+7);const t=tp(x,y);if(t===5)return LP.mixc(P.forest,P.grass[1],.25);return n<.38?P.grass[1]:n<.7?P.grass[0]:P.grass[2]};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!A.inFrame(x+.5,y+.5,cam,W,H))continue;const t=tp(x,y);if(t===1)continue;
    const c=t===2?P.rim:gcol(x,y);const a=V(x,y),b=V(x+1,y),cc=V(x+1,y+1),d=V(x,y+1);const go=P.gjit?{jit:P.gjit(x,y)}:{};
    if(H2(x*13,y*17)<.5){T(S,a,b,cc,c,go);T(S,a,cc,d,c,go)}else{T(S,a,b,d,c,go);T(S,b,cc,d,c,go)}}
  /* roads: raised slabs, sides only at edges */
  const RZ=3;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!isR(x,y)||!A.inFrame(x+.5,y+.5,cam,W,H))continue;
    const k=(Math.floor(x/2)+Math.floor(y/2))%2;const c=LP.mixc(P.road,'#ffffff',k?.06:0);
    Q(S,[x,y,RZ],[x+1,y,RZ],[x+1,y+1,RZ],[x,y+1,RZ],c,{jit:.015});
    const side=(ax,ay,bx,by)=>Q(S,[ax,ay,0],[bx,by,0],[bx,by,RZ],[ax,ay,RZ],P.curb,{jit:.01});
    const o=(i,j)=>tp(x+i,y+j)===1;
    if(!o(0,1))side(x,y+1,x+1,y+1);if(!o(1,0))side(x+1,y,x+1,y+1);if(!o(0,-1))side(x,y,x+1,y);if(!o(-1,0))side(x,y,x,y+1)}
  /* plaza: faceted disk */
  const PR=11.5,PZ=4,cx=49.5,cy=49.5,n=32;
  LP.frustum(S,cx,cy,n,PR,PR,0,PZ,P.curb,{cap:false});
  const rings=[0,2.6,4.6,6.8,9.2,PR];
  for(let r=0;r<rings.length-1;r++){const r0=rings[r],r1=rings[r+1];for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2,am=(i+.5)/n*Math.PI*2;
    const p=(rr,a)=>[cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,PZ];const c=(i+r)%2?P.plaza:P.plaza2;
    if(r0===0)T(S,p(0,0),p(r1,a0),p(r1,a1),c,{jit:.02});else{T(S,p(r0,a0),p(r1,a0),p(r1,a1),c,{jit:.02});T(S,p(r0,a0),p(r1,a1),p(r0,a1),r===rings.length-2?P.rim:c,{jit:.02})}}}
  /* crystal monument */
  LP.frustum(S,cx,cy,8,4.4,4.1,PZ,PZ+10,P.dais,{capCol:P.dais2},Math.PI/8);
  LP.frustum(S,cx,cy,8,3.3,3.0,PZ+10,PZ+20,P.dais,{capCol:P.dais2},Math.PI/8);
  const z0=PZ+20;LP.seed(77);
  LP.shard(S,[cx,cy,z0],[0.05,0.02,1],230,1.3,6,P.cryA,{emit:P.cryEmit??.55,tipCol:P.cryC,jit:.12});
  for(const [a,l,r,tilt] of [[.3,120,.7,.38],[1.5,95,.62,.42],[2.6,135,.75,.32],[3.7,85,.55,.5],[4.6,110,.66,.36],[5.6,75,.5,.55]]){
    const dx=Math.cos(a),dy=Math.sin(a);LP.shard(S,[cx+dx*.9,cy+dy*.9,z0],[dx*tilt,dy*tilt,1],l,r,6,a>3?P.cryB:P.cryA,{emit:P.cryEmit2??((P.cryEmit??.55)-.05),tipCol:P.cryTip2||P.cryC,jit:.12})}
  /* buildings */
  for(const b of blds){if(!A.inFrame(b.x+b.w/2,b.y+b.h/2,cam,W,H,420))continue;A.building(S,b,P)}
  /* statics */
  for(const s of m.statics){if(!A.inFrame(s.cx,s.cy,cam,W,H,200))continue;const f=A.prop[s.kind];if(f){LP.seed(Math.floor((s.v||.5)*1e6)+s.x*31+s.y);f(S,s,P)}}
};
A.building=(S,b,P)=>{const x0=b.x,y0=b.y,x1=b.x+b.w,y1=b.y+b.h,H=b.H,st=b.style;const wall=b.wall||P.wall,roof=b.roof,acc=b.accent;
  const win=(face,z0,z1,cnt,col,emit)=>{if(P.winCol&&col===P.glass){col=P.winCol;emit=P.winEmit} // windows on left face (y=y1) or right face (x=x1)
    for(let i=0;i<cnt;i++){const t0=(i+.2)/cnt,t1=(i+.8)/cnt;
      if(face==='L'){const xa=x0+(x1-x0)*t0,xb=x0+(x1-x0)*t1,yy=y1+.02;Q(S,[xa,yy,z0],[xb,yy,z0],[xb,yy,z1],[xa,yy,z1],col,{emit,cast:false,jit:.03})}
      else{const ya=y1-(y1-y0)*t0,yb=y1-(y1-y0)*t1,xx=x1+.02;Q(S,[xx,ya,z0],[xx,yb,z0],[xx,yb,z1],[xx,ya,z1],col,{emit,cast:false,jit:.03})}}};
  if(st==='command'){const c=.45;
    LP.prism(S,LP.chamfer(x0,y0,x1,y1,c),0,8,b.trim,false);
    LP.prism(S,LP.chamfer(x0+.1,y0+.1,x1-.1,y1-.1,c),8,H,wall,LP.mixc(wall,'#c8d0e6',.4));
    for(const [za,zb] of [[16,30],[38,52],[60,70]]){win('L',za,zb,7,P.glass,.15);win('R',za,zb,6,P.glass,.15)}
    if(P.guildRoof){LP.prism(S,LP.chamfer(x0+.1,y0+.1,x1-.1,y1-.1,c),H,H+6,LP.mixc(wall,'#9aa6c4',.25),false);
      const ip=LP.chamfer(x0+.35,y0+.35,x1-.35,y1-.35,c*.6);LP.prism(S,ip,H,H+2,wall,LP.mixc(wall,'#8a96b8',.35));
      // low hipped roof block
      const rx0=x0+.9,ry0=y0+.8,rx1=x1-1.4,ry1=y1-1.2;LP.prism(S,LP.rect(rx0,ry0,rx1,ry1),H,H+14,wall,false);
      const mx=(rx0+rx1)/2;T(S,[rx0,ry0,H+14],[rx1,ry0,H+14],[rx1-.4,(ry0+ry1)/2,H+26],roof);T(S,[rx0,ry0,H+14],[rx1-.4,(ry0+ry1)/2,H+26],[rx0+.4,(ry0+ry1)/2,H+26],roof);
      T(S,[rx0,ry1,H+14],[rx1,ry1,H+14],[rx1-.4,(ry0+ry1)/2,H+26],LP.mixc(roof,'#ffffff',.08));T(S,[rx0,ry1,H+14],[rx1-.4,(ry0+ry1)/2,H+26],[rx0+.4,(ry0+ry1)/2,H+26],LP.mixc(roof,'#ffffff',.08));
      T(S,[rx1,ry0,H+14],[rx1,ry1,H+14],[rx1-.4,(ry0+ry1)/2,H+26],roof);T(S,[rx0,ry0,H+14],[rx0,ry1,H+14],[rx0+.4,(ry0+ry1)/2,H+26],roof);}
    else LP.prism(S,LP.chamfer(x0+.9,y0+.8,x1-1.4,y1-1.2,.3),H,H+18,wall,roof);
    win('L',0,0,0);
    // entrance canopy (front left face, door at x0+w/2)
    const dx=x0+Math.floor(b.w/2);LP.prism(S,LP.rect(dx-.6,y1,dx+1.4,y1+.7),18,22,acc,acc);
    Q(S,[dx-.1,y1+.03,0],[dx+.9,y1+.03,0],[dx+.9,y1+.03,17],[dx-.1,y1+.03,17],'#2a4a6a',{emit:.25,cast:false});
    // roof dish
    const rx=x0+2.2,ry=y0+1.6;LP.frustum(S,rx,ry,6,.12,.1,H+18,H+40,P.metal);
    A.dish(S,rx,ry,H+44,.9,P);
    // flag mast
    LP.frustum(S,x1-.6,y0+.5,4,.05,.04,H,H+60,P.metal);LP.quad(S,[x1-.6,y0+.5,H+58],[x1-.6,y0+1.6,H+54],[x1-.6,y0+1.6,H+40],[x1-.6,y0+.5,H+44],acc,{emit:.2});
  }else if(st==='research'){LP.prism(S,LP.chamfer(x0+.1,y0+.1,x1-.1,y1-.1,.5),0,H,wall,wall);
    win('L',14,26,4,P.glass,.15);win('R',14,26,4,P.glass,.15);
    LP.frustum(S,x0+b.w/2,y0+b.h/2,6,.9,.7,H,H+14,roof);A.dish(S,x0+b.w/2,y0+b.h/2,H+20,1.0,P);
  }else if(st==='biodome'||st==='dome'||st==='biodome_hab'){const cx=x0+b.w/2,cy=y0+b.h/2,r=b.w/2-.05;
    LP.frustum(S,cx,cy,10,r+.1,r+.1,0,8,b.trim,{capCol:'#3a8a4a'},0);
    LP.blob(S,[cx,cy,8],r,r,H*1.05,8,10,'#bfeaf0',{half:true,jit3:0,base:false,emit:.12,jit:.09});
    LP.prism(S,LP.rect(cx-.5,y1-.1,cx+.5,y1+.6),0,16,wall,acc);
  }else if(st==='foundry'){LP.prism(S,LP.rect(x0+.1,y0+.1,x1-.1,y1-.1),0,H,wall,roof);win('L',14,26,4,P.glass,.15);
    for(const [tx,ty,th] of [[x1-1.05,y0+.55,44],[x1-1.9,y0+.65,36]])LP.frustum(S,tx,ty,6,.32,.26,H,H+th,'#8a90a8',{capCol:'#2a2a33'});
  }else{LP.prism(S,LP.rect(x0+.1,y0+.1,x1-.1,y1-.1),0,H,wall,roof);win('L',14,28,3,P.glass,.15);win('R',14,28,3,P.glass,.15)}
};
A.dish=(S,x,y,z,r,P)=>{const n=8;const c=[x,y,z];const tilt=[.35,-.2];const pts=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const px=Math.cos(a)*r,py=Math.sin(a)*r;pts.push([x+px,y+py,z+10+(px*tilt[0]+py*tilt[1])*30])}
  for(let i=0;i<n;i++)T(S,c,pts[i],pts[(i+1)%n],'#e6ebf5',{jit:.08});
  LP.frustum(S,x+tilt[0]*.3,y+tilt[1]*.3,4,.04,.02,z,z+26,P.metal)};
A.tree=(S,x,y,s,v,P)=>{const h=(40+v*16)*s,tw=.13*s;LP.frustum(S,x,y,5,tw,tw*.7,0,h*.55,P.trunk);
  const col=v<.4?P.leafA:v<.75?P.leafB:P.leafC;
  LP.blob(S,[x,y,h*.72],.62*s,.62*s,h*.32,4,6,col,{jit3:.25,rot:v*3});
  if(v>.3)LP.blob(S,[x+.25*s,y-.2*s,h*1.0],.42*s,.42*s,h*.22,3,5,LP.mixc(col,'#ffffff',.12),{jit3:.25,rot:v*5})};
A.prop={
  tree:(S,s,P)=>A.tree(S,s.cx,s.cy,s.s||1,(s.v%1+H2(s.x,s.y))%1,P),
  shroom:(S,s,P)=>{const k=s.s||1;LP.frustum(S,s.cx,s.cy,6,.12*k,.1*k,0,26*k,'#e8d8f0');LP.frustum(S,s.cx,s.cy,7,.55*k,.05,24*k,40*k,s.alt?'#ff7ab6':'#7ad8ff',{emit:.2})},
  pod:(S,s,P)=>{const k=s.s||1;LP.blob(S,[s.cx,s.cy,18*k],.35*k,.35*k,20*k,4,6,'#c86bd8',{jit3:.15,emit:.12})},
  mono:(S,s,P)=>{const k=s.s||1;LP.shard(S,[s.cx,s.cy,0],[.1,0,1],70*k,.35*k,5,'#7a6ad8',{emit:.15})},
  eye:(S,s,P)=>{const k=s.s||1;LP.frustum(S,s.cx,s.cy,5,.07,.05,0,34*k,'#6a8a5a');LP.blob(S,[s.cx,s.cy,40*k],.22*k,.22*k,8*k,3,6,'#f0e8ff',{emit:.3})},
  float:(S,s,P)=>{const k=s.s||1;LP.blob(S,[s.cx,s.cy,46*k],.3*k,.3*k,14*k,2,5,'#8ff0e0',{emit:.35})},
  tent:(S,s,P)=>{const k=s.s||1;LP.frustum(S,s.cx,s.cy,6,.55*k,0,0,30*k,'#e07a9a')},
  lamp:(S,s,P)=>{LP.frustum(S,s.cx,s.cy,6,.13,.1,0,6,'#4a4a6a');LP.frustum(S,s.cx,s.cy,6,.05,.05,6,62,'#6a7090');LP.blob(S,[s.cx,s.cy,66],.16,.16,7,2,6,P.lampCol||'#bff8ff',{emit:P.lampEmit??.9,cast:false})},
  stall:(S,s,P)=>{const x=s.x+.1,y=s.y+.1;LP.prism(S,LP.rect(x,y,x+.8,y+.8),0,24,'#eef2fa','#cfd6e8');
    const z=40;Q(S,[x-.15,y-.15,z+6],[x+.95,y-.15,z+6],[x+.95,y+.95,z-6],[x-.15,y+.95,z-6],P.panel,{jit:.04});
    for(const [px,py] of [[x,y+.8],[x+.8,y+.8],[x+.8,y]])LP.frustum(S,px,py,4,.03,.03,24,z-4,P.metal)},
  solar:(S,s,P)=>{const x=s.cx,y=s.cy;LP.frustum(S,x,y,4,.06,.05,0,14,P.metal);Q(S,[x-.45,y-.45,24],[x+.45,y-.45,24],[x+.45,y+.45,12],[x-.45,y+.45,12],P.panel,{jit:.05})},
  dish:(S,s,P)=>{const x=s.cx,y=s.cy;LP.frustum(S,x,y,4,.3,.08,0,58,P.metal,{});A.dish(S,x,y,58,.6,P)},
  rover:(S,s,P)=>{const x=s.cx,y=s.cy;LP.prism(S,LP.chamfer(x-.4,y-.28,x+.4,y+.28,.1),6,16,'#eef2fa','#f0a040');for(const [wx,wy] of [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])LP.frustum(S,x+wx,y+wy,6,.12,.12,0,8,'#3a3a4a')},
  barrel:(S,s,P)=>LP.frustum(S,s.cx,s.cy,6,.26,.26,0,20,'#6a7a9a',{capCol:'#9aa8c0'}),
  crate:(S,s,P)=>LP.prism(S,LP.rect(s.cx-.3,s.cy-.3,s.cx+.3,s.cy+.3),0,20,'#c8a070','#e0c090'),
  lander:(S,s,P)=>{const x=s.x+1.5,y=s.y+1.5;LP.frustum(S,x,y,8,1.55,1.55,0,6,'#5a5a78',{capCol:'#3c3c52'},Math.PI/8);
    LP.frustum(S,x,y,8,.62,.62,6,64,'#f2f4fa',{cap:false});LP.frustum(S,x,y,8,.62,.38,64,96,'#f2f4fa',{cap:false});LP.frustum(S,x,y,8,.38,0,96,124,P.orange);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,dx=Math.cos(a),dy=Math.sin(a);T(S,[x+dx*.55,y+dy*.55,40],[x+dx*1.2,y+dy*1.2,6],[x+dx*.55,y+dy*.55,6],P.orange);T(S,[x+dx*.55,y+dy*.55,40],[x+dx*.55,y+dy*.55,6],[x+dx*1.2,y+dy*1.2,6],P.orange)}
    LP.frustum(S,x,y,8,.64,.64,70,76,P.orange,{cap:false})},
  crystal:()=>{}, portal:()=>{}, warnsign:()=>{}
};
})();
