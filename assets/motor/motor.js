// ===================================================================================
// MOTOR POV "cara de desenho" — three.js: cores chapadas + contorno preto + olho de peixe + grão.
// Genérico: NÃO vem com cenário nem personagens prontos. Cada estúdio monta os seus numa "cena" (cena_*.js).
// Montagem:  (echo "window.POV_T=<seg>;window.POV_CONTATO='Nome';"; cat motor.js cena_x.js) > vidNN.js
// Coordenadas: V(x,y,z) com z PRA FRENTE (convertido p/ three). Câmera: setCam({x,y,z,yaw,pitch,f}).
// ===================================================================================
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
THREE.ColorManagement.enabled=false;
const T=window.POV_T||70;
// VISUAL em parâmetros (o mesmo motor faz estilos diferentes). window.VISUAL = nome de um preset ou objeto.
const VISUAIS={
 desenho_contorno:{sombra:'toon',contorno:3.2,lente:.45,grao:.045,vinheta:.6,ceu:'#000',luz_amb:.8},
 lowpoly_claro:{sombra:'facetado',contorno:0,lente:.04,grao:0,vinheta:.1,ceu:'#c9d3d8',luz_amb:1.08,sol:[.4,.8,.45],ceu_luz:'#f4f7ff',chao_luz:'#9aa3a8'},
 chapado_2d:{sombra:'chapado',contorno:2.6,lente:0,grao:0,vinheta:0,ceu:'#ffffff',luz_amb:1},
 manequim_sol:{sombra:'facetado',contorno:0,lente:.1,grao:.015,vinheta:.25,ceu:'#ffe6c2',luz_amb:1,sol:[-.4,.85,.35],ceu_luz:'#fff6e8',chao_luz:'#b59a6a'}};
const VIS=Object.assign({},VISUAIS.desenho_contorno,typeof window.VISUAL==='string'?VISUAIS[window.VISUAL]:(window.VISUAL||{}));
const SX0=-190,SY0=-310,SWD=1100,SHT=1900,RES=1.5,RW=SWD*RES,RH_=SHT*RES;
// ---------------- renderer / targets ----------------
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(1080,1920,false);
R.outputColorSpace=THREE.LinearSRGBColorSpace;R.domElement.style.cssText='position:absolute;left:0;top:0;width:720px;height:1280px;z-index:5';document.body.appendChild(R.domElement);
const OV=document.createElement('div');OV.id='ovl';OV.style.cssText='left:0;top:0;width:720px;height:1280px;overflow:hidden;z-index:6';document.body.appendChild(OV);
const rtC=new THREE.WebGLRenderTarget(RW,RH_,{samples:4});
const rtN=new THREE.WebGLRenderTarget(RW,RH_,{depthTexture:new THREE.DepthTexture(RW,RH_,THREE.UnsignedIntType),minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const scene=new THREE.Scene();scene.background=new THREE.Color(VIS.ceu);
const camera=new THREE.PerspectiveCamera(60,SWD/SHT,.07,40);camera.rotation.order='YXZ';scene.add(camera);
// ---------------- materiais ----------------
const LIGHT={pos:{value:new THREE.Vector3(0,2.3,-.95)},tint:{value:new THREE.Color(1,1,1)},amb:{value:VIS.luz_amb},moon:{value:0},mode:{value:{toon:0,facetado:1,chapado:2}[VIS.sombra]??0},sun:{value:new THREE.Vector3(...(VIS.sol||[.4,.8,.4])).normalize()},sky:{value:new THREE.Color(VIS.ceu_luz||'#ffffff')},gnd:{value:new THREE.Color(VIS.chao_luz||'#808080')}};
let IDN=1;
const TOON_V=`varying vec3 vN;varying vec3 vW;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const TOON_F=`uniform vec3 col;uniform sampler2D map;uniform float useMap,emis,shade;uniform vec3 pos;uniform vec3 tint;uniform float amb,moon,mode;uniform vec3 sun,sky,gnd;varying vec3 vN;varying vec3 vW;varying vec2 vUv;
void main(){vec3 c=col;if(useMap>.5){vec4 t=texture2D(map,vUv);c*=t.rgb;}
 if(emis>.5||mode>1.5){gl_FragColor=vec4(c,1.);return;}
 if(mode>.5){vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));vec3 hem=mix(gnd,sky,fn.y*.5+.5);float df=max(0.,dot(fn,sun));vec3 L=pos-vW;float d=length(L);float pl=max(0.,dot(fn,L/d))*clamp(1.-d/6.,0.,1.);
  gl_FragColor=vec4(c*(hem*.78+vec3(.36)*df+vec3(.18)*pl)*mix(vec3(1.),tint,.35)*amb,1.);return;}
 vec3 L=pos-vW;float d=length(L);float ndl=dot(normalize(vN),L/d);if(!gl_FrontFacing)ndl=-ndl;
 float s=mix(shade,1.,smoothstep(-.05,.12,ndl));float att=mix(.72,1.,clamp(1.-(d-1.)/4.,0.,1.));
 vec3 lit=c*s*att*tint;vec3 mo=c*vec3(.35,.42,.7)*(.55+.45*s);gl_FragColor=vec4(mix(lit,mo,moon),1.);}`;
const NRM_V=`varying vec3 vn;void main(){vn=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const NRM_F=`uniform float id;varying vec3 vn;void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(n*.5+.5,id/255.);}`;
const texCache={};
function mat(color,o={}){const m=new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(color)},map:{value:o.map||null},useMap:{value:o.map?1:0},emis:{value:o.emis?1:0},shade:{value:o.shade??.8},mode:LIGHT.mode,sun:LIGHT.sun,sky:LIGHT.sky,gnd:LIGHT.gnd,pos:LIGHT.pos,tint:LIGHT.tint,amb:LIGHT.amb,moon:LIGHT.moon},vertexShader:TOON_V,fragmentShader:TOON_F,side:o.side??THREE.FrontSide,transparent:!!o.transparent});
 if(o.transparent){m.uniforms.col.value=new THREE.Color(color);m.fragmentShader=TOON_F.replace('gl_FragColor=vec4(mix(lit,mo,moon),1.);','gl_FragColor=vec4(mix(lit,mo,moon),'+(o.alpha??.3).toFixed(2)+');')}
 return m}
