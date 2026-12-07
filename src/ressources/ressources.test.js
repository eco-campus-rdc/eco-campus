import fs from "fs";
import path from "path";
import { RESSOURCES, TOUTES_RESSOURCES, ressourcesDe, urlRessource } from "./ressources";
import { MODULES_SYS1 } from "../syscohada/modules";
import { MODULES_GESTION } from "../gestion/modules";
import { MODULES_FISC } from "../fiscal/modules";
import { MODULES_FIN } from "../finance/modules";
import { MODULES_COMMERCE } from "../commerce/modules";

test("chaque ressource existe dans public/ressources", () => {
  for (const r of TOUTES_RESSOURCES) {
    expect(fs.existsSync(path.join(__dirname, "../../public", urlRessource(r)))).toBe(true);
  }
});

test("chaque clé désigne un module existant", () => {
  const ids = { "SYS-N1": MODULES_SYS1, GEST: MODULES_GESTION, FISC: MODULES_FISC, FIN: MODULES_FIN, COMM: MODULES_COMMERCE };
  for (const k of Object.keys(RESSOURCES)) {
    const [p, m] = k.split(":");
    expect(ids[p].map(x => x.id)).toContain(m);
  }
  expect(ressourcesDe("FISC", "F12")[0].fichier).toMatch(/TVA/);
  expect(ressourcesDe("FISC", "F1")).toEqual([]);
});

test("catalogue : chaque modèle indique ses modules, ouvrables directement", () => {
  const { TOUTES_RESSOURCES, emplacementsDe } = require("./ressources");
  TOUTES_RESSOURCES.forEach(r => {
    const L = emplacementsDe(r);
    expect(L.length).toBeGreaterThan(0);
    L.forEach(x => { expect(x.vue).toBeTruthy(); expect(x.cle).toBeTruthy(); expect(x.titre).not.toBe(""); });
  });
  const tva = TOUTES_RESSOURCES.find(r => /TVA/.test(r.titre));
  expect(emplacementsDe(tva)).toEqual([expect.objectContaining({ parcours: "FISC", module: "F12", court: "Fiscalité RDC", vue: "fisc", cle: "FISC-F12" })]);
});

test("documents commerciaux : réception (DC3) et rapprochement à trois voies (DC6)", () => {
  expect(ressourcesDe("COMM", "DC3").map(r => r.fichier)).toEqual(["eco-campus-DC3-bon-livraison-reception.xlsx"]);
  expect(ressourcesDe("COMM", "DC6")[0].fichier).toBe("eco-campus-DC6-rapprochement-trois-voies.xlsx");
});
