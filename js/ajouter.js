/* ajouter.js : saisie, contrôle et enregistrement d'un stagiaire.
   Toutes les saisies sont faites AVANT la sauvegarde : une annulation
   ne laisse donc jamais d'enregistrement partiel. */
"use strict";

function ajouterStagiaire() {
  const ctx = chargerContexte("messages");
  if (ctx === null) return;

  const tab = ctx.stagiaires;
  const nbrNotes = ctx.nbrNotes;

  if (tab.length >= MAX) {
    afficherMessage("messages", "Groupe complet : " + MAX + " stagiaires maximum. Ajout impossible.", "warning");
    return;
  }

  const code = demanderCodeNouveau("Code du stagiaire (ex. ST01) :", tab);
  if (code === null) { afficherAnnulation("messages"); return; }

  const nom = demanderTexteObligatoire("Nom :");
  if (nom === null) { afficherAnnulation("messages"); return; }

  const prenom = demanderTexteObligatoire("Prénom :");
  if (prenom === null) { afficherAnnulation("messages"); return; }

  const notes = [];
  for (let i = 1; i <= nbrNotes; i++) {
    const note = demanderNote("Note " + i + " / " + nbrNotes + " (entre " + NOTE_MIN + " et " + NOTE_MAX + ") :");
    if (note === null) { afficherAnnulation("messages"); return; }
    notes.push(note);
  }

  const nouveau = { code: code, nom: nom, prenom: prenom, notes: notes };
  const copie = tab.concat([nouveau]); // le tableau d'origine reste intact

  if (!sauvegarderStagiaires(copie)) {
    afficherMessage("messages", "Erreur de stockage : le stagiaire n'a pas été enregistré.", "danger");
    return;
  }

  afficherMessage("messages", "Stagiaire ajouté et enregistré avec succès. Effectif : " + copie.length + " / " + MAX + ".", "success");
  const zone = document.getElementById("resultat");
  zone.appendChild(creerTitre("Stagiaire ajouté"));
  zone.appendChild(creerFiche(nouveau, false));
}

ajouterStagiaire();
