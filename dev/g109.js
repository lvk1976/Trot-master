/* Galop v115-v116 : commandes de course (version de test).
   dev/index.html insère ce fichier dans le jeu juste avant le lancement de la boucle, comme hippo.js et son.js :
   il a accès aux fonctions du jeu et n'oblige pas à refaire le patch tm1..tm4.
   - Départ : barre de visée (proposition A de Figma) à la place du cadran rond.
   - Une seule caméra : un bouton près des rênes, chaque appui passe à la vue suivante (dont une vue près des rênes).
   - Cravache visible : 10 coups par course, utilisable partout, chaque coup coûte un peu de réserve.
   - Réserve de fin de course : baisse quand il pousse, remonte quand il est caché ou qu'il attend. */
var G109={za:0.56,zb:0.74,crMax:10,crE:4,cams:[0,1,2,3,'b'],names:{0:'Près des rênes',1:'Derrière ton cheval',2:'Plus haut',3:'De côté (télé)',b:'Arrière'}};
try{GJV[0]=-0.5;GJV[1]=3.15;GJV[2]=14;GJV[3]=0.3;GAL_CAMN[0]='Près des rênes';}catch(e){}

/* vraies rênes comme au trot : on redessine les rênes du trot avec la traction des rênes du galop */
{const o=drawRein;drawRein=function(ob,pull,op){if(G&&G.gal){const v=ob===reins['#svL']?(GAL.rL||0):(GAL.rR||0);ob.g109=(ob.g109||0)+(v-(ob.g109||0))*0.35;pull=ob.g109;}return o(ob,pull,op);};}
/* cravache : en galop, 10 coups, à tout moment de la course */
{const o=cravache;cravache=function(){if(!G||!G.gal)return o.apply(this,arguments);
  if(!G.essai||mode!=='run'||G.paused)return;const p=G.player,E=G.ess;if(!p||p.finished||p.dq||!E)return;E.crN=E.crN||0;
  if(E.crN>=G109.crMax){try{once('cr_max9','Les 10 coups de cravache sont utilisés','red',1300,3);}catch(_){}buzz(6);return;}
  if((p.crCd||0)>G.t)return;E.crN++;p.crCd=G.t+CRAV.cd;p.wT=0;p.whip=1.0;p.whips=(p.whips||0)+1;p.wS=(p.wS||0)+0.55;p.E=Math.max(0,p.E-0.8);E.crFx=0.35;E.wFx=0.7;
  GAL.crT=0.25;GAL.sE=Math.max(0,GAL.sE-G109.crE);buzz([18,30,18]);};}

/* réserve : caché derrière un cheval, elle remonte aussi hors de sa place préférée */
{const o=galControl;galControl=function(dt){o(dt);try{const p=G.player,run=mode==='run'&&GAL.sDone;GAL.sE0=GAL.sE0==null?GAL.sE:GAL.sE0;
  if(run&&p&&!p.finished&&!GAL.spr&&!GAL.inZ&&p.shel)GAL.sE=Math.min(100,GAL.sE+GAL_E.draft*dt);
  GAL.sEd=(GAL.sEd||0)*0.9+((GAL.sE-GAL.sE0)/Math.max(dt,1e-3))*0.1;GAL.sE0=GAL.sE;}catch(e){}};}

/* caméras : la vue 0 (près des rênes) n'est plus ramenée à 1 */
{const o=galHud;galHud=function(){const e=G&&G.ecam;const r=o.apply(this,arguments);if(G&&G.gal&&e===0)G.ecam=0;return r;};}
function g109Cam(){if(!G||!G.gal)return;const cur=GAL.camB?'b':(G.ecam|0),i=G109.cams.indexOf(cur),n=G109.cams[(i+1)%G109.cams.length];
  if(n==='b'){GAL.camB=true;lookBack=true;}else{GAL.camB=false;lookBack=false;G.ecam=n;try{localStorage.setItem('tmcam3',n);}catch(_){}}
  try{sweep=GAL.camB?1:0;camInit=false;}catch(_){}buzz(8);try{toast('🎥 '+G109.names[n],'',900);}catch(_){}}

