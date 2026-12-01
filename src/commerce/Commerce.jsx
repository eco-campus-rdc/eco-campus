import React from"react";
import ParcoursModules from"../parcours/ParcoursModules";
import{texteModuleCommerce}from"../audio/lecture";
import{MODULES_COMMERCE}from"./modules";
import{cleDc}from"../attest/regles";

// ══════════════════ LES DOCUMENTS COMMERCIAUX : PARCOURS CERTIFIANT EN 6 MODULES ══════════════════
// Page commune : src/parcours/ParcoursModules.jsx. Caricatures animées : src/commerce/Scenes.jsx (lecteur de src/mines/Animation.jsx).
// Scores : users/{uid}.scores["DC-DC1"…] et ["DC-FINAL"]. DC1 en accès libre.
export const CFG_COMMERCE = {
  id: "COMM", modules: MODULES_COMMERCE, cle: cleDc, audio: texteModuleCommerce, nom: "Le parcours Documents commerciaux", libre: "DC1", diaporama: true,
  hero: { fond: "linear-gradient(135deg,#431407,#C2410C 55%,#FB923C)", ico: "file-invoice", kicker: "Documents commerciaux",
    titre: "Les documents commerciaux",
    texte: "6 modules pour maîtriser les documents d'une vente, du devis au reçu : facture pro forma et bon de commande, bon de livraison et réserves, facture normalisée et calcul en cascade (remise, escompte, TVA à 16 %), avoirs et règlements, écritures SYSCOHADA et contrôle avant paiement. Caricatures animées, cas pratiques, cours audio et 90 questions." },
  source: "Contenu fondé sur l'Acte uniforme OHADA relatif au droit commercial général (15 décembre 2010, vente commerciale), l'Acte uniforme relatif au droit comptable et à l'information financière (2017) et le SYSCOHADA révisé, l'Acte uniforme relatif aux contrats de transport de marchandises par route (2003), l'ordonnance-loi n° 10/001 du 20 août 2010 portant institution de la TVA et le Décret n° 23/010 du 3 mars 2023 sur la facture normalisée. Les caricatures animées sont des dessins originaux : leurs personnages et entreprises sont imaginaires. Les montants sont pédagogiques.",
};
export default function Commerce(props){return <ParcoursModules cfg={CFG_COMMERCE} {...props}/>;}
