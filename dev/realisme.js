/* Courses plus proches de la réalité (version de test, trot et galop). Chargé en dernier par dev/index.html.
   1. Consigne de l'entraîneur : une phrase avant la course ; suivie, elle vaut un cran de confiance de plus.
   2. Caractère : un seul mot par cheval, qui se sent en course (remplace l'ancien tempérament).
   3. Météo et terrain : tirés du jour et de l'hippodrome, les mêmes pour tous.
   4. Ferrure au trot : ferré ou déferré des 4, choisi avant la course pour ses propres chevaux.
   5. Arrivée : ralenti, photo-finish si c'est serré, retour du vainqueur devant le public.
   Sans effet sur le Challenge, la course de la semaine, le jeu en ligne et les courses de légende (temps et chances déjà réglés).
   Tous les réglages sont dans RL. */
{
const RL={froid:[500,.04],fin:[450,.014],tir:[700,.006],souple:[.988,.05],lourd:[.972,.1],mouille:.992,df:.992,dfE:.06,dfFat:10,dfJ:14,photo:.12,nez:HMG?.15:.45};
const jr=()=>dayNum(today()),place=n=>n===1?'1er':n+'e';
/* courses du jour (contrat ou cheval de l'écurie) */
const vraie=F=>!!F&&['driver','carriere'].includes(F.mode)&&!F.sem&&!F.semNet&&!F.dc&&!F.tuto&&F.pathI==null;

/* ================= 2. Caractères ================= */
/* les clés ne changent pas : les chevaux déjà sauvegardés gardent le leur */
{const C={calme:{n:'Sage',d:'Facile, il accepte tout'},
  genereux:{n:'Lutteur',d:'Il se bat quand un cheval vient à sa hauteur',fight:1.6},
  nerveux:{n:'Tireur',d:HMG?'Il part fort et se fatigue si tu le retiens trop':'Il veut aller vite : retiens-le doucement, il se désunit facilement'},
  paresseux:{n:'Froid au départ',d:'Il met 500 m à se lancer, puis il avance bien',react:.8,keen:-.06,lazy:.1},
  tetu:{n:'Finisseur',d:'Garde-lui des forces : il accélère fort dans les 450 derniers mètres',react:1,keen:0,nerv:1,lazy:.04,fight:1}};
 if(HMG)Object.assign(C.nerveux,{keen:.14}); /* au galop, tirer lui coûtait trop de forces */
 for(const k in C){Object.assign(TEMPS[k],C[k]);TEMPS_N[k]=C[k].n;}}
const car=t=>TEMPS[t]||TEMPS.calme;
function carK(h){const d=h.d,rem=G.D-d;switch(h.temp){
  case 'paresseux':return d<RL.froid[0]?1-RL.froid[1]*(1-Math.max(0,d)/RL.froid[0]):1.006;
  case 'tetu':return rem<RL.fin[0]&&h.E>25?1+RL.fin[1]:.996;
  case 'nerveux':return d<RL.tir[0]?1+RL.tir[1]:1;}return 1;}
const fond=h=>(h.end==null?.6:h.end)*.6+(h.res==null?.6:h.res)*.4;
function terK(h){const t=G.rlT;if(!t||!t.k)return 1;if(!t.g)return RL.mouille;const [a,b]=RL[t.k];return a+Math.max(-.012,Math.min(.012,b*(fond(h)-G.rlM)));}
{const s0=step;step=function(h,dt){if(!G||!G.rl||h.dq||h.finished)return s0(h,dt);const m=h.vMul,E=h.E;h.vMul=(m||1)*carK(h)*terK(h)*(h.rlD?RL.df:1);
  try{return s0(h,dt);}finally{h.vMul=m;if(h.rlD&&h.E<E)h.E=Math.max(0,h.E-(E-h.E)*RL.dfE);}};}

/* ================= 3. Météo et terrain ================= */
const WXC={};
function wxJour(V,dn){const k=V.id+dn;return WXC[k]||(WXC[k]=seasonInfo(V,new Date(dn*864e5+43200000)).wx);}
function terrain(V,dn){const p=n=>wxJour(V,dn-n)==='pluie',r=p(0),g=HMG&&V.surf!=='psf';
  if(!HMG)return {r,k:r?'mouille':'',n:r?'Piste mouillée':'Piste sèche',d:r?'Les temps seront un peu plus lents':''};
  if(!g)return {r,k:'',n:'Terrain standard (PSF)',d:''};
  const k=r&&(p(1)||p(2))?'lourd':r||p(1)?'souple':'';
  return {r,g,k,n:k==='lourd'?'Terrain lourd':k?'Terrain souple':'Bon terrain',d:k?(k==='lourd'?'Course plus lente, les chevaux endurants sont avantagés':'Léger avantage aux chevaux endurants'):''};}
const terTxt=t=>(t.r?'Pluie · ':'')+t.n;
/* la pluie ne se voit que dans les courses où elle compte */
let RAIN=false;
function pluie(on){if(!on&&!RAIN)return;RAIN=on;if(!VENUE)return;
  try{applyLighting(VENUE);wxSet(on?'pluie':null);scene.traverse(o=>{if(o.isSprite&&o.scale.x>150)o.visible=!on;}); /* pas de nuages blancs sous la pluie */
   if(on&&!VENUE.night){const u=skyMat.uniforms;u.top.value.set(0x66727e);u.mid.value.set(0x939ca4);u.bot.value.set(0xb6bcc1);scene.fog.color.set(0xa4acb2);scene.fog.near=110;scene.fog.far=700;sun.intensity=.45;sun.color.set(0xdfe4e8);hemi.intensity=.95;hemi.color.set(0xe4eaef);}
  }catch(e){console.warn('pluie',e);}}

/* ================= 1. Consigne de l'entraîneur ================= */
const CS={cache:{t:'Cache-le derrière un autre cheval et viens finir.',s:'cache-le derrière un cheval'},
 devant:{t:'Reste dans les trois premiers.',s:'reste dans les trois premiers'},
 attends:{t:HMG?'Ne le lance pas avant les 500 derniers mètres.':'Pas de cravache ni de bouchons avant les 500 derniers mètres.',s:'attends les 500 derniers mètres'},
 doux:{t:'Pas de cravache, il n’aime pas ça.',s:'pas de cravache'},
 sage:{t:'Garde-le au trot : aucune faute.',s:'aucune faute'}};
/* toujours la même pour une course donnée, et jamais contraire au placement conseillé */
function consigne(rid,e){let q=7;for(const c of 'cs'+rid)q=(q*31+c.charCodeAt(0))>>>0;const P=jPlace(e.name,jQual(e.st)).p,t=e.temp,L=[P==='devant'?'devant':'cache',P==='devant'?'devant':'cache','attends','doux'];
  if(t==='tetu')L.push('attends','attends');if(t==='nerveux'&&!HMG)L.push('sage','sage','sage');return L[Math.floor(seeded(q)()*L.length)];}
const csTient=c=>c.k==='cache'||c.k==='devant'?c.n>0&&c.ok/c.n>=.5:c.k==='sage'?!G.player.faults&&!G.player.dq:c.k==='doux'?!G.player.whips:!c.bad;
/* couvert : un cheval devant à moins de 12 m, dans sa ligne ou presque */
const couvert=p=>!p.galop&&G.horses.some(o=>o!==p&&!o.dq&&o.d>p.d+1&&o.d-p.d<12&&Math.abs(o.laneY-p.laneY)<(HMG?1.7:1.05));
function csTick(dt){const c=G.rlC,p=G.player,rem=G.D-p.d;if(!c||p.dq||p.finished)return;
  if(!c.a&&G.t>3.5){c.a=1;toast('Consigne : '+CS[c.k].s,'gold',2600);}
  if(c.k==='attends'&&rem>500){if(!HMG&&(p.whips||p.plugsR||p.plugs))c.bad=1;else if(HMG){if(p.whips)c.bad=1;if(GAL.spr&&p.d>200&&(c.sp=(c.sp||0)+dt)>1.5)c.bad=1;}}
  if((c.k==='cache'||c.k==='devant')&&p.d>Math.min(400,G.D*.25)&&rem>500){c.n+=dt;const r=1+G.horses.filter(o=>o!==p&&!o.dq&&o.d>p.d).length;if(c.k==='cache'?couvert(p):r<=3)c.ok+=dt;
    if(!c.b&&c.n>12&&!csTient(c)){c.b=1;toast('Consigne : '+CS[c.k].s,'red',2200);}}
  if(!c.e&&rem<=500){c.e=1;if(c.k==='attends')toast(c.bad?'500 m : il a déjà donné':'500 m : c’est le moment, lance-le !','gold',2000);else if(c.k==='cache'||c.k==='devant')toast(csTient(c)?'Consigne tenue : à toi de finir !':'500 m : lance-le !','gold',2000);}}
/* un mot sur le caractère, au moment où il se sent */
function carTick(){const p=G.player,t=p.temp,rem=G.D-p.d;if(p.dq||p.finished)return;
  if(t==='paresseux'&&!G.rlA&&p.d>120&&G.t>8){G.rlA=1;toast('Il est froid au départ : laisse-lui le temps','',1900);}
  if(t==='tetu'&&!G.rlA&&rem<440){G.rlA=1;if(p.E>25)toast('Finisseur : il accélère !','gold',1700);}
  if(t==='genereux'&&!G.rlA&&rem<590&&p.duel){G.rlA=1;toast('Lutteur : il se bat !','gold',1700);}}
{const u0=update;update=function(dt){const r=u0.apply(this,arguments);if(G&&G.rl&&mode==='run'&&!G.paused)try{csTick(dt);carTick();}catch(e){if(!G.rlX){G.rlX=1;console.warn('consigne',e);}}return r;};}
/* confiance : la place compte comme avant, la consigne suivie ajoute un cran */
{const a0=v5after;v5after=function(){const c=G&&G.rlC,tr=cfg.v4Tr||null,on=c&&cfg.v4Exp&&cfg.mode==='driver',c0=on?v5conf(tr):0;a0.apply(this,arguments);const D=window._dbf;if(!on||!D||D.stable)return;
  const p=G.player,ok=!p.dq&&csTient(c),c1=ok?Math.min(5,c0+(D.pl<=D.exp?1:0)):D.c1;if(tr)prof.confT[tr]=c1;else prof.conf=c1;D.c1=c1;
  D.rem.unshift(ok?(D.pl>D.exp?'Tu as suivi ma consigne : je ne t’en veux pas pour la place.':'Tu as suivi ma consigne : +1 en confiance.'):`Tu n’as pas suivi ma consigne : « ${CS[c.k].t} »`);D.rem=D.rem.slice(0,3);
  if(ok&&D.pl>D.exp)D.react='Le résultat n’y est pas, mais tu as fait ce que je t’avais demandé.';saveCfg();};}

/* ================= 4. Ferrure ================= */
{const i=[0,2];FER_ORDER.splice(0,FER_ORDER.length,...i);} /* deux choix au lieu de cinq */
const dfNon=H=>(H.ageM||0)<48?'à partir de 4 ans':defUsed(H)>=DEF_MAX?`${DEF_MAX} fois déjà cette année`:H.defJ!=null&&jr()-H.defJ<RL.dfJ?`encore ${RL.dfJ-(jr()-H.defJ)} jour${RL.dfJ-(jr()-H.defJ)>1?'s':''} d’attente`:'';
{const g0=genField;genField=function(){const F=g0.apply(this,arguments);if(F&&F.entries&&!HMG&&vraie(F))for(const e of F.entries)e.fer=e.fer===2&&!e.ferH?2:0;return F;};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rlf]');if(!b||!FIELD)return;e.preventDefault();e.stopPropagation();const m=FIELD.entries.find(x=>x.player);if(!m||!m.ferH)return;const n=+b.dataset.rlf;if(n&&dfNon(m.ferH)){toastApp('Déferré : '+dfNon(m.ferH));return;}m.fer=n;buzz(8);lignes(FIELD);},true);

/* ================= Départ de la course ================= */
{const n0=newRace;newRace=function(F){const ok=vraie(F),m=ok&&!HMG?F.entries.find(e=>e.player&&e.ferH&&e.fer===2):null;
  if(m)m.fer=0; /* le jeu cale les meilleurs adversaires sur la vitesse du joueur : déferré, il garde ainsi son avantage */
  let r;try{r=n0.apply(this,arguments);}finally{if(m)m.fer=2;}
  if(!G){return r;}
  if(m){G.player.fer=2;const H=m.ferH;defInc(H);H.defJ=jr();H.fat=Math.min(100,(H.fat||0)+RL.dfFat);saveCfg();}
  if(!ok){pluie(false);return r;}
  G.rl=1;for(const h of G.horses)if(h.fer===2)h.rlD=1;G.rlM=G.horses.reduce((s,h)=>s+fond(h),0)/G.horses.length;G.rlT=terrain(F.V,jr());pluie(!!G.rlT.r);
  const e=F.entries.find(x=>x.player);if(F.mode==='driver'&&cfg.v4Exp&&cfg.v4Rid&&e)G.rlC={k:consigne(cfg.v4Rid,e),n:0,ok:0};return r;};}
{const c0=clearRace;clearRace=function(){const r=c0.apply(this,arguments);pluie(false);return r;};}

/* ================= Écrans d'avant course ================= */
const lg=(n,b,t)=>`<div class="rl-l"><small>${n}</small><span><b>${b}${t?'.':''}</b>${t?' '+t+'.':''}</span></div>`;
const lgCar=t=>lg('Caractère',car(t).n,car(t).d),lgTer=t=>lg(HMG?'Terrain':'Piste',terTxt(t),t.d);
const lgCs=k=>`<div class="rl-c"><small>Consigne de l’entraîneur</small><b>« ${CS[k].t} »</b></div>`;
function lignes(F){const el=$('#pMe');if(!el)return;el.querySelectorAll('.rl').forEach(x=>x.remove());if(!vraie(F)||!el.firstElementChild)return;const e=F.entries.find(x=>x.player);if(!e)return;
  let h=F.mode==='driver'&&cfg.v4Exp&&cfg.v4Rid?lgCs(consigne(cfg.v4Rid,e)):'';h+=lgCar(e.temp)+lgTer(terrain(F.V,jr()));
  if(!HMG){if(e.ferH){const no=dfNon(e.ferH);h+=`<div class="rl-f"><small>Ferrure</small><div><button data-rlf="0" class="${e.fer?'':'on'}" aria-pressed="${!e.fer}"><b>Ferré</b>Se fatigue moins</button><button data-rlf="2" class="${e.fer?'on':''}${no?' no':''}" aria-pressed="${!!e.fer}"><b>Déferré des 4</b>${no||`Plus vite, puis ${RL.dfJ} jours d’attente`}</button></div></div>`;}
    else if(e.fer===2)h+=lg('Ferrure','Déferré des 4','Plus vite, mais il se fatigue davantage');}
  const d=document.createElement('div');d.className='rl';d.innerHTML=h;const j=el.querySelector('.je');j?j.after(d):el.appendChild(d);}
{const o0=openPartants;openPartants=function(){const r=o0.apply(this,arguments);try{if(FIELD&&!$('#partants').classList.contains('hidden'))lignes(FIELD);}catch(e){console.warn('lignes',e);}return r;};}
/* un seul mot de caractère sur les fiches : le profil et la tactique des adversaires n'y sont plus */
{const f0=ficheProg;ficheProg=function(e,i,F){let h=f0(e,i,F);if(!vraie(F))return h;const x=[e.db&&PROFILS[e.db.prof]?PROFILS[e.db.prof].n:'',!e.player&&e.strat?STRATS[e.strat].n:''];const k=h.indexOf('<div class="fpt">');if(k<0)return h;let a=h.slice(0,k),b=h.slice(k);if(x[0])b=b.replace(`<em>${esc(x[0])}</em>`,'');if(x[1]){const s=`<em>${esc(x[1])}</em>`,j=b.lastIndexOf(s);if(j>=0)b=b.slice(0,j)+b.slice(j+s.length);}return a+b;};}
const jVid=r=>r.vr||r.v;
{const h0=v5HTML;v5HTML=function(tab){let h=h0.apply(this,arguments);if(tab==='prop')try{const dn=jr()+V5.d,dr=dayRaces(dn),v=V5.v&&dr.some(r=>r.v===V5.v)?V5.v:dr[0].v,L=dr.filter(r=>r.v===v),r=L[Math.min(V5.ri,L.length-1)],o=v5prop(r);
    if(!o.rlK)o.rlK=offre(r,o);
    h=h.replace('<div class="jp">',`<div class="rl">${lgCs(o.rlK)}${lgCar(o.temp)}${V5.d?'':lgTer(terrain(venueById(jVid(r)),dn))}</div><div class="jp">`).replace('Moins bien : −1.','Moins bien : −1. Consigne suivie : un cran de plus.');}catch(e){console.warn('proposition',e);}return h;};}
/* mêmes données que la course : jOffer garde déjà les qualités du cheval */
function offre(r,o){const q=jQual;try{jQual=()=>o.q;return consigne(r.id,{name:o.horse,st:null,temp:o.temp});}finally{jQual=q;}}
{const r0=reuProps;reuProps=function(td){let h=r0.apply(this,arguments);if(V5.d)return h;try{const dr=dayRaces(td),v=V5.v&&dr.some(r=>r.v===V5.v)?V5.v:dr[0].v,T=[...new Set(dr.filter(r=>r.v===v).map(r=>terTxt(terrain(venueById(jVid(r)),td))))];
    h=h.replace('<div class="rp-strip">',`<p class="rl-w">${T.join(' · ')}</p><div class="rp-strip">`);}catch(e){console.warn('terrain',e);}return h;};}
/* la ferrure se choisit maintenant avant la course, plus dans la page d'entraînement */
{const r0=renderApp;renderApp=function(){cfg.ferrure=0;const r=r0.apply(this,arguments);const b=document.querySelector('#page [data-fer]');if(b){const c=b.closest('.chips');if(c){let p=c.previousElementSibling;for(let k=0;k<2&&p;k++){const q=p.previousElementSibling,t=p.tagName==='H4';p.remove();if(t)break;p=q;}c.remove();}}return r;};}

/* ================= 5. L'arrivée comme à la télé ================= */
const seul=()=>G&&!G.training&&!G.labo&&!(G.field&&G.field.mode==='net');
const arrivee=()=>G.horses.filter(h=>h.finished&&!h.dq).sort((a,b)=>a.finishTime-b.finishTime);
const marge=m=>m<.12?'d’un nez':m<.3?'d’une courte tête':m<.5?'d’une tête':m<.9?'d’une encolure':'d’une demi-longueur';
/* le cheval le plus proche du joueur au poteau, si l'écart est assez petit pour une photo */
function serre(){const F=arrivee(),i=F.indexOf(G.player);if(i<0)return null;let b=null;for(const j of [i-1,i+1]){const o=F[j];if(!o)continue;const g=Math.abs(o.finishTime-G.player.finishTime);if(g<RL.photo&&(!b||g<b.g))b={g,a:j<i?o:G.player,b:j<i?G.player:o,r:Math.min(i,j)+1};}return b;}
{const s0=startReplay;startReplay=function(auto,full){const r=s0.apply(this,arguments);if(r&&seul()){G.rp.photo=!full&&(G.rlS=serre())!=null;G.rp.hon=!!auto;}if(r&&window._mk)full?scene.add(_mk):scene.remove(_mk);/* pas de flèche jaune sur les images de l'arrivée */return r;};}
{const f0=finishRace;finishRace=function(){const r=f0.apply(this,arguments);try{if(seul()&&mode==='end'&&!G.player.dq){const i=arrivee().indexOf(G.player);if(i>0&&(i<3||serre()))startReplay(true);}}catch(e){console.warn('arrivée',e);}return r;};}
const ph=document.createElement('div');ph.id='rlPh';ph.className='hidden';document.body.appendChild(ph);let phF=null;
function phOff(){ph.className='hidden';if(phF!=null){renderer.domElement.style.filter=phF;phF=null;}}
/* Tout ralentit ensemble : P.k = vitesse réelle des images. Chevaux, jockeys, poussière et pluie avancent avec elle (au galop la foulée ignorait le ralenti). */
const RA={d:60,v:.45,p:.16,de:26,ap:3,fz:3.2},lis=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const sujet=()=>G.horses[G.rp.foc!=null?G.rp.foc:G.rp.lead];
/* du bout du nez à l'origine du cheval, pour figer l'image quand le nez est au poteau */
function nez(h){if(h.rlN)return h.rlN;const b=new THREE.Box3(),m=h.mesh.root,q=new THREE.Vector3();let n=0;m.updateMatrixWorld(true);m.traverse(o=>{if(o.isBone&&/^head/i.test(o.name)){m.worldToLocal(o.getWorldPosition(q));n=Math.max(n,q.x);}});
  if(!n&&h.mesh.head){m.worldToLocal(h.mesh.head.getWorldPosition(q));n=q.x;}return h.rlN=(n||1.5)+RL.nez;}
{const t0=replayTick;replayTick=function(dt){const P=G.rp;if(P.fz>0){P.k=0;P.fz-=dt;if(P.fz<=0)phOff();return;}
  const F=sujet(),S=G.rlS,pho=P.photo&&!P.fzd&&S;if(pho&&G.D-S.a.d<3)S.a.rlN=0;/* l'encolure bouge : on remesure tout près du poteau */P.photo=false;
  if(!P.full){if(!P.deb){P.deb=1;const R=G.rep,j=P.foc!=null?P.foc:P.lead,i=R.findIndex(f=>f.h[j][0]>=G.D-RA.d);if(i>P.i){P.i=i;P.t=R[i].t;}}
    const x=G.D-nez(F)-F.d,v=x>0?RA.p+(RA.v-RA.p)*lis(2,RA.de,x):RA.p+(RA.v-RA.p)*lis(RA.ap,RA.ap+6,-x);P.v=v;t0(dt*v/.55);}
  else t0(dt);
  if(mode!=='replay')return;P.photo=!!pho;P.k=P.full?P.sp:P.v;for(const h of G.horses)h.animTs=1;
  if(!pho||S.a.d<G.D-nez(S.a))return;P.fzd=1;P.fz=RA.fz;P.k=0;
  phF=renderer.domElement.style.filter;renderer.domElement.style.filter='grayscale(1) contrast(1.15)';const m=S.g*Math.max(8,S.a.speed||13);
  ph.innerHTML=`<i></i><u style="left:${(50+50*cote()).toFixed(1)}%"></u><div><small>Photo-finish · ${S.r===1?'1re':S.r+'e'} place</small><b>N° ${S.a.num} ${esc(S.a.name)}</b><span>devant le n° ${S.b.num} ${esc(S.b.name)}, ${marge(m)}</span></div>`;ph.className='';};}
const kR=()=>mode==='replay'&&G&&G.rp&&G.rp.k!=null?G.rp.k:1;
{const a0=animHorse;animHorse=function(hm,h,dt){return a0(hm,h,dt*kR());};const g0=galAnim;galAnim=function(h,dt){return g0(h,dt*kR());};
 const d0=updateDust;updateDust=function(dt){return d0(dt*kR());};const w0=wxTick;wxTick=function(dt){return w0(dt*kR());};}
/* caméra du juge à l'arrivée : posée sur la ligne, face au poteau. Le nez est décalé dans l'image pour garder tout le cheval. */
const cote=()=>.3*DIR;let decal=false;
function decaler(on){if(on){const W=innerWidth,H=innerHeight;camera.setViewOffset(W,H,-W*cote()/2,0,W,H);decal=true;}else if(decal){camera.clearViewOffset();decal=false;}}
/* le tableau de bord du galop remonte l'image à chaque tour : il ne doit pas toucher à ces images-ci */
{const g0=gal91Hud;gal91Hud=function(){const r=g0.apply(this,arguments);if(decal)decaler(true);return r;};}
{const c0=updateCamera;updateCamera=function(dt){const P=mode==='replay'&&G&&G.rp,F=P&&sujet();
  if(!P||(P.full&&F.d<G.D-RA.d)){decaler(false);return c0.apply(this,arguments);}
  const fz=P.fz>0,S=G.rlS,N=nez(F),por=innerWidth<innerHeight,lo=h=>laneOff(h.laneY||0),l=fz?(lo(S.a)+lo(S.b))/2:lo(F),
   C=posD(G.D,Math.min(Math.max(TRACK_W-.4,l+9),l+15)),dx=Math.min(0,F.d+N-G.D),T=posD(G.D+(fz?0:dx),l),D=Math.hypot(C.x-T.x,C.z-T.z),
   w=(HMG?2.7:3.6)*(fz?1:1.25),asp=innerWidth/innerHeight,f=Math.max(por?24:14,Math.min(60,2*Math.atan(w/asp/D)*180/Math.PI));
  CROWD.u.uNear.value=11;camera.position.set(C.x,C.y+2.3,C.z);camera.lookAt(T.x,T.y+(por?.7:1.2),T.z);camPos.copy(camera.position);camLook.set(T.x,T.y+1,T.z);camInit=false;setFov(f,dt,true);decaler(true);
  G.player.mesh.root.visible=true;if(G.player.mesh.drv)G.player.mesh.drv.visible=true;};}
{const e0=endReplay;endReplay=function(){const on=mode==='replay',P=G&&G.rp;phOff();e0.apply(this,arguments);if(on)for(const h of G.horses)h.speed*=.55;/* le jeu les relançait presque deux fois trop vite */if(!on||!P||P.full||!seul())return;
  if(P.hon&&P.fin[0]===G.player){clearTimeout(G.podT);$('#podium').classList.add('hidden');retour(P.fin);}};}
/* l'avis de l'entraîneur attend la fin des images */
let att=null;
{const o0=openModal;openModal=function(k){if(k==='debrief'&&G&&(mode==='replay'||mode==='podium'||!$('#podium').classList.contains('hidden'))){att=[...arguments];return;}return o0.apply(this,arguments);};
 const s0=show;show=function(k){const r=s0.apply(this,arguments);if(k==='results'&&att&&mode==='end'){const a=att;att=null;setTimeout(()=>{if(window._dbf&&G&&mode==='end')openModal(...a);},500);}else if(k!=='results')att=null;return r;};}
/* le vainqueur revient seul, au petit trot (ou au petit galop), devant les tribunes */
const HN={T:8,v:HMG?6.5:4.2,off:.72};
function retour(fin){const w=fin[0];G.pod={rl:1,t:0,w,top:[w],saved:[],g:new THREE.Group(),hid:[]};for(const h of G.horses){const m=h.mesh&&h.mesh.root;if(m&&h!==w&&m.visible){m.visible=false;G.pod.hid.push(m);}}
  w.mesh.root.visible=true;if(w.mesh.drv)w.mesh.drv.visible=true;w.galop=false;w.jy=0;mode='podium';camInit=false;podTick(0);
  const pod=$('#podium');pod.className='p3d rlh';pod.innerHTML=`<div class="ptit">Retour du vainqueur</div><ol>${fin.slice(0,3).map((h,i)=>`<li class="${h.player?'me':''}"><i>${place(i+1)}</i><b>${h.num}</b><span>${esc(h.name)}<small>${esc(h.driver||'')}</small></span></li>`).join('')}</ol><small class="ptap">Touche pour continuer</small>`;
  const go=()=>{clearTimeout(G&&G.podT);pod.onclick=null;pod.className='hidden';if(!G||!G.pod)return;podEnd();show('results');};G.podT=setTimeout(go,HN.T*1000);pod.onclick=go;}
{const t0=podTick;podTick=function(dt){const P=G.pod;if(!P||!P.rl)return t0(dt);P.t+=dt;const w=P.w,d=G.D+HN.v*HN.T*.55-HN.v*P.t,t=posD(d,TRACK_W*HN.off);w.speed=HN.v;w.animTs=1;w.vw={speed:HN.v,x:t.x,y:t.y,z:t.z,yaw:Math.atan2(-t.hz*DIR,t.hx*DIR)+Math.PI};P.d=d;};}
{const c0=podCam;podCam=function(dt){const P=G.pod;if(!P.rl)return c0(dt);const por=innerHeight>innerWidth,C=posD(P.d-(por?5:4),TRACK_W*HN.off-(por?10:8)),T=posD(P.d+1.2,TRACK_W*HN.off);
  tmpV.set(C.x,C.y+2.1,C.z);tmpL.set(T.x,T.y+(por?.4:1),T.z);if(!camInit){camPos.copy(tmpV);camLook.copy(tmpL);camInit=true;}camPos.lerp(tmpV,1-Math.exp(-dt*6));camLook.lerp(tmpL,1-Math.exp(-dt*6));camera.position.copy(camPos);camera.lookAt(camLook);setFov(por?50:38,dt,false);};}
{const e0=podEnd;podEnd=function(){const P=G&&G.pod;if(P&&P.rl)for(const m of P.hid)m.visible=true;return e0.apply(this,arguments);};}
{const c0=clearRace;clearRace=function(){phOff();if(G&&G.pod&&G.pod.rl){clearTimeout(G.podT);$('#podium').className='hidden';podEnd();}return c0.apply(this,arguments);};}

{const s=document.createElement('style');s.textContent=`
.rl{margin-top:10px}.rl-l{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.14);font:600 14px/1.35 system-ui,sans-serif;color:#e6f0f7}.rl-l small{flex:none;width:76px;font:700 13px/1.45 system-ui,sans-serif;color:#a9c4d6}.rl-l b{font-weight:900;color:#fff}
.rl-c{padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.3);margin-bottom:4px}.rl-c small{display:block;font:700 13px/1.3 system-ui,sans-serif;color:#ffd257}.rl-c b{display:block;margin-top:3px;font:800 16px/1.3 system-ui,sans-serif;color:#fff}
#partants#partants #pMe .rl-c small{color:#ffd257!important}#partants#partants #pMe .rl-l small,#partants#partants #pMe .rl-f>small{color:#a9c4d6!important}
.rl-f{padding:8px 0 0}.rl-f>small{font:700 13px/1.3 system-ui,sans-serif}.rl-f>div{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}.rl-f button{min-height:54px;padding:8px;border:2px solid rgba(255,255,255,.22);border-radius:12px;background:rgba(0,0,0,.25);color:#fff;font:600 12.5px/1.3 system-ui,sans-serif}.rl-f button b{display:block;font-size:15px;font-weight:900}.rl-f button.on{border-color:#ffd257;background:rgba(255,210,87,.18)}.rl-f button.no{opacity:.55}
.rl-w{margin:8px 2px 2px;font:700 14px/1.35 system-ui,sans-serif;color:#cfe0ec}
#rlPh{position:fixed;inset:0;z-index:9;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;padding:0 16px calc(40px + env(safe-area-inset-bottom))}#rlPh.hidden{display:none}#rlPh>u{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:#fff;opacity:.85}#rlPh>i{z-index:1;position:absolute;inset:0;background:#fff;animation:rlfl .45s ease-out forwards}@keyframes rlfl{to{opacity:0}}
#rlPh>div{position:relative;width:min(380px,100%);padding:14px 16px;border-radius:14px;background:rgba(8,14,24,.88);color:#fff;font-family:system-ui,sans-serif}#rlPh small{display:block;font-size:13px;font-weight:700;color:#ffd257}#rlPh b{display:block;margin:3px 0;font-size:20px;font-weight:900}#rlPh span{font-size:15px}
@media (orientation:landscape) and (max-height:500px){#rlPh{padding-bottom:10px}#rlPh>div{padding:8px 14px}#rlPh b{display:inline;font-size:17px}#rlPh span{display:block;font-size:14px}}
#podium.rlh small.ptap{font-size:13px}
@media (prefers-reduced-motion:reduce){#rlPh>i{display:none}}`;document.head.appendChild(s);}
window.__rl={RL,terrain,consigne,csTient,wxJour,serre,dfNon,pluie,lignes,retour};
}
