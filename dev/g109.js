/* Galop v115-v117 : commandes de course (version de test).
   dev/index.html insère ce fichier dans le jeu juste avant le lancement de la boucle, comme hippo.js et son.js :
   il a accès aux fonctions du jeu et n'oblige pas à refaire le patch tm1..tm4.
   - Départ : barre de visée (proposition A de Figma) à la place du cadran rond.
   - Une seule caméra : un bouton près des rênes, chaque appui passe à la vue suivante (dont une vue près des rênes).
   - Cravache visible : 10 coups par course, utilisable partout, chaque coup coûte un peu de réserve.
   - Réserve de fin de course : baisse quand il pousse, remonte quand il est caché ou qu'il attend. */
var G109={za:0.56,zb:0.74,crMax:4,crE:4,cams:[0,1,2,3],names:{0:'Près des rênes',1:'Derrière ton cheval',2:'Plus haut',3:'De côté (télé)',b:'Arrière'}};
try{GJV[0]=-0.5;GJV[1]=3.15;GJV[2]=14;GJV[3]=0.3;GAL_CAMN[0]='Près des rênes';}catch(e){}

/* vraies rênes comme au trot : on redessine les rênes du trot avec la traction des rênes du galop */
{const o=drawRein;drawRein=function(ob,pull,op){if(G&&G.gal){const v=ob===reins['#svL']?(GAL.rL||0):(GAL.rR||0);ob.g109=(ob.g109||0)+(v-(ob.g109||0))*0.35;pull=ob.g109;}return o(ob,pull,op);};}
/* cravache : en galop, 10 coups, à tout moment de la course */
{const o=cravache;cravache=function(){if(!G||!G.gal)return o.apply(this,arguments);
  if(!G.essai||mode!=='run'||G.paused)return;const p=G.player,E=G.ess;if(!p||p.finished||p.dq||!E)return;E.crN=E.crN||0;
  if(E.crN>=G109.crMax){try{once('cr_max9','Règlement : 4 coups de cravache maximum','red',1400,3);}catch(_){}buzz(6);return;}
  if((p.crCd||0)>G.t)return;E.crN++;p.crCd=G.t+CRAV.cd;if((p.E!=null&&p.E<15)||GAL.sE<3){p.whip=1.0;p.whips=(p.whips||0)+1;GAL.crT=0.25;try{toast('Il ne progresse plus : la cravache ne sert à rien','red',1500);}catch(_){}buzz(10);return;}p.wT=0;p.whip=1.0;p.whips=(p.whips||0)+1;p.wS=(p.wS||0)+0.55;p.E=Math.max(0,p.E-0.8);E.crFx=0.35;E.wFx=0.7;
  GAL.crT=0.25;GAL.sE=Math.max(0,GAL.sE-G109.crE);buzz([18,30,18]);};}

/* réserve : caché derrière un cheval, elle remonte aussi hors de sa place préférée */
/* calé derrière un cheval : c'est lui qui donne le tempo. Pousser ne coûte rien, la poussée part dès que la voie est libre */
function galCale(p){const a=aheadOf(p),gp=a?a.d-p.d:1e9,g0=galGap();GAL.calA=a;GAL.calG=gp-g0;return !!a&&!a.finished&&GAL.calG<(GAL.cal?1.6:.45);}
{const o=galControl;galControl=function(dt){const e0=GAL.sE,i0=input.pace;o(dt);try{const p=G.player,run=mode==='run'&&GAL.sDone;GAL.cal=!!(run&&G.gal&&p&&!p.finished&&!p.dq&&GAL.spr&&galCale(p));
  if(GAL.cal){GAL.spr=false;const t=Math.max(.15,Math.min(1,effFor(p,GAL.calA.speed+Math.max(0,GAL.calG-.2)*1.2)));
    GAL.sE=effFor(p,GAL.calA.speed)>GAL_E.cruise+.12?e0:Math.min(100,e0+(GAL.inZ?GAL_E.fill+(p.shel?GAL_E.draft:0):GAL_E.out)*dt);
    input.pace=i0+(t-i0)*Math.min(1,dt*2.2);p.dem=input.lastW=input.pace;p.recIn=.3;GAL.cad=0;}}catch(e){}};}
{const o=gal91Say;gal91Say=function(p,run,rem){return GAL.cal&&run&&!(GAL.crT>0)&&!GAL.jArm?['Il suit : décale-toi pour doubler','o']:o.apply(this,arguments);};}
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
<button id="g109Crv" class="g109b"><span>🏇</span><b id="g109CrN">4</b>cravache</button>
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
  const E=G.ess,n=Math.max(0,G109.crMax-((E&&E.crN)||0)),cn=$('g109CrN');if(cn)$('g109Crv').classList.toggle('vide',n===0);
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

