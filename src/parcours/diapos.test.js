import { construireDiapos, decouper, progression } from "./diapos";
import { MODULES_COMMERCE } from "../commerce/modules";
import { MODULES_GESTION } from "../gestion/modules";
import { OBJECTIFS_MODULES } from "./objectifsModules";
import { CFG_COMMERCE } from "../commerce/Commerce";
import { CFG_GESTION } from "../gestion/Gestion";
import { CFG_DT } from "../travail/Travail";
import { CFG_PAIE } from "../paie/Paie";
import { CFG_MINES } from "../mines/Mines";
import { CFG_ETH } from "../ethique/Ethique";
import { CFG_FRAUDE } from "../fraude/Fraude";
import { CFG_IFRS } from "../ifrs/Ifrs";
import { CFG_EF } from "../eduf/Eduf";
import { CFG_SYS1 } from "../syscohada/SyscohadaN1";
import { CFG_BQ } from "../banque/Banque";
import { CFG_RECOUV } from "../recouvrement/Recouvrement";
import { CFG_SYC } from "../sycebnl/Sycebnl";
import { SCHEMAS, CFG_FISC } from "../fiscal/CodeImpots";
import { CFG_ANGLAIS } from "../anglais/Anglais";
import { CFG_ANGLAIS_FIN } from "../anglaisfin/AnglaisFinance";
import { CFG_FIN } from "../finance/FinanceEntreprise";

const AVEC = [CFG_COMMERCE, CFG_GESTION, CFG_MINES, CFG_ETH, CFG_FRAUDE, CFG_DT, CFG_PAIE, CFG_IFRS, CFG_EF, CFG_SYS1, CFG_ANGLAIS, CFG_ANGLAIS_FIN, CFG_BQ, CFG_RECOUV, CFG_SYC, CFG_FIN, CFG_FISC];

test("le diaporama commenté n'est activé que sur les parcours choisis", () => {
  expect(AVEC.map(c => c.id)).toEqual(["COMM", "GEST", "MINES", "ETHIQ", "FRAUDE", "DTRAV", "PAIE", "IFRS", "EDUF", "SYS-N1", "ANG", "APF", "BANQUE", "RECOUV", "SYCEBNL", "FIN", "FISC"]);
  AVEC.forEach(c => expect(c.diaporama).toBe(true));
});

test("découpage de l'essentiel en groupes de phrases", () => {
  const t = "Première phrase. Deuxième phrase ! Troisième ? Quatrième.";
  expect(decouper(t, 1000)).toEqual([t]);
  expect(decouper(t, 20)).toEqual([t]); // fragments de moins de 20 caractères rattachés à la phrase précédente
  expect(decouper("Une phrase assez longue pour tenir seule. Une deuxième phrase assez longue aussi.", 50)).toEqual(["Une phrase assez longue pour tenir seule.", "Une deuxième phrase assez longue aussi."]);
  expect(decouper("Le contrat est écrit (art. 1er). La période d'essai est limitée à six mois au maximum.", 30)).toEqual(["Le contrat est écrit (art. 1er).", "La période d'essai est limitée à six mois au maximum."]);
  expect(decouper("")).toEqual([]);
  // un point non suivi d'une espace (O.-L., 1.5) ne coupe pas la phrase et rien n'est perdu
  expect(decouper("Le régime est fixé par l'O.-L. n° 13/006 de 2013. Le taux reste de 1.5 % sur le chiffre.", 1000)).toEqual(["Le régime est fixé par l'O.-L. n° 13/006 de 2013. Le taux reste de 1.5 % sur le chiffre."]);
  expect(decouper("Le régime est fixé par l'O.-L. n° 13/006 de 2013. Le taux reste de 1.5 % sur le chiffre.", 60)).toEqual(["Le régime est fixé par l'O.-L. n° 13/006 de 2013.", "Le taux reste de 1.5 % sur le chiffre."]);
});

