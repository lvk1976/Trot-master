/* ================= v144 : l'image de la course au galop (plat, haies, steeple) =================
   Chargé en dernier par dev/index.html. Rien ne change au trot ni aux règles du jeu (vitesses, énergie, zone de saut).
   1. Saut : petite barre en bas, vrai geste du cheval et du jockey, branches qui plient, feuilles, réception, caméra stable.
   2. Écran : position, distance, énergie. Le reste apparaît seulement au bon moment.
   3. Obstacles : haies en balais de bruyère ; steeple avec bull-finch, double barrière, open-ditch, mur en pierre, rivière, et le rail ditch d'Auteuil.
   4. Piste : mottes de gazon, empreintes de sabots, terre à l'appel et à la réception (l'herbe usée est dans hippo.js).
   5. Plat : chaque cheval a sa foulée, chaque jockey pousse à son moment, caméra plus basse dans la dernière ligne droite. */
if(typeof HMG!=='undefined'&&HMG){
const VI={low:[-3.7,1.95,18,1.35],lowAt:560,side:.3,deb:MOBILE?220:320,hoof:MOBILE?420:640,spr:MOBILE?260:420},lin=h=>{const c=new THREE.Color(h);if(!THREE.ColorManagement.enabled)c.convertSRGBToLinear();return c;};
window.__VI=VI;
const vGal=()=>!!(G&&G.gal),sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},V3=()=>new THREE.Vector3();
const hash=h=>{if(h.vH==null){let x=17;for(const c of String(h.name||'')+h.num)x=(x*33+c.charCodeAt(0))>>>0;h.vH=(x%1000)/1000;}return h.vH;};
const herbe=()=>!!(VENUE&&VENUE.surf==='herbe');

/* ================= Obstacles ================= */
/* H : hauteur du bond ; h : hauteur de la haie ; off : milieu du bond par rapport à la haie, en mètres */
Object.assign(GAL_OB,{haie:{H:.85,c:1,n:'la haie'},bull:{H:1.15,c:1.5,n:'le bull-finch'},oxer:{H:1.1,c:1.3,n:'la double barrière'},riviere:{H:.95,c:1.4,n:'la rivière',off:1.7},
  mur:{H:1,c:1.3,n:'le mur'},ditch:{H:1.15,c:1.5,n:'l’open-ditch',off:-.5},rail:{H:1.3,c:1.6,n:'le rail ditch',off:-.6}});
const HIT=Array.from({length:8},()=>new THREE.Vector4(0,0,0,0)),HITS=HIT.map(()=>({t:9,a:0}));let hitI=0;
const uHit={value:HIT};
const TX={};
const tex=(k,w,h,f,rep)=>{if(TX[k])return TX[k];const t=canvasTex(w,h,f,null);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.userData={keep:1};return TX[k]=t;};
/* balais : des brins serrés à la base, irréguliers en haut */
function brinsTex(k,cols,haut,n){return tex('b_'+k,512,256,(x,w,h)=>{const R=seeded(k.length*97+k.charCodeAt(0)),r=(a,b)=>a+(b-a)*R();x.clearRect(0,0,w,h);
  x.lineCap='round';for(let i=0;i<n;i++){const z=i/n,X=r(-10,w+10),top=h*(1-(haut+(1-haut)*Math.pow(R(),1.6))),bx=X+r(-16,16),c=cols[Math.floor(R()*cols.length)],l=.45+.75*z*R()+.1;
    for(const o of [0,w,-w]){if(X+o<-30||X+o>w+30)continue;x.strokeStyle=`rgb(${c[0]*l|0},${c[1]*l|0},${c[2]*l|0})`;x.lineWidth=r(1.6,3.4);x.beginPath();x.moveTo(X+o,h+4);x.quadraticCurveTo(X+o+r(-3,3),h*.6,bx+o,top);x.stroke();
     if(R()<.8){for(let j=0;j<4;j++){const t=r(.02,.45),yy=top+(h-top)*t,xx=bx+o+(X-bx)*t*.8;x.lineWidth=r(1.2,2.2);x.beginPath();x.moveTo(xx,yy+7);x.lineTo(xx+r(-7,7),yy-r(3,9));x.stroke();}}}}},true);}
