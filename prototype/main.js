// Throwaway: one monastery, ruin <-> whole, and "how do we know". Hold Space to raise it. ?r=0..1&know=0..1&cam=court|gate|cell|above&hour=dawn|night
import * as T from 'three';
const q=new URLSearchParams(location.search);
// How sure: 0 excavated, 1 a witness wrote it, 2 similar sites, 3 our guess
const EXC=0,WIT=1,SIM=2,GUESS=3;
const P=[],N=[],I=[],A=[],C=[];let count=0;
const col=c=>{const k=new T.Color(c);return[k.r,k.g,k.b]};
const BRICK=col('#b98468'),PLASTER=col('#e6d8bf'),WOOD=col('#a4553f'),TILE=col('#b0785c'),STONE=col('#8f897c'),EARTH=col('#8a7350');
/** kind: 0 brick, 1 plain, 2 lamp */
function box(x0,x1,y0,y1,z0,z1,sure,c,ruin=0,kind=0){count++;const F=[[1,0,0,x1,y0,z0,0,1,0,0,0,1],[-1,0,0,x0,y0,z1,0,1,0,0,0,-1],[0,1,0,x0,y1,z1,1,0,0,0,0,-1],[0,-1,0,x0,y0,z0,1,0,0,0,0,1],[0,0,1,x0,y0,z1,1,0,0,0,1,0],[0,0,-1,x1,y0,z0,-1,0,0,0,1,0]];
 const d=[x1-x0,y1-y0,z1-z0];for(const f of F){const b=P.length/3;const u=[f[6]*d[0],f[7]*d[1],f[8]*d[2]],v=[f[9]*d[0],f[10]*d[1],f[11]*d[2]];const o=[f[3],f[4],f[5]];
 for(const[s,t]of[[0,0],[1,0],[1,1],[0,1]]){P.push(o[0]+s*u[0]+t*v[0],o[1]+s*u[1]+t*v[1],o[2]+s*u[2]+t*v[2]);N.push(f[0],f[1],f[2]);A.push(sure,ruin,kind);C.push(...c)}
 const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const ok=n[0]*f[0]+n[1]*f[1]+n[2]*f[2]>0;ok?I.push(b,b+1,b+2,b,b+2,b+3):I.push(b,b+2,b+1,b,b+3,b+2)}}
