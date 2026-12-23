import React from"react";
import ParcoursModules from"../parcours/ParcoursModules";
import{texteModuleFraude}from"../audio/lecture";
import{MODULES_FRAUDE,NIVEAUX_FRAUDE}from"./modules";
import{cleFc}from"../attest/regles";

// ══════════════════ FRAUDE ET CORRUPTION : PARCOURS PROGRESSIF EN 4 NIVEAUX (APRÈS L'ÉTHIQUE) ══════════════════
// Page commune : src/parcours/ParcoursModules.jsx (modules regroupés par niveau grâce à cfg.niveaux).
// Scores : users/{uid}.scores["FC-FC1"…] et ["FC-FINAL"]. FC1 en accès libre.
export const CFG_FRAUDE = {
  id: "FRAUDE", modules: MODULES_FRAUDE, cle: cleFc, audio: texteModuleFraude, nom: "Le parcours Fraude et corruption", libre: "FC1", diaporama: true, niveaux: NIVEAUX_FRAUDE,
  hero: { fond: "linear-gradient(135deg,#1F2937,#7C2D12 55%,#EA580C)", ico: "shield-x", kicker: "Fraude et corruption",
    titre: "Fraude et corruption : comprendre, reconnaître, refuser",
    texte: "7 modules en 4 niveaux : les mots justes, ce que dit le Code pénal, la mendicité corruptive au guichet comme au portique du supermarché, les postes exposés, la fraude en entreprise, le blanchiment et la manière de prévenir et de signaler. Caricatures, cas pratiques et cours audio." },
  source: "Contenu fondé sur le Code pénal congolais (articles 145 à 150 g, tels que modifiés par la loi n° 05/006 du 29 mars 2005), la loi n° 22/068 du 27 décembre 2022 relative à la lutte contre le blanchiment de capitaux et le financement du terrorisme, modifiée par la loi n° 25/048 du 1er juillet 2025, l'Acte uniforme OHADA relatif au droit des sociétés commerciales, la Constitution du 18 février 2006, la Convention des Nations unies contre la corruption et la Convention de l'Union africaine. Les caricatures et les cas sont imaginaires : aucune personne ni administration réelle n'est visée.",
};
export default function Fraude(props){return <ParcoursModules cfg={CFG_FRAUDE} {...props}/>;}
