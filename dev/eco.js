/* Économie et niveaux (version de test, trot et galop). Chargé en dernier par dev/index.html.
   1. Deux niveaux. Apprenti : petites courses seulement. À 50 victoires dans les petites courses, on passe Expert, comme un
      vrai driver passe professionnel. Il n'y a plus de réglage de difficulté : le niveau se gagne.
   2. Contrats d'entraîneurs : gratuits, 3 payés par jour si on finit dans les 5 premiers, chevaux de plus en plus bons avec la confiance.
   3. Écurie : pension, maréchal, vétérinaire, blessures, mise au pré. Un cheval ne souffre jamais faute de pièces.
   4. Cadeaux du jour réduits.
   Tous les montants sont dans EC. */
{
const EC={depart:2500,fers:20,victoires:50,fixe:50,part:.10,payes:3,pension:60,ferrure:400,ferJours:21,veto:300,vetoJours:30,conf0:2,places:5};
/* seuls les 5 premiers se partagent l'allocation, dans toutes les courses. Les zéros vont jusqu'à 20 partants : la table d'origine s'arrêtait à 8 */
for(let i=EC.places;i<20;i++)PAY8[i]=0;
const jr=()=>dayNum(today());
const ec=()=>prof.eco||(prof.eco={});
const reels=()=>(prof.stable||[]).filter(h=>!h.ph);
const pro=()=>!!ec().pro;
const pcs=n=>mgN(n)+' pièces';
const jDans=n=>n<=0?'aujourd’hui':n===1?'demain':'dans '+n+' jours';

/* ================= Mise en place, une seule fois par joueur ================= */
function init(){const e=ec();
  if(e.v!==1){e.v=1;prof.ecus=EC.depart;wallet.fers=EC.fers;e.w=0;e.n=0;prof.conf=EC.conf0;prof.confT={};e.rep=0;e.next=jr()+7;}
  else{if(Number.isFinite(e.bal))prof.ecus=e.bal;if(Number.isFinite(e.fers))wallet.fers=e.fers;} /* la version de test remet sinon 999 999 pièces à chaque ouverture */
  niveau();}
function niveau(){const k=pro()?'confirme':'debutant';if(cfg.diff!==k)cfg.diff=k;if(cfg.pathNiv==='medium')cfg.pathNiv='confirme';}
{const s0=saveCfg;saveCfg=function(){const e=ec();if(e.v===1){if(Number.isFinite(prof.ecus))e.bal=prof.ecus;if(Number.isFinite(wallet.fers))e.fers=wallet.fers;}return s0.apply(this,arguments);};}
{const n0=normProf;normProf=function(){const r=n0.apply(this,arguments);try{init();}catch(x){console.warn('eco',x);}return r;};}

/* ================= 1. Deux niveaux ================= */
/* « medium » reste lisible pour la course en direct (semaine.js) et sert de première division aux Experts */
for(const T of [DIFF,PNIV])if(T.medium)Object.defineProperty(T,'medium',{value:T.medium,enumerable:false,configurable:true,writable:true});
DIFF.confirme.n=PNIV.confirme.n='Expert';DIFF.debutant.n=PNIV.debutant.n=CATS.debutant.n=STARS[1]='Apprenti';DIFF.debutant.d='Petites courses, adversaires de plus en plus forts au fil de tes victoires.';DIFF.confirme.d='Toutes les courses, jusqu’aux Groupes.';
/* les rangs d'expérience portaient les mêmes mots que les deux niveaux */
['Novice','Amateur','Driver régulier','Driver reconnu','Driver réputé'].forEach((n,i)=>{RANKS[i]=HMG?n.replace('Driver','Jockey'):n;});
/* la présentation du jeu parlait encore de trois niveaux au choix */
{const T=k=>DTUT.find(d=>d.k===k)||{},a=T('Le parcours'),b=T('Classements'),c=T('À toi de jouer');
  a.k='Ton niveau';a.t='D’Apprenti à Expert';a.x=`Tu commences Apprenti, avec les petites courses de région. À ${EC.victoires} victoires, tu passes Expert : les grandes courses et les Groupes s’ouvrent. Seuls les ${EC.places} premiers de chaque course gagnent des pièces.`;
  a.a=`<div class="ta-lv"><div style="animation-delay:.4s">🟢<b>Apprenti</b>petites courses</div><div style="animation-delay:1.2s">🏅<b>${EC.victoires} victoires</b>à gagner</div><div style="animation-delay:2s">🔴<b>Expert</b>toutes les courses</div></div>`;
  if(b.x)b.x=b.x.replace(', encore plus en Confirmé','');if(c.x)c.x='Crée ton profil, puis va courir tes premières courses d’Apprenti. Bonne course !';}
const ent=(o,L)=>{for(const k of L)if(typeof o[k]==='number')o[k]=Math.round(o[k]);return o;};
/* le niveau Apprenti n'est pas une promenade : il commence à 40 % du chemin vers la première division Expert et y arrive presque à 50 victoires */
const pente=()=>.4+.5*Math.min(1,(ec().w||0)/EC.victoires);
for(const T of [DIFF,ESSD])Object.defineProperty(T,'eco',{enumerable:false,configurable:true,get(){return ent(lerpO(T.debutant,T.medium,pente()),['attMax','attFrom','mf']);}});
{const n0=newRace;newRace=function(F){niveau();
  if(!F||F.sem||F.semNet||F.dc||F.tuto||F.essai||F.mode==='net'||F.pathI!=null)return n0.apply(this,arguments);
  /* en Expert, la division règle les adversaires : 3 = « medium », 1 = « confirme », 2 = entre les deux */
  const d=cfg.diff,k=pro()?'medium':'eco',dv=pro()&&window.__div?__div.div():3,DM=DIFF.medium,EM=ESSD.medium;let r,ed;cfg.diff=k;
  if(dv<3){const u=dv===2?.5:1;DIFF.medium=ent(lerpO(DM,DIFF.confirme,u),['attMax','attFrom','mf']);ESSD.medium=ent(lerpO(EM,ESSD.confirme,u),['mf']);}
  try{ed=ESSD[k];r=n0.apply(this,arguments);}finally{cfg.diff=d;DIFF.medium=DM;ESSD.medium=EM;}
  if(G)G.ed=ed;return r;};}
renderDiff=function(){const e=$('#pDiff');if(e){e.innerHTML='';e.style.display='none';}};
const ouverte=r=>pro()||(r.star||1)<=1;
const cat=r=>(r.star||1)<=1?['Apprenti','d']:(r.star>=4)?['Groupe, Expert','g']:['Expert','x'];
const badge=r=>{const [n,c]=cat(r);return `<span class="eb ${c}">${ouverte(r)?'':'🔒 '}${n}</span>`;};
function jauge(){const w=ec().w||0,N=EC.victoires,P=pro();
  return `<div class="ej"><div class="ej-t"><b>${P?'Driver Expert':'Driver Apprenti'}</b><span>${P?mgN(w)+' victoire'+(w>1?'s':''):`${w} / ${N} victoires`}</span></div>
   ${P?'':`<i class="ej-b" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${w}"><i style="width:${Math.min(100,w/N*100)}%"></i></i>`}
   <p>${P?'Toutes les courses te sont ouvertes, jusqu’aux Groupes II.':`Encore ${N-w} victoire${N-w>1?'s':''} dans les petites courses pour passer Expert, comme un driver qui devient professionnel. Tu pourras alors courir les courses nationales, relevées et les Groupes, avec de plus grosses allocations.`}</p></div>`;}
if(HMG){const j0=jauge;jauge=function(){return j0().replace(/un driver/g,'un jockey').replace(/Driver/g,'Jockey');};}
function victoire(L){const e=ec();e.w=(e.w||0)+1;if(pro()){return;}
  if(e.w>=EC.victoires){e.pro=today();e.fete=1;niveau();L.push('<span class="up">🏅 50 victoires : tu passes Expert !</span>');}
  else L.push(`<span class="up">🏅 ${e.w} / ${EC.victoires} victoires pour passer Expert</span>`);}
{const b0=engBlock;engBlock=function(h,r){const s=h&&!h.ph&&arret(h,r.day);return s||b0(h,r)||(h&&!h.ph&&!ouverte(r)?'Réservée aux Experts':'');};}
{const b0=raceBlock;raceBlock=function(...a){const r=a.find(x=>x&&x.purse!=null&&x.star!=null);if(r&&!ouverte(r))return 'Réservée aux Experts';const s=prof.horse&&!prof.horse.ph&&arret(prof.horse,jr());return s||b0.apply(this,a);};}
{const o0=openPartants;openPartants=function(){if(cfg.mode==='gp'&&!pro()){toastApp('Les grands prix sont réservés aux Experts');return;}
  o0.apply(this,arguments);try{const F=FIELD,r=F&&contrat()&&course();if(r)$('#pSub').textContent=`${mgN(F.D)} m · ${HMG?galSub(F):(F.start==='volte'?'départ volté':'autostart')+' · '+(F.disc==='monte'?'trot monté':'trot attelé')} · ${F.entries.length} partants · allocation ${mgN(r.purse)} · gratuit pour toi`;}catch(x){}};}

/* ================= 2. Contrats d'entraîneurs ================= */
const contrat=()=>cfg.mode==='driver'&&cfg.pathI==null&&!!cfg.v4Rid&&!!cfg.cashRace&&cfg.cashRace.id==='v5-'+cfg.v4Rid;
const course=()=>dayRaces(jr()).find(r=>r.id===cfg.v4Rid)||null;
/* le jeu d'origine prend 180 pièces et verse un prix fixe : à zéro pendant un contrat, le vrai paiement est fait plus bas */
{const C=CASH_LEVELS[0];for(const k of ['mise','prix']){const v=C[k];Object.defineProperty(C,k,{enumerable:true,configurable:true,get:()=>contrat()?0:v});}}
const payes=()=>{const e=ec();return e.cd===today()?e.cn||0:0;};
/* quels chevaux, quelles courses : selon la confiance de l'entraîneur */
const rangs=(c,n)=>c<=2?[Math.min(6,Math.ceil(n*.55)),n]:c===3?[3,Math.min(6,n)]:c===4?[1,4]:[1,2];
const etoiles=c=>!pro()||c<=2?1:c===3?2:c===4?3:5;
const RB={};
{const c0=cashField;cashField=function(L,di,n){const f=c0.apply(this,arguments);if(!contrat())return f;
  const b=RB[cfg.v4Rid]||(RB[cfg.v4Rid]=rangs(v5conf(cfg.v4Tr),f.length)); /* fixé à la première lecture : l'annonce et la course donnent le même cheval */
  Object.defineProperty(f,'filter',{configurable:true,value(){delete f.filter;return f.filter(h=>h._fav>=b[0]&&h._fav<=b[1]);}});return f;};}
{const p0=v5prop;v5prop=function(r){const o=p0(r);if(o&&!o.ec){o.ec=1;if(o.fav>6)o.exp=Math.min(o.n-1,o.fav-1);}return o;};}
{const p0=v5props;v5props=function(dn,v){const ok=o=>o.r.star<=etoiles(o.c),P=p0(dn,v).filter(ok),L=dayRaces(dn).filter(x=>x.v===v);
  for(let i=0;i<L.length&&P.length<2;i++){if(P.some(o=>o.i===i)||L[i].star>1)continue;const pr=v5prop(L[i]);P.push({i,r:L[i],pr,c:v5conf(pr.tr),s:0});}
  return P.sort((a,b)=>a.i-b.i);};}
/* la réputation : une bonne série se sait aussi chez les autres entraîneurs */
{const a0=v5after;v5after=function(){const on=contrat()&&G&&!!cfg.v4Exp,e=ec();let d=0;if(on){const p=G.player,pl=p.dq?99:1+G.horses.filter(h=>h!==p&&h.finished&&!h.dq&&h.finishTime<p.finishTime).length;d=pl<cfg.v4Exp?1:pl>cfg.v4Exp?-1:0;}
  a0.apply(this,arguments);if(!on)return;e.rep=(e.rep||0)+d;if(Math.abs(e.rep)>=3){const s=Math.sign(e.rep),A=prof.conf==null?EC.conf0:prof.conf,B=Math.max(1,Math.min(4,A+s));e.rep=0;prof.conf=B;if(B!==A)for(const k in prof.confT)if(prof.confT[k]===A&&k!==cfg.v4Tr)prof.confT[k]=B;}};}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-addouble]')&&G&&!G.adUsed)ec().ad=today();},true);
const place=()=>{const p=G.player;return p.dq?99:1+G.horses.filter(h=>h!==p&&h.finished&&!h.dq&&h.finishTime<p.finishTime).length;};
{const s0=showResults;showResults=function(){const F=G&&G.field,neuf=F&&!G.paid&&!G.training,ct=neuf&&F.mode==='driver'&&!F.sem&&!F.dc&&contrat(),own=neuf&&F.cRace&&prof.horse&&!prof.horse.ph?prof.horse:null,r=ct?course():own?F.cRace:null,b0=prof.ecus;
  s0.apply(this,arguments);if(!G||!G.paid)return;
  /* le jeu d'origine donne aussi un petit lot fixe jusqu'à la 8e place dans certaines courses */
  if(neuf&&!F.sem&&!F.dc&&G.player&&place()>EC.places&&prof.ecus>b0){const n=prof.ecus-b0;prof.ecus=b0;G.adPay=0;G.gainHtml=(G.gainHtml||'').replace(`+${n} pièces`,'+0 pièce').replace(/<button class="gbtn y adx" data-addouble[\s\S]*?<\/button>/,'');$('#rGain').innerHTML=G.gainHtml;saveCfg();}
  if(!(ct||own))return;
  try{const e=ec(),p=G.player,L=[],rk=place();let gain=0;
    let h=G.gainHtml||'';
    if(ct){if(e.cd!==today()){e.cd=today();e.cn=0;}
      const paye=e.cn<EC.payes,g=r&&!p.dq?Math.round(r.purse*payShare(rk,8)):0,part=Math.round(g*EC.part);h=h.replace(/<span class="(?:up|dn)">(?:Engagement[^<]*?· )?Gain \+0[^<]*<\/span>/,'');
      if(rk>EC.places)L.push(`<span class="dn">Pas de gain : seuls les ${EC.places} premiers sont payés.</span>`);
      else if(paye){e.cn++;gain=EC.fixe+part;prof.ecus+=gain;e.g=(e.g||0)+gain;L.push(`<span class="up">Contrat payé : ${EC.fixe} de fixe${part?` + ${mgN(part)} (10 % de ${mgN(g)})`:''} = +${pcs(gain)}</span>`,`<span>${e.cn} contrat${e.cn>1?'s':''} payé${e.cn>1?'s':''} sur ${EC.payes} aujourd’hui</span>`);}
      else L.push(`<span>Tes ${EC.payes} contrats payés du jour sont faits : celui-ci compte pour la confiance et les victoires.</span>`);}
    else{gain=G.adPay||0;e.g=(e.g||0)+gain;blessure(own,L);}
    if(rk===1&&r&&(r.star||1)<=1||rk===1&&pro())victoire(L);
    /* une pub par jour, et seulement pour doubler un petit gain : sinon elle rapporterait plus que la course */
    h=h.replace(/<button class="gbtn y adx" data-addouble[\s\S]*?<\/button>/,'');G.adPay=0;
    let pub='';if(gain>0&&gain<=600&&e.ad!==today()){G.adPay=gain;pub=`<button class="gbtn y adx" data-addouble="1">📺 Regarder une pub : gain doublé (+${mgN(gain)})</button>`;}
    G.gainHtml=L.join('')+h+pub;$('#rGain').innerHTML=G.gainHtml;saveCfg();}catch(x){console.warn('eco résultats',x);}};}

/* ================= 3. Écurie ================= */
/* pourquoi un cheval ne peut pas courir (ou s'entraîner) ce jour-là ; vide si tout va bien */
function arret(h,dn){if(h.pre)return 'Au pré';if(h.inj&&dn<h.inj)return `Blessé, repos encore ${Math.max(1,h.inj-jr())} jour${h.inj-jr()>1?'s':''}`;if(dn!=null&&h.mar!=null&&dn-h.mar>EC.ferJours)return 'Ferrure à refaire (maréchal)';return '';}
const suivi=h=>h.vet!=null&&jr()-h.vet<=EC.vetoJours;
const risque=h=>{const f=h.fat||0,b=f>=60?.05:f>=35?.025:.01;return b*(suivi(h)?1:2);};
/* un cheval arrêté est retiré de ses courses à venir, engagement rendu */
function retirer(h){let n=0;for(const e of engList())if(e.hid===hidOf(h)&&!e.done&&!e.cancel&&!e.ran&&arret(h,e.r.day)){e.cancel=1;e.done=1;prof.ecus+=e.r.fee;n+=e.r.fee;}return n;}
function blessure(h,L){if(Math.random()>=risque0)return;const j=7+Math.floor(Math.random()*8);h.inj=jr()+j;const n=retirer(h);L.push(`<span class="dn">🩹 ${esc(h.name)} s’est fait mal : ${j} jours de repos${n?`, engagement rendu (+${mgN(n)})`:''}</span>`);}
let risque0=0;
{const s0=startRace;startRace=function(){const F=FIELD;risque0=F&&F.cRace&&prof.horse?risque(prof.horse):0;return s0.apply(this,arguments);};} /* risque d'après sa fatigue AVANT la course */
const cout=h=>EC.pension*Math.min(7,Math.max(0,jr()-(h.ec0==null?jr():h.ec0)));
/* un seul prélèvement par semaine. Après une longue absence, une seule semaine est comptée */
function semaine(){const e=ec(),j=jr();for(const h of reels()){if(h.ec0==null)h.ec0=j;if(h.mar==null)h.mar=j;if(h.inj&&j>=h.inj)h.inj=0;}
  if(e.next==null)e.next=j+7;if(j<e.next)return;e.next=j+7;
  const S=reels().filter(h=>!h.pre&&!h.auction).sort((a,b)=>(b.gains||0)-(a.gains||0)),pre=[];let tot=0,n=0,rendu=0;
  for(const h of S){const c=cout(h);if(prof.ecus>=c){prof.ecus-=c;tot+=c;n++;}else{h.pre=1;pre.push(h.name);rendu+=retirer(h);}}
  if(S.length)e.bill={g:e.g||0,tot,n,pre,rendu,fer:S.filter(h=>!h.pre&&j-h.mar>EC.ferJours-7).map(h=>h.name)};
  e.g=0;saveCfg();}
function boite(o){let m=$('#ecBox');if(!m){m=document.createElement('div');m.id='ecBox';document.body.appendChild(m);m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;m.classList.remove('on');const t=b.dataset.go;if(t){appTab=t;renderApp();}});}
  m.innerHTML=`<div role="dialog" aria-modal="true"><h2>${o.t}</h2>${o.h}<div class="ec-a">${o.b.map(([n,t,c])=>`<button class="${c||''}" data-go="${t||''}">${n}</button>`).join('')}</div></div>`;m.classList.add('on');}
function annonces(){const e=ec();if(mode!=='setup'||modalKind||appTab!=='accueil'||!introDone||($('#ecBox')||{classList:{contains:()=>0}}).classList.contains('on'))return;
  if(e.fete){e.fete=0;saveCfg();boite({t:'Tu es Expert !',h:`<p>50 victoires : tu passes professionnel. Les courses nationales, relevées et les Groupes te sont ouverts, avec de plus grosses allocations et des adversaires plus forts.</p>`,b:[['Voir les courses',HMG?'galjour':'agenda','go']]});return;}
  if(e.bill){const b=e.bill;e.bill=null;saveCfg();
    boite({t:'Les comptes de la semaine',h:`<div class="ec-l"><span>Gagné en courses</span><b>+${mgN(b.g)}</b></div><div class="ec-l"><span>Pension, ${b.n} cheva${b.n>1?'ux':'l'}</span><b>−${mgN(b.tot)}</b></div>${b.pre.length?`<p>Pas assez de pièces pour ${b.pre.map(esc).join(', ')} : au pré, bien soigné, sans rien te coûter. Tu pourras le reprendre.</p>`:''}${b.fer.length?`<p>Maréchal à prévoir : ${b.fer.map(esc).join(', ')}.</p>`:''}`,b:[['Voir les frais','frais'],['Compris','','go']]});}}
{const r0=renderApp;renderApp=function(){try{if(mode==='setup'){niveau();semaine();}}catch(x){console.warn('eco',x);}const r=r0.apply(this,arguments);try{habiller();annonces();}catch(x){console.warn('eco écran',x);}return r;};}
{const s0=sessionsLeft;sessionsLeft=function(){const h=prof.horse;return h&&!h.ph&&(h.pre||h.inj)?0:s0.apply(this,arguments);};}
{const s0=startTraining;startTraining=function(){const h=prof.horse,s=h&&!h.ph&&(h.pre||h.inj)?arret(h,jr()):'';if(s){toastApp(`${h.name} : ${s}`);return false;}return s0.apply(this,arguments);};}

/* la page des frais : tout ce que coûte l'écurie, au même endroit */
V5T.push('frais');
function pageFrais(){const e=ec(),j=jr(),S=reels(),A=S.filter(h=>!h.pre),sem=A.length*EC.pension*7;
  const act=(k,i,t,s,c)=>`<button class="${c||''}" data-eco="${k}|${i}">${t}<small>${s}</small></button>`;
  const C=S.map(h=>{const i=prof.stable.indexOf(h),rf=EC.ferJours-(j-h.mar),s=arret(h,j),v=suivi(h),ri=risque(h);
    return `<section class="ec-c"><div class="ec-h"><b>${esc(h.name)}</b><span class="${s?'no':'ok'}">${s||'Peut courir'}</span></div>
     ${h.pre?`<p>Il se repose au pré. Il ne coûte rien et ne court pas.</p><div class="ec-a">${act('pre',i,'Le reprendre',pcs(EC.pension*Math.max(1,e.next-j)),'go')}</div>`
     :`<div class="ec-l"><span>Pension</span><b>${EC.pension} par jour</b></div><div class="ec-l"><span>Ferrure</span><b>${rf<0?'à refaire':rf===0?'dernier jour':`bonne encore ${rf} jour${rf>1?'s':''}`}</b></div>
      <div class="ec-l"><span>Vétérinaire</span><b>${v?'suivi':'pas de visite récente'}</b></div><div class="ec-l"><span>Risque de blessure en course</span><b>${v?String(ri*100).replace('.',',')+' %':'visite pour le savoir'}</b></div>
      <div class="ec-a">${act('fer',i,'Maréchal',pcs(EC.ferrure),rf<=7?'go':'')}${v?'':act('vet',i,'Vétérinaire',pcs(EC.veto))}${act('pre',i,'Mettre au pré','gratuit')}</div>`}</section>`;}).join('');
  return `<div class="mg ec">${mgHead('ecurie5','Frais et santé',`${S.length} cheva${S.length>1?'ux':'l'}`)}<main class="mgm">
   <section class="ec-c"><div class="ec-l"><span>Gagné en courses cette semaine</span><b>+${mgN(e.g||0)}</b></div><div class="ec-l"><span>Pension par semaine</span><b>−${mgN(sem)}</b></div><div class="ec-l"><span>Prochain prélèvement</span><b>${jDans(e.next-j)}</b></div>
   <p>La pension comprend le foin, la litière et le pansage. Le maréchal passe toutes les 3 semaines. La visite du vétérinaire, valable un mois, divise par deux le risque de blessure.</p></section>
   ${C||'<section class="ec-c"><p>Tu n’as pas encore de cheval. Les contrats d’entraîneurs te permettent de courir sans rien dépenser.</p></section>'}</main></div>`;}
function geste(k,i){const h=prof.stable[i],e=ec(),j=jr();if(!h||h.ph)return;
  const paye=n=>{if(prof.ecus<n){toastApp(`Il te manque ${pcs(n-prof.ecus)}`);return false;}prof.ecus-=n;return true;};
  if(k==='fer'){if(!paye(EC.ferrure))return;h.mar=j;toastApp(`${h.name} est ferré pour 3 semaines`);}
  else if(k==='vet'){if(!paye(EC.veto))return;h.vet=j;toastApp(`${h.name} : visite faite`);}
  else if(h.pre){if(!paye(EC.pension*Math.max(1,e.next-j)))return;h.pre=0;h.ec0=e.next;toastApp(`${h.name} revient à l’écurie`);}
  else{h.pre=1;const n=retirer(h);toastApp(`${h.name} part au pré${n?`, engagement rendu : ${pcs(n)}`:''}`);}
  saveCfg();renderApp();}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-eco]');if(!b)return;e.stopPropagation();e.preventDefault();const [k,i]=b.dataset.eco.split('|');
  if(k==='expert'){const c=ec();c.pro=today();c.fete=0;niveau();saveCfg();toastApp('Version de test : niveau Expert ouvert');renderApp();return;}
  if(k==='debut'){const c=ec();c.pro=null;c.w=0;niveau();saveCfg();toastApp('Version de test : retour au niveau Apprenti');renderApp();return;}
  geste(k,+i);},true);

/* ================= Écrans : catégories, contrats, jauge du profil ================= */
{const h0=v5HTML;v5HTML=function(tab){if(tab==='frais')return pageFrais();let h=h0.apply(this,arguments);
  if(tab==='reunion'){const dr=dayRaces(jr()+V5.d),v=V5.v||dr[0].v,L=dr.filter(x=>x.v===v);let k=0;h=h.replace(/(<button class="mgtr mgprog[\s\S]*?<span class="mgrt"><b>[\s\S]*?<\/b>)/g,m=>L[k]?m+badge(L[k++]):m);}
  if(tab==='prop')h=h.replace(/(<button class="rp-b jbig")/,`<p class="rp-mut">Gratuit pour toi. ${payes()<EC.payes?`Dans les ${EC.places} premiers, tu touches ${EC.fixe} pièces, plus 10 % de ce que gagne le cheval. Au-delà, rien.`:`Tes ${EC.payes} contrats payés du jour sont faits : celui-ci compte pour la confiance et les victoires.`}</p>$1`);
  if(tab==='ecurie5')h=h.replace(/(<button class="mgline" data-go="carriere">)/,`<button class="mgline" data-t="frais"><span class="mgico">${mgi('heart')}</span><span class="mgrt"><b>Frais et santé</b><small>pension, maréchal, vétérinaire</small></span>${mgi('chev',16)}</button>$1`);
  if(tab==='local')h=h.replace(/<button[^>]*data-v5diff[\s\S]*?<\/button>/g,'');
  return h;};}
{const r0=reuProps;reuProps=function(td){let h=r0.apply(this,arguments);const dr=dayRaces(td+V5.d),v=V5.v&&dr.some(r=>r.v===V5.v)?V5.v:dr[0].v,L=dr.filter(r=>r.v===v),reste=EC.payes-payes(),G0={};
  L.forEach((r,i)=>{const k=cat(r)[0];(G0[k]=G0[k]||{r,L:[],m:0}).L.push('C'+(i+1));G0[k].m=Math.max(G0[k].m,r.purse);});
  const c=['Apprenti','Expert','Groupe, Expert'].filter(k=>G0[k]).map(k=>`<div class="ec-l"><span>${badge(G0[k].r)} ${G0[k].L.join(', ')}</span><b>jusqu’à ${mgN(G0[k].m)}</b></div>`).join('');
  h=h.replace(/(<div class="rp-lg">[\s\S]*?<\/div>)/,`$1<div class="rp-c ec-cat">${c}${pro()?'':`<p class="rp-mut">Les courses Expert s’ouvrent à ${EC.victoires} victoires. Tu en as ${ec().w||0}.</p>`}</div>`);
  return h.replace(/(Demandes des entraîneurs <small>★ confiance<\/small><\/div>)/,`$1<p class="rp-mut">Gratuites pour toi. ${reste>0?`Encore ${reste} contrat${reste>1?'s':''} payé${reste>1?'s':''} aujourd’hui : ${EC.fixe} pièces, plus 10 % des gains du cheval, si tu finis dans les ${EC.places} premiers.`:'Tes contrats payés du jour sont faits. Tu peux continuer pour la confiance et les victoires.'}</p>`);};}
function habiller(){if(appTab==='frais')$('#app').classList.add('nv','full');if(appTab!=='profil')return;const p=$('#page');if(!p)return;const d=p.querySelector('[data-setdiff]');if(d)d.closest('.pdiff').remove();
  const c=p.querySelector('.pcard');if(c&&!p.querySelector('.ej'))c.insertAdjacentHTML('afterend',jauge()+`<button class="sec-btn ej-x" data-eco="${pro()?'debut':'expert'}">Version de test : ${pro()?'revenir au niveau Apprenti':'passer Expert tout de suite'}</button>`);}

/* ================= 4. Cadeaux du jour ================= */
[60,120,80,250,100,1000,160,500].forEach((v,i)=>{if(WHEEL[i])WHEEL[i].v=v;});
[30,30,40,40,50,80,150].forEach((v,i)=>{if(CHEST[i])CHEST[i].e=v;});
for(const m of MPOOL)m.r=Math.max(20,Math.round(m.r*.25/5)*5);
{const w0=wheelSVG;wheelSVG=function(){return w0().replace('>5 000<','>1 000<');};} /* le gros lot affiché est celui qui est versé */
/* un jour manqué ne remet plus la série à zéro */
chestDay=function(){const c=chestState();return c.last===today()?0:(c.streak%7)+1;};
wheelStreakNext=function(){const w=wh();return w.last===today()?w.streak:Math.min(7,(w.streak||0)+1);};

{const s=document.createElement('style');s.textContent=`
.eb{display:inline-block;padding:2px 8px;border-radius:7px;font:800 11.5px/1.35 system-ui,sans-serif;white-space:nowrap}.eb.d{background:#1f7a4d;color:#fff}.eb.x{background:#a83a26;color:#fff}.eb.g{background:#ffd257;color:#14324B}
.mgprog .eb{justify-self:start;align-self:flex-start;margin:2px 0}
#page .ej{margin:10px 0;padding:14px;border-radius:12px;background:#fff;color:#14283f;border:1px solid var(--mgL,#d9e0e7)}.ej-t{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.ej-t b{font-size:17px}.ej-t span{font-weight:800;font-variant-numeric:tabular-nums}.ej-b{display:block;height:12px;margin:10px 0 0;border-radius:6px;background:#dbe3ea;overflow:hidden}.ej-b>i{display:block;height:100%;min-width:4px;border-radius:6px;background:#E0AE4A}#page .ej p{margin:9px 0 0;font-size:14px;line-height:1.45}
.ej-x{width:100%;padding:12px;margin-bottom:8px}
.ec-l{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;font-size:14.5px}.ec-l b{font-variant-numeric:tabular-nums;text-align:right}
.mg.ec .ec-h b{font-family:system-ui,sans-serif;font-style:normal}.ec-c{background:#fff;color:#14283f;border:1px solid var(--mgL,#d9e0e7);border-radius:12px;padding:12px 14px;margin:0 0 12px}.ec-c p{margin:8px 0 0;font-size:14px;line-height:1.45;color:#42566a}.ec-h{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:4px}.ec-h b{font-size:17px}.ec-h span{font-size:13px;font-weight:800;text-align:right}.ec-h .ok{color:#14704a}.ec-h .no{color:#a83a26}
.ec-a{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px;margin-top:10px}.ec-a button{min-height:48px;padding:7px 8px;border:0;border-radius:11px;background:#e6ecf1;color:#14283f;font:800 14px/1.2 system-ui,sans-serif;cursor:pointer}.ec-a button small{display:block;margin-top:2px;font-size:12px;font-weight:600}.ec-a button.go{background:#E0AE4A;color:#1c1405}
.ec-cat{margin:0 0 6px}.ec-cat .rp-mut{margin:6px 0 0}
#ecBox{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(6,14,24,.72)}#ecBox.on{display:flex}#ecBox>div{width:min(380px,100%);padding:18px;border-radius:18px;background:#fff;color:#14283f;font-family:system-ui,sans-serif}#ecBox h2{margin:0 0 8px;font-size:20px;color:#14283f}#ecBox p{margin:8px 0 0;font-size:15px;line-height:1.45}`;document.head.appendChild(s);}

window.__eco={EC,ec,init,arret,jauge,risque,semaine,payes,rangs,pente,stop:h=>h&&!h.ph&&(h.pre||h.inj)?arret(h,jr()):''};
init();semaine();saveCfg();
}
