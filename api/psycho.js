// Fonction serveur : position dans le mode concours des tests psychotechniques.
// GET /api/psycho?test=concours-standard | concours-avance
//   → { ok, test, n, repartition } : repartition[p] = nombre de candidats dont le MEILLEUR score vaut p % (0 à 100).
// Aucune donnée personnelle n'est renvoyée (ni nom, ni e-mail, ni identifiant). Le compte administrateur est exclu.
// Lecture de psychoScores (réservée au serveur et à l'administrateur par les règles Firestore).
const { admin, init } = require("./_admin");

const ADMIN = "admin@accessplus.com";
const TESTS = ["concours-standard", "concours-avance"];

module.exports = async (req, res) => {
  if (req.method !== "GET") return res.status(405).json({ ok: false });
  const test = String((req.query || {}).test || "");
  if (!TESTS.includes(test)) return res.status(400).json({ ok: false, raison: "Test inconnu." });
  try { if (!init()) return res.status(503).json({ ok: false, raison: "Classement non configuré sur le serveur." }); }
  catch { return res.status(500).json({ ok: false, raison: "Clé de compte de service invalide." }); }
  try {
    const s = await admin.firestore().collection("psychoScores").where("niveau", "==", test).get();
    const meilleur = new Map();
    s.forEach(d => {
      const x = d.data();
      if (!x.uid || x.mail === ADMIN) return;
      const p = Math.max(0, Math.min(100, Math.round(Number(x.pct) || 0)));
      if (!meilleur.has(x.uid) || meilleur.get(x.uid) < p) meilleur.set(x.uid, p);
    });
    const repartition = new Array(101).fill(0);
    meilleur.forEach(p => { repartition[p]++; });
    res.setHeader("Cache-Control", "public, max-age=300");
    return res.status(200).json({ ok: true, test, n: meilleur.size, repartition });
  } catch { return res.status(500).json({ ok: false, raison: "Classement indisponible, réessayez." }); }
};
