/* Images adaptées à chaque écran et à chaque discipline (version de test).
   dev/index.html insère ce fichier dans le jeu, comme hippo.js : il a accès à ses fonctions. La mise en page est dans affiches.css. */
{
const D='dev/img/aff/',img=n=>D+n+'.webp';
/* discipline -> image : à réutiliser partout où une course est présentée */
window.AFF=t=>img({attele:'trot',trot:'trot',monte:HMG?'plat':'monte',plat:'plat',haies:'haies',steeple:'steeple'}[t]||(HMG?'plat':'trot'));
/* galop : s'il y a de l'obstacle aujourd'hui, l'accueil le montre */
const jourGalop=()=>{try{const T=galDay(dayNum(today())).flatMap(r=>r.L.map(x=>x.t));return T.includes('steeple')?'steeple':T.includes('haies')?'haies':'plat';}catch(e){return 'plat';}};

const titre0=hmTitle;
/* bouton de l'écran titre : le verbe, dans la langue du joueur (sur iPhone plein écran, il est dessiné dans l'affiche titre2027.jpg) */
hmTitle=()=>{const e={en:'Enter',es:'Entrar',it:'Entra',de:'Start'}[LANG]||'Entrer';return titre0().replace('aria-label="Entrée"',`aria-label="${e}" data-txt="${e}"`);};

const univ0=hmUniv;
hmUniv=()=>univ0().replace('dev/img/hm/trot_affiche.jpg',img('trot')).replace('dev/img/hm/galop_affiche.jpg',img('haies'));

const tuiles0=homeTiles;
homeTiles=()=>tuiles0()
  .replace('dev/img/hm/galop_affiche.jpg',img(jourGalop())).replace('dev/img/hm/galop_affiche.jpg',img('plat'))
  .replace('assets/tt_course.jpg',img('trot')).replace('assets/tt_ecurie.jpg',img('ecurie'))
  .replace('assets/tt_piloter.jpg',img(HMG?'gagnant_g':'gagnant_t')).replace('assets/tt_cheval.jpg',img('ventes'));

/* trot, programme du jour : les hippodromes sans photo à eux ne montrent plus tous la même.
   Une réunion de nuit reçoit la photo de nuit, et deux réunions de suite n'ont jamais la même image. */
const CAEN='dev/img/caen.jpg',JOUR=img('trot_jour'),COMMUNES=[CAEN,'dev/img/herbe.jpg',JOUR];
const photo0=venuePhoto;
venuePhoto=v=>{const p=photo0(v);return p===CAEN&&v!=='caen'&&[...v].reduce((a,c)=>a+c.charCodeAt(0),0)%2?JOUR:p;};
const html0=v5HTML;
v5HTML=function(tab){const h=html0.apply(this,arguments);if(HMG||(tab!=='agenda'&&tab!=='reuprop'))return h;let der='';
  return h.replace(/((?:jr-ph|rp-hero)( nuit)?"><img src=")([^"]+)/g,(m,av,nuit,p)=>{
    if(COMMUNES.includes(p))p=nuit?img('trot'):p!==der?p:p===CAEN?JOUR:p===JOUR?CAEN:p;der=p;return av+p;});};

/* image de fond des écrans larges, selon la page ou la course ouverte */
const PAGE={ecurie5:'ecurie',saillies:'ecurie',sapoch:'ecurie',sause:'ecurie',ventes:'ventes',vcarte:'ventes'};
const fond=n=>document.body.style.setProperty('--aff','url("'+new URL(img(n),document.baseURI).href+'")');
const page0=renderApp;
renderApp=function(){fond(PAGE[appTab]||(appTab==='classement'?(HMG?'gagnant_g':'gagnant_t'):HMG?jourGalop():'trot'));return page0.apply(this,arguments);};
const part0=openPartants;
openPartants=function(){const r=cfg.cRace||cfg.cashRace||{};fond(HMG?(r.galT||cfg.galT||'plat'):r.disc==='monte'?'monte':'trot');return part0.apply(this,arguments);};
}
