/* Paper renderer: LP's z-buffer rasteriser + paper shading.
   Adds: surface-anchored fibre/tooth noise, fold-line ridge/valley marks, raw-edge rims at occlusion edges,
   screen-space contact occlusion, soft PCF shadows, backlit (lantern) translucency. */
(function(){
const SXY=LP.SXY,SZ=LP.SZ,{norm,cross,dot,sub,toM}=LP;
const H3=(x,y,z)=>{let h=(x*374761393+y*668265263+z*1440662683)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296};
const vn3=(x,y,z)=>{const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),fx=x-xi,fy=y-yi,fz=z-zi;const s=t=>t*t*(3-2*t);const u=s(fx),v=s(fy),w=s(fz);
  const L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(H3(xi,yi,zi),H3(xi+1,yi,zi),u),L(H3(xi,yi+1,zi),H3(xi+1,yi+1,zi),u),v),L(L(H3(xi,yi,zi+1),H3(xi+1,yi,zi+1),u),L(H3(xi,yi+1,zi+1),H3(xi+1,yi+1,zi+1),u),v),w)};
LP.vn3=vn3;LP.H3=H3;
LP.renderPaper=(S,opt)=>{
  const W=opt.W,H=opt.H,SS=opt.SS||2,w=W*SS,h=H*SS;const OX=W/2-(opt.cx-opt.cy)*32,OY=H/2-(opt.cy+opt.cx)*16;LP.OX=OX;LP.OY=OY;
  const L=norm(opt.light);const V=norm([SXY,SXY,32*SZ]);const tris=S.tris,nT=tris.length;
  const sc=new Float32Array(nT*9),nrm=new Float32Array(nT*3),base=new Float32Array(nT*3),emit=new Float32Array(nT),gdir=new Uint8Array(nT);
  for(let t=0;t<nT;t++){const T=tris[t];const A=toM(T.a),B=toM(T.b),C=toM(T.c);let N=norm(cross(sub(B,A),sub(C,A)));if(dot(N,V)<0)N=[-N[0],-N[1],-N[2]];nrm.set(N,t*3);
    const j=T.o.jit??opt.jit??.03;const r=(LP.rnd()-.5)*2*j;base.set([T.col[0]*(1+r),T.col[1]*(1+r),T.col[2]*(1+r)],t*3);emit[t]=T.o.emit||0;gdir[t]=T.o.gd??0;
    const P=[T.a,T.b,T.c];for(let k=0;k<3;k++){const p=P[k];sc[t*9+k*3]=(OX+(p[0]-p[1])*32)*SS;sc[t*9+k*3+1]=(OY+(p[0]+p[1])*16-p[2])*SS;sc[t*9+k*3+2]=p[0]+p[1]+p[2]/32}}
  const zb=new Float32Array(w*h).fill(-1e9),id=new Int32Array(w*h).fill(-1);
  for(let t=0;t<nT;t++){const o=t*9;const x0=sc[o],y0=sc[o+1],d0=sc[o+2],x1=sc[o+3],y1=sc[o+4],d1=sc[o+5],x2=sc[o+6],y2=sc[o+7],d2=sc[o+8];
    const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(area)<1e-6)continue;
    const mnx=Math.max(0,Math.floor(Math.min(x0,x1,x2))),mxx=Math.min(w-1,Math.ceil(Math.max(x0,x1,x2))),mny=Math.max(0,Math.floor(Math.min(y0,y1,y2))),mxy=Math.min(h-1,Math.ceil(Math.max(y0,y1,y2)));
    if(mnx>mxx||mny>mxy)continue;const ia=1/area;
    for(let y=mny;y<=mxy;y++){const py=y+.5;for(let x=mnx;x<=mxx;x++){const px=x+.5;
      const w0=((x1-px)*(y2-py)-(x2-px)*(y1-py))*ia,w1=((x2-px)*(y0-py)-(x0-px)*(y2-py))*ia,w2=1-w0-w1;
      if(w0<-1e-7||w1<-1e-7||w2<-1e-7)continue;const d=w0*d0+w1*d1+w2*d2,i=y*w+x;if(d>zb[i]){zb[i]=d;id[i]=t}}}}
  /* shadow map */
  const lu=norm(cross([0,0,1],L)),lv=cross(L,lu);const SMR=opt.smr||4096;let mu=1e9,Mu=-1e9,mv=1e9,Mv=-1e9;
  for(let t=0;t<nT;t++){if(tris[t].o.cast===false)continue;for(const p of [tris[t].a,tris[t].b,tris[t].c]){const m=toM(p);const a=dot(m,lu),b=dot(m,lv);if(a<mu)mu=a;if(a>Mu)Mu=a;if(b<mv)mv=b;if(b>Mv)Mv=b}}
  const ks=(SMR-2)/Math.max(Mu-mu,Mv-mv);const sm=new Float32Array(SMR*SMR).fill(-1e9);
  for(let t=0;t<nT;t++){if(tris[t].o.cast===false)continue;const Q=[tris[t].a,tris[t].b,tris[t].c].map(p=>{const m=toM(p);return [(dot(m,lu)-mu)*ks+1,(dot(m,lv)-mv)*ks+1,dot(m,L)]});
    const [x0,y0,d0]=Q[0],[x1,y1,d1]=Q[1],[x2,y2,d2]=Q[2];const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(area)<1e-9)continue;const ia=1/area;
    const mnx=Math.max(0,Math.floor(Math.min(x0,x1,x2))),mxx=Math.min(SMR-1,Math.ceil(Math.max(x0,x1,x2))),mny=Math.max(0,Math.floor(Math.min(y0,y1,y2))),mxy=Math.min(SMR-1,Math.ceil(Math.max(y0,y1,y2)));
    for(let y=mny;y<=mxy;y++){const py=y+.5;for(let x=mnx;x<=mxx;x++){const px=x+.5;const w0=((x1-px)*(y2-py)-(x2-px)*(y1-py))*ia,w1=((x2-px)*(y0-py)-(x0-px)*(y2-py))*ia,w2=1-w0-w1;
      if(w0<-.02||w1<-.02||w2<-.02)continue;const d=w0*d0+w1*d1+w2*d2,i=y*SMR+x;if(d>sm[i])sm[i]=d}}}
  const soft=opt.soft??1.6,PK=opt.pcf??2;
  const shadowAt=(m,N)=>{const q=[m[0]+N[0]*2.5,m[1]+N[1]*2.5,m[2]+N[2]*2.5];const fx=(dot(q,lu)-mu)*ks+1,fy=(dot(q,lv)-mv)*ks+1,d=dot(q,L);let lit=0,c=0;
    for(let oy=-PK;oy<=PK;oy++)for(let ox=-PK;ox<=PK;ox++){const X=Math.floor(fx+ox*soft),Y=Math.floor(fy+oy*soft);c++;if(X<0||Y<0||X>=SMR||Y>=SMR){lit++;continue}if(d+2.2>=sm[Y*SMR+X])lit++}
    return lit/c};
  /* screen -> world metric */
  const Mof=(sx,sy,d)=>{const ww=sx/32,u=(sy+32*d)/48,z=32*(d-u);return [(u+ww)/2*SXY,(u-ww)/2*SXY,z*SZ]};
  const dMdd=[SXY/3,SXY/3,32/3*SZ];
  /* contact occlusion (plane-predicted SSAO) */
  const ao=new Float32Array(w*h);const aoR=(opt.aoR||9)*SS,aoK=opt.aoK??.55;const dirs=[];for(let k=0;k<10;k++){const a=k/10*Math.PI*2+.3;for(const f of [.35,.7,1])dirs.push([Math.cos(a)*aoR*f,Math.sin(a)*aoR*f*.8,f])}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,t=id[i];if(t<0)continue;const d=zb[i];const N=nrm.subarray(t*3,t*3+3);const den=dot(N,dMdd);if(Math.abs(den)<1e-4)continue;
    const sx=(x+.5)/SS-OX,sy=(y+.5)/SS-OY;const Mi=Mof(sx,sy,d);let occ=0,cnt=0;
    for(const [dx,dy,f] of dirs){const X=Math.round(x+dx),Y=Math.round(y+dy);if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(id[j]<0)continue;
      const Mj=Mof((X+.5)/SS-OX,(Y+.5)/SS-OY,d);const dp=d-dot(N,sub(Mj,Mi))/den;const dd=zb[j]-dp;cnt++;
      if(dd>.02&&dd<1.6)occ+=Math.min(1,dd/.25)*(1-f*.4)}
    ao[i]=cnt?occ/cnt:0}
  /* shading */
  const sun=opt.sun,amb=opt.amb,gnd=opt.gnd,bg=opt.bg||[0,0,0];const G=opt.grain||{};
  const pts=(opt.points||[]).map(q=>({M:toM(q.p),col:q.col,k:q.k,r2:q.r*q.r,r2max:(q.rmax||q.r*4)**2,wrap:q.wrap??1}));
  const out=new Float32Array(w*h*3);const lamb=new Float32Array(nT);for(let t=0;t<nT;t++)lamb[t]=Math.max(0,dot(nrm.subarray(t*3,t*3+3),L));
  const gA=G.cloud??.06,gF=G.fibre??.05,gT=G.tooth??.05,gR=G.rough??.22;
  const grainAt=(M,gd,N)=>{ // returns [tone, tooth]
    const X=M[0],Y=M[1],Z=M[2];
    const cloud=vn3(X/16,Y/16,Z/16)*.6+vn3(X/5,Y/5,Z/5)*.4;
    let a,b,c;if(gd===1){a=X*.9;b=Y*.05;c=Z*.9}else if(gd===2){a=X*.07;b=Y*.07;c=Z*.9}else{a=X*.05;b=Y*.9;c=Z*.9}
    const fib=vn3(a,b,c);const fib2=vn3(a*1.7+31,b*1.7+7,c*1.7+3);
    const fibre=Math.max(0,fib-.6)*2.8+Math.max(0,fib2-.68)*2.4-(Math.max(0,.3-fib)*.9); // sparse long bright fibres
    const tooth=H3(Math.floor(X*1.6),Math.floor(Y*1.6),Math.floor(Z*1.6))*.55+vn3(X*.8,Y*.8,Z*.8)*.45;
    return [ (cloud-.5)*gA*2+fibre*gF , tooth ]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,t=id[i];if(t<0){out[i*3]=bg[0];out[i*3+1]=bg[1];out[i*3+2]=bg[2];continue}
    const d=zb[i],sx=(x+.5)/SS-OX,sy=(y+.5)/SS-OY;const M=Mof(sx,sy,d);
    const N=nrm.subarray(t*3,t*3+3);const o=tris[t].o;let s=1;if(lamb[t]>0&&o.recv!==false)s=shadowAt(M,N);
    const hemi=.5+.5*N[2];const e=emit[t];const bs=base.subarray(t*3,t*3+3);
    let [gt,tooth]=o.nograin?[0,.5]:grainAt(M,gdir[t],N);if(o.gk){gt*=o.gk;tooth=.5+(tooth-.5)*(o.gkT??o.gk)}
    const rough=1+(tooth-.5)*gR*(.4+1.2*(1-Math.abs(lamb[t]-.5)*2));const ambR=1+(tooth-.5)*gR*.35; // tooth reads most at grazing/mid light
    const occ=1-ao[i]*aoK;
    let pr=0,pg=0,pb=0;if(pts.length){const MX=M[0],MY=M[1],MZ=M[2];for(const q of pts){const dx=q.M[0]-MX,dy=q.M[1]-MY,dz=q.M[2]-MZ;const d2=(dx*dx+dy*dy)/2048;if(d2>q.r2max)continue;const dl=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
      const lam=Math.max(0,(N[0]*dx+N[1]*dy+N[2]*dz)/dl)*q.wrap+(1-q.wrap);const f=q.k*lam/(1+d2/q.r2);pr+=q.col[0]*f;pg+=q.col[1]*f;pb+=q.col[2]*f}}
    const PL=[pr,pg,pb];
    // lantern paper: emission shows the formation (cloudy fibre) strongly
    const em=o.lantern?e*(.74+.3*Math.max(0,dot(N,V))+gt*2.2+(tooth-.5)*.05):e;const gm=o.lantern?gt*.4:gt;
    for(let k=0;k<3;k++){const lk=(amb[k]*hemi+gnd[k]*(1-hemi))*occ*ambR+sun[k]*lamb[t]*s*rough+PL[k]*occ;out[i*3+k]=bs[k]*(1+gm)*(lk*(1-e)+em)}}
  /* fold lines and raw edges */
  const FL=opt.folds||{};const mtn=FL.mtn??1.10,val=FL.val??.80,rim=FL.rim??1.18,back=FL.back??.78;
  const mark=new Float32Array(w*h).fill(1);
  const edge=(i,j)=>{const ti=id[i],tj=id[j];if(ti===tj||ti<0||tj<0)return;const Ni=nrm.subarray(ti*3,ti*3+3),Nj=nrm.subarray(tj*3,tj*3+3);
    const dd=zb[i]-zb[j];
    if(Math.abs(dd)>.12){ // occlusion: front gets a raw-edge rim, back gets a dark sliver
      const f=dd>0?i:j,b=dd>0?j:i;if(!tris[id[f]].o.norim){mark[f]=Math.max(mark[f],rim)}mark[b]=Math.min(mark[b],back);return}
    const c=dot(Ni,Nj);if(c>.9985)return;
    const xi=i%w,yi=(i/w)|0,xj=j%w,yj=(j/w)|0;const Mi=Mof((xi+.5)/SS-OX,(yi+.5)/SS-OY,zb[i]),Mj=Mof((xj+.5)/SS-OX,(yj+.5)/SS-OY,zb[j]);
    const convex=dot(Ni,sub(Mj,Mi))<0;const k=Math.min(1,(1-c)*(FL.gain??30));
    if(tris[ti].o.lantern||tris[tj].o.lantern){const rk=FL.rib??.8;mark[i]=Math.min(mark[i],rk);mark[j]=Math.min(mark[j],1-(1-rk)*.5);return}
    if(convex){mark[i]=Math.max(mark[i],1+(mtn-1)*k);mark[j]=Math.max(mark[j],1+(mtn-1)*k*.5)}else{mark[i]=Math.min(mark[i],1-(1-val)*k);mark[j]=Math.min(mark[j],1-(1-val)*k)}};
  for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const i=y*w+x;edge(i,i+1);edge(i,i+w)}
  for(let i=0;i<w*h;i++){const m=mark[i];if(m===1)continue;if(m>1){for(let k=0;k<3;k++){const v=out[i*3+k];out[i*3+k]=v+(Math.max(v,.92)-v)*(m-1)*3.2}}else for(let k=0;k<3;k++)out[i*3+k]*=m}
  LP.buf={out,w,h,SS,zb,id,OX,OY,ao};
  if(opt.post)opt.post(LP.buf);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');const img=g.createImageData(W,H);const D=img.data;const gr=opt.grade||(c=>c);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,gg=0,b=0;for(let j=0;j<SS;j++)for(let k=0;k<SS;k++){const i=((y*SS+j)*w+x*SS+k)*3;r+=out[i];gg+=out[i+1];b+=out[i+2]}
    const n=SS*SS;const c=gr([r/n,gg/n,b/n],x,y);const o=(y*W+x)*4;D[o]=Math.max(0,Math.min(255,Math.round(c[0]*255)));D[o+1]=Math.max(0,Math.min(255,Math.round(c[1]*255)));D[o+2]=Math.max(0,Math.min(255,Math.round(c[2]*255)));D[o+3]=255}
  g.putImageData(img,0,0);LP.cv=cv;LP.g=g;return cv};
})();
