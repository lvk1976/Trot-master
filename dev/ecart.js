/* ================= v133 : personne ne pousse personne (trot, galop, à plusieurs) =================
   Avant : quand deux chevaux se touchaient, le jeu les écartait tous les deux de moitié, et au galop le joueur poussait exprès son voisin.
   Maintenant : celui qui se décale s'arrête au contact, l'autre garde sa ligne. Il faut attendre que la place s'ouvre. */
const ecLM=()=>G&&G.gal?GAL_TW/LW:.86; // écart de deux chevaux au contact, en couloirs
let EC_DT=1/60,EC_PREV=null;
{const u0=update;update=function(dt){EC_DT=dt;return u0(dt);};}
/* place libre pour reculer d'un pas de côté ? */
const ecOk=(h,y,DM,LM)=>y>=0&&y<=LANES-1&&!G.horses.some(o=>o!==h&&!o.dq&&Math.abs(o.d-h.d)<DM&&Math.abs(o.laneY-y)<LM-.04&&Math.abs(o.laneY-y)<Math.abs(o.laneY-h.laneY));
sepHorses=function(){const H=G.horses,LM=ecLM(),DM=galGap(),dt=Math.min(EC_DT,.1);if(EC_PREV!==G){EC_PREV=G;for(const h of H){h._y0=h.laneY;h._mt=0;}}
  for(const h of H)h.ecN=0;
  /* 1) celui qui vient vers l'autre reste au contact ; l'autre ne bouge pas */
  for(let it=0;it<3;it++)for(let i=0;i<H.length;i++){const a=H[i];if(a.dq)continue;for(let j=i+1;j<H.length;j++){const b=H[j];if(b.dq||Math.abs(a.d-b.d)>=DM||Math.abs(a.laneY-b.laneY)>=LM||(a.net&&b.net))continue;
    const d0=a._y0-b._y0,s=d0?Math.sign(d0):Math.sign(a.laneY-b.laneY)||(a.num<b.num?1:-1); // s : côté de a par rapport à b
    for(const [h,o,k] of [[a,b,s],[b,a,-s]]){if(h.net||(h._y0-h.laneY)*k<=1e-6)continue;const lim=o.laneY+k*LM,y=k>0?Math.min(h._y0,Math.max(h.laneY,lim)):Math.max(h._y0,Math.min(h.laneY,lim));
      if(Math.abs(y-h.laneY)>1e-6){h.laneY=y;h.ecN=o.num;h.ecS=-k;h.latV=0;if(h.latS)h.latS*=.3;}}}}
  /* 2) deux chevaux déjà l'un dans l'autre (arrivée par derrière, retard du réseau) : le dernier qui s'est décalé reprend sa place, sinon il lève le pied */
  for(let i=0;i<H.length;i++){const a=H[i];if(a.dq)continue;for(let j=i+1;j<H.length;j++){const b=H[j];if(b.dq||(a.net&&b.net))continue;const ad=Math.abs(a.d-b.d),al=Math.abs(a.laneY-b.laneY);if(ad>=DM||al>=LM-.08)continue;
    const F=a.d>=b.d?a:b,R=F===a?b:a,ig=typeof duIgn==='function'&&(duIgn(a,b)||duIgn(b,a));
    if(DM-ad<1.3&&!R.net&&!ig){R.speed=Math.max(Math.min(R.speed||0,(F.speed||0)-.6),(R.speed||0)-2.5*dt);continue;}
    let h=Math.abs((a._mt||0)-(b._mt||0))<.05?R:(a._mt||0)>(b._mt||0)?a:b;const o=h===a?b:a;if(h.net){if(al<.5)h=o;else continue;}const q=h===a?b:a,k=Math.sign(h.laneY-q.laneY)||(h.num<q.num?1:-1),st=Math.min(LM-al,1.5*dt);
    const y=h.laneY+k*st;if(ecOk(h,y,DM,LM))h.laneY=y;else if(!R.net)R.speed=Math.max(5,(R.speed||0)-2.5*dt);}}
  for(const h of H){const m=h.laneY-h._y0;if(Math.abs(m)>.05*dt&&(h.latV||0)*m>0)h._mt=G.t;h._y0=h.laneY;h.ecT=h.ecN?(h.ecT||0)+dt:Math.max(0,(h.ecT||0)-2*dt);}
  const p=G.player;if(p&&p.ecT>.15&&!p.finished&&mode==='run'&&!G.gal)try{once('noroom','Pas la place : attends que ça s’ouvre','',900,1.5);}catch(e){}};
/* un adversaire au contact depuis un moment n'insiste pas : il reprend sa ligne et réessaiera */
{const a0=aiThink;aiThink=function(h,dt){if(h.ecT>.5&&!h.galop&&!h.dq){const l=Math.round(h.laneY-(h.ecS||0)*.45);h.lane=Math.max(0,Math.min(LANES-1,l));if(h.home>h.lane)h.home=h.lane;h.laneCd=1.2;h.ecT=0;h.tac=h.tac==='att'?null:h.tac;}return a0(h,dt);};}
/* galop : le joueur reste épaule contre épaule, sans déplacer son voisin */
{const g0=galControl;galControl=function(dt){const Y=G.horses.map(h=>h.laneY);g0(dt);G.horses.forEach((h,i)=>{if(!h.player)h.laneY=Y[i];});};}
