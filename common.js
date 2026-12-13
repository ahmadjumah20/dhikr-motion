import * as THREE from 'three';
export {THREE};
export const W=720,H=1280,FPS=30;
const F='./node_modules/@fontsource/';
const css=`
@font-face{font-family:Man;font-weight:500;src:url(${F}manrope/files/manrope-latin-500-normal.woff2)}
@font-face{font-family:Man;font-weight:700;src:url(${F}manrope/files/manrope-latin-700-normal.woff2)}
@font-face{font-family:Man;font-weight:800;src:url(${F}manrope/files/manrope-latin-800-normal.woff2)}
@font-face{font-family:Amiri;font-weight:400;src:url(${F}amiri/files/amiri-arabic-400-normal.woff2)}
@font-face{font-family:Amiri;font-weight:700;src:url(${F}amiri/files/amiri-arabic-700-normal.woff2)}
@font-face{font-family:Mono;src:url(${F}jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2)}
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#03080d;font-family:Man,sans-serif}
canvas{position:absolute;inset:0}
#ov{position:absolute;inset:0;pointer-events:none}
.tag{position:absolute;top:70px;left:46px;font:15px Mono;letter-spacing:2.5px;color:#8fe6dc;border:1.5px solid rgba(143,230,220,.45);padding:7px 13px 6px;border-radius:7px;background:rgba(3,12,18,.55);text-transform:uppercase}
.cap{position:absolute;top:150px;padding:10px 0;left:30px;right:30px;text-align:center;color:#f4f8f6;text-shadow:0 2px 18px rgba(0,0,0,.75),0 0 2px rgba(0,0,0,.6)}
.cap .a{font-weight:500;font-size:33px;line-height:1.2}
.cap .b{font-weight:800;font-size:50px;line-height:1.12;margin-top:4px;letter-spacing:-.5px}
.cap em{font-style:normal;color:#ffcb7d}
.ar{position:absolute;left:30px;right:30px;text-align:center;font-family:Amiri;font-weight:700;font-size:64px;line-height:1.6;color:#ffe3ad;direction:rtl;text-shadow:0 0 28px rgba(255,190,90,.35),0 3px 14px rgba(0,0,0,.7)}
.en{position:absolute;left:44px;right:44px;text-align:center;font-weight:700;font-size:34px;line-height:1.3;color:#f4f8f6;text-shadow:0 2px 14px rgba(0,0,0,.8)}
.en em{font-style:normal;color:#ffcb7d}
.label{position:absolute;font-weight:700;font-size:21px;color:#fff;background:rgba(4,16,24,.86);border:1.5px solid rgba(255,255,255,.22);padding:7px 14px;border-radius:9px;display:flex;align-items:center;gap:10px;white-space:nowrap}
.label i{width:12px;height:12px;border-radius:50%;display:inline-block}
.handle{position:absolute;bottom:56px;left:0;right:0;text-align:center;font:700 19px Man;color:rgba(255,255,255,.5);letter-spacing:1px}
.ref{position:absolute;bottom:96px;left:0;right:0;text-align:center;font:500 14px Man;color:rgba(255,255,255,.45)}
.fade{position:absolute;inset:0;background:#000}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
export const ov=document.createElement('div');ov.id='ov';document.body.appendChild(ov);

export const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(W,H);renderer.setPixelRatio(1);document.body.prepend(renderer.domElement);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;

export const NOISE=`
float h13(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n3(p);p*=2.03;a*=.5;}return v;}`;

export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ease=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ramp=(t,a,b)=>clamp((t-a)/(b-a));
export const lerpV=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
// keyframe camera: keys=[[t,[px,py,pz],[lx,ly,lz]],...]
export function camKeys(cam,keys,t){
 let i=0;while(i<keys.length-1&&t>keys[i+1][0])i++;
 const k0=keys[i],k1=keys[Math.min(i+1,keys.length-1)];
 const u=k1===k0?0:ease((t-k0[0])/(k1[0]-k0[0]));
 cam.position.set(...lerpV(k0[1],k1[1],u));cam.lookAt(...lerpV(k0[2],k1[2],u));
}

// background quad with vignette + stars
export function makeBg(scene){
 const m=new THREE.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{c1:{value:new THREE.Color('#0b2a3a')},c2:{value:new THREE.Color('#02070c')},t:{value:0}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}`,
 fragmentShader:NOISE+`uniform vec3 c1,c2;uniform float t;varying vec2 v;void main(){float d=distance(v*vec2(1.,1.78),vec2(.5,.95));
 vec3 c=mix(c1,c2,smoothstep(0.,1.1,d));vec2 g=floor(v*vec2(360.,640.));float s=step(.996,h13(vec3(g,1.)));
 c+=s*(.35+.35*sin(t*2.+h13(vec3(g,2.))*30.))*(1.-d*.6);gl_FragColor=vec4(c,1.);}`});
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;q.renderOrder=-10;scene.add(q);return m;
}

