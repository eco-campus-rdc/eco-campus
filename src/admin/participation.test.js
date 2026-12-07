import { participation, csvParticipation } from "./participation";
import { PARCOURS, elementsParcours, EXAMENS } from "../attest/regles";

const MAINT = Date.parse("2026-12-07T12:00:00Z");
const ifrs = elementsParcours("IFRS", []), fisc = elementsParcours("FISC", []);
const sc = pct => ({ s: pct, t: 100, pct });

const users = [
  { uid: "a", mail: "a@x.cd", scores: { [ifrs[0].cle]: sc(90), [ifrs[1].cle]: sc(80), [fisc[0].cle]: sc(60) },
    progress: { [`ESSAIS-${ifrs[1].cle}`]: [{ pct: 80, date: "2026-12-05T10:00:00Z" }] } },
  { uid: "b", mail: "b@x.cd", scores: { [ifrs[0].cle]: sc(75) } },
  { uid: "c", mail: "c@x.cd", scores: Object.fromEntries(ifrs.map(e => [e.cle, sc(85)])) },
  { uid: "d", mail: "d@x.cd" },
  { uid: "adm", mail: "admin@accessplus.com", scores: { [fisc[0].cle]: sc(100) } },
  { uid: "f", mail: "f@x.cd", role: "formateur", scores: { [fisc[0].cle]: sc(100) } },
  { uid: "old", mail: "a@x.cd", fusionneVers: "a", scores: { [fisc[0].cle]: sc(100) } },
];

test("participation : apprenants, taux, classement et exclusions", () => {
  const R = participation(users, { exclus: ["admin@accessplus.com"], maintenant: MAINT });
  expect(R.apprenants).toBe(4);
  expect(R.participants).toBe(3);
  expect(R.taux).toBe(75);
  expect(R.parcours).toHaveLength(PARCOURS.length);
  const [premier, second] = R.parcours;
  expect(premier).toMatchObject({ id: "IFRS", participants: 3, taux: 75, termines: 1, reussis: 1 });
  expect(second).toMatchObject({ id: "FISC", participants: 1, taux: 25, termines: 0, reussis: 0 });
  expect(R.parcours.filter(p => p.participants === 0)).toHaveLength(PARCOURS.length - 2);
  expect(R.parcoursParParticipant).toBe(1.3);
  expect(R.actifs30).toBe(1);
  expect(premier.actifs30).toBe(1);
});

test("entonnoir et décrochage", () => {
  const ifrsR = participation(users, { maintenant: MAINT, exclus: ["admin@accessplus.com"] }).parcours.find(p => p.id === "IFRS");
  expect(ifrsR.etapes.map(e => e.faits).slice(0, 3)).toEqual([3, 2, 1]);
  expect(ifrsR.etapes).toHaveLength(ifrs.length);
  expect(ifrsR.etapes[ifrsR.etapes.length - 1].final).toBe(!!EXAMENS.IFRS);
  expect(ifrsR.decrochage).toMatchObject({ perte: 1, apres: ifrs[0].titre, avant: ifrs[1].titre });
  expect(ifrsR.progression).toBeGreaterThan(0);
});

test("modules les plus et les moins suivis, jamais commencés", () => {
  const R = participation(users, { exclus: ["admin@accessplus.com"], maintenant: MAINT });
  expect(R.plusSuivis[0]).toMatchObject({ cle: ifrs[0].cle, apprenants: 3 });
  expect(R.plusSuivis.length).toBeLessThanOrEqual(5);
  const ouverts = ifrs.filter(e => !e.final).length + 1;
  expect(R.nModules - R.jamais.length).toBe(ouverts);
  expect(R.moinsSuivis.every(m => m.apprenants > 0)).toBe(true);
  expect(R.moinsSuivis[0].apprenants).toBeLessThanOrEqual(R.moinsSuivis[R.moinsSuivis.length - 1].apprenants);
});

test("sans apprenants : aucun calcul ne casse", () => {
  const R = participation([], {});
  expect(R).toMatchObject({ apprenants: 0, participants: 0, taux: 0, achevement: null, parcoursParParticipant: null, plusSuivis: [], moinsSuivis: [] });
  expect(csvParticipation(R).startsWith("﻿Parcours;")).toBe(true);
});

test("export CSV : une ligne par parcours puis par élément", () => {
  const R = participation(users, { exclus: ["admin@accessplus.com"], maintenant: MAINT });
  const lignes = csvParticipation(R).split("\r\n");
  expect(lignes[1].startsWith("IFRS;3;75;")).toBe(true);
  expect(lignes.filter(l => l.startsWith("Élément;"))).toHaveLength(1);
});
