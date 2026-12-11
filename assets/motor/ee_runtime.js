
// ===================================================================================
// RUNTIME "ENSINAR ERRANDO / CLOSE NAS MÃOS" — lê window.EE (gerada pelo montador ee.py) e faz:
// cenas curtas que trocam (banheiro, quadro de luz, loja, bancada...), objetos montados de PEÇAS com nome,
// mãos do você mexendo nas peças (desrosquear, tirar, encaixar, ligar), desgraças cartoon (choque, queimou, água...),
// painéis estilo jogo (POV:, termômetro, lista ✓, aviso, etiqueta, cronômetro) e legenda pixelada palavra por palavra.
// Visual vem do motor (window.VISUAL). A IA só escreve a ficha.
// ===================================================================================
const E=window.EE;const SLEEVE=VIS.manga||'#2aa198';
HL.sleeve.material.uniforms.col.value.set(SLEEVE);HR.sleeve.material.uniforms.col.value.set(SLEEVE);
// ---------- texturas ----------
const TXE={
 azulejo:ctex(256,256,(g,w,h)=>{g.fillStyle='#dfe9ea';g.fillRect(0,0,w,h);g.strokeStyle='#b9c9cb';g.lineWidth=4;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}},[4,4]),
 piso:ctex(256,256,(g,w,h)=>{g.fillStyle='#c7d3d4';g.fillRect(0,0,w,h);g.strokeStyle='#a9b8ba';g.lineWidth=5;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}},[6,6]),
 parede_loja:ctex(256,256,(g,w,h)=>{g.fillStyle='#e9e3d6';g.fillRect(0,0,w,h)},[1,1]),
 furos:ctex(256,256,(g,w,h)=>{g.fillStyle='#e8ecee';g.fillRect(0,0,w,h);g.fillStyle='#9aa7ad';for(let r=0;r<5;r++){const n=r?r*7:1;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,rr=r*24;g.beginPath();g.arc(128+Math.cos(a)*rr,128+Math.sin(a)*rr,5,0,7);g.fill()}}}),
 pontos:ctex(256,256,(g,w,h)=>{g.fillStyle='#d4d0dc';g.fillRect(0,0,w,h);g.fillStyle='#4a4660';for(let i=0;i<16;i++)for(let j=0;j<16;j++)g.fillRect(i*16+5,j*16+5,6,6)},[3,3])};
// ---------- PEÇAS: qualquer objeto é montado com elas ----------
// {id, forma:'caixa'|'cilindro'|'cone'|'esfera'|'toro'|'mola'|'tubo'|'placa'|'rotulo', tam:[...], cor, pos:[x,y,z], rot:[x,y,z], pai, texto, mapa}
const PECA={};
function construirPecas(lista,raiz){for(const p of lista){let g;const c=p.cor||'#d9dde0',o={id:200+(Object.keys(PECA).length%50)};if(p.mapa&&TXE[p.mapa])o.map=TXE[p.mapa];
  const t=p.tam||[.1,.1,.1];
  if(p.forma==='caixa')g=new THREE.BoxGeometry(t[0],t[1],t[2]);
  else if(p.forma==='cilindro')g=new THREE.CylinderGeometry(t[0],t[1]??t[0],t[2],p.lados||20);
  else if(p.forma==='cone')g=new THREE.ConeGeometry(t[0],t[1],p.lados||16);
  else if(p.forma==='esfera')g=new THREE.SphereGeometry(t[0],18,12);
  else if(p.forma==='toro')g=new THREE.TorusGeometry(t[0],t[1],10,28);
  else if(p.forma==='mola'){const pts=[];const N=p.voltas||10;for(let i=0;i<=N*16;i++){const a=i/16*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*t[0],-i/(N*16)*t[2],Math.sin(a)*t[0]))}g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),N*24,t[1],6,false)}
  else if(p.forma==='tubo'){const pts=(p.pontos||[[0,0,0],[0,-.2,0]]).map(q=>new THREE.Vector3(...q));g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,t[0],8,false)}
  else if(p.forma==='placa'||p.forma==='rotulo'){g=new THREE.PlaneGeometry(t[0],t[1]);if(p.texto){o.map=ctex(512,Math.max(64,Math.round(512*t[1]/t[0])),(cg,w,h)=>{cg.fillStyle=p.fundo||'#ffffff';cg.fillRect(0,0,w,h);cg.fillStyle=p.cortexto||'#111';let fs=Math.round(h*.62);cg.font=`900 ${fs}px Verdana`;while(cg.measureText(p.texto).width>w*.9&&fs>8){fs-=2;cg.font=`900 ${fs}px Verdana`}cg.textAlign='center';cg.textBaseline='middle';cg.fillText(p.texto,w/2,h/2+fs*.04)});o.emis=!!p.brilha}}
  else g=new THREE.BoxGeometry(...t);
  const m=mesh(g,o.map?'#ffffff':c,o);const pai=p.pai?PECA[p.pai]:raiz;add(pai,m,p.pos||[0,0,0],p.rot||[0,0,0]);m.userData.base={pos:(p.pos||[0,0,0]).slice(),rot:(p.rot||[0,0,0]).slice()};m.userData.spec=p;PECA[p.id]=m}}
