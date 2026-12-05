// ══════════════════ ALERTE « COMPTE EN DOUBLE » À L'INSCRIPTION ══════════════════
// Un apprenant qui a oublié son mot de passe se réinscrit souvent avec une autre adresse : sa progression reste
// sur l'ancien compte. Avant de créer le compte, le serveur (api/doublon.js) cherche un compte au nom identique
// ou très proche, ou à l'adresse presque identique, et l'application propose un lien de mot de passe pour l'ancien
// compte. Les adresses trouvées ne sont jamais renvoyées en clair : seulement un indice masqué (ge•••@gmail.com).
// Fichier partagé par l'application, l'administration (src/admin/comptesDoubles.js) et le serveur.

const sansAccents = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
const motsNom = nom => sansAccents(nom).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(m => m.length >= 3);
const local = mail => sansAccents(String(mail || "").toLowerCase().split("@")[0]).replace(/[^a-z0-9]/g, "");

// Deux comptes probablement à la même personne : mêmes mots du nom (ordre indifférent), au moins deux mots communs,
// ou une adresse dont la partie avant @ commence par l'autre (gedeonilondo / gedeonilond, 6 caractères au moins)
function proches(a, b) {
  const ma = motsNom(a.nom), mb = motsNom(b.nom);
  if (ma.length && ma.slice().sort().join(" ") === mb.slice().sort().join(" ")) return true;
  if (ma.filter(m => mb.includes(m)).length >= 2) return true;
  const la = local(a.mail), lb = local(b.mail);
  return la.length >= 6 && lb.length >= 6 && la !== lb && (la.startsWith(lb) || lb.startsWith(la));
}

// ge•••@gmail.com : deux premiers caractères et domaine
function masquerMail(mail) {
  const [l, d] = String(mail || "").split("@");
  if (!d) return "•••";
  return `${l.slice(0, Math.min(2, l.length))}•••@${d}`;
}

// Comptes existants probablement à la même personne que le candidat { nom, mail } (au plus 3, les plus récents d'abord)
function comptesProbables(candidat, users) {
  const m = String(candidat.mail || "").trim().toLowerCase();
  return users
    .filter(u => u && u.mail && String(u.mail).toLowerCase() !== m && !u.fusionneVers && u.role !== "formateur" && u.role !== "admin")
    .filter(u => proches({ nom: candidat.nom, mail: m }, u))
    .sort((a, b) => (b.lastLogin || 0) - (a.lastLogin || 0))
    .slice(0, 3);
}

module.exports = { motsNom, proches, masquerMail, comptesProbables };
