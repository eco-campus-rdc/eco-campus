// Fonction serveur : recopie dans users/{uid}.mailVerifie l'état de vérification de l'adresse e-mail,
// lu dans Firebase Authentication (source de vérité) : l'apprenant ne peut pas se déclarer vérifié lui-même.
// Sert au badge « e-mail vérifié / non vérifié » de l'administration (Apprenants › Tous les inscrits).
// POST /api/verifmail (en-tête Authorization: Bearer <jeton d'identité Firebase>) → { ok, verifie }
const { admin, init } = require("./_admin");
const { mailVerifie } = require("../src/acces/verifMail");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try { if (!init()) return res.status(503).json({ ok: false, raison: "Serveur non configuré." }); }
  catch (e) { return res.status(500).json({ ok: false, raison: "Clé de compte de service invalide." }); }

  let jeton;
  try { jeton = await admin.auth().verifyIdToken(String(req.headers.authorization || "").replace(/^Bearer\s+/i, "")); }
  catch { return res.status(401).json({ ok: false, raison: "Session expirée : reconnectez-vous." }); }

  try {
    const verifie = mailVerifie(await admin.auth().getUser(jeton.uid));
    const ref = admin.firestore().collection("users").doc(jeton.uid);
    const snap = await ref.get();
    if (snap.exists && snap.data().mailVerifie !== verifie) await ref.update({ mailVerifie: verifie });
    return res.status(200).json({ ok: true, verifie });
  } catch (e) {
    return res.status(500).json({ ok: false, raison: "Mise à jour impossible, réessayez." });
  }
};
