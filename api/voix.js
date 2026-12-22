// Fonction serveur : voix HD des cours (Google Cloud Text-to-Speech).
// GET /api/voix?k=<clé>  →  audio/mpeg
// - La clé doit figurer dans la liste blanche api/_voix-manifeste.json (textes des cours, src/voix/manifeste.js) :
//   le serveur ne fabrique jamais de voix pour un texte arbitraire (pas d'abus du quota).
// - Premier appel : une seule synthèse Gemini 2.5 Pro TTS (voix Orus) pour tout le texte, guidée par une consigne de ton
//   (le français et l'anglais d'une même phrase sont lus d'une traite), temps morts retirés (api/_audio.js), MP3
//   rangé dans Firebase Storage (voix/<clé>.mp3). Appels suivants : lecture depuis Storage, puis cache du CDN (1 an).
// - Si Gemini échoue (quota, panne) : voix Chirp 3 HD passage par passage, servie sans être gardée en cache
//   (en-tête X-Voix: secours), pour que la voix Gemini soit retentée au prochain appel.
// - Gemini désactivé (manifeste sans « modele », depuis le 22 décembre 2026, pour le coût) : les voix déjà rangées sont
//   servies telles quelles ; tout texte nouveau est lu par Chirp 3 HD (voix Orus, français et anglais britannique),
//   passage par passage, puis rangé comme les autres. Les échantillons Gemini non rangés ne sont plus fabriqués.
// - Textes mêlant français et anglais (modes « te » anglais pour la finance, « bd » phrasal verbs) : voix Chirp 3 HD passage par passage,
//   le français en voix française et l'anglais en voix britannique de même timbre, raccordés en un MP3 gardé en cache.
// - Aucune clé d'API : la fonction utilise l'identité du projet (Firebase) ou le compte de service (Vercel).
// - Requêtes partielles (Range) gérées : Safari sur iPhone les exige pour lire un fichier audio.
const { admin, init, BUCKET } = require("./_admin");
const { mp3SansTempsMorts, assembler } = require("./_audio");
const MANIFESTE = require("./_voix-manifeste.json");

const URL_TTS = "https://texttospeech.googleapis.com/v1/text:synthesize";
let jetonCache = null;

async function jeton() {
  if (jetonCache && jetonCache.fin > Date.now() + 60000) return jetonCache.t;
  const brut = process.env.FIREBASE_SERVICE_ACCOUNT;
  const cred = brut ? admin.credential.cert(JSON.parse(brut)) : admin.credential.applicationDefault();
  const r = await cred.getAccessToken();
  jetonCache = { t: r.access_token, fin: Date.now() + (r.expires_in || 3000) * 1000 };
  return r.access_token;
}

async function synthese(texte, langue, nom = langue === "en" ? MANIFESTE.voix.en : MANIFESTE.voix.fr, encodage = "MP3") {
  const r = await fetch(URL_TTS, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await jeton()}` },
    body: JSON.stringify({ input: { text: texte }, voice: { languageCode: nom.slice(0, 5), name: nom }, audioConfig: { audioEncoding: encodage, sampleRateHertz: 24000 } }),
  });
  if (!r.ok) throw new Error(`Synthèse refusée (${r.status}) : ${(await r.text()).slice(0, 200)}`);
  return Buffer.from((await r.json()).audioContent, "base64");
}

// Voix Gemini : une seule synthèse pour tout le texte, guidée par une consigne de ton
async function syntheseGemini({ modele, voix, langue, consigne, texte }, encodage = "MP3") {
  const r = await fetch(URL_TTS, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await jeton()}` },
    body: JSON.stringify({ input: { prompt: consigne, text: texte }, voice: { languageCode: langue, name: voix, modelName: modele }, audioConfig: { audioEncoding: encodage } }),
    // la fonction a 60 s : il reste le temps de la voix de secours
    signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(40000) : undefined,
  });
  if (!r.ok) { const e = new Error(`Synthèse Gemini refusée (${r.status}) : ${(await r.text()).slice(0, 300)}`); e.status = r.status; throw e; }
  return Buffer.from((await r.json()).audioContent, "base64");
}

