
/* ================= v126 : comportement en course au trot =================
   1. sol : le dégagement de Vincennes rejoint la piste à la même hauteur, l'aire de volte des pistes en herbe est visible
   2. fautes d'allure : 1 à 3 chevaux au galop par course, ils s'écartent vraiment, puis sont distancés ou se remettent au trot
   3. voiture suiveuse : panneaux lumineux avec les numéros distancés, en temps réel
   4. volte : la jauge suit la montée du cheval, le bouton ne bouge plus
   5. encolure : la tête suit la rêne tirée, sinon elle reste droite
   6. autostart : tout droit, ailes rabattues en douceur, sortie par une ouverture de la corde vers la route intérieure */
if(!HMG){
const cdOn=()=>!!(G&&!G.gal&&!G.training&&!G.labo&&G.horses);
const cdS=x=>x<=0?0:x>=1?1:x*x*(3-2*x),cdS5=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10);

/* ---------- 1) sol ---------- */
/* le dégagement arrivait jusqu'à 30 cm plus bas que la piste : au départ des 2 700 m, sabots et roues étaient dans le sol. Il monte maintenant à sa hauteur sur les derniers mètres. */
{const c0=chutePos;let K=null,S=[];chutePos=function(c,off){const t=c0(c,off);if(!CHUTE||c>240)return t;
  if(K!==CHUTE){K=CHUTE;S=[];for(let p=CHUTE.pJ-300;p<=CHUTE.pJ+30;p+=1.5){const q=trackPos(p,TRACK_W/2);S.push(q.x,q.z,q.y);}}
  let b=1e18,y=0;for(let i=0;i<S.length;i+=3){const d=(S[i]-t.x)**2+(S[i+1]-t.z)**2;if(d<b){b=d;y=S[i+2];}}
  const w=1-cdS((Math.sqrt(b)-TRACK_W/2-1.6)/14);t.y+=(y-t.y)*w;return t;};}
{const p0=placeHorse;placeHorse=function(h,dt){p0(h,dt);if(h.vw&&h.vj&&VENUE&&VENUE.relief&&!(G&&G.gal))h.mesh.root.rotation.z=Math.atan(slopeD(h.vj.d))*Math.cos(h.vj.phi||0);};} /* pendant la volte aussi, l'attelage suit la pente */
/* pistes en herbe : la surface de l'aire de volte était dessinée à l'envers, donc invisible ; les chevaux flottaient à plus d'un mètre du sol */
function cdAire(){if(!VG)return;let n=0;for(const o of VG.children){const m=o.material;if(!o.isMesh||o.renderOrder!==-1||!m||!m.polygonOffset||m.side!==THREE.FrontSide||!m.map)continue;const c=m.clone();c.side=THREE.DoubleSide;c.polygonOffsetFactor=c.polygonOffsetUnits=-3;c.userData={};o.material=c;o.receiveShadow=true;n++;}if(n)duSol();}

/* entre le dégagement et la piste il restait un trou en escalier (on voyait l'herbe, 2 m plus bas) : il est bouché à la bonne hauteur */
function cdTrou(){if(!VG||VG.userData.cdTrou||!CHUTE||!(CH_C>0))return;const am=VG.children.find(o=>o.isMesh&&o.renderOrder===-1&&o.material.polygonOffsetFactor===-3);if(!am)return;VG.userData.cdTrou=1;
  const pos=[],uv=[],idx=[],on=[],W=Math.ceil(TRACK_W)+1,MP=[];for(let p=CHUTE.pJ-300;p<=CHUTE.pJ+60;p+=1.5){const t=trackPos(p,TRACK_W/2);MP.push(t.x,t.z);}const onM=(x,z)=>{const m=(TRACK_W/2-1.2)**2;for(let i=0;i<MP.length;i+=2)if((MP[i]-x)**2+(MP[i+1]-z)**2<m)return true;return false;};let r=0;for(let d=-54;d<=70;d+=1.5,r++)for(let o=0;o<=W;o++){const t=posD(d,Math.min(o,TRACK_W+.8));pos.push(t.x,t.y+.03,t.z);uv.push(t.x/14,t.z/17);on.push(onM(t.x,t.z));}
  for(let i=0;i<r-1;i++)for(let j=0;j<W;j++){const k=i*(W+1)+j,q=k+W+1;if(on[k]&&on[k+1]&&on[q]&&on[q+1])continue;idx.push(k,q,k+1,k+1,q,q+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];g.setIndex(idx);g.computeVertexNormals();}
  const m=new THREE.Mesh(g,am.material);m.renderOrder=-1;m.receiveShadow=true;VG.add(m);}

