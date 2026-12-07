// ══════════════════ ESPACE FORMATEUR : DONNÉES CALCULÉES CÔTÉ SERVEUR (CommonJS) ══════════════════
// Un formateur ne lit plus la collection « users » (règles Firestore) : api/formateur.js lit pour lui et ne renvoie que
// ce qui suit. Utilisé aussi par les tests (espace.test.js).
// - Son groupe (users.groupeFormateur = uid du formateur, rattachement fait par l'administrateur) : nom, e-mail,
//   dernière connexion, type d'accès et progression par parcours. Ni téléphone, ni paiement, ni codes.
// - Ses modules : chiffres agrégés seulement (aucun nom).
// - La correction d'une copie : seulement pour un module à questions ouvertes qu'il a lui-même créé.
const { PARCOURS, evaluer } = require("../attest/regles");
const { etatEssai, dateEnMs } = require("../essai/reglesEssai");

const estAbonne = (u, maintenant) => u.abonnement === "actif" && (dateEnMs(u.dateExpiration) || 0) > maintenant;

// Progression d'un apprenant sur les parcours certifiants commencés
function progressionParcours(u) {
  return PARCOURS.map(p => {
    const e = evaluer(p.id, [], u);
    return { id: p.id, court: p.court, nFaits: e.nFaits, nTotal: e.nTotal, moyenne: e.moyenne, reussite: e.reussite };
  }).filter(p => p.nFaits > 0);
}

// Résultats d'un apprenant sur les modules du formateur
function resultatsModules(u, mods) {
  const scores = u.scores || {}, progress = u.progress || {};
  return mods.map(m => ({ id: m.id, titre: m.titre || "Module", pct: scores[m.id] && scores[m.id].pct != null ? Math.round(scores[m.id].pct) : null, fait: progress[m.id] === "done" }))
    .filter(r => r.fait || r.pct != null);
}

/** Membres du groupe d'un formateur, du plus récemment connecté au moins récent. */
function resumeGroupe(users, mods, cfgEssai, maintenant = Date.now()) {
  return (users || []).filter(u => u && !u.fusionneVers).map(u => {
    const ess = etatEssai({ creeLe: u.createdAt, parrainUid: u.parrainUid, cfg: cfgEssai, maintenant });
    return {
      uid: u.uid, nom: u.nom || "", mail: u.mail || "",
      derniereConnexion: dateEnMs(u.lastLogin) || null,
      acces: estAbonne(u, maintenant) ? "abonne" : ess.enCours ? "essai" : "gratuit",
      parcours: progressionParcours(u),
      modules: resultatsModules(u, mods),
    };
  }).sort((a, b) => (b.derniereConnexion || 0) - (a.derniereConnexion || 0));
}

/** Chiffres agrégés sur les modules du formateur (aucune donnée nominative). */
function statsModules(mods, users) {
  const L = (users || []).filter(u => u && !u.fusionneVers);
  const apprenants = new Set();
  const modules = (mods || []).map(m => {
    const scores = [];
    let completes = 0;
    L.forEach(u => {
      const s = u.scores && u.scores[m.id], fait = u.progress && u.progress[m.id] === "done";
      if (fait) completes++;
      if (s && s.pct != null) scores.push(Math.round(s.pct));
      if (fait || (s && s.pct != null) || (u.progress && u.progress[m.id] != null)) apprenants.add(u.uid);
    });
    const moyenne = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    return { id: m.id, titre: m.titre || "Module", completes, notes: scores.length, moyenne, auDessus80: scores.filter(p => p >= 80).length };
  });
  const notes = modules.filter(m => m.moyenne != null);
  const moyenne = notes.length ? Math.round(notes.reduce((a, m) => a + m.moyenne, 0) / notes.length) : null;
  return { modules, nApprenants: apprenants.size, moyenne };
}

/**
 * Contrôle et calcul d'une correction.
 * La copie (openAnswers) est écrite par l'apprenant : on ne se fie ni à son modId ni à son barème sans vérifier le module.
 * @returns {{ err } | { notes, totalPoints, maxPoints, pct }}
 */
function calculerCorrection({ copie, module, formateurUid, notes }) {
  if (!copie) return { err: "Copie introuvable." };
  if (copie.formateurUid !== formateurUid) return { err: "Cette copie ne vous est pas adressée." };
  if (copie.graded) return { err: "Copie déjà corrigée." };
  if (!module || module.createdBy !== formateurUid || module.evalType !== "open") return { err: "Ce module ne fait pas partie de vos modules à questions ouvertes." };
  let questions = module.openQ;
  if (typeof questions === "string") { try { questions = JSON.parse(questions || "[]"); } catch (e) { questions = []; } }
  questions = Array.isArray(questions) ? questions : [];
  if (!questions.length) return { err: "Ce module n'a pas de questions ouvertes." };
  const propres = {};
  let totalPoints = 0, maxPoints = 0;
  questions.forEach((q, i) => {
    const id = q.id || `OQ${i}`, max = Math.max(0, Number(q.points) || 0);
    const n = Math.min(max, Math.max(0, Math.round(Number((notes || {})[id]) || 0)));
    propres[id] = n; totalPoints += n; maxPoints += max;
  });
  return { notes: propres, totalPoints, maxPoints, pct: maxPoints > 0 ? Math.round(totalPoints / maxPoints * 100) : 0 };
}

module.exports = { resumeGroupe, statsModules, calculerCorrection, progressionParcours };