// ---------- OBJETOS PRONTOS (prefabs feitos com peças) ----------
const PREFAB={
 chuveiro:[
  {id:'cano',forma:'cilindro',tam:[.018,.018,.35],cor:'#cfd6da',pos:[0,.12,-.17],rot:[Math.PI/2,0,0]},
  {id:'corpo',forma:'cilindro',tam:[.11,.105,.2],cor:'#eef1f3',pos:[0,0,0]},
  {id:'topo',forma:'esfera',tam:[.108],cor:'#eef1f3',pos:[0,.1,0]},
  {id:'seletor',forma:'cilindro',tam:[.03,.03,.03],cor:'#3a8fd8',pos:[.1,.02,.03],rot:[0,0,Math.PI/2]},
  {id:'marca',forma:'rotulo',tam:[.07,.022],texto:'5500W',fundo:'#e8edf0',cortexto:'#c0392b',pos:[0,.03,.118]},
  {id:'camara',forma:'cilindro',tam:[.075,.075,.06],cor:'#bfc7cc',pos:[0,-.12,0]},
  {id:'resistencia',forma:'mola',tam:[.03,.006,.09],voltas:9,cor:'#b9874f',pos:[0,-.1,0]},
  {id:'terminal',forma:'caixa',tam:[.05,.012,.012],cor:'#c9a227',pos:[0,-.1,0],pai:'resistencia'},
  {id:'tampa',forma:'cilindro',tam:[.112,.1,.05],cor:'#e4e8eb',pos:[0,-.125,0]},
  {id:'espalhador',forma:'placa',tam:[.19,.19],mapa:'furos',pos:[0,-.026,0],rot:[Math.PI/2,0,0],pai:'tampa'},
  {id:'fio_fase',forma:'tubo',tam:[.006],cor:'#c0392b',pontos:[[.02,.12,-.05],[.05,.3,-.12],[.06,.5,-.16]]},
  {id:'fio_neutro',forma:'tubo',tam:[.006],cor:'#2b5fb8',pontos:[[-.02,.12,-.05],[-.05,.3,-.12],[-.06,.5,-.16]]}],
 disjuntores:[
  {id:'quadro',forma:'caixa',tam:[.42,.5,.08],cor:'#d7dadd',pos:[0,0,0]},
  {id:'fundo_q',forma:'caixa',tam:[.36,.42,.01],cor:'#2c3036',pos:[0,0,.041]},
  {id:'disj1',forma:'caixa',tam:[.07,.16,.05],cor:'#1e2126',pos:[-.11,.05,.06]},{id:'alav1',forma:'caixa',tam:[.025,.05,.03],cor:'#e8e8e8',pos:[0,.03,.03],pai:'disj1'},
  {id:'disj2',forma:'caixa',tam:[.07,.16,.05],cor:'#1e2126',pos:[0,.05,.06]},{id:'alav2',forma:'caixa',tam:[.025,.05,.03],cor:'#e8e8e8',pos:[0,.03,.03],pai:'disj2'},
  {id:'disj_chuveiro',forma:'caixa',tam:[.07,.16,.05],cor:'#1e2126',pos:[.11,.05,.06]},{id:'alavanca',forma:'caixa',tam:[.025,.05,.03],cor:'#e04a3a',pos:[0,.03,.03],pai:'disj_chuveiro'},
  {id:'etq',forma:'rotulo',tam:[.11,.035],texto:'CHUVEIRO',fundo:'#f4d03f',pos:[.11,-.09,.07]},
  {id:'etq_q',forma:'rotulo',tam:[.16,.04],texto:'QUADRO',fundo:'#ffffff',pos:[0,.21,.047]}],
 resistencia_nova:[{id:'caixa_res',forma:'caixa',tam:[.12,.2,.05],cor:'#e8742a',pos:[0,0,0]},{id:'caixa_txt',forma:'rotulo',tam:[.11,.04],texto:'127V',fundo:'#111',cortexto:'#fff',pos:[0,.03,.026]},{id:'caixa_txt2',forma:'rotulo',tam:[.11,.04],texto:'5500W',fundo:'#f4d03f',pos:[0,-.04,.026]},
  {id:'mola_nova',forma:'mola',tam:[.03,.006,.09],voltas:9,cor:'#d9a35a',pos:[0,.15,0]}]};
// ---------- CENAS (lugares) ----------
const CENA={};function grupo(nome){const g=new THREE.Group();g.visible=false;scene.add(g);CENA[nome]=g;return g}
function paredeChao(g,o){const fl=mesh(new THREE.PlaneGeometry(o.w,o.d),'#fff',{map:o.piso||TXE.piso,id:1});fl.rotation.x=-Math.PI/2;fl.position.set(0,0,-o.d/2+1);g.add(fl);
 const bw=mesh(new THREE.PlaneGeometry(o.w,o.h),'#fff',{map:o.parede||TXE.azulejo,id:2});bw.position.set(0,o.h/2,-o.d+1);g.add(bw);
 for(const s of[-1,1]){const p=mesh(new THREE.PlaneGeometry(o.d,o.h),'#fff',{map:o.parede||TXE.azulejo,id:3});p.position.set(s*o.w/2,o.h/2,-o.d/2+1);p.rotation.y=-s*Math.PI/2;g.add(p)}
 const ce=mesh(new THREE.PlaneGeometry(o.w,o.d),o.teto||'#a7b2b5',{id:4});ce.rotation.x=Math.PI/2;ce.position.set(0,o.h,-o.d/2+1);g.add(ce)}