/* ---------- 2) fautes d'allure ---------- */
const cdYM=()=>(Math.min(TRACK_W-1.3,laneOff(LANES-1)+2)-1)/LW; // tout à l'extérieur, au-delà des couloirs de course
function cdPlan(){G.flt=[];G.nfl=0;if(!cdOn())return;const B=G.horses.filter(h=>!h.player);for(const h of G.horses)h.faultD=null;if(B.length<2)return;
  const r=Math.random(),n=Math.min(r<.35?1:r<.75?2:3,Math.max(1,Math.floor(B.length/3)));
  for(let i=0;i<n;i++)G.flt.push({d:rnd(110,Math.max(300,G.D-420)),dq:i===0||Math.random()<.6});}
function cdFautes(){const F=G.flt;if(!F||!F.length)return;const p=G.player,ld=G.horses.reduce((m,h)=>h.dq?m:Math.max(m,h.d),0);
  for(const f of F){if(f.ok||ld<f.d)continue;f.ok=1;if(G.nfl>=F.length)continue;
    const C=G.horses.filter(h=>!h.player&&!h.net&&!h.dq&&!h.galop&&!h.finished&&!h.faults&&G.D-h.d>260);if(!C.length)continue;
    const V=C.filter(h=>h.d-p.d>-3&&h.d-p.d<45),L=V.length&&Math.random()<.75?V:C,h=L[Math.floor(Math.random()*L.length)]; // le plus souvent un cheval que le joueur a sous les yeux
    startGalop(h);if(h.galop)h.fl={t:0,dq:f.dq,T:f.dq?rnd(3.5,5.5):rnd(2.2,3.4)};}}
{const u0=update;update=function(dt){const r=u0(dt);if(mode==='run'&&cdOn()&&!G.paused)cdFautes();return r;};}
/* les fautes spontanées comptent dans le total prévu : jamais plus de trois par course */
{const s0=startGalop;startGalop=function(h){if(!cdOn()||!h||h.player||h.net)return s0.apply(this,arguments);if(G.nfl>=(G.flt||[]).length){h.stab=Math.max(h.stab||0,30);return;}const g=h.galop,r=s0.apply(this,arguments);if(!g&&h.galop){G.nfl++;if(!h.fl)h.fl=G.nfl===1?{t:0,dq:true,T:rnd(3.5,5.5)}:null;}return r;};}
{const a0=aiThink;aiThink=function(h,dt){if(!cdOn()||h.dq||h.finished)return a0(h,dt);
  if(!h.galop){if(h.fl){h.fl=null;h.oV=0;h.lane=Math.max(0,Math.min(LANES-1,Math.round(h.laneY)));h.laneCd=1.5;}return a0(h,dt);}
  const f=h.fl||(h.fl={t:0,dq:Math.random()<.5,T:rnd(2.5,4.5)});f.t+=dt;h.galOut=null;h.lane=h.laneY;h.laneCd=1;a0(h,dt);h.lane=h.laneY;h.recIn=0;h.galopTime=Math.min(h.galopTime,4);
  if(f.dq){if(f.t>f.T&&(h.laneY>cdYM()-1||f.t>9))disq(h,'Disqualifié : galop prolongé');}
  else if(f.t>f.T)h.recIn=4;};}
/* il s'écarte vers l'extérieur sans toucher personne : s'il y a un cheval à côté, il ralentit et passe derrière */
function cdOut(h,dt,y){const M=cdYM();h.oV=Math.min(1.35,(h.oV||0)+2.2*dt);let ny=Math.min(Math.max(M,y),y+Math.min(h.oV,.25+(M-y)*1.4)*dt);
  if(ny>y)for(const o of G.horses){if(o===h||o.finished||(o.dq&&o.laneY>M-.3)||o.laneY<y+.3)continue;const e=o.d-h.d;if(e<-2.7&&o.laneY<y+.7&&o.speed<=h.speed+.4)continue;if(e<4.6&&e>-4.4-Math.max(0,o.speed-h.speed)*.5&&o.laneY-ny<.95){ny=y;h.oV=0;h.speed=Math.max(Math.min(h.speed,8.5),h.speed-1.8*dt);break;}}
  if(ny>M-1.8)for(const o of G.horses){if(o===h||!o.dq||o.laneY<M-1.5||h.finished)continue;const e=o.d-h.d;if(e<5&&(e>0||(e===0&&o.num<h.num)))h.speed=Math.min(h.speed,Math.max(3.5,(o.speed||0)-2.5));} /* deux distancés dehors : l'un derrière l'autre */
  h.laneY=ny;h.latV=dt>0?(ny-y)/dt:0;}
{const s0=step;step=function(h,dt){if(!cdOn()||h.net||h.sim)return s0(h,dt);const y=h.laneY,v=h.speed||0;s0(h,dt);
  if(h.dq){if(y<cdYM()-1&&h.speed<8.5)h.speed=Math.max(h.speed,Math.min(v,8.5));cdOut(h,dt,y);}
  else if(h.galop&&!h.player&&!h.finished){if(!h.blocked)h.speed=Math.max(h.speed,Math.min(v,9.5));cdOut(h,dt,y);}};}
