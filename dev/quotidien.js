/* Chaque jour (version de test, trot et galop). Inséré par dev/index.html juste après semaine.js, et avant eco.js
   (eco.js remet le niveau du joueur au début de chaque course : il doit passer avant le réglage d'ici).
   1. Course du jour : la même course, le même cheval et les mêmes adversaires pour tout le monde, trois essais,
      classement à la meilleure réduction kilométrique. Le résultat et la récompense arrivent le lendemain.
   2. Rendez-vous du matin : à la première ouverture du jour, ce qui attend le joueur et la série de jours.
      Il remplace le coffre du jour et donne les mêmes cadeaux (CHEST, réglés dans eco.js).
   Le jour est celui du jeu (temps universel), comme la roue et les missions. Serveur : dev/sql/tm_day_results.sql. */
{
/* récompense du lendemain : [jusqu'à cette place, pièces] ; QJ_PART pour tous les autres joueurs classés */
const QJ_GAINS=[[1,300],[3,200],[10,100]],QJ_PART=40,QJ_ESSAIS=3;
const QJ_NIV='medium'; /* même niveau d'adversaires pour tous, Apprentis comme Experts */
const qGain=rk=>{const g=QJ_GAINS.find(x=>rk<=x[0]);return g?g[1]:QJ_PART;};
const qPl=n=>n===1?'1er':n+'e',qS=n=>n>1?'s':'';
const qJr=()=>dayNum(today()),qIso=dn=>new Date(dn*864e5).toISOString().slice(0,10);
const qHash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};
const qRk=t=>__sem.sRk(t),QP=__sem.SP,QB=__sem.SB;
const QG={devant:['Aime être devant','Il recharge son sprint quand il court devant.'],milieu:['Aime le milieu','Il recharge son sprint au milieu du peloton.'],derriere:['Aime être derrière','Il recharge son sprint derrière. Garde-le pour la fin.']};
const qCar=h=>HMG?QG[h.p]:[QP[h.p].n,QP[h.p].d];
const qReste=()=>{const m=Math.max(1,Math.ceil(((qJr()+1)*864e5-Date.now())/6e4));return m>=60?`${Math.floor(m/60)} h${m%60?' '+String(m%60).padStart(2,'0'):''}`:m+' min';};

/* ================= 1. La course du jour ================= */
const QD={};
function qDay(dn){if(QD[dn])return QD[dn];const R=seeded(qHash('jour'+HMU+dn)),pick=L=>L[Math.floor(R()*L.length)],mix=(L,r)=>{L=L.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}return L;};let c;
  if(HMG){const x=pick(galDay(dn).flatMap(m=>m.L));c={v:x.v,D:x.D,S:'stalles',m:1,galT:x.t,nP:x.t==='plat'?12:10};}
  else{const V=FRV().slice().sort((a,b)=>a.id<b.id?-1:1),tour=Math.floor(dn/V.length),v=mix(V,seeded(tour*97+13))[dn%V.length], /* tous les hippodromes passent avant d'en revoir un */
      m=dn%5===0&&venueDistances(v,'monte').length?1:0,L=venueDistances(v,m?'monte':'attele').filter(x=>x.D<=3000),o=pick(L.length?L:venueDistances(v,'attele'));
    c={v:v.id,D:o.D,S:o.start,m,nP:Math.min(12,maxRunners(v,o.start))};}
  let N;if(HMG)N=mix(GAL_NAMES,R);else{N=[];while(N.length<14){const n=genName(pick([...'JKLMNO']),R);if(!N.includes(n))N.push(n);}}
  const K=Object.keys(QP),num=mix(Array.from({length:c.nP},(_,i)=>i+1),R),dec=Math.floor(R()*4);
  c.H=N.slice(0,c.nP).map((n,i)=>{const p=HMG?galPrefOf({name:n}):K[(i+dec)%4],st={};for(const k in QB)st[k]=Math.min(.99,QB[k]+(HMG?0:QP[p].st[k]||0));return {n,p,st,num:num[i],robe:robeRnd(seeded(qHash(n))())};});
  c.me=c.H[0];c.H.sort((a,b)=>a.num-b.num);c.dn=dn;c.vn=v5vn(c.v);
  c.dep=c.galT?(venueById(c.v).surf==='psf'?'PSF':'herbe'):c.S==='volte'?'départ volté':'autostart';c.disc=c.galT?GAL_TN[c.galT].toLowerCase():c.m?'trot monté':'trot attelé';
  c.img=c.galT?(c.galT==='plat'?venuePhoto(c.v):AFF(c.galT)):c.m?AFF('monte'):venuePhoto(c.v);return (QD[dn]=c);}

