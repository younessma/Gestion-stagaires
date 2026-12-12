/* statistiques.js : les 6 indicateurs */
"use strict";

// Carte Bootstrap : titre + valeur (textContent)
function creerCarte(titre, valeur) {
  const col = document.createElement("div");
  col.className = "col-12 col-sm-6 col-lg-4";
  const carte = document.createElement("div");
  carte.className = "card h-100 text-center carte-stat";
  const corps = document.createElement("div");
  corps.className = "card-body";
  const t = document.createElement("div");
  t.className = "text-muted small";
  t.textContent = titre;
  const v = document.createElement("div");
  v.className = "fs-3 fw-bold";
  v.textContent = valeur;
  corps.appendChild(t);
  corps.appendChild(v);
  carte.appendChild(corps);
  col.appendChild(carte);
  return col;
}

function afficherStatistiques() {
  const ctx = chargerContexte("messages");
  if (ctx === null) return;

  const st = calculerStatistiques(ctx.stagiaires);
  if (st === null) {
    afficherMessage("messages", "Aucun stagiaire enregistré : statistiques indisponibles.", "info");
    return;
  }

  const zone = document.getElementById("resultat");
  const ligne = document.createElement("div");
  ligne.className = "row g-3";
  ligne.appendChild(creerCarte("Nombre de stagiaires", st.nombre));
  ligne.appendChild(creerCarte("Moyenne générale", formaterMoyenne(st.moyenneGenerale)));
  ligne.appendChild(creerCarte("Meilleure moyenne", formaterMoyenne(st.meilleure)));
  ligne.appendChild(creerCarte("Moyenne la plus faible", formaterMoyenne(st.plusFaible)));
  ligne.appendChild(creerCarte("Nombre d'admis", st.nbAdmis));
  ligne.appendChild(creerCarte("Taux de réussite", st.tauxReussite.toFixed(2) + " %"));
  zone.appendChild(ligne);

  zone.appendChild(creerTitre("Liste des admis"));
  if (st.nbAdmis === 0) {
    afficherMessage("resultat", "Aucun stagiaire admis.", "info");
  } else {
    const lignes = st.admis.map(function (a) {
      return [a.code, a.nom, a.prenom, formaterMoyenne(a.moyenne)];
    });
    zone.appendChild(creerTableau(["Code", "Nom", "Prénom", "Moyenne"], lignes));
  }
}

afficherStatistiques();
