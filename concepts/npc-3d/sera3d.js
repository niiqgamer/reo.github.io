/* sera3d.js: Archetype Helper Sera as a code-built low-poly 3D character. WebGL2, no libraries, no image files.
   Units: 1 = 100 px of the reference picture. She is about 5.7 tall, faces +z, y is up, her right hand is on -x.
   SERA3D(canvas) returns the character: step(dt) moves her, draw() paints one frame. */
"use strict";
const SERA3D = (() => {
/* ---------- small vector helpers ---------- */
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]), norm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]}, mix=(a,b,t)=>a+(b-a)*t, mixV=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, D=Math.PI/180;
/* a rotation is three column vectors [X,Y,Z] */
const rv=(R,v)=>[R[0][0]*v[0]+R[1][0]*v[1]+R[2][0]*v[2],R[0][1]*v[0]+R[1][1]*v[1]+R[2][1]*v[2],R[0][2]*v[0]+R[1][2]*v[1]+R[2][2]*v[2]];
const rm=(A,B)=>[rv(A,B[0]),rv(A,B[1]),rv(A,B[2])], ID=[[1,0,0],[0,1,0],[0,0,1]];
const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return [[1,0,0],[0,c,s],[0,-s,c]]}, ry=a=>{const c=Math.cos(a),s=Math.sin(a);return [[c,0,-s],[0,1,0],[s,0,c]]}, rz=a=>{const c=Math.cos(a),s=Math.sin(a);return [[c,s,0],[-s,c,0],[0,0,1]]};
const euler=(p,y,r)=>rm(ry(y),rm(rx(p),rz(r)));
function between(a,b){   // shortest rotation that turns unit vector a into unit vector b
  const v=cross(a,b),c=dot(a,b);if(c<-.9999)return rx(Math.PI);const k=1/(1+c);
  return [[v[0]*v[0]*k+c,v[1]*v[0]*k+v[2],v[2]*v[0]*k-v[1]],[v[0]*v[1]*k-v[2],v[1]*v[1]*k+c,v[2]*v[1]*k+v[0]],[v[0]*v[2]*k+v[1],v[1]*v[2]*k-v[0],v[2]*v[2]*k+c]];
}
const curve=(tab,x)=>{if(x<=tab[0][0])return tab[0].slice(1);for(let i=1;i<tab.length;i++)if(x<=tab[i][0]){const t=(x-tab[i-1][0])/(tab[i][0]-tab[i-1][0]),s=t*t*(3-2*t)*.5+t*.5;return tab[i].slice(1).map((v,j)=>mix(tab[i-1][j+1],v,s))}return tab[tab.length-1].slice(1)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, jit=a=>(rnd()*2-1)*a;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

/* ---------- colours, sampled from the reference ---------- */
const C={hair:"#75536f",hairD:"#5b415a",hairL:"#8a6685",hairW:"#7f5b66",skin:"#fdd3b5",skinD:"#e9ab8c",white:"#efe5e4",whiteD:"#d8cbd2",lav:"#c8bcd2",lavD:"#b0a3c2",lavS:"#b3a4cf",
  navy:"#544d68",navyD:"#484159",navyL:"#625a78",gold:"#e9c17d",goldD:"#cd9d5b",cream:"#ecd3b0",brown:"#80685f",inner:"#6a5466",shoe:"#ddcfda",shoeD:"#a998b0"};
for(const k in C)C[k]=hex(C[k]);
const pick=(...a)=>a[Math.floor(rnd()*a.length)];

/* ---------- skeleton: every bone rests unrotated at its joint ---------- */
const HAIR_PATH=[[0,5.50,-.30],[0,5.74,-.50],[0,5.72,-.80],[0,5.28,-.93],[0,4.66,-.92],[0,3.98,-.86],[0,3.42,-.82],[0,2.92,-.78]];
const JOINT={hips:[0,2.95,0],spine:[0,3.45,0],chest:[0,3.8,0],neck:[0,4.36,-.01],head:[0,4.70,.02],
  uaR:[-.37,4.2,0],faR:[-.37,3.5,0],haR:[-.37,2.84,0],f1R:[-.37,2.64,0],f2R:[-.37,2.54,0],uaL:[.37,4.2,0],faL:[.37,3.5,0],haL:[.37,2.84,0],f1L:[.37,2.64,0],f2L:[.37,2.54,0],
  thR:[-.16,2.9,0],shR:[-.16,1.62,0],ftR:[-.16,.42,0],thL:[.16,2.9,0],shL:[.16,1.62,0],ftL:[.16,.42,0],
  pend:[.03,3.42,.315],erR:[-.395,4.96,.03],erL:[.395,4.96,.03]};
for(let i=0;i<HAIR_PATH.length-1;i++)JOINT["tail"+i]=HAIR_PATH[i];
const BN=Object.keys(JOINT),BI={};BN.forEach((n,i)=>BI[n]=i);
const BJ=BN.map(n=>JOINT[n]);

/* ---------- mesh store ---------- */
const VP=[],VB=[],TRI=[];   // rest points, bone weights [b0,b1,w1] or null for cloth points, triangles
const MAT={flat:0,face:1,skin:2,gold:3,cloth:4};
const vert=(p,b,b2,w)=>{VP.push(p);VB.push(b==null?null:[BI[b],b2?BI[b2]:BI[b],b2?w:0]);return VP.length-1};
function tri(a,b,c,col,mat=0,j=.05){
  const f=1+jit(j),warm=jit(j*.35),cs=[0,1,2].map(()=>{const g=f*(1+jit(j*.8));return [col[0]*g*(1+warm),col[1]*g,col[2]*g*(1-warm)]});
  TRI.push({v:[a,b,c],c:cs,m:mat});
}
/* rings go from top to bottom; angle 0 is the front (+z) and grows toward +x */
function loft(rings,n,o={}){
  const a0=(o.a0??0)*D,a1=(o.a1??360)*D,open=o.a1!=null,rows=[];
  rings.forEach((r,i)=>{const row=[],U=r.U||[1,0,0],W=r.W||[0,0,1],m=open?n+1:n,A0=r.a0!=null?r.a0*D:a0,A1=r.a1!=null?r.a1*D:a1;
    for(let j=0;j<m;j++){const a=A0+(A1-A0)*(j+(open||o.even?0:(i%2)*.5))/n+(o.rot||0),e=r.e||o.e||1,s=Math.sin(a),c=Math.cos(a);
      const ss=Math.sign(s)*Math.abs(s)**e,cc=Math.sign(c)*Math.abs(c)**e,R=1+jit(o.wob??.02)+(r.zig?(j%2?r.zig:-r.zig):0);
      let p=add(r.c,add(mul(U,ss*r.r[0]*R),mul(W,cc*r.r[1]*R)));if(r.dy)p=[p[0],p[1]+r.dy(a,j),p[2]];
      const w=typeof r.w==="function"?r.w(p):r.w;row.push(vert(p,typeof r.b==="function"?r.b(p):r.b,r.b2&&(typeof r.b2==="function"?r.b2(p):r.b2),w))}
    rows.push(row)});
  const col=o.col||(()=>C.white),mat=o.mat||0,J=o.j??.05;
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){const m=rows[i].length,k=(j+1)%m,A=rows[i][j],Dd=rows[i][k],B=rows[i+1][j],E=rows[i+1][k];
    if((open||o.even)?(i+j)%2:i%2){tri(A,B,E,col(i,j,0),mat,J);tri(A,E,Dd,col(i,j,1),mat,J)}else{tri(A,B,Dd,col(i,j,0),mat,J);tri(Dd,B,E,col(i,j,1),mat,J)}}
  const cap=(row,r)=>{const c=vert(r.c.slice(),typeof r.b==="function"?r.b(r.c):r.b,r.b2&&(typeof r.b2==="function"?r.b2(r.c):r.b2),typeof r.w==="function"?r.w(r.c):r.w);for(let j=0;j<row.length;j++)tri(c,row[j],row[(j+1)%row.length],o.capCol||col(0,j,0),mat,J)};
  if(o.top)cap(rows[0],rings[0]);if(o.bot)cap(rows[rows.length-1],rings[rings.length-1]);
  return rows;
}
/* a pointed lock of hair or ribbon: diamond section swept along a path. bone may be a function of the path index */
function strand(path,wid,thk,side,bone,col,o={}){
  const rows=path.map((p,i)=>{const t=norm(sub(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)])),S=norm(sub(side,mul(t,dot(side,t)))),N=cross(t,S),b=typeof bone==="function"?bone(i):[bone];
    return [mul(S,-wid[i]),mul(N,thk[i]),mul(S,wid[i]),mul(N,-thk[i])].map(q=>vert(add(p,q),...b))});
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<4;j++){const k=(j+1)%4,A=rows[i][j],B=rows[i+1][j],E=rows[i+1][k],F=rows[i][k],c=typeof col==="function"?col(i,j):col;tri(A,B,E,c,o.mat||0,o.j??.07);tri(A,E,F,c,o.mat||0,o.j??.07)}
}
function box(c,bone,h,col,mat){   // eight corners h[i]=[x,y,z] offsets: bottom four, top four
  const v=h.map(p=>vert(add(c,p),bone));[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[0,3,2,1]].forEach(f=>{tri(v[f[0]],v[f[1]],v[f[2]],col,mat);tri(v[f[0]],v[f[2]],v[f[3]],col,mat)})}
function gem(c,r,h0,h1,bone,cols,mat,n=4,flat=1){   // two-ended crystal shape
  const top=vert(add(c,[0,h0,0]),bone),bot=vert(add(c,[0,-h1,0]),bone),m=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;m.push(vert(add(c,[Math.sin(a)*r,0,Math.cos(a)*r*flat]),bone))}
  for(let i=0;i<n;i++){const k=(i+1)%n;tri(top,m[i],m[k],cols[i%cols.length],mat);tri(bot,m[k],m[i],cols[(i+1)%cols.length],mat)}}

