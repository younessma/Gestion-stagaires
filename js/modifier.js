/* modifier.js : modification d'un stagiaire par code.
   - saisie vide  : on conserve l'ancienne valeur
   - FIN          : on conserve les notes restantes
   - annulation   : aucune modification
   Le code (identifiant) n'est pas modifiable.
   On travaille sur une copie : l'original n'est remplacé qu'après une sauvegarde réussie. */
"use strict";

function modifierStagiaire() {
  const ctx = chargerContexte("messages");
  if (ctx === null) return;

  const tab = ctx.stagiaires;
  const nbrNotes = ctx.nbrNotes;
  if (tab.length === 0) {
    afficherMessage("messages", "Aucun stagiaire enregistré : modification impossible.", "info");
    return;
  }

  const code = demanderTexteObligatoire("Code du stagiaire à modifier :");
  if (code === null) { afficherAnnulation("messages"); return; }

  const i = trouverIndex(code, tab);
  if (i === -1) {
    afficherMessage("messages", "Aucun stagiaire avec le code « " + code + " ».", "warning");
    return;
  }
  const ancien = tab[i];

  // Nom et prénom : vide = conserver
  const saisieNom = prompt("Nom (actuel : " + ancien.nom + ")\nLaisser vide pour conserver :");
  if (saisieNom === null) { afficherAnnulation("messages"); return; }
  const nom = estVide(saisieNom) ? ancien.nom : saisieNom.trim();

  const saisiePrenom = prompt("Prénom (actuel : " + ancien.prenom + ")\nLaisser vide pour conserver :");
  if (saisiePrenom === null) { afficherAnnulation("messages"); return; }
  const prenom = estVide(saisiePrenom) ? ancien.prenom : saisiePrenom.trim();

  // Notes : vide = conserver, FIN = conserver les notes restantes
  const notes = [];
  let conserverReste = false;
  for (let k = 0; k < nbrNotes; k++) {
    if (conserverReste) { notes.push(ancien.notes[k]); continue; }
    let fini = false;
    while (!fini) {
      const saisie = prompt("Note " + (k + 1) + " / " + nbrNotes + " (actuelle : " + ancien.notes[k] + ")\n" +
                            "Vide = conserver, FIN = conserver les notes restantes :");
      if (saisie === null) { afficherAnnulation("messages"); return; }
      const t = saisie.trim();
      if (t === "") {
        notes.push(ancien.notes[k]); fini = true;
      } else if (t.toUpperCase() === "FIN") {
        notes.push(ancien.notes[k]); conserverReste = true; fini = true;
      } else if (estNoteValide(t)) {
        notes.push(convertirNote(t)); fini = true;
      } else {
        alert("Note invalide : saisissez un nombre compris entre " + NOTE_MIN + " et " + NOTE_MAX + ".");
      }
    }
  }

  const modifie = { code: ancien.code, nom: nom, prenom: prenom, notes: notes };
  const copie = tab.slice();
  copie[i] = modifie;

  if (!sauvegarderStagiaires(copie)) {
    afficherMessage("messages", "Erreur de stockage : la modification n'a pas été enregistrée.", "danger");
    return;
  }

  afficherMessage("messages", "Stagiaire modifié et enregistré avec succès.", "success");
  const zone = document.getElementById("resultat");
  zone.appendChild(creerTitre("Anciennes valeurs"));
  zone.appendChild(creerFiche(ancien, false));
  zone.appendChild(creerTitre("Nouvelles valeurs"));
  zone.appendChild(creerFiche(modifie, false));
}

modifierStagiaire();
