# Gestion des stagiaires et des notes

Web application in **native JavaScript, HTML, CSS and Bootstrap 5** to manage trainees and their grades.
Module: Programmation JS, Projet n° 001.

> **Instructions for the AI agent (Antigravity):** read this whole file before writing any code.
> Work **step by step** (see "Work plan"). After each step, stop, summarize what you did, and wait for my confirmation before starting the next one.
> Interface text is in **French**. Code comments are in **French**.

---

## 1. Goal

A training center wants to record, display and analyze trainees and their grades, and keep the data between two uses.
The app must: **list** trainees, **add** a trainee, and compute **statistics**, with data saved in `localStorage`.

> Note: the original brief mentions "Pascal / stagiaires.txt". That is a leftover from an older version. This project is **web / JavaScript**, and `NOM_FICHIER` is replaced by `localStorage`.

---

## 2. Strict technical rules (never break them)

1. Native JavaScript only: arrays, objects, loops, conditions, functions. No framework, no library.
2. Input with `prompt()`, messages with `alert()`, delete confirmation with `confirm()`.
3. **No `<form>` tag and no JavaScript events** (no `addEventListener`, no `onclick`).
   Processing runs **when the page loads**. Navigation uses plain HTML links.
4. Display dynamic data with `textContent`. Never inject user data with `innerHTML`.
5. Bootstrap 5 (CDN is fine) and a **responsive** layout are mandatory.
6. Averages are always displayed with **2 decimals** (`toFixed(2)`).
7. Never overwrite invalid data found in `localStorage`: show an error instead.
8. Cancelling a `prompt()` (returns `null`) stops the operation and saves **nothing** (no partial record).
9. Show a success message **only** if the save really succeeded (`try/catch` around `localStorage`).
10. Load the data on every processing page.

---

## 3. Data model

**Stagiaire object**

| Field | Type | Constraint |
|---|---|---|
| `code` | string | unique, not empty |
| `nom` | string | not empty |
| `prenom` | string | not empty |
| `notes` | array of numbers | length = NBR_NOTES, each in [0, 20] |

**Constants**

| Name | Value | Role |
|---|---|---|
| `MAX` | 20 | maximum number of trainees |
| `NOTE_MIN` | 0 | minimum allowed grade |
| `NOTE_MAX` | 20 | maximum allowed grade |
| `SEUIL_ADMISSION` | 10 | admission threshold |

**Variables**

- `NBR_NOTES`: number of grades per trainee, common to the group. Asked **once** on first use (strictly positive integer, validated in a loop), saved, and reloaded at restart.
- `NBR_STG`: real number of trainees = `stagiaires.length`. Never typed by the user, never stored.

**localStorage keys**

| Key | Value |
|---|---|
| `nbrNotes` | number, e.g. `2` |
| `stagiaires` | JSON array, e.g. `[{"code":"ST01","nom":"Alami","prenom":"Ahmed","notes":[14,16]}]` |

**Never saved (computed on demand):** moyenne, mention, décision, min, max.

---

## 4. Business rules

- Maximum 20 trainees. The real count is determined automatically.
- Number of grades: strictly positive integer. Each grade is numeric, finite, between `NOTE_MIN` and `NOTE_MAX` inclusive.
- Required fields cannot be empty. Duplicate codes are refused.
- Individual average = sum of grades / number of grades. **Admis** if average >= 10.
- A cancellation must not create any partial record.

**Mentions** (M = average, no rounding before comparison)

| Average | Mention |
|---|---|
| M < 8 | Refusé |
| 8 <= M < 10 | Faible |
| 10 <= M < 12 | Passable |
| 12 <= M < 14 | Assez bien |
| 14 <= M < 16 | Bien |
| 16 <= M < 18 | Très bien |
| otherwise | Excellent |

---

## 5. Features

**Mandatory**

| Feature | Behavior |
|---|---|
| Lister | Show code, nom, prénom and average of each trainee, plus the total count |
| Ajouter | Enter and validate info and grades, then save the trainee |
| Statistiques | Show the 6 indicators below |

**Statistics (6 indicators)**

1. Number of trainees
2. General average (average of individual averages)
3. Best individual average
4. Lowest individual average
5. Number and list of admitted trainees (code, nom, prénom, average)
6. Success rate (%) = admitted / NBR_STG x 100

