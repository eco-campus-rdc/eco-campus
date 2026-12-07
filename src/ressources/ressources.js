// ══════════════════ RESSOURCES À TÉLÉCHARGER (MODÈLES EXCEL) ══════════════════
// Fichiers dans public/ressources/, produits par scripts/ressources/generer_modeles.py (formules réelles, cellules à saisir
// en jaune, onglet « Mode d'emploi », exemple du module). Clé : `${id du parcours}:${id du module}`.
// Le bloc s'affiche dans la leçon du module ; la leçon n'est ouverte qu'aux abonnés, sauf module en accès libre.
// Catalogue complet : espace formateur, administrateur et apprenants (téléchargement direct réservé aux abonnés et à l'essai).
import { PARCOURS, EXAMENS, elementsParcours } from "../attest/regles";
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
  is: { fichier: "eco-campus-F15-IS-et-calendrier-fiscal.xlsx", titre: "IS et calendrier fiscal",
    texte: "Du résultat comptable au bénéfice imposable (réintégrations, déficits), IS à 30 % ou minimum de 1 %, acomptes, solde au 30 avril, et calendrier des échéances de l'année avec suivi des retards." },
  emprunt: { fichier: "eco-campus-FE4-tableau-emprunt.xlsx", titre: "Tableau d'emprunt et coût réel",
    texte: "Échéancier en amortissements constants, annuités constantes ou in fine, périodicité au choix, coût actuariel avant et après impôt, écritures." },
  facture: { fichier: "eco-campus-DC-devis-facture-avoir.xlsx", titre: "Devis, facture et avoir",
    texte: "Un seul modèle pour le devis, la pro forma, la facture et l'avoir : remises, escompte, TVA 16 %, net à payer, écriture du vendeur et relevé de compte client." },
  budget: { fichier: "eco-campus-AE7-budget-ecarts-tableau-de-bord.xlsx", titre: "Budget, écarts et tableau de bord",
    texte: "Budget et réalisé mois par mois, écarts du mois et cumulés avec voyants, tableau de bord de 5 à 7 indicateurs avec cible, seuil et responsable." },
  facno: { fichier: "eco-campus-F13-controle-factures-normalisees.xlsx", titre: "Contrôle des factures normalisées",
    texte: "Registre des factures d'achat : identifiants du DEF, TVA recalculée par groupe (16 %, 5 %, 1 %), contrôles (NIF, mentions, QR code) et TVA déductible retenue ; check-list d'émission." },
  import: { fichier: "eco-campus-F10-cout-importation.xlsx", titre: "Coût d'une importation",
    texte: "Valeur CIF, droits d'entrée, TVA à l'importation, frais et coût de revient ; crédit de TVA remboursable de l'exportateur ; check-list du dossier, du code SH à l'apurement." },
  reception: { fichier: "eco-campus-DC3-bon-livraison-reception.xlsx", titre: "Réception d'une livraison",
    texte: "Bon de commande, bon de livraison et quantités comptées : manquants, articles abîmés, reliquat, réserves rédigées à recopier sur le BL, valeur entrée en stock et écriture en 408 à la clôture ; check-list de réception." },
  troisvoies: { fichier: "eco-campus-DC6-rapprochement-trois-voies.xlsx", titre: "Rapprochement à trois voies",
    texte: "Commande, réception et facture ligne par ligne : écarts de quantité et de prix, facture authentifiée, séparation des tâches et verdict « Bon à payer » ou « Bloquée » ; écritures de la facture, de l'avoir et du règlement." },
};

export const RESSOURCES = {
  "SYS-N1:S2": [R.journal],
  "SYS-N1:S9": [R.paie],
  "SYS-N1:S10": [R.amort],
  "FISC:F11": [R.paie],
  "FISC:F12": [R.tva],
  "FISC:F7": [R.is],
  "FISC:F15": [R.is],
  "FISC:F13": [R.facno],
  "FISC:F10": [R.import],
  "FIN:FE4": [R.emprunt],
  "COMM:DC2": [R.facture],
  "COMM:DC3": [R.reception],
  "COMM:DC4": [R.facture, R.facno],
  "COMM:DC5": [R.facture],
  "COMM:DC6": [R.troisvoies, R.facno],
  "GEST:AE7": [R.budget, R.treso],
};

export const TOUTES_RESSOURCES = Object.values(R);
export const urlRessource = r => `/ressources/${r.fichier}`;
export const ressourcesDe = (parcours, module) => RESSOURCES[`${parcours}:${module}`] || [];
// Modules où chaque modèle est proposé : { fichier → ["FISC F12", …] } (catalogue complet de l'espace formateur)
// Emplacements d'un modèle : [{ parcours, module, court, vue, cle }] (cle : clé de score du module, pour l'ouvrir directement)
export const emplacementsDe = r => Object.keys(RESSOURCES).filter(k => RESSOURCES[k].includes(r)).map(k => {
  const [parcours, module] = k.split(":"), p = PARCOURS.find(x => x.id === parcours);
  const e = elementsParcours(parcours, []).find(x => x.titre.startsWith(`${module} ·`));
  return { parcours, module, court: p ? p.court : parcours, vue: EXAMENS[parcours] && EXAMENS[parcours].vue, cle: e ? e.cle : null, titre: e ? e.titre.replace(/^[^·]+·\s*/, "") : "" };
});
export const modulesDeRessource = r => Object.keys(RESSOURCES).filter(k => RESSOURCES[k].includes(r)).map(k => k.replace(":", " "));
