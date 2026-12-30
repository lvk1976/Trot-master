/* ================= VIE DE LA COUR (v141) =================
   S'ajoute au centre d'entraînement (centre.js), au trot et au galop :
   1. le marcheur : des chevaux y tournent au pas, et on peut y mettre le sien ;
   2. le camion de l'écurie : un cheval est mené sur le pont, le pont se ferme, le camion part aux courses ;
   3. la cour : lads au travail, cheval mené en main, chevaux à l'entraînement sur la grande piste.
   Modèles : dev/models/cour.glb (Blender). Les chevaux d'arrière-plan sont les mêmes que les autres, allégés. */
{
const V3=THREE.Vector3,MEN=CTR_().men,{WK,PAS,bub,btn,rotB,BX}=CTR_().k;
function CTR_(){return window.__ctr;}
const CTR=CTR_(),MC=[-21,186],MR=6.4,NB=5,TB=[-21,204.5],PONT=1.15*Math.PI/1.8;
const CO=CTR.cour={hs:[],runs:[],w:0,mv:0,men:null,m:null,T:null};
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

/* crinière mate : du côté gauche, elle renvoyait la lumière et paraissait grise */
{const h0=horseMats;horseMats=function(r){const m=h0(r);if(m.hair&&!m.hair._mt){m.hair._mt=1;m.hair.roughness=1;}return m;};}

/* ---------- modèles ---------- */
function load(){if(CO.p)return CO.p;return CO.p=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await new Promise((y,n)=>L.load('dev/models/cour.glb?v=1',y,undefined,n)),M={};
  const std=(r,m)=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:m}),K={mat:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),metal:std(.42,.45),peint:std(.3,.05),verre:std(.08,.35)};
  K.c1=new THREE.MeshStandardMaterial({roughness:.3});K.c2=new THREE.MeshStandardMaterial({roughness:.3});for(const k in K)K[k].userData.graded=1;
  g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const c=/camion_(c\d)/.exec(o.name+(o.parent?o.parent.name:''));o.material=c?K[c[1]]:K[o.material.name]||K.mat;/* les teintes sombres sont remontées : le jeu les rend presque noires */if(o.material===K.mat||o.material===K.metal){const C=o.geometry.attributes.color;if(C&&!C.lv){const P=o.geometry.attributes.position,V=new V3(),cm=/camion/.test(o.name+(o.parent?o.parent.name:'')),n=C.count,q=new Float32Array(n*3);for(let i=0;i<n;i++){q[i*3]=C.getX(i)**.72;q[i*3+1]=C.getY(i)**.72;q[i*3+2]=C.getZ(i)**.72;if(cm){V.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(V.x<2&&V.y>.98&&V.y<2.35&&Math.abs(V.z)<1.17)for(let j=0;j<3;j++)q[i*3+j]=Math.max(.075+.004*j,q[i*3+j]);}}const A=new THREE.BufferAttribute(q,3);A.lv=1;o.geometry.setAttribute('color',A);}}});
  for(const n of g.scene.children.slice())M[n.name]=n;CO.K=K;
  /* marcheur */
  const W=CO.W=new THREE.Group();W.position.set(MC[0],.05,MC[1]);W.add(M.marcheur);CO.bras=new THREE.Group();CO.bras.add(M.marcheur_bras);W.add(CO.bras);
  {const s=new THREE.Mesh(new THREE.RingGeometry(5.2,7.6,64,1),new THREE.MeshLambertMaterial({color:new THREE.Color(0x9a8465).convertSRGBToLinear()}));s.material.userData.graded=1;s.rotation.x=-Math.PI/2;s.position.y=.012;s.receiveShadow=true;W.add(s);}
  /* camion : caisse, pont articulé, roues */
  const T=CO.T={g:new THREE.Group(),r:1,d:0,rv:[]};for(const n of ['camion','camion_c1','camion_c2'])T.g.add(M[n]);
  T.p=new THREE.Group();T.p.position.set(-4.3,1.02,0);T.p.add(M.pont);T.g.add(T.p);
  for(const x of [-2.3,3.05])for(const s of [1,-1]){const a=new THREE.Group(),b=new THREE.Group();a.position.set(x,.475,s);if(s<0)a.rotation.y=Math.PI;b.add(M.roue.clone());b.userData.s=s;a.add(b);T.g.add(a);T.rv.push(b);}
  T.nm=[1,-1].map(s=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(3.7,.5),new THREE.MeshStandardMaterial({transparent:true,roughness:.4}));p.position.set(-1.1,2.2,s*1.252);if(s<0)p.rotation.y=Math.PI;T.g.add(p);return p;});
  /* petit matériel : brouette (poussée par un lad), paille, seaux */
  CO.br=new THREE.Group();CO.br.add(M.brouette);CO.D=new THREE.Group();const put=(n,x,z,a)=>{const o=M[n].clone();o.position.set(x,.05,z);o.rotation.y=a;CO.D.add(o);};
  put('paille',-33.9,191,Math.PI/2);put('paille',8.6,178,Math.PI/2);put('seau',-32.9,188.4,0);put('seau',-31.9,201.2,1);put('seau',8.4,181,0);
  CO.m=M;return M;})().catch(e=>{CO.p=null;console.warn('cour',e);throw e;});}