// ---- overlay system ----
// captions: [t0,t1,lineA,lineB(with *word* for highlight)]
const hl=s=>s.replace(/\*(.+?)\*/g,'<em>$1</em>');
export function overlay(t,{tags,caps,ars,labels,handle,fades,extra}){
 let html='';
 const tag=tags.filter(x=>t>=x[0]&&t<x[1]).pop();
 if(tag){const a=Math.min(ramp(t,tag[0],tag[0]+.3),1-ramp(t,tag[1]-.3,tag[1]));html+=`<div class="tag" style="opacity:${a}">▸ ${tag[2]}</div>`;}
 for(const c of caps){if(t<c[0]||t>c[1])continue;
  const a=Math.min(ramp(t,c[0],c[0]+.22),1-ramp(t,c[1]-.18,c[1]));const y=(1-ease(ramp(t,c[0],c[0]+.35)))*18;
  html+=`<div class="cap" style="opacity:${a};transform:translateY(${y}px)">${c[2]?`<div class="a">${hl(c[2])}</div>`:''}<div class="b">${hl(c[3])}</div></div>`;}
 for(const c of (ars||[])){if(t<c[0]||t>c[1])continue;
  const a=Math.min(ramp(t,c[0],c[0]+.4),1-ramp(t,c[1]-.3,c[1]));const s=.94+.06*ease(ramp(t,c[0],c[0]+.6));
  html+=`<div class="ar" style="top:${c[4]||300}px;opacity:${a};transform:scale(${s})">${c[2]}</div><div class="en" style="top:${(c[4]||300)+150}px;opacity:${a}">${hl(c[3])}</div>`;}
 for(const l of (labels||[])){if(t<l[0]||t>l[1])continue;const a=Math.min(ramp(t,l[0],l[0]+.3),1-ramp(t,l[1]-.25,l[1]));
  html+=`<div class="label" style="left:${l[3]}px;top:${l[4]}px;opacity:${a};transform:translateY(${(1-ease(ramp(t,l[0],l[0]+.4)))*10}px)"><i style="background:${l[5]}"></i>${l[2]}</div>`;}
 if(extra)html+=extra(t);
 html+=`<div class="handle">${handle}</div>`;
 let f=0;for(const [a,b] of (fades||[])){ if(t>=a&&t<=b){const m=(a+b)/2;f=Math.max(f,1-Math.abs(t-m)/((b-a)/2));} }
 if(f>0)html+=`<div class="fade" style="opacity:${f}"></div>`;
 ov.innerHTML=html;
}

// canvas fingerprint texture
export function printTexture(kind='whorl',color='rgba(143,230,220,.95)',seed=1,lw=3.5){
 const pc=document.createElement('canvas');pc.width=pc.height=512;const x=pc.getContext('2d');x.translate(256,256);
 x.strokeStyle=color;x.lineWidth=lw;x.lineCap='round';
 const R=(a)=>Math.sin(a*seed*1.7+seed)*.5+.5;
 if(kind==='whorl'){for(let k=1;k<16;k++){x.beginPath();const end=Math.PI*2*(k<4?1:.8+.15*R(k));
  for(let a=0;a<=end;a+=.02){const rr=k*14*(1+.1*Math.sin(a*2+k*.3+seed))+(k>3?5*Math.sin(a*5+k+seed):0);x.lineTo(Math.cos(a+k*.4)*rr*.8,Math.sin(a+k*.4)*rr);}x.stroke();}}
 else{ // loop: hairpins
  for(let k=1;k<17;k++){x.beginPath();const r=k*12;const cy=-50+seed*2;
   for(let y=200;y>=cy;y-=4)x.lineTo(-r+6*Math.sin(y*.03+k),y);
   for(let a=Math.PI;a<=Math.PI*2;a+=.03)x.lineTo(Math.cos(a)*r,cy+Math.sin(a)*r*1.15);
   for(let y=cy;y<=200;y+=4)x.lineTo(r+6*Math.sin(y*.03+k+1),y);x.stroke();}
 }
 const tex=new THREE.CanvasTexture(pc);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

export function starPoints(n=300,spread=[8,14,6],col=0x9fdcff,size=.03){
 const g=new THREE.BufferGeometry();const a=[];for(let i=0;i<n;i++)a.push((Math.random()-.5)*spread[0],(Math.random()-.5)*spread[1],(Math.random()-.5)*spread[2]-1);
 g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
 return new THREE.Points(g,new THREE.PointsMaterial({color:col,size,transparent:true,opacity:.6,depthWrite:false}));
}

// gold 8-point star (rub el hizb) line
export function rubElHizb(r=1,col=0xffcb7d){
 const g=new THREE.Group();const mat=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.9});
 for(const off of [0,Math.PI/4]){const pts=[];for(let i=0;i<=4;i++){const a=off+i*Math.PI/2;pts.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0));}
  // squares
  const sq=[];for(let i=0;i<=4;i++){const a=off+Math.PI/4+i*Math.PI/2;sq.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0));}
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(sq),mat));}
 const c=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;c.push(new THREE.Vector3(Math.cos(a)*r*.42,Math.sin(a)*r*.42,0));}
 g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c),mat));
 const c2=[];for(let i=0;i<=96;i++){const a=i/96*Math.PI*2;c2.push(new THREE.Vector3(Math.cos(a)*r*1.18,Math.sin(a)*r*1.18,0));}
 g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c2),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.35})));
 return g;
}