/* un cheval distancé encore dans la file compte comme un obstacle jusqu'à ce qu'il soit sorti */
{const a0=aheadOf;aheadOf=function(h){let b=a0(h);if(!cdOn()||h.dq)return b;for(const o of G.horses)if(o.dq&&o!==h&&!o.net&&o.d>h.d+2.7&&Math.abs(o.laneY-h.laneY)<.75&&(!b||o.d<b.d))b=o;return b;};}

/* ---------- 3) voiture suiveuse : distancés sur les panneaux lumineux ---------- */
const CD_F={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[31,2,4,2,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12]};
function cdLed(g){const R=g.userData.model;if(!R)return null;const mk=(w,h,cols,pos,rx,ry)=>{const c=document.createElement('canvas');c.width=cols*10;c.height=90;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.rotation.order='YXZ';m.rotation.set(rx,ry,0);m.position.set(...pos);R.add(m);return {c,t,cols,k:''};};
  return g.userData.led=[mk(.484,.086,49,[.923,.258,.0013],-.13,Math.PI/2),mk(.936,.086,95,[.2827,.2613,.2965],0,0),mk(.936,.086,95,[.2827,.2603,-.297],0,Math.PI)];}
function cdLedDraw(P,L,on){const x=P.c.getContext('2d'),C=P.cols;x.fillStyle='#0b0b0c';x.fillRect(0,0,C*10,90);const lit=new Set();let cx=2;
  for(const [n,hid] of L){const s=String(n);for(const ch of s){if(!hid||on)CD_F[ch].forEach((b,j)=>{for(let i=0;i<5;i++)if(b>>(4-i)&1)lit.add((cx+i)+','+(j+1));});cx+=6;}cx+=4;}
  for(let i=0;i<C;i++)for(let j=0;j<9;j++){const o=lit.has(i+','+j);x.fillStyle=o?'#ffb21a':'#26221a';x.beginPath();x.arc(i*10+5,j*10+5,o?4.9:2.6,0,7);x.fill();}P.t.needsUpdate=true;}
function cdVan(){if(!ccar||!cdOn())return;const Q=G.dqL||(G.dqL=[]);for(const h of G.horses)if(h.dq&&!Q.some(q=>q.n===h.num))Q.push({n:h.num,t:G.t});
  const D=ccar.userData.led||cdLed(ccar);if(!D||!ccar.visible)return;const T=G.t,on=Math.floor(T*3)%2===0;
  for(const P of D){const per=[];let cur=[],w=2;for(const q of Q){const a=String(q.n).length*6+4;if(w+a-4>P.cols&&cur.length){per.push(cur);cur=[];w=2;}cur.push(q);w+=a;}per.push(cur); // trop de numéros pour le panneau : ils défilent par pages
    const pg=per[per.length>1?Math.floor(T/2.2)%per.length:0],L=pg.map(q=>[q.n,T-q.t<5]),bl=L.some(l=>l[1]),k=JSON.stringify(L)+(bl?on:'');if(k!==P.k){P.k=k;cdLedDraw(P,L,on);}}}
{const p0=placeCtrlCar;placeCtrlCar=function(dt){p0(dt);cdVan();};}

