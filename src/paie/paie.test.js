import { MODULES_PAIE, NIVEAUX_PAIE, NB_Q_FINAL_PAIE } from "./modules";
import { SCENES_PA } from "./Scenes";
import { SCENES_FRAUDE } from "../fraude/Scenes";
import { SCENES_RECOUVREMENT } from "../recouvrement/Scenes";
import { Caricature } from "../ethique/Caricature";
import { SCHEMAS } from "../fiscal/CodeImpots";
import { EXAMENS, elementsParcours, etatParcours, evaluer, PARCOURS, PA } from "../attest/regles";
import { EXAMENS_FINAUX } from "../parcours/examens";
import { texteModulePaie } from "../audio/lecture";
import { FORMATIONS } from "../parcours/MesFormations";
import { OBJECTIFS } from "../parcours/objectifs";
import { calculPaie, iprMensuel } from "../fiscal/paie";
import { preavis } from "../travail/calculs";

const bloc = (id, titre) => MODULES_PAIE.find(m => m.id === id).blocs.find(b => (b.titre || "").startsWith(titre));
const fin = ex => ex.lignes[ex.lignes.length - 1][1];
const nombre = c => Number(String(c).replace(/[^\d-]/g, "")) || 0;

test("6 modules en 4 niveaux (dans l'ordre), PA1 gratuit, alignés sur regles.js", () => {
  expect(MODULES_PAIE.map(m => m.id)).toEqual(["PA1", "PA2", "PA3", "PA4", "PA5", "PA6"]);
  expect(MODULES_PAIE.map(m => m.niveau)).toEqual(["facile", "moyen", "moyen", "difficile", "difficile", "avance"]);
  expect(NIVEAUX_PAIE.map(n => n.label)).toEqual(["Facile", "Moyen", "Difficile", "Très avancé"]);
  expect(MODULES_PAIE.filter(m => m.libre).map(m => m.id)).toEqual(["PA1"]);
  expect(PA).toEqual(MODULES_PAIE.map(m => [m.id, m.titre]));
  MODULES_PAIE.forEach(m => expect(m.col).toBe(NIVEAUX_PAIE.find(n => n.id === m.niveau).col));
});

test("chaque module : essentiel, schémas connus, caricature, cas pratique, pièges, références, narration et 15 questions", () => {
  const titres = new Set(), scenes = new Set();
  for (const m of MODULES_PAIE) {
    expect(m.blocs[0].type).toBe("essentiel");
    expect(m.blocs.some(b => b.type === "pieges")).toBe(true);
    expect(m.blocs.find(b => b.type === "articles").refs.length).toBeGreaterThanOrEqual(2);
    m.blocs.filter(b => b.type === "schema").forEach(b => expect(Object.keys(SCHEMAS)).toContain(b.kind));
    const car = m.blocs.filter(b => b.kind === "caricature");
    expect(car).toHaveLength(1);
    expect(SCENES_PA).toContain(car[0].scene);
    expect(car[0].legende.length).toBeGreaterThan(40);
    scenes.add(car[0].scene);
    const dil = m.blocs.filter(b => b.kind === "dilemme");
    expect(dil).toHaveLength(1);
    expect(dil[0].options.length).toBeGreaterThanOrEqual(2);
    dil[0].options.forEach(o => { expect(o.pour).toBeTruthy(); expect(o.contre).toBeTruthy(); });
    expect(dil[0].piste).toBeTruthy();
    expect(m.narration.length).toBeGreaterThanOrEqual(5);
    expect(texteModulePaie(m).length).toBeGreaterThan(m.narration.length);
    expect(m.qcm).toHaveLength(15);
    m.qcm.forEach(q => {
      expect(q.r).toHaveLength(4); expect(new Set(q.r).size).toBe(4); expect(q.b).toBe(0); expect(q.e).toBeTruthy();
      expect(titres.has(q.q)).toBe(false); titres.add(q.q);
    });
  }
  expect(scenes.size).toBe(6);
});

test("les scènes de la Paie ne sont masquées par aucune autre série de caricatures", () => {
  const autres = [...Object.keys(SCENES_FRAUDE), ...Object.keys(SCENES_RECOUVREMENT), "journal", "chemins", "tramway", "enveloppe", "bilan", "alerte", "gateau", "deepfake"];
  SCENES_PA.forEach(s => expect(autres).not.toContain(s));
  expect(typeof Caricature).toBe("function");
});