const PITCH=4.4,NC=9,VER=2.8,CELL=3.1,INNER=1.1,OUTER=2,H=3.6,FLOORS=3;
const court=PITCH*NC/2-VER,ver=PITCH*NC/2,in1=ver+INNER,in2=in1+CELL,out=in2+OUTER;
// One arm, built along +x at z = +ver.., then turned to its side.
function arm(turn,mid){const R=(a,b,y0,y1,c,d,...r)=>{const m=[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0]][turn];const p=[a,c],s=[b,d];const g=v=>[m[0]*v[0]+m[1]*v[1],m[2]*v[0]+m[3]*v[1]];const e=g(p),f=g(s);box(Math.min(e[0],f[0]),Math.max(e[0],f[0]),y0,y1,Math.min(e[1],f[1]),Math.max(e[1],f[1]),...r)};
 for(let l=0;l<FLOORS;l++){const y=l*H,w=l?SIM:EXC,r=l?0:1,top=y+H-.3;const wall=l===2?WIT:w;
  if(!(mid==='gate'&&l===0))R(-out,out,y,top,in2,out,wall,BRICK,r);else{R(-out,-1.6,y,top,in2,out,EXC,BRICK,r);R(1.6,out,y,top,in2,out,EXC,BRICK,r);R(-1.6,1.6,y+2.5,top,in2,out,SIM,BRICK,0)}
  for(let i=0;i<=NC;i++){const x=-ver+i*PITCH;R(x-.55,x+.55,y,top,in1-.02,in2,wall,BRICK,r)}
  for(let i=0;i<NC;i++){const x=-ver+(i+.5)*PITCH,open=mid&&i===(NC-1)/2,dw=open?1.4:.5;R(x-PITCH/2,x-dw,y,top,ver,in1,wall,PLASTER,r);R(x+dw,x+PITCH/2,y,top,ver,in1,wall,PLASTER,r);R(x-dw,x+dw,y+2.1,top,ver,in1,l?SIM:SIM,PLASTER,0);
   if(!open){R(x-1.5,x-.4,y,y+.45,in2-1,in2,l?SIM:EXC,BRICK,l?0:.45);const lamp=(i*7+l*3+turn*5)%4===0;if(lamp)R(x+.7,x+.85,y+1.2,y+1.35,ver-.12,ver,GUESS,col('#ffc46b'),0,2)}}
  R(-out,out,top,y+H,ver-VER-.3,out,SIM,WOOD,0,1);
  for(let i=0;i<=NC;i++){const x=-court+i*(2*court/NC);R(x-.17,x+.17,y+(l?0:.25),top,ver-VER,ver-VER+.34,WIT,WOOD,0,1);if(!l)R(x-.32,x+.32,0,.28,ver-VER-.1,ver-VER+.5,EXC,STONE,.28,1);if(l&&i<NC){const e=x+2*court/NC;R(x,e,y+.8,y+.92,ver-VER+.1,ver-VER+.24,WIT,WOOD,0,1);for(let k=1;k<7;k++){const px=x+(e-x)*k/7;R(px-.04,px+.04,y,y+.8,ver-VER+.13,ver-VER+.21,GUESS,WOOD,0,1)}}}
 }
 const top=FLOORS*H;for(let k=0;k<9;k++){const a=court-.9+k*((out-court+1.3)/9),h=top+(k<5?k:8-k)*.42;R(-a-.8,a+.8,h,h+.3,a,a+.95,WIT,TILE,0,1)}
}
arm(0);arm(1,'shrine');arm(2);arm(3,'gate');
box(-out,out,-.3,0,-out,out,EXC,BRICK,0);box(-1.2,1.2,0,.5,-1.2,1.2,EXC,BRICK,.5);// ground, well kerb
box(ver+.6,ver+3,0,.9,-1.2,1.2,EXC,STONE,.9,1);
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('info',new T.Float32BufferAttribute(A,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
const U={rise:{value:0},know:{value:0},eye:{value:new T.Vector3()},night:{value:q.get('hour')==='night'?1:0}};
const NOISE=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const CUT=`float ruinTop=vInfo.y>0.?(vInfo.y<1.?vInfo.y+.01:1.0+2.2*n2(vW.xz*.16+7.)*n2(vW.xz*.5+3.)+.35*n2(vW.xz*1.6)):-1.;
 float far=min(distance(vW.xz,eye.xz)/50.,1.);float r=clamp(rise*2.-far,0.,1.);r=r*r*(3.-2.*r);float cut=mix(max(ruinTop,0.),13.5,r);
 cut=floor(cut/.075)*.075; if(vW.y>cut+.002&&vW.y>.001)discard;`;
const patch=(m,main)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('void main() {','attribute vec3 info;varying vec3 vInfo;varying vec3 vW;varying vec3 vN2;void main() {vInfo=info;vW=(modelMatrix*vec4(position,1.)).xyz;vN2=normal;');
 s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform float rise,know,night;uniform vec3 eye;varying vec3 vInfo;varying vec3 vW;varying vec3 vN2;${NOISE} void main() {${CUT}`);
 if(main)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 uvw=abs(vN2.y)>.5?vW.xz:(abs(vN2.x)>.5?vW.zy:vW.xy);
  if(vInfo.z<.5){vec2 b=vec2(uvw.x/.3,uvw.y/.075);b.x+=.5*mod(floor(b.y),2.);vec2 id=floor(b),f=fract(b);float fade=clamp(1.-distance(vW,eye)/26.,0.,1.);float j=min(smoothstep(0.,.06,f.x),smoothstep(0.,.18,f.y));diffuseColor.rgb*=mix(1.,.72+.28*j,fade)*(.86+.28*h2(id));diffuseColor.rgb*=.8+.35*n2(uvw*.7);}
  diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,1.4,mod(vW.y,3.6)+(vW.y<.02?1.4:0.)));
  // how do we know: a different hand-drawn mark for each, not only a colour
  float d=min(fwidth(uvw.x)+fwidth(uvw.y),.2);vec3 pap=vec3(.93,.87,.74);vec3 k;float ink;
  if(vInfo.x<.5){k=vec3(.60,.17,.09);ink=1.;}
  else if(vInfo.x<1.5){k=vec3(.07,.30,.36);ink=.35+.65*(1.-smoothstep(.0,.06+d,abs(fract((uvw.x+uvw.y)*2.2)-.5)));}
  else if(vInfo.x<2.5){k=vec3(.55,.42,.12);vec2 c=fract(uvw*3.)-.5;ink=.18+.82*(1.-smoothstep(.2,.2+d*3.,length(c)));}
  else{k=vec3(.45,.42,.40);ink=.1;}
  vec3 drawn=mix(pap,k,ink);`)
 .replace('#include <opaque_fragment>',`if(!gl_FrontFacing&&vInfo.z<.5){vec3 v=normalize(vW-cameraPosition);vec3 top=vW-v*((vW.y-cut)/v.y);vec2 b=top.xz/vec2(.3,.17);b.x+=.5*mod(floor(b.y),2.);vec2 id=floor(b);outgoingLight=vColor.rgb*(night>.5?.10:.62)*(.75+.4*h2(id));}
  outgoingLight=mix(outgoingLight,drawn*(.62+.38*clamp(dot(vN2,normalize(vec3(.4,.8,.3))),0.,1.)),know);
  float edge=smoothstep(.5,.0,cut-vW.y)*step(.01,r)*step(r,.985)*step(vW.y,13.);outgoingLight+=vec3(1.,.62,.22)*edge*.9;
  if(vInfo.z>1.5)outgoingLight=mix(vec3(1.7,1.05,.45),outgoingLight,know*.8);
  #include <opaque_fragment>`)}};
