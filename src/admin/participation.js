// ══════════════════ PARTICIPATION AUX PARCOURS (ADMIN › PILOTAGE › STATISTIQUES) ══════════════════
// Quels parcours et quels modules sont les plus suivis, lesquels le sont le moins, et où les apprenants décrochent.
// Sources : users.scores (meilleure note de chaque élément), users.progress (éléments commencés, historique des
// tentatives « ESSAIS-<clé> » enregistré depuis le 1er décembre 2026).
import { PARCOURS, elementsParcours, evaluer, EXAMENS } from "../attest/regles";
import { essaisDe } from "../parcours/essais";

const JOUR = 86400000;
const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);
const moy = L => (L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : null);
const aCommence = (u, cle) => ((u.scores || {})[cle] != null) || ((u.progress || {})[cle] != null);

/**
 * @param {object[]} users documents users (uid, mail, role, scores, progress, fusionneVers)
 * @param {{ exclus?: string[], maintenant?: number }} o exclus : e-mails à ignorer (administrateur, comptes de test)
 */
export function participation(users, { exclus = [], maintenant = Date.now() } = {}) {
  const apprenants = (users || []).filter(u => u && !u.fusionneVers && u.role !== "formateur" && !exclus.includes(u.mail));
  const N = apprenants.length;
  const depuis30 = maintenant - 30 * JOUR;
  const parUser = new Map(apprenants.map(u => [u, 0]));

  const parcours = PARCOURS.map(p => {
    const elements = elementsParcours(p.id, []);
    const cles = elements.map(e => e.cle);
    const participants = apprenants.filter(u => cles.some(c => aCommence(u, c)));
    participants.forEach(u => parUser.set(u, parUser.get(u) + 1));
    const evals = participants.map(u => evaluer(p.id, [], u));
    const actifs30 = participants.filter(u => cles.some(c => essaisDe(u.progress, c).some(e => Date.parse(e.date) >= depuis30))).length;
    // Entonnoir : combien d'apprenants ont fait chaque élément, dans l'ordre du parcours
    const etapes = elements.map((e, i) => ({
      cle: e.cle, titre: e.titre, final: !!e.final,
      faits: evals.filter(ev => ev.elements[i].fait).length,
      reussis: evals.filter(ev => ev.elements[i].reussi).length,
    }));
    // Décrochage : la plus forte baisse entre deux éléments consécutifs
    let decrochage = null;
    etapes.forEach((e, i) => {
      if (!i) return;
      const perte = etapes[i - 1].faits - e.faits;
      if (perte > 0 && (!decrochage || perte > decrochage.perte)) decrochage = { apres: etapes[i - 1].titre, avant: e.titre, perte };
    });
    const n = participants.length;
    return {
      id: p.id, titre: p.court, nElements: elements.length, examen: !!EXAMENS[p.id],
      participants: n, taux: pct(n, N),
      progression: moy(evals.map(ev => pct(ev.nFaits, ev.nTotal))),
      termines: evals.filter(ev => ev.suivi).length,
      reussis: evals.filter(ev => ev.reussite).length,
      achevement: n ? pct(evals.filter(ev => ev.suivi).length, n) : null,
      moyenne: moy(evals.map(ev => ev.moyenne).filter(m => m != null)),
      actifs30, etapes, decrochage,
    };
  });

  // Modules (hors examens finaux) : nombre d'apprenants qui les ont commencés
  const modules = PARCOURS.flatMap(p => elementsParcours(p.id, []).filter(e => !e.final).map(e => ({
    cle: e.cle, titre: e.titre, parcours: p.court,
    apprenants: apprenants.filter(u => aCommence(u, e.cle)).length,
  })));
  const tries = modules.slice().sort((a, b) => b.apprenants - a.apprenants);
  const ouverts = tries.filter(m => m.apprenants > 0);

  const participantsTotal = [...parUser.values()].filter(v => v > 0).length;
  const nbParcours = [...parUser.values()].filter(v => v > 0);
  const totParts = parcours.reduce((a, p) => a + p.participants, 0);
  return {
    apprenants: N,
    participants: participantsTotal,
    taux: pct(participantsTotal, N),
    parcoursParParticipant: nbParcours.length ? Math.round(nbParcours.reduce((a, b) => a + b, 0) / nbParcours.length * 10) / 10 : null,
    achevement: totParts ? pct(parcours.reduce((a, p) => a + p.termines, 0), totParts) : null,
    actifs30: apprenants.filter(u => Object.keys(u.progress || {}).some(k => k.startsWith("ESSAIS-") && essaisDe(u.progress, k.slice(7)).some(e => Date.parse(e.date) >= depuis30))).length,
    parcours: parcours.slice().sort((a, b) => b.participants - a.participants || (b.progression || 0) - (a.progression || 0)),
    plusSuivis: ouverts.slice(0, 5),
    moinsSuivis: ouverts.length > 5 ? ouverts.slice(-5).reverse() : [],
    jamais: tries.filter(m => m.apprenants === 0),
    nModules: modules.length,
  };
}

/** Export CSV (séparateur « ; », lisible par Excel). */
export function csvParticipation(R) {
  const esc = v => { const s = v == null ? "" : String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const L = [["Parcours", "Apprenants qui l'ont commencé", "Taux de participation (%)", "Progression moyenne (%)", "Terminés", "Taux d'achèvement (%)", "Réussis (certificat)", "Moyenne des notes (%)", "Actifs sur 30 jours", "Principal décrochage"]];
  R.parcours.forEach(p => L.push([p.titre, p.participants, p.taux, p.progression, p.termines, p.achevement, p.reussis, p.moyenne, p.actifs30,
    p.decrochage ? `${p.decrochage.perte} apprenant(s) entre « ${p.decrochage.apres} » et « ${p.decrochage.avant} »` : ""]));
  L.push([]);
  L.push(["Élément", "Parcours", "Apprenants qui l'ont terminé", "Apprenants qui l'ont réussi"]);
  R.parcours.forEach(p => p.etapes.forEach(e => L.push([e.titre, p.titre, e.faits, e.reussis])));
  return "﻿" + L.map(l => l.map(esc).join(";")).join("\r\n");
}