/* ---------- 4) volte : jauge calée sur la montée ---------- */
const CDV={a:-1.5}; // le vert commence quand le nez du cheval passe la ligne blanche
const cdVb=()=>MV_OT-8; // plus haut, il volte de lui-même
const cdVg=()=>Math.min(cdVb(),9);
{const m0=mvTick;mvTick=function(h,dt,S){const V=h.vj,M=V&&V.m;if(M&&S.ph==='free'&&!M.tn&&V.o<CDV.a)M.btn=0;return m0(h,dt,S);};}
{const u0=mvUI;let st=0;mvUI=function(){u0();const el=document.getElementById('mvUI');if(!el||el.classList.contains('hidden'))return;
  if(!st){st=1;const s=document.createElement('style');s.textContent='@keyframes cdGl{50%{box-shadow:0 0 0 14px rgba(47,191,106,.28),0 8px 22px rgba(0,0,0,.45)}}#mvUI .mvv,#mvUI .mvv.g,#mvUI .mvv.r,#mvUI .mvv.o{transform:translateX(-50%)!important;transition:none}#mvUI .mvv.g{animation:cdGl .9s ease-in-out infinite!important}#mvUI .mvv.r{background:rgba(40,48,66,.82);color:rgba(255,255,255,.55);border-color:rgba(255,255,255,.35);box-shadow:none;opacity:1;pointer-events:none}#mvUI .mvh.go{animation:none!important}#mvUI .mvh{min-width:250px;box-sizing:border-box}';document.head.appendChild(s);}
  const S=G.vjS,V=G.player.vj,M=V.m;if(M.ph==='line'||M.tn)return;const o0=V.q&&V.q.o!=null?Math.min(V.q.o,-8):-22,top=cdVb(),f=o=>Math.max(0,Math.min(100,(o-o0)/(top-o0)*100)),a=f(CDV.a),b=f(cdVg()),fr=S.ph==='free',z=!fr||V.o<CDV.a?'r':V.o<=cdVg()?'g':'o',mb=el.querySelector('.mvb');
  const gb=`linear-gradient(90deg,rgba(200,50,40,.85) 0 ${a}%,#2fbf6a ${a}% ${b}%,rgba(230,150,40,.9) ${b}%)`;if(mb._gb!==gb){mb._gb=gb;mb.style.background=gb;}
  el.querySelector('.mvb i').style.left=f(V.o)+'%';const bt=el.querySelector('.mvv');bt.className='mvv '+(fr?z:'hidden');
  const hd=el.querySelector('.mvh'),tx=!fr?'Ton cheval monte tout seul, tu choisis quand volter':z==='r'?'Attends… pas encore':z==='g'?'MAINTENANT : VOLTE !':'Vite, volte ! tu es en retard';if(hd.textContent!==tx)hd.textContent=tx;hd.className='mvh '+(z==='g'?'go':fr&&z==='r'?'bad':'');};}

/* ---------- 5) encolure ---------- */
{const a0=animHorse;animHorse=function(hm,h,dt){if(!h||!cdOn()||!hm||!hm.root||!hm.root.userData.fb||window.__hlY!=null)return a0(hm,h,dt);
  let c=0;const v=h.speed||0;if(v>3&&!h.vw&&h.d!=null){const s=radAtD(h.d);if(s<1e6)c=DIR*Math.min(.13,11/s);} /* virage : il s'incurve légèrement vers la corde */
  let r=0;if(h.player){const E=G.ess;r=mode==='run'&&E?Math.max(0,E.rR||0)-Math.max(0,E.rL||0):input.R-input.L;r=Math.abs(r)<.06?0:Math.sign(r)*Math.min(1,Math.abs(r)*1.5);}
  else if(!h.vw)r=Math.max(-.5,Math.min(.5,(h.latV||0)*.35))*DIR;
  if(h.vw&&h.vjPull)r=-DIR*.7*h.vjPull;
  window.__hlY=Math.max(-.6,Math.min(.6,c-.5*r));try{return a0(hm,h,dt);}finally{window.__hlY=null;}};}

