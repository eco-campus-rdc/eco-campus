// ══════════════ ATTESTATIONS : PARCOURS ET RÈGLES DE DÉLIVRANCE ══════════════
// Fichier CommonJS partagé par l'application (aperçu de l'avancement) et la fonction serveur
// api/attestation.js (contrôle et délivrance) : les deux appliquent exactement les mêmes règles.
//
// Deux attestations par parcours :
// - de suivi : tous les éléments du parcours sont faits (QCM passé ou module terminé) ;
// - de réussite : chaque élément évalué au moins SEUIL_ELEMENT %, moyenne au moins SEUIL_MOYENNE %.
// Scores lus dans users/{uid}.scores (meilleur score conservé) ; progression dans users/{uid}.progress.
// Un élément peut porter un coefficient (coef, 1 par défaut) : la moyenne est alors pondérée.
// Parcours « certificat » (SYCEBNL) : l'attestation de réussite s'intitule « certificat » et le PDF porte un relevé de notes.

const SEUIL_ELEMENT = 70;
const SEUIL_MOYENNE = 80;
// Signature au nom de l'organisme, sans nom de personne (les attestations déjà délivrées gardent leur fiche, mais le PDF
// et la page de vérification n'affichent plus de nom : voir src/attest/pdf.js et VerifAttestation.jsx)
const SIGNATAIRE = { nom: "", fonction: "La Direction pédagogique" };
const ORGANISME = "Éco-Campus RDC";

// Leçons du Code des impôts (doit rester aligné sur src/fiscal/modules — vérifié par regles.test.js)
const FISC = [
  ["F1", "Panorama du système fiscal congolais"], ["F2", "Impôt sur les bénéfices et profits (IBP), jusqu'en 2025"],
  ["F3", "Impôt professionnel sur les rémunérations (IPR)"], ["F4", "Impôt mobilier et impôt sur les revenus locatifs"],
  ["F5", "Le régime des entreprises de petite taille"], ["F6", "Taxe sur la valeur ajoutée (TVA)"],
  ["F7", "Obligations déclaratives et contrôle fiscal"], ["F8", "Sanctions, recouvrement et contentieux"],
  ["F9", "Impôts réels, TSCR et conventions fiscales"], ["F10", "Import-export : procédures, documents et change"],
  ["F11", "La paie en RDC : du brut au net, cotisations et écritures"], ["F12", "La TVA en pratique : déclarer son mois sans erreur"],
  ["F13", "La facture normalisée : émettre, vérifier, déduire"],
  ["F14", "L'IRPP : l'impôt sur le revenu des personnes physiques (réforme 2026)"],
  ["F15", "L'impôt sur les sociétés (IS)"],
];

// Modules de finance d'entreprise (doit rester aligné sur src/finance/modules — vérifié par regles.test.js)
const FIN = [
  ["FE1", "Le coût du capital"], ["FE2", "Rentabilité, effet de levier et création de valeur"], ["FE3", "Choisir un investissement"],
  ["FE4", "Choisir un financement"], ["FE5", "Évaluer une entreprise"], ["FE6", "Gérer le risque de change USD/CDF"],
  ["FE7", "Affecter le résultat d'une société (OHADA)"],
];

