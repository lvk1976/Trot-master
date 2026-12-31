
/* ================= v145 : la tête du cheval suit la rêne tirée (trot et galop) =================
   Le joueur tire une rêne : l'encolure part tout de suite de ce côté, même s'il n'a pas la place de se décaler, et revient droite ensuite.
   Les autres chevaux tournent la tête du côté où ils se déplacent. Sans rêne : droite, à peine incurvée vers la corde dans les virages.
   Galop : l'animation du modèle porte la tête environ 8 degrés à gauche en permanence, on la redresse. */
{const TE={trot:.72,gal:.66,vir:.09,mort:.05,plein:.55,vite:8,lent:3.2};
const cote=h=>{ /* -1 = à gauche, 1 = à droite, vu du driver ou du jockey */
  const d=typeof DIR==='number'?DIR:1;if(h.vw&&h.vjPull)return -d*.7*h.vjPull;
  let r=0;if(h.player&&!h.finished){if(G.gal)r=(GAL.rR||0)-(GAL.rL||0);else{const E=G.ess;r=mode==='run'&&E?Math.max(0,E.rR||0)-Math.max(0,E.rL||0):input.R-input.L;}}
  const a=Math.abs(r);if(a>TE.mort)return Math.sign(r)*Math.pow(Math.min(1,(a-TE.mort)/TE.plein),.7);
  if(h.vw)return 0;const l=(h.latV||0)*.4;return Math.abs(l)<.04?0:Math.max(-.55,Math.min(.55,l))*d;};
const vise=(h,dt,A)=>{const r=cote(h),t=h.teR||0;h.teR=t+(r-t)*Math.min(1,dt*(Math.abs(r)>Math.abs(t)||r*t<0?TE.vite:TE.lent));
  let c=0;if((h.speed||0)>3&&!h.vw&&h.d!=null){const s=radAtD(h.d);if(s>0&&s<1e6)c=DIR*Math.min(TE.vir,9/s);}
  return c*(1-Math.min(1,Math.abs(h.teR)*1.6))-A*h.teR;}; /* positif = vers la gauche */
/* v146, trot monté : la bride et les œillères tournaient un peu plus à chaque image autour de la tête (rotation de l'ancien cheval, jamais remise à zéro sans rênes d'attelage) */
if(!HMG){const a0=animHorse;animHorse=function(hm,h,dt){const r=a0(hm,h,dt);if(hm&&!hm.dyn&&!hm.glb&&hm.root&&hm.root.userData.fb)for(const k of ['head','neck','tail'])if(hm[k])hm[k].rotation.set(0,0,0);return r;};}
/* trot, courses et entraînements */
if(!HMG){const a0=animHorse;animHorse=function(hm,h,dt){const fb=hm&&hm.root&&hm.root.userData.fb;if(!h||!G||!G.horses||h.d==null||!fb||hm.glb||window.__hlY!=null||mode==='setup')return a0(hm,h,dt);
  const y=vise(h,dt||0,TE.trot)+.05; /* l'animation porte la tête 3 degrés à droite */if(fb.st)fb.st.yaw=y;window.__hlY=y;try{return a0(hm,h,dt);}finally{window.__hlY=null;}};}
/* galop : rotation des vertèbres après l'animation, avant la pose du jockey et des rênes */
else{const N=['neck_01','neck2','head'],W=[.4,.35,.25],a=new THREE.Vector3(),b=new THREE.Vector3(),f=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),q=new THREE.Quaternion();let er=0,DT=0;
  const tourne=(hm,Q,h)=>{const B=Q.teB||(Q.teB=N.map(n=>Q.cl.getObjectByName(n)));if(B.some(x=>!x))return;const R=hm.root;
    const y=vise(h,DT,TE.gal);if(!h.player&&R.position.distanceToSquared(camera.position)>3600)return;
    R.updateMatrixWorld(true);f.set(1,0,0).transformDirection(R.matrixWorld);B[0].getWorldPosition(a);B[2].getWorldPosition(b).sub(a);
    const m=Math.atan2(f.z*b.x-f.x*b.z,f.x*b.x+f.z*b.z);h.teM=h.teM==null?m:h.teM+(m-h.teM)*Math.min(1,DT*2); /* port moyen de l'animation */
    const k=y*(h.jT!=null?.5:1),M=[-h.teM,0,h.teM]; /* le pli de l'animation est à la base de l'encolure, la tête regarde déjà devant */Q.teS=B.map(x=>[x,x.quaternion.clone()]);B.forEach((x,i)=>galRotW(x,q.setFromAxisAngle(Y,k*W[i]+M[i])));};
  const t0=galH4Tick;galH4Tick=function(hm,h,dt,v){const Q=hm.glb;if(Q.teS){for(const [x,p] of Q.teS)x.quaternion.copy(p);Q.teS=null;}DT=dt||0;return t0(hm,h,dt,v);};
  const j0=galJkPose;galJkPose=function(hm,Q,h){if(h&&G&&G.gal&&h.d!=null&&mode!=='setup')try{tourne(hm,Q,h);}catch(e){if(!er){er=1;console.warn('tête',e);}}return j0(hm,Q,h);};}
}
