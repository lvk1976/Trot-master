
/* ================= CHEVAUX ET VITESSE (dev v138, v139) =================
   - balzanes, listes en tête, protections aux membres, bride et bricole : peints dans la matière du cheval,
     à partir de la position au repos. Aucun triangle ni texture en plus, un seul programme pour tous les chevaux.
   - vue du driver plus proche et plus basse, sol légèrement flou avec la vitesse, vibration du sulky.
   localStorage « chvOff »=1 : anciens chevaux ; « vueOff »=1 : ancienne vue du driver, sans flou. */
const CHV={off:0,vue:1,nm:null,
  C:{lea:[.012,.009,.007],blanc:[.80,.79,.75],noir:[.018,.018,.02],pat:[.60,.45,.37]}};
try{CHV.off=localStorage.getItem('chvOff')==='1'?1:0;CHV.vue=localStorage.getItem('vueOff')==='1'?0:1;}catch(e){}
function chvRnd(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;h=(h+0x6D2B79F5)|0;return (h>>>0)/4294967296;};}
/* signalement : toujours le même pour un même nom */
function chvMarks(name){const r=chvRnd('b'+name),t=()=>{const x=r();return x<.46?0:x<.66?.13+r()*.05:x<.88?.22+r()*.1:.36+r()*.12;}; /* sans, petite balzane, balzane, haut chaussé */
  const L=[t()*(r()<.7?1:0),t()*(r()<.7?1:0),t(),t()],x=r(),F=[0,0,0,r()*50]; /* liste (demi-largeur), étoile, ladre, graine */
  if(x<.24){}else if(x<.5)F[1]=.018+r()*.02;else if(x<.8){F[0]=.011+r()*.013;F[1]=.02+r()*.014;}else{F[0]=.028+r()*.014;F[1]=.034;}
  if(F[0]&&r()<.55)F[2]=1;else if(r()<.12)F[2]=1;return {L,F};}
/* protections : choisies par l'entourage du cheval, elles aussi liées à son nom */
function chvGear(name,cas){const r=chvRnd('g'+name),C=CHV.C,lin=c=>{try{const k=new THREE.Color(c);return [k.r,k.g,k.b];}catch(e){return C.blanc;}};
  const x=r(),c=x<.5?C.blanc:x<.72?C.noir:lin(cas&&cas[0]||'#ffffff'),a=r(),b=r();
  return {c,f:a<.24?0:a<.72?1:2,h:b<.18?0:b<.7?1:2,k:r()<.42?1:0,kc:r()<.5?C.noir:c,br:lin(cas&&cas[0]||'#ffffff'),bn:r()<.35?C.blanc:C.lea};}
