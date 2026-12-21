import { AVEC_DIAPORAMA, parcoursDeVue, nbModules, tuilesAdmin } from "./Tuiles";
import { FORMATIONS } from "./MesFormations";
import { GROUPES_ADMIN, PARCOURS_ADMIN } from "../nav/navigation";
import { CFG_COMMERCE } from "../commerce/Commerce";
import { CFG_GESTION } from "../gestion/Gestion";
import { CFG_MINES } from "../mines/Mines";
import { CFG_ETH } from "../ethique/Ethique";
import { CFG_FRAUDE } from "../fraude/Fraude";
import { CFG_DT } from "../travail/Travail";
import { CFG_PAIE } from "../paie/Paie";
import { CFG_IFRS } from "../ifrs/Ifrs";
import { CFG_EF } from "../eduf/Eduf";
import { CFG_SYS1 } from "../syscohada/SyscohadaN1";
import { CFG_BQ } from "../banque/Banque";
import { CFG_RECOUV } from "../recouvrement/Recouvrement";
import { CFG_SYC } from "../sycebnl/Sycebnl";
import { CFG_ANGLAIS } from "../anglais/Anglais";
import { CFG_ANGLAIS_FIN } from "../anglaisfin/AnglaisFinance";
import { CFG_FIN } from "../finance/FinanceEntreprise";
import { CFG_FISC } from "../fiscal/CodeImpots";

test("la mention « Diaporama » des tuiles suit la configuration des parcours", () => {
  const cfgs = [CFG_COMMERCE, CFG_GESTION, CFG_MINES, CFG_ETH, CFG_FRAUDE, CFG_DT, CFG_PAIE, CFG_IFRS, CFG_EF, CFG_SYS1, CFG_BQ, CFG_RECOUV, CFG_SYC, CFG_ANGLAIS, CFG_ANGLAIS_FIN, CFG_FIN, CFG_FISC];
  expect(cfgs.filter(c => c.diaporama).map(c => c.id).sort()).toEqual([...AVEC_DIAPORAMA].sort());
});

test("écran → parcours certifiant et nombre de modules", () => {
  expect(parcoursDeVue("dcom")).toBe("COMM");
  expect(parcoursDeVue("mods")).toBe("SYS-N1");
  expect(parcoursDeVue("ef")).toBeNull();
  expect(nbModules("GEST")).toBe(7);
  expect(nbModules("SYS-N1")).toBeGreaterThanOrEqual(12);
});

test("tuiles de la rubrique « Parcours métier » de l'administrateur", () => {
  const g = { vues: PARCOURS_ADMIN };
  // les parcours sont dans la rubrique « Contenus »
  PARCOURS_ADMIN.forEach(v => expect(GROUPES_ADMIN.find(x => x.k === "cont").vues).toContainEqual(v));
  const t = tuilesAdmin(g.vues, FORMATIONS, { dcom: 2 });
  expect(t.map(x => x.k)).toEqual(g.vues.map(v => v[0]));
  t.forEach(x => { expect(x.col).toMatch(/^#[0-9A-F]{6}$/i); expect(x.titre).toBeTruthy(); expect(x.sous).toBeTruthy(); });
  expect(t.find(x => x.k === "dcom")).toMatchObject({ col: FORMATIONS.find(f => f.id === "COMM").col, badge: 2, diaporama: true, sous: "6 modules · certifiant" });
  ["banq", "syc", "fin", "fisc"].forEach(k => expect(t.find(x => x.k === k).diaporama).toBe(true));
  expect(t.find(x => x.k === "ef").diaporama).toBe(false);
  expect(t.find(x => x.k === "parcs")).toMatchObject({ sous: "Ressource découverte", diaporama: false });
  // les deux niveaux SYSCOHADA en tête de la grille
  expect(t.slice(0, 2).map(x => x.k)).toEqual(["sysn1", "sysn2"]);
  expect(t[0]).toMatchObject({ diaporama: true, sous: `${nbModules("SYS-N1")} modules · certifiant` });
  expect(t[1]).toMatchObject({ diaporama: false, sous: `${nbModules("SYS-N2")} exercices · certifiant` });
});