const BR=[[128,92,58],[104,82,50],[92,96,48],[142,108,72],[84,74,52]],VE=[[70,104,44],[88,124,52],[56,86,38],[104,132,62],[74,92,44]],GE=[[64,96,46],[92,116,54],[118,122,66],[52,76,36]];
function cardMat(k,cols,haut,n){const K='m_'+k;if(TX[K])return TX[K];const m=new THREE.MeshLambertMaterial({map:brinsTex(k,cols,haut,n),alphaTest:.45,side:THREE.DoubleSide});m.userData={keep:1};
  m.onBeforeCompile=s=>{s.uniforms.uHit=uHit;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uHit[8];').replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz;float tp=uv.y*uv.y,b=0.;for(int i=0;i<8;i++){vec2 q=wp.xz-uHit[i].xy;b+=uHit[i].z*exp(-dot(q,q)*1.3);}
 b=clamp(b,-.5,1.2);transformed.x+=b*tp*.75;transformed.y-=abs(b)*tp*.34;}`);};
  /* ombre au pied, lumière en haut ; les deux faces éclairées pareil */
  m.customProgramCacheKey=()=>'vi_brins';return TX[K]=m;}
const pierreTex=()=>tex('pierre',512,256,(x,w,h)=>{const R=seeded(5),r=(a,b)=>a+(b-a)*R();x.fillStyle='#4c463c';x.fillRect(0,0,w,h);const nb=6;for(let j=0;j<nb;j++){let X=-r(0,40);while(X<w){const L=r(34,86),H=h/nb,g=r(118,176);x.fillStyle=`rgb(${g|0},${g*.95|0},${g*.84|0})`;x.beginPath();x.roundRect(X+2,j*H+2,L-4,H-4,7);x.fill();for(let q=0;q<9;q++){x.fillStyle=`rgba(${R()<.5?'30,26,20':'235,228,210'},${r(.05,.18)})`;x.beginPath();x.ellipse(X+r(4,L-4),j*H+r(4,H-4),r(2,9),r(1,5),0,0,7);x.fill();}X+=L;}}},true);
const terreTex=()=>tex('terre',256,256,(x,w,h)=>{const R=seeded(23),r=(a,b)=>a+(b-a)*R();x.clearRect(0,0,w,h);for(let i=0;i<900;i++){const X=r(0,w),Y=h/2+(R()+R()+R()-1.5)*h*.30,q=r(2,9),c=r(.6,1.3);x.fillStyle=`rgba(${88*c|0},${70*c|0},${44*c|0},${r(.10,.34)})`;for(const o of [0,-w,w]){x.beginPath();x.ellipse(X+o,Y,q*1.5,q*.7,r(-.4,.4),0,7);x.fill();}}},true);
const fosseTex=()=>tex('fosse',256,256,(x,w,h)=>{const R=seeded(31),g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'#6b5233');g.addColorStop(.14,'#3b2b19');g.addColorStop(.5,'#2a1e12');g.addColorStop(1,'#4a3720');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const c=40+R()*90;x.fillStyle=`rgba(${c|0},${c*.78|0},${c*.5|0},${.1+R()*.35})`;x.beginPath();x.ellipse(R()*w,R()*h,1+R()*5,1+R()*3,0,0,7);x.fill();}},true);
const MT={};const mat=(k,f)=>MT[k]||(MT[k]=Object.assign(f(),{userData:{keep:1}}));
const mBlanc=()=>mat('blanc',()=>new THREE.MeshLambertMaterial({color:lin(0xd8d8d2)})),mBois=()=>mat('bois',()=>new THREE.MeshLambertMaterial({color:lin(0x8a6a45)})),mSombre=()=>mat('sombre',()=>new THREE.MeshLambertMaterial({color:lin(0x2b2c17)})),mBrun=()=>mat('brun',()=>new THREE.MeshLambertMaterial({color:lin(0x3a2c1c)})),
 mVert=()=>mat('vert',()=>new THREE.MeshLambertMaterial({color:lin(0x2c5a34)})),mRouge=()=>mat('rouge',()=>new THREE.MeshLambertMaterial({color:lin(0xc2332b),side:THREE.DoubleSide})),mPierre=()=>mat('pierre',()=>new THREE.MeshLambertMaterial({map:pierreTex()})),
 mFosse=()=>mat('fosse',()=>new THREE.MeshLambertMaterial({map:fosseTex(),polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})),
 mTerre=()=>mat('terre',()=>new THREE.MeshLambertMaterial({map:terreTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
const uT={value:0};
const mEau=()=>mat('eau',()=>{const m=new THREE.MeshLambertMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform float uT;varying vec3 vWp;
 float wH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float wN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wH(i),wH(i+vec2(1.,0.)),f.x),mix(wH(i+vec2(0.,1.)),wH(i+vec2(1.,1.)),f.x),f.y);}`).replace('#include <color_fragment>',`{vec2 q=vWp.xz;float a=wN(q*3.1+vec2(uT*.7,uT*.4)),b=wN(q*7.3-vec2(uT*.9,-uT*.6)),n=a*.6+b*.4;vec3 v=normalize(cameraPosition-vWp);float f=pow(1.-clamp(v.y+(n-.5)*.35,0.,1.),2.2);
  vec3 c=mix(vec3(.018,.040,.036),vec3(.21,.31,.38),f);c+=smoothstep(.62,.95,n)*.10;diffuseColor.rgb=c;}`);};m.customProgramCacheKey=()=>'vi_eau';return m;});
/* regroupe les pièces d'une même matière en un seul objet */
class Lot{constructor(){this.m=new Map();}
 b(m){let L=this.m.get(m);if(!L)this.m.set(m,L={p:[],n:[],u:[],i:[]});return L;}
 geo(m,g,M4){const L=this.b(m),o=L.p.length/3,v=V3(),N=new THREE.Matrix3().getNormalMatrix(M4),P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M4);L.p.push(v.x,v.y,v.z);v.fromBufferAttribute(Q,i).applyMatrix3(N).normalize();L.n.push(v.x,v.y,v.z);L.u.push(U?U.getX(i):0,U?U.getY(i):0);}const I=g.index;for(let i=0;i<I.count;i++)L.i.push(o+I.getX(i));g.dispose();}
 box(m,w,h,d,x,y,z,rx,ry,rz,uv){const g=new THREE.BoxGeometry(w,h,d);if(uv)for(let i=0,U=g.attributes.uv;i<U.count;i++){const f=i>>2;U.setXY(i,U.getX(i)*(f<2?d:w)/uv,U.getY(i)*(f===2||f===3?d:h)/uv);}this.geo(m,g,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(1,1,1)));}
 sol(m,x0,x1,W,y,uv){const L=this.b(m),o=L.p.length/3;for(const [x,u] of [[x0,0],[x1,1]])for(const [z,v] of [[-W/2,0],[W/2,1]]){L.p.push(x,y,z);L.n.push(0,1,0);L.u.push(uv?v*W/uv:v,u);}L.i.push(o,o+1,o+2,o+1,o+3,o+2);}
 /* rangées de brins : x0..x1 profondeur, h hauteur, pen : penché vers l'avant */
 brins(m,x0,x1,h,W,pas,pen,y0){const L=this.b(m),n=Math.max(2,Math.round((x1-x0)/pas)+1),c=Math.round(W/.5);for(let r=0;r<n;r++){const x=x0+(x1-x0)*r/(n-1),hr=h*(.93+.12*Math.abs(Math.sin(r*2.7+W))),ou=r*.37,o=L.p.length/3;
   for(let j=0;j<=3;j++)for(let i=0;i<=c;i++){const t=j/3,z=-W/2+W*i/c;L.p.push(x+pen*hr*t,(y0||0)+hr*t,z);const k=.28+.72*t;L.n.push(-.35*k,.94*k,.1);L.u.push(z/(h*2)+ou,t*.985+.005);}
   for(let j=0;j<3;j++)for(let i=0;i<c;i++){const a=o+j*(c+1)+i,b=a+c+1;L.i.push(a,a+1,b,a+1,b+1,b);}}
  /* les deux bouts de la haie */for(const e of [-1,1]){const o=L.p.length/3,z=e*(W/2+.02);for(const [x,u] of [[x0-.1,0],[x1+.1,1]])for(const t of [0,1]){L.p.push(x+pen*h*t,(y0||0)+h*t,z);L.n.push(0,.4+.6*t,e*.5);L.u.push(u*(x1-x0+.2)/(h*2),t*.985+.005);}L.i.push(o,o+2,o+1,o+2,o+3,o+1);}}
 fin(g,sh){for(const [m,L] of this.m){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(L.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(L.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(L.u,2));q.setIndex(L.i);const o=new THREE.Mesh(q,m);o.receiveShadow=true;o.castShadow=!m.transparent&&!m.alphaTest&&!m.polygonOffset;if(m.transparent)o.renderOrder=1;g.add(o);}}}
