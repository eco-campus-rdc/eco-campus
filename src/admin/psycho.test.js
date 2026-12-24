import { resumePsycho, csvPsycho, familleTest } from "./psycho";

const M = Date.parse("2026-12-07T12:00:00Z"), J = 86400000;
const S = [
  { id: "1", uid: "a", nom: "Awa", mail: "a@x.cd", niveau: "facile", niveauLabel: "Facile", score: 8, total: 10, pct: 80, dureeUtilisee: 125, ts: { seconds: (M - 2 * J) / 1000 } },
  { id: "2", uid: "a", nom: "Awa", mail: "a@x.cd", niveau: "carte-moyen", niveauLabel: "Puzzle carte RDC · Moyen", score: 20, total: 26, pct: 60, erreurs: 4, ts: { toMillis: () => M - 10 * J } },
  { id: "3", uid: "b", nom: "Ben", mail: "b@x.cd", niveau: "facile", niveauLabel: "Facile", score: 5, total: 10, pct: 50, ts: M - 40 * J },
  { id: "4", uid: "adm", nom: "Admin", niveau: "facile", niveauLabel: "Facile", pct: 100, ts: M },
];

test("familles de tests", () => {
  expect(["facile", "schemas-moyen", "carte-facile", "ou-tresdiff"].map(familleTest)).toEqual(["Test mixte", "Suites et schémas", "Puzzle de la carte", "Où se trouve ?"]);
});

test("résumé : par personne, par test, périodes, administrateur exclu", () => {
  const R = resumePsycho(S, { exclus: ["adm"], maintenant: M });
  expect(R.total).toBe(3);
  expect(R.moyenne).toBe(63);
  expect(R.reussite).toBe(33);
  expect(R.j7).toEqual({ tests: 1, personnes: 1 });
  expect(R.j30).toEqual({ tests: 2, personnes: 1 });
  expect(R.personnes.map(p => [p.uid, p.n, p.meilleur, p.moyenne])).toEqual([["a", 2, 80, 70], ["b", 1, 50, 50]]);
  expect(R.parTest).toEqual([
    { famille: "Test mixte", label: "Facile", n: 2, personnes: 2, moyenne: 65, reussite: 50 },
    { famille: "Puzzle de la carte", label: "Puzzle carte RDC · Moyen", n: 1, personnes: 1, moyenne: 60, reussite: 0 },
  ]);
});

test("export CSV lisible par Excel", () => {
  const csv = csvPsycho(resumePsycho(S, { exclus: ["adm"], maintenant: M }));
  const lignes = csv.replace(/^﻿/, "").split("\r\n");
  expect(lignes).toHaveLength(4);
  expect(lignes[0]).toMatch(/^Date;Nom;E-mail;Type de test/);
  expect(lignes[1]).toContain(";Awa;a@x.cd;Test mixte;Facile;8;10;80;oui;;2 min 05 s");
});

test("l'écran s'affiche avec et sans résultats", () => {
  const React = require("react"), { renderToStaticMarkup } = require("react-dom/server");
  const Psychotechnique = require("./Psychotechnique").default;
  const K = new Proxy({}, { get: () => "#000" });
  const html = renderToStaticMarkup(React.createElement(Psychotechnique, { K, mob: true, scores: S, exclus: ["adm"] }));
  expect(html).toContain("Tests psychotechniques");
  expect(html).toContain("Puzzle carte RDC · Moyen");
  expect(html).toContain("Awa");
  expect(renderToStaticMarkup(React.createElement(Psychotechnique, { K, mob: false, scores: [] }))).toContain("Aucun test passé");
});

test("réussite par matière, de la moins réussie à la mieux réussie", () => {
  const R = resumePsycho([
    { uid: "a", pct: 50, niveau: "facile", parMatiere: { calcul: [1, 2], francais: [2, 2] } },
    { uid: "b", pct: 70, niveau: "moyen", parMatiere: { calcul: [0, 2] } },
    { uid: "c", pct: 80, niveau: "carte-facile" },
  ]);
  expect(R.parMatiere.map(m => [m.id, m.bonnes, m.total, m.pct, m.tests])).toEqual([["calcul", 1, 4, 25, 2], ["francais", 2, 2, 100, 1]]);
});
