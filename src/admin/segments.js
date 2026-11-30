// Segments de relance des inscrits, pour l'export vers Brevo (campagnes e-mail depuis contact@ecocampus-rdc.com).
// Même règle d'engagement que la liste « Comptes et engagement » de l'administration :
// inactif = jamais connecté ou plus de 14 jours sans connexion ; à surveiller = 8 à 14 jours, ou aucun module terminé.

const JOUR = 86400000;

// Abonnement en cours : statut « actif » et date d'expiration future
function abonneActif(u, maintenant) {
  return u.abonnement === "actif" && !!u.dateExpiration && new Date(u.dateExpiration).getTime() > maintenant;
}

function segmentBrevo(u, maintenant = Date.now()) {
  if (abonneActif(u, maintenant)) return "ABONNE";
  if (u.abonnement === "expiré" || u.abonnement === "actif") return "EXPIRE"; // ancien payeur, abonnement échu
  if (u.abonnement === "demande") return "DEMANDE";
  const nMods = Object.values(u.progress || {}).filter(v => v === "done").length;
  if (!u.lastLogin) return "INACTIF";
  const jours = Math.floor((maintenant - u.lastLogin) / JOUR);
  if (jours > 14) return "INACTIF";
  if (jours > 7 || nMods === 0) return "A_SURVEILLER";
  return "ENGAGE";
}

const prenom = nom => {
  const p = String(nom || "").trim().split(/\s+/)[0] || "";
  return p ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : "";
};

// Lignes de l'export : apprenants seulement (ni formateurs ni administration), données réduites au nécessaire.
// Les apprenants qui ont désactivé les e-mails (Paramètres › « Copie par e-mail ») sont exclus.
function lignesBrevo(users, { maintenant = Date.now(), exclus = [] } = {}) {
  return users
    .filter(u => u.mail && u.role !== "formateur" && !exclus.includes(String(u.mail).toLowerCase()))
    .filter(u => (u.preferences || {}).notifEmails !== false)
    .map(u => ({
      EMAIL: String(u.mail).trim().toLowerCase(),
      PRENOM: prenom(u.nom),
      NOM: String(u.nom || "").trim(),
      SEGMENT: segmentBrevo(u, maintenant),
      MODULES: Object.values(u.progress || {}).filter(v => v === "done").length,
    }));
}

function csvBrevo(lignes) {
  const cols = ["EMAIL", "PRENOM", "NOM", "SEGMENT", "MODULES"];
  const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return "﻿" + [cols.join(";"), ...lignes.map(l => cols.map(c => esc(l[c])).join(";"))].join("\n");
}

module.exports = { segmentBrevo, lignesBrevo, csvBrevo, prenom };
