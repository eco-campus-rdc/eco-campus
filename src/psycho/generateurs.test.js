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
        if (q.schema && q.schema.t !== "engrenages") expect(cle(q.schema)).toContain("null"); // une case à trouver
        if (typeof q.opts[q.a] === "string" && /^\d/.test(q.opts[q.a]) && cat !== "meca") expect(q.exp).toContain(q.opts[q.a].replace(/ (FC|USD|%)$/, ""));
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

  test("entraînement « schémas » : générateurs dessinés seulement ; niveaux minimaux respectés", () => {
    expect(generateursPour("calc", "expert", true)).toHaveLength(0);
    expect(generateursPour("num", "facile").length).toBe(1);
    expect(generateursPour("meca", "expert").length).toBe(3);
    expect(genererQuestion("fr", "facile")).toBe(null);
    expect(fmt(1250000)).toBe("1 250 000");
  });
});