**Optional (later):** Rechercher (by code, nom or prénom), Modifier (by code, empty input keeps old value, `FIN` keeps remaining grades), Supprimer (by code, with `confirm()`), Détails (info, grades, average, decision, mention, min and max grade).

---

## 6. Project structure

```
projet-stagiaires/
├── index.html          (main menu)
├── lister.html
├── ajouter.html
├── statistiques.html
├── css/
│   └── style.css
└── js/
    ├── commun.js       (constants, storage, calculations, validation, display helpers)
    ├── lister.js
    ├── ajouter.js
    └── statistiques.js
```

Every page loads, at the end of `<body>`: Bootstrap JS bundle, then `js/commun.js`, then its own JS file.
Every page has a visible **"Retour au menu"** link. Operation pages also have a "repeat" link.

---

## 7. Functions of `commun.js`

| Group | Function | Role |
|---|---|---|
| Storage | `chargerNbrNotes()` | Returns a strictly positive integer, `null` if absent, error indicator if invalid (without overwriting) |
| | `sauvegarderNbrNotes(n)` | Returns `true` / `false` |
| | `chargerStagiaires()` | Returns `{ok:true,data:[]}` if absent, `{ok:true,data:[...]}` if valid, `{ok:false}` if invalid |
| | `sauvegarderStagiaires(tab)` | Returns `true` / `false` |
| Setup | `initialiserNbrNotes()` | `prompt()` loop until strictly positive integer. `null` if cancelled |
| Calculation | `calculerMoyenne(s)` | sum / number of grades |
| | `obtenirMention(m)` | Mention from the scale |
| | `estAdmis(m)` | `m >= SEUIL_ADMISSION` |
| | `calculerStatistiques(tab)` | The 6 indicators, `null` if the array is empty |
| Validation | `estVide(texte)` | Empty after trim |
| | `estNoteValide(texte)` | Numeric, finite, in range. Accept comma as decimal separator |
| | `codeExiste(code, tab)` | Duplicate check (trimmed, case-insensitive) |
| Display | `formaterMoyenne(m)` | `toFixed(2)` |
| | `creerCellule(texte)` | `<td>` with `textContent` |
| | `afficherMessage(id, texte, type)` | Bootstrap alert with `textContent` |

---

## 8. Algorithms

**Ajouter** (runs on page load)

```
nbrNotes <- initialiserNbrNotes()            (null -> message, STOP)
tab <- chargerStagiaires()                   (not ok -> error, STOP, never overwrite)
SI tab.length >= MAX -> "Groupe complet", STOP
prompt code    (null -> STOP ; empty or duplicate -> refuse and ask again)
prompt nom, prenom   (null -> STOP ; empty -> ask again)
POUR i de 1 a nbrNotes: prompt note until valid (null -> STOP)
nouveau <- {code, nom, prenom, notes}
copie <- tab + nouveau
SI sauvegarderStagiaires(copie) -> success message, ELSE error message
```

All input is collected **before** saving, so a cancel never leaves a partial record.

**Statistiques**

```
SI tab vide -> message "aucun stagiaire", STOP     (no division by zero)
moyennes <- average of each trainee
generale <- sum(moyennes) / n
meilleure <- max(moyennes) ; faible <- min(moyennes)
admis <- trainees with average >= 10
taux <- admis.length / n x 100
```

---

## 9. Error handling

| Situation | Expected behavior |
|---|---|
| `nbrNotes` absent | Ask the user, then save |
| Invalid JSON in storage | Show error, **do not overwrite** |
| Empty group | Friendly message, no calculation, no empty table |
| 20 trainees | Refuse a new addition |
| Prompt cancelled | Stop, nothing saved, "Opération annulée" |
| Duplicate code or empty field | Refuse and ask again |
| Grade outside [0, 20] or not a number | Refuse and ask again |
| localStorage write failure | Error message, **no** success message |
| Search with no result | "Aucun résultat" message |

---

## 10. Work plan (do one step at a time)

### Step 1: Skeleton
Create the folder structure from section 6. Each HTML file: valid HTML5, `lang="fr"`, UTF-8, viewport meta tag, Bootstrap 5 CSS via CDN, `css/style.css`, a Bootstrap container, a title, and an empty container with an `id` for later rendering. Scripts at the end of `<body>`. JS files contain only a header comment. Show the file tree at the end.