function nameTruck(){const T=CO.T,n=(prof.ident&&prof.ident.ec)||'Mon écurie',k=n+cfg.c1+cfg.c2;if(!T||T.k===k)return;T.k=k;CO.K.c1.color.set(cfg.c1||'#1f4e8c');CO.K.c2.color.set(cfg.c2||'#e0ae4a');
  const t=canvasTex(1024,138,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#1d2c3d';let s=104;do{x.font=`700 ${s}px Georgia,serif`;s-=4;}while(x.measureText(n).width>w-24&&s>30);x.textAlign='center';x.textBaseline='middle';x.fillText(n,w/2,h/2+4);},null);t.colorSpace=THREE.SRGBColorSpace;
  for(const p of T.nm){if(p.material.map&&p.material.map!==t)p.material.map.dispose();p.material.map=t;p.material.needsUpdate=true;}}
/* pose le décor dans le centre ; il suit la reconstruction du décor */
CO.place=()=>{if(!CO.m||!VG||!VG.userData.centre)return;for(const o of [CO.W,CO.T.g,CO.br,CO.D])if(o.parent!==VG)VG.add(o);};

/* ---------- chevaux d'arrière-plan : mêmes sommets, moins de triangles ---------- */
const LT={g:new WeakMap()};
function thin(g,r,e){let L=LT.g.get(g);if(L)return L;const M=window.MeshoptSimplifier;if(!M||!M.simplify)return null;
  /* sommets non soudés : le simplificateur respecte alors les coutures de la texture */
  const P=g.attributes.position,n=P.count,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=P.getX(i);pos[i*3+1]=P.getY(i);pos[i*3+2]=P.getZ(i);}
  const I=g.index,c=I?I.count:n,ix=new Uint32Array(c);for(let i=0;i<c;i++)ix[i]=I?I.getX(i):i;const d=M.simplify(ix,pos,3,Math.floor(c*r/3)*3,e)[0];
  L=new THREE.BufferGeometry();for(const a in g.attributes)L.setAttribute(a,g.attributes[a]);L.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(d):new Uint16Array(d),1));L.boundingSphere=g.boundingSphere;L.userData={keep:1};LT.g.set(g,L);return L;}
