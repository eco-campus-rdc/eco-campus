// ══════════════════ BANNIÈRE PUBLICITAIRE DE L'ACCUEIL ══════════════════
// Sur la page d'accueil de l'apprenant uniquement : de courts messages défilent toutes les 30 secondes
// (réglable par l'admin), dans un ordre aléatoire propre à chaque utilisateur et renouvelé chaque jour.
// Les messages dépendent de la situation : « visiteurs » = sans accès actif (offres, accroches) ;
// « abonnes » = accès actif (défis, nouveautés) ; « tous » = astuces fiscales et comptables.
// Ce n'est ni une notification ni un message : rien dans la cloche, aucun push.
// Réglages admin : config/marketing { actif, intervalleS, desactives: [id], perso: [{ id, cible, type, titre, texte, vue }] }.
// L'utilisateur peut masquer la bannière (localStorage ec_mkt_off, propre à l'appareil) et la réactiver dans Paramètres.
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";

export const TYPES_MKT = {
  astuce: { l: "Astuce", ico: "bulb", col: "#C98A1B" },
  defi: { l: "Défi", ico: "target", col: "#7C3AED" },
  offre: { l: "Offre", ico: "gift", col: "#A3122A" },
  nouveaute: { l: "Nouveauté", ico: "sparkles", col: "#0D7A6B" },
  motivation: { l: "Motivation", ico: "flame", col: "#C2410C" },
};
export const CIBLES = { tous: "Tout le monde", visiteurs: "Sans accès actif", abonnes: "Abonnés" };
export const INTERVALLES = [15, 30, 45, 60, 120];
export const MKT_DEFAUT = { actif: true, intervalleS: 30, desactives: [], perso: [] };

