/* Courses de légende (version de test, trot) : revivre une grande course, une année précise, avec ses vrais partants.
   dev/index.html insère ce fichier en dernier. Écran : appTab 'legendes'. Données : dev/legende_data.js et assets/*_history.js.
   Seul : on choisit son cheval et on affronte tous les vrais partants.
   Entre amis : 8 joueurs au plus, chacun prend un vrai cheval ; l'hôte choisit de compléter ou non avec les autres vrais partants. */
if(!HMG){
window.LGD_OK=1;
const LGR=[ // ordre d'affichage : grands prix, préparatoires, vitesse et régions
 ['pda','Prix d’Amérique','paris',0,window.PDA_ALL||RGP.pda.data,'gr'],['pdc','Prix de Cornulier','paris',1,RGP.pdc.data,'gr'],['pdf','Prix de France','paris',0,RGP.pdf.data,'gr'],['pdp','Prix de Paris','paris',0,RGP.pdp.data,'gr'],
 ['idf','Prix de l’Île-de-France','paris',1,[],'gr'],
 ['bre','Prix de Bretagne','paris',0,window.BRE,'pr'],['bbn','Prix du Bourbonnais','paris',0,window.BBN,'pr'],['bou','Prix de Bourgogne','paris',0,window.BOU,'pr'],['tdb','Prix Ténor de Baune','paris',0,window.TDB,'pr'],['bel','Prix de Belgique','paris',0,[],'pr'],
 ['gcv','Grand Critérium de Vitesse','cagnes',0,[],'vi'],['atl','Prix de l’Atlantique','enghien',0,[],'vi'],['bml','Grand Prix de Beaumont','beaumont',0,[],'vi']];
const LGG={gr:'Les grands championnats',pr:'Les préparatoires au Prix d’Amérique',vi:'Vitesse et régions'};
const LGY1=new Date().getFullYear(),LGY0=LGY1-19; // les 20 dernières années
for(const [k,n,v,mo,base] of LGR){const more=(window.LGE||{})[k]||[],by={};for(const e of (base||[]).concat(more))by[e.y]=e;
  const data=Object.values(by).filter(e=>e.y>=LGY0).sort((a,b)=>b.y-a.y);
  RGP[k]=Object.assign({ic:mo?'🏇':'🏆',desc:''},RGP[k]||{},{n,venue:v,disc:mo?'monte':'attele',data,fee:0,purse:1000});}
const lgHas=(k,y)=>Object.prototype.hasOwnProperty.call(RGP,k)&&RGP[k].data.find(e=>e.y===+y);
const lgX=(k,y)=>(window.LGX||{})[k+y]||{};
const lgDrv=(k,E,x)=>x[3]||(lgX(k,E.y).drv||{})[x[0]]||'';
const lgKey=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
/* casaques officielles : LGS[id] = [couleurs du corps, manches, toque, dessin du corps]. Le motif 'lt:id' est peint sur le driver en 3D. */
const LGS=window.LGS||{},lgHx=h=>h?'#'+h:undefined;
const lgSilk=x=>{const id=x&&x[4],S=id&&Object.prototype.hasOwnProperty.call(LGS,id)&&LGS[id];if(!S)return null;const c=S[0].match(/.{6}/g).map(lgHx);return {c:[c[0],c[1]||c[0],c[2],lgHx(S[1]),lgHx(S[2])],d:S[3]?'lt:'+id:'unie'};};
{const t0=casaqueTex,W=27,H=38,XM=16;casaqueTex=function(design,c1,c2,c3){const id=/^lt:(\d{7})$/.exec(design||'');if(!id)return t0(design,c1,c2,c3);const key='L'+design+c1+c2+(c3||'');if(CAS_TEX[key])return CAS_TEX[key];
  const S=LGS[id[1]];if(!S||!S[3])return t0('unie',c1,c2,c3);const b=atob(S[3]),g=[];for(const ch of b){let v=ch.charCodeAt(0),o=[];for(let k=0;k<5;k++){o.unshift(v%3);v=Math.floor(v/3);}g.push(...o);}
  return CAS_TEX[key]=canvasTex(256,256,x=>{const im=x.createImageData(256,256),C=[c1,c2,c3||c2].map(h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255];});
    for(let y=0;y<256;y++){const v=(y%128)/128,gx=Math.min(W-1,Math.round(v<.5?v*2*XM:XM+(v-.5)*2*(W-1-XM)));for(let u=0;u<256;u++){const c=C[g[Math.min(H-1,Math.floor(u/256*H))*W+gx]||0],i=(y*256+u)*4;im.data[i]=c[0];im.data[i+1]=c[1];im.data[i+2]=c[2];im.data[i+3]=255;}}
    x.putImageData(im,0,0);},null);};}
