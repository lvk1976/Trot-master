
{/* ================= CENTRE D'ENTRAÎNEMENT 3D (v103, cour vivante v141) =================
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
const ZN=[['vue','Vue d’ensemble'],['ecurie','Écuries'],['piste','Pistes'],['marcheur','Marcheur'],['camion','Camion'],['rond','Rond de détente'],['paddock','Paddocks'],['sellerie','Sellerie']];
const LBL=[['ecurie','Écuries',-42,8.5,187],['piste:g','Grande piste',40,2,122],['piste:f','Piste fibrée',-35,2,82],['marcheur','Marcheur',-21,4.6,186],['camion','Départ aux courses',-21,4.4,204.5],['rond','Rond de détente',-102,3,162],['paddock','Paddocks',205,3,190]];
const BX=k=>{const L=k<6;return {x:-42+(L?-2.75:2.75),z:187.1+10.64-3.9*(k%6),r:L?0:Math.PI,L};};/* la porte du box k */
const real=()=>(prof.stable||[]).filter(h=>!h.ph);
function clearHorses(){if(CTR.sk)for(const o of CTR.hs)CTR.sk(o.hm.root);if(CTR.hs.length){for(const o of CTR.hs)scene.remove(o.hm.root);disposeHorses(CTR.hs.map(o=>o.hm));CTR.hs=[];}}
function addHorse(h,k){const hm=bareHorse(h.robe||0,h.name);scene.add(hm.root);const o={hm,h:{speed:0,phase:k,cyc:k*.37%1},k,ph:k*1.7,id:h};CTR.hs.push(o);if(!WK.tab&&hm.root.userData.fb)try{bakeWalk(o);}catch(e){console.warn('marche',e);WK.tab=null;}try{halter(o);}catch(e){console.warn('licol',e);}return o;}
function setHorses(){clearHorses();if(CTR.lg)CTR.lg.visible=false;if(!HA)return;setMen();const S=prof.stable||[],a=prof.active;
  if(CTR.zone==='ecurie')S.forEach((h,k)=>{if(h.ph||k>11)return;const o=addHorse(h,k),b=BX(k);o.hm.root.position.set(b.x,.06,b.z);o.hm.root.rotation.y=b.r;});
  else if(CTR.zone==='rond'&&S[a]&&!S[a].ph)addHorse(S[a],0);
  else if(CTR.zone==='paddock'){let n=0;S.forEach((h,k)=>{if(h.ph||(k!==a&&n>=2))return;const o=addHorse(h,k),i=k===a?0:++n;o.hm.root.position.set([195,215,173][i],.03,[202,186,191][i]);o.hm.root.rotation.y=[-2.6,.4,1.2][i];});}
  if(CTR.ecu){const E=CTR.ecu[0],in_=CTR.zone==='ecurie';E.all.visible=!in_;for(const d of E.doors)d.visible=in_;for(const m of E.roof.children.length?[E.roof]:[E.roof])m.traverse(x=>{if(x.isMesh)x.castShadow=!in_&&CTR.zone!=='sellerie';});}if(CTR.cour)CTR.cour.set();}
/* chemin parcouru : « Retour » ramène à l'endroit d'avant, sans rejouer l'arrivée */
const NAV=[];
function goZone(z,trk,back){if(!back){const p=CTR.zone+':'+CTR.trk,q=z+':'+(trk||CTR.trk);if(z==='vue')NAV.length=0;else if(p!==q){const i=NAV.indexOf(q);if(i>=0)NAV.length=i;else NAV.push(p);}}
  CTR.game=null;CTR.talk=null;CTR.q='';CTR.say='';CTR.pm='';CTR.md=null;const c=CTR.zone!==z||(trk&&trk!==CTR.trk);if(trk)CTR.trk=trk;if(CTR.trk!==(VENUE===TRK.f?'f':'g'))useTrack(TRK[CTR.trk]);CTR.zone=z;CTR.yaw=CTR.pit=CTR.pan=0;if(c)CTR.snap=1;setHorses();sheet();}
const por=()=>innerWidth<innerHeight;
/* place voulue de la caméra pour chaque lieu : position, point visé, champ */
function shotOf(dt){const z=CTR.zone,tk=CTR.talk&&MEN[CTR.talk]&&MEN[CTR.talk].root.visible&&MEN[CTR.talk].root,gp=CTR.game&&CTR.game.k==='panse',ho=CTR.hs.find(o=>o.k===prof.active),P=por(),y=CTR.yaw,c=CTR._c||(CTR._c=new V3()),l=CTR._l||(CTR._l=new V3());let f=P?58:46;
  if(tk){const a=tk.rotation.y+(CTR.zone==='rond'?0:.32)+y,R=P?2.5:2.2;l.set(tk.position.x,1.42,tk.position.z);c.set(l.x+Math.sin(a)*R,1.62,l.z+Math.cos(a)*R);f=P?46:40;}
  else if(gp){l.set(PD[0]-.6,1.25,PD[1]);c.set(PD[0]-.75+Math.sin(y*.3)*4,1.55,PD[1]+(P?9:5.6));f=P?42:40;}
  else if(z==='vue'){const Z=CTR.VU||(P?[-16,176,-.5,94,41]:[-8,170,-.42,92,36]),a=Z[2]+y*.9,r=Z[3],h=Z[4]*(1+CTR.pit);l.set(Z[0],0,Z[1]);c.set(l.x+Math.sin(a)*r,h,l.z+Math.cos(a)*r);const e=Math.max(0,1-CTR.t/3.2),q=e*e*e;c.y+=120*q;c.z+=110*q;}
  else if(z==='ecurie'){const k=Math.max(0,prof.active),b=BX(k),s=b.L?1:-1,q=k%6<3?-1:1,zz=b.z+(CTR.pan||0);l.set(b.x+s*.2,1.5,zz);c.set(-42+s*(P?1.5:1.7),1.75,zz+q*(P?3.7:3.2));c.x+=Math.sin(y)*1.2;f=P?66:56;}
  else if(z==='piste'){const h=preview&&preview.root;if(h){const t=trackPos(CTR.d||0,0),a=y+.0,ox=-t.hz*-1,fx=t.hx,fz=t.hz;const nx=t.hz,nz=-t.hx;/* vers la corde */
      const R=P?9.5:7.5,A=2.45+a,ux=fx*Math.cos(A)-nx*-Math.sin(A)*1,uz=fz*Math.cos(A)-nz*-Math.sin(A)*1;l.set(h.position.x-fx*1.2,1.25,h.position.z-fz*1.2);c.set(l.x-ux*R*-1,2.3+CTR.pit*4+(P?.6:0),l.z-uz*R*-1);}f=P?56:46;}
  else if(z==='rond'){/* caméra au bord du rond : le cheval tourne autour du lad */
    const w=(ho&&ho.w0)||0,a=w-.12+y;l.set(RD[0]+Math.cos(w)*RL*.93,1.15,RD[1]+Math.sin(w)*RL*.93);c.set(RD[0]+Math.cos(a)*(RL+(P?10:7)),2.5+CTR.pit*6,RD[1]+Math.sin(a)*(RL+(P?10:7)));f=P?46:40;}
  else if(z==='paddock'){const la=MEN.lad&&MEN.lad.root.position,ap=CTR.md&&CTR.md.k==='appel'&&ho&&la;if(ap&&CTR.ay==null){const dx=la.x-ho.hm.root.position.x,dz=la.z-ho.hm.root.position.z;CTR.ay=Math.atan2(dz,dx)+Math.PI/2;if(Math.sin(CTR.ay)<0)CTR.ay+=Math.PI;}if(!ap)CTR.ay=null;const hp=ho&&ho.hm.root.position,a=(ap?CTR.ay:hp?Math.atan2(PD[1]-hp.z,PD[0]-hp.x)+.32:1.05)+y,h=ho&&ho.hm.root.position,x=h?ap?(h.x+la.x)/2:h.x*.8+PD[0]*.2:PD[0],zz=h?ap?(h.z+la.z)/2:h.z*.8+PD[1]*.2:PD[1];l.set(x,1,zz);c.set(x+Math.cos(a)*(P?10.5:8.5),2.2+CTR.pit*5,zz+Math.sin(a)*(P?10.5:8.5));f=P?50:44;}
  else if(z==='marcheur'||z==='camion')f=CTR.cour.shot(z,l,c,y,P);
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
  const S=shotOf(dt),k=CTR.snap?1:1-Math.exp(-dt*(CTR.zone==='piste'||CTR.zone==='rond'?14:5));CTR.snap=0;CTR.cam.lerp(S.c,k);CTR.look.lerp(S.l,k);
  camera.position.copy(CTR.cam);CTR._v=CTR._v||new V3();CTR._v.copy(CTR.look);CTR._v.y-=CTR.lift;camera.lookAt(CTR._v);
  if(por()){if(camera.view)camera.clearViewOffset();}else camera.setViewOffset(innerWidth,innerHeight,Math.min(400,innerWidth*.46)/2,0,innerWidth,innerHeight);/* en paysage, le panneau est à droite : on décale la vue */
  setFov(S.f,dt,true);
  if(preview&&CTR.zone!=='piste'){preview.root.visible=false;preview.root.position.set(CTR.look.x,0,CTR.look.z);}
  const t=CTR.t;for(const o of CTR.hs){const hm=o.hm,a=o.k===prof.active;
    if(CTR.zone==='rond'&&WK.tab){tickRond(o,dt);relax(o,dt,0);longe(o);continue;}if(CTR.zone==='paddock'&&WK.tab){tickPaddock(o,dt,a);const p=CTR.md&&CTR.md.k==='appel'&&CTR.md.ok,g=CTR.game;relax(o,dt,a?(o.gz&&!g&&CTR.md.k==='libre'):Math.sin(t*.22+o.ph)>-.4);if(a&&p&&MEN.lad)o.gz=0;continue;}
    if(CTR.zone==='rond'){o.h.speed=1.7;const w=t*1.7/12;hm.root.position.set(-102+Math.cos(w)*12,.05,162.5+Math.sin(w)*12);hm.root.rotation.y=-w-Math.PI/2;}
    if(CTR.zone==='ecurie'){const b=BX(o.k),s=b.L?1:-1;o.u=(o.u||0)+((a?1:0)-(o.u||0))*Math.min(1,dt*2.4);hm.root.position.x=b.x+s*.75*o.u;const E=CTR.ecu&&CTR.ecu[0];if(E&&E.doors[o.k])E.doors[o.k].rotation.y=(b.L?1:-1)*1.75*o.u;}
    animHorse(hm,o.h,dt);
if(WK.tab)relax(o,dt,0,1);/* au box, il regarde autour de lui */}
  if(CTR.cour)CTR.cour.tick(dt);if(!CTR.on)return;tickMen(dt);if(CTR.cour)CTR.cour.late();if(CTR.game){if(CTR.game.k==='longe')tickLonge(dt);else if(CTR.game.k==='panse')spots();else CTR.cour.gtick(dt);}labels();};}
