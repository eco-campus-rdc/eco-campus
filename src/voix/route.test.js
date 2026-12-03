// Route serveur /api/voix (api/voix.js) avec firebase-admin et Google simulés
const mockStockage = {};
jest.mock("../../api/_admin", () => {
  const fichier = nom => ({
    exists: async () => [!!mockStockage[nom]],
    download: async () => [mockStockage[nom]],
    save: async buf => { mockStockage[nom] = buf; },
  });
  return {
    init: () => true,
    admin: { credential: { applicationDefault: () => ({ getAccessToken: async () => ({ access_token: "jeton-test", expires_in: 3600 }) }) },
      storage: () => ({ bucket: () => ({ file: fichier }) }) },
  };
});
const route = require("../../api/voix");
const MANIFESTE = require("../../api/_voix-manifeste.json");

const appels = [];
global.fetch = async (url, opt) => { const c = JSON.parse(opt.body); appels.push([c.voice.name, c.input.text, opt.headers.Authorization]);
  return { ok: true, json: async () => ({ audioContent: Buffer.from(`[${c.voice.name}:${c.input.text}]`).toString("base64") }) }; };
function rep() { const r = { h: {}, code: 0, corps: null }; r.setHeader = (k, v) => { r.h[k] = v; }; r.status = c => { r.code = c; return r; };
  r.json = x => { r.corps = x; return r; }; r.end = x => { r.corps = x; return r; }; return r; }

test("clé inconnue : 404, aucune synthèse", async () => {
  const r = rep(); await route({ method: "GET", query: { k: "v1-fr-inconnue-3" }, headers: {} }, r);
  expect(r.code).toBe(404); expect(appels).toHaveLength(0);
});

test("clé connue : synthèse de chaque passage (voix Orus et Charon), MP3 assemblé, mis en cache, puis relu du cache", async () => {
  const k = Object.keys(MANIFESTE.e).find(x => MANIFESTE.e[x].length >= 3 && MANIFESTE.e[x].some(([l]) => l === "en"));
  const r = rep(); await route({ method: "GET", query: { k }, headers: {} }, r);
  expect(r.code).toBe(200);
  expect(r.h["Content-Type"]).toBe("audio/mpeg");
  expect(r.h["Cache-Control"]).toMatch(/immutable/);
  expect(appels.map(a => a[0])).toEqual(MANIFESTE.e[k].map(([l]) => (l === "en" ? "en-GB-Chirp3-HD-Charon" : "fr-FR-Chirp3-HD-Orus")));
  expect(appels.every(a => a[2] === "Bearer jeton-test")).toBe(true);
  expect(r.corps.toString()).toBe(MANIFESTE.e[k].map(([l, t]) => `[${l === "en" ? "en-GB-Chirp3-HD-Charon" : "fr-FR-Chirp3-HD-Orus"}:${t}]`).join(""));
  await new Promise(x => setTimeout(x, 0));
  expect(mockStockage[`voix/${k}.mp3`]).toBeTruthy();
  appels.length = 0;
  const r2 = rep(); await route({ method: "GET", query: { k }, headers: {} }, r2);
  expect(r2.code).toBe(200); expect(appels).toHaveLength(0);
  // Safari demande d'abord les 2 premiers octets
  const r3 = rep(); await route({ method: "GET", query: { k }, headers: { range: "bytes=0-1" } }, r3);
  expect(r3.code).toBe(206); expect(r3.h["Content-Range"]).toMatch(/^bytes 0-1\/\d+$/); expect(r3.corps.length).toBe(2);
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
