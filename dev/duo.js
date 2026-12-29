
/* ===== v122 : course à plusieurs plus fluide, volte sans arrêt =====
   1) volte : chacun monte, tourne, puis continue au petit trot et accélère avec les autres ; personne ne s'arrête derrière la ligne
   2) à plusieurs : deux chevaux menés par deux téléphones différents ne peuvent plus se bloquer l'un l'autre jusqu'à l'arrêt
   3) départ donné quand tous les téléphones ont fini de charger ; chevaux distants affichés sans à-coups */
if(!HMG){
/* ---------- 1) volte continue ---------- */
const DU_VT=6.6,DU_V1=13.2,DU_BACK=20,DU_B=1.2;            // allure de montée, allure sur l'élastique, recul du groupe, durée du passage au petit trot (s)
const duOk=()=>!!(G&&G.vj&&!G.vjM&&G.vjS);
{const i0=vjInit;vjInit=function(){i0();if(!duOk())return;const Q=G.horses.map(h=>h.vj.q),m=Math.max(...Q.map(q=>q.j||0))+1;
  for(const q of Q){if(q._b)continue;q._b=1;q.d-=DU_BACK;
    /* file plus aérée pendant le demi-tour (toute la largeur de la piste sert), on se resserre ensuite dans les couloirs */
    if(q.col&&m>1){const mc=Q.filter(x=>x.g===q.g).length,ls=Math.min(2.3,(TRACK_W-2.4)/(m-1));q.Lo=1.2+ls*(mc-1-q.j)-VJ_RU;q.td=(5.3-ls)*q.j/VJ_VT;}}
  for(const h of G.horses){h.vj.d=h.vj.q.d+h.vj.dj;h._vs=null;}vjPlace();};}
/* position le long de la piste, t secondes après la fin du demi-tour : ralentit de vt à vc, garde vc, puis accélère jusqu'à l'élastique */
const duX=(P,t)=>{const a=(P.vc-P.vt)/DU_B,t1=Math.min(t,DU_B);let x=P.vt*t1+a*t1*t1/2;if(t<=DU_B)return x;const tr=P.T-P.r,t2=Math.min(t,tr);x+=P.vc*(t2-DU_B);if(t<=tr)return x;const u=t-tr;return x+P.vc*u+(DU_V1-P.vc)/P.r*u*u/2;};
const duV=(P,t)=>t<DU_B?P.vt+(P.vc-P.vt)*t/DU_B:t<P.T-P.r?P.vc:P.vc+(DU_V1-P.vc)*Math.min(1,(t-P.T+P.r)/P.r);
/* deux attelages (1,5 x 4,3 m) sont-ils séparés ? */
const duSep=(A,B)=>{for(const n of [[A[2],A[3]],[-A[3],A[2]],[B[2],B[3]],[-B[3],B[2]]]){const pr=X=>Math.abs(X[2]*n[0]+X[3]*n[1])*(G.disc==='monte'?1.45:2.15)+Math.abs(-X[3]*n[0]+X[2]*n[1])*(G.disc==='monte'?.5:.75);if(Math.abs((B[0]-A[0])*n[0]+(B[1]-A[1])*n[1])>pr(A)+pr(B))return true;}return false;};
/* état d'un cheval t secondes après le signal : [d, écart, angle, vitesse] */
const duAt=(V,t)=>{const P=V.P;if(t<P.s0)return [P.d0,P.o0,Math.PI/2,.9];
  const u=t-P.s0;if(t<P.tT){const ua=P.ua,x=u<ua?.9*u+(P.vt-.9)*u*u/(2*ua):(.9+P.vt)/2*ua+(u-ua)*P.vt;return [P.d0,Math.min(P.Lo,P.o0+x),Math.PI/2,u<ua?.9+(P.vt-.9)*u/ua:P.vt];}
  if(t<P.tE){const th=(t-P.tT)/P.TU*Math.PI/2;return [P.d0+P.R-P.R*Math.cos(th),P.Lo+P.R*Math.sin(th),Math.PI/2-th,P.vt];}
  const w=t-P.tE,v=duV(P,w),k=Math.max(0,Math.min(1,(w-.4)/Math.max(1,P.T-1.2))),s=k*k*(3-2*k),ds=(P.oF-P.oS)*6*k*(1-k)/Math.max(1,P.T-1.2);return [P.d1+duX(P,w),P.oS+(P.oF-P.oS)*s,Math.atan2(ds,Math.max(3,v)),v];};
{const g0=vjGo;vjGo=function(){g0();if(!duOk())return;const S=G.vjS,R_=G.vjR||Math.random,H=G.horses,n=H.length,Vs=H.map(h=>h.vj);S.du=1;
  const top=Math.min(TRACK_W-1.2,1+(LANES-1)*LW)-VJ_RU;
  for(const V of Vs){const q=V.q,R=V.R||VJ_RU,vt=DU_VT*(V.vt?V.vt/VJ_VT:1);V.P={d0:V.d,o0:V.o,vt,R,Lo:q.Lo,ua:.6,TU:Math.PI/2*R/vt};}
  /* dans une même file, le suivant tourne juste après celui de devant */
  let Tm=0;for(const V of Vs){const P=V.P,D=Math.max(0,P.Lo-P.o0);P.need=D>.3?P.ua+(D-(.9+P.vt)/2*P.ua)/P.vt:0;P.td=(V.q.td||0)*VJ_VT/DU_VT;Tm=Math.max(Tm,P.need-P.td);}
  for(const V of Vs){const P=V.P;P.s0=Math.max(0,Tm+P.td-P.need+(V.dl||0)*.5);P.tT=P.s0+P.need;P.tE=P.tT+P.TU;P.d1=P.d0+P.R;P.oS=P.Lo+P.R;}
  const lo=1,hi=1+(LANES-1)*LW,by=Vs.slice().sort((a,b)=>a.P.oS-b.P.oS||a.P.d0-b.P.d0),two=n>LANES;
  let best=null;
  for(let tr=0;tr<24&&!(best&&best.c===0);tr++){const par=tr%2,gap=5.4+R_()*.9,w=n>1?(hi-lo)/(n-1):0;
    /* 1re colonne = échelon de devant, 2e colonne = échelon de derrière : personne ne coupe la route de personne */
    const fr=new Set(Vs.slice().sort((a,b)=>b.P.d0-a.P.d0).slice(0,two?Math.ceil(n/2):n));
    const F=tr<16?by.filter(V=>fr.has(V)):by.filter((V,i)=>!two||(i+par)%2===0),B=by.filter(V=>!F.includes(V));
    for(const [L,bk] of [[F,0],[B,1]]){const m=L.length,ww=m>1?(hi-lo)/(m-1):0;L.forEach((V,i)=>{const P=V.P;P.oF=m===1?Math.max(lo,Math.min(hi,P.oS)):Math.max(lo,Math.min(hi,lo+i*ww+(R_()-.5)*Math.max(0,Math.min(.4,ww-(G.disc==='monte'?1.1:1.7)))));P.dF=-.3-(bk?gap+R_()*.5:R_()*.6);});}
    S.Tt=Math.max(...Vs.map(V=>V.P.tE+(V.P.dF-V.P.d1)/((V.P.vt+DU_V1)/2-.35)));
    for(const V of Vs){const P=V.P;P.T=S.Tt-P.tE;P.r=Math.max(1,Math.min(5,P.T-DU_B-.1));P.vc=((P.dF-P.d1)-DU_V1*P.r/2-P.vt*DU_B/2)/(P.T-P.r/2-DU_B/2);
      P.r=P.vc<2.6?Math.max(1,Math.min(3.6,P.T-DU_B-.1)):P.r;P.vc=((P.dF-P.d1)-DU_V1*P.r/2-P.vt*DU_B/2)/(P.T-P.r/2-DU_B/2);}
    let c=0;for(let t=0;t<=S.Tt;t+=.12){const A=Vs.map(V=>duAt(V,t));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=A[i],b=A[j];if(Math.abs(a[0]-b[0])<5&&Math.abs(a[1]-b[1])<5&&!duSep([a[0],a[1],Math.cos(a[2]),Math.sin(a[2])],[b[0],b[1],Math.cos(b[2]),Math.sin(b[2])]))c++;}}
    if(!best||c<best.c)best={c,Tt:S.Tt,P:Vs.map(V=>({...V.P}))};}
  S.Tt=best.Tt;S.duC=best.c;Vs.forEach((V,i)=>{V.P=best.P[i];V.ex=0;});S.TE=Math.max(...Vs.map(V=>V.P.tE));vjUI();};}
{const t0=vjTick;vjTick=function(dt){const S=G.vjS;if(!S||!S.du||G.vjM||(S.ph!=='run'&&S.ph!=='go'))return t0(dt);
  S.t+=dt;G.vjT+=dt;const t=S.t,H=G.horses;if(S.ph==='run'&&t>=S.TE){S.ph='go';ivTape(true);vjUI();}
  for(const h of H){const V=h.vj,a=duAt(V,t);V.d=a[0];V.o=a[1]+(V.ex||0);V.phi=a[2];V.v=a[3];
    const f=Math.max(0,1-Math.max(0,t-V.P.s0)/.6),w=vjWob(V,G.vjT,.9*f),F=ivFrame(V.d+w.d,V.o+w.o),wx=Math.cos(V.phi)*F.fx+Math.sin(V.phi)*F.nx,wz=Math.cos(V.phi)*F.fz+Math.sin(V.phi)*F.nz;
    let X=F.x,Y=F.y,Z=F.z,A=Math.atan2(-wz,wx);const P=h._vs;if(P){const k=Math.min(1,dt*(t<1?9+31*t:40));X=P.x+(X-P.x)*k;Y=P.y+(Y-P.y)*k;Z=P.z+(Z-P.z)*k;let dy=A-P.a;dy=Math.atan2(Math.sin(dy),Math.cos(dy));A=P.a+dy*Math.min(1,dt*12);}
    h._vs={t:G.vjT,x:X,y:Y,z:Z,a:A};h.vw={x:X,y:Y,z:Z,yaw:A,speed:V.v};h.speed=V.v;h.vjPull=Math.sin(Math.max(0,Math.min(1,(t-V.P.tT)/V.P.TU))*Math.PI);
    h.vD=V.d;h.laneY=Math.max(0,Math.min(LANES-1,(V.o-1)/LW));h.lane=Math.round(h.laneY);h.home=h.lane<3?0:1;}
  G.count=Math.max(0,S.Tt-t);};}

