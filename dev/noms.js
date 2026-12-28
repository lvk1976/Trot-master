/* Noms uniques et cheval offert (version de test).
   dev/index.html insère ce fichier dans le jeu, comme hippo.js : il a accès aux fonctions du jeu et n'oblige pas à refaire le patch tm1..tm4.
   - un nom d'écurie, de driver/jockey ou de cheval n'appartient qu'à un seul joueur, dans chaque univers (trot, galop) :
     il est réservé dans le registre en ligne (dev/sql/tm_names.sql). S'il est pris, le jeu en propose d'autres.
   - le cheval offert se choisit parmi trois poulains tirés pour ce joueur ; ses caractéristiques sont réservées aussi.
   - tant que le registre n'est pas installé (réponse 404), le jeu continue sans vérifier. */
{
const $m=s=>document.querySelector('#modal '+s);
/* ================= Le registre ================= */
/* le code du joueur reste sur l'appareil après « Recommencer ma partie », pour qu'il puisse reprendre ses propres noms */
function owner(){if(!prof.regK){let k=null;try{k=localStorage.getItem('tmRegK');}catch(e){}prof.regK=/^[A-Z2-9]{8}$/.test(k||'')?k:saveCode();}
  try{localStorage.setItem('tmRegK',prof.regK);}catch(e){}return prof.regK;}
/* names : [[champ, nom]…] ; réponse : {ok, taken:[positions]}, ou {err:'reseau'} */
async function claim(names,dry,drop){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
  try{const r=await fetch(SBS.u+'tm_name_claim',{method:'POST',signal:c.signal,headers:{apikey:NET.key,Authorization:'Bearer '+NET.key,'Content-Type':'application/json'},
      body:JSON.stringify({p_space:window.TM_DEV?'dev':'prod',p_univ:HMG?'galop':'trot',p_owner:owner(),p_names:names.map(([f,v])=>({f,v})),p_dry:!!dry,p_drop:drop||null})});
    if(r.status===404)return {ok:true,taken:[],off:true};
    if(!r.ok)throw new Error('http '+r.status);const j=await r.json();j.taken=j.taken||[];return j;}
  catch(e){console.warn('registre des noms',e);return {ok:false,taken:[],err:'reseau'};}finally{clearTimeout(t);}}
const ERR={reseau:'Connexion impossible : le nom n’a pas pu être vérifié, réessaie',nom:'Ce nom n’est pas valable : utilise au moins deux lettres ou chiffres',limite:'Tu as déjà réservé trop de noms'};
const errTxt=r=>ERR[r.err]||'Le nom n’a pas pu être vérifié, réessaie';
async function firstFree(field,list,n){list=[...new Set(list)].slice(0,30);if(!list.length)return [];const r=await claim(list.map(v=>[field,v]),true);return r.err?[]:list.filter((v,i)=>!r.taken.includes(i)).slice(0,n);}

/* ================= Des noms de chevaux variés ================= */
const MOTS={
 Q:'Quasar Quartz Quiétude Quetzal Quadrille Quatuor Quintette Quintessence Quolibet Quiproquo Quinquina Québec Quito Quimper Quercy Quincy Quintus Quinola Quidam Quorum Querelle Quenotte Quickly Quarto Quantum Qualité Questeur Quinta Quenza Quéribus Quadrige Quai Quiberon Quarté',
 R:'Ravel Rafale Rubis Rodéo Romance Rocher Ragtime Rayon Récital Refrain Reflet Renard Rêveur Ricochet Rigodon Rimbaud Rivage Riviera Rococo Romarin Rondo Roseau Rossini Royal Rumba Ruisseau Rebelle Regain Raphia Rio Rocky Roméo Rusty Récif',
 S:'Sirocco Saphir Samba Soleil Sorcier Sultan Safran Salsa Santal Satin Scherzo Secret Séquoia Sérénade Shérif Sésame Sillage Silex Sirius Solo Sonate Songe Souffle Sphinx Stradella Sucre Swing Symphonie Suroît Serment Scirocco Soprano Sahara Sonnet',
 T:'Tango Tonnerre Topaze Tempête Titan Trésor Talisman Tambour Tarot Tempo Ténor Tison Toscane Totem Tourbillon Trapèze Trèfle Triton Troubadour Tsar Tulipe Turbo Tzigane Typhon Tamaris Teck Tintamarre Torrent Toucan Tramontane Trident Triomphe Tornade Tahiti',
 U:'Ulysse Univers Utopie Ultra Uranus Urbain Unisson Union Unique Uppercut Uranie Uzès Ukulélé Ultime Ursule Uno',
 V:'Vif Volcan Vanille Velours Vertige Voyou Valse Vagabond Vaillant Vendôme Vermeil Vésuve Vicomte Victoire Virtuose Vivaldi Voltige Voyage Viking Verlaine Vivace Voilier'};
const LIEUX=('d’Argent d’Azur d’Émeraude d’Hiver d’Avril d’Aurore d’Armor d’Artois d’Auge d’Orient d’Ébène d’Opale d’Étoile du Bocage du Val du Lac du Moulin du Perche du Gué du Bosquet du Vallon du Phare du Large du Levant du Ponant du Rocher du Verger du Marais du Berry du Forez du Vexin du Cotentin du Ruisseau du Matin du Soir du Nord du Sud du Manoir du Clocher du Colombier du Pressoir du Lavoir du Sentier du Refuge '+
 'des Prés des Bois des Sables des Vignes des Landes des Dunes des Îles des Neiges des Vents des Marées des Cimes des Étangs des Ormes des Tilleuls des Genêts des Fougères des Bruyères des Lilas des Brumes des Embruns des Falaises des Sources des Chênes des Peupliers des Coteaux des Lumières '+
 'de Mai de Vire de Lune de Feu de Minuit de Bretagne de Sologne de Bruyère de Cassis de Velours de Cristal de Jade de Jersey de Brocéliande de l’Aube de l’Orne de l’Odon de l’Iton de l’Océan de l’Étoile de l’Écluse de l’Abbaye de la Lande de la Baie de la Forêt de la Dune de la Rivière de la Côte de la Fontaine de la Plaine de la Loire de la Seine de la Vallée de la Pointe de la Garenne de la Tour')
 .split(/ (?=d’|du |des |de )/);
const pick=(a,R)=>a[Math.floor((R||Math.random)()*a.length)];
/* la fin du nom de l'écurie, comme les vrais élevages : « Écurie du Bocage » donne « Quasar du Bocage » */
function affixe(){const e=((prof.ident&&prof.ident.ec)||'').replace(/^(écurie|ecurie|haras|élevage|elevage|team|stud)\s+/i,'').trim();return nameKey(e).length>=3?e:'';}
const horseKeys=()=>new Set((prof.stable||[]).filter(h=>!h.ph).map(h=>nameKey(h.name)));
function nomCheval(L,maison){const w=MOTS[L]?MOTS[L].split(' '):LETW[L]||LETW.O,a=affixe();
  for(let k=0;k<60;k++){const n=pick(w)+' '+(maison&&a&&k<30?a:pick(LIEUX));if(n.length<=22&&!horseKeys().has(nameKey(n)))return n;}return genName(L);}
const noms=(L,n)=>{const s=new Set();for(let k=0;s.size<n&&k<n*6;k++)s.add(nomCheval(L,k===0));return [...s];};
async function nomLibre(L,maison){const l=noms(L,14);if(maison)l.unshift(nomCheval(L,true));return (await firstFree('h',l,1))[0]||l[0];}

/* ================= Écurie et driver ================= */
const court=(l,max)=>l.map(x=>x.trim().replace(/\s+/g,' ')).filter(x=>x.length<=max);
function idees(f,v,I){const n=()=>2+Math.floor(Math.random()*97);
  if(f==='dn')return court([v+' Jr',I.ville?v+' '+I.ville:'',v+' '+n(),v+' '+n(),v+' '+n()].filter(Boolean),18);
  const c=v.replace(/^(écurie|ecurie|haras|élevage|elevage|team|stud)\s+/i,'');
  return court([I.ville?'Écurie '+c+' '+I.ville:'','Haras '+c,'Élevage '+c,'Team '+c,...[0,0,0,0].map(()=>'Écurie '+pick(LIEUX))].filter(Boolean),24);}
/* message sous le formulaire, avec des noms libres à toucher */
function dire(box,txt,list,set){if(!box)return;box.textContent=txt;if(!list||!list.length)return;const w=document.createElement('div');w.className='nmL';
  for(const v of list){const b=document.createElement('button');b.type='button';b.className='nmB';b.textContent=v;b.onclick=e=>{e.stopPropagation();set(v);box.textContent='';};w.appendChild(b);}
  box.appendChild(w);box.scrollIntoView({block:'nearest'});}
async function pris(fields,I){ /* affiche les noms pris : [['en',nom]…] */
  const f=fields[0],ec=f[0]==='en',l=await firstFree(f[0],idees(f[0],f[1],I),3);
  dire($m('#idErr'),ec?`L’écurie « ${f[1]} » existe déjà.${l.length?' Encore libres\u00a0:':' Choisis un autre nom.'}`:`« ${f[1]} » est déjà pris par un autre joueur.${l.length?' Encore libres\u00a0:':' Choisis un autre nom.'}`,l,v=>{I[ec?'ec':'drv']=v;const i=$m(ec?'#idEc':'#idDrv');if(i)i.value=v;else renderModal();});}
let busy=false;
async function occupe(sel,job){if(busy)return;busy=true;const b=sel&&$m(sel),t=b&&b.textContent;if(b){b.disabled=true;b.textContent='Vérification…';}
  const fin=()=>{if(b){b.disabled=false;b.textContent=t;}};try{await job(fin);}finally{busy=false;fin();}}
/* la réservation remplace l'ancienne vérification */
nameTaken=async()=>false;identRegister=async()=>{};
const id0=identClick;
identClick=function(d){if(+d.idstep===1&&!d.ok){const I=idDraft();idRead();const f=I.step===0?['en',I.ec]:I.step===1?['dn',I.drv]:null;
    if(f&&nameKey(f[1]).length>=(f[0]==='en'?3:2)){occupe('[data-idstep="1"]',async fin=>{const r=await claim([f],true);if(modalKind!=='ident')return;fin();
        if(r.err){dire($m('#idErr'),errTxt(r));return;}if(r.taken.length){await pris([f],I);return;}id0({idstep:'1',ok:1});});return true;}}
  return id0(d);};

/* ================= Le cheval offert : trois poulains, rien qu'à ce joueur ================= */
const ROBN=['Bai','Alezan','Noir','Gris','Bai brun'];
const OK=ORIGINS.filter(o=>!HMG||o.id!=='monte');
function poulain(O,robe){const S=STARTERS.find(x=>x.id===O.from),st={},cap={},B=BLOOD.find(b=>b.id==='std');
  /* des points forts et des points faibles qui se compensent : aucun joueur n'est avantagé */
  const e=STATK.map(()=>Math.random()*10-5),m=e.reduce((a,b)=>a+b,0)/e.length;
  STATK.forEach((q,i)=>{const b=S.st[q]||42,x=e[i]-m;st[q]=Math.round(b*0.86+x);cap[q]=Math.round(Math.min(96,b+(B.cap[0]+B.cap[1])/2+x*1.2+Math.random()*2-1));});
  const apt=Object.assign({},S.apt,O.apt||{});for(const q of APTK)apt[q]=Math.max(30,Math.min(95,apt[q]+Math.round(Math.random()*16-8)));
  return {o:O.id,sex:pick(['M','F','H']),robe,temp:Math.random()<0.5?S.temp:pick(TEMPK),st,cap,apt};}
const p2=n=>String(Math.round(n)).padStart(2,'0');
const empreinte=p=>p.o+p.sex+p.robe+p.temp+STATK.map(q=>p2(p.st[q])+p2(p.cap[q])).join('')+APTK.map(q=>p2(p.apt[q])).join('');
let tri=null;
async function tirage(){const L=newbornL();if(prof.foals&&prof.foals.L===L&&prof.foals.l.length===3)return prof.foals;
  const os=shuffle(OK.slice()).slice(0,3),rb=[];while(rb.length<3){const r=robeRnd(Math.random());if(!rb.includes(r))rb.push(r);}
  const l=os.map((o,i)=>poulain(o,rb[i])),nm=noms(L,24),free=await firstFree('h',nm,3);
  l.forEach((p,i)=>{p.name=free[i]||nm[i];});prof.foals={L,l,i:0};saveCfg();return prof.foals;}
const NST={vit:'Vitesse',end:HMG?'Tenue':'Endurance',acc:'Accélération',res:'Résistance',man:'Maniabilité',equ:'Régularité',pte:'Puissance',rec:'Récupération',men:'Mental'};
const forts=p=>STATK.slice().sort((a,b)=>p.cap[b]-p.cap[a]).slice(0,2);
const dist=p=>p.apt.dC>=p.apt.dL+8?'Courtes distances':p.apt.dL>=p.apt.dC+8?'Longues distances':'Toutes distances';
const SX={M:'Mâle',F:'Femelle',H:'Hongre'};
function giftHTML(){const F=tri,p=F.l[F.i],T=TEMPS[p.temp];
  return `<h2>🎁 Choisis ton poulain</h2><div class="sub">Ces trois poulains n’ont été tirés que pour toi : aucun autre joueur n’aura le même. Celui que tu choisis t’est offert.</div>
  <div class="nmF">${F.l.map((x,i)=>`<button class="${i===F.i?'on':''}" data-nmf="${i}"><img src="${auPhoto(x)}" alt=""><b>${ROBN[x.robe]}</b><small>${SX[x.sex]}</small></button>`).join('')}</div>
  <div class="nmC"><div><span>Caractère</span><b>${T.n}</b><small>${T.d}</small></div><div><span>Points forts</span><b>${forts(p).map(q=>NST[q]).join(', ')}</b><small>${dist(p)}</small></div>
  ${['vit','end','men'].map(q=>`<div class="r"><span>${NST[q]}</span><i><em style="width:${Math.round(p.st[q])}%"></em><u style="left:${Math.round(p.cap[q])}%"></u></i></div>`).join('')}<small class="k">La barre montre son niveau actuel, le trait ce qu’il peut atteindre.</small></div>
  <label class="sub" style="display:block;text-align:left;margin:10px 0 4px">Son nom, en ${newbornL()} comme tous les poulains nommés en ${curYear()}</label>
  <div style="display:flex;gap:6px"><input id="cname" type="text" maxlength="22" value="${esc(p.name)}" style="flex:1;min-width:0;padding:11px;border-radius:12px;border:2px solid #fff;font-size:16px;font-weight:800"><button class="chip" data-cdice="1" aria-label="Autre nom" style="flex:0 0 auto;padding:0 14px">🎲</button></div>
  <div class="iderr" id="nmErr"></div><button class="gbtn" data-nmok="1">C’EST LUI !</button>`;}
const rm0=renderModal;
renderModal=function(){rm0();if(modalKind!=='create')return;const box=$('#mbox');
  if(prof.freeCreate){const x='<button class="mx" data-mclose="1">✕</button>';
    if(!tri){box.innerHTML=x+'<h2>🎁 Choisis ton poulain</h2><div class="sub">Tes poulains arrivent…</div>';tirage().then(f=>{tri=f;if(modalKind==='create'&&prof.freeCreate)renderModal();});return;}
    box.innerHTML=x+giftHTML();}
  else{const b=$m('[data-createok]');if(b&&!$m('#nmErr')){const e=document.createElement('div');e.className='iderr';e.id='nmErr';b.before(e);}}};
function naitre(p,nm){const h=mkHorse({name:nm,sex:p.sex,robe:p.robe,ageM:24,temp:p.temp,st:Object.assign({},p.st),cap:Object.assign({},p.cap),apt:Object.assign({},p.apt),origin:p.o,blood:'std',qualif:false,forme:75,by:newbornY(),ly:curYear(),nk:1});
  prof.stable=prof.stable.filter(x=>!x.ph);prof.freeCreate=false;prof.needCreate=false;delete prof.foals;tri=null;prof.stable.push(h);setActive(prof.stable.length-1);mev('buy');closeModal();
  openModal('reward',{t:'Bienvenue à l’écurie !',i:'✨',e:0,txt:`${esc(nm)} est à toi, et il est unique ! ${HMG?'Tu peux l’engager dès « Un jour aux courses ».':'Prochaine étape : la qualification.'}`});appTab='carriere';renderApp();rebuildPreview();}

/* ================= Nommer un cheval ================= */
/* réserve le nom puis appelle done() ; sinon, explique et propose trois noms libres */
async function nommer(nm,L,inp,box,fin,done,extra,drop){
  if(horseKeys().has(nameKey(nm))){dire(box,`Tu as déjà un cheval nommé « ${nm} »`);return;}
  const r=await claim([['h',nm],...(extra||[])],false,drop);
  if(r.ok){fin();done(r);return;}
  if(r.taken.includes(0)){const l=await firstFree('h',noms(L,14),3);fin();dire(box,`« ${nm} » appartient déjà à un autre joueur.${l.length?' Encore libres\u00a0:':' Choisis un autre nom.'}`,l,v=>{const i=$m(inp)||$(inp);if(i)i.value=v;});return;}
  fin();return r.taken.length?'x':void dire(box,errTxt(r));}
function boite(btn){let e=$m('#nmErr');if(!e){const b=$m(btn);if(!b)return null;e=document.createElement('div');e.className='iderr';e.id='nmErr';b.before(e);}e.textContent='';return e;}
const mc0=careerModalClick;
careerModalClick=function(d){
  const val=s=>(($m(s)||{}).value||'').trim().replace(/\s+/g,' ').slice(0,22);
  if(d.idok){const I=window._idDraft,ec=I.ec=(($m('#idEc')||{}).value||I.ec||'').trim().replace(/\s+/g,' '),drv=I.drv=(($m('#idDrv')||{}).value||I.drv||'').trim().replace(/\s+/g,' ');
    if(nameKey(ec).length<3||nameKey(drv).length<2)return mc0(d);
    occupe('[data-idok]',async fin=>{const n=[['en',ec],['dn',drv]],r=await claim(n);if(modalKind!=='ident')return;fin();
      if(r.taken.length){await pris(r.taken.map(i=>n[i]),I);return;}if(!r.ok){dire($m('#idErr'),errTxt(r));return;}mc0(d);prof.identReg=r.off?0:1;saveCfg();});return true;}
  if(d.nmf!=null&&tri){tri.l[tri.i].name=val('#cname')||tri.l[tri.i].name;tri.i=+d.nmf;saveCfg();renderModal();return true;}
  if(d.cdice){occupe('[data-cdice]',async()=>{const n=await nomLibre(newbornL(),Math.random()<0.25),i=$m('#cname');if(i)i.value=n;crt.name=n;if(tri)tri.l[tri.i].name=n;});return true;}
  if(d.nmok&&tri){const p=tri.l[tri.i],nm=val('#cname'),L=newbornL(),box=boite('[data-nmok]');
    if(firstL(nm)!==L){dire(box,`Son nom doit commencer par ${L}`);return true;}p.name=nm;
    if(prof.stable.filter(x=>!x.ph).length>=MAXSTABLE){dire(box,'Ton écurie est pleine');return true;}
    occupe('[data-nmok]',async fin=>{let k=0;const go=async()=>{const x=await nommer(nm,L,'#cname',box,fin,()=>naitre(p,nm),[['x',empreinte(p)]]);
        /* un poulain identique existe déjà ailleurs : on change un détail et on recommence */
        if(x==='x'&&k++<5){Object.assign(p,poulain(ORIGINS.find(o=>o.id===p.o),p.robe),{sex:p.sex,name:nm});return go();}if(x==='x')dire(box,errTxt({}));};await go();});return true;}
  if(d.createok){const nm=val('#cname')||crt.name,B=BLOOD.find(b=>b.id===crt.b);crt.name=nm;
    if(firstL(nm)!==newbornL()||prof.ecus<B.price||prof.stable.filter(x=>!x.ph).length>=MAXSTABLE)return mc0(d);
    occupe('[data-createok]',fin=>nommer(nm,newbornL(),'#cname',boite('[data-createok]'),fin,()=>{$m('#cname').value=nm;mc0(d);marque(nm);}));return true;}
  if(d.renameok){const H=prof.horse,nm=val('#rname');if(!nm||firstL(nm)!==horseLetter(H))return mc0(d);if(nameKey(nm)===nameKey(H.name)){mc0(d);return true;}
    const old=H.name;occupe('[data-renameok]',fin=>nommer(nm,horseLetter(H),'#rname',boite('[data-renameok]'),fin,()=>{$m('#rname').value=nm;mc0(d);marque(nm);},null,old));return true;}
  if(d.buyok2){const x=marketToday().find(y=>y.id===d.buyok2),nm=val('#hname')||(x&&x.name);if(!x||firstL(nm)!==horseLetter(x)||prof.ecus<x.price||prof.stable.length>=MAXSTABLE)return mc0(d);
    occupe('[data-buyok2]',fin=>nommer(nm,horseLetter(x),'#hname',boite('[data-buyok2]'),fin,()=>{$m('#hname').value=nm;mc0(d);marque(nm);}));return true;}
  return mc0(d);};
function marque(nm){const h=prof.stable.find(x=>x.name===nm);if(h){h.nk=1;saveCfg();}}
openCreate=function(){crt={o:'mixte',b:'std',sex:'M',robe:0,name:nomCheval(newbornL(),true)};openModal('create');};
/* poulain né d'une saillie */
{const s0=saNaitre,u0=saUsePage;
saUsePage=function(){if(!SA.nm)SA.nm=nomCheval(newbornL(),true);return u0();};
saNaitre=function(){const i=$('#saname'),nm=((i&&i.value)||'').trim().replace(/\s+/g,' ').slice(0,22);
  if(!nm||firstL(nm)!==newbornL()||prof.stable.filter(x=>!x.ph).length>=MAXSTABLE)return s0();SA.nm=nm;if(busy)return;busy=true;
  /* la page est redessinée après le clic : on retrouve le bouton et on pose le message ensuite */
  setTimeout(async()=>{const bt=()=>$('[data-sanaitre]'),b=bt();if(b){b.disabled=true;b.textContent='Vérification…';}
    const fin=()=>{const c=bt();if(c){c.disabled=false;c.textContent='FAIRE NAÎTRE LE POULAIN';}};
    let box=document.getElementById('nmSa');if(!box&&b){box=document.createElement('div');box.id='nmSa';box.className='iderr';b.before(box);}
    try{await nommer(nm,newbornL(),'#saname',box,fin,()=>{const c=$('#saname');if(!c)return;c.value=nm;s0();marque(nm);renderApp();});}finally{busy=false;fin();}},0);};}
/* le marché du jour était le même pour tout le monde : chaque joueur a maintenant le sien */
{const m0=marketToday;marketToday=function(){const s0=seeded,o=prof.mk,k=[...owner()].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,7);seeded=x=>s0((x^k)>>>0);
  try{const l=m0();if(prof.mk!==o){const u=new Set();for(const h of l){let n,t=0;do n=nomCheval(yearLetter(h.by));while(u.has(n)&&t++<20);u.add(n);h.name=n;}saveCfg();}return l;}finally{seeded=s0;}};}
