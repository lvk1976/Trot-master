/* Classements par niveau (version de test, trot et galop).
   dev/index.html insère ce fichier dans le jeu en dernier, après semaine.js : il a accès à ses fonctions.
   1. Chaque course comptée est notée avec son niveau (débutant ou expert), puis envoyée au serveur.
   2. Drivers (jockeys au galop) : toutes les victoires du joueur. Entraîneurs : celles gagnées avec un cheval de son écurie.
      Au mois et à l'année ; les deux niveaux ne se mélangent jamais.
   3. À l'année, les titres des vraies courses : Sulky d'or (trot attelé), Étrier d'or (trot monté), Cravache d'or (galop).
   4. Récompenses à la fin du mois et de l'année : RKR ci-dessous, seul endroit à changer.
   Le classement du Challenge de la semaine est à part, dans semaine.js. Serveur : dev/sql/tm_rank.sql. */
{
/* ================= Les récompenses, en pièces : [jusqu'à cette place, pièces] ================= */
const RKR={
 mois:{debutant:[[1,800],[2,500],[3,300],[10,100]],confirme:[[1,3000],[2,1800],[3,1200],[10,400]]},
 an:{debutant:[[1,3000],[2,1800],[3,1200],[10,400]],confirme:[[1,12000],[2,7500],[3,5000],[10,1500]]}};
const RK_WAIT=4; /* les récompenses s'ouvrent le 4 : les courses courues sans réseau ont 3 jours pour arriver */

const ESSAI=TESTM&&!window.TM_DEV; /* le mode « nouveau joueur » du jeu public ; dans dev, TESTM est toujours vrai */
/* deux niveaux depuis le 29/12 ; la clé « confirme » est gardée pour la base, elle s'affiche « Expert ». L'ancien « medium » compte comme expert */
const LV={debutant:['Débutant','#35d08a'],confirme:['Expert','#ff6b5e']},LVK=Object.keys(LV);
const DRV=HMG?'Jockeys':'Drivers';
/* à l'année : une course au titre par discipline pour les drivers, une seule pour les entraîneurs */
const TIT=HMG?{plat:['Cravache','Plat'],obstacle:['Cravache','Obstacle']}:{attele:['Sulky','Attelé'],monte:['Étrier','Monté']},DK=Object.keys(TIT);
const MET=['d’or','d’argent','de bronze'];
const titre=(role,d,k)=>(role==='driver'?TIT[d][0]:'Entraîneur')+' '+MET[k-1];
const pl=n=>n===1?'1er':n+'e',vic=n=>`${mgN(n)} victoire${n>1?'s':''}`;
const COUR=n=>`${mgN(n)} course${n>1?'s':''}`;

/* les mois et les années suivent l'heure de Paris, comme le serveur ; rkDev : essayer un autre jour (tests) */
const jour=()=>{try{const t=localStorage.getItem('rkDev');if(/^\d{4}-\d\d-\d\d$/.test(t||''))return t;}catch(e){}
  try{const o={};for(const x of new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()))o[x.type]=x.value;return `${o.year}-${o.month}-${o.day}`;}catch(e){return today();}};
const moisAv=m=>{const [y,n]=m.split('-').map(Number);return n===1?`${y-1}-12`:`${y}-${String(n-1).padStart(2,'0')}`;};
const nomP=p=>p.length===4?p:`${MOISL[+p.slice(5)-1]} ${p.slice(0,4)}`;
const bornes=p=>p.length===4?[p+'-01-01',p+'-12-01']:[p+'-01',p+'-01'];
const reste=p=>{const j=jour(),y=+j.slice(0,4),m=+j.slice(5,7),fin=p.length===4?Date.UTC(y+1,0,1):Date.UTC(y,m,1);return Math.round((fin-Date.parse(j+'T00:00:00Z'))/864e5);};

