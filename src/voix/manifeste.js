import { cleVoix, VOIX_HD } from "./cle";
import { texteOral } from "../mines/voix";
import { segmentsLangues } from "../anglais/langues";
import { construireDiapos } from "../parcours/diapos";
import { OBJECTIFS_MODULES } from "../parcours/objectifsModules";
import { exempleSimple } from "../anglais/fiches";
import { CFG_COMMERCE } from "../commerce/Commerce";
import { CFG_GESTION } from "../gestion/Gestion";
import { CFG_MINES } from "../mines/Mines";
import { CFG_ETH } from "../ethique/Ethique";
import { CFG_FRAUDE } from "../fraude/Fraude";
import { CFG_DT } from "../travail/Travail";
import { CFG_PAIE } from "../paie/Paie";
import { CFG_IFRS } from "../ifrs/Ifrs";
import { CFG_EF } from "../eduf/Eduf";
import { CFG_SYS1 } from "../syscohada/SyscohadaN1";
import { CFG_BQ } from "../banque/Banque";
import { CFG_RECOUV } from "../recouvrement/Recouvrement";
import { CFG_SYC } from "../sycebnl/Sycebnl";
import { CFG_ANGLAIS } from "../anglais/Anglais";
import { CFG_FIN } from "../finance/FinanceEntreprise";
import { CFG_FISC } from "../fiscal/CodeImpots";
import { CFG_ANGLAIS_FIN } from "../anglaisfin/AnglaisFinance";
import { segmentsTermes, segmentsFrancais } from "../anglaisfin/termes";
import { CFG_N2, PARCOURS_N2 } from "../journal/diaposN2";
import { moduleClasse } from "../ef/diaposClasses";
// Guide des comptes (SYSCOHADA N2) : un diaporama commenté par classe
const CLASSES_GUIDE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => require(`../ef/syscohada/classe${k}.json`));
const CFG_CLASSES = { id: "SYS-N2-CL", modules: CLASSES_GUIDE.map(moduleClasse), audio: () => [], diaporama: true, hero: { kicker: PARCOURS_N2 } };

// ══════════════════ VOIX HD : LISTE BLANCHE DES TEXTES DES COURS ══════════════════
// Tous les textes que la plateforme peut lire avec les voix HD, avec leurs passages par langue, prêts pour Google.
// Le résultat est écrit dans api/_voix-manifeste.json (lu par api/voix.js) par src/voix/manifeste.test.js :
//   MAJ_VOIX=1 CI=true npx react-scripts test --watchAll=false src/voix
// (étape lancée aussi par le déploiement Firebase, .github/workflows/firebase.yml).
// Les textes absents de la liste (contenus des formateurs, présentations…) gardent la voix du téléphone.

// Échantillons de comparaison des voix Gemini (une seule synthèse par texte, avec une consigne de ton),
// écoutés par le propriétaire avant de choisir le modèle : /api/voix?k=essai-gemini-1 … 4
const FACTURE = "La facture est le document central de la vente. Elle constate la livraison, fait naître la créance du vendeur et la dette de l'acheteur. Chez Nsimba Bureautique, la facture de la Librairie Kalala s'élève à trois millions deux cent trente-neuf mille huit cent quatre-vingts francs congolais, TVA comprise.";
const TAXI = "Dans un taxi, où l'on est assis, on dit get in pour monter, et get out of pour descendre. Exemple : She got in the taxi at Victoire.";
const PROF = "Lis ce texte comme un professeur bienveillant qui explique à ses élèves : ton chaleureux, naturel et posé, débit régulier, sans emphase.";
const BILINGUE = "Lis ce texte comme un professeur bienveillant, d'un ton chaleureux et naturel. Le texte est en français ; prononce les mots et la phrase en anglais avec un accent anglais britannique naturel, sans marquer de pause avant ni après.";
export const ESSAIS_VOIX = {
  "essai-gemini-1": { modele: "gemini-2.5-flash-tts", voix: "Orus", langue: "fr-FR", consigne: PROF, texte: FACTURE },
  "essai-gemini-2": { modele: "gemini-2.5-pro-tts", voix: "Orus", langue: "fr-FR", consigne: PROF, texte: FACTURE },
  "essai-gemini-3": { modele: "gemini-2.5-flash-tts", voix: "Orus", langue: "fr-FR", consigne: BILINGUE, texte: TAXI },
  "essai-gemini-4": { modele: "gemini-2.5-pro-tts", voix: "Orus", langue: "fr-FR", consigne: BILINGUE, texte: TAXI },
  // diagnostic du format de sortie (son brut pour retirer les silences) : temps de réponse de Gemini selon l'encodage
  "essai-gemini-5": { modele: "gemini-2.5-pro-tts", voix: "Orus", langue: "fr-FR", consigne: PROF, texte: FACTURE, encodage: "LINEAR16" },
  "essai-gemini-6": { modele: "gemini-2.5-pro-tts", voix: "Orus", langue: "fr-FR", consigne: PROF, texte: FACTURE, encodage: "PCM" },
};

