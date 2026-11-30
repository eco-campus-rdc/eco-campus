import { MODULES_COMMERCE, NB_Q_FINAL_COMMERCE } from "./modules";
import { SCENES_COMMERCE, SCENES_DOCS_COMMERCE } from "./Scenes";
import { SCHEMAS_MINES } from "../mines/Simulateur";
import { SCHEMAS_ETHIQUE } from "../ethique/Caricature";
import { SCHEMAS_SYS1 } from "../syscohada/Journal";
import { EXAMENS, elementsParcours, etatParcours, evaluer, PARCOURS, DOC } from "../attest/regles";
import { EXAMENS_FINAUX } from "../parcours/examens";
import { texteModuleCommerce } from "../audio/lecture";
import { FORMATIONS } from "../parcours/MesFormations";
import { OBJECTIFS } from "../parcours/objectifs";
import { OBJECTIFS_MODULES } from "../parcours/objectifsModules";
import { CFG_COMMERCE } from "./Commerce";

const KINDS = ["flux", "arbre", "tableau", "cartes", "chronologie", ...Object.keys(SCHEMAS_ETHIQUE), ...Object.keys(SCHEMAS_MINES), ...Object.keys(SCHEMAS_SYS1)];

test("6 modules, DC1 gratuit, alignés sur regles.js", () => {
  expect(MODULES_COMMERCE.map(m => m.id)).toEqual(["DC1", "DC2", "DC3", "DC4", "DC5", "DC6"]);
  expect(MODULES_COMMERCE.filter(m => m.libre).map(m => m.id)).toEqual(["DC1"]);
  expect(DOC).toEqual(MODULES_COMMERCE.map(m => [m.id, m.titre]));
  expect(CFG_COMMERCE).toMatchObject({ id: "COMM", libre: "DC1" });
  expect(CFG_COMMERCE.cle("DC3")).toBe("DC-DC3");
});

test("chaque module : essentiel, caricature animée, cas pratique, pièges, références, narration et 15 questions", () => {
  const titres = new Set(), scenes = new Set();
  for (const m of MODULES_COMMERCE) {
    expect(m.blocs[0].type).toBe("essentiel");
    expect(m.blocs.some(b => b.type === "pieges")).toBe(true);
    expect(m.blocs.find(b => b.type === "articles").refs.length).toBeGreaterThanOrEqual(2);
    m.blocs.filter(b => b.type === "schema").forEach(b => expect(KINDS).toContain(b.kind));
    const an = m.blocs.filter(b => b.kind === "animation");
    expect(an).toHaveLength(1);
    const sc = SCENES_COMMERCE[an[0].scene];
    expect(sc).toBeTruthy();
    scenes.add(an[0].scene);
    expect(an[0].etapes.length).toBeGreaterThanOrEqual(4);
    an[0].etapes.forEach((e, i) => {
      expect(e.texte.length).toBeGreaterThan(30);
      expect(e.t).toBeLessThan(sc.duree);
      if (i) expect(e.t - an[0].etapes[i - 1].t).toBeGreaterThanOrEqual(1);
    });
    // le dessin est une fonction pure du temps : rendu possible à chaque instant de la scène
    for (let t = 0; t <= sc.duree; t += 0.25) expect(sc.dessin(t)).toBeTruthy();
    const dil = m.blocs.filter(b => b.kind === "dilemme");
    expect(dil).toHaveLength(1);
    dil[0].options.forEach(o => { expect(o.pour).toBeTruthy(); expect(o.contre).toBeTruthy(); });
    expect(dil[0].piste).toBeTruthy();
    expect(m.narration.length).toBeGreaterThanOrEqual(5);
    expect(texteModuleCommerce(m).length).toBeGreaterThan(m.narration.length);
    expect(m.qcm).toHaveLength(15);
    m.qcm.forEach(q => {
      expect(q.r).toHaveLength(4); expect(new Set(q.r).size).toBe(4); expect(q.b).toBe(0); expect(q.e).toBeTruthy();
      expect(titres.has(q.q)).toBe(false); titres.add(q.q);
    });
    expect(OBJECTIFS_MODULES[m.id].length).toBeGreaterThanOrEqual(3);
  }
  expect([...scenes].sort()).toEqual([...SCENES_DOCS_COMMERCE].sort());
});

