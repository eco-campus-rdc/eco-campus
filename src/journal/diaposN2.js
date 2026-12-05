// ══════════════════ SYSCOHADA NIVEAU 2 : DIAPORAMAS COMMENTÉS DE LA MONOGRAPHIE ZAO IMMO ══════════════════
// Deux familles de « modules » lus par le lecteur commun (src/parcours/Diaporama.jsx) et par les voix HD (src/voix/manifeste.js) :
//  - METHODE_N2 : la méthode, phase par phase, à voir AVANT la saisie (règles et exemples génériques, sans les écritures de ZAO) ;
//  - corrigeCommente(op) : le corrigé d'une opération, lu à voix haute (énoncé, écriture, explication), ouvert seulement
//    quand le corrigé est disponible dans l'atelier (écriture réussie ou corrigé demandé).
// Les textes propres à chaque famille (couverture, fin, bouton) sont portés par le module (champ « textes »).
import * as ZAO from "./zao";
import { corrigeComplet } from "./moteur";
import { COMPTES } from "../ef/guide";
import { decouper } from "../parcours/diapos";

const { OPERATIONS, LIBELLES } = ZAO;
export const PARCOURS_N2 = "SYSCOHADA · Niveau 2";
export const COULEUR_N2 = "#0A2A5C";

const TEXTES_METHODE = { module: "Méthode", finTitre: "Méthode vue !",
  finTexte: "Vous avez les règles en main. Passez maintenant à la saisie des opérations de ZAO IMMO.",
  finDit: "Vous avez les règles en main. Passez maintenant à la saisie des opérations de ZAO IMMO SARL.", evaluer: "Passer à la saisie" };
const TEXTES_CORRIGE = { module: "Opération", finTitre: "Corrigé terminé",
  finTexte: "Revenez à votre saisie, puis passez à l'opération suivante.",
  finDit: "Fin du corrigé commenté. Revenez à votre saisie, puis passez à l'opération suivante.", evaluer: "Opération suivante" };

