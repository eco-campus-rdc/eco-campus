import { MODULES_RECOUV, NIVEAUX_RECOUV, NB_Q_FINAL_RECOUV } from "./modules";
import { SCENES_RC } from "./Scenes";
import { SCHEMAS_ETHIQUE } from "../ethique/Caricature";
import { EXAMENS, elementsParcours, etatParcours, evaluer, PARCOURS, RC } from "../attest/regles";
import { EXAMENS_FINAUX } from "../parcours/examens";
import { texteModuleRecouv } from "../audio/lecture";
import { FORMATIONS } from "../parcours/MesFormations";
import { OBJECTIFS } from "../parcours/objectifs";

const KINDS = ["flux", "arbre", "tableau", "cartes", "chronologie", ...Object.keys(SCHEMAS_ETHIQUE)];

test("6 modules en 4 niveaux (dans l'ordre), RC1 gratuit, alignés sur regles.js", () => {
  expect(MODULES_RECOUV.map(m => m.id)).toEqual(["RC1", "RC2", "RC3", "RC4", "RC5", "RC6"]);
  expect(MODULES_RECOUV.map(m => m.niveau)).toEqual(["facile", "moyen", "moyen", "difficile", "difficile", "avance"]);
  expect(NIVEAUX_RECOUV.map(n => n.label)).toEqual(["Facile", "Moyen", "Difficile", "Très avancé"]);
  expect(MODULES_RECOUV.filter(m => m.libre).map(m => m.id)).toEqual(["RC1"]);
  expect(RC).toEqual(MODULES_RECOUV.map(m => [m.id, m.titre]));
  MODULES_RECOUV.forEach(m => expect(m.col).toBe(NIVEAUX_RECOUV.find(n => n.id === m.niveau).col));
});

test("chaque module : essentiel, caricature, cas pratique, pièges, références, narration et 15 questions", () => {
  const titres = new Set(), scenes = new Set();
  for (const m of MODULES_RECOUV) {
    expect(m.blocs[0].type).toBe("essentiel");
    expect(m.blocs.some(b => b.type === "pieges")).toBe(true);
    expect(m.blocs.find(b => b.type === "articles").refs.length).toBeGreaterThanOrEqual(2);
    m.blocs.filter(b => b.type === "schema").forEach(b => expect(KINDS).toContain(b.kind));
    const car = m.blocs.filter(b => b.kind === "caricature");
    expect(car).toHaveLength(1);
    expect(SCENES_RC).toContain(car[0].scene);
    expect(car[0].legende.length).toBeGreaterThan(40);
    scenes.add(car[0].scene);
    const dil = m.blocs.filter(b => b.kind === "dilemme");
    expect(dil).toHaveLength(1);
    expect(dil[0].options.length).toBeGreaterThanOrEqual(2);
    dil[0].options.forEach(o => { expect(o.pour).toBeTruthy(); expect(o.contre).toBeTruthy(); });
    expect(dil[0].piste).toBeTruthy();
    expect(m.narration.length).toBeGreaterThanOrEqual(5);
    expect(texteModuleRecouv(m).length).toBeGreaterThan(m.narration.length);
    expect(m.qcm).toHaveLength(15);
    m.qcm.forEach(q => {
      expect(q.r).toHaveLength(4); expect(new Set(q.r).size).toBe(4); expect(q.b).toBe(0); expect(q.e).toBeTruthy();
      expect(titres.has(q.q)).toBe(false); titres.add(q.q);
    });
  }
  expect(scenes.size).toBe(6);
});

test("références : AUPSRVE révisé en 2023 et Acte uniforme des sûretés de 2010", () => {
  const t = JSON.stringify(MODULES_RECOUV);
  expect(t).toMatch(/2023/);
  expect(t).toMatch(/15 décembre 2010/);
});

test("parcours certifiant : 6 modules d'1 h, examen final de 30 questions tiré des 90 QCM, présent dans Mes formations", () => {
  expect(PARCOURS.find(p => p.id === "RECOUV")).toMatchObject({ certificat: true, court: "Recouvrement des créances" });
  expect(EXAMENS.RECOUV).toMatchObject({ cle: "RC-FINAL", nbQ: NB_Q_FINAL_RECOUV, vue: "recouv", progressif: true });
  expect(elementsParcours("RECOUV", []).map(e => e.cle)).toEqual([...MODULES_RECOUV.map(m => `RC-${m.id}`), "RC-FINAL"]);
  expect(evaluer("RECOUV", [], {}).heures).toBe(7);
  expect(EXAMENS_FINAUX.RECOUV.charger()).toHaveLength(90);
  const et = etatParcours("RECOUV", [], { scores: { "RC-RC1": { pct: 80 } } });
  expect(et.elements.map(e => e.ouvert).slice(0, 3)).toEqual([true, true, false]);
  expect(FORMATIONS.find(f => f.id === "RECOUV")).toMatchObject({ libre: "RC1" });
  expect(OBJECTIFS.RECOUV.competences.length).toBeGreaterThanOrEqual(6);
});
