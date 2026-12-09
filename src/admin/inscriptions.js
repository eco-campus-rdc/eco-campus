// ══════════════════ NOUVEAUX INSCRITS PAR JOUR ET PAR ORIGINE (ADMIN › PILOTAGE › STATISTIQUES) ══════════════════
// Source : users.createdAt (date d'inscription « jj/mm/aaaa », à l'heure de l'appareil de l'apprenant) et users.origine
// (lien d'arrivée, suivi depuis le 9 décembre 2026 ; absent pour les comptes plus anciens : « Non suivie »).
import { libelleOrigine } from "../inscriptions/origine";

const JOUR = 86400000;
const deux = n => String(n).padStart(2, "0");
const cleJour = d => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;

/** Jour d'inscription « aaaa-mm-jj » à partir de createdAt (« jj/mm/aaaa », date ISO ou horodatage), ou null. */
export function jourInscription(createdAt) {
  if (createdAt == null || createdAt === "") return null;
  const m = String(createdAt).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[3]}-${deux(m[2])}-${deux(m[1])}`;
  const t = typeof createdAt === "number" ? createdAt : Date.parse(createdAt);
  return Number.isFinite(t) ? cleJour(new Date(t)) : null;
}

/**
 * @param {object[]} users
 * @param {{ jours?: number, maintenant?: number, exclus?: string[] }} o
 * @returns {{ jours: {cle,label,n,origines}[], total, totalPrec, max, origines: {id,label,n,part}[], suivis, hier, aujourdhui }}
 */
export function nouveauxInscrits(users, { jours = 30, maintenant = Date.now(), exclus = [] } = {}) {
  const apprenants = (users || []).filter(u => u && !u.fusionneVers && u.role !== "formateur" && !exclus.includes(u.mail));
  const fin = new Date(maintenant);
  const cles = [];
  for (let i = jours - 1; i >= 0; i--) cles.push(cleJour(new Date(fin.getFullYear(), fin.getMonth(), fin.getDate() - i)));
  const prec = [];
  for (let i = 2 * jours - 1; i >= jours; i--) prec.push(cleJour(new Date(fin.getFullYear(), fin.getMonth(), fin.getDate() - i)));
  const parJour = new Map(cles.map(c => [c, { n: 0, origines: {} }]));
  const setPrec = new Set(prec);
  const origines = {};
  let totalPrec = 0;
  apprenants.forEach(u => {
    const j = jourInscription(u.createdAt);
    if (!j) return;
    if (setPrec.has(j)) totalPrec++;
    const b = parJour.get(j);
    if (!b) return;
    const o = u.origine || "";
    b.n++;
    b.origines[o] = (b.origines[o] || 0) + 1;
    origines[o] = (origines[o] || 0) + 1;
  });
  const L = cles.map(c => ({ cle: c, label: `${c.slice(8)}/${c.slice(5, 7)}`, ...parJour.get(c) }));
  const total = L.reduce((a, j) => a + j.n, 0);
  const suivis = total - (origines[""] || 0);
  return {
    jours: L, total, totalPrec,
    max: Math.max(1, ...L.map(j => j.n)),
    aujourdhui: L[L.length - 1].n, hier: L.length > 1 ? L[L.length - 2].n : 0,
    suivis,
    origines: Object.entries(origines)
      .map(([id, n]) => ({ id, label: libelleOrigine(id), n, part: total ? Math.round((n / total) * 100) : 0 }))
      .sort((a, b) => (a.id === "") - (b.id === "") || b.n - a.n),
  };
}