/* ---------- 2) personne ne se bloque ---------- */
let DUDT=1/60;
const duNet=()=>!!(G&&G.field&&G.field.mode==='net');
const duIgn=(h,o)=>{const u=h.ign&&h.ign[o.num];return u!=null&&G.t<u;};
{const a0=aheadOf;aheadOf=function(h){if(!h.ign||!duNet())return a0(h);let best=null,bg=1e9;for(const o of G.horses){if(o===h||o.dq||duIgn(h,o))continue;if(h.player&&o.net&&(o.nAge==null||o.nAge>1.2))continue;if(Math.abs(o.laneY-h.laneY)<.75&&o.d>h.d){const g=o.d-h.d;if(g<bg){bg=g;best=o;}}}return best;};}
{const s0=step;step=function(h,dt){if(!duNet())return s0(h,dt);DUDT=dt;const d=h.d,v=h.speed||0;s0(h,dt);if(h.dq||h.finished||h.galop){h.blkN=0;return;}
  const a=h.blocked?aheadOf(h):null;h.blkN=a?a.num:0;
  if(a&&a.net){/* chaque téléphone croit l'autre cheval devant : les deux freineraient sans fin. On remonte la file ; si elle revient à lui, il cesse d'en tenir compte */
    let x=a;for(let k=0;k<20&&x;k++){const n=x.net?(x.ns&&x.ns.b)|0:x.blkN|0;x=n?G.horses[n-1]:null;if(x===h){(h.ign||(h.ign={}))[a.num]=G.t+2.5;h.speed=Math.max(h.speed,v);break;}}
    if(!a.galop&&!a.dq)h.speed=Math.max(h.speed,Math.min(v,7));
  }
  if(h.d-d<h.speed*dt*.7)h.d=d+h.speed*dt*.7;};} /* trop près de celui de devant : il lève le pied, il ne se fige jamais */
{const p0=sepHorses;sepHorses=function(){if(!duNet())return p0();const H=G.horses,LM=.86,DM=galGap(),dt=DUDT;for(let i=0;i<H.length;i++){const a=H[i];if(a.dq)continue;for(let j=i+1;j<H.length;j++){const b=H[j];if(b.dq)continue;
  const dd=a.d-b.d,dl=a.laneY-b.laneY,ad=Math.abs(dd),al=Math.abs(dl);if(ad>=DM||al>=LM)continue;const ma=!a.net,mb=!b.net;if(!ma&&!mb)continue;const ig=duIgn(a,b)||duIgn(b,a);
  if(ig||(LM-al)*LW<(DM-ad)){/* il s'écarte en douceur, jamais d'un bond ; le même côté est choisi sur tous les téléphones */
    const s=al>.12?Math.sign(dl):a.num<b.num?1:-1,need=Math.min(LM-al,(ma&&mb?3:1.5)*dt),mv=(h,k)=>{const y=h.laneY;h.laneY=Math.max(0,Math.min(LANES-1,y+k));return Math.abs(h.laneY-y);};
    let r=need;if(ma)r-=mv(a,s*need*(mb?.5:1));if(mb&&r>0)r-=mv(b,-s*r);if(ma&&r>1e-4)mv(a,s*r);}
  else{const k=dd>=0?b:a,f=dd>=0?a:b;if(!k.net){k.d=Math.max(f.d-DM,k.d-2*dt);k.speed=Math.max(Math.min(k.speed||0,f.speed||k.speed||0),(k.speed||0)-2.5*dt);}}}}};}

