import { cleEssais, nouvelEssai, essaisDe, resumeEssais, libelleCle, apprenantsEnDifficulte, PREFIXE_ESSAIS } from "./essais";
import { MODULES_COMMERCE } from "../commerce/modules";

const e = (pct, d) => ({ pct, date: `2026-12-0${d}T10:00:00.000Z` });

test("clé et nouvelle tentative", () => {
  expect(cleEssais("DC-DC1")).toBe("ESSAIS-DC-DC1");
  expect(nouvelEssai(73.4, new Date("2026-12-01T09:00:00Z"))).toEqual({ pct: 73, date: "2026-12-01T09:00:00.000Z" });
});

test("tentatives triées par date, valeurs invalides ignorées", () => {
  const progress = { "ESSAIS-DC-DC1": [e(80, 3), e(40, 1), null, e(60, 2)], "LU-DC-DC1": "lu", "DC-DC1": "done" };
  expect(essaisDe(progress, "DC-DC1").map(x => x.pct)).toEqual([40, 60, 80]);
  expect(essaisDe(progress, "DC-DC2")).toEqual([]);
  expect(essaisDe({ "ESSAIS-X": "lu" }, "X")).toEqual([]);
  expect(essaisDe(undefined, "X")).toEqual([]);
});

test("résumé : meilleur, dernier, progression", () => {
  const r = resumeEssais([e(40, 1), e(60, 2), e(80, 3), e(70, 4)], 3);
  expect(r).toMatchObject({ n: 4, meilleur: 80, dernier: 70, premier: 40, gain: 40 });
  expect(r.recents.map(x => x.pct)).toEqual([60, 80, 70]);
  expect(resumeEssais([])).toBeNull();
});

test("libellé des clés de score des parcours certifiants", () => {
  expect(libelleCle("DC-DC1")).toEqual({ parcours: "Documents commerciaux", titre: `DC1 · ${MODULES_COMMERCE[0].titre}` });
  expect(libelleCle("DC-FINAL").titre).toMatch(/Examen final/);
  expect(libelleCle("INCONNU")).toEqual({ parcours: "", titre: "INCONNU" });
});

test("apprenants qui bloquent : 3 tentatives ou plus sans réussite", () => {
  const users = [
    { uid: "a", nom: "Awa", progress: { "ESSAIS-DC-DC1": [e(40, 1), e(50, 2), e(60, 3)] } },                       // bloque
    { uid: "b", nom: "Bola", progress: { "ESSAIS-DC-DC1": [e(40, 1), e(50, 2), e(80, 3)] } },                      // a réussi
    { uid: "c", nom: "Cedi", progress: { "ESSAIS-DC-DC2": [e(30, 1), e(50, 2)] } },                                // 2 tentatives
    { uid: "d", nom: "Dina", progress: { "ESSAIS-AE-AE1": [e(20, 1), e(30, 2), e(40, 3), e(50, 4)] } },            // bloque, 4 tentatives
    { uid: "e", nom: "Eli", progress: { "ESSAIS-DC-DC3": [e(40, 1), e(50, 2), e(60, 3)] }, scores: { "DC-DC3": { pct: 75 } } }, // réussi (ancien score)
  ];
  const l = apprenantsEnDifficulte(users);
  expect(l.map(x => [x.uid, x.cle, x.n, x.meilleur])).toEqual([["d", "AE-AE1", 4, 50], ["a", "DC-DC1", 3, 60]]);
  expect(l[0]).toMatchObject({ parcours: "Administration des entreprises", nom: "Dina" });
  expect(apprenantsEnDifficulte(users, { min: 2 }).map(x => x.uid)).toEqual(["d", "a", "c"]);
  expect(PREFIXE_ESSAIS).toBe("ESSAIS-");
});
