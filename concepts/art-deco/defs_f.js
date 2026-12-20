(function(){const D=window.DECO;const R=window.__reo;const PAL=D.PAL_F;
function heroesFrom(list){const W=R.town.wanderers;const out=[];let wi=0;
  for(const h of list){if(h.npc){const n=R.town.npcs.find(n=>n.id===h.npc);out.push({x:h.x,y:h.y,draw:(cv,X,Y)=>R.npcShot(cv.getContext('2d'),n,X,Y,1,{})})}
    else{const w=W[(h.w??wi++)%W.length];out.push({x:h.x,y:h.y,draw:(cv,X,Y)=>R.heroShot(cv,w,X,Y,1,{still:1})})}}
  return out}
window.SCENE_F=()=>{
  const MAST=[33.5,37.5],TIPZ=156;
  const shipShadow=()=>D.plane(0,c=>{c.save();c.translate(MAST[0]-2.25+D.SV[0]*160,MAST[1]+D.SV[1]*160);c.beginPath();c.ellipse(0,0,1.85,.55,0,0,D.TAU);c.fillStyle=D.rgba(PAL.shadow,.30);c.fill();c.restore()});
  const zep={k:500,f:()=>{const g=D.g;const tip=D.P(MAST[0],MAST[1],TIPZ);
    const ang=Math.atan2(16,32);g.save();g.translate(tip[0],tip[1]);g.rotate(ang);g.translate(-104,-2);
    g.beginPath();g.ellipse(0,0,100,27,0,0,D.TAU);const gr=g.createLinearGradient(0,-27,0,27);gr.addColorStop(0,'#fffaf0');gr.addColorStop(.5,'#dccdb2');gr.addColorStop(1,'#857563');g.fillStyle=gr;g.fill();
    g.save();g.clip();g.strokeStyle=D.rgba('#8a7a64',.45);g.lineWidth=1;for(const y of [-14,0,13])g.beginPath(),g.ellipse(0,y*.3,100,Math.abs(y)+.1,0,0,D.TAU),g.stroke();g.restore();
    g.strokeStyle=PAL.gold;g.lineWidth=1.5;for(const x of [-60,-28,4,36,66]){g.beginPath();g.ellipse(x,0,3.5,26*Math.sqrt(1-(x/100)**2),0,0,D.TAU);g.stroke()}
    g.beginPath();g.ellipse(92,0,8,12,0,-Math.PI/2,Math.PI/2);g.fillStyle=PAL.gold;g.fill();
    g.fillStyle=PAL.navy;g.beginPath();g.moveTo(-76,-6);g.lineTo(-114,-31);g.lineTo(-104,-1);g.closePath();g.fill();g.beginPath();g.moveTo(-76,6);g.lineTo(-114,31);g.lineTo(-104,1);g.closePath();g.fill();
    g.strokeStyle=PAL.gold;g.lineWidth=1;g.beginPath();g.moveTo(-114,-31);g.lineTo(-104,-1);g.lineTo(-114,31);g.stroke();
    // gondola
    g.fillStyle=PAL.navy;g.beginPath();g.moveTo(-26,24);g.lineTo(18,24);g.lineTo(12,35);g.lineTo(-20,35);g.closePath();g.fill();g.fillStyle=PAL.gold;g.fillRect(-26,24,44,2);
    g.fillStyle=D.rgba(PAL.warm,.9);for(const x of [-18,-10,-2,6])g.fillRect(x,28,5,4);g.restore();
    g.fillStyle=PAL.gold;g.beginPath();g.arc(tip[0],tip[1],4,0,D.TAU);g.fill()}};
  // mooring platform ring on the mast
  const ring={k:MAST[0]+MAST[1]+.6,f:()=>{D.extrude(D.ngonFP(MAST[0],MAST[1],.62,8),132,136,PAL.ivory,{edge:PAL.gold,top:PAL.gold,lo:PAL.shadeTo,dark:PAL.darkK});
    for(const [dx,dy] of [[.42,0],[0,.42]]){const a=D.P(MAST[0]+dx,MAST[1]+dy,46),b=D.P(MAST[0]+dx*.4,MAST[1]+dy*.4,84),c=D.P(MAST[0]+dx*.4,MAST[1]+dy*.4,46);D.poly([a,b,c],dx?D.mix(PAL.ivory,PAL.shadeTo,.5):PAL.ivory,PAL.gold,1)}}};
  return D.renderF({paths:[[59,33,1,14],[19,41,1,6],[37,19,1,3],[37,21,10,1],[32,61,15,1]],prom:[[40.77,40.33,30.6,29.6,2]],preShadow:[shipShadow],
  blds:[
   {x:26,y:26,w:5,h:4,doorDiag:true,doorW:1.05,doorH:30,tiers:[[0,76,{cham:1.3,fac:{frieze:true}}],[.5,112,{cham:1.05,fac:{frieze:true}}],[.95,136,{cham:.8,fac:{frieze:true,jadeSpandrel:true}}],[1.3,156,{cham:.55,fac:{windows:false,crownFan:true,crownRays:13}}]],
    spire:[[.3,14],[.18,14]],needle:32,fac:{fin:8,bay:.42,floor:14,pierW:.5}},
   {x:18,y:38,w:3,h:3,tiers:[[0,30,{round:1.1,fac:{speed:[11,15,19],floor:13,bay:.55}}],[.6,46,{round:.6,fac:{portholes:2,windows:false}}]]},
   {x:36,y:16,w:3,h:3,parapet:true,tiers:[[0,28,{fac:{frieze:true}}],[.4,40,{fac:{jadeSpandrel:true}}],[.8,50,{fac:{windows:false,crownFan:true,crownRays:9}}]],fac:{bay:.5,floor:12}},
   {x:32,y:36,w:3,h:3,door:false,tiers:[[0,12,{fac:{windows:false}}],[.55,22,{fac:{frieze:true,windows:false}}]]},
   {x:33.2,y:37.2,w:.6,h:.6,door:false,plinth:false,tiers:[[0,44,{fac:{bay:.3,floor:10}}],[.1,128,{fac:{bay:.3,floor:12,jadeSpandrel:true}}],[.19,150,{fac:{windows:false}}]]},
   {x:30,y:58,w:4,h:3,tiers:[[0,40,{fac:{frieze:true}}],[.55,56]],fac:{bay:.5,floor:15}},
   {x:30.4,y:58.35,w:.9,h:.9,door:false,plinth:false,kOff:.6,tiers:[[0,86,{ngon:12,flute:true,fac:{windows:false}}],[.12,96,{ngon:12,col:PAL.jade,roof:PAL.gold,fac:{windows:false}}]]},
   {x:32.7,y:58.35,w:.9,h:.9,door:false,plinth:false,kOff:.6,tiers:[[0,76,{ngon:12,flute:true,fac:{windows:false}}],[.12,86,{ngon:12,col:PAL.jade,roof:PAL.gold,fac:{windows:false}}]]},
   {x:58,y:30,w:3,h:3,tiers:[[0,32,{round:1.3,fac:{speed:[12,16,20],windows:false,portholes:3}}],[.45,46,{round:.8,fac:{floor:12,bay:.5}}]]}
  ],extra:[zep,ring]},
  heroesFrom([{x:36.5,y:35},{x:31,y:44},{x:44,y:48.5},{x:45.5,y:42},{x:52,y:56},{npc:'lumi',x:55.5,y:43.5},{x:49.5,y:36},{x:41,y:57}]))};
})();