// {m}, {t}, {a} : prix des offres mensuelle, trimestrielle et annuelle (config/paiement)
export const BANQUE = [
  // Visiteurs : donner envie de s'abonner
  { id: "v1", cible: "visiteurs", type: "offre", titre: "3 mois d'accès complet pour {t} $", texte: "Modules SYSCOHADA, Code des impôts, paie, TVA, atelier États financiers : tout est inclus, soit moins de 5 $ par mois.", vue: "acces" },
  { id: "v2", cible: "visiteurs", type: "offre", titre: "Le module F1 est gratuit", texte: "Découvrez le panorama du système fiscal congolais et faites votre premier QCM, sans abonnement.", vue: "fisc" },
  { id: "v3", cible: "visiteurs", type: "offre", titre: "Vous avez reçu un code ?", texte: "Touchez la clé 🔑 en haut de l'écran et saisissez-le : tous les contenus s'ouvrent aussitôt.", vue: "home" },
  { id: "v4", cible: "visiteurs", type: "offre", titre: "Un an de formation pour {a} $", texte: "L'offre annuelle est la plus avantageuse : apprenez à votre rythme toute l'année, avec les nouveautés incluses.", vue: "acces" },
  { id: "v5", cible: "visiteurs", type: "nouveaute", titre: "Calculez un bulletin de paie en une minute", texte: "Le simulateur du module Paie donne le net, la CNSS, l'IPR et le coût employeur. Inclus dans l'abonnement.", vue: "acces" },
  { id: "v6", cible: "visiteurs", type: "motivation", titre: "La TVA ne vous fera plus peur", texte: "Tri des factures, prorata, crédit, écritures : le module TVA en pratique vous guide pas à pas.", vue: "acces" },
  { id: "v7", cible: "visiteurs", type: "offre", titre: "Commencez dès {m} $", texte: "Un mois pour tout essayer : modules, QCM, simulateurs et cas pratiques corrigés.", vue: "acces" },
  { id: "v8", cible: "visiteurs", type: "nouveaute", titre: "Finance d'entreprise : le module FE1 est gratuit", texte: "Coût du capital, MEDAF avec prime de risque pays et CMPC, avec trois cas corrigés et le cours en audio.", vue: "fin" },
  { id: "v9", cible: "visiteurs", type: "nouveaute", titre: "ONG, associations, églises : SB1 est gratuit", texte: "Découvrez le SYCEBNL, le référentiel OHADA des entités à but non lucratif, avec schémas, audio et évaluation.", vue: "syc" },
  { id: "v10", cible: "visiteurs", type: "nouveaute", titre: "Comptabilité bancaire : le module B1 est gratuit", texte: "Le Guide comptable des établissements de crédit de la BCC expliqué : cadre, principes et logique du plan bancaire.", vue: "banq" },
  { id: "v11", cible: "visiteurs", type: "nouveaute", titre: "Éducation financière : 3 modules gratuits", texte: "Faire un budget, épargner même avec peu, utiliser la banque et le Mobile Money sans se faire piéger : des simulateurs et des exemples en francs congolais.", vue: "eduf" },
  { id: "v12", cible: "visiteurs", type: "nouveaute", titre: "Droit du travail : le module 1 est gratuit", texte: "CDD ou CDI, période d'essai, préavis, licenciement : le Code du travail et la réforme de 2016 expliqués, avec un simulateur de préavis.", vue: "dtrav" },
  { id: "v13", cible: "visiteurs", type: "nouveaute", titre: "Éthique : le module 1 est gratuit", texte: "Éthique, morale ou droit ? Trois tests simples avant d'agir, une caricature et un cas pratique : découvrez le nouveau parcours en 4 niveaux.", vue: "ethique" },
  { id: "v14", cible: "visiteurs", type: "nouveaute", titre: "Code minier : le module 1 est gratuit", texte: "À qui appartient le cuivre sous votre champ ? Une caricature animée, un cas pratique et le Code minier révisé en 2018 expliqué simplement.", vue: "mines" },
  { id: "v16", cible: "visiteurs", type: "nouveaute", titre: "IFRS : le module 1 est gratuit", texte: "Pourquoi les IFRS ne sont pas « le SYSCOHADA en anglais » : cadre conceptuel, IFRS 18, carte interactive des 42 normes et flashcards.", vue: "ifrs" },
  { id: "v17", cible: "visiteurs", type: "nouveaute", titre: "Documents commerciaux : le module 1 est gratuit", texte: "Devis, bon de commande, bon de livraison, facture, reçu : qui émet quoi, et à quoi ça sert ? Une caricature animée et un cas pratique pour tout comprendre.", vue: "dcom" },
  { id: "v18", cible: "visiteurs", type: "nouveaute", titre: "Administration des entreprises : le module 1 est gratuit", texte: "SARL, SA ou SAS ? Parties prenantes, environnement PESTEL et gouvernance, sur le cas d'une boulangerie de Kinshasa, avec une caricature animée.", vue: "gest" },
  { id: "v19", cible: "visiteurs", type: "nouveaute", titre: "Anglais : get in ou get on ? Le module 1 est gratuit", texte: "Taxi ou bus : la règle des phrasal verbs des transports, en dessins, avec la prononciation et un jeu pour mémoriser.", vue: "angl" },
  { id: "v20", cible: "visiteurs", type: "nouveaute", titre: "Anglais pour la finance : le module 1 est gratuit", texte: "Trial balance, payables, accruals : le vocabulaire comptable anglais et sa correspondance SYSCOHADA, avec les faux amis qui piègent un reporting.", vue: "anglf" },
  { id: "v15", cible: "visiteurs", type: "nouveaute", titre: "SYSCOHADA Niveau 1 : le module 1 est gratuit", texte: "Le parcours a été refait en 12 modules, du cadre OHADA à la clôture, avec des écritures en francs congolais et le cours audio.", vue: "mods" },
  // Abonnés : défis et nouveautés
  { id: "a1", cible: "abonnes", type: "defi", titre: "Défi du moment : 80 % au QCM TVA en pratique", texte: "10 questions tirées au hasard : saurez-vous déclarer un mois de TVA sans faute ?", vue: "fisc" },
  { id: "a2", cible: "abonnes", type: "defi", titre: "Refaites un QCM, il a changé", texte: "À chaque essai, au moins 30 % des questions sont nouvelles et les réponses sont mélangées.", vue: "fisc" },
  { id: "a3", cible: "abonnes", type: "defi", titre: "Un bilan à équilibrer", texte: "Ouvrez l'atelier États financiers : le cas MINOTERIE, en perte, vous attend.", vue: "ef" },
  { id: "a4", cible: "abonnes", type: "nouveaute", titre: "Nouveau : la TVA en pratique (F12)", texte: "Un mois complet à déclarer, le prorata, l'encaissement et un simulateur de déclaration.", vue: "fisc" },
  { id: "a5", cible: "abonnes", type: "nouveaute", titre: "Nouveau : la paie en RDC (F11)", texte: "CNSS, IPR, INPP, ONEM, SMIG 2026 et un simulateur de bulletin de paie.", vue: "fisc" },
  { id: "a6", cible: "abonnes", type: "defi", titre: "Import-export : testez-vous", texte: "Le module F10 et ses 15 questions : procédures, documents et change.", vue: "fisc" },
  { id: "a7", cible: "abonnes", type: "defi", titre: "Le simulateur de paie vous attend", texte: "Saisissez votre propre bulletin et comparez avec votre fiche de paie : surprises garanties.", vue: "fisc" },
  { id: "a8", cible: "abonnes", type: "nouveaute", titre: "Nouveau : Finance d'entreprise", texte: "7 modules, 16 cas corrigés (VAN, DCF, change USD/CDF, affectation OHADA) et chaque leçon en audio.", vue: "fin" },
  { id: "a9", cible: "abonnes", type: "nouveaute", titre: "Nouveau : la facture normalisée (F13)", texte: "Obligatoire depuis le 1er décembre 2025 : DEF, e-DEF, mentions, groupes de taxation et contrôle avant de déduire la TVA.", vue: "fisc" },
  { id: "a10", cible: "abonnes", type: "nouveaute", titre: "Nouveau : l'IRPP, réforme 2026 (F14)", texte: "Catégories de revenus, barème progressif plafonné à 30 %, retenues, quotités et forfait, déclaration au 30 avril.", vue: "fisc" },
  { id: "a11", cible: "abonnes", type: "nouveaute", titre: "Nouveau : l'impôt sur les sociétés (F15)", texte: "Taux de 30 %, minimum de 1 % du chiffre d'affaires, charges déductibles et leurs limites, déficits, acomptes : la loi n° 23/053 expliquée.", vue: "fisc" },
  { id: "a13", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : comptabilité bancaire", texte: "12 modules sur le GCEC de la BCC (dépôts, crédits, compensation, devises, créances en souffrance, états financiers, analyse, agios, affacturage, crédit-bail, crédit documentaire) et un certificat.", vue: "banq" },
  { id: "a14", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : éducation financière", texte: "8 modules pour tous (budget, épargne, Mobile Money, crédit, dollar et inflation, arnaques, investissement, retraite), 3 simulateurs et un certificat. À partager avec vos proches.", vue: "eduf" },
  { id: "a15", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : droit du travail", texte: "6 modules sur le Code du travail et la réforme de 2016 (contrats, essai, maternité, congés, préavis, licenciement, inspection et tribunal), un simulateur de préavis et un certificat.", vue: "dtrav" },
  { id: "a16", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : questions et dilemmes éthiques", texte: "8 modules en 4 niveaux (facile, moyen, difficile, très avancé) : corruption et conflits d'intérêts, éthique du comptable, lancement d'alerte, redevabilité, IA et environnement, avec caricatures et cas pratiques.", vue: "ethique" },
  { id: "a18", cible: "abonnes", type: "nouveaute", titre: "Nouveau : le SYSCOHADA Niveau 1 refait en 12 modules", texte: "Partie double, bilan, TVA, effets, stocks, paie, immobilisations, provisions et clôture : écritures en francs congolais, cas pratiques et 15 questions par module.", vue: "mods" },
  { id: "a17", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : le Code minier expliqué", texte: "6 modules avec caricatures animées : permis et parts de l'État, artisanal et traçabilité, redevance de 0 à 10 % et son partage, superprofits, dotation de 0,3 % pour les communautés, transparence et contenu local.", vue: "mines" },
  { id: "a19", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : les IFRS expliquées", texte: "8 modules orientés banque : classement IFRS 9, TIE, pertes attendues ECL, IFRS 15 et 16, impôts différés, devises USD/CDF, dépréciations et groupes, avec simulateurs, arbres de décision et flashcards.", vue: "ifrs" },
  { id: "a20", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : les documents commerciaux", texte: "6 modules avec caricatures animées : devis et pro forma, livraison et réserves, facture normalisée, remise, escompte et TVA à 16 %, avoirs, règlements et écritures SYSCOHADA.", vue: "dcom" },
  { id: "a21", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : administration des entreprises", texte: "7 modules avec caricatures animées : organisation et processus, leadership, ressources humaines, marketing, qualité (PDCA, 5S, Pareto), budget et tableau de bord.", vue: "gest" },
  { id: "a22", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : anglais, les phrasal verbs", texte: "30 verbes illustrés et prononcés en anglais, jeu des paires et évaluations en jeux : transports, vêtements, bureau, téléphone, argent.", vue: "angl" },
  { id: "a23", cible: "abonnes", type: "nouveaute", titre: "Anglais pour la finance : les 7 modules sont en ligne", texte: "Des états financiers à l'anglais bancaire, de la management letter au CV : 7 modules en voix HD, avec un bouton FR / EN. Examen final et certificat.", vue: "anglf" },
  { id: "a12", cible: "abonnes", type: "nouveaute", titre: "Nouveau parcours certifiant : SYCEBNL", texte: "8 modules (dotations, fonds affectés, bailleurs, bénévolat, analyse financière), un examen final de 30 questions et un certificat avec relevé de notes.", vue: "syc" },
  // Tout le monde : astuces
  { id: "t1", cible: "tous", type: "astuce", titre: "1 000 000 FC payés en espèces ?", texte: "Entre assujettis, une facture d'au moins 1 000 000 FC réglée en espèces perd son droit à déduction de TVA (art. 59 bis).", vue: "fisc" },
  { id: "t2", cible: "tous", type: "astuce", titre: "Carburant : la moitié seulement", texte: "Hors cas particuliers, la TVA sur le carburant n'est déductible qu'à 50 % (art. 41).", vue: "fisc" },
  { id: "t3", cible: "tous", type: "astuce", titre: "Le prorata s'arrondit toujours vers le haut", texte: "64,29 % de recettes ouvrant droit à déduction ? Le prorata retenu est de 65 % (art. 43).", vue: "fisc" },
  { id: "t4", cible: "tous", type: "astuce", titre: "Chaque enfant compte pour l'IPR", texte: "L'IPR baisse de 2 % par personne à charge, dans la limite de 9 personnes (art. 89).", vue: "fisc" },
  { id: "t5", cible: "tous", type: "astuce", titre: "Logement : attention aux 30 %", texte: "L'indemnité de logement n'est exonérée que jusqu'à 30 % du salaire de base ; au-delà, elle est imposable.", vue: "fisc" },
  { id: "t6", cible: "tous", type: "astuce", titre: "CNSS : 5 % + 13 %", texte: "Le salarié cotise 5 % ; l'employeur 13 % (pensions, risques professionnels, prestations familiales).", vue: "fisc" },
  { id: "t7", cible: "tous", type: "astuce", titre: "SMIG 2026 : 21 500 FC par jour", texte: "C'est le minimum du manœuvre ordinaire depuis la paie de janvier 2026 (Décret n° 25/22).", vue: "fisc" },
  { id: "t8", cible: "tous", type: "astuce", titre: "IBP : jamais moins de 1 % du CA", texte: "L'IBP est de 30 % du bénéfice fiscal, mais l'impôt minimum de 1 % du chiffre d'affaires s'applique s'il est plus élevé (art. 92).", vue: "fisc" },
  { id: "t9", cible: "tous", type: "astuce", titre: "Déficits : 60 % au plus", texte: "Un déficit antérieur ne s'impute que dans la limite de 60 % du bénéfice fiscal de l'exercice (art. 42).", vue: "fisc" },
  { id: "t10", cible: "tous", type: "astuce", titre: "Le 15, c'est le jour J", texte: "TVA, IPR, CNSS, INPP et ONEM du mois écoulé se déclarent et se paient au plus tard le 15.", vue: "fisc" },
  { id: "t11", cible: "tous", type: "astuce", titre: "Services : la TVA suit l'encaissement", texte: "Pour une prestation de services, la TVA est due quand vous êtes payé, pas quand vous facturez (art. 26).", vue: "fisc" },
  { id: "t12", cible: "tous", type: "astuce", titre: "TVA non déductible : pas en 445", texte: "Elle reste dans le coût de la charge ou de l'immobilisation, jamais dans les comptes de TVA récupérable.", vue: "fisc" },
  { id: "t13", cible: "tous", type: "astuce", titre: "IPR : au moins 2 000 FC par mois", texte: "Après réduction pour charges de famille, l'IPR ne descend jamais sous 2 000 FC par mois (art. 84).", vue: "fisc" },
  { id: "t14", cible: "tous", type: "astuce", titre: "Exporter, c'est TVA à 0 %", texte: "Mais la déduction n'est acquise qu'avec les documents douaniers et la preuve du rapatriement des fonds (art. 39).", vue: "fisc" },
  { id: "t15", cible: "tous", type: "astuce", titre: "Pas d'opération ? Déclarez quand même", texte: "La déclaration TVA du mois est obligatoire même vide, avec la mention « Néant » (art. 60).", vue: "fisc" },
  { id: "t16", cible: "tous", type: "astuce", titre: "Provisions et IBP", texte: "Les provisions ne sont pas déductibles, sauf provisions minières et créances douteuses des établissements de crédit (art. 46).", vue: "fisc" },
  { id: "t17", cible: "tous", type: "astuce", titre: "Le TFT en une phrase", texte: "Il explique la variation de trésorerie par trois flux : exploitation, investissement et financement.", vue: "ef" },
  { id: "t18", cible: "tous", type: "astuce", titre: "Tout ce qui rémunère est imposable", texte: "Salaires, primes, gratifications, avantages en nature : l'IPR frappe toute rémunération du travail (art. 47).", vue: "fisc" },
  { id: "t19", cible: "tous", type: "defi", titre: "Calcul express", texte: "Revenu imposable de 662 000 FC par mois, sans personne à charge : quel IPR ? Réponse : 79 860 FC.", vue: "fisc" },
  { id: "t20", cible: "tous", type: "motivation", titre: "15 minutes par jour", texte: "Un module, un QCM, une astuce : c'est la régularité qui fait les bons comptables.", vue: "home" },
  { id: "t21", cible: "tous", type: "astuce", titre: "Une idée de contenu ?", texte: "Proposez-la dans Suggestions : chaque proposition est lue par l'équipe Éco-Campus.", vue: "sugg" },
  { id: "t22", cible: "tous", type: "astuce", titre: "Ne ratez aucun direct", texte: "Activez les notifications sur votre téléphone dans Paramètres.", vue: "param" },
  { id: "t23", cible: "tous", type: "motivation", titre: "Apprenez à plusieurs", texte: "Partagez Éco-Campus avec un collègue ou un camarade de promotion : on progresse mieux ensemble.", vue: "home" },
  { id: "t24", cible: "tous", type: "astuce", titre: "Facture « normalisée » ? Scannez le QR code", texte: "Seule une facture émise par un dispositif électronique fiscal (DEF) est normalisée : vérifiez son code QR sur le service de la DGI avant de déduire la TVA.", vue: "fisc" },
  { id: "t25", cible: "tous", type: "astuce", titre: "Faux ami : « provision » en anglais", texte: "Une provision anglaise est une dette probable (compte 19). La dépréciation des clients (491) se dit allowance for doubtful debts.", vue: "anglf" },
  { id: "t26", cible: "tous", type: "astuce", titre: "Faux ami : « licence » sur un CV en anglais", texte: "En anglais, a licence est un permis. Votre licence universitaire se dit Bachelor's degree, et un stage se dit internship.", vue: "anglf" },
];

export const accesActif = u => u?.abonnement === "actif" && !!u.dateExpiration && new Date(u.dateExpiration) > new Date();
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const remplir = (t, prix) => String(t || "").replace(/\{(m|t|a)\}/g, (_, k) => String(prix?.[k] ?? { m: 5, t: 12, a: 40 }[k]).replace(".", ","));

// Messages proposés à un utilisateur selon sa situation et les réglages de l'admin
export function candidats(cfg, abonne) {
  const c = { ...MKT_DEFAUT, ...(cfg || {}) };
  const off = new Set(c.desactives || []);
  return [...BANQUE.filter(m => !off.has(m.id)), ...(c.perso || [])]
    .filter(m => m.titre && (m.cible === "tous" || m.cible === (abonne ? "abonnes" : "visiteurs")));
}
// Liste de la bannière : ordre aléatoire propre à l'utilisateur et au jour, prix remplacés
export function rotation({ uid = "", user, cfg, prix, now = Date.now() }) {
  const c = { ...MKT_DEFAUT, ...(cfg || {}) };
  if (!c.actif) return [];
  const jour = Math.floor(now / 864e5);
  return candidats(c, accesActif(user))
    .map(m => ({ ...m, titre: remplir(m.titre, prix), texte: remplir(m.texte, prix), k: hash(`${uid}:${jour}:${m.id}`) }))
    .sort((a, b) => a.k - b.k);
}
export const intervalleMs = cfg => Math.max(10, Number(cfg?.intervalleS) || MKT_DEFAUT.intervalleS) * 1000;

const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const ecrire = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
export const mktDesactive = () => lire("ec_mkt_off") === "1";
export const setMktDesactive = v => { ecrire("ec_mkt_off", v ? "1" : null); window.dispatchEvent(new Event("ec-mkt")); };

// Réglages de l'admin et prix (config/marketing, config/paiement), plus la préférence de l'appareil
export function useBanniere(db) {
  const [cfg, sCfg] = useState(null), [prix, sPrix] = useState(null), [off, sOff] = useState(mktDesactive());
  useEffect(() => {
    if (!db) return;
    const a = onSnapshot(doc(db, "config", "marketing"), s => sCfg(s.data() || {}), () => sCfg({}));
    const b = onSnapshot(doc(db, "config", "paiement"), s => sPrix(s.data()?.prix || null), () => {});
    return () => { a(); b(); };
  }, [db]);
  useEffect(() => { const f = () => sOff(mktDesactive()); window.addEventListener("ec-mkt", f); return () => window.removeEventListener("ec-mkt", f); }, []);
  return { cfg, prix, off };
}
