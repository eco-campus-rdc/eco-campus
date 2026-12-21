// ══════════════════ ANGLAIS PROFESSIONNEL POUR LA FINANCE : MODULES DU PARCOURS ══════════════════
// Nouveau parcours (identifiant prévu : APF) pour les comptables, contrôleurs et agents de banque qui travaillent
// avec une maison mère, un auditeur ou une banque anglophone. Plan prévu en 6 modules :
//   APF1 vocabulaire comptable et correspondance SYSCOHADA · APF2 lire des états financiers en anglais ·
//   APF3 anglais bancaire (KYC, AML, compliance, crédit documentaire) · APF4 écrits professionnels (e-mails, rapports) ·
//   APF5 audit et contrôle interne (findings, recommandations) · APF6 carrière (CV et entretien en anglais).
// Seul APF1 est rédigé. Le parcours n'est pas encore branché dans l'application (App.jsx, MesFormations, regles.js,
// examens.js, Tuiles, lecture audio) : on le branchera quand plusieurs modules seront prêts et relus.
// Format : celui des parcours à modules (src/parcours/ParcoursModules.jsx) ; le jeu des paires vient du parcours
// d'anglais (src/anglais/Lecon.jsx, kind « memoire ») et le journal de SYSCOHADA N1 (src/syscohada/Journal.jsx).
// Comptes et intitulés français : plan SYSCOHADA révisé de l'application (src/ef/syscohada/plan.json), vérifiés par
// src/anglaisfin/anglaisfin.test.js. Il n'existe pas de traduction anglaise unique du plan : les termes retenus sont ceux
// de l'usage international (Cadre conceptuel de l'IASB, IFRS, pratique britannique et américaine).
// Entreprise fil rouge fictive : Lisanga Distribution SARL (Kinshasa), filiale d'un groupe dont le siège est à
// Johannesburg. Aucune personne ni société réelle n'est visée.

const VERT = "#0F766E";

