/* Challenge de la semaine et accueil (version de test, trot et galop).
   dev/index.html insère ce fichier dans le jeu, comme jour.js : il a accès à ses fonctions.
   1. Chaque semaine (du lundi au dimanche), une course sur un hippodrome. On choisit un cheval et on cherche la meilleure
      réduction kilométrique, au niveau Expert (clé « confirme ») pour tout le monde. Au trot, il y a aussi le vrai record de la course à battre.
      Au galop, la course est inventée et aucun record réel n'est affiché : la référence est le meilleur temps des joueurs.
   2. Le classement de la semaine fait gagner des pièces (SEM_GAINS, à régler ici).
   3. Au trot, le multijoueur en ligne se court sur cette même course, à 8 partants, au niveau intermédiaire (clé « medium », qui n'est plus proposée au joueur), avec son propre classement.
   4. L'accueil, dans l'ordre : un jour aux courses, écurie, multijoueur en ligne, courses de légende, challenge de la semaine, boutique, classements. */
try{GAL_VER='v133';}catch(e){}
{
/* pièces gagnées à la fin de la semaine : [jusqu'à cette place, pièces] ; SEM_PART pour tous les autres joueurs classés */
const SEM_GAINS=[[1,3000],[2,2000],[3,1500],[10,800],[50,300]],SEM_PART=100;
const semGain=rk=>{const g=SEM_GAINS.find(x=>rk<=x[0]);return g?g[1]:SEM_PART;};
const SEM_NIV='confirme',SEM_NIVD='medium';
/* ================= 1. Les courses ================= */
/* rec : record de l'épreuve sur la distance actuelle, en dixièmes de seconde au kilomètre, puis le cheval et l'édition.
   Relevé le 28/12/2026 dans les palmarès de Wikipédia (fr). L : liste des chevaux (voir SL). */
const SR={
 bourgogne:{n:'Prix de Bourgogne',v:'paris',D:2100,S:'auto',rec:[696,'Délia du Pommereux',2023],g:2,L:'bourgogne'},
 calvados:{n:'Prix du Calvados',v:'paris',D:2850,S:'volte',m:1,rec:[722,'Fantaisie',2023],g:2,L:'monte'},
 belgique:{n:'Prix de Belgique',v:'paris',D:2850,S:'volte',rec:[720,'Davidson du Pont',2021],g:2,L:'attele'},
 cornulier:{n:'Prix de Cornulier',v:'paris',D:2700,S:'volte',m:1,rec:[712,'Bilibili',2019],g:1,L:'monte'},
 amerique:{n:'Prix d’Amérique',v:'paris',D:2700,S:'volte',rec:[708,'Face Time Bourbon',2021],g:1,L:'attele'},
 idf:{n:'Prix de l’Île-de-France',v:'paris',D:2175,S:'volte',m:1,rec:[700,'Bilibili',2020],g:1,L:'monte'},
 france:{n:'Prix de France',v:'paris',D:2100,S:'auto',rec:[694,'Idao de Tillard',2024],g:1,L:'attele'},
 jeunes:{n:'Critérium des Jeunes',v:'paris',D:2700,S:'volte',rec:[729,'Koctel du Dain',2023],g:1,L:'O'},
 pparis:{n:'Prix de Paris',v:'paris',D:4150,S:'volte',rec:[719,'Hussard du Landret',2024],g:1,L:'attele'},
 selection:{n:'Prix de Sélection',v:'paris',D:2200,S:'volte',rec:[696,'Idao de Tillard',2024],g:1,L:'M'},
 vitesse:{n:'Grand Critérium de Vitesse',v:'cagnes',D:1609,S:'auto',rec:[681,'Vernissage Grif',2024],g:1,L:'attele'},
 kerjacques:{n:'Prix Kerjacques',v:'paris',D:2700,S:'volte',rec:[708,'Traders',2018],g:2,L:'attele'},
 atlantique:{n:'Prix de l’Atlantique',v:'enghien',D:2150,S:'auto',rec:[701,'Idao de Tillard',2026],g:1,L:'attele'},
 ducs:{n:'Prix des Ducs de Normandie',v:'caen',D:2450,S:'volte',rec:[702,'Izoard Védaquais',2024],g:2,L:'attele'},
 elitloppet:{n:'Elitloppet',v:'solvalla',D:1609,S:'auto',rec:[671,'Allegiant',2026],g:1,L:'attele',nP:8},
 chambonp:{n:'Prix Chambon P',v:'paris',D:2850,S:'volte',rec:[712,'Ibiki de Houelle',2026],g:2,L:'attele'},
 washington:{n:'Prix de Washington',v:'enghien',D:1609,S:'auto',rec:[680,'Idao de Tillard',2026],g:2,L:'attele'},
 crit5:{n:'Critérium des 5 ans',v:'paris',D:2850,S:'volte',rec:[707,'Lunella Leman',2026],g:1,L:'M'},
 elites:{n:'Prix des Élites',v:'paris',D:2175,S:'volte',m:1,rec:[700,'Lionheart',2025],g:1,L:'N'},
 stleger:{n:'Saint-Léger des Trotteurs',v:'caen',D:2450,S:'volte',m:1,rec:[721,'Nuevo Cash',2026],g:1,L:'O'},
 bretagne:{n:'Prix de Bretagne',v:'paris',D:2700,S:'volte',rec:[712,'Josh Power',2025],g:2,L:'attele'},
 bourbonnais:{n:'Prix du Bourbonnais',v:'paris',D:2850,S:'volte',rec:[714,'Étonnant',2021],g:2,L:'attele'},
 continental:{n:'Critérium Continental',v:'paris',D:2100,S:'auto',rec:[697,'Keep Going',2024],g:1,L:'N'}};
/* lundi de la semaine -> [course, jour où elle se court vraiment]. Dates : calendrier 2027 de l'ANJ ; '' = date pas encore vérifiée.
   Une semaine absente de la liste rejoue une grande classique (SF). */
const SC={'2026-12-28':['bourgogne','2027-01-03'],'2027-01-04':['calvados','2027-01-10'],'2027-01-11':['belgique','2027-01-17'],'2027-01-18':['cornulier','2027-01-24'],
 '2027-01-25':['amerique','2027-01-31'],'2027-02-01':['idf','2027-02-07'],'2027-02-08':['france','2027-02-14'],'2027-02-15':['jeunes','2027-02-21'],'2027-02-22':['pparis','2027-02-28'],
 '2027-03-01':['selection','2027-03-06'],'2027-03-08':['vitesse',''],'2027-04-05':['kerjacques','2027-04-10'],'2027-04-19':['atlantique','2027-04-24'],'2027-05-10':['ducs','2027-05-15'],
 '2027-05-24':['elitloppet',''],'2027-06-07':['chambonp','2027-06-12'],'2027-07-12':['washington','2027-07-17'],'2027-09-13':['crit5',''],'2027-09-20':['elites',''],'2027-10-18':['stleger',''],
 '2027-11-15':['bretagne',''],'2027-12-06':['bourbonnais','2027-12-12'],'2027-12-20':['continental','2027-12-26'],'2027-12-27':['bourgogne','']};
const SF=['amerique','cornulier','france','atlantique','pparis','vitesse','idf','bretagne'];
/* bourgogne : les 14 plus riches des 45 engagés au 28/12/2026 (letrot.com). monte : partants du Prix de Cornulier 2026 (equidia.fr).
   Une lettre = chevaux d'une seule génération : noms du jeu, car les vrais partants ne sont pas encore connus. */
const SL={
 bourgogne:['Idao de Tillard','Go On Boy','Hooker Berry','Hokkaido Jiel','Koctel du Dain','Inmarosa','Jushua Tree','Josh Power','Iguski Sautonne','Epic Kronos','Diva Ek','Lombok Jiel','Idéal Ligneries','La Yuca'],
 monte:['Iguski Sautonne','Ina du Rib','Jéroboam d’Érable','Jean Balthazar','Idéale du Chêne','Halfa','Islamorada','It’s a Dollarmaker','Kyt Kat','Heuristique','Hannah','Kapaula de l’Épine','Keengame','Harmonista']};
SL.attele=SL.bourgogne;

/* chaque cheval a la même valeur totale : seul le profil change, pour que le choix soit une affaire de goût et de tactique */
const SB={vit:.80,acc:.78,end:.80,res:.79,man:.78,equ:.80,pte:.79,rec:.78,men:.80,dC:.75,dL:.75,apA:.80,apM:.80};
const SP={vitesse:{n:'Rapide',d:'Une grande pointe de vitesse. Cache-le et attends la ligne droite.',st:{vit:.03,pte:.03,end:-.04,res:-.02},s:'finisseur'},
 tenue:{n:'Endurant',d:'Il tient longtemps. Lance-le de loin, vers 600 m.',st:{end:.05,res:.04,vit:-.015,acc:-.03},s:'regulier'},
 depart:{n:'Bon partant',d:'Il démarre fort. Prends la tête ou reste tout près.',st:{acc:.06,man:.04,vit:-.005,pte:-.04},s:'meneur'},
 coeur:{n:'Généreux',d:'Son cœur redescend vite. Il supporte plusieurs efforts.',st:{rec:.08,men:.04,vit:-.01,acc:-.02},s:'regulier'}};
const SPK=Object.keys(SP);
/* vitesse de chaque course, réglée au niveau Expert (DIFF.confirme) avec environ 150 courses simulées par épreuve (v131, à refaire si la conduite du trot change) :
   les 5 % de courses les mieux menées arrivent à 0,3 s environ du record, car un joueur habile fait un peu mieux que la simulation */
const SK={calvados:1.004,idf:1.025,selection:1.034,bretagne:1.018,washington:1.039,bourbonnais:1.02,bourgogne:1.018,amerique:1.022,pparis:1.015,kerjacques:1.026,chambonp:1.021,stleger:0.993,belgique:1.009,france:1.023,vitesse:1.026,ducs:1.025,crit5:1.032,continental:1.021,cornulier:1.013,jeunes:0.992,atlantique:1.008,elitloppet:1.042,elites:1.023};

/* galop : hippodrome, discipline et distance tirés pour la semaine ; mêmes qualités pour tous, seule la place préférée en course change */
const SGP={devant:{n:'Devant',d:'Il recharge son sprint quand il court devant.'},milieu:{n:'Au milieu',d:'Il recharge son sprint au milieu du peloton.'},derriere:{n:'Derrière',d:'Il recharge son sprint derrière. Garde-le pour la fin.'}};
const SGT=[['longchamp','plat',2400],['chantilly','plat'],['auteuil','haies'],['deauville','plat'],['saintcloud','plat'],['cagnesp','plat'],['pau','steeple'],['deauvillep','plat'],['borely','plat'],['compiegne','haies'],['fontainebleau','plat'],['auteuil','steeple']];
function semGal(mon){const wk=sIso(mon),k=Math.round((mon+3)/7),[v,t,D0]=SGT[((k%SGT.length)+SGT.length)%SGT.length],V=venueById(v),R=seeded(sHash('galsem'+wk)),Ds=hipDist(V,t),D=D0&&Ds.includes(D0)?D0:Ds[Math.floor(R()*Ds.length)],names=GAL_NAMES.slice();
  for(let i=names.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[names[i],names[j]]=[names[j],names[i]];}
  const r={n:'Challenge de '+V.n,v,D,S:'stalles',m:1,galT:t,rec:null,L:'gal',nP:t==='plat'?12:10};
  return {mon,wk,id:'gal-'+v+'-'+t,r,real:false,classic:false,day:null,H:names.slice(0,r.nP).map((n,i)=>({n,p:galPrefOf({name:n}),st:Object.assign({},SB),num:i+1,robe:robeRnd(seeded(sHash(n))())}))};}
const sP=h=>HMG?SGP[h.p]:SP[h.p];
const sHash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};
const sDn=iso=>Math.round(Date.parse(iso+'T00:00:00Z')/864e5),sIso=dn=>new Date(dn*864e5).toISOString().slice(0,10);
const sMon=dn=>dn-(((dn+3)%7)+7)%7;
const sNow=()=>{let k=0;try{k=+localStorage.getItem('semDev')||0;}catch(e){}return sMon(dayNum(today()))+7*k;}; /* semDev : essayer une autre semaine (tests) */
const SW={};
function semOf(mon){if(SW[mon])return SW[mon];if(HMG)return (SW[mon]=semGal(mon));const wk=sIso(mon),c=SC[wk],id=c?c[0]:SF[((Math.round((mon+3)/7)%SF.length)+SF.length)%SF.length],r=SR[id],R=seeded(sHash('sem'+wk));
  let names=SL[r.L];if(!names){names=[];while(names.length<14){const n=genName(r.L,R);if(!names.includes(n))names.push(n);}}
  names=names.slice(0,r.nP||14);
  const num=names.map((_,i)=>i);for(let i=num.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[num[i],num[j]]=[num[j],num[i]];}
  const H=names.map((n,i)=>{const p=SPK[(i+Math.floor(i/4))%4],st={};for(const k in SB)st[k]=Math.min(.99,SB[k]+(SP[p].st[k]||0));return {n,p,st,num:num[i]+1,robe:robeRnd(seeded(sHash(n))())};}).sort((a,b)=>a.num-b.num);
  return (SW[mon]={mon,wk,id,r,H,real:!!SL[r.L],classic:!c,day:c&&c[1]?sDn(c[1]):null});}