/* ---------- 3) positions des autres téléphones ---------- */
{const r0=netRecv;netRecv=function(m){r0(m);try{const pl=m&&m.pl||{};
  if(m&&m.from!==NET.id&&m.ev==='s'&&G&&G.field&&G.field.rid===pl.r)for(const a of pl.a||[]){const h=G.horses[a[0]-1];if(h&&h.net&&h.ns)h.ns.b=a[6]|0;}
  if(m&&m.from!==NET.id&&(m.ev==='rdy'||m.ev==='go')&&NET.hold&&NET.hold.rid===pl.r){if(m.ev==='rdy')NET.hold.ok[m.from]=1;else if(m.from===NET.hold.host)duGo(500);}}catch(e){}};}
{const n0=netTick;netTick=function(dt){if(!duNet())return n0(dt);const F=G.field,now=performance.now();
  for(const h of G.horses){if(!h.net)continue;const s=h.ns;
    if((!s&&G.t>4)||(s&&(now-s.rt)/1000>2.5)){h.net=false;h.netLost=true;h.nAge=0;h.nv=null;if(h.speed<6&&!h.dq&&!h.finished)h.speed=Math.max(h.speed,h.vRep||12);continue;}
    if(!s){h.speed=Math.max(h.speed,11);h.d+=h.speed*dt;continue;}
    const b=h.nb||[s],L=b[b.length-1],K=b[b.length-2],rT=G.t;let tD,tY,tV;let j=b.length-1;while(j>0&&b[j-1].t>rT)j--;
    if(rT<=b[0].t){tD=b[0].d-b[0].v*Math.min(1,b[0].t-rT);tY=b[0].y;tV=b[0].v;}
    else if(j>0&&b[j].t>=rT){const p=b[j-1],c=b[j],u=(rT-p.t)/Math.max(1e-3,c.t-p.t);tD=p.d+(c.d-p.d)*u;tY=p.y+(c.y-p.y)*u;tV=p.v+(c.v-p.v)*u;}
    else{const ex=Math.min(2.5,Math.max(0,rT-L.t)),es=Math.min(.6,ex),q=K&&L.t-K.t>.05?1/(L.t-K.t):0,ac=q?Math.max(-1.5,Math.min(1.5,(L.v-K.v)*q)):0,vy=q?Math.max(-1.2,Math.min(1.2,(L.y-K.y)*q)):0;
      tV=Math.max(0,L.v+ac*es);tD=L.d+L.v*ex+ac*es*es/2+(ex-es)*ac*es;tY=Math.max(0,Math.min(LANES-1,L.y+vy*Math.min(.35,ex)));}
    const err=tD-h.d;if(h.nv==null)h.nv=Math.max(0,h.speed||tV);
    if(Math.abs(err)>60){h.d=tD;h.nv=tV;}
    else{const c=Math.max(-.35*Math.max(tV,4),Math.min(6,err*2));h.nv+=(tV+c-h.nv)*Math.min(1,dt*8);h.d+=Math.max(0,h.nv)*dt;} /* il rattrape son écart en changeant un peu d'allure : ni bond, ni arrêt net */
    h.speed=Math.max(0,h.nv);h.vRep=s.v;h.nAge=(now-s.rt)/1000;
    const ny=h.laneY+(tY-h.laneY)*Math.min(1,dt*5);h.latV=(ny-h.laneY)/Math.max(dt,1e-3);h.laneY=ny;h.lane=Math.round(ny);
    h.galop=!!(s.f&1);if((s.f&2)&&!h.dq){h.dq=true;h.galop=false;}if(s.f&4){h.finished=true;h.finishTime=s.ft;}}
  const nEnd=G.horses.filter(h=>!h.net&&(h.player||F.netHost)&&(h.finished||h.dq)).length;if(nEnd!==(F.nEnd||0)){F.nEnd=nEnd;F.sendT=0;}
  F.sendT=(F.sendT||0)-dt;if(F.sendT<=0){F.sendT=(F.netHum||[]).length<=3?.2:.34;const a=[];
    for(const h of G.horses){if(h.net)continue;if(!h.player&&!F.netHost)continue;a.push([h.num,+h.d.toFixed(2),+h.laneY.toFixed(2),+h.speed.toFixed(2),(h.galop?1:0)|(h.dq?2:0)|(h.finished?4:0),h.finished?+h.finishTime.toFixed(2):0,h.blkN|0]);}
    netSend('s',{r:F.rid,t:+G.t.toFixed(2),a});}};}