function nmat(id,side){return new THREE.ShaderMaterial({uniforms:{id:{value:id%250+1}},vertexShader:NRM_V,fragmentShader:NRM_F,side:side??THREE.FrontSide})}
// mesh helper: id groups -> outline between different ids
function mesh(geo,color,o={}){const m=new THREE.Mesh(geo,o.material||mat(color,o));const id=o.id??(IDN++);m.userData.nm=o.noLine?null:nmat(id,o.side);m.userData.cm=m.material;if(o.noLine)m.userData.skipN=true;return m}
function add(parent,m,p=[0,0,0],r=[0,0,0],s){m.position.set(...p);m.rotation.set(...r);if(s)m.scale.set(...(Array.isArray(s)?s:[s,s,s]));parent.add(m);return m}
// canvas textures
function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}t.userData={c,g,draw};return t}
// coords: world z "pra frente" (meu antigo) -> three -z
const V=(x,y,z)=>new THREE.Vector3(x,y,-z);
// ---------------- pós: contorno + olho de peixe + grão ----------------
const post=new THREE.ShaderMaterial({uniforms:{tC:{value:rtC.texture},tN:{value:rtN.texture},tD:{value:rtN.depthTexture},cam:{value:new THREE.Vector4(0,0,0,1)},K:{value:VIS.lente},vig:{value:VIS.vinheta},gr:{value:VIS.grao},seed:{value:0},
 grade:{value:new THREE.Vector3(1,1,1)},lift:{value:new THREE.Vector3(0,0,0)},flash:{value:0},near:{value:.07},far:{value:40},lw:{value:VIS.contorno}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D tC,tN,tD;uniform vec4 cam;uniform float K,vig,seed,flash,near,far,lw,gr;uniform vec3 grade,lift;
 const vec2 RS=vec2(${RW}.,${RH_}.);
 float LD(vec2 uv){float z=texture2D(tD,uv).x;return near*far/(far-z*(far-near));}
 float edge(vec2 uv){vec2 px=1./RS;vec4 c0=texture2D(tN,uv);float d0=LD(uv);vec3 n0=c0.xyz*2.-1.;float e=0.;
  for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 o=vec2(cos(a),sin(a))*lw*px;vec4 c1=texture2D(tN,uv+o);vec4 c2=texture2D(tN,uv-o);
   float d1=LD(uv+o),d2=LD(uv-o);float lap=abs(d1+d2-2.*d0)/d0;e=max(e,smoothstep(.02,.05,lap));
   e=max(e,smoothstep(.12,.3,1.-dot(n0,c1.xyz*2.-1.)));
   if(abs(c1.w-c0.w)>.002)e=max(e,1.);
   float dd=(d1-d0)/d0;if(dd>.08&&i<8)e=max(e,1.);}
  return e;}
 void main(){vec2 p=vec2(v.x*720.,(1.-v.y)*1280.)-vec2(360.,640.);float r2=dot(p,p)/538756.;vec2 q=p*(1.+K*r2)/cam.w;float c=cos(cam.z),s=sin(cam.z);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);
  vec2 sp=q+vec2(360.,640.)+cam.xy;vec2 uv=(sp-vec2(${SX0}.,${SY0}.))/vec2(${SWD}.,${SHT}.);uv.y=1.-uv.y;
  vec3 col=texture2D(tC,uv).rgb;if(lw>.01){float e=edge(uv);col=mix(col,vec3(.10,.078,.067),e);}
  col=col*grade+lift;float n=fract(sin(dot(floor(v*vec2(1080.,1920.))+seed,vec2(12.9898,78.233)))*43758.5453);col+=(n-.5)*gr;
  float d=length(p/vec2(430.,760.));col*=1.-vig*smoothstep(.45,1.25,d);col=mix(col,vec3(1.,.97,.9),flash);
  if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)col=vec3(0.);gl_FragColor=vec4(col,1.);}`,depthTest:false,depthWrite:false});
const postScene=new THREE.Scene();const postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));
const GLOWS=[];// objetos só da passada de cor
function renderAll(){
 R.setRenderTarget(rtC);R.render(scene,camera);
 if(VIS.contorno<=.01){R.setRenderTarget(null);R.render(postScene,postCam);return}
 const hid=[];scene.traverse(o=>{if(o.isMesh||o.isSprite){if(o.userData.skipN||!o.userData.nm){if(o.visible){o.visible=false;hid.push(o)}}else o.material=o.userData.nm}});
 const bg=scene.background;scene.background=new THREE.Color(.5,.5,1);
 R.setRenderTarget(rtN);R.render(scene,camera);scene.background=bg;
 scene.traverse(o=>{if(o.isMesh&&o.userData.cm)o.material=o.userData.cm});for(const o of hid)o.visible=true;
 R.setRenderTarget(null);R.render(postScene,postCam)}
function setCam(c){// c: x,y,z(antigo),yaw,pitch,f,roll
 camera.position.copy(V(c.x,c.y,c.z));camera.rotation.set(c.pitch,-c.yaw,c.roll||0);camera.fov=2*Math.atan((SHT/2)/c.f)*180/Math.PI;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
const W={};
function B(x0,x1,y0,y1,z0,z1,color,o={}){const g=o.round?new RoundedBoxGeometry(x1-x0,y1-y0,z1-z0,2,o.round):new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);const m=mesh(g,color,o);m.position.copy(V((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));(o.parent||scene).add(m);return m}
function Cyl(rt,rb,h,color,pos,o={}){const m=mesh(new THREE.CylinderGeometry(rt,rb,h,o.seg||24,1,!!o.open),color,o);m.position.copy(V(...pos));if(o.rot)m.rotation.set(...o.rot);(o.parent||scene).add(m);return m}
const lerp=(a,b,k)=>a+(b-a)*Math.max(0,Math.min(1,k));
const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
// texturas neutras usadas pelo molde de personagem (troque à vontade)
const INKC='#1a1411';const TX={};
TX.dress=ctex(128,128,(g,w,h)=>{g.fillStyle='#3b4a6b';g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<9;i++){g.beginPath();g.arc((i*37)%w+8,(i*53)%h+8,4,0,7);g.fill()}},[4,3]);
TX.apron=ctex(256,128,(g,w,h)=>{g.fillStyle='#f1e5c6';g.fillRect(0,0,w,h);g.fillStyle='#c0392b';g.fillRect(0,h-16,w,10)});
function capsule(r,len,color,o={}){const g=new THREE.CapsuleGeometry(r,len,6,14);g.translate(0,-len/2,0);return mesh(g,color,o)}// pendurada pra baixo a partir da origem
function criarPersonagem(cfg={}){const S={},C=Object.assign({skin:'#d9a07a',hair:'#3a2a20',card:'#5b7fb0',dress:'#3b4a6b',stock:'#4a4a55',shoe:'#2a1f1a',pants:'#3b4a6b',brow:'#3a2a20'},cfg.C||{});const man=cfg.saia===undefined?true:!cfg.saia;S.man=man;S.avental=!!cfg.avental;const OC=!!cfg.oculos,FOFO=cfg.cabelo==='fofo'||cfg.cabelo==='coque';
 const root=new THREE.Group();scene.add(root);S.root=root;S.scale=cfg.scale||1;root.scale.setScalar(S.scale);
 const hips=add(root,new THREE.Group(),[0,.88,0]);S.hips=hips;
 // skirt + apron
 const sp=[[.15,0],[.17,-.08],[.2,-.28],[.235,-.48],[.24,-.5],[.0,-.5]].map(([r,y])=>new THREE.Vector2(r,y));
 S.skirt=add(hips,mesh(new THREE.LatheGeometry(sp,32),'#fff',{map:cfg.estampa||TX.dress,id:61}),[0,.02,0],[0,0,0],[1,1,.85]);
 S.apron=add(hips,mesh(new THREE.CylinderGeometry(.168,.215,.42,24,1,true,-1,2),'#fff',{map:TX.apron,id:62,side:THREE.DoubleSide}),[0,-.2,.012],[0,0,0],[1,1,.9]);
 // legs
 for(const sd of[-1,1]){const th=add(hips,new THREE.Group(),[sd*.075,-.02,0]);add(th,capsule(man?.068:.075,.36,man?C.pants:C.dress,{id:61}));const kn=add(th,new THREE.Group(),[0,-.44,0]);add(kn,capsule(man?.055:.04,.36,man?C.pants:C.stock,{id:63}));
  const an=add(kn,new THREE.Group(),[0,-.42,0]);add(an,mesh(new THREE.SphereGeometry(.05,16,10),C.shoe,{id:64}),[0,-.01,.035],[0,0,0],[1,.7,1.7]);S[sd<0?'thL':'thR']=th;S[sd<0?'knL':'knR']=kn}
 // torso
 const spine=add(hips,new THREE.Group(),[0,.02,0]);S.spine=spine;
 const tp=[[.0,0],[.14,0],[.155,.08],[.165,.2],[.17,.31],[.14,.38],[.07,.42],[0,.425]].map(([r,y])=>new THREE.Vector2(r,y));
 add(spine,mesh(new THREE.LatheGeometry(tp,32),cfg.map?'#fff':C.card,{id:65,map:cfg.map}),[0,0,0],[0,0,0],man?[1.12,1,.82]:[1,1,.78]);
 if(!man){add(spine,mesh(new THREE.CylinderGeometry(.045,.012,.3,3),'#3d5f95',{id:66}),[0,.25,.112],[-.1,Math.PI,0],[1,1,.2]);
 for(const y of[.1,.18,.26])add(spine,mesh(new THREE.SphereGeometry(.011,8,6),'#e9d9a6',{id:67}),[.05,y,.125]);
 add(spine,mesh(new THREE.BoxGeometry(.012,.04,.008),'#d9b648',{id:68}),[0,.28,.135]);add(spine,mesh(new THREE.BoxGeometry(.028,.01,.008),'#d9b648',{id:68}),[0,.29,.135]);}
 else{add(spine,mesh(new THREE.CylinderGeometry(.06,.02,.12,3),'#2a1f1a',{id:66}),[0,.37,.105],[-.15,Math.PI,0],[1,1,.25]);for(const y of[.12,.22,.32])add(spine,mesh(new THREE.SphereGeometry(.009,8,6),'#ddd',{id:67}),[0,y,.14]);}
 // neck/head
 const neck=add(spine,new THREE.Group(),[0,.41,0]);S.neck=neck;add(neck,mesh(new THREE.CylinderGeometry(.04,.045,.08,14),'#c4865c',{id:69}),[0,.03,0]);
 const head=add(neck,new THREE.Group(),[0,.15,.0],[0,0,0],1.18);S.head=head;
 add(head,mesh(new THREE.SphereGeometry(.11,32,24),C.skin,{id:70}),[0,0,0],[0,0,0],[1,1.12,1]);
 for(const sd of[-1,1]){add(head,mesh(new THREE.SphereGeometry(.026,12,10),C.skin,{id:71}),[sd*.107,-.005,-.005],[0,0,0],[.5,1,.8]);if(cfg.brincos)add(head,mesh(new THREE.SphereGeometry(.009,8,6),'#e8c34a',{id:72}),[sd*.11,-.04,.0])}
 if(cfg.barba)add(head,mesh(new THREE.SphereGeometry(.104,28,16,0,Math.PI*2,Math.PI*.55,Math.PI*.45),cfg.barba===true?'#6b4a36':cfg.barba,{id:89}),[0,-.003,.006],[0,0,0],[1.02,1.12,1.02]);
 S.eyes=[];S.pupils=[];S.brows=[];
 for(const sd of[-1,1]){const eg=add(head,new THREE.Group(),[sd*.043,.012,.088]);const eb=add(eg,mesh(new THREE.SphereGeometry(.034,20,14),'#ffffff',{id:73+(sd>0?1:0)}),[0,0,0],[0,0,0],[1,1.1,.55]);S.eyes.push(eb);
  const pu=add(eg,mesh(new THREE.SphereGeometry(.016,12,8),'#1a1411',{id:75,shade:1}),[0,0,.014],[0,0,0],[1,1,.4]);S.pupils.push(pu);
  if(OC){add(head,mesh(new THREE.TorusGeometry(.039,.0045,8,28),'#2a2420',{id:76}),[sd*.043,.012,.112]);
  add(head,mesh(new THREE.BoxGeometry(.005,.005,.1),'#2a2420',{id:76}),[sd*.08,.016,.065],[0,sd*.25,0]);}
  const br=add(head,new THREE.Group(),[sd*.045,.064,.1]);add(br,mesh(new THREE.CapsuleGeometry(man?.011:.008,.04,4,8),C.brow,{id:77}),[0,0,0],[0,0,Math.PI/2]);S.brows.push(br)}
 if(OC)add(head,mesh(new THREE.CylinderGeometry(.004,.004,.012,6),'#2a2420',{id:76}),[0,.014,.118],[0,0,Math.PI/2]);
 add(head,mesh(new THREE.SphereGeometry(.019,12,10),'#d89670',{id:78}),[0,-.022,.108]);
 S.mouth=add(head,new THREE.Group(),[0,-.062,.094]);S.mClosed=add(S.mouth,mesh(new THREE.CapsuleGeometry(.0045,.032,4,8),'#5a2a20',{id:79}),[0,0,0],[0,0,Math.PI/2]);
 S.mOpen=add(S.mouth,mesh(new THREE.SphereGeometry(.02,16,10),'#5a1c1c',{id:79,shade:1}),[0,-.004,0],[0,0,0],[1,.6,.45]);
 S.teeth=add(S.mOpen,mesh(new THREE.BoxGeometry(.022,.005,.006),'#fff',{id:80}),[0,.012,.008]);
 // wrinkles (smile lines)
 if(cfg.rugas)for(const sd of[-1,1])add(head,mesh(new THREE.CapsuleGeometry(.0025,.025,3,6),'#c4865c',{id:81}),[sd*.034,-.05,.094],[0,0,sd*.35]);
 // hair: cloud of spheres (top/back/sides) + bun
 const hp=[[0,.085,.02,.05],[-.05,.075,.03,.045],[.05,.075,.03,.045],[-.08,.04,.0,.045],[.08,.04,.0,.045],[-.09,.0,-.03,.04],[.09,.0,-.03,.04],[0,.07,-.06,.06],[-.06,.05,-.06,.05],[.06,.05,-.06,.05],[-.075,-.02,-.06,.045],[.075,-.02,-.06,.045],[0,.0,-.09,.055],[-.03,.1,-.02,.045],[.03,.1,-.02,.045],[-.1,.03,.03,.03],[.1,.03,.03,.03]];
 if(FOFO){for(const[x,y,z,r]of hp)add(head,mesh(new THREE.SphereGeometry(r,16,12),C.hair,{id:82}),[x,y+.012,z]);
 if(cfg.cabelo==='coque')add(head,mesh(new THREE.SphereGeometry(.058,18,14),C.hair,{id:83}),[0,.15,-.03]);}
 else if(cfg.cabelo!=='careca'){add(head,mesh(new THREE.SphereGeometry(.118,28,16,0,Math.PI*2,0,Math.PI*.5),C.hair,{id:82}),[0,.012,-.008],[-.25,0,0],[1.02,1.0,1.05]);
  for(const[x,y,z]of[[-.05,.1,.06],[.0,.11,.07],[.05,.1,.06],[-.09,.05,.03],[.09,.05,.03]])add(head,mesh(new THREE.SphereGeometry(.035,12,10),C.hair,{id:82}),[x,y,z]);}
 // arms
 for(const sd of[-1,1]){const sh=add(spine,new THREE.Group(),[sd*.165,.355,0]);add(sh,mesh(new THREE.SphereGeometry(.047,14,10),C.card,{id:84+(sd>0?1:0)}));add(sh,capsule(.047,.22,C.card,{id:84+(sd>0?1:0)}));
  const el=add(sh,new THREE.Group(),[0,-.27,0]);add(el,capsule(.042,.2,C.card,{id:84+(sd>0?1:0)}));
  const wr=add(el,new THREE.Group(),[0,-.25,0]);add(wr,mesh(new THREE.SphereGeometry(.04,14,10),C.skin,{id:86+(sd>0?1:0)}),[0,-.035,.005],[0,0,0],[.85,1.15,.6]);
  add(wr,mesh(new THREE.CapsuleGeometry(.013,.03,4,8),C.skin,{id:86+(sd>0?1:0)}),[-sd*.03,-.02,.015],[0,0,-sd*.6]);
  S[sd<0?'shL':'shR']=sh;S[sd<0?'elL':'elR']=el;S[sd<0?'wrL':'wrR']=wr}
 S.prop=S.spoon=add(S.wrR,mesh(new THREE.CylinderGeometry(.007,.007,.3,6),'#8a5a32',{id:88}),[0,-.06,.08],[Math.PI/2,0,0]);
 return S}
const faceTo=(x,z,tx,tz)=>Math.atan2(tx-x,-(tz-z));
// pose: valores em radianos; tudo opcional
function posar(P,S){S.root.position.copy(V(P.x,0,P.z));S.root.rotation.y=P.ry??0;
 S.hips.position.y=P.hipY??.88;S.hips.rotation.set(P.hipRx||0,0,P.hipRz||0);S.spine.rotation.set(P.spRx||0,P.spRy||0,P.spRz||0);
 S.neck.rotation.set(P.nkRx||0,0,0);S.head.rotation.set(P.hdRx||0,P.hdRy||0,P.hdRz||0);
 const A=(sh,el,a,e)=>{sh.rotation.set(a[0],a[1]||0,a[2]||0);el.rotation.set(e||0,0,0)};
 A(S.shL,S.elL,P.shL||[0,0,-.08],P.elL??-.15);A(S.shR,S.elR,P.shR||[0,0,.08],P.elR??-.15);
 S.wrL.rotation.set(P.wrL||0,0,0);S.wrR.rotation.set(P.wrR||0,0,0);
 S.thL.rotation.set(P.thL||0,0,0);S.thR.rotation.set(P.thR||0,0,0);S.knL.rotation.set(P.knL||0,0,0);S.knR.rotation.set(P.knR||0,0,0);
 S.skirt.visible=!S.man;S.skirt.scale.y=P.skirtY??1;S.apron.visible=!!S.avental&&!S.man;S.apron.scale.y=P.skirtY??1;S.apron.position.y=-.2*(P.skirtY??1);
 // face
 const m=P.mouth||0;S.mOpen.visible=m>.08;S.mClosed.visible=m<=.08;S.mOpen.scale.set(1+m*.3,.25+m*1.1,.45);S.mClosed.rotation.z=Math.PI/2;S.mouth.rotation.z=0;
 S.mClosed.position.y=P.frown?-.002:0;S.mClosed.scale.set(1,1,1);
 const bl=P.blink?.12:1,wd=P.wide?1.12:1;for(const e of S.eyes)e.scale.set(wd,1.1*bl*wd,.55);
 for(const p of S.pupils){p.visible=!P.blink;p.position.set((P.lookX||0)*.011,(P.lookY||0)*.01,.014);p.scale.set(P.wide?.85:1,P.wide?.85:1,.4)}
 const bw=P.brow||0;S.brows[0].rotation.z=bw*.35;S.brows[1].rotation.z=-bw*.35;for(const b of S.brows)b.position.y=.064+bw*.006;
 S.prop.visible=!!(P.prop||P.spoon)}
// ---------------- MÃOS DO VOCÊ (3D) ----------------
const SKIN='#c58552',SLV='#2f5fae';
function buildHand(side){// dedos +z, palma -y, polegar +x (mão direita); esquerda espelhada
 const H={root:new THREE.Group()};scene.add(H.root);const g=new THREE.Group();H.root.add(g);g.scale.set(side<0?-1.3:1.3,1.3,1.3);H.g=g;const id=side<0?120:121;
 add(g,mesh(new RoundedBoxGeometry(.088,.032,.1,3,.014),SKIN,{id}),[0,0,.045]);
 H.f=[];const fx=[-.031,-.01,.011,.031],fl=[.036,.044,.041,.031];
 for(let k=0;k<4;k++){const j1=add(g,new THREE.Group(),[fx[k],.0,.092]);const p1=capsule(.0115,fl[k],SKIN,{id});p1.rotation.x=-Math.PI/2;j1.add(p1);
  const j2=add(j1,new THREE.Group(),[0,0,fl[k]+.006]);const p2=capsule(.0105,fl[k]*.8,SKIN,{id});p2.rotation.x=-Math.PI/2;j2.add(p2);
  add(j2,mesh(new THREE.SphereGeometry(.0075,8,6),'#e2a37a',{id:id+2}),[0,.0085,fl[k]*.8+.002],[0,0,0],[1,.35,1.2]);
  // knuckle bump
  add(g,mesh(new THREE.SphereGeometry(.011,8,6),SKIN,{id}),[fx[k],.012,.088]);H.f.push([j1,j2])}
 const t1=add(g,new THREE.Group(),[.04,-.004,.03],[0,.7,0]);const tp=capsule(.014,.035,SKIN,{id});tp.rotation.x=-Math.PI/2;t1.add(tp);
 const t2=add(t1,new THREE.Group(),[0,0,.042]);const tq=capsule(.0125,.03,SKIN,{id});tq.rotation.x=-Math.PI/2;t2.add(tq);H.t=[t1,t2];
 add(t2,mesh(new THREE.SphereGeometry(.008,8,6),'#e2a37a',{id:id+2}),[0,.009,.032],[0,0,0],[1,.35,1.2]);
 // punho + manga (comprimento ajustado por frame)
 H.arm=new THREE.Group();H.root.add(H.arm);const sl=mesh(new THREE.CylinderGeometry(.06,.07,1,18,1,true),SLV,{id:id+4,side:THREE.DoubleSide});sl.rotation.x=Math.PI/2;sl.position.z=-.5;H.arm.add(sl);H.sleeve=sl;
 add(H.arm,mesh(new THREE.CylinderGeometry(.034,.038,.08,14),SKIN,{id}),[0,0,-.01],[Math.PI/2,0,0]);
 add(H.arm,mesh(new THREE.TorusGeometry(.05,.008,8,20),'#244a8a',{id:id+4}),[0,0,-.06]);
 return H}
const HL=buildHand(-1),HR=buildHand(1);
const _m=new THREE.Matrix4(),_v=new THREE.Vector3(),_x=new THREE.Vector3(),_y=new THREE.Vector3(),_z=new THREE.Vector3();
// coloca mão: wrist (Vector3 three), fingers dir, palm normal; shoulder p/ manga
function placeHand(H,wrist,fdir,palmN,curl,thumb,shoulder){_z.copy(fdir).normalize();_y.copy(palmN).multiplyScalar(-1);_x.crossVectors(_y,_z).normalize();_y.crossVectors(_z,_x).normalize();
 _m.makeBasis(_x,_y,_z);H.root.position.copy(wrist);H.root.quaternion.setFromRotationMatrix(_m);H.root.updateMatrixWorld();
 for(const[j1,j2]of H.f){j1.rotation.x=curl*1.1;j2.rotation.x=curl*1.3}H.t[0].rotation.set(thumb?.[0]??.1,thumb?.[1]??.7,0);H.t[1].rotation.x=thumb?.[2]??.2;
 // manga: do punho até o ombro
 const loc=H.root.worldToLocal(shoulder.clone());const len=loc.length();H.arm.lookAt(shoulder);H.arm.quaternion.premultiply(new THREE.Quaternion());
 H.arm.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,-1),loc.clone().normalize()));H.sleeve.scale.set(1,len,1);H.sleeve.position.copy(new THREE.Vector3(0,0,-len/2+.02));H.arm.updateMatrixWorld()}
// helpers no espaço da câmera
function camPt(x,y,z){return new THREE.Vector3(x,y,z).applyMatrix4(camera.matrixWorld)}
function camDir(x,y,z){return new THREE.Vector3(x,y,z).transformDirection(camera.matrixWorld)}
// ---------------- CELULAR ----------------
const PHC=document.createElement('canvas');PHC.width=512;PHC.height=1024;const PHG=PHC.getContext('2d');const PHT=new THREE.CanvasTexture(PHC);PHT.colorSpace=THREE.NoColorSpace;PHT.anisotropy=8;
let phoneKey='';let CONTATO=window.POV_CONTATO||'Contato';
function drawPhone(msgs,typing,t){const key=msgs.length+'|'+typing+'|'+(typing?Math.floor(t*6)%3:0);if(key===phoneKey)return;phoneKey=key;const g=PHG,w=512,h=1024;
 g.fillStyle='#efe9df';g.fillRect(0,0,w,h);g.fillStyle='#1f8a5c';g.fillRect(0,0,w,170);g.fillStyle='#fff';g.font='bold 26px Verdana';g.fillText('22:47',30,44);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(w-80,22,46,22);g.fillRect(w-76,26,30,14);
 g.lineWidth=7;g.beginPath();g.moveTo(46,92);g.lineTo(28,112);g.lineTo(46,132);g.stroke();g.fillStyle='#cfd8dc';g.beginPath();g.arc(100,112,34,0,7);g.fill();g.fillStyle='#8fa4ad';g.beginPath();g.arc(100,100,13,0,7);g.fill();g.beginPath();g.arc(100,140,24,Math.PI,0);g.fill();
 g.fillStyle='#fff';g.font='bold 40px Verdana';g.fillText(CONTATO,152,112);g.fillStyle='#d6f5e3';g.font='24px Verdana';g.fillText(typing?'digitando...':'online',152,146);
 let y=200;for(const m of msgs){const bh=30+m.lines.length*38+22;g.fillStyle='#fff';g.strokeStyle='#1a1411';g.lineWidth=4;g.beginPath();g.roundRect(22,y,400,bh,18);g.fill();g.stroke();g.fillStyle='#151515';g.font=(m.bold?'bold ':'')+'29px Verdana';m.lines.forEach((l,i)=>g.fillText(l,42,y+46+i*38));g.fillStyle='#888';g.font='19px Verdana';g.fillText(m.t,350,y+bh-12);y+=bh+22}
 if(typing){g.fillStyle='#fff';g.strokeStyle='#1a1411';g.lineWidth=4;g.beginPath();g.roundRect(22,y,130,70,18);g.fill();g.stroke();for(let k=0;k<3;k++){g.fillStyle='#888';g.beginPath();g.arc(56+k*32,y+35-(Math.floor(t*6)%3===k?7:0),10,0,7);g.fill()}}
 g.fillStyle='#fff';g.strokeStyle='#1a1411';g.lineWidth=4;g.beginPath();g.roundRect(18,h-100,380,76,38);g.fill();g.stroke();g.fillStyle='#999';g.font='26px Verdana';g.fillText('Mensagem',50,h-52);g.fillStyle='#1fa463';g.beginPath();g.arc(w-62,h-62,40,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(w-78,h-80);g.lineTo(w-40,h-62);g.lineTo(w-78,h-44);g.closePath();g.fill();
 PHT.needsUpdate=true}
const PH=new THREE.Group();scene.add(PH);
add(PH,mesh(new RoundedBoxGeometry(.078,.158,.01,3,.008),'#1d1d21',{id:130}));
const scr=add(PH,mesh(new THREE.PlaneGeometry(.068,.144),'#fff',{map:PHT,emis:true,id:131}),[0,0,.0075]);
// celular deitado na mesa (antes de pegar) = PH também, posicionado
// ---------------- poeira ----------------
const DUST=[];for(let i=0;i<40;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.008,6,4),new THREE.MeshBasicMaterial({color:'#e8dcc0',transparent:true}));d.userData.skipN=true;scene.add(d);DUST.push(d)}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function dust(t,hits,src){let n=0;for(const h of hits){const d=t-h;if(d<0||d>1.6)continue;for(let i=0;i<20&&n<DUST.length;i++){const p=DUST[n++];const x=src[0]+(rnd(i+h*7)-.5)*src[3],z=src[2]+(rnd(i*3+h)-.5)*src[4];const y=src[1]-d*d*2-rnd(i+5)*.15*d;p.visible=y>0;p.position.copy(V(x,y,z));p.material.opacity=Math.max(0,1-d/1.6)}}for(;n<DUST.length;n++)DUST[n].visible=false}

// ---------------- utilidades de cena (tempo, poses, caminhada, gestos) ----------------
const seg=(t,a,b)=>ease((t-a)/(b-a));
function L(a,b,k){if(Array.isArray(a))return a.map((v,i)=>lerp(v,b[i],k));if(typeof a==='object'){const o={};for(const n in a)o[n]=(n in b)?L(a[n],b[n],k):a[n];for(const n in b)if(!(n in a))o[n]=b[n];return o}return typeof a==='number'?lerp(a,b,k):(k<.5?a:b)}
const W8=(t,a,b,f=.35)=>seg(t,a,a+f)*(1-seg(t,b-f,b));
function G(P,t,a,b,d,f){const w=W8(t,a,b,f);if(w<=0)return P;return L(P,Object.assign({},P,d),w)}
function life(P,t,k=1){P.spRx=(P.spRx||0)+Math.sin(t*1.7)*.015*k;P.hipRz=(P.hipRz||0)+Math.sin(t*.6)*.02*k;P.hdRz=(P.hdRz||0)+Math.sin(t*.9+1)*.04*k;P.hdRy=(P.hdRy||0)+Math.sin(t*.53)*.06*k;P.hdRx=(P.hdRx||0)+Math.sin(t*.71)*.03*k;
 P.shL=[P.shL[0]+Math.sin(t*1.1)*.03*k,P.shL[1]||0,P.shL[2]];P.shR=[P.shR[0]+Math.sin(t*1.2+2)*.03*k,P.shR[1]||0,P.shR[2]];return P}
const STAND={hipY:.88,thL:0,thR:0,knL:0,knR:0,skirtY:1,shL:[0,0,-.08],shR:[0,0,.08],elL:-.15,elR:-.15,spRx:0,spRy:0,hdRx:0,hdRy:0,hdRz:0,hipRx:0};
const SIT={...STAND,hipY:.58,thL:-1.5,thR:-1.5,knL:1.5,knR:1.5,skirtY:.5};
function walkPose(ph,amt=1){const s=Math.sin(ph),c=Math.cos(ph);return{thL:s*.45*amt,thR:-s*.45*amt,knL:Math.max(0,-c)*.6*amt,knR:Math.max(0,c)*.6*amt,shL:[-s*.35*amt,0,-.1],shR:[s*.35*amt,0,.1],hipY:.88-Math.abs(c)*.02*amt}}
function path(pts,k){let tot=0;const ls=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);ls.push(l);tot+=l}let d=k*tot;
 for(let i=0;i<ls.length;i++){if(d<=ls[i]||i===ls.length-1){const u=Math.min(1,d/ls[i]);const a=pts[i],b=pts[i+1];return{x:lerp(a[0],b[0],u),z:lerp(a[1],b[1],u),ry:faceTo(a[0],a[1],b[0],b[1])}}d-=ls[i]}}

function camKeys(KEYS,t){let i=0;while(i<KEYS.length-2&&t>=KEYS[i+1][0])i++;const[a,A]=KEYS[i],[b,B]=KEYS[i+1];const k=ease((t-a)/Math.max(.001,b-a));const o={};for(const n of['x','y','z','yaw','pitch'])o[n]=lerp(A[n],B[n],k);o.f=Math.exp(lerp(Math.log(A.f),Math.log(B.f),k));return o}
// ---------------- overlays: legendas, balão de mensagem, tela final A/B ----------------
const POVCSS=document.createElement('style');POVCSS.textContent=`#ovl *{font-family:Verdana,sans-serif!important;font-weight:700} #ovl .em{font-family:'Segoe UI Emoji'!important;-webkit-text-stroke:0!important}
.cap div{position:relative}.cap{position:absolute;left:30px;width:660px;text-align:center;font-size:29px;line-height:1.22;-webkit-text-stroke:6px #111;paint-order:stroke fill;letter-spacing:-.3px}
.ban{position:absolute;left:40px;top:50px;width:640px;background:#fbfbf4;border:4px solid #151515;border-radius:14px;padding:12px 24px 14px}
.ban b{display:block;position:relative;color:#2e8a57;font-size:21px}.ban i{display:block;position:relative;font-style:normal;color:#151515;font-size:29px;line-height:1.25;margin-top:4px}
.tag{position:absolute;left:0;top:300px;width:720px;text-align:center;color:#fff;font-size:34px;-webkit-text-stroke:6px #111;paint-order:stroke fill}`;document.head.appendChild(POVCSS);
// CAPS = [[quem, início, fim, texto], ...]  CORES = {quem:'#hex'}
function legendas(t,CAPS,CORES){const act=CAPS.filter(c=>t>=c[1]&&t<c[2]+.15);if(!act.length)return'';return`<div class="cap" style="top:820px">${act.map(c=>`<div style="color:${CORES[c[0]]||'#fff'}">${c[3]}</div>`).join('')}</div>`}
function balao(t,inicio,fim,contato,texto){if(t<inicio||t>fim)return'';const y=50-Math.max(0,inicio+.22-t)*500;return`<div class="ban" style="top:${y}px"><b>${contato}</b><i>${texto}</i></div>`}
function etiqueta(t,texto){return t<2.2?`<div class="tag" style="opacity:${Math.min(1,(2.2-t)*3)}">${texto}</div>`:''}
// opA/opB = [emoji, linha1, linha2]
function telaFinal(t,inicio,pergunta,opA,opB){if(t<inicio)return'';const k=x=>{x=Math.max(0,Math.min(1,x));const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};const a=t-inicio;
 const btn=(y,bg,o,d)=>`<div style="left:60px;top:${y}px;width:600px;height:128px;background:${bg};border:5px solid #111;border-radius:16px;transform:scale(${k((a-d)/.3)});color:#fff">
  <div class="em" style="left:30px;top:32px;font-size:52px">${o[0]}</div><div style="left:108px;top:16px;font-size:35px;line-height:46px">${o[1]}<br>${o[2]}</div></div>`;
 return`<div style="left:0;top:0;width:720px;height:1280px;background:rgba(0,0,0,${Math.min(.5,a*1.5)})"></div>
 <div style="left:0;top:360px;width:720px;text-align:center;font-size:46px;line-height:58px;color:#fff;-webkit-text-stroke:8px #111;paint-order:stroke fill;transform:scale(${k(a/.3)})">${pergunta}</div>
 ${btn(530,'#2f6178',opA,.25)}${btn(690,'#b51f24',opB,.45)}
 <div style="left:0;top:858px;width:720px;text-align:center;font-size:31px;color:#f8d84a;-webkit-text-stroke:6px #111;paint-order:stroke fill;opacity:${Math.min(1,Math.max(0,(a-.7)*3))}">Comenta aqui <span class="em">👇</span></div>`}
function finalizarQuadro(t,o={}){post.uniforms.grade.value.set(...(o.grade||[1,1,1]));post.uniforms.lift.value.set(...(o.lift||[.01,.01,.015]));post.uniforms.vig.value=o.vig??VIS.vinheta;post.uniforms.K.value=o.K??VIS.lente;post.uniforms.seed.value=3;
 post.uniforms.cam.value.set(Math.sin(t*.9)*4,Math.sin(t*1.1)*3,(camera.rotation.z||0)+Math.sin(t*.7)*.008,1);renderAll()}