const semCur=()=>semOf(sNow());
const sRk=t=>t?`${Math.floor(t/600)}’${String(Math.floor(t%600/10)).padStart(2,'0')}”${t%10}`:'–';
const sDe=n=>(/^[AEÉÈIOUYH]/i.test(n)?'d’':'de ')+n;
const sGap=d=>`${d<0?'−':'+'}${(Math.abs(d)/10).toFixed(1).replace('.',',')} s`;
const sDep=r=>r.S==='stalles'?(venueById(r.v).surf==='psf'?'PSF':'herbe'):r.S==='volte'?'départ volté':'autostart',sDisc=r=>r.galT?GAL_TN[r.galT].toLowerCase():r.m?'trot monté':'trot attelé';
const sPhoto=r=>r.galT?(r.galT==='plat'?venuePhoto(r.v):AFF(r.galT)):r.m?AFF('monte'):venuePhoto(r.v);
const sVn=r=>v5vn(r.v);

/* ce que le joueur a fait cette semaine, gardé avec sa sauvegarde */
function semMine(){const w=semCur();if(!prof.sem||prof.sem.wk!==w.wk){const o=prof.sem;if(o&&o.solo&&o.wk<w.wk)prof.semDue={wk:o.wk,b:o.solo,sent:!(o.send&&o.send.solo)};prof.sem={wk:w.wk,n:0,h:null,solo:null,direct:null,send:{}};}if(!prof.sem.send)prof.sem.send={};return prof.sem;}
const semHorse=()=>{const m=semMine();return semCur().H.find(h=>h.num===m.h)||null;};