function g109UI(){const u=document.getElementById('g91');if(!u||document.getElementById('g109'))return;
  const st=document.createElement('style');st.textContent=`
#g91Dial.g109h{visibility:hidden}
#galCams{display:none!important}
#g91.st #g91Say{opacity:0!important}
#galHint{margin-top:44px}
#galBan{margin-top:44px}
html body.galr #svL,html body.galr #svR{display:block!important}
#g91RL svg,#g91RR svg,#g91RL .gp,#g91RR .gp{opacity:0!important}
.g91r{width:116px!important}
#g109St{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 252px);width:340px;margin-left:-170px;padding:12px 14px 10px;box-sizing:border-box;border-radius:24px;background:rgba(15,30,61,.82);border:2px solid rgba(224,174,74,.7);opacity:0;transform:translateY(8px);transition:opacity .2s,transform .2s;pointer-events:none}
#g91.st #g109St{opacity:1;transform:none}
#g109St p{margin:0 0 8px;text-align:center;font:900 11px Nunito,system-ui;letter-spacing:.04em}
#g109St .tr{position:relative;height:26px;border-radius:13px;background:linear-gradient(90deg,#e5484d 0%,#f5b23b var(--a),#5DB98A var(--a),#5DB98A var(--b),#f5b23b var(--b),#e5484d 100%)}
#g109St .zn{position:absolute;top:-6px;bottom:-6px;left:var(--a);width:calc(var(--b) - var(--a));border:2px solid #b8ffd8;border-radius:10px;box-shadow:0 0 14px #5DB98A;box-sizing:border-box}
#g109St .cu{position:absolute;top:-8px;width:6px;height:42px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 12px #fff}
#g109St .tl{position:absolute;top:6px;height:14px;border-radius:7px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.55))}
#g109St .lb{position:relative;height:14px;margin-top:8px;font:900 10px Nunito,system-ui}
#g109St .lb i{font-style:normal;position:absolute;top:0;white-space:nowrap}#g109St .lb .a{left:0}#g109St .lb .b{left:calc((var(--a) + var(--b))/2);transform:translateX(-50%)}#g109St .lb .c{right:0}#g109St .lb .a{color:#ffb3b3}#g109St .lb .b{color:#b8ffd8}#g109St .lb .c{color:#ffd28a}
#g109St.ok{border-color:#5DB98A}#g109St.bad{border-color:#e5484d}
.g109b{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 210px);width:58px;height:58px;border-radius:50%;pointer-events:auto;touch-action:none;border:2px solid rgba(255,255,255,.55);background:rgba(15,30,61,.72);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 9px Nunito,system-ui;padding:0;-webkit-user-select:none;user-select:none;transition:opacity .2s}
.g109b span{font-size:22px;line-height:1}.g109b.on{background:#E0AE4A;color:#2a1a00}
#g109Cam{right:18px}#g109Crv{left:18px}#g109Crv b{font:400 15px 'Lilita One',system-ui;line-height:1}
#g109Crv.vide{opacity:.45}
#g91.pre .g109b,#g91.st .g109b,#g91.jp .g109b{opacity:0;pointer-events:none}
#g109Res{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 126px);width:236px;margin-left:-118px;padding:5px 10px 6px;box-sizing:border-box;border-radius:14px;background:rgba(15,30,61,.66);border:1px solid rgba(255,255,255,.2);transition:opacity .25s}
#g91.pre #g109Res,#g91.st #g109Res{opacity:0}
#g109Res .t{display:flex;justify-content:space-between;align-items:baseline;font:900 9.5px Nunito,system-ui;letter-spacing:.05em}
#g109Res .t b{font:900 11px Nunito,system-ui;color:#E0AE4A;letter-spacing:0}
#g109Res .br{position:relative;height:9px;margin-top:4px;border-radius:5px;background:rgba(255,255,255,.14);overflow:hidden}
#g109ResF{position:absolute;left:0;top:0;bottom:0;width:50%;border-radius:5px;background:linear-gradient(90deg,#5DB98A,#9be3b9);transition:width .25s}
#g109ResF.o{background:linear-gradient(90deg,#f5b23b,#ffd28a)}#g109ResF.r{background:linear-gradient(90deg,#e5484d,#ff8a8d)}
#g109ResA{font-style:normal;margin-left:4px}#g109ResA.up{color:#9be3b9}#g109ResA.dn{color:#ff8a8d}`;
  document.head.appendChild(st);
  const d=document.createElement('div');d.id='g109';d.style.cssText='position:absolute;inset:0;pointer-events:none';
  d.innerHTML=`<div id="g109St"><p>APPUIE QUAND LE CURSEUR ENTRE DANS LE VERT</p><div class="tr"><i class="tl" id="g109Tl"></i><i class="zn"></i><i class="cu" id="g109Cu"></i></div><div class="lb"><i class="a">TROP TÔT</i><i class="b">PORTES</i><i class="c">TROP TARD</i></div></div>
<button id="g109Crv" class="g109b"><span>🏇</span><b id="g109CrN">10</b>cravache</button>
<button id="g109Cam" class="g109b"><span>🎥</span>vue</button>
<div id="g109Res"><div class="t"><span>RÉSERVE FIN DE COURSE<i id="g109ResA"></i></span><b id="g109ResT"></b></div><div class="br"><i id="g109ResF"></i></div></div>`;
  u.appendChild(d);
  const dl=document.getElementById('g91Dial');
  const tap=(id,f)=>{const b=document.getElementById(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.classList.add('on');f();setTimeout(()=>b.classList.remove('on'),160);});};
  tap('g109Cam',g109Cam);tap('g109Crv',()=>{try{cravache();}catch(_){}});
  /* zone verte = départ canon : de 0,15 s avant l'ouverture à 0,25 s après */
  const S=document.getElementById('g109St');S.style.setProperty('--a',(G109.za*100)+'%');S.style.setProperty('--b',(G109.zb*100)+'%');
  G109.ui=1;}
{const o=gal91UI;gal91UI=function(u){const r=o.apply(this,arguments);try{g109UI();}catch(e){console.warn('g109',e);}return r;};}