/* ---------- départ commun : on attend que chaque téléphone ait fini de charger l'hippodrome ---------- */
const duMsg=t=>{const c=$('#count');if(!c)return;c.classList.toggle('hidden',!t);if(t)c.innerHTML=`<div style="font-size:24px">${t}</div><small>Départ dès que tout le monde est prêt</small>`;};
const duGo=ms=>{const H=NET.hold;if(!H||H.go)return;H.go=1;clearInterval(H.iv);setTimeout(()=>{if(NET.hold!==H)return;NET.hold=null;if(G&&G.field&&G.field.rid===H.rid&&G.netClk===0){duMsg('');G.netT0=performance.now();}},ms);};
{const s0=netStartRace;netStartRace=function(pl,isHost){s0.apply(this,arguments);if(!G||!G.field||G.field.rid!==pl.rid||(pl.hum||[]).length<2||!(NET.priv||(NET.jour&&NET.jour.sem)))return;
  if(NET.hold)clearInterval(NET.hold.iv);const H=NET.hold={rid:pl.rid,host:pl.host,ok:{},t:performance.now(),fr:0};G.netT0=Infinity;duMsg('On attend les autres joueurs…');
  /* « prêt » = l'hippodrome a déjà été dessiné quelques fois sur ce téléphone */
  const f=()=>{if(NET.hold!==H)return;if(++H.fr<6)requestAnimationFrame(f);else H.me=1;};requestAnimationFrame(f);
  H.iv=setInterval(()=>{if(NET.hold!==H||!G||!G.field||G.field.rid!==H.rid){clearInterval(H.iv);if(NET.hold===H)NET.hold=null;return;}
    if(H.me)netSend('rdy',{r:H.rid});const el=performance.now()-H.t,all=H.me&&pl.hum.every(u=>u===NET.id||H.ok[u]);
    if(isHost&&(all||(H.me&&el>12000))){netSend('go',{r:H.rid});setTimeout(()=>netSend('go',{r:H.rid}),150);duGo(560);}
    else if(!isHost&&H.me&&el>15000)duGo(0);},300);};}