const CENAS={
 banheiro(){const g=grupo('banheiro');paredeChao(g,{w:1.6,d:1.8,h:2.5});
  const sh=new THREE.Group();sh.position.set(0,2.05,-.62);g.add(sh);construirPecas(PREFAB.chuveiro,sh);
  // prateleira com frascos
  add(g,mesh(new THREE.BoxGeometry(.5,.03,.16),'#cfd8da',{id:10}),[-.45,1.05,-.68]);for(const[i,c]of['#e74c3c','#16a085','#f1c40f','#3498db'].entries())add(g,mesh(new THREE.CylinderGeometry(.03,.03,.14+i%2*.05,10),c,{id:11+i}),[-.62+i*.1,1.13+i%2*.025,-.68]);
  add(g,mesh(new THREE.BoxGeometry(.12,.04,.07),'#f4d03f',{id:15}),[-.25,1.09,-.66]);
  // registro na parede
  W.registro=add(g,mesh(new THREE.CylinderGeometry(.035,.035,.04,12),'#cfd6da',{id:16}),[.45,1.15,-.79],[Math.PI/2,0,0]);
  // água: fios
  W.agua=new THREE.Group();g.add(W.agua);for(let i=0;i<60;i++){const a=rnd(i)*Math.PI*2,r=rnd(i+3)*.08;const l=new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,1.9,4),new THREE.MeshBasicMaterial({color:'#6fb7e8',transparent:true,opacity:.55}));l.position.set(Math.cos(a)*r*1.6,2.05-.15-.95,-.62+Math.sin(a)*r*1.6);l.rotation.set((Math.sin(a)*r)*1.2,0,-(Math.cos(a)*r)*1.2);l.userData.skipN=true;W.agua.add(l)}
  return{g,cam:{pos:[0,1.62,.35],alvo:[0,1.75,-.62]},foco:{chuveiro:'corpo',registro:W.registro}}},
 quadro(){const g=grupo('quadro');paredeChao(g,{w:2,d:1.6,h:2.5,parede:TXE.pontos,piso:TXE.piso,teto:'#bfbcc8'});
  const q=new THREE.Group();q.position.set(0,1.45,-.58);g.add(q);construirPecas(PREFAB.disjuntores,q);return{g,cam:{pos:[0,1.5,.05],alvo:[0,1.45,-.58]}}},
 loja(){const g=grupo('loja');paredeChao(g,{w:3,d:2.4,h:2.6,parede:TXE.parede_loja,piso:TXE.piso,teto:'#d9d4c6'});
  const cores=['#e74c3c','#3498db','#f1c40f','#16a085','#9b59b6','#e67e22','#ecf0f1'];
  for(let lvl=0;lvl<4;lvl++){add(g,mesh(new THREE.BoxGeometry(2.6,.03,.35),'#7a5a3a',{id:20}),[0,.7+lvl*.42,-1.22]);for(let k=0;k<14;k++){const c=cores[(k*3+lvl)%cores.length];add(g,mesh(new THREE.BoxGeometry(.13+rnd(k+lvl)*.06,.2+rnd(k*2+lvl)*.12,.2),c,{id:21+(k%7)}),[-1.2+k*.18,.82+lvl*.42,-1.22])}}
  add(g,mesh(new THREE.BoxGeometry(2.6,.9,.5),'#1f8c7e',{id:30}),[0,.45,-.2]);add(g,mesh(new THREE.BoxGeometry(2.62,.04,.54),'#ece6d6',{id:31}),[0,.92,-.2]);
  const ban=ctex(1024,128,(c,w,h)=>{c.fillStyle='#1f8c7e';c.fillRect(0,0,w,h);c.fillStyle='#e9f5f2';c.font='900 78px Verdana';c.textAlign='center';c.textBaseline='middle';c.fillText('ELÉTRICA E HIDRÁULICA',w/2,h/2)});
  add(g,mesh(new THREE.PlaneGeometry(2.2,.27),'#fff',{map:ban,id:32}),[0,.55,.06]);
  const tagC=ctex(256,64,(c,w,h)=>{c.fillStyle='#e67e22';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='900 40px Verdana';c.textAlign='center';c.textBaseline='middle';c.fillText('CHUVEIROS',w/2,h/2)});add(g,mesh(new THREE.PlaneGeometry(.5,.12),'#fff',{map:tagC,id:33}),[-.9,2.35,-1.05]);
  const caixa=new THREE.Group();caixa.position.set(.2,1.06,-.25);g.add(caixa);construirPecas(PREFAB.resistencia_nova,caixa);
  // atendente (cabeça de caixa)
  const at=new THREE.Group();at.position.set(.85,0,-.75);g.add(at);add(at,mesh(new THREE.BoxGeometry(.38,.6,.25),'#1f8c7e',{id:34}),[0,1.2,0]);add(at,mesh(new THREE.BoxGeometry(.26,.26,.24),'#c98d66',{id:35}),[0,1.66,0]);
  for(const s of[-1,1])add(at,mesh(new THREE.BoxGeometry(.04,.04,.01),'#111',{id:36}),[s*.06,1.68,.125]);add(at,mesh(new THREE.BoxGeometry(.28,.06,.25),'#2b2018',{id:37}),[0,1.8,0]);
  return{g,cam:{pos:[0,1.55,.55],alvo:[.1,1.15,-.3]}}},
 arena(){const g=grupo('arena');const ar=ctex(256,256,(c,w,h)=>{c.fillStyle='#e8c98f';c.fillRect(0,0,w,h);c.fillStyle='rgba(160,120,70,.25)';for(let i=0;i<60;i++){c.beginPath();c.arc(rnd(i)*w,rnd(i+9)*h,3+rnd(i+4)*6,0,7);c.fill()}},[14,14]);
  const fl=mesh(new THREE.PlaneGeometry(40,40),'#fff',{map:ar,id:50});fl.rotation.x=-Math.PI/2;g.add(fl);
  for(const[x,z,s2,c]of[[-6,-9,2.2,'#d9a066'],[7,-11,2.8,'#c98a55'],[-10,-4,1.6,'#e0b07a'],[11,-3,1.9,'#d39a60'],[3,-14,3.2,'#c48550']]){const r=mesh(new THREE.DodecahedronGeometry(s2,0),c,{id:51});r.position.set(x,s2*.4,z);g.add(r)}
  for(const[x,z]of[[-3.5,-3],[4,-2.5],[-2,-6]]){const cx=mesh(new THREE.BoxGeometry(.8,.8,.8),'#a8743e',{id:52});cx.position.set(x,.4,z);g.add(cx)}
  W.buraco=mesh(new THREE.CircleGeometry(.9,24),'#2a1d12',{id:53});W.buraco.rotation.x=-Math.PI/2;W.buraco.position.set(0,.01,-2);W.buraco.visible=false;g.add(W.buraco);
  W.bigorna=mesh(new THREE.BoxGeometry(.7,.45,.45),'#3a3e48',{id:54});W.bigorna.visible=false;g.add(W.bigorna);
  return{g,cam:{pos:[0,3.2,5.5],alvo:[0,1.0,-2]}}},
 bancada(){const g=grupo('bancada');paredeChao(g,{w:2,d:1.6,h:2.5,parede:TXE.azulejo});add(g,mesh(new THREE.BoxGeometry(1.6,.05,.7),'#ece6d6',{id:40}),[0,.9,-.4]);add(g,mesh(new THREE.BoxGeometry(1.6,.88,.65),'#6e4a2e',{id:41}),[0,.44,-.42]);
  const esp=mesh(new THREE.PlaneGeometry(.7,.6),'#cfe6f0',{id:42});esp.position.set(0,1.55,-.79);g.add(esp);return{g,cam:{pos:[0,1.5,.15],alvo:[0,.95,-.45]}}}};
