import React from"react";
import ParcoursModules from"../parcours/ParcoursModules";
import{texteModuleAnglais}from"../audio/lecture";
import{MODULES_ANGLAIS}from"./modules";
import{cleAng}from"../attest/regles";
import{VERSION_PV_EN}from"./english";

// ══════════════════ ANGLAIS : LES PHRASAL VERBS — PARCOURS CERTIFIANT EN 6 MODULES ══════════════════
// Page commune : src/parcours/ParcoursModules.jsx. Fiches illustrées et jeu des paires : src/anglais/Lecon.jsx ;
// dessins : src/anglais/Dessins.jsx ; évaluation en jeux (cfg.jeux) : src/anglais/Jeux.jsx.
// Scores : users/{uid}.scores["PV-PV1"…] et ["PV-FINAL"]. PV1 en accès libre.
export const CFG_ANGLAIS = {
  id: "ANG", modules: MODULES_ANGLAIS, cle: cleAng, audio: texteModuleAnglais, nom: "Le parcours Anglais · phrasal verbs", libre: "PV1", diaporama: true, jeux: true, bilingue: true, versionAnglaise: VERSION_PV_EN,
  hero: { fond: "linear-gradient(135deg,#431407,#EA580C 55%,#FDBA74)", ico: "language", kicker: "Anglais · phrasal verbs",
    titre: "Les phrasal verbs, enfin clairs",
    texte: "6 modules et 30 phrasal verbs du quotidien et du bureau (transports, vêtements, regarder et chercher, e-mails et réunions, téléphone, argent), chacun avec un dessin, un exemple, sa traduction et la prononciation anglaise. Entraînement avec le jeu des paires, évaluations sous forme de jeux (images, particules, traductions), diaporama commenté." },
  source: "Contenu original : exemples rédigés pour Éco-Campus (situations de Kinshasa et du monde du travail), définitions contrôlées dans le Cambridge Dictionary et les Oxford Learner's Dictionaries. Les dessins sont des créations originales d'Éco-Campus RDC.",
};
export default function Anglais(props){return <ParcoursModules cfg={CFG_ANGLAIS} {...props}/>;}
