// ══════════════════ COMPTES EN DOUBLE (mot de passe oublié → nouvelle inscription) ══════════════════
// Certains apprenants, ayant oublié leur mot de passe, se réinscrivent avec une autre adresse : l'ancien compte devient
// « inactif » (relances inutiles), la progression et parfois l'abonnement restent dessus.
// - groupesDoublons : comptes au nom identique ou très proche, ou aux adresses presque identiques ;
// - planFusion : ce que le compte gardé reçoit de l'ancien (progression, scores, abonnement le plus favorable, coordonnées),
//   et comment l'ancien compte est neutralisé (plus de relances, accès retiré, lien vers le compte gardé).

import { motsNom, proches } from "../acces/doublonInscription";
export { motsNom, proches };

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

// ══════════════════ RÉTABLIR UN COMPTE FUSIONNÉ ══════════════════
// Une fusion a gardé le mauvais compte (par exemple une adresse mal saisie, où les e-mails n'arrivent pas : l'apprenant ne peut
// ni se connecter ni recevoir de lien « mot de passe »). Rétablir refait la fusion dans l'autre sens : le compte fusionné redevient
// le compte actif (progression et scores des deux comptes, abonnement), l'autre est neutralisé et renvoie vers lui à la connexion.

// Fin d'accès proposée (AAAA-MM-JJ) : la plus lointaine des dates encore à venir des deux comptes, sinon vide
export function finParDefaut(ancien, garde, maintenant = Date.now()) {
  const t = Math.max(finAbo(ancien), finAbo(garde));
  if (t <= maintenant) return "";
  const d = new Date(t), z = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

// { retabli: champs du compte rétabli, neutralise: champs du compte qui avait été gardé }
// fin (AAAA-MM-JJ, facultative) : fin de l'accès du compte rétabli, jusqu'à 23 h 59 ce jour-là.
export function planRetablissement(ancien, garde, fin, maintenant = Date.now()) {
  const p = planFusion({ ...ancien, abonnement: "aucun" }, garde, maintenant);
  const retabli = { ...p.garde, fusionneVers: null, fusionneVersMail: null, retabliLe: new Date(maintenant).toISOString(),
    preferences: { ...(ancien.preferences || {}), notifEmails: true } };
  const t = fin ? new Date(`${fin}T23:59:59`).getTime() : 0;
  if (t > maintenant) {
    Object.assign(retabli, { abonnement: "actif", codeValide: true, dateExpiration: new Date(t).toISOString(),
      dureeId: retabli.dureeId || garde.dureeId || ancien.dureeId || null,
      activationCode: retabli.activationCode || garde.activationCode || ancien.activationCode || null });
  }
  return { retabli, neutralise: p.ancien };
}
