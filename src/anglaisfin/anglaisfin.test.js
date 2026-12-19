import { MODULES_ANGLAIS_FIN, PLAN_ANGLAIS_FIN } from "./modules";
import { SCHEMAS } from "../fiscal/CodeImpots";
import PLAN from "../ef/syscohada/plan.json";

const COMPTES = Object.fromEntries(PLAN);
const sansAccents = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").replace(/\./g, "").toLowerCase();
const APF1 = MODULES_ANGLAIS_FIN[0];
const bloc = titre => APF1.blocs.find(b => (b.titre || "").startsWith(titre));

test("plan du parcours en 6 modules ; APF1 rédigé, gratuit, aligné sur le plan", () => {
  expect(PLAN_ANGLAIS_FIN.map(([id]) => id)).toEqual(["APF1", "APF2", "APF3", "APF4", "APF5", "APF6"]);
  expect(MODULES_ANGLAIS_FIN.map(m => [m.id, m.titre])).toEqual(PLAN_ANGLAIS_FIN.slice(0, MODULES_ANGLAIS_FIN.length));
  expect(APF1.libre).toBe(true);
  expect(APF1.objectifs).toHaveLength(3);
});

test("leçon : essentiel en tête, schémas connus de l'application, cas pratique, pièges, références et narration", () => {
  for (const m of MODULES_ANGLAIS_FIN) {
    expect(m.blocs[0].type).toBe("essentiel");
    m.blocs.filter(b => b.type === "schema").forEach(b => expect(SCHEMAS[b.kind]).toBeTruthy());
    expect(m.blocs.filter(b => b.kind === "dilemme")).toHaveLength(1);
    m.blocs.filter(b => b.kind === "dilemme")[0].options.forEach(o => { expect(o.pour).toBeTruthy(); expect(o.contre).toBeTruthy(); });
    expect(m.blocs.some(b => b.type === "pieges")).toBe(true);
    expect(m.blocs.find(b => b.type === "articles").refs.length).toBeGreaterThanOrEqual(2);
    expect(m.narration.length).toBeGreaterThanOrEqual(5);
    m.blocs.filter(b => b.kind === "tableau").forEach(b => b.lignes.forEach(l => expect(l).toHaveLength(b.entetes.length)));
  }
});

test("table de correspondance : chaque compte existe dans le plan SYSCOHADA avec cet intitulé", () => {
  const t = bloc("Table de correspondance");
  expect(t.lignes).toHaveLength(26);
  t.lignes.filter(([c]) => /^\d+$/.test(c)).forEach(([c, lib]) => {
    expect(COMPTES[c]).toBeTruthy();
    expect(sansAccents(COMPTES[c])).toContain(sansAccents(lib));
  });
});

test("écritures de fin d'année : comptes du plan SYSCOHADA, débit = crédit", () => {
  const j = APF1.blocs.find(b => b.kind === "journal");
  expect(j.ecritures).toHaveLength(3);
  j.ecritures.forEach(e => {
    const d = e.lignes.reduce((s, l) => s + (l.d || 0), 0), cr = e.lignes.reduce((s, l) => s + (l.cr || 0), 0);
    expect(d).toBe(cr);
    e.lignes.forEach(l => expect(COMPTES[l.c]).toBeTruthy());
  });
  // TVA récupérable sur la facture non parvenue : 16 %
  expect(j.ecritures[0].lignes[1].d).toBe(j.ecritures[0].lignes[0].d * 0.16);
});

test("jeu des paires : 8 paires distinctes avec sa propre consigne", () => {
  const p = APF1.blocs.find(b => b.kind === "memoire");
  expect(p.paires).toHaveLength(8);
  expect(new Set(p.paires.map(([en]) => en)).size).toBe(8);
  expect(new Set(p.paires.map(([, fr]) => fr)).size).toBe(8);
  expect(p.consigne).toMatch(/SYSCOHADA/);
});

test("QCM : 15 questions, 4 choix distincts, bonne réponse en premier, explication", () => {
  const titres = new Set();
  MODULES_ANGLAIS_FIN.forEach(m => {
    expect(m.qcm).toHaveLength(15);
    m.qcm.forEach(q => {
      expect(q.r).toHaveLength(4); expect(new Set(q.r).size).toBe(4); expect(q.b).toBe(0); expect(q.e).toBeTruthy();
      expect(titres.has(q.q)).toBe(false); titres.add(q.q);
    });
  });
});
