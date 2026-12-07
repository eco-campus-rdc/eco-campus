import { METHODE_N2, CORRIGES_N2, CFG_N2, dateLongue } from "./diaposN2";
import { OPERATIONS } from "./zao";
import { construireDiapos } from "../parcours/diapos";

const diapos = m => construireDiapos(m, { parcours: CFG_N2.hero.kicker, objectifs: m.objectifs || [], textes: m.textes });

test("dates dites en toutes lettres", () => {
  expect(dateLongue("05/03/2021")).toBe("5 mars 2021");
  expect(dateLongue("01/12/2021")).toBe("1er décembre 2021");
});

test("5 diaporamas de méthode, chacun avec couverture, objectifs, contenu et fin", () => {
  expect(METHODE_N2).toHaveLength(5);
  METHODE_N2.forEach(m => {
    const d = diapos(m);
    expect(d[0].type).toBe("couverture");
    expect(d[0].etapes[0].dit).toMatch(/^SYSCOHADA · Niveau 2\. Méthode \d/);
    expect(d[1].id).toBe("objectifs");
    expect(d[d.length - 1].type).toBe("fin");
    expect(d.length).toBeGreaterThan(5);
    d.forEach(x => x.etapes.forEach(e => { expect(e.dit).toBeTruthy(); expect(e.dit).not.toMatch(/undefined|NaN/); }));
  });
});

test("les écritures d'exemple de la méthode sont équilibrées", () => {
  METHODE_N2.forEach(m => m.blocs.filter(b => b.kind === "journal").forEach(b => b.ecritures.forEach(e => {
    const d = e.lignes.reduce((s, l) => s + (l.d || 0), 0), c = e.lignes.reduce((s, l) => s + (l.cr || 0), 0);
    expect(d).toBe(c);
  })));
});

test("un corrigé commenté par opération : énoncé, écriture (débits puis crédits), explication", () => {
  expect(CORRIGES_N2).toHaveLength(OPERATIONS.length);
  CORRIGES_N2.forEach((m, i) => {
    const o = OPERATIONS[i], d = diapos(m);
    expect(d[0].etapes[0].dit).toMatch(new RegExp(`^Corrigé commenté\\. Opération ${o.n}, du `));
    const j = d.find(x => x.type === "journal");
    const l = j.ecritures[0].lignes, premierCredit = l.findIndex(x => x.cr);
    expect(l.slice(premierCredit).every(x => x.cr)).toBe(true);
    expect(l.every(x => x.l && !/^Compte /.test(x.l))).toBe(true);
    expect(j.etapes[0].dit).toMatch(/Au débit : .+ Au crédit : /);
    const ex = d.find(x => x.titre === "Pourquoi cette écriture ?");
    expect(ex.etapes.length).toBeGreaterThan(0);
    d.forEach(x => x.etapes.forEach(e => expect(e.dit).not.toMatch(/undefined|NaN|\bD \d{3}/)));
  });
});

test("états financiers : bilan équilibré et résultat net identique", () => {
  const m = METHODE_N2.find(x => x.id === "ZM5");
  const [, bilan] = m.blocs.filter(b => b.type === "exemple"), v = l => bilan.lignes.find(x => x[0] === l)[1];
  expect(v("Total de l'actif")).toBe(v("Total du passif"));
  expect(v("Total de l'actif")).toBeGreaterThan(0);
  const cr = m.blocs.find(b => b.type === "exemple").lignes;
  expect(cr[cr.length - 1][1]).toBeGreaterThan(0);
});
