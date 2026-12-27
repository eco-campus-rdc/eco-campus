// Destinations « Ouvre » des notifications et de la bannière : chacune doit être un écran apprenant valide,
// sinon le lien (?vue=…) retombe sur l'accueil.
const { VUES } = require("./AdminNotif");
const { normaliserVue } = require("../nav/navigation");

test("chaque destination des notifications ouvre un écran apprenant existant", () => {
  VUES.filter(([k]) => k).forEach(([k]) => expect(normaliserVue(k)).toBe(k));
});

test("les tests psychotechniques (mode concours) font partie des destinations", () => {
  expect(VUES.map(([k]) => k)).toContain("psycho");
});
