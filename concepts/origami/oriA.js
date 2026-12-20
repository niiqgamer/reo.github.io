/* Origami builders: every object folded from paper sheets. Uses the game's own town map + statics. */
(function(){
const R=window.__reo;const T=LP.tri,Q=LP.quad;
const H2=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296};
const O=window.ORI={};O.H2=H2;
const tm=()=>R.MAPS?(R.MAPS.town||R.cur):R.cur;
O.inFrame=(x,y,cam,W,H,m=260)=>{const sx=(x-y-(cam[0]-cam[1]))*32,sy=(x+y-(cam[0]+cam[1]))*16;return Math.abs(sx)<W/2+m&&sy>-H/2-m-140&&sy<H/2+m};
O.PAL={board:'#9a7890',sheet:['#c49ab0','#bb8fa7','#cba3b8'],forest:['#9a7fae','#8f74a4'],water:'#8fb4d6',
  road:'#e2d4ba',roadFold:'#cdbd9f',plaza:'#cdc2de',plazaB:'#c2b6d5',rim:'#4f5c9c',dais:'#3f4b8a',dais2:'#6c79bd',
  cry:'#b59aff',cry2:'#93e2ee',cryEmit:.55,paper:'#f4f0e7',paper2:'#ebe5d8',indigo:'#3f5594',teal:'#3c9c98',verm:'#d4614c',mustard:'#d6a443',
  kraft:'#c49a6c',kraftD:'#a77f58',slate:'#7f92b0',leaf:['#80ad8c','#4e9c93','#a68bd0'],trunk:'#a47e5a',lantern:'#ffd796',lanternEmit:.55,
  awn:['#d4614c','#3f5594','#d6a443','#3c9c98'],solar:'#3a5590',crane:['#f4f0e7','#d4614c','#3c9c98'],glass:'#cfe6e8'};
const gd=()=>LP.rnd()<.5?0:1;
/* ---------- primitive folds ---------- */
/* pleated wall from a to b (tile xy), outward normal nrm (xy), n pleats, depth (tiles) */
O.pleatWall=(S,a,b,z0,z1,n,dep,nrm,col,o)=>{const pts=[];for(let i=0;i<=2*n;i++){const t=i/(2*n);const k=(i%2)?dep:0;pts.push([a[0]+(b[0]-a[0])*t+nrm[0]*k,a[1]+(b[1]-a[1])*t+nrm[1]*k])}
  for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1];Q(S,[p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1],col,o)}};
O.pleatBox=(S,x0,y0,x1,y1,z0,z1,col,o={})=>{const cx=(x0+x1)/2,cy=(y0+y1)/2,dep=o.dep??.07,per=o.per??1.6;
  const E=[[[x0,y0],[x1,y0],[0,-1]],[[x1,y0],[x1,y1],[1,0]],[[x1,y1],[x0,y1],[0,1]],[[x0,y1],[x0,y0],[-1,0]]];
  for(const [a,b,nn] of E){const len=Math.hypot(b[0]-a[0],b[1]-a[1]);O.pleatWall(S,a,b,z0,z1,Math.max(1,Math.round(len*per)),dep,nn,col,o)}};
/* star (pleated) cone: base ring of 2n points alternating r0 / r0*inner, apex at z1 */
O.starCone=(S,cx,cy,n,r0,inner,z0,z1,col,o={},rot=0,apex)=>{const A=[];for(let i=0;i<2*n;i++){const a=rot+i/(2*n)*Math.PI*2;const r=i%2?r0*inner:r0;A.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,z0])}
  const ap=apex||[cx,cy,z1];for(let i=0;i<2*n;i++)T(S,A[i],A[(i+1)%(2*n)],ap,col,o);
  if(o.under)for(let i=0;i<2*n;i++)T(S,A[i],A[(i+1)%(2*n)],[cx,cy,z0+(o.under)],o.underCol||col,o)};
/* pleated tube (lantern / barrel) */
O.starTube=(S,cx,cy,n,r,inner,z0,z1,col,o={},capCol)=>{const ring=(z)=>{const A=[];for(let i=0;i<2*n;i++){const a=i/(2*n)*Math.PI*2;const rr=i%2?r*inner:r;A.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,z])}return A};
  const A=ring(z0),B=ring(z1);for(let i=0;i<2*n;i++){const j=(i+1)%(2*n);Q(S,A[i],A[j],B[j],B[i],col,o)}
  if(capCol!==false)for(let i=0;i<2*n;i++)T(S,[cx,cy,z1],B[i],B[(i+1)%(2*n)],capCol||col,o)};
