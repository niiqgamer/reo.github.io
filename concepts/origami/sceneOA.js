(function(){const R=window.__reo;
/* heroes as die-cut paper standees: cream border around the sprite silhouette + folded foot + soft contact shadow */
window.standees=(cv,hs,L,o={})=>{const W=cv.width,H=cv.height,g=cv.getContext('2d');hs.sort((a,b)=>a.x+a.y-b.x-b.y);
  const ang=Math.atan2(((-L[0])+(-L[1]))*16,((-L[0])-(-L[1]))*32);const bw=o.border??2.5;
  for(const h of hs){const [X,Y]=LP.P(h.x,h.y,o.z??4);
    const t=document.createElement('canvas');t.width=200;t.height=220;R.heroShot(t,h.w,100,180,1,{still:1});
    const m=document.createElement('canvas');m.width=200;m.height=220;const mg=m.getContext('2d');
    for(let k=0;k<16;k++){const a=k/16*Math.PI*2;mg.drawImage(t,Math.cos(a)*bw,Math.sin(a)*bw)}
    mg.globalCompositeOperation='source-in';mg.fillStyle=o.paper||'#f3eee4';mg.fillRect(0,0,200,220);
    g.save();g.translate(X,Y+2);g.fillStyle='rgba(40,25,50,.30)';g.beginPath();g.ellipse(0,0,15,5.5,0,0,Math.PI*2);g.fill();
    g.rotate(ang);g.fillStyle='rgba(40,25,50,.16)';g.beginPath();g.ellipse(18,0,22,5,0,0,Math.PI*2);g.fill();g.restore();
    // folded foot tab
    g.fillStyle='#e2dccf';g.beginPath();g.moveTo(X-10,Y+1);g.lineTo(X+10,Y+1);g.lineTo(X+7,Y+5);g.lineTo(X-7,Y+5);g.closePath();g.fill();
    g.drawImage(m,X-100,Y-180);g.drawImage(t,X-100,Y-180)}};
window.SCENE_OA=(o={})=>{const W=1800,H=1250,cam=o.cam||[39,39];const S=LP.scene();LP.seed(11);const P=Object.assign({},ORI.PAL,o.pal||{});
  ORI.build(S,cam,W,H,P);
  const el=o.el??.88,L=[-0.35*Math.cos(el),0.94*Math.cos(el),Math.sin(el)];
  const m=R.MAPS?(R.MAPS.town||R.cur):R.cur;
  const points=[{p:[49.5,49.5,130],col:[.62,.48,1.0],k:.7,r:6,rmax:20,wrap:.6}];
  for(const s of m.statics)if(s.kind==='lamp'&&ORI.inFrame(s.cx,s.cy,cam,W,H,100))points.push({p:[s.cx,s.cy,58],col:[1,.82,.5],k:.25,r:1.2,rmax:3,wrap:.8});
  const cv=LP.renderPaper(S,{W,H,cx:cam[0],cy:cam[1],SS:2,light:L,sun:[.98,.93,.84],amb:[.50,.48,.56],gnd:[.30,.25,.30],jit:.02,smr:4096,points,soft:1.8,pcf:2,
    grain:{cloud:.06,fibre:.05,tooth:.07,rough:.4},aoR:10,aoK:.5,
    grade:(c,x,y)=>{const dx=x/W-.5,dy=y/H-.5;const v=1-.18*(dx*dx+dy*dy)*2;return [(c[0]*.94+.035)*v,(c[1]*.93+.03)*v,(c[2]*.9+.03)*v]}});
  const g=cv.getContext('2d');
  const glow=(x,y,r,c,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
  g.globalCompositeOperation='screen';glow(...LP.P(49.5,49.5,140),200,'170,130,255',.18);
  g.globalCompositeOperation='source-over';
  standees(cv,HEROES(HLIST),L);return cv};
})();