function rampe(L,W,h){for(const s of [-1,1]){const z=s*(W/2+.12);/* lisse blanche qui guide vers l'obstacle, et fanion rouge à droite, blanc à gauche */
  for(let i=0;i<3;i++){L.box(mBlanc(),.09,h+.35-i*.28,.09,-1.1-i*1.25,(h+.35-i*.28)/2,z+s*(.12+i*.20));}
  const dx=2.6,dy=.62,dz=.42;for(const y of [h+.26,h*.62])L.box(mBlanc(),Math.hypot(dx,dy)+.1,.1,.05,-2.35,y-.28,z+s*.32,0,s*Math.atan2(dz,dx),Math.atan2(dy,dx)*.92);
  L.box(mBlanc(),.07,h+1.25,.07,0,(h+1.25)/2,z);L.box(s*DIR>0?mRouge():mBlanc(),.42,.28,.02,-.24,h+1.08,z);}}
function obstacle(k,W){const L=new Lot(),br=cardMat('bruyere',BR,.80,900),ve=cardMat('vert',VE,.82,900),bu=cardMat('genet',GE,.45,420);let h=1.1;
  if(k==='haie'){L.box(mVert(),.16,.34,W,-.52,.17,0);L.box(mBlanc(),.18,.05,W,-.52,.36,0);L.box(mBrun(),.5,.72,W,.0,.36,0);L.brins(br,-.42,.42,1.12,W,.17,.16);}
  else if(k==='bull'){L.box(mBlanc(),.1,.12,W,-1.05,.42,0);for(let i=0;i<=6;i++)L.box(mBlanc(),.1,.42,.1,-1.05,.21,-W/2+W*i/6);L.box(mSombre(),1.1,.95,W,0,.47,0);L.brins(ve,-.75,.75,1.22,W,.25,.02);L.brins(bu,-.3,.35,1.0,W,.22,.05,.95);h=1.3;}
  else if(k==='oxer'){for(const x of [-1.0,1.0]){for(const y of [.55,1.0])L.box(mBois(),.13,.13,W,x,y,0);for(let i=0;i<=6;i++)L.box(mBois(),.12,1.08,.12,x,.54,-W/2+W*i/6);}L.box(mSombre(),.8,.95,W,0,.47,0);L.brins(ve,-.5,.5,1.3,W,.2,.03);h=1.3;}
  else if(k==='mur'){L.box(mPierre(),.62,.92,W,0,.46,0,0,0,0,1.5);L.box(mPierre(),.74,.13,W,0,.98,0,0,0,0,1.5);L.brins(ve,-.2,.2,.26,W,.13,.05,1.03);h=1.15;}
  else if(k==='ditch'||k==='rail'){const g=k==='rail',a=g?-3.0:-2.4;h=g?1.55:1.4;L.sol(mFosse(),a+.15,-.7,W,.02,2.4);L.box(mBrun(),.3,.12,W,a+1.0,.05,0);
    if(g){L.box(mBois(),.2,.2,W,a,.62,0);for(let i=0;i<=5;i++)L.box(mBois(),.18,.6,.18,a,.3,-W/2+W*i/5);}else{L.box(mBrun(),.3,.34,W,a,.17,0);L.brins(ve,a-.15,a+.15,.55,W,.15,.03);}
    L.box(mBlanc(),.12,.22,W,-.68,.11,0);L.box(mBrun(),.95,h-.38,W,0,(h-.38)/2,0);L.brins(br,-.62,.62,h,W,.21,.08);}
  else{L.box(mSombre(),.6,.6,W,0,.3,0);L.brins(ve,-.4,.4,.95,W,.16,.05);L.sol(mEau(),.45,4.6,W,.03);L.box(mBlanc(),.16,.07,W,4.66,.03,0);for(const s of [-1,1])L.box(mBlanc(),4.2,.08,.14,2.55,.04,s*W/2);h=.95;}
  L.sol(mTerre(),k==='rail'?-8.6:k==='ditch'?-8:-6.4,k==='rail'?-3.2:k==='ditch'?-2.6:-1,W*.96,.012,5);L.sol(mTerre(),k==='riviere'?4.8:2.2,k==='riviere'?10.4:7.6,W*.96,.012,5);
  rampe(L,W,h);const g=new THREE.Group();L.fin(g);return g;}
/* mêmes emplacements qu'avant ; le steeple a plus de sortes d'obstacles, la rivière est devant les tribunes */
galObsBuild=function(){const D=G.D,st=G.gtype==='steeple',sp=st?240:360,P=[];
  const dOf=p=>((((DIR>0?p-raceOff:raceOff-p))%LAP)+LAP)%LAP;
  const ok=p=>{if(inTurnP(p)||inTurnP((p+12)%LAP)||inTurnP((p-12+LAP)%LAP))return false;for(let d=dOf(p);d<D+40;d+=LAP){if(d<140||(d>D-220&&d<D+30))return false;}return true;};
  let last=-1e9;for(let p=0;p<LAP;p+=5){if(p-last<sp)continue;if(ok(p)){P.push(p);last=p;}}
  if(P.length>1&&P[0]+LAP-P[P.length-1]<sp*0.6)P.pop();
  P.sort((a,b)=>dOf(a)-dOf(b));const cd=p=>{const a=Math.abs(p-FINISH_P)%LAP;return Math.min(a,LAP-a);};
  const au=VENUE&&VENUE.id==='auteuil',S=au?['bull','ditch','mur','oxer','rail','haie']:['bull','oxer','mur','ditch','haie'];let ri=-1;if(st&&P.length>2){ri=0;P.forEach((p,i)=>{if(cd(p)<cd(P[ri]))ri=i;});}
  let q=0;const obs=P.map((p,i)=>({p,k:!st?'haie':i===ri?'riviere':S[q++%S.length]}));
  const g=new THREE.Group();GAL.obsG=g;scene.add(g);
  for(const o of obs){const t=trackPos(o.p,TRACK_W/2),e=obstacle(o.k,TRACK_W+1.2);e.position.set(t.x,t.y+TRK_Y,t.z);e.rotation.y=Math.atan2(-t.hz*DIR,t.hx*DIR);
    const a=trackPos((o.p+4*DIR+LAP)%LAP,TRACK_W/2),b=trackPos((o.p-4*DIR+LAP)%LAP,TRACK_W/2);e.rotation.order='YXZ';e.rotation.z=Math.atan2(a.y-b.y,8);g.add(e);}
  /* le milieu du bond tombe au-dessus de l'obstacle (le cheval retombait déjà avant) */
  const J=[];for(const o of obs)for(let d=dOf(o.p);d<D;d+=LAP)if(d>=140&&d<=D-220){const B=GAL_OB[o.k],du=o.k==='haie'?.55:.68;J.push({k:o.k,p:o.p,...B,fd:d,d:d+(B.off||0)-(du*15/2-2.4)});}
  J.sort((a,b)=>a.d-b.d);G.jumps=J;GAL.st.n=J.length;};

