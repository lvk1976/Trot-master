
{/* ================= CENTRE D'ENTRAÎNEMENT 3D (v100) =================
   Le centre modélisé par l'utilisateur (Blender) devient l'écurie de Trot Master et de Galop Master.
   Son modèle est aux mêmes coordonnées que le jeu : grande piste en sable (rayon 115 m) et piste fibrée (rayon 77,5 m).
   Les pistes et le sol sont dessinés par le jeu, le reste vient de dev/models/centre.glb.
   Les séances d'entraînement se courent sur ces deux pistes. */
const HP=window.__hip||{},V3=THREE.Vector3;
const GV={temp:['#2e7628','#36862e',[44,116,38]]};
const mkV=(id,n,tu,tw,surf,info)=>({id,n,cc:'FR',pays:'France',st:210,tu,tw,surf,run:140,centre:1,grass:GV.temp,trees:0,city:0,info});
const TRK={g:mkV('ctrg','Grande piste en sable',Math.PI*115,14,'sable','Sable · 1 140 m, corde à gauche'),f:mkV('ctrf','Piste fibrée',Math.PI*77.5,9,'psf','Sable fibré · 905 m, corde à gauche')};
const SURFT={lance:'g',pointe:'g',fract:'g',fond:'g',depart:'g',qualif:'g',mania:'f',dressage:'f'};
const CTR=window.__ctr={on:false,zone:'vue',trk:'g',st:0,t:0,pass:0,yaw:0,pit:0,pan:0,cam:new V3(),look:new V3(),snap:1,hs:[],m:null};
{const b=venueById;venueById=function(id){return id==='ctrg'?TRK.g:id==='ctrf'?TRK.f:b(id);};}

/* ---------- chargement du modèle ---------- */
const script=(src,ok)=>ok()?Promise.resolve():new Promise((y,n)=>{const s=document.createElement('script');s.src=src;s.onload=y;s.onerror=()=>n(new Error(src));document.head.appendChild(s);});
function load(){if(CTR.p)return CTR.p;return CTR.p=(async()=>{
  await Promise.all([script('dev/gltfloader.js?v=1',()=>window.GLTFLoader),script('dev/meshopt_decoder.js?v=1',()=>window.MeshoptDecoder)]);await MeshoptDecoder.ready;
  const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await new Promise((y,n)=>L.load('dev/models/centre.glb?v=1',y,undefined,n)),M={},mats={};
  g.scene.updateMatrixWorld(true);
  /* matières simples (sans reflets), bien plus légères sur téléphone */
  const mat=m=>mats[m.name]||(mats[m.name]=Object.assign(new THREE.MeshLambertMaterial({color:m.color,map:m.map,side:THREE.DoubleSide,transparent:m.transparent,opacity:m.opacity,name:m.name}),{userData:{graded:1}}));
  g.scene.traverse(o=>{if(o.isMesh){o.material=mat(o.material);if(o.material.map)o.material.map.anisotropy=4;o.receiveShadow=true;}});
  for(const n of g.scene.children.slice()){M[n.name]=n;}
  CTR.mats=mats;CTR.m=M;CTR.st=2;return M;})().catch(e=>{CTR.p=null;CTR.st=3;throw e;});}

/* ---------- pistes : règle les variables du jeu sur l'une des deux pistes ---------- */
function useTrack(V){if(TRACK_W!==V.tw){TRACK_W=V.tw;V._ti=null;}
  VENUE=V;DIR=1;const T=trackInfo(V);SEGS=T.segs;LAP=T.L;ST=T.st;TU=T.tu;R0=T.R0;FINISH_P=T.F;CHUTE=null;PETITE=null;CH_C=0;PETSK=null;
  OUTSK=new Uint8Array(Math.ceil(LAP)+2);INSK=new Uint8Array(Math.ceil(LAP)+2);TSAMP=[];for(let p=0;p<LAP;p+=8){const t=trackPos(p,TRACK_W/2);TSAMP.push([t.x,t.z,0]);}
  terrainH=()=>-.03;roadNear=()=>false;vanOK=()=>false;nearTrack=(x,z,m)=>TSAMP.some(q=>(q[0]-x)**2+(q[1]-z)**2<m*m);}
/* calcule quelque chose comme si l'on était sur la piste demandée, puis remet tout en place */
function onTrack(id,fn){const V0=VENUE,v=cfg.venue,o=raceOff,c=CH_C,sv=[TRACK_W,DIR,SEGS,LAP,ST,TU,R0,FINISH_P,CHUTE,PETITE,PETSK,OUTSK,INSK,TSAMP,terrainH,roadNear,vanOK,nearTrack];
  try{useTrack(venueById(id));cfg.venue=id;return fn();}finally{cfg.venue=v;VENUE=V0;[TRACK_W,DIR,SEGS,LAP,ST,TU,R0,FINISH_P,CHUTE,PETITE,PETSK,OUTSK,INSK,TSAMP,terrainH,roadNear,vanOK,nearTrack]=sv;raceOff=o;CH_C=c;}}

/* ---------- le décor ---------- */
function sandMat(w){const m=HP.hipMat('psf',w,-2),c0=m.onBeforeCompile;/* même matière que la piste fibrée, en sable blond */
  m.onBeforeCompile=sh=>{c0(sh);sh.fragmentShader=sh.fragmentShader.replace('diffuseColor.rgb=col;','col=mix(col,vec3(dot(col,vec3(.3,.59,.11))),.15);diffuseColor.rgb=col*vec3(2.05,1.92,1.72);');};m.customProgramCacheKey=()=>'ctr_sable';return m;}
function build(V){
  if(VG&&VG.userData.centre&&VG.parent){useTrack(V);return VG;}
  b0(V,1);useTrack(V);VG=new THREE.Group();VG.userData.centre=1;scene.add(VG);RT.n=0;RT.lists=null;window._tvScr=[];window._spin=null;window.__vanV=V.id;CROWD.u.uLight.value=1;
  const g=VG,M=CTR.m;
  /* sol en herbe, plat, jamais devant la piste */
  {const tex=grassTexture(GV.temp,[200,140]);VG.userData.grassTex=tex;const gr=new THREE.Mesh(new THREE.PlaneGeometry(2600,1800),new THREE.MeshLambertMaterial({map:tex,depthWrite:false}));gr.rotation.x=-Math.PI/2;gr.position.y=-.03;gr.receiveShadow=true;gr.renderOrder=-4;g.add(gr);
   const pm=CTR.mats&&CTR.mats['Centre | Herbe des paddocks'];if(pm&&!pm.userData.gw){pm.map=tex;}}
  /* les deux pistes */
  for(const k of ['f','g']){useTrack(TRK[k]);const m=new THREE.Mesh(HP.hipStrip(-.4,TRACK_W+.4,.035,3,14),k==='g'?sandMat(TRACK_W+.8):HP.hipMat('psf',TRACK_W+.8,-2));m.receiveShadow=true;g.add(m);
    const t=trackPos(FINISH_P,TRACK_W+1.6),i=trackPos(FINISH_P,-1.6);/* poteau d'arrivée */
    for(const q of [t,i]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,4.2,10),new THREE.MeshLambertMaterial({color:0xf4f4f0}));p.position.set(q.x,2.1,q.z);p.userData.fpost=1;g.add(p);const d=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.08,28),new THREE.MeshLambertMaterial({color:0xc62828}));d.rotation.z=Math.PI/2;d.position.set(q.x,4.5,q.z);d.userData.fpost=1;g.add(d);}}
  /* le modèle */
  if(M){for(const k of ['site','lisses_grande','lisses_fibre'])if(M[k])g.add(M[k]);
    if(M.enseigne&&HMG)g.add(M.enseigne);else if(M.enseigne){/* au trot, l'enseigne « Centre de galop » devient « Centre de trot » */
      const t=canvasTex(1024,150,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f0e3bd';x.font='600 112px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CENTRE DE TROT',w/2,h/2+6,w-10);},null);
      const p=new THREE.Mesh(new THREE.PlaneGeometry(2.62,.384),new THREE.MeshLambertMaterial({map:t,transparent:true}));p.position.set(-10,2.22,223.225);g.add(p);}
    CTR.ecu=[];for(let i=0;i<3;i++){const e=new THREE.Group();e.position.set(-42+42*i,.05,187.1);const c=n=>{const o=M[n].clone();o.traverse(x=>{if(x.isMesh)x.castShadow=true;});e.add(o);return o;};
      const E={g:e,roof:c('ecurie_toit'),doors:[],all:null};c('ecurie');E.all=c('portes');
      if(i===0)for(let k=1;k<=12;k++){const n='porte_'+String(k).padStart(2,'0'),pv=new THREE.Group(),o=M[n].clone(),L=k<=6;pv.position.set(L?-2.096:2.096,0,11.324-3.9*((k-1)%6));o.position.sub(pv.position);pv.add(o);pv.visible=false;e.add(pv);E.doors.push(pv);}
      g.add(e);CTR.ecu.push(E);}}
  /* arbres : une ceinture autour du centre et quelques bouquets au milieu des pistes */
  if(RT.ok&&HP.hipLeaf){const R=seeded(77),P=[],far=(x,z)=>P.push([x,z,(R()<.72?'oak':'poplar'),9+R()*5,R()*6.28]);
    for(let x=-290;x<=290;x+=26)far(x+(R()-.5)*14,-172-R()*26);for(let z=-140;z<=150;z+=27)for(const s of [-1,1])far(s*(286+R()*22),z+(R()-.5)*14);
    for(const [x,z] of [[-262,232],[-236,246],[-205,240],[-172,244],[-138,238],[-104,246],[142,238],[172,246],[206,240],[238,246],[266,230],[-40,-18],[-52,6],[38,20],[56,-6],[8,-34],[-10,34],[92,-24],[-96,22]])far(x,z);
    const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new V3(0,1,0);
    for(const n of ['oak','poplar']){const L=P.filter(p=>p[2]===n&&RT.geo[n]);if(!L.length)continue;const im=new THREE.InstancedMesh(HP.hipLeaf(n),RT.mat,L.length);L.forEach((p,i)=>{const w=p[3]*(n==='oak'?1.05:1.5),h=p[3]*(n==='oak'?1:1.45);im.setMatrixAt(i,M4.compose(new V3(p[0],-.1,p[1]),Q.setFromAxisAngle(Y,p[4]),new V3(w,h,w)));});im.userData.graded=1;im.computeBoundingSphere();g.add(im);}}
  /* horizon boisé */
  for(const [R,H,y,rep,off,ry,c,o] of [[950,165,-8,12,0,1,0xe8ecf0,-9],[620,50,-6,18,.2,.66,0xd4d8d2,-8]]){const t=new THREE.TextureLoader().load('assets/pano_vin_foret.webp?v=3');t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.MirroredRepeatWrapping;t.repeat.set(rep,ry);t.offset.set(off,0);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H,72,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.05,side:THREE.BackSide,depthWrite:false,fog:false,color:c}));m.material.userData.pano=1;m.position.set(0,H/2+y,40);m.renderOrder=o;g.add(m);}
  {const d=new THREE.Mesh(new THREE.RingGeometry(300,1090,72,1),new THREE.MeshBasicMaterial({color:0x5e7748,depthWrite:false,fog:false}));d.rotation.x=-Math.PI/2;d.position.y=-14;d.renderOrder=-7;d.material.userData.grd=1;g.add(d);}
  for(const r of window.__ridges||[])r.visible=false;
  useTrack(V);try{seasonApply(V);}catch(e){console.warn('centre',e);}applyLighting(V);return VG;}
