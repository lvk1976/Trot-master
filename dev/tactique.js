/* ================= v135 : tactique des adversaires (trot et galop) =================
   Aucune vitesse ajoutée : ils placent mieux leur cheval et choisissent mieux leur moment.
   Qualité tactique taQ, tirée de G.dif.ai : de 0,3 à 0,7 en Débutant (0,85 à 0,975 selon les victoires), 0,8 en Expert division 3 (1), 1 en « confirme » (1,25).
   Coupée dans le Challenge de la semaine, dont les temps sont réglés sur l'ancien comportement. */
/* at : distance où il lance son effort ; pop : tant qu'il est caché derrière un cheval qui avance, il ne sort pas avant cette distance ;
   drop : au large et à découvert, il cherche un dos ; vir : il ne déboîte pas en plein virage ; hold : allure d'attente avant l'effort */
var TA=typeof HMG!=='undefined'&&HMG?{at:450,pop:180,hold:.62,drop:1,vir:1}:{at:620,pop:120,hold:.62,drop:1,vir:1};
/* lu à la première seconde de course : dev/eco.js pose le niveau après newRace */
function taInit(){G.taI=1;const F=G.field||{},a=(G.dif||{}).ai||1,b=F.sem||F.semNet||G.training||G.labo?0:a<=1?Math.max(.3,.3+(a-.85)*3.3):Math.min(1,.8+(a-1)*.8);
  for(const h of G.horses){h.taQ=h.player?0:b;h.taE=Math.random()*2-1;h.taK=[0,1,2].map(()=>Math.random()<b);}}
{const a0=aiThink;aiThink=function(h,dt){if(!G.taI)taInit();const q=h.taQ||0,d0=h.dem,l0=h.lane,on=q&&!h.dq&&!h.finished&&!h.galop&&mode==='run'&&G.t>=12;
  a0(h,dt);if(on&&h.taK[0]&&TA.pop&&G.D-h.d>TA.pop&&h.lane===l0+1&&G.D-h.d<900){const c=aheadOf(h);if(c&&c.speed>=h.speed-.25&&h.stab>0&&c.d-h.d<12){h.lane=l0;h.laneCd=.4;}} /* bien caché derrière un cheval qui avance : il reste à l'abri et ne sort que pour finir */if(!on)return;
  if(TA.vir&&h.taK[1]&&h.lane===l0+1&&!h.blocked&&inTurn(h.d+15)&&G.D-h.d>TA.pop){h.lane=l0;h.laneCd=.4;} /* on ne déboîte pas en plein virage : le tour est plus long dehors */
  const rem=G.D-h.d,at=TA.at+(1-q)*220*h.taE;let T=null;
  if(rem<at)T=h.E>4?1:null;else if(rem<Math.max(650,G.D*.34)&&h.tac!=='att')T=Math.min(TA.hold,h.dem);
  /* à découvert et au large loin du but : il cherche un dos, en se laissant glisser derrière le cheval de sa ligne ou de la ligne intérieure */
  if(TA.drop&&h.taK[2]&&rem>=at&&h.tac!=='att'&&!h.shel&&h.laneY>.6){let n=null;for(const o of G.horses){if(o===h||o.dq||o.finished||o.laneY>h.laneY+.4||o.laneY<h.laneY-1.4)continue;const g=o.d-h.d;if(g>-3&&g<14&&(!n||g<n.d-h.d))n=o;}
    if(n){const g=n.d-h.d,l=Math.round(n.laneY);T=Math.max(.3,Math.min(.8,effFor(h,(n.speed||12)+(g-6)*.35)));if(l<h.lane&&g>4.6&&laneClear(h,l,4.6,4.5)){h.lane=l;h.laneCd=1;}}}
  if(h.stab<SIM.warn*.8)return;
  if(T!=null)h.dem=d0+Math.max(-.5*dt,Math.min(.5*dt,T-d0));};}
