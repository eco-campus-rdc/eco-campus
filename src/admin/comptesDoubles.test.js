import { proches, groupesDoublons, planFusion, derniereConnexion } from "./comptesDoubles";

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
