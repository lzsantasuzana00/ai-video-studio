
// ===================================================================================
// RUNTIME DO POV — lê window.FICHA (gerada pelo montador a partir da ficha do roteiro) e anima TUDO:
// personagens (andar contornando móveis, sentar, apontar, falar virado pra quem ouve), câmera do "você",
// mãos (sempre do lado certo da tela), celular, porta/janela/luz, legendas, balão e tela final.
// A IA não escreve este arquivo. Ela só escreve a ficha (roteiros/epNN.json).
// ===================================================================================
const F=window.FICHA;const FPS=30;const NF=Math.ceil(T*FPS)+2;
const CEN=CENARIOS[F.cenario]();scene.background=new THREE.Color(CEN.ceu||'#000');
CONTATO=F.contato||CONTATO;
// ---------- elenco ----------
const PRESETS={
 idosa:{saia:true,cabelo:'coque',oculos:true,rugas:true,brincos:true,avental:true,C:{skin:'#e2a67a',hair:'#dcd8d0',card:'#8a69ab',dress:'#2d4b7c',brow:'#a8a39a'}},
 idoso:{cabelo:'careca',oculos:true,rugas:true,barba:'#cfcac2',C:{skin:'#d9a07a',card:'#7a6a50',pants:'#4a4a55',brow:'#cfcac2'}},
 mae:{saia:true,cabelo:'fofo',brincos:true,C:{skin:'#c98d66',hair:'#2b1d16',card:'#c0574a',dress:'#3b4a6b',brow:'#2b1d16'}},
 pai:{barba:'#3a2418',scale:1.08,C:{skin:'#c98a5e',hair:'#2e2018',card:'#4f6e3e',pants:'#33405c',brow:'#2e2018'}},
 jovem_m:{scale:1.0,C:{skin:'#e0ac80',hair:'#1a120c',card:'#2f6db0',pants:'#2e3340',brow:'#1a120c'}},
 jovem_f:{saia:true,cabelo:'fofo',C:{skin:'#e8b590',hair:'#6b3a1a',card:'#8f5bff',dress:'#2f3142',brow:'#6b3a1a'}},
 menino:{scale:.78,C:{skin:'#d9a07a',hair:'#2a1a10',card:'#d08a2a',pants:'#2f3142',brow:'#2a1a10'}},
 menina:{saia:true,cabelo:'coque',scale:.78,C:{skin:'#f0c29e',hair:'#3a2414',card:'#5dbb63',dress:'#c0574a',brow:'#3a2414'}},
 bicho:{scale:1.22,cabelo:'careca',C:{skin:'#2a2018',hair:'#1a120c',card:'#2a2018',pants:'#2a2018',shoe:'#1a120c',brow:'#0a0806'}}};
const ACT={};// id -> {S,cfg,...}
function fazerBicho(S){// transforma o molde num bicho de verdade: focinho, orelhas, pelo, garras, olhos amarelos
 const FUR='#2a2018',DK='#140e0a';
 add(S.head,mesh(new THREE.ConeGeometry(.055,.13,10),FUR,{id:90}),[0,-.03,.13],[Math.PI/2,0,0]);add(S.head,mesh(new THREE.SphereGeometry(.022,10,8),'#0a0806',{id:91}),[0,-.03,.2]);
 for(const s of[-1,1]){add(S.head,mesh(new THREE.ConeGeometry(.035,.11,6),FUR,{id:92}),[s*.07,.12,-.01],[0,0,s*.3]);}
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(S.spine,mesh(new THREE.ConeGeometry(.03,.12,5),DK,{id:93}),[Math.cos(a)*.14,.3+Math.sin(i*1.7)*.05,Math.sin(a)*.11],[Math.sin(a)*.8,0,-Math.cos(a)*.8])}
 for(const wr of[S.wrL,S.wrR])for(let k=0;k<4;k++)add(wr,mesh(new THREE.ConeGeometry(.01,.07,6),'#f4eedc',{id:94}),[-.024+k*.016,-.09,.02],[.3,0,0]);
 for(const e of S.eyes){e.material.uniforms.col.value.set('#ffe14a');e.material.uniforms.emis.value=1}for(const p of S.pupils)p.scale.set(.5,1.2,.4);
 S.mOpen.material.uniforms.col.value.set('#3a0a0a');S.teeth.scale.set(1.2,1.6,1)}