/* pleated dome (origami magic-ball look): half ellipsoid, alternate columns pushed in, staggered rings */
O.pleatDome=(S,cx,cy,z0,r,hz,m,n,col,o={})=>{const rings=[];for(let k=0;k<=m;k++){const la=Math.PI/2*k/m;const ring=[];
    if(k===m){rings.push([[cx,cy,z0+hz]]);break}
    for(let i=0;i<2*n;i++){const lo=(i+(k%2)*1)/(2*n)*Math.PI*2;const f=(i%2)?(o.inner??.86):1;const rr=r*Math.cos(la)*(k===0?1:f);ring.push([cx+Math.cos(lo)*rr,cy+Math.sin(lo)*rr,z0+Math.sin(la)*hz])}
    rings.push(ring)}
  for(let k=0;k<rings.length-1;k++){const A=rings[k],B=rings[k+1];const N=A.length;
    if(B.length===1){for(let i=0;i<N;i++)T(S,A[i],A[(i+1)%N],B[0],col,o);continue}
    for(let i=0;i<N;i++){const i1=(i+1)%N;T(S,A[i],A[i1],B[i],col,o);T(S,A[i1],B[i1],B[i],col,o)}}};
/* hipped / pyramid roof with eaves */
O.hipRoof=(S,x0,y0,x1,y1,z0,hz,col,o={})=>{const ov=o.ov??.18;x0-=ov;y0-=ov;x1+=ov;y1+=ov;const lx=x1-x0,ly=y1-y0;
  const r=Math.min(lx,ly)/2*(o.ridgeK??1);let a,b;if(lx>=ly){a=[x0+r,(y0+y1)/2,z0+hz];b=[x1-r,(y0+y1)/2,z0+hz]}else{a=[(x0+x1)/2,y0+r,z0+hz];b=[(x0+x1)/2,y1-r,z0+hz]}
  const c00=[x0,y0,z0],c10=[x1,y0,z0],c11=[x1,y1,z0],c01=[x0,y1,z0];
  if(lx>=ly){Q(S,c00,c10,b,a,col,o);Q(S,c01,c11,b,a,col,o);T(S,c10,c11,b,col,o);T(S,c00,c01,a,col,o)}
  else{Q(S,c00,c01,b,a,col,o);Q(S,c10,c11,b,a,col,o);T(S,c01,c11,b,col,o);T(S,c00,c10,a,col,o)}
  // thin eave lip (paper thickness folded under)
  const lip=o.lip??2;Q(S,[x0,y1,z0],[x1,y1,z0],[x1,y1,z0-lip],[x0,y1,z0-lip],o.lipCol||col,o);Q(S,[x1,y0,z0],[x1,y1,z0],[x1,y1,z0-lip],[x1,y0,z0-lip],o.lipCol||col,o)};
/* gable roof folded over the long axis */
O.gable=(S,x0,y0,x1,y1,z0,hz,col,o={})=>{const ov=o.ov??.2;x0-=ov;y0-=ov;x1+=ov;y1+=ov;
  if(x1-x0>=y1-y0){const ym=(y0+y1)/2;Q(S,[x0,y0,z0],[x1,y0,z0],[x1,ym,z0+hz],[x0,ym,z0+hz],col,o);Q(S,[x0,y1,z0],[x1,y1,z0],[x1,ym,z0+hz],[x0,ym,z0+hz],col,o);
    T(S,[x0+ov,y0+ov,z0],[x0+ov,y1-ov,z0],[x0+ov,ym,z0+hz-2],o.endCol||O.PAL.paper,o);T(S,[x1-ov,y0+ov,z0],[x1-ov,y1-ov,z0],[x1-ov,ym,z0+hz-2],o.endCol||O.PAL.paper,o)}
  else{const xm=(x0+x1)/2;Q(S,[x0,y0,z0],[x0,y1,z0],[xm,y1,z0+hz],[xm,y0,z0+hz],col,o);Q(S,[x1,y0,z0],[x1,y1,z0],[xm,y1,z0+hz],[xm,y0,z0+hz],col,o);
    T(S,[x0+ov,y1-ov,z0],[x1-ov,y1-ov,z0],[xm,y1-ov,z0+hz-2],o.endCol||O.PAL.paper,o);T(S,[x0+ov,y0+ov,z0],[x1-ov,y0+ov,z0],[xm,y0+ov,z0+hz-2],o.endCol||O.PAL.paper,o)}};
