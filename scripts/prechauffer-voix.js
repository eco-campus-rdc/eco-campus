// ══════════════════ VOIX HD : PRÉ-GÉNÉRATION DES PASSAGES DES COURS ══════════════════
// Demande au site chaque passage de la liste blanche (api/_voix-manifeste.json) : les passages déjà en cache répondent
// tout de suite, les autres sont fabriqués par la route /api/voix (Google Chirp 3 HD) puis rangés dans Firebase Storage.
// Ainsi, aucun apprenant n'attend la fabrication d'une voix à la première écoute.
// Lancé par .github/workflows/voix.yml après chaque déploiement ; à la main : node scripts/prechauffer-voix.js
// Variables : SITE (défaut https://ecocampus-rdc.com), PARALLELE (défaut 4 requêtes simultanées).
// Résumé (dernière ligne) : passages prêts, fabriqués, échecs ; au-delà de 5 % d'échecs, le flux est marqué en échec.
const path = require("path");

const SITE = (process.env.SITE || "https://ecocampus-rdc.com").replace(/\/+$/, "");
const PARALLELE = Math.max(1, Math.min(8, parseInt(process.env.PARALLELE || "4", 10)));
const MANIFESTE = require(path.join(__dirname, "..", "api", "_voix-manifeste.json"));
const cles = Object.keys(MANIFESTE.e);
const attendre = ms => new Promise(r => setTimeout(r, ms));

// Limite de débit de Gemini (réponse « secours » avec X-Voix-Raison: 429) : toutes les requêtes font une pause commune
// d'une minute (le quota de Google est compté par minute), puis reprennent ; ces refus ne sont pas facturés.
const ESSAIS = 5, ESSAIS_QUOTA = 40, PAUSE_QUOTA = parseInt(process.env.PAUSE_QUOTA_MS || "65000", 10);
const DUREE_MAX = (parseInt(process.env.DUREE_MAX_MIN || "330", 10)) * 60000; // arrêt propre avant la limite du flux
let pauseJusqua = 0, pauses = 0;
const t0 = Date.now();
const tempsEcoule = () => Date.now() - t0 > DUREE_MAX;

async function demander(k) {
  let essai = 0, quota = 0;
  for (;;) {
    if (pauseJusqua > Date.now()) await attendre(pauseJusqua - Date.now());
    if (tempsEcoule()) return { ok: false, raison: "temps écoulé (repris au prochain passage)", reporte: true };
    const debut = Date.now();
    try {
      const r = await fetch(`${SITE}/api/voix?k=${encodeURIComponent(k)}`, { method: "HEAD", signal: AbortSignal.timeout(90000) });
      if (r.ok && r.headers.get("x-voix") !== "secours") return { ok: true, ms: Date.now() - debut };
      if (r.status === 404) return { ok: false, raison: "inconnue (liste blanche du site différente)" };
      if (r.ok && r.headers.get("x-voix-raison") === "429") {
        if (++quota >= ESSAIS_QUOTA) return { ok: false, raison: "quota Gemini toujours atteint" };
        if (pauseJusqua < Date.now()) { pauseJusqua = Date.now() + PAUSE_QUOTA; pauses++; }
        continue;
      }
      if (++essai >= ESSAIS) return { ok: false, raison: r.ok ? `voix de secours (Gemini : ${r.headers.get("x-voix-raison") || "?"})` : `HTTP ${r.status}` };
    } catch (e) {
      if (++essai >= ESSAIS) return { ok: false, raison: e.name === "TimeoutError" ? "délai dépassé" : e.message };
    }
    await attendre(5000 * essai * essai); // 5 s, 20 s, 45 s, 80 s
  }
}

(async () => {
  // Garde-fou : sans stockage, chaque voix fabriquée serait perdue (et facturée) ; on n'envoie aucune demande.
  try {
    const b = await (await fetch(`${SITE}/api/voix?bilan=1`, { signal: AbortSignal.timeout(60000) })).json();
    if (!b.ok) { console.log(`Stockage des voix indisponible (${b.raison}) : pré-génération annulée.`, JSON.stringify(b.buckets || "")); process.exit(1); }
    console.log(`Déjà prêts : ${b.nbPrets} / ${b.total}.`);
  } catch (e) { console.log(`Bilan du stockage impossible (${e.message}) : pré-génération annulée.`); process.exit(1); }
  console.log(`Pré-génération de ${cles.length} passages sur ${SITE} (${PARALLELE} en parallèle)…`);
  let i = 0, ok = 0, fabriques = 0, reportes = 0, echecs = [];
  async function ouvrier() {
    while (i < cles.length) {
      const k = cles[i++];
      const r = await demander(k);
      if (r.ok) { ok++; if (r.ms > 5000) fabriques++; } else if (r.reporte) reportes++; else echecs.push(`${k} : ${r.raison}`);
      const n = ok + echecs.length + reportes;
      if (n % 100 === 0 || n === cles.length) console.log(`  ${n} / ${cles.length} (${Math.round((Date.now() - t0) / 1000)} s)`);
    }
  }
  await Promise.all(Array.from({ length: PARALLELE }, ouvrier));
  console.log(`Terminé en ${Math.round((Date.now() - t0) / 60000)} min : ${ok} passages prêts (dont environ ${fabriques} fabriqués maintenant), ${echecs.length} échecs, ${reportes} reportés au prochain passage, ${pauses} pauses pour le quota Gemini.`);
  if (reportes) console.log("Relancer : Actions › Voix HD des cours › Run workflow (les passages déjà prêts sont ignorés).");
  if (echecs.length) {
    console.log(echecs.slice(0, 30).join("\n"));
    // Quelques échecs isolés ne bloquent pas : ces passages seront fabriqués à la première écoute
    if (echecs.length > cles.length * 0.05) process.exit(1);
  }
})();
