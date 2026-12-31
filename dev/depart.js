/* ===== v148 : jauge du départ au galop en fer à cheval (maquette Figma « Le fer à cheval ») =====
   Une bille monte le long du fer posé autour du bouton ; le vert est en haut. Les règles du départ ne changent pas :
   départ canon de 0,15 s avant l'ouverture à 0,25 s après (galStartTick). */
if(typeof HMG!=='undefined'&&HMG){
var DP={m:145,v:20,r:80,av:.15,ap:.25,fin:.6,reste:.9,ui:0,g:null,t:-9,k:''};
/* e = secondes avant l'ouverture (négatif après) -> angle de la bille, 0 = en haut */
function dpAng(e){if(e>=DP.av){const u=Math.max(0,Math.min(1,(3-e)/(3-DP.av)));return -DP.m+(DP.m-DP.v)*(.7*u+.3*u*u*u);}
  if(e>=-DP.ap)return -DP.v+2*DP.v*(DP.av-e)/(DP.av+DP.ap);return DP.v+60*Math.min(1,(-DP.ap-e)/(DP.fin-DP.ap));}
/* même barème que galStartTick */
function dpNote(e){return e>=-.25&&e<=.15?'ok':e>=-.45&&e<=.4?'bien':e>.4?'tot':'tard';}
function dpUI(){const u=document.getElementById('g91Push');if(!u||document.getElementById('dpF'))return !!u;
  const P=(a,r=DP.r)=>{a*=Math.PI/180;return (r*Math.sin(a)).toFixed(2)+' '+(-r*Math.cos(a)).toFixed(2);},
    arc=(a,b,x)=>`<path d="M${P(a)} A${DP.r} ${DP.r} 0 ${b-a>180?1:0} 1 ${P(b)}" pathLength="${b-a}" ${x}/>`,M=DP.m,V=DP.v;
  const clou=[-122,-98,-74,-50,50,74,98,122].map(a=>`<circle cx="${P(a).split(' ')[0]}" cy="${P(a).split(' ')[1]}" r="2.6" fill="#0B1222" stroke="#8894AD" stroke-opacity=".7"/>`).join('');
  const st=document.createElement('style');st.textContent=`
#g91 #g109St{display:none!important}
#g91 #g91Push #dpF{display:block!important;position:absolute!important;inset:auto;left:50%;top:104px;width:380px!important;height:380px!important;margin:-190px 0 0 -190px;overflow:visible;pointer-events:none;opacity:0;transform:scale(.9);transition:opacity .25s,transform .25s}
#g91 #g91Push #dpF.on{opacity:1!important;transform:none}
#dpF path{fill:none}#g91Push #dpF .dv{stroke-linecap:butt}#dpF .q{stroke:#FFC94D}#dpF .q0{stroke:#FFD98A}#dpF .bl{stroke:#E0AE4A}
#dpF.ok .q,#dpF.bien .q{stroke:#5DE09A}#dpF.ok .bl,#dpF.bien .bl{stroke:#2F9C68}
#dpF.tot .q,#dpF.tard .q,#dpF.tot .q0,#dpF.tard .q0{stroke:#FF5A5F}#dpF.tot .bl,#dpF.tard .bl{stroke:#C9252F}
#dpF .ha{opacity:.28}#dpF.la .ha,#dpF.ok .ha{opacity:.75}
#dpF.ok .on2{animation:dpO .6s ease-out}#dpF .on2{opacity:0}@keyframes dpO{0%{opacity:.9;stroke-width:4}100%{opacity:0;stroke-width:26}}
#g91.st #g91Push #g91Go{top:29px;width:150px;height:150px;margin-left:-75px;border-width:4px}
#g91.st #g91Push #g91Go b{font-size:30px;white-space:nowrap}#g91.st #g91Push #g91Go small{font-size:16px}#g91.st #g91Push #g91Go small:empty{display:none}
@media (orientation:landscape){html body #g91.st #g91Push{bottom:calc(env(safe-area-inset-bottom) + 50px)!important}body.galr #count{top:46%!important;font-size:24px!important;line-height:1.15}body.galr #count small{font-size:10px!important}}
#g91.st #g91Push #g91Go{background:rgba(20,33,60,.82)!important;border-color:rgba(255,255,255,.85)!important}
#g91.st #g91Push.dpla #g91Go{background:linear-gradient(#6FE0A6,#2F9C68)!important;border-color:#fff!important}
#g91.st #g91Push.dptot #g91Go b{font-size:26px}#g91.st #g91Push.dptot #g91Go{background:linear-gradient(#FF8A80,#C9252F)!important}`;document.head.appendChild(st);
  u.insertAdjacentHTML('afterbegin',`<svg id="dpF" viewBox="-120 -120 240 240"><defs><linearGradient id="dpOr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B0"/><stop offset=".5" stop-color="#E0AE4A"/><stop offset="1" stop-color="#9A6A1C"/></linearGradient><linearGradient id="dpFe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5C6B86"/><stop offset=".5" stop-color="#2B3953"/><stop offset="1" stop-color="#151F33"/></linearGradient></defs>
${arc(-M,M,'stroke="#000" stroke-opacity=".28" stroke-width="34" stroke-linecap="round"')}${arc(-M,M,'stroke="url(#dpOr)" stroke-width="28" stroke-linecap="round"')}${arc(-M,M,'stroke="url(#dpFe)" stroke-width="22" stroke-linecap="round"')}${clou}
${arc(-V,V,'class="ha dv" stroke="#8FF0BC" stroke-width="32"')}${arc(-V,V,'class="dv" stroke="#4CCB8A" stroke-width="20"')}
${arc(-M,M,'class="q0 dq" stroke-width="12" stroke-opacity=".35" stroke-linecap="round"')}${arc(-M,M,'class="q dq" stroke-width="6" stroke-linecap="round"')}
<circle class="on2" r="80" fill="none" stroke="#8FF0BC"/><g id="dpB"><circle r="18" fill="#fff" fill-opacity=".22"/><circle class="bl" r="11.5" fill="#fff" stroke-width="3.5"/></g></svg>`);
  return true;}
function dpHud(){if(!G||!G.gal||!dpUI())return;const f=document.getElementById('dpF'),u=document.getElementById('g91'),pu=document.getElementById('g91Push');
  if(DP.g!==G){DP.g=G;DP.t=0;DP.vu=0;}
  const now=mode==='run'?G.t:0,att=!GAL.sDone&&(mode==='count'||mode==='run'),pris=GAL.sPress!=null;
  if(att){DP.vu=1;DP.t=now;DP.e=pris?GAL.sPress:mode==='count'?G.count:-G.t;}else if(DP.vu===1){DP.vu=2;if(pris)DP.e=GAL.sPress;}
  const on=att?!u.classList.contains('pre'):DP.vu===2&&mode==='run'&&now-DP.t<DP.reste&&!GAL.jArm,e=DP.e,n=pris?dpNote(e):att?'':'tard',la=att&&!pris&&e<=DP.av&&e>=-DP.ap;
  const c=(on?'on ':'')+(la?'la ':'')+n;if(f.getAttribute('class')!==c)f.setAttribute('class',c);
  pu.classList.toggle('dpla',la||att&&(n==='ok'||n==='bien'));pu.classList.toggle('dptot',att&&n==='tot');
  if(att&&G.gtype!=='plat'){const c=document.querySelector('#count small');if(c&&c.textContent==='Départ en stalles')c.textContent='Départ à l’élastique';}
  if(!on)return;const a=dpAng(e),L=a+DP.m,r=a*Math.PI/180;document.getElementById('dpB').setAttribute('transform',`translate(${(DP.r*Math.sin(r)).toFixed(1)} ${(-DP.r*Math.cos(r)).toFixed(1)})`);
  for(const q of f.querySelectorAll('.dq'))q.setAttribute('stroke-dasharray',L.toFixed(1)+' 400');
  if(att){const T=document.getElementById('g91GoT'),S=document.getElementById('g91GoS'),x=n==='tot'?['TROP TÔT','']:pris?['PARTI !','']:la?['PARS !','maintenant']:e<-DP.ap?['PARTIR','vite !']:['PARTIR','attends…'];
    if(T.textContent!==x[0])T.textContent=x[0];if(S.textContent!==x[1])S.textContent=x[1];}}
/* ===== v149 : le même fer pour sauter, orange avec le bleu en haut =====
   La bille part 1,5 s avant l'appel, entre dans le bleu quand le saut est « bien », dans le bleu clair quand il est « parfait »,
   et en sort au moment de l'appel. Mêmes marges que galJumpPress : 0,22 s et 0,10 s, élargies ou réduites par l'allure et la fatigue. */
var SF={m:145,r:80,reste:.55,vu:0,t:0,q:null,a:-145,g:null,v:0};
function sfUI(){const u=document.getElementById('g91Push');if(!u||document.getElementById('sfF'))return !!u;
  const st=document.createElement('style');st.textContent=`
#g91 #v4J{display:none!important}
#g91 #g91Push #sfF{display:block!important;position:absolute!important;inset:auto;left:50%;top:104px;width:380px!important;height:380px!important;margin:-190px 0 0 -190px;overflow:visible;pointer-events:none;opacity:0;transform:scale(.9);transition:opacity .15s,transform .15s}
#g91 #g91Push #sfF.on{opacity:1!important;transform:none}
#sfF path{fill:none}#g91Push #sfF .dv{stroke-linecap:butt}
#sfF .q{stroke:#fff}#sfF .bl{stroke:#F08A24}#sfF.la .bl,#sfF.ok .bl{stroke:#1F6FE0}
#sfF.ok .q{stroke:#9CD0FF}#sfF.bad .q{stroke:#FF4D52}#sfF.bad .bl{stroke:#C9252F}
#sfF .ha{opacity:.3}#sfF.la .ha,#sfF.ok .ha{opacity:.85}
#sfF .on2{opacity:0}#sfF.ok .on2{animation:dpO .5s ease-out}
#g91.jp #g91Push #g91Go{top:29px;width:150px;height:150px;margin-left:-75px;border-width:4px;border-color:#fff!important;background:rgba(150,66,10,.82)!important}
#g91.jp #g91Push #g91Go b{font-size:30px;white-space:nowrap}#g91.jp #g91Push #g91Go small{font-size:16px}#g91.jp #g91Push #g91Go small:empty{display:none}
#g91.jp #g91Push.sfla #g91Go{background:linear-gradient(#6DB6FF,#1F6FE0)!important}
#g91.jp #g91Push.sfbad #g91Go{background:linear-gradient(#FF8A80,#C9252F)!important}#g91.jp #g91Push.sfbad #g91Go b{font-size:26px}
@media (orientation:landscape){html body #g91.jp #g91Push{bottom:calc(env(safe-area-inset-bottom) + 50px)!important}}`;document.head.appendChild(st);
  const full=sfArc(-SF.m,SF.m);
  u.insertAdjacentHTML('afterbegin',`<svg id="sfF" viewBox="-120 -120 240 240"><defs><linearGradient id="sfBo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3C2"/><stop offset="1" stop-color="#FFB366"/></linearGradient><linearGradient id="sfOr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9F3D"/><stop offset=".5" stop-color="#E06A10"/><stop offset="1" stop-color="#9C3F06"/></linearGradient></defs>
<path d="${full}" stroke="#000" stroke-opacity=".28" stroke-width="34"/><path d="${full}" stroke="url(#sfBo)" stroke-width="28"/><path d="${full}" stroke="url(#sfOr)" stroke-width="22"/>
${[-122,-98,-74,-50,50,74,98,122].map(a=>`<circle cx="${(SF.r*Math.sin(a*Math.PI/180)).toFixed(1)}" cy="${(-SF.r*Math.cos(a*Math.PI/180)).toFixed(1)}" r="2.6" fill="#4A1D02" stroke="#FFD2A3" stroke-opacity=".7"/>`).join('')}
<path class="ha dv z" stroke="#7CC0FF" stroke-width="32"/><path class="dv z" stroke="#1F6FE0" stroke-width="21"/><path class="dv y" stroke="#9CD0FF" stroke-width="21"/>
<path class="q" d="${full}" pathLength="290" stroke-width="6"/><circle class="on2" r="80" fill="none" stroke="#7CC0FF"/>
<g id="sfB"><circle r="18" fill="#fff" fill-opacity=".25"/><circle class="bl" r="11.5" fill="#fff" stroke-width="3.5"/></g></svg>`);return true;}
function sfArc(a,b){const P=x=>{x*=Math.PI/180;return (SF.r*Math.sin(x)).toFixed(2)+' '+(-SF.r*Math.cos(x)).toFixed(2);};return `M${P(a)} A${SF.r} ${SF.r} 0 ${b-a>180?1:0} 1 ${P(b)}`;}
function sfHud(){if(!G||!G.gal||G.gtype==='plat'||!sfUI())return;const p=G.player,f=document.getElementById('sfF'),pu=document.getElementById('g91Push');
  if(SF.g!==G){SF.g=G;SF.vu=0;SF.q=null;}
  const arm=mode==='run'&&GAL.sDone&&GAL.jArm&&!p.dq&&!p.finished,pr=arm&&GAL.jq!=null;
  if(arm){const wm=(1+.6*(1-input.pace))*(GAL.easy?1.3:1)*(p.E<25?.8:1)*g116JK(),z=.22*wm,tt=Math.max(0,GAL.jtt);
    if(!pr){const V=Math.max(13,Math.min(30,20*wm)),u=Math.max(0,Math.min(1,(1.5-tt)/(1.5-z)));SF.a=tt>z?-SF.m+(SF.m-V)*(.75*u+.25*u*u*u):V-2*V*tt/z;SF.la=tt<=z;
      if(Math.abs(V-SF.v)>.4){SF.v=V;const d=sfArc(-V,V),y=sfArc(V-2*V*.10/.22,V);for(const e of f.querySelectorAll('.z'))e.setAttribute('d',d);f.querySelector('.y').setAttribute('d',y);}}
    SF.vu=1;SF.t=G.t;SF.q=GAL.jq;}
  else if(SF.vu===1){SF.vu=2;if(SF.q==null)SF.q=3;}
  const on=arm||SF.vu===2&&mode==='run'&&G.t-SF.t<SF.reste&&!p.dq,q=pr||!arm?SF.q:null,la=arm&&!pr&&SF.la;
  const c=(on?'on ':'')+(la?'la ':'')+(q==null?'':q<=1?'ok':q===3?'bad':'');if(f.getAttribute('class')!==c)f.setAttribute('class',c);
  pu.classList.toggle('sfla',!!(la||pr&&q<=1));pu.classList.toggle('sfbad',pr&&q===3);if(!on)return;
  const r=SF.a*Math.PI/180;document.getElementById('sfB').setAttribute('transform',`translate(${(SF.r*Math.sin(r)).toFixed(1)} ${(-SF.r*Math.cos(r)).toFixed(1)})`);
  f.querySelector('.q').setAttribute('stroke-dasharray',(SF.a+SF.m).toFixed(1)+' 400');
  if(pr&&q===3&&GAL.fbTxt==='Un peu tôt')GAL.fbTxt='Trop tôt';
  if(arm){const T=document.getElementById('g91GoT'),S=document.getElementById('g91GoS'),x=pr?[['PARFAIT',''],['BIEN !',''],['SAUTER','un peu tôt'],['TROP TÔT','']][q]:la?['SAUTE !','maintenant']:['SAUTER','attends…'];
    if(T.textContent!==x[0])T.textContent=x[0];if(S.textContent!==x[1])S.textContent=x[1];}}
{const o=gal91Hud;gal91Hud=function(){const r=o.apply(this,arguments);try{sfHud();}catch(e){if(!SF.er){SF.er=1;console.warn('départ saut',e);}}try{dpHud();}catch(e){if(!DP.er){DP.er=1;console.warn('départ',e);}}return r;};}
}
