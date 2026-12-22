// ══════════════════ RELANCES AUTOMATIQUES PAR E-MAIL (CommonJS, partagé avec les tâches serveur) ══════════════════
// Fonctions pures : à partir des comptes (users) et de l'heure, elles disent À QUI écrire et QUOI. L'envoi (Brevo, depuis
// contact@ecocampus-rdc.com) est fait par la tâche quotidienne (functions/taches.js). Séquence, du plus urgent au moins urgent :
//   accès expiré · accès qui expire dans 7 jours · essai gratuit qui finit dans 2 jours ·
//   J+1 après l'inscription sans module commencé · J+3 sans module commencé · 10 jours sans connexion.
// Garde-fous : un e-mail par semaine au plus et par apprenant (relances.dernierMail), chaque message une seule fois
// (relances[cle]), jamais aux formateurs ni à l'administrateur, jamais si l'apprenant a coupé « Copie par e-mail »,
// rien d'antérieur à la mise en route (« depuis » : pas d'envoi en rafale aux anciens comptes), plafond par jour.
const { lireConfigEssai, dateEnMs, etatEssai, JOUR } = require("../essai/reglesEssai");
const { SITE_URL, CONTACT_EMAIL } = require("../site");

const ADMIN = "admin@accessplus.com";
const ESPACEMENT = 7 * JOUR;
const PLAFOND = 60;
// Premier mot du nom, en casse normale (« GRACE » → « Grace »), sans caractères parasites
const prenom = u => { const m = String((u && u.nom) || "").trim().split(/\s+/)[0] || "";
  const w = m.replace(/[^\p{L}'-]/gu, "").slice(0, 30); return w === w.toUpperCase() && w.length > 1 ? w[0] + w.slice(1).toLowerCase() : w; };
const fJ = ms => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Africa/Kinshasa" });
const fD = ms => new Date(ms).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric", timeZone: "Africa/Kinshasa" });
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const aCommence = u => Object.keys(u.scores || {}).length > 0 || Object.values(u.progress || {}).some(v => v === "done" || v === "lu");
const destinataire = u => u && u.uid && u.mail && /@/.test(u.mail) && u.mail !== ADMIN && u.role !== "formateur" && u.role !== "admin"
  && (u.preferences || {}).notifEmails !== false;

// Contenu des messages : { sujet, apercu, titre, surtitre, paragraphes[], bouton, lien }
// sujet : court (< 60 caractères, lisible en entier sur téléphone), prénom en tête, bénéfice concret ou date précise.
// apercu : texte gris affiché sous l'objet dans la boîte de réception (pré-en-tête caché dans le message).
const NOUVEAUTES = "la paie en RDC, le recouvrement des créances OHADA, la fraude et la corruption";
const avecPrenom = (p, avec, sans) => (p ? `${p}, ${avec}` : sans);
const MESSAGES = {
  expire: (p, x) => ({ sujet: avecPrenom(p, "vos scores et certificats sont gardés", "Vos scores et certificats sont gardés"),
    apercu: "Votre accès a expiré, mais rien n'est perdu : réactivez-le et reprenez exactement là où vous étiez.",
    surtitre: "Accès expiré", titre: p ? `Bonjour ${p},` : "Bonjour,",
    paragraphes: ["Votre abonnement est arrivé à échéance. Bonne nouvelle : vos scores, vos certificats et votre progression sont conservés.",
      `Renouvelez votre accès pour reprendre là où vous vous êtes arrêté, et découvrir les nouveaux parcours : ${NOUVEAUTES}.`],
    bouton: "Renouveler mon accès", lien: "?vue=acces" }),
  exp7: (p, x) => ({ sujet: avecPrenom(p, `votre accès se termine le ${fJ(x.exp)}`, `Votre accès Éco-Campus se termine le ${fJ(x.exp)}`),
    apercu: "Encore 7 jours pour finir un module ou passer un examen final. Renouvelez en quelques minutes.",
    surtitre: "Plus que 7 jours", titre: p ? `Bonjour ${p},` : "Bonjour,",
    paragraphes: [`Votre abonnement se termine le ${fD(x.exp)}. Renouvelez-le dès maintenant pour ne rien perdre de votre élan.`,
      "Profitez de ces derniers jours pour terminer un module ou passer un examen final : vos certificats restent à vous."],
    bouton: "Renouveler mon accès", lien: "?vue=acces" }),
  essai2: (p, x) => ({ sujet: `⏳ ${avecPrenom(p, `votre essai complet finit le ${fJ(x.fin)}`, `Votre essai complet finit le ${fJ(x.fin)}`)}`,
    apercu: "Plus que 2 jours pour passer vos examens finaux avec tous les parcours ouverts.",
    surtitre: "Fin de l'essai gratuit", titre: p ? `Bonjour ${p},` : "Bonjour,",
    paragraphes: [`Votre essai gratuit se termine le ${fD(x.fin)}. Profitez de ces 2 jours pour avancer : tous les parcours, examens et cours audio sont encore ouverts.`,
      "Choisissez ensuite votre abonnement pour garder l'accès à tous les parcours et obtenir vos certificats. Vos scores restent enregistrés dans tous les cas."],
    bouton: "Choisir mon abonnement", lien: "?vue=acces" }),
  j1: p => ({ sujet: avecPrenom(p, "votre 1er module en 20 minutes, sur téléphone", "Votre 1er module en 20 minutes, sur téléphone"),
    apercu: "SYSCOHADA, fiscalité 2026, paie, anglais : le premier module de chaque parcours est ouvert. Lancez le diaporama commenté.",
    surtitre: "Bienvenue sur Éco-Campus", titre: p ? `Bonjour ${p},` : "Bonjour,",
    paragraphes: ["Merci pour votre inscription ! Le premier module de chaque parcours est gratuit : SYSCOHADA, fiscalité 2026, paie en RDC, documents commerciaux, anglais…",
      "Choisissez un parcours, lancez le diaporama commenté et laissez-vous guider : 20 minutes suffisent pour votre premier module."],
    bouton: "Commencer mon premier module", lien: "?vue=form" }),
  j3: p => ({ sujet: avecPrenom(p, "15 minutes par jour jusqu'au certificat", "15 minutes par jour jusqu'au certificat"),
    apercu: "Écoutez le cours dans le bus, écran éteint, puis faites le quiz : chaque module réussi compte.",
    surtitre: "Le conseil Éco-Campus", titre: p ? `Bonjour ${p},` : "Bonjour,",
    paragraphes: ["Les apprenants qui réussissent sur Éco-Campus ne passent pas des heures : ils reviennent un peu chaque jour.",
      "Ouvrez un module, écoutez le diaporama commenté (même dans le bus, écran éteint), puis faites l'évaluation. Chaque module réussi vous rapproche de votre certificat.",
      "Le certificat est délivré aux abonnés ; vos examens réussis pendant l'essai restent acquis."],
    bouton: "Reprendre ma formation", lien: "?vue=form" }),
  j10: p => ({ sujet: avecPrenom(p, "reprenez là où vous vous étiez arrêté", "Reprenez là où vous vous étiez arrêté"),
    apercu: `Votre progression est sauvegardée. Nouveaux parcours : ${NOUVEAUTES}.`,
    surtitre: "On vous attend", titre: p ? `Bonjour ${p},` : "Bonjour,",
    paragraphes: ["Cela fait quelques jours que vous ne vous êtes pas connecté. Votre progression est sauvegardée : vous reprenez exactement là où vous en étiez.",
      `Nouveaux parcours à découvrir : ${NOUVEAUTES}. Et toujours les diaporamas commentés et les cours en voix HD.`],
    bouton: "Revenir sur Éco-Campus", lien: "?vue=form" }),
};

// Le message à envoyer à un apprenant aujourd'hui (ou null)
function messageDuJour(u, cfg, maintenant, depuis) {
  const R = u.relances || {}, exp = dateEnMs(u.dateExpiration), cree = dateEnMs(u.createdAt), vu = Number(u.lastLogin) || 0;
  const ok = (cle, moment) => !R[cle] && moment >= depuis - JOUR / 2;
  if (u.abonnement === "demande") return null; // paiement déclaré, en cours de validation
  // Accès expiré (une fois par échéance, seulement les échéances récentes)
  if (exp && exp <= maintenant && (u.abonnement === "expiré" || u.abonnement === "actif") && maintenant - exp < 30 * JOUR && ok(`mail-expire-${exp}`, exp))
    return { cle: `mail-expire-${exp}`, type: "expire", x: { exp } };
  // Accès qui expire dans 7 jours (fenêtre de 6 à 7 jours pour ne pas le manquer)
  if (u.abonnement === "actif" && exp > maintenant) {
    const j = Math.ceil((exp - maintenant) / JOUR);
    if (j <= 7 && j >= 6 && ok(`mail-exp7-${exp}`, exp - 7 * JOUR)) return { cle: `mail-exp7-${exp}`, type: "exp7", x: { exp } };
    return null; // abonné : pas de relance d'activité
  }
  // Essai gratuit qui finit dans 2 jours
  const e = etatEssai({ creeLe: u.createdAt, parrainUid: u.parrainUid, cfg, maintenant });
  if (e.enCours && e.joursRestants <= 2 && e.joursRestants >= 1 && ok(`mail-essai2-${e.fin}`, e.fin - 2 * JOUR)) return { cle: `mail-essai2-${e.fin}`, type: "essai2", x: { fin: e.fin } };
  // Accueil : J+1 et J+3 sans module commencé
  if (cree && !aCommence(u)) {
    const age = maintenant - cree;
    if (age >= JOUR && age < 3 * JOUR && ok("mail-j1", cree + JOUR)) return { cle: "mail-j1", type: "j1" };
    if (age >= 3 * JOUR && age < 10 * JOUR && ok("mail-j3", cree + 3 * JOUR)) return { cle: "mail-j3", type: "j3" };
  }
  // 10 jours sans connexion (une fois par période d'inactivité, jusqu'à 45 jours)
  if (vu && maintenant - vu >= 10 * JOUR && maintenant - vu < 45 * JOUR && ok(`mail-j10-${vu}`, vu + 10 * JOUR)) return { cle: `mail-j10-${vu}`, type: "j10" };
  return null;
}

// Liste des e-mails du jour : [{ uid, mail, nom, cle, type, sujet, html, texte }]
function relancesEmail(users, cfgEssai, maintenant = Date.now(), { depuis = maintenant, plafond = PLAFOND } = {}) {
  const cfg = lireConfigEssai(cfgEssai), out = [];
  const ordre = ["expire", "exp7", "essai2", "j1", "j3", "j10"];
  for (const u of users || []) {
    if (!destinataire(u)) continue;
    const dernier = dateEnMs((u.relances || {}).dernierMail);
    if (dernier && maintenant - dernier < ESPACEMENT) continue;
    const m = messageDuJour(u, cfg, maintenant, depuis);
    if (!m) continue;
    const c = MESSAGES[m.type](prenom(u), m.x || {});
    out.push({ uid: u.uid, mail: u.mail, nom: u.nom || "", cle: m.cle, type: m.type, sujet: c.sujet, html: htmlRelance(c), texte: texteRelance(c) });
  }
  return out.sort((a, b) => ordre.indexOf(a.type) - ordre.indexOf(b.type)).slice(0, plafond);
}

// Mise en page (même charte que les e-mails de la plateforme, src/emails.js), avec un lien pour ne plus recevoir ces e-mails
function htmlRelance(c) {
  const lien = `${SITE_URL}/${c.lien}`;
  const pre = c.apercu ? `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:#F4F6FB;">${esc(c.apercu)}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>\n` : "";
  return `${pre}<div style="margin:0;padding:24px 12px;background:#F4F6FB;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E1E6F0;">
<tr><td style="padding:26px 24px 18px;text-align:center;"><img src="${SITE_URL}/logo.png" alt="Éco-Campus" height="46" style="height:46px;width:auto;border:0;"></td></tr>
<tr><td style="height:5px;background:#0A2A5C;background-image:linear-gradient(90deg,#001433,#1E4FA3,#A3122A);font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:28px 28px 8px;color:#0B1A33;">
<p style="margin:0 0 6px;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#A3122A;">${esc(c.surtitre)}</p>
<p style="margin:0 0 16px;font-size:22px;font-weight:bold;color:#0A2A5C;">${esc(c.titre)}</p>
${c.paragraphes.map(p => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#4A5B78;">${esc(p)}</p>`).join("\n")}
</td></tr>
<tr><td style="padding:6px 28px 28px;text-align:center;"><a href="${lien}" style="display:inline-block;background:#0A2A5C;background-image:linear-gradient(135deg,#001433,#1E4FA3);color:#FFFFFF;text-decoration:none;font-weight:bold;font-size:15px;padding:14px 28px;border-radius:12px;">${esc(c.bouton)} →</a></td></tr>
<tr><td style="padding:18px 24px;background:#F4F6FB;border-top:1px solid #E1E6F0;text-align:center;font-size:12px;line-height:1.6;color:#8492AB;">Éco-Campus RDC · Formations en République démocratique du Congo<br>Une question ? Répondez simplement à cet e-mail (${esc(CONTACT_EMAIL)}).<br>
<a href="${SITE_URL}/?vue=param" style="color:#8492AB;">Ne plus recevoir ces e-mails</a> (Paramètres › Copie par e-mail)</td></tr>
</table></div>`;
}
const texteRelance = c => [c.titre, "", ...c.paragraphes, "", `${c.bouton} : ${SITE_URL}/${c.lien}`, "", `Ne plus recevoir ces e-mails : ${SITE_URL}/?vue=param`].join("\n");

module.exports = { relancesEmail, messageDuJour, htmlRelance, MESSAGES, ESPACEMENT, PLAFOND };