/* ---------- 6) autostart ---------- */
const CDA={W:2.2};
const cdOff=(X,d)=>X.o0+(-8.8-X.o0)*cdS5((d-X.A)/X.L);
const cdP=(X,d)=>posD(d,cdOff(X,d));
function cdRestore(){for(const f of G_CDR.splice(0))try{f();}catch(e){}}
const G_CDR=[];
function cdSortie(){cdRestore();if(!cdOn()||G.race.start!=='auto'||!VG)return;const X={A:100,L:100,o0:G.carOff};
  /* où ouvrir ? on évite lampadaires, panneaux, arbres et haies déjà en place le long de la corde */
  const ctr=[];for(let d=80;d<=430;d+=4){const t=posD(d,-4);ctr.push([t.x,t.z,t.y]);}
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const c of ctr){x0=Math.min(x0,c[0]-9);x1=Math.max(x1,c[0]+9);z0=Math.min(z0,c[1]-9);z1=Math.max(z1,c[1]+9);}
  const IR=new Set(window.INNER_R||[]),cell=new Map(),v=new THREE.Vector3(),add=(x,y,z)=>{if(x<x0||x>x1||z<z0||z>z1)return;let b=1e9,yy=0;for(let i=0;i<ctr.length;i++){const q=(ctr[i][0]-x)**2+(ctr[i][1]-z)**2;if(q<b){b=q;yy=ctr[i][2];}}if(b>81||y<yy+.35||y>yy+4)return;cell.set(Math.round(x)+','+Math.round(z),1);};
  const mx=new THREE.Matrix4();VG.updateMatrixWorld(true);
  const scan=o=>{if(IR.has(o)||!o.visible)return;if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,mx);v.setFromMatrixPosition(mx).applyMatrix4(o.matrixWorld);if(v.x>=x0&&v.x<=x1&&v.z>=z0&&v.z<=z1){let y=v.y;for(const c of ctr)if((c[0]-v.x)**2+(c[1]-v.z)**2<100){y=c[2]+1;break;}add(v.x,y,v.z);}}return;}
    if(o.isMesh&&o.geometry&&o.geometry.attributes.position){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<x0||b.min.x>x1||b.max.z<z0||b.min.z>z1)return;const P=g.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.x>=x0&&v.x<=x1&&v.z>=z0&&v.z<=z1)add(v.x,v.y,v.z);}}
    for(const c of o.children)scan(c);};
  for(const o of VG.children)scan(o);for(const o of poleGroup.children)scan(o);
  let best=1e9;for(const l of [100,85,120])for(let A=95;A<=300;A+=5){const Y={A,L:l,o0:X.o0};let n=0;for(let d=A+20;d<=A+l+15;d+=1){if(cdOff(Y,d)>1)continue;const t=cdP(Y,d);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(cell.has((Math.round(t.x)+i)+','+(Math.round(t.z)+j)))n++;}const s=n+(A-95)*.02+(inTurn(A+60)?1.5:0)+(l===100?0:.5);if(s<best){best=s;X.A=A;X.L=l;X.obst=n;}}
  G.cdX=X;
  /* ouverture : lisses et poteaux de la corde retirés là où passe la voiture */
  let a=1e9,b=-1e9;for(let d=X.A;d<=X.A+X.L;d+=.5)if(Math.abs(cdOff(X,d)+.75)<CDA.W+.4){a=Math.min(a,d);b=Math.max(b,d);}X.a=a;X.b=b;
  const G1=[];for(let d=a;d<=b;d+=1){const t=posD(d,-.75);G1.push([t.x,t.z]);}const inG=(x,z)=>{for(const q of G1)if((q[0]-x)**2+(q[1]-z)**2<.8)return true;return false;};
  for(const o of IR){if(o.isInstancedMesh){const sv=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,mx);v.setFromMatrixPosition(mx);if(inG(v.x,v.z)){sv.push([i,mx.clone()]);o.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0).setPosition(v.x,-50,v.z));}}if(sv.length){o.instanceMatrix.needsUpdate=true;G_CDR.push(()=>{for(const [i,m] of sv)o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true;});}}
    else{const g=o.geometry,I=g.index,P=g.attributes.position;if(!I)continue;const k=[];let cut=0;for(let i=0;i<I.count;i+=3){const p=I.getX(i),q=I.getX(i+1),r=I.getX(i+2),x=(P.getX(p)+P.getX(q)+P.getX(r))/3,z=(P.getZ(p)+P.getZ(q)+P.getZ(r))/3;if(inG(x,z))cut++;else k.push(p,q,r);}if(cut){const old=I;g.setIndex(k);G_CDR.push(()=>g.setIndex(old));}}}
  /* la voie : une bande de route qui part de la piste et rejoint la route intérieure, bordée de petites lices */
  const r0=trackPos(0,-11.2),road=VG.children.find(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material.polygonOffset)return false;const P=o.geometry.attributes.position;return P&&Math.hypot(P.getX(0)-r0.x,P.getZ(0)-r0.z)<.3;});
  const pos=[],uv=[],nor=[],idx=[],S1=[[],[]];let n=0;for(let d=X.A;d<=X.A+X.L+4;d+=1){const o=cdOff(X,d);if(o>CDA.W+1)continue;const t=cdP(X,d),q=cdP(X,d+.5),l=Math.hypot(q.x-t.x,q.z-t.z)||1,nx=-(q.z-t.z)/l,nz=(q.x-t.x)/l;
    const e=trackPos(lapP(d),0),lt=(x,z)=>(x-e.x)*-e.hz+(z-e.z)*e.hx;
    for(const s of [-1,1]){let x=t.x+nx*s*CDA.W,z=t.z+nz*s*CDA.W;const k=Math.max(0,lt(x,z)+.78);x+=e.hz*k;z-=e.hx*k;pos.push(x,t.y+.095,z);nor.push(0,1,0);uv.push(d/12,s<0?0:1);} /* elle commence au bord de la piste */
    if(n){const k=(n-1)*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}n++;
    for(const s of [0,1]){const w=(s?1:-1)*(CDA.W+.35),x=t.x+nx*w,z=t.z+nz*w,lat=lt(x,z);if(lat<-.7&&lat>-5.9)S1[s].push([x,t.y,z]);}}
  const gr=new THREE.Group(),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(n>1){let up=0;for(let i=0;i<idx.length;i+=3){const [A,B,C]=[idx[i]*3,idx[i+1]*3,idx[i+2]*3];up+=(pos[B+2]-pos[A+2])*(pos[C]-pos[A])-(pos[B]-pos[A])*(pos[C+2]-pos[A+2]);}if(up<0)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];}g.setIndex(idx);
  const rm=road?road.material:SM({color:0x4a4b4d,roughness:.95});const m=new THREE.Mesh(g,rm);m.receiveShadow=true;gr.add(m);
  if(!VENUE.plots){const wm=SM({color:0xf7f7f3,roughness:.35});for(const L of S1){if(L.length<4)continue;const c=y=>new THREE.CatmullRomCurve3(L.map(q=>new THREE.Vector3(q[0],q[1]+y,q[2])));for(const [y,r] of [[.98,.065],[.62,.03]]){const t=new THREE.Mesh(new THREE.TubeGeometry(c(y),L.length,r,8),wm);t.castShadow=true;gr.add(t);}
    for(let i=0;i<L.length;i+=3){const po=new THREE.Mesh(new THREE.BoxGeometry(.09,.98,.09),wm);po.position.set(L[i][0],L[i][1]+.49,L[i][2]);gr.add(po);}}}
  scene.add(gr);G_CDR.push(()=>{scene.remove(gr);gr.traverse(o=>{if(o.geometry)o.geometry.dispose();});});}
