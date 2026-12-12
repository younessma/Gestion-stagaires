/* rechercher.js : recherche par code, nom ou prénom (affiche tous les résultats) */
"use strict";

function rechercherStagiaires() {
  const ctx = chargerContexte("messages");
  if (ctx === null) return;

  const tab = ctx.stagiaires;
  if (tab.length === 0) {
    afficherMessage("messages", "Aucun stagiaire enregistré : recherche impossible.", "info");
    return;
  }

  const terme = demanderTexteObligatoire("Rechercher par code, nom ou prénom :");
  if (terme === null) { afficherAnnulation("messages"); return; }

  const t = normaliser(terme);
  const resultats = tab.filter(function (s) {
    return normaliser(s.code).includes(t) ||
           normaliser(s.nom).includes(t) ||
           normaliser(s.prenom).includes(t);
  });

  if (resultats.length === 0) {
    afficherMessage("messages", "Aucun résultat pour « " + terme + " ».", "warning");
    return;
  }

  afficherMessage("messages", resultats.length + " résultat(s) pour « " + terme + " ».", "success");
  const lignes = resultats.map(function (s) {
    return [s.code, s.nom, s.prenom, formaterMoyenne(calculerMoyenne(s))];
  });
  document.getElementById("resultat").appendChild(creerTableau(["Code", "Nom", "Prénom", "Moyenne"], lignes));
}

rechercherStagiaires();
