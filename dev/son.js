/* Son du jeu (version de test, trot et galop).
   dev/index.html insère ce fichier dans le jeu, juste avant le lancement de la boucle : il a donc
   accès à ses fonctions et n'oblige pas à refaire le patch tm1..tm4.
   Il coupe les anciens bruitages et toutes les voix. Aucune musique n'est jouée par le jeu aujourd'hui (celle du menu n'est appelée nulle part). */
{
const rien=()=>{};
// anciens bruitages : alerte, cravache, sabots, souffle, harnais, rênes, roues, foule
sfx=nz=hoofHit=snort=clink=trotLoad=hoofTick=rien;
// voix : speaker enregistré, voix de synthèse
voxLoad=voxPlay=say=comSay=rien;
// tutoriel : muet, les pages avancent au rythme de la lecture
ttSpeak=(txt,fin)=>{if(fin)ttTimer=setTimeout(fin,Math.max(7000,txt.length*65));};
const b=document.getElementById('ttVoice');if(b)b.style.display='none';
updateAudio=rien;
}