const cdCarD=t=>{const T=3.4,a=2.4;return t<T?3.6+12*t+a*t*t/2:3.6+12*T+a*T*T/2+(12+a*T)*(t-T);}; // 43 km/h au lâcher, 72 km/h ensuite
{const p0=placeCar;placeCar=function(dt){p0(dt);if(!car||!cdOn()||G.race.start!=='auto'||mode==='count')return;const X=G.cdX;if(!X||mode!=='run'){car.visible=false;return;}
  const d=cdCarD(G.t),t=cdP(X,d),q=cdP(X,d+.6);car.position.set(t.x,t.y+(cdOff(X,d)<2?.09:.05),t.z);car.rotation.y=Math.atan2(-(q.z-t.z),q.x-t.x);
  const e=cdS((G.t-.6)/3.4);for(const w of car.userData.wings){w.scale.z=1;w.rotation.y=(w.userData.s||1)*Math.PI/2*e;} /* ailes : elles se rabattent en un peu plus de 3 secondes */
  if(d>X.A+X.L&&!X.out){const s=new THREE.Vector3(t.x,t.y+1,t.z).project(camera);if(d-G.player.d>240||s.z>1||Math.abs(s.x)>1.15)X.out=1;}car.visible=!X.out;};} /* sur la route intérieure, il file et disparaît hors de la vue ou au loin */

{const n0=newRace;newRace=function(F){const r=n0(F);try{cdAire();cdTrou();}catch(e){console.warn('aire',e);}try{cdPlan();}catch(e){console.warn('fautes',e);}try{cdSortie();}catch(e){console.warn('autostart',e);}return r;};}
{const c0=clearRace;clearRace=function(){cdRestore();return c0.apply(this,arguments);};}
}
