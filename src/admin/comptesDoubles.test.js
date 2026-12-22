import { proches, groupesDoublons, planFusion, derniereConnexion, planRetablissement, finParDefaut } from "./comptesDoubles";

const U = (uid, nom, mail, x = {}) => ({ uid, nom, mail, ...x });

test("repère les comptes d'une même personne", () => {
  expect(proches(U("a", "Gedeon Ilondo", "gedeonilondo@gmail.com"), U("b", "Gédéon ILONDO", "x@y.cd"))).toBe(true);
  expect(proches(U("a", "ruth mufundu", "mufundulukay@uclouvain.be"), U("b", "Ruth Mufundu Lukay", "ruth.mufundu@student.uclouvain.be"))).toBe(true);
  expect(proches(U("a", "G. I.", "gedeonilondo@gmail.com"), U("b", "Autre", "gedeonilond@gmail.com"))).toBe(true);
  expect(proches(U("a", "Jean Kabila", "jk@a.cd"), U("b", "Jean Mbuyi", "jm@a.cd"))).toBe(false);
});

test("groupes triés par dernière connexion, formateurs et comptes fusionnés exclus", () => {
  const users = [U("a", "Ruth Mufundu", "r1@a.be", { lastLogin: 100 }), U("b", "Ruth Mufundu", "r2@a.be"),
    U("c", "Ruth Mufundu", "r3@a.be", { role: "formateur" }), U("d", "Ruth Mufundu", "r4@a.be", { fusionneVers: "a" }), U("e", "Seul", "s@a.cd")];
  const g = groupesDoublons(users, [{ uid: "b", ts: { seconds: 5000 } }]);
  expect(g).toHaveLength(1);
  expect(g[0].map(u => u.uid)).toEqual(["b", "a"]);
  expect(derniereConnexion(users[1], [{ uid: "b", ts: { seconds: 5000 } }])).toBe(5000000);
});

test("fusion : progression, meilleurs scores, abonnement le plus long, ancien compte neutralisé", () => {
  const now = Date.parse("2026-12-05");
  const garde = U("n", "Ruth", "new@a.be", { abonnement: "aucun", progress: { S1: "done", S2: "en" }, scores: { S1: { s: 6, t: 10, pct: 60, n: 1, date: "2026-12-04" } } });
  const ancien = U("o", "Ruth", "old@a.be", { abonnement: "actif", dateExpiration: "2027-03-01", activationCode: "EC-X", dureeId: "t", tel: "+243",
    progress: { S2: "done", S3: "done" }, scores: { S1: { s: 8, t: 10, pct: 80, n: 2, date: "2026-11-01" }, S3: { s: 9, t: 10, pct: 90, n: 1 } } });
  const p = planFusion(garde, ancien, now);
  expect(p.garde.progress).toEqual({ S1: "done", S2: "done", S3: "done" });
  expect(p.garde.scores.S1.pct).toBe(80);
  expect(p.garde.scores.S1.n).toBe(3);
  expect(p.garde.scores.S1.derniere.pct).toBe(60);
  expect(p.garde.scores.S3.pct).toBe(90);
  expect(p.garde).toMatchObject({ abonnement: "actif", codeValide: true, dateExpiration: "2027-03-01", activationCode: "EC-X", tel: "+243", fusionDe: ["old@a.be"] });
  expect(p.ancien).toMatchObject({ fusionneVers: "n", abonnement: "aucun", codeValide: false, preferences: { notifEmails: false } });
});

test("fusion : un abonnement en cours plus long sur le compte gardé n'est pas remplacé", () => {
  const now = Date.parse("2026-12-05");
  const p = planFusion(U("n", "A", "a@a", { abonnement: "actif", dateExpiration: "2027-06-01" }), U("o", "A", "b@a", { abonnement: "actif", dateExpiration: "2027-01-01" }), now);
  expect(p.garde.abonnement).toBeUndefined();
  expect(p.garde.dateExpiration).toBeUndefined();
});

// Fusion faite dans le mauvais sens : le compte gardé a une adresse où les e-mails n'arrivent pas
const NOW = Date.parse("2026-12-22T12:00:00Z");
const vrai = { uid: "v", mail: "ruth@student.exemple.be", nom: "Ruth", abonnement: "aucun", codeValide: false, dateExpiration: "2027-10-31T21:00:00.000Z",
  fusionneVers: "m", fusionneVersMail: "ruth@exemple.be", progress: { a: "done", b: "in" }, scores: { a: { pct: 80, n: 1, date: "2026-11-02" } },
  preferences: { theme: "clair", notifEmails: false } };
const mauvais = { uid: "m", mail: "ruth@exemple.be", nom: "Ruth", abonnement: "actif", codeValide: true, dateExpiration: "2027-06-11T10:00:00.000Z",
  activationCode: "EC-MZ4BNEMU", dureeId: "6m", fusionDe: ["ruth@student.exemple.be"], progress: { a: "done", b: "done", c: "done" },
  scores: { a: { pct: 70, n: 1, date: "2026-12-10" }, c: { pct: 90, n: 1, date: "2026-12-12" } } };

test("rétablir : fin proposée = la date à venir la plus lointaine des deux comptes", () => {
  expect(finParDefaut(vrai, mauvais, NOW)).toBe("2027-10-31");
  expect(finParDefaut({}, { abonnement: "actif", dateExpiration: "2026-01-01" }, NOW)).toBe("");
});

test("rétablir : le compte fusionné redevient actif avec la progression des deux, l'autre est neutralisé", () => {
  const { retabli, neutralise } = planRetablissement(vrai, mauvais, "2027-10-31", NOW);
  expect(retabli.fusionneVers).toBeNull(); expect(retabli.fusionneVersMail).toBeNull();
  expect(retabli.abonnement).toBe("actif"); expect(retabli.codeValide).toBe(true);
  expect(new Date(retabli.dateExpiration).getFullYear()).toBe(2027); expect(retabli.dateExpiration.slice(0, 7)).toBe("2027-10");
  expect(retabli.activationCode).toBe("EC-MZ4BNEMU");
  expect(retabli.progress).toEqual({ a: "done", b: "done", c: "done" });
  expect(retabli.scores.a.pct).toBe(80); expect(retabli.scores.a.n).toBe(2); expect(retabli.scores.c.pct).toBe(90);
  expect(retabli.preferences).toEqual({ theme: "clair", notifEmails: true });
  expect(retabli.fusionDe).toContain("ruth@exemple.be");
  expect(neutralise).toMatchObject({ fusionneVers: "v", fusionneVersMail: "ruth@student.exemple.be", abonnement: "aucun", codeValide: false });
  expect(neutralise.preferences.notifEmails).toBe(false);
});

test("rétablir sans date : l'abonnement en cours du compte gardé est repris tel quel", () => {
  const { retabli } = planRetablissement(vrai, mauvais, "", NOW);
  expect(retabli.abonnement).toBe("actif"); expect(retabli.dateExpiration).toBe(mauvais.dateExpiration);
  const r2 = planRetablissement(vrai, { ...mauvais, abonnement: "aucun", codeValide: false }, "2026-01-01", NOW).retabli;
  expect(r2.abonnement).not.toBe("actif");
});
