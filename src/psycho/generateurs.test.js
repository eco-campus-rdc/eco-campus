import { GENERATEURS, generateursPour, genererQuestion, fmt } from "./generateurs";

const graine = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const NIV = ["facile", "moyen", "difficile", "tresdiff", "expert"];
const cle = o => JSON.stringify(o);

describe("Questions générées", () => {
  test("toutes catégories et tous niveaux : 4 options distinctes, bonne réponse présente, explication", () => {
    const ids = new Set();
    Object.keys(GENERATEURS).forEach(cat => NIV.forEach(niv => generateursPour(cat, niv).forEach(g => {
      const alea = graine(cat.length * 97 + niv.length * 13 + 1), R = { ent: (a, b) => a + Math.floor(alea() * (b - a + 1)), pick: t => t[Math.floor(alea() * t.length)], p: x => alea() < x };
      for (let i = 0; i < 300; i++) {
        const q = g.f(niv, R);
        expect(q.cat).toBe(cat); expect(q.niv).toBe(niv);
        expect(ids.has(q.id)).toBe(false); ids.add(q.id);
        expect(q.opts).toHaveLength(4);
        expect(new Set(q.opts.map(cle)).size).toBe(4);
        expect(q.a).toBeGreaterThanOrEqual(0); expect(q.a).toBeLessThan(4);
        q.opts.forEach(o => { const s = cle(o); expect(s).not.toMatch(/NaN|undefined|null|Infinity|−?-\d/); });
        expect(q.exp.length).toBeGreaterThan(10);
        expect(q.q).not.toMatch(/undefined|NaN/);
        if (g.dessine) expect(q.schema).toBeTruthy();
        if (q.schema && !["engrenages", "tableau", "barres"].includes(q.schema.t)) expect(cle(q.schema)).toContain("null"); // une case à trouver
        if (typeof q.opts[q.a] === "string" && /^\d/.test(q.opts[q.a]) && cat !== "meca" && !q.opts[q.a].endsWith(" %")) expect(q.exp).toContain(q.opts[q.a].replace(/ (FC|USD|%)$/, ""));
      }
    })));
  });

  test("règles vérifiées sur quelques familles", () => {
    for (let s = 1; s < 200; s++) {
      const r = genererQuestion("suites", "facile", { alea: graine(s) });
      const t = r.q.match(/: (.*), … \?/)[1].split(", ").map(Number), k = t[1] - t[0];
      expect(Number(r.opts[r.a])).toBe(t[4] + k);
      const d = genererQuestion("dominos", "moyen", { alea: graine(s) });
      const [h, b] = d.schema.items[3]; expect(d.opts[d.a].domino).toEqual([(h + 1) % 7, (b + 2) % 7]);
      const p = genererQuestion("num", "difficile", { alea: graine(s) });
      if (p.schema.t === "pyramide") { const base = p.schema.rangs[3]; const top = base[0] + 3 * base[1] + 3 * base[2] + base[3]; expect(Number(p.opts[p.a])).toBe(top); }
    }
  });

  test("raisonnement numérique : réponses recalculées depuis le tableau", () => {
    for (let s = 1; s < 300; s++) {
      const q = genererQuestion("rnum", "expert", { alea: graine(s) }), sc = q.schema;
      const bonne = q.opts[q.a];
      if (/variation/.test(q.q)) {
        const nom = sc.lignes.find(l => q.q.includes(l[0])); const p = (nom[2] - nom[1]) / nom[1] * 100;
        expect(bonne).toBe(`${p > 0 ? "+" : "−"}${Math.abs(p)} %`);
      } else if (/part du total/.test(q.q)) {
        const l = sc.lignes.find(x => q.q.includes(x[0])), T = sc.lignes[sc.lignes.length - 1][1];
        expect(bonne).toBe(`${l[1] / T * 100} %`);
      } else if (/plus forte progression/.test(q.q)) {
        const tx = sc.lignes.map(l => (l[2] - l[1]) / l[1]); expect(bonne).toBe(sc.lignes[tx.indexOf(Math.max(...tx))][0]);
      } else if (/taux de marge/.test(q.q)) {
        const tx = sc.lignes.map(l => l[2] / l[1]); expect(bonne).toBe(sc.lignes[tx.indexOf(Math.max(...tx))][0]);
      } else if (/2028/.test(q.q)) {
        const it = sc.items.find(x => q.q.includes(x[0])), p = Number(q.q.match(/de (\d+) %/)[1]);
        expect(bonne).toBe(fmt(Math.round(it[1] * (1 + p / 100) ** 2)));
      }
    }
  });

  test("entraînement « schémas » : générateurs dessinés seulement ; niveaux minimaux respectés", () => {
    expect(generateursPour("calc", "expert", true)).toHaveLength(0);
    expect(generateursPour("num", "facile").length).toBe(1);
    expect(generateursPour("meca", "expert").length).toBe(3);
    expect(genererQuestion("fr", "facile")).toBe(null);
    expect(fmt(1250000)).toBe("1 250 000");
    expect(generateursPour("rnum", "expert").length).toBe(5);
    expect(generateursPour("rnum", "moyen", true)).toHaveLength(0);
  });
});
