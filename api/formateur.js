// Fonction serveur : espace formateur.
// Un formateur ne peut plus lire ni modifier les fiches des apprenants directement (règles Firestore) :
// cette fonction le fait pour lui et ne renvoie que des données limitées (src/formateur/espace.js).
// GET  /api/formateur                                → { ok, groupe, stats }
//      groupe : apprenants rattachés à ce formateur par l'administrateur (users.groupeFormateur)
//      stats  : chiffres agrégés sur les modules qu'il a créés
// POST /api/formateur { action: "corriger", id, notes } → corrige une copie à questions ouvertes de l'un de ses modules :
//      notes plafonnées au barème du module, score enregistré sur la fiche de l'apprenant, copie par e-mail (Brevo).
// En-tête : Authorization: Bearer <jeton d'identité Firebase>. Réservé aux comptes users.role == "formateur".
const { admin, init } = require("./_admin");
const { resumeGroupe, statsModules, calculerCorrection } = require("../src/formateur/espace");
const { envoyerBrevo } = require("./_brevo");

const echappe = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function emailCorrection(db, u, titre, texte) {
  try {
    if (!u || !u.mail || (u.preferences && u.preferences.notifEmails === false)) return;
    const cfg = await db.collection("configPrivee").doc("brevo").get();
    const cle = cfg.exists && cfg.data().cle;
    if (!cle) return;
    await envoyerBrevo(cle, {
      a: u.mail, nom: u.nom, sujet: `Éco-Campus RDC — ${titre}`, tags: ["correction"],
      texte: `Bonjour ${u.nom || ""},\n\n${titre}\n${texte}\n\nRetrouvez le détail sur https://ecocampus-rdc.com\n\nL'équipe Éco-Campus RDC`,
      html: `<p>Bonjour ${echappe(u.nom || "")},</p><p><b>${echappe(titre)}</b><br>${echappe(texte)}</p><p><a href="https://ecocampus-rdc.com">Ouvrir Éco-Campus RDC</a></p><p>L'équipe Éco-Campus RDC</p>`,
    });
  } catch (e) { console.log("emailCorrection", e.message); }
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "POST") return res.status(405).json({ ok: false });
  try { if (!init()) return res.status(503).json({ ok: false, raison: "Service non configuré sur le serveur." }); }
  catch (e) { return res.status(500).json({ ok: false, raison: "Clé de compte de service invalide." }); }

  let jeton;
  try { jeton = await admin.auth().verifyIdToken(String(req.headers.authorization || "").replace(/^Bearer\s+/i, "")); }
  catch { return res.status(401).json({ ok: false, raison: "Session expirée : reconnectez-vous." }); }

  const db = admin.firestore(), uid = jeton.uid;
  try {
    const moi = await db.collection("users").doc(uid).get();
    if (!moi.exists || moi.data().role !== "formateur") return res.status(403).json({ ok: false, raison: "Réservé aux formateurs." });

    if (req.method === "GET") {
      const [grp, mods, cfg] = await Promise.all([
        db.collection("users").where("groupeFormateur", "==", uid).get(),
        db.collection("modules").where("createdBy", "==", uid).get(),
        db.collection("config").doc("essai").get(),
      ]);
      const mesMods = mods.docs.map(d => ({ id: d.id, ...d.data() }));
      const groupe = resumeGroupe(grp.docs.map(d => ({ uid: d.id, ...d.data() })), mesMods, cfg.exists ? cfg.data() : null, Date.now());
      // Statistiques des modules : lecture des seuls champs utiles, et seulement si le formateur a des modules
      let stats = { modules: [], nApprenants: 0, moyenne: null };
      if (mesMods.length) {
        const tous = await db.collection("users").select("scores", "progress", "fusionneVers").get();
        stats = statsModules(mesMods, tous.docs.map(d => ({ uid: d.id, ...d.data() })));
      }
      return res.status(200).json({ ok: true, groupe, stats });
    }

    const corps = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    if (corps.action !== "corriger") return res.status(400).json({ ok: false, raison: "Action inconnue." });
    const id = String(corps.id || "");
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return res.status(400).json({ ok: false, raison: "Copie invalide." });
    const refCopie = db.collection("openAnswers").doc(id);
    const copieSnap = await refCopie.get();
    const copie = copieSnap.exists ? copieSnap.data() : null;
    const modId = copie && String(copie.modId || "");
    const modSnap = modId && /^[A-Za-z0-9_-]{1,64}$/.test(modId) ? await db.collection("modules").doc(modId).get() : null;
    const r = calculerCorrection({ copie, module: modSnap && modSnap.exists ? modSnap.data() : null, formateurUid: uid, notes: corps.notes });
    if (r.err) return res.status(400).json({ ok: false, raison: r.err });

    const refUser = db.collection("users").doc(copie.apprenantUid);
    const lot = db.batch();
    lot.update(refCopie, { graded: true, notes: r.notes, totalPoints: r.totalPoints, maxPoints: r.maxPoints, pct: r.pct, gradedAt: Date.now(), gradedBy: uid });
    lot.set(refUser, { scores: { [modId]: { s: r.totalPoints, t: r.maxPoints, pct: r.pct } } }, { merge: true });
    await lot.commit();

    const titreMod = (modSnap.data().titre) || copie.modTitre || "module";
    const u = (await refUser.get()).data();
    await emailCorrection(db, u, `Votre copie a été corrigée : ${r.pct} %`, `Module « ${titreMod} » : ${r.totalPoints} / ${r.maxPoints} points.`);
    return res.status(200).json({ ok: true, pct: r.pct, totalPoints: r.totalPoints, maxPoints: r.maxPoints, titre: titreMod });
  } catch (e) {
    console.log("formateur", e.message);
    return res.status(500).json({ ok: false, raison: "Espace formateur indisponible pour le moment." });
  }
};