// Modules SYCEBNL (doit rester aligné sur src/sycebnl/modules — vérifié par regles.test.js) et examen final
const SYC = [
  ["SB1", "Les EBNL et le cadre SYCEBNL"], ["SB2", "Bases comptables, organisation et contrôle interne"],
  ["SB3", "Le plan de comptes SYCEBNL : neuf classes"], ["SB4", "Achats, charges, avances et personnel"],
  ["SB5", "Cotisations, dons, legs et dotations"], ["SB6", "Subventions, fonds affectés et projets"],
  ["SB7", "Immobilisations, stocks, trésorerie et contributions en nature"], ["SB8", "Clôture, budget et analyse financière"],
];
// Modules de comptabilité bancaire (GCEC de la BCC ; aligné sur src/banque/modules — vérifié par les tests)
const BQ = [
  ["B1", "La banque et son cadre comptable en RDC"], ["B2", "Le plan de comptes du GCEC et les attributs d'identification"],
  ["B3", "Dépôts et crédits de la clientèle"], ["B4", "Moyens de paiement, compensation et comptes de liaison"],
  ["B5", "Trésorerie, Banque Centrale et opérations interbancaires"], ["B6", "Titres, devises et engagements hors-bilan"],
  ["B7", "Créances en souffrance, intérêts réservés et provisions"], ["B8", "Soldes de gestion, états financiers et reporting à la BCC"],
  ["B9", "Les états financiers d'une banque"], ["B10", "Analyser une banque : rentabilité, risque, liquidité, solvabilité"],
  ["B11", "Agios, escompte et conditions de banque"], ["B12", "Affacturage, crédit-bail, commerce extérieur et garanties"],
];
const cleBq = id => `BQ-${id}`;
// Modules Recouvrement des créances et sûretés OHADA, 4 niveaux, après la Banque (aligné sur src/recouvrement/modules — vérifié par les tests)
const RC = [
  ["RC1", "Le recouvrement amiable : du suivi des créances à la mise en demeure"],
  ["RC2", "Le cadre OHADA de l'exécution : titre exécutoire, huissier et Acte uniforme de 2023"],
  ["RC3", "L'injonction de payer pas à pas (et l'injonction de délivrer ou de restituer)"],
  ["RC4", "Les saisies : conservatoires et d'exécution, du compte bancaire au mobile money"],
  ["RC5", "Les sûretés : ce que vérifie un banquier avant de prêter"],
  ["RC6", "Cas de synthèse : un impayé, de la relance à l'encaissement"],
];
const cleRc = id => `RC-${id}`;
// Modules d'éducation financière (grand public ; aligné sur src/eduf/modules — vérifié par les tests)
const EF = [
  ["EF1", "Mon argent, mon budget"], ["EF2", "Épargner, même avec peu"], ["EF3", "Banque et Mobile Money : utiliser les services financiers"],
  ["EF4", "Emprunter sans se piéger"], ["EF5", "Dollar, franc congolais et inflation"], ["EF6", "Se protéger : assurances, arnaques et recours"],
  ["EF7", "Faire fructifier son argent"], ["EF8", "Préparer l'avenir"],
];
const cleEf = id => `EF-${id}`;
// Modules de droit du travail (Code du travail 2002, loi n° 16/010 de 2016 ; aligné sur src/travail/modules — vérifié par les tests)
const DT = [
  ["DT1", "Le cadre du droit du travail en RDC"], ["DT2", "Le contrat de travail : CDD, CDI et période d'essai"],
  ["DT3", "Exécuter le contrat : obligations, discipline, maladie et maternité"], ["DT4", "Temps de travail, salaire et congés"],
  ["DT5", "La fin du contrat : préavis, licenciement et décompte final"], ["DT6", "Faire valoir ses droits : inspection, conciliation, tribunal et syndicats"],
];
const cleDt = id => `DT-${id}`;
// Modules La paie en RDC, 4 niveaux, après le Droit du travail (aligné sur src/paie/modules — vérifié par les tests)
const PA = [
  ["PA1", "Le bulletin de paie : lire et comprendre chaque ligne"],
  ["PA2", "Du brut au net : heures supplémentaires, primes, avantages et éléments immunisés"],
  ["PA3", "La retenue d'impôt sur les salaires : de l'IPR à l'IRPP 2026"],
  ["PA4", "Déclarer et payer : CNSS, impôt sur salaires, INPP et ONEM"],
  ["PA5", "Comptabiliser la paie en SYSCOHADA révisé"],
  ["PA6", "Contrôler la paie : rapprochements, fraudes et décompte final"],
];
const clePa = id => `PA-${id}`;
// Modules d'éthique, 4 niveaux (aligné sur src/ethique/modules — vérifié par les tests)
const ETH = [
  ["ET1", "Éthique, morale, droit : poser les bases"], ["ET2", "Reconnaître un dilemme et le résoudre avec méthode"],
  ["ET3", "Les grandes théories pour juger une action"], ["ET4", "Argent, cadeaux et conflits d'intérêts"],
  ["ET5", "Éthique professionnelle : le comptable et le contrôleur"], ["ET6", "Confidentialité, vérité et lancement d'alerte"],
  ["ET7", "Éthique publique et redevabilité"], ["ET8", "Dilemmes de notre temps : numérique, santé, environnement"],
];
const cleEth = id => `ET-${id}`;
// Modules Fraude et corruption, 4 niveaux, après l'Éthique (aligné sur src/fraude/modules — vérifié par les tests)
const FC = [
  ["FC1", "Fraude et corruption : de quoi parle-t-on ?"], ["FC2", "Ce que dit la loi : le Code pénal et les conventions"],
  ["FC3", "La mendicité corruptive : quand on vous tend la main"], ["FC4", "L'exposition à la corruption : postes, processus et signaux d'alerte"],
  ["FC5", "La fraude en entreprise : du triangle de la fraude aux comptes inexacts"], ["FC6", "Corruption et blanchiment : suivre l'argent"],
  ["FC7", "Prévenir et signaler : contrôle interne, institutions et alerte"],
];
const cleFc = id => `FC-${id}`;
// Modules du Code minier (loi n° 007/2002 modifiée par la loi n° 18/001 de 2018 ; aligné sur src/mines/modules — vérifié par les tests)
const MIN = [
  ["MI1", "Le cadre : à qui appartiennent les mines ?"], ["MI2", "Les droits miniers : du permis de recherches au permis d'exploitation"],
  ["MI3", "L'exploitation artisanale : coopératives, négociants, traçabilité"], ["MI4", "La fiscalité minière : redevance, impôts et superprofits"],
  ["MI5", "Communautés, environnement et droits humains"], ["MI6", "Transparence, contrôle et contenu local"],
];
const cleMin = id => `MI-${id}`;
// Les IFRS expliquées, orientées banque (aligné sur src/ifrs/modules — vérifié par les tests)
const IFRS = [
  ["IF1", "Le socle : cadre conceptuel, états financiers et carte des normes"], ["IF2", "IFRS 9 (1) : classer les instruments financiers, juste valeur et présentation"],
  ["IF3", "IFRS 9 (2) : coût amorti et taux d'intérêt effectif"], ["IF4", "IFRS 9 (3) : dépréciation ECL et IFRS 7"],
  ["IF5", "IFRS 15 et IFRS 16 : commissions et contrats de location"], ["IF6", "IAS 12 et IAS 21 : impôts différés et devises USD / CDF"],
  ["IF7", "Immobilisations, dépréciations, provisions et avantages du personnel"], ["IF8", "Groupes, informations à fournir et révision générale"],
];
const cleIfrs = id => `IF-${id}`;
// Les documents commerciaux, du devis au reçu (aligné sur src/commerce/modules — vérifié par les tests)
const DOC = [
  ["DC1", "La chaîne des documents commerciaux"], ["DC2", "Avant la vente : devis, facture pro forma et bon de commande"],
  ["DC3", "La livraison : bon de livraison, bon de réception et lettre de voiture"], ["DC4", "La facture : mentions obligatoires et calcul"],
  ["DC5", "Après la facture : avoirs, notes de débit, règlement et relevé"], ["DC6", "Comptabiliser, classer et contrôler les documents commerciaux"],
];
const cleDc = id => `DC-${id}`;
// Anglais : les phrasal verbs (aligné sur src/anglais/fiches — vérifié par les tests)
const ANG = [
  ["PV1", "Se déplacer : get in, get on, get off, get out of, get to"], ["PV2", "S'habiller : put on, take off, try on, dress up, pick out"],
  ["PV3", "Regarder et chercher : look at, look for, look after, look up, look forward to"], ["PV4", "Au bureau : fill in, hand in, set up, carry out, back up"],
  ["PV5", "Au téléphone et en réunion : call back, hang up, hold on, point out, go over"], ["PV6", "Argent et affaires : pay back, run out of, cut down on, take over, turn down"],
];
const cleAng = id => `PV-${id}`;
// Anglais pour la finance (aligné sur src/anglaisfin/modules — vérifié par les tests). Modules rédigés seulement :
const APF = [
  ["APF1", "Le vocabulaire comptable anglais et sa correspondance SYSCOHADA"],
  ["APF2", "Lire des états financiers en anglais : balance sheet, income statement, cash flow"],
  ["APF3", "Cas pratique : les états financiers de ZAO IMMO SARL présentés en anglais"],
  ["APF4", "L'anglais bancaire : KYC, AML, compliance, crédit documentaire et reporting au groupe"],
  ["APF5", "Les écrits professionnels : e-mails, rapports mensuels, réponses aux auditeurs"],
  ["APF6", "Audit et contrôle interne : findings, recommandations, plans d'action"],
  ["APF7", "Carrière : CV et entretien en anglais pour un poste en finance"],
];
const cleApf = id => `APF-${id}`;
// Administration des entreprises (aligné sur src/gestion/modules — vérifié par les tests)
const GES = [
  ["AE1", "L'entreprise, son environnement et sa forme juridique"], ["AE2", "Organiser : structures, postes et processus"],
  ["AE3", "Diriger : décider, motiver, communiquer"], ["AE4", "Gérer les ressources humaines"],
  ["AE5", "Vendre et fidéliser : marketing et relation client"], ["AE6", "Produire avec qualité : amélioration continue"],
  ["AE7", "Piloter : objectifs, budget et tableau de bord"],
];
const cleAe = id => `AE-${id}`;
// SYSCOHADA révisé, niveau 1 : 12 modules (aligné sur src/syscohada/modules — vérifié par les tests)
const SYS1 = [
  ["S1", "Le cadre OHADA et les principes comptables"], ["S2", "La partie double : journal, grand livre et balance"],
  ["S3", "Le plan de comptes et le bilan"], ["S4", "Le compte de résultat et les soldes intermédiaires de gestion"],
  ["S5", "Achats, ventes, réductions et factures d'avoir"], ["S6", "La TVA : comptes et liquidation mensuelle"],
  ["S7", "Règlements et effets de commerce"], ["S8", "Les stocks : inventaire et valorisation"],
  ["S9", "La paie : salaires, CNSS et IPR"], ["S10", "Immobilisations, amortissements et cessions"],
  ["S11", "Provisions et dépréciations"], ["S12", "Clôture : régularisations, états financiers et affectation du résultat"],
];
const cleSys1 = id => `SY-${id}`;
const CLE_FINAL_SYC = "SYC-FINAL";
const COEF_FINAL_SYC = 2; // = COEF_FINAL
const cleSyc = id => `SYC-${id}`;