// Consignes de ton de la voix Gemini, selon la langue du texte
export const CONSIGNES = {
  fr: PROF,
  bi: BILINGUE,
  en: "Read this like a kind, patient English teacher speaking to French-speaking learners: warm, natural and clear British English, steady pace, no exaggeration.",
};

export const PARCOURS_VOIX = [CFG_SYS1, CFG_COMMERCE, CFG_BQ, CFG_RECOUV, CFG_SYC, CFG_IFRS, CFG_DT, CFG_PAIE, CFG_ETH, CFG_FRAUDE, CFG_MINES, CFG_GESTION, CFG_EF, CFG_ANGLAIS, CFG_ANGLAIS_FIN, CFG_FIN, CFG_FISC, CFG_N2, CFG_CLASSES];

// Passages [langue, texte] envoyés à la synthèse pour un mode de lecture (voir src/voix/cle.js)
// Abréviations comptables lues en toutes lettres par la voix anglaise (« Dr » n'est pas « Doctor »)
const oralAnglais = t => t.trim().replace(/\bDr\b/g, "D R").replace(/\bCr\b/g, "C R").replace(/\bCDF m\b/g, "CDF million");

export function passages(mode, texte) {
  const t = String(texte || "");
  if (mode === "en") return [["en", t.trim()]];
  if (mode === "fr") return [["fr", texteOral(t)]];
  if (mode === "fr0") return [["fr", t.trim()]];
  // « bd », « bd0 » (et les anciens « bi », « bi0 ») : passages découpés, chaque passage lu par la voix de sa langue
  if (/^b[id]0?$/.test(mode)) return segmentsLangues(t).map(s => [s.en ? "en" : "fr", s.en ? s.t.trim() : (mode.length === 2 ? texteOral(s.t) : s.t.trim())]);
  // termes anglais dans un texte français (anglais pour la finance) : chaque passage lu par la voix de sa langue
  if (mode === "te" || mode === "te0") return segmentsTermes(t).map(s => [s.en ? "en" : "fr", s.en ? s.t.trim() : (mode === "te" ? texteOral(s.t) : s.t.trim())]);
  // version anglaise du diaporama (anglais pour la finance) : passages français entre ‹ ›, lus par la voix française
  if (mode === "ef") return segmentsFrancais(t).map(s => [s.en ? "en" : "fr", s.en ? oralAnglais(s.t) : texteOral(s.t)]);
  throw new Error(`Mode de lecture inconnu : ${mode}`);
}

export function construireManifeste(parcours = PARCOURS_VOIX) {
  const e = {};
  const ajouter = (mode, texte) => {
    if (texte == null || !String(texte).trim()) return;
    const k = cleVoix(mode, texte);
    if (e[k]) return;
    const p = passages(mode, texte).filter(([, x]) => /[A-Za-zÀ-ÿ0-9]/.test(x));
    if (p.length) e[k] = p;
  };
  parcours.forEach(cfg => cfg.modules.forEach(m => {
    // mode de lecture du parcours : bilingue (phrasal verbs), termes anglais (anglais pour la finance) ou français
    const oral = cfg.bilingue ? "bd" : cfg.termesAnglais ? "te" : "fr";
    // « Écouter le cours » (LecteurAudio) : segments déjà préparés pour l'oral
    cfg.audio(m).forEach(s => ajouter(`${oral}0`, s));
    // Caricatures animées : chaque étape lue par la voix off
    (m.blocs || []).filter(b => b.kind === "animation").forEach(b => b.etapes.forEach(x => ajouter(cfg.termesAnglais ? "te" : "fr", x.texte)));
    // Diaporama commenté
    if (cfg.diaporama) {
      construireDiapos(m, { parcours: cfg.hero.kicker, objectifs: OBJECTIFS_MODULES[m.id] || m.objectifs || [], textes: m.textes })
        .forEach(d => d.etapes.forEach(x => { ajouter(oral, x.dit); if (x.en) ajouter("en", x.en); }));
      // version anglaise (bouton FR | EN du diaporama) : phrasal verbs (voix « en »), anglais pour la finance (« ef »)
      const v = cfg.versionAnglaise, ma = v && v.module(m);
      if (ma && ma !== m) construireDiapos(ma, { parcours: v.parcours, objectifs: v.objectifs(m.id), textes: v.textes })
        .forEach(d => d.etapes.forEach(x => { ajouter(v.voix, x.dit); if (x.en) ajouter("en", x.en); }));
    }
    // Parcours d'anglais : boutons « Écouter » des fiches et des jeux
    (m.fiches || []).forEach(f => ajouter("en", exempleSimple(f.ex)));
  }));
  return { version: VOIX_HD.version, voix: { modele: VOIX_HD.modele, nom: VOIX_HD.voix, fr: VOIX_HD.fr, en: VOIX_HD.en, termes: VOIX_HD.termes, consignes: CONSIGNES }, e, essais: ESSAIS_VOIX };
}

export const caracteres = man => Object.values(man.e).reduce((n, p) => n + p.reduce((m, [, t]) => m + t.length, 0), 0);