/* ================= 2. Le classement en ligne =================
   Table tm_week_results et fonctions tm_week_submit / tm_week_top (dev/sql/tm_week_results.sql), à part des tables du jeu public. */
const SQ={solo:{},direct:{}};
const sRpc=(f,b)=>fetch('https://qnuqnuhitjivjofqjawb.supabase.co/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:NET.key,Authorization:'Bearer '+NET.key,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.ok?r.json():Promise.reject(r.status));
const SKEY=()=>({p_space:'dev',p_univ:HMG?'galop':'trot',p_week:semCur().wk});
/* la table n'accepte que 640 à 1100 dixièmes au kilomètre : au galop on va plus vite, les temps y sont donc enregistrés avec 200 de plus */
const SOFF=HMG?200:0,sDec=d=>{if(d&&d.top)for(const x of d.top)x.pts-=SOFF;return d;};
const semRow=b=>({p_uid:tourUid(),p_pseudo:(cfg.pseudo||'Joueur').trim().slice(0,24)||'Joueur',p_horse:b.horse,p_pts:b.pts+SOFF,p_pos:b.pos,p_n:b.n});
/* la semaine est finie : on lit sa place définitive, une seule fois, et on verse les pièces */
let SPAY=0;
function semPay(){semMine();const D=prof.semDue;if(!D||SPAY||Date.now()-(D.t||0)<60000)return;SPAY=1;D.t=Date.now();const K=Object.assign(SKEY(),{p_week:D.wk,p_kind:'solo'});
  (D.sent?Promise.resolve():sRpc('tm_week_submit',Object.assign({},K,semRow(D.b)))).then(()=>{D.sent=true;return sRpc('tm_week_top',Object.assign({},K,{p_uid:tourUid()}));}).then(d=>{if(!d||!Array.isArray(d.top))throw 0;if(prof.semDue!==D)return;
    prof.semDue=null;if(d.rank){const g=semGain(d.rank);prof.ecus+=g;saveCfg();if(mode==='setup')openModal('reward',{t:'Challenge de la semaine',i:d.rank<=3?['🥇','🥈','🥉'][d.rank-1]:'🏁',txt:`${d.rank===1?'1er':d.rank+'e'} sur ${mgN(d.total)}<br>+${mgN(g)} pièces`});renderApp();}else saveCfg();}).catch(()=>{}).finally(()=>{SPAY=0;});}
function semTop(kind,force){const q=SQ[kind],wk=semCur().wk;if(q.wk!==wk){q.wk=wk;q.t=0;q.d=null;q.err=0;}if(q.busy||(!force&&Date.now()-q.t<30000))return;q.busy=1;q.t=Date.now();
  sRpc('tm_week_top',Object.assign(SKEY(),{p_kind:kind,p_uid:tourUid()})).then(d=>{if(!d||!Array.isArray(d.top))throw 0;q.d=sDec(d);q.err=0;}).catch(()=>{q.err=1;}).finally(()=>{q.busy=0;if(['semaine','direct'].includes(appTab)&&mode==='setup')renderApp();});}
/* un résultat qui n'est pas parti (pas de réseau) reste en attente et repart à la prochaine ouverture */
function semPush(kind){const m=semMine(),b=m[kind];if(!b||!m.send[kind]||m.busy)return;const wk=m.wk;
  sRpc('tm_week_submit',Object.assign(SKEY(),{p_kind:kind},semRow(b)))
    .then(d=>{if(!d||d.ok!==true)throw 0;if(prof.sem&&prof.sem.wk===wk&&prof.sem[kind]===b){prof.sem.send[kind]=0;saveCfg();}SQ[kind].t=0;semTop(kind,true);}).catch(()=>{});}
function semTable(kind){semPush(kind);semTop(kind);const q=SQ[kind],m=semMine(),b=m[kind],d=q.d,nm=(cfg.pseudo||'Moi').trim();
  let T=d?d.top.map(x=>({n:x.pseudo,horse:x.horse,pts:x.pts,me:!!x.me})):[],tot=d?d.total:0,rk=d&&d.rank||null;
  /* mon résultat pas encore reçu par le serveur : montré à sa place */
  if(b){const i=T.findIndex(x=>x.me);if(i<0||T[i].pts>b.pts){const had=i>=0||rk;if(i>=0)T.splice(i,1);const better=T.filter(x=>x.pts<=b.pts).length;if(better<50||!d){T.splice(better,0,{n:nm,horse:b.horse,pts:b.pts,me:true});rk=better+1;}if(!had)tot++;}}
  return {T,tot,rk,q};}
function semBoard(kind,t){const {T,tot,q}=semTable(kind),d=q.d,rec=(semCur().r.rec||[0])[0];let k=0;
  return `<div class="dc-lb"><div class="dc-lh"><b>${t}</b><small>${q.d?`${mgN(tot)} joueur${tot>1?'s':''}`:q.err?'classement en ligne indisponible':'chargement…'}</small></div>${T.map((x,i)=>`<div class="sm-row${x.me?' me':''}${x.pts<rec?' rec':''}"><b>${i+1}</b><span><em>${esc(x.n)}${x.me?' (toi)':''}</em><small>${esc(x.horse||'')}${kind==='solo'?` · ${mgN(semGain(i+1))} pièces`:''}</small></span><i>${sRk(x.pts)}${x.pts<rec?'<u>record battu</u>':''}</i></div>`).join('')||`<p class="dc-empty">${q.err?'Le classement en ligne ne répond pas. Ton temps est gardé et partira dès qu’il répondra.':!d?'Chargement du classement…':kind==='solo'?'Personne n’a encore couru cette semaine : à toi d’ouvrir le classement !':'Pas encore de course en direct cette semaine. Il faut au moins deux joueurs pour que le temps compte.'}</p>`}</div>`;}

/* ================= 3. Les écrans ================= */
const sTop=(back,k,t)=>`<div class="jr-top"><button class="jr-bk" data-t="${back}" aria-label="Retour">${mgi('back',18)}</button><div class="jr-ti"><small>${k}</small><b>${t}</b></div></div>`;
const sDate=dn=>{const d=new Date(dn*864e5+43200000);return d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});};
function semHero(w){const r=w.r,left=w.mon+7-dayNum(today()),m=semMine(),best=m.solo,q=SQ.solo.wk===w.wk&&SQ.solo.d&&SQ.solo.d.top[0]||null,L=r.rec?[r.rec[0],'Record de la course',`${r.rec[1]}, ${r.rec[2]}`]:[q?q.pts:0,'Meilleur temps de la semaine',q?(q.me?'c’est toi !':'par '+q.pseudo):'personne n’a encore couru'];
  return `<div class="dc-hero sm-hero"><img src="${sPhoto(r)}" alt=""><div><b>${r.n}</b><small>${esc(sVn(r))} · ${mgN(r.D)} m · ${sDep(r)} · ${sDisc(r)}</small></div></div>
   <div class="sm-rec"><div><small>${L[1]}</small><b>${sRk(L[0])}</b><span>${esc(L[2])}</span></div><div><small>Ta meilleure réduction</small><b class="${best&&L[0]&&best.pts<L[0]?'ok':''}">${best?sRk(best.pts):'–'}</b><span>${best?!L[0]?'à défendre':r.rec&&best.pts<L[0]?'Record battu !':best.pts===L[0]?(r.rec?'Record égalé':'le meilleur'):sGap(best.pts-L[0])+(r.rec?' du record':' du meilleur'):'pas encore couru'}</span></div></div>
   <p class="sm-in"><b class="sm-niv">Niveau Expert</b> La réduction kilométrique, c’est le temps moyen pour faire un kilomètre. ${w.classic?'Pas de très grande course cette semaine : on rejoue une classique. ':w.day!=null?(dayNum(today())>w.day?`La vraie course s’est courue ${sDate(w.day)}. `:`La vraie course se court ${sDate(w.day)}. `):''}${left>1?`Encore ${left} jours pour améliorer ton temps.`:'Dernier jour pour améliorer ton temps !'}</p>`;}
