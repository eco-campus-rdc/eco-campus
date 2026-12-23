import { segmentsTermes, motsInconnus } from "./termes";
import { CFG_ANGLAIS_FIN as C } from "./AnglaisFinance";
import { construireDiapos } from "../parcours/diapos";
import { OBJECTIFS_MODULES } from "../parcours/objectifsModules";

const lu = t => segmentsTermes(t).map(s => (s.en ? `[${s.t}]` : s.t)).join("");

test("termes anglais repérés dans un texte français, le reste en français", () => {
  expect(lu("On parle de debit et de credit, on passe des journal entries, on les reporte au general ledger, le grand livre, et on vérifie l'équilibre avec le trial balance, la balance générale."))
    .toBe("On parle de [debit] et de [credit], on passe des [journal entries], on les reporte au [general ledger], le grand livre, et on vérifie l'équilibre avec le [trial balance], la balance générale.");
  // élision française détachée du terme anglais
  expect(lu("les capitaux propres, l'equity ; l'operating profit du groupe")).toBe("les capitaux propres, l'[equity] ; l'[operating profit] du groupe");
  // dates et chiffres d'une phrase anglaise : lus en anglais
  expect(lu("« Balance sheet as at 31 December 2021, in CDF »")).toBe("« [Balance sheet as at 31 December 2021, in CDF] »");
  // mots des deux langues : anglais seulement à côté d'un mot anglais
  expect(lu("La balance générale est le trial balance.")).toBe("La balance générale est le [trial balance].");
  expect(lu("Le compte 101 Capital social devient share capital.")).toBe("Le compte 101 Capital social devient [share capital].");
  // le texte est conservé à l'identique
  const t = "Le résultat net est le profit for the year : 196 (CDF m).";
  expect(segmentsTermes(t).map(s => s.t).join("")).toBe(t);
});

test("lexique à jour : chaque mot sans accent des textes lus du parcours est classé (sinon : l'ajouter à lexique.json)", () => {
  const textes = C.modules.flatMap(m => [...C.audio(m),
    ...construireDiapos(m, { parcours: C.hero.kicker, objectifs: OBJECTIFS_MODULES[m.id] || m.objectifs || [], textes: m.textes }).flatMap(d => d.etapes.map(x => x.dit))]);
  expect([...new Set(textes.flatMap(motsInconnus))]).toEqual([]);
});