const b0=(f=>(V,clean)=>{if(!clean)return f(V);/* libère seulement l'ancien décor */
  if(!VG)return;scene.remove(VG);const seen=new Set();VG.traverse(o=>{if(o.geometry&&!(o.geometry.userData&&o.geometry.userData.keep))o.geometry.dispose();for(const m of o.material?[].concat(o.material):[]){if(!m||seen.has(m)||m===TREE_MAT||m===RT.mat)continue;seen.add(m);for(const k of ['map','emissiveMap']){const t=m[k];if(t&&!(t.userData&&t.userData.keep)&&t!==TREE_TEX&&t!==screenRT.texture)t.dispose();}m.dispose();}});VG=null;})(buildVenue);
buildVenue=function(V){return V&&V.centre?build(V):b0(V);};

/* ---------- séances : textes du galop, temps à réaliser ---------- */
const GTX={lance:['1 000 m lancé','Un kilomètre le plus vite possible, départ lancé. Trouve la bonne cadence et garde du jus pour la fin.'],pointe:['Pointe finale','600 m au petit galop, puis 400 m à fond : c’est là que se gagnent les courses.'],
  mania:['Virages serrés','1 200 m sur la piste fibrée, avec deux virages pris vite à la corde.'],dressage:['Galop régulier','1 600 m à allure soutenue sur la piste fibrée, sans à-coups.'],fract:['Fractionné','3 × 400 m vite, avec 300 m de récupération au petit galop. Seuls les passages vite sont chronométrés.'],
  fond:['3 000 m de fond','Trois kilomètres à allure soutenue. Une erreur de rythme et il finit à sec.'],depart:['Sorties de stalle','400 m depuis l’arrêt. Touche l’écran quand la jauge est dans le vert.']};
