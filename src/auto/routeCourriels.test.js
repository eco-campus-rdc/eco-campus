// Route /api/courriels (api/courriels.js) avec firebase-admin et Brevo simulés
const mockStock = { brevo: null };
let mockEmailJeton = "admin@accessplus.com";
const mockJournal = [{ tache: "quotidienne", ts: { toMillis: () => Date.now() - 3600e3 }, mails: 2, echecsMails: 1 },
  ...Array.from({ length: 40 }, (_, i) => ({ tache: "horaire", ts: { toMillis: () => Date.now() - i * 3600e3 } })),
  { tache: "quotidienne", ts: { toMillis: () => Date.now() - 5 * 864e5 }, mails: 3, echecsMails: 0 }];
jest.mock("../../api/_admin", () => ({
  init: () => true,
  admin: {
    auth: () => ({ verifyIdToken: async () => ({ email: mockEmailJeton, uid: "x" }) }),
    firestore: () => ({ collection: nom => ({
      doc: () => ({ get: async () => ({ exists: !!mockStock.brevo, data: () => mockStock.brevo }), set: async (d, o) => { mockStock.brevo = { ...(o && o.merge ? mockStock.brevo : {}), ...d }; } }),
      where: (champ, op, val) => ({ get: async () => ({ docs: (nom === "journalTaches" ? mockJournal : []).filter(x => x[champ] === val).map(x => ({ data: () => x })) }) }),
      get: async () => ({ docs: nom === "users" ? [{ id: "u1", data: () => ({ nom: "Grace", mail: "grace@example.com", createdAt: "01/01/2020", lastLogin: Date.now() - 11 * 864e5 }) }] : [] }),
    }) }),
  },
}));
const route = require("../../api/courriels");
const envoyes = [];
let mockUrlEvenements = "";
global.fetch = async (url, opt = {}) => {
  if (url.endsWith("/account")) return { ok: opt.headers["api-key"] === "xkeysib-bonne-cle-1234567890abcdefghij", status: 200, text: async () => JSON.stringify({ email: "ecocampus.rdc@gmail.com", plan: [{ type: "free" }] }) };
  if (url.includes("/smtp/statistics/events")) { mockUrlEvenements = url; return { ok: true, status: 200, text: async () => JSON.stringify({ events: [
    { messageId: "m9", email: "grace@example.com", subject: "Vous nous manquez", event: "requests", date: new Date().toISOString(), tag: "relance-auto" },
    { messageId: "m9", email: "grace@example.com", subject: "Vous nous manquez", event: "delivered", date: new Date().toISOString() },
    { messageId: "m8", email: "bijou@example.com", subject: "Votre code d'accès", event: "delivered", date: new Date().toISOString() },
  ] }) }; }
  envoyes.push(JSON.parse(opt.body)); return { ok: true, status: 201, text: async () => JSON.stringify({ messageId: "m1" }) };
};
const rep = () => { const r = { code: 0, corps: null, h: {} }; r.setHeader = (k, v) => { r.h[k] = v; }; r.status = c => { r.code = c; return r; }; r.json = x => { r.corps = x; return r; }; return r; };
const appel = async (method, body) => { const r = rep(); await route({ method, body, headers: { authorization: "Bearer t" } }, r); return r; };

test("réservé à l'administrateur", async () => {
  mockEmailJeton = "apprenant@example.com";
  expect((await appel("GET")).code).toBe(403);
  mockEmailJeton = "admin@accessplus.com";
});

test("la clé est vérifiée auprès de Brevo, enregistrée côté serveur et jamais renvoyée", async () => {
  expect((await appel("POST", { action: "cle", cle: "pas-une-cle" })).code).toBe(400);
  expect((await appel("POST", { action: "cle", cle: "xkeysib-mauvaise-cle-1234567890abcdef" })).code).toBe(400);
  const r = await appel("POST", { action: "cle", cle: "xkeysib-bonne-cle-1234567890abcdefghij" });
  expect(r.code).toBe(200);
  expect(r.corps).toMatchObject({ configure: true, fin: "ghij", actif: true, compte: "ecocampus.rdc@gmail.com" });
  expect(JSON.stringify(r.corps)).not.toContain("xkeysib");
  expect(mockStock.brevo.cle).toBe("xkeysib-bonne-cle-1234567890abcdefghij");
  expect(mockStock.brevo.activeDepuis).toBeTruthy();
});

test("aperçu sans envoi, puis e-mails de test depuis contact@", async () => {
  // mise en route ancienne : l'apprenant inactif depuis 11 jours serait relancé
  mockStock.brevo.activeDepuis = new Date(Date.now() - 30 * 864e5).toISOString();
  const a = await appel("POST", { action: "apercu" });
  expect(a.corps.liste).toEqual([expect.objectContaining({ mail: "grace@example.com", type: "j10" })]);
  expect(envoyes).toHaveLength(0);
  const t = await appel("POST", { action: "test", a: "contact@ecocampus-rdc.com" });
  expect(t.corps).toMatchObject({ ok: true, envoyes: 3 });
  expect(envoyes.every(e => e.sender.email === "contact@ecocampus-rdc.com" && e.to[0].email === "contact@ecocampus-rdc.com" && /^\[Test\]/.test(e.subject))).toBe(true);
  const p = await appel("POST", { action: "actif", actif: false });
  expect(p.corps.actif).toBe(false);
});

test("suivi : journal du jour et statut Brevo de chaque e-mail, sans rien envoyer", async () => {
  const avant = envoyes.length;
  const r = await appel("POST", { action: "suivi", jours: 7 });
  expect(r.code).toBe(200);
  expect(r.corps.journal).toHaveLength(7);
  // les 40 entrées de la tâche horaire ne masquent pas la tâche quotidienne d'il y a 5 jours
  expect(r.corps.journal.reduce((s, x) => s + x.mails, 0)).toBe(5);
  expect(r.corps.journal.filter(x => x.passages).length).toBe(2);
  expect(r.corps.brevo.relances.totaux).toMatchObject({ envoyes: 1, delivres: 1 });
  expect(r.corps.brevo.relances.messages[0]).toMatchObject({ mail: "grace@example.com", statut: "delivre" });
  expect(r.corps.brevo.autres.totaux).toMatchObject({ envoyes: 1, delivres: 1 });
  expect(mockUrlEvenements).toMatch(/startDate=\d{4}-\d{2}-\d{2}&endDate=\d{4}-\d{2}-\d{2}/);
  expect(JSON.stringify(r.corps)).not.toContain("xkeysib");
  expect(envoyes.length).toBe(avant);
  mockEmailJeton = "apprenant@example.com";
  expect((await appel("POST", { action: "suivi" })).code).toBe(403);
  mockEmailJeton = "admin@accessplus.com";
});