/* boutique : le nom du cheval ne se change plus à la volée, mais par « Renommer », qui vérifie le nom */
{const r0=renderApp;renderApp=function(){const r=r0();const n=$('#name');if(n&&!prof.horse.ph){n.readOnly=true;n.value=prof.horse.name;n.onclick=()=>openModal('rename');}return r;};}
/* joueurs qui avaient déjà une écurie : leurs noms sont réservés au lancement, s'ils sont encore libres */
setTimeout(async()=>{if(!prof.ident)return;let ch=false;
  if(!prof.identReg){const r=await claim([['en',prof.ident.ec],['dn',prof.ident.drv]]);if(r.off||r.err==='reseau')return;prof.identReg=1;ch=true;}
  for(const h of prof.stable.slice()){if(h.ph||h.nk)continue;const r=await claim([['h',h.name]]);if(r.off||r.err==='reseau')break;h.nk=1;ch=true;}
  if(ch)saveCfg();},5000);

document.head.insertAdjacentHTML('beforeend',`<style>
.nmL{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px;justify-content:center}
.nmL .nmB{border:2px solid #E0AE4A!important;background:#fff!important;color:#14324B!important;border-radius:999px;padding:9px 13px;font:800 14px system-ui;cursor:pointer}
.nmF{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}
.nmF button{padding:0 0 7px;border-radius:14px;border:3px solid rgba(128,140,160,.35)!important;background:rgba(128,140,160,.12)!important;overflow:hidden;color:inherit!important;cursor:pointer}
.nmF button.on{border-color:#E0AE4A!important;background:rgba(224,174,74,.2)!important}
.nmF img{display:block;width:100%;height:84px;object-fit:cover;margin-bottom:5px}.nmF b,.nmF small{display:block;font-size:13px;line-height:1.25}
.nmC{display:grid;grid-template-columns:1fr 1fr;gap:9px 12px;text-align:left;border-radius:14px;padding:11px;background:rgba(128,140,160,.14)}
.nmC span{display:block;font-size:12px;opacity:.75}.nmC b{display:block;font-size:15px}.nmC small{font-size:12px;opacity:.8}.nmC .k{grid-column:1/-1}
.nmC .r{grid-column:1/-1;display:grid;grid-template-columns:92px 1fr;align-items:center}.nmC i{position:relative;height:9px;border-radius:9px;background:rgba(128,140,160,.35)}
.nmC em{position:absolute;left:0;top:0;bottom:0;border-radius:9px;background:#5DB98A}.nmC u{position:absolute;top:-3px;bottom:-3px;width:3px;border-radius:3px;background:#E0AE4A}
</style>`);
}