// Texte d'une clé de la liste blanche pour Gemini : passages réunis, consigne selon la langue
function demandeGemini(parts) {
  const V = MANIFESTE.voix, anglais = parts.every(([l]) => l === "en"), mele = !anglais && parts.some(([l]) => l === "en");
  return { modele: V.modele, voix: V.nom, langue: anglais ? "en-GB" : "fr-FR", consigne: V.consignes[anglais ? "en" : mele ? "bi" : "fr"], texte: parts.map(([, t]) => t).join(" ") };
}
async function voixGemini(parts) {
  const d = demandeGemini(parts);
  let brut;
  try { brut = await syntheseGemini(d, "LINEAR16"); }
  catch (e) {
    // anglais britannique pas encore proposé par Gemini : anglais standard, l'accent est demandé dans la consigne
    if (d.langue !== "en-GB" || e.status !== 400) throw e;
    brut = await syntheseGemini({ ...d, langue: "en-US" }, "LINEAR16");
  }
  const mp3 = await mp3SansTempsMorts(brut);
  if (mp3.length < 800) throw new Error("Synthèse Gemini vide");
  return mp3;
}
async function voixChirp(parts) {
  const morceaux = [];
  for (const [langue, texte] of parts) morceaux.push(await synthese(texte, langue));
  return Buffer.concat(morceaux);
}

// Textes mêlant français et anglais (modes « te », « te0 » anglais pour la finance ; « bd », « bd0 » phrasal verbs) :
// chaque passage lu par la voix Chirp de sa langue,
// même timbre (Orus) en français et en anglais britannique, silences des bords retirés, passages raccordés en un MP3
async function voixTermes(parts) {
  const V = MANIFESTE.voix.termes, morceaux = [];
  for (const [langue, texte] of parts) morceaux.push(await synthese(texte, langue, langue === "en" ? V.en : V.fr, "LINEAR16"));
  return assembler(morceaux);
}
const estTermes = k => /^v\d+-(te0?|bd0?|ef)-/.test(k);

// Stockage du projet (api/_admin.js) : jamais le nom par défaut des fonctions, qui n'existe pas ici
const nomBucket = () => BUCKET;

// Envoie le MP3, en entier ou la partie demandée (Range: bytes=début-fin)
function envoyer(req, res, buf, garder = true) {
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Accept-Ranges", "bytes");
  if (garder) res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ""));
  if (m && (m[1] || m[2])) {
    let debut = m[1] ? parseInt(m[1], 10) : buf.length - parseInt(m[2], 10), fin = m[1] && m[2] ? parseInt(m[2], 10) : buf.length - 1;
    debut = Math.max(0, debut); fin = Math.min(fin, buf.length - 1);
    if (debut > fin) { res.setHeader("Content-Range", `bytes */${buf.length}`); return res.status(416).end(); }
    res.setHeader("Content-Range", `bytes ${debut}-${fin}/${buf.length}`);
    res.setHeader("Content-Length", fin - debut + 1);
    return res.status(206).end(buf.subarray(debut, fin + 1));
  }
  res.setHeader("Content-Length", buf.length);
  return res.status(200).end(buf);
}