const CN={};for(const n of new Set(E.passos.map(p=>p.cena)))if(CENAS[n])CN[n]=CENAS[n]();else console.error('cena desconhecida '+n);
// objetos extras da ficha (peças escritas pela IA para temas novos)
for(const ob of E.objetos||[]){const cg=CENA[ob.cena];if(!cg)continue;const g=new THREE.Group();g.position.set(...(ob.pos||[0,1.2,-.6]));cg.add(g);construirPecas(ob.pecas,g)}
// ---------- bonecos (narrativa corrente: câmera longe, manequins, desgraça física) ----------
const BON={};const POSB={};
for(const[id,b]of Object.entries(E.bonecos||{})){const S=criarPersonagem({cabelo:'careca',scale:b.escala||1,C:{skin:b.cor||'#e2b088',card:b.camisa||'#4d6b3a',pants:b.calca||'#2e3340',shoe:'#1b1b1f',brow:'#5a3a20'}});BON[id]={S,b};POSB[id]=b.pos||[0,-2];if(CENA[b.cena||'arena'])CENA[b.cena||'arena'].add(S.root)}
function bonecoAgora(id,t){const B_=BON[id];const[x0,z0]=POSB[id];let P={...STAND,x:x0,z:-z0,ry:B_.b.ry||0,brow:.6};let y=0,rz=0,sy=1,vis=true;
 for(const p of E.passos){for(const a of p.acoes||[]){if(a.boneco!==id||t<a.t0-.3)continue;const w=W8(t,a.t0,a.t1,.3),k=seg(t,a.t0,a.t1);
   if(a.tipo==='feliz')P=L(P,{...P,shL:[-2.6,.3,-.3],shR:[-2.6,-.3,.3],elL:-.3,elR:-.3},w);
   if(a.tipo==='aponta')P=L(P,{...P,shR:[-1.5,0,.15],elR:-.05},w);
   if(a.tipo==='assusta')P=L(P,{...P,shL:[-2.4,.6,-.6],shR:[-2.4,-.6,.6],elL:-2,elR:-2,wide:true,brow:1.3},w);
   if(a.tipo==='anda'&&a.para){const q=[lerp(x0,a.para[0],k),lerp(z0,a.para[1],k)];P.x=q[0];P.z=-q[1];if(k<1)Object.assign(P,walkPose(t*7,.9));P.ry=Math.atan2(a.para[0]-x0,a.para[1]-z0)}}
  const d=p.desgraca;if(d&&(d.boneco||Object.keys(BON)[0])===id&&t>=d.t){const k=t-d.t;
   if(d.tipo==='catapulta'){y=Math.max(-5,k*9-k*k*7);P.x+=k*3;rz=-k*8;P.wide=true}
   if(d.tipo==='buraco'){W.buraco.visible=true;W.buraco.position.set(P.x,.02,-P.z);W.buraco.scale.setScalar(Math.min(1,k/.3));y=-(Math.max(0,k-.5)**2)*6;if(y<-3)vis=false}
   if(d.tipo==='esmagado'){W.bigorna.visible=true;W.bigorna.position.set(P.x,Math.max(1.0*sy+.2,6-k*k*14),-P.z);if(k>.62)sy=.25;P.wide=true}
   if(d.tipo==='escorrega'){rz=-Math.min(1.5,k*4);P.x+=Math.min(1.2,k*2);y=-Math.min(.6,k*k)}}}
 P=life(P,t,1);P.mouth=0;P.blink=(t%3.3)<.12&&!P.wide;posar(P,B_.S);B_.S.root.position.y+=y;B_.S.root.rotation.z=rz;B_.S.root.scale.set(B_.b.escala||1,(B_.b.escala||1)*sy,B_.b.escala||1);B_.S.root.visible=vis}