for(const s of SESSIONS)if(HMG&&GTX[s.id]){s.n=GTX[s.id][0];s.d=GTX[s.id][1];}
/* le simulateur du jeu calcule des chronos de trotteur : au galop, le cheval va plus vite */
const galK=D=>HMG?(D<500?.92:1.045)/(1.27+.06*Math.max(0,Math.min(1,(2400-D)/1200))):1;
{const t0=sessionTargets;sessionTargets=function(s){const r=t0(s),k=galK(s.segs.reduce((a,x)=>a+x[1],0));return {min:r.min*k,moy:r.moy*k,crack:r.crack*k};};}
{const q0=qualifTime;qualifTime=function(){return onTrack('ctrg',()=>q0()*galK(2000));};}
const targets=s=>onTrack(TRK[SURFT[s.id]||'g'].id,()=>sessionTargets(s));

{const n0=newTraining;newTraining=function(sess){close();const v=cfg.venue,d=cfg.disc;if(CTR.m)cfg.venue=TRK[SURFT[sess.id]||'g'].id;if(HMG)cfg.disc='monte';
  try{LW=HMG?GAL_LW[0]:cfg.disc==='monte'?GAL_LW[1]:GAL_LW[2];n0(sess);G.disc=cfg.disc;}finally{cfg.venue=v;cfg.disc=d;}
  const T=G.training;if(T.lance)G.carD=3.6-11*G.preT;/* il arrive lancé sur la ligne pendant le décompte */
  if(HMG){galInit({V:G.venue,mode:'net'});if(T.lance){GAL.sDone=1;GAL.sPress=0;}}
  G.newsDone=1;G.race.lab=`${G.D.toLocaleString('fr-FR')} m · ${T.lance?'départ lancé':'départ arrêté'} · ${G.venue.centre?G.venue.n.toLowerCase():HMG?'galop':G.disc==='monte'?'trot monté':'trot attelé'}`;};}
{const k0=trainingTick;trainingTick=function(dt){if(!HMG)return k0(dt);const t0=toast,s0=once;toast=(m,...a)=>t0(m.replace('petit trot','petit galop'),...a);try{k0(dt);}finally{toast=t0;}};}
{const r0=showTrainingResults;showTrainingResults=function(){r0();$('#edit').textContent='Retour au centre';document.body.classList.remove('galres');if(HMG){galUI(false);const u=$('#rTips');for(const l of [...u.children])if(/allure|bouchons|stabilité|désunit/.test(l.textContent))l.remove();}};}
{const q0=quitRace;quitRace=function(){if(G&&G.training&&!G.qOnly){appTab='ecurie';goSetup();return;}q0();};}

/* pas de stalles à l'entraînement : les messages d'attente du départ changent */
{const g0=galHud;galHud=function(){g0();if(G&&G.training&&mode==='count'){const f=document.getElementById('galFb');if(f&&/stalles|portes/.test(f.textContent))f.textContent=G.training.lance?'Il arrive lancé sur la ligne…':G.count>3?'Il se met en place…':'Touche quand la jauge est dans le vert';}};}