/* ---------- head ---------- */
const HEAD=[[4.665,.02,.25,-.12],[4.685,.075,.30,-.08],[4.74,.165,.332,.0],[4.83,.262,.34,.10],[4.94,.328,.338,.22],[5.06,.362,.336,.31],[5.20,.382,.34,.345],[5.36,.365,.32,.34],[5.48,.30,.255,.29],[5.57,.18,.15,.18],[5.61,.0,.0,.0]];
function headPt(a,y){
  const [w,f,b]=curve(HEAD,y),s=Math.sin(a),c=Math.cos(a);let x=w*Math.sign(s)*Math.abs(s)**.92,z=c>0?f*c**.78:b*-(Math.abs(c)**.9);
  if(c>0){const g=(cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2)-((y-cy)/sy)**2);
    z+=.058*g(0,4.925,.03,.032)+.022*g(0,5.0,.026,.07)+.012*g(0,4.83,.07,.03)-.016*(g(.15,5.05,.08,.05)+g(-.15,5.05,.08,.05))}
  return [x,y,z+.02];
}
function buildHead(){
  const ys=[4.665,4.68,4.72,4.77,4.82,4.86,4.895,4.925,4.955,5.0,5.05,5.1,5.16,5.24,5.34,5.45,5.55,5.61],n=32,rows=ys.map(y=>Array.from({length:n},(_,j)=>vert(headPt(warpA(j/n),y),"head")));
  function warpA(t){const a=t*2-(t>.5?2:0);return Math.sign(a)*Math.abs(a)**1.25*Math.PI}   // more columns at the front of the face
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n;tri(rows[i][j],rows[i+1][j],rows[i+1][k],C.skin,MAT.face,.008);tri(rows[i][j],rows[i+1][k],rows[i][k],C.skin,MAT.face,.008)}
  for(const s of [-1,1]){   // ears
    const e=[[.36,5.14,.06],[.415,5.16,.0],[.43,5.10,-.04],[.40,4.99,-.01],[.355,4.955,.045],[.345,5.05,-.04]].map(p=>vert([p[0]*s,p[1],p[2]],"head")),m=vert([.378*s,5.065,.035],"head");
    for(let i=0;i<5;i++)tri(m,e[i],e[i+1],i==4?C.skin:pick(C.skin,C.skinD),MAT.skin,.02);tri(m,e[5],e[0],C.skin,MAT.skin,.02);tri(e[1],e[2],e[5],C.skin,MAT.skin,.02);tri(e[2],e[3],e[5],C.skinD,MAT.skin,.02)}
  loft([{c:[0,4.86,-.03],r:[.115,.12],b:"head"},{c:[0,4.72,-.03],r:[.105,.105],b:"head",b2:"neck",w:.5},{c:[0,4.5,-.03],r:[.105,.105],b:"neck"}],9,{col:()=>C.skinD,mat:MAT.skin,j:.02});
}
/* hair cap: a shell from the crown to a hand-set hairline */
const EDGE=[[-180,4.86],[-150,4.86],[-122,4.93],[-104,5.15],[-84,5.2],[-68,5.07],[-55,5.12],[-38,5.20],[-18,5.32],[2,5.41],[16,5.46],[27,5.40],[40,5.27],[54,5.06],[68,4.92],[88,4.9],[110,4.95],[140,4.88],[180,4.86]];
const hairCol=()=>pick(C.hair,C.hair,C.hairD,C.hairL,C.hair);
function buildHair(){
  const degs=[-180,-162,-144,-126,-108,-92,-76,-60,-45,-30,-14,2,16,28,40,54,70,88,106,126,146,164],S=[.0,.10,.27,.5,.76,1],top=5.745;
  const rad=(y,a)=>{const h=y>5.2?Math.sqrt(Math.max(0,1-((y-5.2)/.548)**2)):1-.34*((5.2-y)/.45)**2,c=Math.cos(a*D);return [.475*h,(c>0?.425:.455)*h]};
  const pole=vert([.03,top,-.03],"head"),cols=degs.map((d,j)=>S.slice(1).map((s,i)=>{const e=curve(EDGE,d)[0],y=top-(top-e)*s**1.75,[a,b]=rad(y,d),sw=(1-s)*16*Math.cos(d*D),A=(d+sw*(i<4?1:0))*D,R=1+(i&&i<4?((i+j)%2?.035:-.02):0)+jit(.012);
    return vert([Math.sin(A)*a*R,y+(i<4?jit(.012):0),Math.cos(A)*b*R],"head")}));
  const inn=degs.map(d=>{const e=curve(EDGE,d)[0],p=headPt(d*D,Math.max(e+.05,4.9));return vert([p[0]*.99,e+.06,p[2]*.99],"head")});
  for(let j=0;j<degs.length;j++){const k=(j+1)%degs.length,a=cols[j],b=cols[k];tri(pole,a[0],b[0],hairCol(),0,.07);
    for(let i=0;i<a.length-1;i++){if((i+j)%2){tri(a[i],a[i+1],b[i+1],hairCol(),0,.07);tri(a[i],b[i+1],b[i],hairCol(),0,.07)}else{tri(a[i],a[i+1],b[i],hairCol(),0,.07);tri(b[i],a[i+1],b[i+1],hairCol(),0,.07)}}
    const l=a.length-1;tri(a[l],inn[j],inn[k],C.hairD,0,.03);tri(a[l],inn[k],b[l],C.hairD,0,.03)}
  const H="head",up=[0,1,0];
  /* swept fringe: from the parting to her right temple */
  strand([[.15,5.53,.31],[-.02,5.51,.395],[-.2,5.40,.385],[-.36,5.23,.28],[-.455,5.07,.10]],[.03,.085,.12,.115,.01],[.02,.05,.06,.055,.01],up,H,hairCol);
  strand([[.13,5.63,.22],[-.08,5.67,.29],[-.30,5.56,.24],[-.455,5.38,.07],[-.47,5.2,-.12]],[.03,.09,.13,.12,.01],[.02,.05,.055,.05,.01],up,H,hairCol);
  /* her left: a parting lock that frames the face */
  strand([[.15,5.56,.30],[.27,5.50,.335],[.395,5.30,.27],[.455,5.05,.18],[.41,4.80,.19],[.36,4.64,.22]],[.02,.07,.10,.10,.065,.004],[.02,.045,.05,.05,.035,.004],[.6,.6,-.5],H,hairCol);
  strand([[.38,5.45,.10],[.485,5.2,.04],[.475,4.92,.03],[.42,4.72,.08]],[.05,.11,.09,.004],[.03,.05,.04,.004],[0,.2,1],H,hairCol);
  /* loose tips by the right ear */
  strand([[-.365,5.18,.20],[-.40,5.02,.18],[-.365,4.84,.19]],[.05,.05,.004],[.03,.028,.004],[.3,0,-1],H,hairCol);
  strand([[-.34,5.04,-.12],[-.41,4.86,-.12],[-.385,4.66,-.06]],[.08,.07,.004],[.035,.03,.004],[0,0,1],H,hairCol);
  strand([[.12,4.95,-.33],[.14,4.78,-.32],[.08,4.62,-.27]],[.08,.06,.004],[.03,.03,.004],[1,0,0],H,hairCol);
  strand([[-.1,4.95,-.33],[-.13,4.76,-.31],[-.09,4.58,-.25]],[.08,.06,.004],[.03,.03,.004],[1,0,0],H,hairCol);
  /* ponytail */
  const P=HAIR_PATH,TW=[.13,.26,.32,.30,.285,.26,.17,.012],TD=[.12,.20,.25,.235,.215,.19,.13,.012];
  const tb=t=>{const i=clamp(Math.floor(t),0,6),f=t-i,q=clamp(f-.5,0,.5);return f>.5&&i<6?["tail"+i,"tail"+(i+1),q]:i>0&&f<.5?["tail"+i,"tail"+(i-1),.5-f]:["tail"+i]};
  const at=t=>{const i=clamp(Math.floor(t),0,P.length-2);return mixV(P[i],P[i+1],t-i)};
  const tube=(ts,wf,df,off,cf)=>loft(ts.map(t=>{const p=at(t),T=norm(sub(at(Math.min(t+.4,7)),at(Math.max(t-.4,0)))),U=[1,0,0],W=norm(cross(T,U)),b=tb(t);return {c:add(p,off(t)),U,W,r:[wf(t),df(t)],b:b[0],b2:b[1],w:b[2]}}),6,{col:cf,j:.08,wob:.09,top:true,bot:true});
  tube([.15,.8,1.6,2.4,3.2,4.1,5,6,7],t=>curve(TW.map((w,i)=>[i,w]),t)[0],t=>curve(TD.map((w,i)=>[i,w]),t)[0],()=>[0,0,0],(i)=>i>5?pick(C.hair,C.hairW,C.hairD):hairCol());
  tube([1.9,2.9,3.8,4.7,5.6],t=>.19*Math.sin(clamp((t-1.6)/4)*Math.PI)**.6+.004,t=>.12*Math.sin(clamp((t-1.6)/4)*Math.PI)**.6+.004,t=>[-.24-.02*t,.04,.05],hairCol);
  tube([2.2,3.2,4.2,5,6.3],t=>.13*Math.sin(clamp((t-2)/4.3)*Math.PI)**.6+.004,t=>.10*Math.sin(clamp((t-2)/4.3)*Math.PI)**.6+.004,t=>[.25,.02,.03],()=>pick(C.hairD,C.hair));
  /* gold tie and folded ribbon */
  const T=norm(sub(P[1],P[0])),W=norm(cross(T,[1,0,0])),g=(k,r)=>({c:add(P[0],mul(T,k)),U:[1,0,0],W,r:[r,r*.95],b:"tail0"});
  loft([g(.02,.165),g(.07,.21),g(.17,.215),g(.22,.18)],7,{col:()=>pick(C.gold,C.gold,C.goldD),mat:MAT.gold,j:.07,wob:.05});
  for(const s of [-1,1]){strand([[.12*s,5.62,-.40],[.29*s,5.60,-.50],[.345*s,5.40,-.57],[.30*s,5.13,-.56]],[.05,.10,.09,.055],[.02,.02,.018,.01],[0,.5,1],"tail0",i=>i==0?C.gold:i==1?C.white:C.cream,{mat:0});
    strand([[.27*s,5.62,-.42],[.32*s,5.46,-.47],[.27*s,5.24,-.50]],[.06,.05,.02],[.012,.012,.008],[0,.5,1],"tail0",()=>C.gold,{mat:MAT.gold})}
  /* earrings */
  for(const s of ["R","L"]){const j=JOINT["er"+s];gem(add(j,[0,-.02,0]),.026,.035,.035,"er"+s,[C.lav,C.white],0);gem(add(j,[0,-.185,0]),.048,.125,.17,"er"+s,[C.lavD,C.skin,C.lav,C.cream],0,4,.6)}
}
/* ---------- body ---------- */
const TORSO=[[4.60,.128,.125,-.03,"neck"],[4.47,.125,.125,-.03,"neck","chest",.4],[4.38,.18,.145,-.02,"chest"],[4.29,.315,.17,-.005,"chest"],[4.18,.36,.205,.01,"chest"],[4.04,.345,.235,.025,"chest"],[3.9,.315,.232,.02,"chest"],[3.75,.265,.195,.01,"chest","spine",.5],[3.56,.232,.168,0,"spine"],[3.38,.262,.185,0,"spine","hips",.6],[3.16,.325,.22,-.01,"hips"],[2.94,.345,.235,-.015,"hips"],[2.76,.28,.2,-.01,"hips"]];
const torsoZ=(x,y)=>{const r=[...TORSO].reverse().map(t=>[t[0],t[1],t[2],t[3]]),[a,b,c]=curve(r,y);return c+b*Math.sqrt(Math.max(0,1-(x/a)**2))};
function buildBody(){
  const nav=()=>pick(C.navy,C.navy,C.navyD,C.navyL);
  loft(TORSO.map(t=>({c:[0,t[0],t[3]],r:[t[1],t[2]],b:t[4],b2:t[5],w:t[6]})),9,{col:nav,wob:.012,bot:true,j:.05});
  /* three gold triangles and the collar point */
  const gt=(pts)=>{const v=pts.map(([x,y])=>vert([x,y,torsoZ(x,y)+.022],"chest"));tri(...v,C.gold,MAT.gold,.05)};
  gt([[-.112,4.115],[-.008,4.115],[-.06,4.02]]);gt([[.112,4.115],[.008,4.115],[.06,4.02]]);gt([[-.052,4.005],[.052,4.005],[0,3.91]]);
  strand([[-.15,4.375,.12],[-.07,4.29,.185],[0,4.20,.232]],[.012,.014,.016],[.012,.012,.012],[1,0,0],"chest",C.gold,{mat:MAT.gold});strand([[.15,4.375,.12],[.07,4.29,.185],[0,4.20,.232]],[.012,.014,.016],[.012,.012,.012],[1,0,0],"chest",C.gold,{mat:MAT.gold});
  /* legs and shoes */
  for(const s of [-1,1]){const S=s<0?"R":"L",x=.16*s,th="th"+S,sh="sh"+S,ft="ft"+S;
    const L=[[3.02,.175,.2,0,"hips",th,.4],[2.78,.188,.2,0,th],[2.3,.16,.167,.002,th],[1.86,.127,.134,.008,th],[1.66,.114,.122,.012,th,sh,.4],[1.52,.108,.114,.006,sh],[1.2,.121,.128,-.02,sh],[.82,.092,.096,-.014,sh],[.56,.07,.076,0,sh],[.40,.072,.08,.005,ft]];
    loft(L.map(r=>({c:[x,r[0],r[3]],r:[r[1],r[2]],b:r[4],b2:r[5],w:r[6]})),6,{col:nav,wob:.02,j:.05});
    loft([{c:[x,.66,0],r:[.092,.098],b:sh},{c:[x,.565,0],r:[.094,.1],b:sh}],7,{col:()=>pick(C.shoe,C.whiteD),j:.05});loft([{c:[x,.565,0],r:[.096,.102],b:sh},{c:[x,.53,0],r:[.094,.1],b:sh}],7,{col:()=>C.gold,mat:MAT.gold});
    const sec=[[-.125,.23,.40,.045],[-.06,.235,.49,.076],[.04,.19,.475,.082],[.14,.09,.36,.09],[.24,.045,.235,.1],[.345,.045,.165,.09],[.43,.05,.10,.05]],
      R=sec.map(([z,b,t,w])=>[[-w*.8,b],[-w,mix(b,t,.42)],[-w*.45,t],[w*.45,t],[w,mix(b,t,.42)],[w*.8,b]].map(q=>vert([x+q[0],q[1],z],ft)));
    for(let i=0;i<R.length-1;i++)for(let j=0;j<6;j++){const k=(j+1)%6,c=j==2&&i>0&&i<4?(i==3?C.lavD:C.navy):i<2&&j!=5?pick(C.shoe,C.lav):pick(C.shoe,C.white,C.shoe);tri(R[i][j],R[i+1][j],R[i+1][k],c,0,.05);tri(R[i][j],R[i+1][k],R[i][k],c,0,.05)}
    for(const r of [R[0],R[6]])for(let j=1;j<5;j++)tri(r[0],r[j],r[j+1],C.shoe,0,.05);
    box([x,0,0],ft,[[-.043,0,-.13],[.043,0,-.13],[.045,0,-.035],[-.045,0,-.035],[-.055,.25,-.135],[.055,.25,-.135],[.06,.25,-.005],[-.06,.25,-.005]],C.shoeD,0);
    box([x,0,0],ft,[[-.082,0,.14],[.082,0,.14],[.05,0,.43],[-.05,0,.43],[-.086,.095,.13],[.086,.095,.13],[.054,.055,.445],[-.054,.055,.445]],C.shoeD,0)}
  /* jacket */
  const quad=f=>{const m={};return (i,j)=>m[i+"_"+j]||(m[i+"_"+j]=f(i,j))};
  loft([[4.33,.29,.185,28,"chest"],[4.18,.392,.245,33,"chest"],[4.02,.382,.272,34,"chest"],[3.86,.345,.262,32,"chest"],[3.72,.296,.222,28,"chest","spine",.5],[3.55,.268,.205,22,"spine"],[3.44,.29,.215,20,"spine","hips",.5]].map(r=>({c:[0,r[0],.005],r:[r[1],r[2]],a0:r[3],a1:360-r[3],b:r[4],b2:r[5],w:r[6]})),9,{a1:360,col:quad((i,j)=>j<1||j>7?C.white:pick(C.white,C.whiteD,C.lav)),mat:MAT.cloth,wob:.02,j:.035});
  /* lapels: folded edges beside the opening */
  for(const s of [-1,1])strand([[.17*s,4.37,.13],[.25*s,4.17,.235],[.20*s,3.92,.275],[.13*s,3.7,.235],[.10*s,3.5,.215]],[.05,.07,.055,.04,.03],[.014,.016,.016,.014,.012],[1,.25*s,-.3*s],i=>i<3?["chest"]:["spine"],()=>pick(C.white,C.whiteD));
  /* shoulder cape with an uneven hem */
  const cw=p=>clamp((Math.abs(p[0])-.36)*2.2,0,.55),cb=p=>p[0]<0?"uaR":"uaL";
  loft([{c:[0,4.475,-.03],r:[.165,.15],a0:38,a1:322,b:"chest",b2:"neck",w:.3},{c:[0,4.39,-.02],r:[.33,.215],a0:34,a1:326,b:"chest"},{c:[0,4.25,-.01],r:[.555,.29],a0:35,a1:325,b:"chest",b2:cb,w:cw},{c:[0,4.05,-.01],r:[.655,.36],a0:46,a1:314,b:"chest",b2:cb,w:cw,dy:(a,j)=>(j%3==0?-.12:j%3==1?.0:.04)-.10*Math.max(0,-Math.cos(a))}],11,{a1:360,col:quad((i,j)=>i==2?pick(C.white,C.whiteD):C.white),mat:MAT.cloth,wob:.025,j:.035});
  /* sashes */
  loft([{c:[0,3.60,.01],r:[.332,.262],b:"spine",dy:a=>-.05*Math.sin(a)},{c:[0,3.505,.01],r:[.35,.28],b:"spine",dy:a=>-.06*Math.sin(a)}],14,{even:true,col:()=>pick(C.brown,C.inner),wob:.01});
  loft([{c:[0,3.50,.015],r:[.362,.292],b:"spine",b2:"hips",w:.4,dy:a=>-.13*Math.sin(a+.3)},{c:[0,3.41,.015],r:[.385,.31],b:"spine",b2:"hips",w:.6,dy:a=>-.15*Math.sin(a+.3)}],14,{even:true,col:()=>pick(C.gold,C.cream,C.gold),wob:.01,mat:MAT.gold});
  /* hanging gold pendant */
  const pj=JOINT.pend;box(pj,"pend",[[-.017,-.68,-.012],[.017,-.68,-.012],[.017,-.68,.012],[-.017,-.68,.012],[-.02,.04,-.012],[.02,.04,-.012],[.02,.04,.014],[-.02,.04,.014]],C.gold,MAT.gold);gem(add(pj,[0,-.86,0]),.115,.19,.23,"pend",[C.gold,C.goldD,C.cream,C.gold],MAT.gold,4,.4);
  /* arms */
  for(const s of [-1,1]){const S=s<0?"R":"L",x=.37*s,u="ua"+S,f="fa"+S,h="ha"+S,rr=(a)=>a.map(r=>({c:[x,r[0],r[3]||0],r:[r[1],r[2]],b:r[4],b2:r[5],w:r[6]}));
    loft(rr([[4.27,.10,.11,0,u],[3.95,.1,.1,0,u],[3.62,.088,.088,0,u,f,.25],[3.4,.086,.086,0,f,u,.25],[3.1,.076,.076,0,f],[2.85,.056,.06,0,f]]),7,{col:nav,top:true,j:.06});
    loft(rr([[4.30,.10,.12,0,u],[4.20,.165,.175,0,u],[4.02,.185,.19,0,u],[3.84,.225,.225,0,u]]),7,{col:()=>pick(C.white,C.white,C.whiteD),mat:MAT.cloth,top:true,wob:.05,j:.05});
    const lv=()=>pick(C.lav,C.lav,C.lavD,C.whiteD,C.white);
    if(s<0){loft(rr([[3.98,.14,.14,0,u],[3.78,.185,.185,0,u],[3.6,.215,.205,0,u,f,.35],[3.42,.222,.215,0,f,u,.35],[3.22,.2,.195,0,f],[3.04,.145,.145,0,f],[2.99,.112,.112,0,f]]),7,{col:lv,wob:.07,j:.06});
      loft(rr([[3.03,.118,.118,0,f],[2.92,.112,.112,0,f]]),7,{col:()=>pick(C.gold,C.cream),mat:MAT.gold});loft(rr([[2.92,.106,.106,0,f],[2.82,.10,.10,0,f]]),7,{col:()=>C.white,mat:MAT.cloth})}
    else loft(rr([[3.98,.14,.14,0,u],[3.78,.19,.19,0,u],[3.6,.225,.225,0,u,f,.35],[3.42,.245,.24,0,f,u,.4],[3.28,.235,.225,0,f],[3.17,.17,.17,0,f]]),7,{col:lv,mat:MAT.cloth,wob:.07,j:.06});
    /* hand: palm faces the body (inward), thumb to the front */
    const sk=()=>C.skin,F1="f1"+S,F2="f2"+S,q=-s;
    loft([[2.87,.040,.048],[2.79,.042,.062],[2.70,.040,.076],[2.62,.034,.074]].map((r,i)=>({c:[x,r[0],i==2?.004:0],r:[r[1],r[2]],b:h})),8,{col:sk,mat:MAT.skin,bot:true,wob:0,j:.02,e:.85});
    [[-.054,.155],[-.019,.19],[.018,.2],[.053,.18]].forEach(([z,l])=>{const y0=2.635,y1=2.54,y2=2.635-l;loft([{c:[x,y0+.02,z],r:[.021,.020],b:h},{c:[x,y1+.01,z*1.08],r:[.0195,.0185],b:F1,b2:F2,w:.35},{c:[x,y2+.02,z*1.12],r:[.0155,.0145],b:F2},{c:[x,y2,z*1.13],r:[.006,.006],b:F2}],6,{col:sk,mat:MAT.skin,bot:true,wob:0,j:.02})});
    loft([{c:[x,2.81,.035],r:[.027,.028],b:h},{c:[x+q*.022,2.73,.088],r:[.025,.023],b:h},{c:[x+q*.034,2.66,.112],r:[.019,.018],b:h},{c:[x+q*.038,2.62,.118],r:[.007,.007],b:h}],6,{col:sk,mat:MAT.skin,bot:true,wob:0,j:.02})}
}
/* ---------- cloth: the long coat and a shorter over-layer ---------- */
const CLOTH=[];
function cloth(o){
  const {n,rows}=o,idx=[],pts=[];
  for(let i=0;i<rows;i++){const row=[];for(let j=0;j<=n;j++){const {p,k}=o.at(i,j);const id=vert(p,null);row.push(id);pts.push({id,rest:p,p:p.slice(),v:[0,0,0],k,pin:i<=o.pin,out:norm([p[0],0,p[2]]),i,j})}idx.push(row)}
  for(let i=0;i<rows-1;i++)for(let j=0;j<n;j++){const A=idx[i][j],B=idx[i+1][j],E=idx[i+1][j+1],F=idx[i][j+1];if((i+j)%2){tri(A,B,E,o.col(i,j,0),MAT.cloth,.045);tri(A,E,F,o.col(i,j,1),MAT.cloth,.045)}else{tri(A,B,F,o.col(i,j,0),MAT.cloth,.045);tri(F,B,E,o.col(i,j,1),MAT.cloth,.045)}}
  const at=(i,j)=>pts[i*(n+1)+j],links=[];
  for(let i=0;i<rows;i++)for(let j=0;j<=n;j++){for(const [a,b,s] of [[1,0,.5],[0,1,.35]])if(i+a<rows&&j+b<=n){const p=at(i,j),q=at(i+a,j+b);links.push([p,q,len(sub(p.rest,q.rest)),s])}}
  CLOTH.push({pts,links,m:o.m||0});
}
const SKIRT=[[0,.30,.24],[.5,.42,.33],[1.0,.58,.46],[2,.86,.70],[3,1.06,.90],[3.4,1.12,.96]];   // drop below the waist -> radii
function buildCoat(){
  const n=17,open=[17,22,26,28,29,30,31,32],band=a=>1.42+.24*Math.sin(a+.5)+.05*Math.cos(3*a);
  cloth({n,rows:8,pin:1,at:(i,j)=>{const g=open[i],a=(g+(360-2*g)*j/n)*D,b=band(a),front=j<=1||j>=n-1,hem=[.62,.98,.80][j%3]+(j==0?-.04:j==n?.0:j==1||j==n-1?.06:0);
      const y=[3.52,3.3,2.92,2.4,1.9,b+.075,b-.075,hem][i],[x,z]=curve(SKIRT,3.52-y),f=1+(j%2?.055:-.045)*smooth(3.2,1.2,y);return {p:[Math.sin(a)*x*f,y,Math.cos(a)*z*f+.005],k:mix(15,6.2,i/7)}},
    col:(i,j)=>{const a=(j+.5)/n;if(i==5)return pick(C.cream,C.gold,C.cream);if(i==6)return pick(C.lavS,C.lavD,C.lavS,C.lav);if(j<2||j>=n-3)return i<4?pick(C.white,C.white,C.whiteD):pick(C.white,C.whiteD,C.lav);if(j==n-4&&i>=1&&i<4)return C.brown;return pick(C.lav,C.lav,C.whiteD,C.lavD,C.white)}});
  /* over-layer: hips to mid-thigh, on both sides and the back, longer on her right */
  const m=11;cloth({n:m,rows:5,pin:1,m:.05,at:(i,j)=>{const a=(78+(302-78)*j/m)*D,q=j/m,side=mix(.3,-.14,q),hem=(j%3==0?1.95:j%3==1?2.22:2.4)+side+(j==0||j==m?.12:0),y=mix(3.5,hem,[0,.16,.42,.72,1][i]),[x,z]=curve(SKIRT,3.52-y),g=1.03+.10*[0,.3,.8,1.4,2.1][i],f=1+(j%2?.05:-.04)*(i/4);return {p:[Math.sin(a)*x*g*f,y,Math.cos(a)*z*g*f],k:mix(15,7,i/4)}},
    col:(i,j)=>i==3&&j%3!=1?pick(C.lav,C.whiteD):pick(C.white,C.whiteD,C.lav,C.white)});
}
buildHead();buildHair();buildBody();buildCoat();
/* the head is a little larger than life, as in the reference; REST keeps the unscaled points for the face paint and the grain */
const REST=VP.map(p=>p.slice()),BIG=/^(head|tail|er[LR])/,big=p=>{for(let i=0;i<3;i++)p[i]=JOINT.head[i]+(p[i]-JOINT.head[i])*1.13};
VP.forEach((p,i)=>{if(VB[i]&&BIG.test(BN[VB[i][0]]))big(p)});HAIR_PATH.forEach(big);big(JOINT.erR);big(JOINT.erL);

