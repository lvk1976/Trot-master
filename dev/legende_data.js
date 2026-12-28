/* Courses de légende : données ajoutées à celles de assets/pda_history.js, pdc_history.js et gp_history.js.
   LGE : éditions en plus, même format [numéro, cheval, place | 'DAI' | null, driver ou jockey (facultatif)], avec leurs sources.
   LGX : compléments d'une édition déjà connue. Clé = course + année. drv = {numéro: driver}, t = temps du vainqueur au kilomètre.
   LGS : casaque portée par un cheval : {c:[couleur 1, couleur 2, couleur 3, manches, toque], d: motif, src}.
   Règle : rien d'inventé. Une information sans source reste absente, et le jeu l'indique. */
window.LGE={};
window.LGX={};
window.LGS={};
