// ══════════════════ REPRENDRE OÙ L'ON S'EST ARRÊTÉ, OU RECOMMENCER UN PARCOURS À ZÉRO ══════════════════
// Reprendre :
// - « Mes formations » ouvre directement le prochain module à faire (demanderOuverture → lireOuverture dans ParcoursModules) ;
// - le diaporama commenté d'un module reprend à la dernière diapositive vue (position gardée sur l'appareil).
// Recommencer à zéro (choix de l'apprenant, confirmé) : efface, pour les éléments du parcours seulement, la meilleure note
// (scores), l'état « terminé » et la trace de lecture de la leçon (progress « LU-… »).
// Sont conservés : l'historique des tentatives (« ESSAIS-… », suivi de l'administrateur), les compteurs et délais de l'examen
// final (« EXAM-… », pour qu'une remise à zéro ne contourne pas les délais entre deux tentatives) et les attestations déjà délivrées.
import { elementsParcours } from "../attest/regles";
import { cleLecture } from "./lecture";

const CLE_OUVRIR = "ec_ouvrir_module";
const clePosition = cle => `ec_diapo_pos_${cle}`;

export function demanderOuverture(cle) { try { if (cle) sessionStorage.setItem(CLE_OUVRIR, cle); } catch (e) { /* stockage indisponible */ } }
export function lireOuverture() {
  try { const c = sessionStorage.getItem(CLE_OUVRIR); sessionStorage.removeItem(CLE_OUVRIR); return c || null; } catch (e) { return null; }
}

// Position du diaporama d'un module : numéro de diapositive (0 = début)
export function lirePosition(cle) { try { const n = parseInt(localStorage.getItem(clePosition(cle)), 10); return n > 0 ? n : 0; } catch (e) { return 0; } }
export function ecrirePosition(cle, i, total) {
  try { if (!cle) return; if (i > 0 && i < total - 1) localStorage.setItem(clePosition(cle), String(i)); else localStorage.removeItem(clePosition(cle)); } catch (e) { /* stockage indisponible */ }
}

/** Le parcours a-t-il été commencé (note, élément terminé ou leçon lue) ? */
export function parcoursCommence(id, user) {
  const s = (user && user.scores) || {}, p = (user && user.progress) || {};
  return elementsParcours(id, []).some(e => s[e.cle] != null || p[e.cle] != null || p[cleLecture(e.cle)] != null);
}

/** Champs Firestore à effacer (deleteField) pour recommencer le parcours à zéro : seulement ceux qui existent. */
export function champsRemiseAZero(id, user) {
  const s = (user && user.scores) || {}, p = (user && user.progress) || {};
  const out = [];
  elementsParcours(id, []).forEach(e => {
    if (s[e.cle] != null) out.push(`scores.${e.cle}`);
    if (p[e.cle] != null) out.push(`progress.${e.cle}`);
    if (p[cleLecture(e.cle)] != null) out.push(`progress.${cleLecture(e.cle)}`);
  });
  return out;
}

/** Nettoyage sur l'appareil : positions des diaporamas et saisies de la monographie ZAO (Niveau 2). */
export function nettoyerAppareil(id, uid) {
  try {
    elementsParcours(id, []).forEach(e => localStorage.removeItem(clePosition(e.cle)));
    if (id === "SYS-N2") Object.keys(localStorage).filter(k => k.startsWith("ec_jrn_") && k.endsWith(`_${uid || "invite"}`)).forEach(k => localStorage.removeItem(k));
  } catch (e) { /* stockage indisponible */ }
}