// ---------- tempo ----------
const passoEm=t=>{let p=E.passos[0];for(const q of E.passos)if(t>=q.t0)p=q;return p};
const acoesEm=t=>E.passos.flatMap(p=>p.acoes||[]).filter(a=>t>=a.t0-.5&&t<a.t1+.5);
// ---------- câmera ----------
function camEE(t){const p=passoEm(t);const cn=CN[p.cena];const c=cn.cam;let pos=new THREE.Vector3(...c.pos),alvo=new THREE.Vector3(...c.alvo);
 if(p.foco&&BON[p.foco]){BON[p.foco].S.root.updateMatrixWorld(true);const fp=BON[p.foco].S.head.getWorldPosition(new THREE.Vector3());fp.y-=.15;const dist=p.plano==='close'?1.7:p.plano==='medio'?2.8:6;const dir=new THREE.Vector3(0,.22,1).normalize();alvo=fp;pos=fp.clone().add(dir.multiplyScalar(dist))}
 else if(p.foco&&PECA[p.foco]){PECA[p.foco].updateMatrixWorld(true);const fp=PECA[p.foco].getWorldPosition(new THREE.Vector3());const dist=p.plano==='close'?.3:p.plano==='medio'?.75:pos.distanceTo(alvo);const dir=pos.clone().sub(alvo).normalize();alvo=fp;pos=fp.clone().add(dir.multiplyScalar(dist));pos.y=Math.max(pos.y,fp.y-.15)}
 // entra no plano com um empurrão leve e segue respirando
 const k=ease(Math.min(1,(t-p.t0)/.5));pos.add(new THREE.Vector3(0,0,(1-k)*.12));
 const d=alvo.clone().sub(pos);const yaw=Math.atan2(d.x,-d.z)*-1,pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));
 const o={x:pos.x,y:pos.y,z:-pos.z,yaw:-Math.atan2(d.x,-d.z),pitch,f:p.plano==='close'?520:470};
 o.yaw=Math.atan2(d.x,-d.z);o.yaw=-o.yaw;o.yaw=Math.atan2(alvo.x-pos.x,-(alvo.z-pos.z));
 o.y+=Math.sin(t*1.3)*.004;o.yaw+=Math.sin(t*.6)*.008;o.pitch+=Math.sin(t*.8)*.006;
 const ch=desgraca(t,'choque');if(ch>0){o.y+=Math.sin(t*60)*.02*ch;o.yaw+=Math.sin(t*47)*.03*ch;o.roll=Math.sin(t*53)*.05*ch}
 return o}
