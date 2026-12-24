import { FORMATS, SECTIONS, tirerSection, resultatConcours, position, nbQuestions, dureeTotale } from "./concours";
import { PSY_VISUELS } from "./visuels";

const graine = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const banque = [...PSY_VISUELS, ...["fr", "logv", "ang", "intel", "calc", "suites"].flatMap(c => ["moyen", "difficile", "tresdiff", "expert"].flatMap(n => [0, 1, 2, 3].map(i => ({ id: `${c}-${n}-${i}`, cat: c, niv: n, opts: ["a", "b", "c", "d"], a: 0 }))))];

test("30 questions en 3 sections ; composition et niveaux respectés", () => {
  expect(nbQuestions).toBe(30);
  expect(dureeTotale("standard")).toBe(1740);
  Object.keys(FORMATS).forEach(f => SECTIONS.forEach((sec, k) => {
    const qs = tirerSection(sec, f, banque, [], graine(k + 3));
    expect(qs).toHaveLength(10);
    expect(new Set(qs.map(q => q.id)).size).toBe(10);
    qs.forEach(q => { expect(FORMATS[f].niveaux).toContain(q.niv); expect(sec.compo.map(c => c[0])).toContain(q.cat); });
    sec.compo.forEach(([cat, n]) => expect(qs.filter(q => q.cat === cat)).toHaveLength(n));
  }));
  const num = tirerSection(SECTIONS[0], "standard", banque, [], graine(9));
  expect(num.filter(q => q.cat === "rnum" && q.schema && ["tableau", "barres"].includes(q.schema.t))).toHaveLength(7);
});

test("questions déjà vues évitées", () => {
  const s1 = tirerSection(SECTIONS[1], "standard", banque, [], graine(2));
  const s2 = tirerSection(SECTIONS[1], "standard", banque, s1.map(q => q.id), graine(5));
  expect(s2.filter(q => s1.some(x => x.id === q.id))).toHaveLength(0);
});

test("résultat par section et position parmi les candidats", () => {
  const q = c => ({ cat: c, a: 0 });
  const r = resultatConcours([[q("rnum"), q("calc")], [q("fr")], [q("suites"), q("mat")]], [[0, 1], [0], [null, 0]], (x, v) => x.a === v);
  expect(r).toMatchObject({ score: 3, total: 5, pct: 60, parSection: { numerique: [1, 2], verbal: [1, 1], logique: [1, 2] } });
  expect(r.parMatiere).toEqual({ suites: [0, 1], figures: [1, 1], calcul: [0, 1], francais: [1, 1], numerique: [1, 1] });
  const rep = new Array(101).fill(0); rep[40] = 5; rep[60] = 2; rep[80] = 3;
  expect(position(rep, 60)).toEqual({ n: 10, mieuxQue: 60 });
  expect(position(rep, 90).mieuxQue).toBe(100);
  expect(position([], 50)).toEqual({ n: 0, mieuxQue: null });
});