// Examen final de chaque parcours : clé du score (users.scores), nombre de questions par passage, page qui l'héberge.
// progressif : les éléments s'ouvrent dans l'ordre (le suivant quand le précédent est réussi à SEUIL_ELEMENT %).
const COEF_FINAL = 2;
const EXAMENS = {
  "SYS-N1": { cle: "SYS1-FINAL", nbQ: 30, heures: 1, vue: "mods", progressif: true },
  FISC: { cle: "FISC-FINAL", nbQ: 40, heures: 1.5, vue: "fisc", progressif: true },
  "SYS-N2": { cle: "SYS2-FINAL", nbQ: 30, heures: 1, vue: "jrn", progressif: true },
  FIN: { cle: "FIN-FINAL", nbQ: 30, heures: 1, vue: "fin", progressif: true },
  SYCEBNL: { cle: CLE_FINAL_SYC, nbQ: 30, heures: 1, vue: "syc", progressif: true },
  BANQUE: { cle: "BQ-FINAL", nbQ: 30, heures: 1, vue: "banq", progressif: true },
  RECOUV: { cle: "RC-FINAL", nbQ: 30, heures: 1, vue: "recouv", progressif: true },
  EDUF: { cle: "EF-FINAL", nbQ: 30, heures: 1, vue: "eduf", progressif: true },
  DTRAV: { cle: "DT-FINAL", nbQ: 30, heures: 1, vue: "dtrav", progressif: true },
  PAIE: { cle: "PA-FINAL", nbQ: 30, heures: 1, vue: "paie", progressif: true },
  ETHIQ: { cle: "ET-FINAL", nbQ: 30, heures: 1, vue: "ethique", progressif: true },
  FRAUDE: { cle: "FC-FINAL", nbQ: 30, heures: 1, vue: "fraude", progressif: true },
  MINES: { cle: "MI-FINAL", nbQ: 30, heures: 1, vue: "mines", progressif: true },
  IFRS: { cle: "IF-FINAL", nbQ: 30, heures: 1, vue: "ifrs", progressif: true },
  COMM: { cle: "DC-FINAL", nbQ: 30, heures: 1, vue: "dcom", progressif: true },
  GEST: { cle: "AE-FINAL", nbQ: 30, heures: 1, vue: "gest", progressif: true },
  ANG: { cle: "PV-FINAL", nbQ: 30, heures: 1, vue: "angl", progressif: true },
  APF: { cle: "APF-FINAL", nbQ: 30, heures: 1, vue: "anglf", progressif: true },
};