/* ---------- face, painted on a canvas and projected onto the head ---------- */
const FW=640,FH=720,FS=800;   // .8 x .9 units
function paintFace(g,f){
  g.clearRect(0,0,FW,FH);const X=x=>(x+.4)*FS,Y=y=>(5.5-y)*FS;
  for(const s of [-1,1]){const r=g.createRadialGradient(X(.225*s),Y(4.90),2,X(.225*s),Y(4.90),62);r.addColorStop(0,"rgba(240,130,115,.30)");r.addColorStop(1,"rgba(240,130,115,0)");g.fillStyle=r;g.fillRect(X(.225*s)-70,Y(4.90)-70,140,140)}
  for(const s of [-1,1]){
    g.save();g.translate(X(.166*s),Y(5.035));g.scale(s*1.24,1.24);
    const o=clamp(1-f.blink),hy=f.happy*(1-o),U=(a,b)=>mix(b,a,o);
    /* lid colour above the eye */
    g.fillStyle="rgba(214,132,118,.20)";g.beginPath();g.moveTo(-60,4);g.bezierCurveTo(-34,-60,34,-74,80,-34);g.bezierCurveTo(40,-40,-20,-30,-60,4);g.fill();
    const top=()=>{g.moveTo(-58,U(12,14));g.bezierCurveTo(-38,U(-34,22-hy*36),22,U(-49,26-hy*40),66,U(-19,6+hy*6))};
    g.save();g.beginPath();top();g.bezierCurveTo(56,U(30,26),-16,U(46,34),-58,U(12,14));g.closePath();g.fillStyle="#fffaf6";if(o>.04)g.fill();g.clip();
    if(o>.04){const ix=(f.gx*s)*17+4,iy=-2-f.gy*10,gr=g.createLinearGradient(0,iy-38,0,iy+36);gr.addColorStop(0,"#3c2c50");gr.addColorStop(.45,"#6d5385");gr.addColorStop(1,"#b193c4");
      g.fillStyle=gr;g.beginPath();g.ellipse(ix,iy,33,38,0,0,7);g.fill();g.strokeStyle="#3b2a49";g.lineWidth=4;g.stroke();
      g.fillStyle="#281c36";g.beginPath();g.ellipse(ix,iy-1,13,17,0,0,7);g.fill();
      g.fillStyle="rgba(214,184,236,.75)";g.beginPath();g.ellipse(ix,iy+20,16,9,0,0,7);g.fill();
      g.fillStyle="#fff";g.beginPath();g.ellipse(ix-11*s,iy-15,8.5,9.5,0,0,7);g.fill();g.beginPath();g.ellipse(ix+13*s,iy+11,4,4.5,0,0,7);g.fill();
      g.fillStyle="rgba(70,45,90,.26)";g.beginPath();top();g.lineTo(66,-6);g.bezierCurveTo(22,-34,-34,-26,-58,20);g.fill()}
    g.restore();
    /* upper lash with a wing */
    g.fillStyle="#2f2236";g.beginPath();top();g.quadraticCurveTo(80,U(-30,0),92,U(-44,-6));g.quadraticCurveTo(82,U(-22,8),64,U(-6,16));g.bezierCurveTo(24,U(-34,38-hy*40),-34,U(-22,33-hy*36),-58,U(16,18));g.closePath();g.fill();
    g.strokeStyle="rgba(120,70,80,.55)";g.lineWidth=2.5;g.beginPath();g.moveTo(-34,U(-46,-8));g.bezierCurveTo(-6,U(-68,-20),34,U(-66,-18),62,U(-42,-10));g.stroke();
    g.strokeStyle="rgba(130,80,86,.26)";g.lineWidth=2.4;g.beginPath();g.moveTo(-22,36);g.bezierCurveTo(6,40,44,30,62,6);if(o>.3)g.stroke();
    /* brow */
    const by=-98-f.brow*10;g.fillStyle="#4a3245";g.beginPath();g.moveTo(-50,by+22);g.quadraticCurveTo(10,by-18,74,by+20);g.quadraticCurveTo(12,by-4,-46,by+36);g.closePath();g.fill();
    g.restore()}
  /* nose and mouth */
  g.strokeStyle="rgba(190,104,88,.55)";g.lineWidth=3;g.lineCap="round";g.beginPath();g.moveTo(X(-.012),Y(4.898));g.quadraticCurveTo(X(.004),Y(4.89),X(.018),Y(4.90));g.stroke();
  const mw=.052+f.smile*.012,my=4.808,m=f.mouth;
  if(m>.05){g.fillStyle="#8c3f46";g.beginPath();g.moveTo(X(-mw),Y(my+.008));g.quadraticCurveTo(X(0),Y(my-.004),X(mw),Y(my+.01));g.quadraticCurveTo(X(.005),Y(my-.02-.075*m),X(-mw),Y(my+.008));g.fill();g.fillStyle="rgba(240,150,140,.8)";g.beginPath();g.ellipse(X(0),Y(my-.012-.024*m),16*m,7*m,0,0,7);g.fill()}
  g.strokeStyle="#a4555a";g.lineWidth=4.5;g.beginPath();g.moveTo(X(-mw),Y(my+.006+.006*f.smile));g.quadraticCurveTo(X(.004),Y(my-.018-.012*f.smile),X(mw),Y(my+.012+.006*f.smile));g.stroke();
  g.strokeStyle="rgba(214,122,110,.45)";g.lineWidth=5;g.beginPath();g.moveTo(X(-.018),Y(4.772-.03*m));g.quadraticCurveTo(X(.002),Y(4.766-.03*m),X(.02),Y(4.772-.03*m));if(m<.3)g.stroke();
}