/* ce que le joueur a fait, gardé avec sa sauvegarde. m : mois -> niveau -> rôle -> discipline -> [victoires, courses] ; q : courses à envoyer */
function rk(){const r=prof.rk||(prof.rk={});r.m=r.m||{};r.q=r.q||[];r.pris=r.pris||{};r.tit=r.tit||[];if(!r.uid)r.uid=tourUid();return r;}
function local(role,lv,d,p){let w=0,n=0;const M=rk().m;for(const m in M)if(m.startsWith(p)){const D=((M[m][lv]||{})[role])||{};for(const k in D)if(!d||k===d){w+=D[k][0];n+=D[k][1];}}return {w,n};}

/* ================= 1. Noter chaque course ================= */
/* comptent : un jour aux courses, le parcours, ses propres chevaux et les grands prix. Ne comptent pas : challenges, en direct, légendes, essais, leçons */
function compte(F){if(!F||F.sem||F.semNet||F.dc||F.lg||F.tuto||F.essai||F.tourK||ESSAI)return false;
  if(F.mode==='driver')return !/^(dc-|sem-|lgc-test)/.test((cfg.cashRace&&cfg.cashRace.id)||'')||F.pathI!=null;
  return F.mode==='carriere'||F.mode==='gp';}
const nivK=k=>k==='medium'?'confirme':LV[k]?k:'debutant';
const niveau=F=>{const k=F.mode==='driver'&&F.pathI!=null?F.pathNiv||pnK():difK();return nivK(k);};
{const n0=newRace;newRace=function(F){let c=null;try{if(compte(F))c=niveau(F);}catch(e){}const r=n0.apply(this,arguments);try{if(G)G.rkLv=c;}catch(e){}return r;};}
function noter(){const F=G.field,p=G.player,win=!p.dq&&!!p.finished&&!G.horses.some(h=>h!==p&&h.finished&&!h.dq&&h.finishTime<p.finishTime),own=F.mode!=='driver'||F.own!=null,
    d=HMG?(G.gtype&&G.gtype!=='plat'?'obstacle':'plat'):F.disc==='monte'?'monte':'attele',lv=G.rkLv,j=jour(),R=rk(),m=j.slice(0,7);
  const L=R.m[m]=R.m[m]||{},A=L[lv]=L[lv]||{};
  for(const role of own?['driver','entraineur']:['driver']){const D=A[role]=A[role]||{},x=D[d]=D[d]||[0,0];x[0]+=win?1:0;x[1]++;}
  const an=+j.slice(0,4);for(const k in R.m)if(+k.slice(0,4)<an-1)delete R.m[k];
  R.q.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),day:j,lv,disc:d,own,win});if(R.q.length>300)R.q.splice(0,R.q.length-300);
  saveCfg();envoyer();
  const w=local('driver',lv,null,m).w;
  return win?`<span class="up">🏆 Classement ${LV[lv][0]} : ${w===1?'ta 1re victoire':`${w} victoires`} du mois${own?' · compte aussi pour ton écurie':''}</span>`:'';}
{const s0=showResults;showResults=function(){const neuf=G&&G.rkLv&&!G.rkFait&&!G.paid;const r=s0.apply(this,arguments);
  if(neuf&&G.paid){G.rkFait=1;try{const t=noter();if(t){G.gainHtml=(G.gainHtml||'')+t;$('#rGain').innerHTML=G.gainHtml;}}catch(e){console.warn('classements',e);}}return r;};}

