import React from"react";
import ParcoursModules from"../parcours/ParcoursModules";
import{texteModuleAnglaisFinance}from"../audio/lecture";
import{MODULES_ANGLAIS_FIN}from"./modules";
import{cleApf}from"../attest/regles";
import{VERSION_APF_EN}from"./english";

// ══════════════════ ANGLAIS POUR LA FINANCE — PARCOURS CERTIFIANT ══════════════════
// Page commune : src/parcours/ParcoursModules.jsx. Contenu : src/anglaisfin/modules.js (APF1 à APF7, tous publiés).
// Scores : users/{uid}.scores["APF-APF1"…] et ["APF-FINAL"]. APF1 en accès libre.
export const CFG_ANGLAIS_FIN = {
  id: "APF", modules: MODULES_ANGLAIS_FIN, cle: cleApf, audio: texteModuleAnglaisFinance, nom: "Le parcours Anglais pour la finance", libre: "APF1", diaporama: true, termesAnglais: true, versionAnglaise: VERSION_APF_EN,
  hero: { fond: "linear-gradient(135deg,#042F2E,#0F766E 55%,#2DD4BF)", ico: "file-dollar", kicker: "Anglais pour la finance",
    titre: "L'anglais des comptables et des financiers",
    texte: "Passer de la balance au trial balance, lire un balance sheet, un income statement et un statement of cash flows, présenter en anglais les comptes SYSCOHADA de ZAO IMMO SARL à un investisseur, puis échanger avec la banque : KYC, lutte contre le blanchiment, crédit documentaire et reporting de trésorerie, et écrire : e-mails, flash report au groupe et réponses à l'auditeur, traiter un audit : constats, lettre de recommandations et plan d'action, et enfin préparer sa carrière : CV et entretien d'embauche en anglais. Tableaux de correspondance, écritures lues en anglais, faux amis, jeu des paires et cas pratiques." },
  source: "Contenu original rédigé pour Éco-Campus. Comptes et intitulés : plan SYSCOHADA révisé (AUDCIF 2017) ; termes anglais de l'usage international (Cadre conceptuel de l'IASB, IFRS, pratique britannique et américaine). Lisanga Distribution SARL, ZAO IMMO SARL, la Mwinda Bank, Cape Foods et le cabinet Bomoko Audit sont fictifs. Anglais bancaire : loi RDC n° 22/068 du 27 décembre 2022, Recommandations du GAFI, UCP 600 de l'ICC. Écrits professionnels : normes ISA 500, 505 et 580 de l'IAASB. Audit et contrôle interne : référentiel COSO 2013, norme ISA 265 de l'IAASB et normes de l'IIA ; Didier KALALA est fictif. Carrière : cadre européen commun de référence pour les langues (CECR) du Conseil de l'Europe et normes internationales de formation (IES) de l'IFAC ; Naledi DLAMINI est fictive.",
};
export default function AnglaisFinance(props){return <ParcoursModules cfg={CFG_ANGLAIS_FIN} {...props}/>;}