function desgraca(t,tipo){let m=0;for(const p of E.passos){const d=p.desgraca;if(!d||d.tipo!==tipo)continue;const k=t-d.t;if(k>=0&&k<(d.dur||2.2))m=Math.max(m,1-k/(d.dur||2.2)*.6)}return m}
// ---------- peças em ação ----------
function pecasAgora(t){for(const m of Object.values(PECA)){const b=m.userData.base;m.position.set(...b.pos);m.rotation.set(...b.rot);m.visible=true;m.scale.set(1,1,1)}
 const eventos=E.passos.flatMap(p=>p.acoes||[]);
 for(const a of eventos){const m=PECA[a.parte];if(!m||t<a.t0)continue;const k=ease((t-a.t0)/(a.t1-a.t0));const b=m.userData.base;
  if(a.tipo==='desrosquear'){m.rotation.y=b.rot[1]-k*Math.PI*3;m.position.y=b.pos[1]-k*.06;if(t>=a.t1&&a.some!==false)m.visible=false}
  if(a.tipo==='rosquear'){m.rotation.y=b.rot[1]-(1-k)*Math.PI*3;m.position.y=b.pos[1]-(1-k)*.06}
  if(a.tipo==='tirar'){const hp=HR.root.position.clone();m.parent.updateMatrixWorld(true);const loc=m.parent.worldToLocal(hp.clone());m.position.lerpVectors(new THREE.Vector3(...b.pos),loc,k);if(t>a.t1+.6)m.visible=false}
  if(a.tipo==='encaixar'){m.visible=true;const hp=camPt(.1,-.25,-.4);m.parent.updateMatrixWorld(true);const loc=m.parent.worldToLocal(hp);m.position.lerpVectors(loc,new THREE.Vector3(...b.pos),k)}
  if(a.tipo==='desligar'||a.tipo==='ligar'){const on=a.tipo==='ligar';m.position.y=b.pos[1]+(on?lerp(-.04,.03,k)-.03:lerp(.03,-.04,k)-.03)+.03}
  if(a.tipo==='esconder')m.visible=false;if(a.tipo==='mostrar')m.visible=t>=a.t0}
 // estado final das peças (o que já saiu continua fora)
 for(const a of eventos){const m=PECA[a.parte];if(!m)continue;if(a.tipo==='desrosquear'&&t>=a.t1&&!eventos.some(b=>b.parte===a.parte&&b.tipo==='rosquear'&&t>=b.t0))m.visible=false;
  if(a.tipo==='ligar'&&t>=a.t1)m.position.y=m.userData.base.pos[1]+.03;if(a.tipo==='desligar'&&t>=a.t1&&!eventos.some(b=>b.parte===a.parte&&b.tipo==='ligar'&&t>=b.t0))m.position.y=m.userData.base.pos[1]-.04;
  if(a.tipo==='trocar'&&t>=a.t0){m.material.uniforms.col.value.set(a.cor||'#d9a35a')}}
 // água ligada?
 if(W.agua){let on=!!E.agua_inicio;for(const p of E.passos)for(const a of p.acoes||[])if(t>=a.t0){if(a.tipo==='abrir_agua')on=true;if(a.tipo==='fechar_agua')on=false}W.agua.visible=on;W.agua.children.forEach((l,i)=>{l.material.opacity=.4+.2*Math.sin(t*20+i)})}}
// ---------- mãos ----------
function maosEE(t){const shL=camPt(-.22,-.45,.12),shR=camPt(.22,-.45,.12);let wl=camPt(-.26,-.62,-.32),wr=camPt(.26,-.62,-.32),fl=camDir(.1,.25,-1),fr=camDir(-.1,.25,-1),pl=camDir(0,-1,0),pr=camDir(0,-1,0),cL=.7,cR=.7;
 const lado=p=>p.clone().project(camera).x<0?-1:1;
 for(const a of acoesEm(t)){const w=W8(t,a.t0-.3,a.t1+.3,.35);if(w<=0)continue;const m=PECA[a.parte]||(a.parte==='agua'?W.registro:null);
  if(a.tipo==='apontar'&&m){const p=m.getWorldPosition(new THREE.Vector3());wr=wr.clone().lerp(p.clone().add(camDir(.04,-.04,.12)),w);fr=fr.clone().lerp(p.clone().sub(wr).normalize(),w);cR=lerp(cR,.85,w)}
  if(['desrosquear','rosquear'].includes(a.tipo)&&m){const p=m.getWorldPosition(new THREE.Vector3());const tw=Math.sin(t*9)*.03;wl=wl.clone().lerp(p.clone().add(camDir(-.1,-.02+tw,.05)),w);wr=wr.clone().lerp(p.clone().add(camDir(.1,-.02-tw,.05)),w);const up=camDir(0,1,0);fl=fl.clone().lerp(camDir(.6,.6,-.3),w);fr=fr.clone().lerp(camDir(-.6,.6,-.3),w);pl=pl.clone().lerp(camDir(1,0,0),w);pr=pr.clone().lerp(camDir(-1,0,0),w);cL=cR=lerp(.7,.6,w)}
  if(['tirar','encaixar'].includes(a.tipo)&&m){const p=m.getWorldPosition(new THREE.Vector3());wr=wr.clone().lerp(p.clone().add(camDir(.03,-.05,.06)),w);fr=fr.clone().lerp(camDir(-.3,.5,-.8),w);cR=lerp(cR,.85,w)}
  if(['ligar','desligar'].includes(a.tipo)&&m){const p=m.getWorldPosition(new THREE.Vector3());const pt=lado(p)<0;const tgt=p.clone().add(camDir(0,a.tipo==='desligar'?.03:-.03,.07));if(pt){wl=wl.clone().lerp(tgt,w);fl=fl.clone().lerp(camDir(.1,.4,-1),w);cL=lerp(cL,.4,w)}else{wr=wr.clone().lerp(tgt,w);fr=fr.clone().lerp(camDir(-.1,.4,-1),w);cR=lerp(cR,.4,w)}}
  if(a.tipo==='mao_na_agua'){const p=PECA.corpo?PECA.corpo.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,-.45,0)):camPt(0,0,-.5);wr=wr.clone().lerp(p,w);fr=fr.clone().lerp(camDir(-.2,.3,-1),w);pr=pr.clone().lerp(camDir(0,1,.2),w);cR=lerp(cR,.2,w)}
  if(a.tipo==='segurar'&&m){const p=m.getWorldPosition(new THREE.Vector3());wl=wl.clone().lerp(p.clone().add(camDir(-.06,-.02,.05)),w);wr=wr.clone().lerp(p.clone().add(camDir(.06,-.02,.05)),w);cL=cR=lerp(.7,.85,w)}}
 const ch=desgraca(t,'choque');if(ch>0){const j=new THREE.Vector3(Math.sin(t*71),Math.sin(t*83),0).multiplyScalar(.02*ch);wl.add(j);wr.sub(j);cL=cR=0}
 placeHand(HL,wl,fl,pl,cL,undefined,shL);placeHand(HR,wr,fr,pr,cR,undefined,shR)}
