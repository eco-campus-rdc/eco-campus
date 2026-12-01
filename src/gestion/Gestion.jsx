import React from"react";
import ParcoursModules from"../parcours/ParcoursModules";
import{texteModuleGestion}from"../audio/lecture";
import{MODULES_GESTION}from"./modules";
import{cleAe}from"../attest/regles";

// ══════════════════ ADMINISTRATION DES ENTREPRISES : PARCOURS CERTIFIANT EN 7 MODULES ══════════════════
// Page commune : src/parcours/ParcoursModules.jsx. Caricatures animées : src/gestion/Scenes.jsx (lecteur de src/mines/Animation.jsx).
// Scores : users/{uid}.scores["AE-AE1"…] et ["AE-FINAL"]. AE1 en accès libre.
export const CFG_GESTION = {
  id: "GEST", modules: MODULES_GESTION, cle: cleAe, audio: texteModuleGestion, nom: "Le parcours Administration des entreprises", libre: "AE1", diaporama: true,
  hero: { fond: "linear-gradient(135deg,#083344,#0E7490 55%,#22D3EE)", ico: "building-store", kicker: "Administration des entreprises",
    titre: "Administrer une entreprise",
    texte: "7 modules pour diriger une PME avec méthode, sur le cas d'une boulangerie de Kinshasa : l'entreprise et sa forme juridique OHADA, l'organisation et les processus, le leadership et la décision, les ressources humaines, le marketing et la fidélisation, la qualité et l'amélioration continue, le budget et le tableau de bord. Caricatures animées, cas pratiques, cours audio et 105 questions." },
  source: "Contenu original fondé sur l'Acte uniforme OHADA relatif au droit des sociétés commerciales et du GIE (révisé en 2014), l'Acte uniforme relatif au droit commercial général (2010), le Code du travail de la RDC et les classiques du management (Fayol, Maslow, Herzberg, Hersey et Blanchard, McCarthy, Deming, Ishikawa, Pareto, ISO 9001). Les caricatures animées sont des dessins originaux : Lisanga Pain SARL et ses personnages sont imaginaires. Les chiffres sont pédagogiques.",
};
export default function Gestion(props){return <ParcoursModules cfg={CFG_GESTION} {...props}/>;}