function lite(root){root.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||o.userData.lt)return;const g=o.geometry,b=g===HA.body,h=g===HA.hair;const e=g===HA.eyes;const L=thin(g,b?.32:h?.3:e?.25:.35,b?.01:.03);if(e)o.castShadow=false;if(L){o.geometry=L;o.userData.lt=g;}if(h)o.castShadow=false;});}
/* chevaux vus de très loin : tout est réduit, sulky et driver compris */
function far(root){root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||o.userData.lt)return;const g=o.geometry,n=g.index?g.index.count:g.attributes.position.count;if(n<2400)return;const L=thin(g,n>60000?.1:.22,.05);if(L){o.geometry=L;o.userData.lt=g;}});}
function unlite(root){root.traverse(o=>{if(o.userData.lt){o.geometry=o.userData.lt;o.userData.lt=null;}});}
function simp(){if(LT.p)return LT.p;return LT.p=new Promise(y=>{const go=()=>window.MeshoptSimplifier?MeshoptSimplifier.ready.then(y):y();if(window.MeshoptSimplifier)return go();const s=document.createElement('script');s.src='dev/simplify.js?v=124';s.onload=go;s.onerror=y;document.head.appendChild(s);});}
function mk(H,i,full){const o=addHorse(H,100+i);CTR.hs.pop();o.a=0;o.v=0;if(!full){o.lt=1;lite(o.hm.root);}CO.hs.push(o);return o;}
/* chevaux de l'écurie d'abord, puis des pensionnaires */
const PENS=[{name:'Jasmin du Pré',robe:1},{name:'Quenza',robe:2},{name:'Falco Noir',robe:0},{name:'Hirondelle',robe:3},{name:'Baron du Gué',robe:0}];
function others(n){const A=prof.active,L=(prof.stable||[]).filter((h,k)=>!h.ph&&k!==A).slice(0,n);return L.concat(PENS).slice(0,n);}
/* les textures d'os ne sont pas rendues par disposeHorses : sans ça, chaque changement de lieu en laisse */
function sk(r){r.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)o.skeleton.dispose();});}CTR.sk=sk;
function clear(){for(const o of CO.hs)sk(o.hm.root);for(const r of CO.runs)sk(r.hm.root);for(const o of CO.hs)unlite(o.hm.root);for(const r of CO.runs)unlite(r.hm.root);for(const o of CO.hs)scene.remove(o.hm.root);for(const r of CO.runs)scene.remove(r.hm.root);if(CO.hs.length)disposeHorses(CO.hs.map(o=>o.hm));for(const r of CO.runs)disposeHorses([r.hm]);CO.hs=[];CO.runs=[];CO.wk=[];CO.led=null;CO.up=null;for(const r of CO.ropes||[])r.visible=false;}

/* ---------- les lads en plus : copies du premier ---------- */
CO.clone=function(){const s=MEN.lad;if(!s||MEN.x1||!s.clip)return;for(let i=1;i<=4;i++){const map=new Map(),src=s.root.children[0],c=src.clone(true),A=[],B=[];src.traverse(o=>A.push(o));c.traverse(o=>B.push(o));A.forEach((o,j)=>map.set(o,B[j]));
    B.forEach((o,j)=>{if(o.isSkinnedMesh){const a=A[j];o.bind(new THREE.Skeleton(a.skeleton.bones.map(b=>map.get(b)),a.skeleton.boneInverses),a.bindMatrix);o.frustumCulled=false;o.castShadow=true;}});
    const r=new THREE.Group(),bn={};r.add(c);r.visible=false;for(const k in s.B)bn[k]=map.get(s.B[k]);const m={k:'x'+i,root:r,B:bn,w:0,v:0,t:i*1.7,mx:new THREE.AnimationMixer(c),idle:s.idle.map(([b,q,p])=>[map.get(b),q,p])};m.mx.clipAction(s.clip).play();m.mx.update(i*.37);MEN[m.k]=m;}
  simp().then(()=>{for(let i=1;i<=4;i++)lite(MEN['x'+i].root);});};
const arm=(R,s,a,b)=>{R(s+'Arm',1,0,0,a);R(s+'ForeArm',1,0,0,b);};
const P_LEAD=R=>arm(R,'Right',-.45,-.75),P_BROU=R=>{arm(R,'Left',-.42,-.25);arm(R,'Right',-.42,-.25);R('Spine',1,0,0,.1);},P_PONT=R=>{arm(R,'Left',-1.5,-.3);arm(R,'Right',-1.5,-.3);};
function man(k,x,z,a,y){const m=MEN[k];if(!m)return null;if(m.root.parent!==scene)scene.add(m.root);m.root.visible=true;m.root.position.set(x,y||.05,z);m.root.rotation.y=a;return m;}
/* un homme marche vers un point ; renvoie la distance restante */
function walkTo(m,x,z,dt,v){const p=m.root.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.08){m.v=0;return 0;}const a=Math.atan2(dx,dz);let e=a-m.root.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));m.root.rotation.y+=Math.max(-3*dt,Math.min(3*dt,e));m.v=v||1.35;const s=Math.min(d,m.v*dt)*(Math.abs(e)<1.2?1:.3);p.x+=dx/d*s;p.z+=dz/d*s;return d;}
/* longe courte entre la main du lad et l'anneau du licol */
function rope(i,o,m){const L=CO.ropes||(CO.ropes=[]);let t=L[i];if(!t){t=L[i]=dynTube(8,.009,new THREE.MeshLambertMaterial({color:0x8c2f2a}));scene.add(t);}if(!m||!o||!o.lc||!m.root.visible){t.visible=false;return;}t.visible=true;o.hm.root.updateMatrixWorld(true);m.root.updateMatrixWorld(true);
  const A=new V3().setFromMatrixPosition(m.B.RightHand.matrixWorld),Z=o.lc.localToWorld(new V3(0,-.024,0)),P=[];for(let j=0;j<=6;j++){const k=j/6,q=A.clone().lerp(Z,k);q.y-=.5*k*(1-k);P.push(q);}dynTubeSet(t,P);}