export function outroHTML(t,t0,title,sub,handle){
 const a=ramp(t,t0,t0+.5);const s=.9+.1*ease(ramp(t,t0,t0+.7));
 return `<div style="position:absolute;inset:0;background:rgba(2,6,10,${.85*a})"></div>
 <div style="position:absolute;top:470px;left:0;right:0;text-align:center;opacity:${a};transform:scale(${s})">
 <div style="font:15px Mono;letter-spacing:3px;color:#8fe6dc">NEXT · PART 2</div>
 <div style="font:800 52px Man;color:#fff;margin-top:14px;line-height:1.1">${title}</div>
 <div style="font:500 26px Man;color:rgba(255,255,255,.65);margin-top:16px">${sub}</div>
 <div style="margin:46px auto 0;display:inline-flex;align-items:center;gap:14px;background:#f4efe4;color:#0b1b25;border-radius:40px;padding:12px 26px 12px 14px;font:700 22px Man">
 <span style="width:38px;height:38px;border-radius:50%;background:#0b2a3a;display:inline-block;box-shadow:inset 0 0 0 3px #ffcb7d"></span>${handle}
 <span style="background:#ffcb7d;color:#2a1a05;border-radius:20px;padding:6px 16px;font-size:18px">Follow</span></div></div>`;
}
export async function loadFonts(){await Promise.all(['500 20px Man','700 20px Man','800 20px Man','700 20px Amiri','400 20px Amiri','20px Mono'].map(f=>document.fonts.load(f,'aبَ')));}
export function mihrab(r=1,col=0xffcb7d,op=.9){
 const g=new THREE.Group();const mat=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op,toneMapped:false});
 const arch=(w,h,k)=>{const pts=[];const sh=h*.55; // straight sides height
  pts.push(new THREE.Vector3(-w,-h*.6,0),new THREE.Vector3(-w,-h*.6+sh,0));
  const y0=-h*.6+sh,top=h*.6;
  for(let i=0;i<=40;i++){const u=i/40;pts.push(new THREE.Vector3(-w*(1-u)+(-w*.05)*u*0, y0+(top-y0)*Math.sin(u*Math.PI/2)*(1-.15*(1-u))*k+ (u*u)*(top-y0)*(1-k),0));pts[pts.length-1].x=-w*Math.cos(u*Math.PI/2*1.0)*(1-u*.0);}
  const half=pts.slice();const right=half.slice().reverse().map(p=>new THREE.Vector3(-p.x,p.y,0));
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(half.concat(right)),mat);};
 g.add(arch(r*.9,r*2.2,1));g.add(arch(r*.72,r*1.8,1));
 const base=[new THREE.Vector3(-r*1.15,-r*1.32,0),new THREE.Vector3(r*1.15,-r*1.32,0)];g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(base),mat));
 // hanging lamp
 const lp=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;lp.push(new THREE.Vector3(Math.cos(a)*r*.13,Math.sin(a)*r*.17-r*.05,0));}
 g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(lp),mat));
 g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,r*.12,0),new THREE.Vector3(0,r*1.05,0)]),mat));
 const glow=new THREE.Mesh(new THREE.CircleGeometry(r*.11,32),new THREE.MeshBasicMaterial({color:0xffd58a,transparent:true,opacity:.9}));glow.position.y=-r*.05;g.add(glow);
 return g;}
