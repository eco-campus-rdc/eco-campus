// Fonction serveur : Défi de la semaine (QCM gratuit, 10 questions en 5 minutes, une tentative par semaine).
// Les questions, le chrono et la note sont tenus ici : le navigateur ne reçoit jamais les bonnes réponses avant
// d'avoir rendu sa copie, et ne peut écrire ni son score ni sa série (règles Firestore : écriture serveur seulement).
// GET  /api/defi                                  → défi de la semaine (thème, fin, participants, classements, 2 questions d'essai)
// POST /api/defi { action }  (Authorization: Bearer <jeton d'identité Firebase>)
//      etat | commencer | terminer { reponses } | partage | masquer { masque } | ouverture { source } | apercu { semaine } (administrateur)
// POST /api/defi { action: "evenement", type }    (sans compte) → entonnoir de la page publique : visite, essai, clic_inscription
// Firestore : defis/{semaine} (public : thème figé, compteurs, top 10), defis/{semaine}/participants/{uid},
// defisMois/{mois} (public : top 10 du mois) et /joueurs/{uid}, defiJoueurs/{uid} (série, badges), defisConfig/{semaine} (admin).
const { admin, init, configure } = require("./_admin");
const D = require("../src/defi/regles");
const BANQUE = require("./_defi-banque.json");

const ADMIN = "admin@accessplus.com";
const theme = id => BANQUE.themes[id] || BANQUE.themes[D.themeParDefaut(D.semaineDe())];
const moisPrecedent = m => { const [a, n] = m.split("-").map(Number); return n === 1 ? `${a - 1}-12` : `${a}-${String(n - 1).padStart(2, "0")}`; };

// Thème et questions de la semaine : figés au premier participant, sinon calculés depuis la configuration de l'admin
async function defiDe(db, semaine) {
  const [d, c] = await Promise.all([db.collection("defis").doc(semaine).get(), db.collection("defisConfig").doc(semaine).get()]);
  const doc = d.exists ? d.data() : {}, cfg = c.exists ? c.data() : {};
  if (doc.ids && doc.theme) {
    const t = theme(doc.theme);
    const qs = doc.ids.map(id => t.questions.find(q => q.id === id)).filter(Boolean).map(q => D.preparer(q, semaine));
    return { doc, cfg, t, questions: qs, fige: true };
  }
  const t = theme(cfg.theme || D.themeParDefaut(semaine));
  return { doc, cfg, t, questions: D.tirer(t, semaine, cfg.exclus || []), fige: false };
}

function publicDe(semaine, x, mois) {
  return {
    semaine, debut: D.debutSemaine(semaine).toISOString(), fin: D.finSemaine(semaine).toISOString(),
    theme: { id: x.t.id, titre: x.t.titre, vue: x.t.vue },
    participants: x.doc.participants || 0, top: x.doc.top || [],
    mois: { mois: D.moisDe(semaine), top: (mois && mois.top) || [], participants: (mois && mois.participants) || 0 },
    duree: D.DUREE, nb: D.NB_QUESTIONS,
  };
}

// Top 10 recalculé (participants qui n'ont pas demandé à être masqués)
async function majTop(db, ref, champCle) {
  const s = await ref.collection(champCle === "cle" ? "participants" : "joueurs").orderBy("cle", "desc").limit(40).get();
  const top = s.docs.map(d => d.data()).filter(p => !p.masque).slice(0, D.TOP)
    .map(p => champCle === "cle" ? { n: p.nom, s: p.score, d: p.duree } : { n: p.nom, p: p.points, x: p.defis });
  await ref.set({ top }, { merge: true });
  return top;
}

// Champion du mois écoulé : badge attribué une seule fois, au premier passage du mois suivant
async function cloturerMois(db, mois) {
  const ref = db.collection("defisMois").doc(mois);
  try {
    await db.runTransaction(async tx => {
      const m = await tx.get(ref);
      if (!m.exists || m.data().cloture) return;
      const s = await tx.get(ref.collection("joueurs").orderBy("cle", "desc").limit(20));
      const ch = s.docs.find(d => !d.data().masque);
      tx.set(ref, { cloture: true, champion: ch ? ch.data().nom : null }, { merge: true });
      if (ch) tx.set(db.collection("defiJoueurs").doc(ch.id), { champion: admin.firestore.FieldValue.arrayUnion(mois) }, { merge: true });
    });
  } catch { /* nouvel essai au prochain passage */ }
}

function correction(x, part) {
  return x.questions.map((q, i) => ({ id: q.id, q: q.q, r: q.r, b: q.b, e: q.e, m: q.m, mt: q.mt, cle: q.cle, choix: Array.isArray(part.reponses) ? part.reponses[i] : null }));
}