/* folded window flap hinged at top on face L (y=yF, facing +y) or R (x=xF, facing +x) */
O.flap=(S,face,f,ta,tb,z0,z1,ang,col,o={})=>{const out=Math.sin(ang)*(z1-z0)/45,dz=(1-Math.cos(ang))*(z1-z0);
  if(face==='L'){Q(S,[ta,f,z1],[tb,f,z1],[tb,f+out,z0+dz],[ta,f+out,z0+dz],col,o);Q(S,[ta,f+.005,z1-1],[tb,f+.005,z1-1],[tb,f+.005,z0+1],[ta,f+.005,z0+1],o.hole||'#2c3350',{cast:false,nograin:1,norim:1})}
  else{Q(S,[f,ta,z1],[f,tb,z1],[f+out,tb,z0+dz],[f+out,ta,z0+dz],col,o);Q(S,[f+.005,ta,z1-1],[f+.005,tb,z1-1],[f+.005,tb,z0+1],[f+.005,ta,z0+1],o.hole||'#2c3350',{cast:false,nograin:1,norim:1})}};
/* fan dish: pleated bowl opening up/tilted */
O.fanDish=(S,x,y,z,r,col,o={})=>{const n=8,tilt=o.tilt||[.3,-.25];const A=[];for(let i=0;i<2*n;i++){const a=i/(2*n)*Math.PI*2;const rr=i%2?r*.8:r;const px=Math.cos(a)*rr,py=Math.sin(a)*rr;A.push([x+px,y+py,z+12+(px*tilt[0]+py*tilt[1])*26+(i%2?-2:0)])}
  for(let i=0;i<2*n;i++)T(S,[x,y,z],A[i],A[(i+1)%(2*n)],col,o);LP.frustum(S,x+tilt[0]*.25,y+tilt[1]*.25,4,.03,.02,z,z+24,O.PAL.indigo)};
/* square paper tube */
O.tube=(S,x,y,r,z0,z1,col,capCol,o={})=>LP.prism(S,LP.rect(x-r,y-r,x+r,y+r),z0,z1,col,capCol,o);
/* origami crane. k scale, heading a, base z */
O.crane=(S,x,y,z,k,a,col,o={})=>{const ca=Math.cos(a),sa=Math.sin(a);const P=(fx,fy,fz)=>[x+(fx*ca-fy*sa)*k,y+(fx*sa+fy*ca)*k,z+fz*k];
  const F=P(.22,0,8),B=P(-.22,0,8),Tp=P(0,0,15),U=P(0,0,3);
  T(S,F,Tp,B,col,o);T(S,F,U,B,LP.mixc(col,'#000000',.06),o);
  T(S,F,P(.12,0,11),P(.62,0,30),col,o);T(S,P(.62,0,30),P(.74,0,26),P(.6,0,27),col,o);
  T(S,B,P(-.12,0,11),P(-.6,0,30),col,o);
  const wy=o.wing??.62,wz=o.wz??23;T(S,Tp,P(.14,0,11),P(-.06,wy,wz),col,o);T(S,Tp,P(-.14,0,11),P(-.06,wy,wz),LP.mixc(col,'#ffffff',.08),o);
  T(S,Tp,P(.14,0,11),P(-.06,-wy,wz),col,o);T(S,Tp,P(-.14,0,11),P(-.06,-wy,wz),LP.mixc(col,'#000000',.05),o)};
