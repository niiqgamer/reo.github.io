/* Low-poly Gadolinium — tiny flat-shaded triangle renderer in the game's isometric projection.
   World: x,y in tiles, z in game px. Screen: P(x,y,z)=[OX+(x-y)*32, OY+(x+y)*16-z].
   Metric space for normals/light: X=x*45.25, Y=y*45.25, Z=z/0.866 (2:1 dimetric, 30deg elevation).
   Z-buffer raster at SS supersampling, deferred flat shading, shadow map from a directional light. */
(function(){
const LP=window.LP={};
const SXY=45.25,SZ=1/0.866;LP.SXY=SXY;LP.SZ=SZ;
const hex=h=>{const n=parseInt(h.slice(1),16);return [(n>>16)/255,(n>>8&255)/255,(n&255)/255]};LP.hex=hex;
LP.mixc=(a,b,t)=>{a=typeof a==='string'?hex(a):a;b=typeof b==='string'?hex(b):b;return a.map((v,i)=>v+(b[i]-v)*t)};
let RS=1;LP.seed=s=>{RS=s>>>0||1};
const rnd=LP.rnd=()=>{RS^=RS<<13;RS>>>=0;RS^=RS>>17;RS^=RS<<5;RS>>>=0;return RS/4294967296};
LP.scene=()=>({tris:[]});
const toM=p=>[p[0]*SXY,p[1]*SXY,p[2]*SZ];const fromM=m=>[m[0]/SXY,m[1]/SXY,m[2]/SZ];LP.toM=toM;LP.fromM=fromM;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]};
LP.norm=norm;LP.cross=cross;LP.dot=dot;LP.sub=sub;
/* o: {emit:0..1, jit:facet colour jitter, cast:false to not cast shadow, recv:false, tag} */
LP.tri=(S,a,b,c,col,o={})=>{col=typeof col==='string'?hex(col):col;S.tris.push({a,b,c,col,o})};
LP.quad=(S,a,b,c,d,col,o)=>{LP.tri(S,a,b,c,col,o);LP.tri(S,a,c,d,col,o)};
/* vertical prism over a footprint; colTop optional (false = no cap) */
LP.prism=(S,fp,z0,z1,col,colTop,o={})=>{const n=fp.length;
  for(let i=0;i<n;i++){const a=fp[i],b=fp[(i+1)%n];LP.quad(S,[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1],col,o)}
  if(colTop!==false){const cx=fp.reduce((s,p)=>s+p[0],0)/n,cy=fp.reduce((s,p)=>s+p[1],0)/n;
    for(let i=0;i<n;i++){const a=fp[i],b=fp[(i+1)%n];LP.tri(S,[cx,cy,z1],[a[0],a[1],z1],[b[0],b[1],z1],colTop||col,o.topO||o)}}};
