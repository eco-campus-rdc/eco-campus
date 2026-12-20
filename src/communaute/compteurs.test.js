import { compteursCommunaute, compteursFrais, libellesParcours, libellesPlateforme, SEUILS } from "./compteurs";

const J = 86400000, maintenant = Date.UTC(2026, 11, 19, 12);
const iso = jours => new Date(maintenant - jours * J).toISOString();

// n apprenants qui ont commencé la Paie ; les « v » premiers ont réussi PA-PA1 il y a 2 jours
const apprenantsPaie = (n, v, prefixe = "p") => Array.from({ length: n }, (_, i) => ({
  uid: `${prefixe}${i}`, mail: `${prefixe}${i}@ex.cd`,
  scores: { "PA-PA1": i < v ? { pct: 80, date: iso(2) } : { pct: 40, date: iso(1) } },
}));

test("compte les apprenants d'un parcours et ceux qui y ont validé un module ces 7 derniers jours", () => {
  const c = compteursCommunaute(apprenantsPaie(6, 4), maintenant);
  expect(c.parcours.PAIE).toEqual({ inscrits: 6, validesSemaine: 4 });
  expect(c.apprenants).toBe(6);
  expect(c.validesSemaine).toBe(4);
  expect(c.majLe).toBe(new Date(maintenant).toISOString());
});

test("la plateforme compte tous les comptes inscrits, même sans cours commencé", () => {
  const c = compteursCommunaute([...apprenantsPaie(2, 0), ...Array.from({ length: 4 }, (_, i) => ({ mail: `n${i}@ex.cd` }))], maintenant);
  expect(c.apprenants).toBe(6);
  expect(c.parcours.PAIE).toBeUndefined();
});

test("exclut l'administrateur, les formateurs et les comptes regroupés", () => {
  const users = [...apprenantsPaie(5, 0),
    { mail: "admin@accessplus.com", scores: { "PA-PA1": { pct: 90, date: iso(1) } } },
    { mail: "f@ex.cd", role: "formateur", scores: { "PA-PA1": { pct: 90, date: iso(1) } } },
    { mail: "d@ex.cd", fusionneVers: "x", scores: { "PA-PA1": { pct: 90, date: iso(1) } } }];
  const c = compteursCommunaute(users, maintenant);
  expect(c.parcours.PAIE.inscrits).toBe(5);
  expect(c.apprenants).toBe(5);
});

test("masque les chiffres sous le seuil (petits nombres décourageants)", () => {
  const c = compteursCommunaute(apprenantsPaie(SEUILS.inscrits - 1, SEUILS.semaine - 1), maintenant);
  expect(c.parcours.PAIE).toBeUndefined();
  expect(c.apprenants).toBeNull();
  expect(c.validesSemaine).toBeNull();
  const d = compteursCommunaute(apprenantsPaie(SEUILS.inscrits, SEUILS.semaine - 1), maintenant);
  expect(d.parcours.PAIE).toEqual({ inscrits: SEUILS.inscrits, validesSemaine: null });
});

test("une réussite datée de plus de 7 jours ne compte pas ; l'historique des tentatives et la dernière tentative comptent", () => {
  const base = apprenantsPaie(5, 0, "b");
  const vieux = { mail: "v@ex.cd", scores: { "PA-PA2": { pct: 90, date: iso(10) } } };
  const essai = { mail: "e@ex.cd", progress: { "ESSAIS-PA-PA2": [{ pct: 50, date: iso(9) }, { pct: 75, date: iso(3) }] } };
  const derniere = { mail: "l@ex.cd", scores: { "PA-PA3": { pct: 95, date: iso(20), derniere: { pct: 72, date: iso(1) } } } };
  const lecteur = { mail: "r@ex.cd", progress: { "LU-PA-PA1": "lu" } };
  const c = compteursCommunaute([...base, vieux, essai, derniere, lecteur], maintenant);
  expect(c.parcours.PAIE.inscrits).toBe(9); // lecture seule d'une leçon : parcours commencé
  expect(c.parcours.PAIE.validesSemaine).toBe(null); // 2 validations récentes : sous le seuil de 3
  const c2 = compteursCommunaute([...base, vieux, essai, derniere, { mail: "z@ex.cd", scores: { "PA-FINAL": { pct: 70, date: iso(0) } } }], maintenant);
  expect(c2.parcours.PAIE.validesSemaine).toBe(3);
});

test("libellés : accords, seuils et document périmé", () => {
  const c = compteursCommunaute([...apprenantsPaie(48, 12)], maintenant);
  expect(libellesParcours(c, "PAIE", maintenant).map(l => l.texte)).toEqual([
    "48 apprenants suivent ce parcours", "12 ont validé un module ces 7 derniers jours"]);
  // parcours trop peu suivi : le nombre de comptes inscrits sur la plateforme le remplace
  expect(libellesParcours(c, "FISC", maintenant).map(l => l.texte)).toEqual(["Vous apprenez avec 48 apprenants sur Éco-Campus"]);
  expect(libellesParcours(c, "FISC", maintenant, { repli: false })).toEqual([]);
  const petit = compteursCommunaute(apprenantsPaie(SEUILS.inscrits - 1, 0), maintenant);
  expect(libellesParcours(petit, "FISC", maintenant)).toEqual([]);
  expect(libellesPlateforme(c, maintenant).map(l => l.texte)).toEqual([
    "Vous apprenez avec 48 apprenants sur Éco-Campus", "12 ont validé un module ces 7 derniers jours"]);
  expect(compteursFrais(c, maintenant + 2 * J)).toBe(true);
  expect(compteursFrais(c, maintenant + 4 * J)).toBe(false);
  expect(libellesParcours(c, "PAIE", maintenant + 4 * J)).toEqual([]);
  expect(libellesPlateforme(null, maintenant)).toEqual([]);
  expect(libellesPlateforme({}, maintenant)).toEqual([]);
});
