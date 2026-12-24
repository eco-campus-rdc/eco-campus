import { melanger, ordreFixe, permuterOptions, tirerSerie } from "./serie";
import { PSY_VISUELS } from "./visuels";

// Générateur pseudo-aléatoire reproductible
const graine = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const q = { id: "x", opts: ["un", "deux", "trois", "quatre"], a: 2 };

describe("Séries psychotechniques : hasard et permutation des réponses", () => {
  test("permutation : même options, bonne réponse suivie, ordre changé", () => {
    for (let s = 1; s < 50; s++) {
      const p = permuterOptions(q, graine(s));
      expect([...p.opts].sort()).toEqual([...q.opts].sort());
      expect(p.opts[p.a]).toBe("trois");
      expect(p.opts).not.toEqual(q.opts);
    }
    expect(q.opts).toEqual(["un", "deux", "trois", "quatre"]); // la banque n'est pas modifiée
  });
  test("la bonne réponse change de place au fil des séries", () => {
    const places = new Set(Array.from({ length: 40 }, (_, s) => permuterOptions(q, graine(s + 1)).a));
    expect(places.size).toBeGreaterThanOrEqual(3);
  });
  test("réponses libres et options liées à une lettre : inchangées", () => {
    const libre = { id: "l", libre: true, a: "8" };
    expect(permuterOptions(libre)).toBe(libre);
    const intrus = PSY_VISUELS.find(x => x.id === "vi_f5");
    expect(ordreFixe(intrus)).toBe(true);
    expect(permuterOptions(intrus)).toBe(intrus);
    expect(ordreFixe({ opts: ["A", "B", "C", "D"] })).toBe(true);
    expect(ordreFixe(q)).toBe(false);
  });
  test("options dessinées permutées aussi", () => {
    const v = PSY_VISUELS.find(x => x.id === "vi_m4"), p = permuterOptions(v, graine(7));
    expect(JSON.stringify(p.opts[p.a])).toBe(JSON.stringify(v.opts[v.a]));
  });
  test("nouvelle série : questions de la série précédente évitées tant que la banque le permet", () => {
    const pool = Array.from({ length: 30 }, (_, i) => ({ id: `q${i}`, opts: ["a", "b", "c", "d"], a: 0 }));
    const s1 = tirerSerie(pool, 12, [], graine(3));
    expect(new Set(s1.map(x => x.id)).size).toBe(12);
    const s2 = tirerSerie(pool, 12, s1.map(x => x.id), graine(5));
    expect(s2.filter(x => s1.some(y => y.id === x.id))).toHaveLength(0);
    // banque trop petite : on complète avec des questions déjà vues
    const s3 = tirerSerie(pool.slice(0, 15), 12, s1.map(x => x.id), graine(9));
    expect(s3).toHaveLength(12);
    s3.forEach(x => expect(x.opts[x.a]).toBe("a"));
  });
  test("ordre des questions aléatoire", () => {
    const pool = Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, libre: true, a: "1" }));
    const ordres = new Set(Array.from({ length: 10 }, (_, s) => tirerSerie(pool, 10, [], graine(s + 11)).map(x => x.id).join()));
    expect(ordres.size).toBeGreaterThan(5);
    expect(melanger([1, 2, 3])).toHaveLength(3);
  });
});

describe("Séries équilibrées par matière", () => {
  const { tirerSerieEquilibree, quotas, MATIERES, matiereDe, bilanMatieres, fusionnerHistorique, versObjet } = require("./serie");
  const { genererQuestion } = require("./generateurs");
  const cats = ["suites", "fig", "dominos", "calc", "intel", "fr", "ang", "att", "meca", "num", "mat", "logv"];
  const pool = cats.flatMap(c => Array.from({ length: 4 }, (_, i) => ({ id: `${c}${i}`, cat: c, opts: ["a", "b", "c", "d"], a: 0 })));
  const gen = alea => c => genererQuestion(c, "moyen", { alea });
  const GEN = ["suites", "calc", "dominos", "num", "meca", "rnum"];

  test("chaque matière est représentée dès 10 questions ; pas de doublon", () => {
    for (let s = 1; s < 40; s++) {
      const alea = graine(s), serie = tirerSerieEquilibree(pool, 10, [], { generer: gen(alea), catsGenerees: GEN, alea });
      expect(serie).toHaveLength(10);
      expect(new Set(serie.map(x => x.id)).size).toBe(10);
      expect(new Set(serie.map(x => matiereDe(x.cat))).size).toBe(MATIERES.length);
      serie.forEach(x => expect(x.opts[x.a]).toBeDefined());
    }
  });
  test("quotas : total respecté, au moins un par matière", () => {
    const m = MATIERES.map((x, i) => ({ id: x.id, poids: i + 1 }));
    [10, 12, 15, 20].forEach(n => { const q = quotas(m, n, graine(n)); expect(Object.values(q).reduce((a, b) => a + b, 0)).toBe(n); Object.values(q).forEach(v => expect(v).toBeGreaterThanOrEqual(1)); });
    const q5 = quotas(m, 5, graine(2)); expect(Object.values(q5).reduce((a, b) => a + b, 0)).toBe(5);
  });
  test("questions déjà vues évitées ; banque épuisée → questions générées", () => {
    const alea = graine(4), vues = pool.map(x => x.id);
    const serie = tirerSerieEquilibree(pool, 20, vues, { generer: gen(alea), catsGenerees: GEN, alea });
    expect(serie).toHaveLength(20);
    const generees = serie.filter(x => x.gen);
    expect(generees.length).toBeGreaterThan(5);
    generees.forEach(x => expect(GEN).toContain(x.cat));
  });
  test("sans générateur et banque déjà vue : les plus anciennes d'abord", () => {
    const petit = [{ id: "fr0", cat: "fr", libre: true, a: "x" }, { id: "fr1", cat: "fr", libre: true, a: "x" }, { id: "fr2", cat: "fr", libre: true, a: "x" }];
    const serie = tirerSerieEquilibree(petit, 1, ["fr2", "fr0", "fr1"], { alea: graine(3) });
    expect(serie.map(x => x.id)).toEqual(["fr1"]);
  });
  test("historique : 60 dernières questions de la banque, générées exclues", () => {
    const h = fusionnerHistorique(["gen-calc-moyen-1", "a", "b"], ["c", "a"]);
    expect(h).toEqual(["a", "b", "c"]);
    expect(fusionnerHistorique(Array.from({ length: 80 }, (_, i) => `q${i}`))).toHaveLength(60);
  });
  test("bilan par matière", () => {
    const qs = [{ cat: "calc", a: 0 }, { cat: "calc", a: 1 }, { cat: "fr", a: 0 }, { cat: "num", a: 2 }];
    const b = bilanMatieres(qs, [0, 0, 0, 2], (q, r) => q.a === r);
    expect(b).toEqual([{ id: "suites", label: "Suites et schémas de nombres", bonnes: 1, total: 1 }, { id: "calcul", label: "Calcul et problèmes", bonnes: 1, total: 2 }, { id: "francais", label: "Français", bonnes: 1, total: 1 }]);
    expect(versObjet(b)).toEqual({ suites: [1, 1], calcul: [1, 2], francais: [1, 1] });
  });
});
