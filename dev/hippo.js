/* Hippodromes de galop (version de test, univers galop seulement).
   dev/index.html insère ce fichier dans le jeu, comme son.js, juste avant le lancement de la boucle :
   il a accès aux fonctions du jeu et n'oblige pas à refaire le patch tm1..tm4.
   - 16 hippodromes de galop et une cinquantaine de trot : longueur, corde, ligne droite et montée d'après les vraies pistes
   - pistes en herbe retravaillées, pistes en sable fibré (PSF), les deux pistes côte à côte là où elles existent
   - décor : dev/models/hip_decor.glb et dev/img/hip/pano_*.webp, modélisés et rendus dans Blender
   Contours des pistes relevés sur OpenStreetMap (© les contributeurs d'OpenStreetMap, ODbL). */
{
/* ================= Surfaces ================= */
SURF.psf={g:['#8d8170','#988c7a','#a09482','#a69a88'],d:[150,138,120],dust:0xb8ab97};

/* ================= Les hippodromes =================
   st / tu : longueur d'une ligne droite et d'un tournant ; run : distance du dernier tournant au poteau
   el : profil de la piste, [distance avant le poteau, hauteur en m] ; dual : l'autre surface, tracée à l'intérieur
   dist : parcours réels par spécialité ; hip : décor (voir DECOR) */
const HT=GRASS.temp,HM=GRASS.med||HT;
const hv=(id,n,o)=>Object.assign({id,n,cc:'FR',pays:'France',surf:'herbe',stand:'moderne',grass:HT,trees:300,tw:26,galop:true,gt:['plat'],hip:id,grp:id},o);
const HDEF=[
 hv('chantilly','Chantilly',{st:670,tu:530,run:600,right:true,tw:28,dual:1,el:[[0,0],[800,-10],[1500,-9],[2400,0]],dist:{plat:[1600,2000,2100,2400]},info:'Herbe · corde à droite, 2 400 m, montée de 10 m avant le poteau'}),
 hv('chantillyp','Chantilly',{st:620,tu:390,run:550,right:true,tw:22,surf:'psf',dual:1,hip:'chantilly',grp:'chantilly',dist:{plat:[1300,1600,1900,2100]},info:'PSF · corde à droite, 2 020 m'}),
 hv('deauville','Deauville',{st:530,tu:570,run:460,right:true,tw:28,dual:1,dist:{plat:[1400,1600,2000,2400,2500]},info:'La Touques · herbe, corde à droite, 2 200 m'}),
 hv('deauvillep','Deauville',{st:510,tu:530,run:440,right:true,tw:22,surf:'psf',dual:1,hip:'deauville',grp:'deauville',dist:{plat:[1300,1500,1900,2400,2500]},info:'La Touques · PSF, corde à droite'}),
 hv('cagnesg','Cagnes-sur-Mer',{st:570,tu:530,run:500,tw:26,dual:1,obst:true,gt:['plat','haies','steeple'],sea:true,palms:46,grass:HM,hip:'cagnes',grp:'cagnesg',dist:{plat:[1300,1500,2150,2400],haies:[3500,3900],steeple:[3700,4300]},info:'Côte d’Azur · herbe, corde à gauche, face à la mer'}),
 hv('cagnesp','Cagnes-sur-Mer',{st:550,tu:500,run:480,tw:22,surf:'psf',dual:1,sea:true,palms:46,grass:HM,hip:'cagnes',grp:'cagnesg',dist:{plat:[1300,1600,2000,2400]},info:'Côte d’Azur · PSF, corde à gauche, 2 100 m'}),
 hv('auteuil','Auteuil',{st:640,tu:569,run:300,tw:28,obst:true,gt:['haies','steeple'],dist:{haies:[3600,3900],steeple:[3500,3700,4300]},info:'Bois de Boulogne · obstacle, corde à gauche'}),
 hv('saintcloud','Saint-Cloud',{st:590,tu:560,run:520,tw:28,el:[[0,0],[500,-3],[1300,-2],[2300,0]],dist:{plat:[1400,1600,2000,2100,2400]},info:'Herbe · corde à gauche, 2 300 m'}),
 hv('nantesg','Nantes',{st:520,tu:514,run:400,obst:true,gt:['plat','haies','steeple'],hip:'nantes',dist:{plat:[1600,2000,2400],haies:[3400,3600],steeple:[3500,3700]},info:'Le Petit Port · herbe, corde à gauche, 2 070 m'}),
 hv('montdemarsan','Mont-de-Marsan',{st:420,tu:580,run:350,right:true,tw:20,obst:true,gt:['plat','haies','steeple'],pines:150,dist:{plat:[1400,1600,2000,2400],haies:[3500,3600],steeple:[3700,4000]},info:'Les Grands Pins · herbe, corde à droite, 2 000 m'}),
 hv('pau','Pau',{st:620,tu:505,run:400,right:true,dual:1,obst:true,gt:['haies','steeple'],pines:24,dist:{haies:[3500,3800],steeple:[3500,3700,4200]},info:'Pont-Long · obstacle sur herbe, corde à droite, au pied des Pyrénées'}),
 hv('paup','Pau',{st:620,tu:505,run:400,right:true,tw:22,surf:'psf',dual:1,pines:24,hip:'pau',grp:'pau',dist:{plat:[1300,1600,2000,2400]},info:'Pont-Long · PSF, corde à droite, 2 250 m'}),
 hv('pornichetg','Pornichet',{hip:'pornichet',grp:'pornichetg',st:330,tu:384,run:260,tw:22,surf:'psf',pines:70,dist:{plat:[1100,1700,2100,2400]},info:'Côte d’Amour · PSF, corde à gauche, 1 430 m'}),
 hv('borely','Marseille-Borély',{st:440,tu:360,run:400,tw:22,sea:true,grass:HM,dist:{plat:[1400,1800,2000,2600]},info:'Herbe · corde à gauche, entre le château et la mer'}),
 hv('vivaux','Marseille-Pont-de-Vivaux',{st:300,tu:288,run:250,tw:20,surf:'psf',pines:26,grass:HM,dist:{plat:[1500,1800,2100,2700]},info:'Pont-de-Vivaux · PSF, corde à gauche, en pleine ville'}),
 hv('compiegne','Compiègne',{st:670,tu:430,run:600,tw:28,obst:true,gt:['plat','haies','steeple'],el:[[0,0],[600,-8],[1300,-6],[2200,0]],dist:{plat:[1400,1600,2000,2400],haies:[3600,3800],steeple:[3800,4100]},info:'Le Putois · herbe, corde à gauche, en lisière de forêt'}),
 hv('fontainebleau','Fontainebleau',{st:800,tu:400,run:720,tw:28,obst:true,gt:['plat','haies','steeple'],dist:{plat:[1200,1600,2000,2400],haies:[3500,3700],steeple:[3700,4100]},info:'La Solle · herbe, corde à gauche, ligne droite de 750 m en forêt'}),
 hv('bordeauxg','Bordeaux-Le Bouscat',{st:500,tu:500,run:420,right:true,obst:true,gt:['plat','haies','steeple'],hip:'bordeaux',el:[[0,0],[420,0],[900,-5],[1400,-4],[2000,0]],dist:{plat:[1400,1600,1900,2400],haies:[3500,3600],steeple:[3700,4100]},info:'Herbe · corde à droite, 2 000 m'}),
 hv('enghieng','Enghien',{st:420,tu:360,stand:'lac',trees:700,lake:true,obst:true,gt:['haies','steeple'],hip:'enghien',dist:{haies:[3500,3800],steeple:[3500,3700]},info:'Obstacle, haies et steeple-chase'})];
const HGV={};for(const v of HDEF)HGV[v.id]=v;
galVDefs=()=>HGV;
/* ordre d'affichage : la liste de référence, puis Enghien */
const HLIST=[['longchamp'],['chantilly','chantillyp'],['deauville','deauvillep'],['auteuil'],['saintcloud'],['cagnesg','cagnesp'],['pau','paup'],['compiegne'],['fontainebleau'],['nantesg'],['bordeauxg'],['montdemarsan'],['pornichetg'],['borely'],['vivaux'],['enghieng']];

/* poteau à la bonne distance du dernier tournant */
{const t0=trackInfo;trackInfo=function(V){const had=V&&V._ti,o=t0(V);if(!had&&V&&V.run&&o)o.F=V.right?V.st-V.run:V.run;return o;};}
/* montées et descentes */
{const e0=elevAt,sm=t=>t*t*(3-2*t);elevAt=function(p){const E=VENUE&&VENUE.el;if(!E)return e0(p);const L=E[E.length-1][0];let d=DIR>0?FINISH_P-p:p-FINISH_P;d=((d%LAP)+LAP)%LAP*L/LAP;
  for(let i=1;i<E.length;i++)if(d<=E[i][0]){const a=E[i-1],b=E[i];return a[1]+(b[1]-a[1])*sm((d-a[0])/(b[0]-a[0]));}return 0;};}

/* ================= Matières : herbe et sable fibré ================= */
const HN=`float hH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float hN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hH(i),hH(i+vec2(1.,0.)),f.x),mix(hH(i+vec2(0.,1.)),hH(i+vec2(1.,1.)),f.x),f.y);}`;
const ANI=()=>Math.min(8,renderer.capabilities.getMaxAnisotropy());
let psfT=null;
function psfTex(){if(psfT)return psfT;const N=1024,t=canvasTex(N,N,(x,w,h)=>{const R=seeded(41),r=(a,b)=>a+(b-a)*R();
   const im=x.createImageData(w,h),D=im.data;for(let i=0;i<w*h;i++){const v=118+(R()+R()+R()-1.5)*62;D[i*4]=D[i*4+1]=D[i*4+2]=v;D[i*4+3]=255;}x.putImageData(im,0,0);
   /* petites mottes et creux, éclairés d'un côté */
   for(let i=0;i<5200;i++){const X=r(0,w),Y=r(0,h),q=r(2,8);x.fillStyle=`rgba(40,34,26,${r(.08,.28)})`;x.beginPath();x.ellipse(X+q*.35,Y+q*.35,q,q*.7,r(0,3),0,7);x.fill();x.fillStyle=`rgba(235,226,208,${r(.08,.26)})`;x.beginPath();x.ellipse(X,Y,q*.8,q*.55,r(0,3),0,7);x.fill();}
   /* fibres : brins clairs, gris et quelques-uns foncés */
   for(let i=0;i<1500;i++){const X=r(0,w),Y=r(0,h),a=r(0,6.3),l=r(7,20),c=R();x.strokeStyle=c<.62?`rgba(240,236,226,${r(.3,.75)})`:c<.85?`rgba(62,60,60,${r(.3,.6)})`:`rgba(150,170,190,${r(.3,.6)})`;x.lineWidth=r(.8,1.7);x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a+.7)*l*.6,Y+Math.sin(a+.7)*l*.6,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke();}
  },null);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.NoColorSpace;t.anisotropy=ANI();t.userData={keep:1};return psfT=t;}