const PARCOURS = [
  { id: "SYS-N1", titre: "Comptabilité SYSCOHADA révisé — Niveau 1 : fondamentaux", court: "SYSCOHADA · Niveau 1", certificat: true,
    description: "Les 12 modules de comptabilité générale (cadre OHADA et principes, partie double, bilan, compte de résultat, achats et ventes, TVA, règlements et effets, stocks, paie, immobilisations, provisions et dépréciations, clôture et affectation du résultat), l'exercice « Quel compte ? » sur l'ensemble du plan et l'examen final de 30 questions, coefficient 2." },
  { id: "FISC", titre: "Fiscalité congolaise — Le Code des impôts", court: "Fiscalité RDC", certificat: true,
    description: "Les 15 modules de la fiscalité congolaise, à jour de la réforme de 2026 : IS et IRPP, TVA, obligations et contrôle, contentieux, import-export, paie, facture normalisée, ainsi que l'IBP, l'IPR, l'IM et l'IRL des exercices antérieurs, et l'examen final de 40 questions, coefficient 2." },
  { id: "SYS-N2", titre: "Comptabilité SYSCOHADA révisé — Niveau 2 : pratique", court: "SYSCOHADA · Niveau 2", certificat: true,
    description: "Monographie ZAO IMMO SARL (tenue comptable d'un exercice) et exercice « Quel compte ? » classe par classe et examen final pratique de 30 écritures, coefficient 2." },
  { id: "FIN", titre: "Finance d'entreprise — RDC et espace OHADA", court: "Finance d'entreprise", certificat: true,
    description: "Les 7 modules de finance d'entreprise : coût du capital, levier et création de valeur, investissement, financement, évaluation, risque de change USD/CDF et affectation du résultat OHADA, avec 16 cas corrigés, et l'examen final de 30 questions, coefficient 2." },
  { id: "SYCEBNL", titre: "Comptabilité des entités à but non lucratif — SYCEBNL (OHADA)", court: "SYCEBNL", certificat: true,
    description: "Les 8 modules du SYCEBNL (cadre, bases et contrôle interne, plan de comptes, charges et avances, ressources propres, fonds affectés et projets, actifs et trésorerie, clôture et analyse financière) et l'examen final de 30 questions, coefficient 2." },
  { id: "BANQUE", titre: "Comptabilité bancaire en RDC — Guide comptable des établissements de crédit (BCC)", court: "Comptabilité bancaire", certificat: true,
    description: "Les 12 modules de comptabilité bancaire selon le GCEC de la Banque Centrale du Congo (cadre, plan de comptes, clientèle, paiements et compensation, trésorerie et BCC, titres, devises et hors-bilan, créances en souffrance, soldes de gestion et reporting, états financiers, analyse financière, agios et escompte, financements spécialisés et garanties) et l'examen final de 30 questions, coefficient 2." },
  { id: "RECOUV", titre: "Recouvrement des créances et sûretés OHADA — de la relance à l'encaissement", court: "Recouvrement des créances", certificat: true,
    description: "Les 6 modules de recouvrement en 4 niveaux (facile : relances, balance âgée et mise en demeure ; moyen : titre exécutoire et Acte uniforme révisé de 2023, injonction de payer pas à pas ; difficile : saisies sur comptes bancaires, mobile money et meubles, sûretés de l'Acte uniforme de 2010 ; très avancé : un dossier complet avec toutes les écritures SYSCOHADA), avec caricatures et cas pratiques, et l'examen final de 30 questions, coefficient 2." },
  { id: "EDUF", titre: "Éducation financière — Bien gérer son argent en RDC", court: "Éducation financière", certificat: true,
    description: "Les 8 modules d'éducation financière (budget, épargne, banque et Mobile Money, crédit, monnaies et inflation, assurances et arnaques, investissement, préparation de l'avenir), avec simulateurs, et l'examen final de 30 questions, coefficient 2." },
  { id: "DTRAV", titre: "Droit du travail en RDC — Code du travail et réforme de 2016", court: "Droit du travail", certificat: true,
    description: "Les 6 modules de droit du travail congolais (cadre et réforme de 2016, contrat et période d'essai, exécution, maladie et maternité, temps de travail, salaire et congés, préavis et fin du contrat, conciliation, tribunal et syndicats), avec un simulateur de préavis, et l'examen final de 30 questions, coefficient 2." },
  { id: "PAIE", titre: "La paie en RDC — du bulletin à la déclaration", court: "La paie en RDC", certificat: true,
    description: "Les 6 modules de paie en 4 niveaux (facile : lire un bulletin ; moyen : brut, heures supplémentaires, éléments immunisés et retenue d'impôt sur salaires 2026 ; difficile : déclarations CNSS, DGI, INPP et ONEM, écritures SYSCOHADA ; très avancé : contrôle de la paie, fraudes et décompte final), avec simulateurs, caricatures et cas pratiques, et l'examen final de 30 questions, coefficient 2." },
  { id: "ETHIQ", titre: "Questions et dilemmes éthiques — de la vie quotidienne au bien commun", court: "Éthique", certificat: true,
    description: "Les 8 modules d'éthique en 4 niveaux (facile : bases et méthode ; moyen : théories, argent et conflits d'intérêts ; difficile : éthique du comptable, confidentialité et lancement d'alerte ; très avancé : éthique publique et redevabilité, dilemmes du numérique, de la santé et de l'environnement), avec caricatures et cas pratiques, et l'examen final de 30 questions, coefficient 2." },
  { id: "FRAUDE", titre: "Fraude et corruption — comprendre, reconnaître, refuser", court: "Fraude et corruption", certificat: true,
    description: "Les 7 modules sur la fraude et la corruption en 4 niveaux (facile : les mots justes ; moyen : le Code pénal et les conventions, la mendicité corruptive ; difficile : postes exposés et signaux d'alerte, fraude en entreprise et comptes inexacts ; très avancé : blanchiment, prévention, institutions et signalement), avec caricatures et cas pratiques, et l'examen final de 30 questions, coefficient 2." },
  { id: "MINES", titre: "Le Code minier expliqué — loi n° 007/2002 révisée en 2018", court: "Code minier", certificat: true,
    description: "Les 6 modules du Code minier congolais (propriété du sous-sol et acteurs, droits miniers et parts de l'État, exploitation artisanale et traçabilité, redevance, impôts et superprofits, communautés, environnement et droits humains, transparence et contenu local), avec caricatures animées, un simulateur de redevance et l'examen final de 30 questions, coefficient 2." },
  { id: "IFRS", titre: "Les IFRS expliquées — normes internationales, orientées banque", court: "IFRS", certificat: true,
    description: "Les 8 modules IFRS (socle et carte des 42 normes ; IFRS 9 : classement, coût amorti et TIE, pertes attendues ECL ; IFRS 15 et 16 ; IAS 12 et IAS 21 ; immobilisations, dépréciations, provisions et IAS 19 ; groupes et informations à fournir), avec simulateurs, arbres de décision, flashcards à répétition espacée et l'examen final de 30 questions, coefficient 2." },
  { id: "COMM", titre: "Les documents commerciaux — du devis au reçu", court: "Documents commerciaux", certificat: true,
    description: "Les 6 modules des documents commerciaux (chaîne documentaire ; devis, facture pro forma et bon de commande ; bon de livraison, réserves et bon de réception ; facture normalisée et calcul en cascade avec TVA à 16 % ; avoirs, notes de débit, règlements et relevé ; écritures SYSCOHADA, classement et rapprochement à trois voies), avec caricatures animées et cas pratiques, et l'examen final de 30 questions, coefficient 2." },
  { id: "GEST", titre: "Administration des entreprises — organiser, diriger, piloter", court: "Administration des entreprises", certificat: true,
    description: "Les 7 modules d'administration des entreprises (l'entreprise, son environnement et sa forme juridique OHADA ; organisation, postes et processus ; leadership, décision et motivation ; ressources humaines ; marketing et fidélisation ; qualité et amélioration continue ; budget, écarts et tableau de bord), avec caricatures animées et cas pratiques, et l'examen final de 30 questions, coefficient 2." },
  { id: "ANG", titre: "Anglais : les phrasal verbs — comprendre et parler au quotidien et au bureau", court: "Anglais · phrasal verbs", certificat: true,
    description: "Les 6 modules d'anglais consacrés aux phrasal verbs (se déplacer ; s'habiller ; regarder et chercher ; au bureau ; au téléphone et en réunion ; argent et affaires), 30 verbes illustrés avec prononciation, des évaluations sous forme de jeux et l'examen final de 30 questions, coefficient 2." },
  { id: "APF", titre: "Anglais pour la finance — comptabilité, états financiers et reporting", court: "Anglais pour la finance", certificat: true,
    description: "Les modules d'anglais professionnel des comptables et financiers (vocabulaire comptable et correspondance SYSCOHADA ; lecture des états financiers en anglais ; cas ZAO IMMO SARL présenté en anglais à un investisseur), avec tableaux de correspondance, écritures lues en anglais, jeu des paires, cas pratiques et l'examen final de 30 questions, coefficient 2." },
];