// ── 1. La méthode, en quatre phases ──
export const METHODE_N2 = [
  { id: "ZM1", ico: "door-enter", col: COULEUR_N2, textes: TEXTES_METHODE,
    titre: "Ouvrir l'exercice et affecter le résultat",
    resume: "Le bilan d'ouverture reprend les soldes de clôture de l'exercice précédent ; le résultat attend la décision de l'assemblée générale.",
    objectifs: ["Lire un bilan d'ouverture et savoir ce qu'il contient déjà", "Ne pas comptabiliser deux fois une créance ou une dette de l'exercice précédent", "Passer l'écriture d'affectation du résultat"],
    blocs: [
      { type: "essentiel", texte: "Le bilan d'ouverture reprend, compte par compte, les soldes du bilan de clôture de l'exercice précédent : seuls les comptes des classes 1 à 5 y figurent. Les charges et les produits repartent de zéro. Le résultat de l'exercice précédent reste au compte 13 tant que l'assemblée générale ne l'a pas affecté, ce qu'elle doit faire dans les six mois de la clôture." },
      { type: "schema", kind: "flux", titre: "De la clôture à l'ouverture",
        etapes: [
          { l: "Reprendre la balance de clôture", d: "soldes au 31 décembre de l'exercice précédent, après inventaire" },
          { l: "Vérifier le bilan", d: "total de l'actif égal au total du passif, comptes bien classés (une provision pour risques est au passif)" },
          { l: "Passer les à-nouveaux", d: "chaque solde est repris au 1er janvier, sans toucher aux classes 6, 7 et 8" },
          { l: "Repérer ce qui est déjà au bilan", d: "créances clients, dettes fournisseurs, clients douteux et leurs dépréciations" },
          { l: "Affecter le résultat", d: "après l'assemblée générale : réserve légale, dividendes, report à nouveau" },
        ] },
      { type: "schema", kind: "journal", titre: "Affecter un bénéfice de 50 000 000 FC",
        ecritures: [{ libelle: "Décision de l'assemblée générale : 10 % en réserve légale, 30 000 000 FC de dividendes, le solde en report à nouveau",
          lignes: [{ c: "131", l: "Résultat net : bénéfice", d: 50000000 }, { c: "1111", l: "Réserve légale", cr: 5000000 },
            { c: "465", l: "Associés, dividendes à payer", cr: 30000000 }, { c: "121", l: "Report à nouveau créditeur", cr: 15000000 }] }] },
      { type: "texte", titre: "Les règles à retenir", puces: [
        "La réserve légale reçoit au moins un dixième du bénéfice, jusqu'à atteindre le cinquième du capital social.",
        "L'écriture d'affectation est datée du jour de l'assemblée générale, pas du 1er janvier.",
        "Une facture de l'exercice précédent réglée cette année ne crée aucune vente nouvelle : on solde seulement la créance déjà au bilan.",
        "Un client douteux déjà déprécié qui paie : on solde la créance et on reprend la dépréciation devenue sans objet.",
      ] },
      { type: "pieges", puces: [
        "Recomptabiliser en ventes une facture déjà comprise dans le bilan d'ouverture.",
        "Reprendre des comptes de charges ou de produits dans les à-nouveaux.",
        "Oublier la réserve légale, ou la calculer sur le report à nouveau au lieu du bénéfice.",
      ] },
    ] },

  { id: "ZM2", ico: "receipt", col: COULEUR_N2, textes: TEXTES_METHODE,
    titre: "Les opérations courantes : TVA, immobilisations, tiers",
    resume: "Retrouver le hors taxe, choisir entre charge et immobilisation, suivre clients, fournisseurs, personnel et banque.",
    objectifs: ["Ventiler un montant TTC en hors taxe et TVA", "Distinguer une charge d'une immobilisation, et un engagement d'une dette", "Choisir le bon compte de tiers (clients, personnel, cautions, chèques à encaisser)"],
    blocs: [
      { type: "essentiel", texte: "Avant chaque écriture, posez trois questions. Que s'est-il réellement passé : un engagement signé n'est pas encore une écriture, seule une facture reçue ou un paiement en est une. Le montant est-il hors taxe ou toutes taxes comprises. Et le bien ou le service sert-il l'exploitation de l'exercice, c'est une charge, ou durablement l'entreprise, c'est une immobilisation." },
      { type: "exemple", titre: "Retrouver le hors taxe d'un montant TTC",
        enonce: "Une facture de 1 160 000 FC toutes taxes comprises, TVA à 16 %. La TVA ne se calcule pas sur le TTC : on divise d'abord par 1,16.",
        lignes: [["Montant TTC", 1160000], ["Hors taxe : 1 160 000 ÷ 1,16", 1000000, "total"], ["TVA : TTC × 16/116", 160000, "resultat"]],
        conclusion: "Erreur fréquente : 16 % du TTC donne 185 600 FC, ce qui est faux. Arrondissez le hors taxe au franc ; la TVA est le reste." },
      { type: "schema", kind: "cartes", titre: "Quel compte de TVA ?",
        cartes: [
          { ico: "building", t: "4451, TVA récupérable sur immobilisations", d: "bâtiments, véhicules, acomptes versés sur immobilisations" },
          { ico: "shopping-cart", t: "4452, TVA récupérable sur achats", d: "marchandises, fournitures, matières" },
          { ico: "tool", t: "4454, TVA récupérable sur services extérieurs", d: "entretien, publicité, formation, assurance soumise à TVA" },
          { ico: "receipt-tax", t: "443, TVA facturée", d: "sur les ventes et les prestations : loyers, nuitées" },
        ] },
      { type: "schema", kind: "arbre", titre: "Charge ou immobilisation ?", question: "La dépense est-elle directement attribuable à un bien durable ?",
        branches: [
          { si: "elle fait partie du coût d'acquisition ou de construction (autorisation de bâtir, frais d'installation)", alors: "Immobilisation", d: "classe 2 ; en 23 « en cours » tant que la construction n'est pas achevée" },
          { si: "c'est une avance versée au constructeur ou au fournisseur du bien", alors: "Acompte sur immobilisation", d: "compte 252, hors taxe, la TVA en 4451" },
          { si: "elle accompagne le projet sans entrer dans son coût (publicité, appel d'offres, formation)", alors: "Charge de l'exercice", d: "classe 6" },
          { si: "un contrat est seulement signé, sans facture ni paiement", alors: "Aucune écriture", d: "engagement à mentionner dans les notes annexes" },
        ] },
      { type: "schema", kind: "tableau", titre: "Les tiers qui piègent",
        entetes: ["Situation", "Compte", "Pourquoi ?"],
        lignes: [
          ["Caution reçue d'un locataire", "165", "dépôt à rendre en fin de contrat : une dette, pas une recette"],
          ["Chèque reçu, pas encore remis à la banque", "513", "chèque à encaisser ; viré en 521 le jour de la remise"],
          ["Avance au personnel remboursable dans l'année", "421", "créance à court terme sur le salarié"],
          ["Prêt au personnel à plus d'un an", "2714", "immobilisation financière"],
          ["Dépense payée par un dirigeant de ses fonds", "4711", "la société lui doit cette somme jusqu'au remboursement"],
          ["Emprunt bancaire encaissé", "162", "ressource durable, remboursée selon le tableau d'amortissement"],
        ] },
      { type: "schema", kind: "journal", titre: "Céder un véhicule : trois écritures",
        ecritures: [
          { libelle: "Dotation complémentaire jusqu'à la date de cession", lignes: [{ c: "6813", l: "Dotations aux amortissements", d: 1500000 }, { c: "2845", l: "Amortissements du matériel de transport", cr: 1500000 }] },
          { libelle: "Sortie du bien : amortissements cumulés et valeur comptable nette", lignes: [{ c: "2845", l: "Amortissements du matériel de transport", d: 13500000 }, { c: "812", l: "Valeur comptable des cessions", d: 6500000 }, { c: "2451", l: "Matériel de transport", cr: 20000000 }] },
          { libelle: "Prix de cession encaissé par banque", lignes: [{ c: "521", l: "Banques", d: 8000000 }, { c: "822", l: "Produits des cessions d'immobilisations", cr: 8000000 }] },
        ] },
      { type: "pieges", puces: [
        "Calculer la TVA à 16 % du montant TTC.",
        "Comptabiliser la totalité d'un marché de travaux dès la signature : seuls les acomptes versés sont enregistrés.",
        "Passer en produit une caution reçue, ou en banque un chèque qui n'a pas encore été remis.",
        "Convertir un montant en dollars à un autre taux que celui retenu pour l'exercice.",
      ] },
    ] },

  { id: "ZM3", ico: "calendar-check", col: COULEUR_N2, textes: TEXTES_METHODE,
    titre: "Les travaux d'inventaire au 31 décembre",
    resume: "Rattacher à l'exercice ses charges et ses produits, et seulement les siens : amortissements, régularisations, provisions, change.",
    objectifs: ["Calculer une dotation aux amortissements au prorata", "Passer une charge constatée d'avance et des intérêts courus", "Actualiser une dette en devises et couvrir une perte latente", "Constater une provision pour risque"],
    blocs: [
      { type: "essentiel", texte: "Au 31 décembre, chaque exercice ne doit porter que ses propres charges et ses propres produits : c'est l'indépendance des exercices. On constate l'usure des biens par les amortissements, on retire ce qui concerne l'exercice suivant, on ajoute ce qui est dû mais pas encore payé, et on couvre les risques probables par des provisions." },
      { type: "exemple", titre: "Amortir au prorata temporis",
        enonce: "Véhicule de 40 000 000 FC mis en service le 1er août, amorti en 5 ans, soit 20 % par an, sur une année de 360 jours.",
        lignes: [["Valeur d'origine", 40000000], ["Annuité pleine : 40 000 000 × 20 %", 8000000, "total"], ["Dotation de l'exercice : 8 000 000 × 150/360", 3333333, "resultat"]],
        conclusion: "Du 1er août au 31 décembre : 5 mois de 30 jours, soit 150 jours. Le véhicule s'amortit sur son coût d'acquisition, TVA déduite si elle est récupérable." },
      { type: "schema", kind: "journal", titre: "Les écritures types de l'inventaire",
        ecritures: [
          { libelle: "Dotation aux amortissements", lignes: [{ c: "6813", l: "Dotations aux amortissements des immobilisations corporelles", d: 3333333 }, { c: "2845", l: "Amortissements du matériel de transport", cr: 3333333 }] },
          { libelle: "Assurance de 2 400 000 FC payée le 1er octobre pour un an : 9 mois concernent l'exercice suivant", lignes: [{ c: "476", l: "Charges constatées d'avance", d: 1800000 }, { c: "625", l: "Primes d'assurance", cr: 1800000 }] },
          { libelle: "Intérêts courus, non encore payés au 31 décembre", lignes: [{ c: "6712", l: "Intérêts des emprunts", d: 900000 }, { c: "1662", l: "Intérêts courus sur emprunts", cr: 900000 }] },
          { libelle: "Provision pour un litige, sur avis de l'avocat", lignes: [{ c: "6911", l: "Dotations aux provisions pour risques et charges", d: 4000000 }, { c: "1911", l: "Provisions pour litiges", cr: 4000000 }] },
        ] },
      { type: "exemple", titre: "Une dette en dollars à la clôture",
        enonce: "Emprunt de 10 000 $ reçu à 2 000 FC le dollar. Au 31 décembre, 1 $ vaut 2 350 FC : la dette a augmenté, c'est une perte latente.",
        lignes: [["Dette au cours de clôture : 10 000 × 2 350", 23500000], ["Dette comptabilisée : 10 000 × 2 000", 20000000], ["Écart de conversion actif", 3500000, "resultat"]],
        conclusion: "On actualise la dette : débit 4784, écart de conversion actif, crédit 162 ; puis on couvre la perte latente par une provision : débit 6971, crédit 194." },
      { type: "texte", titre: "À vérifier aussi au 31 décembre", puces: [
        "La caisse : un manquant ou de faux billets sont une perte ; des billets abîmés mais échangeables restent une valeur.",
        "Les clients : une créance devenue douteuse passe en 416 et se déprécie selon le risque de non-recouvrement.",
        "Les factures non parvenues, à rattacher à l'exercice : charge par le crédit du compte 408.",
      ] },
      { type: "pieges", puces: [
        "Amortir sur l'année entière un bien acquis en cours d'exercice.",
        "Oublier les intérêts courus d'un emprunt dont la première échéance tombe l'année suivante.",
        "Constater un gain latent de change en produit : seule la perte latente est provisionnée.",
      ] },
    ] },

  { id: "ZM4", ico: "receipt-tax", col: COULEUR_N2, textes: TEXTES_METHODE,
    titre: "Liquider la TVA et calculer l'impôt sur le bénéfice",
    resume: "Solder la TVA de l'exercice, calculer l'impôt sur le bénéfice, puis arrêter la balance qui alimente les états financiers.",
    objectifs: ["Liquider la TVA : TVA due ou crédit à reporter", "Passer du résultat comptable au résultat fiscal", "Calculer et comptabiliser l'impôt sur le bénéfice"],
    blocs: [
      { type: "essentiel", texte: "La TVA facturée appartient à l'État ; la TVA récupérable vient en déduction. On solde les deux, avec le crédit éventuel de la période précédente : s'il reste un montant à payer, c'est de la TVA due ; sinon, c'est un crédit à reporter. Vient ensuite l'impôt sur le bénéfice, calculé sur le résultat fiscal et non sur le résultat comptable." },
      { type: "exemple", titre: "Liquider la TVA",
        enonce: "TVA facturée de la période : 16 000 000 FC. TVA récupérable : 9 000 000 FC. Crédit reporté de la période précédente : 1 000 000 FC.",
        lignes: [["TVA facturée", 16000000], ["− TVA récupérable", -9000000], ["− Crédit antérieur", -1000000], ["TVA due", 6000000, "resultat"]],
        conclusion: "Écriture : débit 443 pour 16 000 000 ; crédit 445 pour 9 000 000, crédit 4449 pour 1 000 000 et crédit 4441, État, TVA due, pour 6 000 000. Si le résultat était négatif, on débiterait 4449, crédit de TVA à reporter." },
      { type: "schema", kind: "flux", titre: "Du résultat comptable à l'impôt",
        etapes: [
          { l: "Résultat comptable avant impôt", d: "solde des classes 6, 7 et 8 avant l'impôt" },
          { op: "+", l: "Réintégrations", d: "charges non déductibles : amendes et pénalités, libéralités au-delà du plafond, provisions non admises" },
          { op: "−", l: "Déductions", d: "produits non imposables ou déjà taxés" },
          { op: "=", l: "Résultat fiscal", d: "base de l'impôt" },
          { op: "×", l: "Impôt", d: "30 % du résultat fiscal, jamais moins que le minimum de 1 % du chiffre d'affaires" },
        ] },
      { type: "schema", kind: "journal", titre: "Comptabiliser l'impôt",
        ecritures: [{ libelle: "Impôt sur le bénéfice de l'exercice : 30 % de 40 000 000 FC de résultat fiscal", lignes: [{ c: "891", l: "Impôt sur les bénéfices de l'exercice", d: 12000000 }, { c: "441", l: "État, impôt sur les bénéfices", cr: 12000000 }] }] },
      { type: "texte", titre: "Et ensuite ?", puces: [
        "La balance après inventaire doit être équilibrée : total des débits égal au total des crédits.",
        "Le résultat net est le solde des classes 6, 7 et 8 ; il est porté au passif du bilan.",
        "La balance alimente le bilan, le compte de résultat, le tableau des flux de trésorerie et les notes annexes, dans l'atelier États financiers.",
      ] },
      { type: "pieges", puces: [
        "Calculer l'impôt sur le résultat comptable sans réintégrer les charges non déductibles.",
        "Oublier le minimum d'imposition quand le bénéfice est faible ou nul.",
        "Laisser des soldes en 443 et 445 après la liquidation de la TVA.",
      ] },
    ] },
];