/* ---------- camion ---------- */
const OUT=new THREE.CatmullRomCurve3([[-21,204.5],[-9,204.9],[3,209],[15,212.6],[34,213.1],[90,213.1],[230,213.1]].map(p=>new V3(p[0],0,p[1])),false,'centripetal'),INN=new THREE.CatmullRomCurve3([[-200,213.1],[-90,213.1],[-58,212.8],[-44,210.6],[-33,206.2],[-26,204.6],[-21,204.5]].map(p=>new V3(p[0],0,p[1])),false,'centripetal');
const LO=OUT.getLength(),LI=INN.getLength();
function truckAt(c,L,s){const T=CO.T,u=Math.max(0,Math.min(1,s/L)),p=c.getPointAt(u),t=c.getTangentAt(u);T.g.position.set(p.x,.05,p.z);T.g.rotation.y=Math.atan2(-t.z,t.x);T.g.visible=true;for(const w of T.rv)w.rotation.z=-w.userData.s*s/.475;}
function park(){truckAt(OUT,LO,0);CO.T.r=1;}
function rampTick(){const T=CO.T;T.p.rotation.z=PONT*sm(T.r);}
/* hauteur du sol le long du pont (x compté depuis le milieu du camion) */
const PX=-4.3-2.42*Math.cos(PONT-Math.PI/2),gy=x=>x<PX?0:x>-4.3?1.02:1.02*(x-PX)/(-4.3-PX);
/* cheval mené droit vers le camion : x va du point de départ jusqu'à sa place à l'intérieur */
function seat(o,x,m){const r=o.hm.root,f=gy(x+.1),b=gy(x-1.05),s=(f-b)/1.15*.9;r.position.set(TB[0]+x,.05+f-.1*s,TB[1]);r.rotation.set(0,0,Math.atan(s));o.a=0;if(m){const mx=x+.72;m.root.position.set(TB[0]+mx,.05+gy(mx),TB[1]-.72);m.root.rotation.y=Math.PI/2;}}
function low(o,k){if(k<.01||!WK.tab)return;neckMove(o,()=>{for(const i of [76,77,78,79])rotB(o.hm.root.userData.fb.list[i],WK.ax[i],-.23*k);});}
const XI=-1.15;/* place du cheval dans le camion */
/* embarquement : fait avancer le cheval ; renvoie true quand il est en place */
function board(o,m,dt){const x=o.x,left=XI-x,v=left<.02?0:Math.max(.35,Math.min(x>PX-1.2?1.05:PAS,left*1.2));gait(o,dt,v);o.x=Math.min(XI,x+o.v*dt);relax(o,dt,0);low(o,sm((o.x-PX+1.2)/2.4)*(1-.4*sm((o.x+3)/1.6)));seat(o,o.x,m);if(m){m.v=o.v;m.pz=P_LEAD;}return left<.05;}