// Modules de cours pris en compte : ceux publiés (on !== false), dans l'ordre du catalogue
const modulesActifs = modules => (modules || []).filter(m => m && m.on !== false).sort((a, b) => (a.ordre || 0) - (b.ordre || 0));

// Éléments d'un parcours hors examen final : { cle, titre, heures, evalue } (cle = clé de users.scores / users.progress)
function elementsBase(id, modules) {
  // 12 modules d'1 h 30 (leçon, écritures, audio, QCM), puis l'exercice « Quel compte ? » toutes classes.
  // Les modules publiés par les formateurs (Firestore) ne font plus partie du parcours certifiant.
  if (id === "SYS-N1") return [
    ...SYS1.map(([f, t]) => ({ cle: cleSys1(f), titre: `${f} · ${t}`, heures: 1.5, evalue: true })),
    { cle: "CPT-T", titre: "Exercice « Quel compte ? » — toutes classes", heures: 2, evalue: true },
  ];
  if (id === "FISC") return FISC.map(([f, t]) => ({ cle: `FISC-${f}`, titre: `${f} · ${t}`, heures: 1, evalue: true }));
  // 2 h par module : leçon et cas corrigés
  if (id === "FIN") return FIN.map(([f, t]) => ({ cle: `FIN-${f}`, titre: `${f} · ${t}`, heures: 2, evalue: true }));
  // 1 h 30 par module (leçon, audio, QCM)
  if (id === "BANQUE") return BQ.map(([f, t]) => ({ cle: cleBq(f), titre: `${f} · ${t}`, heures: 1.5, evalue: true }));
  if (id === "RECOUV") return RC.map(([f, t]) => ({ cle: cleRc(f), titre: `${f} · ${t}`, heures: 1, evalue: true }));
  // 1 h par module (leçon, simulateur, audio, QCM)
  // 1 h 30 par module (leçon, simulateur de préavis, audio, QCM)
  if (id === "DTRAV") return DT.map(([f, t]) => ({ cle: cleDt(f), titre: `${f} · ${t}`, heures: 1.5, evalue: true }));
  // 1 h 30 par module (leçon, simulateur de paie, caricature, cas pratique, audio, QCM)
  if (id === "PAIE") return PA.map(([f, t]) => ({ cle: clePa(f), titre: `${f} · ${t}`, heures: 1.5, evalue: true }));
  // 1 h par module (leçon, caricature, cas pratique, audio, QCM)
  // 1 h 30 par module (leçon, caricature animée, simulateur, audio, QCM)
  // 2 h par module (leçon, simulateurs, arbres de décision, flashcards, audio, QCM)
  if (id === "IFRS") return IFRS.map(([f, t]) => ({ cle: cleIfrs(f), titre: `${f} · ${t}`, heures: 2, evalue: true }));
  // 1 h par module (fiches illustrées, prononciation, jeu des paires, évaluation en jeux)
  if (id === "ANG") return ANG.map(([f, t]) => ({ cle: cleAng(f), titre: `${f} · ${t}`, heures: 1, evalue: true }));
  // 1 h par module (leçon, tableaux de correspondance, écritures, jeu des paires, audio, QCM)
  if (id === "APF") return APF.map(([f, t]) => ({ cle: cleApf(f), titre: `${f} · ${t}`, heures: 1, evalue: true }));
  if (id === "GEST") return GES.map(([f, t]) => ({ cle: cleAe(f), titre: `${f} · ${t}`, heures: 1.5, evalue: true }));
  if (id === "COMM") return DOC.map(([f, t]) => ({ cle: cleDc(f), titre: `${f} · ${t}`, heures: 1.5, evalue: true }));
  if (id === "MINES") return MIN.map(([f, t]) => ({ cle: cleMin(f), titre: `${f} · ${t}`, heures: 1.5, evalue: true }));
  if (id === "FRAUDE") return FC.map(([f, t]) => ({ cle: cleFc(f), titre: `${f} · ${t}`, heures: 1, evalue: true }));
  if (id === "ETHIQ") return ETH.map(([f, t]) => ({ cle: cleEth(f), titre: `${f} · ${t}`, heures: 1, evalue: true }));
  if (id === "EDUF") return EF.map(([f, t]) => ({ cle: cleEf(f), titre: `${f} · ${t}`, heures: 1, evalue: true }));
  if (id === "SYCEBNL") return SYC.map(([f, t]) => ({ cle: cleSyc(f), titre: `${f} · ${t}`, heures: 1.5, evalue: true }));
  if (id === "SYS-N2") return [
    { cle: "JRN-ZAO", titre: "Monographie ZAO IMMO SARL — tenue comptable 2021", heures: 10, evalue: true },
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => ({ cle: `CPT-${k}`, titre: `Exercice « Quel compte ? » — classe ${k}`, heures: 1, evalue: true })),
  ];
  return [];
}