for(const[id,c]of Object.entries(F.elenco)){if(id==='voce')continue;const P=PRESETS[c.tipo]||PRESETS.jovem_m;const S=criarPersonagem({...P,C:{...P.C,...(c.cores||{})}});if(c.tipo==='bicho')fazerBicho(S);ACT[id]={S,c,id}}
// ---------- navegação (grade + A*) pra ninguém atravessar móvel ----------
const NAV=(()=>{const[bx0,bx1,bz0,bz1]=CEN.bounds,cs=.1,nx=Math.ceil((bx1-bx0)/cs),nz=Math.ceil((bz1-bz0)/cs);const blk=new Uint8Array(nx*nz);
 const pad=.28;for(const[x0,z0,x1,z1]of CEN.obst)for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=bx0+(i+.5)*cs,z=bz0+(j+.5)*cs;if(x>x0-pad&&x<x1+pad&&z>z0-pad&&z<z1+pad)blk[i+j*nx]=1}
 const cell=(x,z)=>[Math.max(0,Math.min(nx-1,Math.floor((x-bx0)/cs))),Math.max(0,Math.min(nz-1,Math.floor((z-bz0)/cs)))];
 const free=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&!blk[i+j*nx];
 const los=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05);for(let k=0;k<=n;k++){const[i,j]=cell(lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n));if(!free(i,j))return false}return true};
 function find(a,b){// fora do cômodo (ex.: "fora") vira passagem direta pela porta
  const ins=p=>p[0]>bx0&&p[0]<bx1&&p[1]>bz0&&p[1]<bz1;if(!ins(a)||!ins(b)){const d=CEN.marcas.porta;const pin=[d[0],d[1]];return(!ins(a)&&!ins(b))?[a,b]:!ins(a)?[a,pin,...find(pin,b).slice(1)]:[...find(a,pin),b]}
  const[si,sj]=cell(...a),[ti,tj]=cell(...b);const near=(i,j)=>{if(free(i,j))return[i,j];for(let r=1;r<8;r++)for(let di=-r;di<=r;di++)for(let dj=-r;dj<=r;dj++)if(free(i+di,j+dj))return[i+di,j+dj];return[i,j]};
  const[s0,s1]=near(si,sj),[t0,t1]=near(ti,tj);const key=(i,j)=>i+j*nx;const g=new Float32Array(nx*nz).fill(1e9),from=new Int32Array(nx*nz).fill(-1);const open=[[0,s0,s1]];g[key(s0,s1)]=0;
  while(open.length){open.sort((p,q)=>p[0]-q[0]);const[,i,j]=open.shift();if(i===t0&&j===t1)break;for(const[di,dj,c]of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]]){const a2=i+di,b2=j+dj;if(!free(a2,b2))continue;const ng=g[key(i,j)]+c;if(ng<g[key(a2,b2)]){g[key(a2,b2)]=ng;from[key(a2,b2)]=key(i,j);open.push([ng+Math.hypot(a2-t0,b2-t1),a2,b2])}}}
  let k=key(t0,t1);const pts=[];while(k>=0){pts.push([bx0+((k%nx)+.5)*cs,bz0+(Math.floor(k/nx)+.5)*cs]);k=from[k]}pts.reverse();if(!pts.length)return[a,b];pts[0]=a;pts.push(b);
  const out=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!los(pts[i],pts[j]))j--;out.push(pts[j]);i=j}return out}
 return{find,livre:(x,z)=>{const[i,j]=cell(x,z);return free(i,j)}}})();
const plen=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
function along(p,k){let tot=plen(p),d=k*tot;for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=l||i===p.length-1){const u=l?Math.min(1,d/l):1;return{x:lerp(p[i-1][0],p[i][0],u),z:lerp(p[i-1][1],p[i][1],u),ry:faceTo(p[i-1][0],p[i-1][1],p[i][0],p[i][1])}}d-=l}return{x:p[0][0],z:p[0][1],ry:0}}
function saida(m){// ponto livre ao lado de um assento (pra levantar/sentar sem atravessar o móvel)
 const ry=m[2]??0,f=[Math.sin(ry),-Math.cos(ry)],sd=[f[1],-f[0]];for(const d of[.55,.7,.9])for(const v of[f,[-sd[0],-sd[1]],sd,[-f[0],-f[1]]]){const x=m[0]+v[0]*d,z=m[1]+v[1]*d;if(NAV.livre(x,z))return[x,z]}return[m[0]+f[0]*.6,m[1]+f[1]*.6]}
