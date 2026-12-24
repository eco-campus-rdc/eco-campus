import fs from "fs";
import path from "path";
import { construireBanque } from "./banque";
const R = require("./regles");

// La banque du serveur (api/_defi-banque.json) doit suivre les QCM des cours :
// MAJ_DEFI=1 CI=true npx react-scripts test --watchAll=false src/defi   (régénère le fichier)
const FICHIER = path.join(__dirname, "..", "..", "api", "_defi-banque.json");
const banque = construireBanque();

test("banque du serveur à jour (sinon : MAJ_DEFI=1 … test src/defi)", () => {
  const json = JSON.stringify(banque);
  if (process.env.MAJ_DEFI === "1") fs.writeFileSync(FICHIER, json);
  expect(fs.readFileSync(FICHIER, "utf8")).toBe(json);
});

test("chaque thème de la rotation a au moins 30 questions, un module libre et un lien vers ses leçons", () => {
  for (const id of R.ROTATION) {
    const t = banque.themes[id];
    expect(t).toBeTruthy();
    expect(t.questions.length).toBeGreaterThanOrEqual(30);
    expect(t.vue).toBeTruthy();
    expect(t.questions.some(q => q.libre)).toBe(true);
    t.questions.forEach(q => expect(q.cle).toBeTruthy());
    expect(new Set(t.questions.map(q => q.id)).size).toBe(t.questions.length);
  }
});

test("tirage : 10 questions du thème, modules variés, identique pour tous, propositions mélangées", () => {
  const t = banque.themes.FISC;
  const a = R.tirer(t, "2027-W03"), b = R.tirer(t, "2027-W03"), c = R.tirer(t, "2027-W04");
  expect(a).toHaveLength(10);
  expect(a).toEqual(b);
  expect(a.map(q => q.id)).not.toEqual(c.map(q => q.id));
  expect(new Set(a.map(q => q.m)).size).toBe(10);
  // la bonne réponse n'est pas toujours la première proposition
  expect(new Set(R.tirer(banque.themes.COMM, "2027-W05").map(q => q.b)).size).toBeGreaterThan(1);
  a.forEach(q => { const o = t.questions.find(x => x.id === q.id); expect(q.r[q.b]).toBe(o.r[o.b]); });
  // question écartée par l'administrateur : remplacée
  const d = R.tirer(t, "2027-W03", [a[0].id]);
  expect(d.map(q => q.id)).not.toContain(a[0].id);
  expect(d).toHaveLength(10);
  // essai public : 2 questions du module libre, hors du défi
  const e = R.exemples(t, "2027-W03", a.map(q => q.id));
  expect(e).toHaveLength(2);
  e.forEach(q => { expect(q.libre).toBe(true); expect(a.map(x => x.id)).not.toContain(q.id); });
  expect(Object.keys(R.sansReponse(a[0]))).toEqual(["id", "q", "r"]);
});
