// Fonction serveur : réglage des relances automatiques par e-mail (réservé à l'administrateur).
// En-tête Authorization: Bearer <jeton d'identité Firebase de admin@accessplus.com>.
// GET  /api/courriels                         → état : { configure, fin, actif, depuis, compte }
// POST /api/courriels { action: "cle", cle }  → vérifie la clé auprès de Brevo puis l'enregistre (configPrivee/brevo)
// POST /api/courriels { action: "actif", actif }
// POST /api/courriels { action: "apercu" }    → qui recevrait quel e-mail aujourd'hui (rien n'est envoyé)
// POST /api/courriels { action: "test", a }   → envoie un exemple de chaque message à l'adresse indiquée
// POST /api/courriels { action: "suivi", jours } → journal des envois jour par jour et statut Brevo de chaque e-mail
// La clé n'est jamais renvoyée au navigateur (seulement ses 4 derniers caractères).
const { admin, init } = require("./_admin");
const { compteBrevo, envoyerBrevo, evenementsBrevo } = require("./_brevo");
const S = require("../src/auto/suiviCourriels");
const C = require("../src/auto/courriels");
const { dateEnMs } = require("../src/essai/reglesEssai");

const ADMIN = "admin@accessplus.com";
const doc = () => admin.firestore().collection("configPrivee").doc("brevo");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try { if (!init()) return res.status(503).json({ ok: false, raison: "Serveur non configuré." }); }
  catch (e) { return res.status(500).json({ ok: false, raison: "Configuration invalide." }); }
  let jeton;
  try { jeton = await admin.auth().verifyIdToken(String(req.headers.authorization || "").replace(/^Bearer\s+/i, "")); }
  catch { return res.status(401).json({ ok: false, raison: "Session expirée : reconnectez-vous." }); }
  if (jeton.email !== ADMIN) return res.status(403).json({ ok: false, raison: "Réservé à l'administrateur." });

  const snap = await doc().get(), cfg = snap.exists ? snap.data() : {};
  const etat = () => ({ ok: true, configure: !!cfg.cle, fin: cfg.fin || "", actif: cfg.actif !== false, depuis: cfg.activeDepuis || null, compte: cfg.compte || "" });
  if (req.method === "GET") return res.status(200).json(etat());
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  try {
    if (b.action === "cle") {
      const cle = String(b.cle || "").trim();
      if (!/^xkeysib-[a-z0-9-]{20,}$/i.test(cle)) return res.status(400).json({ ok: false, raison: "Ce n'est pas une clé API Brevo (elle commence par xkeysib-)." });
      const compte = await compteBrevo(cle);
      if (!compte) return res.status(400).json({ ok: false, raison: "Brevo refuse cette clé : vérifiez-la ou créez-en une nouvelle." });
      const maj = { cle, fin: cle.slice(-4), compte: compte.email, majLe: new Date().toISOString(), actif: true, activeDepuis: cfg.activeDepuis || new Date().toISOString() };
      await doc().set(maj, { merge: true }); Object.assign(cfg, maj);
      return res.status(200).json(etat());
    }
    if (b.action === "actif") { await doc().set({ actif: !!b.actif }, { merge: true }); cfg.actif = !!b.actif; return res.status(200).json(etat()); }
    if (b.action === "apercu" || b.action === "test") {
      const users = (await admin.firestore().collection("users").get()).docs.map(d => ({ uid: d.id, ...d.data() }));
      const essai = await admin.firestore().collection("config").doc("essai").get();
      const depuis = dateEnMs(cfg.activeDepuis) || Date.now();
      const liste = C.relancesEmail(users, essai.exists ? essai.data() : null, Date.now(), { depuis });
      if (b.action === "apercu") return res.status(200).json({ ok: true, liste: liste.map(m => ({ nom: m.nom, mail: m.mail, type: m.type, sujet: m.sujet })) });
      if (!cfg.cle) return res.status(400).json({ ok: false, raison: "Enregistrez d'abord la clé Brevo." });
      const a = String(b.a || "").trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a)) return res.status(400).json({ ok: false, raison: "Adresse e-mail invalide." });
      const types = ["j1", "j10", "exp7"];
      for (const t of types) {
        const c = C.MESSAGES[t]("", { exp: Date.now() + 7 * 864e5, fin: Date.now() + 2 * 864e5 });
        await envoyerBrevo(cfg.cle, { a, sujet: `[Test] ${c.sujet}`, html: C.htmlRelance(c), texte: c.paragraphes.join("\n"), tags: ["test"] });
      }
      return res.status(200).json({ ok: true, envoyes: types.length });
    }
    if (b.action === "suivi") {
      const jours = [7, 14, 30].includes(Number(b.jours)) ? Number(b.jours) : 7, maintenant = Date.now();
      // Seulement la tâche quotidienne (une entrée par jour) : la tâche horaire écrit 24 entrées par jour dans le même journal
      const j = await admin.firestore().collection("journalTaches").where("tache", "==", "quotidienne").get();
      const entrees = j.docs.map(d => { const x = d.data(); return { ...x, ts: x.ts && x.ts.toMillis ? x.ts.toMillis() : dateEnMs(x.ts) }; });
      const journal = S.bilanJournal(entrees, maintenant, jours);
      let brevo = null, brevoErreur = "";
      if (cfg.cle) {
        try { brevo = S.bilanEvenements(await evenementsBrevo(cfg.cle, S.periode(maintenant, jours))); for (const k of ["relances", "autres"]) brevo[k].messages = brevo[k].messages.slice(0, 200); }
        catch (e) { console.error("suivi brevo", e.message); brevoErreur = "Brevo n'a pas donné le détail des envois : réessayez plus tard."; }
      }
      return res.status(200).json({ ok: true, jours, journal, brevo, brevoErreur });
    }
    return res.status(400).json({ ok: false, raison: "Action inconnue." });
  } catch (e) {
    console.error("courriels", e.message);
    return res.status(502).json({ ok: false, raison: "Brevo ne répond pas, réessayez dans un instant." });
  }
};