/* ---------- town ---------- */
O.build=(S,cam,W,H,pal)=>{const P=pal||O.PAL;const m=tm(),N=m.N,map=m.map;const tp=(x,y)=>(x<0||y<0||x>=N||y>=N)?0:map[y*N+x];
  /* backing board */
  if(!P.groundOnly)Q(S,[0,0,-1],[N,0,-1],[N,N,-1],[0,N,-1],P.board,{nograin:1,jit:0,cast:false});
  /* ground: pre-creased paper squares (waterbomb base relief), tile-subdivided so the paper dips flat under strips and buildings */
  const SZ=P.sheetSize||8,hc=P.hc??9,hm=P.hm??3.5,ins=P.sheetIns??.03,half=SZ/2,ovl=P.overlap??0;
  const blk=(x,y)=>{const t=tp(x,y);return t===1||t===2||t===3||m.B.some(b=>x>=b.x-1&&x<b.x+b.w+1&&y>=b.y-1&&y<b.y+b.h+1)};
  const mask0=(x,y)=>(blk(x,y)||blk(x-1,y)||blk(x,y-1)||blk(x-1,y-1))?0:1;
  const mask=P.feather?((x,y)=>{if(!mask0(x,y))return 0;let s=0,c=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){s+=mask0(x+i,y+j);c++}const f=s/c;return f*f*(3-2*f)}):mask0;
  /* exact waterbomb surface: center hc, edge midpoints hm, corners 0, linear on the 8 triangles (center, mid, corner) */
  const wb=(u,v)=>{const au=Math.abs(u),av=Math.abs(v);const mx=Math.max(au,av),mn=Math.min(au,av);return hc*(1-mx)+hm*(mx-mn)};
  for(let sy=0;sy<N;sy+=SZ)for(let sx=0;sx<N;sx+=SZ){if(!O.inFrame(sx+half,sy+half,cam,W,H,500))continue;
    let f=0,wt=0,c=0;for(let y=sy;y<sy+SZ;y++)for(let x=sx;x<sx+SZ;x++){const t=tp(x,y);if(t===5)f++;if(t===3)wt++;c++}
    const r=H2(sx*3+1,sy*7+2);const col=wt>c*.4?P.water:f>c*.4?P.forest[r<.5?0:1]:P.sheet[Math.floor(r*3)];const o={gd:r<.5?0:1,jit:0,gk:P.groundGK||1,gkT:P.groundGKT};
    const top=ovl&&((sx/SZ+sy/SZ)%2===0);const lift=top?(P.lift??.7):0,ex=top?ovl:-ins;
    const V=(x,y)=>{const u=(x-sx-half)/half,v=(y-sy-half)/half;let X=x,Y=y;if(x===sx)X=sx-ex;if(x===sx+SZ)X=sx+SZ+ex;if(y===sy)Y=sy-ex;if(y===sy+SZ)Y=sy+SZ+ex;return [X,Y,wb(u,v)*mask(x,y)+lift]};
    for(let y=sy;y<sy+SZ;y++)for(let x=sx;x<sx+SZ;x++){if(!O.inFrame(x+.5,y+.5,cam,W,H,200))continue;const a=V(x,y),b=V(x+1,y),cc=V(x+1,y+1),d=V(x,y+1);
      const qu=(x+.5-sx-half),qv=(y+.5-sy-half);if(qu*qv>0){T(S,a,b,cc,col,o);T(S,a,cc,d,col,o)}else{T(S,a,b,d,col,o);T(S,b,cc,d,col,o)}}
    if(!ovl){const cor=[[sx+ins,sy+ins],[sx+SZ-ins,sy+ins],[sx+SZ-ins,sy+SZ-ins],[sx+ins,sy+SZ-ins]];
    for(let i=0;i<4;i++){const a=cor[i],d=cor[(i+1)%4];Q(S,[a[0],a[1],-1],[d[0],d[1],-1],[d[0],d[1],0],[a[0],a[1],0],LP.mixc(col,'#ffffff',.25),{nograin:1,cast:false})}}}
  /* roads: kraft strips with folded-down edges */
  const RZ=P.roadZ??3.4;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(tp(x,y)!==1||!O.inFrame(x+.5,y+.5,cam,W,H))continue;
    if(P.roadCrease){const rz=(px,py)=>RZ+P.roadCrease*Math.max(0,1-Math.abs(px)/2.6);const ro={jit:0,gd:1,layer:1,gk:P.roadGK||1};
      const vert=Math.abs(x+.5-49.5)<3&&!(Math.abs(y+.5-49.5)<3);const hor=Math.abs(y+.5-49.5)<3;
      if(vert||(!hor&&tp(x,y-1)===1&&tp(x,y+1)===1&&!(tp(x-1,y)===1&&tp(x+1,y)===1&&tp(x-2,y)===1&&tp(x+2,y)===1&&tp(x-3,y)===1))){const c0=rz(x-49.5,0),c1=rz(x+1-49.5,0);const cc=Math.abs(x-49.5)<2.7?[x,x+1]:null;
        const zA=vert?c0:RZ,zB=vert?c1:RZ;Q(S,[x,y,zA],[x+1,y,zB],[x+1,y+1,zB],[x,y+1,zA],P.road,ro)}
      else if(hor){const c0=rz(y-49.5,0),c1=rz(y+1-49.5,0);Q(S,[x,y,c0],[x+1,y,c0],[x+1,y+1,c1],[x,y+1,c1],P.road,ro)}
      else Q(S,[x,y,RZ],[x+1,y,RZ],[x+1,y+1,RZ],[x,y+1,RZ],P.road,ro)}
    else Q(S,[x,y,RZ],[x+1,y,RZ],[x+1,y+1,RZ],[x,y+1,RZ],P.road,{jit:0,gd:1,layer:1});
    const o=(i,j)=>tp(x+i,y+j)===1,e=.12;const side=(ax,ay,bx,by,nx,ny)=>Q(S,[ax,ay,RZ],[bx,by,RZ],[bx+nx*e,by+ny*e,0],[ax+nx*e,ay+ny*e,0],P.roadFold,{jit:0,layer:1});
    if(!o(0,1))side(x,y+1,x+1,y+1,0,1);if(!o(1,0))side(x+1,y,x+1,y+1,1,0);if(!o(0,-1))side(x,y,x+1,y,0,-1);if(!o(-1,0))side(x,y,x,y+1,-1,0)}
  /* plaza: radial pleated rosette */
  const PR=11.5,PZ=P.plazaZ??4.6,cx=49.5,cy=49.5,n=P.rays||20,amp=P.pleatAmp??6,r0=4.6;
  LP.frustum(S,cx,cy,64,PR+.15,PR,0,PZ,P.rim,{cap:false,jit:0,layer:2},0);
  const rr=[r0,6.2,8,9.8,PR-.5];const zAt=(r,k)=>PZ+(k%2?amp*Math.sin(Math.PI*Math.min(1,(r-r0)/(PR-.5-r0))):0);
  for(let k=0;k<2*n;k++){const a0=k/(2*n)*Math.PI*2,a1=(k+1)/(2*n)*Math.PI*2;
    for(let j=0;j<rr.length-1;j++){const p=(r,a,kk)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r,zAt(r,kk)];
      const col=(j%2)?P.plazaB:P.plaza;Q(S,p(rr[j],a0,k),p(rr[j+1],a0,k),p(rr[j+1],a1,k+1),p(rr[j],a1,k+1),col,{jit:.008,gd:2,layer:2})}
    const p=(r,a)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r,PZ];Q(S,p(PR-.5,a0),p(PR,a0),p(PR,a1),p(PR-.5,a1),P.rim,{jit:0,layer:2})}
  if(P.groundOnly){/* dais drawn with objects in B */}
  else{/* dais: two masu-box tiers */
  LP.frustum(S,cx,cy,8,4.6,4.4,PZ-1,PZ+10,P.dais,{capCol:P.dais2,jit:0},Math.PI/8);
  LP.frustum(S,cx,cy,8,3.4,3.2,PZ+10,PZ+20,P.dais,{capCol:P.dais2,jit:0},Math.PI/8);}
  if(P.groundOnly)return;
  O.crystal(S,cx,cy,PZ+20,P);
  for(const b of m.B){if(!O.inFrame(b.x+b.w/2,b.y+b.h/2,cam,W,H,420))continue;LP.seed(b.x*131+b.y*7);O.building(S,b,P)}
  for(const s of m.statics){if(!O.inFrame(s.cx,s.cy,cam,W,H,200))continue;const f=O.prop[s.kind];if(f){LP.seed(Math.floor((s.v||.5)*1e6)+s.x*31+s.y);f(S,s,P)}}
  if(O.scatter)O.scatter(S,cam,W,H,P,tp);
};
/* folded crystal lantern: tall hexagonal bipyramid with pleated facets + smaller units */
O.crystal=(S,cx,cy,z0,P)=>{const unit=(x,y,z,len,r,col,em,tw)=>{const n=6;const mid=z+len*.38,top=z+len;
    const A=[];for(let i=0;i<n;i++){const a=tw+i/n*Math.PI*2;A.push([x+Math.cos(a)*r,y+Math.sin(a)*r,mid])}
    const B=[];for(let i=0;i<n;i++){const a=tw+(i+.5)/n*Math.PI*2;B.push([x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,mid+len*.22])}
    const o={emit:em,lantern:1,jit:P.cryJit??.05,gd:2,cast:P.cryCast??true};
    if(P.flatCry){const A0=[];for(let i=0;i<n;i++){const a=tw+i/n*Math.PI*2;A0.push([x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,z])}
      for(let i=0;i<n;i++){const j=(i+1)%n;Q(S,A0[i],A0[j],A[j],A[i],col,o)}}
    for(let i=0;i<n;i++){const j=(i+1)%n;if(!P.flatCry)T(S,[x,y,z],A[i],A[j],col,o);T(S,A[i],A[j],B[i],LP.mixc(col,'#ffffff',.12),o);T(S,A[j],B[j],B[i],col,o);T(S,B[i],B[j],[x,y,top],LP.mixc(col,'#ffffff',.2),o)}};
  const zb=P.flatCry?z0:z0-6;
  if(P.flatCry){O.starTube(S,cx,cy,8,2.75,.9,z0-1,z0+4,P.collar||P.dais2,{gd:2,jit:0},P.collarTop||P.dais2)}
  unit(cx,cy,zb+(P.flatCry?4:0),240,1.25,P.cry,P.cryEmit,0);
  for(const [a,l,r,d] of [[.4,110,.6,1.6],[1.7,90,.55,1.7],[2.8,130,.7,1.5],[3.9,80,.5,1.8],[4.9,105,.6,1.6],[5.8,70,.45,1.9]])
    unit(cx+Math.cos(a)*d,cy+Math.sin(a)*d,(P.flatCry?z0+4:z0-4),l,r,a>3.3?P.cry2:P.cry,P.cryEmit2??P.cryEmit*.8,a)};
