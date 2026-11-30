const S = require("./segments");

const M = new Date("2026-11-30T12:00:00Z").getTime(), J = 86400000;

test("segments de relance", () => {
  expect(S.segmentBrevo({ abonnement: "actif", dateExpiration: "2026-12-30T00:00:00.000Z", lastLogin: M - 30 * J }, M)).toBe("ABONNE");
  expect(S.segmentBrevo({ abonnement: "actif", dateExpiration: "2026-11-01T00:00:00.000Z" }, M)).toBe("EXPIRE");
  expect(S.segmentBrevo({ abonnement: "expiré" }, M)).toBe("EXPIRE");
  expect(S.segmentBrevo({ abonnement: "demande" }, M)).toBe("DEMANDE");
  expect(S.segmentBrevo({ abonnement: "aucun" }, M)).toBe("INACTIF");
  expect(S.segmentBrevo({ abonnement: "aucun", lastLogin: M - 20 * J, progress: { a: "done" } }, M)).toBe("INACTIF");
  expect(S.segmentBrevo({ abonnement: "aucun", lastLogin: M - 2 * J }, M)).toBe("A_SURVEILLER");
  expect(S.segmentBrevo({ abonnement: "aucun", lastLogin: M - 10 * J, progress: { a: "done" } }, M)).toBe("A_SURVEILLER");
  expect(S.segmentBrevo({ abonnement: "aucun", lastLogin: M - 2 * J, progress: { a: "done" } }, M)).toBe("ENGAGE");
});

test("export Brevo : apprenants seulement, prénom, point-virgule", () => {
  const l = S.lignesBrevo([
    { nom: "jean-paul MUKENDI", mail: " Jean@Ex.com ", abonnement: "aucun" },
    { nom: "Formateur", mail: "f@ex.com", role: "formateur" },
    { nom: "Admin", mail: "admin@accessplus.com" },
    { nom: "Sans mail" },
    { nom: "Refuse", mail: "non@ex.com", preferences: { notifEmails: false } },
  ], { maintenant: M, exclus: ["admin@accessplus.com"] });
  expect(l).toEqual([{ EMAIL: "jean@ex.com", PRENOM: "Jean-paul", NOM: "jean-paul MUKENDI", SEGMENT: "INACTIF", MODULES: 0 }]);
  const csv = S.csvBrevo(l);
  expect(csv.split("\n")[0]).toBe("﻿EMAIL;PRENOM;NOM;SEGMENT;MODULES");
  expect(csv.split("\n")[1]).toBe('"jean@ex.com";"Jean-paul";"jean-paul MUKENDI";"INACTIF";"0"');
});