// ---------- HUD estilo jogo (pixel) ----------
const PX=document.createElement('canvas');const PXG=PX.getContext('2d');
function pixelTxt(txt,cor,borda,alt){// desenha pequeno e amplia sem suavizar = letra pixelada de verdade
 const h=(alt||9)+3;PXG.font=`900 ${h}px Verdana,sans-serif`;const w=Math.ceil(PXG.measureText(txt).width)+5;PX.width=w;PX.height=h+6;PXG.font=`900 ${h}px Verdana,sans-serif`;PXG.imageSmoothingEnabled=false;PXG.textBaseline='top';
 PXG.fillStyle=borda||'#111';for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,-1],[1,-1],[-1,1]])PXG.fillText(txt,2+dx,2+dy);PXG.fillStyle=cor||'#fff';PXG.fillText(txt,2,2);return PX.toDataURL()}
const HCSS=document.createElement('style');HCSS.textContent=`#ovl .px{image-rendering:pixelated;position:absolute}#ovl .pnl{position:absolute;background:#1c2233;border:4px solid #0b0e16;box-shadow:0 0 0 3px #7a8299 inset;border-radius:6px;color:#fff;font:700 22px "Courier New",monospace;padding:12px 16px;text-transform:uppercase}
#ovl .pnl b{color:#ffb347}#ovl .pnl .ok{color:#6ee07a}#ovl .pnl .no{color:#ff6b6b}`;document.head.appendChild(HCSS);
function imgPx(src,x,y,esc,extra=''){return`<img class="px" src="${src}" style="left:${x}px;top:${y}px;transform:translateX(-50%) scale(${esc});transform-origin:top center;${extra}">`}
function hud(t){let h='';const p=passoEm(t);
 if(E.pov)h+=`<div class="pnl" style="left:50%;top:70px;transform:translateX(-50%);font-size:20px;white-space:nowrap;padding:8px 14px">${E.pov.replace(/^POV:/,'<b>POV:</b>')}</div>`;
 for(const q of E.passos){if(!q.hud||t<q.t0||t>q.t1+.2)continue;const k=Math.min(1,(t-q.t0)/.25);const H=q.hud;
  if(H.termometro!==undefined){const v=H.termometro;h+=imgPx(pixelTxt(v+'°C',v>=30?'#ff9f43':'#6fd0ff','#0b0e16',11),360,170,5*k)}
  if(H.cronometro){const s=Math.max(0,H.cronometro-(t-q.t0));h+=imgPx(pixelTxt('0:'+String(Math.ceil(s)).padStart(2,'0'),'#ffb347','#0b0e16',11),360,170,5*k)}
  if(H.lista)h+=`<div class="pnl" style="left:50px;top:240px;width:600px;transform:scale(${k});transform-origin:top left">${H.titulo?`<b>${H.titulo}</b><br>`:''}${H.lista.map((x,i)=>`<span class="${x.startsWith('x ')?'no':'ok'}">${x.startsWith('x ')?'✗':'✓'}</span> ${x.replace(/^x /,'')}`).join('<br>')}</div>`;
  if(H.aviso)h+=`<div class="pnl" style="left:50px;top:240px;width:600px;border-color:#5a0b0b;box-shadow:0 0 0 3px #ff6b6b inset;transform:scale(${k});transform-origin:top left"><span class="no">⚠</span> ${H.aviso}</div>`;
  if(H.etiqueta)h+=`<div class="pnl" style="left:430px;top:500px;background:#e67e22;box-shadow:none;font-size:28px;transform:rotate(-6deg) scale(${k})">${H.etiqueta}</div>`}
 // reação grande (BRRR!, QUEIMOU!...)
 for(const q of E.passos){if(!q.reacao)continue;const rt=q.reacao_t??q.t0+.4;const d=t-rt;if(d<0||d>1.6)continue;const s=d<.2?d/.2*1.2:1.2-Math.min(.2,(d-.2))*1;h+=imgPx(pixelTxt(q.reacao,q.reacao_cor||'#6fd0ff','#0b0e16',10),360,520,6*s,`opacity:${Math.min(1,(1.6-d)*3)}`)}
 // desgraças na tela
 const ch=desgraca(t,'choque');if(ch>0)h+=`<div style="left:0;top:0;width:720px;height:1280px;background:${Math.sin(t*40)>0?'rgba(255,255,170,':'rgba(40,60,255,'}${.35*ch})"></div>`+imgPx(pixelTxt('ZZZT!','#fff36b','#0b0e16',10),360,430,7);
 const qm=desgraca(t,'queimou');if(qm>0)h+=`<div style="left:0;top:0;width:720px;height:1280px;background:rgba(120,20,0,${.25*qm})"></div>`;
 return h}