const CHV_VC='#include <common>\nvarying vec3 vRp;varying vec3 vRn;uniform vec4 uGk;',
 CHV_VB=`#include <begin_vertex>
vRp=position;vRn=normal;
{float fr=step(-.7,position.x),ty=mix(uGk.y,uGk.x,fr),y=position.y,lim=smoothstep(.17,.2,y)*(1.-smoothstep(.45,.48,y));
transformed+=objectNormal*(lim*(ty>1.5?.012:ty>.5?.008:0.)+uGk.z*fr*(1.-smoothstep(.1,.13,y))*.012);}`;
const CHV_FC=`#include <common>
varying vec3 vRp;varying vec3 vRn;uniform vec4 uGk;uniform vec4 uLg;uniform vec4 uFc;uniform vec3 uGc;uniform vec3 uKc;uniform vec3 uBr;uniform vec3 uBn;uniform vec3 uRl;uniform sampler2D uCl;uniform float uClo;
float chS(float a,float w){float f=fwidth(a)*.75+1e-5;return 1.-smoothstep(w-f,w+f,abs(a));}
float chN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1.,0.),vec2(12.9,78.2)),dot(i+vec2(0.,1.),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float chvM;float chvR;`;
const CHV_FM=`#include <map_fragment>
{chvM=0.;chvR=.9;vec3 p=vRp;vec3 col=diffuseColor.rgb;
 float lu=dot(col,vec3(.3,.59,.11));col=mix(col,col*1.25+uRl,step(1e-5,uRl.x));
 vec3 wh=vec3(.66,.64,.60)*(.82+.3*chN(p.xy*vec2(260.,60.)));
 if(p.y<.62){ /* membres */
  float fr=step(-.7,p.x),rt=step(p.z,0.);
  float hb=mix(mix(uLg.z,uLg.w,rt),mix(uLg.x,uLg.y,rt),fr);
  vec2 c=fr>.5?vec2(.08,.125):vec2(-1.2,.135);float an=atan(abs(p.z)-c.y,p.x-c.x);
  float ed=hb+(chN(vec2(an*2.2+hb*90.,p.y*14.))-.5)*.05*step(.01,hb)+(chN(vec2(an*9.,p.y*70.))-.5)*.014;
  float w=step(.01,hb)*(1.-smoothstep(ed-.008,ed+.008,p.y));
  float sab=1.-smoothstep(.085,.1,p.y);col=mix(col,mix(wh,vec3(.42,.34,.25),sab),w*mix(1.,.75,sab));
  float ty=mix(uGk.y,uGk.x,fr);
  if(ty>.5){float in_=smoothstep(.186,.19,p.y)*(1.-smoothstep(.458,.462,p.y));
   if(ty<1.5){float t=fract(p.y*17.+an*.1592);float sh=mix(.72,1.,smoothstep(0.,.16,t)*(1.-.35*smoothstep(.8,1.,t)));col=mix(col,uGc*sh*(.93+.12*chN(vec2(an*30.,p.y*400.))),in_);chvR=mix(chvR,.95,in_);}
   else{float b=max(max(chS(p.y-.235,.013),chS(p.y-.32,.013)),chS(p.y-.405,.013));float bo=max(chS(p.y-.19,.007),chS(p.y-.458,.007));col=mix(col,mix(uGc,uGc*.35+vec3(.02),max(b,bo)),in_);chvR=mix(chvR,.6,in_);}
   chvM=max(chvM,in_);}
  if(uGk.z>.5&&fr>.5){float k=smoothstep(.028,.032,p.y)*(1.-smoothstep(.118,.122,p.y));col=mix(col,uKc*(.8+.25*smoothstep(.03,.1,p.y)),k);chvM=max(chvM,k);chvR=mix(chvR,.55,k);}
 }
 if(p.x>.55&&p.y>1.62){ /* tête : s le long du chanfrein, o vers l'avant */
  vec2 q=p.xy-vec2(.80,2.18);float s=q.x*.642-q.y*.766,o=q.x*.766+q.y*.642,av=smoothstep(.15,.45,vRn.x*.766+vRn.y*.642);
  float n=(chN(vec2(s*22.+uFc.w,p.z*30.))-.5);
  float li=uFc.x>0.?1.-smoothstep(uFc.x-.003,uFc.x+.004,abs(p.z+n*.012)+n*.008+max(0.,s-.25)*-.02):0.;li*=smoothstep(.0,.02,s)*(1.-smoothstep(.36,.38,s));
  vec2 st=vec2((s-.055)*.8,p.z);float r_=uFc.y*(1.+.16*cos(atan(st.y,st.x)*4.+uFc.w)+n*.55);float et=uFc.y>0.?1.-smoothstep(r_-.004,r_+.003,length(st)):0.;
  float la=uFc.z*smoothstep(.355,.375,s+n*.03)*(1.-smoothstep(.034,.046,abs(p.z)+n*.012));
  float ma=max(li,et)*av;col=mix(col,wh,ma);col=mix(col,vec3(.60,.42,.35),la*smoothstep(-.1,.2,vRn.x*.766+vRn.y*.642)*.85);
  if(uGk.w>.5){float mu=chS(s-.235,.013)*step(-.235,o);
   float fr2=chS(s+.022+o*.25,.012)*step(-.13,o);
   col=mix(col,uBn,mu);col=mix(col,uBr,fr2);chvM=max(chvM,max(mu,fr2));chvR=mix(chvR,.45,max(mu,fr2));}
 }
 if(uGk.w>.5&&p.y>.95&&p.x>-.85&&p.x<.5){ /* bricole, collier, tapis */
  float e=chS(p.y-1.315-max(0.,-p.x)*.06,.03)*step(-.36,p.x);float e2=chS(p.y-1.315-max(0.,-p.x)*.06,.036)*step(-.36,p.x);
  float xs=-.05-(p.y-1.3)*.28;float co=chS(p.x-xs,.012)*step(1.33,p.y);
  col=mix(col,vec3(.02),max(e2,co));float pq=e*smoothstep(.2,.25,1.-abs(fract(p.y*220.)-.5)*2.);col+=pq*.012;chvM=max(chvM,max(e2,co));chvR=mix(chvR,.42,max(e2,co));
  if(uClo>.5){float u=(p.x+.7985)*1.006,v=(p.y-1.1775)*1.94;vec2 g=vec2(u,v);vec2 dx=dFdx(g),dy=dFdy(g);
   vec2 b=abs(p.xy-vec2(-.555,1.60))-vec2(.245-.03,.40-.03);float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.03;float f=fwidth(d)+1e-5;float k=1.-smoothstep(-f,f,d);
   vec3 t=textureGrad(uCl,vec2(p.z>0.?.5+u:.5-u,clamp(v-.13,.09,.97)),dx,dy).rgb;t=mix(t,vec3(.85),smoothstep(-.016-f,-.016,d)*(1.-smoothstep(-.007,-.007+f,d)));
   t*=.94+.08*chN(p.xy*vec2(420.,420.));col=mix(col,t,k);chvM=max(chvM,k);chvR=mix(chvR,.9,k);}
  float sg=chS(p.x+.345,.027);col=mix(col,vec3(.016)*(1.+.6*smoothstep(.018,.022,abs(p.x+.345))),sg);chvM=max(chvM,sg);chvR=mix(chvR,.45,sg);
 }
 diffuseColor.rgb=col;}`;