const lgWin=E=>E.r.find(x=>x[2]===1);
const lgPl=p=>p==='DAI'?'Disqualifié':p==null?'Non placé':p===1?'Vainqueur':p+'e';
const lgWon=(k,y)=>(prof.pdaW||{})[k==='pda'?String(y):k+y];
const lgSt=E=>E.start==='volte'?'départ volté':'autostart';
const LG={k:null,y:null,am:false,bots:true};
const LGM=['janv.','févr.','mars','avril','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const lgDate=E=>{const [y,m,d]=E.date.split('-').map(Number);return `${d===1?'1er':d} ${LGM[m-1]}${y!==E.y?' '+y:''}`;};
const lgH=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};

/* ---------- le plateau : vrai hippodrome, vrais drivers et casaques quand une source les donne ---------- */
function lgFix(F){const k=GPK,R=RGP[k],E=pdaByY(F.pdaY);if(!R||!E)return F;F.V=venueById(R.venue||'paris');F.lgK=k;
  for(const e of F.entries){const x=E.r.find(r=>r[0]===e.num);if(!x)continue;const d=lgDrv(k,E,x),s=lgSilk(x);e.lgD=d;e.lgS=!!s;
    if(!e.player)e.driver=d;e.robe=robeRnd(seeded(lgH(x[1]))());if(s){e.cas=s.c.slice();e.design=s.d||'unie';}}
  return F;}
{const g0=genField;genField=function(){const F=g0();return F&&F.mode==='pda'?lgFix(F):F;};}
{const f0=ficheProg;ficheProg=function(e,i,F){let h=f0(e,i,F);if(F.mode!=='pda')return h;
  const real=e.real==='DAI'||e.real==null||typeof e.real==='number'?lgPl(e.real)+' en '+F.pdaY:'';
  return h.replace(/<div class="fpd">[\s\S]*?<\/div>/,`<div class="fpd">${e.player?'🎮 '+esc(e.driver)+(e.lgD?`, à la place de ${esc(e.lgD)}`:''):e.lgD?esc(e.lgD):`${F.disc==='monte'?'Jockey':'Driver'} non trouvé`} · <span class="mus">${real}</span></div>`);};}
{const o0=openPartants;openPartants=function(){o0();const F=FIELD;if(!F||F.mode!=='pda'||$('#partants').classList.contains('hidden'))return;const me=F.entries[F.pnum-1];
  $('#pSub').textContent=`${F.V.id==='paris'?'Vincennes':F.V.n} · ${mgN(F.D)} m · ${F.disc==='monte'?'trot monté':'trot attelé'} · ${F.start==='volte'?'départ volté':'autostart'} · ${F.entries.length} vrais partants · ton cheval : n° ${me.num}, ${me.name}`;};}
{const s0=showResults;showResults=function(){s0();const F=G&&G.field;if(!F||F.mode!=='pda'||!G.gainHtml)return;const E=lgHas(F.lgK,F.pdaY),w=E&&lgWin(E),t=lgX(F.lgK,F.pdaY).t||(E&&E.t);
  G.gainHtml=G.gainHtml.replace(/Engagement −0 · /,'').replace('avait terminé classé (place à vérifier)','n’était pas dans les premiers').replace('avait terminé vainqueur','avait gagné').replace('avait terminé disqualifié','avait été disqualifié').replace(/ → \+?\d+ pièces/,' pièces')+(w?`<span>Le vrai vainqueur ${F.pdaY} : ${esc(w[1])}${lgDrv(F.lgK,E,w)?', '+esc(lgDrv(F.lgK,E,w)):''}${t?` en ${esc(t)}`:''}</span>`:'');$('#rGain').innerHTML=G.gainHtml;};}