/* v117 : les nouvelles mains du trot (gants noirs en 3D, rênes noires, boucle) en galop, rapprochées au milieu ;
   les rênes dessinées en SVG (anciennes mains) restent cachées en galop */
G109.ox=0.25;/* écart des mains : part de la demi-largeur de l'écran (0,55 au trot) */
{const o=ovRender;ovRender=function(dt){if(!(G&&G.gal))return o(dt);if(!(mode==='run'||mode==='count'||mode==='end'))return;if(GAL.camB||G.ecam===3)return;const p=G.player;if(!p||p.finished||p.dq)return;
  const O=ovBuild();if(!O)return;const w=renderer.domElement.clientWidth||innerWidth,hgt=renderer.domElement.clientHeight||innerHeight,por=w<hgt;O.cam.aspect=w/hgt;O.cam.updateProjectionMatrix();
  const ph=p.phase||0,bob=Math.sin(ph*2)*0.012,V=(x,y,z)=>new THREE.Vector3(x,y,z);O.upM.emissive.setRGB(0.1,0.1,0.11);if(O.whip)O.whip.visible=false;
  const tgt=[GAL.rL||0,GAL.rR||0];
  O.hands.forEach((H,i)=>{const s=i?1:-1;O.pull[i]+=(tgt[i]-O.pull[i])*Math.min(1,(dt||0.016)*12);const k=O.pull[i];
    const z=-2,hh=Math.tan(25*Math.PI/180)*2,hw=hh*O.cam.aspect,kk=por?Math.min(0.3,hw*0.7):Math.min(0.46,hh*0.5),gx=s*((por?G109.ox:0.2)*hw),gy=(por?-0.84:-1.08)*hh+0.8*kk;
    H.h.scale.setScalar(kk);H.h.position.set(gx-s*0.04*k*kk,gy-0.12*k*kk+bob*kk,z+0.18*k);H.h.rotation.set(0.12*k,0,0);H.h.updateMatrixWorld();
    const T=H.h.localToWorld(H.top.clone()),A0=V(T.x+s*0.02*kk,T.y+0.62*kk,T.z-0.2),sag=(1-Math.min(1,k*1.5))*0.06*kk;
    const pts=ovRib(H.up,A0,V(A0.x-s*sag,A0.y-0.2*kk,A0.z),V(T.x-s*sag*0.6,T.y+0.18*kk,T.z),T,0.1*kk);
    const bp=pts[14],bq=pts[15];H.bk.position.copy(bp);H.bk.position.z+=0.012;H.bk.rotation.set(0,0,Math.atan2(bq.y-bp.y,bq.x-bp.x)-Math.PI/2);H.bk.scale.setScalar(kk);});
  const ac=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(O.S,O.cam);renderer.autoClear=ac;};}

/* v117 : écran de course d'après le modèle de l'utilisateur : position et distance, énergie / fatigue / vitesse,
   état du cheval, chrono, écart avec le leader, bouton caméra en haut à droite, cravache n/4 en bas à gauche */
