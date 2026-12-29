/* ================= v124 : fluidité du trot =================
   1. chevaux, drivers et sulkys allégés selon la distance (mêmes modèles, moins de triangles) ; ombres dessinées avec la version légère
   2. rien n'est dessiné hors de la vue (corps, driver, sulky, ombres hors de la zone éclairée)
   3. rênes et animation des chevaux lointains ou hors vue calculées moins souvent
   4. panneaux de course sans flou d'arrière-plan (très coûteux sur iPhone), infos rafraîchies une image sur deux
   localStorage flOff=1 : tout désactiver */
if(!HMG&&localStorage.getItem('flOff')!=='1'){
const FL={near:13,mid:34,k:0,q:new Set(),R:[.36,.13],E:[.012,.04]},_flV=new THREE.Vector3(),_flF=new THREE.Frustum(),_flM=new THREE.Matrix4(),_flS=new THREE.Sphere();window.__FL=FL;
{const st=document.createElement('style');st.textContent='body #hud2 .h2p,body #ehud .eh-p,body #ehud .eh-btn,body #ehud .eh-look,body #ehud .eh-back,body .pill,body .ring,body .gtrk,body .gico,body .glab{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}body #hud2 .h2p,body #ehud .eh-p,body.hv3 #ehud #eTimeP{background:rgba(10,18,32,.7)!important}';document.head.appendChild(st);}
/* sommets identiques réunis, puis listes de triangles réduites qui se servent des mêmes sommets */
function flMake(g){const M=window.MeshoptSimplifier,U=g.userData;if(U.fl||!M)return;U.fl=0;const P=g.attributes.position,n=P.count,N=g.attributes.normal,T=g.attributes.uv||g.attributes.color,A=new Map(),W=new Uint32Array(n),pos=new Float32Array(n*3),nor=new Float32Array(n*3);
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;if(N){nor[i*3]=N.getX(i);nor[i*3+1]=N.getY(i);nor[i*3+2]=N.getZ(i);}
    const k=x.toFixed(5)+','+y.toFixed(5)+','+z.toFixed(5)+(T?','+T.getX(i).toFixed(4)+','+T.getY(i).toFixed(4)+(T.itemSize>2?','+T.getZ(i).toFixed(3):''):'')+(N?','+Math.round(nor[i*3]*4)+','+Math.round(nor[i*3+1]*4)+','+Math.round(nor[i*3+2]*4):'');const o=A.get(k);if(o===undefined){A.set(k,i);W[i]=i;}else W[i]=o;}
  const I=g.index,c=I?I.count:n,ix=new Uint32Array(c);for(let i=0;i<c;i++)ix[i]=W[I?I.getX(i):i];
  U.fl=FL.R.map((r,j)=>{const w=M.simplifyWithAttributes(ix,pos,3,nor,3,[.4,.4,.4],null,Math.floor(c*r/3)*3,FL.E[j],j?['Permissive']:[]),d=w[0],b=new THREE.BufferGeometry();for(const a in g.attributes)b.setAttribute(a,g.attributes[a]);b.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(d):new Uint16Array(d),1));if(!g.boundingSphere&&!g.attributes.skinIndex)g.computeBoundingSphere();b.boundingSphere=g.boundingSphere;b.userData={keep:1,flO:g};return b;});}