const MK=n=>{const m=CEN.marcas[n];if(!m)throw new Error('Marca "'+n+'" não existe no cenário '+F.cenario+'. Use: '+Object.keys(CEN.marcas).join(', '));return m};
const EV=F.eventos;
// ---------- trilha pré-calculada (posições, direção, sentado) de cada personagem e do você ----------
function trilha(id){const ini=MK(F.inicio[id]||'centro');let cur={x:ini[0],z:ini[1],ry:ini[2]??0,sit:ini[3]==='sentado',vis:!(F.elenco[id]||{}).fora,mark:F.inicio[id]};
 const segs=[];// {t0,t1,path,run}
 const evs=EV.filter(e=>e.quem===id).sort((a,b)=>a.t0-b.t0);const st=[];let lastT=0;
 for(const e of evs){if(['anda_ate','corre_ate','entra','sai','esconde_em'].includes(e.tipo)){let tg=MK(e.tipo==='sai'?'fora':e.alvo);if(tg[3]==='sentado'){const sx=saida(tg);tg=[sx[0],sx[1],tg[2]]}const from=cur.vis?[cur.x,cur.z]:MK('fora');
   const p=NAV.find(from,[tg[0],tg[1]]);segs.push({t0:e.t0,t1:e.t1,p,run:e.tipo==='corre_ate',from:{...cur},tg});cur={x:tg[0],z:tg[1],ry:tg[2]??0,sit:false,vis:e.tipo!=='sai',mark:e.alvo}}
  if(e.tipo==='senta'){const m=CEN.marcas[e.alvo||cur.mark];if(m){const from={x:cur.x,z:cur.z};cur={...cur,x:m[0],z:m[1],ry:m[2]??cur.ry,mark:e.alvo||cur.mark};segs.push({t0:e.t0,t1:e.t1,sitTo:1,at:{...cur},from})}else segs.push({t0:e.t0,t1:e.t1,sitTo:1,at:{...cur}});cur={...cur,sit:true}}
  if(e.tipo==='levanta'){const m=CEN.marcas[cur.mark];const ex=m&&m[3]==='sentado'?saida(m):[cur.x,cur.z];segs.push({t0:e.t0,t1:e.t1,sitTo:0,at:{...cur},to:{x:ex[0],z:ex[1]}});cur={...cur,x:ex[0],z:ex[1],sit:false}}
  if(e.tipo==='aparece')segs.push({t0:e.t0,t1:e.t1,vis:1});if(e.tipo==='some')segs.push({t0:e.t0,t1:e.t1,vis:0})}
 const arr=[];let state={x:ini[0],z:ini[1],ry:ini[2]??0,sit:ini[3]==='sentado'?1:0,vis:cur.vis&&!(F.elenco[id]||{}).fora?1:((F.elenco[id]||{}).fora?0:1),walk:0,run:0,ph:0};
 for(let f=0;f<NF;f++){const t=f/FPS;state.walk=0;
  for(const s of segs){if(t<s.t0)continue;if(s.p){const k=Math.min(1,(t-s.t0)/Math.max(.1,s.t1-s.t0));const q=along(s.p,ease(k));state.x=q.x;state.z=q.z;if(k<1){state.ry=q.ry;state.walk=1;state.run=s.run?1:0;state.vis=1;state.sit=0}else{state.ry=s.tg[2]??q.ry;state.vis=s.tg===CEN.marcas.fora?0:1}}
   if(s.sitTo!==undefined){const k=seg(t,s.t0,s.t1);state.sit=s.sitTo?k:1-k;if(s.at){state.ry=s.at.ry;if(s.to){state.x=lerp(s.at.x,s.to.x,seg(t,s.t0+(s.t1-s.t0)*.4,s.t1));state.z=lerp(s.at.z,s.to.z,seg(t,s.t0+(s.t1-s.t0)*.4,s.t1))}else if(s.from){state.x=lerp(s.from.x,s.at.x,seg(t,s.t0,s.t0+(s.t1-s.t0)*.6));state.z=lerp(s.from.z,s.at.z,seg(t,s.t0,s.t0+(s.t1-s.t0)*.6))}else{state.x=s.at.x;state.z=s.at.z}}}
   if(s.vis!==undefined)state.vis=s.vis}
  arr.push({...state})}
 return arr}
