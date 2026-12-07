import { champsRemiseAZero, parcoursCommence, demanderOuverture, lireOuverture, lirePosition, ecrirePosition, nettoyerAppareil } from "./reprise";
import { PARCOURS, elementsParcours } from "../attest/regles";
import { prochaineEtape } from "./MesFormations";
import { etatParcours, evaluer } from "../attest/regles";

const ifrs = elementsParcours("IFRS", []), fisc = elementsParcours("FISC", []);
const final = ifrs[ifrs.length - 1];
const user = {
  scores: { [ifrs[0].cle]: { pct: 90 }, [ifrs[1].cle]: { pct: 40 }, [final.cle]: { pct: 80 }, [fisc[0].cle]: { pct: 75 } },
  progress: { [`LU-${ifrs[0].cle}`]: "lu", [`LU-${ifrs[2].cle}`]: "lu", [`ESSAIS-${ifrs[1].cle}`]: [{ pct: 40, date: "2026-12-01T00:00:00Z" }],
    [`EXAM-${final.cle}`]: { total: 1, echecs: 0 }, [`LU-${fisc[0].cle}`]: "lu" },
};

test("remise à zéro : notes, lectures et état du seul parcours visé ; historique et délais d'examen conservés", () => {
  const ch = champsRemiseAZero("IFRS", user);
  expect(ch.sort()).toEqual([`scores.${ifrs[0].cle}`, `scores.${ifrs[1].cle}`, `scores.${final.cle}`, `progress.LU-${ifrs[0].cle}`, `progress.LU-${ifrs[2].cle}`].sort());
  expect(ch.some(c => c.includes("ESSAIS-") || c.includes("EXAM-") || c.includes(fisc[0].cle))).toBe(false);
  expect(champsRemiseAZero("IFRS", {})).toEqual([]);
});

test("toutes les clés des parcours sont des chemins de champ Firestore valides", () => {
  PARCOURS.forEach(p => elementsParcours(p.id, []).forEach(e => expect(e.cle).toMatch(/^[A-Za-z0-9_-]+$/)));
});

test("parcours commencé : note, élément terminé ou leçon lue", () => {
  expect(parcoursCommence("IFRS", user)).toBe(true);
  expect(parcoursCommence("BANQUE", user)).toBe(false);
  expect(parcoursCommence("BANQUE", { progress: { [`LU-${elementsParcours("BANQUE", [])[0].cle}`]: "lu" } })).toBe(true);
  expect(parcoursCommence("IFRS", null)).toBe(false);
});

test("Mes formations indique le module à rouvrir", () => {
  const u = { scores: { [ifrs[0].cle]: { pct: 90 } } };
  const e = prochaineEtape("IFRS", etatParcours("IFRS", [], u), evaluer("IFRS", [], u));
  expect(e.cle).toBe(ifrs[1].cle);
  expect(e.lib).toMatch(/^Continuer/);
});

test("ouverture demandée : lue une seule fois", () => {
  demanderOuverture(ifrs[1].cle);
  expect(lireOuverture()).toBe(ifrs[1].cle);
  expect(lireOuverture()).toBe(null);
});

test("position du diaporama : gardée en cours de route, oubliée au début, à la fin et à la remise à zéro", () => {
  const c = ifrs[0].cle;
  ecrirePosition(c, 4, 12); expect(lirePosition(c)).toBe(4);
  ecrirePosition(c, 11, 12); expect(lirePosition(c)).toBe(0);
  ecrirePosition(c, 3, 12); ecrirePosition(c, 0, 12); expect(lirePosition(c)).toBe(0);
  ecrirePosition(c, 5, 12); nettoyerAppareil("IFRS", "u1"); expect(lirePosition(c)).toBe(0);
  localStorage.setItem("ec_jrn_ZAO_u1", "{}"); localStorage.setItem("ec_jrn_ZAO_u2", "{}");
  nettoyerAppareil("SYS-N2", "u1");
  expect(localStorage.getItem("ec_jrn_ZAO_u1")).toBe(null);
  expect(localStorage.getItem("ec_jrn_ZAO_u2")).toBe("{}");
});