// ── 3. De la balance aux états financiers, sur les chiffres du corrigé de ZAO IMMO (calculés, jamais recopiés) ──
function moduleEtats() {
  const C = corrigeComplet(ZAO), N = C.R.N, a = k => (N.act[k] || {}).n || 0, p = k => N.pas[k] || 0, r = k => N.cr[k] || 0, t = C.R.tft || {};
  return { id: "ZM5", ico: "report-money", col: COULEUR_N2, textes: { ...TEXTES_METHODE, finTitre: "Les états sont montés !",
      finTexte: "Montez maintenant vous-même les états financiers de ZAO IMMO dans l'atelier, à partir de la balance du corrigé.",
      finDit: "Montez maintenant vous-même les états financiers de ZAO IMMO dans l'atelier, à partir de la balance du corrigé.", evaluer: "Ouvrir la balance" },
    titre: "De la balance aux états financiers",
    resume: "Chaque solde de la balance après inventaire trouve sa place : bilan, compte de résultat, tableau des flux de trésorerie, notes annexes.",
    objectifs: ["Classer chaque compte de la balance dans le bon poste", "Lire les soldes intermédiaires du compte de résultat", "Expliquer la variation de la trésorerie par le tableau des flux", "Savoir ce que les notes annexes doivent révéler"],
    blocs: [
      { type: "essentiel", texte: "La balance après inventaire, équilibrée, est le point de départ. Les comptes des classes 1 à 5 forment le bilan, ce que l'entité possède et ce qu'elle doit. Les classes 6, 7 et 8 forment le compte de résultat, ce qu'elle a gagné ou perdu dans l'année. Le résultat net fait le lien : il est le solde du compte de résultat et apparaît au passif du bilan. Le tableau des flux de trésorerie et les notes annexes complètent ces deux états." },
      { type: "schema", kind: "tableau", titre: "Où va chaque compte ?", entetes: ["Comptes", "État", "Poste"],
        lignes: [
          ["10 à 13", "Bilan, passif", "capitaux propres : capital, réserves, report à nouveau, résultat"],
          ["16, 17, 19", "Bilan, passif", "dettes financières et provisions pour risques"],
          ["21 à 27, moins 28 et 29", "Bilan, actif", "immobilisations, pour leur valeur nette"],
          ["40 à 48", "Bilan, actif ou passif", "selon le sens du solde : une créance à l'actif, une dette au passif"],
          ["478", "Bilan", "écarts de conversion, sur une ligne à part"],
          ["52, 57", "Bilan, actif", "trésorerie ; un découvert va en trésorerie-passif"],
          ["60 à 79", "Compte de résultat", "activités ordinaires : exploitation et financier"],
          ["81 à 89", "Compte de résultat", "hors activités ordinaires, participation et impôt sur le résultat"],
        ] },
      { type: "exemple", titre: "Le compte de résultat de ZAO IMMO en 2021",
        enonce: "Les soldes intermédiaires se lisent de haut en bas : chacun ajoute une couche de charges et de produits au précédent.",
        lignes: [["Chiffre d'affaires", r("XB")], ["Valeur ajoutée", r("XC")], ["Excédent brut d'exploitation", r("XD")], ["Résultat d'exploitation", r("XE")],
          ["Résultat financier", r("XF")], ["Résultat des activités ordinaires", r("XG"), "total"], ["Résultat hors activités ordinaires", r("XH")],
          ["Impôt sur le résultat", -r("RS")], ["Résultat net", r("XI"), "resultat"]],
        conclusion: "Le résultat financier est négatif : intérêts courus de l'emprunt et provision pour perte de change. Le résultat hors activités ordinaires vient de la cession du véhicule : prix de cession moins valeur comptable." },
      { type: "exemple", titre: "Le bilan de ZAO IMMO au 31 décembre 2021",
        enonce: "Les deux colonnes ont le même total : tout ce que possède l'entité est financé par ses capitaux propres ou par ses dettes.",
        lignes: [["Actif immobilisé net", a("AZ")], ["Actif circulant", a("BK")], ["Trésorerie-actif", a("BT")], ["Écart de conversion actif", a("BU")], ["Total de l'actif", a("BZ"), "total"],
          ["Capitaux propres", p("CP")], ["Dettes financières et provisions", p("DD")], ["Passif circulant", p("DP")], ["Total du passif", p("DZ"), "resultat"]],
        conclusion: "Contrôle indispensable : total de l'actif égal au total du passif, et résultat net du bilan égal à celui du compte de résultat." },
      { type: "exemple", titre: "La trésorerie : d'où vient-elle, où est-elle allée ?",
        enonce: "Le tableau des flux de trésorerie part de la trésorerie d'ouverture et explique sa variation par trois familles de flux.",
        lignes: [["Trésorerie au 1er janvier", t.ZA || 0], ["Flux des activités opérationnelles", t.ZB || 0], ["Flux des activités d'investissement", t.ZC || 0],
          ["Flux des activités de financement", t.ZF || 0], ["Variation de la trésorerie", t.ZG || 0, "total"], ["Trésorerie au 31 décembre", t.ZH || 0, "resultat"]],
        conclusion: "Les flux opérationnels partent de la capacité d'autofinancement, corrigée de la variation du besoin en fonds de roulement. Les acomptes au constructeur et l'achat des véhicules sont des investissements ; l'emprunt et la caution reçue relèvent du financement." },
      { type: "texte", titre: "Ce que les notes annexes doivent dire", puces: [
        "Les règles et méthodes : tenue en francs congolais, taux de conversion retenus, durées d'amortissement.",
        "Les engagements hors bilan : la part du marché de construction pas encore exécutée.",
        "Le tableau des immobilisations, des amortissements et des provisions, avec les mouvements de l'exercice.",
        "Les dettes par échéance : la part de l'emprunt remboursable à moins d'un an.",
        "Les événements postérieurs à la clôture, s'il y en a.",
      ] },
      { type: "pieges", puces: [
        "Compenser un client créditeur avec les autres clients au lieu de le classer au passif.",
        "Porter les immobilisations pour leur valeur brute au total du bilan, en oubliant les amortissements.",
        "Oublier l'écart de conversion actif, qui figure sur une ligne distincte du bilan.",
        "Publier des états dont le résultat du bilan diffère de celui du compte de résultat.",
      ] },
    ] };
}
METHODE_N2.push(moduleEtats());

