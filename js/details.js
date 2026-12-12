/* details.js : fiche complète d'un stagiaire (notes, moyenne, décision, mention, min, max) */
"use strict";

function afficherDetails() {
  const ctx = chargerContexte("messages");
  if (ctx === null) return;

  const tab = ctx.stagiaires;
  if (tab.length === 0) {
    afficherMessage("messages", "Aucun stagiaire enregistré.", "info");
    return;
  }

  const code = demanderTexteObligatoire("Code du stagiaire :");
  if (code === null) { afficherAnnulation("messages"); return; }

  const i = trouverIndex(code, tab);
  if (i === -1) {
    afficherMessage("messages", "Aucun stagiaire avec le code « " + code + " ».", "warning");
    return;
  }
  document.getElementById("resultat").appendChild(creerFiche(tab[i], true));
}

afficherDetails();