const TR={};for(const id of Object.keys(ACT))TR[id]=trilha(id);TR.voce=trilha('voce');
const fr=t=>Math.max(0,Math.min(NF-1,Math.round(t*FPS)));
const headPos=id=>{const a=ACT[id];if(!a)return null;a.S.head.updateMatrixWorld(true);return a.S.head.getWorldPosition(new THREE.Vector3())};
const markPos=(n,y=1.4)=>{const m=MK(n);return V(m[0],y,m[1])};
// quem fala quando
const FALAS=EV.filter(e=>e.tipo==='fala');
const falando=(id,t)=>FALAS.some(e=>e.quem===id&&t>=e.t0&&t<e.t1);
const flap=(t,ph)=>{const v=(Math.sin(t*21+ph)+Math.sin(t*33.7+1+ph)+Math.sin(t*13.1))/3;return Math.max(0,Math.min(1,.35+v*.9))};
function janelaDe(id,t,tipos){return EV.find(e=>e.quem===id&&tipos.includes(e.tipo)&&t>=e.t0-.4&&t<e.t1+.4)}
// ---------- pose de cada personagem ----------
function poseDe(id,t){const a=ACT[id],s=TR[id][fr(t)];if(!s.vis){a.S.root.visible=false;return}a.S.root.visible=true;
 let P={...STAND,x:s.x,z:s.z,ry:s.ry,brow:.6};
 if(s.sit>0)P=L(P,{...SIT,x:s.x,z:s.z,ry:s.ry},s.sit);
 if(s.walk)Object.assign(P,walkPose(t*(s.run?11:7),s.run?1.2:.9));
 // olhar: quem fala olha pra quem ouve (padrão: o você); quem ouve olha pra quem fala
 const tf=falando(id,t)?FALAS.find(e=>e.quem===id&&t>=e.t0&&t<e.t1):null;const outro=FALAS.find(e=>e.quem!==id&&t>=e.t0&&t<e.t1);
 let alvo=null;if(tf)alvo=tf.olha||'voce';else if(outro&&!F.elenco[outro.quem]?.fora)alvo=outro.quem;
 const ev=EV.find(e=>e.quem===id&&e.alvo&&['olha','aponta'].includes(e.tipo)&&t>=e.t0&&t<e.t1+.3);if(ev)alvo=ev.alvo;
 if(alvo&&!s.walk){let tp;if(alvo==='voce'){const v=TR.voce[fr(t)];tp=[v.x,v.z]}else if(ACT[alvo]){const o=TR[alvo][fr(t)];tp=[o.x,o.z]}else if(CEN.marcas[alvo])tp=CEN.marcas[alvo];
  if(tp){const want=faceTo(s.x,s.z,tp[0],tp[1]);let d=want-P.ry;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const body=s.sit>.5?Math.max(-.5,Math.min(.5,d)):d*.75;P.ry+=body;P.hdRy=(d-body)}}
 // gestos de fala (variados, com entrada e saída suaves)
 for(const e of FALAS.filter(e=>e.quem===id)){const w=W8(t,e.t0,e.t1,.35);if(w<=0)continue;const n=(e.idx||0)%3;
  const g=n===0?{shR:[-.9,.2,.2],elR:-1.1}:n===1?{shL:[-.8,-.2,-.2],elL:-1.2,shR:[-.7,.2,.2],elR:-1.0}:{shL:[-1.0,.3,-.3],elL:-.6};P=L(P,Object.assign({},P,g),w*.8)}
 // ações com o corpo
 const A=(tipos,d,f=.35)=>{for(const e of EV.filter(e=>e.quem===id&&tipos.includes(e.tipo))){const w=W8(t,e.t0,e.t1,f);if(w>0)P=L(P,Object.assign({},P,typeof d==='function'?d(e,t):d),w)}};
 A(['aponta'],{shR:[-1.5,0,.15],elR:-.05,brow:1});
 A(['assusta'],{shL:[-2.6,.3,-.3],shR:[-2.6,-.3,.3],elL:-.4,elR:-.4,wide:true,brow:1.3,spRx:-.1});
 A(['maos_na_cabeca'],{shL:[-2.4,.6,-.6],shR:[-2.4,-.6,.6],elL:-2.2,elR:-2.2,wide:true,brow:1.2});
 A(['acena'],(e,t)=>({shR:[-2.6,0,.4+Math.sin(t*10)*.3],elR:-.4}));
 A(['fecha_janela','abre_janela','tranca_porta','abre_porta','fecha_porta','segura_porta'],{shL:[-1.4,.1,-.1],shR:[-1.4,-.1,.1],elL:-.3,elR:-.3,spRx:.08});
 A(['bate_na_porta'],(e,t)=>({shR:[-1.6,0,.2],elR:-.8+Math.max(0,Math.sin(t*14))*.6}));
 A(['treme'],(e,t)=>({hdRz:Math.sin(t*30)*.05,shL:[-.4,0,-.4],shR:[-.4,0,.4],wide:true}));
 if(!s.walk)life(P,t+id.length,s.sit>.5?.5:1);
 const sp=falando(id,t);P.mouth=sp?flap(t,id.length):0;P.blink=(t%(3.5+id.length*.3))<.12&&!P.wide;
 if(A&&EV.some(e=>e.quem===id&&e.tipo==='assusta'&&t>=e.t0&&t<e.t1))P.mouth=.8;
 posar(P,a.S)}