test("le cas chiffré est juste : cascade de la facture, avoir, virement", () => {
  const r = Math.round, brut = 50 * 60000, nc = r(brut * 0.95), nf = r(nc * 0.98), tva = r(nf * 0.16), ttc = nf + tva;
  expect([brut, nc, nf, tva, ttc]).toEqual([3000000, 2850000, 2793000, 446880, 3239880]);
  expect(r(100000 * 1.16)).toBe(116000);
  expect(ttc - 116000).toBe(3123880);
  const t = JSON.stringify(MODULES_COMMERCE);
  for (const k of ["3 000 000", "2 850 000", "2 793 000", "446 880", "3 239 880", "116 000", "3 123 880"]) expect(t).toContain(k);
});

test("les écritures sont équilibrées et la remise sur facture n'est pas comptabilisée", () => {
  const journaux = MODULES_COMMERCE.flatMap(m => m.blocs.filter(b => b.kind === "journal"));
  expect(journaux.length).toBeGreaterThanOrEqual(2);
  for (const j of journaux) for (const e of j.ecritures) {
    const d = e.lignes.reduce((a, l) => a + (l.d || 0), 0), c = e.lignes.reduce((a, l) => a + (l.cr || 0), 0);
    expect(d).toBe(c);
    expect(e.lignes.every(l => /^\d{3,4}$/.test(l.c) && l.l)).toBe(true);
  }
  const comptes = journaux.flatMap(j => j.ecritures.flatMap(e => e.lignes.map(l => l.c)));
  for (const c of ["411", "401", "701", "601", "4431", "4452", "673", "773", "7019", "6019", "521"]) expect(comptes).toContain(c);
  // 701 et 601 au net commercial (2 850 000), pas au brut
  const ligne = c => journaux.flatMap(j => j.ecritures.flatMap(e => e.lignes)).find(l => l.c === c);
  expect(ligne("701").cr).toBe(2850000); expect(ligne("601").d).toBe(2850000);
});

test("références : OHADA, AUDCIF, transport, TVA et facture normalisée", () => {
  const t = JSON.stringify(MODULES_COMMERCE);
  expect(t).toMatch(/15 décembre 2010/); expect(t).toMatch(/26 janvier 2017/); expect(t).toMatch(/22 mars 2003/);
  expect(t).toMatch(/10\/001 du 20 août 2010/); expect(t).toMatch(/23\/010 du 3 mars 2023/); expect(t).toMatch(/1er décembre 2025/);
  expect(t).toMatch(/dix ans/);
});

test("parcours certifiant : 6 modules d'1 h 30, examen final de 30 questions tiré des 90 QCM, présent dans Mes formations", () => {
  expect(PARCOURS.find(p => p.id === "COMM")).toMatchObject({ certificat: true, court: "Documents commerciaux" });
  expect(EXAMENS.COMM).toMatchObject({ cle: "DC-FINAL", nbQ: NB_Q_FINAL_COMMERCE, vue: "dcom", progressif: true });
  expect(elementsParcours("COMM", []).map(e => e.cle)).toEqual([...MODULES_COMMERCE.map(m => `DC-${m.id}`), "DC-FINAL"]);
  expect(EXAMENS_FINAUX.COMM.charger()).toHaveLength(90);
  const et = etatParcours("COMM", [], { scores: { "DC-DC1": { pct: 80 } } });
  expect(et.elements.map(e => e.ouvert).slice(0, 3)).toEqual([true, true, false]);
  expect(evaluer("COMM", [], {}).heures).toBeGreaterThan(9);
  expect(FORMATIONS.find(f => f.id === "COMM")).toMatchObject({ libre: "DC1" });
  expect(OBJECTIFS.COMM.competences.length).toBeGreaterThanOrEqual(6);
});
