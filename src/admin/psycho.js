// ══════════════════ TESTS PSYCHOTECHNIQUES : SUIVI DE L'ADMINISTRATEUR ══════════════════
// Résultats enregistrés dans psychoScores (un document par test passé) :
// { uid, nom, mail, niveau, niveauLabel, score, total, pct, erreurs?, dureeUtilisee, ts }
// niveau : « concours-standard | concours-avance » (mode concours, avec parSection), « <niveau> » (test mixte), « schemas-<niveau> », « carte-<niveau> » (puzzle), « ou-<niveau> » (Où se trouve ?)
import { MATIERES } from "../psycho/serie";

export const SEUIL_PSY = 70; // un test est « réussi » à partir de 70 %
const JOUR = 86400000;

export function familleTest(niveau) {
  const n = String(niveau || "");
  if (n.startsWith("concours-")) return "Mode concours";
  if (n.startsWith("carte-")) return "Puzzle de la carte";
  if (n.startsWith("ou-")) return "Où se trouve ?";
  if (n.startsWith("schemas-")) return "Suites et schémas";
  return "Test mixte";
}

// Horodatage en millisecondes (Timestamp Firestore, { seconds } ou nombre)
export const tempsTest = s => {
  const t = s && s.ts;
  if (!t) return null;
  if (typeof t === "number") return t;
  if (typeof t.toMillis === "function") return t.toMillis();
  return t.seconds != null ? t.seconds * 1000 : null;
};

const moy = L => (L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : null);

/**
 * @param {object[]} scores documents psychoScores
 * @param {{ exclus?: string[], maintenant?: number }} o exclus : uid à ignorer (administrateur, comptes de test)
 */
export function resumePsycho(scores, { exclus = [], maintenant = Date.now() } = {}) {
  const L = (scores || []).filter(s => s && s.uid && !exclus.includes(s.uid) && s.pct != null)
    .map(s => ({ ...s, t: tempsTest(s), famille: familleTest(s.niveau), pct: Math.round(Number(s.pct) || 0) }))
    .sort((a, b) => (b.t || 0) - (a.t || 0));

  const parPersonne = new Map();
  L.forEach(s => {
    const p = parPersonne.get(s.uid) || { uid: s.uid, nom: s.nom || "", mail: s.mail || "", tests: [] };
    if (!p.nom && s.nom) p.nom = s.nom;
    if (!p.mail && s.mail) p.mail = s.mail;
    p.tests.push(s);
    parPersonne.set(s.uid, p);
  });
  const personnes = [...parPersonne.values()].map(p => ({
    ...p, n: p.tests.length, meilleur: Math.max(...p.tests.map(x => x.pct)), moyenne: moy(p.tests.map(x => x.pct)), dernier: p.tests[0].t,
  })).sort((a, b) => (b.dernier || 0) - (a.dernier || 0));

  const parCle = new Map();
  L.forEach(s => {
    const cle = `${s.famille}|${s.niveauLabel || s.niveau}`;
    const g = parCle.get(cle) || { famille: s.famille, label: s.niveauLabel || s.niveau || "—", pcts: [], uids: new Set() };
    g.pcts.push(s.pct); g.uids.add(s.uid);
    parCle.set(cle, g);
  });
  const ORDRE = ["Mode concours", "Test mixte", "Suites et schémas", "Puzzle de la carte", "Où se trouve ?"];
  const parTest = [...parCle.values()].map(g => ({
    famille: g.famille, label: g.label, n: g.pcts.length, personnes: g.uids.size, moyenne: moy(g.pcts),
    reussite: Math.round(g.pcts.filter(p => p >= SEUIL_PSY).length / g.pcts.length * 100),
  })).sort((a, b) => ORDRE.indexOf(a.famille) - ORDRE.indexOf(b.famille) || b.n - a.n);

  // Réussite par matière (tests mixtes et schémas enregistrés avec le détail « parMatiere »)
  const parMatiere = MATIERES.map(m => {
    let bonnes = 0, total = 0, tests = 0;
    L.forEach(s => { const v = s.parMatiere && s.parMatiere[m.id]; if (v && v[1]) { bonnes += v[0]; total += v[1]; tests++; } });
    return { id: m.id, label: m.label, bonnes, total, tests, pct: total ? Math.round(bonnes / total * 100) : null };
  }).filter(m => m.total > 0).sort((a, b) => a.pct - b.pct);

  const depuis = j => L.filter(s => s.t != null && s.t >= maintenant - j * JOUR);
  return {
    total: L.length, personnes, parTest, parMatiere, moyenne: moy(L.map(s => s.pct)),
    reussite: L.length ? Math.round(L.filter(s => s.pct >= SEUIL_PSY).length / L.length * 100) : null,
    j7: { tests: depuis(7).length, personnes: new Set(depuis(7).map(s => s.uid)).size },
    j30: { tests: depuis(30).length, personnes: new Set(depuis(30).map(s => s.uid)).size },
  };
}

const dateHeure = t => (t ? new Date(t).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
const duree = s => (s == null ? "" : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")} s`);

/** Export CSV (séparateur « ; », lisible par Excel) de tous les tests, du plus récent au plus ancien. */
export function csvPsycho(resume) {
  const esc = v => { const s = v == null ? "" : String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const lignes = [["Date", "Nom", "E-mail", "Type de test", "Niveau", "Score", "Sur", "Pourcentage", "Réussi (≥ 70 %)", "Erreurs", "Durée utilisée"]];
  resume.personnes.flatMap(p => p.tests).sort((a, b) => (b.t || 0) - (a.t || 0)).forEach(s => lignes.push([
    dateHeure(s.t), s.nom, s.mail, s.famille, s.niveauLabel || s.niveau, s.score, s.total, s.pct, s.pct >= SEUIL_PSY ? "oui" : "non", s.erreurs ?? "", duree(s.dureeUtilisee),
  ]));
  return "﻿" + lignes.map(l => l.map(esc).join(";")).join("\r\n");
}
export { dateHeure, duree };