const semPrize=()=>`<div class="dc-lb sm-pz"><div class="dc-lh"><b>Pièces à gagner</b><small>versées le lundi suivant</small></div><div>${SEM_GAINS.map((g,i)=>{const f=i?SEM_GAINS[i-1][0]+1:1;return `<span><b>${mgN(g[1])}</b><small>${f===g[0]?(f===1?'1er':f+'e'):f+'e à '+g[0]+'e'}</small></span>`;}).join('')}<span><b>${mgN(SEM_PART)}</b><small>les autres</small></span></div></div>`;
const sBars=h=>HMG?'':[['Vitesse',h.st.vit],['Départ',h.st.acc],['Tenue',h.st.end],['Cœur',h.st.rec]].map(([n,v])=>`<span><small>${n}</small><i><u style="width:${Math.round(Math.max(8,Math.min(100,(v-.70)/.18*100)))}%"></u></i></span>`).join('');
function semPick(w){const m=semMine();return `<div class="rp-h3">Choisis ton cheval <small>${w.real?w.r.L==='bourgogne'&&w.id==='bourgogne'?'les vrais engagés':'les vrais champions du moment':HMG?'':'chevaux du jeu'}</small></div>
   <p class="sm-in" style="margin-top:-4px">Ils ont tous la même valeur. ${HMG?'Seule change la place où ils aiment courir.':'Seul leur caractère change.'}</p>
   <div class="sm-hs">${w.H.map(h=>{const C=NUMC[h.num]||NUMC[3];return `<button class="sm-h${m.h===h.num?' on':''}" data-semh="${h.num}" aria-pressed="${m.h===h.num}"><em style="background:${C[0]};color:${C[1]}">${h.num}</em><span class="sm-hn"><b>${esc(h.n)}</b><small>${sP(h).n}</small></span><span class="sm-b">${sBars(h)}</span></button>`;}).join('')}</div>`;}