/* ---------- écrans ---------- */
V5T.push('legendes');
const lgNum=n=>{const c=NUMC[n]||NUMC[3];return `<span class="lg-n" style="background:${c[0]};color:${c[1]}">${n}</span>`;};
const lgPhoto=k=>RGP[k].disc==='monte'&&window.AFF?AFF('monte'):venuePhoto(RGP[k].venue);
function lgHome(){const card=([k,n,v])=>{const D=RGP[k].data,W=D.filter(e=>lgWon(k,e.y)).length,V=venueById(v);
    return `<button class="lg-c" data-lgk="${k}"><i style="background-image:url(${lgPhoto(k)})"></i><span><b>${esc(n)}</b><small>${v==='paris'?'Vincennes':esc(V.n)} · ${RGP[k].disc==='monte'?'monté':'attelé'} · ${mgN(D[0].D)} m</small><em>${D.length>1?`${D.length} années, de ${D[D.length-1].y} à ${D[0].y}`:`Année ${D[0].y}`}${W?` · ${W} gagnée${W>1?'s':''}`:''}</em></span>${mgi('chev',18)}</button>`;};
  return `${mgHead('accueil','Courses de légende','Les vrais chevaux, année par année')}<main class="mgm">
   ${Object.keys(LGG).map(g=>{const L=LGR.filter(r=>r[5]===g&&RGP[r[0]].data.length);return L.length?mgSec(LGG[g],'',`<div class="lg-l">${L.map(card).join('')}</div>`):'';}).join('')}
   ${mgSec('Rejoindre des amis','',`<div class="mgpb hm-join"><input id="mpCode" inputmode="numeric" maxlength="4" placeholder="Code à 4 chiffres" aria-label="Code de la partie"><button class="mgbtn go" data-mpjoin="1">Rejoindre</button></div>`)}</main>`;}
function lgYears(k){const R=RGP[k],have=new Set(R.data.map(e=>e.y)),miss=[];for(let y=LGY1;y>=LGY0;y--)if(!have.has(y))miss.push(y);
  return `${mgHead('legendes',esc(R.n),'Choisis ton année')}<main class="mgm"><div class="lg-y">${R.data.map(E=>{const w=lgWin(E),d=w&&lgDrv(k,E,w),o=lgWon(k,E.y);
    return `<button data-lgy="${E.y}"${o?' class="won"':''}><b>${E.y}</b><i>${lgDate(E)}</i><span>${w?esc(w[1]):'Vainqueur non trouvé'}</span><small>${d?esc(d)+' · ':''}${E.t?esc(E.t)+' · ':''}${E.r.length} partants</small>${o?`<em>Gagnée avec ${esc(o)}</em>`:''}</button>`;}).join('')}</div>
   ${miss.length?`<p class="mgnote">Années pas encore disponibles : ${miss.join(', ')}.</p>`:''}</main>`;}
