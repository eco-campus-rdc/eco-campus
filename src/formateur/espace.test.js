const { resumeGroupe, statsModules, calculerCorrection } = require("./espace");

const MAINTENANT = Date.parse("2026-12-07T10:00:00Z");
const mods = [{ id: "m1", titre: "Module A", createdBy: "F", evalType: "open", openQ: [{ id: "OQ0", points: 10 }, { id: "OQ1", points: 5 }] }];

test("groupe : données limitées, accès et progression par parcours", () => {
  const users = [
    { uid: "a", nom: "Awa", mail: "a@x.cd", tel: "+243 1", activationCode: "EC-1", demandeRef: "REF", lastLogin: MAINTENANT - 86400000,
      abonnement: "actif", dateExpiration: "2027-01-01T00:00:00.000Z", scores: { "FISC-F1": { pct: 90 }, m1: { pct: 80 } }, progress: { m1: "done" }, createdAt: "1/12/2026" },
    { uid: "b", nom: "Ben", mail: "b@x.cd", lastLogin: MAINTENANT, createdAt: "6/12/2026" },
    { uid: "c", nom: "Fusionné", fusionneVers: "a" },
  ];
  const G = resumeGroupe(users, mods, { jours: 7 }, MAINTENANT);
  expect(G.map(m => m.uid)).toEqual(["b", "a"]);
  const a = G.find(m => m.uid === "a");
  expect(Object.keys(a).sort()).toEqual(["acces", "derniereConnexion", "mail", "modules", "nom", "parcours", "uid"]);
  expect(a.acces).toBe("abonne");
  expect(a.parcours).toEqual([expect.objectContaining({ id: "FISC", court: "Fiscalité RDC", nFaits: 1, moyenne: 90, reussite: false })]);
  expect(a.modules).toEqual([{ id: "m1", titre: "Module A", pct: 80, fait: true }]);
  expect(G.find(m => m.uid === "b").acces).toBe("essai");
});

test("statistiques des modules : agrégées, sans nom", () => {
  const r = statsModules(mods, [
    { uid: "a", scores: { m1: { pct: 85 } }, progress: { m1: "done" } },
    { uid: "b", scores: { m1: { pct: 60 } }, progress: { m1: "done" } },
    { uid: "c", progress: { m1: "lu" } },
    { uid: "d" },
  ]);
  expect(r).toEqual({ modules: [{ id: "m1", titre: "Module A", completes: 2, notes: 2, moyenne: 73, auDessus80: 1 }], nApprenants: 3, moyenne: 73 });
});

test("correction : seulement ses modules à questions ouvertes, notes plafonnées au barème du module", () => {
  const copie = { formateurUid: "F", modId: "m1", apprenantUid: "a", maxPoints: 1000, graded: false };
  expect(calculerCorrection({ copie, module: mods[0], formateurUid: "F", notes: { OQ0: 50, OQ1: "3", autre: 99 } }))
    .toEqual({ notes: { OQ0: 10, OQ1: 3 }, totalPoints: 13, maxPoints: 15, pct: 87 });
  // copie adressée à un autre formateur
  expect(calculerCorrection({ copie, module: mods[0], formateurUid: "G", notes: {} }).err).toBeTruthy();
  // copie forgée sur un parcours certifiant (module inexistant) ou un module d'un autre
  expect(calculerCorrection({ copie: { ...copie, modId: "FISC-F1" }, module: null, formateurUid: "F", notes: {} }).err).toBeTruthy();
  expect(calculerCorrection({ copie, module: { ...mods[0], createdBy: "X" }, formateurUid: "F", notes: {} }).err).toBeTruthy();
  expect(calculerCorrection({ copie, module: { ...mods[0], evalType: "qcm" }, formateurUid: "F", notes: {} }).err).toBeTruthy();
  expect(calculerCorrection({ copie: { ...copie, graded: true }, module: mods[0], formateurUid: "F", notes: {} }).err).toBeTruthy();
  // barème enregistré en texte (ancien format)
  expect(calculerCorrection({ copie, module: { ...mods[0], openQ: JSON.stringify(mods[0].openQ) }, formateurUid: "F", notes: { OQ0: 10, OQ1: 5 } }).pct).toBe(100);
});