/* ---------- mise en place selon le lieu ---------- */
CO.set=()=>{clear();for(const k in MEN){MEN[k].pz=null;if(k[0]==='x'){MEN[k].root.visible=false;MEN[k].v=0;}}if(CO.sb&&CO.sb.parent)CO.sb.parent.remove(CO.sb);
  if(!CO.m){if(CTR.on)load().then(()=>{if(CTR.on){CO.place();CO.set();}},()=>{});return;}CO.place();nameTruck();if(!HA||!CTR.on)return;
  const z=CTR.zone,A=prof.active,S=prof.stable||[],H=S[A],ok=H&&!H.ph,vue=z==='vue';CO.mv=0;CO.br.visible=vue||z==='ecurie'||z==='camion';CO.ws=1.1;
  if(!WK.tab&&!['vue','marcheur','camion'].includes(z)){park();rampTick();return;}
  /* le marcheur */
  if(vue||z==='marcheur'||z==='camion'){const n=z==='camion'?2:3,L=others(n);if(z==='marcheur'&&ok){const o=mk(H,0,1);o.s=0;CO.me=o;}else CO.me=null;L.forEach((h,i)=>{const o=mk(h,1+i);o.s=z==='marcheur'?[1,3,4][i]:[0,2,3][i];o.v=1.1;});CO.wk=CO.hs.slice();CO.w=z==='marcheur'?.9:CO.w;CO.mv=1.1;}
  /* le camion et son cheval */
  if(z==='camion'){park();if(ok){const o=CO.up=mk(H,9,1);o.x=PX-2.3;seat(o,o.x,MEN.lad);}man('x1',TB[0]-6.1,TB[1]-1.75,Math.PI/2-.5);CO.ph='attente';}
  else if(vue){const o=CO.up=mk(PENS[4],9);CO.ph='vient';CO.pt=0;park();o.hm.root.position.set(-42,.05,201);o.a=-.2;man('x1',-41,201.4,1.6);man('x2',TB[0]-6.1,TB[1]-1.75,Math.PI/2-.5);
    CO.led=mk(PENS[2],10);CO.led.hm.root.position.set(10.4,.05,190);CO.led.a=Math.PI/2;man('x4',11.2,189,0);CO.lp=0;}
  else{park();if(z==='rond'||z==='paddock'||z==='piste')CO.T.r=0;}
  if(vue){man('x3',-29.5,170,0);CO.bp=0;
    /* deux chevaux au travail sur la grande piste */
    for(let i=0;i<2;i++){try{const c=i?['#c62828','#ffffff','#ffffff','#ffffff','#c62828']:[cfg.c1,cfg.c2,cfg.c3,cfg.cs,cfg.ct],hm=buildHorse({robe:i?3:(H&&H.robe)||0,cas:c,design:i?'unie':cfg.design,num:i+1,sk:SULKYS.find(s=>s.id===cfg.sulky)||SULKYS[0],monte:HMG&&!!HA});hm.root.traverse(o=>{if(o.isMesh)o.castShadow=false;});scene.add(hm.root);CO.runs.push({hm,d:FINISH_P-70-i*(HMG?3.4:5.6),l:i*1.7,h:{hm,num:i+1,speed:HMG?13:11,phase:i*2,player:false}});}catch(e){console.warn('piste',e);}}}
  if(z==='ecurie'){CO.br.position.set(-42.9,.05,177.4);CO.br.rotation.y=-1.35;const m=man('x1',-41.7,196,Math.PI);if(m){CO.sb=CO.sb||(()=>{const g=new THREE.Group(),s=CO.m.seau.clone();s.position.set(0,-.42,0);g.add(s);return g;})();CO.bk=m;m.root.add(CO.sb);}CO.dir=1;CO.bx=-1;}
  if(z==='camion'){CO.br.position.set(-31.5,.05,199.8);CO.br.rotation.y=.5;}
  rampTick();simp().then(()=>{for(const o of CO.hs)if(o.lt)lite(o.hm.root);for(const r of CO.runs)far(r.hm.root);});};
/* place des hommes, appelée quand leur modèle arrive après le décor */
CO.menReady=()=>{CO.clone();if(CTR.on)CO.set();};