/* ---------- v123 : sol en mosaïque au départ (Vincennes) ----------
   l'aire de volte passe sur la bande claire de la voiture suiveuse et sur la piste, à quelques centimètres près : le téléphone affichait tantôt l'une, tantôt l'autre.
   Là où elles se superposent, l'ordre est maintenant fixe : la piste dessus, l'aire de volte, puis les bas-côtés (seule la profondeur change, pas leur place à l'image). */
function duSol(){if(!VG)return;const G_=VG.children.filter(o=>o.isMesh&&!Array.isArray(o.material)&&o.material&&o.material.polygonOffset);if(!G_.some(o=>o.material.polygonOffsetFactor===-3))return;
  for(const o of G_){const m=o.material,f=m.polygonOffsetFactor;if((f!==-3&&f!==-1)||m.userData.duSol)continue;m.userData.duSol=1;const b=m.onBeforeCompile,k=m.customProgramCacheKey.bind(m),e=(f===-1?.8:.4).toFixed(2),key=k()+'|sol'+e;
    m.onBeforeCompile=function(sh,r){if(b)b.call(this,sh,r);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float duY;').replace('#include <project_vertex>','#include <project_vertex>\nduY=(modelMatrix*vec4(transformed,1.)).y;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float duY;').replace('#include <logdepthbuf_fragment>','#include <logdepthbuf_fragment>\n#ifdef USE_LOGDEPTHBUF\ngl_FragDepth=log2(vFragDepth*(1.+'+e+'/max(.6,cameraPosition.y-duY)))*logDepthBufFC*.5;\n#endif');};
    m.customProgramCacheKey=()=>key;m.needsUpdate=true;}}
{const n0=newRace;newRace=function(F){const r=n0(F);try{duSol();}catch(e){console.warn('sol',e);}return r;};}
}