const G117={};
function g117UI(){const u=document.getElementById('g91');if(!u||document.getElementById('g117'))return;const st=document.createElement('style');st.textContent=`
#g91Top,#g109Res,#galOrd{display:none!important}
#g91 #g91Say{display:none!important}
html body #galBan{top:calc(env(safe-area-inset-top) + 236px)!important;margin-top:0!important}html body #galHint{top:calc(env(safe-area-inset-top) + 236px)!important;margin-top:0!important}
#g117{position:absolute;left:0;right:0;top:0;pointer-events:none;color:#fff;font-family:Nunito,system-ui;transition:opacity .25s}
#g91.pre #g117,#g91.st #g117 .ln2{opacity:0}
#g117 .pn{position:absolute;background:rgba(15,30,61,.78);border:1px solid rgba(255,255,255,.22);border-radius:14px;box-sizing:border-box}
#g117 .pd{left:8px;right:60px;top:calc(env(safe-area-inset-top) + 8px);height:50px;display:flex;align-items:center}
#g117 .pd>div{flex:1;display:flex;align-items:center;gap:6px;padding:0 7px;white-space:nowrap}#g117 .pd>div+div{border-left:1px solid rgba(255,255,255,.25)}
#g117 .pd i{font-style:normal;font-size:17px}#g117 .pd small{display:block;font:800 10px Nunito;opacity:.85}#g117 .pd b{display:block;font:400 18px/1 'Lilita One',system-ui}
#g117 .pd b sub{font:400 13px 'Lilita One';opacity:.8;vertical-align:baseline}
#g117 .bars{left:8px;width:calc(100% - 128px);top:calc(env(safe-area-inset-top) + 64px);padding:5px 9px}
#g117 .br{display:flex;align-items:center;gap:6px;height:21px;font:900 11.5px Nunito}#g117 .br+.br{border-top:1px solid rgba(255,255,255,.12)}
#g117 .br i{font-style:normal;width:16px;text-align:center;font-size:13px}#g117 .br span{width:52px}#g117 .br u{flex:1;height:9px;border-radius:5px;background:rgba(0,0,0,.45);overflow:hidden;text-decoration:none}
#g117 .br u em{display:block;height:100%;border-radius:5px;width:50%;transition:width .2s}#g117 .br b{width:58px;text-align:right;font:900 11.5px Nunito}
#g117E{background:linear-gradient(90deg,#3fae4c,#7be36a)}#g117F{background:linear-gradient(90deg,#e0741f,#f5b23b)}#g117V{background:linear-gradient(90deg,#2b7fd6,#4fb3ff)}
#g117 .ec{right:8px;width:112px;height:36px;text-align:center;padding-top:3px;top:calc(env(safe-area-inset-top) + 94px)}
#g117 .ec small{display:block;font:800 9.5px Nunito;opacity:.85}#g117 .ec b{display:block;font:900 13.5px Nunito}
#g117 .g7e{left:8px;top:calc(env(safe-area-inset-top) + 142px);display:flex;align-items:center;gap:8px;padding:5px 12px 5px 9px;max-width:calc(100% - 92px)}
#g117 .g7e i{font-style:normal;font-size:20px}#g117 .g7e small{display:block;font:800 9.5px Nunito;opacity:.85}#g117 .g7e b{display:block;font:900 13px Nunito;white-space:nowrap}
#g117 .g7e.g7g b{color:#9be3b9}#g117 .g7e.g7o b{color:#ffd28a}#g117 .g7e.g7r b{color:#ff9a9a}#g117 .g7e.g7p b{color:#ffc2dc}
#g109Cam{top:calc(env(safe-area-inset-top) + 142px)!important;bottom:auto!important;right:8px!important;width:64px!important;height:52px!important;border-radius:14px!important}
#g109Crv{width:72px!important;height:72px!important}#g109Crv svg{width:34px;height:30px}#g109Crv b{font:900 11px Nunito!important;color:#E0AE4A}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='g117';d.innerHTML=`<div class="pn pd"><div><i>🏆</i><span><small>Position</small><b id="g117P">-</b></span></div><div><i>🏁</i><span><small>Distance</small><b id="g117D">-</b></span></div><div><i>⏱</i><span><small>Chrono</small><b id="g117C">0:00.0</b></span></div></div>
<div class="pn bars ln2"><div class="br"><i>⚡</i><span>Énergie</span><u><em id="g117E"></em></u><b id="g117Et">-</b></div><div class="br"><i>❤️</i><span>Fatigue</span><u><em id="g117F"></em></u><b id="g117Ft">-</b></div><div class="br"><i>⏲</i><span>Vitesse</span><u><em id="g117V"></em></u><b id="g117Vt">-</b></div></div>
<div class="pn ec ln2"><small>Écart leader</small><b id="g117G">-</b></div>
<div class="pn g7e ln2" id="g117S"><i>🐎</i><span><small>État du cheval</small><b id="g117St">-</b></span></div>`;u.appendChild(d);
  const cv=document.getElementById('g109Crv');if(cv)cv.innerHTML=`<svg viewBox="0 0 34 30"><path d="M4 26 L22 8" stroke="#6b4423" stroke-width="4" stroke-linecap="round"/><path d="M4 26 L9 21" stroke="#2a1a0e" stroke-width="5" stroke-linecap="round"/><path d="M22 8 Q27 2 30 6 Q32 10 27 12" fill="none" stroke="#1b1b1b" stroke-width="2.4" stroke-linecap="round"/></svg>Cravache<b id="g109CrN">(4/4)</b>`;
  G117.ui=1;}
{const o=gal91UI;gal91UI=function(u){const r=o.apply(this,arguments);try{g117UI();}catch(e){console.warn('g117',e);}return r;};}
function g117Fmt(t){t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1);}
function g117Hud(){if(!G||!G.gal||!G117.ui)return;const p=G.player;if(!p)return;const $=id=>document.getElementById(id),set=(id,v)=>{const e=$(id);if(e&&e.textContent!==v)e.textContent=v;};
  const hs=G.horses.filter(h=>!h.dq),srt=hs.slice().sort((a,b)=>(b.finished?1e6-(b.ft||0):b.d)-(a.finished?1e6-(a.ft||0):a.d)),rk=srt.indexOf(p)+1;
  const P=$('g117P');if(P){const v=rk+'<sub> / '+hs.length+'</sub>';if(P.innerHTML!==v)P.innerHTML=v;}
  const rem=Math.max(0,G.D-p.d);set('g117D',(Math.round(rem/10)*10).toLocaleString('fr-FR')+' m');
  const en=Math.max(0,Math.min(100,GAL.sE||0)),fa=Math.max(0,Math.min(100,100-(p.E==null?100:p.E))),kmh=(p.speed||0)*3.6;
  const w=(id,f)=>{const e=$(id);if(e)e.style.width=(f*100).toFixed(1)+'%';};w('g117E',en/100);w('g117F',fa/100);w('g117V',Math.min(1,kmh/72));
  set('g117Et',Math.round(en)+' %');set('g117Ft',Math.round(fa)+' %');set('g117Vt',kmh.toFixed(1).replace('.',',')+' km/h');
  if(mode==='run'||mode==='end')set('g117C',g117Fmt(p.finished&&p.ft?p.ft:G.t));
  {const ld=srt[0],v=Math.max(4,p.speed||0);let t;if(ld===p){const s2=srt[1];t=s2?'en tête (+'+((p.d-s2.d)/v).toFixed(1).replace('.',',')+' s)':'en tête';}else t='+ '+((ld.d-p.d)/v).toFixed(1).replace('.',',')+' s';set('g117G',t);}
  {let x=['',''];try{x=gal91Say(p,mode==='run',rem);}catch(_){}let t=x[0],c=x[1];if(!t){t=mode==='count'?'Prêt pour le départ':'Bon rythme';c='g';}const S=$('g117S');if(S){const k='pn g7e ln2 '+'g7'+({g:'g',v:'g',o:'o',r:'r',p:'p',b:'g'}[c]||'g');if(S.className!==k)S.className=k;}set('g117St',t);}
  for(const id of ['galHint','galBan']){const e=$(id);if(e&&!e.dataset.g7){e.dataset.g7=1;e.style.setProperty('top','calc(env(safe-area-inset-top) + 196px)','important');e.style.setProperty('margin-top','0','important');}}
  {const n=Math.max(0,G109.crMax-((G.ess&&G.ess.crN)||0));set('g109CrN','('+n+'/'+G109.crMax+')');}}
{const o=gal91Hud;gal91Hud=function(){const r=o.apply(this,arguments);try{g117Hud();g153Tick();if(G109.camLong)G109.camLong();}catch(e){}return r;};}

/* v118 : rênes plus sensibles (toucher une main suffit, glisser vers le bas tire plus), zones larges sous POUSSER ;
   les deux rênes ensemble retiennent un peu ; caméra : appui court = vue suivante, appui long = regarder derrière ;
   cravache en haut à gauche, à la hauteur de la caméra */
G109.r0=0.55;G109.rpx=45;
function g118UI(){if(document.getElementById('g118css'))return;const st=document.createElement('style');st.id='g118css';st.textContent=`
#g91 .g91r{height:148px!important;bottom:0!important;width:auto!important}
#g91 .g91r.l{left:0!important;right:calc(50% + 4px)!important}
#g91 .g91r.r{right:0!important;left:calc(50% + 4px)!important}
#g109Crv{top:calc(env(safe-area-inset-top) + 142px)!important;bottom:auto!important;left:8px!important;width:64px!important;height:52px!important;border-radius:14px!important}
#g109Crv svg{width:26px!important;height:20px!important}#g109Crv b{font-size:10px!important}
#g117 .g7e{left:80px!important;max-width:calc(100% - 160px)!important}
#g91 .g91r.on::after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 70%,rgba(255,255,255,.10),rgba(255,255,255,0) 70%);pointer-events:none}`;document.head.appendChild(st);
  for(const [id,k] of [['g91RL','rL'],['g91RR','rR']]){const r=document.getElementById(id);if(!r)continue;let S=null;
    r.addEventListener('pointerdown',e=>{S={id:e.pointerId,y:e.clientY};GAL[k]=G109.r0;});
    r.addEventListener('pointermove',e=>{if(!S||e.pointerId!==S.id)return;const dy=e.clientY-S.y;GAL[k]=Math.max(0.3,Math.min(1,G109.r0+dy/G109.rpx*(1-G109.r0)));});
    const end=e=>{if(S&&e.pointerId===S.id)S=null;};r.addEventListener('pointerup',end);r.addEventListener('pointercancel',end);}
  {const h=document.getElementById('g91Help');if(h)h.textContent='Touche une main pour tourner (glisse vers le bas pour tirer plus) · les deux mains = retenir';}
  const ob=document.getElementById('g109Cam');if(ob){const b=ob.cloneNode(true);ob.replaceWith(b);let T=null,lg=false;
    const back=on=>{GAL.camB=on;lookBack=on;try{sweep=on?1:0;camInit=false;}catch(_){}};
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('on');lg=false;T=Date.now();});
    G109.camLong=()=>{if(T&&!lg&&Date.now()-T>320){lg=true;back(true);buzz(8);}};
    const up=e=>{b.classList.remove('on');if(!T)return;G109.camLong();if(lg){back(false);lg=false;}else g109Cam();T=null;};
    b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);}}
{const o=gal91UI;gal91UI=function(u){const r=o.apply(this,arguments);try{g118UI();}catch(e){console.warn('g118',e);}return r;};}
/* les deux rênes : retenir un peu plus fort (jamais accélérer) */
{const o=galControl;galControl=function(dt){o(dt);try{const p=G.player;if(G.gal&&mode==='run'&&GAL.sDone&&p&&!p.finished&&Math.min(GAL.rL||0,GAL.rR||0)>0.4&&!GAL.spr){p.speed=Math.max(0,p.speed-0.9*dt);}}catch(e){}};}