// ---------- objetos do cenário ----------
function objetos(t){const o=CEN.objs;
 if(o.janela){let k=F.janela_inicio==='fechada'?1:0;for(const e of EV.filter(e=>['fecha_janela','abre_janela'].includes(e.tipo))){const kk=seg(t,e.t0+.3,e.t1-.2);if(t>=e.t0)k=e.tipo==='fecha_janela'?kk:1-kk}o.janela.set(k)}
 if(o.porta){let k=0,lk=0;for(const e of EV.filter(e=>['abre_porta','fecha_porta','entra','sai','tranca_porta','destranca_porta'].includes(e.tipo))){if(t<e.t0)continue;const kk=seg(t,e.t0+.2,e.t1-.2);
   if(e.tipo==='abre_porta')k=kk;if(e.tipo==='fecha_porta')k=1-kk;if(e.tipo==='tranca_porta')lk=kk;if(e.tipo==='destranca_porta')lk=1-kk;
   if(e.tipo==='entra'||e.tipo==='sai'){k=Math.max(k,W8(t,e.t0,e.t0+Math.min(2.2,e.t1-e.t0),.4))}}
  let sh=0;for(const e of EV.filter(e=>e.tipo==='bate_na_porta'||e.tipo==='pancada')){if(t>=e.t0&&t<e.t1){const ph=((t-e.t0)%.5);sh=Math.max(sh,Math.max(0,1-ph*6))}}
  o.porta.set(k,lk,sh)}
 if(o.luz){let on=F.luz_inicio!=='apagada';for(const e of EV.filter(e=>['apaga_luz','acende_luz','luz_pisca'].includes(e.tipo))){if(t<e.t0)continue;if(e.tipo==='apaga_luz')on=false;if(e.tipo==='acende_luz')on=true;if(e.tipo==='luz_pisca'&&t<e.t1)on=Math.sin(t*40)>0}o.luz.set(on)
  LIGHT.pos.value.copy(o.luz.pos());LIGHT.tint.value.set(on?'#ffe9c4':'#3a4466');LIGHT.moon.value=on?.15:.55}}