const semGoBar=(btn,h)=>`<div class="sm-go">${h?`<p><b>${esc(h.n)}</b> · ${sP(h).d}</p>`:'<p>Touche un cheval pour le choisir.</p>'}${btn}</div>`;
function semPage(){const w=semCur(),m=semMine(),h=semHorse(),nx=[1,2,3,4].map(i=>semOf(w.mon+7*i));
  return `<div class="jr sm">${sTop('accueil','CHALLENGE DE LA SEMAINE',w.r.n)}${semHero(w)}
   ${semPick(w)}${semGoBar(`<button class="dc-go" data-semgo="1" ${h?'':'disabled'}>${mgi('play',16)} COURIR</button>`,h)}
   <p class="sm-in">${m.n?`${m.n} course${m.n>1?'s':''} cette semaine. `:''}Tu cours autant de fois que tu veux, gratuitement, contre ${w.H.length-1} adversaires. Seule ta meilleure réduction compte ; une disqualification ne compte pas.</p>
   ${semPrize()}${semBoard('solo','Classement de la semaine')}
   ${HMG?'':`<button class="sm-lk" data-t="direct">${hmI('globe',22)}<span><b>La même course en direct</b><small>8 partants, contre d’autres joueurs</small></span>${mgi('chev',16)}</button>
   `}
   <button class="sm-lk" data-t="dujour">${hmI('chrono',22)}<span><b>Course du jour</b><small>La même course et le même cheval pour tous, trois essais</small></span>${mgi('chev',16)}</button>
   <div class="rp-h3">Les prochaines semaines</div><div class="dc-lb">${nx.map(x=>`<div class="sm-nx"><span>${mgDate(x.mon).replace(/^\S+ /,'')}</span><b>${x.r.n}<small>${esc(sVn(x.r))} · ${mgN(x.r.D)} m · ${x.r.galT?GAL_TN[x.r.galT].toLowerCase():x.r.m?'monté':'attelé'}</small></b><i>${x.r.rec?sRk(x.r.rec[0]):''}</i></div>`).join('')}</div></div>`;}
function directPage(){const w=semCur(),h=semHorse(),m=semMine();
  return `<div class="jr sm">${sTop('accueil','MULTIJOUEUR EN LIGNE',w.r.n)}
   <div class="dc-hero sm-hero"><img src="${sPhoto(w.r)}" alt=""><div><b>En direct, à 8 partants</b><small>${esc(sVn(w.r))} · ${mgN(w.r.D)} m · ${sDep(w.r)} · ${sDisc(w.r)}</small></div></div>
   <p class="sm-in">C’est la course du challenge de la semaine, contre d’autres joueurs. Le niveau est le même pour tous. Le départ est donné 40 secondes après l’arrivée du premier. Les places libres sont prises par des chevaux du jeu.</p>
   ${semPick(w)}${semGoBar(`<button class="dc-go" data-mponline="1" ${h?'':'disabled'}>${hmI('wifi',18)} ENTRER DANS LE SALON</button>`,h)}
   <p class="sm-in">Si un autre joueur a pris le même cheval avant toi, tu en reçois un de même caractère.${m.direct?` Ta meilleure réduction en direct : <b>${sRk(m.direct.pts)}</b>.`:''}</p>
   ${semBoard('direct','Classement en direct')}</div>`;}
/* en attendant dev/legende.js : la porte d'entrée des courses de légende garde ce qui existe déjà */
const legWait=()=>HMG?`<div class="jr sm">${sTop('accueil','COURSES DE LÉGENDE','Galop Master')}<p class="sm-in">Pas encore disponible au galop. Il faut d’abord réunir les vrais partants et les vrais résultats des grandes courses.</p></div>`:`<div class="jr sm">${sTop('accueil','COURSES DE LÉGENDE','Revis les grandes courses')}
   <p class="sm-in">Bientôt : les vraies éditions des plus belles courses des vingt dernières années.</p>
   <button class="sm-lk" data-t="mploc">${hmI('users',22)}<span><b>Entre amis</b><small>Une grande course à plusieurs, avec un code ou un QR code</small></span>${mgi('chev',16)}</button></div>`;
for(const t of ['semaine','direct','legendes'])if(!V5T.includes(t))V5T.push(t);
{const h0=v5HTML;v5HTML=function(tab){if(tab==='semaine')return semPage();if(!HMG&&(tab==='direct'||tab==='mp'))return directPage();if(tab==='legendes'&&!window.LGD_OK)return legWait();
  let h=h0.apply(this,arguments);if(!HMG&&tab==='mpchoix'){const r=semCur().r;h=h.replace(/Classement mensuel · jusqu’à 8 joueurs/,'Le challenge de la semaine en direct · jusqu’à 8 joueurs').replace(/Course du jour : [^<]*/,`${r.n} · ${mgN(r.D)} m`);}return h;};}
{const r0=renderApp;renderApp=function(){r0.apply(this,arguments);if(['accueil','semaine'].includes(appTab))semPay();if(['semaine','direct','legendes'].includes(appTab)){const a=$('#app');a.classList.add('nv','full');document.body.classList.add('tm-home');}};}

/* accueil, dans l'ordre demandé le 29/12 : jour aux courses, écurie, multijoueur en ligne, légende, challenge, boutique, classements.
   Les ventes aux enchères passent dans les boutons ronds du bas. */
{const t0=homeTiles;homeTiles=function(){const h=t0(),w=semCur(),r=w.r,m=semMine(),D=document.createElement('div');D.innerHTML=h;const H=D.querySelector('.hm-h'),q=x=>D.querySelector(x),big=q('.hm-t.big'),dc=q('.hm-t.dc'),mp=q('.hm-mpt-big'),g=q('.hm-g'),rs=q('.hm-rs');if(!H||!big||!mp||!g||!rs)return h;
  const el=x=>{const d=document.createElement('div');d.innerHTML=x;return d.firstElementChild;};
  const T=(k,img,ic,b,sub,cls,d,pos,tag)=>el(`<button class="hm-t ${cls}" ${k} style="animation-delay:${d}s"><span class="hm-tim" style="background-image:url(${img});background-position:${pos}"></span><span class="hm-ti">${hmI(ic)}</span>${tag?`<span class="hm-bt">${tag}</span>`:''}<span class="hm-tl"><b>${b}</b><small>${sub}</small></span></button>`);
  if(dc)dc.remove();const ec=g.querySelector('[data-t="ecurie5"]'),ve=g.querySelector('[data-t="ventes"]'),bo=g.querySelector('[data-t="boutique"]'),cl=g.querySelector('[data-t="classement"]');
  if(ec){ec.classList.add('sm-w','sm-e');ec.style.animationDelay='.1s';}
  mp.classList.add('sm-m');mp.querySelector('b').textContent='Multijoueur en ligne';
  if(HMG){mp.dataset.hmsoon='Le multijoueur en ligne';mp.removeAttribute('data-t');mp.querySelector('small').textContent='Pas encore disponible au galop';const tg=mp.querySelector('.hm-mpb-tag'),go=mp.querySelector('.hm-mpb-go');if(tg)tg.remove();if(go)go.textContent='BIENTÔT';}
  else{mp.dataset.t='direct';mp.querySelector('small').textContent='Contre d’autres joueurs · 8 partants';}
  const leg=T('data-t="legendes"',HMG?AFF('steeple'):'assets/hero.webp','cup','Courses de légende',HMG?'Pas encore disponible au galop':'Seul ou en multijoueur local, entre amis','sm-w sm-l',.16,'50% 40%',HMG?'BIENTÔT':'');
  const ch=T('data-t="semaine"',sPhoto(r),'chrono','Challenge de la semaine',`${r.rec?r.n+' · record '+sRk(r.rec[0]):sVn(r)+' · '+mgN(r.D)+' m · '+sDisc(r)}${m.solo?` · toi ${sRk(m.solo.pts)}`:''}<br>Niveau Expert · ${mgN(SEM_GAINS[0][1])} pièces au premier`,'sm-w sm-s',.2,'50% 45%');
  for(const x of [ec,mp,leg,ch])if(x)H.insertBefore(x,g);if(bo&&cl)g.append(bo,cl);
  if(ve){ve.remove();rs.insertBefore(el(`<button class="hm-r" data-t="ventes" style="animation-delay:.43s"><span>${hmI('gavel',28)}</span>Ventes aux enchères</button>`),rs.children[1]||null);}
  return D.innerHTML;};}

