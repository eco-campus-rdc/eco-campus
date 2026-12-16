import React from"react";
import ParcoursModules from"../parcours/ParcoursModules";
import{texteModuleRecouv}from"../audio/lecture";
import{MODULES_RECOUV,NIVEAUX_RECOUV}from"./modules";
import{cleRc}from"../attest/regles";

// ══════════════════ RECOUVREMENT DES CRÉANCES ET SÛRETÉS OHADA : PARCOURS PROGRESSIF EN 4 NIVEAUX (APRÈS LA BANQUE) ══════════════════
// Page commune : src/parcours/ParcoursModules.jsx (modules regroupés par niveau grâce à cfg.niveaux).
// Scores : users/{uid}.scores["RC-RC1"…] et ["RC-FINAL"]. RC1 en accès libre.
export const CFG_RECOUV = {
  id: "RECOUV", modules: MODULES_RECOUV, cle: cleRc, audio: texteModuleRecouv, nom: "Le parcours Recouvrement des créances", libre: "RC1", diaporama: true, niveaux: NIVEAUX_RECOUV,
  hero: { fond: "linear-gradient(135deg,#0F172A,#115E59 55%,#14B8A6)", ico: "gavel", kicker: "Recouvrement OHADA",
    titre: "Recouvrement des créances et sûretés OHADA : de la relance à l'encaissement",
    texte: "6 modules en 4 niveaux : relancer avec méthode, obtenir un titre exécutoire, mener une injonction de payer, choisir la bonne saisie (compte bancaire, mobile money, meubles), prendre des sûretés solides et passer chaque écriture SYSCOHADA. Caricatures, cas pratiques et cours audio." },
  source: "Contenu fondé sur l'Acte uniforme OHADA portant organisation des procédures simplifiées de recouvrement et des voies d'exécution, révisé le 17 octobre 2023 et en vigueur depuis le 16 février 2024, l'Acte uniforme portant organisation des sûretés du 15 décembre 2010, l'Acte uniforme relatif au droit commercial général et le SYSCOHADA révisé. Les numéros d'articles ont été relevés sur des reproductions des textes : en cas de doute, le Journal officiel de l'OHADA fait foi. Les entreprises et personnages des exemples sont imaginaires.",
};
export default function Recouvrement(props){return <ParcoursModules cfg={CFG_RECOUV} {...props}/>;}