function chvMat(base,name,o){const m=base.clone(),bare=!o,N=name||'',K=N?chvMarks(N):{L:[0,0,0,0],F:[0,0,0,0]},g=bare?{f:0,h:0,k:0,c:[1,1,1],kc:[1,1,1],br:[1,1,1],bn:[0,0,0]}:chvGear(N||o.num,o.cas);
  const V=a=>({value:new THREE.Vector3(...a)}),U={uGk:{value:new THREE.Vector4(g.f,g.h,g.k,bare?0:1)},uLg:{value:new THREE.Vector4(...K.L)},uFc:{value:new THREE.Vector4(...K.F)},uGc:V(g.c),uKc:V(g.kc),uBr:V(g.br),uBn:V(g.bn),uRl:V(o&&o.robe===2||base===(HA.mats[2]||{}).body?[.0022,.0021,.0026]:[0,0,0]),uCl:{value:bare?null:clothTex(o.num)},uClo:{value:bare?0:1}};
  const nr=U.uRl.value.x>0?3.2:1;if(nr>1){m.roughness=.72;m.specularIntensity=.6;m.sheen=.22;m.sheenColor=new THREE.Color(0x30333c);} /* robe noire : reflets froids au lieu d'un voile brun */m.userData={chv:U};m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>',CHV_VC).replace('#include <begin_vertex>',CHV_VB);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',CHV_FC).replace('#include <map_fragment>',CHV_FM)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,chvR,chvM);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,chvM*.75));');};
  m.customProgramCacheKey=()=>'chv1';
  /* la lumière de l'hippodrome est réglée sur la matière d'origine : on la suit */
  m.onBeforeRender=()=>{m.envMap=base.envMap;m.envMapIntensity=base.envMapIntensity*nr;};return m;}