/* ---------- la visite : caméra, chevaux, étiquettes ---------- */
const ZN=[['vue','Vue d’ensemble'],['ecurie','Écuries'],['piste','Pistes'],['rond','Rond de détente'],['paddock','Paddocks'],['sellerie','Sellerie']];
const LBL=[['ecurie','Écuries',-42,8.5,187],['piste:g','Grande piste',40,2,122],['piste:f','Piste fibrée',-35,2,82],['rond','Rond de détente',-102,3,162],['paddock','Paddocks',205,3,190]];
const BX=k=>{const L=k<6;return {x:-42+(L?-2.75:2.75),z:187.1+10.64-3.9*(k%6),r:L?0:Math.PI,L};};/* la porte du box k */
const real=()=>(prof.stable||[]).filter(h=>!h.ph);
function clearHorses(){if(CTR.hs.length){for(const o of CTR.hs)scene.remove(o.hm.root);disposeHorses(CTR.hs.map(o=>o.hm));CTR.hs=[];}}
function addHorse(h,k){const hm=bareHorse(h.robe||0);scene.add(hm.root);const o={hm,h:{speed:0,phase:k,cyc:k*.37%1},k,ph:k*1.7,id:h};CTR.hs.push(o);return o;}
function setHorses(){clearHorses();if(!HA)return;const S=prof.stable||[],a=prof.active;
  if(CTR.zone==='ecurie')S.forEach((h,k)=>{if(h.ph||k>11)return;const o=addHorse(h,k),b=BX(k);o.hm.root.position.set(b.x,.06,b.z);o.hm.root.rotation.y=b.r;});
  else if(CTR.zone==='rond'&&S[a]&&!S[a].ph)addHorse(S[a],0);
  else if(CTR.zone==='paddock'){let n=0;S.forEach((h,k)=>{if(h.ph||(k!==a&&n>=2))return;const o=addHorse(h,k),i=k===a?0:++n;o.hm.root.position.set([193,215,173][i],.03,[189,186,191][i]);o.hm.root.rotation.y=[2.5,.4,1.2][i];});}
  if(CTR.ecu){const E=CTR.ecu[0],in_=CTR.zone==='ecurie';E.all.visible=!in_;for(const d of E.doors)d.visible=in_;for(const m of E.roof.children.length?[E.roof]:[E.roof])m.traverse(x=>{if(x.isMesh)x.castShadow=!in_&&CTR.zone!=='sellerie';});}}
function goZone(z,trk){const c=CTR.zone!==z||(trk&&trk!==CTR.trk);if(trk)CTR.trk=trk;if(CTR.trk!==(VENUE===TRK.f?'f':'g'))useTrack(TRK[CTR.trk]);CTR.zone=z;CTR.yaw=CTR.pit=CTR.pan=0;if(c)CTR.snap=1;setHorses();sheet();}
const por=()=>innerWidth<innerHeight;
/* place voulue de la caméra pour chaque lieu : position, point visé, champ */
function shotOf(dt){const z=CTR.zone,P=por(),y=CTR.yaw,c=CTR._c||(CTR._c=new V3()),l=CTR._l||(CTR._l=new V3());let f=P?58:46;
  if(z==='vue'){const Z=CTR.VU||(P?[-22,146,-.66,146,46]:[-10,140,-.5,125,42]),a=Z[2]+y*.9,r=Z[3],h=Z[4]*(1+CTR.pit);l.set(Z[0],0,Z[1]);c.set(l.x+Math.sin(a)*r,h,l.z+Math.cos(a)*r);const e=Math.max(0,1-CTR.t/3.2),q=e*e*e;c.y+=120*q;c.z+=110*q;}
  else if(z==='ecurie'){const k=Math.max(0,prof.active),b=BX(k),s=b.L?1:-1,q=k%6<3?-1:1,zz=b.z+(CTR.pan||0);l.set(b.x+s*.2,1.5,zz);c.set(-42+s*(P?1.5:1.7),1.75,zz+q*(P?3.7:3.2));c.x+=Math.sin(y)*1.2;f=P?66:56;}
  else if(z==='piste'){const h=preview&&preview.root;if(h){const t=trackPos(CTR.d||0,0),a=y+.0,ox=-t.hz*-1,fx=t.hx,fz=t.hz;const nx=t.hz,nz=-t.hx;/* vers la corde */
      const R=P?9.5:7.5,A=2.45+a,ux=fx*Math.cos(A)-nx*-Math.sin(A)*1,uz=fz*Math.cos(A)-nz*-Math.sin(A)*1;l.set(h.position.x-fx*1.2,1.25,h.position.z-fz*1.2);c.set(l.x-ux*R*-1,2.3+CTR.pit*4+(P?.6:0),l.z-uz*R*-1);}f=P?56:46;}
  else if(z==='rond'){const w=CTR.t*1.7/12+.02,a=w+y;l.set(-102+Math.cos(w)*12,1.15,162.5+Math.sin(w)*12);c.set(l.x-Math.cos(a)*(P?8:6.5),1.9+CTR.pit*5,l.z-Math.sin(a)*(P?8:6.5));f=P?50:42;}
  else if(z==='paddock'){const a=1.2+y;l.set(193.6,1,189.6);c.set(193.6+Math.cos(a)*(P?11:9),2.1+CTR.pit*5,189.6+Math.sin(a)*(P?11:9));f=P?50:44;}
  else{const a=y;l.set(-42+3.7+Math.sin(a)*2,1.35,187.1-15.6);c.set(-42+5.5,2.0,187.1-12.6);f=P?74:62;}
  if(P){/* le panneau couvre le bas de l'écran : on vise plus bas pour remonter le sujet */const d=c.distanceTo(l);CTR.lift=d*Math.tan(f*Math.PI/360)*CTR.sh;}else CTR.lift=0;
  return {c,l,f};}
{const a0=animHorse;animHorse=function(hm,h,dt){if(CTR.on&&hm===preview&&h!==CTR.ph)return;return a0(hm,h,dt);};}
{const u0=updateCamera;updateCamera=function(dt){if(!CTR.on||mode!=='setup'){const tr=mode==='count'&&G&&G.training;if(tr){const s=document.querySelector('#count small');if(s&&/autostart/.test(s.textContent))s.textContent=G.training.lance?'Départ lancé':'Départ arrêté';}
    if(tr&&!HMG){mode='run';try{return u0(dt);}finally{mode='count';}}/* au trot, on est tout de suite à la place du driver */
    return u0(dt);}
  /* au retour d'une séance, la matière du cheval monté restait vide à l'écran : on la fait recompiler une fois */
  if(preview&&CTR.pv!==preview){CTR.pv=preview;CTR.pf=0;}if(CTR.pf!=null&&++CTR.pf===3){CTR.pf=null;if(preview.glb)preview.glb.cl.traverse(o=>{if(o.isSkinnedMesh&&o.visible)o.material.dispose();});}
CTR.t+=dt;if(!preview)rebuildPreview();
  if(CTR.zone==='piste'&&preview&&(HA||!window.TM_DEV)){const V=TRK[CTR.trk],v=HMG?13.5:11;CTR.ph=CTR.ph&&CTR.ph.hm===preview?CTR.ph:{hm:preview,num:1,speed:v,phase:0,player:false};CTR.ph.speed=v;CTR.d=((CTR.d||FINISH_P-60)+v*dt)%LAP;const t=trackPos(CTR.d,V.tw*.38);preview.root.visible=true;preview.root.position.set(t.x,.04,t.z);preview.root.rotation.y=Math.atan2(-t.hz,t.hx);try{animHorse(preview,CTR.ph,dt);}catch(e){}}
  const S=shotOf(dt),k=CTR.snap?1:1-Math.exp(-dt*(CTR.zone==='piste'?14:5));CTR.snap=0;CTR.cam.lerp(S.c,k);CTR.look.lerp(S.l,k);
  camera.position.copy(CTR.cam);CTR._v=CTR._v||new V3();CTR._v.copy(CTR.look);CTR._v.y-=CTR.lift;camera.lookAt(CTR._v);
  if(por()){if(camera.view)camera.clearViewOffset();}else camera.setViewOffset(innerWidth,innerHeight,Math.min(400,innerWidth*.46)/2,0,innerWidth,innerHeight);/* en paysage, le panneau est à droite : on décale la vue */
  setFov(S.f,dt,true);
  if(preview&&CTR.zone!=='piste'){preview.root.visible=false;preview.root.position.set(CTR.look.x,0,CTR.look.z);}
  const t=CTR.t;for(const o of CTR.hs){const hm=o.hm,a=o.k===prof.active;
    if(CTR.zone==='rond'){o.h.speed=1.7;const w=t*1.7/12;hm.root.position.set(-102+Math.cos(w)*12,.05,162.5+Math.sin(w)*12);hm.root.rotation.y=-w-Math.PI/2;}
    if(CTR.zone==='ecurie'){const b=BX(o.k),s=b.L?1:-1;o.u=(o.u||0)+((a?1:0)-(o.u||0))*Math.min(1,dt*2.4);hm.root.position.x=b.x+s*.75*o.u;const E=CTR.ecu&&CTR.ecu[0];if(E&&E.doors[o.k])E.doors[o.k].rotation.y=(b.L?1:-1)*1.75*o.u;}
    animHorse(hm,o.h,dt);
    /* encolure : il regarde autour de lui dans son box, il broute au paddock */
    if(CTR.zone!=='rond'){if(!o.nk){o.nk=[];hm.root.traverse(b=>{if(b.isBone&&/^bn (neck [1-4]|head)$/.test(b.name))o.nk.push([b,b.quaternion.clone()]);});}
      const gz=CTR.zone==='paddock',up=gz?.5+.5*Math.tanh(4*Math.sin(t*.22+o.ph+(a?2.2:0))):0,Z=[.55,.42,.3,.2,-.25],n=.05*Math.sin(t*1.1+o.ph),q=hm.root.getWorldQuaternion(new THREE.Quaternion());hm.root.updateMatrixWorld(true);
      o.nk.forEach(([b,q0],i)=>{b.quaternion.copy(q0);turn(b,q,0,0,1,gz?-Z[i]*(1-up)+(up?n*.3:0)+(1-up)*.06*Math.sin(t*2.1+o.ph)*(i===4?1:.2):n*(i===4?1.4:.35)-.05);turn(b,q,0,1,0,(gz?.03:.09)*Math.sin(t*.45+o.ph*2)+(a&&!gz?.0:0));b.updateMatrixWorld(true);});}}
  labels();};}
