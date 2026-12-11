
// ===================================================================================
// BIBLIOTECA DE CENÁRIOS DO POV (prontos e testados). A IA NÃO escreve cenário: escolhe um nome.
// Cada cenário devolve: marcas (lugares com nome), obstáculos (pra ninguém atravessar móvel),
// objetos interativos (porta, janela, luz, cadeira...), luz e cor do céu.
// Coordenadas: x = direita, z = pra frente (pra onde a câmera do "você" olha no começo). Metros.
// ===================================================================================
const INK='#1a1411';
function _tex(fn,rep){return ctex(256,256,fn,rep)}
const TXC={
 piso_madeira:_tex((g,w,h)=>{g.fillStyle='#9a6a44';g.fillRect(0,0,w,h);g.strokeStyle='#6e4a2e';g.lineWidth=5;for(let y=0;y<h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/64%2)*96;x<w;x+=192){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+64);g.stroke()}}},[6,6]),
 piso_ladrilho:_tex((g,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#c8b89a':'#a8987c';g.fillRect(i*64,j*64,64,64)}g.strokeStyle='#6e604c';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}},[5,5]),
 parede_creme:_tex((g,w,h)=>{g.fillStyle='#e7dcc4';g.fillRect(0,0,w,h);g.fillStyle='#6f9fb3';g.fillRect(0,h*.64,w,h*.36);g.fillStyle=INK;g.fillRect(0,h*.64-3,w,5)},[2,1]),
 parede_rosa:_tex((g,w,h)=>{g.fillStyle='#e9c9c0';g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<8;i++){g.beginPath();g.arc((i*67)%w+16,(i*41)%h+16,7,0,7);g.fill()}},[3,1]),
 parede_verde:_tex((g,w,h)=>{g.fillStyle='#cfdcc0';g.fillRect(0,0,w,h);g.fillStyle='#8aa37a';g.fillRect(0,h*.7,w,h*.3);g.fillStyle=INK;g.fillRect(0,h*.7-3,w,5)},[2,1]),
 madeira:_tex((g,w,h)=>{g.fillStyle='#8a5a36';g.fillRect(0,0,w,h);g.strokeStyle='rgba(60,35,20,.5)';g.lineWidth=3;for(let y=10;y<h;y+=22){g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+6,w*.6,y-6,w,y);g.stroke()}},[1,1]),
 xadrez:_tex((g,w,h)=>{g.fillStyle='#f1ece0';g.fillRect(0,0,w,h);g.fillStyle='rgba(192,57,43,.55)';for(let i=0;i<8;i++){g.fillRect(i*32,0,14,h);g.fillRect(0,i*32,w,14)}},[2,2]),
 ceu:_tex((g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0b1430');gr.addColorStop(1,'#23305a');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<40;i++)g.fillRect((i*97)%w,(i*53)%(h*.8),2,2);g.fillStyle='#fff4c9';g.beginPath();g.arc(w*.72,h*.25,22,0,7);g.fill()})};
// ---------- peças reutilizáveis ----------
function sala4(o){// caixa de cômodo: chão, teto e 4 paredes com buracos opcionais (portas/janelas)
 const {x0,x1,z0,z1,h,piso,parede,teto}=o;
 const fl=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),'#fff',{map:piso,id:1});fl.rotation.x=-Math.PI/2;fl.position.copy(V((x0+x1)/2,0,(z0+z1)/2));scene.add(fl);
 const ce=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),teto||'#d8d0c0',{id:2});ce.rotation.x=Math.PI/2;ce.position.copy(V((x0+x1)/2,h,(z0+z1)/2));scene.add(ce);
 // paredes como faixas: a lista de "furos" [ini,fim,y0,y1] ao longo da parede
 const wall=(ax,bx,az,bz,ry,furos,id)=>{const L=Math.hypot(bx-ax,bz-az);const seg=[];let cur=0;const fs=(furos||[]).slice().sort((a,b)=>a[0]-b[0]);
  for(const[f0,f1,y0,y1]of fs){if(f0>cur)seg.push([cur,f0,0,h]);seg.push([f0,f1,0,y0]);seg.push([f0,f1,y1,h]);cur=f1}if(cur<L)seg.push([cur,L,0,h]);
  for(const[s0,s1,y0,y1]of seg){if(s1-s0<.001||y1-y0<.001)continue;const u=(s0+s1)/2/L;const p=mesh(new THREE.PlaneGeometry(s1-s0,y1-y0),'#fff',{map:parede,id});p.material.uniforms.map.value=parede.clone();p.material.uniforms.map.value.repeat.set((s1-s0)/2.2,(y1-y0)/h);p.material.uniforms.map.value.offset.set(s0/2.2,y0/h);p.material.uniforms.map.value.needsUpdate=true;
   p.position.copy(V(lerp(ax,bx,u),(y0+y1)/2,lerp(az,bz,u)));p.rotation.y=ry;scene.add(p)}};
 wall(x0,x1,z1,z1,0,o.fundo,3);wall(x1,x0,z0,z0,Math.PI,o.frente,4);wall(x0,x0,z0,z1,Math.PI/2,o.esq,5);wall(x1,x1,z1,z0,-Math.PI/2,o.dir,6)}