O.building=(S,b,P)=>{const x0=b.x+.1,y0=b.y+.1,x1=b.x+b.w-.1,y1=b.y+b.h-.1,H=b.H,st=b.style;const wall=P.paper,o={gd:gd()};
  const roofC=LP.mixc(b.roof||P.indigo,'#e8e2d6',.28);
  const flaps=(face,za,zb,cnt,col)=>{for(let i=0;i<cnt;i++){const t0=(i+.25)/cnt,t1=(i+.75)/cnt;
    if(face==='L')O.flap(S,'L',y1+.08,x0+(x1-x0)*t0,x0+(x1-x0)*t1,za,zb,.5,col,{gd:1});else O.flap(S,'R',x1+.08,y1-(y1-y0)*t0,y1-(y1-y0)*t1,za,zb,.5,col,{gd:1})}};
  if(st==='command'){LP.prism(S,LP.rect(x0-.08,y0-.08,x1+.08,y1+.08),0,9,P.indigo,P.indigo,{gd:1});
    O.pleatBox(S,x0,y0,x1,y1,9,H,wall,{per:1.4,dep:.08,gd:0});
    LP.prism(S,LP.rect(x0+.02,y0+.02,x1-.02,y1-.02),H-1,H,wall,wall,{gd:0});
    for(const [za,zb] of [[20,32],[42,54],[60,70]]){flaps('L',za,zb,6,P.teal);flaps('R',za,zb,5,P.teal)}
    O.hipRoof(S,x0,y0,x1,y1,H,26,roofC,{ov:.25,gd:1});
    const dx=b.x+Math.floor(b.w/2);LP.prism(S,LP.rect(dx-.55,y1,dx+1.35,y1+.75),20,23,P.verm,P.verm);Q(S,[dx-.1,y1+.09,9],[dx+.9,y1+.09,9],[dx+.9,y1+.09,19],[dx-.1,y1+.09,19],'#2c3350',{cast:false,nograin:1});
    LP.prism(S,LP.rect(dx-.5,y1+.1,dx+1.3,y1+1.0),0,4,P.paper2,P.paper2);
    O.fanDish(S,x0+1.2,y0+1.0,H+22,.85,P.paper);
    LP.frustum(S,x1-.7,y0+.6,4,.04,.03,H+16,H+70,P.indigo);T(S,[x1-.7,y0+.6,H+68],[x1-.7,y0+1.7,H+60],[x1-.7,y0+.6,H+52],P.verm,{gd:1});
  }else if(st==='research'){const cx=(x0+x1)/2,cy=(y0+y1)/2,r=(x1-x0)/2;O.starTube(S,cx,cy,6,r,.9,0,H,wall,{gd:0},wall);
    O.starCone(S,cx,cy,8,r+.2,.84,H,H+22,roofC,{gd:1});O.fanDish(S,cx,cy,H+26,.95,P.paper);
    for(let i=0;i<4;i++){const a=Math.PI*.25+i*.2;}
  }else if(st==='biodome'||st==='dome'||st==='biodome_hab'){const cx=(x0+x1)/2,cy=(y0+y1)/2,r=(x1-x0)/2;
    LP.frustum(S,cx,cy,12,r+.12,r+.12,0,8,P.indigo,{capCol:P.indigo,gd:1},0);
    O.pleatDome(S,cx,cy,8,r,H*1.02,st==='biodome_hab'?6:5,9,LP.mixc(P.glass,b.roof||'#88ccdd',.18),{gd:2,inner:.88});
    LP.prism(S,LP.rect(cx-.45,y1-.05,cx+.45,y1+.6),0,16,wall,P.verm,{gd:1});Q(S,[cx-.25,y1+.61,0],[cx+.25,y1+.61,0],[cx+.25,y1+.61,11],[cx-.25,y1+.61,11],'#2c3350',{cast:false,nograin:1});
  }else if(st==='foundry'){O.pleatBox(S,x0,y0,x1,y1,0,H,wall,{per:1.2,dep:.07});flaps('L',16,28,4,P.slate);
    const teeth=3,rc=LP.mixc('#b8664c','#e8e2d6',.15);for(let i=0;i<teeth;i++){const a=x0+(x1-x0)*i/teeth,c=x0+(x1-x0)*(i+1)/teeth;
      Q(S,[a,y0,H],[a,y1,H],[c,y1,H+16],[c,y0,H+16],rc,{gd:1});Q(S,[c,y0,H],[c,y1,H],[c,y1,H+16],[c,y0,H+16],P.paper2,{gd:0});T(S,[a,y1,H],[c,y1,H],[c,y1,H+16],wall,{});}
    for(const [tx,ty,th] of [[x1-.9,y0+.5,46],[x1-1.7,y0+.55,38]])O.tube(S,tx,ty,.24,H,H+th,P.slate,'#3a3a46',{gd:2});
  }else{O.pleatBox(S,x0,y0,x1,y1,0,H*.72,wall,{per:1.3,dep:.06});flaps('L',12,24,2,P.teal);flaps('R',12,24,2,P.teal);
    O.gable(S,x0,y0,x1,y1,H*.72,22,roofC,{gd:1})}
};
O.tree=(S,x,y,s,v,P)=>{const col=P.leaf[v<.42?0:v<.78?1:2];O.tube(S,x,y,.07*s,0,14*s,P.trunk,false);
  if(v<.78){let z=10*s,r=.62*s;for(let k=0;k<3;k++){const h=(22-k*3)*s;O.starCone(S,x,y,6,r,.72,z,z+h,k%2?LP.mixc(col,'#ffffff',.08):col,{gd:2,under:1.5},k*.3+v*2);z+=h*.52;r*=.74}}
  else{O.pleatDome(S,x,y,10*s,.55*s,34*s,3,5,col,{gd:2,inner:.8});O.pleatDome(S,x,y,10*s,.55*s,-1,1,5,col,{gd:2})}};
