// Mémoire de l'état du défi : une réponse sans état (« ouverture » : { ok }) ne doit pas remplacer l'état gardé,
// sinon l'accueil (CarteDefi) lisait d.theme.titre sur une réponse vide et l'application plantait.
jest.mock("firebase/auth", () => ({ getAuth: () => ({ currentUser: { getIdToken: async () => "jeton" } }) }));
const { appelDefi, oublierEtatDefi } = require("./api");

const ETAT = { ok: true, semaine: "2026-W53", theme: { id: "SYS-N1", titre: "SYSCOHADA · Niveau 1", vue: "mods" }, nb: 10 };
let appels;
beforeEach(() => {
  oublierEtatDefi(); appels = [];
  global.fetch = jest.fn(async (u, o) => {
    const { action } = JSON.parse(o.body); appels.push(action);
    const corps = action === "ouverture" ? { ok: true } : action === "apercu" ? { ok: true, semaine: "2026-W53", theme: { id: "X", titre: "Aperçu" }, questions: [] } : ETAT;
    return { ok: true, json: async () => corps };
  });
});

test("après « ouverture », l'état gardé reste l'état complet du défi", async () => {
  await appelDefi("etat");
  await appelDefi("ouverture", { source: "accueil" });
  const e = await appelDefi("etat");
  expect(e.theme.titre).toBe("SYSCOHADA · Niveau 1");
  expect(appels).toEqual(["etat", "ouverture"]); // le 2e « etat » vient de la mémoire
});

test("« ouverture » seule ne remplit pas la mémoire : l'état est redemandé au serveur", async () => {
  await appelDefi("ouverture", { source: "menu" });
  const e = await appelDefi("etat");
  expect(e.theme).toBeDefined();
  expect(appels).toEqual(["ouverture", "etat"]);
});

test("l'aperçu de l'administrateur ne remplace pas l'état du joueur", async () => {
  await appelDefi("apercu", { semaine: "2026-W53" });
  await appelDefi("etat");
  expect(appels).toEqual(["apercu", "etat"]);
});