/* ce que le joueur a fait aujourd'hui, gardé avec sa sauvegarde ; un jour fini attend son classement dans qjDue */
function qMine(){const dn=qJr();let m=prof.qj;if(!m||m.dn!==dn){if(m&&m.best&&m.dn<dn)(prof.qjDue=prof.qjDue||[]).push({dn:m.dn,b:m.best,sent:!m.send});m=prof.qj={dn,n:0,best:null,send:0};}return m;}

const QT={t:0,d:null,err:0,busy:0,dn:0};
const qRpc=(f,b)=>fetch(SBS.u+f,{method:'POST',headers:{apikey:NET.key,Authorization:'Bearer '+NET.key,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.ok?r.json():Promise.reject(r.status));
const qKey=dn=>({p_space:'dev',p_univ:HMU,p_day:qIso(dn),p_uid:tourUid()});
const qSubmit=(dn,b)=>qRpc('tm_day_submit',Object.assign(qKey(dn),{p_pseudo:(cfg.pseudo||'Joueur').trim().slice(0,24)||'Joueur',p_pts:b.pts,p_pos:b.pos,p_n:b.n})).then(r=>{if(!r||r.ok!==true&&!r.err)throw 0;return r;});
function qRedraw(){if(mode!=='setup')return;const y=$('#page')?$('#page').scrollTop:0,a=$('#app').scrollTop,wy=window.scrollY;renderApp();if($('#page'))$('#page').scrollTop=y;$('#app').scrollTop=a;window.scrollTo(0,wy);}
/* un temps qui n'est pas parti (pas de réseau) repart à la prochaine ouverture */
let QPU=0;
function qPush(){const m=qMine(),b=m.best;if(!b||!m.send||QPU)return Promise.resolve();QPU=1;return qSubmit(m.dn,b).then(()=>{if(m.best===b)m.send=0;QT.t=0;saveCfg();}).catch(()=>{}).finally(()=>{QPU=0;if(m.send&&m.best!==b)qPush();else if(appTab==='dujour')qTop(1);});}
function qTop(force){const dn=qJr();if(QT.dn!==dn)Object.assign(QT,{dn,t:0,d:null,err:0});if(QT.busy||!force&&Date.now()-QT.t<30000)return;QT.busy=1;QT.t=Date.now();
  qRpc('tm_day_top',qKey(dn)).then(d=>{if(!d||!Array.isArray(d.top))throw 0;if(QT.dn===dn){QT.d=d;QT.err=0;}}).catch(()=>{QT.err=1;}).finally(()=>{QT.busy=0;if(appTab==='dujour')qRedraw();});}
/* le jour est fini : place définitive lue une seule fois, pièces versées tout de suite */
let QPAY=0,QPT=0;
function qPay(){qMine();const L=prof.qjDue=(prof.qjDue||[]).filter(x=>qJr()-x.dn<=7),D=L[0];if(!D||QPAY||Date.now()-QPT<20000)return;QPAY=1;QPT=Date.now();
  (D.sent?Promise.resolve():qSubmit(D.dn,D.b)).then(()=>{D.sent=true;return qRpc('tm_day_top',qKey(D.dn));}).then(d=>{if(!d||!Array.isArray(d.top))throw 0;if(!d.fini||!(prof.qjDue||[]).includes(D))return;
    prof.qjDue=prof.qjDue.filter(x=>x!==D);const g=d.rank?qGain(d.rank):0;prof.ecus+=g;prof.qjRes={dn:D.dn,rk:d.rank||0,tot:d.total,g,pts:D.b.pts};QPT=0;
    if($('#qjBox')&&$('#qjBox').classList.contains('on'))rdvOpen();else if(g&&mode==='setup')toastApp(`Course du jour : ${qPl(d.rank)} sur ${mgN(d.total)}, +${mgN(g)} pièces`);
    saveCfg();if(mode==='setup'&&appTab==='accueil'&&!modalKind)qRedraw();}).catch(()=>{}).finally(()=>{QPAY=0;});}

const isQj=()=>cfg.mode==='driver'&&cfg.cashRace&&/^jour-/.test(cfg.cashRace.id||'');
function qGo(){const m=qMine(),c=qDay(m.dn);if(m.n>=QJ_ESSAIS){toastApp('Tes trois essais sont faits. Nouvelle course demain.');return;}
  cfg.mode='driver';cfg.pathI=null;if(c.galT){cfg.galT=c.galT;galPQ();if(c.galT==='plat')try{stallLoad();}catch(e){}}
  cfg.cashLv=5;cfg.cashRace={id:'jour-'+c.dn,disc:c.m?'monte':'attele',D:c.D,start:c.S,cat:'',di:1,nP:c.H.length};cfg.cRace=null;cfg.cashOwn=null;
  cfg.v4Horse=c.me.n;cfg.v4V=c.v;cfg.v4Exp=null;cfg.v4Rid=null;cfg.v4Tr=null;cfg.v4T=`Course du jour · ${c.vn}`;saveCfg();openPartants();}
{const g0=genField;genField=function(){if(!isQj())return g0.apply(this,arguments);const c=qDay(+cfg.cashRace.id.slice(5)),rnd0=Math.random;let F;
  Math.random=seeded(qHash('champ'+c.dn));try{F=g0.apply(this,arguments);}finally{Math.random=rnd0;}
  const mine=F.entries.find(e=>e.player),oth=F.entries.filter(e=>!e.player);let k=0;
  F.entries=c.H.map(h=>{const p=h===c.me,b=p?mine:oth[k++]||oth[0],S=horseSilks(h.n);return Object.assign({},b,{player:p,name:h.n,num:h.num,slot:h.num-1,st:Object.assign({},h.st),temp:'calme',eq:.7,fer:0,robe:h.robe,style:HMG?b.style:QP[h.p].s,hasPlugs:true,skills:[],cote:null,fav:0,db:null,age:null},HMG?{geq:galTrainerEq(h.n)}:{},
    p?{cas:[cfg.c1,cfg.c2,cfg.c3,cfg.cs,cfg.ct],design:cfg.design}:{cas:S.cas,design:S.design,strat:HMG?{devant:'tete',milieu:'peloton',derriere:'attente'}[h.p]:{finisseur:'attente',regulier:'peloton',meneur:'tete'}[QP[h.p].s]});});
  F.pnum=F.entries.findIndex(e=>e.player)+1;F.n=F.entries.length;F.dc=1;F.qj=c.dn;F.rowN=8;return F;};}
{const o0=openPartants;openPartants=function(){o0.apply(this,arguments);if(!isQj()||!FIELD||!FIELD.qj)return;$('#partants').classList.add('sem');const m=qMine(),c=qDay(FIELD.qj),h=c.me;
  $('#pSub').textContent=`${c.vn} · ${mgN(c.D)} m · ${c.dep} · ${c.disc} · ${c.H.length} partants · gratuit`;
  const je=document.querySelector('#pMe .je');if(je)je.innerHTML=`${hmI('chrono',18)}<span>Essai <b>${Math.min(QJ_ESSAIS,m.n+1)} sur ${QJ_ESSAIS}</b></span><small>${m.best?'À battre : '+qRk(m.best.pts):'Il compte dès le départ'}</small>`;
  const nm=document.querySelector('#pMe .rp-h small');if(nm)nm.textContent=`${qCar(h)[0]} · le même cheval pour tous`;};}
/* l'essai est compté au départ : quitter une course mal partie ne le rend pas */
{const r0=newRace;newRace=function(F){if(!F||!F.qj)return r0.apply(this,arguments);const d=cfg.diff;let o;cfg.diff=QJ_NIV;try{o=r0.apply(this,arguments);}finally{cfg.diff=d;}
  G.ed=ESSD[QJ_NIV];const m=qMine();if(m.dn===F.qj){m.n++;saveCfg();}return o;};}
{const d0=dcAfter;dcAfter=function(){const F=G&&G.field;if(!F||!F.qj)return d0.apply(this,arguments);try{const p=G.player,m=qMine(),ok=p.finished&&!p.dq;
    const fin=G.horses.filter(h=>h.finished&&!h.dq).sort((a,b)=>a.finishTime-b.finishTime),b=ok&&{pts:Math.round(p.finishTime/G.D*1e4),pos:fin.indexOf(p)+1,n:G.horses.length};
    /* course commencée juste avant la fin du jour : elle compte pour la veille, le serveur l'accepte encore 20 minutes */
    const due=m.dn!==F.qj&&((prof.qjDue=prof.qjDue||[]).find(x=>x.dn===F.qj)||null),old=m.dn===F.qj?m.best:due&&due.b;
    if(!ok){F.qjR={dq:1};return;}const better=!old||b.pts<old.pts;F.qjR={pts:b.pts,better,old};
    if(better){if(m.dn===F.qj){m.best=b;m.send=1;}else if(due){due.b=b;due.sent=false;}else prof.qjDue.push({dn:F.qj,b,sent:false});}
    saveCfg();if(better){if(m.dn===F.qj)qPush();else{QPT=0;qPay();}}}catch(e){console.warn('course du jour',e);}};}
{const s0=showResults;showResults=function(){const r=s0.apply(this,arguments),F=G&&G.field,R=F&&F.qjR;if(!R)return r;const m=qMine(),left=m.dn===F.qj?QJ_ESSAIS-m.n:0,L=[];
  if(R.dq)L.push('<span class="dn">Disqualifié : pas de temps pour cet essai</span>');
  else L.push(`<span class="up">Réduction kilométrique ${qRk(R.pts)}</span>`,R.better?`<span class="up">${R.old?`Tu améliores ton temps (avant : ${qRk(R.old.pts)})`:'Ton premier temps du jour'}</span>`:`<span>Ton meilleur temps reste ${qRk(R.old.pts)}</span>`);
  L.push(`<span>${left>0?`Encore ${left} essai${qS(left)} aujourd’hui`:'Classement définitif et récompense demain matin'}</span>`);G.gainHtml=L.join('');$('#rGain').innerHTML=G.gainHtml;return r;};}
{const q0=quitRace;quitRace=function(){const t=G&&G.field&&G.field.qj;q0.apply(this,arguments);if(t){appTab='dujour';renderApp();}};}

function qBoard(){qPush();qTop();const m=qMine(),b=m.best,d=QT.d,me=(cfg.pseudo||'Moi').trim();let T=d?d.top.slice():[],tot=d?d.total:0;
  /* mon temps pas encore reçu par le serveur : montré à sa place */
  if(b){const i=T.findIndex(x=>x.me);if(i<0&&!(d&&d.rank)||i>=0&&T[i].pts>b.pts){if(i>=0)T.splice(i,1);else tot++;const k=T.filter(x=>x.pts<=b.pts).length;if(k<50)T.splice(k,0,{pseudo:me,pts:b.pts,me:true});}}
  const k=T.findIndex(x=>x.me),rk=k>=0?k+1:d&&d.rank||0;
  return {rk,tot,h:`<div class="dc-lb"><div class="dc-lh"><b>Classement du jour</b><small>${d?`${mgN(tot)} joueur${qS(tot)}`:QT.err?'indisponible':'chargement…'}</small></div>${T.map((x,i)=>`<div class="sm-row${x.me?' me':''}"><b>${i+1}</b><span><em>${esc(x.pseudo)}${x.me?' (toi)':''}</em><small>${mgN(qGain(i+1))} pièces</small></span><i>${qRk(x.pts)}</i></div>`).join('')||`<p class="dc-empty">${QT.err?'Le classement en ligne ne répond pas. Tes temps sont gardés et partiront dès qu’il répondra.':!d?'Chargement du classement…':'Personne n’a encore couru aujourd’hui : à toi d’ouvrir le classement !'}</p>`}</div>`};}
function qPage(){const m=qMine(),c=qDay(m.dn),h=c.me,C=NUMC[h.num]||NUMC[3],B=qBoard(),left=Math.max(0,QJ_ESSAIS-m.n),n=qDay(m.dn+1);
  return `<div class="jr sm qj"><div class="jr-top"><button class="jr-bk" data-t="accueil" aria-label="Retour à l’accueil">${mgi('back',18)}</button><div class="jr-ti"><small>${mgDate(m.dn).toUpperCase()}</small><b>Course du jour</b></div></div>
   <div class="dc-hero sm-hero"><img src="${c.img}" alt=""><div><b>${esc(c.vn)}</b><small>${mgN(c.D)} m · ${c.dep} · ${c.disc} · ${c.H.length} partants</small></div></div>
   <div class="qj-k"><div><small>Essais restants</small><b>${left}</b></div><div><small>Ton meilleur temps</small><b>${m.best?qRk(m.best.pts):'–'}</b></div><div><small>Ta place</small><b>${B.rk?`${qPl(B.rk)}<em> sur ${mgN(B.tot)}</em>`:'–'}</b></div></div>
   <div class="qj-h"><em style="background:${C[0]};color:${C[1]}">${h.num}</em><span><b>${esc(h.n)}</b><small>${qCar(h)[0]}. ${qCar(h)[1]}</small></span></div>
   <p class="sm-in">Aujourd’hui, tout le monde court avec ce cheval, contre les mêmes adversaires. Tu as ${QJ_ESSAIS} essais et seul ton meilleur temps au kilomètre compte. Un essai compte dès le départ, même si tu quittes la course.</p>
   <div class="sm-go">${left?`<button class="dc-go" data-qjgo="1">${mgi('play',16)} COURIR · ESSAI ${m.n+1} SUR ${QJ_ESSAIS}</button>`:`<p><b>Tes ${QJ_ESSAIS} essais sont faits.</b> Nouvelle course dans ${qReste()}.</p>`}</div>
   ${B.h}
   <div class="dc-lb qj-z"><div class="dc-lh"><b>Récompense</b><small>versée demain</small></div><div>${QJ_GAINS.map((g,i)=>{const f=i?QJ_GAINS[i-1][0]+1:1;return `<span><b>${mgN(g[1])}</b><small>${f===1?'1er':f+(g[0]-f>1?'e à ':'e et ')+g[0]+'e'}</small></span>`;}).join('')}<span><b>${QJ_PART}</b><small>les autres</small></span></div></div>
   <p class="sm-in">Fin dans ${qReste()}. Demain : ${esc(n.vn)}, ${mgN(n.D)} m, ${n.disc}.</p></div>`;}

/* ================= 2. Le rendez-vous du matin ================= */
/* d : dernier jour de visite, s : série, max : record, got : jour du dernier cadeau pris, pl : progrès du poulain ce matin */
const rdv=()=>prof.rdv||(prof.rdv={d:null,s:0,max:0,got:'',pl:null,vu:0});
const pret=()=>!!(prof.ident&&!prof.needCreate),chx=()=>(prof.stable||[]).filter(h=>!h.ph&&!h.auction);
/* première visite du jour. Un seul jour manqué est pardonné ; deux de suite et la série repart à 1 */
function visite(){if(!pret())return;const r=rdv(),j=qJr();if(r.d===j)return;if(r.d!=null&&j<r.d){r.d=j;return;}
  r.s=r.d!=null&&j-r.d<=2?r.s+1:1;r.max=Math.max(r.max,r.s);r.d=j;r.pl=null;
  /* le plus jeune cheval de l'écurie (moins de 5 ans) grandit un peu chaque matin où l'on vient, dans la limite de son potentiel */
  const y=chx().filter(h=>h.ageM<60).sort((a,b)=>a.ageM-b.ageM)[0];
  if(y){const k=STATK.filter(q=>y.cap[q]-y.st[q]>=1).sort((a,b)=>(y.cap[b]-y.st[b])-(y.cap[a]-y.st[a]))[0];if(k){const a=Math.round(y.st[k]);y.st[k]=Math.min(y.cap[k],y.st[k]+1);r.pl={n:y.name,k:STATN.find(x=>x[1]===k)[0].toLowerCase(),a,b:Math.round(y.st[k])};}}
  saveCfg();}
const cadeau=()=>{const r=rdv();return CHEST[(Math.max(1,r.s)-1)%CHEST.length];};
const aPrendre=()=>pret()&&rdv().got!==today()&&chestState().last!==today();
function prendre(){if(!aPrendre())return;const r=rdv(),g=cadeau(),c=chestState();r.got=today();c.last=today();c.streak=(r.s-1)%7+1;prof.ecus+=g.e;if(g.f)wallet.fers+=g.f;saveCfg();try{buzz(12);}catch(e){}
  toastApp(`+${mgN(g.e)} pièces${g.f?` et ${g.f} Fers d’or`:''}`);}
/* la meilleure demande du jour, encore à courir */
function demande(){const j=qJr(),done=prof.v5done||{};let B=null;for(const v of [...new Set(dayRaces(j).map(r=>r.v))])for(const o of v5props(j,v)){if(done[o.r.id])continue;const s=o.c*100-(o.pr.cote||50);if(!B||s>B.s)B={s,v,o};}return B;}
function cheval(){const j=qJr(),L=dayRaces(j),E=engList().filter(e=>!e.done&&!e.cancel&&!e.ran&&!e.res&&e.r.day===j);
  for(const e of E){const h=chx().find(x=>x.id===e.hid);if(h)return ['cup',`${h.name} court aujourd’hui`,`${e.r.n}, ${v5vn(e.r.vr||e.r.v)}, ${mgN(e.r.D)} m`,'agenda'];}
  const S=chx().map(h=>({h,f:freshOf(h),st:window.__eco?__eco.stop(h):'',n:L.filter(r=>!engBlock(h,r)).length})),ok=S.filter(x=>x.n&&!x.st).sort((a,b)=>b.f-a.f)[0];
  if(ok)return ['horse',`${ok.h.name} ${ok.f>=70?'est reposé':'peut courir'}`,`Fraîcheur ${ok.f} %, ${ok.n} course${qS(ok.n)} ouverte${qS(ok.n)} aujourd’hui`,'agenda'];
  const b=S.find(x=>x.st);if(b)return ['heart',b.h.name,b.st,'frais'];
  const t=S.filter(x=>x.f<70).sort((a,b)=>b.f-a.f)[0];return t?['heart',`${t.h.name} récupère`,`Fraîcheur ${t.f} %, laisse-le encore se reposer`,'ecurie5']:null;}
function lignes(){const L=[],j=qJr(),r=rdv(),add=(...a)=>L.push(a),ess=f=>{try{return f();}catch(e){console.warn('rendez-vous',e);return null;}};
  const R=prof.qjRes,D=(prof.qjDue||[])[0];
  if(D)add('chrono','Ta dernière course du jour',`${qRk(D.b.pts)}, classement en attente`,'');
  else if(R&&j-R.dn<=7&&(!R.vu||R.vu===j)){R.vu=j;add('cup',R.rk?`${qPl(R.rk)} sur ${mgN(R.tot)} à la course du jour`:'Ta dernière course du jour',R.rk?`${qRk(R.pts)}, +${mgN(R.g)} pièces`:'Ton temps est arrivé trop tard pour le classement','');}
  const c=ess(()=>qDay(j)),m=qMine();if(c)add('chrono','Course du jour',`${c.vn}, ${mgN(c.D)} m · ${m.n>=QJ_ESSAIS?'essais faits':`${QJ_ESSAIS-m.n} essai${qS(QJ_ESSAIS-m.n)}`}`,'dujour');
  const d=ess(demande);if(d)add('mail',`${d.o.pr.tr} te réclame`,`Pour ${d.o.pr.horse}, ${v5vn(d.v)}${d.o.pr.cote?`, cote ${String(d.o.pr.cote).replace('.',',')}/1`:''}`,`prop|${d.v}|${d.o.i}`);
  const h=ess(cheval);if(h)add(...h);
  if(r.pl)add('star',`${r.pl.n} a progressé`,`${r.pl.k[0].toUpperCase()+r.pl.k.slice(1)} ${r.pl.a} → ${r.pl.b}. Il grandit chaque matin où tu viens.`,'ecurie5');
  return L;}
function rdvOpen(){if(!pret()){toastApp('Crée d’abord ton profil et ton poulain');return;}visite();let b=$('#qjBox');if(!b){b=document.createElement('div');b.id='qjBox';document.body.appendChild(b);}
  const r=rdv(),g=cadeau(),pris=!aPrendre(),p=(r.s-1)%7+1,nm=(cfg.pseudo||(prof.ident&&prof.ident.drv)||'').trim(),hh=new Date().getHours();r.vu=qJr();saveCfg();
  b.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Rendez-vous du jour"><button class="qj-x" data-qjx="1" aria-label="Fermer">✕</button><small>${mgDate(qJr()).toUpperCase()}</small><h2>${hh>=18||hh<4?'Bonsoir':'Bonjour'}${nm?' '+esc(nm):''}</h2>
   <div class="qj-s"><div><b>${r.s} jour${qS(r.s)} de suite</b><span>${r.max>r.s?`Ton record : ${r.max} jours`:'Un jour manqué est pardonné, pas deux'}</span></div><p>${[1,2,3,4,5,6,7].map(i=>`<i class="${i<p||i===p&&pris?'on':''}${i===p?' now':''}">${i===7?hmI('gift',16):i}</i>`).join('')}</p>
    <button class="qj-g" data-qjgift="1" ${pris?'disabled':''}>${pris?'Cadeau du jour pris':`Prendre mon cadeau : ${mgN(g.e)} pièces${g.f?` et ${g.f} Fers d’or`:''}`}</button></div>
   ${lignes().map(([i,t,s,go])=>`<${go?'button data-qjt="'+esc(go)+'"':'div'} class="qj-l"><em>${hmI(i,22)}</em><span><b>${esc(t)}</b><small>${esc(s)}</small></span>${go?mgi('chev',16):''}</${go?'button':'div'}>`).join('')}</div>`;b.classList.add('on');}
const rdvClose=()=>{const b=$('#qjBox');if(b)b.classList.remove('on');};
/* s'ouvre seul une fois par jour, sur l'accueil, quand rien d'autre n'est affiché ; pas le jour de la création du profil */
function rdvAuto(){if(mode!=='setup'||appTab!=='accueil'||!introDone||modalKind||!pret()||document.hidden||rdv().vu===qJr())return;if(['#ecBox','#qjBox'].some(x=>$(x)&&$(x).classList.contains('on')))return;if($('#partants')&&!$('#partants').classList.contains('hidden'))return;
  const e=prof.eco;if(rdv().s<=1&&e&&e.next===qJr()+7&&!(prof.dst&&prof.dst.races))return;rdvOpen();}
let QA=0;const plusTard=()=>{clearTimeout(QA);QA=setTimeout(()=>{try{rdvAuto();}catch(e){console.warn('rendez-vous',e);}},450);};
/* l'application laissée ouverte la nuit : au retour, c'est un nouveau jour */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='setup'&&appTab==='accueil'&&!modalKind&&pret()&&rdv().d!==qJr())renderApp();});

/* ================= 3. Accueil, pages et clics ================= */
for(const t of ['dujour'])if(!V5T.includes(t))V5T.push(t);
{const h0=v5HTML;v5HTML=function(t){return t==='dujour'||t==='defi'?qPage():h0.apply(this,arguments);};}
{const o0=openModal;openModal=function(k){if(k==='chest'){rdvOpen();return;}return o0.apply(this,arguments);};}
{const t0=homeTiles;homeTiles=function(){const h=t0.apply(this,arguments);try{const m=qMine(),c=qDay(m.dn),s=rdv().s,left=QJ_ESSAIS-m.n;
  const b=`<div class="qj-b"><button data-t="dujour"><em>${hmI('chrono',24)}</em><span><b>Course du jour</b><small>${esc(c.vn)} · ${left>0?`${left} essai${qS(left)}`:'essais faits'}${m.best?` · ${qRk(m.best.pts)}`:''}</small></span></button><button data-qjr="1"><em>${hmI('gift',24)}</em><span><b>${s} jour${qS(s)}</b><small>de suite</small></span>${aPrendre()?'<u aria-label="Cadeau à prendre">1</u>':''}</button></div>`;
  return h.replace(/(<button class="hm-coin"[\s\S]*?<\/button><\/div>)/,(x)=>x+b);}catch(e){console.warn('accueil du jour',e);return h;}};}
{const r0=renderApp;renderApp=function(){if(mode==='setup'&&appTab==='accueil')try{visite();}catch(e){console.warn('visite',e);}if(appTab==='defi')appTab='dujour';const r=r0.apply(this,arguments);if(mode!=='setup')return r;
  if(appTab==='dujour'){$('#app').classList.add('nv','full');document.body.classList.add('tm-home');}
  if(appTab==='accueil'){qPush();qPay();plusTard();}else if(appTab==='dujour')qPay();
  if(appTab==='recomp'){const b=document.querySelector('[data-daily="chest"]');if(b){b.querySelector('b').textContent='Rendez-vous du jour';b.querySelector('small').textContent=aPrendre()?'Ton cadeau t’attend':`${rdv().s} jour${qS(rdv().s)} de suite, reviens demain`;}}
  return r;};}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);if(mode==='setup'&&appTab==='accueil')plusTard();
  const b=q('[data-qjgo],[data-qjr],[data-qjx],[data-qjgift],[data-qjt]');if(!b){if(e.target.id==='qjBox'){e.stopPropagation();rdvClose();}return;}
  e.stopPropagation();e.preventDefault();const d=b.dataset;
  if(d.qjgo)return qGo();if(d.qjr)return rdvOpen();
  if(d.qjx){rdvClose();qRedraw();return;}
  if(d.qjgift){prendre();rdvOpen();if(!modalKind)qRedraw();return;}
  if(d.qjt){const [t,v,i]=d.qjt.split('|');rdvClose();if(modalKind){modalKind=null;$('#modal').classList.add('hidden');}if(t==='prop'){V5.d=0;V5.v=v;V5.ri=+i;}else if(t==='agenda')V5.d=0;appTab=t;renderApp();window.scrollTo(0,0);if($('#page'))$('#page').scrollTop=0;}},true);

{const s=document.createElement('style');s.textContent=`
.qj-b{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}.qj-b button{position:relative;display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 14px 8px 10px;border:0;border-radius:16px;background:#ffd257;color:#14324B;text-align:left;font-family:Nunito,system-ui,sans-serif;cursor:pointer}
.qj-b button+button{background:#1c3b57;color:#fff}.qj-b em{flex:none;display:flex}.qj-b span{min-width:0}.qj-b b{display:block;font-size:17px;font-weight:900;line-height:1.15}.qj-b small{display:block;font-size:13px;font-weight:700;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.qj-b u{position:absolute;top:-6px;right:-4px;min-width:22px;height:22px;border-radius:11px;background:#C8452F;color:#fff;font:900 13px/22px Nunito,system-ui;text-align:center;text-decoration:none}
.qj-k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.qj-k div{background:rgba(255,255,255,.07);border-radius:16px;padding:10px 6px;text-align:center}.qj-k small{display:block;font-size:12px;font-weight:700;color:#b9cfe0}.qj-k b{display:block;font-size:22px;line-height:1.25;font-weight:900;font-variant-numeric:tabular-nums}.qj-k em{font-style:normal;font-size:13px;font-weight:700}
.qj-h{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:#0e2638}.qj-h em{flex:none;width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;font:900 17px system-ui,sans-serif}.qj-h b{display:block;font-size:17px;font-weight:800}.qj-h small{display:block;font-size:13px;line-height:1.35;color:#cfe0ec;font-weight:600}
.qj-z>div:last-child{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px}.qj-z span{background:rgba(255,255,255,.07);border-radius:12px;padding:8px 4px;text-align:center}.qj-z span b{display:block;color:#ffd257;font-size:17px;font-weight:900}.qj-z span small{font-size:12px;font-weight:700;color:#cfe0ec}
#qjBox{position:fixed;inset:0;z-index:38;display:none;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 12px) 14px calc(env(safe-area-inset-bottom) + 12px);background:rgba(6,14,24,.78)}#qjBox.on{display:flex}
#qjBox>div{position:relative;box-sizing:border-box;width:min(420px,100%);max-height:100%;overflow:auto;padding:18px 16px;border-radius:20px;background:#10283d;color:#fff;font-family:system-ui,sans-serif}#qjBox>div>small{font-size:12px;font-weight:700;color:#b9cfe0}#qjBox h2{margin:2px 48px 12px 0;font-size:24px;line-height:1.15;color:#fff}
#qjBox .qj-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;border-radius:12px;background:none;color:#fff;font-size:18px;cursor:pointer}
.qj-s{padding:12px;border-radius:16px;background:#1c3b57;margin-bottom:10px}.qj-s>div{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 10px}.qj-s>div b{font-size:18px}.qj-s>div span{font-size:13px;color:#cfe0ec}
.qj-s p{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:10px 0}.qj-s i{display:flex;align-items:center;justify-content:center;height:32px;border-radius:9px;background:rgba(255,255,255,.1);font:800 14px system-ui,sans-serif}.qj-s i.on{background:#ffd257;color:#14324B}.qj-s i.now{box-shadow:0 0 0 2px #ffd257}
.qj-g{width:100%;min-height:48px;padding:8px 12px;border:0;border-radius:12px;background:#ffd257;color:#14324B;font:800 16px/1.2 system-ui,sans-serif;cursor:pointer}.qj-g:disabled{background:rgba(255,255,255,.12);color:#cfe0ec;cursor:default}
.qj-l{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;min-height:56px;padding:8px 6px;border:0;border-top:1px solid rgba(255,255,255,.1);background:none;color:#fff;text-align:left;font-family:system-ui,sans-serif}button.qj-l{cursor:pointer}.qj-s+.qj-l{border-top:0}.qj-l em{flex:none;display:flex;color:#ffd257}.qj-l span{flex:1;min-width:0}.qj-l b{display:block;font-size:16px;line-height:1.2}.qj-l small{display:block;margin-top:2px;font-size:13.5px;line-height:1.3;color:#cfe0ec}
@media (min-width:700px) and (orientation:landscape){.hm-h>.qj-b{grid-column:1/-1;grid-row:2}
 .hm-h>.hm-t.big{grid-row:3/6}.hm-h>.sm-e{grid-row:3}.hm-h>.sm-m{grid-row:4}.hm-h>.sm-l{grid-row:5}.hm-h>.hm-t.sm-s,.hm-h>.hm-g{grid-row:6}
 #qjBox>div{width:min(760px,100%);display:grid;grid-template-columns:1fr 1fr;gap:0 16px;align-items:center}#qjBox>div>small,#qjBox h2{grid-column:1/-1}.qj-s{grid-row:3/8;align-self:start}}`;document.head.appendChild(s);}
window.__qj={qDay,qMine,qPay,qGain,rdv,visite,rdvOpen,lignes,QT};
}