/* ================= Particules : mottes, feuilles, gouttes, empreintes ================= */
const FX={};
function fxInit(){
  {const g=new THREE.DodecahedronGeometry(.5,0),P=g.attributes.position,C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const y=P.getY(i);P.setY(i,y*.6);const k=y>.12?1:.62;C.set([k,k,k],i*3);}g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();
   const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({vertexColors:true}),VI.deb);m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.name='debris';scene.add(m);
   FX.deb={m,i:0,o:Array.from({length:VI.deb},()=>({l:0,p:V3(),v:V3(),r:new THREE.Euler(),w:V3(),s:V3(),y:0,g:9.8}))};const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<VI.deb;i++){m.setMatrixAt(i,z);m.setColorAt(i,new THREE.Color(1,1,1));}}
  {const t=tex('sabot',64,64,(x,w,h)=>{x.clearRect(0,0,w,h);const g=x.createRadialGradient(32,32,4,32,32,30);g.addColorStop(0,'rgba(22,15,8,.95)');g.addColorStop(.55,'rgba(40,29,16,.8)');g.addColorStop(.8,'rgba(74,58,32,.35)');g.addColorStop(1,'rgba(74,58,32,0)');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(120,98,60,.7)';x.beginPath();x.ellipse(12,32,6,17,0,0,7);x.fill();}),g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);
   const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),VI.hoof);m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=1;m.name='empreintes';scene.add(m);FX.hoof={m,i:0};}
  {const n=VI.spr,g=new THREE.BufferGeometry(),S={p:new Float32Array(n*3),a:new Float32Array(n),s:new Float32Array(n),v:Array.from({length:n},()=>[0,0,0,0]),i:0,on:0};g.setAttribute('position',new THREE.BufferAttribute(S.p,3));g.setAttribute('alpha',new THREE.BufferAttribute(S.a,1));g.setAttribute('size',new THREE.BufferAttribute(S.s,1));
   const mm=clod.mesh.material.clone();mm.uniforms={col:{value:new THREE.Color(.86,.92,.96)}};S.m=new THREE.Points(g,mm);S.m.frustumCulled=false;S.m.visible=false;scene.add(S.m);FX.spr=S;}
  fxReset();}
