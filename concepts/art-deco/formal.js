/* Art Deco Gadolinium — formal sample (developed from study B3: civic axis crystal → promenade → Guild) */
(function(){
const D=window.DECO,TAU=D.TAU,TC=49,CRY=[49,49];
/* ---- editable parameters ---- */
const PAL={
  lawn:'#2c4a3d',panel:'#35594a',panelIn:'#3b6151',panelLine:'#47705c',hedge:'#22443a',hedgeTop:'#2f5c4b',
  walk:'#c3b596',walkJoint:'#a99c7e',road:'#d6c8aa',roadJoint:'#c4b597',curb:'#25332f',
  ivory:'#efe3c8',roof:'#cdbb98',shadeTo:'#3a3446',darkK:1.1,litK:.12,
  win:'#2b4045',winD:'#1d2d31',sky:'#a9c3c0',warm:'#ffd49a',
  granite:'#1f2a29',graniteTop:'#33403e',jade:'#2e7766',jadeD:'#22594d',jadeTop:'#3d8a77',
  gold:'#d2a24c',goldD:'#8d6428',goldHi:'#f6d58e',navy:'#1d2a3c',
  plaza1:'#d9ccb0',plaza2:'#bb9884',plazaIn:'#2f5a50',
  crys1:'#b48cff',crys2:'#c9f2ff',crysL:'#f4eeff',crysR:'#a882ff',crysLD:'#c6acff',crysRD:'#7552d8',crysAdd:.28,
  shadow:'#14241f',shadowA:.34,grade:'#ffa870',vignette:'#2a1a30',vignetteA:.42,beacon:'#ff8a5a'};
const CAM=[39,39],W=1800,H=1250;
D.PAL_F=PAL;

const fc=(col,s)=>s>0?D.mix(col,'#ffffff',s*PAL.litK):D.mix(col,PAL.shadeTo,-s*PAL.darkK);
const quad=(f,t0,t1,z0,z1,c,d=.02)=>D.poly([D.F(f,t0,z0,d),D.F(f,t1,z0,d),D.F(f,t1,z1,d),D.F(f,t0,z1,d)],c);
function hsh(a,b){let h=(a*374761393+b*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}

/* ---- facade on one flat face ---- */
function facade(f,z0,z1,col,o={}){
  const len=D.faceLen(f);if(len<0.3)return;const s=D.faceShade(f.nx,f.ny),lit=s>0,face=fc(col,s);
  const pier=D.mix(face,'#ffffff',lit?.28:.12),spand=D.mix(face,PAL.shadeTo,.12);
  const win=lit?PAL.win:PAL.winD;
  const bay=o.bay||.42,n=Math.max(1,Math.round(len/bay)),pw=o.pierW||.34;
  const wz0=z0+(o.base??(o.plinth?10:7)),wz1=z1-(o.frieze?12:(o.cap??8));
  if(wz1-wz0>6&&o.windows!==false){
    for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,tm=(t0+t1)/2,hw=(t1-t0)*(1-pw)/2;
      quad(f,tm-hw,tm+hw,wz0,wz1,win,.005);
      const fh=o.floor||14;
      for(let z=wz0;z<wz1-3;z+=fh){const zt=Math.min(z+fh-3.5,wz1);
        const r=hsh(i*13+(o.seed||0),z|0);
        if(r<.16)quad(f,tm-hw*.75,tm+hw*.75,z+1.5,zt-1,D.rgba(PAL.warm,.85),.006);
        else if(lit&&r<.42)quad(f,tm-hw*.8,tm+hw*.8,zt-4,zt-1,D.rgba(PAL.sky,.55),.006);
        if(z>wz0)quad(f,tm-hw,tm+hw,z-3,z,o.jadeSpandrel?(lit?PAL.jade:PAL.jadeD):spand,.008)}}
    for(let i=1;i<n;i++){const t=i/n,pz1=z1+(o.fin||0);quad(f,t-pw/n/2,t+pw/n/2,z0,pz1,pier,.025);
      if(lit)D.line([D.F(f,t-pw/n/2,z0,.026),D.F(f,t-pw/n/2,pz1,.026)],D.rgba('#ffffff',.35),.8)}
  }
  if(o.portholes){const k=o.portholes;for(let i=0;i<k;i++){const p=D.F(f,(i+.5)/k,(z0+z1)/2,.02);const g=D.g;g.beginPath();g.ellipse(p[0],p[1],4.2,5,0,0,TAU);g.fillStyle=PAL.gold;g.fill();g.beginPath();g.ellipse(p[0],p[1],3,3.8,0,0,TAU);g.fillStyle=win;g.fill();if(lit){g.fillStyle=D.rgba(PAL.sky,.6);g.fillRect(p[0]-1.5,p[1]-3,1.5,2.5)}}}
  if(o.speed)for(const zb of o.speed)quad(f,0,1,zb,zb+1.6,lit?PAL.gold:PAL.goldD,.02);
  if(o.plinth){quad(f,0,1,z0,z0+6,s>0?PAL.granite:D.mix(PAL.granite,'#000000',.3),.03);D.line([D.F(f,0,z0+6,.03),D.F(f,1,z0+6,.03)],PAL.gold,1)}
  if(o.frieze){const zb=z1-10,zt=z1-3;quad(f,0,1,zb,zt,lit?PAL.jade:PAL.jadeD,.03);
    const k=Math.max(4,Math.round(len/.22)),pts=[];for(let i=0;i<=k;i++)pts.push(D.F(f,i/k,i%2?zt-1.5:zb+1.5,.032));D.line(pts,lit?PAL.goldHi:PAL.gold,1);
    D.line([D.F(f,0,zt,.033),D.F(f,1,zt,.033)],PAL.gold,1.4);D.line([D.F(f,0,zb,.033),D.F(f,1,zb,.033)],PAL.gold,1)}
  if(o.crownFan){const pxw=len*35.78,r=Math.min(pxw*.42,(z1-z0)*.9);
    for(const [rr,ca,cb] of [[r,PAL.gold,PAL.navy],[r*.62,PAL.navy,PAL.goldHi]])D.fan(f,.5,z0+2,rr,o.crownRays||11,ca,cb,PAL.gold)}
}
function entrance(f,w,h){
  const len=D.faceLen(f),t=.5,u=x=>x/len/2;
  quad(f,t-u(w+.34),t+u(w+.34),0,h+20,PAL.granite,.04);
  quad(f,t-u(w+.18),t+u(w+.18),0,h+13,PAL.gold,.045);
  quad(f,t-u(w+.08),t+u(w+.08),0,h+8,PAL.navy,.05);
  quad(f,t-u(w),t+u(w),0,h,'#121a1c',.055);
  for(const k of [-.25,0,.25])D.line([D.F(f,t+u(w)*k*2,0,.056),D.F(f,t+u(w)*k*2,h,.056)],D.rgba(PAL.gold,.7),1);
  D.fan(f,t,h,w*35.78/2,11,PAL.gold,PAL.goldD,PAL.goldHi);
  D.poly([D.F(f,t-u(w+.42),h+20,.05),D.F(f,t+u(w+.42),h+20,.05),D.F(f,t+u(w+.42),h+20,.5),D.F(f,t-u(w+.42),h+20,.5)],PAL.gold);
  D.poly([D.F(f,t-u(w+.42),h+20,.5),D.F(f,t+u(w+.42),h+20,.5),D.F(f,t+u(w+.42),h+17,.5),D.F(f,t-u(w+.42),h+17,.5)],PAL.goldD);
  for(const k of [-1,1]){const p=D.F(f,t+k*u(w+.6),h-4,.08);D.g.fillStyle=PAL.goldHi;D.g.fillRect(p[0]-1.5,p[1]-6,3,8);D.glow(p[0],p[1]-2,12,PAL.warm,.6)}
}
function chamFP(x0,y0,x1,y1,c){return [[x0,y0],[x1,y0],[x1,y1-c],[x1-c,y1],[x0,y1]]}
function fpOf(b,ins,to){const x0=b.x+ins,y0=b.y+ins,x1=b.x+b.w-ins,y1=b.y+b.h-ins;return to.round?D.roundFP(x0,y0,x1,y1,to.round,10):to.cham?chamFP(x0,y0,x1,y1,to.cham):to.ngon?D.ngonFP((x0+x1)/2,(y0+y1)/2,(x1-x0)/2,to.ngon):D.rectFP(x0,y0,x1,y1)}
function tower(b){
  let z0=0,ti=0;const nT=b.tiers.length;
  for(const [ins,zt,to={}] of b.tiers){
    const fp=fpOf(b,ins,to),col=to.col||PAL.ivory;
    const faces=D.extrude(fp,z0,zt,col,{edge:PAL.gold,edgeW:1.2,top:to.roof||PAL.roof,lo:PAL.shadeTo,dark:PAL.darkK,lit:PAL.litK});
    for(const f of faces){const L=D.faceLen(f);const fo=Object.assign({seed:ti*7+b.x*3},b.fac||{},to.fac||{});if(ti===0&&b.plinth!==false)fo.plinth=true;
      if(L>.4)facade(f,z0,zt,col,fo);else if(to.round){if(fo.speed)for(const zb of fo.speed)D.poly([D.F(f,0,zb,.02),D.F(f,1,zb,.02),D.F(f,1,zb+1.6,.02),D.F(f,0,zb+1.6,.02)],PAL.gold);
        if(ti===0&&b.plinth!==false)D.poly([D.F(f,0,z0,.03),D.F(f,1,z0,.03),D.F(f,1,z0+6,.03),D.F(f,0,z0+6,.03)],PAL.granite)}}
    // flute lines on round/ngon chimney faces
    if(to.flute)for(const f of faces)D.line([D.F(f,.5,z0+2,.01),D.F(f,.5,zt-2,.01)],D.rgba(PAL.shadeTo,.45),1);
    if(ti===0&&b.door!==false){const f=b.doorDiag?faces.find(f=>f.nx>.6&&f.ny>.6):faces.find(f=>f.ny>.9&&D.faceLen(f)>1);if(f)entrance(f,b.doorW||.9,b.doorH||24)}
    z0=zt;ti++}
  if(b.parapet){const t=b.tiers[nT-1],x0=b.x+t[0],y0=b.y+t[0],x1=b.x+b.w-t[0],y1=b.y+b.h-t[0];
    for(const [x,y] of [[x0,y0],[x1-.3,y0],[x0,y1-.3],[x1-.3,y1-.3]])D.extrude(D.rectFP(x,y,x+.3,y+.3),z0,z0+9,PAL.ivory,{edge:PAL.gold,top:PAL.gold,lo:PAL.shadeTo,dark:PAL.darkK})}
  if(b.spire){const cx=b.x+b.w/2+(b.spOff||0),cy=b.y+b.h/2+(b.spOff||0);let z=z0;
    for(const [r,dz] of b.spire){const faces=D.extrude(D.rectFP(cx-r,cy-r,cx+r,cy+r),z,z+dz,PAL.ivory,{edge:PAL.gold,top:PAL.gold,lo:PAL.shadeTo,dark:PAL.darkK});
      for(const f of faces)facade(f,z,z+dz,PAL.ivory,{windows:false,crownFan:true,crownRays:9});z+=dz}
    const p0=D.P(cx,cy,z),p1=D.P(cx,cy,z+b.needle);D.poly([[p0[0]-3,p0[1]],[p0[0]+3,p0[1]],[p1[0],p1[1]]],PAL.goldHi);D.line([[p0[0]+.5,p0[1]],p1],PAL.goldD,1);
    D.glow(p1[0],p1[1],20,PAL.beacon,.9);D.g.fillStyle='#fff0e0';D.g.beginPath();D.g.arc(p1[0],p1[1],2.2,0,TAU);D.g.fill()}
}
function towerShadow(b){for(const [ins,zt,to={}] of b.tiers)D.shadow(fpOf(b,ins,to),zt,PAL.shadow,PAL.shadowA);
  if(b.spire){let z=b.tiers[b.tiers.length-1][1];const cx=b.x+b.w/2+(b.spOff||0),cy=b.y+b.h/2+(b.spOff||0);for(const [r,dz] of b.spire){z+=dz;D.shadow(D.rectFP(cx-r,cy-r,cx+r,cy+r),z,PAL.shadow,PAL.shadowA)}}}

/* ---- ground ---- */
function onPath(S,x,y){for(const p of S.paths)if(x>=p[0]-.2&&x<p[0]+p[2]+.2&&y>=p[1]-.2&&y<p[1]+p[3]+.2)return true;
  for(const [ax,ay,bx,by,w] of S.prom){const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,d=(x-ax)*ux+(y-ay)*uy,q=Math.abs(-(x-ax)*uy+(y-ay)*ux);if(d>-1&&d<L+1&&q<w/2+.4)return true}return false}
function inBld(S,x,y){for(const b of S.blds)if(x>b.x-.6&&x<b.x+b.w+.6&&y>b.y-.6&&y<b.y+b.h+.6)return true;return false}
function ground(S){
  D.plane(0,c=>{
    c.fillStyle=PAL.lawn;c.fillRect(-10,-10,120,120);
    // formal lawn panels (6x6 blocks), inset, with parterre diamonds
    for(let by=1;by<98;by+=6)for(let bx=1;bx<98;bx+=6){c.fillStyle=PAL.panel;c.fillRect(bx+.3,by+.3,5.4,5.4);
      c.fillStyle=PAL.panelIn;c.fillRect(bx+1.1,by+1.1,3.8,3.8);
      c.strokeStyle=PAL.panelLine;c.lineWidth=.05;c.beginPath();c.moveTo(bx+3,by+1.1);c.lineTo(bx+3,by+4.9);c.moveTo(bx+1.1,by+3);c.lineTo(bx+4.9,by+3);c.stroke()}
    // sidewalks (1 tile) outside the curbs
    c.fillStyle=PAL.walk;c.fillRect(46,0,1,98);c.fillRect(51,0,1,98);c.fillRect(0,46,98,1);c.fillRect(0,51,98,1);
    c.fillStyle=PAL.road;c.fillRect(47,0,4,98);c.fillRect(0,47,98,4);
    for(const p of S.paths){c.fillStyle=PAL.walk;c.fillRect(p[0]-.15,p[1]-.15,p[2]+.3,p[3]+.3);c.fillStyle=PAL.road;c.fillRect(p[0],p[1],p[2],p[3])}
    // joints
    c.strokeStyle=PAL.roadJoint;c.lineWidth=.03;for(let i=0;i<98;i++){c.beginPath();c.moveTo(47,i);c.lineTo(51,i);c.moveTo(i,47);c.lineTo(i,51);c.stroke()}
    c.strokeStyle=PAL.walkJoint;for(let i=0;i<98;i+=.5){c.beginPath();c.moveTo(46,i);c.lineTo(47,i);c.moveTo(51,i);c.lineTo(52,i);c.moveTo(i,46);c.lineTo(i,47);c.moveTo(i,51);c.lineTo(i,52);c.stroke()}
    // granite curbs with brass inlay
    c.fillStyle=PAL.curb;for(const v of [47,50.82]){c.fillRect(v,0,.18,98);c.fillRect(0,v,98,.18)}
    c.strokeStyle=PAL.gold;c.lineWidth=.04;for(const v of [47.09,50.91]){c.beginPath();c.moveTo(v,0);c.lineTo(v,98);c.moveTo(0,v);c.lineTo(98,v);c.stroke()}
    // brass stepped chevrons pointing to the plaza
    c.strokeStyle=PAL.gold;c.lineWidth=.07;
    for(let d=14;d<49;d+=3)for(const s of [-1,1]){const p=TC+s*d;for(const o of [0,.3]){
      c.beginPath();c.moveTo(48,p+s*o);c.lineTo(49,p-s*(.7-o));c.lineTo(50,p+s*o);c.stroke();
      c.beginPath();c.moveTo(p+s*o,48);c.lineTo(p-s*(.7-o),49);c.lineTo(p+s*o,50);c.stroke()}}
    // promenade
    for(const [ax,ay,bx,by,w] of S.prom){const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy,ny=ux;
      const band=(hw,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(ax+nx*hw,ay+ny*hw);c.lineTo(bx+nx*hw,by+ny*hw);c.lineTo(bx-nx*hw,by-ny*hw);c.lineTo(ax-nx*hw,ay-ny*hw);c.closePath();c.fill()};
      band(w/2+.2,PAL.walk);band(w/2,PAL.road);band(w/2-.25,PAL.curb);band(w/2-.33,PAL.plaza1);
      c.strokeStyle=PAL.gold;c.lineWidth=.05;for(const k of [w/2-.3,-(w/2-.3)]){c.beginPath();c.moveTo(ax+nx*k,ay+ny*k);c.lineTo(bx+nx*k,by+ny*k);c.stroke()}
      c.strokeStyle=PAL.goldD;c.lineWidth=.07;for(let d=.9;d<L-.4;d+=1.5)for(const o of [0,.28]){const px=ax+ux*(d+o),py=ay+uy*(d+o);c.beginPath();c.moveTo(px+nx*.5-ux*.42,py+ny*.5-uy*.42);c.lineTo(px,py);c.lineTo(px-nx*.5-ux*.42,py-ny*.5-uy*.42);c.stroke()}}
    // plaza
    const R=11.5;c.save();c.translate(CRY[0],CRY[1]);
    c.beginPath();c.arc(0,0,R+.6,0,TAU);c.fillStyle=PAL.walk;c.fill();
    c.beginPath();c.arc(0,0,R+.42,0,TAU);c.fillStyle=PAL.gold;c.fill();
    c.beginPath();c.arc(0,0,R+.32,0,TAU);c.fillStyle=PAL.granite;c.fill();
    c.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,r=R-.2+(i%2?.3:-.05);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.strokeStyle=PAL.gold;c.lineWidth=.05;c.stroke();
    c.beginPath();c.arc(0,0,R-.62,0,TAU);c.fillStyle=PAL.gold;c.fill();
    const Ri=R-.7,n=24;for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU;c.beginPath();c.moveTo(0,0);c.arc(0,0,Ri,a0,a1);c.closePath();c.fillStyle=i%2?PAL.plaza1:PAL.plaza2;c.fill()}
    // terrazzo chips
    for(let i=0;i<9000;i++){const a=hsh(i,7)*TAU,r=5.3+Math.sqrt(hsh(i,11))*(Ri-5.3);const k=hsh(i,3);c.fillStyle=k<.4?'rgba(255,255,255,.35)':k<.75?'rgba(60,50,40,.18)':'rgba(46,119,102,.25)';c.fillRect(Math.cos(a)*r,Math.sin(a)*r,.05,.05)}
    for(let i=0;i<n;i++){const a=i/n*TAU;c.lineWidth=i%3?.045:.09;c.strokeStyle=PAL.gold;c.beginPath();c.moveTo(Math.cos(a)*5.2,Math.sin(a)*5.2);c.lineTo(Math.cos(a)*Ri,Math.sin(a)*Ri);c.stroke()}
    c.strokeStyle=PAL.gold;for(const [r,w] of [[8.15,.06],[8.45,.06],[Ri,.06]]){c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
    c.beginPath();c.arc(0,0,5.25,0,TAU);c.fillStyle=PAL.gold;c.fill();c.beginPath();c.arc(0,0,5.15,0,TAU);c.fillStyle=PAL.plazaIn;c.fill();
    c.restore();
  });
  // crystal light on the paving
  const p=D.P(49,49,0),g=D.g;g.save();g.translate(p[0],p[1]);g.scale(1,.5);D.glow(0,0,430,PAL.crys1,.22);g.restore();
}
function panelFree(S,bx,by){for(let y=by;y<=by+6;y+=1)for(let x=bx;x<=bx+6;x+=1){if(x>44.8&&x<53.2||y>44.8&&y<53.2)return false;if(Math.hypot(x-TC,y-TC)<14.6)return false;if(onPath(S,x,y)||inBld(S,x,y))return false}
  for(const [kx,ky] of S.kiosks)if(kx>bx-.6&&kx<bx+6.6&&ky>by-.6&&ky<by+6.6)return false;return true}
function parterre(S,items){
  for(let by=1;by<98;by+=6)for(let bx=1;bx<98;bx+=6){if(!panelFree(S,bx,by)||!panelFree(S,by,bx))continue;
    const x0=bx+.45,y0=by+.45,x1=bx+5.55,y1=by+5.55,t=.22,hz=5;
    const box=(a,b,c,d)=>items.push({k:(a+c)/2+(b+d)/2-2.2,f:()=>D.extrude(D.rectFP(a,b,c,d),0,hz,PAL.hedge,{top:PAL.hedgeTop,lo:'#0c1c16',dark:.9,lit:.08})});
    box(x0,y0,x1,y0+t);box(x0,y0+t,x0+t,y1-t);box(x1-t,y0+t,x1,y1-t);box(x0,y1-t,x1,y1);
    if(((bx+by)/6)%2<1&&Math.abs(bx-by)>3){const cx=bx+3,cy=by+3;items.push({k:cx+cy,f:()=>topiary(cx,cy)})}}}
function topiary(cx,cy){const g=D.g;D.extrude(D.rectFP(cx-.18,cy-.18,cx+.18,cy+.18),0,5,PAL.jade,{edge:PAL.gold,top:PAL.jadeTop,lo:'#061410',dark:.9});
  for(const [z,r,h] of [[5,11,16],[17,8.5,13],[27,6,11]]){const p=D.P(cx,cy,z);g.beginPath();g.moveTo(p[0]-r,p[1]);g.quadraticCurveTo(p[0]-r*.7,p[1]-h*.8,p[0],p[1]-h-4);g.quadraticCurveTo(p[0]+r*.7,p[1]-h*.8,p[0]+r,p[1]);g.quadraticCurveTo(p[0],p[1]+r*.45,p[0]-r,p[1]);
    const gr=g.createLinearGradient(p[0]-r,0,p[0]+r,0);gr.addColorStop(0,'#3f7a5f');gr.addColorStop(.55,'#2a5644');gr.addColorStop(1,'#163428');g.fillStyle=gr;g.fill()}}
function hedges(S,items){const seg=(x,y,horiz)=>{const fp=horiz?D.rectFP(x,y,x+1,y+.4):D.rectFP(x,y,x+.4,y+1);items.push({k:x+y+1,f:()=>D.extrude(fp,0,7,PAL.hedge,{top:PAL.hedgeTop,lo:'#0c1c16',dark:.9,lit:.08})})};
  for(let i=0;i<98;i++){
    for(const [x,y,h] of [[i,45.6,1],[i,52,1],[45.6,i,0],[52,i,0]]){const cx=h?x+.5:x+.2,cy=h?y+.2:y+.5;
      if(Math.hypot(cx-TC,cy-TC)<13.2||onPath(S,cx,cy)||inBld(S,cx,cy))continue;seg(x,y,h)}}}

/* ---- monument ---- */
function crystal(){const [cx,cy]=CRY,g=D.g;
  const tiers=[[4.4,0,12,PAL.granite,PAL.graniteTop],[3.7,12,26,PAL.jade,PAL.jadeTop],[2.9,26,40,PAL.granite,PAL.graniteTop],[2.1,40,50,PAL.jade,PAL.jadeTop]];
  for(const [r,z0,z1,c,ct] of tiers){const faces=D.extrude(D.ngonFP(cx,cy,r,8),z0,z1,c,{edge:PAL.goldHi,edgeW:1.5,top:ct,lo:'#060a0a',dark:.8});
    for(const f of faces){D.line([D.F(f,0,z1-3,.01),D.F(f,1,z1-3,.01)],PAL.goldD,1);D.line([D.F(f,.02,z0+2,.012),D.F(f,.98,z0+2,.012)],D.rgba('#ffffff',.12),1)}}
  const py=[[0,-1],[-1,0],[1,0],[0,1]].map(([dx,dy])=>[cx+dx*3.25,cy+dy*3.25]);
  const drawPy=([x,y])=>{let z=26;for(const [r,dz] of [[.42,26],[.32,22],[.22,18],[.12,14]]){const faces=D.extrude(D.rectFP(x-r,y-r,x+r,y+r),z,z+dz,PAL.ivory,{edge:PAL.gold,top:PAL.gold,lo:PAL.shadeTo,dark:PAL.darkK});
      for(const f of faces)for(const t of [.3,.7])D.line([D.F(f,t,z+2,.01),D.F(f,t,z+dz-2,.01)],D.rgba(PAL.shadeTo,.35),1);z+=dz}
    const p=D.P(x,y,z);D.poly([[p[0]-2,p[1]],[p[0]+2,p[1]],[p[0],p[1]-16]],PAL.goldHi);D.glow(p[0],p[1]-14,16,PAL.crys1,.8)};
  for(const p of py.slice(0,2))drawPy(p);
  const zc=150,hT=105,hB=70,r=1.05;
  const top=D.P(cx,cy,zc+hT),bot=D.P(cx,cy,zc-hB),mid=[0,1,2,3].map(i=>{const a=i*Math.PI/2+Math.PI/4;return D.P(cx+Math.cos(a)*r,cy+Math.sin(a)*r,zc)});
  const base=D.P(cx,cy,50);D.glow(base[0],base[1],120,PAL.crys1,.35);
  const ringP=D.P(cx,cy,zc-26),ringR=[1.55*45.25,1.55*22.6];
  g.beginPath();g.ellipse(ringP[0],ringP[1],ringR[0],ringR[1],0,Math.PI,TAU);g.strokeStyle=PAL.goldD;g.lineWidth=2;g.stroke();
  {const gr=g.createLinearGradient(0,bot[1],0,base[1]);gr.addColorStop(0,D.rgba(PAL.crys1,.45));gr.addColorStop(1,D.rgba(PAL.crys1,.05));g.fillStyle=gr;g.beginPath();g.moveTo(bot[0]-6,bot[1]-6);g.lineTo(bot[0]+6,bot[1]-6);g.lineTo(base[0]+34,base[1]);g.lineTo(base[0]-34,base[1]);g.closePath();g.fill();
   g.save();g.translate(base[0],base[1]);g.scale(1,.5);D.glow(0,0,70,PAL.crys1,.55);g.restore();
   const gb=g.createLinearGradient(0,top[1]-240,0,top[1]);gb.addColorStop(0,D.rgba(PAL.crys2,0));gb.addColorStop(1,D.rgba(PAL.crys2,.22));g.fillStyle=gb;g.beginPath();g.moveTo(top[0]-3,top[1]);g.lineTo(top[0]+3,top[1]);g.lineTo(top[0]+16,top[1]-240);g.lineTo(top[0]-16,top[1]-240);g.closePath();g.fill()}
  D.poly([top,mid[1],mid[0]],PAL.crysL);D.poly([top,mid[0],mid[3]],PAL.crysR);D.poly([bot,mid[1],mid[0]],PAL.crysLD);D.poly([bot,mid[0],mid[3]],PAL.crysRD);
  D.line([top,mid[0],bot],D.rgba('#ffffff',.85),1.4);D.line([mid[1],mid[0],mid[3]],D.rgba('#ffffff',.6),1);
  D.glow(top[0],(top[1]+bot[1])/2,110,PAL.crys1,.35);g.globalCompositeOperation='lighter';D.glow(top[0],(top[1]+bot[1])/2,150,PAL.crys1,PAL.crysAdd);D.glow(top[0],top[1]+60,46,'#ffffff',PAL.crysAdd*.5);g.globalCompositeOperation='source-over';
  g.beginPath();g.ellipse(ringP[0],ringP[1],ringR[0],ringR[1],0,0,Math.PI);g.strokeStyle=PAL.goldHi;g.lineWidth=2.2;g.stroke();
  for(const p of py.slice(2))drawPy(p);
}
function kiosk(x,y){const cx=x+.5,cy=y+.5;
  D.extrude(D.ngonFP(cx,cy,.52,8),0,3,PAL.granite,{edge:PAL.gold,top:PAL.graniteTop,lo:'#000000',dark:.8});
  D.extrude(D.ngonFP(cx,cy,.46,8),3,6,PAL.ivory,{edge:PAL.gold,top:PAL.roof,lo:PAL.shadeTo,dark:PAL.darkK});
  const faces=D.extrude(D.ngonFP(cx,cy,.38,8),6,30,PAL.jade,{lo:'#061410',dark:.9,top:false});
  for(const f of faces){for(const t of [.33,.66])D.line([D.F(f,t,7,.01),D.F(f,t,29,.01)],PAL.gold,1);D.poly([D.F(f,.14,12,.01),D.F(f,.86,12,.01),D.F(f,.86,25,.01),D.F(f,.14,25,.01)],D.rgba('#fff0cf',.6))}
  for(const [r,z0,z1] of [[.58,30,34],[.48,34,38],[.36,38,41]])D.extrude(D.ngonFP(cx,cy,r,8),z0,z1,PAL.ivory,{edge:PAL.gold,top:PAL.roof,lo:PAL.shadeTo,dark:PAL.darkK});
  const f={a:[cx-.3,cy+.3],b:[cx+.3,cy-.3],nx:.707,ny:.707};D.fan(f,.5,41,13,9,PAL.gold,PAL.navy,PAL.gold);
  const p=D.P(cx,cy,41),g=D.g;g.fillStyle=PAL.gold;g.fillRect(p[0]-1.5,p[1]-24,3,12);g.fillRect(p[0]-3.5,p[1]-15,7,3);
  const q=D.P(cx,cy,18);D.glow(q[0],q[1],22,PAL.warm,.35)}
function lamp(x,y){const cx=x+.5,cy=y+.5,g=D.g;
  D.extrude(D.rectFP(cx-.2,cy-.2,cx+.2,cy+.2),0,4,PAL.granite,{edge:PAL.gold,top:PAL.graniteTop,lo:'#000',dark:.8});
  D.extrude(D.rectFP(cx-.13,cy-.13,cx+.13,cy+.13),4,9,PAL.ivory,{edge:PAL.gold,top:PAL.roof,lo:PAL.shadeTo,dark:PAL.darkK});
  const faces=D.extrude(D.rectFP(cx-.06,cy-.06,cx+.06,cy+.06),9,52,PAL.ivory,{lo:PAL.shadeTo,dark:PAL.darkK});
  for(const f of faces)D.line([D.F(f,.5,10,.005),D.F(f,.5,51,.005)],D.rgba(PAL.shadeTo,.4),.8);
  for(const [z,r] of [[54,6.5],[60,7.5],[66,5.5]]){const p=D.P(cx,cy,z);g.beginPath();g.ellipse(p[0],p[1],r,r*.5,0,0,TAU);g.fillStyle='#fff1d2';g.fill();g.strokeStyle=PAL.gold;g.lineWidth=1;g.stroke();
    g.beginPath();g.ellipse(p[0],p[1]+2,r,r*.5,0,0,Math.PI);g.strokeStyle=D.rgba(PAL.goldD,.6);g.stroke()}
  const p=D.P(cx,cy,70);D.poly([[p[0]-1.6,p[1]],[p[0]+1.6,p[1]],[p[0],p[1]-9]],PAL.gold);
  const q=D.P(cx,cy,60);D.glow(q[0],q[1],18,PAL.warm,.45)}

/* ---- scene ---- */
D.renderF=(S,heroes)=>{S.kiosks=[];for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;S.kiosks.push([Math.floor(TC+Math.cos(a)*14.5)+.5,Math.floor(TC+Math.sin(a)*14.5)+.5])}
  const cv=D.begin(W,H,CAM[0],CAM[1]);const g=D.g;D.SV=[0.011,-0.02];
  ground(S);
  const lamps=[];for(let i=4;i<94;i+=5)for(const [x,y] of [[i,46],[i,51],[46,i],[51,i]]){if(Math.hypot(x+.5-TC,y+.5-TC)<12.5)continue;lamps.push([x,y])}
  for(const b of S.blds)towerShadow(b);
  D.shadow(D.ngonFP(49,49,4.4,8),50,PAL.shadow,PAL.shadowA*.8);
  for(const s of (S.preShadow||[]))s();
  for(const [kx,ky] of S.kiosks)D.shadow(D.ngonFP(kx,ky,.5,8),46,PAL.shadow,PAL.shadowA*.75);
  for(const [x,y] of lamps)D.shadow(D.rectFP(x+.42,y+.42,x+.58,y+.58),68,PAL.shadow,PAL.shadowA*.55);
  const items=[];
  for(const b of S.blds)items.push({k:b.x+b.y+(b.w+b.h)/2+(b.kOff||0),f:()=>tower(b)});
  items.push({k:98.5,f:crystal});
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;const x=Math.floor(TC+Math.cos(a)*14.5),y=Math.floor(TC+Math.sin(a)*14.5);items.push({k:x+y+1,f:()=>kiosk(x,y)})}
  for(const [x,y] of lamps)items.push({k:x+y+1,f:()=>lamp(x,y)});
  hedges(S,items);parterre(S,items);
  for(const h of heroes)items.push({k:h.x+h.y,f:()=>h.draw(cv,...D.P(h.x,h.y,0))});
  for(const e of (S.extra||[]))items.push(e);
  items.sort((a,b)=>a.k-b.k);for(const it of items)it.f();
  g.globalCompositeOperation='soft-light';g.fillStyle=PAL.grade;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
  const vg=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,D.rgba(PAL.vignette,PAL.vignetteA));g.fillStyle=vg;g.fillRect(0,0,W,H);
  return cv};
})();