const _ax=new V3(),_qa=new THREE.Quaternion(),_qb=new THREE.Quaternion();
/* tourne un os autour d'un axe du cheval (x avant, y haut, z côté) */
function turn(b,qr,x,y,z,an){_ax.set(x,y,z).applyQuaternion(qr);b.parent.getWorldQuaternion(_qa);_qb.setFromAxisAngle(_ax.applyQuaternion(_qa.clone().invert()),an);b.quaternion.premultiply(_qb);}
function labels(){const L=CTR.lb;if(!L)return;const v=CTR.zone==='vue'&&CTR.t>2.2;L.style.display=v?'':'none';if(!v)return;camera.updateMatrixWorld();const q=CTR._q||(CTR._q=new V3()),w=innerWidth,h=innerHeight;
  LBL.forEach((l,i)=>{const e=L.children[i];q.set(l[2],l[3],l[4]).project(camera);const x=(q.x*.5+.5)*w,y=(.5-q.y*.5)*h,on=q.z<1&&x>8&&x<w-8&&y>70&&y<h*(por()?.66:.9);e.style.visibility=on?'':'hidden';if(on)e.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-100%)`;});}

/* ---------- interface ---------- */
{const st=document.createElement('style');st.textContent=`
#ctr{position:fixed;inset:0;z-index:4;display:none;color:#fff;font-family:Nunito,system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}#ctr.on{display:block}body.ctr #pqDbg{display:none!important}#ctr button{font-family:inherit;color:inherit;border:0;cursor:pointer}
#ctr .ct{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 12px) 14px 30px;background:linear-gradient(180deg,rgba(8,16,30,.72),rgba(8,16,30,0));pointer-events:none}#ctr .ct>*{pointer-events:auto}
#ctr .bk{width:42px;height:42px;border-radius:50%;background:rgba(8,16,30,.62);display:flex;align-items:center;justify-content:center;flex:none}
#ctr .ct div{flex:1;min-width:0}#ctr .ct small{display:block;font-size:12px;font-weight:800;color:#E9C46A}#ctr .ct b{display:block;font:400 20px/1.1 'Lilita One',system-ui;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ctr .co{background:rgba(8,16,30,.62);border-radius:20px;padding:7px 12px;font-weight:900;font-size:13px;color:#ffd257;white-space:nowrap}
#ctr .lb{position:absolute;inset:0;pointer-events:none;overflow:hidden}#ctr .lb button{position:absolute;left:0;top:0;pointer-events:auto;background:#fffaf0;color:#14283f;font-weight:900;font-size:13px;padding:7px 11px;border-radius:9px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.35)}
#ctr .lb button:after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#fffaf0}
#ctr .sh{position:absolute;left:0;right:0;bottom:0;background:rgba(10,20,36,.93);border-radius:20px 20px 0 0;padding:10px 0 calc(env(safe-area-inset-bottom) + 10px);touch-action:pan-y}
#ctr .nv{display:flex;gap:6px;overflow-x:auto;padding:0 14px 10px;scrollbar-width:none;touch-action:pan-x}#ctr .nv::-webkit-scrollbar,#ctr .hs::-webkit-scrollbar{display:none}
#ctr .nv button{flex:none;padding:9px 13px;border-radius:11px;background:rgba(255,255,255,.09);font-weight:800;font-size:13.5px}#ctr .nv .on{background:#E0AE4A;color:#1c1405}
#ctr .bd{padding:0 14px;max-height:33vh;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}
#ctr .hs{display:flex;gap:6px;overflow-x:auto;margin:0 -14px 10px;padding:0 14px;scrollbar-width:none;touch-action:pan-x}#ctr .hs button{flex:none;display:flex;align-items:center;gap:7px;padding:7px 11px;border-radius:10px;background:transparent;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22);font-weight:800;font-size:13px}#ctr .hs .on{box-shadow:inset 0 0 0 2px #E0AE4A}#ctr .hs i{width:13px;height:13px;border-radius:50%;box-shadow:0 0 0 1.5px rgba(255,255,255,.5)}
#ctr .hd{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:8px}#ctr .hd b{font:400 19px/1.15 'Lilita One',system-ui}#ctr .hd span{font-size:13px;font-weight:800;color:#b9cadb;white-space:nowrap}
#ctr p{margin:0 0 10px;font-size:14px;line-height:1.4;color:#d5e0ea;font-weight:600}
#ctr .br{display:grid;grid-template-columns:1fr 1fr;gap:7px 16px;margin-bottom:11px}#ctr .br div{font-size:12.5px;font-weight:800;color:#c5d3e0;display:grid;grid-template-columns:1fr auto}#ctr .br u{grid-column:1/3;height:6px;margin-top:3px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden;text-decoration:none;position:relative}#ctr .br s{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:#5DB98A}#ctr .br em{font-style:normal;color:#fff}
#ctr .ac{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px}#ctr .bt{min-height:46px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.12);font-weight:800;font-size:14px;line-height:1.2}#ctr .bt small{display:block;font-size:11.5px;color:#b9cadb;font-weight:700;margin-top:1px}#ctr .bt.go{background:#E0AE4A;color:#1c1405}#ctr .bt.go small{color:#4c3a10}#ctr .bt:disabled{opacity:.45}#ctr .w2{grid-column:1/3}
#ctr .tk{display:flex;gap:4px;background:rgba(255,255,255,.08);border-radius:11px;padding:3px;margin-bottom:9px}#ctr .tk button{flex:1;background:none;padding:9px 6px;border-radius:9px;font-weight:800;font-size:13px}#ctr .tk .on{background:#fffaf0;color:#14283f}
#ctr .se{display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,.12)}#ctr .se b{font-size:15.5px;font-weight:900}#ctr .se small{grid-column:1;font-size:12.5px;line-height:1.35;color:#b9cadb;font-weight:600}#ctr .se .bt{grid-column:2;grid-row:1/4;min-width:96px}#ctr .se .ob{grid-column:1;font-size:12.5px;font-weight:800;color:#8fd8b0;margin-top:2px}
#ctr .ld{position:absolute;inset:0;background:#0F1E3D;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:400 21px 'Lilita One',system-ui}#ctr .ld small{font:700 14px Nunito,system-ui;color:#b9cadb}
@media(orientation:landscape){#ctr .sh{left:auto;top:0;width:min(400px,46vw);border-radius:0;padding-top:calc(env(safe-area-inset-top) + 62px)}#ctr .bd{max-height:none;height:calc(100% - 50px)}#ctr .ct{right:min(400px,46vw)}#ctr .lb{right:min(400px,46vw)}}
@media(prefers-reduced-motion:no-preference){#ctr .sh{transition:transform .25s ease-out}}`;document.head.appendChild(st);}
function ui(){let u=$('#ctr');if(u)return u;u=document.createElement('div');u.id='ctr';document.body.insertBefore(u,$('#modal'));
  u.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.ctr;if(!a){if(b.dataset.sact!=null){setActive(+b.dataset.sact);if(CTR.zone==='piste'){rebuildPreview();}else if(CTR.zone!=='ecurie')setHorses();CTR.pan=0;sheet();return;}appClick(e);return;}
    const [k,v]=a.split(':');if(k==='zone')goZone(v);else if(k==='piste')goZone('piste',v);else if(k==='go')goZone(v);else if(k==='page'){CTR.pass=1;close(1);appTab=v;show('setup');renderApp();}else if(k==='retour'){if(CTR.zone!=='vue'){goZone('vue');CTR.t=9;}else{close(1);appTab='accueil';show('setup');renderApp();}}
    else if(k==='balade'){const H=prof.horse,ca=careToday(H);if(!ca.balade)appClick(e);sheet();}});
  let D=null;u.addEventListener('pointerdown',e=>{if(e.target.closest('.sh,.ct,button'))return;D={x:e.clientX,y:e.clientY};try{u.setPointerCapture(e.pointerId);}catch(_){}});
  u.addEventListener('pointermove',e=>{if(!D)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;D.x=e.clientX;D.y=e.clientY;if(CTR.zone==='ecurie'){CTR.pan=Math.max(-24,Math.min(24,CTR.pan+dy*.02));const m=BX(Math.max(0,prof.active)).z;CTR.pan=Math.max(178.2-m,Math.min(198-m,CTR.pan));CTR.yaw=Math.max(-1,Math.min(1,CTR.yaw-dx*.005));}
    else{const lim=CTR.zone==='vue'?.9:CTR.zone==='sellerie'?1.2:9;CTR.yaw=Math.max(-lim,Math.min(lim,CTR.yaw-dx*.006));CTR.pit=Math.max(-.35,Math.min(.9,CTR.pit+dy*.004));}});
  const up=()=>{D=null;};u.addEventListener('pointerup',up);u.addEventListener('pointercancel',up);return u;}
const btn=(a,t,s,c,d)=>`<button class="bt ${c||''}" ${a}${d?' disabled':''}>${t}${s?`<small>${s}</small>`:''}</button>`;
function sheet(){const u=ui(),H=prof.horse,S=real(),z=CTR.zone,has=H&&!H.ph&&S.length,sl=has?sessionsLeft():0,ca=has?careToday(H):{},bd0=u.querySelector('.bd'),keep=bd0&&u.dataset.z===z+CTR.trk?bd0.scrollTop:0;u.dataset.z=z+CTR.trk;
  const chips=S.length>1&&z!=='sellerie'?`<div class="hs">${S.map(h=>{const k=prof.stable.indexOf(h);return `<button class="${k===prof.active?'on':''}" data-sact="${k}"><i style="background:${(ROBES[h.robe]||ROBES[0]).c}"></i>${esc(h.name)}</button>`;}).join('')}</div>`:'';
  const hd=(a,b)=>`<div class="hd"><b>${a}</b><span>${b||''}</span></div>`,fr=has?freshOf(H):0,seT=`${Math.max(0,sl)} séance${sl>1?'s':''} aujourd’hui`;let h='';
  if(!has)h=hd('Ton centre d’entraînement')+`<p>Les boxes sont prêts. Il ne manque que ton premier cheval.</p><div class="ac">${btn('data-create="1"','Créer mon poulain','','go')}${btn('data-ctr="page:marche"','Acheter un cheval')}</div>`;
  else if(z==='vue')h=chips+hd(esc(H.name),`fraîcheur ${fr} %`)+`<div class="ac">${btn('data-ctr="piste:g"','L’entraîner',seT,'go')}${btn('data-ctr="zone:ecurie"','Voir son box',`${S.length} cheva${S.length>1?'ux':'l'} à l’écurie`)}${btn('data-ctr="page:saison"','Mes résultats')}${btn('data-ctr="page:marche"','Acheter, vendre')}</div>`;
  else if(z==='ecurie')h=chips+hd(esc(H.name),`${H.sex==='F'?'Jument':H.sex==='M'?'Mâle':'Hongre'} · ${ageTxt(H.ageM)}`)+`<div class="br">${[['Vitesse','vit'],['Endurance','end'],['Accélération','acc'],['Régularité','equ']].map(([n,k])=>`<div>${n}<em>${Math.round(H.st[k]||0)}</em><u><s style="width:${H.st[k]||0}%"></s></u></div>`).join('')}<div>Fraîcheur<em>${fr} %</em><u><s style="width:${fr}%;background:#E0AE4A"></s></u></div><div>Forme<em>${Math.round(H.forme)}</em><u><s style="width:${H.forme}%;background:#E0AE4A"></s></u></div></div>
    <div class="ac">${btn('data-ctr="piste:g"','L’entraîner',seT,'go')}${btn('data-care="repas"','Le nourrir',ca.repas?'fait aujourd’hui':'forme +')}${btn('data-care="soins"','Le soigner',ca.soins?'fait aujourd’hui':'fraîcheur +')}${btn('data-ctr="page:carriere"','Sa fiche complète')}</div>`;
  else if(z==='piste'){const ok=can('train');h=chips+`<div class="tk">${[['g','Grande piste, sable'],['f','Piste fibrée']].map(([k,n])=>`<button class="${CTR.trk===k?'on':''}" data-ctr="piste:${k}">${n}</button>`).join('')}</div>`+
      (HMG?'':`<div class="tk">${[['attele','Attelé'],['monte','Monté']].map(([k,n])=>`<button class="${(cfg.disc==='monte')===(k==='monte')?'on':''}" data-disc="${k}">${n}</button>`).join('')}</div>`)+
      (ok?'':`<p>L’entraînement chronométré se débloque à l’étape ${FEAT.train[0]} du parcours.</p>`)+
      (H.qualif===false&&CTR.trk==='g'?`<div class="se"><b>Qualification</b><small>2 000 m contre le chrono, essais illimités et gratuits.</small><span class="ob">à faire en ${fmt(qualifTime())}</span>${btn('data-qualif="1"','Tenter','gratuit','go')}</div>`:'')+
      (ok&&sl<=0?`<p>${esc(H.name)} a fait ses séances du jour. Il pourra retravailler demain.</p><div class="ac" style="margin-bottom:8px">${btn('data-adses="1"','+1 séance','avec une pub')}${btn('data-extra="1"','+1 séance','15 Fers d’or')}</div>`:'')+
      SESSIONS.filter(s=>SURFT[s.id]===CTR.trk).map(s=>{const t=targets(s),full=H.st[s.k]>=H.cap[s.k],rec=prof.rec&&prof.rec[s.id];return `<div class="se"><b>${s.n}</b><small>${full?'Son potentiel est atteint sur cette qualité.':`Travaille : ${STATN.find(x=>x[1]===s.k)[0].toLowerCase()} (${Math.round(H.st[s.k])}). ${s.d}`}</small><span class="ob">+1 en ${fmt(t.min)} · +3 en ${fmt(t.moy)} · +5 en ${fmt(t.crack)}${rec?` · record ${fmt(rec)}`:''}</span>${btn(`data-sess="${s.id}"`,'S’entraîner','20 pièces','go',!ok||sl<=0)}</div>`;}).join('');}
  else if(z==='rond')h=chips+hd('Rond de détente',`forme ${Math.round(H.forme)} / 100`)+`<p>${ca.balade?`${esc(H.name)} a fait sa sortie du jour.`:`Une sortie au pas détend ${esc(H.name)} : forme +6, et il récupère mieux.`}</p><div class="ac">${btn('data-ctr="balade" data-care="balade"',ca.balade?'Sortie faite':'Le faire marcher','gratuit, une fois par jour','go w2',!!ca.balade)}</div>`;
  else if(z==='paddock'){const w=restWeeks(H);h=chips+hd('Au paddock',`fraîcheur ${fr} %`)+`<p>${w?`${esc(H.name)} a encore besoin d’environ ${w} semaine${w>1?'s':''} de repos avant de recourir.`:`${esc(H.name)} est reposé, il peut courir.`} Un jour réel compte pour une semaine de repos.</p><div class="ac">${btn('data-care="soins"','Le soigner',ca.soins?'fait aujourd’hui':'fraîcheur +','go')}${btn('data-care="repas"','Le nourrir',ca.repas?'fait aujourd’hui':'forme +')}</div>`;}
  else h=hd('Sellerie')+`<p>${HMG?'La casaque de ton jockey et l’équipement de tête du cheval.':'La casaque, le sulky, la ferrure et les compétences.'}</p><div class="ac">${btn('data-ctr="page:boutique"','Casaque'+(HMG?'':' et sulky'),'','go')}${btn(`data-ctr="page:${HMG?'carriere':'ecurie'}"`,HMG?'Équipement de tête':'Ferrure, compétences')}</div>`;
  u.innerHTML=`<div class="lb">${LBL.map(l=>`<button data-ctr="${l[0].includes(':')?l[0]:'zone:'+l[0]}">${l[1]}</button>`).join('')}</div><div class="ct"><button class="bk" data-ctr="retour" aria-label="Retour">${mgi('back',18)}</button><div><small>${esc((prof.ident&&prof.ident.ec)||'Mon écurie')}</small><b>${z==='vue'?'Centre d’entraînement':z==='piste'?['Grande piste','Piste fibrée'][+(CTR.trk==='f')]:ZN.find(x=>x[0]===z)[1]}</b></div><span class="co" aria-label="${mgN(prof.ecus)} pièces">🪙 ${mgN(prof.ecus)}</span></div>
   <div class="sh"><div class="nv">${ZN.map(([k,n])=>`<button class="${k===z?'on':''}" data-ctr="zone:${k}">${n}</button>`).join('')}</div><div class="bd">${h}</div></div>`;
  CTR.lb=u.querySelector('.lb');labels();const on=u.querySelector('.nv .on');if(on)on.scrollIntoView({block:'nearest',inline:'center'});const bd=u.querySelector('.bd');bd.scrollTop=keep;CTR.sh=por()?u.querySelector('.sh').offsetHeight/innerHeight:0;}

function open(zone){if(CTR.on||CTR.opening)return;const u=ui();u.classList.add('on');$('#app').classList.add('hidden');
  const go=()=>{CTR.opening=0;if((appTab!=='ecurie5'&&appTab!=='ecurie')||mode!=='setup'){u.classList.remove('on');return;}
    try{CTR.on=true;CTR.t=zone==='vue'?0:9;buildVenue(TRK[CTR.trk]);while(poleGroup.children.length)poleGroup.remove(poleGroup.children[0]);CTR.zone=zone||'vue';CTR.yaw=CTR.pit=CTR.pan=0;CTR.snap=1;document.body.classList.add('ctr');setHorses();sheet();}catch(e){fail(e);}};
  const fail=e=>{console.warn('centre',e);CTR.opening=0;CTR.on=false;u.classList.remove('on');document.body.classList.remove('ctr');CTR.pass=1;$('#app').classList.remove('hidden');renderApp();};/* sans le modèle, l'ancienne page prend le relais */
  if(CTR.m&&HP.hipStrip){go();return;}CTR.opening=1;u.innerHTML='<div class="ld">Ouverture du centre…<small>On prépare les boxes et les pistes</small></div>';load().then(go,fail);}
function close(back){if(!CTR.on)return;CTR.on=false;camera.clearViewOffset();clearHorses();document.body.classList.remove('ctr');const u=$('#ctr');if(u){u.classList.remove('on');u.innerHTML='';}CTR.lb=null;if(preview)preview.root.visible=true;if(back)rebuildPreview();}
{const r0=renderApp;renderApp=function(){const t=appTab;if(t!=='ecurie5'&&t!=='ecurie')CTR.pass=0;
  if(mode==='setup'&&window.TM_DEV&&!CTR.pass&&(t==='ecurie5'||t==='ecurie')&&can('ecurie')){if(CTR.on){sheet();if(CTR.zone!=='piste'&&CTR.n!==real().length)setHorses();CTR.n=real().length;return;}CTR.n=real().length;open(t==='ecurie'?'piste':'vue');return;}
  if(CTR.on){close(1);show('setup');}return r0();};}
/* la courte vidéo de l'ancien haras est remplacée par l'arrivée au centre */
startHarasCine=function(){};
}
