// ══════════════════ COMPTEURS DE LA COMMUNAUTÉ (« VOUS N'ÊTES PAS SEUL ») ══════════════════
// Chiffres affichés aux apprenants connectés : combien suivent chaque parcours, combien y ont validé un module
// ces 7 derniers jours, et pour toute la plateforme le nombre de comptes inscrits (même sans cours commencé)
// et de ceux qui ont validé un module. Des chiffres qui ne font que monter
// (pas de compteur « en ligne », qui découragerait tant que la communauté est petite).
//
// Calcul : côté serveur, par la tâche horaire (functions/taches.js), qui lit déjà tous les comptes. Le résultat,
// uniquement des totaux, est écrit dans config/communaute : un seul document lu par apprenant et par visite,
// au lieu de compter des fiches à chaque affichage (les fiches users ne sont lisibles que par leur titulaire).
// Sous un seuil (SEUILS), le chiffre n'est pas publié : « 1 apprenant suit ce parcours » ferait l'effet inverse.
// CommonJS : partagé entre la fonction serveur et l'application (comme src/attest/regles.js).
const R = require("../attest/regles");

const ADMIN = "admin@accessplus.com";
const JOUR = 86400000;
const FENETRE_JOURS = 7;
// Seuils d'affichage : en dessous, le chiffre est masqué
const SEUILS = { inscrits: 5, semaine: 3 };
// Au-delà de cet âge, le document n'est plus affiché (tâche horaire arrêtée : chiffres périmés)
const AGE_MAX = 3 * JOUR;

// Apprenants comptés : ni l'administrateur, ni les formateurs, ni les comptes regroupés avec un autre (doublons)
const estApprenant = u => u && u.mail !== ADMIN && u.role !== "formateur" && u.role !== "admin" && !u.fusionneVers;

const tempsDe = d => { const t = Date.parse(d); return isNaN(t) ? null : t; };

// L'apprenant a-t-il commencé ce parcours (note, élément terminé, leçon lue ou tentative) ?
function aCommence(u, cles) {
  const s = u.scores || {}, p = u.progress || {};
  return cles.some(c => s[c] != null || p[c] != null || p[`LU-${c}`] != null || p[`ESSAIS-${c}`] != null);
}

// A-t-il réussi (au moins SEUIL_ELEMENT %) un élément de ce parcours depuis « depuis » (ms) ?
// Sources datées : l'historique des tentatives (progress["ESSAIS-…"]), puis le meilleur score et la dernière tentative (scores).
function aValideDepuis(u, cles, depuis) {
  const s = u.scores || {}, p = u.progress || {}, ok = x => x && x.pct != null && x.pct >= R.SEUIL_ELEMENT && (tempsDe(x.date) || 0) >= depuis;
  return cles.some(c => {
    const essais = p[`ESSAIS-${c}`];
    if (Array.isArray(essais) && essais.some(ok)) return true;
    const sc = s[c];
    return !!sc && (ok(sc) || ok(sc.derniere));
  });
}

const masquer = (n, seuil) => (n >= seuil ? n : null);

/**
 * @param {object[]} users documents users (mail, role, fusionneVers, scores, progress)
 * @param {number} maintenant ms
 * @returns {{ majLe, fenetreJours, apprenants, validesSemaine, parcours: { [id]: { inscrits, validesSemaine } } }}
 *   Chaque chiffre vaut null sous son seuil (SEUILS) : il n'est alors pas affiché.
 */
function compteursCommunaute(users, maintenant = Date.now()) {
  const A = (users || []).filter(estApprenant), depuis = maintenant - FENETRE_JOURS * JOUR;
  const parcours = {}, validesTous = new Set();
  R.PARCOURS.forEach(pc => {
    const cles = R.elementsParcours(pc.id, []).map(e => e.cle);
    let inscrits = 0, valides = 0;
    A.forEach((u, i) => {
      if (!aCommence(u, cles)) return;
      inscrits++;
      if (aValideDepuis(u, cles, depuis)) { valides++; validesTous.add(i); }
    });
    const c = { inscrits: masquer(inscrits, SEUILS.inscrits), validesSemaine: masquer(valides, SEUILS.semaine) };
    if (c.inscrits != null || c.validesSemaine != null) parcours[pc.id] = c;
  });
  return {
    majLe: new Date(maintenant).toISOString(),
    fenetreJours: FENETRE_JOURS,
    apprenants: masquer(A.length, SEUILS.inscrits),
    validesSemaine: masquer(validesTous.size, SEUILS.semaine),
    parcours,
  };
}

// Document config/communaute encore à jour ? (sinon on n'affiche rien)
const compteursFrais = (c, maintenant = Date.now()) => !!c && tempsDe(c.majLe) != null && maintenant - tempsDe(c.majLe) <= AGE_MAX;

const nb = n => Number(n).toLocaleString("fr-FR");
const pl = (n, s, p) => (n > 1 ? p : s);

// Libellés d'un parcours : [{ ico, texte }] (vide si rien à afficher).
// Tant que le parcours compte trop peu d'apprenants pour être affiché, on montre à la place le nombre de comptes
// inscrits sur toute la plateforme (chiffre réel, plus élevé, qui compte aussi ceux qui n'ont pas encore commencé).
// repli: false (cartes de « Mes formations ») : pas de remplacement, le bandeau de la page l'affiche déjà.
function libellesParcours(c, id, maintenant = Date.now(), { repli = true } = {}) {
  if (!compteursFrais(c, maintenant)) return [];
  const x = (c.parcours || {})[id] || {}, out = [];
  if (x.inscrits != null) out.push({ ico: "users", texte: `${nb(x.inscrits)} ${pl(x.inscrits, "apprenant suit", "apprenants suivent")} ce parcours` });
  else if (repli && c.apprenants != null) out.push({ ico: "users-group", texte: `Vous apprenez avec ${nb(c.apprenants)} apprenants sur Éco-Campus` });
  if (x.validesSemaine != null) out.push({ ico: "flame", texte: `${nb(x.validesSemaine)} ${pl(x.validesSemaine, "a validé", "ont validé")} un module ces ${c.fenetreJours || FENETRE_JOURS} derniers jours` });
  return out;
}

// Libellés de la plateforme entière
function libellesPlateforme(c, maintenant = Date.now()) {
  if (!compteursFrais(c, maintenant)) return [];
  const out = [];
  if (c.apprenants != null) out.push({ ico: "users-group", texte: `Vous apprenez avec ${nb(c.apprenants)} apprenants sur Éco-Campus` });
  if (c.validesSemaine != null) out.push({ ico: "flame", texte: `${nb(c.validesSemaine)} ${pl(c.validesSemaine, "a validé", "ont validé")} un module ces ${c.fenetreJours || FENETRE_JOURS} derniers jours` });
  return out;
}

module.exports = { SEUILS, FENETRE_JOURS, AGE_MAX, compteursCommunaute, compteursFrais, libellesParcours, libellesPlateforme };
