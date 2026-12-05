import { moduleClasse } from "./diaposClasses";
import { construireDiapos } from "../parcours/diapos";

test("un diaporama par classe : présentation et comptes à deux chiffres", () => {
  for (let k = 1; k <= 9; k++) {
    const C = require(`./syscohada/classe${k}.json`), m = moduleClasse(C);
    const d = construireDiapos(m, { parcours: "SYSCOHADA · Niveau 2", textes: m.textes });
    expect(d[0].etapes[0].dit).toMatch(new RegExp(`Classe ${k} : `));
    const cartes = d.find(x => x.type === "cartes");
    expect(cartes.etapes).toHaveLength(C.comptes.length);
    d.forEach(x => x.etapes.forEach(e => { expect(e.dit).toBeTruthy(); expect(e.dit).not.toMatch(/undefined|NaN/); expect(e.dit.length).toBeLessThan(700); }));
  }
});