// ---------- câmera do você (pré-calculada com suavização) ----------
const CAMTR=(()=>{const out=[];let yaw=MK(F.inicio.voce||'voce')[2]??0,pitch=0,yv=0,pv=0;
 for(let f=0;f<NF;f++){const t=f/FPS,s=TR.voce[f];const eye=s.sit>.5?1.12:1.48;
  // pra onde olhar: ação do você > quem está falando > último alvo
  let tgt=null;const ve=EV.find(e=>e.quem==='voce'&&e.alvo&&t>=e.t0-.3&&t<e.t1&&!['anda_ate','corre_ate'].includes(e.tipo));
  if(ve){tgt=ACT[ve.alvo]?'@'+ve.alvo:ve.alvo}
  else if(EV.some(e=>e.quem==='voce'&&['fecha_janela','abre_janela'].includes(e.tipo)&&t>=e.t0-.3&&t<e.t1))tgt='janela';
  else if(EV.some(e=>e.quem==='voce'&&['tranca_porta','abre_porta','fecha_porta','segura_porta'].includes(e.tipo)&&t>=e.t0-.3&&t<e.t1))tgt='porta';
  else{const fe=FALAS.find(e=>e.quem!=='voce'&&t>=e.t0-.25&&t<e.t1);if(fe)tgt=F.elenco[fe.quem]?.fora||!TR[fe.quem][f].vis?'porta':'@'+fe.quem;
   const fv=FALAS.find(e=>e.quem==='voce'&&t>=e.t0-.25&&t<e.t1);// o você fala virado pra quem ouve: 'olha' ou o personagem visível mais perto
   if(fv&&!EV.some(e=>e.quem==='voce'&&['le_mensagem','pega_celular','digita'].includes(e.tipo)&&t>=e.t0&&t<e.t1)){if(fv.olha)tgt=ACT[fv.olha]?'@'+fv.olha:fv.olha;else{let best=null,bd=1e9;for(const id of Object.keys(ACT)){const o=TR[id][f];if(!o.vis)continue;const d=Math.hypot(o.x-s.x,o.z-s.z);if(d<bd){bd=d;best=id}}if(best)tgt='@'+best}}}
  if(!tgt)tgt=out.length?out[out.length-1].tgt:null;
  let tx,ty,tz;if(tgt&&tgt[0]==='@'){const o=TR[tgt.slice(1)][f];tx=o.x;tz=o.z;ty=(o.sit>.5?1.0:1.5)*(PRESETS[F.elenco[tgt.slice(1)].tipo]?.scale||1)}else if(tgt&&CEN.objs[tgt]&&CEN.objs[tgt].z!==undefined){const ob=CEN.objs[tgt];tx=ob.x;tz=ob.z;ty=tgt==='janela'?ob.y+ob.h*.5:1.15}else if(tgt&&CEN.marcas[tgt]){const m=CEN.marcas[tgt];tx=m[0];tz=m[1];ty=1.25}
  let wy=yaw,wp=0;if(tx!==undefined){wy=Math.atan2(tx-s.x,tz-s.z);wp=Math.atan2(ty-eye,Math.hypot(tx-s.x,tz-s.z))}
  if(s.walk){wy=s.ry;wp=-.05}
  let d=wy-yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
  // mola criticamente amortecida (vira rápido, sem tremer)
  const k=s.walk?8:5.5;yv+=(d*k*k-2*k*yv)/FPS;yaw+=yv/FPS;pv+=((wp-pitch)*k*k-2*k*pv)/FPS;pitch+=pv/FPS;
  out.push({x:s.x,z:s.z,y:eye,yaw,pitch,tgt,walk:s.walk,run:s.run})}return out})();
function camAgora(t){const c={...CAMTR[fr(t)]};c.f=430;
 const sc=EV.filter(e=>(e.tipo==='assusta'&&e.quem==='voce')||e.tipo==='pancada'||e.tipo==='bate_na_porta');let h=0;for(const e of sc){const d=t-e.t0;if(d>=0&&d<.5)h=Math.max(h,1-d/.5)}
 c.y+=Math.sin(t*40)*.025*h;c.roll=Math.sin(t*33)*.02*h;if(c.walk){c.y+=Math.abs(Math.sin(t*(c.run?11:7)))*(c.run?.07:.035);c.roll=(c.roll||0)+Math.sin(t*(c.run?5.5:3.5))*.015}
 c.yaw+=Math.sin(t*.5)*.012;c.pitch+=Math.sin(t*.7)*.008;
 const z=EV.find(e=>e.tipo==='zoom'&&t>=e.t0&&t<e.t1);if(z)c.f=lerp(430,z.f||640,W8(t,z.t0,z.t1,.4));
 if(t<.9)c.f=lerp(600,430,ease(t/.9));// gancho: começa perto e abre
 return c}
