/* supprimer.js : suppression par code après confirmation (confirm) */
"use strict";

function supprimerStagiaire() {
  const ctx = chargerContexte("messages");
  if (ctx === null) return;

  const tab = ctx.stagiaires;
  if (tab.length === 0) {
    afficherMessage("messages", "Aucun stagiaire enregistré : suppression impossible.", "info");
    return;
  }

  const code = demanderTexteObligatoire("Code du stagiaire à supprimer :");
  if (code === null) { afficherAnnulation("messages"); return; }

  const i = trouverIndex(code, tab);
  if (i === -1) {
    afficherMessage("messages", "Aucun stagiaire avec le code « " + code + " ».", "warning");
    return;
  }
  const cible = tab[i];

  if (!confirm("Supprimer " + cible.nom + " " + cible.prenom + " (" + cible.code + ") ?")) {
    afficherMessage("messages", "Suppression annulée. Aucune donnée n'a été modifiée.", "warning");
    return;
  }

  // Nouveau tableau sans le stagiaire : l'original reste intact si la sauvegarde échoue
  const copie = tab.filter(function (s, index) { return index !== i; });

  if (!sauvegarderStagiaires(copie)) {
    afficherMessage("messages", "Erreur de stockage : la suppression n'a pas été enregistrée.", "danger");
    return;
  }

  afficherMessage("messages", "Stagiaire supprimé avec succès. Effectif : " + copie.length + " / " + MAX + ".", "success");
  const zone = document.getElementById("resultat");
  zone.appendChild(creerTitre("Stagiaire supprimé"));
  zone.appendChild(creerFiche(cible, false));
}

supprimerStagiaire();