/* ---------- chaque image ---------- */
const BR=[[-31.2,168],[-30.6,181],[-31,199.4],[-28,201.4],[-10.6,201.2],[-9.6,190],[-10,168],[-14,164.5],[-27,164.5]],LE=[[10.2,168],[3,165.5],[-5,166],[-9.2,170],[-9.2,197],[-6,201.6],[6,201.8],[10.4,197]];
function follow(o,m,P,key,dt){const p=o.hm.root.position,q=P[CO[key]];if(Math.hypot(q[0]-p.x,q[1]-p.z)<2)CO[key]=(CO[key]+1)%P.length;steer(o,dt,q[0],q[1],PAS*.95);relax(o,dt,0);beside(o,m);}
function beside(o,m){if(!m)return;const r=o.hm.root,a=o.a,x=.95,z=-.72;/* à gauche de la tête */m.root.position.set(r.position.x+Math.cos(a)*x+Math.sin(a)*z,.05,r.position.z-Math.sin(a)*x+Math.cos(a)*z);m.root.rotation.y=a+Math.PI/2;m.v=o.v;m.pz=P_LEAD;}
CO.tick=dt=>{if(!CO.m)return;const z=CTR.zone;
  /* marcheur : les bras et les chevaux tournent ensemble */
  CO.mv+=((CO.wk&&CO.wk.length?CO.ws:0)-CO.mv)*Math.min(1,dt*1.2);CO.w+=CO.mv*dt/MR;CO.bras.rotation.y=-CO.w;
  for(const o of CO.wk||[]){o.v=CO.mv;gait(o,dt,CO.mv);relax(o,dt,0);const a=CO.w+(o.s+.5)*2*Math.PI/NB,r=o.hm.root;r.position.set(MC[0]+Math.cos(a)*MR,.06,MC[1]+Math.sin(a)*MR);r.rotation.y=-a-Math.PI/2;}
  const T=CO.T,o=CO.up,g=CTR.game;
  if(z==='vue'&&o){const p=o.hm.root.position,m=MEN.x1,h=MEN.x2;CO.pt+=dt;
    if(CO.ph==='vient'){const e=p.x-TB[0];if(e<PX-3.4){steer(o,dt,TB[0]+Math.min(PX-1,e+4),TB[1],PAS);relax(o,dt,0);beside(o,m);}else{o.x=e;o.z0=p.z;o.a0=o.a;CO.ph='monte';CO.pt=0;}}
    else if(CO.ph==='monte'){const f=board(o,m,dt),k=1-sm(CO.pt/1.4);o.hm.root.position.z+=(o.z0-TB[1])*k;o.hm.root.rotation.y=Math.atan2(Math.sin(o.a0),Math.cos(o.a0))*k;if(f){CO.ph='ferme';CO.pt=0;}}
    else if(CO.ph==='ferme'){gait(o,dt,0);seat(o,o.x,m);if(m)m.v=0;if(CO.pt>1){T.r=Math.max(0,T.r-dt/3);if(h)h.pz=P_PONT;}if(CO.pt>5){if(m)m.root.visible=false;o.hm.root.visible=false;if(h)h.pz=null;T.d=0;T.v=0;CO.ph='part';CO.pt=0;}}
    else if(CO.ph==='part'){T.v=Math.min(9,(T.v||0)+dt*(T.d<25?.9:1.6));T.d+=T.v*dt;truckAt(OUT,LO,T.d);if(T.d>=LO-1){CO.ph='pause';CO.pt=0;T.g.visible=false;}}
    else if(CO.ph==='pause'){if(CO.pt>6){CO.ph='revient';T.d=0;}}
    else if(CO.ph==='revient'){const l=LI-T.d;T.v=Math.max(.25,Math.min(9,Math.sqrt(2*.9*l)));T.d=Math.min(LI,T.d+T.v*dt);truckAt(INN,LI,T.d);if(l<.05){CO.ph='ouvre';CO.pt=0;}}
    else if(CO.ph==='ouvre'){if(h)h.pz=T.r<1?P_PONT:null;T.r=Math.min(1,T.r+dt/3);if(CO.pt>4){const r=o.hm.root;r.visible=true;r.rotation.set(0,-.2,0);r.position.set(-42,.05,197.5);o.a=-.2;o.v=0;o.fx=null;if(m)m.root.visible=true;CO.ph='vient';CO.pt=0;}}}
  else if(z==='camion'&&o){const m=MEN.lad,h=MEN.x1;
    if(!g||g.k!=='camion'){gait(o,dt,0);relax(o,dt,0);seat(o,o.x,m);if(m){m.v=0;m.pz=CTR.talk?null:P_LEAD;}}
    else{g.t+=dt;
      if(g.ph===0){if(board(o,m,dt)){g.ph=1;g.t=0;sheet();}}
      else if(g.ph===1){gait(o,dt,0);low(o,.6);seat(o,o.x,m);if(m)m.v=0;if(g.t>.5){T.r=Math.max(0,T.r-dt/2.6);if(h)h.pz=P_PONT;}if(g.t>3.6){if(m)m.root.visible=false;o.hm.root.visible=false;if(h)h.pz=null;g.ph=2;g.t=0;T.d=T.v=0;sheet();}}
      else{T.v=Math.min(8,T.v+dt*1.5);T.d+=T.v*dt;truckAt(OUT,LO,T.d);if(g.t>5&&!g.go){g.go=1;partir();return;}}}}
  /* lad à la brouette */
  if(z==='vue'){const m=MEN.x3;if(m&&m.root.visible){const q=BR[CO.bp];if(walkTo(m,q[0],q[1],dt,1.15)<.9)CO.bp=(CO.bp+1)%BR.length;m.pz=P_BROU;const a=m.root.rotation.y,p=m.root.position;CO.br.position.set(p.x+Math.sin(a)*1.5,.05,p.z+Math.cos(a)*1.5);CO.br.rotation.y=a-Math.PI/2;}
    if(CO.led)follow(CO.led,MEN.x4,LE,'lp',dt);}
  /* lad au seau dans l'allée des boxes */
  if(z==='ecurie'&&CO.bk&&MEN.x1.root.visible){const m=MEN.x1,k=Math.max(0,prof.active),q=k%6<3?-1:1,z0=BX(k).z-q*7;/* au fond de l'allée, jamais entre la caméra et le cheval */if(CO.bx!==k){CO.bx=k;m.root.position.set(-42,.05,z0);}if(walkTo(m,-42+.35*CO.dir,z0+4*CO.dir,dt,1.1)<.4)CO.dir=-CO.dir;m.root.updateMatrixWorld(true);const h=new V3().setFromMatrixPosition(m.B.LeftHand.matrixWorld);CO.sb.position.copy(m.root.worldToLocal(h));}
  for(const r of CO.runs){r.d=(r.d+r.h.speed*dt)%LAP;const t=trackPos(r.d,3+r.l),R=r.hm.root;R.position.set(t.x,.04,t.z);R.rotation.y=Math.atan2(-t.hz,t.hx);try{animHorse(r.hm,r.h,dt);}catch(e){}}
  rampTick();};
