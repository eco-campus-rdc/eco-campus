// Fonction serveur : alerte « compte en double » avant l'inscription (sans compte, donc sans jeton).
// POST /api/doublon { nom, mail }            → { ok, comptes: [{ i, indice, depuis }] } (adresses masquées)
// POST /api/doublon { nom, mail, lien: i }   → envoie un lien « nouveau mot de passe » à l'adresse du compte n° i
// Règles de rapprochement : src/acces/doublonInscription.js. Aucune adresse n'est renvoyée en clair.
const { admin, init } = require("./_admin");
const { comptesProbables, masquerMail } = require("../src/acces/doublonInscription");
const { envoyerBrevo } = require("./_brevo");
const { SITE_URL } = require("../src/site");

// Limite simple par adresse IP (par instance) : 20 vérifications et 3 liens par heure
const compteurs = new Map();
function trop(cle, max) {
  const h = Math.floor(Date.now() / 3600000), k = `${cle}:${h}`, n = (compteurs.get(k) || 0) + 1;
  compteurs.set(k, n);
  if (compteurs.size > 5000) compteurs.clear();
  return n > max;
}

const moisAnnee = u => {
  const d = u.createdAt ? String(u.createdAt).split("/") : null; // « jj/mm/aaaa »
  if (!d || d.length !== 3) return "";
  const mois = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"][+d[1] - 1];
  return mois ? `${mois} ${d[2]}` : "";
};

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try { if (!init()) return res.status(503).json({ ok: false }); }
  catch (e) { return res.status(500).json({ ok: false }); }
  const b = req.body || {};
  const nom = String(b.nom || "").slice(0, 120), mail = String(b.mail || "").slice(0, 160);
  if (nom.trim().length < 2 || !mail.includes("@")) return res.status(400).json({ ok: false });
  const ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim();
  const lien = b.lien != null;
  if (trop(`${lien ? "l" : "v"}:${ip}`, lien ? 3 : 20)) return res.status(429).json({ ok: false, raison: "Trop de demandes : réessayez plus tard." });
  try {
    const snap = await admin.firestore().collection("users").select("nom", "mail", "fusionneVers", "role", "lastLogin", "createdAt").get();
    const users = snap.docs.map(d => ({ uid: d.id, ...d.data() }));
    const trouves = comptesProbables({ nom, mail }, users);
    if (!lien) return res.status(200).json({ ok: true, comptes: trouves.map((u, i) => ({ i, indice: masquerMail(u.mail), depuis: moisAnnee(u) })) });
    const u = trouves[Number(b.lien)];
    if (!u) return res.status(404).json({ ok: false, raison: "Compte introuvable." });
    const cfg = await admin.firestore().collection("configPrivee").doc("brevo").get();
    const cle = cfg.exists ? cfg.data().cle : null;
    if (!cle) return res.status(503).json({ ok: false, raison: "Envoi indisponible : utilisez « Mot de passe oublié ? » avec votre ancienne adresse." });
    const url = await admin.auth().generatePasswordResetLink(u.mail, { url: SITE_URL });
    const prenom = String(u.nom || "").split(/\s+/)[0] || "";
    await envoyerBrevo(cle, {
      a: u.mail, nom: u.nom, sujet: "Retrouvez votre compte Éco-Campus RDC", tags: ["doublon-inscription"],
      texte: `Bonjour ${prenom},\n\nQuelqu'un (sans doute vous) a voulu créer un nouveau compte Éco-Campus RDC à votre nom. Votre compte existe déjà, avec votre progression.\n\nChoisissez un nouveau mot de passe avec ce lien :\n${url}\n\nPuis connectez-vous avec cette adresse : ${u.mail}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.\n\nL'équipe Éco-Campus RDC`,
      html: `<p>Bonjour ${prenom.replace(/[<>&]/g, "")},</p><p>Quelqu'un (sans doute vous) a voulu créer un nouveau compte Éco-Campus RDC à votre nom. <b>Votre compte existe déjà</b>, avec votre progression.</p><p><a href="${url}" style="display:inline-block;background:#0A2A5C;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Choisir un nouveau mot de passe</a></p><p>Puis connectez-vous avec cette adresse : <b>${u.mail}</b></p><p style="color:#64748b;font-size:13px">Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p><p>L'équipe Éco-Campus RDC</p>`,
    });
    return res.status(200).json({ ok: true, indice: masquerMail(u.mail) });
  } catch (e) {
    return res.status(500).json({ ok: false, raison: "Vérification impossible pour le moment." });
  }
};
