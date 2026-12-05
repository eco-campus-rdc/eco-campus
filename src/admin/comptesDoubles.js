// ══════════════════ COMPTES EN DOUBLE (mot de passe oublié → nouvelle inscription) ══════════════════
// Certains apprenants, ayant oublié leur mot de passe, se réinscrivent avec une autre adresse : l'ancien compte devient
// « inactif » (relances inutiles), la progression et parfois l'abonnement restent dessus.
// - groupesDoublons : comptes au nom identique ou très proche, ou aux adresses presque identiques ;
// - planFusion : ce que le compte gardé reçoit de l'ancien (progression, scores, abonnement le plus favorable, coordonnées),
//   et comment l'ancien compte est neutralisé (plus de relances, accès retiré, lien vers le compte gardé).

const sansAccents = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
export const motsNom = nom => sansAccents(nom).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(m => m.length >= 3);
const local = mail => sansAccents(String(mail || "").toLowerCase().split("@")[0]).replace(/[^a-z0-9]/g, "");

// Deux comptes probablement à la même personne
export function proches(a, b) {
  const ma = motsNom(a.nom), mb = motsNom(b.nom);
  if (ma.length && ma.slice().sort().join(" ") === mb.slice().sort().join(" ")) return true;
  if (ma.filter(m => mb.includes(m)).length >= 2) return true;
  // gedeonilondo / gedeonilond : l'une des adresses commence par l'autre (au moins 6 caractères)
  const la = local(a.mail), lb = local(b.mail);
  return la.length >= 6 && lb.length >= 6 && la !== lb && (la.startsWith(lb) || lb.startsWith(la));
}

// Dernière connexion connue : champ lastLogin, ou journal des connexions [{ uid, ts }] (ts : Date, nombre ou Timestamp)
const enMs = v => (v == null ? 0 : typeof v === "number" ? v : v.toMillis ? v.toMillis() : v.seconds ? v.seconds * 1000 : new Date(v).getTime() || 0);
export function derniereConnexion(u, connexions = []) {
  return Math.max(enMs(u.lastLogin), ...connexions.filter(c => c.uid === u.uid).map(c => enMs(c.ts)), 0);
}

// Groupes de comptes en double ; dans chaque groupe, le compte connecté le plus récemment vient en premier (compte à garder)
export function groupesDoublons(users, connexions = []) {
  const L = users.filter(u => u.uid && u.mail && u.role !== "formateur" && u.role !== "admin" && !u.fusionneVers);
  const parent = L.map((_, i) => i);
  const racine = i => (parent[i] === i ? i : (parent[i] = racine(parent[i])));
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (proches(L[i], L[j])) parent[racine(j)] = racine(i);
  const g = {};
  L.forEach((u, i) => { (g[racine(i)] = g[racine(i)] || []).push({ ...u, derniere: derniereConnexion(u, connexions) }); });
  return Object.values(g).filter(x => x.length > 1).map(x => x.sort((a, b) => b.derniere - a.derniere));
}

const abonneActif = (u, maintenant) => u.abonnement === "actif" && u.dateExpiration && new Date(u.dateExpiration).getTime() > maintenant;
const finAbo = u => (u.dateExpiration ? new Date(u.dateExpiration).getTime() || 0 : 0);

// Fusion de « ancien » dans « garde » : { garde: champs à écrire sur le compte gardé, ancien: champs de l'ancien compte }
export function planFusion(garde, ancien, maintenant = Date.now()) {
  // Progression : un module terminé sur l'un des comptes reste terminé
  const progress = { ...(ancien.progress || {}) };
  Object.entries(garde.progress || {}).forEach(([k, v]) => { if (v === "done" || progress[k] !== "done") progress[k] = v; });
  // Scores : meilleur score conservé, nombre de tentatives additionné
  const scores = { ...(ancien.scores || {}) };
  Object.entries(garde.scores || {}).forEach(([k, s]) => {
    const a = scores[k];
    if (!a || a.pct == null) { scores[k] = s; return; }
    if (!s || s.pct == null) return;
    const m = s.pct >= a.pct ? s : a, recent = (s.date || "") >= (a.date || "") ? s : a;
    scores[k] = { ...m, n: (a.n || 1) + (s.n || 1), derniere: recent.derniere || { s: recent.s, t: recent.t, pct: recent.pct, date: recent.date } };
  });
  const out = { progress, scores, fusionDe: [...(garde.fusionDe || []), ancien.mail], fusionneLe: new Date(maintenant).toISOString() };
  // Abonnement : celui de l'ancien compte est repris s'il est en cours et va plus loin que celui du compte gardé
  if (abonneActif(ancien, maintenant) && (!abonneActif(garde, maintenant) || finAbo(ancien) > finAbo(garde))) {
    Object.assign(out, { abonnement: "actif", codeValide: true, activationCode: ancien.activationCode || null, dureeId: ancien.dureeId || null, dateExpiration: ancien.dateExpiration });
  } else if (!garde.abonnement || garde.abonnement === "aucun") {
    if (ancien.abonnement === "expiré" || ancien.abonnement === "actif") out.abonnement = "expiré"; // ancien payeur : relances « expiré »
  }
  // Coordonnées manquantes sur le compte gardé
  ["tel", "ville", "province", "parrainUid"].forEach(k => { if (!garde[k] && ancien[k]) out[k] = ancien[k]; });
  return {
    garde: out,
    ancien: { fusionneVers: garde.uid, fusionneVersMail: garde.mail, fusionneLe: out.fusionneLe, abonnement: "aucun", codeValide: false,
      preferences: { ...(ancien.preferences || {}), notifEmails: false } },
  };
}
