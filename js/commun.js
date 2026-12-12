/* ==========================================================
   commun.js : code partagé par toutes les pages
   Contenu : constantes, stockage (localStorage), calculs,
   validation, saisies (prompt) et aides d'affichage.
   Aucun formulaire, aucun événement : tout s'exécute au
   chargement de la page.
   ========================================================== */
"use strict";

/* ---------- Constantes ---------- */
const MAX = 20;               // capacité maximale du groupe
const NOTE_MIN = 0;           // note minimale autorisée
const NOTE_MAX = 20;          // note maximale autorisée
const SEUIL_ADMISSION = 10;   // seuil d'admission
const CLE_NBR_NOTES = "nbrNotes";     // clé localStorage : nombre de notes
const CLE_STAGIAIRES = "stagiaires";  // clé localStorage : tableau des stagiaires

/* ==========================================================
   1. VALIDATION
   ========================================================== */

// Vrai si le texte est vide (ou ne contient que des espaces)
function estVide(texte) {
  return typeof texte !== "string" || texte.trim() === "";
}

// Vrai si le texte est un nombre fini compris entre NOTE_MIN et NOTE_MAX.
// La virgule est acceptée comme séparateur décimal.
function estNoteValide(texte) {
  if (estVide(texte)) return false;
  const t = texte.trim().replace(",", ".");
  // Seulement des chiffres avec un point optionnel (refuse "abc", "1e3", "Infinity", "0x10")
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t)) return false;
  const n = Number(t);
  return Number.isFinite(n) && n >= NOTE_MIN && n <= NOTE_MAX;
}

// Convertit un texte déjà validé en nombre
function convertirNote(texte) {
  return Number(texte.trim().replace(",", "."));
}

// Retourne la position d'un code dans le tableau (-1 si absent).
// Comparaison sans tenir compte des espaces ni de la casse.
function trouverIndex(code, tab) {
  const c = code.trim().toLowerCase();
  return tab.findIndex(function (s) {
    return s.code.trim().toLowerCase() === c;
  });
}

// Vrai si le code existe déjà
function codeExiste(code, tab) {
  return trouverIndex(code, tab) !== -1;
}

// Vérifie la structure des données lues dans localStorage
function structureStagiairesValide(tab, nbrNotes) {
  if (!Array.isArray(tab) || tab.length > MAX) return false;
  const codes = [];
  for (const s of tab) {
    if (s === null || typeof s !== "object") return false;
    if (estVide(s.code) || estVide(s.nom) || estVide(s.prenom)) return false;
    if (!Array.isArray(s.notes) || s.notes.length !== nbrNotes) return false;
    for (const note of s.notes) {
      if (typeof note !== "number" || !Number.isFinite(note)) return false;
      if (note < NOTE_MIN || note > NOTE_MAX) return false;
    }
    const c = s.code.trim().toLowerCase();
    if (codes.includes(c)) return false; // code en double
    codes.push(c);
  }
  return true;
}

/* ==========================================================
   2. STOCKAGE (localStorage au format JSON)
   ========================================================== */

// Lit le nombre de notes.
// Retourne { ok:true, valeur:n } ou { ok:true, valeur:null } si absent,
// ou { ok:false } si la valeur enregistrée est invalide (jamais écrasée).
function chargerNbrNotes() {
  try {
    const brut = localStorage.getItem(CLE_NBR_NOTES);
    if (brut === null) return { ok: true, valeur: null };
    const n = JSON.parse(brut);
    if (Number.isInteger(n) && n > 0) return { ok: true, valeur: n };
    return { ok: false };
  } catch (e) {
    return { ok: false };
  }
}

// Enregistre le nombre de notes. Retourne true si la sauvegarde a réussi.
function sauvegarderNbrNotes(n) {
  try {
    localStorage.setItem(CLE_NBR_NOTES, JSON.stringify(n));
    return true;
  } catch (e) {
    return false;
  }
}

// Lit le tableau des stagiaires.
// { ok:true, data:[] } si absent ou vide, { ok:true, data:[...] } si valide,
// { ok:false } si le contenu est invalide (il n'est pas écrasé).
function chargerStagiaires(nbrNotes) {
  try {
    const brut = localStorage.getItem(CLE_STAGIAIRES);
    if (brut === null || brut.trim() === "") return { ok: true, data: [] };
    const tab = JSON.parse(brut);
    if (!structureStagiairesValide(tab, nbrNotes)) return { ok: false };
    return { ok: true, data: tab };
  } catch (e) {
    return { ok: false };
  }
}