// ---------- mãos do você (o lado vem da posição NA TELA — nunca invertem) ----------
const PHONE_EV=EV.filter(e=>e.quem==='voce'&&['le_mensagem','pega_celular','digita'].includes(e.tipo));
function maos(t){const shL=camPt(-.22,-.42,.12),shR=camPt(.22,-.42,.12);const trem=.002*Math.sin(t*9)+(EV.some(e=>e.quem==='voce'&&e.tipo==='treme'&&t>=e.t0&&t<e.t1)?.006*Math.sin(t*31):0);
 let wl=camPt(-.25,-.64,-.3),wr=camPt(.25,-.64,-.3),fl=camDir(.05,.15,-1),fr_=camDir(-.05,.15,-1),pl=camDir(0,-1,0),pr=camDir(0,-1,0),cL=.75,cR=.75,thR;
 const s=TR.voce[fr(t)];if(s.walk){const k=Math.sin(t*(s.run?11:7));wl=camPt(-.27,-.42+k*.08,-.3);wr=camPt(.27,-.42-k*.08,-.3);cL=cR=.9}
 // celular
 let pk=0,msgs=[];for(const e of PHONE_EV)pk=Math.max(pk,W8(t,e.t0,e.t1,.4));
 const lidas=EV.filter(e=>e.tipo==='le_mensagem'&&e.msg&&t>=e.t0+.3);msgs=lidas.map(e=>({lines:quebra(e.msg,22),t:'22:47',bold:true}));
 if(pk>0){drawPhone(msgs.slice(-3),EV.some(e=>e.tipo==='digitando'&&t>=e.t0&&t<e.t1),t);PH.position.copy(camPt(.15,-.62,-.2).lerp(camPt(0,-.065,-.21),pk));
  PH.quaternion.copy(camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.12,0,-.06))));PH.updateMatrixWorld();
  const px=new THREE.Vector3(1,0,0).transformDirection(PH.matrixWorld),py=new THREE.Vector3(0,1,0).transformDirection(PH.matrixWorld),pz=new THREE.Vector3(0,0,1).transformDirection(PH.matrixWorld);
  wr=PH.position.clone().add(px.clone().multiplyScalar(.07)).add(py.clone().multiplyScalar(-.045)).add(pz.clone().multiplyScalar(-.035));fr_=px.clone().multiplyScalar(-1).add(py.clone().multiplyScalar(.25));pr=pz.clone();cR=.95;thR=[-.6,-.9,.1]}
 else PH.position.copy(V(0,-9,0));
 // mexer em janela/porta: cada mão vai pro lado da tela onde o puxador está
 const lado=p=>{const q=p.clone().project(camera);return q.x<0?-1:1};
 for(const e of EV.filter(e=>e.quem==='voce'&&['fecha_janela','abre_janela'].includes(e.tipo))){const w=W8(t,e.t0,e.t1,.4);if(w<=0)continue;const j=CEN.objs.janela;
  const a=j.handle(-1),b=j.handle(1);const[pl1,pr1]=lado(a)<lado(b)?[a,b]:[b,a];wl=wl.clone().lerp(pl1,w);wr=wr.clone().lerp(pr1,w);const nrm=camDir(0,0,-1);pl=pl.clone().lerp(nrm,w);pr=pr.clone().lerp(nrm,w);fl=fl.clone().lerp(camDir(0,1,0),w);fr_=fr_.clone().lerp(camDir(0,1,0),w);cL=cR=lerp(.75,.35,w)}
 for(const e of EV.filter(e=>e.quem==='voce'&&['tranca_porta','abre_porta','fecha_porta','segura_porta'].includes(e.tipo))){const w=W8(t,e.t0,e.t1,.4);if(w<=0)continue;const d=CEN.objs.porta;
  if(e.tipo==='segura_porta'){const c=d.handle();wl=wl.clone().lerp(c.clone().add(camDir(-.25,.15,0)),w);wr=wr.clone().lerp(c.clone().add(camDir(.0,0,0)),w);const n=camDir(0,0,-1);pl=pl.clone().lerp(n,w);pr=pr.clone().lerp(n,w);fl=fl.clone().lerp(camDir(0,1,0),w);fr_=fr_.clone().lerp(camDir(0,1,0),w);cL=cR=lerp(.75,.1,w)}
  else{const p=e.tipo==='tranca_porta'?d.boltPos():d.handle();if(lado(p)<0){wl=wl.clone().lerp(p,w);cL=lerp(.75,.85,w);fl=fl.clone().lerp(camDir(.3,0,-1),w)}else{wr=wr.clone().lerp(p,w);cR=lerp(.75,.85,w);fr_=fr_.clone().lerp(camDir(-.3,0,-1),w)}}}
 for(const e of EV.filter(e=>e.quem==='voce'&&e.tipo==='assusta')){const w=W8(t,e.t0,e.t1,.2);if(w<=0)continue;wl=wl.clone().lerp(camPt(-.16,-.3,-.36),w);wr=wr.clone().lerp(camPt(.16,-.3,-.36),w);pl=pl.clone().lerp(camDir(0,0,-1),w);pr=pr.clone().lerp(camDir(0,0,-1),w);fl=fl.clone().lerp(camDir(.1,1,-.3),w);fr_=fr_.clone().lerp(camDir(-.1,1,-.3),w);cL=cR=lerp(.75,.2,w)}
 wl.y+=trem;wr.y-=trem;placeHand(HL,wl,fl,pl,cL,undefined,shL);placeHand(HR,wr,fr_,pr,cR,thR,shR)}