function lgRunners(k,E){const R=RGP[k],nd=E.r.filter(x=>!lgDrv(k,E,x)).length,ns=E.r.filter(x=>!lgSilk(x)).length,who=R.disc==='monte'?'jockeys':'drivers',full=v=>v===E.r.length?'':` pour ${v} chevaux sur ${E.r.length}`;
  const row=x=>{const s=lgSilk(x),d=lgDrv(k,E,x),t=`${lgNum(x[0])}${s?`<img src="${casaquePreview(s.d||'unie',s.c[0],s.c[1],s.c[2],s.c[3])}" alt="">`:''}<span><b>${esc(x[1])}</b><small>${d?esc(d):''}</small></span><em>${lgPl(x[2])}</em>`;
    return LG.am?`<div class="lg-r">${t}</div>`:`<button class="lg-r" data-lgp="${x[0]}">${t}</button>`;};
  return `${mgHead('legendes',`${esc(R.n)} ${E.y}`,`${R.venue==='paris'?'Vincennes':esc(venueById(R.venue).n)} · ${mgN(E.D)} m · ${lgSt(E)}`)}<main class="mgm">
   <div class="lg-m" role="tablist"><button role="tab" aria-selected="${!LG.am}" data-lgm="0">Seul</button><button role="tab" aria-selected="${LG.am}" data-lgm="1">Entre amis</button></div>
   ${LG.am?mgSec('Ta partie','8 joueurs maximum',`<div class="mgpb"><label class="lg-b"><input type="checkbox" id="lgBots"${LG.bots?' checked':''}><span><b>Compléter avec les autres vrais partants</b><small>${E.r.length} chevaux au départ, comme en ${E.y}. Sans cette option, seuls les joueurs courent.</small></span></label><button class="mgbtn go" data-lgnew="1">Créer la partie</button><small class="mgmut">Tes amis entrent le code ou scannent le QR code, puis chacun choisit son cheval.</small></div>`):''}
   ${mgSec(LG.am?'Les chevaux à choisir':'Choisis ton cheval',`${E.r.length} partants`,`<div>${E.r.map(row).join('')}</div>`)}
   ${E.note?`<p class="mgnote">${esc(E.note)}</p>`:''}<p class="mgnote">${nd?`Noms des ${who} non trouvés${full(nd)}. `:''}${ns?`Vraies casaques non trouvées${full(ns)} : couleurs du jeu à la place. `:''}Source : ${[...new Set((E.src||[]).concat(lgX(k,E.y).src||[]).map(u=>u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0]))].map(esc).join(', ')}.</p></main>`;}
function lgPage(){const E=LG.k&&LG.y&&lgHas(LG.k,LG.y);return `<div class="mg hm-mp lg">${E?lgRunners(LG.k,E):LG.k&&RGP[LG.k]?lgYears(LG.k):lgHome()}</div>`;}
{const h0=v5HTML;v5HTML=function(tab){return tab==='legendes'?lgPage():h0.apply(this,arguments);};}
{const t0=homeTiles;homeTiles=function(){const h=t0.apply(this,arguments);if(h.includes('data-t="legendes"'))return h;
  return h.replace('<div class="hm-g">',`<button class="hm-mpt-big lg-t" data-t="legendes" style="animation-delay:.14s"><span class="hm-mpb-ic">${hmI('cup',30)}</span><span class="hm-mpb-tx"><b>Courses de légende</b><small>Les grands prix avec les vrais partants</small></span><span class="hm-mpb-go">REVIVRE</span></button><div class="hm-g">`);};}
{const r0=renderApp;renderApp=function(){if(appTab==='pda'){appTab='legendes';if(LG.k!==GPK){LG.k=GPK;LG.y=null;}if(cfg.pdaY)LG.y=cfg.pdaY;LG.am=false;}
  const r=r0.apply(this,arguments);if(appTab==='legendes'){$('#app').classList.add('nv');document.body.classList.add('tm-home');}return r;};}
const lgTop=()=>{renderApp();try{window.scrollTo(0,0);$('#app').scrollTop=0;}catch(e){}};
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
  if(appTab==='legendes'&&(b=q('#app .lg .mgbk'))){if(!LG.k)return;e.stopPropagation();if(LG.y)LG.y=null;else LG.k=null;lgTop();return;}
  if(q('[data-t="legendes"]')){LG.k=null;LG.y=null;return;}
  if(!(b=q('[data-lgk],[data-lgy],[data-lgp],[data-lgm],[data-lgnew],[data-lgh]')))return;const d=b.dataset;e.stopPropagation();
  if(d.lgk){LG.k=d.lgk;LG.y=null;lgTop();}
  else if(d.lgy){LG.y=+d.lgy;lgTop();}
  else if(d.lgm){LG.am=d.lgm==='1';renderApp();}
  else if(d.lgp){cfg.gpK=LG.k;gpSet(LG.k);cfg.mode='pda';cfg.pdaY=LG.y;cfg.pdaNum=+d.lgp;cfg.cRace=null;saveCfg();openPartants();}
  else if(d.lgnew)lgNew();
  else if(d.lgh){NET.lh=+d.lgh;netHi();netLobbyRender();}},true);
