# REPONSES.md — TP 03 : le calculateur d'investissement

**Module :** Angular — **Projet :** `invest-calc`

> Les codes d'erreur marqués « (à vérifier) » n'ont pas été relevés à l'écran : relis-les dans VS Code avant de rendre.

---

## 4.3 Analyse de la maquette

- **Qui possède les valeurs saisies ?** Le composant `UserInput` (le formulaire).
- **Qui a besoin des résultats ?** Le composant `InvestmentResults` (le tableau).
- **Pourquoi ne pas tout écrire dans `App` ?** Pour séparer les responsabilités : chaque composant a un rôle unique, le code est plus lisible, réutilisable et testable, et `App` reste un simple conteneur.

---

## Exercice 5.2 — Formulaire

- **`typeof this.duration()`** → `"number"`.
- **Champ « Durée » vidé puis « Calculer »** → `this.duration()` vaut `null` (c'est ce que `ngModel` fournit avec `type="number"` pour un champ vide). D'où l'utilité de la validation de l'exercice 5.8.
- **Pourquoi `[(ngModel)]="duration"` sans parenthèses ?** On passe **le signal lui-même** (un `WritableSignal`) à `ngModel`, qui sait le lire et l'écrire. En TypeScript, on écrit `duration()` pour obtenir sa **valeur**.

## Exercice 5.3 — Interface + `output()`

- **Expérience (propriété `duration` oubliée dans l'objet émis)** : erreur TypeScript **TS2345** (à vérifier), dont le message indique que l'objet n'est pas assignable à `InvestmentInputData` car la propriété `duration` est manquante.
- **Apport du typage de l'`output`** : le compilateur vérifie que l'objet émis respecte exactement `InvestmentInputData`. Une propriété oubliée ou de mauvais type est détectée à la compilation, et `$event` est correctement typé côté parent.
- **`interface` vs `type`** : les deux décrivent la forme d'un objet. L'interface peut être étendue (`extends`) et fusionnée, et donne souvent de meilleurs messages d'erreur ; `type` est plus polyvalent (unions, tuples, alias). Pour décrire des données, on privilégie l'**interface**.

## Exercice 5.4 — Calcul dans `App`

- Avec 100 000 / 12 000 / 5 / 10, la console affiche un tableau de 10 lignes ; la 1re ligne a `interest: 5000` et `valueEndOfYear: 117000`.
- **Pourquoi `undefined` au départ plutôt que `[]` ?** `undefined` signifie « aucun calcul fait », alors qu'un tableau vide signifie « calcul fait, zéro ligne ». Un tableau vide est « truthy » en JavaScript : `@if` afficherait un tableau sans lignes au lieu du message d'accueil.

## Exercice 5.5 — `input()`, `@if … as`, `@for … track`

- **Expérience `[results]="resultsData"` (sans parenthèses)**
  - Code : **TS2740**
  - Message : `Type 'WritableSignal<InvestmentResultData[] | undefined>' is missing the following properties from type 'InvestmentResultData[]': pop, push, concat, join, and 28 more.`
  - Explication : sans les parenthèses, on passe au composant enfant le **signal lui-même** au lieu de sa **valeur** (le tableau) ; un signal n'a pas les propriétés d'un tableau.

## Exercice 5.6 — Pipe `currency`

- **Étape 2 (`{{ row.valueEndOfYear | currency }}`)** : la devise affichée par défaut est le **dollar US** (`$117,000.00`).
- **D'où vient la virgule des milliers ?** De la locale par défaut `en-US` (`LOCALE_ID`), où la virgule sépare les milliers et le point les décimales.
- **Expérience (retrait de `CurrencyPipe` des imports)** : erreur **NG8004**, message relevé : `No pipe found with name 'currency'. To fix this, import the "CurrencyPipe" class from "@angular/common" and add it to the "imports" array of the module declaring the component.` Le compilateur suggère donc d'importer `CurrencyPipe` depuis `@angular/common` et de l'ajouter au tableau `imports`.

## Exercice 5.7 — Service

- **Pourquoi le template d'`InvestmentResults` n'a pas besoin d'être modifié ?** Dans les deux versions, `results` est un `Signal` lu avec `results()`. Le template ne voit pas la différence entre un `input()` et un signal venant du service.
- **Expérience `this.results.set(undefined)`** : non réalisée (sautée). Résultat attendu : erreur **TS2339**, `Property 'set' does not exist on type 'Signal<...>'`, car `asReadonly()` renvoie un `Signal` et non un `WritableSignal`.
- **Intérêt de `asReadonly()`** : vue en lecture seule du signal. Le service seul détient l'état modifiable (encapsulation), toute modification passe par ses méthodes (`calculate()`, `reset()`), le flux de données est prévisible, et les modifications interdites sont détectées à la compilation.
- **Comparaison 5.6 / 5.7**

| | Version 5.6 (input/output) | Version 5.7 (service) |
|---|---|---|
| Bindings dans `app.html` | 2 (`(calculate)` et `[results]`) | 0 |
| Rôle de `App` | Intermédiaire : reçoit, calcule, retransmet | Simple conteneur |
| Testabilité | Calcul dans le composant racine | Calcul isolé dans le service, testable sans composant |

  On garde `input` / `output` pour un composant **réutilisable** et indépendant d'un état global (par exemple utilisé à plusieurs endroits avec des données différentes).

## Exercice 5.8 — Validation et réinitialisation

- **Pourquoi `type="button"` sur « Réinitialiser » ?** Dans un `<form>`, un bouton sans `type` est de type `submit` par défaut. Sans cet attribut, un clic déclencherait aussi `(ngSubmit)` : `onSubmit()` lancerait un calcul juste après la remise à zéro, et un tableau s'afficherait au lieu du message d'accueil.

## Exercice 5.9 — Build

- `ng build` : `Application bundle generation complete.`, sans erreur ni avertissement (voir `CAPTURES.pdf`).

---

## 6. Questions de compréhension

**1. Trajet d'une donnée, de la saisie « Durée » au tableau.**

- *Version 5.6* : la saisie met à jour le signal `duration` de `UserInput` via `[(ngModel)]` → au clic sur « Calculer », `(ngSubmit)` appelle `onSubmit()`, qui émet un objet `InvestmentInputData` avec `calculate.emit()` → `App` reçoit l'événement `(calculate)`, exécute `onCalculateInvestmentResults($event)` et place le tableau dans le signal `resultsData` → `[results]="resultsData()"` transmet la valeur à `InvestmentResults` via `input()` → `@if` / `@for` affichent les lignes.
- *Version 5.7* : saisie → signal `duration` → `onSubmit()` appelle directement `investmentService.calculate(...)` → le service met à jour son signal privé `resultsData` → `results` (vue en lecture seule) est lu par `InvestmentResults` avec `inject()` → le tableau se met à jour automatiquement. `App` n'intervient plus.

**2. Pourquoi les champs `ngModel` d'un `<form>` doivent-ils avoir un attribut `name` ?** Dans un formulaire, `ngModel` enregistre chaque champ comme un contrôle dans le groupe du formulaire, en utilisant l'attribut `name` comme clé. Sans `name`, Angular ne peut pas identifier le contrôle et lève une erreur.

**3. Rôle de `(ngSubmit)` par rapport à `(click)`.** `(ngSubmit)` est déclenché à la soumission du formulaire, que ce soit par un clic sur le bouton `submit` ou par la touche Entrée dans un champ. Angular empêche le rechargement de la page. Un `(click)` ne réagit qu'au clic sur le bouton.

**4. Pourquoi `UserInput` ne fait-il pas le calcul lui-même ?** Pour respecter la **séparation des responsabilités** (principe de responsabilité unique) : le composant gère la saisie et l'affichage, la logique métier est ailleurs (dans `App`, puis dans le service). Le code est plus lisible, réutilisable et testable.

**5. Syntaxe `@if (results(); as rows)`.** Elle évalue `results()` et, si la valeur est définie (truthy), la stocke dans l'alias `rows`, utilisable dans le bloc. Avantage par rapport à `@if (results())` suivi de `@for (row of results()!; …)` : `rows` est déjà typé comme non `undefined`, donc plus besoin de l'opérateur `!` (non-null assertion), et le signal n'est lu qu'une fois.

**6. Pourquoi `track row.year` ? Aurait-on pu utiliser `$index` ?** `year` est unique et stable pour chaque ligne : Angular peut identifier chaque ligne et réutiliser ses éléments DOM plutôt que de tout recréer. `$index` fonctionnerait aussi ici (la liste est entièrement recalculée), mais il identifie la ligne par sa position et non par son contenu ; une clé métier unique est préférable.

**7. Signification de `'1.0-0'` et de `'1.2-2'`.** Le format est `minChiffresEntiers.minDécimales-maxDécimales`. `'1.0-0'` : au moins 1 chiffre avant la virgule, 0 décimale minimum et 0 maximum (donc aucune décimale : `MRU117,000`). `'1.2-2'` : exactement 2 décimales, soit `MRU117,000.00`.

**8. Intérêt de séparer un signal privé modifiable et une vue publique en lecture seule.** Seul le service peut modifier l'état : pas de modification involontaire depuis un composant, une source unique de vérité, un flux de données prévisible (les composants lisent, le service écrit), et les erreurs sont détectées à la compilation.

**9. Pourquoi `isValid` (un `computed`) n'a pas besoin d'être recalculé à la main ?** Un `computed` mémorise son résultat et suit automatiquement les signals qu'il lit (`duration`, `initialInvestment`, `annualInvestment`). Quand l'un d'eux change, Angular invalide le `computed`, qui est recalculé à la prochaine lecture, et le template (message d'erreur, `[disabled]`) est mis à jour.


---

## 9. Bonus

### Bonus 1 — Montants à la française

`app.config.ts` : `registerLocaleData(localeFr)` et `{ provide: LOCALE_ID, useValue: 'fr' }`. Le montant s'affiche `117 000 MRU` (espace comme séparateur de milliers, symbole après le montant).

**Que se passe-t-il si on fournit `LOCALE_ID` sans appeler `registerLocaleData` ?** Angular ne dispose pas des données de la locale `fr` (elles ne sont pas incluses par défaut, seule `en-US` l'est) et lève une erreur à l'exécution, du type `NG0701: Missing locale data for the locale "fr"` (code à vérifier en commentant temporairement `registerLocaleData(localeFr)`).

### Bonus 2 — Synthèse

Trois `computed` dans `InvestmentService` (`finalValue`, `totalInvested`, `totalInterest`), calculés à partir de la dernière ligne du tableau et exposés dans `InvestmentResults`. Avec 100 000 / 12 000 / 5 / 10 : valeur finale 313 824 MRU, total investi 220 000 MRU, total des intérêts 93 824 MRU (313 824 − 220 000 = 93 824).

### Bonus 3 — Mise en évidence

`<tr [class.highlight]="row.interest > row.annualInvestment">` avec une classe CSS `.highlight`. Avec 100 000 / 12 000 / 5 / 10, les lignes 9 et 10 sont colorées : les intérêts de l'année (13 117 puis 14 373) dépassent le versement annuel de 12 000, ce qui n'est pas le cas pour l'année 8 (11 921).

### Bonus 4 — Migration vers les NgModules (branche `bonus-ngmodules`)

- Les composants `App`, `Header`, `UserInput` et `InvestmentResults` passent en `standalone: false` et perdent leur tableau `imports` : leurs dépendances sont portées par le module qui les déclare.
- `UserInputModule` **déclare** `UserInput`, **importe** `FormsModule` (pour `ngModel` et `ngSubmit`) et **exporte** `UserInput`.
- `AppModule` déclare `App`, `Header` et `InvestmentResults`, importe `BrowserModule`, `CommonModule` (pour le pipe `currency`) et `UserInputModule`, fournit `LOCALE_ID`, et désigne `App` dans `bootstrap`.
- `main.ts` utilise `bootstrapModule(AppModule)` à la place de `bootstrapApplication`, et `app.config.ts` est supprimé.
- `ng build` passe sans erreur.
- **Erreurs rencontrées** : `TS2307` (module introuvable), `NG8001` (élément inconnu) et `NG8004` (pipe `currency` introuvable). Elles avaient une cause unique : `user-input-module.ts` avait été créé par le CLI dans un sous-dossier (`user-input/user-input/`), donc `AppModule` ne pouvait pas l'importer ni se compiler. Après avoir déplacé le fichier au bon endroit, toutes les erreurs ont disparu. Un message `UserInput is declared by more than one NgModule` est resté affiché par VS Code à cause d'un diagnostic périmé, résolu en relançant l'éditeur.
