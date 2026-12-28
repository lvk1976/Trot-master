/* Son du jeu (version de test, trot et galop).
   dev/index.html insère ce fichier dans le jeu, juste avant le lancement de la boucle : il a donc
   accès à ses fonctions et n'oblige pas à refaire le patch tm1..tm4.
   1) Il coupe les anciens bruitages et toutes les voix.
   2) Il joue de vrais enregistrements (dev/son/, libres de droits, voir dev/son/SOURCES.md), calés sur les foulées. */
{
const rien=()=>{};
// anciens bruitages : alerte, cravache, sabots, souffle, harnais, rênes, roues, foule
sfx=nz=hoofHit=snort=clink=trotLoad=hoofTick=rien;
// voix : speaker enregistré, voix de synthèse
voxLoad=voxPlay=say=comSay=rien;
// tutoriel : muet, les pages avancent au rythme de la lecture
ttSpeak=(txt,fin)=>{if(fin)ttTimer=setTimeout(fin,Math.max(7000,txt.length*65));};
const b=document.getElementById('ttVoice');if(b)b.style.display='none';

/* ---------- réglages ---------- */
const VOL={general:0.72,moi:1,autres:0.6,peloton:0.32,souffle:0.34,naseaux:0.28,cravache:0.5,stalle:0.55,foule:0.36,clameur:0.5};
const PRES=6,PORTEE=55,AVANCE=0.12; // chevaux entendus un par un, distance maximale (m), avance de programmation (s)
// position et durée (s) de chaque prise dans sprites.wav, durée de boucle des nappes
const SPR={"galop":[[0.0,0.4],[0.43,0.4],[0.8599,0.4],[1.2899,0.4],[1.7199,0.4],[2.1499,0.4],[2.5799,0.4],[3.0099,0.4],[3.4399,0.4],[3.8699,0.4],[4.2999,0.4],[4.7299,0.4],[5.1599,0.4],[5.5899,0.4],[6.0199,0.43],[6.4799,0.43],[6.94,0.43],[7.4,0.43],[7.86,0.43],[8.32,0.43]],"trot":[[8.78,0.235],[9.0449,0.235],[9.3099,0.235],[9.5749,0.235],[9.8399,0.235],[10.1049,0.235],[10.3699,0.235],[10.6349,0.235],[10.8999,0.235],[11.1649,0.235],[11.4299,0.235],[11.6949,0.235],[11.9599,0.235],[12.2248,0.235],[12.4898,0.235],[12.7548,0.235],[13.0198,0.235],[13.2848,0.235]],"souffle":[[13.5497,0.42],[13.9997,0.42],[14.4497,0.42],[14.8997,0.42],[15.3497,0.42],[15.7997,0.42],[16.2497,0.42],[16.6997,0.42],[17.1498,0.42],[17.5998,0.42]],"naseaux":[[18.0497,1.0],[19.0798,0.75],[19.8598,0.75],[20.6398,0.75],[21.4198,0.75],[22.1998,0.75]],"cravache":[[22.9798,0.2],[23.2098,0.2],[23.4398,0.2]],"stalle":[[23.6698,0.8],[24.4997,0.6]],"nappes":{"peloton_galop":20,"peloton_trot":20,"foule":18,"clameur":16}};
const GAL_S=0.413; // durée d'une foulée dans les prises de galop

let SN=null; // sons chargés et bus de mixage
const borne=(x,a,c)=>Math.max(a,Math.min(c,x)),hasard=a=>a[Math.floor(Math.random()*a.length)];
function charge(){
  SN={buf:{},nap:{},crN:0,ouv:0};
  const lim=AC.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=5;lim.attack.value=0.004;lim.release.value=0.18;lim.connect(master);
  SN.bus=AC.createGain();SN.bus.gain.value=0;SN.bus.connect(lim);
  for(const [k,f] of [['sprites','sprites.wav'],...Object.keys(SPR.nappes).map(n=>[n,n+'.mp3'])])
    fetch('dev/son/'+f+'?v=1').then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.arrayBuffer();}).then(a=>new Promise((ok,ko)=>AC.decodeAudioData(a,ok,ko))).then(x=>{SN.buf[k]=x;}).catch(e=>console.warn('son',e));
}
// joue une prise au hasard ; aigu = coupure des aigus (Hz) pour les sons lointains
function joue(cat,t,vol,o={}){const B=SN.buf.sprites;if(!B||vol<0.004)return;
  let i;do i=Math.floor(Math.random()*SPR[cat].length);while(i===SN['d_'+cat]&&SPR[cat].length>1);SN['d_'+cat]=i;const [p,d]=SPR[cat][o.prise==null?i:o.prise];
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B;s.playbackRate.value=o.vit||1;g.gain.value=vol;s.connect(g);let out=g;
  if(o.aigu&&o.aigu<9000){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.aigu;out.connect(f);out=f;}
  if(o.pan&&AC.createStereoPanner){const n=AC.createStereoPanner();n.pan.value=o.pan;out.connect(n);out=n;}
  out.connect(SN.bus);s.start(Math.max(t,AC.currentTime),p,d);}
