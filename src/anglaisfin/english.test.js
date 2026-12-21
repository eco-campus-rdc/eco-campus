import { MODULES_ANGLAIS_FIN } from "./modules";
import { APF_EN, VERSION_APF_EN, moduleApfEnAnglais } from "./english";
import { segmentsFrancais, sansChevrons } from "./termes";
import { construireDiapos } from "../parcours/diapos";

// Signature d'un bloc : même type, mêmes lignes, cartes, paires, écritures (comptes et montants), options, pièges
const sig = b => [b.type, b.kind, (b.entetes || []).length, (b.lignes || []).map(l => l.length).join(","), (b.cartes || []).length, (b.paires || []).length,
  (b.ecritures || []).map(e => `${e.date}:${e.lignes.map(l => `${l.c}/${l.d || ""}/${l.cr || ""}`).join(",")}`).join("|"),
  (b.options || []).length, (b.puces || []).length, (b.p || []).length, !!b.note].join(" ");
// Montants d'une cellule, sans séparateurs (1 400 = 1,400 ; 31,3 % = 31.3%)
const montants = s => (String(s).match(/\d[\d\s ,.]*/g) || []).map(x => x.replace(/[\s ,.]/g, "")).join("|");

describe.each(MODULES_ANGLAIS_FIN.map(m => [m.id, m]))("%s : version anglaise du diaporama", (id, m) => {
  const en = APF_EN[id], fr = m.blocs.filter(b => b.type !== "articles");

  test("mêmes blocs que la version française (sans les articles de référence), mêmes écritures et mêmes montants", () => {
    expect(en.objectifs).toHaveLength(3);
    expect(en.blocs.map(sig)).toEqual(fr.map(sig));
    fr.forEach((b, i) => (b.lignes || []).forEach((l, j) => { const c = l[l.length - 1];
      if (/^[*(−-]*\d/.test(c)) expect(montants(en.blocs[i].lignes[j][l.length - 1])).toBe(montants(c)); }));
  });

  test("colonnes en français (intitulés SYSCOHADA) identiques à la version française", () => {
    en.blocs.forEach((b, i) => (b.fr || []).forEach(k => expect(b.lignes.map(l => l[k])).toEqual(fr[i].lignes.map(l => l[k]))));
  });

  test("diapositives : tout en anglais, passages français repérés par ‹ ›", () => {
    const diapos = construireDiapos(moduleApfEnAnglais(m), { parcours: VERSION_APF_EN.parcours, objectifs: VERSION_APF_EN.objectifs(id), textes: VERSION_APF_EN.textes });
    const dits = diapos.flatMap(d => d.etapes.map(e => e.dit));
    expect(dits[0]).toMatch(/^English for finance\. Module \d: /);
    expect(dits[dits.length - 1]).toMatch(/^Well done!/);
    dits.forEach(t => {
      expect(t.split("‹").length).toBe(t.split("›").length);
      // hors des passages français : ni mot accentué, ni libellé français, ni « : » à la française
      segmentsFrancais(t).filter(s => s.en).forEach(s => expect(s.t).not.toMatch(/[À-ÖØ-öø-ÿ]|Au débit|Au crédit|Ce schéma est interactif| : /));
    });
    expect(sansChevrons("The ‹balance générale›.")).toBe("The balance générale.");
  });
});