const _ax=new V3(),_qa=new THREE.Quaternion(),_qb=new THREE.Quaternion();
/* tourne un os autour d'un axe du cheval (x avant, y haut, z côté) */
function turn(b,qr,x,y,z,an){_ax.set(x,y,z).applyQuaternion(qr);b.parent.getWorldQuaternion(_qa);_qb.setFromAxisAngle(_ax.applyQuaternion(_qa.clone().invert()),an);b.quaternion.premultiply(_qb);}
function labels(){const L=CTR.lb;if(!L)return;const v=CTR.zone==='vue'&&CTR.t>2.2;L.style.display=v?'':'none';if(!v)return;camera.updateMatrixWorld();const q=CTR._q||(CTR._q=new V3()),w=innerWidth,h=innerHeight;
  LBL.forEach((l,i)=>{const e=L.children[i];q.set(l[2],l[3],l[4]).project(camera);const x=(q.x*.5+.5)*w,y=(.5-q.y*.5)*h,on=q.z<1&&x>8&&x<w-8&&y>70&&y<h*(por()?.66:.9);e.style.visibility=on?'':'hidden';if(on)e.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-100%)`;});}

/* ---------- la marche : quatre temps, un pied après l'autre, sabots posés à plat qui ne glissent pas ----------
   Le modèle n'a que le trot et le galop : la foulée de pas est calculée ici une fois pour toutes (tous les os, image par image), puis rejouée.
   Rythme et amplitudes : mesures publiées de chevaux au pas en main (Rhodin et al. 2022, PMC9657284) : foulée 1,2 s, appui 65 % devant et 57 % derrière,
   tête 12 cm, garrot 3 cm, croupe 8 cm ; la croupe et le garrot montent quand le membre qui porte est à la verticale, la tête monte avec la croupe. */
const WK={N:48,tab:null,
  /* os du membre et bout du pied : post. droit, ant. droit, post. gauche, ant. gauche */
  legs:[{b:[32,33,34,35,36],end:37},{b:[16,17,18,19,20,21],end:22,fr:1},{b:[39,40,41,42,43],end:44},{b:[24,25,26,27,28,29],end:30,fr:1}],
  /* os accrochés directement au tronc */
  trunk:[4,5,6,7,8,9,10,15,23,31,38,45,46,47,52,53,54,55,75]};
const cyc=(c,m)=>Math.cos(2*Math.PI*(c-m));
/* D : longueur de foulée (m) ; off : moment du poser ; du : part de la foulée au sol ; x0 : place du pied sous le corps ; ff : descente du boulet ; h, fl : hauteur et flexion des pieds en l'air
   body : c → hauteurs [croupe, garrot], déport, roulis, lacet, encolure [4 os], tête, queue */
const WALK={D:1.70,off:[0,.25,.5,.75],du:[.575,.645],x0:[.015,-.125],ff:[.26,.30],h:[1,1],fl:1,body(c){const n=cyc(2*c,.60);
  return {h:[.039*cyc(2*c,.64)-.02,.0165*cyc(2*c,.57)-.026],z:[.012*cyc(c,.285),.012*cyc(c,.575)],x:[-.065*cyc(c,.28),-.028*cyc(c,.575)],y:[.055*cyc(c,0),.03*cyc(c,.25)],nk:[-.09+.052*n,-.08+.04*n,-.06+.028*n,-.04+.012*n],yw:.035*Math.sin(2*Math.PI*c),hd:.10-.085*n,tl:0};}};
/* petit galop à droite (la main à laquelle il tourne) : post. gauche, puis post. droit avec ant. gauche, puis ant. droit, puis suspension */
const CANT={D:2.8,off:[.26,.50,0,.28],du:[.38,.38],x0:[-.05,-.11],ff:[.36,.42],h:[2.2,2.9],fl:1.35,body(c){const p=.125*cyc(c,.14),y=.06*cyc(c,.94)-.05;
  return {h:[y-p*.57,y+p*.57],z:[0,0],x:[-.02*cyc(c,.3),-.015*cyc(c,.4)],y:[.035,.02],nk:[-.05-.35*p,-.05-.25*p,-.05-.1*p,-.05],yw:-.04,hd:-.02-.25*p,tl:-.16-.05*cyc(c,.3)};}};
function bakeWalk(o){WK.tab=bakeGait(o,WALK);if(HMG)WK.cant=bakeGait(o,CANT);}
function bakeGait(o,G){const F=HMETA.fbx,L=o.hm.root.userData.fb.list,r=o.hm.root,nb=L.length,N=WK.N,M4=THREE.Matrix4,Qn=THREE.Quaternion,PI=Math.PI,Z=new V3(0,0,1),ONE=new V3(1,1,1);
  const ri=new M4(),rq=new Qn(),q=new Qn();
  F.bones.forEach((b,j)=>{L[j].position.fromArray(b.p);L[j].quaternion.fromArray(b.q);L[j].scale.fromArray(b.s);});r.updateMatrixWorld(true);ri.copy(r.matrixWorld).invert();r.getWorldQuaternion(rq).invert();
  /* pose de repos, dans le repère du cheval */
  const R0=L.map(b=>new M4().multiplyMatrices(ri,b.matrixWorld)),P0=R0.map(m=>new V3().setFromMatrixPosition(m)),par=L.map(b=>L.indexOf(b.parent)),q0=L.map(b=>b.quaternion.clone().invert()),p0=L.map(b=>b.position.clone());
  const rootPar=new M4().multiplyMatrices(ri,L[0].parent.matrixWorld);
  WK.ax={};const ax=(i,x,y,z)=>{L[i].parent.getWorldQuaternion(q);return new V3(x,y,z).applyQuaternion(q.premultiply(rq).invert()).normalize();};
  for(const i of [3,76,77,78,79,48,11,12,13,14]){WK.ax['y'+i]=ax(i,0,1,0);WK.ax[i]=ax(i,0,0,1);WK.ax['x'+i]=ax(i,1,0,0);}
  const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x),bell=(u,a,p,b)=>u<=a||u>=b?0:u<p?sm((u-a)/(p-a)):sm((b-u)/(b-p));
  /* mouvement rigide autour d'un point : rotation puis déplacement */
  const rigid=(piv,d,qr)=>new M4().compose(new V3().copy(piv).add(d).sub(new V3().copy(piv).applyQuaternion(qr)),qr,ONE);
  const eul=(x,y,z)=>new Qn().setFromEuler(new THREE.Euler(x,y,z,'YZX'));
  const HX=-1.2,WX=-.06,mem=WK.legs.map(g=>new Array(g.b.length-1).fill(0)),raw=[];
  for(let pass=0;pass<3;pass++)for(let k=0;k<N;k++){const c=k/N,W=R0.map(()=>null);
    /* tronc : bassin et garrot, puis fondu le long du dos */
    const B=G.body(c),[hp,hw]=B.h,pit=(hw-hp)/(WX-HX),A=[0,1].map(i=>({d:new V3(0,B.h[i],B.z[i]),x:B.x[i],y:B.y[i]}));
    const trunk=x=>{const s=sm((x-HX+.1)/(WX-HX)),m=(a,b)=>a+(b-a)*s,l=(x-HX)/(WX-HX),d=new V3(0,A[0].d.y+(A[1].d.y-A[0].d.y)*l,m(A[0].d.z,A[1].d.z));return rigid(new V3(x,1.5,0),d,eul(m(A[0].x,A[1].x),m(A[0].y,A[1].y),pit));};
    for(const i of WK.trunk)W[i]=new M4().multiplyMatrices(trunk(P0[i].x),R0[i]);
    /* encolure : plus basse qu'à l'arrêt, elle monte et descend deux fois par foulée ; la tête compense un peu */
    let T=new M4().multiplyMatrices(W[75],new M4().copy(R0[75]).invert());
    [76,77,78,79].forEach((i,j)=>{const P=P0[i].clone();T=T.clone().multiply(rigid(P,new V3(),eul(0,j?0:B.yw,B.nk[j])));W[i]=new M4().multiplyMatrices(T,R0[i]);});
    W[48]=new M4().multiplyMatrices(T.clone().multiply(rigid(P0[48],new V3(),eul(0,-B.yw,B.hd))),R0[48]);
    /* queue qui balance avec la croupe */
    {let Q=new M4().multiplyMatrices(W[10],new M4().copy(R0[10]).invert());[11,12,13,14,65,66].forEach((i,j)=>{Q=Q.clone().multiply(rigid(P0[i],new V3(),eul([.03,.045,.05,.05,.04,.03][j]*cyc(c,.42+j*.045),0,B.tl*[1,.9,.5,-.1,-.4,-.5][j]+.012*cyc(2*c,.2+j*.05))));W[i]=new M4().multiplyMatrices(Q,R0[i]);});}
    /* membres */
    WK.legs.forEach((g,gi)=>{const n=g.b.length,fi=g.fr?1:0,u=(c-G.off[gi]+1)%1,D=G.du[fi],S=G.D*D/2,a=mem[gi],grp=par[g.b[0]],TG=new M4().multiplyMatrices(W[grp],new M4().copy(R0[grp]).invert());
      const rest=g.b.map(i=>P0[i]),e=P0[g.end],hf=rest[n-1],hs=[e.x-hf.x,e.y-hf.y],reg=g.fr?[1.5,1.7,1.5,1,.3]:[.8,1,1,.3],want=new Array(n-1).fill(0),x0=hf.x+G.x0[fi];let x,y=hf.y,roll,piv=0;if(g.fr)want[0]=.15*cyc(u,.02);/* l’épaule avance et recule avec le membre */
      if(u<D){const s=u/D;x=x0+S*(1-2*s);piv=roll=-.75*Math.pow(Math.max(0,(s-(g.fr?.80:.78))/.22),1.6);/* le talon se lève en fin d'appui, la pince reste au sol */
        want[n-2]=G.ff[fi]*bell(s,-.08,.5,1.02)-.12*sm((s-.85)/.15);/* le boulet descend sous le poids */
        if(!g.fr){want[1]=-.05*bell(s,0,.3,.8);want[2]=.05*bell(s,0,.3,.8);}}
      else{const s=(u-D)/(1-D),ve=-2*S/D*(1-D),m=s*s*(3-2*s),h1=s*(1-s)*(1-s),h2=-.6*s*s*(1-s);x=x0-S+2*S*m+ve*(h1+h2);
        piv=-.75*(1-sm(s/.45));y+=G.h[fi]*(g.fr?.105*bell(s,0,.36,.95)+.022*bell(s,.45,.78,1):.07*bell(s,0,.32,.9)+.022*bell(s,.4,.75,1));
        roll=-.75*(1-sm(s/.8))-(g.fr?.8:.45)*bell(s,-.12,.3,.82)+.13*bell(s,.62,.9,1);/* pointe vers le bas, puis le pied se présente talon d'abord */
        if(g.fr){want[1]=.12*bell(s,0,.5,1);want[2]=.45*bell(s,-.05,.42,1);want[3]=-1.05*bell(s,-.08,.38,.9);want[4]=-.55*bell(s,-.15,.28,.75);for(let i=1;i<5;i++)want[i]*=G.fl;}
        else{want[0]=.2*bell(s,0,.6,1.1);want[1]=-.42*bell(s,-.08,.4,.92);want[2]=.45*bell(s,-.08,.4,.95);want[3]=-.5*bell(s,-.15,.3,.8);for(let i=0;i<4;i++)want[i]*=G.fl;}}
      const cr=Math.cos(piv),sr=Math.sin(piv),tx=x+hs[0]-(cr*hs[0]-sr*hs[1]),ty=y+hs[1]-(sr*hs[0]+cr*hs[1]);/* place de l'articulation du pied quand le sabot tourne autour de la pince */
      let lat=0,J,TL=TG;const top=rest[0].clone().applyMatrix4(TG);
      for(let li=0;li<3;li++){TL=new M4().multiplyMatrices(rigid(top,new V3(),eul(lat,0,0)),TG);const p=rest.map(v=>v.clone().applyMatrix4(TL));
        for(let it=0;it<(li?60:140);it++){/* moindres carrés amortis : atteindre la cible en restant près de l'allure voulue */
          J=[[p[0].x,p[0].y]];let s=0;for(let i=0;i<n-1;i++){s+=a[i];const dx=p[i+1].x-p[i].x,dy=p[i+1].y-p[i].y,cs=Math.cos(s),sn=Math.sin(s);J.push([J[i][0]+cs*dx-sn*dy,J[i][1]+sn*dx+cs*dy]);}
          const E=J[n-1],jc=[],w=[],d=[];let a11=5e-4,a12=0,a22=5e-4,rx=tx-E[0],ry=ty-E[1];
          for(let i=0;i<n-1;i++){jc[i]=[-(E[1]-J[i][1]),E[0]-J[i][0]];w[i]=1/(reg[i]*(g.fr&&i===3&&u<D?7:1));d[i]=(want[i]-a[i])*.25;rx-=jc[i][0]*d[i];ry-=jc[i][1]*d[i];a11+=w[i]*jc[i][0]**2;a12+=w[i]*jc[i][0]*jc[i][1];a22+=w[i]*jc[i][1]**2;}
          const De=a11*a22-a12*a12,lx=(a22*rx-a12*ry)/De,ly=(a11*ry-a12*rx)/De;for(let i=0;i<n-1;i++)a[i]+=Math.max(-.12,Math.min(.12,d[i]+w[i]*(jc[i][0]*lx+jc[i][1]*ly)));}
        J.z=p.map(v=>v.z);lat+=(J.z[n-1]-hf.z*.92)/(top.y-ty);/* le pied reste sur sa ligne quand le bassin se balance */}
      G.er=Math.max(G.er||0,pass>1?Math.hypot(tx-J[n-1][0],ty-J[n-1][1]):0);
      let s=0;g.b.forEach((b,i)=>{const lastB=i===n-1;s+=lastB?0:a[i];const rot=new Qn().setFromAxisAngle(Z,lastB?roll:s),m=lastB?R0[b]:new M4().multiplyMatrices(TL,R0[b]),qb=new Qn(),sc=new V3();m.decompose(new V3(),qb,sc);W[b]=new M4().compose(new V3(J[i][0],J[i][1],J.z[i]),rot.multiply(qb),sc);});});
    if(pass<2)continue;
    const out=[];for(let i=0;i<nb;i++){const pw=par[i]<0?rootPar:W[par[i]]||(W[par[i]]=new M4().multiplyMatrices(W[par[par[i]]]||R0[par[par[i]]]||rootPar,L[par[i]].matrix));
      if(!W[i]){W[i]=new M4().multiplyMatrices(pw,L[i].matrix);continue;}const l=new M4().copy(pw).invert().multiply(W[i]),pp=new V3(),qq=new Qn();l.decompose(pp,qq,new V3());out.push([i,qq.multiply(q0[i]).normalize(),pp.sub(p0[i])]);}
    raw.push(out);}
  /* écarts à la pose de repos, os par os */
  return raw[0].map((e,j)=>({i:e[0],q:raw.map((f,k)=>{const x=f[j][1];if(k&&x.dot(raw[k-1][j][1])<0)x.set(-x.x,-x.y,-x.z,-x.w);return x;}),p:raw.map(f=>f[j][2])}));}
const _wq=new THREE.Quaternion(),_w1=new THREE.Quaternion(),_wp=new THREE.Vector3(),_w0=new THREE.Quaternion();
const rotB=(b,ax,an)=>{_wq.setFromAxisAngle(ax,an);b.quaternion.premultiply(_wq);};
/* la tête (os 48, avec mâchoire et yeux) n'est pas attachée à l'encolure dans ce modèle : quand l'encolure bouge, on emmène la tête avec */
const _n1=new THREE.Matrix4(),_n2=new THREE.Matrix4(),_n3=new THREE.Matrix4();
function neckMove(o,fn){const L=o.hm.root.userData.fb.list,ne=L[80],hg=L[48],P=hg.parent;ne.updateWorldMatrix(true,false);_n1.copy(ne.matrixWorld).invert();fn(L);ne.updateWorldMatrix(true,false);_n2.copy(ne.matrixWorld).multiply(_n1);
  P.updateWorldMatrix(true,false);_n1.compose(hg.position,hg.quaternion,hg.scale);_n3.copy(P.matrixWorld).invert().multiply(_n2).multiply(P.matrixWorld).multiply(_n1);_n3.decompose(hg.position,hg.quaternion,hg.scale);}
/* à appeler après animHorse(…, vitesse 0) ; w = 0 à l'arrêt, 1 en pleine marche ; v en m/s */
function walkPose(o,dt,v,w){o.wc=((o.wc==null?o.k*.31:o.wc)+dt*v/WALK.D)%1;if(WK.tab)tabPose(o,WK.tab,o.wc,w);}
function canterPose(o,dt,v){o.wc=((o.wc||0)+dt*Math.max(1.3,v/CANT.D))%1;tabPose(o,WK.cant,o.wc,1);}
function tabPose(o,T,c,w){if(w<.002)return;const L=o.hm.root.userData.fb.list,N=WK.N,x=c*N,i=Math.floor(x)%N,j=(i+1)%N,t=x-Math.floor(x);
  for(const e of T){const b=L[e.i];_w1.copy(e.q[i]).slerp(e.q[j],t);if(w<1)_w1.slerp(_w0,1-w);b.quaternion.premultiply(_w1);b.position.addScaledVector(_wp.lerpVectors(e.p[i],e.p[j],t),w);}}

/* ---------- lad et entraîneur : même personnage que le jockey, retexturé (dev/tex/lad.jpg, coach.jpg) ---------- */
const MEN=CTR.men={};
function loadMen(){if(CTR.mp)return CTR.mp;const one=async(k)=>{const L=new GLTFLoader(),g=await new Promise((y,n)=>L.load('dev/models/jockey_s.glb',y,undefined,n)),t=await new THREE.TextureLoader().loadAsync('dev/tex/'+k+'.jpg?v=1');
    t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;const s=g.scene,B={};s.traverse(o=>{if(o.isBone)B[o.name.replace(/^mixamorig:?/,'')]=o;if(!o.isMesh)return;const m0=o.material;for(const x of ['map','normalMap','roughnessMap','metalnessMap'])if(m0[x])m0[x].dispose();m0.dispose();
      o.material=new THREE.MeshLambertMaterial({map:t});o.castShadow=true;o.frustumCulled=false;
      if(k==='coach'){/* la bombe devient une casquette : dessus aplati, côtés rentrés */const P=o.geometry.attributes.position,q=P.clone();for(let a=0;a<P.count;a++){const X=P.getX(a),y=P.getY(a),z=P.getZ(a);if(y>.86)q.setY(a,.86+(y-.86)*.6);if(y>.72&&Math.abs(X)>.085&&z<.1)q.setX(a,Math.sign(X)*(.085+(Math.abs(X)-.085)*.35));}o.geometry.setAttribute('position',q);}});
    const r=new THREE.Group();r.add(s);r.visible=false;const M={k,root:r,B,w:0,v:0,t:k==='lad'?0:3,mx:new THREE.AnimationMixer(s)};
    /* debout, bras le long du corps */
    r.updateMatrixWorld(true);const rot=(n,x,y,z,a)=>{const b=B[n];if(b){turnW(b,x,y,z,a);b.updateMatrixWorld(true);}};rot('LeftArm',0,0,1,-.36);rot('RightArm',0,0,1,.36);rot('LeftForeArm',1,0,0,-.22);rot('RightForeArm',1,0,0,-.22);rot('LeftUpLeg',0,0,1,-.05);rot('RightUpLeg',0,0,1,.05);
    M.idle=Object.values(B).map(b=>[b,b.quaternion.clone(),b.position.clone()]);M.clip=g.animations.find(a=>a.name==='Walking');M.mx.clipAction(M.clip).play();MEN[k]=M;};
  return CTR.mp=Promise.all([one('lad'),one('coach')]).then(()=>{if(CTR.on)setMen();if(CTR.cour)CTR.cour.menReady();}).catch(e=>{console.warn('lad',e);CTR.mp=null;});}
function turnW(b,x,y,z,a){const q=b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(),v=new V3(x,y,z).applyQuaternion(q).normalize();b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(v,a));}
function setMen(){for(const k in MEN){const m=MEN[k];if(m.root.parent!==scene)scene.add(m.root);m.root.visible=false;m.v=0;}
  const put=(k,x,z,a)=>{const m=MEN[k];if(!m)return;m.root.position.set(x,.05,z);m.root.rotation.y=a;m.root.visible=true;},z=CTR.zone;
  if(z==='ecurie'){const j=Math.max(0,prof.active),b=BX(j),s=b.L?1:-1,q=j%6<3?-1:1;put('lad',-42+s*.55,b.z-q*1.15,Math.atan2(s*.5,q));}
  else if(z==='rond')put('lad',RD[0],RD[1],0);else if(z==='paddock')put('lad',PD[0]+1.2,PD[1],.6);else if(z==='marcheur')put('lad',-14.9,193.9,-.75-Math.PI/2);else if(z==='camion')put('lad',-28,203.8,Math.PI/2);
  else if(z==='piste'){const V=TRK[CTR.trk],t=trackPos(FINISH_P-42,-1.7),i=trackPos(FINISH_P-42,3);put('coach',t.x,t.z,Math.atan2(i.x-t.x,i.z-t.z));}}
function hideMen(){for(const k in MEN)MEN[k].root.visible=false;}
function tickMen(dt){for(const k in MEN){const m=MEN[k];if(!m.root.visible)continue;m.t+=dt;m.w+=((m.v>.1?1:0)-m.w)*Math.min(1,dt*5);m.mx.update(dt*(m.v?m.v/1.25:0));const e=1-m.w;
    for(const [b,q,p] of m.idle){b.quaternion.slerp(q,e);b.position.lerp(p,e);}
    const say=CTR.talk===k,br=Math.sin(m.t*1.7),B=m.B,R=(n,x,y,z,a)=>{const q=m.root.quaternion;_ax.set(x,y,z).applyQuaternion(q);turnW(B[n],_ax.x,_ax.y,_ax.z,a);};m.root.updateMatrixWorld(true);
    R('Spine1',1,0,0,.012*br);R('Spine',0,1,0,.05*Math.sin(m.t*.37));R('Head',0,1,0,.16*Math.sin(m.t*.5)*Math.sin(m.t*.21));R('Head',1,0,0,.03*Math.sin(m.t*.9)+(say?.03*Math.sin(m.t*3.1):0));if(m.pz){m.pz(R);continue;}
    m.g=(m.g||0)+((say?.5+.5*Math.sin(m.t*1.3):0)-(m.g||0))*Math.min(1,dt*3);if(k==='lad'&&CTR.zone==='rond'&&!say){R('LeftArm',1,0,0,-.55);R('LeftForeArm',1,0,0,-.75);}else if(m.g>.01){R('RightArm',1,0,0,-.25*m.g);B.RightArm.updateMatrixWorld(true);R('RightForeArm',1,0,0,-1.0*m.g);}}}

/* ---------- déplacements du cheval : pas, trot, arrêt ---------- */
const PD=[191,195],RD=[-102,162.5],RL=7.6,PAS=1.42,VIF=HMG?'galop':'trot';
function gait(o,dt,vt){/* allure → pose ; un fondu cache les changements d'allure */
  const v=o.v=(o.v||0)+Math.max(-1.6*dt,Math.min(1.5*dt,vt-(o.v||0))),L=o.hm.root.userData.fb&&o.hm.root.userData.fb.list,tr=o.tr?v>1.9:v>2.3,ga=HMG&&WK.cant;/* allure vive : petit galop à Galop Master, trot à Trot Master */
  if(!L){o.h.speed=v;animHorse(o.hm,o.h,dt);return;}
  if(tr!==!!o.tr){o.tr=tr;o.fx=L.map(b=>[b.quaternion.clone(),b.position.clone()]);o.ft=0;}
  o.h.speed=tr&&!ga?Math.max(3.6,v):0;o.h.animTs=o.h.speed?1.27*Math.max(.75,v/4):1;animHorse(o.hm,o.h,dt);if(tr&&ga)canterPose(o,dt,v);
  if(!tr){const w=Math.min(1,v/1.05);o.ww=w*w*(3-2*w);walkPose(o,dt,v,o.ww);}
  if(o.fx){o.ft+=dt/.4;if(o.ft>=1)o.fx=null;else{const e=o.ft*o.ft*(3-2*o.ft);L.forEach((b,i)=>{_wq.copy(b.quaternion);b.quaternion.copy(o.fx[i][0]).slerp(_wq,e);b.position.lerpVectors(o.fx[i][1],b.position.clone(),e);});}}}
function steer(o,dt,tx,tz,vt){/* va vers un point en tournant comme un vrai cheval */const r=o.hm.root,a=Math.atan2(-(tz-r.position.z),tx-r.position.x);let d=a-o.a;d=Math.atan2(Math.sin(d),Math.cos(d));
  const m=Math.min(.75,.25+(o.v||0)*.38)*dt*(o.v>2.3?1.5:1);o.a+=Math.max(-m,Math.min(m,d*Math.min(1,dt*2.5)));gait(o,dt,vt);r.position.x+=Math.cos(o.a)*o.v*dt;r.position.z-=Math.sin(o.a)*o.v*dt;r.rotation.y=o.a;}
const loopPt=(c,a,rx,rz)=>[c[0]+Math.cos(a)*rx*(1+.12*Math.sin(3*a)),c[1]+Math.sin(a)*rz];
function tickPaddock(o,dt,act){const r=o.hm.root,M=CTR.md||(CTR.md={k:'libre',t:0});if(o.a==null)o.a=r.rotation.y;
  if(!act){gait(o,dt,0);return;}
  if(CTR.game&&CTR.game.k==='panse'){r.position.set(PD[0]-.4,.03,PD[1]);o.a=r.rotation.y=0;gait(o,dt,0);return;}
  M.t+=dt;const lad=MEN.lad&&MEN.lad.root;
  if(M.k==='appel'){const lx=lad?lad.position.x:PD[0],lz=lad?lad.position.z:PD[1],dx=lx-r.position.x,dz=lz-r.position.z,D=Math.hypot(dx,dz);
    if(!M.ok){if(D<1.95){M.ok=1;M.t=0;if(M.fin)M.fin();}steer(o,dt,lx,lz,D<2.5?.9:PAS);}else{gait(o,dt,0);if(M.t>9)CTR.md={k:'libre',t:0};}return;}
  const f=M.k==='fou',a=Math.atan2((r.position.z-PD[1])/8.2,(r.position.x-PD[0])/6.8)+(f?.75:.6),p=loopPt(PD,a,6.8,8.2);
  if(f){steer(o,dt,p[0],p[1],M.t<22?4.1:PAS);if(M.t>26){CTR.md={k:'libre',t:0};if(M.fin)M.fin();}return;}
  /* il marche, s'arrête brouter un moment, repart */
  const c=M.t%24;o.gz=c>16&&c<23?1:0;steer(o,dt,p[0],p[1],c>15?0:PAS);}
function tickRond(o,dt){const g=CTR.game,al=g&&g.k==='longe'?g.al:CTR.rg||'pas',vt=al===VIF?(HMG?4.2:4):al==='pas'?PAS:0;gait(o,dt,vt);o.w0=(o.w0==null?.6:o.w0)+o.v*dt/RL;const w=o.w0,r=o.hm.root;r.position.set(RD[0]+Math.cos(w)*RL,.05,RD[1]+Math.sin(w)*RL);r.rotation.y=-w-Math.PI/2;
  const m=MEN.lad;if(m&&m.root.visible){m.root.rotation.y=Math.atan2(Math.cos(w+.08),Math.sin(w+.08));}}
/* la longe se place en dernier, quand la tête a pris sa position */
function longe(o){const m=MEN.lad,r=o.hm.root;if(m&&m.root.visible){if(!CTR.lg){const t=CTR.lg=dynTube(14,.012,new THREE.MeshBasicMaterial({color:0xcdbf9a}));scene.add(t);}CTR.lg.visible=true;
    const L=r.userData.fb&&r.userData.fb.list;if(L){r.updateMatrixWorld(true);m.root.updateMatrixWorld(true);const A=new V3().setFromMatrixPosition(m.B.LeftHand.matrixWorld),Z=o.lc?o.lc.localToWorld(new V3(0,-.024,0)):new V3().setFromMatrixPosition(L[74].matrixWorld),P=[];for(let i=0;i<=8;i++){const k=i/8,q=A.clone().lerp(Z,k);q.y-=.55*4*k*(1-k)*.5;P.push(q);}dynTubeSet(CTR.lg,P);}}}
/* encolure basse et souple au pas, tête au sol quand il broute */
const NK={A:[-.15,-.11,-.07,-.03,-.14],Z:[-1.75,-.35,-.1,0,.6],B:[-.1,-.09,-.06,-.02,-.24]};
function relax(o,dt,gz,box){const L=o.hm.root.userData.fb&&o.hm.root.userData.fb.list;if(!L)return;o.gk=(o.gk||0)+((gz?1:0)-(o.gk||0))*Math.min(1,dt*1.1);const g=o.gk*o.gk*(3-2*o.gk),k=o.tr?.35:1,t=CTR.t,n=.05*Math.sin(t*1.1+o.ph),S=box?NK.B:NK.A,yw=(box?.07:.035)*Math.sin(t*.45+o.ph*2)*(1-g*.6);
  const an=j=>S[j]*k*(1-g)+NK.Z[j]*g+(j===4?n*.6:n*.12)*(1-g)+g*.05*Math.sin(t*2.1+o.ph)*(j===4?1:.1);
  neckMove(o,()=>[76,77,78,79].forEach((i,j)=>{rotB(L[i],WK.ax[i],an(j));rotB(L[i],WK.ax['y'+i],yw);}));rotB(L[48],WK.ax[48],an(4));rotB(L[48],WK.ax.y48,yw);}
window.__nk=NK;

/* ---------- licol : sangles posées sur la forme réelle de la tête, anneau sous le menton pour la longe ---------- */
const LC={};
function halterGeo(){if(LC.g)return LC;const g=HA.body,P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,X=g.index,hd=new Set([48,49,51,57,73,74,79,80]),ok=new Uint8Array(P.count),T=[];
  for(let i=0;i<P.count;i++){let b=0,w=0;for(let k=0;k<4;k++){const x=W.getComponent(i,k);if(x>w){w=x;b=I.getComponent(i,k);}}ok[i]=hd.has(b)?1:0;}
  const n=X?X.count:P.count,at=i=>X?X.getX(i):i,V=i=>[P.getX(i),P.getY(i),P.getZ(i)];for(let i=0;i<n;i+=3){const a=at(i),b=at(i+1),c=at(i+2);if(ok[a]&&ok[b]&&ok[c])T.push([V(a),V(b),V(c)]);}
  const pos=[],idx=[],strip=(C,D,closed)=>{const s=pos.length/3;C.forEach((c,i)=>{for(const k of [-1,1])pos.push(c[0]+D[i][0]*k,c[1]+D[i][1]*k,c[2]+D[i][2]*k);});const m=C.length;for(let i=0;i<(closed?m:m-1);i++){const a=s+i*2,b=s+((i+1)%m)*2;idx.push(a,b,a+1,b,b+1,a+1);}};
  /* sangle fermée autour de la tête, dans le plan qui passe par p0 (dessus) et p1 (dessous) */
  const ring=(p0,p1,w)=>{const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),d=[(p1[0]-p0[0])/L,(p1[1]-p0[1])/L],nn=[-d[1],d[0]],N=40,R=new Array(N).fill(0),f=v=>(v[0]-p0[0])*nn[0]+(v[1]-p0[1])*nn[1],put=(s,z)=>{if(s<-.05||s>L+.05)return;const a=Math.atan2(z,s-L/2),r=Math.hypot(z,s-L/2),k=((Math.round(a/(2*Math.PI)*N)%N)+N)%N;R[k]=Math.max(R[k],r);};
    for(const t of T){const h=t.map(f);for(let i=0;i<3;i++){const j=(i+1)%3;if(h[i]*h[j]<0){const u=h[i]/(h[i]-h[j]),q=[0,1,2].map(k=>t[i][k]+(t[j][k]-t[i][k])*u);put((q[0]-p0[0])*d[0]+(q[1]-p0[1])*d[1],q[2]);}}}
    for(let q=0;q<N;q++)for(let i=0;i<N;i++)if(!R[i])R[i]=(R[(i+1)%N]&&R[(i+N-1)%N])?(R[(i+1)%N]+R[(i+N-1)%N])/2:R[(i+1)%N]||R[(i+N-1)%N];
    const S=R.map((r,i)=>Math.max(r,(R[(i+1)%N]+R[(i+N-1)%N])/2)+.007);
    const C=S.map((r,i)=>{const a=i/N*2*Math.PI,s=L/2+Math.cos(a)*r;return [p0[0]+d[0]*s,p0[1]+d[1]*s,Math.sin(a)*r];});strip(C,C.map(()=>[nn[0]*w,nn[1]*w,0]),true);return C;};
  const side=(x,y,s)=>{let z=0;for(const [a,b,c] of T){const D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(D)<1e-10)continue;const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/D,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/D,w=1-u-v;if(u<0||v<0||w<0)continue;z=Math.max(z,s*(u*a[2]+v*b[2]+w*c[2]));}return s*(z+.007);};
  const NB=ring(LC_P.n0,LC_P.n1,.013),CR=ring(LC_P.c0,LC_P.c1,.012),hw=[LC_P.a[0]-LC_P.b[0],LC_P.a[1]-LC_P.b[1]],hl=Math.hypot(...hw);
  for(const s of [-1,1]){const C=[];for(let i=0;i<=12;i++){const k=i/12,x=LC_P.a[0]+(LC_P.b[0]-LC_P.a[0])*k,y=LC_P.a[1]+(LC_P.b[1]-LC_P.a[1])*k;C.push([x,y,side(x,y,s)]);}strip(C,C.map(()=>[-hw[1]/hl*.012,hw[0]/hl*.012,0]));}
  const lo=C=>C.reduce((a,b)=>b[1]<a[1]?b:a),b0=lo(CR),b1=lo(NB),U=[];for(let i=0;i<=8;i++){const k=i/8;U.push([b0[0]+(b1[0]-b0[0])*k,b0[1]+(b1[1]-b0[1])*k-.012*Math.sin(Math.PI*k),0]);}strip(U,U.map(()=>[0,0,.011]));
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));G.setIndex(idx);G.computeVertexNormals();LC.g=G;LC.p=new V3(b1[0],b1[1]-.03,0);LC.tg=new THREE.TorusGeometry(.024,.005,8,18);LC.m=new THREE.MeshLambertMaterial({color:0x0c2549,side:THREE.DoubleSide});LC.mm=new THREE.MeshLambertMaterial({color:0xc9a54c});return LC;}
const LC_P={n0:[.955,1.985],n1:[.83,1.785],c0:[.635,2.24],c1:[.665,1.83],a:[.65,2.03],b:[.892,1.885]};
function halter(o){const hm=o.hm,fb=hm.root.userData.fb;if(!fb)return;const h=halterGeo(),b=fb.list[49];let sk=null;hm.root.traverse(x=>{if(!sk&&x.isSkinnedMesh)sk=x;});if(!sk)return;const g=new THREE.Group();g.matrixAutoUpdate=false;g.matrix.copy(sk.skeleton.boneInverses[49]);
  const s=new THREE.Mesh(h.g,h.m),r=new THREE.Mesh(h.tg,h.mm);s.castShadow=true;r.position.copy(h.p);g.add(s,r);b.add(g);o.lc=r;}

/* ---------- activités ---------- */
const ORD={arret:['Arrête-le','À l’arrêt'],pas:['Remets-le au pas','Au pas'],trot:['Fais-le trotter','Au trot'],galop:['Mets-le au petit galop','Au petit galop']};
function startLonge(){const s=[];let c='pas';for(let i=0;i<7;i++){const o=['arret','pas',VIF].filter(x=>x!==c&&!(c==='arret'&&x===VIF&&i<2));c=i===0?VIF:o[Math.floor(Math.random()*o.length)];s.push(c);}
  CTR.game={k:'longe',al:'pas',s,i:-1,t:0,wait:2.2,ok:0,msg:'Écoute mes indications et donne-lui la bonne allure.'};CTR.talk=null;sheet();}
function tickLonge(dt){const g=CTR.game;if(g.end)return;if(g.wait>0){g.wait-=dt;if(g.wait<=0){g.i++;if(g.i>=g.s.length){endLonge();return;}g.t=0;g.msg=ORD[g.s[g.i]][0]+' !';if(g.al===g.s[g.i]){hitLonge(g.al);return;}sheet();}return;}
  g.t+=dt;const b=$('#ctr .tm s');if(b)b.style.width=Math.max(0,100-g.t/5*100)+'%';if(g.t>5){g.al=g.s[g.i];g.msg='Trop tard, je l’ai fait moi-même. On continue.';g.wait=2.6;sheet();}}
function hitLonge(a){const g=CTR.game;if(!g||g.end)return;g.al=a;if(g.wait>0){sheet();return;}if(a===g.s[g.i]){g.ok+=g.t<2.5?1:.6;g.msg=g.t<2.5?'Parfait, il t’écoute.':'Bien. Un peu plus vite la prochaine fois.';}else{g.msg='Non, ce n’était pas ça.';g.al=g.s[g.i];}g.wait=3;sheet();}
function endLonge(){const g=CTR.game,H=prof.horse,ca=careToday(H),n=Math.round(g.ok/g.s.length*4);g.end=1;g.al='pas';if(!ca.balade){const f=H.forme;sortie(n);g.res=`Sa sortie du jour est faite : forme ${Math.round(f)} → ${Math.round(H.forme)}, et il récupère mieux.`;}else g.res='Sa sortie du jour était déjà faite : c’était pour le plaisir.';
  g.msg=n>=4?'Très belle séance, il est souple et attentif.':n>=2?'Bonne séance, il s’est bien détendu.':'Il a surtout pris l’air. On fera mieux demain.';sheet();}
function sortie(b){const H=prof.horse,ca=careToday(H);if(ca.balade)return;ca.balade=1;H.forme=Math.min(100,H.forme+6+(b||0));H.fat=Math.max(0,H.fat-8);mev('balade');saveCfg();}
const SPOT=[[-1.25,1.45],[-1.05,1.28],[-1.2,1.05],[-.85,1.5],[-.75,1.3],[-.62,1.12],[-.45,1.45],[-.4,1.22],[-.2,1.05],[-.1,1.42],[.05,1.2],[.18,1.5],[.4,1.72],[.52,1.93]];
function startPanse(){CTR.talk=null;const go=()=>{CTR.game={k:'panse',d:SPOT.map(()=>1)};CTR.snap=1;sheet();};if(CTR.zone!=='paddock')goZone('paddock');go();const m=MEN.lad;if(m){m.root.position.set(PD[0]+1.35,.05,PD[1]-.75);m.root.rotation.y=.35;}}
function spots(){const g=CTR.game,L=$('#ctr .dst'),o=CTR.hs.find(o=>o.k===prof.active);if(!L||!o)return;const q=CTR._q||(CTR._q=new V3());camera.updateMatrixWorld();g.xy=SPOT.map(([x,y],i)=>{q.set(x,y,.27);o.hm.root.localToWorld(q);q.project(camera);const X=(q.x*.5+.5)*innerWidth,Y=(.5-q.y*.5)*innerHeight,e=L.children[i];if(e){e.style.transform=`translate(${X|0}px,${Y|0}px)`;e.style.opacity=g.d[i];}return [X,Y];});}
function rub(x,y,x0,y0){const g=CTR.game;if(!g||g.end||!g.xy)return;const l=Math.hypot(x-x0,y-y0);g.xy.forEach(([a,b],i)=>{if(g.d[i]>0&&Math.hypot(a-x,b-y)<40)g.d[i]=Math.max(0,g.d[i]-l/110);});const n=g.d.filter(d=>d<=.02).length,b=$('#ctr .tm s');if(b)b.style.width=n/SPOT.length*100+'%';
  if(n===SPOT.length){g.end=1;const H=prof.horse,ca=careToday(H);if(!ca.soins){ca.soins=1;const f=freshOf(H);H.fat=Math.max(0,H.fat-12);H.forme=Math.min(100,H.forme+2);mev('soins');saveCfg();g.res=(freshOf(H)>f?`Fraîcheur ${f} → ${freshOf(H)} %, forme +2.`:'Forme +2.');}else g.res='Ses soins du jour étaient déjà faits, mais il a apprécié.';sheet();}}
function endGame(){CTR.game=null;CTR.md=null;CTR.rg=null;CTR.snap=1;setHorses();sheet();}

/* ---------- ce que disent le lad et l'entraîneur ---------- */
const nice=k=>STATN.find(x=>x[1]===k)[0].toLowerCase();
function conseil(H){const L=SESSIONS.filter(s=>H.st[s.k]<H.cap[s.k]);if(!L.length)return null;const o=H.obj&&L.find(s=>s.k===H.obj);return o||L.slice().sort((a,b)=>H.st[a.k]-H.st[b.k])[0];}
const bub=(k,t)=>`<div class="bu"><img src="dev/img/ctr_${k}.jpg?v=1" alt="" width="46" height="46"><p><b>${k==='lad'?'Ton lad':'Ton entraîneur'}</b>${t}</p></div>`;
function coachTxt(H){const fr=freshOf(H),s=conseil(H),n=esc(H.name),ar=window.__eco&&__eco.stop(H);if(ar)return `${n} ne travaille pas : ${ar[0].toLowerCase()+ar.slice(1)}.`;if(H.qualif===false)return `${n} n’est pas encore qualifié. C’est la priorité avant de penser aux courses.`;if(fr<35)return `${n} est fatigué, fraîcheur ${fr} %. À ta place, je le laisserais souffler aujourd’hui.`;
  if(!s)return `${n} a atteint tout son potentiel. Il n’a plus qu’à courir.`;return H.obj&&s.k===H.obj?`Comme tu me l’as demandé, on travaille : ${nice(s.k)}. Je propose « ${s.n} ».`:`Son point à travailler, c’est : ${nice(s.k)} (${Math.round(H.st[s.k])}). Je propose « ${s.n} ».`;}
function etat(H){const ca=careToday(H),fr=freshOf(H),w=restWeeks(H),f=Math.round(H.forme),t=[];t.push(fr>=80?'Il est frais':fr>=50?'Il a encore un peu de fatigue':'Il est fatigué');t.push(f>=75?'et en grande forme.':f>=50?'et en forme correcte.':'et manque de forme.');
  const m=[];if(!ca.repas)m.push('manger');if(!ca.soins)m.push('être pansé');if(!ca.balade)m.push('sortir');return t.join(' ')+(m.length?` Aujourd’hui il doit encore ${m.join(', ').replace(/, ([^,]*)$/,' et $1')}.`:' Il a tout eu aujourd’hui.')+(w?` Compte ${w} semaine${w>1?'s':''} de repos avant sa prochaine course.`:'');}
function delegue(id){const H=prof.horse,s=SESSIONS.find(x=>x.id===id);if(!s||!can('train'))return;if(sessionsLeft()<=0)return toastApp('Plus de séance aujourd’hui');if(prof.ecus<20)return toastApp('Pas assez de pièces');if(H.auction)return toastApp('Ce cheval est en vente aux enchères');
  prof.ecus-=20;H.ses.n++;H.trained=(H.trained||0)+1;H.trSince=(H.trSince||0)+1;const b=H.st[s.k];H.st[s.k]=Math.min(H.cap[s.k],b+1);prof.xp+=5;mev('train');saveCfg();CTR.say=`C’est fait, je l’ai fait travailler. ${nice(s.k)[0].toUpperCase()+nice(s.k).slice(1)}\u00a0: ${Math.round(b)} → ${Math.round(H.st[s.k])}. Avec toi aux commandes, il peut gagner jusqu’à +5.`;sheet();}
function tournee(){let n=0;const A=prof.active;for(const h of real()){if(h.auction)continue;const ca=careToday(h);let d=0;if(!ca.repas){ca.repas=1;h.forme=Math.min(100,h.forme+4);d=1;}if(!ca.soins){ca.soins=1;h.fat=Math.max(0,h.fat-12);mev('soins');d=1;}if(!ca.balade){ca.balade=1;h.forme=Math.min(100,h.forme+6);h.fat=Math.max(0,h.fat-8);mev('balade');d=1;}n+=d;}
  saveCfg();CTR.say=n?`C’est noté : foin, pansage et sortie pour ${n>1?`les ${n} chevaux`:'le cheval'} qui n’avai${n>1?'en':''}t pas tout eu.`:'Tout le monde a déjà eu ses soins aujourd’hui.';sheet();}
function talkHtml(k){const H=prof.horse,ca=careToday(H),n=esc(H.name),q=CTR.q||'',say=CTR.say,sl=sessionsLeft();let t,b;
  if(k==='lad'){if(q==='repas'){t=say||`Qu’est-ce que je donne à ${n} ?`;b=btn('data-ctr="feed:1"','Du foin','gratuit, forme +4','go')+btn('data-ctr="feed:2"','Des granulés','60 pièces, forme +9')+btn('data-ctr="feed:3"','Un complément','3 Fers d’or, forme +14','w2');}
    else if(q==='soin'){t=say||'Tu veux le panser toi-même, ou je m’en occupe ?';b=btn('data-ctr="panse"','Je le panse','fraîcheur +12, forme +2','go')+btn('data-ctr="soin:douche"','Occupe-t’en','gratuit, fraîcheur +12')+btn('data-ctr="soin:massage"','Fais-lui un massage','120 pièces, fraîcheur +25','w2');}
    else{t=say||`${etat(H)} Qu’est-ce que je fais ?`;b=btn('data-ctr="ask:repas"','Nourris-le',ca.repas?'fait aujourd’hui':'forme +',ca.repas?'':'go',ca.repas)+btn('data-ctr="ask:soin"','Panse-le',ca.soins?'fait aujourd’hui':'fraîcheur +',ca.soins?'':'go',ca.soins)+btn('data-ctr="zone:paddock"','Sors-le au paddock')+btn('data-ctr="zone:rond"','Prépare la longe')+(real().length>1?btn('data-ctr="tournee"','Occupe-toi de tous les chevaux','foin, pansage et sortie, gratuit','w2'):'');}}
  else{const s=conseil(H),ok=can('train')&&sl>0;
    if(q==='but'){t=`Sur quoi veux-tu qu’on insiste avec ${n} ?`;b=SESSIONS.map(x=>btn(`data-ctr="but:${x.k}"`,STATN.find(y=>y[1]===x.k)[0],`${Math.round(H.st[x.k])}${H.st[x.k]>=H.cap[x.k]?', potentiel atteint':''}`,H.obj===x.k?'go':'',H.st[x.k]>=H.cap[x.k])).join('')+btn('data-ctr="but:"','Je te laisse choisir','',!H.obj?'go':'');}
    else{if(q==='pret'){const w=restWeeks(H);t=H.qualif===false?'Pas encore : il doit d’abord réussir sa qualification.':w?`Pas tout de suite. Il lui faut encore ${w} semaine${w>1?'s':''} de repos.`:H.forme<50?'Il peut courir, mais sa forme est basse. Nourris-le et sors-le avant de l’engager.':'Oui, il est prêt. Tu peux l’engager.';}
      else if(q==='avis'){const S=STATN.map(([a,c])=>[a.toLowerCase(),H.st[c]||0]).sort((a,c)=>c[1]-a[1]);t=`Ses points forts : ${S[0][0]} (${Math.round(S[0][1])}) et ${S[1][0]} (${Math.round(S[1][1])}). Son point faible : ${S[S.length-1][0]} (${Math.round(S[S.length-1][1])}).`;}
      else t=say||coachTxt(H);
      b=(H.qualif===false?btn('data-qualif="1"','Tenter la qualification','gratuit','go w2'):s?btn(`data-sess="${s.id}"`,'Je l’entraîne',`${s.n}, 20 pièces`,'go',!ok)+btn(`data-ctr="deleg:${s.id}"`,'Entraîne-le pour moi','+1, 20 pièces','',!ok):'')+btn('data-ctr="ask:but"','Changer d’objectif',H.obj?`actuel : ${nice(H.obj)}`:'')+btn('data-ctr="ask:avis"','Que vaut-il ?')+btn('data-ctr="ask:pret"','Est-il prêt à courir ?')+btn('data-ctr="page:agenda"','Voir les courses');}}
  return bub(k,t)+`<div class="ac">${b}</div>`;}
function gameHtml(){const g=CTR.game,n=esc(prof.horse.name);if(g.k==='marche'||g.k==='camion')return CTR.cour.game(g);
  if(g.k==='longe'){if(g.end)return bub('lad',g.msg)+`<p>${g.res}</p><div class="ac">${btn('data-ctr="fin"','Terminer','','go')}${btn('data-ctr="longe"','Recommencer','pour le plaisir')}</div>`;
    return bub('lad',`<span class="big">${g.msg}</span>`)+`<div class="tm"><s style="width:${g.wait>0?100:Math.max(0,100-g.t/5*100)}%"></s></div><div class="ac a3">${['arret','pas',VIF].map(a=>btn(`data-ctr="al:${a}"`,ORD[a][1],'',g.al===a?'go':'')).join('')}</div><p class="c">Indication ${Math.min(g.s.length,Math.max(1,g.i+1))} sur ${g.s.length}</p>`;}
  if(g.end)return bub('lad',`Il brille ! ${g.res}`)+`<div class="ac">${btn('data-ctr="fin"','Terminer','','go w2')}</div>`;
  return bub('lad',`Frotte ${n} avec ton doigt pour enlever toute la poussière.`)+`<div class="tm"><s style="width:0"></s></div>`;}
/* consignes et activités lancées depuis les boutons ; renvoie true si c'est fait ici */
function vie(k,v){const H=prof.horse;CTR.say='';if(CTR.cour&&CTR.cour.act(k,v))return true;
  if(k==='parler'){if(v==='lad'&&!['ecurie','rond','paddock','marcheur','camion'].includes(CTR.zone))goZone('ecurie');if(v==='coach'&&CTR.zone!=='piste')goZone('piste');CTR.talk=v;CTR.q='';CTR.yaw=0;CTR.snap=1;sheet();}
  else if(k==='ask'){CTR.q=v;sheet();}
  else if(k==='feed'){const ca=careToday(H);careerModalClick({feed:v});CTR.q=ca.repas?'':'repas';CTR.say=ca.repas?`${esc(H.name)} a déjà le nez dans la mangeoire. Autre chose ?`:'';sheet();}
  else if(k==='soin'){const ca=careToday(H);careerModalClick({soin:v});CTR.q=ca.soins?'':'soin';CTR.say=ca.soins?'Je m’en occupe tout de suite. Autre chose ?':'';sheet();}
  else if(k==='but'){H.obj=v||null;saveCfg();CTR.q='';CTR.say=v?`Entendu, on insiste là-dessus : ${nice(v)}. ${conseil(H)?`On commence par « ${conseil(H).n} » ?`:''}`:'Très bien, je choisirai selon ses besoins.';sheet();}
  else if(k==='deleg')delegue(v);else if(k==='tournee')tournee();
  else if(k==='panse')startPanse();else if(k==='longe')startLonge();else if(k==='al')hitLonge(v);else if(k==='fin')endGame();
  else if(k==='appel'){const n=esc(H.name);CTR.md={k:'appel',t:0,fin:()=>{const ca=careToday(H);let t=`${n} est venu tout de suite.`;if(!ca.carotte){ca.carotte=1;H.forme=Math.min(100,H.forme+2);saveCfg();t+=' Je lui donne sa carotte du jour : forme +2.';}else t+=' Il a déjà eu sa carotte aujourd’hui.';CTR.pm=t;sheet();}};CTR.pm=`Appelle-le… Il arrive !`;sheet();}
  else if(k==='fou'){const ca=careToday(H),d=!ca.balade;CTR.md={k:'fou',t:0,fin:()=>{CTR.pm=d?'Il s’est bien dépensé : forme +6, et il récupère mieux.':'Il s’est encore bien amusé.';sheet();}};if(d)sortie(0);CTR.pm='Regarde-le '+(HMG?'galoper':'trotter')+', il en avait envie !';sheet();}
  else return false;return true;}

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
#ctr .bk{width:auto;padding:0 15px 0 10px;height:42px;border-radius:21px;gap:4px;font-weight:900;font-size:14px}
#ctr .bu{display:flex;gap:11px;align-items:flex-start;margin-bottom:11px}#ctr .bu img{flex:none;width:50px;height:50px;border-radius:50%;object-fit:cover;background:#6d8496}#ctr .bu p{margin:0;flex:1;background:#fffaf0;color:#1d2c3d;border-radius:4px 14px 14px 14px;padding:9px 12px;font-size:14px;font-weight:700}#ctr .bu p b{display:block;font-size:12px;font-weight:900;color:#8a5a12;margin-bottom:1px}#ctr .bu .big{font-size:18px;font-weight:900;line-height:1.25}
#ctr .tm{height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;margin:0 0 11px}#ctr .tm s{display:block;height:100%;background:#E0AE4A;border-radius:4px}#ctr .a3{grid-template-columns:1fr 1fr 1fr}#ctr p.c{text-align:center;margin:8px 0 0;font-size:13px}
#ctr .dst{position:absolute;inset:0;pointer-events:none;overflow:hidden}#ctr .dst i{position:absolute;left:-23px;top:-23px;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle,rgba(214,192,150,.95),rgba(190,165,120,.55) 45%,rgba(190,165,120,0) 72%)}
#ctr h3{margin:14px 0 0;font:400 16px 'Lilita One',system-ui}
#ctrBk{position:fixed;left:12px;bottom:calc(env(safe-area-inset-bottom) + 74px);z-index:30;display:none;align-items:center;gap:6px;height:46px;padding:0 18px 0 12px;border:0;border-radius:23px;background:#E0AE4A;color:#1c1405;font:900 15px Nunito,system-ui;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer}
#ctr .ld{position:absolute;inset:0;background:#0F1E3D;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:400 21px 'Lilita One',system-ui}#ctr .ld small{font:700 14px Nunito,system-ui;color:#b9cadb}
@media(orientation:landscape){#ctr .sh{left:auto;top:0;width:min(400px,46vw);border-radius:0;padding-top:calc(env(safe-area-inset-top) + 62px)}#ctr .bd{max-height:none;height:calc(100% - 50px)}#ctr .ct{right:min(400px,46vw)}#ctr .lb{right:min(400px,46vw)}}
@media(prefers-reduced-motion:no-preference){#ctr .sh{transition:transform .25s ease-out}}`;document.head.appendChild(st);}
function ui(){let u=$('#ctr');if(u)return u;u=document.createElement('div');u.id='ctr';document.body.insertBefore(u,$('#modal'));
  u.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.ctr;if(!a){if(b.dataset.sact!=null){setActive(+b.dataset.sact);CTR.say=CTR.pm='';CTR.md=null;if(CTR.zone==='piste'){rebuildPreview();}else if(CTR.zone!=='ecurie')setHorses();else setMen();CTR.pan=0;sheet();return;}appClick(e);return;}
    const [k,v]=a.split(':');if(vie(k,v))return;if(k==='zone')goZone(v);else if(k==='piste')goZone('piste',v);else if(k==='go')goZone(v);else if(k==='page'){CTR.from={tab:v,zone:CTR.zone,talk:CTR.talk};CTR.pass=1;close(1);appTab=v;show('setup');renderApp();}else if(k==='retour'){if(CTR.game)endGame();else if(CTR.talk){if(CTR.q){CTR.q='';CTR.say='';}else{CTR.talk=null;CTR.say='';CTR.snap=1;}sheet();}else if(CTR.zone!=='vue'){const p=(NAV.pop()||'vue:'+CTR.trk).split(':');goZone(p[0],p[1],1);CTR.t=9;}else{NAV.length=0;close(1);appTab='accueil';show('setup');renderApp();}}});
  let D=null;u.addEventListener('pointerdown',e=>{if(e.target.closest('.sh,.ct,button'))return;D={x:e.clientX,y:e.clientY};try{u.setPointerCapture(e.pointerId);}catch(_){}});
  u.addEventListener('pointermove',e=>{if(!D)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;if(CTR.game&&CTR.game.k==='panse'){rub(e.clientX,e.clientY,D.x,D.y);D.x=e.clientX;D.y=e.clientY;return;}D.x=e.clientX;D.y=e.clientY;if(CTR.zone==='ecurie'){CTR.pan=Math.max(-24,Math.min(24,CTR.pan+dy*.02));const m=BX(Math.max(0,prof.active)).z;CTR.pan=Math.max(178.2-m,Math.min(198-m,CTR.pan));CTR.yaw=Math.max(-1,Math.min(1,CTR.yaw-dx*.005));}
    else{const lim=CTR.zone==='vue'?.9:CTR.zone==='sellerie'?1.2:9;CTR.yaw=Math.max(-lim,Math.min(lim,CTR.yaw-dx*.006));CTR.pit=Math.max(-.35,Math.min(.9,CTR.pit+dy*.004));}});
  const up=()=>{D=null;};u.addEventListener('pointerup',up);u.addEventListener('pointercancel',up);return u;}