/* roues de sulky : paires de fines traces qui serpentent, serrées vers la corde */
const WHEEL=`{float wv=0.;for(int k=0;k<5;k++){float fk=float(k),c0=1.6+fk*1.75+(hN(vec2(vS.x*.018+fk*7.3,fk))-.5)*3.2;float w1=abs(o-c0),w2=abs(o-c0-1.35);wv+=(smoothstep(.055,.015,w1)+smoothstep(.055,.015,w2))*(.45+.55*hN(vec2(vS.x*.2,fk*3.)));}col*=1.-.26*min(wv,1.)*(1.-smoothstep(9.,34.,ds));}`;
let turfT=null;
function turfTex(){if(turfT)return turfT;const t=new THREE.Texture(GRASS_IMG);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANI();if(GRASS_IMG._ok)t.needsUpdate=true;t.userData={keep:1};if(GRASS_IMG._ok)turfT=t;return t;}
/* kind : 'herbe' ou 'psf' ; w : largeur de la bande en mètres ; uv.x compte 1 tous les 14 m, uv.y va de 0 (corde) à 1 */
/* 'sable' : pistes de trot (sable, pouzzolane, mâchefer), aux couleurs de la surface, avec traces de roues ; o.path=0 : pas de passage marqué le long de la corde */
const LINC=d=>{const c=new THREE.Color().setRGB(d[0]/255,d[1]/255,d[2]/255,THREE.SRGBColorSpace),l=c.r*.3+c.g*.59+c.b*.11;for(const k of ['r','g','b'])c[k]=Math.max(.002,l+(c[k]-l)*1.45);return c;}; /* un peu plus vif que la photo : la lumière du jeu délave */
function hipMat(kind,w,off,o){o=o||{};const m=new THREE.MeshLambertMaterial({polygonOffset:true,polygonOffsetFactor:off||-2,polygonOffsetUnits:off||-2,side:o.side||THREE.FrontSide}),sand=kind!=='herbe',T=sand?psfTex():turfTex();
  const A=kind==='sable'?LINC(o.c).multiplyScalar(o.k||.30):new THREE.Color(.165,.131,.092),B=kind==='sable'?LINC(o.c).multiplyScalar((o.k||.30)*1.55):new THREE.Color(.240,.199,.150);
  m.userData={trk:1,graded:1,hipT:1};
  m.onBeforeCompile=sh=>{sh.uniforms.tH={value:T};sh.uniforms.uW={value:w};sh.uniforms.uA={value:A};sh.uniforms.uB={value:B};sh.uniforms.uP={value:o.path==null?1:o.path};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;varying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvS=vec2(uv.x*14.,uv.y);vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tH;uniform float uW,uP;uniform vec3 uA,uB;varying vec2 vS;varying vec3 vWp;\n'+HN).replace('#include <color_fragment>','#include <color_fragment>\n'+(sand?`{
 vec2 q=vWp.xz;float o=vS.y*uW,ds=length(vWp-cameraPosition);
 float a=texture2D(tH,q*.42).r,b=texture2D(tH,vec2(q.y,-q.x)*.17+.31).r;
 float g=mix(a,b,.42),n=hN(q*.09),n2=hN(q*.6+7.);
 float near=1.-smoothstep(8.,46.,ds);
 float hr=(hN(vec2(vS.x*.42,o*8.5))-.5)*1.5+(hN(vec2(vS.x*.9+3.,o*21.))-.5)*1.1; /* griffures de la herse : longues, fines et irrégulières */
 float hf0=1.-smoothstep(5.,24.,ds);
 float path=uP*exp(-pow((o-2.6-n*1.6)/2.1,2.));                 /* le passage des chevaux, plus foncé et plus marqué */
 vec2 c=vec2(vS.x*2.3,o*3.1),ci=floor(c),cf=fract(c)-.5;float h=hH(ci+3.);
 vec2 e=(cf-vec2(hH(ci+11.)-.5,hH(ci+29.)-.5)*.55)*vec2(1.9,1.75);e+=(g-.45)*.16;float dd=length(e);
 float hf=step(1.-(HOOFD+.45*path),h)*near;                    /* empreintes : un creux ombré d'un côté, un bourrelet de l'autre */
 float pr=hf*smoothstep(.30,.12,dd)*(.16+e.y*1.1)*HOOFK;
 vec3 col=mix(uA,uB,n*.42+.29);
 float gc=clamp((g-.45)*(1.75+1.5*near)+.5,-.1,1.45);col*=.42+1.16*gc;col*=1.+hr*.20*hf0*(.55+.45*n2);WHEELcol*=(1.-.20*path)*(.90+.2*n2);col*=1.-pr;
 diffuseColor.rgb=col;}`.replace('WHEEL',kind==='sable'?WHEEL+'col*=1.+near*.55*smoothstep(.60,.80,a);':'').replace('HOOFD',kind==='sable'?'.34':'.12').replace('HOOFK',kind==='sable'?'1.9':'1.2'):`{
 vec2 q=vWp.xz;float o=vS.y*uW,ds=length(vWp-cameraPosition);
 vec3 a=texture2D(tH,q*.23).rgb,b=texture2D(tH,vec2(q.y,-q.x)*.61+.37).rgb;
 float near=1.-smoothstep(10.,60.,ds),la=dot(a,vec3(.3,.59,.11));
 vec3 g=mix(a,b,.35+.2*near);g=mix(vec3(dot(g,vec3(.3,.59,.11))),g,.80);
 g=pow(g*3.2,vec3(1.+.45*near))*.405;                         /* brins mieux marqués de près */
 g*=mix(vec3(1.16,1.05,.92),vec3(.96,1.,.95),hN(q*.045));
 float n=hN(q*.33),n2=hN(q*1.9+5.);
 /* tonte : bandes claires et foncées en travers, reprises en damier par deux passages dans la longueur */
 float s1=smoothstep(-.18,.18,sin(vS.x*.3927)),s2=smoothstep(-.1,.1,sin(o*1.0472-.6));
 g*=.86+.30*abs(s1-s2*.62-.1);
 g*=.87+.18*n+.09*n2;
 /* vers la corde : herbe plus rase et plus jaune, là où passe le peloton */
 float ww=exp(-pow((o-2.4-(hN(vec2(vS.x*.05,3.))-.5)*2.)/2.9,2.))*(.35+.65*n);
 g=mix(g,vec3(dot(g,vec3(.3,.59,.11)))*vec3(1.42,1.2,.6),ww*.52);
 /* v144 : plaques usées, la terre affleure là où le peloton passe */
 {float us=hN(q*vec2(.8))*.5+hN(q*2.6+9.)*.32+hN(q*8.5)*.18;float pl=smoothstep(.60-.20*ww,.74-.12*ww,us)*(.12+.88*ww);g=mix(g,vec3(.150,.112,.058)*(.55+2.2*la),pl*.62);}
 /* mottes retournées par les sabots */
 vec2 c=vec2(vS.x*.95,o*1.5),ci=floor(c),cf=fract(c)-.5;float h=hH(ci+3.);
 vec2 e=(cf-vec2(hH(ci+11.)-.5,hH(ci+29.)-.5)*.6)*vec2(1.5+h,2.1);float dd=length(e)+(n2-.5)*.14;
 float dv=step(1.-(.05+.30*ww),h)*(1.-smoothstep(18.,42.,ds));
 g=mix(g,vec3(.085,.058,.030)*(.7+1.4*la*3.),dv*smoothstep(.2,.05,dd)*.6);
 diffuseColor.rgb=g;}`));};
  m.customProgramCacheKey=()=>'hip5_'+kind;return m;}

/* ================= Brins d'herbe en relief autour de la caméra =================
   Un seul objet dessiné : des touffes posées le long de la piste, par tronçons de 6 m, qui suivent la caméra. */
const TF={m:null,key:[],on:false},TF_L=6,TF_C=MOBILE?6:8,TF_N=MOBILE?420:560;
function tuftInit(){const P=[],C=[],N=[],I=[],R=seeded(7);let k=0;for(let i=0;i<7;i++){const a=R()*6.28,r=R()*.10,x=Math.cos(a*3)*r,z=Math.sin(a*3)*r,h=.035+R()*.04,w=.006+R()*.005,lx=(R()-.5)*.07,lz=(R()-.5)*.07,c=Math.cos(a)*w,s=Math.sin(a)*w;
    P.push(x-c,0,z-s,x+c,0,z+s,x+lx,h,z+lz);const t=.8+R()*.45;C.push(.05*t,.11*t,.015*t,.05*t,.11*t,.015*t,.17*t,.31*t,.05*t);for(let j=0;j<3;j++)N.push(0,1,0);I.push(k,k+1,k+2);k+=3;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);
  const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 ip=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float d=length(ip-cameraPosition);transformed*=1.-smoothstep(20.,34.,d);transformed.xz*=1.+d*.055;}');};
  const im=new THREE.InstancedMesh(g,m,TF_C*TF_N);im.frustumCulled=false;im.receiveShadow=true;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.visible=false;im.name='brins';scene.add(im);TF.m=im;}
const _tv=new THREE.Vector3(),_tm=new THREE.Matrix4(),_tq=new THREE.Quaternion(),_ts=new THREE.Vector3(),_tp=new THREE.Vector3(),_ty=new THREE.Vector3(0,1,0);
function tuftTick(){const on=!!(G&&G.player&&VENUE&&VENUE.surf==='herbe'&&mode!=='setup'&&(HMG?G.gal&&VENUE.galop:HTV(VENUE)));if(!on){if(TF.m)TF.m.visible=false;return;}if(!TF.m)tuftInit();TF.m.visible=true;
  const pp=((lapP(G.player.d)%LAP)+LAP)%LAP,t=trackPos(pp,0),dx=camera.position.x-t.x,dz=camera.position.z-t.z;camera.getWorldDirection(_tv);
  const fw=(_tv.x*t.hx+_tv.z*t.hz)>=0?1:-1,p=pp+dx*t.hx+dz*t.hz+fw*(TF_L*TF_C*.5-3),q=trackPos(p-fw*(TF_L*TF_C*.5-9),0),off=(camera.position.x-q.x)*-q.hz+(camera.position.z-q.z)*q.hx;
  const c0=Math.round(p/TF_L)-(TF_C>>1),bo=Math.max(1,Math.min(TRACK_W-4,Math.round(off/5)*5));let ch=false;
  for(let i=0;i<TF_C;i++){const c=c0+i,sl=((c%TF_C)+TF_C)%TF_C,k=VENUE.id+c+'|'+bo;if(TF.key[sl]===k)continue;TF.key[sl]=k;ch=true;
    for(let j=0;j<TF_N;j++){const s=(c+Math.random())*TF_L;let o=bo+(Math.random()+Math.random()-1)*11;if(o<-6.2)o=-.9-Math.random()*5;if(o>TRACK_W+4)o=TRACK_W+1.2+Math.random()*2.6;const e=trackPos(s,o),vg=o<-.8||o>TRACK_W+.8,z=(vg?1.5:.85)*(.75+Math.random()*.5);
      _tp.set(e.x,e.y+.045,e.z);_tq.setFromAxisAngle(_ty,Math.random()*6.28);_ts.set(z*1.15,z,z*1.15);_tm.compose(_tp,_tq,_ts);TF.m.setMatrixAt(sl*TF_N+j,_tm);}}
  if(ch)TF.m.instanceMatrix.needsUpdate=true;}

/* ================= Décor ================= */
const DC={st:0,M:{},mat:null,pano:{}};
function decLoad(){if(DC.st)return;if(!window.GLTFLoader){if(DC.sc)return;DC.sc=1;const s=document.createElement('script');s.src='dev/gltfloader.js?v=1';s.onload=decLoad;s.onerror=()=>{DC.sc=0;};document.head.appendChild(s);return;}DC.st=1;let left=2;
   DC.mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true});DC.mat.userData.graded=1;
   const end=()=>{if(--left)return;DC.st=2;if(VENUE&&(VENUE.galop||HTV(VENUE)))hipDecor(VENUE);};
   for(const f of ['hip_decor.glb?v=1','hip_decor2.glb?v=1'])new GLTFLoader().load('dev/models/'+f,g=>{
   g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;let H=o.userData.hip||{};if(typeof H==='string')H=JSON.parse(H);const n=o.name;
     /* positions codées sur 16 bits : on repasse en mètres */const a=o.geometry.attributes.position,P=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){_tv.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);P[i*3]=_tv.x;P[i*3+1]=_tv.y;P[i*3+2]=_tv.z;}
     const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(P,3));q.setAttribute('color',o.geometry.attributes.color);q.setIndex(o.geometry.index);q.computeBoundingSphere();q.computeBoundingBox();q.userData={keep:1,graded:1};DC.M[n]={g:q,h:H};});
   end();},undefined,e=>{console.warn('décor hippodromes',e);end();});}
/* mêmes tribunes, autres couleurs : chaque teinte d'origine (sièges, murs, toit) est remplacée en gardant les ombres cuites dans les sommets */
const HCOL={belle:{s:0x86603c,m:0xa9604a,t:0x57616b},normand:{s:0x2f6b4a,m:0xefe6d2,t:0x8d4a34,b:0x5b3a26},region:{s:0xb8432f,m:0xe4ded0},moderne:{s:0x2f6fae,m:0xdddcd7},beton:{s:0x2c7a5a,m:0xe3e0d8},pierre:{s:0x7a2432,m:0xe2d5b8,t:0x55606b},medit:{s:0x2f8fb0,m:0xf7f3ea,t:0xc5734c},campagne:{s:0x8a6a44,m:0xf0ede2,t:0x8a4a38,b:0x2f6a48},vincennes:{s:0x34506b,m:0xd4d8db}};
const LINH=h=>{const c=new THREE.Color(h);if(!THREE.ColorManagement.enabled)c.convertSRGBToLinear();return c;};
const HTC={};function hipTint(n,o){const D=DC.M[n],B=HCOL[n];if(!D||!B)return D&&D.g;const W=[['s',o.seat],['m',o.mur],['t',o.toit],['b',o.bois]].filter(e=>e[1]!=null&&B[e[0]]!=null);if(!W.length)return D.g;const key=n+W.map(e=>e.join('')).join();if(HTC[key])return HTC[key];
   const a=D.g.attributes.color,N=a.count,O=new Uint8Array(N*4),L=W.map(([k,c])=>{const f=LINH(B[k]),l=Math.hypot(f.r,f.g,f.b);return {f:[f.r/l,f.g/l,f.b/l],l,t:LINH(c)};});
   for(let i=0;i<N;i++){let R=a.getX(i),G=a.getY(i),Q=a.getZ(i);const l=Math.hypot(R,G,Q);if(l>.02)for(const w of L){if(Math.abs(R-w.f[0]*l)+Math.abs(G-w.f[1]*l)+Math.abs(Q-w.f[2]*l)<.0075+.018*l&&l<w.l*1.03){const k=l/w.l;R=w.t.r*k;G=w.t.g*k;Q=w.t.b*k;break;}}O[i*4]=Math.min(255,R*255+.5);O[i*4+1]=Math.min(255,G*255+.5);O[i*4+2]=Math.min(255,Q*255+.5);O[i*4+3]=255;}
   const g=new THREE.BufferGeometry();g.setAttribute('position',D.g.attributes.position);g.setAttribute('color',new THREE.BufferAttribute(O,4,true));g.setIndex(D.g.index);g.boundingSphere=D.g.boundingSphere;g.boundingBox=D.g.boundingBox;g.userData={keep:1,graded:1};return HTC[key]=g;}

/* horizon rendu dans Blender : cylindre qui suit la caméra, azimut 90° = en face des tribunes */
function hipPano(k,dim){const R=1500,n=72,P=[],U=[],I=[],y0=Math.tan(-Math.PI/180)*R,y1=Math.tan(15*Math.PI/180)*R;for(let i=0;i<=n;i++){const u=i/n,a=(.5-u)*2*Math.PI,x=Math.cos(a)*R,z=-Math.sin(a)*R;P.push(x,y0,z,x,y1,z);U.push(u,0,u,1);if(i<n){const b=i*2;I.push(b,b+1,b+2,b+1,b+3,b+2);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const t=new THREE.TextureLoader().load('dev/img/hip/pano_'+k+'.webp?v=2');t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:false,color:dim||0xffffff}));m.material.userData.graded=1;m.frustumCulled=false;m.renderOrder=-9;
  m.onBeforeRender=(r,s,c)=>{m.matrixWorld.makeTranslation(c.position.x,c.position.y,c.position.z);m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse,m.matrixWorld);};
  for(const o of window.__ridges||[])o.visible=false;return m;}

/* arbres du jeu allégés de moitié pour le lointain : on garde le tronc et une feuille sur deux */
const LF={};function hipLeaf(n){if(LF[n])return LF[n];const g0=RT.geo[n],g=new THREE.BufferGeometry(),I=g0.index.array,lf=g0.attributes.leaf.array,O=[];for(let t=0;t<I.length;t+=3)if(lf[I[t]]<.5||((t/3)>>1)%2)O.push(I[t],I[t+1],I[t+2]);for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(O);g.computeBoundingSphere();g.userData={keep:1,graded:1};return LF[n]=g;}
/* haies taillées mais feuillues : [x,z,longueur,angle,hauteur,largeur], un seul appel de dessin */
let HHT=null;function hipHedge(L,seed,y0){if(!L.length)return null;const P=[],U=[],C=[],I=[],R=seeded(seed||5),r=(a,b)=>a+(b-a)*R(),pr=[[-.5,0],[-.54,.45],[-.50,.80],[-.33,.98],[0,1.03],[.33,.98],[.50,.80],[.54,.45],[.5,0]],m=pr.length;
  for(const [x,z,len,ry,hh,wd] of L){const n=Math.max(4,Math.round(len/1.5)),c=Math.cos(ry),s=Math.sin(ry),b0=P.length/3,ph=r(0,9);
    for(let i=0;i<=n;i++){const e=i===0||i===n?.55:i===1||i===n-1?.9:1,u=(i/n-.5)*len;for(let j=0;j<m;j++){const bump=1+.09*Math.sin(u*1.9+j*1.3+ph)+.07*Math.sin(u*4.1-j*2.1),lx=u+r(-.18,.18),lz=pr[j][0]*wd*e*bump,ly=pr[j][1]*hh*(.45+.55*e)*(1+.06*Math.sin(u*2.7+ph)+.04*Math.sin(u*6.1)),X=x+lx*c+lz*s,Z=z-lx*s+lz*c;
        P.push(X,(y0!=null?y0:terrainH(X,Z))-.1+ly,Z);U.push(lx/2.6,(j/(m-1))*2.2);const sh=.45+.6*Math.min(1,pr[j][1]*1.15);C.push(sh,sh,sh*.94);if(i<n&&j<m-1){const a=b0+i*m+j;I.push(a,a+1,a+m,a+1,a+m+1,a+m);}}}
    for(const e of [0,n]){const a=b0+e*m;for(let j=1;j<m-1;j++)e?I.push(a,a+j,a+j+1):I.push(a,a+j+1,a+j);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.userData.graded=1;
  if(!HHT){HHT=new THREE.TextureLoader().load('dev/img/vin/haie.webp');HHT.wrapS=HHT.wrapT=THREE.RepeatWrapping;HHT.colorSpace=THREE.SRGBColorSpace;HHT.userData={keep:1};}
  const o=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:HHT,vertexColors:true,side:THREE.DoubleSide}));o.material.userData.graded=1;o.name='hipHaies';o.receiveShadow=true;return o;}
/* parcours d'obstacles à l'intérieur : haies vertes et leurs montants blancs, dans les lignes droites */
function hipFences(){const L=[],Q=new THREE.Quaternion(),M=new THREE.Matrix4(),P=new THREE.Vector3(),S=new THREE.Vector3();for(const s of SEGS)if(s.t===0)for(let u=60,k=0;u<s.len-50;u+=112,k++){const t=trackPos(s.p0+u+(k%2)*22,k%2?-46:-25);if(Math.abs(s.p0+u-FINISH_P)<75&&s.p0<=FINISH_P&&FINISH_P<s.p0+s.len)continue;L.push([t,k]);}
  const hg=new THREE.InstancedMesh(new THREE.BoxGeometry(1.3,1.25,15),new THREE.MeshLambertMaterial({color:0x23431d}),L.length),wg=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,1.9,.16),new THREE.MeshLambertMaterial({color:0xf2f2ee}),L.length*4);L.forEach(([t,k],i)=>{const y=terrainH(t.x,t.z);Q.setFromAxisAngle(_ty,Math.atan2(-t.hz,t.hx));P.set(t.x,y+.6,t.z);S.set(k%3===1?.45:1,k%3===1?.85:1,1);hg.setMatrixAt(i,M.compose(P,Q,S));S.set(1,1,1);for(let j=0;j<4;j++){const o=(j<2?-7.7:7.7),a=j%2?1:-1;P.set(t.x-t.hz*o+t.hx*a,y+.9,t.z+t.hx*o+t.hz*a);wg.setMatrixAt(i*4+j,M.compose(P,Q,S));}});
  for(const m of [hg,wg]){m.computeBoundingSphere();m.material.userData.graded=1;VG.add(m);}}
/* outils de placement. t = mètres après le poteau dans le sens de la course (négatif = avant), off = mètres au-delà de la lice extérieure */
function hipKit(V,g){const fx=trackPos(FINISH_P,0).x,zs=R0+TRACK_W,B={},K={g,fx,zs,V,
   X:t=>fx+DIR*t,Z:off=>zs+off,
   put(n,t,off,rot,sc,dy){return K.abs(n,K.X(t),K.Z(off),rot,sc,dy);},
   abs(n,x,z,rot,sc,dy){const y=terrainH(x,z)+(dy==null?-.1:dy);(B[n]=B[n]||[]).push([x,y,z,(rot||0)*Math.PI/180,sc||1]);return [x,y,z];},
   free:(x,z,m)=>!nearTrack(x,z,TRACK_W/2+(m||30)),
   flush(){const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),P=new THREE.Vector3(),C=new THREE.Color();
     for(const n in B){const L=B[n],tr=RT.geo[n]&&hipLeaf(n),D=tr?{g:tr}:DC.M[n];if(!D)continue;const im=new THREE.InstancedMesh(D.g,tr?RT.mat:DC.mat,L.length);L.forEach((e,i)=>{P.set(e[0],e[1],e[2]);Q.setFromAxisAngle(_ty,e[3]);tr?S.set(e[4]*1.05,e[4],e[4]*1.05):S.setScalar(e[4]);M.compose(P,Q,S);im.setMatrixAt(i,M);if(L.length>3){const l=.86+.2*((i*.618)%1);C.setRGB(l,l,l*(tr?.94:1));im.setColorAt(i,C);}});
       im.userData.graded=1;im.computeBoundingSphere();g.add(im);}}};return K;}
function hipSign(txt,w,h,bg,fg){const t=canvasTex(1024,Math.round(1024*h/w),(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=fg;let f=H*.72;x.textAlign='center';x.textBaseline='middle';do{x.font=`800 ${f}px Georgia,serif`;f*=.94;}while(x.measureText(txt).width>W*.94);x.fillText(txt,W/2,H*.53);},null);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:0xe8e8e8}));m.material.userData.graded=1;m.rotation.y=Math.PI;return m;}
/* tribune : modèle, enseigne, public assis et public sur la pelouse */
function hipStand(K,n,t,off,o){o=o||{};const D=DC.M[n];if(!D)return;const x=K.X(t),z=K.Z(off),y=K.y0,h=D.h||{},g=K.g;
  const m=new THREE.Mesh(hipTint(n,o),DC.mat);m.position.set(x,y,z);g.add(m);const L=[],ST=h.seats||[],step=MOBILE?.95:.68;
  for(const [a,b,sy,sz] of ST)for(let u=a+.4;u<b-.3;u+=step)if(Math.random()<(o.fill||.82))L.push([x+u+rnd(-.12,.12),y+sy-.12,z+sz+.2,rnd(1.4,1.65),rnd(.5,1)]);
  const len=h.len||80;for(let i=0;i<(MOBILE?170:300);i++){const u=rnd(-len/2,len/2),f=Math.random();L.push([x+u,y+.05,z-1.5-f*f*(off-9),rnd(1.6,1.85),rnd(.4,1)]);}
  g.add(crowdMesh(L));
  if(o.name==='')return m;const S=h.sign&&h.sign[3]?h.sign:null,nm=(o.name||K.V.n).toUpperCase(),w=S?S[3]:Math.min(34,8+nm.length*1.5),sh=S?S[4]:2.6,sg=hipSign(nm,w,sh,o.bg||'#f4efe2',o.fg||'#1f3b2c');
  if(S)sg.position.set(x+S[0],y+S[1],z+S[2]-.08);else sg.position.set(x,y+.6+sh/2,z-1.1);g.add(sg);return m;}
/* drapeaux le long de la pelouse : la toile ondule au vent, tenue par le mât */
const HWT={value:0};
const hipFlagGeo=()=>new THREE.PlaneGeometry(1.1,4.6,5,3);
function hipFlagMat(){const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,color:0xc4c4c4});m.onBeforeCompile=sh=>{sh.uniforms.uHW=HWT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uHW;varying float vHW;')
   .replace('#include <begin_vertex>','vec3 transformed=position;float hk=uv.x,hp=instanceMatrix[3].x*.7+uHW*4.6,hw=sin(hp-uv.x*4.2+uv.y*1.7);transformed.z+=hk*(.20*hw+.10*sin(hp*1.7-uv.x*7.));transformed.x-=hk*.10*(1.+sin(hp*.43));vHW=.86+.20*hk*cos(hp-uv.x*4.2+uv.y*1.7);');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHW;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vHW;');};return m;}
function hipFlags(K,t0,t1,off,cols){const n=Math.max(2,Math.round(Math.abs(t1-t0)/13)),pm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.07,9,5),SM({color:0xf2f2ee}),n),fm=new THREE.InstancedMesh(hipFlagGeo(),hipFlagMat(),n),M=new THREE.Matrix4(),C=new THREE.Color();
  for(let i=0;i<n;i++){const x=K.X(t0+(t1-t0)*i/(n-1)),z=K.Z(off),y=K.y0;M.makeTranslation(x,y+4.5,z);pm.setMatrixAt(i,M);M.makeRotationY(.35+(i%3)*.12);M.setPosition(x+.6,y+6.5,z);fm.setMatrixAt(i,M);C.set(cols[i%cols.length]);fm.setColorAt(i,C);}K.g.add(pm);K.g.add(fm);}
/* arbres taillés, bois, quartiers */
const hipTrees=(K,n,kind,box,h0,h1)=>{let k=0;for(let i=0;i<n*8&&k<n;i++){const x=rnd(box[0],box[1]),z=rnd(box[2],box[3]);if(!K.free(x,z,box[4]||26))continue;const pin=kind==='pin'||kind==='pinland';K.abs(kind,x,z,rnd(0,360),pin?rnd(h0,h1)/(kind==='pin'?12:17):rnd(h0,h1),-.3);k++;}};
const hipTown=(K,kinds,box,dx,dz,sc)=>{let i=0;if(MOBILE){dx*=1.25;dz*=1.2;}for(let z=box[2];z<=box[3];z+=dz)for(let x=box[0];x<=box[1];x+=dx){const X=x+rnd(-.18,.18)*dx,Z=z+rnd(-.12,.12)*dz;if(!K.free(X,Z,box[4]||42))continue;K.abs(kinds[i++%kinds.length],X,Z,(Math.floor(rnd(0,4))*90)+rnd(-6,6),(sc||1)*rnd(.88,1.12),-1.2);}};
/* pelouse des tribunes, rond de présentation, balances, tentes : la base commune */
function hipBase(K,n,o){o=o||{};const h=(DC.M[n]||{h:{}}).h,len=h.len||80,off=o.off||20,t=o.t!=null?o.t:-len*.34,e1=t+len/2+(o.ail||0),e0=t-len/2-(o.ail||0);K.len=len;K.t=t;K.e0=e0;K.e1=e1;
  hipStand(K,n,t,off,o);
  if(o.pes!==0){K.put('pesage',e1+42,off+22,0,1,.05);K.oakAt=[e1+42,off+22];const P=[];for(let i=0;i<(MOBILE?60:110);i++){const a=Math.random()*6.28,r=rnd(1.05,1.3);P.push([K.X(e1+42)+Math.cos(a)*23*r,terrainH(K.X(e1+42),K.Z(off+22)),K.Z(off+22)+Math.sin(a)*14*r,rnd(1.6,1.85),.4]);}K.g.add(crowdMesh(P));}
  if(o.bal!==0)K.put('balances',e1+44,off+48,0,1);
  for(let i=0;i<(o.tents==null?3:o.tents);i++)K.put('tente',e0-20-i*22,off+6+(i%2)*3,0,.72);
  hipFlags(K,e0-10,e1+80,9.5,o.flags||['#1f5b3a','#ffffff','#c9a24a']);}

const OAKB=(K,n)=>hipTrees(K,n||(MOBILE?9:16),'oak',[Math.min(K.X(K.e0-150),K.X(K.e1+150)),Math.max(K.X(K.e0-150),K.X(K.e1+150)),K.zs+72,K.zs+120],14,22);
const DECOR={
 enghien:{pano:'ville',b(K){hipBase(K,'moderne',{off:21,seat:0x2f6b4a,mur:0xe9e4d8,flags:['#1f5b3a','#ffffff','#c9a24a']});hipTown(K,['imm3','imm1','longere','imm2'],[-460,460,K.zs+120,K.zs+205],54,46);OAKB(K);}},
 chantilly:{pano:'bocage',b(K){hipBase(K,'pierre',{seat:0x24457a,bg:'#efe7d3',flags:['#1d3f7a','#ffffff','#d9b24a']});K.put('ecuries',-430,64,DIR*8,1);OAKB(K);hipTrees(K,MOBILE?8:16,'oak',[Math.min(K.X(-600),K.X(-300)),Math.max(K.X(-600),K.X(-300)),K.zs+100,K.zs+140],16,24);}},
 deauville:{pano:'mer',b(K){hipBase(K,'normand',{bg:'#f6efe0',fg:'#4b2f1c',flags:['#c8102e','#ffffff','#1d4f91']});for(let i=0;i<5;i++)K.put('longere',K.e0-120-i*34,34+(i%2)*14,rnd(-12,12),1);K.put('normand',K.e1+190,70,-DIR*12,.62);for(let i=0;i<4;i++)K.put('longere',K.e1+110+i*30,90,180,1.1);OAKB(K);hipTrees(K,MOBILE?10:20,'oak',[-420,420,-R0*.55,R0*.4,34],7,10);}},
 cagnes:{pano:'azur',b(K){hipBase(K,'moderne',{off:24,flags:['#1d6fb8','#ffffff','#e5b53a']});
   const z=-(R0+TRACK_W+250);K.abs('marina',500,z,-6,.88,0);hipTown(K,['imm2','imm1','imm3'],[-560,560,K.zs+112,K.zs+215],46,44);hipTown(K,['imm3','bastide'],[-700,-430,-160,K.zs+60],58,58);
   hipTrees(K,MOBILE?16:30,'pin',[-480,480,K.zs+66,K.zs+104],9,14);}},
 auteuil:{pano:'ville',b(K){hipBase(K,'belle',{seat:0x2f6b4a,tents:0,off:19,bg:'#f3ecd9',flags:['#1f5b3a','#ffffff','#a3203a']});hipStand(K,'belle',K.e0-66,21,{seat:0x2f6b4a,name:''});K.abs('eiffel',-330,-(R0+TRACK_W+520),20,1.05,-3);OAKB(K);hipTrees(K,MOBILE?10:18,'oak',[-200,200,-R0*.5,R0*.35,40],9,13);}},
 saintcloud:{pano:'ville',b(K){hipBase(K,'beton',{seat:0x8a2c3a,off:21,flags:['#7a1f2b','#ffffff','#1d3f7a']});hipTown(K,['imm3','imm1','imm2'],[-520,520,K.zs+135,K.zs+230],52,46);OAKB(K);hipTrees(K,MOBILE?10:20,'oak',[-260,260,-R0*.5,R0*.35,40],8,13);}},
 nantes:{pano:'ville',b(K){hipBase(K,'region',{seat:0x2f7a4a,flags:['#1f7a4a','#f2c230','#ffffff']});hipTown(K,['imm1','imm3','longere','imm2'],[-460,460,K.zs+110,K.zs+200],50,45);OAKB(K);}},
 montdemarsan:{pano:'bocage',b(K){hipBase(K,'campagne',{t:-14,ail:58,seat:0xb5432f,bois:0xa3312a,toit:0xb56a45,tents:2,bg:'#fbf6ea',fg:'#7a2418',flags:['#c8102e','#ffffff','#f2c230']});for(const s of [-1,1])hipStand(K,'campagne',K.t+s*60,20,{seat:0xb5432f,bois:0xa3312a,toit:0xb56a45,name:''});for(let i=0;i<4;i++)K.put('landaise',K.e1+120+i*36,44+(i%2)*22,rnd(-10,10),1);for(let i=0;i<3;i++)K.put('landaise',K.e0-120-i*40,46+(i%2)*18,rnd(-10,10),1);
   const n=MOBILE?330:460;for(let i=0;i<n;i++){const p=Math.random()*LAP,o=rnd(26,96),q=trackPos(p,TRACK_W+o);if(q.z>R0&&Math.abs(q.x-K.X(K.t))<230&&q.z<K.zs+70)continue;if(!K.free(q.x,q.z,24))continue;K.abs('pinland',q.x,q.z,rnd(0,360),rnd(.95,1.45),-.3);}hipTrees(K,MOBILE?26:44,'pinland',[-200,200,-R0*.55,R0*.4,36],13,19);}},
 pau:{pano:'pyrenees',b(K){hipBase(K,'region',{seat:0x2c5a96,mur:0xe9dcc0,bg:'#f7f1e2',fg:'#1d3f7a',flags:['#1d4f91','#f2c230','#ffffff']});for(let i=0;i<6;i++)K.put('longere',K.e0-110-i*34,40+(i%3)*16,rnd(-15,15),1.15);K.put('bastide',K.e1+130,56,0,1.2);
   hipTrees(K,MOBILE?22:36,'oak',[-560,560,-(R0+TRACK_W+190),-(R0+TRACK_W+40),24],8,14);hipTrees(K,MOBILE?12:22,'oak',[-560,560,K.zs+80,K.zs+150],11,18);hipTrees(K,8,'poplar',[-300,300,-R0*.5,R0*.3,46],12,16);}},
 pornichet:{pano:'mer',b(K){hipBase(K,'moderne',{seat:0x2f9a8f,off:21,flags:['#1d6fb8','#ffffff','#e2574c']});hipTrees(K,MOBILE?60:110,'pin',[-420,420,K.zs+82,K.zs+150],10,15);for(let i=0;i<5;i++)K.put('longere',K.e1+100+i*30,70,rnd(-10,10),1);
   /* marais salants, de l'autre côté de la piste */const M=new THREE.MeshLambertMaterial({color:0x86a6b4}),z0=-(R0+TRACK_W+46),L=[];for(let i=0;i<11;i++)for(let j=0;j<5;j++)L.push([-330+i*62,z0-j*46]);const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(56,40),M,L.length),m=new THREE.Matrix4();let k=0;for(const [x,z] of L){if(!K.free(x,z,52))continue;m.makeRotationX(-Math.PI/2);m.setPosition(x,terrainH(x,z)+.35,z);im.setMatrixAt(k++,m);}im.count=k;im.computeBoundingSphere();K.g.add(im);
   hipTrees(K,MOBILE?40:80,'pin',[-460,460,z0-330,z0-240],9,14);hipTrees(K,MOBILE?16:28,'pin',[-300,300,z0-20,z0+16,24],8,12);}},
 borely:{pano:'provence',b(K){hipBase(K,'medit',{bg:'#f6efdf',fg:'#1d4f91',flags:['#1d8fd0','#ffffff','#f2c230']});K.put('chateau',K.e0-120,70,0,1);hipTrees(K,MOBILE?50:90,'pin',[-420,420,K.zs+72,K.zs+140],10,15);hipTrees(K,MOBILE?26:44,'pin',[-420,420,-(R0+TRACK_W+190),-(R0+TRACK_W+36),20],9,13);hipTrees(K,MOBILE?10:16,'pin',[-420,-250,-200,150,20],9,13);hipTown(K,['imm3','bastide','imm1'],[150,520,K.zs+130,K.zs+210],52,46);}},
 vivaux:{pano:'provhills',b(K){hipBase(K,'region',{seat:0x2f7fb8,bg:'#f2f2ee',fg:'#8a1f2b',flags:['#1d8fd0','#ffffff','#c8102e']});hipTown(K,['imm1','imm2','imm3','imm2'],[-460,460,K.zs+78,K.zs+210],46,44);hipTown(K,['imm2','imm1','imm3'],[-420,420,-(R0+TRACK_W+190),-(R0+TRACK_W+60)],50,46);hipTown(K,['imm3','imm1'],[-520,-270,-190,K.zs],54,52);hipTown(K,['imm2','imm3'],[270,520,-190,K.zs],54,52);hipTrees(K,MOBILE?22:40,'pin',[-330,330,-(R0+TRACK_W+56),K.zs+60,22],8,12);}},
 compiegne:{pano:'bocage',b(K){hipBase(K,'normand',{seat:0x7a2432,toit:0x4f5b66,mur:0xd9b9a0,bois:0x4a4038,bg:'#f4eddb',flags:['#1f5b3a','#ffffff','#c9a24a']});K.put('chateau',K.e0-150,92,0,.8);OAKB(K,MOBILE?26:44);hipTrees(K,MOBILE?14:26,'oak',[-260,260,-R0*.45,R0*.25,38],9,15);}},
 fontainebleau:{pano:'bocage',b(K){hipBase(K,'campagne',{t:-14,ail:58,bg:'#f5efdf',flags:['#1f5b3a','#ffffff','#7a1f2b']});for(const s of [-1,1])hipStand(K,'campagne',K.t+s*60,20,{name:''});for(let i=0;i<(MOBILE?30:54);i++){const p=Math.random()*LAP,inn=i%3===0,q=trackPos(p,inn?-rnd(38,60):TRACK_W+rnd(10,22));if(q.z>R0&&!inn&&Math.abs(q.x-K.X(-20))<190)continue;K.abs('rochers',q.x,q.z,rnd(0,360),rnd(.7,1.5),-.4);}hipTrees(K,MOBILE?26:44,'pinland',[-420,420,K.zs+74,K.zs+130],14,20);for(let i=0;i<(MOBILE?46:80);i++){const q=trackPos(Math.random()*LAP,TRACK_W+rnd(17,30));if(q.z>R0&&Math.abs(q.x-K.X(-20))<200)continue;K.abs('pinland',q.x,q.z,rnd(0,360),rnd(.9,1.4),-.3);}hipTrees(K,MOBILE?12:22,'oak',[-330,330,-R0*.4,R0*.2,34],8,13);for(let i=0;i<14;i++){const x=rnd(-300,300),z=rnd(-R0*.4,R0*.2);if(K.free(x,z,34))K.abs('rochers',x,z,rnd(0,360),rnd(.4,.9),-.6);}}},
 bordeaux:{pano:'ville',b(K){hipBase(K,'belle',{seat:0x7a2432,mur:0xdccba6,bg:'#f4ecd8',fg:'#6b1f2b',flags:['#6b1f2b','#ffffff','#1d3f7a']});K.put('bastide',K.e0-90,44,0,1.35);K.put('bastide',K.e0-140,58,20,1.2);hipTown(K,['imm3','bastide','longere','imm1'],[-460,460,K.zs+120,K.zs+205],46,42);OAKB(K);hipTrees(K,MOBILE?10:18,'oak',[-200,200,-R0*.5,R0*.35,38],8,12);}}};

/* ================= Intérieur de la piste : étangs, golf, haies, massifs fleuris, tour d'arrivée ================= */
function hipIn(K,o){const V=K.V,m0=V.dual?46:V.obst?62:26,hx=ST/2+R0*.35,hz=R0-14,g=K.g,used=[],R=seeded(V.id.length*97+V.id.charCodeAt(0)*13+V.id.charCodeAt(1));
  const rr=(a,b)=>a+(b-a)*R(),spot=(rad,z0,z1)=>{for(let k=0;k<90;k++){const x=rr(-hx,hx),z=rr(z0,z1);if(!K.free(x,z,m0+rad*.8))continue;if(window.__aprOK&&!window.__aprOK(x,z))continue;if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<u[2]+rad+6))continue;used.push([x,z,rad]);return [x,z];}return null;};
  const plate=(x,z,a,b,rot,col,dy,water)=>{const S=[],n=40,f=rr(0,6);for(let i=0;i<n;i++){const t=i/n*6.2832,k=1+.16*Math.sin(2*t+f)+.09*Math.sin(3*t+f*2);S.push(new THREE.Vector2(Math.cos(t)*a*k,Math.sin(t)*b*k));}const q=new THREE.ShapeGeometry(new THREE.Shape(S));q.rotateX(-Math.PI/2);q.rotateY(rot);
     const y0=terrainH(x,z)+dy,P=q.attributes.position;if(!water)for(let i=0;i<P.count;i++)P.setY(i,terrainH(x+P.getX(i),z+P.getZ(i))+dy-y0);q.computeVertexNormals();
     const e=new THREE.Mesh(q,water?new THREE.MeshStandardMaterial({color:LINH(col),roughness:.14,metalness:.25,envMap:ENVT,envMapIntensity:.55,depthWrite:false}):new THREE.MeshLambertMaterial({color:LINH(col),depthWrite:false}));e.renderOrder=water?-1.5:dy>.075?-1.8:-2;e.material.userData.graded=1;e.position.set(x,y0,z);e.receiveShadow=true;g.add(e);return y0;};
  const boxes=(L,geo,col)=>{if(!L.length)return;const im=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:0xffffff}),L.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),S=new THREE.Vector3();im.material.userData.graded=1;im.userData.graded=1;L.forEach((e,i)=>{P.set(e[0],e[1],e[2]);Q.setFromAxisAngle(_ty,e[3]||0);S.set(e[4],e[5],e[6]);im.setMatrixAt(i,M.compose(P,Q,S));im.setColorAt(i,LINH(e[7]!=null?e[7]:col));});im.computeBoundingSphere();g.add(im);};
  /* étang : berge plus claire, eau, roseaux, arbres au bord */
  for(let i=0;i<(o.lac||0);i++){const a=Math.min(o.lacR||46,ST*.16),b=Math.min(a*.5,R0*.3),p=spot(a,-hz*.7,hz*.55);if(!p)continue;const rot=rr(-.25,.25);plate(p[0],p[1],a+3,b+3,rot,0x6d6a45,.05);plate(p[0],p[1],a,b,rot,0x4d7488,.10,1);const L=[];for(let k=0;k<70;k++){const t=rr(0,6.28),x=p[0]+Math.cos(t)*(a+rr(0,4)),z=p[1]+Math.sin(t)*(b+rr(0,4));L.push([x,terrainH(x,z)+.55,z,rr(0,3),rr(.5,1.6),rr(.8,1.7),rr(.4,1),[0x5d6b2c,0x77803a,0x4a5c28][k%3]]);}boxes(L,new THREE.ConeGeometry(.5,1,5),0x5d6b2c);for(let k=0;k<(MOBILE?3:5);k++){const t=rr(2.6,6.4),x=p[0]+Math.cos(t)*(a+10),z=p[1]-Math.abs(Math.sin(t))*(b+10);if(K.free(x,z,m0))K.abs(o.arbre||'oak',x,z,rr(0,360),(o.arbre==='pin'||o.arbre==='pinland')?rr(.7,1):rr(7,11),-.3);}}
  /* golf : greens clairs, bunkers, drapeaux */
  if(o.golf){const D=[];for(let i=0;i<o.golf;i++){const p=spot(20,-hz*.8,hz*.75);if(!p)continue;plate(p[0],p[1],15,10,rr(0,3),0x5f9a3c,.07);for(let k=0;k<3;k++){const t=rr(0,6.28);plate(p[0]+Math.cos(t)*19,p[1]+Math.sin(t)*13,rr(3.5,6),rr(2,3.4),rr(0,3),0xdccb9c,.08);}const y=terrainH(p[0],p[1]);D.push([p[0],y+1.5,p[1],0,.07,3,.07,0xf5f5f0],[p[0]+.5,y+2.6,p[1],0,1,.65,.05,0xd23b34]);}boxes(D,new THREE.BoxGeometry(1,1,1),0xffffff);}
  /* haies taillées et massifs fleuris de part et d'autre du poteau, face aux tribunes */
  {const L=[],F=[],HD=[],zf=-(V.dual?37:V.obst?31:15),cf=o.fleurs||[0xc9455a,0xe9b63f,0xf0ece4,0x8a5aa8];for(const s of [-1,1])for(let i=0;i<4;i++){const u=s*(22+i*19),t=trackPos(FINISH_P+u,zf),y=terrainH(t.x,t.z),ry=Math.atan2(-t.hz,t.hx);if(!K.free(t.x,t.z,-zf-4)||window.__aprOK&&[-8,0,8].some(d=>!window.__aprOK(t.x+t.hx*d,t.z+t.hz*d)))continue;HD.push([t.x,t.z,13,ry,.95,3.4]);for(let k=0;k<46;k++){const q=rr(-6,6),w=rr(-1.35,1.35),c=Math.cos(ry),sn=Math.sin(ry),b=Math.floor((q+6)/3);F.push([t.x+q*c+w*sn,y+1.0,t.z-q*sn+w*c,rr(0,3),rr(.4,.7),rr(.3,.5),rr(.4,.7),cf[(b+i)%cf.length]]);}}
   {const h=hipHedge(HD,3);if(h)g.add(h);}boxes(F,new THREE.IcosahedronGeometry(.6,0),0xffffff);}
  /* haies de séparation au milieu de la pelouse */
  {const L=[];for(let i=0;i<(o.haies==null?7:o.haies);i++){const p=spot(14,-hz*.85,hz*.7);if(!p)continue;L.push([p[0],p[1],rr(18,30),rr(-.12,.12),rr(1.5,1.9),rr(1.6,2)]);}const h=hipHedge(L,7);if(h)g.add(h);}
  for(let i=0;i<(o.bois||0);i++){const p=spot(16,-hz*.85,hz*.45);if(!p)continue;const n=MOBILE?2:4;for(let k=0;k<n;k++){const x=p[0]+rr(-11,11),z=p[1]+rr(-8,8);if(K.free(x,z,m0)&&(!window.__aprOK||window.__aprOK(x,z)))K.abs(o.arbre||'oak',x,z,rr(0,360),(o.arbre==='pin'||o.arbre==='pinland')?rr(.65,1.05):rr(7,12),-.3);}}
  /* la tour blanche du jeu laisse la place à une vraie tour d'arrivée */
  if(DC.M.arrivee){const t=trackPos(FINISH_P,-16);for(const c of VG.children)if(c.type==='Group'&&Math.abs(c.position.x-(t.x-6))<.6&&Math.abs(c.position.z-t.z)<.6)c.visible=false;let q=null;for(const d of [0,8,16,24,34,46]){q=trackPos(FINISH_P+DIR*d,V.dual?-37:-16);if(!window.__aprOK||[-10,-6,-2].every(u=>window.__aprOK(q.x+u*DIR,q.z)&&window.__aprOK(q.x+u*DIR,q.z+4)))break;}K.abs('arrivee',q.x-6*DIR,q.z,180,1,-.1);}}
const HIN={enghien:{bois:3},chantilly:{bois:3,lac:1,haies:9},deauville:{haies:10,bois:2,fleurs:[0xf0ece4,0xc9455a,0xf0ece4,0x3f69b0]},cagnes:{lac:1,arbre:'pin',bois:3,fleurs:[0xe07a2e,0xe9b63f,0xc9455a,0xf0ece4]},auteuil:{lac:1,bois:3},saintcloud:{golf:7,lac:1,bois:4},nantes:{golf:4,bois:3},montdemarsan:{bois:3,arbre:'pinland',lac:1},pau:{lac:1,bois:4},pornichet:{lac:1,bois:3,arbre:'pin'},borely:{bois:3,arbre:'pin',golf:3},vivaux:{golf:2,arbre:'pin',bois:2,haies:3},compiegne:{golf:8,bois:4},fontainebleau:{bois:4,haies:4},bordeaux:{golf:7,lac:1,bois:3},longchamp:null};

/* ================= Hippodromes de trot =================
   horizon, herbe ou sable, tribunes et village. Les lieux déjà faits à la main (Vincennes pour l'horizon, Montmirail, Vibraye, Écommoy, Sablé, Le Mans, Laval) gardent leurs bâtiments. */
const HTK={montmirail:1,vibraye:1,ecommoy:1,sablesarthe:1,lemans:1,laval:1};
/* [tribune, couleurs, horizon, alentours, intérieur] */
const TV={
 paris:['vincennes',{off:20,seat:0x34506b,tents:0},null,'chenes',null],
 enghien:['moderne',{off:21,seat:0x2f6b4a,mur:0xe9e4d8},'ville','ville chenes',{bois:2}],
 cagnes:['moderne',{off:24,seat:0x2f6fae},'azur','ville pins marina',{arbre:'pin',bois:3}],
 marseille:['medit',{},'provence','pins chateau villesud',{arbre:'pin',bois:3}],
 bordeaux:['belle',{seat:0x7a2432,mur:0xdccba6},'ville','ville chenes',{golf:4,bois:3}],
 caen:['pierre',{seat:0x2f6b4a,mur:0xe6d6ae},'ville','eglise ville chenes',{bois:3}],
 cabourg:['normand',{seat:0x8a2c3a},'mer','longeres chenes',{bois:2}],
 lisieux:['normand',{},'collines','longeres eglise',{bois:3}],
 vire:['campagne',{ail:58,seat:0x2f5f8a,bois:0x2b4f7a},'collines','ferme eglise',{bois:3}],
 argentan:['campagne',{ail:58,seat:0x9a3a30},'bocage','ferme eglise',{bois:4}],
 graignes:['campagne',{ail:58,bois:0x8a3a2e},'bocage','ferme eglise',{lac:1,bois:3}],
 cherbourg:['region',{seat:0x2c5a96},'mer','longeres phare',{bois:2}],
 montstmichel:['campagne',{ail:58,bois:0x35506b,seat:0x2f5f8a},'mer','longeres phare',{lac:1}],
 saintbrieuc:['region',{seat:0x2f8f86},'mer','longeres phare',{bois:3}],
 saintmalo:['region',{seat:0x2c5a96,mur:0xc9c3b6},'mer','longeres phare eglise',{lac:1}],
 pornichet:['moderne',{off:21,seat:0x2f9a8f},'mer','pins longeres',{arbre:'pin',lac:1,bois:2}],
 sablesdolonne:['medit',{seat:0x2c6fae,toit:0xb9694a},'mer','pins phare',{arbre:'pin',bois:3}],
 chatelaillon:['medit',{seat:0xe0a23a},'mer','phare villesud',{arbre:'pin',lac:1}],
 maure:['campagne',{ail:58,bois:0x31614a},'bocage','ferme pinland',{bois:3,arbre:'pinland'}],
 nantes:['region',{seat:0x2f7a4a},'ville','ville chenes',{golf:4,bois:3}],
 angers:['beton',{seat:0x2c5a96},'ville','ville chenes',{bois:4}],
 chartres:['region',{seat:0xb58a2e},'ville','eglise ville',{bois:3}],
 chateaubriant:['region',{seat:0x9a3a30},'bocage','ferme eglise',{bois:4}],
 meslay:['campagne',{ail:58,seat:0x9a3a30,bois:0x7a2e28},'bocage','ferme eglise',{bois:3}],
 craon:['region',{seat:0x2f6b4a},'bocage','ferme eglise chenes',{bois:5}],
 erbray:['campagne',{},'bocage','ferme eglise',{bois:4}],
 mauquenchy:['region',{seat:0x2c5a96,mur:0xb9705a},'collines','ferme eglise',{bois:3}],
 lacapelle:['region',{seat:0x9a3a30,mur:0xb9705a},'collines','ferme eglise',{bois:3}],
 amiens:['belle',{seat:0x2f6b4a},'ville','eglise ville',{bois:3}],
 croise:['beton',{seat:0xb8432f},'ville','ville',{bois:3}],
 reims:['pierre',{seat:0x2f6b4a},'collines','eglise ville',{bois:3}],
 nancy:['beton',{seat:0x9a3a30},'collines','ville',{bois:3}],
 strasbourg:['normand',{seat:0x8a2c3a,toit:0x9a4a32},'collines','ferme eglise',{bois:4}],
 divonne:['pierre',{seat:0x24457a,mur:0xeee6d4},'alpes','chenes longeres',{bois:3}],
 aixlesbains:['belle',{seat:0x24457a,mur:0xeadfc6},'alpes','chenes bastides',{bois:3}],
 feurs:['region',{seat:0x2f7a4a,mur:0xe6cfa4},'collines','ferme eglise',{bois:3}],
 saintgalmier:['campagne',{ail:58,bois:0x7a2e28},'collines','ferme eglise',{bois:4}],
 lyonsoie:['beton',{seat:0x9a3a30},'ville','ville',{bois:3}],
 lyon:['moderne',{off:22,seat:0x9a3a30},'collines','ville',{bois:3}],
 vichy:['belle',{seat:0x2f6b4a,mur:0xf0e6cc},'collines','chenes ville',{lac:1,bois:4}],
 moulins:['belle',{seat:0x8a2c3a},'bocage','eglise ferme',{bois:3}],
 agen:['medit',{seat:0x9a3a30},'collines','bastides',{bois:3}],
 beaumont:['medit',{seat:0xc98a2e,mur:0xe6b896},'collines','bastides eglise',{bois:3}],
 toulouse:['medit',{seat:0x9a3a30,mur:0xd99a7c},'ville','villesud',{bois:3}],
 solvalla:['moderne',{off:22,seat:0x2c5a96},'ville','ville pinland',{arbre:'pinland',bois:3}],
 aby:['region',{seat:0x2c5a96},'collines','pinland',{arbre:'pinland',bois:4}],
 meadowlands:['moderne',{off:22,seat:0x24457a},'ville','ville',{lac:1,bois:3}],
 bjerke:['region',{seat:0x9a3a30},'collines','pinland',{arbre:'pinland',bois:3}],
 jarlsberg:['campagne',{ail:58,seat:0x8a2c3a,bois:0x8a2f24},'collines','pinland ferme',{arbre:'pinland',bois:4}],
 agnano:['medit',{seat:0x2f7fb8},'provhills','villesud pins',{arbre:'pin',bois:3}],
 vinovo:['moderne',{off:22,seat:0x2f6b4a},'alpes','ville',{bois:3}],
 mariendorf:['pierre',{seat:0x2f6b4a,mur:0xb9705a},'ville','ville chenes',{bois:4}],
 karlshorst:['belle',{seat:0x2f6b4a},'ville','ville chenes',{bois:4}],
 mons:['beton',{seat:0x2f6b4a},'collines','eglise ville',{lac:1,bois:3}]};
const HTV=V=>!!(V&&!V.galop&&!HMG&&V.id!=='longchamp');
/* le jeu appelait une fonction absente (personnes assises) et arrêtait là la fête de campagne : pique-niques, jeux et manèges reviennent */
if(typeof seatedMesh==='undefined')window.seatedMesh=L=>crowdMesh(L.map(e=>[e[0],e[1],e[2],e[5]*.95,.25]));
/* village derrière les tribunes, selon les mots du tableau */
function hipAround(K,w){const T=w.split(' '),h=x=>T.includes(x),a=Math.min(K.X(-480),K.X(480)),b=Math.max(K.X(-480),K.X(480));
  if(h('ville'))hipTown(K,['imm3','imm1','longere','imm2','imm1'],[a,b,K.zs+120,K.zs+205],54,46);
  if(h('villesud'))hipTown(K,['imm3','bastide','imm1','bastide'],[a,b,K.zs+110,K.zs+190],52,44);
  if(h('bastides'))hipTown(K,['bastide'],[a,b,K.zs+92,K.zs+170],60,42,1.1);
  if(h('longeres'))for(let i=0;i<8;i++)K.put('longere',(i%2?K.e1+112:K.e0-116)+(i%2?1:-1)*(i>>1)*32,46+(i%3)*15,rnd(-14,14),1.1);
  if(h('ferme')){K.put('grange',K.e1+130,64,rnd(-12,12),1.1);K.put('longere',K.e1+165,48,8,1.1);K.put('grange',K.e0-150,70,-10,1);K.put('longere',K.e0-120,52,4,1);}
  if(h('eglise')){const x=K.e0-215,o=112;K.put('eglise',x,o,160,1.25);for(let i=0;i<9;i++)K.put('longere',x+rnd(-70,70),o+rnd(-34,40)+(Math.abs(i-4)<1?30:0),rnd(0,180),1);}
  if(h('phare'))K.abs('phare',K.X(300)*.9,-(R0+TRACK_W+150),0,1.25,-.2);
  if(h('marina'))K.abs('marina',500,-(R0+TRACK_W+250),-6,.88,0);
  if(h('chateau'))K.put('chateau',K.e0-120,72,0,1);
  if(h('chenes'))OAKB(K);
  if(h('pins')){hipTrees(K,MOBILE?26:50,'pin',[a,b,K.zs+74,K.zs+118],9,14);hipTrees(K,MOBILE?20:36,'pin',[a,b,-(R0+TRACK_W+150),-(R0+TRACK_W+36),20],9,13);}
  if(h('pinland')){const n=MOBILE?110:180;for(let i=0;i<n;i++){const q=trackPos(Math.random()*LAP,TRACK_W+rnd(22,60));if(q.z>R0&&Math.abs(q.x-K.X(K.t))<200)continue;if(K.free(q.x,q.z,20))K.abs('pinland',q.x,q.z,rnd(0,360),rnd(.9,1.35),-.3);}}}
/* au trot, la route de la voiture ne se confond pas avec la piste : stabilisé clair à côté d'une piste sombre ou grise, goudron foncé ailleurs */
const DARKS={machefer:1,cendree:1,gravier:1,sablegris:1};
function trotRoad(V){const rd=carRoad();if(!rd||!DARKS[V.surf])return;const m=hipMat('sable',4.8,-1,{c:[206,184,146],k:.34,path:0});rd.material=m;}
/* pistes : même matière partout où le jeu avait mis la sienne (piste, dégagement, petite piste, aire de volte) */
function trotTrack(V){const trk=VG.children.find(o=>o.isMesh&&o.material&&o.material.userData&&o.material.userData.trk&&!o.material.userData.hipT);if(!trk)return;const old=trk.material,map=old.map,S=SURF[V.surf]||SURF.sable,kind=S.grass?'herbe':'sable',C={},dead=new Set();
  for(const o of VG.children){const m=o.material;if(!o.isMesh||!m||m.map!==map)continue;const P=o.geometry.attributes.position,ap=m.polygonOffsetFactor===-3,w=ap?17:Math.round(Math.hypot(P.getX(1)-P.getX(0),P.getZ(1)-P.getZ(0))*10)/10,k=w+'|'+m.polygonOffsetFactor+'|'+m.side;if(!C[k])C[k]=hipMat(kind,w,m.polygonOffsetFactor,{c:V.surf==='rouge'?[178,86,62]:S.d,k:V.surf==='machefer'?.30:.30,side:m.side,path:V.track||ap||w<8?0:1});if(V.night)C[k].color.setHex(0xffffff);dead.add(m);o.material=C[k];}
  for(const m of dead)m.dispose();if(map&&!(map.userData&&map.userData.keep))map.dispose();}
const MOODC={golden:0xffe7cb,overcast:0xc3c9ce,night:0x26304c,sunny:0xffffff};
function trotDress(V){if(!HTV(V)||!VG||VG.userData.hipTr)return;VG.userData.hipTr=1;trotRoad(V);trotTrack(V);const T=TV[V.id];
  /* boules pâles derrière la tribune (Montmirail) : de vrais arbres à la place */
  if(RT.ok&&RT.geo.oak){const B=[],tr=[];VG.traverse(o=>{if(o.type==='Group'&&o.children.length>5&&o.children.filter(c=>c.geometry&&c.geometry.type==='IcosahedronGeometry').length>5)B.push(o);});for(const o of B){o.visible=false;o.updateWorldMatrix(true,false);const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);tr.push([p.x,p.y,p.z]);}
    if(tr.length){const im=new THREE.InstancedMesh(hipLeaf('oak'),RT.mat,tr.length),M=new THREE.Matrix4();tr.forEach((p,i)=>{const h=15+i*1.7;M.makeRotationY(i*2.1);M.scale(new THREE.Vector3(h,h,h));M.setPosition(p[0],p[1]-.3,p[2]);im.setMatrixAt(i,M);});im.userData.graded=1;im.computeBoundingSphere();VG.add(im);}}
  const pano=PANO[V.id]?null:T?T[2]:V.sea?'mer':V.mount?'alpes':V.city?'ville':'bocage';
  if(pano){const nt=V.night||V.mood==='night';VG.add(hipPano(pano,nt?MOODC.night:MOODC[V.mood]||0xffffff));VG.userData.hipPano=1;
    /* cônes de montagne et cubes de ville du jeu : l'horizon peint les remplace */
    for(const c of VG.children){const g=c.geometry;if(!g||!g.parameters)continue;if(g.type==='ConeGeometry'&&g.parameters.height>40)c.visible=false;if(c.isInstancedMesh&&g.type==='BoxGeometry'&&c.count===90&&V.city&&!V.track)c.visible=false;}
    if(!nt){scene.fog.near=Math.max(scene.fog.near,240);scene.fog.far=Math.max(scene.fog.far,1350);if(V.mood!=='golden'&&V.mood!=='overcast')scene.fog.color.setHex(0xcbd8df);}}
  /* bosquets du jeu posés sur l'aire de volte, là où les chevaux tournent : retirés */
  if(window.__aprOK)for(const o of VG.children){const m=o.material;if(!o.isMesh||o.isInstancedMesh||!m||!m.isMeshLambertMaterial||m.alphaTest!==.5||!o.geometry.index)continue;const P=o.geometry.attributes.position,A=o.geometry.index.array,O=[];for(let k=0;k<A.length;k+=6){const a=A[k],b=A[k+1];if(window.__aprOK((P.getX(a)+P.getX(b))/2,(P.getZ(a)+P.getZ(b))/2))for(let j=0;j<6;j++)O.push(A[k+j]);}if(O.length<A.length)o.geometry.setIndex(O);}
  /* nuages détaillés du galop, éteints en nocturne */
  try{const ct=galCloudTex(),nt=V.night||V.mood==='night';scene.traverse(o=>{if(o.isSprite&&o.material&&!o.material.fog&&o.scale.x>150){o.material.map=ct;o.material.color.setHex(nt?0x1d2436:0xffffff);o.material.needsUpdate=true;}});}catch(e){}
  if(T&&!HTK[V.id]){if(DC.st===2)hipDecor(V);else decLoad();}}

function hipDecor(V){const tr=HTV(V),T=tr&&!HTK[V.id]&&TV[V.id];if(DC.st!==2||!VG||VG.userData.hipDec||!(T||V.hip&&DECOR[V.hip]))return;VG.userData.hipDec=1;const D=T?{b(K){hipBase(K,T[0],Object.assign({tents:2,pes:1},T[1]));if(T[1].ail)for(const s of [-1,1])hipStand(K,T[0],K.t+s*60,20,Object.assign({},T[1],{name:''}));hipAround(K,T[3]);if(T[4])hipIn(K,T[4]);}}:DECOR[V.hip];
  /* tribune et bâtiments génériques remplacés */
  const zr=R0+TRACK_W+3,bb=new THREE.Box3();VG.updateMatrixWorld(true);for(const c of VG.children){bb.setFromObject(c);if(bb.isEmpty())continue;if(bb.min.z>zr&&bb.max.x-bb.min.x<700&&bb.max.y>1.5)c.visible=false;}
  const g=new THREE.Group();g.name='hippo';VG.add(g);const K=hipKit(V,g);K.y0=terrainH(K.X(-20),K.Z(22))+.32;
  /* esplanade devant et sous les tribunes */
  {const w=330,m=new THREE.Mesh(new THREE.PlaneGeometry(w,46),new THREE.MeshLambertMaterial({color:0x4f483b}));m.material.userData.graded=1;m.rotation.x=-Math.PI/2;m.position.set(K.X(-10),K.y0-.03,K.Z(13+23));m.receiveShadow=true;g.add(m);}
  try{D.b(K);if(!T&&HIN[V.hip])hipIn(K,HIN[V.hip]);}catch(e){console.warn('décor '+V.id,e);}K.flush();VG.userData.K=K;
  g.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix();});g.updateMatrixWorld(true);}

function hipStrip(o0,o1,y,step,uLen){const n=Math.round(LAP/step),st=LAP/n,P=[],U=[],N=[],I=[];for(let i=0;i<=n;i++){const p=i*st,a=trackPos(p,o0),b=trackPos(p,o1);P.push(a.x,y+a.y,a.z,b.x,y+b.y,b.z);N.push(0,1,0,0,1,0);U.push(p/uLen,0,p/uLen,1);if(i<n){const k=i*2;o1>o0?I.push(k,k+1,k+2,k+1,k+3,k+2):I.push(k,k+2,k+1,k+1,k+2,k+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
/* deuxième piste, à l'intérieur : on voit l'autre surface depuis celle où l'on court */
const IN0=-13,IN1=-31;
function hipInner(V){
  /* bosquets du jeu tombés sur cette deuxième piste : retirés (un arbre = deux panneaux croisés, 12 indices) */
  for(const o of VG.children){const m=o.material,g=o.geometry;if(!o.isMesh||!m||!m.isMeshLambertMaterial||m.alphaTest!==.5||!m.map||!g.index||o.isInstancedMesh||g.attributes.position.count%8)continue;
    const C=[];for(let p=0;p<LAP;p+=8){const t=trackPos(p,(IN0+IN1)/2);C.push(t.x,t.z);}
    const P=g.attributes.position,A=g.index.array,K=[];for(let i=0;i+11<A.length;i+=12){const a=A[i],x=(P.getX(a)+P.getX(a+1))/2,z=(P.getZ(a)+P.getZ(a+1))/2;let ok=true;for(let c=0;c<C.length;c+=2)if(Math.hypot(C[c]-x,C[c+1]-z)<17){ok=false;break;}if(ok)for(let k=0;k<12;k++)K.push(A[i+k]);}g.setIndex(K);}
  const psf=V.surf!=='psf',m=hipMat(psf?'psf':'herbe',IN0-IN1,-1),g=hipStrip(IN0,IN1,.07,3,14);const s=new THREE.Mesh(g,m);s.receiveShadow=true;VG.add(s);
  const vg=VG.children.find(o=>o.material&&o.material.polygonOffsetFactor===-1&&o.material.map&&!o.material.userData.hipT);
  if(vg){const e=new THREE.Mesh(hipStrip(IN0+.1,-6.3,.06,4,10),vg.material);VG.add(e);}
  const wm=SM({color:0xf7f7f3,roughness:.4}),M=new THREE.Matrix4();for(const off of [IN0+.9,IN1-.6]){const pts=[];for(let p=0;p<LAP;p+=9){const t=trackPos(p,off);pts.push(new THREE.Vector3(t.x,t.y+1.02,t.z));}
    VG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),pts.length,.06,4,true),wm));const n=Math.floor(LAP/6),im=new THREE.InstancedMesh(new THREE.BoxGeometry(.08,1,.08),wm,n);for(let i=0;i<n;i++){const t=trackPos(i*6,off);M.makeTranslation(t.x,t.y+.5,t.z);im.setMatrixAt(i,M);}VG.add(im);}
  /* talus jusqu'au terrain */
  {const n=Math.round(LAP/6),P=[],I=[];for(let i=0;i<=n;i++){const p=i*LAP/n,a=trackPos(p,IN1),b=trackPos(p,IN1-9);P.push(a.x,a.y+.06,a.z,b.x,terrainH(b.x,b.z)+.02,b.z);if(i<n){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2);}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();
   const sl=VG.children.find(o=>o.material&&o.material.userData.slope);if(sl){const o=new THREE.Mesh(q,sl.material);o.renderOrder=-3;o.receiveShadow=true;VG.add(o);}}}

/* route intérieure de la voiture suiveuse : bande posée à l'intérieur de la corde, large de 4,8 m */
function carRoad(){return VG.children.find(o=>{const m=o.material;if(!o.isMesh||o.isInstancedMesh||!m||m.polygonOffsetFactor!==-1||!m.map&&!(m.userData&&m.userData.hipT))return false;const P=o.geometry.attributes.position;if(!P||P.count<100)return false;const t=trackPos(0,-11.2),u=trackPos(0,-6.4);return Math.hypot(P.getX(0)-t.x,P.getZ(0)-t.z)<.3&&Math.hypot(P.getX(1)-u.x,P.getZ(1)-u.z)<.3;});}
function hipTrack(V){const rd=carRoad();const psf=V.surf==='psf';let trk=null,vg=null,road=null;
  for(const o of VG.children){const m=o.material;if(!o.isMesh||!m||o.isInstancedMesh)continue;if(m.userData&&m.userData.trk&&!trk)trk=o;else if(m.polygonOffsetFactor===-1&&m.map){if(o===rd)road=o;else if(!vg)vg=o;}}
  if(trk){const old=trk.material;trk.material=hipMat(psf?'psf':'herbe',TRACK_W+1.6);if(old.map)old.map.dispose();old.dispose();}
  /* la petite route noire du trot n'existe pas au galop : herbe à la place */
  if(road){const old=road.material;VG.remove(road);road.geometry.dispose();if(old.map&&(!vg||old.map!==vg.material.map))old.map.dispose();old.dispose();}
  if(V.dual&&!V.track)hipInner(V);else if(V.obst&&!V.track)hipFences();}

{const b0=buildVenue;buildVenue=function(V){const flat=V&&(V.hip||HTV(V)&&TV[V.id]&&!HTK[V.id])&&(V.sea||V.palms||V.pines),ok=RT.ok;/* sans rideau de bois, le jeu planterait 170 arbres 3D très lourds et des arbres plats : ceux du décor les remplacent */const pt=plantTrees;if(flat){RT.ok=false;plantTrees=(g,c,...a)=>c===3?pt(g,c,...a):null;}let r;try{r=b0(V);}finally{RT.ok=ok;plantTrees=pt;}if(HTV(V)){try{trotDress(V);}catch(e){console.warn('trot',e);}return r;}if(!V||!V.galop||(V.id==='longchamp'&&!HMG))return r;
   try{hipTrack(V);if(V.hip){const D=DECOR[V.hip];scene.fog.color.setHex(0xcbd8df);scene.fog.near=260;scene.fog.far=1500;if(D&&D.pano)VG.add(hipPano(D.pano));if(DC.st===2)hipDecor(V);else decLoad();}}catch(e){console.warn('hippodrome',e);}return r;};}
/* le décor du jeu rallume des collines génériques au premier départ : on les cache derrière un vrai horizon */
{const e0=galEnv;galEnv=function(){e0();if(VENUE&&VENUE.hip&&DECOR[VENUE.hip]&&DECOR[VENUE.hip].pano)for(const o of window.__ridges||[])o.visible=false;};}
/* chaque image : brins d'herbe ; mottes de gazon projetées aussi sur l'herbe */
{const c0=clodTick;clodTick=function(dt){const h=G&&G.gal&&G.venue&&G.venue.surf==='herbe'&&HMG;if(h){const S=SURF.herbe;S.grass=false;try{c0(dt);}finally{S.grass=true;}if(clod.mesh&&clod.mesh.material.uniforms&&clod.mesh.material.uniforms.col)clod.mesh.material.uniforms.col.value.set(0x3a3a1c);if(dust&&dust.mesh)dust.mesh.visible=false;}else{c0(dt);if(dust&&dust.mesh)dust.mesh.visible=true;if(G&&G.gal&&HMG&&clod.mesh.material.uniforms&&clod.mesh.material.uniforms.col)clod.mesh.material.uniforms.col.value.set(0x9a8c76);}
   try{tuftTick();}catch(e){if(!TF.err){TF.err=1;console.warn('brins',e);}}};}

/* pas de voiture suiveuse au galop (plat, haies, steeple) : ni affichée, ni chargée ; elle reste au trot */
if(HMG){buildVan=function(){const g=new THREE.Group();g.userData.wings=[];return g;};placeCtrlCar=function(){if(ccar)ccar.visible=false;};if(ccar)ccar.visible=false;}

/* ================= Programme du jour et choix de l'hippodrome ================= */
const HSURF=V=>V.surf==='psf'?'PSF':'HERBE',HNAME=V=>V.n;
/* le départ doit tomber dans une ligne droite, avec un peu de place devant */
function hipOkD(V,D){if(V.track)return true;const L=2*(V.st+V.tu),run=V.run||(V.right?V.st-trackInfo(V).F:trackInfo(V).F),r=((D%L)+L)%L,ro=V.st-run;return (r>60&&r<=run-0)||(r>=run+V.tu+90&&r<=run+V.tu+V.st-8)||(r>=L-ro+90);}
function hipDist(V,t){const d=(V.dist&&V.dist[t])||(t==='plat'?[1600,2000,2400]:t==='haies'?[3500,3700]:[3700,4100]);if(V.track)return d;
  /* nos pistes n'ont pas les prolongements des vraies : une distance qui ferait partir dans un tournant est remplacée par la distance ronde la plus proche qui part en ligne droite */
  const o=new Set();for(const D of d){let b=D;for(let k=0;k<=7&&!hipOkD(V,b);k++)b=hipOkD(V,D+k*100)?D+k*100:hipOkD(V,D-k*100)&&D-k*100>=1000?D-k*100:b;o.add(b);}return [...o].sort((a,b)=>a-b);}
const HOURS=['05','35','15','50','25'];
/* une réunion : 5 courses, sur les deux pistes quand il y en a deux */
function hipMeet(ids,dn,ri){const R=seeded(dn*7919+13+ids[0].length*131+ids[0].charCodeAt(0)*17+ids[0].charCodeAt(2)),pick=a=>a[Math.floor(R()*a.length)],V=venueById(ids[0]),opts=[];
  for(const id of ids){const v=venueById(id);for(const t of v.gt||['plat'])opts.push([id,t]);}
  const L=[];for(let i=0;i<5;i++){const [v,t]=opts[i%opts.length],x=venueById(v),D=pick(v==='longchamp'?[1600,2000,2100,2400,2500,3000]:hipDist(x,t)),nP=t==='plat'?pick([8,9,10,11,12,14]):pick([8,9,10,11,12]);
    L.push({v,t,D,nP,n:pick(GAL_PRIX),h:`${13+ri+Math.floor(i*.6)}h${HOURS[i]}`,horse:pick(GAL_NAMES)});}
  return {v:ids[0],V,L,ids};}
galDay=function(dn){/* trois réunions par jour, une d'obstacle ; tout le monde passe en neuf jours */
  const P=HLIST.filter(i=>!venueById(i[0]).obst),O=HLIST.filter(i=>venueById(i[0]).obst);
  return [hipMeet(P[dn%P.length],dn,0),hipMeet(O[(dn*2+1)%O.length],dn,1),hipMeet(P[(dn+3)%P.length],dn,2)];};
galTodaySub=()=>{try{return galDay(dayNum(today())).map(x=>x.V.n).join(' · ')+' · herbe et PSF';}catch(e){return 'Plat, haies et steeple-chase';}};
const HR={},HUI={all:false,v:null};
const hipImg=id=>`dev/img/hip/${id}.jpg?v=1`;
function hipRows(m){return m.L.map((x,k)=>{const V=venueById(x.v),key=`${x.v}|${x.t}|${x.D}|${x.nP}|${m.ids[0]}${k}`;HR[key]=x;return `<button class="gl-r" data-galrace="${key}"><span class="gl-h">${x.h}</span><span class="gl-n"><b>${esc(x.n)}</b><small>${mgN(x.D)} m · ${x.nP} partants · ${esc(x.horse)}</small></span><span class="hp-ts"><span class="gl-t ${x.t}">${x.t==='steeple'?'STEEPLE':x.t==='haies'?'HAIES':'PLAT'}</span><span class="hp-s ${V.surf==='psf'?'psf':''}">${HSURF(V)}</span></span></button>`;}).join('');}
function hipCard(m,tag,i){const V=m.V,ob=[...new Set(m.L.map(x=>GAL_TN[x.t].toLowerCase()))].join(', ');return `<div class="jr-c gl-c" style="animation-delay:${.08+i*.1}s"><span class="jr-ph"><img src="${hipImg(m.ids[0])}" alt="" onerror="this.onerror=null;this.src='dev/img/hm/galop_affiche.jpg'">${tag?`<b class="jr-r">${tag}</b>`:''}</span>
  <span class="jr-b"><span class="jr-t"><b>${esc(V.n)}</b><small>${m.L.length} courses · ${ob}</small></span></span><div class="hp-i">${esc(V.info||'')}</div>${hipRows(m)}</div>`;}
galJourHTML=function(){const dn=dayNum(today()),d=new Date(dn*864e5+43200000),JL=['DIMANCHE','LUNDI','MARDI','MERCREDI','JEUDI','VENDREDI','SAMEDI'],ML=['JANVIER','FÉVRIER','MARS','AVRIL','MAI','JUIN','JUILLET','AOÛT','SEPTEMBRE','OCTOBRE','NOVEMBRE','DÉCEMBRE'];
  const top=(bk,sm,ti)=>`<div class="jr-top"><button class="jr-bk" ${bk} aria-label="Retour">${mgi('back',18)}</button><div class="jr-ti"><small>${sm}</small><b>${ti}</b></div><span class="jr-co">${mgN(prof.ecus)} pièces</span></div>`,st='<style>.hp-ts{display:flex;flex-direction:column;align-items:center;gap:4px}.hp-s{font:800 10px Nunito,system-ui;letter-spacing:1px;color:#a9d8a0}.hp-s.psf{color:#e2c69a}.hp-i{padding:0 14px 10px;font:600 12px Nunito,system-ui;opacity:.75}.hp-tabs{display:flex;gap:6px;background:rgba(0,0,0,.28);border-radius:14px;padding:4px}.hp-tabs button{flex:1;border:0;border-radius:11px;padding:11px 6px;background:none;color:#fff;font:800 13px Nunito,system-ui}.hp-tabs button.on{background:#E0AE4A;color:#14240f}.hp-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.hp-c{position:relative;border:0;padding:0;height:128px;border-radius:16px;overflow:hidden;background:#0e2638;color:#fff;text-align:left}.hp-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.hp-c:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,16,24,0) 35%,rgba(6,16,24,.88))}.hp-c span{position:absolute;z-index:1;left:10px;right:8px;bottom:8px;font:800 14px/1.15 Nunito,system-ui}.hp-c small{display:block;margin-top:3px;font:700 10.5px Nunito,system-ui;letter-spacing:.4px;color:#f0d79a}</style>';
  if(HUI.v){const ids=HLIST.find(i=>i[0]===HUI.v);return st+`<div class="jr">${top('data-hpb="1"','HIPPODROMES',esc(venueById(ids[0]).n))}<div class="jr-in"><b>Choisis une course</b> : ton jockey monte le cheval indiqué.</div>${hipCard(hipMeet(ids,dn,0),'',0)}</div>`;}
  const tabs=`<div class="hp-tabs"><button data-hpt="0" class="${HUI.all?'':'on'}">Aujourd’hui</button><button data-hpt="1" class="${HUI.all?'on':''}">Tous les hippodromes</button></div>`;
  const body=HUI.all?`<div class="hp-g">${HLIST.map(ids=>{const S=ids.map(venueById),g=[...new Set(S.flatMap(v=>v.gt||['plat']))].map(t=>t==='steeple'?'steeple':t).join(', ');return `<button class="hp-c" data-hpv="${ids[0]}"><img loading="lazy" src="${hipImg(ids[0])}" alt="" onerror="this.onerror=null;this.src='dev/img/hm/galop_affiche.jpg'"><span>${esc(S[0].n)}<small>${[...new Set(S.map(HSURF))].join(' + ')} · ${g}</small></span></button>`;}).join('')}</div>`
    :`<div class="jr-in">Plat, haies et steeple-chase, sur herbe ou sur sable fibré (PSF). <b>Choisis une course</b> : ton jockey monte le cheval indiqué.</div>`+galDay(dn).map((m,i)=>hipCard(m,'R'+(i+1),i)).join('');
  return st+`<div class="jr">${top('data-t="accueil"',`${JL[d.getUTCDay()]} ${d.getUTCDate()} ${ML[d.getUTCMonth()]}`,'Un jour aux courses')}${tabs}${body}</div>`;};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hpt],[data-hpv],[data-hpb]');if(!b)return;const d=b.dataset;if(d.hpt!=null){HUI.all=d.hpt==='1';HUI.v=null;}else if(d.hpv)HUI.v=d.hpv;else HUI.v=null;e.stopPropagation();renderApp();const a=document.querySelector('#app');if(a)a.scrollTop=0;const j=document.querySelector('.jr');if(j&&j.parentNode)j.parentNode.scrollTop=0;},true);
galLaunch=function(s){galPQ();const x=HR[s],[v,t,D,nP,k]=s.split('|'),V=venueById(v);if(!x||!V)return;
  cfg.mode='driver';cfg.pathI=null;cfg.cashLv=0;cfg.galT=t;try{if(t==='plat')stallLoad();}catch(e){}
  cfg.cashRace={id:'gal-'+v+'-'+k,disc:'monte',D:+D,start:'stalles',cat:'',di:1,nP:+nP};cfg.cRace=null;cfg.cashOwn=null;cfg.v4Horse=x.horse;cfg.v4V=v;cfg.v4Exp=null;cfg.v4Rid=null;cfg.v4Tr=null;
  cfg.v4T=`${x.n} · ${V.n} · ${mgN(+D)} m · ${GAL_TN[t]}`;saveCfg();openPartants();};
{const g0=galSub;galSub=function(F){return g0(F)+(VENUE&&VENUE.galop?(VENUE.surf==='psf'?' · PSF':' · herbe'):'');};}
{const p0=venuePhoto;venuePhoto=function(v){return HGV[v]?hipImg(HLIST.find(i=>i.includes(v))[0]):p0(v);};}
if(HTV(VENUE)){if((VENUE.sea||VENUE.palms||VENUE.pines)&&TV[VENUE.id]&&!HTK[VENUE.id])buildVenue(VENUE);else try{trotDress(VENUE);}catch(e){console.warn('trot',e);}}
window.__hip={DC,TV,HTK,HTV,HWT,LINH,hipKit,hipHedge,decLoad,hipOkD,hipDist,hipMat,hipStrip,hipLeaf};
try{GAL_VER='v105';}catch(e){}
}