O.prop={
  tree:(S,s,P)=>O.tree(S,s.cx,s.cy,s.s||1,(s.v%1+H2(s.x,s.y))%1,P),
  shroom:(S,s,P)=>{const k=s.s||1;O.tube(S,s.cx,s.cy,.05*k,0,26*k,P.paper);O.starCone(S,s.cx,s.cy,6,.55*k,.8,24*k,36*k,s.alt?P.verm:P.teal,{gd:2})},
  pod:(S,s,P)=>{const k=s.s||1;O.pleatDome(S,s.cx,s.cy,4*k,.32*k,30*k,3,4,'#c58ad0',{gd:2,inner:.8})},
  mono:(S,s,P)=>{const k=s.s||1;LP.prism(S,LP.rect(s.cx-.22*k,s.cy-.22*k,s.cx+.22*k,s.cy+.22*k),0,56*k,P.indigo,false,{gd:2});T(S,[s.cx-.22*k,s.cy+.22*k,56*k],[s.cx+.22*k,s.cy+.22*k,56*k],[s.cx,s.cy,74*k],P.indigo);T(S,[s.cx+.22*k,s.cy-.22*k,56*k],[s.cx+.22*k,s.cy+.22*k,56*k],[s.cx,s.cy,74*k],P.indigo)},
  eye:(S,s,P)=>{const k=s.s||1;O.tube(S,s.cx,s.cy,.04,0,32*k,P.kraft);O.pleatDome(S,s.cx,s.cy,30*k,.2*k,14*k,2,4,P.paper,{inner:.8})},
  float:(S,s,P)=>{const k=(s.s||1)*1.1;O.crane(S,s.cx,s.cy,30,k,H2(s.x,s.y)*6.28,P.crane[Math.floor(H2(s.y,s.x)*3)],{gd:1})},
  tent:(S,s,P)=>{const k=s.s||1;O.starCone(S,s.cx,s.cy,4,.6*k,.9,0,30*k,P.mustard,{gd:2},.4)},
  lamp:(S,s,P)=>{O.tube(S,s.cx,s.cy,.04,0,52,P.indigo,P.indigo);O.starTube(S,s.cx,s.cy,6,.2,.84,50,66,P.lantern,{emit:P.lanternEmit,lantern:1,cast:false,gd:2},false);
    LP.prism(S,LP.rect(s.cx-.12,s.cy-.12,s.cx+.12,s.cy+.12),66,68,P.indigo,P.indigo)},
  stall:(S,s,P)=>{const x=s.x+.1,y=s.y+.1,ac=P.awn[Math.floor(H2(s.x,s.y)*4)];LP.prism(S,LP.rect(x,y,x+.8,y+.8),0,20,P.paper,P.paper2,{gd:0});
    LP.prism(S,LP.rect(x-.05,y-.05,x+.85,y+.85),20,22,P.kraft,P.kraft);
    const z=38,n=4;for(let i=0;i<n;i++){const a=x-.15+(1.1)*i/n,c=x-.15+1.1*(i+1)/n,mid=(a+c)/2;const zz=(t)=>t?-3:0;
      Q(S,[a,y-.15,z+6],[mid,y-.15,z+6+3],[mid,y+.95,z-6+3],[a,y+.95,z-6],ac,{gd:1});Q(S,[mid,y-.15,z+6+3],[c,y-.15,z+6],[c,y+.95,z-6],[mid,y+.95,z-6+3],LP.mixc(ac,'#ffffff',.18),{gd:1})}
    for(const [px,py] of [[x,y+.8],[x+.8,y+.8],[x+.8,y]])O.tube(S,px,py,.03,22,z-5,P.kraftD,false)},
  solar:(S,s,P)=>{const x=s.cx,y=s.cy;O.tube(S,x,y,.04,0,14,P.slate,false);const n=4;for(let i=0;i<n;i++){const a=x-.45+.9*i/n,c=x-.45+.9*(i+1)/n;const zt=(t)=>24-12*t;
      const up=i%2?2.5:0,dn=i%2?0:2.5;Q(S,[a,y-.45,24+up],[c,y-.45,24+dn],[c,y+.45,12+dn],[a,y+.45,12+up],P.solar,{gd:1})}},
  dish:(S,s,P)=>{O.tube(S,s.cx,s.cy,.06,0,52,P.paper2,false);O.fanDish(S,s.cx,s.cy,52,.62,P.paper)},
  rover:(S,s,P)=>{const x=s.cx,y=s.cy;LP.prism(S,LP.rect(x-.4,y-.26,x+.3,y+.26),6,16,P.paper,P.mustard,{gd:0});Q(S,[x+.3,y-.26,16],[x+.3,y+.26,16],[x+.45,y+.26,8],[x+.45,y-.26,8],P.mustard);
    for(const [wx,wy] of [[-.28,-.3],[.2,-.3],[-.28,.3],[.2,.3]])LP.frustum(S,x+wx,y+wy,8,.12,.12,0,9,'#3a3d52',{},0)},
  barrel:(S,s,P)=>O.starTube(S,s.cx,s.cy,5,.26,.88,0,20,P.slate,{gd:2},LP.mixc(P.slate,'#ffffff',.25)),
  crate:(S,s,P)=>{LP.prism(S,LP.rect(s.cx-.28,s.cy-.28,s.cx+.28,s.cy+.28),0,15,P.kraft,P.kraft,{gd:1});LP.prism(S,LP.rect(s.cx-.31,s.cy-.31,s.cx+.31,s.cy+.31),15,20,P.kraftD,P.kraft,{gd:0})},
  lander:(S,s,P)=>{const x=s.x+1.5,y=s.y+1.5;LP.frustum(S,x,y,8,1.4,1.4,0,4,P.slate,{capCol:LP.mixc(P.slate,'#ffffff',.2)},Math.PI/8);
    O.starTube(S,x,y,6,.6,.9,4,70,P.paper,{gd:2},false);LP.frustum(S,x,y,12,.6,.6,40,47,P.verm,{cap:false},0);
    O.starCone(S,x,y,6,.6,.9,70,124,P.verm,{gd:2});
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,dx=Math.cos(a),dy=Math.sin(a);T(S,[x+dx*.5,y+dy*.5,44],[x+dx*1.25,y+dy*1.25,4],[x+dx*.5,y+dy*.5,4],P.verm,{gd:1})}
    for(const z of [52,60]){O.flap(S,'L',y+.62,x-.15,x+.15,z,z+6,.0,'#9fdfe8',{gd:1})}},
  crystal:()=>{},portal:()=>{},warnsign:()=>{}
};
/* folded paper rocks + a few small crystal units + cranes resting on open ground */
O.scatter=(S,cam,W,H,P,tp)=>{const m=tm(),N=m.N;const used=new Set(m.statics.map(s=>s.x+','+s.y));
  const free=(x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const t=tp(x+i,y+j);if(t!==0&&t!==5)return false;if(used.has((x+i)+','+(y+j)))return false}return !m.B.some(b=>x>=b.x-1&&x<b.x+b.w+1&&y>=b.y-1&&y<b.y+b.h+1)};
  for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){if(!O.inFrame(x+.5,y+.5,cam,W,H,60))continue;const r=H2(x*31+7,y*17+3);if(r>.04||!free(x,y))continue;
    const ox=x+.3+H2(x,y*3)*.4,oy=y+.3+H2(x*5,y)*.4;LP.seed(x*977+y*131);const k=.5+H2(x*3,y)*.6;
    if(r<.012)O.crane(S,ox,oy,2,.8,H2(x,y)*6.28,P.crane[Math.floor(H2(y,x)*3)],{gd:1,wing:.5,wz:18});
    else O.starCone(S,ox,oy,3,.36*k,.75,1,12*k,'#8d7f9e',{gd:2},r*80)}};
})();