const btn=(a,t,s,c,d)=>`<button class="bt ${c||''}" ${a}${d?' disabled':''}>${t}${s?`<small>${s}</small>`:''}</button>`;
function sheet(){const u=ui(),H=prof.horse,S=real(),z=CTR.zone,has=H&&!H.ph&&S.length,sl=has?sessionsLeft():0,ca=has?careToday(H):{},bd0=u.querySelector('.bd'),keep=bd0&&u.dataset.z===z+CTR.trk+CTR.talk+CTR.q?bd0.scrollTop:0;u.dataset.z=z+CTR.trk+CTR.talk+CTR.q;
  const chips=S.length>1&&z!=='sellerie'?`<div class="hs">${S.map(h=>{const k=prof.stable.indexOf(h);return `<button class="${k===prof.active?'on':''}" data-sact="${k}"><i style="background:${(ROBES[h.robe]||ROBES[0]).c}"></i>${esc(h.name)}</button>`;}).join('')}</div>`:'';
  const hd=(a,b)=>`<div class="hd"><b>${a}</b><span>${b||''}</span></div>`,fr=has?freshOf(H):0,seT=`${Math.max(0,sl)} séance${sl>1?'s':''} aujourd’hui`;let h='';
  if(has&&CTR.game)h=gameHtml();else if(has&&CTR.talk)h=chips+talkHtml(CTR.talk);else if(!has)h=hd('Ton centre d’entraînement')+`<p>Les boxes sont prêts. Il ne manque que ton premier cheval.</p><div class="ac">${btn('data-create="1"','Créer mon poulain','','go')}${btn('data-ctr="page:marche"','Acheter un cheval')}</div>`;
  else if(z==='vue')h=chips+hd(esc(H.name),`fraîcheur ${fr} %`)+`<div class="ac">${btn('data-ctr="piste:g"','L’entraîner',seT,'go')}${btn('data-ctr="zone:ecurie"','Voir son box',`${S.length} cheva${S.length>1?'ux':'l'} à l’écurie`)}${btn('data-ctr="parler:lad"','Parler au lad','nourrir, panser, sortir')}${btn('data-ctr="parler:coach"','Parler à l’entraîneur','objectif, avis, séances')}${btn('data-ctr="page:saison"','Mes résultats')}${btn('data-ctr="page:marche"','Acheter, vendre')}${btn('data-ctr="page:frais"','Frais et santé','pension, maréchal, vétérinaire','w2')}</div>`;
  else if(z==='ecurie')h=chips+hd(esc(H.name),`${H.sex==='F'?'Jument':H.sex==='M'?'Mâle':'Hongre'} · ${ageTxt(H.ageM)}`)+`<div class="br">${[['Vitesse','vit'],['Endurance','end'],['Accélération','acc'],['Régularité','equ']].map(([n,k])=>`<div>${n}<em>${Math.round(H.st[k]||0)}</em><u><s style="width:${H.st[k]||0}%"></s></u></div>`).join('')}<div>Fraîcheur<em>${fr} %</em><u><s style="width:${fr}%;background:#E0AE4A"></s></u></div><div>Forme<em>${Math.round(H.forme)}</em><u><s style="width:${H.forme}%;background:#E0AE4A"></s></u></div></div>
    <div class="ac">${btn('data-ctr="piste:g"','L’entraîner',seT,'go')}${btn('data-ctr="parler:lad"','Parler au lad','nourrir, soigner, sortir')}${btn('data-ctr="panse"','Le panser',ca.soins?'fait aujourd’hui':'fraîcheur +')}${btn('data-ctr="page:carriere"','Sa fiche complète')}</div>`;
  else if(z==='piste'){const ok=can('train');const cs=conseil(H),cg=ok&&sl>0&&cs&&H.qualif!==false&&fr>=35;h=chips+bub('coach',coachTxt(H))+`<div class="ac" style="margin-bottom:12px">${cg?btn(`data-sess="${cs.id}"`,'Faire cette séance',`${cs.n}, 20 pièces`,'go'):''}${btn('data-ctr="parler:coach"','Lui donner une consigne','',cg?'':'go w2')}</div><h3 style="margin-bottom:8px">Toutes les séances</h3>`+`<div class="tk">${[['g','Grande piste, sable'],['f','Piste fibrée']].map(([k,n])=>`<button class="${CTR.trk===k?'on':''}" data-ctr="piste:${k}">${n}</button>`).join('')}</div>`+
      (HMG?'':`<div class="tk">${[['attele','Attelé'],['monte','Monté']].map(([k,n])=>`<button class="${(cfg.disc==='monte')===(k==='monte')?'on':''}" data-disc="${k}">${n}</button>`).join('')}</div>`)+
      (ok?'':`<p>L’entraînement chronométré se débloque à l’étape ${FEAT.train[0]} du parcours.</p>`)+
      (H.qualif===false&&CTR.trk==='g'?`<div class="se"><b>Qualification</b><small>2 000 m contre le chrono, essais illimités et gratuits.</small><span class="ob">à faire en ${fmt(qualifTime())}</span>${btn('data-qualif="1"','Tenter','gratuit','go')}</div>`:'')+
      (ok&&sl<=0&&!(window.__eco&&__eco.stop(H))?`<p>${esc(H.name)} a fait ses séances du jour. Il pourra retravailler demain.</p><div class="ac" style="margin-bottom:8px">${btn('data-adses="1"','+1 séance','avec une pub')}${btn('data-extra="1"','+1 séance','15 Fers d’or')}</div>`:'')+
      SESSIONS.filter(s=>SURFT[s.id]===CTR.trk).map(s=>{const t=targets(s),full=H.st[s.k]>=H.cap[s.k],rec=prof.rec&&prof.rec[s.id];return `<div class="se"><b>${s.n}</b><small>${full?'Son potentiel est atteint sur cette qualité.':`Travaille : ${STATN.find(x=>x[1]===s.k)[0].toLowerCase()} (${Math.round(H.st[s.k])}). ${s.d}`}</small><span class="ob">+1 en ${fmt(t.min)} · +3 en ${fmt(t.moy)} · +5 en ${fmt(t.crack)}${rec?` · record ${fmt(rec)}`:''}</span>${btn(`data-sess="${s.id}"`,'S’entraîner','20 pièces','go',!ok||sl<=0)}</div>`;}).join('');}
  else if(z==='rond')h=chips+bub('lad',CTR.pm||(ca.balade?`${esc(H.name)} a fait sa sortie du jour, mais on peut encore travailler pour le plaisir.`:`On le fait travailler à la longe ? Je te donne les indications, tu lui demandes la bonne allure.`))+`<div class="ac">${btn('data-ctr="longe"','Travailler à la longe',ca.balade?'pour le plaisir':'forme +6 à +10, fraîcheur +8','go w2')}${btn('data-ctr="parler:lad"','Parler au lad')}${btn('data-ctr="zone:paddock"','Le mettre au paddock')}</div>`;
  else if(z==='paddock'){const w=restWeeks(H);h=chips+bub('lad',CTR.pm||(w?`Il lui faut encore environ ${w} semaine${w>1?'s':''} de repos. Ici, il est bien.`:`${esc(H.name)} est reposé. On s’en occupe un peu ?`))+`<div class="ac">${btn('data-ctr="fou"','Le laisser se dépenser',ca.balade?'pour le plaisir':'forme +6, fraîcheur +8',ca.balade?'':'go')}${btn('data-ctr="panse"','Le panser',ca.soins?'fait aujourd’hui':'fraîcheur +12, forme +2',ca.soins?'':'go')}${btn('data-ctr="appel"','L’appeler',ca.carotte?'il viendra te voir':'une carotte, forme +2')}${btn('data-ctr="parler:lad"','Parler au lad')}</div>`;}
  else if(z==='marcheur'||z==='camion')h=chips+CTR.cour.html(z,H,ca);
  else h=hd('Sellerie')+`<p>${HMG?'La casaque de ton jockey et l’équipement de tête du cheval.':'La casaque, le sulky, la ferrure et les compétences.'}</p><div class="ac">${btn('data-ctr="page:boutique"','Casaque'+(HMG?'':' et sulky'),'','go')}${btn(`data-ctr="page:${HMG?'carriere':'ecurie'}"`,HMG?'Équipement de tête':'Ferrure, compétences')}</div>`;
  u.innerHTML=`<div class="lb">${LBL.map(l=>`<button data-ctr="${l[0].includes(':')?l[0]:'zone:'+l[0]}">${l[1]}</button>`).join('')}</div><div class="ct"><button class="bk" data-ctr="retour" aria-label="Retour">${mgi('back',18)}Retour</button><div><small>${esc((prof.ident&&prof.ident.ec)||'Mon écurie')}</small><b>${CTR.game?CTR.cour.titre(CTR.game)||(CTR.game.k==='longe'?'Travail à la longe':'Pansage'):z==='vue'?'Centre d’entraînement':z==='piste'?['Grande piste','Piste fibrée'][+(CTR.trk==='f')]:ZN.find(x=>x[0]===z)[1]}</b></div><span class="co" aria-label="${mgN(prof.ecus)} pièces">🪙 ${mgN(prof.ecus)}</span></div>
   ${CTR.game&&CTR.game.k==='panse'&&!CTR.game.end?`<div class="dst">${SPOT.map(()=>'<i></i>').join('')}</div>`:''}<div class="sh"><div class="nv"${CTR.game?' style="display:none"':''}>${ZN.map(([k,n])=>`<button class="${k===z?'on':''}" data-ctr="zone:${k}">${n}</button>`).join('')}</div><div class="bd">${h}</div></div>`;
  CTR.lb=u.querySelector('.lb');labels();const on=u.querySelector('.nv .on');if(on)on.scrollIntoView({block:'nearest',inline:'center'});const bd=u.querySelector('.bd');bd.scrollTop=keep;CTR.sh=por()?u.querySelector('.sh').offsetHeight/innerHeight:0;}