// Éléments du parcours, examen final compris (coefficient COEF_FINAL)
function elementsParcours(id, modules) {
  const base = elementsBase(id, modules), x = EXAMENS[id];
  return x ? [...base, { cle: x.cle, titre: `Examen final (${x.nbQ} questions)`, heures: x.heures, evalue: true, coef: COEF_FINAL, final: true }] : base;
}

// Ouverture progressive et accès à l'examen final ({ scores, progress } de l'apprenant).
// Un élément s'ouvre si c'est le premier, si le précédent est réussi, ou s'il est déjà commencé (acquis conservés).
// L'examen s'ouvre quand tous les éléments sont réussis avec une moyenne d'au moins SEUIL_MOYENNE %.
function etatParcours(id, modules, user) {
  const scores = (user && user.scores) || {}, progress = (user && user.progress) || {};
  const x = EXAMENS[id] || {}, pct = cle => (scores[cle] && scores[cle].pct != null ? Math.round(scores[cle].pct) : null);
  const elements = [];
  elementsBase(id, modules).forEach((e, i) => {
    const p = pct(e.cle), fait = e.evalue ? p != null : progress[e.cle] === "done";
    const reussi = fait && (!e.evalue || p >= SEUIL_ELEMENT), commence = p != null || progress[e.cle] != null;
    const ouvert = !x.progressif || i === 0 || elements[i - 1].reussi || commence;
    elements.push({ ...e, pct: p, fait, reussi, ouvert, precedent: i ? elements[i - 1].titre : null });
  });
  const notes = elements.filter(e => e.evalue && e.pct != null).map(e => e.pct);
  const moyenne = notes.length ? Math.round(notes.reduce((a, b) => a + b, 0) / notes.length) : null;
  const tousReussis = elements.length > 0 && elements.every(e => e.reussi);
  const finalOuvert = tousReussis && (moyenne == null || moyenne >= SEUIL_MOYENNE);
  return { id, examen: x, elements, moyenne, tousReussis, finalOuvert, final: x.cle ? pct(x.cle) : null, nReussis: elements.filter(e => e.reussi).length };
}

