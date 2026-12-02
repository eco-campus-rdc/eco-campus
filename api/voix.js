// Fonction serveur : voix HD des cours (Google Cloud Text-to-Speech, voix Chirp 3 HD).
// GET /api/voix?k=<clé>  →  audio/mpeg
// - La clé doit figurer dans la liste blanche api/_voix-manifeste.json (textes des cours, src/voix/manifeste.js) :
//   le serveur ne fabrique jamais de voix pour un texte arbitraire (pas d'abus du quota).
// - Premier appel : synthèse de chaque passage (français : voix Orus, anglais : voix Charon), assemblage en un MP3,
//   rangé dans Firebase Storage (voix/<clé>.mp3). Appels suivants : lecture depuis Storage, puis cache du CDN (1 an).
// - Aucune clé d'API : la fonction utilise l'identité du projet (Firebase) ou le compte de service (Vercel).
// - Requêtes partielles (Range) gérées : Safari sur iPhone les exige pour lire un fichier audio.
const { admin, init } = require("./_admin");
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

async function synthese(texte, langue) {
  const nom = langue === "en" ? MANIFESTE.voix.en : MANIFESTE.voix.fr;
  const r = await fetch(URL_TTS, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await jeton()}` },
    body: JSON.stringify({ input: { text: texte }, voice: { languageCode: nom.slice(0, 5), name: nom }, audioConfig: { audioEncoding: "MP3", sampleRateHertz: 24000 } }),
  });
  if (!r.ok) throw new Error(`Synthèse refusée (${r.status}) : ${(await r.text()).slice(0, 200)}`);
  return Buffer.from((await r.json()).audioContent, "base64");
}

// Voix Gemini (échantillons de comparaison) : une seule synthèse pour tout le texte, guidée par une consigne de ton
async function syntheseGemini({ modele, voix, langue, consigne, texte }) {
  const r = await fetch(URL_TTS, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await jeton()}` },
    body: JSON.stringify({ input: { prompt: consigne, text: texte }, voice: { languageCode: langue, name: voix, modelName: modele }, audioConfig: { audioEncoding: "MP3" } }),
  });
  if (!r.ok) throw new Error(`Synthèse Gemini refusée (${r.status}) : ${(await r.text()).slice(0, 300)}`);
  return Buffer.from((await r.json()).audioContent, "base64");
}

function nomBucket() {
  if (process.env.FIREBASE_STORAGE_BUCKET) return process.env.FIREBASE_STORAGE_BUCKET;
  try { const c = JSON.parse(process.env.FIREBASE_CONFIG || "{}"); if (c.storageBucket) return c.storageBucket; } catch (e) { /* configuration absente */ }
  return "access-plus-consulting.firebasestorage.app";
}

// Envoie le MP3, en entier ou la partie demandée (Range: bytes=début-fin)
function envoyer(req, res, buf) {
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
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
  const k = String((req.query && req.query.k) || "").slice(0, 80);
  const parts = MANIFESTE.e[k], essai = (MANIFESTE.essais || {})[k];
  if (!parts && !essai) { res.setHeader("Cache-Control", "public, max-age=600"); return res.status(404).json({ ok: false, raison: "Texte inconnu." }); }
  try { if (!init()) return res.status(503).json({ ok: false, raison: "Serveur non configuré." }); }
  catch (e) { return res.status(500).json({ ok: false, raison: "Configuration invalide." }); }

  let fichier = null, buf = null;
  try { fichier = admin.storage().bucket(nomBucket()).file(`voix/${k}.mp3`); const [existe] = await fichier.exists(); if (existe) [buf] = await fichier.download(); }
  catch (e) { console.warn("Voix : lecture du cache impossible", e.message); }
  if (!buf) {
    try {
      if (essai) buf = await syntheseGemini(essai);
      else {
        const morceaux = [];
        for (const [langue, texte] of parts) morceaux.push(await synthese(texte, langue));
        buf = Buffer.concat(morceaux);
      }
    } catch (e) {
      console.error("Voix : synthèse impossible", e.message);
      res.setHeader("Cache-Control", "no-store");
      return res.status(502).json({ ok: false, raison: "Synthèse vocale indisponible.", detail: essai ? String(e.message).slice(0, 300) : undefined });
    }
    if (fichier) fichier.save(buf, { contentType: "audio/mpeg", resumable: false, metadata: { cacheControl: "public, max-age=31536000" } })
      .catch(e => console.warn("Voix : mise en cache impossible", e.message));
  }
  return envoyer(req, res, buf);
};
