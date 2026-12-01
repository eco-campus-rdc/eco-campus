import { MODULES_GESTION, NB_Q_FINAL_GESTION } from "./modules";
import { SCENES_GESTION, SCENES_ADMIN_ENTREPRISES } from "./Scenes";
import { SCENES_COMMERCE } from "../commerce/Scenes";
import { SCENES_ANIMEES } from "../mines/Animation";
import { SCHEMAS_MINES } from "../mines/Simulateur";
import { SCHEMAS_ETHIQUE } from "../ethique/Caricature";
import { EXAMENS, elementsParcours, etatParcours, evaluer, PARCOURS, GES } from "../attest/regles";
import { EXAMENS_FINAUX } from "../parcours/examens";
import { texteModuleGestion } from "../audio/lecture";
import { FORMATIONS } from "../parcours/MesFormations";
import { OBJECTIFS } from "../parcours/objectifs";
import { OBJECTIFS_MODULES } from "../parcours/objectifsModules";
import { MODULES_COMMERCE } from "../commerce/modules";
import { CFG_GESTION } from "./Gestion";

const KINDS = ["flux", "arbre", "tableau", "cartes", "chronologie", ...Object.keys(SCHEMAS_ETHIQUE), ...Object.keys(SCHEMAS_MINES)];

test("7 modules, AE1 gratuit, alignés sur regles.js", () => {
  expect(MODULES_GESTION.map(m => m.id)).toEqual(["AE1", "AE2", "AE3", "AE4", "AE5", "AE6", "AE7"]);
  expect(MODULES_GESTION.filter(m => m.libre).map(m => m.id)).toEqual(["AE1"]);
  expect(GES).toEqual(MODULES_GESTION.map(m => [m.id, m.titre]));
  expect(CFG_GESTION).toMatchObject({ id: "GEST", libre: "AE1" });
  expect(CFG_GESTION.cle("AE4")).toBe("AE-AE4");
});

test("chaque module : essentiel, caricature animée, cas pratique, pièges, références, narration et 15 questions", () => {
  const titres = new Set(), scenes = new Set();
  for (const m of MODULES_GESTION) {
    expect(m.blocs[0].type).toBe("essentiel");
    expect(m.blocs.some(b => b.type === "pieges")).toBe(true);
    expect(m.blocs.find(b => b.type === "articles").refs.length).toBeGreaterThanOrEqual(2);
    m.blocs.filter(b => b.type === "schema").forEach(b => expect(KINDS).toContain(b.kind));
    const an = m.blocs.filter(b => b.kind === "animation");
    expect(an).toHaveLength(1);
    const sc = SCENES_GESTION[an[0].scene];
    expect(sc).toBeTruthy();
    scenes.add(an[0].scene);
    expect(an[0].etapes.length).toBeGreaterThanOrEqual(4);
    an[0].etapes.forEach((e, i) => {
      expect(e.texte.length).toBeGreaterThan(30);
      expect(e.t).toBeLessThan(sc.duree);
      if (i) expect(e.t - an[0].etapes[i - 1].t).toBeGreaterThanOrEqual(1);
    });
    for (let t = 0; t <= sc.duree; t += 0.25) expect(sc.dessin(t)).toBeTruthy();
    const dil = m.blocs.filter(b => b.kind === "dilemme");
    expect(dil).toHaveLength(1);
    dil[0].options.forEach(o => { expect(o.pour).toBeTruthy(); expect(o.contre).toBeTruthy(); });
    expect(dil[0].piste).toBeTruthy();
    expect(m.narration.length).toBeGreaterThanOrEqual(5);
    expect(texteModuleGestion(m).length).toBeGreaterThan(m.narration.length);
    expect(m.qcm).toHaveLength(15);
    m.qcm.forEach(q => {
      expect(q.r).toHaveLength(4); expect(new Set(q.r).size).toBe(4); expect(q.b).toBe(0); expect(q.e).toBeTruthy();
      expect(titres.has(q.q)).toBe(false); titres.add(q.q);
    });
    expect(OBJECTIFS_MODULES[m.id].length).toBeGreaterThanOrEqual(3);
  }
  expect([...scenes].sort()).toEqual([...SCENES_ADMIN_ENTREPRISES].sort());
});

test("scènes : aucun nom en double avec le Code minier ni les documents commerciaux", () => {
  const autres = new Set([...Object.keys(SCENES_ANIMEES), ...Object.keys(SCENES_COMMERCE)]);
  SCENES_ADMIN_ENTREPRISES.forEach(k => expect(autres.has(k)).toBe(false));
  // aucune question reprise d'un autre parcours récent
  const autresQ = new Set(MODULES_COMMERCE.flatMap(m => m.qcm.map(q => q.q)));
  MODULES_GESTION.forEach(m => m.qcm.forEach(q => expect(autresQ.has(q.q)).toBe(false)));
});

test("le cas chiffré est juste : prix, Pareto, budget et tableau de bord", () => {
  expect((500 - 400) / 500).toBe(0.2);
  expect((40 + 20) / 80).toBe(0.75);
  expect(40500000 - 45000000).toBe(-4500000);
  expect((40500000 - 45000000) / 45000000).toBe(-0.1);
  expect(40500000 - 24300000).toBe(16200000);
  expect(16200000 / 40500000).toBe(0.4);
  const t = JSON.stringify(MODULES_GESTION);
  for (const k of ["40 500 000", "45 000 000", "4 500 000", "16 200 000", "24 300 000", "75 %", "500 FC", "400 FC"]) expect(t).toContain(k);
});

test("références : OHADA, Code du travail et classiques du management", () => {
  const t = JSON.stringify(MODULES_GESTION);
  expect(t).toMatch(/30 janvier 2014/); expect(t).toMatch(/15 décembre 2010/); expect(t).toMatch(/015\/2002/); expect(t).toMatch(/16\/010/);
  for (const k of ["Fayol", "Maslow", "Herzberg", "Hersey", "Deming", "Ishikawa", "Pareto", "ISO 9001", "SMART", "PESTEL"]) expect(t).toContain(k);
});

test("parcours certifiant : 7 modules d'1 h 30, examen final de 30 questions tiré des 105 QCM, présent dans Mes formations", () => {
  expect(PARCOURS.find(p => p.id === "GEST")).toMatchObject({ certificat: true, court: "Administration des entreprises" });
  expect(EXAMENS.GEST).toMatchObject({ cle: "AE-FINAL", nbQ: NB_Q_FINAL_GESTION, vue: "gest", progressif: true });
  expect(elementsParcours("GEST", []).map(e => e.cle)).toEqual([...MODULES_GESTION.map(m => `AE-${m.id}`), "AE-FINAL"]);
  expect(EXAMENS_FINAUX.GEST.charger()).toHaveLength(105);
  const et = etatParcours("GEST", [], { scores: { "AE-AE1": { pct: 75 } } });
  expect(et.elements.map(e => e.ouvert).slice(0, 3)).toEqual([true, true, false]);
  expect(evaluer("GEST", [], {}).heures).toBeGreaterThan(10);
  expect(FORMATIONS.find(f => f.id === "GEST")).toMatchObject({ libre: "AE1" });
  expect(OBJECTIFS.GEST.competences.length).toBeGreaterThanOrEqual(6);
});
