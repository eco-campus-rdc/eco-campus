// ══════════════════ SUIVI DES E-MAILS AUTOMATIQUES (CommonJS, partagé avec les fonctions serveur) ══════════════════
// Fonctions pures pour le tableau « E-mails automatiques » de l'administrateur :
//   - bilanJournal : nombre d'e-mails partis et d'échecs, jour par jour, d'après le journal de la tâche quotidienne
//     (collection journalTaches, écrite par functions/taches.js) ;
//   - bilanEvenements : ce que Brevo a constaté pour chaque e-mail (délivré, ouvert, cliqué, rejeté…), d'après les
//     événements transactionnels (GET /smtp/statistics/events). Les e-mails de test (étiquette « test ») sont écartés.
//     Tous les e-mails d'Éco-Campus passent par Brevo (relais SMTP de Gmail et d'EmailJS compris) : les relances
//     automatiques se reconnaissent à leur étiquette « relance-auto » ; le reste est compté à part (« autres »).

const JOUR_MS = 864e5;
const FUSEAU = "Africa/Kinshasa";
// Jour civil à Kinshasa (AAAA-MM-JJ) d'un instant en millisecondes
const jourKin = ms => new Date(ms).toLocaleDateString("en-CA", { timeZone: FUSEAU });

// Journal de la tâche quotidienne → une ligne par jour (du plus récent au plus ancien), jours sans passage inclus
function bilanJournal(entrees, maintenant = Date.now(), jours = 7) {
  const parJour = {};
  for (const e of entrees || []) {
    if (!e || e.tache !== "quotidienne" || !e.ts) continue;
    const j = jourKin(e.ts), x = parJour[j] || (parJour[j] = { mails: 0, echecs: 0, passages: 0 });
    x.mails += Number(e.mails) || 0; x.echecs += Number(e.echecsMails) || 0; x.passages += 1;
  }
  const lignes = [];
  for (let i = 0; i < jours; i++) {
    const j = jourKin(maintenant - i * JOUR_MS);
    lignes.push({ jour: j, ...(parJour[j] || { mails: 0, echecs: 0, passages: 0 }) });
  }
  return lignes;
}

// Nature d'un événement Brevo (les noms varient selon l'API : « hardBounces », « hard_bounce », « bounces »…)
function nature(ev) {
  const e = String(ev || "").toLowerCase().replace(/[^a-z]/g, "");
  if (e.startsWith("request") || e === "sent") return "envoye";
  if (e === "delivered") return "delivre";
  if (e === "opened" || e === "uniqueopened" || e === "opens") return "ouvert";
  if (e.startsWith("click")) return "clique";
  if (e.includes("bounce") || e === "invalid" || e === "invalidemail" || e === "error") return "rejete";
  if (e === "blocked") return "bloque";
  if (e === "spam" || e === "complaint") return "spam";
  if (e === "deferred") return "differe";
  if (e === "unsubscribed") return "desinscrit";
  return null; // loadedByProxy et autres : ignorés (ouverture automatique par une messagerie, sans lecture réelle)
}

// Statut final d'un e-mail, du plus favorable au moins favorable une fois délivré
const RANG = { clique: 5, ouvert: 4, delivre: 3 };
function statutFinal(vu) {
  if (vu.rejete) return "rejete";
  if (vu.bloque) return "bloque";
  if (vu.spam) return "spam";
  const ok = Object.keys(RANG).filter(k => vu[k]).sort((a, b) => RANG[b] - RANG[a])[0];
  if (ok) return ok;
  if (vu.differe) return "differe";
  return "envoye";
}

const etiquettes = ev => String(ev.tag || "") + " " + (Array.isArray(ev.tags) ? ev.tags.join(" ") : String(ev.tags || ""));

function bilanEvenements(evenements) {
  const parMessage = new Map();
  for (const ev of evenements || []) {
    if (!ev) continue;
    const tags = etiquettes(ev);
    if (/\btest\b/i.test(tags)) continue;
    const n = nature(ev.event);
    if (!n) continue;
    const cle = ev.messageId || `${ev.email}|${ev.subject}`;
    const m = parMessage.get(cle) || { mail: ev.email || "", sujet: ev.subject || "", envoi: 0, premier: 0, vu: {}, raison: "" };
    m.vu[n] = true;
    if (/relance-auto/i.test(tags)) m.relance = true;
    const t = Date.parse(ev.date);
    if (t) { if (n === "envoye") m.envoi = t; m.premier = Math.min(m.premier || t, t); }
    if (ev.reason && ["rejete", "bloque", "differe", "spam"].includes(n)) m.raison = String(ev.reason).slice(0, 160);
    if (!m.sujet && ev.subject) m.sujet = ev.subject;
    parMessage.set(cle, m);
  }
  const tous = [...parMessage.values()].map(m => ({ mail: m.mail, sujet: m.sujet, date: m.envoi || m.premier || null, statut: statutFinal(m.vu), raison: m.raison, relance: !!m.relance }))
    .sort((a, b) => (b.date || 0) - (a.date || 0));
  const groupe = messages => {
    const n = s => messages.filter(m => s.includes(m.statut)).length;
    return { totaux: { envoyes: messages.length, delivres: n(["delivre", "ouvert", "clique"]), ouverts: n(["ouvert", "clique"]), cliques: n(["clique"]),
      rejetes: n(["rejete", "bloque", "spam"]), enAttente: n(["envoye", "differe"]) }, messages };
  };
  return { relances: groupe(tous.filter(m => m.relance)), autres: groupe(tous.filter(m => !m.relance)) };
}

// Période Brevo (dates AAAA-MM-JJ, la fin ne doit pas dépasser aujourd'hui)
function periode(maintenant = Date.now(), jours = 7) {
  const iso = ms => new Date(ms).toISOString().slice(0, 10);
  return { debut: iso(maintenant - (jours - 1) * JOUR_MS), fin: iso(maintenant) };
}

module.exports = { bilanJournal, bilanEvenements, nature, periode, jourKin };
