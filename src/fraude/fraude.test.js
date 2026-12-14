import { MODULES_FRAUDE, NIVEAUX_FRAUDE, NB_Q_FINAL_FRAUDE } from "./modules";
import { SCENES_FC } from "./Scenes";
import { SCHEMAS_ETHIQUE } from "../ethique/Caricature";
import { EXAMENS, elementsParcours, etatParcours, evaluer, PARCOURS, FC } from "../attest/regles";
import { EXAMENS_FINAUX } from "../parcours/examens";
import { texteModuleFraude } from "../audio/lecture";
import { FORMATIONS } from "../parcours/MesFormations";
import { OBJECTIFS } from "../parcours/objectifs";

const KINDS = ["flux", "arbre", "tableau", "cartes", "chronologie", ...Object.keys(SCHEMAS_ETHIQUE)];

test("7 modules en 4 niveaux (dans l'ordre), FC1 gratuit, alignés sur regles.js", () => {
  expect(MODULES_FRAUDE.map(m => m.id)).toEqual(["FC1", "FC2", "FC3", "FC4", "FC5", "FC6", "FC7"]);
  expect(MODULES_FRAUDE.map(m => m.niveau)).toEqual(["facile", "moyen", "moyen", "difficile", "difficile", "avance", "avance"]);
  expect(NIVEAUX_FRAUDE.map(n => n.label)).toEqual(["Facile", "Moyen", "Difficile", "Très avancé"]);
  expect(MODULES_FRAUDE.filter(m => m.libre).map(m => m.id)).toEqual(["FC1"]);
  expect(FC).toEqual(MODULES_FRAUDE.map(m => [m.id, m.titre]));
  MODULES_FRAUDE.forEach(m => expect(m.col).toBe(NIVEAUX_FRAUDE.find(n => n.id === m.niveau).col));
});

test("chaque module : essentiel, caricature, cas pratique, pièges, références, narration et 15 questions", () => {
  const titres = new Set(), scenes = new Set();
  for (const m of MODULES_FRAUDE) {
    expect(m.blocs[0].type).toBe("essentiel");
    expect(m.blocs.some(b => b.type === "pieges")).toBe(true);
    expect(m.blocs.find(b => b.type === "articles").refs.length).toBeGreaterThanOrEqual(2);
    m.blocs.filter(b => b.type === "schema").forEach(b => expect(KINDS).toContain(b.kind));
    const car = m.blocs.filter(b => b.kind === "caricature");
    expect(car).toHaveLength(1);
    expect(SCENES_FC).toContain(car[0].scene);
    expect(car[0].legende.length).toBeGreaterThan(40);
    scenes.add(car[0].scene);
    const dil = m.blocs.filter(b => b.kind === "dilemme");
    expect(dil).toHaveLength(1);
    expect(dil[0].options.length).toBeGreaterThanOrEqual(2);
    dil[0].options.forEach(o => { expect(o.pour).toBeTruthy(); expect(o.contre).toBeTruthy(); });
    expect(dil[0].piste).toBeTruthy();
    expect(m.narration.length).toBeGreaterThanOrEqual(5);
    expect(texteModuleFraude(m).length).toBeGreaterThan(m.narration.length);
    expect(m.qcm).toHaveLength(15);
    m.qcm.forEach(q => {
      expect(q.r).toHaveLength(4); expect(new Set(q.r).size).toBe(4); expect(q.b).toBe(0); expect(q.e).toBeTruthy();
      expect(titres.has(q.q)).toBe(false); titres.add(q.q);
    });
  }
  expect(scenes.size).toBe(7);
});

test("références : Code pénal (art. 147), loi 22/068 sur le blanchiment, Convention des Nations unies", () => {
  const t = JSON.stringify(MODULES_FRAUDE);
  expect(t).toMatch(/147/);
  expect(t).toMatch(/22\/068/);
  expect(t).toMatch(/Nations unies/);
});

test("parcours certifiant : 7 modules d'1 h, examen final de 30 questions tiré des 105 QCM, présent dans Mes formations", () => {
  expect(PARCOURS.find(p => p.id === "FRAUDE")).toMatchObject({ certificat: true, court: "Fraude et corruption" });
  expect(EXAMENS.FRAUDE).toMatchObject({ cle: "FC-FINAL", nbQ: NB_Q_FINAL_FRAUDE, vue: "fraude", progressif: true });
  expect(elementsParcours("FRAUDE", []).map(e => e.cle)).toEqual([...MODULES_FRAUDE.map(m => `FC-${m.id}`), "FC-FINAL"]);
  expect(evaluer("FRAUDE", [], {}).heures).toBe(8);
  expect(EXAMENS_FINAUX.FRAUDE.charger()).toHaveLength(105);
  const et = etatParcours("FRAUDE", [], { scores: { "FC-FC1": { pct: 80 } } });
  expect(et.elements.map(e => e.ouvert).slice(0, 3)).toEqual([true, true, false]);
  expect(FORMATIONS.find(f => f.id === "FRAUDE")).toMatchObject({ libre: "FC1" });
  expect(OBJECTIFS.FRAUDE.competences.length).toBeGreaterThanOrEqual(6);
});
