// ══════════════════ SURVEILLANCE DU SITE (VOIX HD ET SERVEUR) ══════════════════
// Lancé deux fois par jour par .github/workflows/surveillance.yml, hors de Google : il voit donc aussi une coupure
// de la facturation Google (le serveur répond alors 503). En cas de panne, le flux est marqué en échec : GitHub
// envoie un e-mail, et un e-mail part vers l'adresse de contact si le secret BREVO_API_KEY est défini.
// À la main : node scripts/surveiller-site.js   (variable SITE, défaut https://ecocampus-rdc.com)
const path = require("path");
const fs = require("fs");

const SITE = (process.env.SITE || "https://ecocampus-rdc.com").replace(/\/+$/, "");
const MANIFESTE = require(path.join(__dirname, "..", "api", "_voix-manifeste.json"));
const DELAI = 30000;

async function appeler(chemin, options = {}) {
  const r = await fetch(SITE + chemin, { ...options, signal: AbortSignal.timeout(DELAI) });
  return r;
}

// Chaque contrôle renvoie { ok, detail } ; alerte = panne, avertissement = à surveiller sans bloquer
async function controles() {
  const res = [];
  const ajouter = (nom, ok, detail, grave = true) => res.push({ nom, ok, detail, grave });

  try { const r = await appeler("/"); ajouter("Site (page d'accueil)", r.ok, `HTTP ${r.status}`); }
  catch (e) { ajouter("Site (page d'accueil)", false, e.message); }

  try {
    const r = await appeler("/api/voix?bilan=1");
    if (!r.ok) ajouter("Serveur des voix HD", false, `HTTP ${r.status}${r.status === 503 ? " (facturation Google suspendue ?)" : ""}`);
    else {
      const j = await r.json();
      ajouter("Serveur des voix HD", true, `HTTP ${r.status}`);
      ajouter("Voix HD fabriquées", j.nbPrets >= j.total, `${j.nbPrets} / ${j.total}`, false);
    }
  } catch (e) { ajouter("Serveur des voix HD", false, e.message); }

  // Un passage réel, comme un apprenant : fichier MP3 de la voix HD, pas la voix de secours
  const cle = Object.keys(MANIFESTE.e)[0];
  try {
    const r = await appeler(`/api/voix?k=${encodeURIComponent(cle)}`, { headers: { Range: "bytes=0-2047" } });
    const type = r.headers.get("content-type") || "", secours = r.headers.get("x-voix") === "secours";
    ajouter("Lecture d'un passage", (r.status === 200 || r.status === 206) && type.includes("audio"), `HTTP ${r.status} ${type}`);
    if (secours) ajouter("Voix utilisée", false, `voix de secours (raison : ${r.headers.get("x-voix-raison") || "?"})`, false);
  } catch (e) { ajouter("Lecture d'un passage", false, e.message); }

  // Serveur général (inscription) : une demande vide doit être refusée proprement (400), pas tomber en panne (5xx)
  try {
    const r = await appeler("/api/doublon", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    ajouter("Serveur (inscription)", r.status < 500, `HTTP ${r.status}`);
  } catch (e) { ajouter("Serveur (inscription)", false, e.message); }
  return res;
}

async function prevenir(texte) {
  const cle = process.env.BREVO_API_KEY, dest = process.env.ALERTE_A || "contact@ecocampus-rdc.com";
  if (!cle) return console.log("(Pas de secret BREVO_API_KEY : seul l'e-mail de GitHub signale la panne.)");
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": cle },
    body: JSON.stringify({
      sender: { name: "Éco-Campus · Surveillance", email: process.env.ALERTE_DE || "contact@ecocampus-rdc.com" },
      to: [{ email: dest }], subject: "⚠️ Éco-Campus : panne détectée", textContent: texte, tags: ["surveillance"],
    }),
  });
  console.log(`E-mail d'alerte : HTTP ${r.status}`);
}

(async () => {
  const res = await controles();
  const lignes = res.map(c => `${c.ok ? "✔" : c.grave ? "✘" : "⚠"} ${c.nom} : ${c.detail}`);
  lignes.forEach(l => console.log(l));
  const pannes = res.filter(c => !c.ok && c.grave);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Surveillance ${SITE}\n\n${lignes.map(l => `- ${l}`).join("\n")}\n`);
  if (pannes.length) {
    const texte = `Panne détectée sur ${SITE} (${new Date().toISOString()}) :\n\n${lignes.join("\n")}\n\n`
      + "Une réponse 503 du serveur indique le plus souvent une facturation Google Cloud suspendue (paiement refusé) : "
      + "vérifier Facturation › Vue d'ensemble sur console.cloud.google.com.\n"
      + "Pendant la panne, les cours restent lisibles avec la voix du téléphone.";
    try { await prevenir(texte); } catch (e) { console.log(`E-mail d'alerte impossible : ${e.message}`); }
    process.exit(1);
  }
})();
