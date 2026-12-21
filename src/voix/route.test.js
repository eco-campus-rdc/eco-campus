// Route serveur /api/voix (api/voix.js) avec firebase-admin et Google simulés
const mockStockage = {}, mockBuckets = [];
let mockPanneStockage = false;
jest.mock("../../api/_admin", () => {
  const fichier = nom => ({
    exists: async () => { if (mockPanneStockage) throw new Error("The specified bucket does not exist."); return [!!mockStockage[nom]]; },
    download: async () => [mockStockage[nom]],
    save: async buf => { await new Promise(x => setTimeout(x, 5)); mockStockage[nom] = buf; },
  });
  return {
    BUCKET: "access-plus-consulting.firebasestorage.app",
    init: () => true,
    admin: { credential: { applicationDefault: () => ({ getAccessToken: async () => ({ access_token: "jeton-test", expires_in: 3600 }) }) },
      storage: () => ({ bucket: nom => { mockBuckets.push(nom); return { file: fichier, getFiles: async ({ prefix }) => [Object.keys(mockStockage).filter(n => n.startsWith(prefix)).map(name => ({ name }))] }; } }) },
  };
});
// Traitement du son simulé (testé à part dans src/voix/audio.test.js) : « MP3 » = marqueur + son reçu
jest.mock("../../api/_audio", () => ({ mp3SansTempsMorts: async brut => Buffer.concat([Buffer.from("MP3|"), brut, Buffer.alloc(900)]),
  assembler: async bufs => Buffer.concat([Buffer.from("TE|"), ...bufs]) }));
const route = require("../../api/voix");
const MANIFESTE = require("../../api/_voix-manifeste.json");

// Google simulé : Gemini (modelName) ou Chirp ; panne : statut renvoyé par Gemini (0 = pas de panne)
const appels = [];
let panneGemini = 0;
global.fetch = async (url, opt) => {
  const c = JSON.parse(opt.body); appels.push({ ...c, auth: opt.headers.Authorization });
  if (c.voice.modelName && panneGemini && (panneGemini !== 400 || c.voice.languageCode === "en-GB"))
    return { ok: false, status: panneGemini, text: async () => "indisponible" };
  const nom = c.voice.modelName ? `${c.voice.modelName}/${c.voice.name}/${c.voice.languageCode}` : c.voice.name;
  return { ok: true, json: async () => ({ audioContent: Buffer.from(`[${nom}:${c.input.text}]`).toString("base64") }) };
};
function rep() { const r = { h: {}, code: 0, corps: null }; r.setHeader = (k, v) => { r.h[k] = v; }; r.status = c => { r.code = c; return r; };
  r.json = x => { r.corps = x; return r; }; r.end = x => { r.corps = x; return r; }; return r; }
// pas d'attente après la réponse : le fichier doit être rangé avant qu'elle parte (la fonction est ensuite mise en veille)
const lire = async (k, headers = {}) => { const r = rep(); await route({ method: "GET", query: { k }, headers }, r); return r; };
const cle = test => Object.keys(MANIFESTE.e).find(x => test(MANIFESTE.e[x]));
beforeEach(() => { appels.length = 0; panneGemini = 0; });

test("clé inconnue : 404, aucune synthèse", async () => {
  const r = await lire("v2-fr-inconnue-3");
  expect(r.code).toBe(404); expect(appels).toHaveLength(0);
});

test("texte français : une seule synthèse Gemini Pro (voix Orus) d'une traite, son resserré, mis en cache puis relu", async () => {
  const k = Object.keys(MANIFESTE.e).find(x => /^v2-fr0-/.test(x) && MANIFESTE.e[x][0][1].length > 150);
  const r = await lire(k);
  expect(r.code).toBe(200);
  expect(r.h["Content-Type"]).toBe("audio/mpeg");
  expect(r.h["Cache-Control"]).toMatch(/immutable/);
  expect(appels).toHaveLength(1);
  expect(appels[0].voice).toEqual({ languageCode: "fr-FR", name: "Orus", modelName: "gemini-2.5-pro-tts" });
  expect(appels[0].audioConfig.audioEncoding).toBe("LINEAR16");
  expect(appels[0].input.prompt).toMatch(/professeur bienveillant/);
  expect(appels[0].input.text).toBe(MANIFESTE.e[k].map(([, t]) => t).join(" "));
  expect(appels[0].auth).toBe("Bearer jeton-test");
  expect(r.corps.toString().startsWith("MP3|[gemini-2.5-pro-tts/Orus/fr-FR:")).toBe(true);
  expect(mockStockage[`voix/${k}.mp3`]).toBeTruthy();
  appels.length = 0;
  const r2 = await lire(k);
  expect(r2.code).toBe(200); expect(appels).toHaveLength(0);
  // Safari demande d'abord les 2 premiers octets
  const r3 = await lire(k, { range: "bytes=0-1" });
  expect(r3.code).toBe(206); expect(r3.h["Content-Range"]).toMatch(/^bytes 0-1\/\d+$/); expect(r3.corps.length).toBe(2);
});

