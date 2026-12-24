// ══════════════ DÉFI DE LA SEMAINE : STATISTIQUES (Admin) ══════════════
// Participation d'une semaine, croisée avec les inscrits (statut, origine) ; liste exportable.
import * as D from "./regles";

const ADMIN = "admin@accessplus.com";
export const dateMs = v => { if (!v) return null; if (typeof v === "number") return v; const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(v)); if (m) return Date.UTC(+m[3], +m[2] - 1, +m[1]); const t = Date.parse(v); return isNaN(t) ? null : t; };
export const estApprenant = u => u && u.role !== "formateur" && u.mail !== ADMIN;
// Statut au moment de la consultation : abonné actif, en essai (essaiDe), sinon non abonné
export function statutDe(u, essaiDe, maintenant = Date.now()) {
  if (!u) return "Compte supprimé";
  if (u.abonnement === "actif" && u.dateExpiration && new Date(u.dateExpiration).getTime() > maintenant) return "Abonné";
  return essaiDe && essaiDe(u) ? "En essai" : "Non abonné";
}
export const STATUTS = ["Abonné", "En essai", "Non abonné"];

export function statsDefi({ semaine, participants = [], joueurs = {}, users = [], doc = {}, essaiDe, maintenant = Date.now() }) {
  const parUid = Object.fromEntries(users.map(u => [u.uid, u]));
  const apprenants = users.filter(estApprenant);
  const debut = D.debutSemaine(semaine).getTime(), fin = D.finSemaine(semaine).getTime();
  const termines = participants.filter(p => p.termine).sort((a, b) => (b.cle || 0) - (a.cle || 0));
  const lignes = termines.map((p, i) => {
    const u = parUid[p.uid];
    return {
      uid: p.uid, rang: i + 1, nom: u ? u.nom || "—" : "(compte supprimé)", mail: u ? u.mail || "" : "", score: p.score, duree: p.duree, horsDelai: !!p.horsDelai,
      serie: (joueurs[p.uid] || {}).serie || 1, statut: statutDe(u, essaiDe, maintenant), origine: (u && u.origine) || "", inactif: p.inactif == null ? null : p.inactif, masque: !!p.masque,
      nouveau: !!(u && u.origine === "defi" && dateMs(u.createdAt) >= debut - 86400000 && dateMs(u.createdAt) < fin),
    };
  });
  const parStatut = Object.fromEntries(STATUTS.map(s => [s, { participants: lignes.filter(l => l.statut === s).length, total: apprenants.filter(u => statutDe(u, essaiDe, maintenant) === s).length }]));
  // Inscrits arrivés par un lien du défi pendant la semaine (la veille comprise : dates d'inscription au jour près)
  const inscrits = apprenants.filter(u => u.origine === "defi" && dateMs(u.createdAt) >= debut - 86400000 && dateMs(u.createdAt) < fin);
  const joues = new Set(participants.map(p => p.uid));
  const e = doc.entonnoir || {};
  return {
    commences: participants.length, termines: termines.length, abandons: participants.length - termines.length,
    apprenants: apprenants.length, taux: apprenants.length ? termines.length / apprenants.length : 0,
    parStatut, revenus: lignes.filter(l => l.inactif != null && l.inactif >= D.INACTIF).length,
    entonnoir: [
      ["Visites de la page publique", e.visite || 0], ["Questions d'essai faites", e.essai || 0], ["Clics « Créer mon compte »", e.clic_inscription || 0],
      ["Inscrits via le défi", inscrits.length], ["Ont commencé leur premier défi", inscrits.filter(u => joues.has(u.uid)).length],
    ],
    ouvertures: { uniques: (doc.ouvertures || {}).uniques || 0, sources: D.SOURCES.map(s => [s, (doc.ouvertures || {})[s] || 0]) },
    lignes,
  };
}

export const LIB_SOURCES = { accueil: "Carte de l'accueil", menu: "Menu", notification: "Notification", banniere: "Bannière", lien: "Lien partagé" };

export function csvParticipants(lignes, semaine) {
  const tete = ["Rang", "Nom", "E-mail", "Score /10", "Temps (s)", "Série", "Statut", "Origine", "Jours sans activité avant", "Hors classement", "Semaine"];
  const rangs = lignes.map(l => [l.rang, l.nom, l.mail, l.score, l.duree, l.serie, l.statut, l.origine, l.inactif == null ? "" : l.inactif, l.masque ? "oui" : "", semaine]);
  return "\uFEFF" + [tete, ...rangs].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
}