// Enregistre le tableau des stagiaires. Retourne true si la sauvegarde a réussi.
function sauvegarderStagiaires(tab) {
  try {
    localStorage.setItem(CLE_STAGIAIRES, JSON.stringify(tab));
    return true;
  } catch (e) {
    return false;
  }
}

// Demande NBR_NOTES à la première utilisation (boucle de contrôle),
// l'enregistre, puis le retourne. Retourne null en cas d'annulation ou d'erreur.
function initialiserNbrNotes(idMessages) {
  const r = chargerNbrNotes();
  if (!r.ok) {
    afficherMessage(idMessages, "Erreur : le nombre de notes enregistré est invalide. Il n'a pas été modifié.", "danger");
    return null;
  }
  if (r.valeur !== null) return r.valeur;

  let n = null;
  while (n === null) {
    const saisie = prompt("Première utilisation.\nNombre de notes par stagiaire (entier strictement positif) :");
    if (saisie === null) {
      afficherMessage(idMessages, "Opération annulée : le nombre de notes n'a pas été défini.", "warning");
      return null;
    }
    const t = saisie.trim();
    if (/^\d+$/.test(t) && Number(t) > 0 && Number.isSafeInteger(Number(t))) {
      n = Number(t);
    } else {
      alert("Valeur invalide : saisissez un entier strictement positif.");
    }
  }
  if (!sauvegarderNbrNotes(n)) {
    afficherMessage(idMessages, "Erreur de stockage : le nombre de notes n'a pas pu être enregistré.", "danger");
    return null;
  }
  afficherMessage(idMessages, "Nombre de notes par stagiaire enregistré : " + n + ".", "success");
  return n;
}

// Charge tout le nécessaire pour une page de traitement.
// Retourne { nbrNotes, stagiaires } ou null (un message est alors affiché).
function chargerContexte(idMessages) {
  const nbrNotes = initialiserNbrNotes(idMessages);
  if (nbrNotes === null) return null;
  const r = chargerStagiaires(nbrNotes);
  if (!r.ok) {
    afficherMessage(idMessages, "Erreur : les données enregistrées sont invalides ou incohérentes. Elles n'ont pas été modifiées.", "danger");
    return null;
  }
  return { nbrNotes: nbrNotes, stagiaires: r.data };
}

/* ==========================================================
   3. CALCULS
   ========================================================== */

// Moyenne individuelle = somme des notes / nombre de notes
function calculerMoyenne(stagiaire) {
  if (stagiaire.notes.length === 0) return 0;
  let somme = 0;
  for (const note of stagiaire.notes) somme += note;
  return somme / stagiaire.notes.length;
}

// Mention selon le barème (comparaison sans arrondi préalable)
function obtenirMention(m) {
  if (m < 8) return "Refusé";
  if (m < 10) return "Faible";
  if (m < 12) return "Passable";
  if (m < 14) return "Assez bien";
  if (m < 16) return "Bien";
  if (m < 18) return "Très bien";
  return "Excellent";
}

// Admis si moyenne >= SEUIL_ADMISSION
function estAdmis(m) {
  return m >= SEUIL_ADMISSION;
}

// Note minimale et maximale d'un stagiaire
function noteMin(stagiaire) {
  return Math.min.apply(null, stagiaire.notes);
}
function noteMax(stagiaire) {
  return Math.max.apply(null, stagiaire.notes);
}

// Les 6 indicateurs statistiques. Retourne null si le groupe est vide
// (évite toute division par zéro).
function calculerStatistiques(tab) {
  if (tab.length === 0) return null;
  const moyennes = tab.map(calculerMoyenne);
  let somme = 0;
  for (const m of moyennes) somme += m;

  const admis = [];
  for (let i = 0; i < tab.length; i++) {
    if (estAdmis(moyennes[i])) {
      admis.push({ code: tab[i].code, nom: tab[i].nom, prenom: tab[i].prenom, moyenne: moyennes[i] });
    }
  }
  return {
    nombre: tab.length,
    moyenneGenerale: somme / tab.length,
    meilleure: Math.max.apply(null, moyennes),
    plusFaible: Math.min.apply(null, moyennes),
    admis: admis,
    nbAdmis: admis.length,
    tauxReussite: admis.length / tab.length * 100
  };
}