function open(zone){if(CTR.on||CTR.opening)return;const u=ui();u.classList.add('on');$('#app').classList.add('hidden');
  const go=()=>{CTR.opening=0;if((appTab!=='ecurie5'&&appTab!=='ecurie')||mode!=='setup'){u.classList.remove('on');return;}
    try{CTR.on=true;CTR.t=zone==='vue'&&!CTR.seen?0:9;CTR.seen=1;buildVenue(TRK[CTR.trk]);while(poleGroup.children.length)poleGroup.remove(poleGroup.children[0]);CTR.zone=zone||'vue';CTR.game=CTR.md=null;CTR.talk=CTR.wt||null;CTR.wt=null;CTR.q=CTR.say=CTR.pm='';CTR.yaw=CTR.pit=CTR.pan=0;CTR.snap=1;document.body.classList.add('ctr');setHorses();sheet();loadMen();}catch(e){fail(e);}};
  const fail=e=>{console.warn('centre',e);CTR.opening=0;CTR.on=false;u.classList.remove('on');document.body.classList.remove('ctr');CTR.pass=1;$('#app').classList.remove('hidden');renderApp();};/* sans le modèle, l'ancienne page prend le relais */
  if(CTR.m&&HP.hipStrip){go();return;}CTR.opening=1;u.innerHTML='<div class="ld">Ouverture du centre…<small>On prépare les boxes et les pistes</small></div>';load().then(go,fail);}
