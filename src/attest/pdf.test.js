import { nomAffiche } from "./pdf";

test("nom du certificat : casse soignée seulement si saisi tout en minuscules ou tout en majuscules", () => {
  expect(nomAffiche("gedeon nkuli")).toBe("Gedeon Nkuli");
  expect(nomAffiche("  JEAN-PIERRE   KABEYA ")).toBe("Jean-Pierre Kabeya");
  expect(nomAffiche("élodie d'almeida")).toBe("Élodie D'Almeida");
  expect(nomAffiche("Ruth McKenzie")).toBe("Ruth McKenzie");
  expect(nomAffiche("")).toBe("—");
});

test("temps effectif sur le certificat : figé, imprimé à partir de 30 minutes, mention « depuis » si inscrit avant le suivi", () => {
  const { texteTempsEffectif } = require("./pdf");
  expect(texteTempsEffectif({})).toBe(null);
  expect(texteTempsEffectif({ tempsEffectif: 20 * 60, tempsDepuis: "2026-12-24", debut: "2027-01-02T00:00:00Z" })).toBe(null);
  expect(texteTempsEffectif({ tempsEffectif: 8 * 3600 + 40 * 60, tempsDepuis: "2026-12-24", debut: "2027-01-02T00:00:00Z" })).toBe("8 h 40");
  expect(texteTempsEffectif({ tempsEffectif: 3 * 3600, tempsDepuis: "2026-12-24", debut: "2026-10-20T00:00:00Z" })).toBe("3 h (depuis le 24/12/2026)");
});

test("temps effectif d'un parcours : somme des rubriques qui l'hébergent", () => {
  const R = require("./regles");
  expect(R.tempsEffectifParcours({ r: { dcom: 600, jrn: 100, cpt: 50 } }, "COMM")).toBe(600);
  expect(R.tempsEffectifParcours({ r: { jrn: 100, cpt: 50 } }, "SYS-N2")).toBe(150);
  expect(R.tempsEffectifParcours(null, "FISC")).toBe(0);
});