/* ================= 4. Courir seul ================= */
const isSem=()=>cfg.mode==='driver'&&cfg.cashRace&&/^sem-/.test(cfg.cashRace.id||'');
function semGo(){const w=semCur(),h=semHorse(),r=w.r;if(!h){toastApp('Choisis d’abord ton cheval');return;}
  cfg.mode='driver';cfg.pathI=null;if(r.galT){cfg.galT=r.galT;galPQ();if(r.galT==='plat')try{stallLoad();}catch(e){}}
  cfg.cashLv=5;cfg.cashRace={id:'sem-'+w.wk,disc:r.m?'monte':'attele',D:r.D,start:r.S,cat:'',di:1,nP:w.H.length};cfg.cRace=null;cfg.cashOwn=null;
  cfg.v4Horse=h.n;cfg.v4V=r.v;cfg.v4Exp=null;cfg.v4Rid=null;cfg.v4Tr=null;cfg.v4T=HMG?`Challenge de la semaine · ${sVn(r)}`:`${r.n} · challenge de la semaine`;saveCfg();openPartants();}
/* le peloton : tous les joueurs ont les mêmes chevaux, les mêmes numéros et les mêmes casaques adverses */
{const g0=genField;genField=function(){if(!isSem())return g0();const w=semCur(),me=semHorse()||w.H[0],rnd0=Math.random;let F;
  Math.random=seeded(sHash(w.wk));try{F=g0();}finally{Math.random=rnd0;}
  const mine=F.entries.find(e=>e.player),oth=F.entries.filter(e=>!e.player);let k=0;
  F.entries=w.H.map(h=>{const p=h===me,b=p?mine:oth[k++]||oth[0],S=horseSilks(h.n);return Object.assign({},b,{player:p,name:h.n,num:h.num,slot:h.num-1,st:Object.assign({},h.st),temp:'calme',eq:.7,fer:0,robe:h.robe,style:HMG?b.style:SP[h.p].s,hasPlugs:true,skills:[],cote:null,fav:0,db:null,age:null},HMG?{geq:galTrainerEq(h.n)}:{},p?{cas:[cfg.c1,cfg.c2,cfg.c3,cfg.cs,cfg.ct],design:cfg.design}:{cas:S.cas,design:S.design,strat:HMG?{devant:'tete',milieu:'peloton',derriere:'attente'}[h.p]:{finisseur:'attente',regulier:'peloton',meneur:'tete'}[SP[h.p].s]});});
  F.pnum=F.entries.findIndex(e=>e.player)+1;F.n=F.entries.length;F.dc=1;F.sem=w.wk;F.semh=me.n;F.rowN=F.start==='volte'?8:8;return F;};}
{const o0=openPartants;openPartants=function(){o0.apply(this,arguments);const s=isSem()&&FIELD&&FIELD.sem;$('#partants').classList.toggle('sem',!!s);if(!s)return;const w=semCur(),r=w.r,h=semHorse()||w.H[0];
  $('#pSub').textContent=`${sVn(r)} · ${mgN(r.D)} m · ${sDep(r)} · ${sDisc(r)} · ${w.H.length} partants · niveau Expert · gratuit`;
  const je=document.querySelector('#pMe .je');if(je)je.innerHTML=`${hmI('chrono',18)}<span>${r.rec?`À battre : <b>${sRk(r.rec[0])}</b></span><small>${esc(r.rec[1])}, ${r.rec[2]}</small>`:`Vise la meilleure réduction kilométrique</span>`}`;
  const nm=document.querySelector('#pMe .rp-h small');if(nm)nm.textContent=`${HMG?'Place préférée : '+SGP[h.p].n.toLowerCase():SP[h.p].n} · ton choix pour le challenge`;};}
