/* Divisions des Experts (version de test, trot et galop). Chargé avant eco.js.
   Trois divisions, groupes de 30. Chaque mois les premiers montent, les derniers descendent.
   Points : Challenge de la semaine et 20 meilleures courses en ligne du mois. Les calculs sont faits par le serveur (dev/sql/tm_div.sql).
   eco.js lit window.__div.div() pour la force des adversaires. Montants dans DVP, à régler ici. */
{
const DVP={1:[[1,6000],[3,3500],[10,1500]],2:[[1,3000],[3,1800],[10,800]],3:[[1,1500],[3,900],[10,400]]};
const DVN={1:'Division 1',2:'Division 2',3:'Division 3'};
const dv=()=>{const d=prof.dv||(prof.dv={});d.q=d.q||[];d.pris=d.pris||{};return d;};
const pro=()=>!!(prof.eco&&prof.eco.pro);
const pl=n=>n===1?'1er':n+'e',mois=m=>MOISL[+m.slice(5)-1]+' '+m.slice(0,4);
const jourP=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris'}).format(new Date());
const gain=(d,k)=>{const x=DVP[d].find(a=>k<=a[0]);return x?x[1]:0;};
const rpc=(f,b)=>fetch(SBS.u+f,{method:'POST',headers:{apikey:NET.key,Authorization:'Bearer '+NET.key,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.ok?r.json():Promise.reject(r.status));
const qui=()=>({p_space:'dev',p_univ:HMU,p_uid:tourUid()});
const Q={t:0,busy:0,d:null,err:0};
/* l'état : ma division, mon groupe, le résultat du mois dernier. L'appel inscrit le joueur au mois en cours */
function etat(){return rpc('tm_div_state',Object.assign(qui(),{p_pseudo:(cfg.pseudo||'Joueur').trim()})).then(x=>{if(!x||x.ok!==true)throw 0;Q.d=x;const D=dv();D.div=x.div;D.m=x.month;return x;});}
function envoyer(){const L=dv().q.slice(0,20);if(!L.length)return Promise.resolve(0);return rpc('tm_div_submit',Object.assign(qui(),{p_races:L})).then(r=>{if(!r||r.ok!==true||!Array.isArray(r.done))throw 0;const S=new Set(r.done);dv().q=dv().q.filter(x=>!S.has(x.id));return 1;});}
function charger(force){if(!pro()||Q.busy||!force&&Date.now()-Q.t<60000)return;Q.busy=1;
  etat().then(()=>envoyer()).then(n=>n?etat():0).then(()=>{Q.err=0;}).catch(()=>{Q.err=1;}).finally(()=>{Q.busy=0;Q.t=Date.now();saveCfg();if(mode==='setup'&&['divisions','classement','accueil'].includes(appTab)&&!modalKind)redraw();});}
function redraw(){const y=$('#page')?$('#page').scrollTop:0,a=$('#app').scrollTop,wy=window.scrollY;renderApp();if($('#page'))$('#page').scrollTop=y;$('#app').scrollTop=a;window.scrollTo(0,wy);}
/* récompense du mois fini : une seule fois par mois */
const due=()=>{const l=Q.d&&Q.d.last;if(!l||dv().pris[l.month]!=null||!l.p)return null;const v=gain(l.div,l.k);return v?Object.assign({v},l):null;};

/* une course en ligne contre au moins un autre joueur rapporte des points */
{const s0=showResults;showResults=function(){const r=s0.apply(this,arguments);try{const F=G&&G.field,p=G&&G.player;
  if(F&&F.mode==='net'&&F.semNet&&!G.dvF&&pro()&&(F.netHum||[]).length>=2){G.dvF=1;if(p.dq||!p.finished)return r;
    const n=G.horses.length,pos=1+G.horses.filter(h=>h!==p&&h.finished&&!h.dq&&h.finishTime<p.finishTime).length;
    if(n<=8){dv().q.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),day:jourP(),pos,n,hum:F.netHum.length});if(dv().q.length>60)dv().q.shift();saveCfg();
      G.gainHtml=(G.gainHtml||'')+`<span class="up">🏅 Divisions : +${[25,18,15,12,10,8,6,4][pos-1]} points</span>`;$('#rGain').innerHTML=G.gainHtml;charger(1);}}}catch(e){console.warn('divisions',e);}return r;};}