// ── 2. Le corrigé commenté d'une opération ──
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const dateLongue = d => { const [j, m, a] = String(d).split("/").map(Number); return j && m ? `${j === 1 ? "1er" : j} ${MOIS[m - 1]} ${a}` : String(d); };
const PLAN = { ...Object.fromEntries(Object.entries(COMPTES).map(([c, x]) => [c, x.l])), ...LIBELLES };
const libelle = c => { for (let n = c.length; n > 0; n--) if (PLAN[c.slice(0, n)]) return PLAN[c.slice(0, n)]; return `Compte ${c}`; };
// « D 476 / C 625 » et les dates jj/mm/aaaa, plus naturels à l'oral comme à l'écran
const pourDire = t => String(t || "")
  .replace(/\bD (\d{2,})\s*\/\s*C (\d{2,})/g, "débit $1, crédit $2")
  .replace(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g, (_, j, m, a) => dateLongue(`${j}/${m}/${a}`))
  .replace(/\b(\d{2})\/(\d{2})\b(?!\/)/g, (x, j, m) => (+m >= 1 && +m <= 12 && +j >= 1 && +j <= 31 ? `${+j === 1 ? "1er" : +j} ${MOIS[m - 1]}` : x));

export function corrigeCommente(o) {
  return { id: `ZO${o.n}`, ico: o.inventaire ? "calendar-check" : "notebook", col: COULEUR_N2, textes: TEXTES_CORRIGE,
    titre: `Opération ${o.n} · ${dateLongue(o.date)}`, resume: pourDire(o.enonce),
    annonce: `Corrigé commenté. Opération ${o.n}, du ${dateLongue(o.date)}. ${pourDire(o.enonce)}`,
    blocs: [
      { type: "schema", kind: "journal", titre: "L'écriture du corrigé",
        ecritures: [{ libelle: dateLongue(o.date), lignes: [
          ...o.lignes.filter(l => l.d).map(l => ({ c: l.c, l: libelle(l.c), d: l.d })),
          ...o.lignes.filter(l => l.cr).map(l => ({ c: l.c, l: libelle(l.c), cr: l.cr }))] }] },
      { type: "texte", titre: "Pourquoi cette écriture ?", p: decouper(pourDire(o.expl), 240) },
    ] };
}

export const CORRIGES_N2 = OPERATIONS.map(corrigeCommente);
// Pour les voix HD (src/voix/manifeste.js)
export const CFG_N2 = { id: "SYS-N2", modules: [...METHODE_N2, ...CORRIGES_N2], audio: () => [], diaporama: true, hero: { kicker: PARCOURS_N2 } };