function fxReset(){if(!FX.deb)return;const z=new THREE.Matrix4().makeScale(0,0,0);for(const d of FX.deb.o)d.l=0;for(let i=0;i<VI.deb;i++)FX.deb.m.setMatrixAt(i,z);for(let i=0;i<VI.hoof;i++)FX.hoof.m.setMatrixAt(i,z);FX.deb.m.instanceMatrix.needsUpdate=FX.hoof.m.instanceMatrix.needsUpdate=true;FX.spr.v.forEach(v=>v[3]=0);for(const h of HITS)h.a=0;}
const rn=(a,b)=>a+(b-a)*Math.random(),_p=V3(),_f=V3(),_s=V3(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),_c=new THREE.Color();
const TER=[lin(0x33230f),lin(0x46331a),lin(0x2a1d0e)],GAZ=[lin(0x35551d),lin(0x446a26)],FEU=[lin(0x7a5a34),lin(0x5e4a2a),lin(0x5c7a34)],SAB=[lin(0x8d8069),lin(0x746955)];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function deb(x,y,z,vx,vy,vz,sx,sy,sz,c,y0,g){const D=FX.deb,i=D.i;D.i=(i+1)%VI.deb;const o=D.o[i];o.l=1;o.p.set(x,y,z);o.v.set(vx,vy,vz);o.s.set(sx,sy,sz);o.r.set(rn(0,6),rn(0,6),rn(0,6));o.w.set(rn(-9,9),rn(-9,9),rn(-9,9));o.y=y0;o.g=g||9.8;D.m.setColorAt(i,c);D.cc=1;}
function axes(R){R.updateMatrixWorld();_f.set(1,0,0).transformDirection(R.matrixWorld);_f.y=0;_f.normalize();_s.set(-_f.z,0,_f.x);}
function mottes(h,n,k){const R=h.mesh.root;axes(R);const y0=R.position.y-(h.jy||0);for(let i=0;i<n;i++){R.localToWorld(_p.set(rn(-.95,-.6),0,rn(-.2,.2)));const b=rn(1.5,5)*k,l=rn(-1.1,1.1),e=rn(.05,.115)*(.8+.3*k),gz=Math.random()<.42;deb(_p.x,y0+.05,_p.z,-_f.x*b+_s.x*l,rn(2.2,5.2)*Math.sqrt(k),-_f.z*b+_s.z*l,e*rn(1,1.7),e*(gz?.55:.9),e,pick(gz?GAZ:TER),y0);}}
function feuilles(h,n,hg){const R=h.mesh.root;axes(R);const y0=R.position.y-(h.jy||0),v=(h.speed||12)*.55;for(let i=0;i<n;i++){const l=rn(-.55,.55);_p.copy(R.position).addScaledVector(_s,l).addScaledVector(_f,rn(-.5,.9));const tw=Math.random()<.5;deb(_p.x,y0+hg*rn(.8,1.1),_p.z,_f.x*v*rn(.3,1.1)+_s.x*rn(-1.6,1.6),rn(.6,3.2),_f.z*v*rn(.3,1.1)+_s.z*rn(-1.6,1.6),tw?.014:.05,tw?.02:.012,tw?rn(.1,.24):.04,pick(FEU),y0,6);}}
function gouttes(h,n,k){const R=h.mesh.root,S=FX.spr;axes(R);S.on=1;const y0=R.position.y-(h.jy||0);for(let i=0;i<n;i++){const j=S.i;S.i=(j+1)%VI.spr;const a=rn(0,6.28),b=rn(.3,2.2)*k;_p.copy(R.position).addScaledVector(_f,rn(-2.3,.1)).addScaledVector(_s,rn(-.35,.35));S.p.set([_p.x,y0+.06,_p.z],j*3);S.v[j]=[Math.cos(a)*b+_f.x*2.5,rn(1.6,4.6)*Math.sqrt(k),Math.sin(a)*b+_f.z*2.5,1,y0];S.s[j]=rn(.05,.15);}}
function touche(h,amp){const i=hitI;hitI=(i+1)%8;HITS[i]={t:0,a:amp};const R=h.mesh.root.position;HIT[i].set(R.x,R.z,0,0);}
function empreinte(h){const H=FX.hoof,R=h.mesh.root,yaw=R.rotation.y;for(const [x,z] of [[-.75,-.16],[-.5,.17],[.55,-.13],[.95,.12]]){R.localToWorld(_p.set(x+rn(-.12,.12),0,z+rn(-.06,.06)));const i=H.i;H.i=(i+1)%VI.hoof;_q.setFromEuler(new THREE.Euler(0,yaw+rn(-.3,.3),0));const s=rn(.19,.29);H.m.setMatrixAt(i,_m.compose(_p.setY(_p.y+.012),_q,_cS.set(s*1.25,1,s)));}H.m.instanceMatrix.needsUpdate=true;}
const _cS=V3();
function fxTick(dt){if(mode!=='run'&&vGal())vois();if(!FX.deb)fxInit();const on=vGal()&&mode!=='setup';FX.deb.m.visible=FX.hoof.m.visible=on;if(!on){FX.spr.m.visible=false;return;}if(FX.g!==G){FX.g=G;fxReset();}uT.value+=dt;
  if(mode==='run'){const gr=herbe(),T=G.rlT&&G.rlT.k,k=T==='lourd'?1.25:T?1.12:1,nb=T==='lourd'?5:T?4:3,cp=camera.position;
    for(const h of G.horses){if(!h.mesh||h.finished||(h.speed||0)<6)continue;const R=h.mesh.root;
      /* une fois par foulée, à la poussée des postérieurs */
      const g=h.gph||0,b=h.vG==null?g:h.vG;h.vG=g;const near=R.position.distanceToSquared(cp)<1400;
      if(b<.5&&g>=.5&&h.jT==null&&near){if(gr){mottes(h,h.player?2:nb,k);empreinte(h);}else empreinte(h);}
      /* passage de l'obstacle */
      const J=h.vJ;if(J&&!h.vHit&&h.d>=J.fd-.4){h.vHit=1;const q=h.vq||0,c=J.k;if(near){if(c==='mur'){if(q>=2)feuilles(h,8,1.1);}else{touche(h,[.55,.8,1.15,1.5][q]);feuilles(h,[7,11,18,28][q],c==='bull'?1.7:c==='rail'?1.5:c==='riviere'?.9:1.15);}}}
      if(J&&h.vL===0){if(near){if(J.k==='riviere')gouttes(h,(h.vq||0)>=2?60:16,(h.vq||0)>=2?1.25:.7);if(gr&&!(J.k==='riviere'&&h.vq>=2))mottes(h,h.player?9:7,1.15);if(gr)empreinte(h);}}}}
  const D=FX.deb;for(let i=0;i<VI.deb;i++){const o=D.o[i];if(o.l<=0)continue;o.v.y-=o.g*dt;if(o.g<9)o.v.multiplyScalar(1-1.4*dt);o.p.addScaledVector(o.v,dt);if(o.p.y<=o.y+.015){o.p.y=o.y+.015;o.v.set(0,0,0);o.w.set(0,0,0);o.l-=dt*.45;}else{o.r.x+=o.w.x*dt;o.r.y+=o.w.y*dt;o.r.z+=o.w.z*dt;}const e=Math.min(1,Math.max(0,o.l)*3);D.m.setMatrixAt(i,_m.compose(o.p,_q.setFromEuler(o.r),_cS.copy(o.s).multiplyScalar(e)));}
  D.m.instanceMatrix.needsUpdate=true;if(D.cc&&D.m.instanceColor){D.m.instanceColor.needsUpdate=true;D.cc=0;}
  const S=FX.spr;if(S.on){S.on=0;for(let i=0;i<VI.spr;i++){const v=S.v[i];if(v[3]<=0){S.a[i]=0;continue;}S.on=1;v[1]-=9.8*dt;S.p[i*3]+=v[0]*dt;S.p[i*3+1]+=v[1]*dt;S.p[i*3+2]+=v[2]*dt;v[3]-=dt*1.15;if(S.p[i*3+1]<v[4])v[3]=0;S.a[i]=Math.max(0,Math.min(1,v[3]*1.6));}S.m.visible=true;for(const a of ['position','alpha','size'])S.m.geometry.attributes[a].needsUpdate=true;}else S.m.visible=false;
  for(let i=0;i<8;i++){const h=HITS[i];if(!h.a){HIT[i].z=0;continue;}h.t+=dt;const t=h.t;HIT[i].z=t>2?(h.a=0):h.a*(t<.09?t/.09:Math.exp(-(t-.09)*2.6)*Math.cos((t-.09)*9));}}