// Texte sans accents, en minuscules (pour la recherche)
function normaliser(texte) {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/* ==========================================================
   4. SAISIES (prompt) : retournent null si l'utilisateur annule
   ========================================================== */

// Demande un texte non vide
function demanderTexteObligatoire(message) {
  while (true) {
    const saisie = prompt(message);
    if (saisie === null) return null;
    if (!estVide(saisie)) return saisie.trim();
    alert("Ce champ est obligatoire et ne peut pas être vide.");
  }
}

// Demande un code non vide et qui n'existe pas déjà
function demanderCodeNouveau(message, tab) {
  while (true) {
    const code = demanderTexteObligatoire(message);
    if (code === null) return null;
    if (!codeExiste(code, tab)) return code;
    alert("Ce code existe déjà. Choisissez un autre code.");
  }
}

// Demande une note valide (nombre entre NOTE_MIN et NOTE_MAX)
function demanderNote(message) {
  while (true) {
    const saisie = prompt(message);
    if (saisie === null) return null;
    if (estNoteValide(saisie)) return convertirNote(saisie);
    alert("Note invalide : saisissez un nombre compris entre " + NOTE_MIN + " et " + NOTE_MAX + ".");
  }
}

/* ==========================================================
   5. AFFICHAGE (textContent pour toutes les données saisies)
   ========================================================== */

// Moyenne avec deux décimales
function formaterMoyenne(m) {
  return m.toFixed(2);
}

// Vide un conteneur (innerHTML utilisé uniquement avec une chaîne vide)
function viderConteneur(id) {
  const c = document.getElementById(id);
  if (c) c.innerHTML = "";
}

// Ajoute une alerte Bootstrap dans le conteneur (type : success, danger, warning, info)
function afficherMessage(idConteneur, texte, type) {
  const c = document.getElementById(idConteneur);
  if (!c) return;
  const div = document.createElement("div");
  div.className = "alert alert-" + (type || "info");
  div.setAttribute("role", "alert");
  div.textContent = texte;
  c.appendChild(div);
}

// Message standard d'annulation
function afficherAnnulation(idConteneur) {
  afficherMessage(idConteneur, "Opération annulée. Aucune donnée n'a été modifiée.", "warning");
}

// Crée une cellule <td> (ou <th>) avec textContent
function creerCellule(texte, balise) {
  const cellule = document.createElement(balise || "td");
  cellule.textContent = String(texte);
  return cellule;
}

// Crée un tableau Bootstrap responsive : entetes = [..], lignes = [[..], [..]]
function creerTableau(entetes, lignes) {
  const enveloppe = document.createElement("div");
  enveloppe.className = "table-responsive";
  const table = document.createElement("table");
  table.className = "table table-striped table-hover align-middle";

  const trEntete = table.createTHead().insertRow();
  for (const e of entetes) trEntete.appendChild(creerCellule(e, "th"));

  const corps = table.createTBody();
  for (const ligne of lignes) {
    const tr = corps.insertRow();
    for (const valeur of ligne) tr.appendChild(creerCellule(valeur));
  }
  enveloppe.appendChild(table);
  return enveloppe;
}

// Fiche d'un stagiaire (tableau à deux colonnes).
// detaille = true ajoute la décision, la mention et les notes min et max.
function creerFiche(s, detaille) {
  const m = calculerMoyenne(s);
  const lignes = [
    ["Code", s.code],
    ["Nom", s.nom],
    ["Prénom", s.prenom],
    ["Notes", s.notes.join(" ; ")],
    ["Moyenne", formaterMoyenne(m)]
  ];
  if (detaille) {
    lignes.push(["Décision", estAdmis(m) ? "Admis" : "Non admis"]);
    lignes.push(["Mention", obtenirMention(m)]);
    lignes.push(["Note minimale", noteMin(s)]);
    lignes.push(["Note maximale", noteMax(s)]);
  }
  const enveloppe = document.createElement("div");
  enveloppe.className = "table-responsive";
  const table = document.createElement("table");
  table.className = "table table-bordered fiche mb-0";
  const corps = table.createTBody();
  for (const l of lignes) {
    const tr = corps.insertRow();
    tr.appendChild(creerCellule(l[0], "th"));
    tr.appendChild(creerCellule(l[1]));
  }
  enveloppe.appendChild(table);
  return enveloppe;
}

// Titre de section (texte fixe)
function creerTitre(texte) {
  const h = document.createElement("h2");
  h.className = "h5 mt-4 mb-2";
  h.textContent = texte;
  return h;
}