function chvDress(hm,name,o){if(CHV.off||!HA||!HA.body||!HMETA.fbx||!hm||!hm.root||hm.glb)return hm;const L=[];hm.root.traverse(x=>{if(x.isSkinnedMesh)L.push(x);});
  for(const x of L){if(x.geometry===HA.cloth){x.parent.remove(x);x.material.dispose();}
    else if(x.material&&x.material.isMeshPhysicalMaterial){const old=x.material,b=old.userData.chv?old.userData.b0:old;x.material=chvMat(b,name,o);x.material.userData.b0=b;}}
  if(o){hm.root.traverse(x=>{const p=x.geometry&&x.geometry.parameters;if(p&&p.closed===true&&p.path&&p.radius===.02)L.g=x;});if(L.g){L.g.parent.remove(L.g);L.g.geometry.dispose();} /* la sangle est peinte, elle suit mieux le corps */
    if(hm.dyn&&hm.dyn.chk)hm.dyn.chk.m.userData.dt.rad=.009;} /* enrênement plus fin : il cachait la liste */
  return hm;}
{const b0=buildHorseReal;buildHorseReal=function(o){const hm=b0(o);try{chvDress(hm,o.name,o);}catch(e){console.warn('robe',e);}return hm;};}
/* au box, au paddock, sur les portraits : les marques du cheval, sans son harnais */
{const b0=bareHorse;bareHorse=function(robe,name){const hm=b0(robe);try{chvDress(hm,name||CHV.nm,null);}catch(e){}return hm;};
 const p0=horsePortrait;horsePortrait=function(h){CHV.nm=h&&h.name;try{return p0(h);}finally{CHV.nm=null;}};}

/* ----- galop : mêmes marques et bandages sur le cheval de Galop Master (il porte déjà sa bride et sa liste) ----- */
const CHV_GM=`#include <map_fragment>
{chvM=0.;chvR=.92;vec3 p=vRp;vec3 col=diffuseColor.rgb;float y=p.y+.864;
 if(y<.5&&p.x<.8){float hd=step(.05,p.x),lf=step(0.,p.z);float hb=mix(mix(uLg.y,uLg.x,lf),mix(uLg.w,uLg.z,lf),hd);
  vec2 c=mix(mix(vec2(-.31,-.11),vec2(-.24,.12),lf),mix(vec2(.56,-.115),vec2(.73,.105),lf),hd);float an=atan(p.z-c.y,p.x-c.x);
  float ed=hb+(chN(vec2(an*2.2+hb*90.,y*14.))-.5)*.04*step(.01,hb)+(chN(vec2(an*9.,y*70.))-.5)*.012;float w=step(.01,hb)*(1.-smoothstep(ed-.007,ed+.007,y));
  float sab=1.-smoothstep(.075,.09,y);col=mix(col,mix(vec3(.74,.72,.67)*(.82+.3*chN(p.xy*vec2(260.,60.))),vec3(.40,.32,.24),sab),w*mix(1.,.7,sab));
  float ty=mix(uGk.x,uGk.y,hd);if(ty>.5){float hi=mix(.355,.42,hd);float in_=smoothstep(.146,.150,y)*(1.-smoothstep(hi,hi+.004,y));float t=fract(y*20.+an*.1592);
   float sh=mix(.72,1.,smoothstep(0.,.16,t)*(1.-.35*smoothstep(.8,1.,t)));col=mix(col,uGc*sh,in_);chvM=in_;}}
 if(uFc.x<0.&&p.x<-.62&&p.y>.3){float mx=max(col.r,max(col.g,col.b)),mn=min(col.r,min(col.g,col.b));float bl=smoothstep(.10,.2,mn)*(1.-smoothstep(.45,.62,(mx-mn)/(mx+1e-4)));col=mix(col,uRl*(.85+.3*chN(p.yz*vec2(60.,200.))),bl*smoothstep(.1,.3,dot(vRn,vec3(-.86,.5,.1))));}
 diffuseColor.rgb=col;}`;