/* ---------- shaders ---------- */
const VS=`#version 300 es
in vec3 aPos,aNor,aCol,aRest;in float aMat;uniform mat4 uVP,uLP;out vec3 vP,vN,vC,vR;out vec4 vL;flat out int vM;
void main(){vP=aPos;vN=aNor;vC=aCol;vR=aRest;vM=int(aMat+.5);vL=uLP*vec4(aPos,1.);gl_Position=uVP*vec4(aPos,1.);}`;
const LIB=`precision highp float;precision highp sampler2DShadow;uniform sampler2DShadow uSh;uniform vec3 uSun;
float sha(vec4 l,float b){vec3 p=l.xyz/l.w*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 1.;float s=0.,t=1.3/float(textureSize(uSh,0).x);for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=texture(uSh,vec3(p.xy+vec2(i,j)*t,p.z-b));return s/25.;}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const FSH=`#version 300 es
${LIB}
in vec3 vP,vN,vC,vR;in vec4 vL;flat in int vM;uniform vec3 uEye,uGem;uniform float uGlow,uOrtho;uniform vec3 uInner;uniform sampler2D uFace;out vec4 o;
void main(){
  vec3 V=uOrtho>.5?normalize(uEye):normalize(uEye-vP),F=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(F,V)<0.)F=-F;
  vec3 N=F,b=vC;bool in_=false;
  if(vM==1||vM==2){vec3 s=normalize(vN);if(dot(s,F)<0.)s=-s;N=normalize(mix(F,s,vM==1?.94:.72));}
  if(vM==4&&!gl_FrontFacing&&dot(F,V)>.16){   // the lining; edge-on slivers keep the outer colour
    b=uInner*(vC.r+vC.g+vC.b)*.42;in_=true;}
  if(vM==1&&vR.z>.03){vec4 t=texture(uFace,vec2((vR.x+.4)/.8,1.-(5.5-vR.y)/.9));b=b*(1.-t.a)+t.rgb;}
  float g=n3(vR*9.)*.6+n3(vR*31.)*.4;b*=vM==1?1.:.955+.09*g;
  float nl=dot(N,uSun),s=sha(vL,.0022+.004*(1.-max(nl,0.)));if(vM==1)s=mix(1.,s,.45);
  float k=smoothstep(-.35,.95,nl)*mix(.25,1.,s);
  vec3 sh=vM==1||vM==2?vec3(.90,.76,.75):vec3(.71,.645,.745),lt=vec3(1.055,1.03,1.01);
  vec3 c=b*mix(sh,lt,k);c+=b*vec3(.05,.045,.07)*N.y;c+=b*vec3(.06,.055,.08)*max(0.,dot(N,normalize(vec3(-uSun.x,.1,-uSun.z))));
  if(vM==3){vec3 H=normalize(uSun+V);c+=vec3(1.,.86,.6)*pow(max(dot(N,H),0.),14.)*.4*s;}
  if(in_)c*=.86;
  vec3 q=uGem-vP;float d2=dot(q,q);c+=b*vec3(.62,.42,1.)*uGlow*.34*(.35+.65*max(0.,dot(N,normalize(q))))/(1.+d2*5.);
  c*=mix(.86,1.,smoothstep(.0,1.8,vR.y));
  o=vec4(c,1.);}`;
const DVS=`#version 300 es
in vec3 aPos;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aPos,1.);}`,DFS=`#version 300 es
precision mediump float;void main(){}`;
const GVS=`#version 300 es
in vec2 aQ;uniform mat4 uVP,uLP;uniform vec3 uAt;out vec3 vP;out vec4 vL;void main(){vP=vec3(aQ.x*26.+uAt.x,0.,aQ.y*26.+uAt.z);vL=uLP*vec4(vP,1.);gl_Position=uVP*vec4(vP,1.);}`;
const GFS=`#version 300 es
${LIB}
in vec3 vP;in vec4 vL;uniform vec3 uAt,uBg,uGem,uFeet[2];uniform float uGlow,uTile;out vec4 o;
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5)*.62-.31;}
void main(){
  vec2 p=vP.xz;vec3 c=uBg;
  if(uTile>.5){vec2 t=p/3.28,f=abs(fract(t)-.5);float l=smoothstep(.485,.5,max(f.x,f.y)),q=h3(vec3(floor(t),3.));c*=.93+.07*q-.07*l;}
  else{ /* paper-pale facets that fade into the backdrop */
    vec2 s=p/1.5,i=floor(s),f=s-i;float best=9.,id=0.;vec2 a=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+.5+h2(i+g)-f;float d=dot(r,r);if(d<best){best=d;id=h3(vec3(i+g,1.7));a=r;}}
    float an=floor((atan(a.y,a.x)/6.2832+.5)*3.+id*3.),q=h3(vec3(an+id*40.,id*70.,2.));float r=length(p);c*=1.-(.012+.05*q)*(1.-smoothstep(2.6,6.2,r));}
  float s=sha(vL,.001);c*=mix(vec3(.875,.825,.865),vec3(1.),s);
  for(int i=0;i<2;i++){vec2 d=p-uFeet[i].xz;c*=1.-.30*exp(-dot(d,d)*15.)*(1.-clamp(uFeet[i].y*4.,0.,1.));}
  vec2 q=p-uGem.xz;c+=vec3(-.01,-.02,.02)*uGlow*exp(-dot(q,q)*1.6);
  o=vec4(c,1.);}`;
const CVS=`#version 300 es
in vec3 aPos,aCol;uniform mat4 uVP;out vec3 vP,vC;void main(){vP=aPos;vC=aCol;gl_Position=uVP*vec4(aPos,1.);}`,CFS=`#version 300 es
precision highp float;in vec3 vP,vC;uniform float uA;uniform vec3 uEye;out vec4 o;void main(){vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));float k=.86+.2*abs(dot(N,normalize(vec3(.4,.7,.6))));o=vec4(vC*k*uA,uA);}`;
const HVS=`#version 300 es
in vec2 aQ;uniform mat4 uVP;uniform vec3 uC,uR,uU;uniform float uS;out vec2 q;void main(){q=aQ;gl_Position=uVP*vec4(uC+(uR*aQ.x+uU*aQ.y)*uS,1.);}`,HFS=`#version 300 es
precision highp float;in vec2 q;uniform vec4 uCol;uniform float uStar;out vec4 o;void main(){float r=length(q),a=uStar>.5?max(0.,1.-(abs(q.x)+abs(q.y)))*(1.+2.*smoothstep(.2,0.,min(abs(q.x),abs(q.y)))):pow(max(0.,1.-r),2.2);o=vec4(uCol.rgb*uCol.a*a,uCol.a*a*(uStar>.5?.5:.86));}`;

/* ---------- 4x4 matrices (column-major) ---------- */
const m4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const look=(e,t,u=[0,1,0])=>{const z=norm(sub(e,t)),x=norm(cross(u,z)),y=cross(z,x);return {m:new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]),x,y,z}};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(w,h,n,f)=>new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);

/* ================================================================ */
return function create(canvas,opt={}){
  const gl=canvas.getContext("webgl2",{antialias:true,alpha:false,preserveDrawingBuffer:!!opt.keep});if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    ["aPos","aNor","aCol","aRest","aMat"].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.bindAttribLocation(p,0,"aQ");gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace("[0]","")]=gl.getUniformLocation(p,n)}return {p,u}};
  const pMain=prog(VS,FSH),pDep=prog(DVS,DFS),pGnd=prog(GVS,GFS),pGem=prog(CVS,CFS),pGlow=prog(HVS,HFS);
  const NT=TRI.length,dyn=new Float32Array(NT*18),sta=new Float32Array(NT*21),cur=new Float32Array(VP.length*3);
  /* smooth rest normals for skin */
  const nor=VP.map(()=>[0,0,0]);for(const t of TRI)if(t.m==1||t.m==2){const [a,b,c]=t.v.map(i=>VP[i]),n=cross(sub(b,a),sub(c,a));t.v.forEach(i=>nor[i]=add(nor[i],n))}
  TRI.forEach((t,i)=>t.v.forEach((v,k)=>{const o=(i*3+k)*7;sta.set(t.c[k],o);sta.set(REST[v],o+3);sta[o+6]=t.m}));
  const vao=gl.createVertexArray(),bD=gl.createBuffer(),bS=gl.createBuffer();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,bD);gl.bufferData(gl.ARRAY_BUFFER,dyn.byteLength,gl.DYNAMIC_DRAW);const at=(l,n,s,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,s*4,o*4)};at(0,3,6,0);at(1,3,6,3);
  gl.bindBuffer(gl.ARRAY_BUFFER,bS);gl.bufferData(gl.ARRAY_BUFFER,sta,gl.STATIC_DRAW);at(2,3,7,0);at(3,3,7,3);at(4,1,7,6);
  const qv=gl.createVertexArray(),qb=gl.createBuffer();gl.bindVertexArray(qv);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);at(0,2,2,0);
  const gv=gl.createVertexArray(),gb=gl.createBuffer(),gemA=new Float32Array(48*6);gl.bindVertexArray(gv);gl.bindBuffer(gl.ARRAY_BUFFER,gb);gl.bufferData(gl.ARRAY_BUFFER,gemA.byteLength,gl.DYNAMIC_DRAW);at(0,3,6,0);at(2,3,6,3);
  const SM=opt.shadow||1536,sT=gl.createTexture(),sF=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,sT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
  for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,sF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const fc=document.createElement("canvas");fc.width=FW;fc.height=FH;const fg=fc.getContext("2d"),fT=gl.createTexture();let faceKey="";

  /* ---------- state ---------- */
  const S={t:0,pos:[0,0,0],yaw:.35,speed:0,walk:0,ph:0,step:0,mode:"auto",act:null,actT:0,goal:null,wait:3.2,wp:0,look:[0,0],gaze:[0,0],gazeT:[0,0],nextLook:1,blinkAt:2,blink:0,glow:1,face:{blink:0,happy:0,gx:0,gy:0,brow:0,smile:.4,mouth:0}};
  const bone=BN.map((n,i)=>({J:BJ[i],R:ID,T:BJ[i].slice()})),B=n=>bone[BI[n]],skin=(b,v)=>add(rv(b.R,sub(v,b.J)),b.T);
  const IDLE={hL:[.70,4.22,.42],pL:[.75,-1,-.25],fL:[.58,.50,.55],nL:[-.25,.95,.12],cL:.42,hR:[.06,3.60,.37],pR:[-1,-.55,.05],fR:[.96,-.22,.14],nR:[-.1,-.1,-1],cR:.55,sp:[0,0,0],hd:[0,0,0]};
  const WALK={...IDLE,hL:[.68,3.84,.50],fL:[.40,.36,.8],hR:[-.52,2.92,.05],pR:[-.45,.1,-1],fR:[-.05,-1,.16],nR:[1,0,-.1],cR:.38,sp:[.03,0,0]};
  const WAVE={...IDLE,hR:[-.98,4.56,.42],pR:[-.8,-1,-.1],fR:[-.12,1,.06],nR:[0,.02,1],cR:.06,sp:[-.02,.05,.02],hd:[.02,0,-.12]};
  const CHARM={...IDLE,hL:[.52,4.22,.60],fL:[.35,.5,.75],hR:[.18,4.02,.52],pR:[-1,-.7,.1],fR:[.62,.62,.4],nR:[.45,.5,.2],cR:.2,sp:[.02,.12,0],hd:[.08,.28,-.05]};
  const BOW={...IDLE,hR:[.02,4.02,.33],pR:[-1,-.5,0],fR:[.8,.42,.1],nR:[0,-.1,-1],cR:.12,sp:[.16,0,0],hd:[.20,0,0]};
  const P=JSON.parse(JSON.stringify(IDLE));
  const tail=HAIR_PATH.map(p=>({p:p.slice(),v:[0,0,0]})),pendP={p:[.03,2.5,.315],v:[0,0,0]},earP={R:{p:[-.395,4.6,0],v:[0,0,0]},L:{p:[.395,4.6,0],v:[0,0,0]}};
  let gemPos=[.8,4.7,.6],gemRot=0,feet=[[0,0,0],[0,0,0]],caps=[],acc=0,warm=false;

  /* two-bone limb from a to t; the elbow or knee bends toward the pole direction */
  function limb(u,l,a,t,pole,l1,l2,leg){
    let d=sub(t,a),L=len(d);const mx=(l1+l2)*.9995;if(L>mx){d=mul(d,mx/L);t=add(a,d);L=mx}
    const n=norm(cross(d,pole)),dn=mul(d,1/L),side=norm(cross(n,dn)),ca=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),k=add(a,add(mul(dn,ca*l1),mul(side,Math.sqrt(1-ca*ca)*l1)));
    const X=leg?mul(n,-1):n,fr=(p,q)=>{const Y=norm(sub(p,q));return [X,Y,cross(X,Y)]};u.R=fr(a,k);u.T=a;l.R=fr(k,t);l.T=k;return t;
  }
  function gait(ph,T){   // foot offset along the walk, lift, pitch
    if(ph<.6){const u=ph/.6;return [mix(T/2,-T/2,u),0,u<.16?mix(-.24,0,u/.16):u>.62?mix(0,.62,((u-.62)/.38)**1.5):0]}
    const u=(ph-.6)/.4,e=u*u*(3-2*u);return [mix(-T/2,T/2,e*.8+u*.2),Math.sin(Math.PI*u)*(.155-.10*u),mix(.62,-.24,smooth(.0,.85,u))];
  }
  function brain(dt){
    const t=S.t;
    if(S.act){S.actT+=dt;if(S.actT>S.act.d)S.act=null}
    /* where to walk */
    let want=0,turn=0;
    const pick=()=>{S.wp++;const a=S.wp*2.05-.5,r=1.9+.5*Math.sin(S.wp*1.7);S.goal=[Math.sin(a)*r*1.3,0,Math.cos(a)*r]};
    if(S.mode==="walk"&&!S.act){if(!S.goal)pick()}
    if(S.mode==="stand")S.goal=null;
    if(S.mode==="auto"&&!S.act){if(!S.goal){S.wait-=dt;if(S.wait<=0){pick();S.wait=0}}}
    let ty=S.yaw;
    if(S.goal&&!S.act){const d=sub(S.goal,S.pos),L=Math.hypot(d[0],d[2]);ty=Math.atan2(d[0],d[2]);let e=Math.atan2(Math.sin(ty-S.yaw),Math.cos(ty-S.yaw));
      if(L<.12){if(S.mode==="walk"||S.wp%3)pick();else{   // on her own she strolls three legs, then stops
        S.goal=null;S.wait=4.5+rnd()*2.5;S.faceY=(opt.faceYaw??.35)+jit(.5);S.nextAct=1.6}}
      else{turn=clamp(e*3,-2.1,2.1);want=clamp(1.15-Math.abs(e)*1.1,0,1)*clamp(L*1.6,.32,1)}}
    else{ty=S.mode==="stand"||S.act?(opt.faceYaw??.35):(S.faceY??(opt.faceYaw??.35));const e=Math.atan2(Math.sin(ty-S.yaw),Math.cos(ty-S.yaw));turn=Math.abs(e)<.03?0:clamp(e*2.4,-1.7,1.7);
      if(S.mode==="auto"&&!S.act&&S.nextAct!=null&&(S.nextAct-=dt)<0){S.nextAct=null;const r=(S.wp/3)%3;act(r==1?"wave":r==2?"charm":"bow")}}
    S.yaw+=turn*dt;S.turn=mix(S.turn||0,turn,1-Math.exp(-dt*6));
    S.speed=mix(S.speed,want*1.72,1-Math.exp(-dt*3.6));if(S.speed<.01&&!want)S.speed=0;
    S.pos=add(S.pos,[Math.sin(S.yaw)*S.speed*dt,0,Math.cos(S.yaw)*S.speed*dt]);
    const wk=clamp(Math.max(S.speed/1.1,Math.abs(S.turn)*.55));S.walk=mix(S.walk,wk<.05?0:wk,1-Math.exp(-dt*7));
    S.ph=(S.ph+dt/1.12*(.35+.65*clamp(S.speed/1.5+Math.abs(S.turn)*.25))*(S.walk>.02?1:0))%1;
    /* looking around and blinking */
    S.nextLook-=dt;if(S.nextLook<0){S.nextLook=1.4+rnd()*2.6;const r=rnd();S.gazeT=r<.45?[0,0]:[jit(.9),jit(.35)];S.look2=r<.45?null:S.gazeT}
    const a=S.act&&S.act.n;if(a==="charm")S.gazeT=[.85,.15];if(a==="wave"||a==="bow")S.gazeT=[0,0];
    S.gaze=mixV(S.gaze,S.gazeT,1-Math.exp(-dt*11));
    S.blinkAt-=dt;if(S.blinkAt<0)S.blinkAt=rnd()<.2?.28:2+rnd()*3;const bl=S.blinkAt<.16?Math.sin(S.blinkAt/.16*Math.PI):0;
    const f=S.face,q=S.act?smooth(0,.3,S.actT)*smooth(S.act.d,S.act.d-.4,S.actT):0,hp=a==="wave"?q*smooth(.5,.9,S.actT):a==="bow"?q:0;
    f.happy=hp>.05?1:0;f.blink=Math.max(bl,hp);f.gx=S.gaze[0];f.gy=S.gaze[1];f.smile=mix(.45,1,a?q:0);f.brow=a==="wave"||a==="charm"?q:0;f.mouth=a==="wave"?q*(.45+.35*Math.abs(Math.sin(S.actT*7))*(S.actT<1.5)):0;
    S.glow=mix(S.glow,a==="charm"?2.3:1+.12*Math.sin(t*1.9),1-Math.exp(-dt*4));
  }
  const ACT={wave:2.6,charm:3.6,bow:2.3};
  function act(n){S.act={n,d:ACT[n]};S.actT=0}
  function pose(dt){
    const t=S.t,w=S.walk,a=S.act&&S.act.n,q=S.act?S.actT:0,T0=a?{wave:WAVE,charm:CHARM,bow:BOW}[a]:null,out=S.act&&S.actT>S.act.d-.5;
    const base={};for(const k in IDLE)base[k]=Array.isArray(IDLE[k])?mixV(IDLE[k],WALK[k],w):mix(IDLE[k],WALK[k],w);
    const tgt=T0&&!out?T0:base,r=1-Math.exp(-dt*(a?7:8));for(const k in P)P[k]=Array.isArray(P[k])?mixV(P[k],tgt[k],r):mix(P[k],tgt[k],r);
    const c1=Math.sin(S.ph*Math.PI*2),c2=Math.cos(S.ph*Math.PI*2),br=Math.sin(t*1.75),sw=Math.sin(t*.62),id=1-w,go=clamp(S.speed/1.4);
    /* pelvis: right foot lands at ph 0 */
    const H=B("hips"),Y=ry(S.yaw),wst=.045*id;
    const bob=-.055*id-.012*id*br*.4+w*(-.085+.035*Math.cos((S.ph-.05)*Math.PI*4)*-1);
    H.R=rm(Y,euler(.02*w,-.12*go*c2+.05*id,(-.05*id-.012*id*sw)+.05*w*c1));H.T=add(add(S.pos,[0,2.95+bob,0]),rv(Y,[(.075+.02*sw)*id-.05*w*c1,0,.0]));
    const chain=(n,p,R)=>{const b=B(n),q=B(p);b.T=skin(q,b.J);b.R=rm(q.R,R)};
    chain("spine","hips",euler(P.sp[0]*.5+.01*br*id,.07*go*c2+P.sp[1]*.4-.03*id,.045*id-.03*w*c1+P.sp[2]*.5));
    chain("chest","spine",euler(P.sp[0]*.5-.02+.013*br,.14*go*c2+P.sp[1]*.6,.035*id-.03*w*c1+P.sp[2]*.5+.01*sw*id));
    /* head: small nods, looks around, stays level while walking */
    const lk=S.look2&&!a?S.look2:[0,0];S.look=mixV(S.look,[lk[0]*.38,lk[1]*-.18],1-Math.exp(-dt*3.2));
    const nod=a==="wave"?.05*Math.sin(q*5):0,tilt=-.045*id;
    chain("neck","chest",euler(.03+P.hd[0]*.4,S.look[0]*.4+P.hd[1]*.4-.06*go*c2,-.02*id+P.hd[2]*.4));
    chain("head","neck",euler(-.02+P.hd[0]*.6+S.look[1]+nod-.012*br,S.look[0]*.6+P.hd[1]*.6-.06*go*c2,tilt+P.hd[2]*.6+.02*sw*id+.02*w*c1));
    /* arms */
    const ch=B("chest"),W=v=>skin(ch,v),dir=v=>rv(ch.R,v);
    const wave=a==="wave"&&!out?smooth(.35,.7,q)*Math.sin((q-.35)*10.5):0;
    const hL=add(P.hL,[0,.018*br+.016*w*c2*2,.01*sw]),hR=add(P.hR,[wave*.10,.012*br*id+.05*go*Math.abs(c1),-.46*go*c1*-1*w]);
    if(a==="charm"&&!out){const z=q*3.2;hR[0]+=.05*Math.sin(z);hR[1]+=.06*Math.cos(z)}
    for(const [s,h,p,f,n,cu] of [["L",hL,P.pL,P.fL,P.nL,P.cL],["R",hR,P.pR,add(P.fR,[wave*.42,0,go*c1*.35*w]),P.nR,P.cR]]){
      const u=B("ua"+s),l=B("fa"+s),ha=B("ha"+s),e=limb(u,l,W(u.J),W(h),dir(p),.7,.66),F=norm(dir(f)),k=s==="R"?1:-1;let N=dir(n);N=norm(sub(N,mul(F,dot(N,F))));
      const X=mul(N,k),Yy=mul(F,-1);ha.R=[X,Yy,cross(X,Yy)];ha.T=e;const cv=cu+.04*Math.sin(t*1.3+(k>0?1:0));chain("f1"+s,"ha"+s,rz(k*cv));chain("f2"+s,"f1"+s,rz(k*cv*1.15))}
    /* legs */
    const trav=S.speed*.6*1.12/(.35+.65*clamp(S.speed/1.5+Math.abs(S.turn)*.25));caps=[];
    for(const [i,s,x,z,o] of [[0,"R",-.125,.13,-.16],[1,"L",.15,-.09,.26]]){
      const [gz,ly,pt]=gait((S.ph+(i?.5:0))%1,trav),lift=ly*w,pit=pt*clamp(S.speed/1.2)*w,zz=mix(z,gz-.06,w),xx=mix(x,i?.085:-.085,w),yw=mix(o,i?.07:-.07,w);
      const Rf=rm(ry(S.yaw+yw),rx(pit)),pv=pit>0?[0,0,.27]:[0,0,-.09],ank=sub([0,.42,0],pv);
      const g=add(S.pos,rv(Y,[xx,lift,zz])),an=add(g,add(rv(ry(S.yaw+yw),pv),rv(Rf,ank)));feet[i]=add(g,rv(Y,[0,0,.16]));
      const th=B("th"+s),sh=B("sh"+s),ft=B("ft"+s),e=limb(th,sh,skin(H,th.J),an,rv(Y,[Math.sin(yw)*.8,0,1]),1.28,1.20,true);
      ft.R=Rf;ft.T=e;caps.push([th.T,sh.T,.205,.135],[sh.T,e,.15,.115])}
  }
  function push(p,o,m){   // move p outward along o until it clears both legs
    for(const [a,b,r0,r1] of caps){const ab=sub(b,a),u=clamp(dot(sub(p,a),ab)/dot(ab,ab)),r=mix(r0,r1,u)+m,d=sub(p,add(a,mul(ab,u))),s=dot(d,o),e2=dot(d,d)-s*s;if(e2<r*r){const n=Math.sqrt(r*r-e2);if(s<n){p[0]+=o[0]*(n-s);p[1]+=o[1]*(n-s);p[2]+=o[2]*(n-s)}}}}
  function sim(h){
    const H=B("hips"),t=S.t,wind=add(mul([Math.sin(t*.9),0,Math.cos(t*.7)],.12+.1*Math.sin(t*1.7)),[0,0,0]);
    for(const c of CLOTH){const {pts,links}=c;
      for(const q of pts){const g=skin(H,q.rest);if(q.pin){q.p=g;continue}
        const k=q.k*q.k,d=q.k*.95,rip=Math.sin(t*2.1+q.j*.9)*.18*(q.i/7);for(let x=0;x<3;x++){q.v[x]+=((g[x]-q.p[x])*k-(q.v[x]-wind[x])*d)*h;q.p[x]+=q.v[x]*h}
        const o=rv(H.R,q.out);q.p[0]+=o[0]*rip*h;q.p[2]+=o[2]*rip*h;const b=q.p.slice();push(q.p,o,.045+c.m);for(let x=0;x<3;x++)q.v[x]+=(q.p[x]-b[x])*8;if(q.p[1]<.05)q.p[1]=.05}
      for(let n=0;n<2;n++)for(const [a,b,L,s] of links){const d=sub(b.p,a.p),l=len(d)||1,e=(l-clamp(l,L*.93,L*1.08))/l*s*.5;if(!e)continue;for(let x=0;x<3;x++){const m=d[x]*e;if(!a.pin)a.p[x]+=m*(b.pin?2:1);if(!b.pin)b.p[x]-=m*(a.pin?2:1)}}}
    /* ponytail */
    const Hd=B("head");for(let i=0;i<tail.length;i++){const q=tail[i],g=skin(Hd,HAIR_PATH[i]);if(i<2){q.p=g;continue}
      const w=mix(13,3.6,(i-1)/6),k=w*w,d=w*.72+.5,ch=B("chest"),hang=i>3?[g[0]*.5+(ch.T[0]+rv(ch.R,[0,0,-1])[0]*1)*.5,g[1],g[2]*.5+(ch.T[2]+rv(ch.R,[0,0,-1])[2]*1)*.5]:g;
      for(let x=0;x<3;x++){q.v[x]+=((hang[x]-q.p[x])*k-(q.v[x]-wind[x]*1.6)*d)*h;q.p[x]+=q.v[x]*h}
      const L=len(sub(HAIR_PATH[i],HAIR_PATH[i-1])),v=sub(q.p,tail[i-1].p),l=len(v)||1;for(let x=0;x<3;x++){const n=tail[i-1].p[x]+v[x]*L/l;q.v[x]+=(n-q.p[x])*20;q.p[x]=n}}
    /* pendant and earrings */
    const pend=(q,b,par,L,o,d)=>{const a=skin(B(par),JOINT[b]);for(let x=0;x<3;x++){q.v[x]+=((x==1?-16:0)-q.v[x]*d)*h;q.p[x]+=q.v[x]*h}if(o){const z=rv(B("hips").R,[0,0,1]);push(q.p,z,.07);const m=skin(B("hips"),[.03,2.6,.30]),s=dot(sub(q.p,m),z);if(s<0)q.p=sub(q.p,mul(z,s));const X=rv(B("hips").R,[1,0,0]),e=dot(sub(q.p,m),X);q.p=sub(q.p,mul(X,e*.06))}
      const v=sub(q.p,a),l=len(v)||1;for(let x=0;x<3;x++){const n=a[x]+v[x]*L/l;q.v[x]+=(n-q.p[x])/h*.9;q.p[x]=n}q.a=a};
    pend(pendP,"pend","hips",.95,1,2.2);pend(earP.R,"erR","head",.4,0,4.5);pend(earP.L,"erL","head",.4,0,4.5);
    /* crystal floats over the open palm */
    const ha=B("haL"),pm=add(skin(ha,[.37,2.56,.0]),[0,.40+.03*Math.sin(t*1.6)+(S.glow-1)*.05,0]);gemPos=mixV(gemPos,pm,1-Math.exp(-h*(9)));gemRot+=h*(.55+(S.glow-1)*1.6);
  }
  function hang(b,q,par){const R=B(par).R;b.T=q.a;b.R=rm(between(mul(R[1],-1),norm(sub(q.p,q.a))),R)}
  function finish(){
    const R=B("head").R;for(let i=0;i<HAIR_PATH.length-1;i++){const b=B("tail"+i);b.T=tail[i].p;b.R=rm(between(rv(R,norm(sub(HAIR_PATH[i+1],HAIR_PATH[i]))),norm(sub(tail[i+1].p,tail[i].p))),R)}
    hang(B("pend"),pendP,"hips");hang(B("erR"),earP.R,"head");hang(B("erL"),earP.L,"head");
    for(let i=0;i<VP.length;i++){const w=VB[i];if(!w)continue;let p=skin(bone[w[0]],VP[i]);if(w[2])p=mixV(p,skin(bone[w[1]],VP[i]),w[2]);cur[i*3]=p[0];cur[i*3+1]=p[1];cur[i*3+2]=p[2]}
    for(const c of CLOTH)for(const q of c.pts)cur.set(q.p,q.id*3);
    let o=0;for(const t of TRI)for(const v of t.v){dyn[o]=cur[v*3];dyn[o+1]=cur[v*3+1];dyn[o+2]=cur[v*3+2];if(t.m==1||t.m==2){const n=rv(bone[VB[v][0]].R,nor[v]);dyn[o+3]=n[0];dyn[o+4]=n[1];dyn[o+5]=n[2]}o+=6}
  }
  function step(dt){
    dt=Math.min(dt,.05);
    if(!warm){warm=true;for(const c of CLOTH)for(const q of c.pts)q.p=q.rest.slice();for(let i=0;i<150;i++){S.t+=.016;pose(.016);sim(.008);sim(.008)}}
    S.t+=dt;brain(dt);pose(dt);const n=Math.max(1,Math.ceil(dt/.0085));for(let i=0;i<n;i++)sim(dt/n);finish();
  }

  /* ---------- drawing ---------- */
  const cam={yaw:.0,pitch:.07,dist:15.5,fov:24*D,at:[0,2.92,0]},BG=opt.bg||[.988,.937,.894],SUN=norm([-.40,.95,.60]);
  function gemMesh(){
    let o=0;const put=(p,c)=>{gemA.set(p,o);gemA.set(c,o+3);o+=6},oct=(r,h,cols,rot)=>{const T=add(gemPos,[0,h,0]),U=add(gemPos,[0,-h,0]),m=[0,1,2,3].map(i=>add(gemPos,[Math.sin(rot+i*Math.PI/2)*r,0,Math.cos(rot+i*Math.PI/2)*r]));
      for(let i=0;i<4;i++){const k=(i+1)%4;for(const p of [T,m[i],m[k]])put(p,cols[i%cols.length]);for(const p of [U,m[k],m[i]])put(p,cols[(i+1)%cols.length])}};
    oct(.105,.155,[[1,.97,1],[.95,.89,1]],gemRot);oct(.205,.31,[[.82,.71,.97],[.72,.59,.92],[.89,.81,1],[.77,.64,.95]],gemRot);
    gl.bindBuffer(gl.ARRAY_BUFFER,gb);gl.bufferSubData(gl.ARRAY_BUFFER,0,gemA);
  }
  function scene(V,eye,lp,vp,orth,bg,tile){
    const U=(p)=>{gl.useProgram(p.p);const u=p.u;if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,vp);if(u.uLP)gl.uniformMatrix4fv(u.uLP,false,lp);if(u.uSh)gl.uniform1i(u.uSh,0);if(u.uSun)gl.uniform3fv(u.uSun,SUN);if(u.uGem)gl.uniform3fv(u.uGem,gemPos);if(u.uGlow)gl.uniform1f(u.uGlow,S.glow);if(u.uEye)gl.uniform3fv(u.uEye,eye);return u};
    let u=U(pGnd);gl.uniform3fv(u.uAt,S.pos);gl.uniform3fv(u.uBg,bg);gl.uniform1f(u.uTile,tile);gl.uniform3fv(u.uFeet,feet.flat());gl.bindVertexArray(qv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    u=U(pMain);gl.uniform1i(u.uFace,1);gl.uniform1f(u.uOrtho,orth);gl.uniform3fv(u.uInner,C.inner);gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,NT*3);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    const gu=U(pGlow);gl.bindVertexArray(qv);const glow=(c,s,col,star)=>{gl.uniform3fv(gu.uC,c);gl.uniform3fv(gu.uR,V.x);gl.uniform3fv(gu.uU,V.y);gl.uniform1f(gu.uS,s);gl.uniform4fv(gu.uCol,col);gl.uniform1f(gu.uStar,star);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
    glow(gemPos,.62+.12*S.glow,[.84,.72,1,.5*Math.min(S.glow,1.7)],0);
    u=U(pGem);gl.bindVertexArray(gv);gl.enable(gl.CULL_FACE);gl.uniform1f(u.uA,.55);gl.cullFace(gl.FRONT);gl.drawArrays(gl.TRIANGLES,24,24);gl.cullFace(gl.BACK);gl.uniform1f(u.uA,.8);gl.drawArrays(gl.TRIANGLES,24,24);gl.uniform1f(u.uA,.82);gl.drawArrays(gl.TRIANGLES,0,24);gl.disable(gl.CULL_FACE);
    U(pGlow);gl.bindVertexArray(qv);for(let i=0;i<6;i++){const a=S.t*(.5+.1*i)+i*2.1,l=(S.t*.32+i/6)%1,r=.30+.08*Math.sin(i*5);glow(add(gemPos,[Math.sin(a)*r,-.25+l*.75,Math.cos(a)*r]),.055*Math.sin(l*Math.PI)*(.7+.4*S.glow),[.82,.68,1,.9],1)}
    gl.depthMask(true);gl.disable(gl.BLEND);
  }
  function draw(inset){
    const f=S.face,key=[f.blink,f.happy,f.gx,f.gy,f.brow,f.smile,f.mouth].map(v=>v.toFixed(2)).join();
    if(key!==faceKey){faceKey=key;paintFace(fg,f);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,fT);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fc);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
    gl.bindBuffer(gl.ARRAY_BUFFER,bD);gl.bufferSubData(gl.ARRAY_BUFFER,0,dyn);gemMesh();
    const c=add(S.pos,[0,2.6,0]),lv=look(add(c,mul(SUN,12)),c),lp=m4(ortho(3.5,3.5,1,24),lv.m);
    gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,sF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pDep.p);gl.uniformMatrix4fv(pDep.u.uVP,false,lp);gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,NT*3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,sT);
    const w=canvas.width,h=canvas.height;gl.viewport(0,0,w,h);gl.clearColor(...BG,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const cp=Math.cos(cam.pitch),e=add(cam.at,mul([Math.sin(cam.yaw)*cp,Math.sin(cam.pitch),Math.cos(cam.yaw)*cp],cam.dist)),V=look(e,cam.at),sx=opt.shift?opt.shift():[0,0],pr=persp(cam.fov,w/h,.5,80);pr[8]=sx[0];pr[9]=sx[1];
    scene(V,e,lp,m4(pr,V.m),0,BG,0);
    if(inset){   // the town camera: 2:1 isometric, at the size of a town NPC
      const {x,y,w:iw,h:ih,px}=inset;gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,iw,ih);gl.viewport(x,y,iw,ih);gl.clearColor(...inset.bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const at=add(S.pos,[0,2.7,0]),d=norm([0,.5,Math.sqrt(.75)]),v=look(add(at,mul(d,20)),at);scene(v,d,lp,m4(ortho(iw/2/px,ih/2/px,1,60),v.m),1,inset.bg,1);gl.disable(gl.SCISSOR_TEST)}
  }
  return {S,cam,step,draw,act,setMode(m){S.mode=m;S.act=null;S.nextAct=null;if(m==="auto"){S.goal=null;S.wait=1.2;S.wp=0}},tris:NT,gem:()=>gemPos,bone:B};
};
})();