module.exports = async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") return res.status(405).json({ ok: false });
  // GET /api/voix?bilan=1 : clés déjà rangées dans le stockage (empreintes seulement), pour suivre la pré-génération
  if (req.query && req.query.bilan === "1") {
    res.setHeader("Cache-Control", "no-store");
    try {
      if (!init()) return res.status(503).json({ ok: false });
      const [fichiers] = await admin.storage().bucket(nomBucket()).getFiles({ prefix: `voix/${MANIFESTE.version}-` });
      const prets = fichiers.map(f => f.name.slice(5, -4)).filter(x => MANIFESTE.e[x]);
      return res.status(200).json({ ok: true, version: MANIFESTE.version, total: Object.keys(MANIFESTE.e).length, nbPrets: prets.length, prets });
    } catch (e) {
      // stockage introuvable : on liste ceux du projet pour trouver le bon nom
      let buckets = null;
      try { const [L] = await admin.storage().bucket(nomBucket()).storage.getBuckets(); buckets = L.map(b => b.name); } catch (e2) { buckets = `liste impossible : ${e2.message}`; }
      return res.status(500).json({ ok: false, raison: e.message, bucket: nomBucket(), buckets });
    }
  }
  const k = String((req.query && req.query.k) || "").slice(0, 80);
  const parts = MANIFESTE.e[k], essai = (MANIFESTE.essais || {})[k];
  if (!parts && !essai) { res.setHeader("Cache-Control", "public, max-age=600"); return res.status(404).json({ ok: false, raison: "Texte inconnu." }); }
  try { if (!init()) return res.status(503).json({ ok: false, raison: "Serveur non configuré." }); }
  catch (e) { return res.status(500).json({ ok: false, raison: "Configuration invalide." }); }

  let fichier = null, buf = null, secours = false, raison = "", stockageOk = true;
  try { fichier = admin.storage().bucket(nomBucket()).file(`voix/${k}.mp3`); const [existe] = await fichier.exists(); if (existe) [buf] = await fichier.download(); }
  catch (e) { console.error("Voix : lecture du stockage impossible", e.message); stockageOk = false; fichier = null; }
  if (!buf && essai && !MANIFESTE.voix.modele) { res.setHeader("Cache-Control", "no-store"); return res.status(404).json({ ok: false, raison: "Échantillon retiré." }); }
  if (!buf) {
    try {
      if (essai) buf = await syntheseGemini(essai, essai.encodage || "MP3");
      // Stockage indisponible : la voix Gemini ne pourrait pas être gardée et serait refacturée à chaque écoute ;
      // on sert la voix Chirp (peu coûteuse) sans la garder.
      // Français et anglais mêlés : voix Chirp passage par passage (peu coûteuse), gardée en cache comme la voix Gemini
      else if (estTermes(k)) buf = await voixTermes(parts);
      else if (!stockageOk) { secours = true; raison = "stockage"; buf = await voixChirp(parts); }
      else if (MANIFESTE.voix.modele) {
        try { buf = await voixGemini(parts); }
        catch (e) {
          console.warn("Voix : Gemini indisponible, voix de secours", k, e.message);
          secours = true; raison = e.status ? String(e.status) : e.name === "TimeoutError" ? "delai" : "erreur";
          buf = await voixChirp(parts);
        }
      } else buf = await voixTermes(parts);
    } catch (e) {
      console.error("Voix : synthèse impossible", e.message);
      res.setHeader("Cache-Control", "no-store");
      return res.status(502).json({ ok: false, raison: "Synthèse vocale indisponible.", detail: essai ? String(e.message).slice(0, 300) : undefined });
    }
    // X-Voix-Raison : code renvoyé par Gemini (429 = quota par minute atteint), pour le bilan de la pré-génération
    if (secours) { res.setHeader("X-Voix", "secours"); res.setHeader("X-Voix-Raison", raison); res.setHeader("Cache-Control", "no-store"); return envoyer(req, res, buf, false); }
    // Rangement attendu AVANT la réponse : une fois la réponse partie, la fonction est mise en veille et un rangement
    // lancé en arrière-plan n'aboutit pas (chaque écoute refabriquait alors la voix, et la refacturait).
    if (fichier) {
      try { await fichier.save(buf, { contentType: "audio/mpeg", resumable: false, metadata: { cacheControl: "public, max-age=31536000" } }); }
      catch (e) { console.error("Voix : mise en cache impossible", k, e.message); }
    }
  }
  return envoyer(req, res, buf);
};
