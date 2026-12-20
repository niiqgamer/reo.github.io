/* Art Deco Gadolinium — shared isometric study helpers (canvas 2D, game projection TW64/TH32) */
(function(){
const TAU=Math.PI*2;
const D=window.DECO={};
let g,OX,OY,W,H;
D.begin=(w,h,cx,cy)=>{W=w;H=h;const cv=document.createElement('canvas');cv.width=w;cv.height=h;g=cv.getContext('2d');OX=w/2-(cx-cy)*32;OY=h/2-(cx+cy)*16;D.g=g;D.cv=cv;return cv};
const P=D.P=(x,y,z=0)=>[OX+(x-y)*32,OY+(x+y)*16-z];
D.hex=(h)=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255]};
D.mix=(a,b,t)=>{const A=D.hex(a),B=D.hex(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
D.mixh=(a,b,t)=>{const A=D.hex(a),B=D.hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
D.rgba=(h,a)=>{const c=D.hex(h);return `rgba(${c[0]},${c[1]},${c[2]},${a})`};
const path=D.path=(pts)=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath()};
D.poly=(pts,fill,stroke,lw)=>{path(pts);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||1;g.stroke()}};
D.line=(pts,stroke,lw,close)=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);if(close)g.closePath();g.strokeStyle=stroke;g.lineWidth=lw||1;g.stroke()};
/* draw in ground-plane tile coordinates at height z */
D.plane=(z,fn)=>{g.save();g.setTransform(32,16,-32,16,OX,OY-z);fn(g);g.restore()};
D.glow=(x,y,r,col,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,D.rgba(col,a));gr.addColorStop(1,D.rgba(col,0));g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
/* light: horizontal unit vector pointing TOWARD the light (from +y / -x side, like the game: left faces lit) */
D.LT=[-0.45,0.89];D.SV=[0.011,-0.02];   // shadow offset (tiles per px of height)
D.faceShade=(nx,ny)=>nx*D.LT[0]+ny*D.LT[1];
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of pts.slice().reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))}
/* cast shadow of a prism footprint (tile pts) of height z, onto ground */
D.shadow=(fp,z,col,a)=>{const pts=fp.concat(fp.map(([x,y])=>[x+D.SV[0]*z,y+D.SV[1]*z]));const h=hull(pts);D.poly(h.map(([x,y])=>P(x,y,0)),D.rgba(col,a))};
D.rectFP=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
D.roundFP=(x0,y0,x1,y1,r,n=8)=>{ // round only the front (x1,y1) corner
  const pts=[[x0,y0],[x1,y0],[x1,y1-r]];for(let i=1;i<n;i++){const a=i/n*Math.PI/2;pts.push([x1-r+Math.cos(a)*r,y1-r+Math.sin(a)*r])}pts.push([x1-r,y1],[x0,y1]);return pts};
D.ngonFP=(cx,cy,r,n,rot=Math.PI/n)=>{const p=[];for(let i=0;i<n;i++){const a=rot+i/n*TAU;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return p};
/* extrude a convex footprint (CCW in tile space as listed above: clockwise on screen is fine) */
D.extrude=(fp,z0,z1,col,o={})=>{
  const n=fp.length,faces=[];
  for(let i=0;i<n;i++){const a=fp[i],b=fp[(i+1)%n];let nx=b[1]-a[1],ny=-(b[0]-a[0]);const L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;
    // outward normal check against centroid
    const cx=fp.reduce((s,p)=>s+p[0],0)/n,cy=fp.reduce((s,p)=>s+p[1],0)/n;const mx=(a[0]+b[0])/2-cx,my=(a[1]+b[1])/2-cy;if(mx*nx+my*ny<0){nx=-nx;ny=-ny}
    if(nx+ny>0.0001)faces.push({a,b,nx,ny,i})}
  for(const f of faces){const s=D.faceShade(f.nx,f.ny);const k=o.flat?0:(s>0?s*(o.lit??.10):s*(o.dark??.42));
    const c=k>=0?D.mix(col,o.hi||'#ffffff',k):D.mix(col,o.lo||'#000000',-k);
    D.poly([P(f.a[0],f.a[1],z0),P(f.b[0],f.b[1],z0),P(f.b[0],f.b[1],z1),P(f.a[0],f.a[1],z1)],c);
    if(o.faceFn)o.faceFn(f,z0,z1,s)}
  if(o.top!==false)D.poly(fp.map(([x,y])=>P(x,y,z1)),o.top||D.mix(col,o.hi||'#ffffff',o.topK??.16));
  if(o.edge){ // edge highlight on top rim of visible faces + silhouette
    for(const f of faces)D.line([P(f.a[0],f.a[1],z1),P(f.b[0],f.b[1],z1)],o.edge,o.edgeW||1.4)}
  return faces};
/* face-local point: t along edge a→b, z height, d = outward offset in tiles */
D.F=(f,t,z,d=0)=>P(f.a[0]+(f.b[0]-f.a[0])*t+f.nx*d,f.a[1]+(f.b[1]-f.a[1])*t+f.ny*d,z);
D.faceLen=f=>Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]);
/* semicircular fan on a face, centred at t,zc, radius rpx (screen-ish px), n rays */
D.fan=(f,t,zc,r,n,colA,colB,line)=>{const len=D.faceLen(f)*35.78;const pts=[];for(let i=0;i<=n;i++){const a=Math.PI*i/n;pts.push([t+Math.cos(a)*r/len,zc+Math.sin(a)*r])}
  for(let i=0;i<n;i++){D.poly([D.F(f,t,zc),D.F(f,pts[i][0],pts[i][1]),D.F(f,pts[i+1][0],pts[i+1][1])],i%2?colA:colB)}
  if(line)D.line(pts.map(p=>D.F(f,p[0],p[1])),line,1.2)};
D.TAU=TAU;
})();