/* position du curseur : la zone verte (départ canon, de 0,15 s avant l'ouverture à 0,25 s après) est élargie au milieu de la barre, le curseur accélère ensuite */
function g109X(g){const a=(3-0.15)/GAL_SG,b=(3+0.25)/GAL_SG,A=G109.za,B=G109.zb;return g<=a?g/a*A:g<=b?A+(g-a)/(b-a)*(B-A):B+(g-b)/(1-b)*(1-B);}
function g109Hud(){if(!G||!G.gal||!G109.ui)return;const p=G.player;if(!p)return;const $=id=>document.getElementById(id);
  const u=$('g91'),st=u&&u.classList.contains('st'),dl=$('g91Dial');if(dl)dl.classList.toggle('g109h',!!st);
  if(st){let g=GAL.sPress!=null?(3-GAL.sPress)/GAL_SG:galStartG();g=g109X(Math.max(0,Math.min(1,g)));const c=$('g109Cu'),t=$('g109Tl');if(c)c.style.left=(g*100).toFixed(1)+'%';if(t){t.style.left=Math.max(0,g-0.22)*100+'%';t.style.width=Math.min(g,0.22)*100+'%';}
    const S=$('g109St');if(S&&GAL.sPress!=null){const e=GAL.sPress;S.className=(e>=-0.25&&e<=0.15)?'ok':'bad';}}
  const E=G.ess,n=Math.max(0,G109.crMax-((E&&E.crN)||0)),cn=$('g109CrN');if(cn&&cn.textContent!==String(n)){cn.textContent=String(n);$('g109Crv').classList.toggle('vide',n===0);}
  /* réserve : combien de mètres de sprint il reste (au rythme actuel de la dépense) */
  const sE=Math.max(0,Math.min(100,GAL.sE||0)),f=$('g109ResF');if(f){f.style.width=sE.toFixed(0)+'%';f.className=sE<25?'r':sE<50?'o':'';}
  const v=Math.max(14,(p.speed||15)*1.06),m=Math.round(sE/GAL_E.drain*v/10)*10,rem=G.D-p.d,T=$('g109ResT');
  const txt=rem<=400&&!p.finished&&m>=rem?'jusqu’au poteau':'≈ '+m+' m';if(T&&T.textContent!==txt)T.textContent=txt;
  const A=$('g109ResA');if(A){const d=GAL.sEd||0,k=d>0.3?'up':d<-0.3?'dn':'';const s=k==='up'?' ▲':k==='dn'?' ▼':'';if(A.textContent!==s){A.textContent=s;A.className=k;}}}
{const o=gal91Hud;gal91Hud=function(){const r=o.apply(this,arguments);try{g109Hud();}catch(e){}return r;};}