function porta(o){// porta com folha que abre (k 0..1), tranca (0..1) e treme nas batidas
 const {x,z,ry=0,w=.9,h=2.1,cor='#7a4c2a'}=o;const G=new THREE.Group();G.position.copy(V(x,0,z));G.rotation.y=ry;scene.add(G);
 const fr='#5a3a22';for(const s of[-1,1])add(G,mesh(new THREE.BoxGeometry(.08,h+.08,.14),fr,{id:150}),[s*(w/2+.04),(h+.08)/2,0]);add(G,mesh(new THREE.BoxGeometry(w+.16,.08,.14),fr,{id:150}),[0,h+.04,0]);
 const piv=add(G,new THREE.Group(),[-w/2,0,0]);const leaf=add(piv,mesh(new THREE.BoxGeometry(w,h,.06),cor,{id:151}),[w/2,h/2,0]);
 for(const y of[.5,1.5])add(leaf,mesh(new THREE.BoxGeometry(w*.7,.5,.012),'#6a4024',{id:152}),[0,y-h/2+.1,.034]);
 const knob=add(leaf,mesh(new THREE.SphereGeometry(.035,10,8),'#d8b648',{id:153}),[w/2-.1,-h/2+1.0,.06]);add(leaf,mesh(new THREE.SphereGeometry(.035,10,8),'#d8b648',{id:153}),[w/2-.1,-h/2+1.0,-.06]);
 const bolt=add(leaf,mesh(new THREE.BoxGeometry(.16,.04,.03),'#9a9ea8',{id:154}),[w/2-.2,-h/2+1.25,.05]);
 const D={G,piv,leaf,bolt,w,h,x,z,ry,k:0,lock:0,
  set(k,lock,shake){this.k=k;piv.rotation.y=-k*1.5+(shake||0)*.04*Math.sin(performance.now?0:0);bolt.position.x=w/2-.2+(lock||0)*.12;leaf.position.z=(shake||0)*.025},
  handle(){leaf.updateMatrixWorld(true);return knob.getWorldPosition(new THREE.Vector3())},
  boltPos(){leaf.updateMatrixWorld(true);return bolt.getWorldPosition(new THREE.Vector3())}};return D}
function janela(o){// janela com 2 folhas que fecham (k 0=aberta 1=fechada) e céu lá fora
 const {x,y=1.0,z,ry=0,w=1.1,h=1.1}=o;const G=new THREE.Group();G.position.copy(V(x,y,z));G.rotation.y=ry;scene.add(G);
 const fr='#f1ece0';add(G,mesh(new THREE.BoxGeometry(w+.12,.07,.16),fr,{id:160}),[0,-.035,0]);add(G,mesh(new THREE.BoxGeometry(w+.12,.07,.16),fr,{id:160}),[0,h+.035,0]);for(const s of[-1,1])add(G,mesh(new THREE.BoxGeometry(.07,h,.16),fr,{id:160}),[s*(w/2+.035),h/2,0]);
 const sky=add(G,mesh(new THREE.PlaneGeometry(w*3,h*3),'#fff',{map:TXC.ceu,emis:true,id:161}),[0,h/2,-1.2]);
 const L=add(G,new THREE.Group(),[-w/2,0,.02]),R_=add(G,new THREE.Group(),[w/2,0,.02]);
 const sash=(p,s)=>{const g=add(p,new THREE.Group(),[s*w/4,h/2,0]);add(g,mesh(new THREE.BoxGeometry(w/2,.05,.04),'#e8dfc8',{id:162}),[0,h/2-.03,0]);add(g,mesh(new THREE.BoxGeometry(w/2,.05,.04),'#e8dfc8',{id:162}),[0,-h/2+.03,0]);for(const q of[-1,1])add(g,mesh(new THREE.BoxGeometry(.05,h,.04),'#e8dfc8',{id:162}),[q*(w/4-.025),0,0]);
  add(g,mesh(new THREE.BoxGeometry(w/2-.05,.035,.03),'#e8dfc8',{id:162}),[0,0,0]);const gl=new THREE.Mesh(new THREE.PlaneGeometry(w/2-.06,h-.06),new THREE.MeshBasicMaterial({color:'#bcd4f0',transparent:true,opacity:.18}));gl.userData.skipN=true;g.add(gl);return g};
 sash(L,1);sash(R_,-1);
 const D={G,L,R:R_,x,y,z,ry,w,h,k:0,set(k){this.k=k;L.rotation.y=lerp(1.35,0,k);R_.rotation.y=lerp(-1.35,0,k)},
  handle(s){G.updateMatrixWorld(true);return(s<0?L:R_).localToWorld(new THREE.Vector3(s<0?w/2-.06:-w/2+.06,h/2,.05))}};D.set(0);return D}