function semSave(kind,pts,horse,pos,n){const m=semMine(),o=m[kind],better=!o||pts<o.pts;if(kind==='solo')m.n++;if(better){m[kind]={pts,horse:String(horse).slice(0,40),pos,n};m.send[kind]=1;}saveCfg();if(better)semPush(kind);return {better,old:o};}
{const d0=dcAfter;dcAfter=function(){try{const F=G&&G.field,p=G&&G.player;if(F&&(F.sem||F.mode==='net'&&F.semNet)){const w=semCur(),kind=F.sem?'solo':'direct',ok=p.finished&&!p.dq,fin=G.horses.filter(h=>h.finished&&!h.dq).sort((a,b)=>a.finishTime-b.finishTime),pts=ok?Math.round(p.finishTime/G.D*1000*10):0;
    if((F.sem||F.semNet)!==w.wk)F.semR={late:1};
    else if(!ok){if(kind==='solo'){semMine().n++;saveCfg();}F.semR={dq:1};}
    else if(kind==='direct'&&(F.netHum||[]).length<2)F.semR={pts,alone:1};
    else F.semR=Object.assign({pts},semSave(kind,pts,F.semh||p.name,fin.indexOf(p)+1,G.horses.length));
    return;}}catch(e){console.warn('semaine',e);}return d0.apply(this,arguments);};}
{const s0=showResults;showResults=function(){s0.apply(this,arguments);const F=G&&G.field,R=F&&F.semR;if(!R)return;const rec=semCur().r.rec||[0],L=[],net=F.mode==='net';
  if(R.late)L.push('<span>La semaine a changé pendant ta course : ce temps ne compte pas</span>');
  else if(R.dq)L.push('<span class="dn">Disqualifié : cette course ne compte pas</span>');
  else{L.push(`<span class="up">Réduction kilométrique ${sRk(R.pts)}</span>`,!rec[0]?'':R.pts<rec[0]?`<span class="up">🏆 Record battu ! ${esc(rec[1])} avait trotté ${sRk(rec[0])}</span>`:`<span>${R.pts===rec[0]?'Tu égales le record':sGap(R.pts-rec[0])+' du record'} ${esc(sDe(rec[1]))} (${sRk(rec[0])})</span>`);
    if(R.alone)L.push('<span>Tu étais le seul joueur : ce temps ne compte pas au classement en direct</span>');
    else L.push(R.better?`<span class="up">${R.old?`Tu améliores ton temps (avant : ${sRk(R.old.pts)})`:'Ton premier temps de la semaine'}</span>`:`<span>Ton meilleur temps reste ${sRk(R.old.pts)}</span>`);}
  if(net){const keep=(G.gainHtml||'').split('</span>').filter(x=>x&&!/Version de test/.test(x)).map(x=>x+'</span>');G.gainHtml=keep.concat(L).join('');}else G.gainHtml=L.join('');
  $('#rGain').innerHTML=G.gainHtml;};}
{const q0=quitRace;quitRace=function(){const F=G&&G.field,t=F&&(F.sem?'semaine':F.semNet?'direct':0);q0.apply(this,arguments);if(t){appTab=t;renderApp();}};}

/* ================= 5. Courir en direct ================= */
mpOnline=function(){const w=semCur(),r=w.r,h=semHorse();if(!h){toastApp('Choisis d’abord ton cheval');appTab='direct';renderApp();return;}
  netClose();NET.jour={n:r.n,D:r.D,S:r.S,sem:w.wk,h:h.num};NET.MAXH=8;NET.N=8;NET.room=97;NET.V=r.v;NET.D=r.D;NET.S=r.S;NET.topic='realtime:tm-sem-'+HMU+'-'+w.wk;netOpen();};
{const c0=netClose;netClose=function(){if(NET.jour&&NET.jour.sem)NET.N=10;return c0.apply(this,arguments);};}
{const m0=netMe;netMe=function(){const o=m0();if(NET.jour&&NET.jour.sem)o.sh=NET.jour.h;return o;};}
/* l'hôte compose le champ : chaque joueur a son cheval ; si deux joueurs ont le même, le second en reçoit un libre du même caractère */
{const b0=netBuildField;netBuildField=function(hum){const E=b0(hum);if(!NET.jour||!NET.jour.sem)return E;const w=semCur(),P=netPeers(),left=w.H.slice(),got={},take=h=>{left.splice(left.indexOf(h),1);return h;};
  for(const u of hum){const p=P.find(x=>x.id===u),want=w.H.find(h=>p&&h.num===p.sh);got[u]=take(want&&left.includes(want)?want:want&&left.find(h=>h.p===want.p)||left[0]);}
  return E.map(e=>{const h=e.uid?got[e.uid]:take(left[Math.floor(Math.random()*left.length)]),S=horseSilks(h.n);return Object.assign(e,{name:h.n,st:Object.assign({},h.st),temp:'calme',eq:.7,fer:0,robe:h.robe,style:SP[h.p].s,hasPlugs:true},e.uid?{}:{cas:S.cas,design:S.design});});};}
/* le départ donné par l'hôte porte la discipline (monté ou attelé) et la semaine */
{const n0=netSend;netSend=function(ev,pl){if(ev==='field'&&NET.jour&&NET.jour.sem&&pl)Object.assign(pl,{sem:NET.jour.sem,m:SR[semCur().id].m?1:0,pt:NET.jour.n+' · en direct'});return n0.apply(this,arguments);};}
let SN=null;
{const s0=netStartRace;netStartRace=function(pl){SN=pl&&pl.sem?pl:null;try{return s0.apply(this,arguments);}finally{SN=null;}};}
{const r0=newRace;newRace=function(F){if(F&&F.mode==='net'&&SN){F.semNet=SN.sem;if(SN.m)F.disc='monte';const e=F.entries.find(x=>x.player);F.semh=e&&e.name;}
  if(!F||!(F.sem||F.semNet))return r0.apply(this,arguments);
  /* même difficulté pour tout le monde, sinon les temps ne se compareraient pas ; SK règle la vitesse du peloton et du joueur pour que le vrai record soit difficile mais possible à battre */
  const df=cfg.diff,nv=F.sem?SEM_NIV:SEM_NIVD;let o;cfg.diff=nv;try{o=r0.apply(this,arguments);}finally{cfg.diff=df;}
  G.ed=ESSD[nv]; /* sinon le jeu relit le réglage du joueur pendant la course */
  const k=SK[semCur().id]||1;for(const h of G.horses)h.vMul=(h.vMul||1)*k;return o;};}
{const l0=netLobbyRender;netLobbyRender=function(){l0.apply(this,arguments);const J=NET.jour,l=$('#netL');if(!J||!J.sem||!l||l.classList.contains('hidden'))return;const w=semCur(),h=w.H.find(x=>x.num===J.h);
  $('#netK').textContent='Challenge de la semaine · en direct';$('#netH').textContent=J.n;$('#netI').textContent=`${sVn(w.r)} · ${mgN(J.D)} m · ${sDep(w.r)} · ${sDisc(w.r)} · 8 partants`;
  const f=$('#netF');if(f)f.textContent=`Ton cheval : ${h?h.n:'au choix'}. Le départ est donné 40 secondes après l’arrivée du premier joueur. Les places libres sont prises par des chevaux du jeu. Tous les chevaux ont la même valeur : seule la conduite fait la différence.`;};}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-semh],[data-semgo]');if(!b||b.disabled)return;e.stopPropagation();e.preventDefault();
  if(b.dataset.semgo){semGo();return;}
  semMine().h=+b.dataset.semh;saveCfg();try{buzz(8);}catch(x){}const y=$('#page')?$('#page').scrollTop:0,a=$('#app').scrollTop,wy=window.scrollY;renderApp();if($('#page'))$('#page').scrollTop=y;$('#app').scrollTop=a;window.scrollTo(0,wy);},true);