/* v116 : les deux mains rapprochées au milieu (mains du trot, bien visibles), POUSSER plus petit juste au-dessus,
   cravache et vue en bas sur les côtés ; la zone de saut rétrécit avec la fatigue */
G109.hx=46;/* écart d'une main au milieu de l'écran, en px */
{const o=drawRein;drawRein=function(ob,pull,op){if(G&&G.gal)op=GAL.camB?0.35:0.97;return o(ob,pull,op);};}
function g116UI(){if(document.getElementById('g116css'))return;const st=document.createElement('style');st.id='g116css';const H=G109.hx;st.textContent=`
html body.galr .rein{width:min(30vw,150px)!important;opacity:1}
html body.galr #svL{left:calc(50% - ${H}px - .56 * min(30vw,150px))!important}
html body.galr #svR{right:calc(50% - ${H}px - .56 * min(30vw,150px))!important}
#g91 .g91r{width:118px!important;bottom:calc(env(safe-area-inset-bottom) + 4px)!important;transform:none!important}
#g91 .g91r.l{left:calc(50% - ${H}px - 84px)!important}
#g91 .g91r.r{right:calc(50% - ${H}px - 84px)!important;left:auto!important}
#g91 .g91r small{display:none!important}
#g91Push{bottom:calc(env(safe-area-inset-bottom) + 150px)!important;transform:translateX(-50%) scale(.58)!important;transform-origin:50% 100%}
#g91Fr{bottom:calc(env(safe-area-inset-bottom) + 132px)!important}
.g109b{bottom:calc(env(safe-area-inset-bottom) + 30px)!important}
#g109Crv{left:12px!important}#g109Cam{right:12px!important}`;document.head.appendChild(st);}
{const o=gal91UI;gal91UI=function(u){const r=o.apply(this,arguments);try{g116UI();}catch(e){console.warn('g116',e);}return r;};}

/* saut : la zone verte se réduit au fil du parcours si le cheval s'épuise ; un cheval bien ménagé garde sa lucidité */
function g116JK(){const p=G&&G.player;if(!p||!G.D)return 1;const pr=Math.max(0,Math.min(1,p.d/G.D)),E=p.E==null?100:p.E,
  fr=Math.max(0,Math.min(1,(E-35)/50))*0.6+Math.max(0,Math.min(1,(GAL.sE||0)/60))*0.4;return Math.max(0.5,1-0.55*pr*(1-fr));}
{const o=galJumpPress;galJumpPress=function(){const k=g116JK(),t=GAL.jtt;if(k<1&&t!=null)GAL.jtt=t/k;try{return o.apply(this,arguments);}finally{GAL.jtt=t;}};}
{const o=gal91Hud;gal91Hud=function(){const r=o.apply(this,arguments);try{const p=G.player;if(G.gal&&mode==='run'&&GAL.sDone&&GAL.jArm&&p&&!p.dq&&!p.finished){const k=g116JK();
  const wm=(1+0.6*(1-input.pace))*(GAL.easy?1.3:1)*k,zl=1-0.22*wm/1.5,zw=0.22*wm/1.5,A=x=>Math.PI*(1-Math.max(0,Math.min(1,x))),P=x=>[145+120*Math.cos(A(x)),125-120*Math.sin(A(x))];
  const zn=document.getElementById('g91Zn');if(zn){const [x0,y0]=P(Math.max(0,zl)),[x1,y1]=P(Math.min(1,zl+zw));zn.setAttribute('d',`M${x0.toFixed(1)} ${y0.toFixed(1)} A120 120 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`);zn.dataset.k='';}
  const tt=document.getElementById('g91DialT');if(tt&&GAL.jq==null&&k<0.85)tt.textContent='IL FATIGUE : ZONE PLUS PETITE';}}catch(e){}return r;};}
try{GAL_VER='v116';}catch(e){}