function quebra(txt,n){const w=txt.split(' ');const o=[];let c='';for(const p of w){if((c+' '+p).trim().length>n){o.push(c.trim());c=p}else c+=' '+p}if(c.trim())o.push(c.trim());return o}
// ---------- quadro ----------
async function seek(t){setCam(camAgora(t));for(const id of Object.keys(ACT))poseDe(id,t);objetos(t);maos(t);
 finalizarQuadro(t,{grade:F.grade||[1.05,1,1]});
 const msgEv=EV.find(e=>e.tipo==='le_mensagem'&&e.msg&&t>=e.t0+.3&&t<e.t1+1.5);
 OV.innerHTML=etiqueta(t,F.parte?('PARTE '+F.parte):(F.titulo||''))+(F.final&&t>=F.final.t?'':legendas(t,F.caps,F.cores))+(msgEv?balao(t,msgEv.t0+.3,msgEv.t1+1.5,CONTATO,msgEv.msg):'')+(F.final?telaFinal(t,F.final.t,F.final.pergunta||'O QUE VOCÊ<br>FARIA?',F.final.a,F.final.b):'')}
// ---------- checagem automática (usada pelo conferir/montador) ----------
window.CHECAR=function(){const avisos=[];
 for(const e of FALAS){if(e.quem==='voce'||F.elenco[e.quem]?.fora)continue;let fora=0,n=0;for(let t=e.t0+.4;t<e.t1;t+=.25){n++;setCam(camAgora(t));poseDe(e.quem,t);const h=headPos(e.quem);if(!h)continue;const q=h.clone().project(camera);if(q.z>1||Math.abs(q.x)>.85||Math.abs(q.y)>.9)fora++}
  if(n&&fora/n>.5)avisos.push(`"${e.quem}" fala em ${e.t0.toFixed(1)}s mas fica fora da tela`)}
 for(const id of Object.keys(ACT)){const tr=TR[id];for(let f=0;f<NF;f+=15){const s=tr[f];if(!s.vis||s.walk)continue;for(const[x0,z0,x1,z1]of CEN.obst)if(s.x>x0+.05&&s.x<x1-.05&&s.z>z0+.05&&s.z<z1-.05&&s.sit<.02)avisos.push(`"${id}" dentro de um móvel em ${(f/FPS).toFixed(1)}s`)}}
 const parados=[];for(const id of Object.keys(ACT)){let last=-99,st=0;for(const e of EV.filter(e=>e.quem===id))st=Math.max(st,e.t1);}
 return avisos.slice(0,20)};
window.META={T,EV:[],music:[]};window.seek=seek;document.fonts.ready.then(()=>window.ready=true);