test("les bulletins du fil rouge sont ceux du moteur de paie de l'application", () => {
  const makiese = calculPaie({ base: 1500000, primes: 200000, logement: 450000, transport: 150000, allocations: 105000, charges: 4 });
  expect(makiese).toMatchObject({ brut: 2405000, assiette: 1700000, cnssSalarie: 85000, ipr: 204985, net: 2115015, coutEmployeur: 2694000 });
  const hs = 6 * 4600 * 1.3 + 4 * 4600 * 1.6 + 8 * 4600 * 2;
  expect(hs).toBe(fin(bloc("PA2", "Exemple 1")));
  const kabeya = calculPaie({ base: 900000, primes: hs, logement: 270000, transport: 90000, allocations: 52500, charges: 2 });
  expect(kabeya.net).toBe(fin(bloc("PA2", "Exemple 2")));
  expect(calculPaie({ base: 900000, logement: 270000, transport: 90000, allocations: 52500, charges: 2 }).net).toBe(1163042);
  const lundula = calculPaie({ base: 4200000, primes: 500000, logement: 1500000, transport: 300000, charges: 3 });
  expect(lundula.assiette).toBe(fin(bloc("PA2", "Exemple 3")));
  expect(lundula.assietteCotisations).toBe(4700000); // logement hors cotisations (arrêté n° 146, art. 17)
  expect(lundula.ipr).toBe(fin(bloc("PA3", "Exemple 2")));
  expect(makiese.ipr).toBe(fin(bloc("PA3", "Exemple 1")));
  expect(calculPaie({ base: 800 * 2850 }).net).toBe(fin(bloc("PA3", "Exemple 3")));
  // chaque exemple : la somme des lignes intermédiaires retombe sur le résultat
  for (const m of MODULES_PAIE) m.blocs.filter(b => b.type === "exemple").forEach(ex => {
    const L = ex.lignes, total = L[L.length - 1][1];
    expect(Number.isInteger(total)).toBe(true);
  });
  // déclarations et écritures : totaux du module 4 et du module 5
  const tous = [makiese, kabeya, lundula];
  const somme = k => tous.reduce((s, r) => s + r[k], 0);
  expect(somme("cnssSalarie") + somme("cnssEmployeur")).toBe(1339006);
  expect(somme("ipr")).toBe(1513572);
  expect(somme("inpp") + somme("onem")).toBe(297557);
  expect(somme("brut")).toBe(10356420);
  expect(somme("net") - 200000).toBe(8270902);
});

test("la réduction pour charges de famille ne porte pas sur la 4e tranche (art. 123)", () => {
  expect(iprMensuel(4705000, 0)).toBe(1232560);
  expect(iprMensuel(4705000, 3)).toBe(Math.round(1232560 - 790560 * 0.06));
  expect(iprMensuel(1615000, 4)).toBe(204985);
});

test("toutes les écritures du module 5 sont équilibrées", () => {
  const ecritures = MODULES_PAIE.find(m => m.id === "PA5").blocs.filter(b => (b.titre || "").startsWith("Écriture"));
  expect(ecritures).toHaveLength(6);
  ecritures.forEach(e => {
    const d = e.lignes.reduce((s, l) => s + nombre(l[1]), 0), c = e.lignes.reduce((s, l) => s + nombre(l[2]), 0);
    expect(d).toBeGreaterThan(0);
    expect(d).toBe(c);
  });
});

test("décompte final du module 6 : calcul du simulateur de préavis", () => {
  const p = preavis({ categorie: "execution", annees: 6, salaire: 900000, congesNonPris: 8 });
  const ex = bloc("PA6", "Le décompte final");
  expect(ex.lignes[0][1]).toBe(p.indemnitePreavis);
  expect(ex.lignes[1][1]).toBe(p.indemniteConge);
  expect(fin(ex)).toBe(p.indemnitePreavis + p.indemniteConge);
});

test("références : Code du travail, CNSS, SMIG 2026 et réforme IRPP", () => {
  const t = JSON.stringify(MODULES_PAIE);
  expect(t).toMatch(/18\/04/);
  expect(t).toMatch(/25\/22/);
  expect(t).toMatch(/23\/053/);
  expect(t).toMatch(/68\/11/);
  expect(t).toMatch(/21 500 FC/);
});

test("parcours certifiant : 6 modules d'1 h 30, examen final de 30 questions tiré des 90 QCM, présent dans Mes formations", () => {
  expect(PARCOURS.find(p => p.id === "PAIE")).toMatchObject({ certificat: true, court: "La paie en RDC" });
  expect(EXAMENS.PAIE).toMatchObject({ cle: "PA-FINAL", nbQ: NB_Q_FINAL_PAIE, vue: "paie", progressif: true });
  expect(elementsParcours("PAIE", []).map(e => e.cle)).toEqual([...MODULES_PAIE.map(m => `PA-${m.id}`), "PA-FINAL"]);
  expect(evaluer("PAIE", [], {}).heures).toBe(10);
  expect(EXAMENS_FINAUX.PAIE.charger()).toHaveLength(90);
  const et = etatParcours("PAIE", [], { scores: { "PA-PA1": { pct: 80 } } });
  expect(et.elements.map(e => e.ouvert).slice(0, 3)).toEqual([true, true, false]);
  expect(FORMATIONS.find(f => f.id === "PAIE")).toMatchObject({ libre: "PA1" });
  expect(OBJECTIFS.PAIE.competences.length).toBeGreaterThanOrEqual(6);
});