/* ================= Le geste du saut ================= */
{const j0=galJump;galJump=function(h,J,q){h.vJ=J;h.vq=q;h.vHit=0;h.vL=null;const t0=toast;if(h.player)toast=()=>{};/* un seul message, sous les yeux du joueur */try{j0(h,J,q);}finally{toast=t0;}
   if(J.k==='riviere')h.jDur=.72;if(h.player&&!h.dq){const e=GAL.fbTxt||'';GAL.fbTxt=q===0?'Saut parfait !':q===1?'Bon saut':(/tôt|tard/.test(e)?e+' : ':'')+(q===2?'il touche '+J.n:'il saute mal '+J.n);if(!/tôt|tard/.test(e)&&q>=2)GAL.fbTxt=GAL.fbTxt[0].toUpperCase()+GAL.fbTxt.slice(1);GAL.fb=q<=1?'ok':q===2?'mid':'bad';GAL.fbT=1.2;}};}
{const t0=galTick;galTick=function(dt){const was=G.horses.map(h=>h.jT!=null);t0(dt);G.horses.forEach((h,i)=>{
   if(h.jT!=null){const k=h.jT;h.jy=h.jH*Math.pow(Math.sin(Math.PI*k),.92);h.jp=k<.5?.34*Math.cos(Math.PI*k):.30*Math.cos(Math.PI*k);h.vL=null;return;}
   if(was[i])h.vL=0;else if(h.vL!=null){h.vL+=dt;if(h.vL>.42){h.vL=null;h.vJ=null;h.jy=0;h.jp=0;return;}}
   if(h.vL!=null){/* réception : l'avant-main encaisse, puis il se relance */const u=h.vL/.42,a=(h.vq||0)>=2?1.7:1;h.jy=-.085*a*Math.sin(Math.PI*Math.min(1,u*1.25))*(1-u*.4);h.jp=-.17*a*Math.cos(u*Math.PI*.5)*(1-u);if(u>=.8&&h.jy<0)h.jy*=(1-u)/.2;}
   else{/* il se rassemble juste avant l'appel */const J=G.jumps&&G.jumps[h.ji||0];if(J&&!h.dq&&!h.finished){const tt=(J.d-2.4-h.d)/Math.max(5,h.speed||5);if(tt<.22&&tt>0){const u=1-tt/.22;h.jy=-.05*Math.sin(Math.PI*u*.9);h.jp=-.05*Math.sin(Math.PI*u)+.16*u*u;h.vP=1;}else if(h.vP){h.vP=0;h.jy=0;h.jp=0;}}}});};}