const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});patch(mat,true);
const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;const dep=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});patch(dep,false);mesh.customDepthMaterial=dep;
const scene=new T.Scene();scene.add(mesh);
const land=new T.Mesh(new T.PlaneGeometry(900,900).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#6d7146'}));land.position.y=-.32;land.receiveShadow=true;scene.add(land);
const night=q.get('hour')==='night';const sky=new T.Color(night?'#1b2440':'#e9b98c');scene.background=sky;scene.fog=new T.Fog(sky,30,210);
scene.add(new T.HemisphereLight(night?'#5a6a9a':'#cfd3ea',night?'#2a2018':'#a98a6c',night?2.6:3.0));const sun=new T.DirectionalLight(night?'#8fa3d8':'#ffb06a',night?1.1:5);sun.position.set(-38,30,44);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,far:180});sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;scene.add(sun);
if(night)for(const[x,z]of[[-15,-15],[15,12],[-14,14]]){const l=new T.PointLight('#ffb35c',130,30);l.position.set(x,2,z);scene.add(l)}
const cam=new T.PerspectiveCamera(innerWidth<innerHeight?75:62,1,.1,600);const V={court:[-15.6,1.55,-18.6,6,2.5,6],corner:[15,1.55,15.5,-17,2.6,17.5],gate:[-court-1,1.55,.4,20,3.2,-1],cell:[-1.2,1.5,ver+2.6,2.2,2.4,-20],above:[-40,30,40,0,2,0]}[q.get('cam')||'court'];cam.position.set(...V.slice(0,3));cam.lookAt(...V.slice(3));
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.shadowMap.enabled=true;gl.toneMapping=T.AgXToneMapping;gl.toneMappingExposure=night?1.5:1.25;document.body.append(gl.domElement);
const size=()=>{gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
let want=0;U.rise.value=+(q.get('r')||0);U.know.value=+(q.get('know')||0);U.eye.value.copy(cam.position);addEventListener('keydown',e=>e.code==='Space'&&(want=1));addEventListener('keyup',e=>e.code==='Space'&&(want=0));
let last=performance.now(),frames=0,t0=last;(function loop(now){const dt=Math.min(.05,(now-last)/1000)||0;last=now;if(!q.has('r'))U.rise.value+=(want?1:-1)*dt/7,U.rise.value=Math.max(0,Math.min(1,U.rise.value));gl.render(scene,cam);frames++;window.stat={boxes:count,tris:I.length/3,calls:gl.info.render.calls,ms:(now-t0)/frames,outer:out*2,court:court*2};requestAnimationFrame(loop)})(last);