// nappe continue (peloton, foule) : boucle démarrée à la première utilisation
function nappe(n,vol,vit){const B=SN.buf[n];if(!B)return;let N=SN.nap[n];const t=AC.currentTime;
  if(!N){if(vol<0.004)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B;s.loop=true;s.loopStart=0.15;s.loopEnd=0.15+SPR.nappes[n];g.gain.value=0;s.connect(g);g.connect(SN.bus);s.start(t,0.15+Math.random()*SPR.nappes[n]);N=SN.nap[n]={s,g};}
  if(vol<0.004){N.z=(N.z||0)+1;if(N.z>240){N.s.stop();delete SN.nap[n];return;}}else N.z=0; // silencieuse depuis longtemps : on libère
  N.g.gain.setTargetAtTime(vol,t,0.25);if(vit)N.s.playbackRate.setTargetAtTime(vit,t,0.3);}
const _sv=new THREE.Vector3(),_sr=new THREE.Vector3();
function sabots(dt,now){
  _sr.setFromMatrixColumn(camera.matrixWorld,0);const L=[];
  for(const h of G.horses){const r=h.mesh&&h.mesh.root;if(!r||!r.visible&&!h.player)continue;
    _sv.copy(r.position).sub(camera.position);const d=_sv.length();if(d>PORTEE&&!h.player)continue;
    L.push({h,d,pan:borne(_sv.dot(_sr)/Math.max(6,d),-0.8,0.8),v:h.speed||0});}
  L.sort((a,b)=>(b.h.player?1:0)-(a.h.player?1:0)||a.d-b.d);
  let fond=0,vm=0,nb=0;
  L.forEach((x,i)=>{const h=x.h,S=h.son||(h.son={dern:0,dernS:0,nas:now+2+Math.random()*6,cad:0,ph:h.phase||0,n:0});
    const prox=1/(1+Math.pow(x.d/9,1.4)),gal=!!(G.gal||h.galop);
    // cadence réelle de l'animation (foulées par seconde)
    let dp=((h.phase||0)-S.ph)/(Math.PI*2);dp-=Math.floor(dp);S.ph=h.phase||0;if(dt>0&&dp<0.6)S.cad+=(dp/dt-S.cad)*Math.min(1,dt*8);
    if(x.v>2.5&&!(h.finished&&x.v<3)){fond+=prox;vm+=x.v;nb++;}
    if(i>=PRES&&!h.player)return;
    const vol=(h.player?VOL.moi*Math.max(0.6,prox*1.4):VOL.autres*prox),aigu=h.player?0:borne(9500-x.d*170,1600,9500);
    // réception d'un saut : foulée plus lourde
    if(h.jT!=null){S.saut=1;return;}
    if(S.saut){S.saut=0;joue('galop',now,vol*1.5,{vit:0.85,pan:x.pan,aigu});S.dern=now;return;}
    // à l'arrêt ou au pas : il souffle des naseaux de temps en temps
    if(x.v<2.5){if(now>S.nas&&x.d<25){joue('naseaux',now+0.02,VOL.naseaux*(h.player?1:prox),{vit:0.94+Math.random()*0.12,pan:x.pan,aigu});S.nas=now+6+Math.random()*10;}}
    if(x.v<1.2||S.cad<0.4)return;
    // chaque foulée est programmée juste avant que l'animation y arrive : 1 prise par foulée au galop, 2 posers au trot
    const fr=((h.phase||0)/(Math.PI*2))%1,pas=gal?1:0.5;let reste=(pas-fr%pas)/S.cad;const inter=pas/S.cad;
    if(reste<AVANCE&&now+reste-S.dern>inter*0.6){const t=now+reste;S.dern=t;S.n++;const f=0.85+Math.random()*0.3;
      if(gal)joue('galop',t,vol*f,{vit:borne(GAL_S*S.cad,0.85,1.2)*(0.97+Math.random()*0.06),pan:x.pan,aigu});
      else joue('trot',t,vol*f*borne(x.v/9,0.5,1),{vit:borne(0.9+x.v*0.012,0.9,1.12)*(0.97+Math.random()*0.06),pan:x.pan,aigu});
      // mon cheval respire au rythme de ses foulées, plus fort avec l'effort et la fatigue
      if(h.player&&x.v>6){const ef=borne(h.eff||0,0,1),fa=borne(1-(h.E==null?100:h.E)/(h.Emax||100),0,1),tous=gal?1:4;
        if(S.n%tous===0)joue('souffle',t+inter*0.45,VOL.souffle*(0.25+0.45*ef+0.5*fa),{vit:0.95+Math.random()*0.12+0.08*ef});}}
  });
  const bruit=mode!=='count'&&nb>1?borne(fond/5,0,1):0,v=nb?vm/nb:0;
  nappe('peloton_galop',G.gal?VOL.peloton*bruit:0,borne(0.55+v*0.027,0.8,1.1));
  nappe('peloton_trot',G.gal?0:VOL.peloton*bruit,borne(0.6+v*0.033,0.8,1.12));
}
function public_(){ // rumeur près des tribunes, clameur dans la fin de course
  let rum=0,cla=0;const p=G.player,rem=G.D-p.d,ex=borne(CROWD.u.uEx.value||0,0,1);
  if(!G.training){const pres=Math.pow(Math.max(0,1-crowdNear()/90),1.3);
    if(mode==='count')rum=0.25+0.5*pres;else if(mode==='run'){rum=0.6*pres;if(rem<600)cla=Math.pow(1-Math.max(0,rem)/600,1.5)*(0.5+0.5*pres);}else{rum=0.5;cla=0.35+0.65*ex;}}
  nappe('foule',VOL.foule*rum);nappe('clameur',VOL.clameur*cla,1);
}
function ponctuels(now){
  const E=G.ess;if(E&&(E.crN||0)>SN.crN)joue('cravache',now+0.1,VOL.cravache,{vit:0.95+Math.random()*0.1});SN.crN=E&&E.crN||0; // cravache (boutons)
  const o=G.stalls&&G.stalls.userData?G.stalls.userData.open||0:0; // les portes des stalles s'ouvrent, pas toutes au même instant
  if(o>0&&!SN.ouv)for(const [r,g,v] of [[0,1,1],[0.035,0.6,1.13],[0.07,0.5,0.9]])joue('stalle',now+r,VOL.stalle*g,{prise:r===0.035?1:0,vit:v,pan:r*8-0.28});
  SN.ouv=o>0?1:0;
}
sfx=k=>{if(k==='whip'&&SN&&!muted)joue('cravache',AC.currentTime,VOL.cravache*0.8,{vit:0.95+Math.random()*0.1});}; // cravache du driver au trot
updateAudio=dt=>{if(!AC||AC.state!=='running')return;if(!SN)charge();
  const vif=!!G&&!G.paused&&['count','run','end','replay'].includes(mode),now=AC.currentTime;
  SN.bus.gain.setTargetAtTime(vif&&!muted?VOL.general:0,now,vif?0.25:0.12);
  if(!vif||muted){for(const n in SN.nap)nappe(n,0);SN.ouv=G&&G.stalls&&G.stalls.userData.open>0?1:0;return;}
  try{sabots(dt,now);public_();ponctuels(now);}catch(e){if(!SN.err){SN.err=1;console.warn('son',e);}}};
try{GAL_VER='v108';}catch(e){}
}