// fumaça e faísca 3D
const FUMO=[...Array(14)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({color:'#5a5f66',transparent:true,opacity:.6,depthWrite:false}));m.userData.skipN=true;scene.add(m);return m});
const FAIS=[...Array(16)].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.004,.004,.05),new THREE.MeshBasicMaterial({color:'#fff36b'}));m.userData.skipN=true;scene.add(m);return m});
function efeitos3d(t){const foco=PECA.corpo||PECA[Object.keys(PECA)[0]];const fp=foco?foco.getWorldPosition(new THREE.Vector3()):new THREE.Vector3();
 const qm=desgraca(t,'queimou');FUMO.forEach((m,i)=>{const u=((t*.6+i/14)%1);m.visible=qm>0;m.position.set(fp.x+Math.sin(i*2.1)*.06,fp.y-.1+u*.5,fp.z+Math.cos(i*1.7)*.06);m.scale.setScalar(1+u*3);m.material.opacity=.6*(1-u)});
 const ch=desgraca(t,'choque');FAIS.forEach((m,i)=>{m.visible=ch>0&&Math.sin(t*50+i)>0;const a=rnd(i+Math.floor(t*20))*Math.PI*2;m.position.set(fp.x+Math.cos(a)*.08,fp.y-.13+rnd(i*3+Math.floor(t*20))*.1,fp.z+Math.sin(a)*.08);m.lookAt(fp)})}
// ---------- legenda pixelada palavra por palavra ----------
function legendaEE(t){const ws=E.palavras.filter(w=>t>=w[0]-0.05&&t<w[1]+.25);if(!ws.length)return'';// mostra até 3 palavras do grupo atual
 const cur=E.palavras.findIndex(w=>t>=w[0]&&t<w[1]+.25);const g0=Math.max(0,cur-(cur%3));const grp=E.palavras.slice(g0,g0+3).filter(w=>w[4]===E.palavras[Math.max(cur,0)][4]);
 let x=0;const imgs=[];for(const w of grp){const on=t>=w[0];const src=pixelTxt(w[2].toUpperCase(),w[3]?'#ffb347':(on?'#ffffff':'#c9ccd6'),'#0b0e16',9);imgs.push(src)}
 const top=passoEm(t).cena==='arena'||passoEm(t).legenda_baixa?1010:770;return`<div style="left:0;top:${top}px;width:720px;text-align:center">${imgs.map(s=>`<img src="${s}" style="position:relative;image-rendering:pixelated;height:46px;margin:0 7px">`).join('')}</div>`}
// ---------- quadro ----------
async function seek(t){const p=passoEm(t);for(const[n,c]of Object.entries(CN))c.g.visible=n===p.cena;
 pecasAgora(t);if(W.buraco){W.buraco.visible=false;W.bigorna.visible=false}for(const id of Object.keys(BON))bonecoAgora(id,t);const c=camEE(t);setCam(c);maosEE(t);const semMaos=p.cena==='arena'||p.sem_maos;HL.root.visible=HR.root.visible=!semMaos;efeitos3d(t);
 W.bigorna&&(W.bigorna.visible=W.bigorna.visible&&p.cena==='arena');PH.position.copy(V(0,-9,0));
 LIGHT.pos.value.copy(camPt(.3,.6,.2));LIGHT.tint.value.set('#ffffff');
 finalizarQuadro(t,{});const fim=E.final&&t>=E.final.t;
 OV.innerHTML=hud(t)+(fim?'':legendaEE(t))+(fim?`<div class="pnl" style="left:110px;top:430px;width:500px;text-align:center;font-size:30px;line-height:1.5">${E.final.texto||'COMENTA QUAL<br>CONSERTO É O<br><b>PRÓXIMO!</b>'}</div>`:'')}
window.CHECAR=function(){const av=[];for(const p of E.passos){if(!p.foco||!PECA[p.foco])continue;const t=(p.t0+p.t1)/2;setCam(camEE(t));pecasAgora(t);const m=PECA[p.foco];if(!m.visible)continue;
  const b=new THREE.Box3().setFromObject(m);const c=b.getCenter(new THREE.Vector3()).project(camera);const sz=b.getSize(new THREE.Vector3()).length();const dist=camera.position.distanceTo(b.getCenter(new THREE.Vector3()));
  if(Math.abs(c.x)>.9||Math.abs(c.y)>.9||c.z>1)av.push(`passo em ${p.t0.toFixed(1)}s: "${p.foco}" fora da tela`);else if(p.plano==='close'&&sz/dist<.12)av.push(`passo em ${p.t0.toFixed(1)}s: "${p.foco}" pequeno demais pra um close (aumente a peça ou use plano medio)`)}
 const longas=E.palavras.filter(w=>w[2].length>14);if(longas.length)av.push('palavras muito longas na legenda: '+longas.map(w=>w[2]).join(', '));return av};
window.META={T,EV:[],music:[]};window.seek=seek;document.fonts.ready.then(()=>window.ready=true);