// SYCEBNL (page dédiée) : mêmes règles, éléments repérés par l'identifiant du module (SB1…)
function etatSyc(scores) {
  const E = etatParcours("SYCEBNL", [], { scores });
  return { modules: E.elements.map(e => ({ ...e, id: e.cle.replace(/^SYC-/, "") })), moyenneModules: E.elements.every(e => e.pct != null) ? E.moyenne : null,
    tousReussis: E.tousReussis, finalOuvert: E.finalOuvert, final: E.final };
}

const mention = moy => (moy == null ? null : moy >= 95 ? "Excellent" : moy >= 90 ? "Très bien" : moy >= SEUIL_MOYENNE ? "Bien" : null);

// Évaluation d'un parcours pour un apprenant ({ scores, progress })
// ── Temps effectif (temps/{uid}, src/temps/suivi.js) : rubriques qui hébergent chaque parcours ──
// SYSCOHADA N2 : monographie ZAO et Guide des comptes. Suivi du temps en service depuis le 24/12/2026.
const DEBUT_SUIVI_TEMPS = "2026-12-24";
const TEMPS_MIN_CERTIF = 30 * 60; // en dessous de 30 minutes, le temps effectif n'est pas imprimé
const vuesParcours = id => (id === "SYS-N2" ? ["jrn", "cpt"] : EXAMENS[id] ? [EXAMENS[id].vue] : []);
const tempsEffectifParcours = (t, id) => vuesParcours(id).reduce((n, v) => n + ((t && t.r && typeof t.r[v] === "number") ? t.r[v] : 0), 0);