test("chaque module : couverture, objectifs, contenu, fin ; chaque étape a un texte dit", () => {
  for (const c of AVEC) for (const m of c.modules) {
    const d = construireDiapos(m, { parcours: "P", objectifs: OBJECTIFS_MODULES[m.id] || [] });
    expect(d[0].type).toBe("couverture");
    if (OBJECTIFS_MODULES[m.id]) expect(d[1].type).toBe("liste");
    expect(d[d.length - 1].type).toBe("fin");
    expect(d.length).toBeGreaterThanOrEqual(7);
    expect(new Set(d.map(x => x.id)).size).toBe(d.length);
    if (["COMM", "GEST", "MINES"].includes(c.id)) expect(d.some(x => x.type === "animation")).toBe(true);
    // aucun schéma de la leçon n'est perdu : chaque bloc (hors références) donne une diapositive affichable
    m.blocs.forEach((b, i) => { if (b.type !== "articles") expect(d.some(x => x.id === `b${i}`)).toBe(true); });
    d.filter(x => x.type === "schema").forEach(x => expect(SCHEMAS[x.bloc.kind]).toBeTruthy());
    d.forEach(x => {
      expect(x.etapes.length).toBeGreaterThan(0);
      x.etapes.forEach(e => {
        expect(e.dit.length).toBeGreaterThan(5);
        expect(e.dit).not.toMatch(/\*\*/);
        expect(e.dit.length).toBeLessThan(700);
      });
    });
    // l'essentiel est repris en entier
    const ess = d.find(x => x.type === "essentiel");
    expect(ess.etapes.map(e => e.texte).join(" ").replace(/\s+/g, " ")).toBe(m.blocs.find(b => b.type === "essentiel").texte.replace(/\s+/g, " ").trim());
  }
});

test("les écritures sont dites sans numéros de comptes, avec les montants", () => {
  const m = MODULES_COMMERCE.find(x => x.blocs.some(b => b.kind === "journal"));
  const j = construireDiapos(m).find(x => x.type === "journal");
  const e = j.etapes[0].dit;
  expect(e).toMatch(/Au débit : Clients, 3 239 880/);
  expect(e).toMatch(/Au crédit : Ventes de marchandises, 2 850 000/);
  expect(e).not.toMatch(/\b411\b|\b701\b/);
});

test("les étapes de l'animation reprennent les instants de la scène", () => {
  const m = MODULES_GESTION[0], an = m.blocs.find(b => b.kind === "animation");
  const d = construireDiapos(m).find(x => x.type === "animation");
  expect(d.scene).toBe(an.scene);
  expect(d.etapes.map(e => e.t)).toEqual(an.etapes.map(e => e.t));
});

test("progression de 0 à 1", () => {
  const d = construireDiapos(MODULES_GESTION[0]);
  expect(progression(d, 0, 0)).toBeCloseTo(1 / d.length);
  expect(progression(d, d.length - 1, 0)).toBe(1);
  expect(progression([], 0, 0)).toBe(0);
});

test("exemple chiffré, arbre de décision et simulateur interactif", () => {
  const ef = CFG_EF.modules.find(m => m.blocs.some(b => b.type === "exemple"));
  const ex = construireDiapos(ef).find(x => x.type === "exemple");
  expect(ex.etapes[0].partie).toBe("enonce");
  expect(ex.etapes.some(e => /: \d[\d ]* FC\.$/.test(e.dit))).toBe(true);
  expect(ex.etapes[ex.etapes.length - 1].partie).toBe("conclusion");
  const ar = construireDiapos(CFG_EF.modules.find(m => m.blocs.some(b => b.kind === "arbre"))).find(x => x.type === "arbre");
  expect(ar.etapes).toHaveLength(ar.branches.length + 1);
  const dt = construireDiapos(CFG_DT.modules.find(m => m.blocs.some(b => b.kind === "preavis"))).find(x => x.interactif);
  expect(dt.bloc.kind).toBe("preavis");
  expect(dt.etapes[0].dit).toMatch(/interactif/);
});

test("la voix off annonce le titre de chaque diapositive avec sa première étape, sans le répéter", () => {
  const mod = { id: "DC1", titre: "Test", resume: "Résumé.", blocs: [{ type: "pieges", puces: ["Oublier la TVA."] }, { type: "schema", kind: "tableau", titre: "Qui émet quoi ?", entetes: ["a"], lignes: [["x"]] }] };
  const d = construireDiapos(mod, { objectifs: ["Ordonner les documents.", "TVA : la calculer."] });
  expect(d.find(x => x.id === "objectifs").etapes.map(e => e.dit)).toEqual(["À la fin de ce module, vous saurez : ordonner les documents.", "TVA : la calculer."]);
  expect(d.find(x => x.titre === "Les pièges à éviter").etapes[0].dit).toBe("Les pièges à éviter. Oublier la TVA.");
  expect(d.find(x => x.type === "tableau").etapes[0].dit).toBe("Qui émet quoi ?");
});