function chvGalCoat(m){const u=m.userData;if(u.coat)return u.coat;const g=GHM.g.M.sk.geometry,P=g.attributes.position,U=g.attributes.uv,im=m.map&&m.map.image;let b=-1,d=9;
  for(let i=0;i<P.count;i++){const q=Math.hypot(P.getX(i)+.55,P.getY(i)-.42)+(P.getZ(i)<0?.0:.5);if(q<d){d=q;b=i;}}
  const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d'),w=im.width,h=im.height;x.drawImage(im,Math.floor((U.getX(b)%1+1)%1*w)-4,Math.floor((U.getY(b)%1+1)%1*h)-4,8,8,0,0,1,1);const p=x.getImageData(0,0,1,1).data,k=new THREE.Color().setRGB(p[0]/255,p[1]/255,p[2]/255,THREE.SRGBColorSpace);return u.coat=[k.r*.8,k.g*.8,k.b*.8];}
function chvGalMat(base,o){const m=base.clone(),N=o.name||'',K=chvMarks(N),r=chvRnd('q'+N),C=CHV.C,x=r(),c=x<.6?C.blanc:x<.8?C.noir:chvGear(N,o.cas).br,f=r(),V=a=>({value:new THREE.Vector3(...a)});
  const gris=(ROBE_TINT[o.robe|0]||{}).map==='gris',U={uGk:{value:new THREE.Vector4(f<.42?1:0,f<.2||f>.85?1:0,0,0)},uLg:{value:new THREE.Vector4(...K.L.map(v=>v*.86))},uFc:{value:new THREE.Vector4(N&&!gris&&!K.F[0]&&!K.F[1]?-1:0,0,0,0)},uGc:V(c),uRl:V(chvGalCoat(base))};
  m.userData={chv:U};m.onBeforeCompile=(sh,re)=>{base.onBeforeCompile(sh,re);Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRp;varying vec3 vRn;uniform vec4 uGk;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=position;vRn=normal;{float y=position.y+.864,h=step(.05,position.x);transformed+=normal*.006*mix(uGk.x,uGk.y,h)*smoothstep(.12,.15,y)*(1.-smoothstep(.36,.43,y))*step(position.x,.8);}');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',CHV_FC).replace('#include <map_fragment>',CHV_GM).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,chvR,chvM);');};
  m.customProgramCacheKey=()=>'chvg1';m.onBeforeRender=()=>{m.envMap=base.envMap;m.envMapIntensity=base.envMapIntensity;m.color.copy(base.color);};return m;}
{const s0=galH4Swap;galH4Swap=function(HM){const r=s0(HM);try{const Q=HM.glb;if(!CHV.off&&Q&&Q.v4&&Q.sk&&HM.o)Q.sk.material=chvGalMat(Q.sk.material,HM.o);}catch(e){console.warn('robe galop',e);}return r;};}

/* ----- sol qui file : le grain de la piste s'étire dans le sens de la course, selon la vitesse ----- */
const CHV_SOL={v:{value:new THREE.Vector2()},k:{value:0}}; /* v : pas du flou en mètres, dans le sens de la course ; k : 0 à 1 */
{const flou=m=>{if(m.userData.vit||!m.userData.hipT)return;m.userData.vit=1;const c0=m.onBeforeCompile,k0=m.customProgramCacheKey.bind(m),key=k0()+'|vit';
  m.onBeforeCompile=function(sh,r){if(c0)c0.call(this,sh,r);sh.uniforms.uVf=CHV_SOL.v;sh.uniforms.uVk=CHV_SOL.k;let f=sh.fragmentShader;
    f=f.replace('uniform sampler2D tH;','uniform sampler2D tH;uniform vec2 uVf;uniform float uVk;\nvec4 chvT(vec2 q,float s){if(uVk<.01)return texture2D(tH,q);vec2 d=uVf*s*1.5;return (texture2D(tH,q-d)+texture2D(tH,q)+texture2D(tH,q+d))*.3333;}\n')
      .replace('texture2D(tH,q*.42)','chvT(q*.42,.42)').replace('texture2D(tH,q*.23)','chvT(q*.23,.23)').replace('col*=1.-pr;','col*=1.-pr*(1.-.55*uVk);').replace('*hf0*(','*hf0*(1.+.7*uVk)*(');
    sh.fragmentShader=f;};
  m.customProgramCacheKey=()=>key;m.needsUpdate=true;},
 tout=()=>{if(CHV.vue&&VG)try{VG.traverse(o=>{const m=o.material;if(m&&!Array.isArray(m)&&m.userData)flou(m);});}catch(e){console.warn('flou',e);}},
 b0=buildVenue,n0=newRace;buildVenue=function(...a){const r=b0(...a);tout();return r;};newRace=function(F){const r=n0(F);tout();return r;};}