function evaluer(id, modules, user) {
  const scores = (user && user.scores) || {}, progress = (user && user.progress) || {};
  const elements = elementsParcours(id, modules).map(e => {
    const s = scores[e.cle];
    const pct = s && s.pct != null ? Math.round(s.pct) : null;
    const fait = e.evalue ? pct != null : progress[e.cle] === "done";
    return { ...e, pct, fait, reussi: fait && (!e.evalue || pct >= SEUIL_ELEMENT) };
  });
  const notes = elements.filter(e => e.evalue && e.pct != null);
  const poids = notes.reduce((a, e) => a + (e.coef || 1), 0);
  const moyenne = notes.length ? Math.round(notes.reduce((a, e) => a + e.pct * (e.coef || 1), 0) / poids) : null;
  const nFaits = elements.filter(e => e.fait).length;
  const suivi = elements.length > 0 && nFaits === elements.length;
  const reussite = suivi && elements.every(e => e.reussi) && moyenne != null && moyenne >= SEUIL_MOYENNE;
  return {
    id, elements, moyenne, nFaits, nTotal: elements.length, suivi, reussite,
    mention: reussite ? mention(moyenne) : null,
    heures: Math.round(elements.reduce((a, e) => a + e.heures, 0)),
    aAmeliorer: elements.filter(e => e.fait && e.evalue && e.pct < SEUIL_ELEMENT).map(e => e.titre),
    aFaire: elements.filter(e => !e.fait).map(e => e.titre),
  };
}

// Numéro d'attestation : EC-AAAA-XXXXXX (alphabet sans caractères ambigus : ni 0/O, ni 1/I/L)
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
// Exercice « Quel compte ? » ouvert depuis le Guide des comptes : même ordre que les parcours.
// k = 0 (toutes classes) : élément CPT-T du Niveau 1 ; k = 1 à 9 : élément CPT-k du Niveau 2 (après la monographie ZAO).
// Renvoie null si l'exercice est ouvert, sinon la raison du verrou.
function verrouCpt(k, user) {
  const id = k ? "SYS-N2" : "SYS-N1", cle = `CPT-${k || "T"}`;
  const e = etatParcours(id, [], user).elements.find(x => x.cle === cle);
  if (!e || e.ouvert) return null;
  const avant = !k ? "le module S12 du Niveau 1 est réussi" : k === 1 ? "la monographie ZAO IMMO est réussie" : `la série de la classe ${k - 1} est réussie`;
  return `S'ouvre quand ${avant} à ${SEUIL_ELEMENT} %.`;
}

function numeroAttestation(alea = Math.random, annee = new Date().getFullYear()) {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[Math.floor(alea() * ALPHABET.length) % ALPHABET.length];
  return `EC-${annee}-${s}`;
}
const numeroValide = n => /^EC-\d{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/.test(String(n || ""));

module.exports = { DEBUT_SUIVI_TEMPS, TEMPS_MIN_CERTIF, vuesParcours, tempsEffectifParcours, SEUIL_ELEMENT, SEUIL_MOYENNE, SIGNATAIRE, ORGANISME, FISC, FIN, SYC, BQ, cleBq, RC, cleRc, EF, cleEf, DT, cleDt, PA, clePa, ETH, cleEth, FC, cleFc, MIN, cleMin, IFRS, cleIfrs, DOC, cleDc, GES, cleAe, ANG, cleAng, APF, cleApf, SYS1, cleSys1, CLE_FINAL_SYC, COEF_FINAL_SYC, COEF_FINAL, EXAMENS, cleSyc, etatSyc, etatParcours, verrouCpt, PARCOURS, elementsBase, elementsParcours, evaluer, mention, numeroAttestation, numeroValide, modulesActifs };