function lampada(x,y,z){const g=new THREE.Group();g.position.copy(V(x,y,z));scene.add(g);add(g,mesh(new THREE.CylinderGeometry(.006,.006,.4,6),'#333',{id:170}),[0,.2,0]);
 const b=add(g,mesh(new THREE.SphereGeometry(.06,16,12),'#fff6c8',{emis:true,id:171}),[0,-.02,0]);const glt=ctex(128,128,(c)=>{const r=c.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,240,190,.6)');r.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=r;c.fillRect(0,0,128,128)});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glt,transparent:true,depthWrite:false}));s.scale.set(.8,.8,1);g.add(s);return{g,b,s,pos:()=>b.getWorldPosition(new THREE.Vector3()),set(on){b.material.uniforms.col.value.set(on?'#fff6c8':'#3a3a40');s.visible=on}}}
function mesa(x0,x1,z0,z1,y=.76,cor='#fff'){B(x0,x1,y-.05,y,z0,z1,cor,{id:180,map:TXC.xadrez});for(const[x,z]of[[x0+.06,z0+.06],[x1-.06,z0+.06],[x0+.06,z1-.06],[x1-.06,z1-.06]])B(x-.03,x+.03,0,y-.05,z-.03,z+.03,'#6e4a2e',{id:181})}
function cadeira(x,z,ry){const g=new THREE.Group();g.position.copy(V(x,0,z));g.rotation.y=ry;scene.add(g);add(g,mesh(new THREE.BoxGeometry(.42,.05,.42),'#8a5a36',{id:182}),[0,.45,0]);add(g,mesh(new THREE.BoxGeometry(.42,.5,.05),'#8a5a36',{id:182}),[0,.72,-.19]);for(const[a,b]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])add(g,mesh(new THREE.BoxGeometry(.04,.45,.04),'#6e4a2e',{id:183}),[a,.225,b]);return g}
// ---------- CENÁRIOS ----------
const CENARIOS={
 cozinha(){// cômodo 5x4.5: porta de entrada à direita, janela no fundo, mesa no meio, fogão à esquerda
  sala4({x0:-2.4,x1:2.4,z0:-1.2,z1:3.4,h:2.7,piso:TXC.piso_ladrilho,parede:TXC.parede_creme,fundo:[[1.5,2.7,1.0,2.1]],dir:[[1.0,1.9,2.1,2.7]]});
  // (fundo: furo da janela em x -0.9..0.3 ; dir: furo da porta em z 1.0..1.9 do lado direito)
  const jan=janela({x:-.3,y:1.0,z:3.4,ry:0,w:1.2,h:1.1});const por=porta({x:2.4,z:1.95,ry:-Math.PI/2,w:.9,h:2.1});
  mesa(-.7,.7,.45,1.45);const c1=cadeira(-.95,.95,Math.PI/2),c2=cadeira(0,-.1,0),c3=cadeira(.95,.95,-Math.PI/2);
  B(-2.4,-1.7,0,.9,1.6,3.4,'#e8e0cc',{id:184});B(-2.42,-1.68,.9,.95,1.58,3.42,'#bfb6a0',{id:185});// bancada
  B(-2.35,-1.75,.95,1.0,2.0,2.6,'#333',{id:186});// fogão
  B(-2.4,-1.9,1.6,2.3,2.2,3.4,'#d9cdb0',{id:187});// armário
  B(1.6,2.35,0,1.8,2.9,3.35,'#c8c0b0',{id:188});// geladeira
  const lamp=lampada(0,2.35,1.0);
  return{nome:'cozinha',bounds:[-2.3,2.3,-1.1,3.3],obst:[[-.75,.4,.75,1.5],[-2.4,1.6,-1.65,3.4],[1.55,2.85,2.4,3.4]],
   marcas:{voce:[0,-.4,0],mesa_sentado:[0,-.12,0,'sentado'],cadeira_esq:[-.95,.95,Math.PI/2,'sentado'],cadeira_dir:[.95,.95,-Math.PI/2,'sentado'],fogao:[-1.45,2.3,-Math.PI/2],janela:[-.3,2.7,0],porta:[1.85,1.95,Math.PI/2],fora:[3.2,1.45,-Math.PI/2],centro:[0,2.0,0],pia:[-1.45,3.0,-Math.PI/2]},
   objs:{janela:jan,porta:por,luz:lamp},luz:()=>lamp.pos(),ceu:'#0b1430',noite:true}},
 quarto(){// quarto 4x4: cama à esquerda, janela no fundo, porta à direita, guarda-roupa
  sala4({x0:-2.0,x1:2.0,z0:-1.0,z1:3.2,h:2.6,piso:TXC.piso_madeira,parede:TXC.parede_rosa,fundo:[[.9,2.1,1.0,2.1]],dir:[[1.2,2.1,0,2.1]]});
  const jan=janela({x:-.5,y:1.0,z:3.2,ry:0,w:1.2,h:1.1});const por=porta({x:2.0,z:1.55,ry:-Math.PI/2,w:.9,h:2.1});
  B(-2.0,-.9,0,.45,.6,2.7,'#7a5232',{id:190});B(-1.95,-.95,.45,.6,.65,2.65,'#f1ece0',{id:191});B(-1.95,-.95,.6,.72,2.3,2.65,'#ffffff',{id:192});B(-1.95,-.95,.6,.66,.65,1.9,'#5b7fb0',{id:193});// cama
  B(1.1,2.0,0,2.1,2.6,3.2,'#8a5a36',{id:194});B(-.6,.1,0,.7,2.8,3.2,'#9a6a44',{id:195});// guarda-roupa, cômoda
  const lamp=lampada(0,2.25,1.2);
  return{nome:'quarto',bounds:[-1.9,1.9,-.9,3.1],obst:[[-2.0,.55,-.85,2.75],[1.05,2.55,2.0,3.2],[-.65,2.75,.15,3.2]],
   marcas:{voce:[.3,-.3,0],cama_sentado:[-1.0,1.3,Math.PI/2,'sentado'],janela:[-.5,2.55,0],porta:[1.5,1.55,Math.PI/2],fora:[2.8,1.55,-Math.PI/2],centro:[.3,1.5,0],guarda_roupa:[1.55,2.3,0]},
   objs:{janela:jan,porta:por,luz:lamp},luz:()=>lamp.pos(),ceu:'#0b1430',noite:true}},
 sala(){// sala de estar 5x4.5: sofá, TV, porta da rua no fundo, janela à esquerda
  sala4({x0:-2.5,x1:2.5,z0:-1.0,z1:3.6,h:2.7,piso:TXC.piso_madeira,parede:TXC.parede_verde,fundo:[[2.0,2.9,0,2.1]],esq:[[3.35,4.55,1.0,2.1]]});
  const por=porta({x:-.05,z:3.6,ry:0,w:.9,h:2.1});const jan=janela({x:-2.5,y:1.0,z:2.95,ry:Math.PI/2,w:1.2,h:1.1});
  B(-2.45,-1.55,0,.45,.6,2.2,'#6a4a8a',{id:200});B(-2.45,-2.25,.45,.95,.5,2.3,'#6a4a8a',{id:200});for(const z of[.5,2.2])B(-2.45,-1.5,0,.65,z-.06,z+.06,'#5a3a7a',{id:201});// sofá encostado na parede esquerda, de frente pra TV
  B(1.7,2.45,0,.55,.8,2.4,'#5a4030',{id:203});B(2.38,2.45,.9,1.6,1.0,2.2,'#111',{id:204});// rack + TV
  const lamp=lampada(0,2.35,1.4);
  return{nome:'sala',bounds:[-2.4,2.4,-.9,3.5],obst:[[-2.5,.45,-1.5,2.35],[1.65,.75,2.5,2.45]],
   marcas:{voce:[.4,-.4,0],sofa_sentado:[-1.85,1.35,Math.PI/2,'sentado'],porta:[-.05,3.1,0],fora:[-.05,4.4,Math.PI],janela:[-2.0,2.95,-Math.PI/2],centro:[.4,2.0,0],tv:[1.3,1.6,Math.PI/2]},
   objs:{janela:jan,porta:por,luz:lamp},luz:()=>lamp.pos(),ceu:'#0b1430',noite:true}}
};
