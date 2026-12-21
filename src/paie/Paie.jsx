import React from"react";
import ParcoursModules from"../parcours/ParcoursModules";
import{texteModulePaie}from"../audio/lecture";
import{MODULES_PAIE,NIVEAUX_PAIE}from"./modules";
import{clePa}from"../attest/regles";

// ══════════════════ LA PAIE EN RDC : PARCOURS PROGRESSIF EN 4 NIVEAUX (APRÈS LE DROIT DU TRAVAIL) ══════════════════
// Page commune : src/parcours/ParcoursModules.jsx (modules regroupés par niveau grâce à cfg.niveaux).
// Scores : users/{uid}.scores["PA-PA1"…] et ["PA-FINAL"]. PA1 en accès libre.
export const CFG_PAIE = {
  id: "PAIE", modules: MODULES_PAIE, cle: clePa, audio: texteModulePaie, nom: "Le parcours La paie en RDC", libre: "PA1", diaporama: true, niveaux: NIVEAUX_PAIE,
  hero: { fond: "linear-gradient(135deg,#052E16,#166534 55%,#22C55E)", ico: "receipt", kicker: "Paie RDC",
    titre: "La paie en RDC : du bulletin à la déclaration",
    texte: "6 modules en 4 niveaux : lire un bulletin, construire le brut (heures supplémentaires, primes, logement), calculer l'impôt sur salaires 2026, déclarer à la CNSS, à la DGI, à l'INPP et à l'ONEM, passer les écritures SYSCOHADA et contrôler la paie. Simulateurs, caricatures, cas pratiques et cours audio." },
  source: "Contenu fondé sur le Code du travail (loi n° 015/2002 modifiée par la loi n° 16/010 du 15 juillet 2016), l'arrêté 68/11 du 17 mai 1968, la loi n° 16/009 du 15 juillet 2016, le décret n° 18/041 du 24 novembre 2018 et les arrêtés n° 138 et 146 de novembre 2018 (CNSS), l'arrêté interministériel du 24 septembre 2025 (INPP), l'arrêté ministériel n° 30 du 5 août 2025 (ONEM), le décret n° 25/22 du 30 mai 2025 (SMIG), le Code des impôts mis à jour au 31 mars 2021, la loi n° 23/053 du 30 novembre 2023 (IRPP, en vigueur le 1er janvier 2026) et le SYSCOHADA révisé. Les points marqués « à vérifier » n'ont pas été confirmés sur une source sûre. Les entreprises et personnages des exemples sont imaginaires.",
};
export default function Paie(props){return <ParcoursModules cfg={CFG_PAIE} {...props}/>;}
