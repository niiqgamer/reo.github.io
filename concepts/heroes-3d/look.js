/* look.js - the painted look: soft two-step shading with hue drift (OKLab), brush noise, brown ink outline, face texture */
(function (g) {
'use strict';
const LAB = `
vec3 toLab(vec3 c){c=pow(c,vec3(2.2));vec3 l=vec3(dot(c,vec3(.4122,.5363,.0515)),dot(c,vec3(.2119,.6807,.1074)),dot(c,vec3(.0883,.2817,.6300)));l=pow(max(l,0.),vec3(1./3.));return vec3(dot(l,vec3(.2105,.7936,-.0041)),dot(l,vec3(1.978,-2.4286,.4506)),dot(l,vec3(.0259,.7828,-.8087)));}
vec3 toRgb(vec3 c){float l=c.x+.3963*c.y+.2158*c.z,m=c.x-.1056*c.y-.0639*c.z,s=c.x-.0895*c.y-1.2915*c.z;l=l*l*l;m=m*m*m;s=s*s*s;return pow(clamp(vec3(4.0767*l-3.3077*m+.2310*s,-1.2684*l+2.6098*m-.3413*s,-.0042*l-.7034*m+1.7076*s),0.,1.),vec3(1./2.2));}
vec3 tone(vec3 c,float k,float warm){vec3 q=toLab(c);float w=smoothstep(.80,.92,q.x)*(1.-smoothstep(.03,.07,length(q.yz)));
 if(k>=0.)q=vec3(mix(q.x,.975,k),q.y*(1.-k*.5),mix(q.z,q.z*.5+.03,k));
 else if(warm>.5)q=vec3(q.x+k*.46,q.y-k*.125,q.z-k*.045);
 else q=mix(vec3(q.x*(1.+k),q.y*(1.+k*.25)-.012*k,q.z*(1.+k*.35)+.022*k),mix(q,vec3(.55,.012,-.062),min(1.,-k*1.15)),w);
 return toRgb(q);}
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1)),f.x),f.y),f.z);}
`;
const VERT = `
#include <common>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
attribute vec3 color; attribute vec4 aM;
varying vec3 vC,vN,vP,vR; varying vec4 vM; varying vec2 vU;
void main(){ vC=color; vM=aM; vU=uv; vR=position;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
vN=normalize(transformedNormal); vP=mvPosition.xyz; }`;
const FRAG = `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vC,vN,vP,vR; varying vec4 vM; varying vec2 vU; uniform float uFade; uniform vec3 uTint;
#ifdef FACE
uniform sampler2D uFace;
#endif
${LAB}
void main(){
 vec3 N=normalize(vN); if(!gl_FrontFacing&&vM.x<7.5)N=-N; vec3 L=directionalLights[0].direction,V=isOrthographic?vec3(0,0,1):normalize(-vP);
 float K=floor(vM.x+.5),sh=getShadowMask(),ao=vM.w,nl=dot(N,L),hl=nl*.5+.5,fr=pow(1.-clamp(dot(N,V),0.,1.),3.); vec3 H=normalize(L+V); float nh=max(dot(N,H),0.);
 float n1=vn(vR*9.),n2=vn(vR*31.),br=(n1-.5)*.7+(n2-.5)*.3; vec3 c=vC; float mark=0.;
#ifdef FACE
 vec4 ft=texture2D(uFace,vU); c=c*(1.-ft.a)+ft.rgb; mark=ft.a;
#endif
 float lit=smoothstep(.40,.66,hl+br*.07)*mix(1.,sh,.92), top=smoothstep(.70,1.,hl+br*.05)*sh, k=mix(-.40,0.,lit)+(hl-.6)*.10+top*.26, warm=0.;
 if(K==1.){ k+=br*.13+.20*pow(nh,14.)*sh; }
 else if(K==0.){ k+=br*.055; }
 else if(K==8.){ k=mix(-.34,.02,smoothstep(.35,.75,hl)*mix(1.,sh,.7))+(vM.y-.45)*.34+br*.05; }
 else if(K==6.){ k+=(vn(vec3(vR.x*30.,vR.y*5.,vR.z*30.))-.5)*.22; }
 else if(K==7.){ k+=br*.24+(n2-.5)*.08; }
 else if(K==2.){ float y=N.y*.75+N.x*-.38+N.z*.12; k=mix(-.62,-.08,smoothstep(-.75,-.05,y))+.52*smoothstep(.0,.34,y)-.34*smoothstep(.36,.60,y)+.50*smoothstep(.62,.92,y); k+=.34*abs(N.x)*(N.x<0.?1.:-.7)*smoothstep(.2,.7,abs(N.z)); k=k*.85+.55*pow(nh,46.)*sh+mix(-.20,0.,sh)*.9+br*.05+fr*.16; }
 else if(K==3.){ warm=1.; float fh=dot(N,normalize(L+V*.55))*.5+.5; k=mix(-.34,.02,smoothstep(.42,.80,fh+br*.04)*mix(1.,sh,.62))+top*.12-fr*.12; k*=1.-mark*.75; }
 else if(K==4.){ float s=vU.x*6.2832; vec3 q=vec3(cos(s),sin(s),0.); float st=vn(q*3.2+vec3(vU.y*17.,0.,vM.y*1.6+vU.y*5.)),ln=smoothstep(.60,.82,vn(q*7.5+vec3(vU.y*41.,3.,vM.y*1.1))); float ring=smoothstep(.62,.93,dot(N,normalize(H+vec3(0.,.42,0.)))+(st-.5)*.26); k=mix(-.40,.02,smoothstep(.36,.72,hl+(st-.5)*.20)*mix(1.,sh,.72))+(st-.5)*.20-ln*.12+ring*.40*mix(.45,1.,sh); k-=.24*vM.y*vM.y-.04; }
 else if(K==5.){ k=.1+fr*.55-.18*smoothstep(.6,.0,hl)+.4*pow(nh,20.); }
 if(K!=2.&&K!=5.&&K!=3.)k+=fr*.20*smoothstep(-.2,.7,N.y+.3*-N.x);
 k-=(1.-ao)*.55; k=clamp(k,-.72,.85);
 vec3 o=tone(c,k,warm); o=mix(o,o*vec3(1.03,1.,.95),.6);
#ifdef FACE
 o=mix(o,c*mix(.90,1.,sh),mark*.45);
#endif
 o=mix(o,uTint,uFade); gl_FragColor=vec4(o,1.);
}`;
const OV = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 color,onormal; attribute vec4 aM; uniform float uW; uniform vec2 uRes; varying vec3 vC;
float h1(vec3 p){return fract(sin(dot(floor(p*7.),vec3(12.9,78.2,37.7)))*43758.5);}
void main(){ vC=color; vec3 objectNormal=onormal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
 vec4 mv=modelViewMatrix*vec4(transformed,1.); vec3 n=normalize(normalMatrix*objectNormal);
 float w=uW*aM.z*(1.+.45*dot(n,normalize(vec3(.6,-.75,.1)))); mv.xyz+=n*w; mv.z-=.011*step(.001,aM.z); gl_Position=projectionMatrix*mv; if(aM.z<.01)gl_Position=vec4(2.,2.,2.,1.); }`;
const OF = `precision highp float; varying vec3 vC; ${LAB} uniform vec3 uTint; uniform float uFade; void main(){ vec3 c=mix(tone(vC,-.70,0.),vec3(.20,.12,.10),.45); gl_FragColor=vec4(mix(c,uTint,uFade),1.); }`;
const uni = o => Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), { uFade: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) } }, o);
const paint = tex => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, lights: true, uniforms: uni(tex ? { uFace: { value: tex } } : {}), defines: tex ? { FACE: 1 } : {}, side: THREE.DoubleSide });
const outline = (w = .0085) => new THREE.ShaderMaterial({ vertexShader: OV, fragmentShader: OF, uniforms: { uW: { value: w }, uRes: { value: new THREE.Vector2(1, 1) }, uFade: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) } }, side: THREE.BackSide });

/* ---- face, drawn flat and laid on the front of the head. Square canvas, x -.5 .. .5 and y 0 .. 1 of the head box ---- */
const mixc = (a, b, t) => { const A = GEO.hex(a), B = GEO.hex(b); return `rgb(${A.map((v, i) => Math.round((v + (B[i] - v) * t) * 255)).join(',')})`; };
function face(o, blink = 0) {
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), girl = o.girl, X = x => (x + .5) * S, Y = y => (1 - y) * S, ink = '#3b2119', lid = '#5a3024';
  c.lineCap = c.lineJoin = 'round';
  const path = (p, close) => { c.beginPath(); c.moveTo(X(p[0][0]), Y(p[0][1])); for (let i = 1; i < p.length; i += 3) c.bezierCurveTo(X(p[i][0]), Y(p[i][1]), X(p[i + 1][0]), Y(p[i + 1][1]), X(p[i + 2][0]), Y(p[i + 2][1])); if (close) c.closePath(); };
  /* blush */
  for (const s of [-1, 1]) { const x = X(s * .255), y = Y(.275), q = c.createRadialGradient(x, y, 0, x, y, S * .085); q.addColorStop(0, `rgba(240,120,100,${girl ? .42 : .28})`); q.addColorStop(1, 'rgba(240,120,100,0)'); c.fillStyle = q; c.save(); c.translate(x, y); c.scale(1.25, .72); c.translate(-x, -y); c.fillRect(0, 0, S, S); c.restore(); }
  const ew = girl ? .094 : .088, eh = girl ? .134 : .120, ex = .182, ey = .400;
  for (const s of [-1, 1]) {
    c.save(); c.translate(X(s * ex), Y(ey)); c.scale(s, 1); const W = ew * S, Hh = eh * S; /* +x is outward */
    if (blink) { c.strokeStyle = ink; c.lineWidth = 11; c.beginPath(); c.moveTo(-W, Hh * .28); c.quadraticCurveTo(0, Hh * .78, W * 1.12, Hh * .20); c.stroke(); if (girl) { c.lineWidth = 7; c.beginPath(); c.moveTo(W * .95, Hh * .32); c.lineTo(W * 1.35, Hh * .42); c.stroke(); } }
    else {
      const sc = new Path2D(`M${-W * .98},${-Hh * .15}C${-W * .85},${-Hh * .86} ${W * .55},${-Hh * 1.12} ${W * 1.02},${-Hh * .30}C${W * 1.06},${Hh * .30} ${W * .72},${Hh * .92} ${W * .05},${Hh * .96}C${-W * .62},${Hh * .94} ${-W * .96},${Hh * .42} ${-W * .98},${-Hh * .15}Z`);
      c.save(); c.clip(sc); c.fillStyle = '#fffaf4'; c.fillRect(-S, -S, 2 * S, 2 * S);
      const ix = -W * .05, iy = Hh * .04, rx = W * .80, ry = Hh * .92, q = c.createLinearGradient(0, iy - ry, 0, iy + ry); q.addColorStop(0, mixc(o.eye, '#1c0d14', .74)); q.addColorStop(.42, mixc(o.eye, '#1c0d14', .22)); q.addColorStop(.75, mixc(o.eye, '#fff2dc', .20)); q.addColorStop(1, mixc(o.eye, '#fff2dc', .46));
      c.beginPath(); c.ellipse(ix, iy, rx, ry, 0, 0, 7); c.fillStyle = mixc(o.eye, '#1c0d14', .72); c.fill(); c.beginPath(); c.ellipse(ix, iy, rx * .88, ry * .92, 0, 0, 7); c.fillStyle = q; c.fill();
      c.beginPath(); c.ellipse(ix, iy + ry * .02, rx * .40, ry * .48, 0, 0, 7); c.fillStyle = mixc(o.eye, '#140a10', .86); c.fill();
      const gl = c.createRadialGradient(ix, iy + ry * .62, 0, ix, iy + ry * .62, rx * .8); gl.addColorStop(0, 'rgba(255,250,235,.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(-S, -S, 2 * S, 2 * S);
      const sd = c.createLinearGradient(0, -Hh, 0, -Hh * .15); sd.addColorStop(0, 'rgba(60,28,40,.55)'); sd.addColorStop(1, 'rgba(60,28,40,0)'); c.fillStyle = sd; c.fillRect(-S, -S, 2 * S, 2 * S); c.restore();
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-s * W * .30 + ix, -Hh * .36, W * .27, Hh * .22, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(s * W * .34 + ix, Hh * .42, W * .12, Hh * .10, 0, 0, 7); c.fill();
      /* lashes: thick arc on top, thin line below */
      c.fillStyle = ink; c.beginPath(); c.moveTo(-W * 1.06, -Hh * .02); c.bezierCurveTo(-W * .88, -Hh * .98, W * .56, -Hh * 1.26, W * 1.10, -Hh * .36); c.lineTo(W * (girl ? 1.40 : 1.20), -Hh * (girl ? .46 : .26)); c.bezierCurveTo(W * 1.12, -Hh * .12, W * 1.04, -Hh * .04, W * 1.00, Hh * .08); c.bezierCurveTo(W * .94, -Hh * .52, W * .40, -Hh * .96, -W * .12, -Hh * .84); c.bezierCurveTo(-W * .62, -Hh * .72, -W * .90, -Hh * .44, -W * 1.06, -Hh * .02); c.fill();
      if (girl) { c.beginPath(); c.moveTo(W * .82, -Hh * .66); c.quadraticCurveTo(W * 1.1, -Hh * .78, W * 1.30, -Hh * .86); c.quadraticCurveTo(W * 1.12, -Hh * .62, W * .98, -Hh * .46); c.fill(); }
      c.strokeStyle = lid; c.lineWidth = 4; c.beginPath(); c.moveTo(-W * .30, Hh * 1.0); c.quadraticCurveTo(W * .32, Hh * 1.06, W * .78, Hh * .72); c.stroke();
      c.lineWidth = 4; c.globalAlpha = .7; c.beginPath(); c.moveTo(-W * .55, -Hh * 1.10); c.quadraticCurveTo(W * .25, -Hh * 1.42, W * .98, -Hh * .86); c.stroke(); c.globalAlpha = 1;
    }
    c.restore();
    /* brow: tilt follows the mood */
    const m = o.mood || 0, by = .580; c.strokeStyle = mixc(o.hair, '#3a1f1c', .62); c.lineWidth = girl ? 7 : 10; c.beginPath(); c.moveTo(X(s * .098), Y(by - .012 * m)); c.quadraticCurveTo(X(s * .185), Y(by + .030 - .002 * m), X(s * .272), Y(by + .004 + .010 * m)); c.stroke();
  }
  /* nose and mouth */
  c.strokeStyle = '#b8674e'; c.lineWidth = 5; c.beginPath(); c.moveTo(X(-.006), Y(.268)); c.quadraticCurveTo(X(.008), Y(.258), X(.016), Y(.268)); c.stroke();
  c.strokeStyle = '#8a3f33'; c.lineWidth = 6; const my = .176;
  if (o.mouth === 'open') { path([[-.042, my + .010], [-.02, my + .004], [.02, my + .004], [.042, my + .010], [.036, my - .034], [.016, my - .048], [0, my - .048], [-.016, my - .048], [-.036, my - .034], [-.042, my + .010]], 1); c.fillStyle = '#a8483f'; c.fill(); c.stroke(); c.fillStyle = '#f0958a'; c.beginPath(); c.ellipse(X(0), Y(my - .034), 20, 11, 0, 0, 7); c.fill(); }
  else if (o.mouth === 'firm') { c.beginPath(); c.moveTo(X(-.034), Y(my - .003)); c.quadraticCurveTo(X(0), Y(my + .004), X(.034), Y(my - .003)); c.stroke(); }
  else { c.beginPath(); c.moveTo(X(-.046), Y(my + .009)); c.quadraticCurveTo(X(0), Y(my - .021), X(.046), Y(my + .009)); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = true; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; return t;
}
g.LOOK = { paint, outline, face };
})(typeof window !== 'undefined' ? window : globalThis);
