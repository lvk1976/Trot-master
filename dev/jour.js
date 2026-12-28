/* Un jour aux courses (version de test, trot et galop).
   dev/index.html insère ce fichier dans le jeu juste avant le lancement de la boucle, comme hippo.js, centre.js et son.js.
   1. Galop : mêmes écrans que le trot (réunions du jour, demandes des entraîneurs, chevaux de l'écurie engageables).
   2. Avant la course : cote, place attendue, vitesse, endurance, cœur et conseil de placement.
      Le plateau d'une course du jour est tiré avec une graine fixe : la cote et les qualités annoncées dans la proposition
      sont exactement celles de la course.
   3. « Prendre le départ » répond tout de suite : la piste et les chevaux sont préparés pendant la lecture des partants. */
{
const JTABS=['agenda','galjour','reuprop','reunion','prop'];
const jHash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};
const jPl=n=>n===1?'1er':n+'e';
const jCh=n=>n===1?'1re':n+'e';
const jCote=c=>c==null?'–':String(c).replace('.',',');
const jSvg=(p,s)=>`<svg width="${s||16}" height="${s||16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const JIC={v:'<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',e:'<path d="M2 12h4l3-7 5 14 3-7h5"/>',c:'<path d="M12 20s-8-4.6-8-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8C20 15.4 12 20 12 20z" fill="currentColor"/>',s:'<path d="M3 18c3-9 15-9 18 0M12 21v-6"/>',b:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>'};

/* ================= 1. Le programme du galop, au même format que celui du trot ================= */
const JCOND={plat:[['2 ans',24,35],['3 ans',36,47],['3 ans et plus',36,131],['4 ans et plus',48,131]],haies:[['3 ans',36,47],['3 ans et plus',36,131],['4 ans et plus',48,131]],steeple:[['4 ans et plus',48,131],['5 ans et plus',60,131]]};
const JBIG=['longchamp','chantilly','deauville','auteuil','saintcloud'];
const JN1=['Royal','Prince','Golden','Silver','Lord','Lady','Magic','Grand','Belle','Duc','Star','Wild','Noble','Dame','Vaillant','Blue','Mister','Comte'],JN2=['Horizon','Falcon','du Vent','Ardent','de Feu','River','Storm','d’Ivoire','Legend','des Dunes','Spirit','de Minuit','Diamond','des Cimes','Harmony','du Large','Runner','Sauvage'];
const JG={};
function jGalDay(dn){if(JG[dn])return JG[dn];const out=[],seen=new Set();
  galDay(dn).forEach((m,mi)=>{const mt=m.ids[0],R=seeded(dn*6151+jHash(mt)),maxT=JBIG.includes(mt)?4:2;let plat=0;
    m.L.forEach((x,i)=>{const C=JCOND[x.t]||JCOND.plat;
      let A=C[Math.floor(R()*C.length)],ti=i===0?0:Math.min(maxT,Math.floor(Math.pow(R(),1.3)*(maxT+1)));
      /* chaque jour, au moins une course ouverte aux 2 ans et une aux 3 ans qui débutent */
      if(x.t==='plat'&&plat++===0){if(mi===0){A=C[0];ti=0;}else if(mi===2){A=C[1];ti=0;}}
      if(A[1]<36)ti=Math.min(ti,2);
      const T=WK_TIERS[ti],yg=A[1]<36?.6:1,purse=Math.round((T[3]+R()*(T[4]-T[3]))*yg/500)*500;
      let horse='';for(let k=0;k<60&&(!horse||seen.has(horse));k++)horse=JN1[Math.floor(R()*JN1.length)]+' '+JN2[Math.floor(R()*JN2.length)];seen.add(horse);
      out.push({id:'g'+dn+'_'+mt+'_'+i,day:dn,v:mt,vr:x.v,galT:x.t,n:x.n,tier:T[0],D:x.D,start:'stalles',disc:'monte',purse,fee:Math.round(purse*.05/10)*10,age:A,gmin:Math.round(T[1]*yg),gmax:T[2]>=1e12?1e12:Math.round(T[2]*yg),star:T[5],nP:x.nP,horse,
        heure:`${13+Math.floor(i*25/60)}h${String((i*25)%60).padStart(2,'0')}`});});});
  return (JG[dn]=out);}
if(HMG){
  const ph0=venuePhoto;venuePhoto=v=>v==='longchamp'?'dev/img/hip/longchamp.jpg?v=1':ph0(v);
  try{GAL_VER='v112';}catch(e){}
  dayRaces=(dn,only)=>jGalDay(typeof dn==='number'?dn:dayNum(dn)).filter(r=>!only||r.v===only);
  dayVenues=dn=>[...new Set(jGalDay(dn).map(r=>r.v))];
  /* pas de qualification au galop : c'est une règle du trot */
  const b0=engBlock;engBlock=function(h,r){if(h&&h.qualif===false&&!h.ph){h.qualif=true;try{return b0(h,r);}finally{h.qualif=false;}}return b0(h,r);};
  /* course courue sans le joueur : musique de galop (p, h, s) */
  const s0=settleEng;settleEng=function(){const td=dayNum(today()),L=engList().filter(e=>!e.done&&!e.cancel&&e.r.day<td&&e.r.galT);s0();
    for(const e of L){const h=horseByHid(e.hid),x=h&&(h.hist||[]).find(y=>y.auto&&y.n===e.r.n&&y.d===isoD(e.r.day));if(x)x.di={plat:'p',haies:'h',steeple:'s'}[e.r.galT];}if(L.length)saveCfg();};
  const a0=trAsk;trAsk=function(tr){const A=a0(tr);if(A.a==='oui'&&!A.rid){const L=dayRaces(dayNum(today())),R=seeded(dayNum(today())*17+jHash(tr)),r=L[Math.floor(R()*L.length)];if(r){A.rid=r.id;A.horse=r.horse;A.exp=2+Math.floor(R()*3);saveCfg();}}return A;};
}
const jVR=r=>r.vr||r.v,jType=r=>r.galT?GAL_TN[r.galT]:r.disc==='monte'?'Monté':'Attelé';
const jDep=r=>r.galT?(venueById(jVR(r)).surf==='psf'?'PSF':'herbe'):r.start==='volte'?'volté':'autostart';

/* ================= 2. Le plateau de la course, connu dès la proposition ================= */
const J100=v=>Math.round(Math.max(5,Math.min(99,((v==null?.6:v)-.4)/.55*100)));
function jQual(st){return {v:J100(st.vit*.65+st.acc*.35),e:J100(st.end*.7+st.res*.3),c:J100((st.rec==null?.6:st.rec)*.65+st.res*.35),s:J100(st.equ*.4+st.man*.35+st.men*.25)};}
/* cote et rang pour les plateaux qui n'en ont pas (course avec son propre cheval) */
function jOdds(F){if(!F||!F.entries||!['driver','carriere'].includes(F.mode)||F.entries.every(e=>e.cote!=null&&e.fav))return F;
  const f=F.entries.map(e=>100*(e.st.vit*.3+e.st.end*.25+e.st.acc*.15+e.st.res*.15+e.st.equ*.15)),m=f.reduce((a,b)=>a+b,0)/f.length,w=f.map(x=>Math.exp((x-m)/6.5)),W=w.reduce((a,b)=>a+b,0);
  F.entries.forEach((e,i)=>{const c=.82/(w[i]/W);e.cote=Math.min(60,Math.max(1.4,c<10?Math.round(c*10)/10:Math.round(c)));e.fav=1+f.filter(x=>x>f[i]).length;});return F;}
const jSeed=()=>cfg.mode==='driver'&&cfg.v4Rid&&cfg.cashRace?cfg.v4Rid:cfg.mode==='carriere'&&cfg.cRace&&cfg.cRace.eng?cfg.cRace.id+'|'+hidOf(prof.horse):null;
{const g0=genField;genField=function(){const s=jSeed();if(!s)return jOdds(g0());const r=Math.random;Math.random=seeded(jHash(s));try{return jOdds(g0());}finally{Math.random=r;}};}

function jSetup(r,o){cfg.mode='driver';cfg.pathI=null;cfg.cashLv=0;cfg.cashRace={id:'v5-'+r.id,disc:r.disc,D:r.D,start:r.start,cat:'',di:1,nP:r.nP};cfg.cRace=null;cfg.cashOwn=null;if(r.galT)cfg.galT=r.galT;
  cfg.v4Horse=o.horse;cfg.v4V=jVR(r);cfg.v4Exp=o.exp;cfg.v4Rid=r.id;cfg.v4Tr=o.tr;cfg.v4T=`${r.n} · ${v5vn(jVR(r))}`;}
const JO={};
/* la proposition : entraîneur, cheval, sa vraie cote, ses qualités, et la place attendue d'après ses chances */
function jOffer(r){if(JO[r.id])return JO[r.id];const p=v5prop0(r),o={tr:p.tr,horse:r.horse||p.horse,exp:p.exp},K=['mode','pathI','cashLv','cashRace','cRace','cashOwn','galT','v4Horse','v4V','v4Exp','v4Rid','v4Tr','v4T','nRun'],sv=K.map(k=>cfg[k]);
  try{jSetup(r,o);cfg.nRun=r.nP;const F=genField(),e=F.entries.find(x=>x.player),x=seeded(jHash(r.id)+5)();
    o.n=F.entries.length;o.cote=e.cote;o.fav=e.fav;o.q=jQual(e.st);o.rk=jRanks(F,e);o.temp=e.temp;
    o.exp=Math.max(1,Math.min(6,o.n-2,e.fav+(x<.3?-1:x>.75?1:0)));}
  finally{K.forEach((k,i)=>{if(sv[i]===undefined)delete cfg[k];else cfg[k]=sv[i];});}
  return (JO[r.id]=o);}
function jRanks(F,e){const Q=F.entries.map(x=>jQual(x.st)),m=jQual(e.st),o={};for(const k in m)o[k]=1+Q.filter(q=>q[k]>m[k]).length;return o;}
const v5prop0=v5prop;v5prop=r=>jOffer(r);
/* au moins deux demandes par réunion, même pour un débutant */
{const p0=v5props;v5props=function(dn,v){const P=p0(dn,v).slice(),L=dayRaces(dn).filter(x=>x.v===v);for(let k=0;P.length<Math.min(2,L.length)&&k<L.length;k++){const i=(jHash(dn+v)+k*2)%L.length;if(P.some(o=>o.i===i))continue;const pr=v5prop(L[i]);P.push({i,r:L[i],pr,c:Math.max(1,v5conf(pr.tr)),s:0});}return P.sort((a,b)=>a.i-b.i);};}

const jCol=v=>v>=65?'#35d08a':v>=40?'#ffc94a':'#ff7a5c';
const jGauge=(k,n,v,rk,N)=>`<div class="jq"><span class="jq-n">${jSvg(JIC[k],14)}${n}</span><b>${v}</b><i class="jq-b"><i style="width:${v}%;background:${jCol(v)}"></i></i>${rk?`<small>${jPl(rk)} sur ${N}</small>`:''}</div>`;
const jGauges=(q,rk,N,ob)=>`<div class="jqs${ob?' four':''}">${jGauge('v','Vitesse',q.v,rk&&rk.v,N)}${jGauge('e','Endurance',q.e,rk&&rk.e,N)}${jGauge('c','Cœur',q.c,rk&&rk.c,N)}${ob?jGauge('s','Saut',q.s,rk&&rk.s,N):''}</div>`;
const jExp=n=>n===1?'la victoire':jPl(n)+' ou mieux';
/* placement conseillé : au galop, la place où il recharge vraiment son sprint ; au trot, d'après ses qualités */
function jPlace(name,q){const p=HMG?galPrefOf({name}):q.e>=60&&q.c>=50?'devant':q.v>q.e+12||q.e<40?'derriere':'milieu';
  const a=q.e>=65?'Il tient la distance : tu peux lancer de loin, vers 600 m.':q.e>=40?'Garde de la réserve et lance-le dans les 400 derniers mètres.':'Il manque de fond : cache-le et attends les 300 derniers mètres.',
    c=q.c>=65?'Son cœur redescend vite : il supporte plusieurs efforts.':q.c>=40?'':'Son cœur monte vite : évite les longs efforts.';
  const w=HMG?{devant:'Il recharge son sprint quand il court devant.',milieu:'Il recharge son sprint au milieu du peloton.',derriere:'Il recharge son sprint quand il est caché derrière.'}[p]:{devant:'Il peut mener ou se tenir près de la tête.',milieu:'Laisse-le à l’abri au milieu du peloton.',derriere:'Cache-le derrière les autres, il finira plus vite qu’eux.'}[p];
  return {p,t:[w,a,c].filter(Boolean).join(' ')};}
const jPlaceHTML=P=>`<div class="jp"><small>Où le placer</small><div class="jp-s">${[['derriere','Derrière'],['milieu','Milieu'],['devant','Devant']].map(([k,n])=>`<span class="${P.p===k?'on':''}">${n}</span>`).join('')}</div><p>${P.t}</p></div>`;

/* ================= Écrans ================= */
function jElig(dn){const st=(prof.stable||[]).filter(x=>!x.ph),L=dayRaces(dn),E=engList();return st.map(h=>{const hid=hidOf(h),en=[],ok=[],why={};for(const r of L){const e=E.find(e=>e.r.id===r.id&&e.hid===hid);if(e){en.push({r,e});continue;}const b=engBlock(h,r);if(!b)ok.push(r);else why[b]=(why[b]||0)+1;}
  return {h,k:prof.stable.indexOf(h),hid,ok,en,why:(Object.entries(why).sort((a,b)=>b[1]-a[1])[0]||[''])[0]};});}
function jHorseRows(X,dn,v,max){const L=dayRaces(dn),vs=[...new Set(L.map(r=>r.v))],td=dayNum(today()),num=r=>L.filter(x=>x.v===r.v).findIndex(x=>x.id===r.id)+1;
  const row=(r,btn)=>`<div class="jh-r"><span><b>${v?'':`R${vs.indexOf(r.v)+1} · `}C${num(r)}</b> ${v?'':esc(v5vn(r.v))+' · '}${v5h(r.heure,vs.indexOf(r.v))}<small>${esc(r.n)} · ${jType(r)} · ${mgN(r.D)} m · jusqu’à ${mgN(r.purse)} pièces</small></span>${btn}</div>`;
  return X.map(x=>{const en=x.en.filter(o=>!v||o.r.v===v),ok=x.ok.filter(r=>!v||r.v===v);if(!en.length&&!ok.length)return '';
    return `<div class="jh"><div class="jh-t"><b>${esc(x.h.name)}</b><small>${ageTxt(x.h.ageM)} · fraîcheur ${freshOf(x.h)} %</small></div>
     ${en.map(o=>row(o.r,o.e.res||o.e.ran?'<span class="rp-tag">Courue</span>':o.r.day===td?`<button class="rp-b" data-jrun="${o.r.id}|${x.hid}">${mgi('play',13)} Courir</button>`:'<span class="rp-tag">Engagé</span>')).join('')}
     ${ok.length?`<p>${en.length?'Autres courses possibles':'Tu peux l’engager dans'+(ok.length>1?` ${ok.length} courses`:' cette course')} :</p>${ok.slice(0,max||9).map(r=>row(r,`<button class="rp-b sec" data-jeng="${r.id}|${x.k}">Engager<small>${mgN(r.fee)} pièces</small></button>`)).join('')}${ok.length>(max||9)?`<p>et ${ok.length-max} autre${ok.length-max>1?'s':''}, à voir dans chaque réunion.</p>`:''}`:''}</div>`;}).join('');}

jourReunions=function(td){const dn=td+V5.d,dr=dayRaces(dn),vs=[...new Set(dr.map(r=>r.v))],d=new Date(dn*864e5+43200000),JL=['DIMANCHE','LUNDI','MARDI','MERCREDI','JEUDI','VENDREDI','SAMEDI'],ML=['JANVIER','FÉVRIER','MARS','AVRIL','MAI','JUIN','JUILLET','AOÛT','SEPTEMBRE','OCTOBRE','NOVEMBRE','DÉCEMBRE'],done=prof.v5done||{};
  const cards=vs.map((v,i)=>{const L=dr.filter(x=>x.v===v),best=Math.max(...L.map(x=>x.purse)),disc=[...new Set(L.map(jType))].join(', ').toLowerCase(),P=v5props(dn,v),left=P.filter(o=>!done[o.r.id]),nu=i>=2&&v!=='cagnes'&&!HMG;
    return `<button class="jr-c" data-v5reu="${v}" style="animation-delay:${.08+i*.1}s"><span class="jr-ph${nu?' nuit':''}"><img src="${venuePhoto(v)}" alt=""><b class="jr-r">R${i+1}</b>${nu?'<b class="jr-n">Nocturne</b>':''}</span>
      <span class="jr-b"><span class="jr-t"><b>${esc(v5vn(v))}</b><small>${L.length} courses · ${disc}</small></span><span class="jr-h"><small>1re course</small><b>${v5h(L[0].heure,i).replace('h',' h ')}</b></span></span>
      <span class="jd">${left.length?`<b>${left.length} demande${left.length>1?'s':''} d’entraîneur${left.length>1?'s':''}</b>`:'<b class="no">Demandes déjà courues</b>'}${left.slice(0,3).map(o=>`<span><em>C${o.i+1}</em>${esc(o.pr.horse)}<i>${jCote(o.pr.cote)}/1</i></span>`).join('')}</span>
      <span class="jr-k">Jusqu’à ${mgN(best)} €</span></button>`;}).join('');
  const X=jElig(dn),hs=jHorseRows(X,dn,null,2);
  return `<div class="jr"><div class="jr-top"><button class="jr-bk" data-t="accueil" aria-label="Retour à l’accueil">${mgi('back',18)}</button><div class="jr-ti"><small>${JL[d.getUTCDay()]} ${d.getUTCDate()} ${ML[d.getUTCMonth()]}</small><b>Un jour aux courses</b></div><span class="jr-co">${mgN(prof.ecus)} pièces</span></div>
    ${window.__jTabs||''}<div class="jr-in">Choisis une réunion : tu y trouves <b>les demandes des entraîneurs</b> et les courses ouvertes à tes chevaux.</div>
    ${hs?`<div class="rp-h3">${X.some(x=>x.ok.length)?'Tes chevaux peuvent courir aujourd’hui':'Tes chevaux aujourd’hui'}</div>${hs}`:''}${hs?'<div class="rp-h3">Les réunions du jour</div>':''}${cards}</div>`;};

reuProps=function(td){const dn=td+V5.d,dr=dayRaces(dn),vs=[...new Set(dr.map(r=>r.v))],v=V5.v&&vs.includes(V5.v)?V5.v:vs[0],vi=vs.indexOf(v),L=dr.filter(x=>x.v===v),P=v5props(dn,v),st=(prof.stable||[]).filter(x=>!x.ph),allE=engList(),done=prof.v5done||{},W=HMG?'jockeys':'drivers';
  const key=dn+'|'+v,na=V5.rpA===key;V5.rpA=key;let k=0;const dl=()=>`style="animation-delay:${(.12+.07*(k++)).toFixed(2)}s"`;
  const strip=L.map((r,i)=>{const hp=P.some(o=>o.i===i),he=allE.some(e=>e.r.id===r.id);return `<button class="rp-s${hp?' p':''}${he?' e':''}${done[r.id]?' d':''}" data-v5prog="${i}" ${dl()}><b>C${i+1}</b><small>${v5h(r.heure,vi)}</small><i></i></button>`;}).join('');
  const props=P.map(({i,r,pr,c})=>{const pl=done[r.id];return `<div class="rp-c" ${dl()}><div class="rp-ct"><span class="rp-n">C${i+1}<small>${v5h(r.heure,vi)}</small></span><span class="rp-h"><b>${esc(pr.horse)}</b><small>${esc(pr.tr)} · ${esc(r.n)}</small></span><span class="jc"><small>Cote</small><b>${jCote(pr.cote)}<i>/1</i></b></span></div>
    <div class="je">${jSvg(JIC.b,16)}<span>Il attend <b>${jExp(pr.exp)}</b></span><small>${jCh(pr.fav)} chance sur ${pr.n}</small></div>
    ${jGauges(pr.q,null,0,r.galT&&r.galT!=='plat')}
    <div class="rp-cm"><span>${jType(r)} · ${mgN(r.D)} m · ${jDep(r)}</span><span class="rp-st" title="Confiance ${c}/5">${v5stars(c)}</span></div>
    <div class="rp-cb">${pl?`<span class="rp-tag">Courue · ${pl>=99?'DQ':pl+'e'}</span>`:`<button class="rp-b sec" data-v5prr="${i}">Détail</button>${V5.d?'<span class="rp-tag">À courir le jour J</span>':`<button class="rp-b" data-v5accr="${i}">${mgi('play',13)} Prendre</button>`}`}</div></div>`;}).join('');
  const X=jElig(dn),hs=jHorseRows(X,dn,v),el=X.filter(x=>x.ok.some(r=>r.v===v)||x.en.some(o=>o.r.v===v)),no=X.filter(x=>!el.includes(x));
  const horses=hs||`<div class="rp-e" ${dl()}><b>${st.length?'Aucun de tes chevaux ne peut courir ici':'Tu n’as pas encore de cheval'}</b><small>${st.length?'Regarde les autres réunions : les conditions changent d’une course à l’autre.':'Crée ou achète un cheval dans ton écurie.'}</small></div>`;
  return `<div class="jr rp${na?' na':''}"><div class="jr-top"><button class="jr-bk" data-t="agenda" aria-label="Retour aux réunions">${mgi('back',18)}</button><div class="jr-ti"><small>R${vi+1} · ${mgDate(dn).toUpperCase()}</small><b>${esc(v5vn(v))}</b></div><span class="jr-co">${mgN(prof.ecus)} pièces</span></div>
    <div class="rp-hero${vi>=2&&v!=='cagnes'&&!HMG?' nuit':''}"><img src="${venuePhoto(v)}" alt=""><span class="rp-kpi"><span><b class="rp-cnt">${P.length}</b><small>demande${P.length>1?'s':''}</small></span><span><b class="rp-cnt">${el.length}</b><small>cheva${el.length>1?'ux':'l'} à toi</small></span><span><b>${L.length}</b><small>courses</small></span></span></div>
    <div class="rp-strip">${strip}</div><div class="rp-lg"><span><i class="p"></i>demande</span><span><i class="e"></i>engagé</span></div>
    <div class="rp-h3">Demandes des entraîneurs <small>★ confiance</small></div>${props}<p class="rp-mut">Plus les entraîneurs te font confiance, plus ils te proposent de chevaux. Ils choisissent les ${W} qui tiennent le contrat.</p>
    <div class="rp-h3">Mes chevaux</div>${horses}${no.length&&st.length?`<p class="rp-mut">Pas ici : ${no.map(x=>`${esc(x.h.name)} (${esc(x.why||'aucune course ouverte')})`).join(' · ')}</p>`:''}
    <button class="rp-prog" data-v5prog="0" ${dl()}>Voir le programme complet ${mgi('chev',14)}</button></div>`;};

function jProp(td){const dn=td+V5.d,dr=dayRaces(dn),vs=[...new Set(dr.map(r=>r.v))],v=V5.v&&vs.includes(V5.v)?V5.v:vs[0],L=dr.filter(x=>x.v===v),i=Math.min(V5.ri,L.length-1),r=L[i],pr=v5prop(r),c=v5conf(pr.tr),pl=(prof.v5done||{})[r.id],ob=r.galT&&r.galT!=='plat';
  return `<div class="jr rp na"><div class="jr-top"><button class="jr-bk" data-t="reuprop" aria-label="Retour">${mgi('back',18)}</button><div class="jr-ti"><small>C${i+1} · ${esc(v5vn(v)).toUpperCase()}</small><b>${esc(pr.horse)}</b></div></div>
   <div class="rp-c"><div class="rp-ct"><span class="rp-h"><b>${esc(pr.tr)}</b><small>te confie son cheval dans le ${esc(r.n)}</small></span><span class="jc"><small>Cote</small><b>${jCote(pr.cote)}<i>/1</i></b></span></div>
   <div class="je">${jSvg(JIC.b,16)}<span>Il attend <b>${jExp(pr.exp)}</b></span><small>${jCh(pr.fav)} chance sur ${pr.n}</small></div>${jGauges(pr.q,pr.rk,pr.n,ob)}${jPlaceHTML(jPlace(pr.horse,pr.q))}</div>
   <div class="rp-c"><div class="rp-cm" style="margin:0"><span>${jType(r)}</span><span><b>${mgN(r.D)} m</b> · ${jDep(r)}</span><span>${esc(r.tier)}</span><span><b>${mgN(r.purse)} €</b></span></div><div class="rp-cm"><span>Confiance de ${esc(pr.tr)}</span><span class="rp-st">${v5stars(c)}</span></div><p class="rp-mut" style="margin-top:8px">Mieux que la place attendue : +1 en confiance. Moins bien : −1.</p></div>
   ${pl?`<span class="rp-tag">Course déjà courue : ${pl>=99?'disqualifié':jPl(pl)}</span>`:V5.d?'<span class="rp-tag">À courir le jour J</span>':`<button class="rp-b jbig" data-v5accr="${i}">${mgi('play',15)} Prendre</button>`}</div>`;}

/* galop : « Un jour aux courses » = réunions du jour ; l'onglet « Tous les hippodromes » reste celui de hippo.js */
const gj0=galJourHTML;galJourHTML=function(){const h=gj0();if(!/data-hpt="0" class="on"/.test(h))return h;const st=(h.match(/^<style>[\s\S]*?<\/style>/)||[''])[0];window.__jTabs=(h.match(/<div class="hp-tabs">[\s\S]*?<\/div>/)||[''])[0];try{return st+jourReunions(dayNum(today()));}finally{window.__jTabs='';}};
{const h0=v5HTML;v5HTML=function(tab,rI){if(HMG&&tab==='agenda')return galJourHTML();if(tab==='prop')return jProp(dayNum(today()));let h=h0(tab,rI);
  if(tab==='reunion'&&HMG){const dr=dayRaces(dayNum(today())+V5.d),v=V5.v||dr[0].v,L=dr.filter(x=>x.v===v),r=L[Math.min(V5.ri,L.length-1)];let k=0;
    h=h.replace('V volté · AS autostart','').replace(/<small>Monté · ([^<]*?) m AS · /g,(m,d)=>`<small>${jType(L[k++]||r)} · ${d} m · `).replace('<b>Monté</b>',`<b>${jType(r)}</b>`).replace('<small>Départ</small><b>Autostart</b>',`<small>Piste</small><b>${jDep(r)}</b>`);}
  return h;};}

/* ================= Clics : prendre une demande, engager, courir ================= */
const jRace=id=>dayRaces(dayNum(today())+V5.d).find(x=>x.id===id);
let jBack=null;
function jTake(r,o){jSetup(r,o);if(r.galT){galPQ();if(r.galT==='plat')try{stallLoad();}catch(e){}}saveCfg();openPartants();}
function jRun(rid,hid){const e=engList().find(x=>x.r.id===rid&&x.hid===hid),k=(prof.stable||[]).findIndex(h=>h.id===hid);if(!e||k<0)return;setActive(k);cfg.mode='carriere';cfg.cRace=Object.assign({},e.r,{id:'E'+e.r.id,eng:1,v:jVR(e.r)});cfg.disc=e.r.disc;if(e.r.galT){cfg.galT=e.r.galT;galPQ();if(e.r.galT==='plat')try{stallLoad();}catch(x){}}saveCfg();openPartants();}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-jeng],[data-jrun],[data-v5accr],[data-v5acc],[data-wrun],[data-trgo]');if(!b)return;const d=b.dataset;
  if(d.trgo&&!HMG)return;e.stopPropagation();e.preventDefault();
  if(d.jeng){const [id,k]=d.jeng.split('|'),r=jRace(id);if(r){setActive(+k);engage(r);}return;}
  if(d.jrun||d.wrun){jRun(...(d.jrun||d.wrun).split('|'));return;}
  if(d.trgo){const A=(prof.trAsk||{})[d.trgo]||{},r=A.rid&&jRace(A.rid);modalKind=null;$('#modal').classList.add('hidden');if(r)jTake(r,{horse:A.horse,exp:A.exp,tr:d.trgo});return;}
  if(d.v5accr!=null)V5.ri=+d.v5accr;const dr=dayRaces(dayNum(today())),L=dr.filter(x=>x.v===(V5.v&&dr.some(y=>y.v===V5.v)?V5.v:dr[0].v)),r=L[Math.min(V5.ri,L.length-1)];jTake(r,v5prop(r));},true);

/* ================= Écran des partants : ton cheval en tête ================= */
ficheProg=(f0=>function(e,i,F){const h=f0(e,i,F),q=jQual(e.st),ob=HMG&&cfg.galT&&cfg.galT!=='plat',L=[['v','Vitesse',q.v],['e','Endurance',q.e],['c','Cœur',q.c]];if(ob)L.push(['s','Saut',q.s]);
  return h.replace(/<div class="fq">[\s\S]*?<\/div><\/div>(?=\s*<div class="fpt">)/,`<div class="fq jf">${L.map(([k,n,v])=>`<div><span>${jSvg(JIC[k],12)} ${n}</span><i class="jq-b"><i style="width:${v}%;background:${jCol(v)}"></i></i><u>${v}</u></div>`).join('')}</div></div>`);})(ficheProg);
function jMine(F){let el=document.getElementById('pMe');if(!el){el=document.createElement('div');el.id='pMe';$('#pSub').after(el);}
  const e=F&&F.entries&&F.entries.find(x=>x.player);if(!e||!['driver','carriere'].includes(F.mode)){el.innerHTML='';return;}
  const q=jQual(e.st),N=F.entries.length,ob=HMG&&cfg.galT&&cfg.galT!=='plat',tr=F.mode==='driver'&&cfg.v4Exp?cfg.v4Tr:null,ex=tr?cfg.v4Exp:null,nn=e.num||F.entries.indexOf(e)+1,C=NUMC[nn]||NUMC[3],P=jPlace(e.name,q);
  el.innerHTML=`<div class="rp-ct"><span class="jn" style="background:${C[0]};--jn:${C[1]}">${nn}</span><span class="rp-h"><b>${esc(e.name)}</b><small>${tr?'Entraîneur : '+esc(tr):F.mode==='carriere'||F.own!=null?'Cheval de ton écurie':'Ton cheval du jour'}</small></span>${e.cote!=null?`<span class="jc"><small>Cote</small><b>${jCote(e.cote)}<i>/1</i></b></span>`:''}</div>
   <div class="je">${jSvg(JIC.b,18)}<span>${ex?`Place attendue : <b>${jExp(ex)}</b>`:`Son rang attendu : <b>${jPl(e.fav)}</b>`}</span><small>${jCh(e.fav)} chance</small></div>
   ${jGauges(q,jRanks(F,e),N,ob)}${jPlaceHTML(P)}`;}
{const o0=openPartants;openPartants=function(){if(mode==='setup')jBack=JTABS.includes(appTab)?appTab:null;o0();if(!FIELD||$('#partants').classList.contains('hidden'))return;try{jMine(FIELD);
    if(HMG&&FIELD.mode==='carriere'&&FIELD.cRace&&FIELD.cRace.galT){const r=FIELD.cRace;$('#pSub').textContent=`${mgN(r.D)} m · ${galSub(FIELD)} · ${FIELD.entries.length} partants · allocation ${mgN(r.purse)}`;}
    if(HMG)$('#pSub').textContent=$('#pSub').textContent.replace(/ · (PSF|herbe)(?= ·|$)/,FIELD.V.surf==='psf'?' · PSF':' · herbe');}catch(e){console.warn('partants',e);}
    jGoReset();preStart();};}
$('#pBack').addEventListener('click',()=>{preStop();if(jBack){appTab=jBack;jBack=null;renderApp();}});
{const q0=quitRace;quitRace=function(){const F=G&&G.field,b=jBack;q0();if(b&&F&&F.mode!=='net'){appTab=b==='prop'?'reuprop':b;renderApp();}jBack=null;};}

/* ================= 3. Départ rapide ================= */
/* pendant la lecture des partants, on construit la piste puis les chevaux un par un, et on les envoie à la carte graphique */
const PRE={F:null,m:new Map(),use:false,T:0,ready:false};
function preStop(){clearTimeout(PRE.T);const L=[...PRE.m.values()];PRE.m.clear();PRE.F=null;PRE.use=false;PRE.ready=false;if(L.length)disposeHorses(L);}
function preArgs(e,i,F){return {robe:e.robe,cas:e.cas,design:e.design,num:e.num||i+1,sk:e.sk,monte:F.disc==='monte',hi:!!e.player,name:e.name,geq:e.geq};}
function preStart(){preStop();const F=FIELD;if(!F||G||mode!=='setup'||!['driver','carriere'].includes(F.mode))return;PRE.F=F;
  const S=[()=>{if(VENUE!==F.V)buildVenue(F.V);}],alive=()=>PRE.F===F&&FIELD===F&&!G&&mode==='setup';
  F.entries.forEach((e,i)=>S.push(()=>{const m=buildHorse(preArgs(e,i,F));m.root.visible=false;scene.add(m.root);PRE.m.set(e.num||i+1,m);}));
  let tx=null;clearTimeout(VT);const t0=performance.now();
  const step=()=>{if(!alive()){if(PRE.F===F)preStop();return;}
    try{if(HMG&&GHM.st<2&&performance.now()-t0<9000){galHLoad();PRE.T=setTimeout(step,120);return;}
      if(S.length)S.shift()();
      else if(!tx){const s=new Set();for(const g of [VG,...[...PRE.m.values()].map(m=>m.root)])g.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[])for(const k in m){const t=m[k];if(t&&t.isTexture&&!t.isRenderTargetTexture&&t.image)s.add(t);}});tx=[...s];}
      else if(tx.length){const t=performance.now();while(tx.length&&performance.now()-t<14)renderer.initTexture(tx.shift());}
      else{preWarm(F);PRE.ready=true;return;}
    }catch(e){console.warn('préparation',e);PRE.ready=true;return;}
    PRE.T=setTimeout(step,16);};
  PRE.T=setTimeout(step,120);}
/* la piste se prépare déjà sur l'écran des demandes : il ne reste que les chevaux quand on prend une course */
let VT=0,VK='';
function preVenue(r){const V=r&&venueById(jVR(r));if(!V||G||VENUE===V)return;const k=appTab+V.id;if(VK===k)return;VK=k;clearTimeout(VT);VT=setTimeout(()=>{VK='';if(!G&&mode==='setup'&&['reuprop','prop'].includes(appTab)&&VENUE!==V&&!HARAS.on)try{buildVenue(V);}catch(e){console.warn('piste',e);}},900);}
{const r0=renderApp;renderApp=function(){r0();if(mode!=='setup'||G||!['reuprop','prop'].includes(appTab))return;try{const dn=dayNum(today()),dr=dayRaces(dn);if(V5.d||!dr.length)return;const v=V5.v&&dr.some(x=>x.v===V5.v)?V5.v:dr[0].v,L=dr.filter(x=>x.v===v);
    if(appTab==='prop')preVenue(L[Math.min(V5.ri,L.length-1)]);else{const o=v5props(dn,v).find(o=>!(prof.v5done||{})[o.r.id]);preVenue(o&&o.r);}}catch(e){console.warn('piste',e);}};}
/* une image en tout petit, cachée par l'écran des partants : elle compile les effets et envoie les modèles */
function preWarm(F){setRaceOff(F.D);const a=posD(-9,3),b=posD(6,3),H=[...PRE.m.values()],fc=[];
  H.forEach((m,i)=>{const p=posD(-1,1+i*1.2);m.root.position.set(p.x,p.y,p.z);m.root.visible=true;m.root.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;fc.push(o);}});});
  const vp=renderer.getViewport(new THREE.Vector4()),pv=preview&&preview.root.visible;if(preview)preview.root.visible=false;
  try{camera.position.set(a.x,a.y+4,a.z);camera.lookAt(b.x,b.y+1,b.z);camera.updateMatrixWorld();renderer.setViewport(0,0,8,8);renderer.render(scene,camera);}
  finally{renderer.setViewport(vp);for(const o of fc)o.frustumCulled=true;for(const m of H)m.root.visible=false;if(preview)preview.root.visible=pv;}}
{const b0=buildHorse;buildHorse=function(o){if(PRE.use){const m=PRE.m.get(o.num);if(m&&m.jName===o.name){PRE.m.delete(o.num);m.root.visible=true;m.root.position.set(0,0,0);return m;}}const m=b0(o);if(m)m.jName=o.name;return m;};}
{const n0=newRace;newRace=function(F){clearTimeout(PRE.T);PRE.use=PRE.F===F;if(!PRE.use)preStop();try{return n0(F);}finally{preStop();}};}

/* le bouton répond au doigt, un voile annonce le départ, puis la course s'affiche */
const go=$('#pGo'),veil=document.createElement('div');veil.id='jVeil';veil.className='hidden';document.body.appendChild(veil);let jBusy=false;
function jGoReset(){jBusy=false;go.classList.remove('jon');go.textContent='PRENDRE LE DÉPART';}
const jPaint=f=>{let d=0;const g=()=>{if(!d){d=1;f();}};requestAnimationFrame(()=>requestAnimationFrame(g));setTimeout(g,250);};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pGo');if(!b)return;e.stopPropagation();e.preventDefault();if(jBusy||!FIELD)return;jBusy=true;buzz(20);
  const F=FIELD,p=F.entries.find(x=>x.player);if(p&&cfg.strat&&['driver','carriere'].includes(F.mode))p.strat=cfg.strat;
  try{audioInit();}catch(x){} /* le son doit être débloqué pendant l'appui */
  try{const de=document.documentElement;if(!document.fullscreenElement&&de.requestFullscreen&&matchMedia('(pointer:coarse)').matches)de.requestFullscreen().catch(()=>{});}catch(x){}
  go.classList.add('jon');go.textContent='EN PISTE…';veil.innerHTML=`<div><small>En route vers le départ</small><b>${esc(p?p.name:'')}</b><i><u></u></i></div>`;veil.className='';
  jPaint(()=>{try{startRace();}catch(x){console.error(x);}finally{jPaint(()=>{veil.className='hidden';jGoReset();});}});},true);
/* tous les boutons de ces écrans s'enfoncent dès le contact */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.rp-b,.jr-c,.rp-s,.gl-r,.rp-prog,.hp-c,#pGo,#pBack,.mgbtn');if(!b)return;b.classList.add('jdn');const off=()=>{b.classList.remove('jdn');removeEventListener('pointerup',off,true);removeEventListener('pointercancel',off,true);};addEventListener('pointerup',off,true);addEventListener('pointercancel',off,true);},{capture:true,passive:true});

{const s=document.createElement('style');s.textContent=`
.jdn{filter:brightness(1.25);transform:scale(.95)!important}
.jc{flex:none;text-align:center;background:rgba(0,0,0,.32);border:1px solid rgba(255,210,87,.55);border-radius:12px;padding:5px 11px 6px;min-width:58px}.jc small{display:block;font:800 10px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#cfe0ec}.jc b{display:block;font:900 21px/1.05 system-ui,sans-serif;color:#ffd257}.jc i{font-style:normal;font-size:12px;opacity:.8}
.je{display:flex;align-items:center;gap:8px;margin-top:10px;padding:8px 11px;border-radius:12px;background:#ffd257;color:#14324B;font:700 14px/1.25 system-ui,sans-serif}.je svg{flex:none}.je span{flex:1}.je b{font-weight:900}.je small{font-size:11.5px;font-weight:700;opacity:.85;white-space:nowrap}
.jqs{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:9px}.jqs.four{grid-template-columns:repeat(4,1fr);gap:5px}
.jq{background:rgba(0,0,0,.26);border-radius:11px;padding:7px 8px 8px;min-width:0}.jq-n{display:flex;align-items:center;gap:4px;font:800 11px system-ui,sans-serif;color:#d6e6f2;white-space:nowrap}.jqs.four .jq{padding:7px 6px 8px}.jqs.four .jq-n{font-size:10px;gap:2px}.jqs.four .jq-n svg{width:11px;height:11px}
.jq>b{display:block;font:900 20px/1.15 system-ui,sans-serif;color:#fff}.jq-b{display:block;height:6px;border-radius:4px;background:rgba(255,255,255,.16);overflow:hidden}.jq-b i{display:block;height:100%;border-radius:4px}.jq small{display:block;margin-top:4px;font:700 10.5px system-ui,sans-serif;color:#b9cfe0}
.jp{margin-top:10px}.jp>small{font:800 11px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#b9cfe0}.jp-s{display:flex;gap:4px;margin:5px 0 6px}.jp-s span{flex:1;text-align:center;padding:7px 2px;background:rgba(255,255,255,.1);font:800 12px system-ui,sans-serif;color:#b9cfe0}.jp-s span:first-child{border-radius:10px 0 0 10px}.jp-s span:last-child{border-radius:0 10px 10px 0}.jp-s .on{background:#3fd1bb;color:#0b1d2c}.jp p{margin:0;font:600 13px/1.4 system-ui,sans-serif;color:#e6f0f7}
.jr-c{font-family:system-ui,sans-serif}.jd{display:flex;flex-direction:column;gap:4px;margin:8px 14px 4px;padding:9px 11px;border-radius:12px;background:rgba(255,210,87,.12);border:1px solid rgba(255,210,87,.4)}.jd>b{font-size:13px;color:#ffd257}.jd>b.no{color:#b9cfe0;font-weight:700}.jd span{display:flex;gap:8px;font-size:13px;font-weight:700}.jd em{font-style:normal;color:#9fc0d8;min-width:22px}.jd i{font-style:normal;margin-left:auto;color:#ffd257;font-weight:900}
.jh{background:#0e2638;border:1px solid rgba(63,209,187,.45);border-radius:16px;padding:11px 12px;flex-shrink:0}.jh-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.jh-t b{font-size:16px;font-weight:900}.jh-t small{font-size:11.5px;color:#b9cfe0}.jh p{margin:7px 0 2px;font-size:12.5px;color:#3fd1bb;font-weight:700}
.jh-r{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.08);font-size:13px}.jh-r>span:first-child{flex:1;min-width:0}.jh-r small{display:block;font-size:11.5px;color:#b9cfe0;margin-top:2px}.jh .rp-b{flex:none;min-height:44px}.jh .rp-b.sec{flex-direction:column;gap:0;color:#3fd1bb;border:1px solid #3fd1bb}.jh .rp-b.sec small{margin:0;color:#b9cfe0;font-weight:700;font-size:10.5px}
.rp-cb .rp-b{min-height:44px}.jbig{justify-content:center;min-height:52px;font-size:16px;flex-shrink:0}
#partants #pMe:empty{display:none}#partants#partants #pMe{background:linear-gradient(135deg,#183d5a,#0e2638);border-radius:16px;padding:12px 13px;margin:0 0 10px}
#partants#partants #pMe *{color:#fff!important;font-family:system-ui,sans-serif!important}#partants#partants #pMe :is(.rp-h small,.jc small,.jq-n,.jq small,.jp>small,.jp-s span){color:#cfe0ec!important}#partants#partants #pMe .jc b,#partants#partants #pMe .jc i{color:#ffd257!important}
#partants#partants #pMe .je,#partants#partants #pMe .je *{color:#14324B!important}#partants#partants #pMe .je b{font-weight:900}#partants#partants #pMe .jp-s .on{color:#0b1d2c!important}
#pMe .jn{flex:none;width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:19px}#partants#partants #pMe .jn[style]{color:var(--jn)!important}
#pMe .rp-h b{font-size:19px;font-weight:900}
.fq.jf{gap:5px!important}.fq.jf>div{display:flex!important;align-items:center;gap:7px}.fq.jf span{display:flex;align-items:center;gap:4px;width:82px;flex:none;font-size:11.5px!important}.fq.jf .jq-b{flex:1;background:#D8DEE6}.fq.jf u{width:22px;text-align:right;text-decoration:none;font-weight:800;font-size:12px}
#pGo.jon{opacity:.85}
#jVeil{position:fixed;inset:0;z-index:70;background:#0b1d2c;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font-family:system-ui,sans-serif}#jVeil.hidden{display:none}#jVeil small{display:block;font-size:14px;color:#9fc0d8;font-weight:700}#jVeil b{display:block;font-size:28px;font-weight:900;margin:6px 0 18px}#jVeil i{display:block;width:210px;height:6px;margin:0 auto;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.15)}#jVeil u{display:block;width:40%;height:100%;border-radius:4px;background:#ffd257;animation:jv 1s linear infinite}@keyframes jv{from{transform:translateX(-100%)}to{transform:translateX(260%)}}`;document.head.appendChild(s);}
window.__jour={PRE,jOffer,jElig};
}