/* après la pose des hommes : les longes courtes */
CO.late=()=>{if(!CO.m)return;const z=CTR.zone,v=o=>o&&o.hm.root.visible;if(z==='vue'){rope(0,v(CO.up)?CO.up:null,MEN.x1);rope(1,CO.led,MEN.x4);}else if(z==='camion')rope(0,v(CO.up)&&!CTR.talk?CO.up:null,MEN.lad);};
CO.stop=()=>{clear();for(const k in MEN)MEN[k].pz=null;};

/* ---------- caméra ---------- */
CO.shot=(z,l,c,y,P)=>{
  if(z==='marcheur'){/* la caméra accompagne le cheval, par-dessus la barrière */const a=CO.w+Math.PI/NB,s=a+.3+y,R=P?12.8:12.2;l.set(MC[0]+Math.cos(a+.02)*(MR-.3),1.25,MC[1]+Math.sin(a+.02)*(MR-.3));c.set(MC[0]+Math.cos(s)*R,3.5+CTR.pit*8,MC[1]+Math.sin(s)*R);return P?56:44;}
  const T=CO.T,g=CTR.game,o=CO.up,d=g&&g.k==='camion'&&g.ph===2?T.d:0,x=g?Math.max(-6.2,Math.min(-4.6,o?o.x+1.2:-5)):-7.1,q=g?g.ph===0?sm((o?o.x+4.6:0)/2.6):g.ph===1?1-sm((g.t-1)/2.4):0:0,a=2.3+q*.72+y*.8,R=P?11.5:9;l.set(TB[0]+x+Math.min(16,d*.9),1.5,TB[1]+Math.min(4,d*.2));c.set(TB[0]+x+Math.cos(a)*R,2.4+CTR.pit*5,TB[1]+Math.sin(a)*R);return P?56:46;};

