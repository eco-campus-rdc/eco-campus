// ══════════════════ HISTORIQUE DES TENTATIVES D'ÉVALUATION ══════════════════
// Chaque évaluation terminée (QCM de module, examen final) ajoute une tentative { pct, date } dans
// users/{uid}.progress["ESSAIS-<clé du score>"] (tableau, ajout par arrayUnion). Le meilleur score reste dans
// scores[<clé>] : c'est lui qui compte pour la validation et le certificat ; l'historique sert au suivi.
// progress est déjà autorisé en écriture par firestore.rules et les compteurs ne lisent que ses valeurs « done ».
import { PARCOURS, elementsParcours, SEUIL_ELEMENT } from "../attest/regles";

export const PREFIXE_ESSAIS = "ESSAIS-";
export const cleEssais = cle => `${PREFIXE_ESSAIS}${cle}`;
export const nouvelEssai = (pct, date = new Date()) => ({ pct: Math.round(pct), date: date.toISOString() });

// Tentatives d'un élément, de la plus ancienne à la plus récente
export function essaisDe(progress, cle) {
  const l = (progress || {})[cleEssais(cle)];
  return Array.isArray(l) ? l.filter(e => e && e.pct != null).slice().sort((a, b) => String(a.date).localeCompare(String(b.date))) : [];
}

// Résumé : nombre de tentatives, meilleur, dernier, progression entre la première et la meilleure, dernières notes
export function resumeEssais(liste, n = 6) {
  if (!liste.length) return null;
  const pcts = liste.map(e => e.pct), meilleur = Math.max(...pcts);
  return { n: liste.length, meilleur, dernier: pcts[pcts.length - 1], premier: pcts[0], gain: meilleur - pcts[0], recents: liste.slice(-n) };
}

// Libellé « Parcours · élément » de chaque clé de score des parcours certifiants
let LIBELLES = null;
export function libelleCle(cle) {
  if (!LIBELLES) {
    LIBELLES = {};
    PARCOURS.forEach(p => elementsParcours(p.id, []).forEach(e => { LIBELLES[e.cle] = { parcours: p.court, titre: e.titre }; }));
  }
  return LIBELLES[cle] || { parcours: "", titre: cle };
}

// Apprenants qui bloquent : au moins « min » tentatives sur un élément sans l'avoir encore réussi.
// users : documents users (avec uid, nom, mail, progress, scores). Trié du plus grand nombre de tentatives au plus petit.
export function apprenantsEnDifficulte(users, { min = 3, seuil = SEUIL_ELEMENT } = {}) {
  const out = [];
  (users || []).forEach(u => {
    Object.keys(u.progress || {}).filter(k => k.startsWith(PREFIXE_ESSAIS)).forEach(k => {
      const cle = k.slice(PREFIXE_ESSAIS.length), r = resumeEssais(essaisDe(u.progress, cle));
      const best = Math.max(r ? r.meilleur : 0, ((u.scores || {})[cle] || {}).pct || 0);
      if (r && r.n >= min && best < seuil) out.push({ uid: u.uid, nom: u.nom || "", mail: u.mail || "", cle, ...libelleCle(cle), n: r.n, meilleur: best, dernier: r.dernier, date: r.recents[r.recents.length - 1].date });
    });
  });
  return out.sort((a, b) => b.n - a.n || a.meilleur - b.meilleur);
}
