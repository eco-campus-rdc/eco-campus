// ══════════════════ VOIX HD : PRÉ-GÉNÉRATION DES PASSAGES DES COURS ══════════════════
// Demande au site chaque passage de la liste blanche (api/_voix-manifeste.json) : les passages déjà en cache répondent
// tout de suite, les autres sont fabriqués par la route /api/voix (Google Chirp 3 HD) puis rangés dans Firebase Storage.
// Ainsi, aucun apprenant n'attend la fabrication d'une voix à la première écoute.
// Lancé par .github/workflows/voix.yml après chaque déploiement ; à la main : node scripts/prechauffer-voix.js
// Variables : SITE (défaut https://ecocampus-rdc.com), PARALLELE (défaut 4 requêtes simultanées).
const path = require("path");

const SITE = (process.env.SITE || "https://ecocampus-rdc.com").replace(/\/+$/, "");
const PARALLELE = Math.max(1, Math.min(8, parseInt(process.env.PARALLELE || "4", 10)));
const MANIFESTE = require(path.join(__dirname, "..", "api", "_voix-manifeste.json"));
const cles = Object.keys(MANIFESTE.e);
const attendre = ms => new Promise(r => setTimeout(r, ms));

async function demander(k) {
  for (let essai = 1; essai <= 4; essai++) {
    const debut = Date.now();
    try {
      const r = await fetch(`${SITE}/api/voix?k=${encodeURIComponent(k)}`, { method: "HEAD", signal: AbortSignal.timeout(90000) });
      if (r.ok) return { ok: true, ms: Date.now() - debut };
      if (r.status === 404) return { ok: false, raison: "inconnue (liste blanche du site différente)" };
      if (essai === 4) return { ok: false, raison: `HTTP ${r.status}` };
    } catch (e) {
      if (essai === 4) return { ok: false, raison: e.name === "TimeoutError" ? "délai dépassé" : e.message };
    }
    await attendre(2000 * essai * essai); // 2 s, 8 s, 18 s
  }
  return { ok: false, raison: "échec" };
}

(async () => {
  console.log(`Pré-génération de ${cles.length} passages sur ${SITE} (${PARALLELE} en parallèle)…`);
  let i = 0, ok = 0, fabriques = 0, echecs = [];
  const t0 = Date.now();
  async function ouvrier() {
    while (i < cles.length) {
      const k = cles[i++];
      const r = await demander(k);
      if (r.ok) { ok++; if (r.ms > 1500) fabriques++; } else echecs.push(`${k} : ${r.raison}`);
      const n = ok + echecs.length;
      if (n % 100 === 0 || n === cles.length) console.log(`  ${n} / ${cles.length} (${Math.round((Date.now() - t0) / 1000)} s)`);
    }
  }
  await Promise.all(Array.from({ length: PARALLELE }, ouvrier));
  console.log(`Terminé en ${Math.round((Date.now() - t0) / 60000)} min : ${ok} passages prêts (dont environ ${fabriques} fabriqués maintenant), ${echecs.length} échecs.`);
  if (echecs.length) {
    console.log(echecs.slice(0, 30).join("\n"));
    // Quelques échecs isolés ne bloquent pas : ces passages seront fabriqués à la première écoute
    if (echecs.length > cles.length * 0.05) process.exit(1);
  }
})();