LP.rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
LP.ngon=(cx,cy,r,n,rot=Math.PI/n)=>{const p=[];for(let i=0;i<n;i++){const a=rot+i/n*Math.PI*2;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return p};
LP.chamfer=(x0,y0,x1,y1,c)=>[[x0+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[x0+c,y1],[x0,y1-c],[x0,y0+c]];
/* frustum / cone between rings (radius in tiles) */
LP.frustum=(S,cx,cy,n,r0,r1,z0,z1,col,o={},rot)=>{rot=rot??Math.PI/n;
  const A=LP.ngon(cx,cy,r0,n,rot),B=LP.ngon(cx,cy,Math.max(r1,1e-4),n,rot);
  for(let i=0;i<n;i++){const j=(i+1)%n;if(r1<=1e-4)LP.tri(S,[A[i][0],A[i][1],z0],[A[j][0],A[j][1],z0],[cx,cy,z1],col,o);
    else LP.quad(S,[A[i][0],A[i][1],z0],[A[j][0],A[j][1],z0],[B[j][0],B[j][1],z1],[B[i][0],B[i][1],z1],col,o)}
  if(r1>1e-4&&o.cap!==false)for(let i=0;i<n;i++){const j=(i+1)%n;LP.tri(S,[cx,cy,z1],[B[i][0],B[i][1],z1],[B[j][0],B[j][1],z1],o.capCol||col,o)}};
/* low-poly ellipsoid by staggered latitude rings (geodesic look). c=[x,y,z]; rx tiles, rz px; lat rings m, segments n; jitter */
LP.blob=(S,c,rx,ry,rz,m,n,col,o={})=>{const rings=[];const jit=o.jit3??0,half=o.half;
  const k0=half?Math.floor(m/2):0;
  for(let k=k0;k<=m;k++){const la=-Math.PI/2+Math.PI*k/m;const ring=[];
    const cnt=(k===0||k===m)?1:n;
    for(let i=0;i<cnt;i++){const lo=(i+(k%2)*.5)/n*Math.PI*2+(o.rot||0);let f=1+(cnt>1&&!(half&&k===k0)?(rnd()-.5)*jit:0);
      ring.push([c[0]+Math.cos(la)*Math.cos(lo)*rx*f,c[1]+Math.cos(la)*Math.sin(lo)*ry*f,c[2]+Math.sin(la)*rz*(cnt>1?f:1)])}
    rings.push(ring)}
  for(let k=0;k<rings.length-1;k++){const A=rings[k],B=rings[k+1];
    if(A.length===1){for(let i=0;i<n;i++)LP.tri(S,A[0],B[(i+1)%n],B[i],col,o);continue}
    if(B.length===1){for(let i=0;i<n;i++)LP.tri(S,A[i],A[(i+1)%n],B[0],col,o);continue}
    const odd=(k+k0)%2;
    for(let i=0;i<n;i++){const i1=(i+1)%n;
      if(!odd){LP.tri(S,A[i],A[i1],B[i],col,o);LP.tri(S,A[i1],B[i1],B[i],col,o)}
      else{LP.tri(S,A[i],A[i1],B[i1],col,o);LP.tri(S,A[i],B[i1],B[i],col,o)}}}
  if(half&&o.base!==false){const A=rings[0];for(let i=0;i<n;i++)LP.tri(S,[c[0],c[1],c[2]],A[(i+1)%n],A[i],col,o)}};
/* crystal shard: hexagonal prism with pyramid tip, along a metric-space axis. base=[x,y,z] world, dir=metric unit vector */
LP.shard=(S,base,dir,len,r,n,col,o={})=>{const B=toM(base);dir=norm(dir);
  const up=Math.abs(dir[2])<.9?[0,0,1]:[1,0,0];const u=norm(cross(dir,up)),v=cross(dir,u);
  const rM=r*SXY,body=len*(o.body??.72),tip=len;const ringAt=(t,rr,tw)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+tw;p.push(fromM([B[0]+dir[0]*t+(u[0]*Math.cos(a)+v[0]*Math.sin(a))*rr,B[1]+dir[1]*t+(u[1]*Math.cos(a)+v[1]*Math.sin(a))*rr,B[2]+dir[2]*t+(u[2]*Math.cos(a)+v[2]*Math.sin(a))*rr]))}return p};
  const R0=ringAt(-rM*(o.sink??.6),rM*.85,0),R1=ringAt(body,rM,0),T=fromM([B[0]+dir[0]*tip,B[1]+dir[1]*tip,B[2]+dir[2]*tip]);
  for(let i=0;i<n;i++){const j=(i+1)%n;LP.quad(S,R0[i],R0[j],R1[j],R1[i],col,o);LP.tri(S,R1[i],R1[j],T,o.tipCol||col,o)}};