/* chute : le jockey n'est plus en selle (avant, il restait dessus) */
{const f0=galFall;galFall=function(h){f0(h);const Q=h.mesh&&h.mesh.glb;if(!Q||!Q.cl)return;Q.cl.traverse(o=>{if(o.isMesh&&/Jockey|Cravache/.test(o.name))o.visible=false;});for(const S of Q.rnS||[])for(const o of S.segs)o.visible=false;mottes(h,12,1.2);};}
/* angles des membres dans le plan du cheval (0 = devant, -1,57 = sol), à quatre moments du bond : appel, montée, plané, réception */
const T4=[0,.32,.66,1],AV=[[-1.15,-.85,-.7,-1.25],[-.75,-.2,-.25,-1.15],[-1.9,-2.65,-2.35,-1.25],[-2.2,-2.9,-2.5,-1.0]],AR=[[-1.75,-1.7,-1.0,-1.35],[-2.35,-2.45,-2.6,-2.75],[-1.95,-2.35,-2.1,-2.55],[-2.3,-2.7,-2.6,-2.9]];
const LEG=[['clavicleL','frontUprL','frontLegL_04','frontHorselinkL','frontFootL'],['clavicleR','frontUprR','frontLegR_04','frontHorselinkR','frontFootR'],['rearUprL','rearLwrL','rearHorselinkL','rearLegL_04','rearFootL'],['rearUprR','rearLwrR','rearLegR_03','rearHorselinkR','rearFootR']];
const ang=(T,k)=>{for(let i=1;i<4;i++)if(k<=T4[i]){const t=sm(T4[i-1],T4[i],k);return T[i-1]+(T[i]-T[i-1])*t;}return T[3];};
function membres(hm,Q,h){const k=h.jT,w=sm(0,.14,k)*(1-sm(.88,1,k));if(!Q.vB)Q.vB=LEG.map(L=>L.map(n=>Q.cl.getObjectByName(n)));if(Q.vB.some(L=>L.some(b=>!b))||w<=0)return;
  const R=hm.root;R.updateMatrixWorld(true);const fx=new THREE.Vector3(1,0,0).transformDirection(R.matrixWorld),up=new THREE.Vector3(0,1,0).transformDirection(R.matrixWorld),sd=new THREE.Vector3(0,0,1).transformDirection(R.matrixWorld),a=V3(),b=V3();Q.vS=[];
  Q.vB.forEach((L,li)=>{const T=li<2?AV:AR,dk=li%2?.05:-.02;for(let i=0;i<4;i++){const B=L[i],C=L[i+1];Q.vS.push([B,B.quaternion.clone()]);B.getWorldPosition(a);C.getWorldPosition(b).sub(a);const cur=Math.atan2(b.dot(up),b.dot(fx));let e=ang(T[i],Math.max(0,Math.min(1,k+dk)))-cur;e=((e+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;galRotW(B,new THREE.Quaternion().setFromAxisAngle(sd,e*w));}});}
{const t0=galH4Tick;galH4Tick=function(hm,h,dt,v){const Q=hm.glb;if(Q.vS){for(const [b,q] of Q.vS)b.quaternion.copy(q);Q.vS=null;}
   if(!vGal()||!h||mode==='replay')return t0(hm,h,dt,v);
   const air=h.jT!=null,k=air?h.jT:0,L=h.vL!=null?1-h.vL/.42:0,s=[GJP.fw,GJP.up,GBK.T];
   if(air||L){/* le jockey accompagne : en avant à la montée, en arrière à la descente */const u=air?sm(0,.25,k)*(1-sm(.35,.62,k)):0,d=air?sm(.5,.85,k):L;GJP.fw+=.13*u-.10*d;GJP.up+=.05*u;GBK.T+=-.10*u+.30*d;}
   try{t0(hm,h,dt*(air?.22:.94+.12*hash(h)),v);}finally{GJP.fw=s[0];GJP.up=s[1];GBK.T=s[2];}
   if(air)try{membres(hm,Q,h);}catch(e){if(!VI.er){VI.er=1;console.warn('saut',e);}}};}

/* ================= Plat : chaque jockey pousse à son moment ================= */
const effort=h=>{const u=hash(h),rem=G.D-h.d,a=250+u*260,t=G.t||0;let p=t<3?1:t<6?1-(t-3)/3*.85:.15;if(rem<a){const s=sm(a,a-90,rem);p=Math.max(p,s*(.72+.28*Math.sin(t*(.9+u)+u*9)));}else if((h.eff||0)>.9)p=Math.max(p,.45);return p;};
{const p0=galPushOf;galPushOf=function(h){if(!h||h.player&&!h.vAI||!G||mode!=='run'||h.finished||h.dq)return p0(h);return effort(h);};}
{const j0=galJkPose;galJkPose=function(hm,Q,h){if(!vGal()||!h||h.player||h.finished||h.dq||mode!=='run'||h.jT!=null||!(G.D-h.d<560))return j0(hm,Q,h);
   const e=sm(.3,.9,effort(h)),P=h.vX||(h.vX=Object.create(h,{player:{value:1},vAI:{value:1}})),a=GAL.sprS,c=GAL.crT,u=hash(h),w=G.D-h.d<330&&((G.t+u*7)%(2.4+u))<.22;GAL.sprS=e;GAL.crT=w&&e>.5?.2:0;try{return j0(hm,Q,P);}finally{GAL.sprS=a;GAL.crT=c;}};}

/* ================= Caméra ================= */
/* un cheval qui suit de trop près se retrouvait dans l'objectif : on ne le dessine pas tant que la caméra est dans son corps */
const _w=V3();function vois(){for(const h of G.horses){if(h===G.player||!h.mesh)continue;const R=h.mesh.root;let on=false;if(mode==='run'&&R.position.distanceToSquared(camera.position)<16){R.worldToLocal(_w.copy(camera.position));on=_w.x>-1.9&&_w.x<2.1&&Math.abs(_w.z)<.75&&_w.y<3;}if(on){if(R.visible){R.visible=false;h.vC=1;}}else if(h.vC){R.visible=true;h.vC=0;}}}
const GCC0=GCC.slice();let lo=0,kick=0;
{const c0=updateCamera;updateCamera=function(dt){if(!vGal()||!G.player||!G.player.mesh||mode!=='run'||camView)return c0(dt);const h=G.player,R=h.mesh.root,z=R.rotation.z,y=R.position.y;
   const e1=(G.ecam|0)===1&&!GAL.camB&&!lookBack,on=e1&&GAL.sDone&&G.D-h.d<VI.lowAt&&!h.finished&&!GAL.jArm&&h.jT==null;lo+=((on?1:0)-lo)*Math.min(1,dt*1.3);for(let i=0;i<4;i++)GCC[i]=GCC0[i]+(VI.low[i]-GCC0[i])*lo;
   /* la caméra ne bascule plus avec le cheval : on voit le bond */
   if(h.jy||h.jp){R.rotation.z=z-(h.jp||0)*.82;R.position.y=y-(h.jy||0)*(h.jy>0?.62:1);}
   try{c0(dt);}finally{for(let i=0;i<4;i++)GCC[i]=GCC0[i];R.rotation.z=z;R.position.y=y;R.updateMatrixWorld(true);}
   vois();
   if(lo>.01&&e1){const f=posD(h.d,0),s=VI.side*lo*DIR;camera.position.x+=-f.hz*s;camera.position.z+=f.hx*s;camera.lookAt(camLook);}
   /* vue de côté : la caméra passe au-dessus de l'obstacle, pas au travers */
   if((G.ecam|0)===3&&!GAL.camB&&G.jumps){let m=99;for(const J of G.jumps)m=Math.min(m,Math.abs(J.fd-h.d-1.5));if(m<11){camera.position.y+=1.5*(1-sm(3,11,m));camera.lookAt(camLook);}}
   /* secousse à la réception */
   if(h.vL!=null&&(G.ecam|0)!==3){const u=h.vL/.42,a=(h.vq||0)>=2?.2:.1;camera.position.y-=a*Math.sin(Math.PI*Math.min(1,u*1.6))*(1-u);camera.rotation.z+=((h.vq||0)>=2?.02:.007)*Math.sin(u*14)*(1-u);}};}

/* ================= Écran de course ================= */
const st=document.createElement('style');st.textContent=`
#g91.jp,#galUI.jp{margin:0!important;padding:0!important;text-transform:none!important;letter-spacing:normal!important}
#g91.jp~#galHint,#galUI.jp #galHint,#galUI.jp #galBan{opacity:0!important}
body.galr #pqDbg{display:none!important}
#g117 .bars,#g117 .ec,#g91Fr,#g91Push>svg,#g91Push .lg,#g91Push .lv{display:none!important}
#g91Dial{display:none!important}
#g91.st #g91Dial{display:none!important}
#g117 .pd{right:auto!important;width:min(calc(100% - 68px),340px);height:46px!important;background:rgba(12,22,44,.58)!important;border-color:rgba(255,255,255,.16)!important}
#g117 .pd>div{flex:0 0 auto!important;padding:0 11px!important}#g117 .pd>div:nth-child(3){flex:1 1 auto!important;min-width:0}
#g117 .pd i{display:none}#g117 .pd .v4e{display:block;flex:1;min-width:0}
#g117 .v4e u{display:block;height:9px;margin-top:5px;border-radius:5px;background:rgba(0,0,0,.45);overflow:hidden;text-decoration:none}
#v4E{display:block;height:100%;width:50%;border-radius:5px;background:linear-gradient(90deg,#3fae4c,#7be36a);transition:width .2s}
#v4E.o{background:linear-gradient(90deg,#e0961f,#ffcf5a)}#v4E.r{background:linear-gradient(90deg,#d8413c,#ff8a7a)}
#g117 .g7e{top:calc(env(safe-area-inset-top) + 60px)!important;left:8px!important;background:rgba(12,22,44,.62)!important;border-color:rgba(255,255,255,.16)!important;padding:6px 12px!important;opacity:0;transform:translateY(-6px);transition:opacity .25s,transform .25s}
#g117 .g7e i,#g117 .g7e small{display:none!important}#g91:not(.st):not(.pre) #g117 .g7e.v4on{opacity:1;transform:none}
#v4I{position:absolute;left:8px;top:calc(env(safe-area-inset-top) + 60px);padding:6px 12px;border-radius:14px;background:rgba(12,22,44,.62);border:1px solid rgba(255,255,255,.16);font:900 13px Nunito,system-ui;white-space:nowrap;opacity:0;transition:opacity .25s}#v4I.on{opacity:1}#v4I span{opacity:.75;margin-left:8px}
#v4J{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 262px);width:196px;margin-left:-98px;opacity:0;transition:opacity .12s;pointer-events:none}
#g91.jp #v4J{opacity:1}#v4J .t{position:relative;height:14px;border-radius:7px;background:rgba(8,14,28,.62);border:1.5px solid rgba(255,255,255,.75);box-sizing:border-box}
#v4J .z{position:absolute;top:0;bottom:0;right:3%;background:#46c07c;border-radius:5px}#v4J .y{position:absolute;top:0;bottom:0;right:3%;background:#b9ffd6;border-radius:5px}
#v4J .c{position:absolute;top:-6px;width:5px;height:23px;margin-left:-2.5px;border-radius:3px;background:#fff;box-shadow:0 0 6px rgba(0,0,0,.6)}
#v4J.v .t{border-color:#7dffb4;box-shadow:0 0 14px rgba(90,240,150,.75)}#v4J.f{opacity:.55!important}
#v4J b{display:block;text-align:center;margin-top:5px;font:900 11px Nunito,system-ui;color:#fff;text-shadow:0 1px 3px #000}
#g91.jp #g91Push{opacity:1!important}#g91.jp #g91Go{background:rgba(70,192,124,.5)!important;border-color:#fff!important}
html body.galr #galUI #galFb{top:calc(env(safe-area-inset-top) + 98px)!important;bottom:auto!important;max-width:calc(100% - 24px);font-size:15px!important}
html body #galBan,html body #galHint{top:calc(env(safe-area-inset-top) + 98px)!important}
body.galr #galVer{bottom:calc(env(safe-area-inset-bottom) + 2px)!important;font-size:8.5px!important;padding:1px 5px!important;opacity:.6!important}
@media (orientation:landscape){html body #g91 #g91Push{bottom:calc(env(safe-area-inset-bottom) + 6px)!important}#v4J{bottom:92px}html body #g91 .g109b{bottom:150px!important}}`;
document.head.appendChild(st);
let say={t:'',at:-9,seen:{}},info={k:null,at:-9};
function ecranUI(){const u=document.getElementById('g117'),g=document.getElementById('g91');if(!u||!g||document.getElementById('v4J'))return;const c=u.querySelector('.pd>div:nth-child(3)');
  c.innerHTML='<span class="v4e"><small>Énergie</small><u><em id="v4E"></em></u></span>';
  const i=document.createElement('div');i.id='v4I';u.appendChild(i);const j=document.createElement('div');j.id='v4J';j.innerHTML='<div class="t"><i class="z"></i><i class="y"></i><i class="c"></i></div><b></b>';g.appendChild(j);}
{const o=gal91UI;gal91UI=function(u){const r=o.apply(this,arguments);try{ecranUI();}catch(e){console.warn('écran',e);}return r;};}
function ecran(){const p=G.player,$=id=>document.getElementById(id),J=$('v4J');if(!p||!J)return;const now=performance.now()/1000,rem=G.D-p.d,run=mode==='run';
  if(say.g!==G){say={t:'',at:-9,seen:{},g:G,n:0};info={k:Math.ceil(rem/1000),at:-9};}
  const sE=Math.max(0,Math.min(100,GAL.sE||0)),e=$('v4E');if(e){e.style.width=sE.toFixed(0)+'%';const c=sE<20?'r':sE<45?'o':'';if(e.className!==c)e.className=c;}
  /* un mot seulement quand la situation change et que ça compte */
  {const S=$('g117S'),T=$('g117St');if(S&&T){const k=/g7([gorpv])/.exec(S.className.replace('g7e','')),c=k?k[1]:'g',t=T.textContent;
     if(t!==say.t){say.t=t;const imp=/bout|Plus de gaz|Dernière|Il a du gaz|caché|À sa place|Il suit/.test(t),n=say.seen[t]=(say.seen[t]||0)+1;say.at=imp&&run&&GAL.sDone&&(c==='r'||n<=1||/Dernière/.test(t)&&n<=2||/Il suit/.test(t)&&n<=4)?now:-9;}
     const on=run&&now-say.at<2.6&&now-info.at>3&&!GAL.jArm;S.classList.toggle('v4on',on);}}
  /* chrono et écart : à chaque kilomètre et aux 500 mètres */
  if(run&&GAL.sDone){const k=rem<=500?.5:Math.ceil(rem/1000);if(k<info.k){info.k=k;info.at=now;const H=G.horses.filter(h=>!h.dq),L=H.reduce((a,h)=>h.d>a.d?h:a,p),v=Math.max(4,p.speed||0),s2=H.filter(h=>h!==p).reduce((a,h)=>!a||h.d>a.d?h:a,null),g=(L===p?(s2?p.d-s2.d:0):L.d-p.d)/v;$('v4I').innerHTML=(k===.5?'500 m':(k*1000).toLocaleString('fr-FR')+' m')+'<span>'+g117Fmt(G.t)+'</span><span>'+(L===p?'en tête':'à '+g.toFixed(1).replace('.',',')+' s du premier')+'</span>';}}
  $('v4I').classList.toggle('on',run&&now-info.at<3&&!p.finished);
  /* petite barre du saut : mêmes temps qu'avant, la zone verte va jusqu'au pied de l'obstacle */
  if(run&&GAL.jArm&&!p.dq){const wm=(1+.6*(1-input.pace))*(GAL.easy?1.3:1)*(p.E<25?.8:1)*g116JK(),z=.22*wm/1.5,y=.10*wm/1.5,W=Math.max(.2,Math.min(.42,z*2)),A=.97-W,x=f=>f<1-z?f/(1-z)*A:A+(f-1+z)/z*W;
    const pr=GAL.jq!=null;if(!pr)J._x=x(1-Math.max(0,Math.min(1,GAL.jtt/1.5)));const q=J.firstChild.children;q[0].style.width=(W*100).toFixed(1)+'%';q[1].style.width=(W*y/z*100).toFixed(1)+'%';q[2].style.left=((J._x||0)*100).toFixed(1)+'%';J.className=pr?'f':J._x>=A?'v':'';
    const b=J.lastChild,t=(p.ji||0)<2?'SAUTE DANS LE VERT':g116JK()<.85?'IL FATIGUE':'';if(b.textContent!==t)b.textContent=t;}
  else if(J.className)J.className='';
  if(GAL.cal){const b=$('g91GoS');if(b&&b.textContent!=='il attend')b.textContent='il attend';}
  const F=$('galFb');if(F&&!F.dataset.v4){F.dataset.v4=1;F.style.setProperty('top','calc(env(safe-area-inset-top) + 98px)','important');F.style.setProperty('bottom','auto','important');}
  const V=$('galVer');if(V){const t=GAL_VER+(window.PQ||typeof PQ!=='undefined'?' · '+(PQ.fps||'-')+' img/s · '+(PQ.cur||''):'');if(V.textContent!==t)V.textContent=t;}}
{const o=gal91Hud;gal91Hud=function(){const r=o.apply(this,arguments);try{ecran();}catch(e){if(!VI.e2){VI.e2=1;console.warn('écran',e);}}return r;};}
{const u0=update;update=function(dt){const r=u0.apply(this,arguments);try{if(!(G&&G.paused))fxTick(Math.min(dt,.1));}catch(e){if(!VI.e3){VI.e3=1;console.warn('particules',e);}}return r;};}
}
