// Envoi d'un e-mail transactionnel par Brevo, depuis contact@ecocampus-rdc.com (fichier ignoré par le routage Vercel : préfixe « _ »).
// La clé API Brevo est lue dans Firestore (configPrivee/brevo, accessible au seul serveur), jamais dans le code.
const { CONTACT_EMAIL } = require("../src/site");

const URL_BREVO = "https://api.brevo.com/v3";

async function appelBrevo(cle, chemin, options = {}) {
  const r = await fetch(`${URL_BREVO}${chemin}`, { ...options, headers: { "api-key": cle, "Content-Type": "application/json", Accept: "application/json", ...(options.headers || {}) } });
  const texte = await r.text();
  let corps = null; try { corps = texte ? JSON.parse(texte) : null; } catch (e) { corps = texte; }
  return { ok: r.ok, status: r.status, corps };
}

// Vérifie une clé : renvoie le compte Brevo (adresse, offre) ou null
async function compteBrevo(cle) {
  const r = await appelBrevo(cle, "/account");
  return r.ok ? { email: r.corps.email, offre: ((r.corps.plan || [])[0] || {}).type || "" } : null;
}

async function envoyerBrevo(cle, { a, nom, sujet, html, texte, tags = [] }) {
  const r = await appelBrevo(cle, "/smtp/email", { method: "POST", body: JSON.stringify({
    sender: { name: "Éco-Campus RDC", email: CONTACT_EMAIL }, replyTo: { email: CONTACT_EMAIL, name: "Éco-Campus RDC" },
    to: [{ email: a, ...(nom ? { name: String(nom).slice(0, 70) } : {}) }], subject: sujet, htmlContent: html, textContent: texte, tags: ["relance-auto", ...tags],
  }) });
  if (!r.ok) throw new Error(`Brevo ${r.status} : ${JSON.stringify(r.corps).slice(0, 200)}`);
  return r.corps && r.corps.messageId;
}

// Événements des e-mails transactionnels sur une période (dates AAAA-MM-JJ) : envoyé, délivré, ouvert, rejeté…
async function evenementsBrevo(cle, { debut, fin, limite = 2500 }) {
  const q = new URLSearchParams({ startDate: debut, endDate: fin, limit: String(limite), sort: "desc" });
  const r = await appelBrevo(cle, `/smtp/statistics/events?${q}`);
  if (!r.ok) throw new Error(`Brevo ${r.status} : ${JSON.stringify(r.corps).slice(0, 200)}`);
  return (r.corps && r.corps.events) || [];
}

module.exports = { compteBrevo, envoyerBrevo, evenementsBrevo };