### Step 2: Shared code
Write `js/commun.js` completely (sections 2, 3, 7). Short French comment on each function. Then give a list of console tests for the 5 reference trainees (section 11).

### Step 3: Mandatory features (three separate sub-steps)
- **3a. Ajouter** (`ajouter.html` + `ajouter.js`), following the algorithm in section 8. Show a summary of the added trainee and two links: "Ajouter un autre stagiaire" and "Retour au menu".
- **3b. Lister** (`lister.html` + `lister.js`): responsive Bootstrap table (code, nom, prénom, moyenne with 2 decimals) and the total count. Handle invalid storage and empty group. Links "Retour au menu" and "Actualiser".
- **3c. Statistiques** (`statistiques.html` + `statistiques.js`): the 6 indicators, admitted list in a table, empty group handled, 2 decimals everywhere.

### Step 4: Menu and navigation
Build `index.html` with a navbar and a responsive grid of cards (1 column mobile, 2 tablet, 3 desktop). One `<a>` card per feature: Lister, Ajouter, Statistiques. Optional features as disabled cards with a "Bientôt disponible" badge. Consistent navbar and "Retour au menu" link on every page. Style in `css/style.css` (color theme, rounded cards, hover effect). No forms, no events. List every link and its target at the end.

### Step 5 (later): Optional features
Rechercher, Détails, Modifier (work on a copy, replace only after successful save), Supprimer (`confirm()`, keep original array if save fails).

---

## 11. Reference test data (NBR_NOTES = 2)

| Code | Nom | Prénom | Note 1 | Note 2 |
|---|---|---|---|---|
| ST01 | Alami | Ahmed | 14 | 16 |
| ST02 | Amrani | Sara | 8 | 10 |
| ST03 | Idrissi | Youssef | 12 | 14 |
| ST04 | Bennani | Salma | 18 | 16 |
| ST05 | Mansouri | Amine | 9 | 11 |

**Expected individual results**

| Code | Moyenne | Décision | Mention | Max | Min |
|---|---|---|---|---|---|
| ST01 | 15.00 | Admis | Bien | 16 | 14 |
| ST02 | 9.00 | Non admis | Faible | 10 | 8 |
| ST03 | 13.00 | Admis | Assez bien | 14 | 12 |
| ST04 | 17.00 | Admis | Très bien | 18 | 16 |
| ST05 | 10.00 | Admis | Passable | 11 | 9 |

**Expected statistics**

| Indicator | Result |
|---|---|
| Number of trainees | 5 |
| General average | 12.80 |
| Best average | 17.00 |
| Lowest average | 9.00 |
| Number of admitted | 4 (ST01, ST03, ST04, ST05) |
| Success rate | 80.00 % |

**Specific tests**

| Situation | Expected result |
|---|---|
| Storage absent or empty | NBR_STG = 0, ask NBR_NOTES |
| NBR_NOTES = 0 or negative | Input refused |
| NBR_NOTES = 3 (new data set) | Three grades per trainee, calculations adapted |
| Valid addition | NBR_STG increases by 1 |
| Existing code or empty text field | Input refused |
| Grade -2 or 25 | Input refused |
| Grades 0 and 20 | Input accepted |
| Average = 10 | Admis, Passable |
| 20 trainees saved | New addition refused |
| Empty array | Appropriate message, no division by zero |
| Browser restart after saving | NBR_NOTES = 2, NBR_STG = 5, data recovered |
| Deletion (if implemented) | NBR_STG decreases by 1, save updated |

---

## 12. Definition of done

- [ ] All 3 mandatory features work and match the expected results above.
- [ ] No `<form>`, no `addEventListener`, no `onclick`, no `innerHTML` with user data.
- [ ] Averages shown with 2 decimals.
- [ ] Cancel at any prompt saves nothing.
- [ ] Invalid stored data is never overwritten.
- [ ] Responsive on mobile, tablet and desktop.
- [ ] Every page has a working "Retour au menu" link.
- [ ] Data survives closing and reopening the browser.

## 13. Deliverables (for the final submission)

HTML, CSS and JS files, Bootstrap/resources if local, a project report (Word + PDF, max 15 pages), a PDF of test results, and preparation for the defense (explain every line of code, do a small live change).
