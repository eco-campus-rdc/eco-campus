import { statsDefi, statutDe, csvParticipants } from "./stats";

const sem = "2027-W01"; // 4 au 10 janvier 2027
const users = [
  { uid: "a", nom: "Gédéon Nkuli", mail: "g@x.cd", abonnement: "actif", dateExpiration: "2027-06-01", createdAt: "01/10/2026" },
  { uid: "b", nom: "Jolie Mbuyi", mail: "j@x.cd", createdAt: "05/01/2027", origine: "defi" },
  { uid: "c", nom: "Bonny Kalala", mail: "b@x.cd", createdAt: "20/12/2026" },
  { uid: "d", nom: "Ruth K", mail: "r@x.cd", createdAt: "06/01/2027", origine: "defi" },
  { uid: "f", nom: "Formateur", role: "formateur" }, { uid: "adm", mail: "admin@accessplus.com" },
];
const participants = [
  { uid: "a", termine: true, score: 8, duree: 90, cle: 8909, inactif: 20 },
  { uid: "b", termine: true, score: 10, duree: 120, cle: 10879, inactif: null },
  { uid: "c", termine: false, inactif: 2 },
];
const essaiDe = u => u.uid === "b";
const doc = { entonnoir: { visite: 40, essai: 25, clic_inscription: 9 }, ouvertures: { uniques: 5, accueil: 3, notification: 2 } };

test("statistiques d'une semaine du défi", () => {
  const s = statsDefi({ semaine: sem, participants, joueurs: { a: { serie: 3 } }, users, doc, essaiDe, maintenant: Date.UTC(2027, 0, 8) });
  expect([s.commences, s.termines, s.abandons, s.apprenants]).toEqual([3, 2, 1, 4]);
  expect(s.taux).toBe(0.5);
  expect(s.lignes.map(l => [l.rang, l.uid, l.statut, l.serie, l.nouveau])).toEqual([[1, "b", "En essai", 1, true], [2, "a", "Abonné", 3, false]]);
  expect(s.parStatut).toEqual({ "Abonné": { participants: 1, total: 1 }, "En essai": { participants: 1, total: 1 }, "Non abonné": { participants: 0, total: 2 } });
  expect(s.revenus).toBe(1);
  expect(s.entonnoir.map(x => x[1])).toEqual([40, 25, 9, 2, 1]);
  expect(s.ouvertures.uniques).toBe(5);
  expect(s.ouvertures.sources.find(x => x[0] === "notification")[1]).toBe(2);
  const csv = csvParticipants(s.lignes, sem);
  expect(csv.split("\r\n")).toHaveLength(3);
  expect(csv).toContain('"Jolie Mbuyi";"j@x.cd";"10"');
});

test("statut : abonnement expiré = non abonné", () => {
  expect(statutDe({ abonnement: "actif", dateExpiration: "2026-01-01" }, null, Date.UTC(2027, 0, 1))).toBe("Non abonné");
  expect(statutDe(undefined)).toBe("Compte supprimé");
});