test("texte anglais : anglais britannique, consigne en anglais ; anglais standard si en-GB est refusé", async () => {
  const [k1, k2] = Object.keys(MANIFESTE.e).filter(x => MANIFESTE.e[x].every(([l]) => l === "en"));
  await lire(k1);
  expect(appels[0].voice.languageCode).toBe("en-GB");
  expect(appels[0].input.prompt).toMatch(/British English/);
  appels.length = 0; panneGemini = 400;
  const r = await lire(k2);
  expect(appels.map(a => a.voice.languageCode)).toEqual(["en-GB", "en-US"]);
  expect(r.h["X-Voix"]).toBeUndefined();
  expect(r.corps.toString()).toMatch(/^MP3\|\[gemini-2.5-pro-tts\/Orus\/en-US:/);
});

test.each([["anglais pour la finance", "te0"], ["phrasal verbs", "bd0"], ["phrasal verbs, diaporama", "bd"], ["anglais pour la finance, diaporama en anglais", "ef"]])("%s (« %s ») : voix Chirp de même timbre par langue, passages raccordés et mis en cache, sans Gemini", async (_, mode) => {
  const k = Object.keys(MANIFESTE.e).find(x => x.startsWith(`v2-${mode}-`) && MANIFESTE.e[x].length >= 3);
  const r = await lire(k);
  expect(r.code).toBe(200);
  expect(r.h["X-Voix"]).toBeUndefined();
  expect(appels.every(a => !a.voice.modelName && a.audioConfig.audioEncoding === "LINEAR16")).toBe(true);
  expect(appels.map(a => a.voice.name)).toEqual(MANIFESTE.e[k].map(([l]) => (l === "en" ? "en-GB-Chirp3-HD-Orus" : "fr-FR-Chirp3-HD-Orus")));
  expect(r.corps.toString()).toBe("TE|" + MANIFESTE.e[k].map(([l, t]) => `[${l === "en" ? "en-GB-Chirp3-HD-Orus" : "fr-FR-Chirp3-HD-Orus"}:${t}]`).join(""));
  expect(mockStockage[`voix/${k}.mp3`]).toBeTruthy();
});

test("Gemini en panne : voix Chirp de secours, servie sans cache pour retenter Gemini ensuite", async () => {
  panneGemini = 429;
  const k2 = Object.keys(MANIFESTE.e).filter(x => /^v2-fr0?-/.test(x))[1];
  const r = await lire(k2);
  expect(r.code).toBe(200);
  expect(r.h["X-Voix"]).toBe("secours");
  expect(r.h["X-Voix-Raison"]).toBe("429");
  expect(r.h["Cache-Control"]).toBe("no-store");
  expect(appels.slice(1).map(a => a.voice.name)).toEqual(MANIFESTE.e[k2].map(([l]) => (l === "en" ? "en-GB-Chirp3-HD-Charon" : "fr-FR-Chirp3-HD-Orus")));
  expect(r.corps.toString()).toBe(MANIFESTE.e[k2].map(([l, t]) => `[${l === "en" ? "en-GB-Chirp3-HD-Charon" : "fr-FR-Chirp3-HD-Orus"}:${t}]`).join(""));
  expect(mockStockage[`voix/${k2}.mp3`]).toBeUndefined();
});

test("échantillon Gemini : une seule synthèse avec le modèle, la voix et la consigne de ton", async () => {
  appels.length = 0;
  const corps = [];
  const avant = global.fetch;
  global.fetch = async (url, opt) => { corps.push(JSON.parse(opt.body)); return { ok: true, json: async () => ({ audioContent: Buffer.from("mp3").toString("base64") }) }; };
  const r = rep(); await route({ method: "GET", query: { k: "essai-gemini-3" }, headers: {} }, r);
  global.fetch = avant;
  expect(r.code).toBe(200);
  expect(corps).toHaveLength(1);
  expect(corps[0].voice).toMatchObject({ name: "Orus", modelName: "gemini-2.5-flash-tts", languageCode: "fr-FR" });
  expect(corps[0].input.prompt).toMatch(/accent anglais/);
  expect(corps[0].input.text).toMatch(/get in .* She got in the taxi/);
});

test("bilan : liste des voix déjà rangées, sans rien fabriquer", async () => {
  const r = rep(); await route({ method: "GET", query: { bilan: "1" }, headers: {} }, r);
  expect(r.code).toBe(200); expect(appels).toHaveLength(0);
  expect(r.corps.total).toBe(Object.keys(MANIFESTE.e).length);
  expect(r.corps.prets.length).toBe(r.corps.nbPrets);
  expect(r.corps.prets.every(k => MANIFESTE.e[k])).toBe(true);
  expect(r.corps.nbPrets).toBeGreaterThan(0);
});

test("stockage : toujours le bucket « firebasestorage.app » du projet (le nom par défaut des fonctions n'existe pas)", () => {
  expect(jest.requireActual("../../api/_admin").BUCKET).toBe("access-plus-consulting.firebasestorage.app");
  expect(mockBuckets.length).toBeGreaterThan(0);
  expect(new Set(mockBuckets)).toEqual(new Set(["access-plus-consulting.firebasestorage.app"]));
});

test("stockage indisponible : jamais de voix Gemini (elle serait refacturée à chaque écoute), voix Chirp servie", async () => {
  const k = Object.keys(MANIFESTE.e).filter(x => !mockStockage[`voix/${x}.mp3`])[3];
  mockPanneStockage = true;
  const r = await lire(k);
  mockPanneStockage = false;
  expect(r.code).toBe(200);
  expect(r.h["X-Voix"]).toBe("secours"); expect(r.h["X-Voix-Raison"]).toBe("stockage");
  expect(appels.every(a => !a.voice.modelName)).toBe(true);
});
