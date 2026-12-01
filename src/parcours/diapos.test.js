import { construireDiapos, decouper, progression } from "./diapos";
import { MODULES_COMMERCE } from "../commerce/modules";
import { MODULES_GESTION } from "../gestion/modules";
import { OBJECTIFS_MODULES } from "./objectifsModules";
import { CFG_COMMERCE } from "../commerce/Commerce";
import { CFG_GESTION } from "../gestion/Gestion";
import { CFG_DT } from "../travail/Travail";

test("le diaporama commenté n'est activé que pour les documents commerciaux et l'administration des entreprises", () => {
  expect(CFG_COMMERCE.diaporama).toBe(true);
  expect(CFG_GESTION.diaporama).toBe(true);
  expect(CFG_DT.diaporama).toBeFalsy();
});

test("découpage de l'essentiel en groupes de phrases", () => {
  const t = "Première phrase. Deuxième phrase ! Troisième ? Quatrième.";
  expect(decouper(t, 1000)).toEqual([t]);
  expect(decouper(t, 20)).toEqual(["Première phrase.", "Deuxième phrase !", "Troisième ?", "Quatrième."]);
  expect(decouper("")).toEqual([]);
});

test("chaque module : couverture, objectifs, contenu, fin ; chaque étape a un texte dit", () => {
  for (const m of [...MODULES_COMMERCE, ...MODULES_GESTION]) {
    const d = construireDiapos(m, { parcours: "P", objectifs: OBJECTIFS_MODULES[m.id] });
    expect(d[0].type).toBe("couverture");
    expect(d[1].type).toBe("liste");
    expect(d[d.length - 1].type).toBe("fin");
    expect(d.length).toBeGreaterThanOrEqual(7);
    expect(new Set(d.map(x => x.id)).size).toBe(d.length);
    expect(d.some(x => x.type === "animation")).toBe(true);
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
    expect(ess.etapes.map(e => e.texte).join(" ").replace(/\s+/g, " ")).toBe(m.blocs[0].texte.replace(/\s+/g, " ").trim());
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