/* ----- vue du driver ----- */
const CHV_CAM={av:.95,bas:.34,vib:.016,fl:.14},_chvF=new THREE.Vector3(),_chvP=new THREE.Vector3();
function chvPov(){return !!(CHV.vue&&G&&!G.gal&&mode==='run'&&G.essai&&!(G.ecam|0)&&!G.player.mesh.monte&&G.player.mesh.fpv);}
{const u0=updateCamera;updateCamera=function(dt){const r=u0(dt);
  const run=CHV.vue&&G&&G.player&&mode==='run',v=run?G.player.speed||0:0,q0=run&&(G.ecam|0)<2?Math.min(1,Math.max(0,v-4)/9):0;CHV_SOL.k.value=q0;if(q0){const f=posD(G.player.d,0);CHV_SOL.v.value.set(f.hx,f.hz).multiplyScalar(CHV_CAM.fl*q0);}else CHV_SOL.v.value.set(0,0);
  const on=chvPov(),k=on?Math.max(0,1-Math.max(sweep,Math.abs(sideS)*.6)*1.6):0;CHV.k=(CHV.k||0)+(k-(CHV.k||0))*Math.min(1,dt*(on?2.2:12));
  if(on&&CHV.k>.002){const q=CHV.k,s=Math.min(1,v/13),t=G.t||0;_chvF.copy(camLook).sub(camPos);_chvF.y=0;_chvF.normalize();
    camera.position.addScaledVector(_chvF,CHV_CAM.av*q);
    camera.position.y+=-CHV_CAM.bas*q+CHV_CAM.vib*s*q*(Math.sin(t*27)*.6+Math.sin(t*43.7+1.3)*.4);camera.updateMatrixWorld();}
  /* un cheval qui suit de trop près ne se voit plus « coupé » dans l'objectif */
  if(G&&G.horses&&mode==='run'&&CHV.vue)for(const h of G.horses){if(h===G.player||!h.mesh)continue;const R=h.mesh.root;if(h._chvH){R.visible=true;h._chvH=0;}
    if(!on||!R.visible||R.position.distanceToSquared(camera.position)>20)continue;_chvP.copy(camera.position);R.worldToLocal(_chvP);if(_chvP.x>-3.3&&_chvP.x<1.45&&Math.abs(_chvP.z)<.6){R.visible=false;h._chvH=1;}}
  else if(G&&G.horses)for(const h of G.horses)if(h._chvH&&h.mesh){h.mesh.root.visible=true;h._chvH=0;}
  return r;};}

/* ----- numéro de version sur l'accueil, au trot comme au galop ----- */
{const st=document.createElement('style');st.textContent='#chvVer{flex:none;margin-left:auto;margin-right:0;padding:5px 7px;border-radius:999px;background:rgba(255,255,255,.14);color:#fff;font:700 11px/1.2 system-ui,sans-serif;white-space:nowrap}';document.head.appendChild(st);
 const mk=()=>{const T=document.querySelector('.hm-top');if(!T||document.getElementById('chvVer')||T.children.length<2)return;const e=document.createElement('div');e.id='chvVer';e.textContent=GAL_VER;e.setAttribute('aria-label','Version du jeu '+GAL_VER);T.insertBefore(e,T.lastElementChild);};
 const r0=renderApp;renderApp=function(){const r=r0.apply(this,arguments);try{mk();}catch(e){}return r;};}