function close(back){if(!CTR.on)return;CTR.on=false;CTR.game=null;if(CTR.cour)CTR.cour.stop();camera.clearViewOffset();clearHorses();hideMen();if(CTR.lg)CTR.lg.visible=false;document.body.classList.remove('ctr');const u=$('#ctr');if(u){u.classList.remove('on');u.innerHTML='';}CTR.lb=null;if(preview)preview.root.visible=true;if(back)rebuildPreview();}
/* sur les pages ouvertes depuis le centre, un bouton ramène à l'endroit exact qu'on a quitté */
const bkB=document.createElement('button');bkB.id='ctrBk';bkB.innerHTML=mgi('back',18)+'Retour à l’écurie';document.body.appendChild(bkB);
bkB.onclick=()=>{const f=CTR.from;CTR.from=null;bkB.style.display='none';CTR.pass=0;CTR.wt=f.talk;appTab='ecurie5';if(f.zone==='vue'){renderApp();return;}CTR.n=real().length;open(f.zone);};
{const s0=show;show=function(x,...a){const r=s0(x,...a);if(x!=='setup')bkB.style.display='none';return r;};}
{const r0=renderApp;renderApp=function(){const t=appTab;if(CTR.from&&t!==CTR.from.tab)CTR.from=null;bkB.style.display=CTR.from&&mode==='setup'?'flex':'none';if(t!=='ecurie5'&&t!=='ecurie')CTR.pass=0;
  if(mode==='setup'&&window.TM_DEV&&!CTR.pass&&(t==='ecurie5'||t==='ecurie')&&can('ecurie')){if(CTR.on){sheet();if(CTR.zone!=='piste'&&CTR.n!==real().length)setHorses();CTR.n=real().length;return;}CTR.n=real().length;open(t==='ecurie'?'piste':'vue');return;}
  if(CTR.on){close(1);show('setup');}return r0();};}
/* la courte vidéo de l'ancien haras est remplacée par l'arrivée au centre */
startHarasCine=function(){};
CTR.k={WK,PAS,bub,btn,rotB,BX};CTR.fermer=close;/* pour dev/cour.js */
}