V5T.push('divisions');
function page(){const x=Q.d,l=x&&x.last,P=due(),top=`<div class="jr rk dv"><div class="jr-top"><button class="jr-bk" data-t="classement" aria-label="Retour aux classements">${mgi('back',18)}</button><div class="jr-ti"><small>EXPERTS</small><b>Divisions</b></div></div>`;
  const regle=`<div class="rk-h"><b>Gagner des points</b></div><div class="rk-lb"><div class="dv-l"><span>Challenge de la semaine<small>selon ta place, compté le mois du dimanche</small></span><b>10 à 100</b></div>${HMG?'':'<div class="dv-l"><span>Course en ligne<small>contre au moins un autre joueur, tes 20 meilleures du mois</small></span><b>4 à 25</b></div>'}</div>
   <p class="rk-in">Trois divisions de groupes de 30 joueurs. À la fin du mois, les premiers montent et les derniers descendent. Un mois sans venir fait perdre une division. Plus la division est haute, plus les adversaires du jeu sont forts et plus les récompenses sont grosses.</p>`;
  const prix=`<div class="rk-h"><b>Récompenses du mois</b></div><div class="rk-lb dv-t"><div><span></span><b>1er</b><b>2e et 3e</b><b>4e à 10e</b></div>${[1,2,3].map(d=>`<div class="${x&&x.div===d?'on':''}"><span>${DVN[d]}</span>${DVP[d].map(a=>`<b>${mgN(a[1])}</b>`).join('')}</div>`).join('')}</div>`;
  if(!pro())return top+(window.__eco?`<div class="mg dv-j">${window.__eco.jauge()}</div>`:'')+`<p class="rk-in">Les divisions s’ouvrent quand tu passes Expert.</p>`+prix+regle+'</div>';
  if(!x)return top+`<div class="rk-lb"><p>${Q.err?'Les divisions ne répondent pas. Tes courses en ligne sont gardées et partiront plus tard.':'Chargement de ta division…'}</p></div>`+prix+regle+'</div>';
  const m=x.me,bas=x.n>=4?x.n-x.q:x.n,haut=x.div>1,sort=k=>x.top[k-1].p===0?(x.div<3?-1:0):k<=x.q&&haut?1:k>bas&&x.div<3?-1:0,S=sort(m.k),cible=x.top[x.q-1];
  const txt=m.p===0?'Cours le Challenge de la semaine'+(HMG?'':' ou une course en ligne')+' pour marquer tes premiers points.':S===1?`Tu montes en ${DVN[x.div-1]} si le mois finit ainsi.`:S===-1?`Attention, tu descends en ${DVN[x.div+1]} si le mois finit ainsi.`:haut?`Encore ${Math.max(1,cible.p-m.p+1)} point${cible.p-m.p+1>1?'s':''} pour être dans les places qui montent.`:'Tu es dans la plus haute division : vise la première place.';
  const mv=l?l.to<l.div?`tu montes en ${DVN[l.to]}`:l.to>l.div?`tu descends en ${DVN[l.to]}`:`tu restes en ${DVN[l.to]}`:'';
  return top+(P?`<div class="rk-win"><span><b>${pl(P.k)} en ${mois(P.month)}</b><small>${DVN[P.div]} · ${mv}</small></span><button data-dvp="1">Prendre ${mgN(P.v)}</button></div>`:l?`<p class="rk-in">${mois(l.month).replace(/^./,c=>c.toUpperCase())} : ${pl(l.k)} sur ${l.n}, ${mv}.</p>`:'')+
   `<div class="rk-me"><div class="rk-k"><b>${pl(m.k)}</b><small>sur ${x.n}</small></div><div><b>${DVN[x.div]} · ${mgN(m.p)} point${m.p>1?'s':''}</b><small>${HMG?'Challenge '+m.c:`Challenge ${m.c} · en ligne ${m.d}`}</small><p>${txt}</p></div></div>
   ${dv().q.length?`<p class="rk-in">${dv().q.length} course${dv().q.length>1?'s':''} en attente d’envoi.</p>`:''}
   <div class="rk-h"><b>Ton groupe</b><small>${mois(x.month)}</small></div>
   <div class="rk-lb">${x.top.map((r,i)=>{const s=sort(i+1);return `<div class="rk-row${r.me?' me':''}"><b>${i+1}</b><span><em>${esc(r.n)}${r.me?' (toi)':''}</em>${s?`<small class="${s>0?'h':'b'}">${s>0?'▲ monte':'▼ descend'}</small>`:''}</span><i>${mgN(r.p)}<small>point${r.p>1?'s':''}</small></i></div>`;}).join('')}</div>`+prix+regle+'</div>';}
{const h0=v5HTML;v5HTML=function(t){if(t==='divisions'){charger();return page();}let h=h0.apply(this,arguments);
  if(t==='classement'){charger();const x=Q.d;h=h.replace(/(<div class="jr rk"><div class="jr-top">[\s\S]*?<\/div><\/div>)/,(m)=>m+`<button class="dv-c" data-t="divisions"><span><b>Divisions${pro()&&x?' · '+DVN[x.div]:''}</b><small>${!pro()?'Elles s’ouvrent au niveau Expert':due()?'Une récompense t’attend':x?`${pl(x.me.k)} sur ${x.n} · ${mgN(x.me.p)} point${x.me.p>1?'s':''} ce mois`:'Monte et descends chaque mois'}</small></span>${mgi('chev',16)}</button>`);}
  return h;};}
{const r0=renderApp;renderApp=function(){r0.apply(this,arguments);if(appTab==='divisions'){$('#app').classList.add('nv','full');document.body.classList.add('tm-home');}else if(appTab==='accueil'&&mode==='setup')charger();};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dvp]');if(!b)return;e.stopPropagation();e.preventDefault();const P=due();if(!P)return;dv().pris[P.month]=P.v;prof.ecus+=P.v;saveCfg();toastApp(`🏆 +${mgN(P.v)} pièces`);redraw();},true);
{const s=document.createElement('style');s.textContent=`
.dv-c{display:flex;align-items:center;gap:12px;min-height:58px;padding:10px 14px;border:1px solid rgba(255,210,87,.55);border-radius:16px;background:rgba(255,210,87,.12);color:#fff;text-align:left;font-family:system-ui,sans-serif;cursor:pointer}.dv-c span{flex:1}.dv-c b{display:block;font-size:16px;font-weight:900}.dv-c small{font-size:13px;color:#cfe0ec;font-weight:600}
.dv .rk-row small.h{color:#5fe39a;font-weight:800}.dv .rk-row small.b{color:#ff9a8a;font-weight:800}
.dv-l{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 4px;border-top:1px solid rgba(255,255,255,.08);font-weight:800;font-size:15px}.dv-l:first-child{border:0}.dv-l small{display:block;font-size:12.5px;font-weight:600;color:#b9cfe0}.dv-l b{flex:none;color:#ffd257;font-variant-numeric:tabular-nums}
.dv-t>div{display:grid;grid-template-columns:1.25fr 1fr 1fr 1fr;gap:4px;align-items:center;padding:9px 6px;font-size:14px;font-weight:700;border-top:1px solid rgba(255,255,255,.08)}.dv-t>div:first-child{border:0;font-size:12px;color:#b9cfe0}.dv-t b{text-align:right;font-variant-numeric:tabular-nums}.dv-t .on{color:#ffd257;border-radius:10px;background:rgba(255,210,87,.14)}
.jr.dv .dv-j{background:none;padding:0;min-height:0}`;document.head.appendChild(s);}
/* la division connue la dernière fois, même hors ligne */
window.__div={div:()=>dv().div||3,etat,envoyer,charger,due,gain,Q,DVP,DVN};
}