document.addEventListener('change',e=>{if(e.target.id==='lgBots')LG.bots=e.target.checked;});

{const q0=quitRace;quitRace=function(){const F=G&&G.field,l=F&&(F.mode==='pda'||F.lg);q0();if(l){appTab='legendes';renderApp();}};}

/* ---------- entre amis ---------- */
function lgNew(){const k=LG.k,E=lgHas(k,LG.y);if(!E)return;mpPriv(String(1000+Math.floor(Math.random()*9000)),true);
  NET.lg={k,y:E.y,b:LG.bots?1:0};NET.lh=null;NET.priv.n=RGP[k].n+' '+E.y;NET.V=RGP[k].venue;NET.D=E.D;NET.S=E.start==='volte'?'volte':'auto';netHi();netLobbyRender();}
/* course choisie par l'hôte, vue par tous ; un message mal formé est ignoré */
function lgRoom(){if(!NET.priv)return null;const r=NET.priv.host?NET.lg:(netPeers().find(p=>p.g&&p.lg)||{}).lg;return r&&typeof r==='object'&&lgHas(r.k,r.y)?{k:r.k,y:+r.y,b:!!r.b}:null;}
{const m0=netMe;netMe=function(){const m=m0();if(NET.priv){if(NET.lg&&NET.priv.host)m.lg=NET.lg;if(NET.lh)m.lh=NET.lh;}return m;};}
{const c0=netClose;netClose=function(){c0();NET.lg=null;NET.lh=null;lgSig='';};}
/* chaque cheval appartient au premier joueur arrivé qui l'a demandé */
function lgTaken(E,ids){const o={},P=netPeers().filter(p=>!ids||ids.includes(p.id)).sort((a,b)=>a.ts-b.ts||(a.id<b.id?-1:1));for(const p of P)if(p.lh&&!o[p.lh]&&E.r.some(x=>x[0]===p.lh))o[p.lh]=p;return o;}
let lgSig='';
{const l0=netLobbyRender;netLobbyRender=function(){l0();const L=$('#netList');if(!L||$('#netL').classList.contains('hidden'))return;let box=$('#lgPick');const R=lgRoom();
  if(!R){if(box)box.remove();lgSig='';return;}
  if(!box){box=document.createElement('div');box.id='lgPick';box.className='nbox';L.after(box);lgSig='';}
  const E=lgHas(R.k,R.y),T=lgTaken(E),mine=T[NET.lh]&&T[NET.lh].id===NET.id?NET.lh:null,sig=JSON.stringify([R,mine,Object.entries(T).map(([n,p])=>[n,p.id,p.n])]);
  $('#netK').textContent='Courses de légende · entre amis';$("#netI").textContent=netHost()===NET.id?"Tu es l’hôte : lance quand tout le monde a choisi":"L’hôte donnera le départ";$('#netH').textContent=RGP[R.k].n+' '+R.y;
  $('#netF').textContent=`Jusqu’à 8 joueurs. ${R.b?`Les autres vrais partants complètent le peloton : ${E.r.length} chevaux au départ.`:'Seuls les joueurs courent.'} Tous les joueurs reçoivent un cheval de même valeur : seule la conduite fait la différence. Sans choix, le jeu te donne un cheval libre.`;
  if(sig===lgSig)return;lgSig=sig;
  box.innerHTML=`<b class="lg-q">${mine?'Ton cheval : '+esc(E.r.find(x=>x[0]===mine)[1]):'Choisis ton cheval'}</b><div class="lg-g">${E.r.map(x=>{const p=T[x[0]],me=p&&p.id===NET.id;return `<button data-lgh="${x[0]}" class="${me?'on':''}"${p&&!me?' disabled':''}>${lgNum(x[0])}<span><b>${esc(x[1])}</b><small>${p?(me?'Toi':'Pris par '+esc(p.n)):lgPl(x[2])}</small></span></button>`;}).join('')}</div>`;};}
{const b0=netBuildField;netBuildField=function(hum){const R=lgRoom();if(!R||!NET.priv.host)return b0(hum);
  const keep={};for(const q of ['mode','gpK','pdaY','pdaNum','cRace'])keep[q]=cfg[q];let F;
  try{Object.assign(cfg,{mode:'pda',gpK:R.k,pdaY:R.y,pdaNum:null,cRace:null});F=genField();}finally{Object.assign(cfg,keep);gpSet(cfg.gpK||'pda');}
  const E=lgHas(R.k,R.y),P=netPeers(),T=lgTaken(E,hum),own={};for(const n in T)own[T[n].id]=+n;
  const free=F.entries.filter(e=>!T[e.num]).sort((a,b)=>a.fav-b.fav);for(const u of hum)if(!own[u]&&free.length)own[u]=free.shift().num;
  const top=F.entries.slice().sort((a,b)=>a.fav-b.fav).slice(0,3),val={};for(const q in top[0].st)val[q]=top.reduce((s,e)=>s+e.st[q],0)/top.length; // même valeur pour tous les joueurs : celle des meilleurs de la course
  const L=F.entries.map(e=>{const u=hum.find(h=>own[h]===e.num)||null,p=u&&P.find(x=>x.id===u),o={name:e.name,driver:e.lgD||'',rating:e.rating,st:e.st,temp:'calme',strat:e.strat,eq:e.eq,robe:e.robe,cas:e.cas,design:e.design,sk:(e.sk&&e.sk.id)||'noir',fer:0,style:e.style,hasPlugs:true,fav:e.fav,uid:u,rn:e.num,rs:e.lgS?1:0};
    if(u){o.st=Object.assign({},val);o.strat='peloton';o.eq=.65;o.driver=p?p.n:'Joueur';if(!e.lgS){o.cas=[p?p.c1:'#d62b2b',p?p.c2:'#ffffff'];o.design=p?p.de:'unie';}}
    return o;}).filter(o=>R.b||o.uid);
  if(L[0])L[0].lg={k:R.k,y:R.y};return L;};}
{const h0=netHostStart;netHostStart=function(force){const R=lgRoom();if(R&&!R.b&&netPeers().filter(p=>!p.busy).length<2){toastApp('Attends au moins un ami, ou crée la partie avec les autres partants');return;}return h0.apply(this,arguments);};}
let lgPl0=null;
{const s0=netStartRace;netStartRace=function(pl,host){lgPl0=pl&&pl.e&&pl.e[0]&&pl.e[0].lg&&lgHas(pl.e[0].lg.k,pl.e[0].lg.y)?pl:null;return s0(pl,host);};}
{const n0=newRace;newRace=function(F){const pl=lgPl0;if(F&&F.mode==='net'&&pl&&pl.rid===F.rid){const g=pl.e[0].lg;F.lg=g;F.disc=RGP[g.k].disc;F.rowN=9;
    const me=F.entries.findIndex(e=>e.player);if(me>=0&&pl.e[me].rs){F.entries[me].cas=pl.e[me].cas;F.entries[me].design=pl.e[me].design;}}return n0(F);};}