/* ---------------- renderer ---------------- */
LP.render=(S,opt)=>{
  const W=opt.W,H=opt.H,SS=opt.SS||2,w=W*SS,h=H*SS;const OX=W/2-(opt.cx-opt.cy)*32,OY=H/2-(opt.cx+opt.cy)*16;
  LP.OX=OX;LP.OY=OY;
  const L=norm(opt.light);const V=norm([SXY,SXY,32*SZ]);
  const tris=S.tris,nT=tris.length;
  // per triangle prep
  const sc=new Float32Array(nT*9),nrm=new Float32Array(nT*3),base=new Float32Array(nT*3),emit=new Float32Array(nT);
  for(let t=0;t<nT;t++){const T=tris[t];const A=toM(T.a),B=toM(T.b),C=toM(T.c);let N=norm(cross(sub(B,A),sub(C,A)));
    if(dot(N,V)<0)N=[-N[0],-N[1],-N[2]];nrm.set(N,t*3);
    const j=T.o.jit??opt.jit??.05;const r=(rnd()-.5)*2*j;base.set([T.col[0]*(1+r),T.col[1]*(1+r),T.col[2]*(1+r)],t*3);emit[t]=T.o.emit||0;
    const P=[T.a,T.b,T.c];for(let k=0;k<3;k++){const p=P[k];sc[t*9+k*3]=(OX+(p[0]-p[1])*32)*SS;sc[t*9+k*3+1]=(OY+(p[0]+p[1])*16-p[2])*SS;sc[t*9+k*3+2]=p[0]+p[1]+p[2]/32}}
  const zb=new Float32Array(w*h).fill(-1e9),id=new Int32Array(w*h).fill(-1);
  for(let t=0;t<nT;t++){const o=t*9;const x0=sc[o],y0=sc[o+1],d0=sc[o+2],x1=sc[o+3],y1=sc[o+4],d1=sc[o+5],x2=sc[o+6],y2=sc[o+7],d2=sc[o+8];
    const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(area)<1e-6)continue;
    let mnx=Math.max(0,Math.floor(Math.min(x0,x1,x2))),mxx=Math.min(w-1,Math.ceil(Math.max(x0,x1,x2))),mny=Math.max(0,Math.floor(Math.min(y0,y1,y2))),mxy=Math.min(h-1,Math.ceil(Math.max(y0,y1,y2)));
    if(mnx>mxx||mny>mxy)continue;const ia=1/area;
    for(let y=mny;y<=mxy;y++){const py=y+.5;for(let x=mnx;x<=mxx;x++){const px=x+.5;
      const w0=((x1-px)*(y2-py)-(x2-px)*(y1-py))*ia,w1=((x2-px)*(y0-py)-(x0-px)*(y2-py))*ia,w2=1-w0-w1;
      if(w0<-1e-7||w1<-1e-7||w2<-1e-7)continue;const d=w0*d0+w1*d1+w2*d2,i=y*w+x;if(d>zb[i]){zb[i]=d;id[i]=t}}}}
  // shadow map
  const up=[0,0,1];const lu=norm(cross(up,L)),lv=cross(L,lu);const SMR=opt.smr||4096;
  let mu=1e9,Mu=-1e9,mv=1e9,Mv=-1e9;
  for(let t=0;t<nT;t++){if(tris[t].o.cast===false)continue;for(const p of [tris[t].a,tris[t].b,tris[t].c]){const m=toM(p);const a=dot(m,lu),b=dot(m,lv);if(a<mu)mu=a;if(a>Mu)Mu=a;if(b<mv)mv=b;if(b>Mv)Mv=b}}
  const ks=(SMR-2)/Math.max(Mu-mu,Mv-mv);const sm=new Float32Array(SMR*SMR).fill(-1e9);
  for(let t=0;t<nT;t++){if(tris[t].o.cast===false)continue;const Q=[tris[t].a,tris[t].b,tris[t].c].map(p=>{const m=toM(p);return [(dot(m,lu)-mu)*ks+1,(dot(m,lv)-mv)*ks+1,dot(m,L)]});
    const [x0,y0,d0]=Q[0],[x1,y1,d1]=Q[1],[x2,y2,d2]=Q[2];const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(area)<1e-9)continue;const ia=1/area;
    const mnx=Math.max(0,Math.floor(Math.min(x0,x1,x2))),mxx=Math.min(SMR-1,Math.ceil(Math.max(x0,x1,x2))),mny=Math.max(0,Math.floor(Math.min(y0,y1,y2))),mxy=Math.min(SMR-1,Math.ceil(Math.max(y0,y1,y2)));
    for(let y=mny;y<=mxy;y++){const py=y+.5;for(let x=mnx;x<=mxx;x++){const px=x+.5;const w0=((x1-px)*(y2-py)-(x2-px)*(y1-py))*ia,w1=((x2-px)*(y0-py)-(x0-px)*(y2-py))*ia,w2=1-w0-w1;
      if(w0<-.02||w1<-.02||w2<-.02)continue;const d=w0*d0+w1*d1+w2*d2,i=y*SMR+x;if(d>sm[i])sm[i]=d}}}
  const shadowAt=(m,N)=>{const q=[m[0]+N[0]*2.5,m[1]+N[1]*2.5,m[2]+N[2]*2.5];const fx=(dot(q,lu)-mu)*ks+1,fy=(dot(q,lv)-mv)*ks+1,d=dot(q,L);let lit=0,c=0;
    for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const X=Math.floor(fx+ox*.7),Y=Math.floor(fy+oy*.7);c++;if(X<0||Y<0||X>=SMR||Y>=SMR){lit++;continue}if(d+2.2>=sm[Y*SMR+X])lit++}
    return lit/c};
  // shade
  const sun=opt.sun||[1,.95,.85],amb=opt.amb||[.35,.36,.48],gnd=opt.gnd||[.25,.2,.25],bg=opt.bg||[0,0,0];
  const pts=(opt.points||[]).map(q=>({M:toM(q.p),col:q.col,k:q.k,r2:q.r*q.r,r2max:(q.rmax||q.r*4)**2,wrap:q.wrap??1}));
  const out=new Float32Array(w*h*3);const lamb=new Float32Array(nT);for(let t=0;t<nT;t++)lamb[t]=Math.max(0,dot(nrm.subarray(t*3,t*3+3),L));
  const shadowBuf=opt.keepShadow?new Float32Array(w*h):null;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,t=id[i];if(t<0){out[i*3]=bg[0];out[i*3+1]=bg[1];out[i*3+2]=bg[2];continue}
    const d=zb[i],sx=(x+.5)/SS-OX,sy=(y+.5)/SS-OY;const ww=sx/32,u=(sy+32*d)/48,z=32*(d-u),wx=(u+ww)/2,wy=(u-ww)/2;
    const N=nrm.subarray(t*3,t*3+3);let s=1;if(lamb[t]>0&&tris[t].o.recv!==false)s=shadowAt([wx*SXY,wy*SXY,z*SZ],N);if(shadowBuf)shadowBuf[i]=s;
    const hemi=.5+.5*N[2];const e=emit[t];const bs=base.subarray(t*3,t*3+3);
    let pr=0,pg=0,pb=0;if(pts.length){const MX=wx*SXY,MY=wy*SXY,MZ=z*SZ;for(const q of pts){const dx=q.M[0]-MX,dy=q.M[1]-MY,dz=q.M[2]-MZ;const d2=(dx*dx+dy*dy)/2048;if(d2>q.r2max)continue;const dl=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
      const lam=Math.max(0,(N[0]*dx+N[1]*dy+N[2]*dz)/dl)*q.wrap+(1-q.wrap);const f=q.k*lam/(1+d2/q.r2);pr+=q.col[0]*f;pg+=q.col[1]*f;pb+=q.col[2]*f}}
    const PL=[pr,pg,pb];
    for(let k=0;k<3;k++){const lightK=amb[k]*hemi+gnd[k]*(1-hemi)+sun[k]*lamb[t]*s+PL[k];out[i*3+k]=bs[k]*(lightK*(1-e)+e)}}
  LP.buf={out,w,h,SS,zb,id,shadowBuf,OX,OY};
  if(opt.post)opt.post(LP.buf);
  // tone/grade + downsample
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');const img=g.createImageData(W,H);const D=img.data;const gr=opt.grade||(c=>c);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,gg=0,b=0;for(let j=0;j<SS;j++)for(let k=0;k<SS;k++){const i=((y*SS+j)*w+x*SS+k)*3;r+=out[i];gg+=out[i+1];b+=out[i+2]}
    const n=SS*SS;const c=gr([r/n,gg/n,b/n],x,y);const o=(y*W+x)*4;D[o]=Math.max(0,Math.min(255,Math.round(Math.pow(Math.max(0,c[0]),1/1.0)*255)));D[o+1]=Math.max(0,Math.min(255,Math.round(c[1]*255)));D[o+2]=Math.max(0,Math.min(255,Math.round(c[2]*255)));D[o+3]=255}
  g.putImageData(img,0,0);LP.cv=cv;LP.g=g;return cv};
LP.P=(x,y,z=0)=>[LP.OX+(x-y)*32,LP.OY+(x+y)*16-z];
})();