/* v128 : la zone tactile de chaque rêne monte jusqu'en haut des mains (on touchait la main au-dessus de la zone, sans effet) ;
   POUSSER reste devant les zones ; cravache et caméra juste au-dessus des rênes, sur les côtés */
function g128UI(){if(document.getElementById('g128css'))return;const st=document.createElement('style');st.id='g128css';st.textContent=`
#g91 .g91r{height:250px!important;z-index:1}
#g91Push{z-index:3}
#g109Crv,#g109Cam{top:auto!important;bottom:calc(env(safe-area-inset-bottom) + 258px)!important;z-index:4}
#g117 .g7e{left:8px!important;max-width:calc(100% - 136px)!important}`;document.head.appendChild(st);}
{const o=gal91UI;gal91UI=function(u){const r=o.apply(this,arguments);try{g128UI();}catch(e){console.warn('g128',e);}return r;};}

/* v153 : 18 stalles de départ au galop, même quand le champ est plus petit (les stalles en trop restent vides),
   la première à 1,50 m de la corde ; largeur d'une stalle = ce que permet la piste (2 m au plus) */
var G153={n:18,lice:1.5,max:1.21,marge:1.0};/* max = écart entre deux stalles avant la v153 (2,0 × 0,605) */
{const o=buildStalls;buildStalls=function(hs){if(!((typeof HMG!=="undefined"&&HMG)&&hs&&hs.length))return o(hs);
  try{const ys=hs.map(h=>h.laneY).sort((a,b)=>a-b),stp=(ys.length>1?(ys[ys.length-1]-ys[0])/(ys.length-1):0)||0.605,all=hs.slice();
    const w=Math.max(0.95,Math.min(G153.max,(TRACK_W-G153.lice-G153.marge)/G153.n));GAL_LWS=w/stp;LW=GAL_LWS;G._roG=null;
    for(let i=hs.length;i<G153.n;i++)all.push({laneY:ys[ys.length-1]+(i-hs.length+1)*stp,num:i+1,vide:1});
    G153.w=w;G153.stp=stp;const g=o(all);g.userData.g153=hs.length;return g;}catch(e){console.warn('g153',e);return o(hs);}};}
/* stalles vides : pas d'ombre portée (moins de rendu au départ) */
function g153Tick(){const S=G&&G.stalls;if(!S||!S.userData.g153||S.userData.g153ok)return;const k=S.userData.g153;let n=0;
  S.children.forEach((b,i)=>{if(i<k)return;b.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;n++;}});});if(n)S.userData.g153ok=1;}
{const o=galRO0;galRO0=function(){if(!(typeof HMG!=="undefined"&&HMG)||!G153.w)return o();return G153.lice+G153.w/2;};}
try{GAL_VER='v153';}catch(e){}