/* ================= 2. Le serveur ================= */
const rpc=(f,b)=>fetch(SBS.u+f,{method:'POST',headers:{apikey:NET.key,Authorization:'Bearer '+NET.key,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.ok?r.json():Promise.reject(r.status));
const qui=()=>({p_space:'dev',p_univ:HMU,p_uid:rk().uid});
const TB={};let envoi=null;
/* les courses restent en attente tant que le serveur n'a pas répondu ; chacune a un numéro, un double envoi ne compte qu'une fois */
function envoyer(){const R=rk();if(envoi)return envoi;if(!R.q.length||ESSAI)return Promise.resolve();
  const L=R.q.slice(0,50);
  envoi=rpc('tm_rank_submit',Object.assign(qui(),{p_pseudo:(cfg.pseudo||'Joueur').trim(),p_ecurie:((prof.ident&&prof.ident.ec)||'').trim(),p_races:L}))
    .then(d=>{if(!d||d.ok!==true||!Array.isArray(d.done))throw 0;const S=new Set(d.done);const q=rk().q,n=q.length;rk().q=q.filter(x=>!S.has(x.id));saveCfg();for(const k in TB)TB[k].t=0;envoi=null;if(rk().q.length&&rk().q.length<n)return envoyer();})
    .catch(()=>{envoi=null;});return envoi;}
const cle=(role,lv,d,p)=>[role,lv,d||'',p].join('|');
function charger(role,lv,d,p){const k=cle(role,lv,d,p),q=TB[k]||(TB[k]={t:0});if(q.busy||Date.now()-q.t<30000)return q;q.busy=1;
  const [a,b]=bornes(p);envoyer().then(()=>rpc('tm_rank_top',Object.assign(qui(),{p_role:role,p_level:lv,p_disc:d||null,p_from:a,p_to:b}))).then(x=>{if(!x||!Array.isArray(x.top))throw 0;q.d=x;q.err=0;}).catch(()=>{q.err=1;})
    .finally(()=>{q.busy=0;q.t=Date.now();if(appTab==='classement'&&mode==='setup')redraw();});return q;}

/* ================= 3. Les récompenses ================= */
const gain=(per,lv,k)=>{const x=RKR[per][lv].find(a=>k<=a[0]);return x?x[1]:0;};
/* périodes finies où le joueur a gagné au moins une course : sa place est demandée une fois, puis la récompense attend qu'il la prenne */
function finis(){const j=jour(),m=j.slice(0,7),y=j.slice(0,4),out=[];if(+j.slice(8)<RK_WAIT)m1(moisAv(moisAv(m)));else{m1(moisAv(m));m1(moisAv(moisAv(m)));}
  if(j>=`${y}-01-0${RK_WAIT}`)an(String(y-1));
  function m1(p){for(const lv of LVK)for(const role of ['driver','entraineur'])add(role,lv,null,p);}
  function an(p){for(const lv of LVK){for(const d of DK)add('driver',lv,d,p);add('entraineur',lv,null,p);}}
  function add(role,lv,d,p){const k=cle(role,lv,d,p);if(rk().pris[k]==null&&local(role,lv,d,p).w>0)out.push({k,role,lv,d,p});}
  return out;}
function aPrendre(){const L=[];for(const x of finis()){if(rk().q.some(c=>c.day.startsWith(x.p))){envoyer();continue;}const q=charger(x.role,x.lv,x.d,x.p);if(!q.d||q.err)continue;const r=q.d.me&&q.d.me.k,per=x.p.length===4?'an':'mois',v=r?gain(per,x.lv,r):0;
    if(!v){rk().pris[x.k]=0;continue;}L.push(Object.assign(x,{r,v,per}));}return L;}
function prendre(k){const x=aPrendre().find(a=>a.k===k);if(!x)return;const R=rk();R.pris[k]=x.v;prof.ecus+=x.v;
  if(x.per==='an'&&x.r<=3)R.tit.unshift({n:titre(x.role,x.d,x.r),lv:x.lv,y:x.p,d:x.d,k:x.r});saveCfg();toastApp(`🏆 +${mgN(x.v)} pièces`);redraw();}

/* ================= 4. L'écran ================= */
const S={role:'driver',per:'mois',lv:null,d:DK[0]};
const seg=(k,L,v)=>`<div class="rk-seg" role="group">${L.map(([id,t,c])=>`<button data-rk="${k}" data-v="${id}" class="${v===id?'on':''}" aria-pressed="${v===id}">${c?`<i style="background:${c}"></i>`:''}${t}</button>`).join('')}</div>`;
function page(){if(!S.lv)S.lv=can('diff')?nivK(difK()):'debutant';const role=S.role,lv=S.lv,an=S.per==='an',p=an?jour().slice(0,4):jour().slice(0,7),d=an&&role==='driver'?S.d:null,q=charger(role,lv,d,p),D=q.d,loc=local(role,lv,d,p),me=(D&&D.me)||null,ent=role==='entraineur',att=rk().q.length;
  /* sans réponse du serveur, on montre au moins son propre compte */
  const w=Math.max(me?me.w:0,loc.w),n=Math.max(me?me.r:0,loc.n),k=me&&me.k,j=reste(p);
  const dev=k&&k>1&&D.top[k-2]?D.top[k-2].w-me.w:0;
  const nom=an?(ent?'Entraîneur d’or':`${TIT[d][0]} d’or`)+' '+p:nomP(p).replace(/^./,c=>c.toUpperCase());
  const T=RKR[an?'an':'mois'][lv],P=aPrendre();
  const cases=T.map(([x,v],i)=>`<div class="${i<3?'p'+(i+1):''}"><small>${i<3?pl(x):`${T[i-1][0]+1}e à ${x}e`}</small><b>${mgN(v)}</b><span>${an&&i<3?titre(role,d,x):'pièces'}</span></div>`).join('');
  const lignes=D?D.top.map((x,i)=>`<div class="rk-row${x.me?' me':''}"><b${i<3?` class="m${i+1}"`:''}>${i+1}</b><span><em>${esc(ent?x.e:x.n)}${x.me?' (toi)':''}</em><small>${esc(ent?x.n:x.e)}</small></span><i>${mgN(x.w)}<small>sur ${COUR(x.r)}</small></i></div>`).join(''):'';
  return `<div class="jr rk"><div class="jr-top"><button class="jr-bk" data-t="accueil" aria-label="Retour">${mgi('back',18)}</button><div class="jr-ti"><small>CLASSEMENTS</small><b>${ent?'Entraîneurs':DRV}</b></div></div>
   ${P.map(x=>`<div class="rk-win"><span><b>${x.per==='an'&&x.r<=3?titre(x.role,x.d,x.r):`${pl(x.r)} au classement`} · ${nomP(x.p)}</b><small>${x.role==='driver'?DRV:'Entraîneurs'} · ${LV[x.lv][0]}${x.d?' · '+TIT[x.d][1]:''}</small></span><button data-rkprend="${esc(x.k)}">Prendre ${mgN(x.v)}</button></div>`).join('')}
   ${seg('role',[['driver',DRV],['entraineur','Entraîneurs']],role)}
   ${seg('lv',LVK.map(x=>[x,LV[x][0],LV[x][1]]),lv)}
   ${seg('per',[['mois','Ce mois'],['an','Cette année']],S.per)}
   ${d?seg('d',DK.map(x=>[x,HMG?`Cravache d’or ${TIT[x][1].toLowerCase()}`:`${TIT[x][0]} d’or · ${TIT[x][1].toLowerCase()}`]),d):''}
   <div class="rk-me"><div class="rk-k"><b>${k?pl(k):'–'}</b><small>${D?`sur ${mgN(D.total)}`:'&nbsp;'}</small></div><div><b>${vic(w)}</b><small>${COUR(n)} en ${LV[lv][0]}</small><p>${!w?(ent?'Gagne avec un cheval de ton écurie pour entrer au classement.':'Gagne une course à ce niveau pour entrer au classement.'):k===1?'Tu es en tête !':dev>0?`Encore ${vic(dev)} pour rejoindre le ${pl(k-1)}.`:k?`À égalité de victoires avec le ${pl(k-1)} : encore une et tu passes devant.`:'Ta place s’affichera dès que le classement en ligne répondra.'}</p></div></div>
   ${att?`<p class="rk-in">${COUR(att)} en attente d’envoi. Elle${att>1?'s partiront':' partira'} dès que le classement répondra, dans les 3 jours.</p>`:''}
   <div class="rk-h"><b>${nom}</b><small>${j>1?`encore ${j} jours`:'dernier jour'}</small></div>
   <div class="rk-pz">${cases}</div>
   <div class="rk-lb">${lignes||`<p>${D?'Personne n’a encore gagné à ce niveau : la première place est libre !':q.err?'Le classement en ligne ne répond pas. Tes victoires sont gardées.':'Chargement du classement…'}</p>`}</div>
   <p class="rk-in">${ent?'Victoires des chevaux de ton écurie.':`Toutes tes victoires, avec tes chevaux ou pour un entraîneur${d?`, en ${TIT[d][1].toLowerCase()==='attelé'?'trot attelé':d==='monte'?'trot monté':d==='plat'?'plat':'haies et steeple'}`:''}.`} À égalité, celui qui a couru le moins de courses passe devant. Les challenges, le direct et les courses de légende ne comptent pas ici. Récompenses à prendre à partir du ${RK_WAIT} ${an?'janvier':'du mois suivant'}.</p>
   ${rk().tit.length?`<div class="rk-h"><b>Mes titres</b></div><div class="rk-lb">${rk().tit.map(t=>`<div class="rk-row"><b class="m${t.k}">${t.k}</b><span><em>${t.n} ${t.y}</em><small>${LV[t.lv][0]}${t.d?' · '+TIT[t.d][1]:''}</small></span></div>`).join('')}</div>`:''}
   ${ent?appel():''}</div>`;}
/* les entraîneurs du jeu, qui font appel au joueur : hors concours, ils servent à trouver des chevaux à mener */
function appel(){return `<div class="rk-h"><b>Les entraîneurs qui font appel à toi</b></div><p class="rk-in">Ce sont les entraîneurs du jeu. Ils ne sont pas classés avec les joueurs.</p><div class="rk-lb">${trainerTable().sort((a,b)=>b.mw-a.mw||(b.c==null?-1:b.c)-(a.c==null?-1:a.c)||b.w-a.w).map(x=>`<div class="rk-row t"><span><em>${esc(x.n)}</em><small>${x.mw?vic(x.mw)+' avec toi':'pas encore gagné ensemble'}${x.c!=null?` · confiance ${x.c} sur 5`:''}</small></span><button data-trask="${esc(x.n)}">Me proposer</button></div>`).join('')}</div>`;}
if(!V5T.includes('classement'))V5T.push('classement');
{const h0=v5HTML;v5HTML=function(t){return t==='classement'?page():h0.apply(this,arguments);};}
{const r0=renderApp;renderApp=function(){r0.apply(this,arguments);if(appTab==='classement'){$('#app').classList.add('nv','full');document.body.classList.add('tm-home');}};}
function redraw(){const y=$('#page')?$('#page').scrollTop:0,a=$('#app').scrollTop,wy=window.scrollY;renderApp();if($('#page'))$('#page').scrollTop=y;$('#app').scrollTop=a;window.scrollTo(0,wy);}
/* accueil : le petit texte du bloc, et une pastille quand une récompense attend */
{const t0=homeTiles;homeTiles=function(){let n=0;try{n=aPrendre().length;}catch(e){}return t0.apply(this,arguments).replace(/(<button class="hm-t[^"]*" data-t="classement"[\s\S]*?<span class="hm-tl"><b>[^<]*<\/b><small>)[^<]*/,(m,a)=>a+(n?`${n} récompense${n>1?'s':''} à prendre`:`Mois · année · ${HMG?'Cravache':'Sulky'} d’or`));};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rk],[data-rkprend]');if(!b)return;e.stopPropagation();e.preventDefault();
  if(b.dataset.rkprend){prendre(b.dataset.rkprend);return;}S[b.dataset.rk]=b.dataset.v;try{buzz(8);}catch(x){}redraw();},true);

{const s=document.createElement('style');s.textContent=`
.rk-seg{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.08)}
.rk-seg button{flex:1;min-width:0;min-height:44px;padding:6px 4px;border:0;border-radius:11px;background:transparent;color:#cfe0ec;font:800 14px/1.15 system-ui,sans-serif;cursor:pointer}.rk-seg button.on{background:#ffd257;color:#14324B}
.rk-seg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}.rk-seg .on i{box-shadow:0 0 0 2px #14324B}
.rk-me{display:flex;gap:14px;align-items:center;padding:14px;border-radius:18px;background:rgba(255,210,87,.13);border:1px solid rgba(255,210,87,.45)}.rk-k{flex:none;min-width:74px;text-align:center}.rk-k b{display:block;font-size:32px;line-height:1.05;font-weight:900;color:#ffd257}.rk-me small{font-size:12px;font-weight:700;color:#b9cfe0}.rk-me div+div b{display:block;font-size:18px;font-weight:900}.rk-me p{margin:4px 0 0;font:600 13px/1.35 system-ui,sans-serif;color:#e6f0f7}
.rk-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:6px 2px -4px}.rk-h b{font-size:18px;font-weight:900}.rk-h small{font-size:13px;font-weight:700;color:#ffd257}
.rk-pz{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.rk-pz div{padding:10px 4px;border-radius:14px;background:rgba(255,255,255,.07);text-align:center;border-top:3px solid rgba(255,255,255,.18)}.rk-pz .p1{border-color:#ffd257}.rk-pz .p2{border-color:#cfd8e0}.rk-pz .p3{border-color:#d99a5b}.rk-pz small{display:block;font-size:12px;font-weight:700;color:#b9cfe0}.rk-pz b{display:block;font-size:18px;font-weight:900;font-variant-numeric:tabular-nums}.rk-pz span{display:block;font-size:11px;line-height:1.2;font-weight:700;color:#cfe0ec}
.rk-lb{border-radius:18px;background:#0e2638;padding:4px 10px}.rk-lb>p{margin:0;padding:16px 6px;text-align:center;font:600 14px/1.4 system-ui,sans-serif;color:#cfe0ec}
.rk-row{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:center;padding:9px 4px;border-top:1px solid rgba(255,255,255,.08)}.rk-row:first-child{border:0}.rk-row.t{grid-template-columns:1fr auto}.rk-row>b{text-align:center;font-size:15px;color:#ffd257}.rk-row>b[class]{width:30px;height:30px;line-height:30px;border-radius:50%;color:#14324B;font-weight:900}.rk-row .m1{background:#ffd257}.rk-row .m2{background:#cfd8e0}.rk-row .m3{background:#d99a5b}.rk-row span{min-width:0}.rk-row em{display:block;font-style:normal;font-weight:800;font-size:15px;overflow-wrap:anywhere}.rk-row small{display:block;font-size:12px;font-weight:600;color:#b9cfe0}.rk-row>i{font-style:normal;font-weight:900;font-size:18px;text-align:right;font-variant-numeric:tabular-nums}.rk-row.me{background:rgba(255,210,87,.14);border-radius:10px}
.rk-row button{min-height:44px;padding:0 14px;border:1px solid rgba(255,210,87,.6);border-radius:12px;background:transparent;color:#ffd257;font:800 13px system-ui,sans-serif;cursor:pointer}
.rk-win{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:18px;background:#ffd257;color:#14324B}.rk-win span{flex:1;min-width:0}.rk-win b{display:block;font-size:16px;font-weight:900}.rk-win small{font-size:12px;font-weight:700}.rk-win button{flex:none;min-height:46px;padding:0 14px;border:0;border-radius:12px;background:#14324B;color:#fff;font:900 14px system-ui,sans-serif;cursor:pointer}
.jr.rk p.rk-in{margin:0 2px;font:600 13px/1.45 system-ui,sans-serif;color:#cfe0ec}
@media (min-width:700px){.jr.rk>*{width:100%;max-width:760px;margin-left:auto;margin-right:auto;box-sizing:border-box}}`;document.head.appendChild(s);}
setTimeout(()=>{try{envoyer();}catch(e){}},6000);
window.__rk={RKR,rk,noter,local,envoyer,aPrendre,prendre,compte,niveau,S,TB};
}