// ─────────────────────────────── APF1 · LE VOCABULAIRE COMPTABLE ───────────────────────────────
const APF1 = {
  id: "APF1",
  titre: "Le vocabulaire comptable anglais et sa correspondance SYSCOHADA",
  court: "Vocabulaire comptable",
  ico: "vocabulary",
  col: VERT,
  duree: "45 min",
  libre: true,
  resume: "Passer de la balance au trial balance : les livres, les cinq familles de comptes, une table de correspondance de 26 comptes SYSCOHADA, trois écritures de fin d'année lues en anglais et les faux amis qui faussent un reporting.",
  objectifs: [
    "Traduire les principaux comptes du plan SYSCOHADA dans l'anglais utilisé par les groupes et les auditeurs.",
    "Classer un terme anglais dans sa famille (assets, liabilities, equity, income, expenses) et retrouver la classe SYSCOHADA.",
    "Éviter les faux amis (balance, provision, charges, produits, résultat) dans un reporting ou un e-mail.",
  ],
  blocs: [
    { type: "essentiel", texte: "L'anglais comptable n'est pas une autre comptabilité : la **partie double** est la même, seuls les mots changent. On parle de **debit** et de **credit** (abrégés **Dr** et **Cr**), on passe des **journal entries** dans le **journal**, on les reporte au **general ledger** (le grand livre) et on vérifie l'équilibre avec le **trial balance** (la balance générale). Tous les comptes se rangent en **cinq familles** : **assets** (l'actif), **liabilities** (les dettes), **equity** (les capitaux propres), **income** ou **revenue** (les produits) et **expenses** (les charges). Retenez trois réflexes. **1)** Le numéro de compte SYSCOHADA est votre pont : partez toujours du compte, puis cherchez le terme anglais. **2)** Méfiez-vous des **faux amis** : « balance » veut dire **solde** ; au bilan, une « provision » anglaise est toujours une **dette**, jamais une dépréciation d'actif ; « charges », au pluriel, désigne surtout des **frais facturés**. **3)** Quand le groupe fournit sa propre table de correspondance (le **mapping**), c'est elle qui fait foi." },
    { type: "texte", p: ["Entreprise fictive de tout le parcours : **Lisanga Distribution SARL**, grossiste en produits alimentaires installée à Kinshasa. Elle tient sa comptabilité selon le **SYSCOHADA révisé**, en francs congolais (FC), mais sa maison mère, à Johannesburg, lui demande chaque mois un **reporting pack** en anglais. Mme **Ruth MBUYI**, comptable, en est chargée."] },
    { type: "schema", kind: "tableau", titre: "Les livres et les étapes : de l'écriture aux états financiers", entetes: ["En français", "En anglais", "À retenir"], lignes: [
      ["Pièce justificative", "Supporting document, voucher", "« Please provide the supporting documents » : envoyez les pièces"],
      ["Passer une écriture", "To post a journal entry", "Une écriture de régularisation : an **adjusting entry**"],
      ["Journal", "Journal (day book)", "Les journaux auxiliaires : sales journal, purchase journal, cash book"],
      ["Grand livre", "General ledger (GL)", "Un compte de tiers détaillé : a **subsidiary ledger** (sub-ledger)"],
      ["Plan comptable", "Chart of accounts", "Le numéro de compte : the **account code**"],
      ["Débit, crédit", "Debit, credit (Dr, Cr)", "« The account has a debit balance » : le compte est débiteur"],
      ["Solde", "Balance", "**Balance** seul veut dire solde, jamais balance générale"],
      ["Balance générale", "Trial balance (TB)", "La balance âgée des clients : the **aged receivables report**"],
      ["Lettrage", "Matching, clearing of open items", "Une facture non lettrée : an **open item**"],
      ["Rapprochement bancaire", "Bank reconciliation", "Un chèque émis non encore débité : an **outstanding cheque** (UK), check (US)"],
      ["Clôture mensuelle, annuelle", "Month-end close, year-end closing", "« Closing date » : la date de clôture"],
      ["Exercice comptable", "Financial year (UK), fiscal year (US)", "« For the year ended 31 December 2026 » : exercice clos le 31 décembre 2026"],
      ["États financiers", "Financial statements", "Bilan : **balance sheet** ; compte de résultat : **income statement**, **statement of profit or loss** (terme IFRS) ou profit and loss account (UK)"],
    ] },
    { type: "schema", kind: "cartes", titre: "Les cinq familles de comptes (et la classe 8)", cartes: [
      { ico: "building-warehouse", t: "Assets : l'actif", d: "Ce que l'entreprise contrôle et qui lui rapportera : immobilisations (classe 2), stocks (classe 3), créances (classe 4 débitrice), trésorerie (classe 5)." },
      { ico: "file-invoice", t: "Liabilities : les dettes", d: "Ce qu'elle doit : emprunts (16), provisions (19), fournisseurs (40), personnel (42), État (44). **Current** à moins d'un an, **non-current** au-delà." },
      { ico: "users-group", t: "Equity : les capitaux propres", d: "Ce qui revient aux associés : **share capital** (101), **reserves** (11), **retained earnings** (12), résultat de l'exercice (13)." },
      { ico: "trending-up", t: "Income, revenue : les produits", d: "Classe 7. **Revenue** désigne le chiffre d'affaires (ventes, services : comptes 70) ; **income** couvre tous les produits." },
      { ico: "trending-down", t: "Expenses : les charges", d: "Classe 6 : achats, services extérieurs, impôts, charges de personnel (**staff costs**), dotations (**depreciation expense**)." },
      { ico: "alert-triangle", t: "Classe 8 : les opérations HAO", d: "Le SYSCOHADA isole les opérations **hors activités ordinaires**. En anglais, on les présente en **other income / other expenses** dans les états financiers, ou en **non-recurring items** dans un reporting de gestion, selon le mapping du groupe. Le terme **extraordinary items** est interdit en IFRS (IAS 1, § 87)." },
    ] },
    { type: "schema", kind: "tableau", titre: "Table de correspondance : 26 comptes SYSCOHADA en anglais", entetes: ["Compte", "Intitulé SYSCOHADA", "En anglais"], lignes: [
      ["101", "Capital social", "Share capital"],
      ["11", "Réserves", "Reserves"],
      ["12", "Report à nouveau", "Retained earnings"],
      ["13", "Résultat net de l'exercice", "Net profit (or loss) for the year"],
      ["16", "Emprunts et dettes assimilées", "Borrowings, loans payable"],
      ["19", "Provisions pour risques et charges", "Provisions"],
      ["21", "Immobilisations incorporelles", "Intangible assets"],
      ["22 à 24", "Terrains, bâtiments, matériel", "Property, plant and equipment (PP&E)"],
      ["28", "Amortissements", "Accumulated depreciation (amortisation for intangibles)"],
      ["31", "Marchandises", "Inventories (terme IFRS, IAS 2), stock (usage britannique) : goods for resale"],
      ["401", "Fournisseurs, dettes en compte", "Trade payables, accounts payable (AP)"],
      ["408", "Fournisseurs, factures non parvenues", "Accrued expenses, accruals"],
      ["411", "Clients", "Trade receivables, accounts receivable (AR)"],
      ["418", "Clients, produits à recevoir", "Accrued income"],
      ["422", "Personnel, rémunérations dues", "Salaries payable, wages payable"],
      ["4431", "TVA facturée sur ventes", "Output VAT"],
      ["4452", "TVA récupérable sur achats", "Input VAT, recoverable VAT"],
      ["476", "Charges constatées d'avance", "Prepaid expenses, prepayments"],
      ["477", "Produits constatés d'avance", "Deferred income, unearned revenue"],
      ["491", "Dépréciations des comptes clients", "Allowance for doubtful debts, loss allowance"],
      ["521", "Banques locales", "Cash at bank"],
      ["571", "Caisse", "Cash on hand, petty cash"],
      ["601", "Achats de marchandises", "Purchases of goods for resale"],
      ["66", "Charges de personnel", "Staff costs, payroll expenses"],
      ["681", "Dotations aux amortissements d'exploitation", "Depreciation expense (charge)"],
      ["701", "Ventes de marchandises", "Sales of goods, revenue"],
    ], note: "Il n'existe pas de traduction anglaise unique du plan SYSCOHADA : les termes retenus sont ceux de l'usage international (IFRS, pratique britannique et américaine). Quand le groupe fournit sa propre table de correspondance, c'est elle qui fait foi." },
    { type: "schema", kind: "journal", titre: "Trois écritures de fin d'année chez Lisanga Distribution, lues en anglais", ecritures: [
      { date: "31/12", libelle: "Facture d'électricité de décembre non reçue : 1 200 000 FC HT. En anglais : an accrual (accrued expense)", lignes: [
        { c: "6052", l: "Électricité (Electricity expense)", d: 1200000 }, { c: "4455", l: "TVA récupérable sur factures non parvenues (Input VAT accrued)", d: 192000 },
        { c: "408", l: "Fournisseurs, factures non parvenues (Accrued expenses)", cr: 1392000 }] },
      { date: "31/12", libelle: "Loyer de janvier payé en décembre et passé en charge (6222) au paiement : 3 000 000 FC à reporter sur janvier. En anglais : a prepayment (prepaid expense)", lignes: [
        { c: "476", l: "Charges constatées d'avance (Prepaid expenses)", d: 3000000 }, { c: "6222", l: "Locations de bâtiments (Rent expense)", cr: 3000000 }] },
      { date: "31/12", libelle: "Amortissement annuel du camion de livraison : 4 000 000 FC. En anglais : the depreciation charge", lignes: [
        { c: "6813", l: "Dotations aux amortissements des immobilisations corporelles (Depreciation expense)", d: 4000000 },
        { c: "2845", l: "Amortissements du matériel de transport (Accumulated depreciation, vehicles)", cr: 4000000 }] },
    ], note: "Les trois écritures sont des « adjusting entries » : des écritures de régularisation passées à la clôture (year-end closing)." },
    { type: "schema", kind: "tableau", titre: "Les faux amis du comptable", entetes: ["Le mot qui piège", "Ce qu'il veut dire en anglais", "Le bon terme"], lignes: [
      ["Balance (générale)", "Balance = un solde", "**Trial balance**"],
      ["Provision (pour dépréciation)", "Au bilan, provision = une dette probable, au passif (IAS 37). Mais **provision for credit losses** (banque) ou **provision for income taxes** (US GAAP) désigne la charge de l'exercice, au compte de résultat", "**Allowance** ou **impairment** pour un actif ; au bilan, **provision** seulement pour le compte 19"],
      ["Produits", "Products = des biens fabriqués", "**Income**, **revenue**"],
      ["Charges", "Au pluriel, charges = surtout des frais facturés (bank charges) ; mais **a depreciation charge**, **the tax charge** = une charge comptabilisée", "**Expenses** pour la classe 6"],
      ["Résultat", "Result = un résultat au sens général", "**Profit**, **loss**, **net income**"],
      ["Exercice", "Exercise = un exercice d'entraînement", "**Financial year**, **fiscal year**"],
      ["Dettes", "Debts = surtout des emprunts", "**Liabilities**, **payables**"],
      ["Amortissement", "Amortisation = surtout les incorporels ou le remboursement d'un emprunt", "**Depreciation** pour les immobilisations corporelles"],
      ["Stock", "Stock = aussi des actions, en anglais américain", "**Inventories** (terme IFRS), **stock** (usage britannique)"],
    ] },
    { type: "schema", kind: "memoire", titre: "Entraînement : le jeu des paires", consigne: "Retournez deux cartes : un terme anglais et son équivalent SYSCOHADA.", paires: [
      ["Trial balance", "Balance générale"],
      ["General ledger", "Grand livre"],
      ["Accrued expenses", "Factures non parvenues (408)"],
      ["Prepaid expenses", "Charges constatées d'avance (476)"],
      ["Trade receivables", "Clients (411)"],
      ["Trade payables", "Fournisseurs (401)"],
      ["Retained earnings", "Report à nouveau (12)"],
      ["Accumulated depreciation", "Amortissements (28)"],
    ] },
    { type: "schema", kind: "tableau", titre: "Dans un e-mail de l'auditeur : comprendre et répondre", entetes: ["Ce que vous lisez", "Ce que cela veut dire", "Une réponse possible"], lignes: [
      ["Please send us the trial balance as at 31 December.", "Envoyez-nous la balance générale au 31 décembre.", "Please find attached the trial balance as at 31 December."],
      ["Could you provide a breakdown of accruals?", "Donnez le détail des charges à payer.", "Attached is the breakdown of accrued expenses (account 408) by supplier."],
      ["The bank balance does not agree with the bank statement.", "Le solde du compte banque ne concorde pas avec le relevé.", "We have prepared the bank reconciliation: the difference relates to two outstanding cheques."],
      ["Please post an adjusting entry for the December rent.", "Passez une écriture de régularisation pour le loyer de décembre.", "The adjusting entry was posted on 31 December."],
      ["What is the ageing of trade receivables?", "Quelle est l'ancienneté des créances clients ?", "Please find the aged receivables report: 12% of the balance is over 90 days."],
    ], note: "« As at 31 December » (au 31 décembre) s'emploie pour un solde ou un bilan ; « for the year ended 31 December » (pour l'exercice clos le 31 décembre), pour un résultat." },
    { type: "schema", kind: "dilemme", titre: "Cas pratique : la ligne « Provisions » du reporting pack", situation: "Le reporting pack de décembre demandé par la maison mère contient une ligne « Provisions ». Lisanga Distribution a deux montants en tête : 45 000 000 FC de **dépréciation des comptes clients** (compte 491) et 12 000 000 FC de **provision pour un litige** avec un ancien salarié (compte 191). Le stagiaire propose de les additionner : 57 000 000 FC sur la ligne « Provisions ».", options: [
      { l: "Additionner les deux sur la ligne « Provisions »", pour: "C'est rapide, et le mot « provision » sert aux deux en français courant", contre: "La dépréciation des clients réduit un actif : la mettre au passif gonfle à la fois les créances et les dettes du groupe, et l'auditeur relèvera l'erreur de classement" },
      { l: "Déclarer 12 000 000 FC en « Provisions » et présenter les créances clients nettes de l'allowance de 45 000 000 FC", pour: "Conforme au sens anglais : une provision est une dette probable (IAS 37) ; la dépréciation est une allowance déduite des trade receivables", contre: "Il faut connaître la table de correspondance du groupe et expliquer l'écart avec la présentation habituelle" },
      { l: "Demander d'abord au groupe sa table de correspondance (mapping)", pour: "Aucune ambiguïté sur la ligne attendue, et un classement identique chaque mois", contre: "Il faut le demander avant la date limite du reporting, sinon l'envoi prend du retard" },
    ], question: "Quelle ligne du reporting doit recevoir chaque montant, et comment l'expliquer en une phrase au contrôleur financier du groupe ?", piste: "Le litige (191) va en **Provisions**, au passif. La dépréciation (491) vient en déduction des **trade receivables** : on la présente en **allowance for doubtful debts** (ou loss allowance), jamais en provision. Une phrase suffit : « The CDF 45 million relates to the loss allowance on trade receivables and is deducted from receivables; only the CDF 12 million litigation provision is reported under Provisions. » Si le groupe a son propre mapping, on le suit et on garde la correspondance par écrit." },
    { type: "pieges", puces: [
      "Traduire « balance générale » par **balance** ou **balance sheet** : la balance générale est le **trial balance** ; le balance sheet est le bilan.",
      "Mettre les dépréciations (comptes 29, 39, 49) en **provisions** : au bilan, une provision est toujours un passif ; une dépréciation est une **allowance** ou une **impairment** déduite de l'actif. Seule la dotation correspondante peut s'appeler **provision for credit losses**, au compte de résultat.",
      "Confondre **depreciation expense** (la dotation de l'exercice, compte 681) et **accumulated depreciation** (le cumul au bilan, compte 28).",
      "Écrire « products » pour les produits comptables : on dit **income** ou **revenue**.",
      "Confondre **accrued expenses** (une charge de l'exercice pas encore facturée, compte 408) et **prepaid expenses** (une charge payée d'avance, compte 476).",
      "Mélanger l'anglais britannique et américain dans un même document : choisissez **stock** ou **inventories**, **cheque** ou **check**, et gardez-les jusqu'au bout.",
    ] },
    { type: "articles", refs: [
      "Acte uniforme relatif au droit comptable et à l'information financière (AUDCIF, 2017) et Système comptable OHADA révisé : plan de comptes et intitulés français (plan SYSCOHADA de l'application).",
      "IASB, Conceptual Framework for Financial Reporting (2018) : définitions de assets, liabilities, equity, income et expenses. IAS 37, Provisions, Contingent Liabilities and Contingent Assets : sens du mot provision au bilan. IAS 1, Presentation of Financial Statements, § 87 : pas d'extraordinary items. IAS 2, Inventories.",
      "Cambridge Dictionary (dictionary.cambridge.org) et Oxford Learner's Dictionaries (oxfordlearnersdictionaries.com) : sens courant, prononciation et usage britannique ou américain des termes du module.",
    ] },
  ],
  narration: [
    "Bienvenue dans le parcours d'anglais professionnel pour la finance. Notre fil rouge : Lisanga Distribution, une entreprise fictive de Kinshasa qui envoie chaque mois un reporting en anglais à sa maison mère.",
    "Première bonne nouvelle : l'anglais comptable ne change pas la comptabilité. La partie double est la même. On parle de debit et de credit, on passe des journal entries, on les reporte au general ledger, le grand livre, et on vérifie l'équilibre avec le trial balance, la balance générale.",
    "Tous les comptes se rangent en cinq familles : les assets, c'est l'actif ; les liabilities, ce sont les dettes ; l'equity, ce sont les capitaux propres ; l'income ou le revenue, ce sont les produits ; et les expenses, ce sont les charges.",
    "Votre meilleur pont, c'est le numéro de compte SYSCOHADA. Le compte 401 Fournisseurs devient trade payables, le compte 411 Clients devient trade receivables, le compte 408 devient accrued expenses, et le compte 476 devient prepaid expenses.",
    "Attention aux faux amis. En anglais, balance veut dire solde. Au bilan, une provision est toujours une dette, au passif : la dépréciation des clients se dit allowance for doubtful debts. En banque, en revanche, provision for credit losses désigne la dotation de l'exercice. Et les produits ne sont pas des products, mais de l'income ou du revenue.",
    "Enfin, quand la maison mère fournit sa table de correspondance, le mapping, c'est elle qui fait foi. Dans le module suivant, nous lirons un bilan et un compte de résultat en anglais, ligne par ligne.",
  ],
  qcm: [
    { q: "Comment dit-on « balance générale » en anglais ?", r: ["Trial balance", "Balance sheet", "General balance", "Bank balance"], b: 0, e: "Le balance sheet est le bilan ; balance employé seul veut dire « solde »." },
    { q: "Que désigne « balance sheet » ?", r: ["Le bilan", "La balance générale", "Le relevé bancaire", "Le compte de résultat"], b: 0, e: "Le compte de résultat se dit income statement, statement of profit or loss (terme IFRS) ou profit and loss account." },
    { q: "Comment dit-on « grand livre » ?", r: ["General ledger", "Great book", "Day book", "Chart of accounts"], b: 0, e: "Le day book est le journal ; le chart of accounts est le plan comptable." },
    { q: "Quel terme anglais correspond au compte 401 Fournisseurs ?", r: ["Trade payables (accounts payable)", "Trade receivables", "Accrued income", "Supplier income"], b: 0, e: "Les fournisseurs sont des dettes : payables. Les clients sont des créances : receivables." },
    { q: "Quel terme anglais correspond au compte 411 Clients ?", r: ["Trade receivables (accounts receivable)", "Trade payables", "Deferred income", "Customer liabilities"], b: 0, e: "Le compte 411 est une créance, donc un actif : receivables." },
    { q: "Une facture d'électricité de décembre, non reçue au 31 décembre, est enregistrée au crédit du compte 408. Comment l'auditeur appelle-t-il ce montant ?", r: ["An accrued expense (an accrual)", "A prepaid expense", "A provision", "Deferred income"], b: 0, e: "La charge appartient à l'exercice, mais la facture n'est pas encore arrivée : c'est une accrual." },
    { q: "Le loyer de janvier, payé en décembre, est porté au compte 476. Comment dit-on en anglais ?", r: ["A prepaid expense (a prepayment)", "An accrued expense", "Accrued income", "Retained earnings"], b: 0, e: "La charge est payée d'avance : prepaid expense, ou prepayment." },
    { q: "Comment traduit-on « Report à nouveau » (compte 12) ?", r: ["Retained earnings", "Share capital", "Net profit for the year", "Statutory reserves"], b: 0, e: "Les bénéfices non distribués des exercices antérieurs : retained earnings." },
    { q: "Dans un reporting en anglais, la ligne « Provisions » désigne :", r: ["Des dettes probables : le compte 19 Provisions pour risques et charges", "Les dépréciations des comptes clients (491)", "Les amortissements (28)", "Les stocks de marchandises"], b: 0, e: "Au bilan (IAS 37), une provision est toujours un passif." },
    { q: "Comment présente-t-on la dépréciation des comptes clients (491) en anglais ?", r: ["Allowance for doubtful debts (loss allowance)", "Provision for liabilities", "Accumulated depreciation", "Bad debt income"], b: 0, e: "Elle vient en déduction des trade receivables : c'est une allowance, pas une provision." },
    { q: "Le compte 28 Amortissements, au bilan, se traduit par :", r: ["Accumulated depreciation", "Depreciation expense", "Amortised loans", "Impairment income"], b: 0, e: "La dotation de l'exercice (681) est la depreciation expense ; le cumul au bilan (28) est l'accumulated depreciation." },
    { q: "Que signifient « Dr » et « Cr » dans une écriture ?", r: ["Débit et crédit", "Dette et créance", "Directeur et contrôleur", "Date et référence"], b: 0, e: "Dr pour debit, Cr pour credit : on débite (Dr) le compte 476, on crédite (Cr) le compte 6222." },
    { q: "Que veut dire : « Please post an adjusting entry » ?", r: ["Passez une écriture de régularisation", "Envoyez l'écriture par la poste", "Publiez l'ajustement sur le site", "Annulez l'écriture d'ajustement"], b: 0, e: "To post an entry : passer, comptabiliser une écriture." },
    { q: "Au pluriel et employé seul, le mot « charges » désigne le plus souvent :", r: ["Des frais facturés, comme les bank charges", "Toutes les charges de la classe 6", "Les capitaux propres", "Les produits constatés d'avance"], b: 0, e: "Les charges de la classe 6 se disent expenses. Au singulier, a charge peut aussi désigner une charge comptabilisée : the depreciation charge." },
    { q: "Le « revenue » d'un compte de résultat anglais correspond à :", r: ["Le chiffre d'affaires : ventes et services vendus (comptes 70)", "Le résultat net de l'exercice", "Le revenu imposable", "Les seuls produits financiers"], b: 0, e: "Revenue est le chiffre d'affaires ; le résultat net se dit net profit ou net income." },
  ],
};

export const MODULES_ANGLAIS_FIN = [APF1];

// Plan du parcours (titres provisoires des modules à rédiger)
export const PLAN_ANGLAIS_FIN = [
  ["APF1", "Le vocabulaire comptable anglais et sa correspondance SYSCOHADA"],
  ["APF2", "Lire des états financiers en anglais : balance sheet, income statement, cash flow"],
  ["APF3", "L'anglais bancaire : KYC, AML, compliance, crédit documentaire et reporting au groupe"],
  ["APF4", "Les écrits professionnels : e-mails, rapports mensuels, réponses aux auditeurs"],
  ["APF5", "Audit et contrôle interne : findings, recommandations, plans d'action"],
  ["APF6", "Carrière : CV et entretien en anglais pour un poste en finance"],
];
