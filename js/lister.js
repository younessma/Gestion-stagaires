/* lister.js : affiche code, nom, prénom, moyenne et l'effectif total */
"use strict";

function listerStagiaires() {
  const ctx = chargerContexte("messages");
  if (ctx === null) return;

  const tab = ctx.stagiaires;
  const zone = document.getElementById("resultat");

  if (tab.length === 0) {
    afficherMessage("messages", "Aucun stagiaire enregistré pour le moment.", "info");
  } else {
    const lignes = tab.map(function (s) {
      return [s.code, s.nom, s.prenom, formaterMoyenne(calculerMoyenne(s))];
    });
    zone.appendChild(creerTableau(["Code", "Nom", "Prénom", "Moyenne"], lignes));
  }

  const effectif = document.createElement("p");
  effectif.className = "fw-bold";
  effectif.textContent = "Effectif total : " + tab.length + " / " + MAX;
  zone.appendChild(effectif);
}

listerStagiaires();