async function etatJoueur(db, uid, semaine, x) {
  const [p, j] = await Promise.all([db.collection("defis").doc(semaine).collection("participants").doc(uid).get(), db.collection("defiJoueurs").doc(uid).get()]);
  const part = p.exists ? p.data() : null, jr = j.exists ? j.data() : {};
  const moi = { joueur: {
    serie: D.serieEnCours(jr, semaine), meilleure: jr.meilleure || 0, participations: jr.participations || 0,
    badges: [...new Set([...(jr.badges || []), ...((jr.champion || []).length ? ["champion"] : [])])], champion: jr.champion || [], masque: !!jr.masque,
  } };
  if (part && part.termine) {
    const rang = (await db.collection("defis").doc(semaine).collection("participants").where("cle", ">", part.cle).count().get()).data().count + 1;
    moi.resultat = { score: part.score, duree: part.duree, horsDelai: !!part.horsDelai, rang, partage: !!part.partage, correction: correction(x, part) };
  } else if (part) {
    const restant = Math.max(0, D.DUREE * 1000 - (Date.now() - part.debut));
    moi.enCours = { debut: part.debut, restant, questions: x.questions.map(D.sansReponse) };
  }
  return moi;
}

module.exports = async (req, res) => {
  if (req.method !== "GET" && req.method !== "POST") return res.status(405).json({ ok: false });
  try { if (!init()) return res.status(503).json({ ok: false, raison: "Défi non configuré sur le serveur." }); }
  catch { return res.status(500).json({ ok: false, raison: "Clé de compte de service invalide." }); }
  const db = admin.firestore();
  const semaine = D.semaineDe();

  if (req.method === "GET") {
    try {
      const x = await defiDe(db, semaine);
      const m = await db.collection("defisMois").doc(D.moisDe(semaine)).get();
      res.setHeader("Cache-Control", "public, max-age=60");
      const ex = D.exemples(x.t, semaine, x.questions.map(q => q.id)).map(q => ({ q: q.q, r: q.r, b: q.b, e: q.e }));
      return res.status(200).json({ ok: true, ...publicDe(semaine, x, m.exists ? m.data() : null), exemples: ex });
    } catch { return res.status(500).json({ ok: false, raison: "Défi indisponible, réessayez." }); }
  }

  // Page publique : compteurs de l'entonnoir (un par navigateur et par semaine, filtré côté navigateur)
  if ((req.body || {}).action === "evenement") {
    const type = String(req.body.type || "");
    if (!D.EVENEMENTS.includes(type)) return res.status(400).json({ ok: false });
    try { await db.collection("defis").doc(semaine).set({ entonnoir: { [type]: admin.firestore.FieldValue.increment(1) } }, { merge: true }); }
    catch { return res.status(500).json({ ok: false }); }
    return res.status(200).json({ ok: true });
  }

  let jeton;
  try { jeton = await admin.auth().verifyIdToken(String(req.headers.authorization || "").replace(/^Bearer\s+/i, "")); }
  catch { return res.status(401).json({ ok: false, raison: "Session expirée : reconnectez-vous." }); }
  const uid = jeton.uid, estAdmin = jeton.email === ADMIN;
  const corps = req.body || {}, action = String(corps.action || "etat");

  try {
    // Aperçu de l'administrateur : questions d'une semaine (actuelle ou à venir), avec les réponses
    if (action === "apercu") {
      if (!estAdmin) return res.status(403).json({ ok: false });
      const s = D.semaineValide(corps.semaine) ? corps.semaine : semaine;
      const x = await defiDe(db, s);
      return res.status(200).json({ ok: true, semaine: s, fige: x.fige, theme: { id: x.t.id, titre: x.t.titre }, themeDefaut: D.themeParDefaut(s), exclus: x.cfg.exclus || [],
        questions: x.questions.map(q => ({ id: q.id, q: q.q, r: q.r, b: q.b, mt: q.mt })),
        themes: Object.values(BANQUE.themes).map(t => ({ id: t.id, titre: t.titre, n: t.questions.length })),
        stats: { participants: x.doc.participants || 0, commences: x.doc.commences || 0, sommeScores: x.doc.sommeScores || 0, parfaits: x.doc.parfaits || 0, partages: x.doc.partages || 0, top: x.doc.top || [], entonnoir: x.doc.entonnoir || {}, ouvertures: x.doc.ouvertures || {} } });
    }

    const refDefi = db.collection("defis").doc(semaine), refPart = refDefi.collection("participants").doc(uid);
    const refJoueur = db.collection("defiJoueurs").doc(uid);
    const mois = D.moisDe(semaine), refMois = db.collection("defisMois").doc(mois);
    let x = await defiDe(db, semaine);

    if (action === "commencer") {
      const u = estAdmin ? { nom: "Administration" } : (await db.collection("users").doc(uid).get()).data();
      if (!u) return res.status(404).json({ ok: false, raison: "Profil introuvable." });
      const jr = (await refJoueur.get()).data() || {};
      // Inactivité avant ce défi (temps de formation) : mesure des apprenants « revenus grâce au défi »
      let inactif = null;
      try { inactif = D.joursInactif((await db.collection("temps").doc(uid).get()).data()); } catch { inactif = null; }
      await db.runTransaction(async tx => {
        const [d, p] = await Promise.all([tx.get(refDefi), tx.get(refPart)]);
        if (p.exists) return;
        const fige = d.exists && d.data().ids ? {} : { theme: x.t.id, ids: x.questions.map(q => q.id), figeLe: admin.firestore.FieldValue.serverTimestamp() };
        tx.set(refDefi, { ...fige, commences: admin.firestore.FieldValue.increment(1) }, { merge: true });
        tx.set(refPart, { debut: Date.now(), nom: D.nomPublic(u.nom), termine: false, masque: estAdmin || !!jr.masque, inactif });
      });
      x = await defiDe(db, semaine);
    }

    if (action === "terminer") {
      const rep = Array.isArray(corps.reponses) ? corps.reponses.slice(0, D.NB_QUESTIONS).map(v => (Number.isInteger(v) ? v : -1)) : [];
      let fini = null;
      await db.runTransaction(async tx => {
        const [p, j] = await Promise.all([tx.get(refPart), tx.get(refJoueur)]);
        if (!p.exists || p.data().termine) return;
        const part = p.data(), jr = j.exists ? j.data() : {};
        const { duree, horsDelai } = D.chrono(part.debut, Date.now());
        const score = horsDelai ? 0 : D.noter(x.questions, rep);
        const serie = D.nouvelleSerie(jr, semaine), participations = (jr.participations || 0) + 1;
        const badges = [...new Set([...(jr.badges || []), ...D.badgesGagnes({ serie, score, participations })])];
        tx.set(refPart, { termine: true, fin: Date.now(), reponses: rep, score, duree, horsDelai, cle: D.cleSemaine(score, duree) }, { merge: true });
        tx.set(refJoueur, { derniere: semaine, serie, meilleure: Math.max(serie, jr.meilleure || 0), participations, badges, maj: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
        fini = { score, duree, nom: part.nom, masque: !!part.masque };
      });
      if (fini) {
        const inc = admin.firestore.FieldValue.increment;
        await refDefi.set({ participants: inc(1), sommeScores: inc(fini.score), parfaits: inc(fini.score === D.NB_QUESTIONS ? 1 : 0) }, { merge: true });
        const refJM = refMois.collection("joueurs").doc(uid);
        await db.runTransaction(async tx => {
          const jm = await tx.get(refJM), v = jm.exists ? jm.data() : { points: 0, dureeTotale: 0, defis: 0 };
          const points = v.points + fini.score, dureeTotale = v.dureeTotale + fini.duree;
          tx.set(refJM, { nom: fini.nom, masque: fini.masque, points, dureeTotale, defis: v.defis + 1, cle: D.cleMois(points, dureeTotale) });
          if (!jm.exists) tx.set(refMois, { participants: inc(1) }, { merge: true });
        });
        const top = await majTop(db, refDefi, "cle");
        await majTop(db, refMois, "points");
        // Top 10 de la semaine : badge (le classement peut encore bouger d'ici dimanche, le badge reste acquis)
        if (!fini.masque && top.length && (await refDefi.collection("participants").where("cle", ">", D.cleSemaine(fini.score, fini.duree)).count().get()).data().count < D.TOP)
          await refJoueur.set({ badges: admin.firestore.FieldValue.arrayUnion("top10") }, { merge: true });
        await cloturerMois(db, moisPrecedent(mois));
      }
    }

    // Ouverture de la page du défi : provenance comptée une fois par apprenant et par semaine
    if (action === "ouverture" && D.SOURCES.includes(corps.source) && !estAdmin) {
      const refVu = refDefi.collection("vus").doc(uid);
      await db.runTransaction(async tx => {
        const v = await tx.get(refVu), deja = v.exists ? v.data().sources || {} : {};
        if (deja[corps.source]) return;
        const inc = admin.firestore.FieldValue.increment(1);
        tx.set(refVu, { sources: { ...deja, [corps.source]: true } }, { merge: true });
        tx.set(refDefi, { ouvertures: { [corps.source]: inc, ...(v.exists ? {} : { uniques: inc }) } }, { merge: true });
      });
      return res.status(200).json({ ok: true });
    }

    if (action === "partage") {
      await db.runTransaction(async tx => {
        const p = await tx.get(refPart);
        if (!p.exists || !p.data().termine || p.data().partage) return;
        tx.set(refPart, { partage: true }, { merge: true });
        tx.set(refDefi, { partages: admin.firestore.FieldValue.increment(1) }, { merge: true });
      });
    }

    if (action === "masquer") {
      const masque = !!corps.masque || estAdmin;
      await refJoueur.set({ masque }, { merge: true });
      const [p, jm] = await Promise.all([refPart.get(), refMois.collection("joueurs").doc(uid).get()]);
      if (p.exists) await refPart.set({ masque }, { merge: true });
      if (jm.exists) await jm.ref.set({ masque }, { merge: true });
      await majTop(db, refDefi, "cle");
      await majTop(db, refMois, "points");
    }

    const [d, m] = await Promise.all([refDefi.get(), refMois.get()]);
    x = { ...x, doc: d.exists ? d.data() : {} };
    return res.status(200).json({ ok: true, ...publicDe(semaine, x, m.exists ? m.data() : null), ...(await etatJoueur(db, uid, semaine, x)) });
  } catch (e) {
    return res.status(500).json({ ok: false, raison: "Défi indisponible pour le moment, réessayez." });
  }
};