/* ---------- textes et boutons ---------- */
function etatDep(H){const w=restWeeks(H),ar=window.__eco&&__eco.stop(H),n=esc(H.name);return ar?[0,`${n} reste à l’écurie : ${ar[0].toLowerCase()+ar.slice(1)}.`]:H.qualif===false?[0,`${n} n’est pas encore qualifié. Il doit d’abord réussir sa qualification.`]:H.auction?[0,`${n} est en vente, il ne peut pas partir.`]:[1,w?`Le camion est prêt. ${n} aurait encore besoin d’environ ${w} semaine${w>1?'s':''} de repos, à toi de voir.`:`Le camion est prêt et ${n} est reposé. On l’emmène aux courses ?`];}
CO.html=(z,H,ca)=>{const n=esc(H.name),fr=freshOf(H);
  if(z==='marcheur')return bub('lad',CTR.pm||(ca.balade?`${n} a déjà fait sa sortie du jour. Il peut tourner encore un peu, pour se dégourdir.`:fr<60?`${n} est fatigué. Vingt minutes au pas tranquille l’aideraient à récupérer.`:`On met ${n} au marcheur ? Il marche tout seul, je garde un œil dessus.`))+`<div class="ac">${btn('data-ctr="marche:doux"','Pas tranquille',ca.balade?'pour le plaisir':'fraîcheur +14, forme +2',!ca.balade&&fr<60?'go':'')}${btn('data-ctr="marche:actif"','Pas actif',ca.balade?'pour le plaisir':'fraîcheur +8, forme +6',!ca.balade&&fr>=60?'go':'')}${btn('data-ctr="zone:rond"','Plutôt à la longe')}${btn('data-ctr="parler:lad"','Parler au lad')}</div>`;
  const [k,t]=etatDep(H);return bub('lad',CTR.pm||t)+`<div class="ac">${btn('data-ctr="embarque"','Partir aux courses',k?'il monte dans le camion':'',k?'go w2':'w2',!k)}${btn('data-ctr="page:agenda"','Voir les réunions')}${btn('data-ctr="parler:coach"','Demander à l’entraîneur')}</div>`;};
CO.titre=g=>g.k==='marche'?'Marcheur':g.k==='camion'?'Départ':null;
CO.game=g=>{const n=esc(prof.horse.name);
  if(g.k==='marche')return g.end?bub('lad',g.res)+`<div class="ac">${btn('data-ctr="fin"','Terminer','','go w2')}</div>`:bub('lad',g.m==='doux'?`${n} marche tranquillement, l’encolure basse.`:`${n} allonge le pas, c’est bien.`)+`<div class="tm"><s style="width:${g.t/9*100}%"></s></div>`;
  return bub('lad',[`Doucement… ${n} monte sur le pont.`,'Il est installé. On ferme le pont.','C’est parti, en route pour l’hippodrome !'][g.ph])+`<div class="ac">${btn('data-ctr="arrive"','Passer','aller directement aux réunions','w2')}</div>`;};
CO.gtick=dt=>{const g=CTR.game;if(g.k!=='marche'||g.end)return;g.t+=dt;const b=$('#ctr .tm s');if(b)b.style.width=Math.min(100,g.t/9*100)+'%';if(g.t<9)return;g.end=1;CO.ws=1.1;const H=prof.horse,ca=careToday(H),a=freshOf(H),f=Math.round(H.forme);
  if(!ca.balade){ca.balade=1;const d=g.m==='doux';H.fat=Math.max(0,H.fat-(d?14:8));H.forme=Math.min(100,H.forme+(d?2:6));mev('balade');saveCfg();g.res=`C’est fait. Fraîcheur ${a} → ${freshOf(H)} %, forme ${f} → ${Math.round(H.forme)}.`;}else g.res='Il a bien marché. Sa sortie du jour était déjà faite, c’était pour le plaisir.';sheet();};
function partir(){CTR.game=null;CTR.from={tab:'agenda',zone:'vue',talk:null};CTR.pass=1;CTR.fermer();appTab='agenda';show('setup');renderApp();}
CO.act=(k,v)=>{if(k==='marche'){CTR.talk=null;CTR.game={k:'marche',m:v,t:0};CO.ws=v==='doux'?1.25:1.6;sheet();}
  else if(k==='embarque'){const H=prof.horse;if(!etatDep(H)[0])return true;if(!CO.up||!CO.T||!WK.tab){partir();return true;}CTR.talk=null;CTR.game={k:'camion',ph:0,t:0};sheet();}
  else if(k==='arrive')partir();else return false;return true;};
}