{const s=document.createElement('style');s.textContent=`
.jr.sm p.sm-in{margin:0 2px;font:600 13px/1.45 system-ui,sans-serif;color:#cfe0ec}
.sm-hero{height:170px}
.sm-rec{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sm-rec div{background:rgba(255,255,255,.07);border-radius:16px;padding:11px 12px;text-align:center}.sm-rec div:first-child{background:#ffd257;color:#14324B}.sm-rec small{display:block;font-size:12px;font-weight:700;color:#b9cfe0}.sm-rec div:first-child small,.sm-rec div:first-child span{color:#14324B}.sm-rec b{display:block;font-size:28px;line-height:1.15;font-weight:900;font-variant-numeric:tabular-nums}.sm-rec b.ok{color:#5fe39a}.sm-rec span{font-size:12px;font-weight:700;color:#cfe0ec}
.sm-hs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:7px}
.sm-h{display:flex;align-items:center;gap:10px;min-height:54px;padding:8px 10px;border-radius:14px;border:2px solid transparent;background:#0e2638;color:#fff;text-align:left;font-family:system-ui,sans-serif;cursor:pointer}.sm-h.on{border-color:#ffd257;background:#24405a}
.sm-h em{flex:none;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font:900 15px system-ui,sans-serif}.sm-hn{flex:1;min-width:0}.sm-hn b{display:block;font-size:15px;font-weight:800;line-height:1.15}.sm-hn small{font-size:12px;font-weight:700;color:#ffd257}
.sm-b{flex:none;display:grid;grid-template-columns:58px 58px;gap:3px 8px}.sm-b small{display:block;font-size:10.5px;font-weight:700;color:#b9cfe0;line-height:1.2}.sm-b i{display:block;height:5px;border-radius:3px;background:rgba(255,255,255,.16);overflow:hidden}.sm-b u{display:block;height:100%;background:#3fd1bb;border-radius:3px}
.sm-go{position:sticky;bottom:0;z-index:3;margin:0 -16px;padding:10px 16px calc(env(safe-area-inset-bottom) + 10px);background:#0b1d2c;box-shadow:0 -10px 18px rgba(0,0,0,.35)}.sm-go p{margin:0;font:600 13px/1.35 system-ui,sans-serif;color:#e6f0f7}.sm-go .dc-go{width:100%;min-height:50px;animation:none}.sm-go .dc-go:disabled{background:#4b6072;color:#cfe0ec;animation:none}
.sm-row{display:grid;grid-template-columns:32px 1fr auto;gap:8px;align-items:center;padding:8px 6px;border-top:1px solid rgba(255,255,255,.07)}.sm-row>b{font-size:15px;color:#ffd257;text-align:center}.sm-row em{display:block;font-style:normal;font-weight:800;font-size:14px}.sm-row small{display:block;font-size:12px;color:#b9cfe0}.sm-row i{font-style:normal;font-weight:900;font-size:16px;font-variant-numeric:tabular-nums;text-align:right}.sm-row u{display:block;text-decoration:none;font-size:11px;color:#5fe39a}.sm-row.me{background:rgba(255,210,87,.14);border-radius:10px}
.sm-lk{display:flex;align-items:center;gap:12px;min-height:58px;padding:10px 14px;border:1px solid rgba(255,255,255,.18);border-radius:16px;background:rgba(255,255,255,.06);color:#fff;text-align:left;font-family:system-ui,sans-serif;cursor:pointer}.sm-lk span{flex:1}.sm-lk b{display:block;font-size:15px}.sm-lk small{font-size:12px;color:#b9cfe0;font-weight:600}
.sm-nx{display:grid;grid-template-columns:70px 1fr auto;gap:8px;align-items:center;padding:9px 6px;border-top:1px solid rgba(255,255,255,.07);font-size:13px}.sm-nx:first-child{border:0}.sm-nx span{color:#ffd257;font-weight:800}.sm-nx b{font-size:14px}.sm-nx small{display:block;font-size:12px;font-weight:600;color:#b9cfe0}.sm-nx i{font-style:normal;font-weight:800;font-variant-numeric:tabular-nums}
#partants.sem #pDiff,#partants.sem .jc,#partants.sem .jq small{display:none!important}
.sm-niv{display:inline-block;background:#C8452F;color:#fff;border-radius:8px;padding:2px 8px;margin-right:4px;font-size:12px}
.sm-pz>div:last-child{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px}.sm-pz span{background:rgba(255,255,255,.07);border-radius:12px;padding:8px 4px;text-align:center}.sm-pz span b{display:block;color:#ffd257;font-size:17px;font-weight:900}.sm-pz span small{font-size:12px;font-weight:700;color:#cfe0ec}
.hm-h>.hm-t.sm-w{height:140px}.hm-bt{position:absolute;z-index:2;top:12px;right:12px;padding:5px 10px;border-radius:10px;background:rgba(8,17,31,.8);color:#fff;font:900 12px Nunito,system-ui}
.hm-rs{grid-template-columns:repeat(3,minmax(0,1fr))!important;max-width:380px!important}
@media (min-width:700px){.hm-h>.hm-t.sm-w{height:min(20vh,220px)}}
@media (min-width:700px) and (orientation:landscape){
 .hm-h{grid-template-columns:repeat(12,minmax(0,1fr))!important}
 .hm-h>.hm-t.big{grid-column:1/8;grid-row:2/5}.hm-h>.hm-t.sm-w{height:auto;min-height:120px}
 .hm-h>.sm-e{grid-column:8/13;grid-row:2}.hm-h>.sm-m{grid-column:8/13;grid-row:3}.hm-h>.sm-l{grid-column:8/13;grid-row:4}
 .hm-h>.hm-t.sm-s{grid-column:1/6;grid-row:5;height:min(26vh,260px);min-height:130px}.hm-h>.hm-g{grid-column:6/13;grid-row:5;grid-template-columns:repeat(2,minmax(0,1fr))}}`;document.head.appendChild(s);}
window.__sem={SK,semGain,semPay,semOf,semCur,semMine,SR,SC,SP,SB,sRk,semTop,sMon,sDn};
}