{const s=document.createElement('style');s.textContent=`
.lg-t{border-color:#E0AE4A!important;background:radial-gradient(120% 140% at 0% 0%,#C08A2C 0%,#8A5A17 45%,#4A2F0B 100%)!important;box-shadow:0 5px 0 #2E1D06!important}
.lg-t .hm-mpb-tx b{font-size:21px!important;line-height:1.1}.lg-t .hm-mpb-go{font-size:15px!important;padding-left:12px!important;padding-right:12px!important}#app .lg #mpCode{height:46px;min-height:46px;box-sizing:border-box;width:100%;letter-spacing:.06em;font-size:17px}
.lg-l{display:flex;flex-direction:column}.lg-c{display:flex;align-items:center;gap:12px;width:100%;min-height:78px;padding:9px 12px;border:0;border-top:1px solid #DDE3EA;background:#fff;color:#14263A;text-align:left}.lg-c:first-child{border-top:0}
.lg-c>i{flex:none;width:84px;height:60px;border-radius:9px;background:#C9D2DC center/cover}.lg-c>span{flex:1;min-width:0}.lg-c b{display:block;font-size:16px;font-weight:800}.lg-c small{display:block;font-size:12.5px;color:#4A5B6D;margin-top:2px}.lg-c em{display:block;font-style:normal;font-size:12.5px;font-weight:700;color:#8A5A17;margin-top:3px}
.lg-y{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}.lg-y button{text-align:left;background:#fff;color:#14263A;border:1px solid #DDE3EA;border-radius:12px;padding:10px 12px;min-height:88px}.lg-y .won{border:2px solid #C08A2C}
.lg-y b{display:block;font-size:22px;font-weight:900;line-height:1.1}.lg-y i{display:block;font-style:normal;font-size:12.5px;color:#4A5B6D}.lg-y span{display:block;font-size:14px;font-weight:700;margin-top:3px}.lg-y small{display:block;font-size:12px;color:#4A5B6D;margin-top:2px}.lg-y em{display:block;font-style:normal;font-size:12px;font-weight:700;color:#8A5A17;margin-top:3px}
.lg-m{display:flex;gap:4px;padding:4px;border-radius:12px;background:#DDE3EA}.lg-m button{flex:1;min-height:44px;border:0;border-radius:9px;background:transparent;color:#14263A;font-weight:800;font-size:15px}.lg-m [aria-selected=true]{background:#14263A;color:#fff}
.lg-r{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:6px 12px;border:0;border-top:1px solid #DDE3EA;background:#fff;color:#14263A;text-align:left}.lg-r:first-child{border-top:0}.lg-r>img{flex:none;width:30px;height:34px;object-fit:contain}.lg-r>span:not(.lg-n){flex:1;min-width:0}.lg-r b{display:block;font-size:15px;font-weight:800}.lg-r small{display:block;font-size:12.5px;color:#4A5B6D}.lg-r em{font-style:normal;font-size:12.5px;font-weight:700;color:#4A5B6D;white-space:nowrap}
.lg-n{flex:none;width:28px;height:28px;border-radius:7px;display:grid;place-items:center;font-weight:900;font-size:14px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.lg-b{display:flex;align-items:flex-start;gap:12px;min-height:44px}.lg-b input{flex:none;width:24px;height:24px;margin:2px 0 0;accent-color:#12A08F}.lg-b b{display:block;font-size:15px}.lg-b small{display:block;font-size:12.5px;color:#4A5B6D;margin-top:2px}
#netL .lg-q{display:block;font:900 16px system-ui;color:#ffd257;margin:0 2px 9px}#netL .lg-g{max-height:min(38vh,330px);overflow-y:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:1fr 1fr;gap:7px}#netL .lg-g button{display:flex;align-items:center;gap:8px;min-height:52px;padding:6px 8px;border-radius:12px;border:1.5px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;text-align:left}#netL .lg-g .on{border-color:#ffd257;background:rgba(255,210,87,.2)}#netL .lg-g button:disabled{opacity:.5}
#netL .lg-g span:not(.lg-n){min-width:0}#netL .lg-g b{display:block;font:800 13.5px/1.2 system-ui}#netL .lg-g small{display:block;font:600 11.5px system-ui;opacity:.85;margin-top:2px}`;document.head.appendChild(s);}
window.__lg={LG,LGR,lgRoom};
}
