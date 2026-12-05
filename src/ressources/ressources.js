// ══════════════════ RESSOURCES À TÉLÉCHARGER (MODÈLES EXCEL) ══════════════════
// Fichiers dans public/ressources/, produits par scripts/ressources/generer_modeles.py (formules réelles, cellules à saisir
// en jaune, onglet « Mode d'emploi », exemple du module). Clé : `${id du parcours}:${id du module}`.
// Le bloc s'affiche dans la leçon du module ; la leçon n'est ouverte qu'aux abonnés, sauf module en accès libre.
const R = {
  journal: { fichier: "eco-campus-S2-journal-grand-livre-balance.xlsx", titre: "Journal, grand livre et balance",
    texte: "Saisissez vos écritures : intitulés des comptes, grand livre d'un compte avec solde progressif et balance générale se calculent seuls, avec les contrôles d'équilibre." },
  tva: { fichier: "eco-campus-F12-declaration-TVA-mensuelle.xlsx", titre: "Déclaration mensuelle de TVA",
    texte: "Ventes et achats du mois, déductibilité calculée selon la nature et le mode de paiement (carburant 50 %, exclusions, espèces ≥ 1 000 000 FC), prorata, TVA à payer, date limite et écriture de liquidation." },
  amort: { fichier: "eco-campus-S10-tableau-amortissement.xlsx", titre: "Tableau d'amortissement",
    texte: "Amortissement linéaire au prorata temporis (année de 360 jours) et registre des immobilisations : dotation de l'exercice, cumul et valeur nette de chaque bien." },
  treso: { fichier: "eco-campus-AE7-plan-de-tresorerie-12-mois.xlsx", titre: "Plan de trésorerie sur 12 mois",
    texte: "Encaissements et décaissements mois par mois, trésorerie de fin de mois, alerte sous le seuil de sécurité et besoin de financement." },
  paie: { fichier: "eco-campus-F11-bulletin-de-paie.xlsx", titre: "Bulletin de paie RDC",
    texte: "Du brut au net : logement immunisé, CNSS, IPR (barème, plafond, charges de famille), coût employeur (CNSS, INPP, ONEM) et écritures de paie." },
};

export const RESSOURCES = {
  "SYS-N1:S2": [R.journal],
  "SYS-N1:S9": [R.paie],
  "SYS-N1:S10": [R.amort],
  "FISC:F11": [R.paie],
  "FISC:F12": [R.tva],
  "GEST:AE7": [R.treso],
};

export const TOUTES_RESSOURCES = Object.values(R);
export const urlRessource = r => `/ressources/${r.fichier}`;
export const ressourcesDe = (parcours, module) => RESSOURCES[`${parcours}:${module}`] || [];