/* une seule réduction par passage, pour ne jamais bloquer l'écran */
function flPump(){const g=FL.q.values().next().value;if(!g)return;FL.q.delete(g);try{flMake(g);}catch(e){g.userData.fl=0;console.warn('allégement',e);}if(FL.q.size)setTimeout(flPump,30);}
function flScan(hm){const L=[];hm.root.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const g=o.geometry,c=(g.index?g.index.count:g.attributes.position.count)/3;const e={o,g,cs:o.castShadow,big:c>900&&!Array.isArray(o.material)&&!g.groups.length&&!o.isInstancedMesh};L.push(e);
    if(e.big){if(g.userData.fl===undefined){if(!FL.q.size)setTimeout(flPump,30);FL.q.add(g);}
      o.onBeforeShadow=function(r,ob,ca,sc,ge){const f=g.userData.fl;if(f&&ge.index!==f[1].index){ge.userData.flI=ge.index;ge.index=f[1].index;ob.userData.flS=1;}};
      o.onAfterShadow=function(r,ob,ca,sc,ge){if(ob.userData.flS){ob.userData.flS=0;ge.index=ge.userData.flI;}};}});hm._fl=L;}
{let on=0;const load=()=>{if(on)return;on=1;const s=document.createElement('script');s.src='dev/simplify.js?v=124';s.onload=()=>{const M=window.MeshoptSimplifier;if(M&&M.ready)M.ready.then(()=>{if(FL.q.size)flPump();});};document.head.appendChild(s);};
 const n0=newRace;newRace=function(F){const r=n0(F);try{load();for(const h of G.horses)flScan(h.mesh);}catch(e){console.warn('allégement',e);}return r;};
 const p0=flPump;flPump=function(){const M=window.MeshoptSimplifier;if(!M||!M.simplifyWithAttributes)return;p0();};}
/* avant chaque image : niveau de détail et visibilité */
function flSet(cam,far){if(!G||!G.horses)return;cam.updateMatrixWorld();_flF.setFromProjectionMatrix(_flM.multiplyMatrices(cam.projectionMatrix,_flM.copy(cam.matrixWorld).invert()));const s=sun.target.position;
  for(const h of G.horses){const hm=h.mesh,L=hm&&hm._fl;if(!L)continue;const fr=hm.root.parent===scene,r=hm.root.position,d=cam.position.distanceTo(r)*(cam.fov?Math.tan(cam.fov*Math.PI/360)/.5:1);_flS.center.set(r.x,r.y+1.2,r.z);_flS.radius=6.5;const see=!fr||_flF.intersectsSphere(_flS),sh=!fr||Math.hypot(r.x-s.x,r.z-s.z)<44,lv=!fr?0:far?2:d<FL.near?0:d<FL.mid?1:2;hm._flSee=see;hm._flD=d;
    for(const e of L){const o=e.o;if(e.m===undefined)e.m=o.layers.mask;o.layers.mask=see?e.m:0;if(e.cs)o.castShadow=sh;if(e.big){const f=e.g.userData.fl,w=f&&lv?f[lv-1]:e.g;if(o.geometry!==w)o.geometry=w;}}}}
{const r0=renderer.render;renderer.render=function(sc,cam){if(sc!==scene||!G)return r0.call(this,sc,cam);
   if(cam===camera){flSet(cam,false);return r0.call(this,sc,cam);}
   if(cam===tvCam){flSet(cam,true);const a=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;try{return r0.call(this,sc,cam);}finally{renderer.shadowMap.autoUpdate=a;}}
   return r0.call(this,sc,cam);};}
/* calculs espacés pour ce qu'on ne voit pas ou mal */
{const a0=animHorse;animHorse=function(hm,h,dt){if(mode!=='run'||!hm._fl||h===G.player||hm._flSee!==false)return a0(hm,h,hm._flT?(dt+=hm._flT,hm._flT=0,dt):dt);
   hm._flT=(hm._flT||0)+dt;if(hm._flT<.13)return;const t=hm._flT;hm._flT=0;return a0(hm,h,t);};
 const d0=dynHarnessTick;dynHarnessTick=function(hm,force){if(!force&&mode==='run'&&hm._fl){hm._flN=(hm._flN|0)+1;if(hm._flSee===false||(hm._flD>FL.mid&&hm._flN%4)||(hm._flD>FL.near&&hm._flN%2))return;}return d0(hm,force);};
 const u0=hud;let k=0;hud=function(){if(mode==='run'&&(k^=1))return;return u0.apply(this,arguments);};}
}
