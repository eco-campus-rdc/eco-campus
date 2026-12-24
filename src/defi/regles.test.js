const R = require("./regles");

test("semaines : heure de Kinshasa, lundi au dimanche", () => {
  expect(R.semaineDe(new Date("2026-12-24T10:00:00Z"))).toBe("2026-W52");
  expect(R.semaineDe(new Date("2026-12-27T22:30:00Z"))).toBe("2026-W52");  // dimanche 23:30 à Kinshasa
  expect(R.semaineDe(new Date("2026-12-27T23:30:00Z"))).toBe("2026-W53");  // lundi 00:30 à Kinshasa
  expect(R.semaineDe(new Date("2027-01-04T12:00:00Z"))).toBe("2027-W01");
  expect(R.debutSemaine("2026-W53").toISOString()).toBe("2026-12-27T23:00:00.000Z");
  expect(R.finSemaine("2026-W52").toISOString()).toBe("2026-12-27T23:00:00.000Z");
  expect(R.decalerSemaine("2026-W53", 1)).toBe("2027-W01");
  expect(R.decalerSemaine("2027-W01", -1)).toBe("2026-W53");
  expect(R.moisDe("2026-W53")).toBe("2026-12");
  expect(R.moisDe("2027-W01")).toBe("2027-01");
  expect(R.semaineValide("2027-W01")).toBe(true);
  expect(R.semaineValide("2027-W60")).toBe(false);
  expect(R.themeParDefaut("2026-W52")).toBe("FISC");
  expect(R.themeParDefaut("2026-W53")).toBe("SYS-N1");
});

test("chrono, points et classement", () => {
  expect(R.chrono(0, 84000)).toEqual({ duree: 84, horsDelai: false });
  expect(R.chrono(0, 320000)).toEqual({ duree: 300, horsDelai: false });
  expect(R.chrono(0, 340000).horsDelai).toBe(true);
  expect(R.noter([{ b: 1 }, { b: 0 }, { b: 2 }], [1, 3, 2])).toBe(2);
  expect(R.noter([{ b: 1 }], ["1"])).toBe(0);
  // 9/10 en 2 min devant 9/10 en 3 min, derrière 10/10 en 4 min 59
  expect(R.cleSemaine(9, 120)).toBeGreaterThan(R.cleSemaine(9, 180));
  expect(R.cleSemaine(10, 299)).toBeGreaterThan(R.cleSemaine(9, 10));
  expect(R.cleMois(25, 400)).toBeGreaterThan(R.cleMois(24, 10));
});

test("série, badges et nom public", () => {
  expect(R.nouvelleSerie(null, "2027-W01")).toBe(1);
  expect(R.nouvelleSerie({ derniere: "2026-W53", serie: 3 }, "2027-W01")).toBe(4);
  expect(R.nouvelleSerie({ derniere: "2026-W52", serie: 3 }, "2027-W01")).toBe(1);
  expect(R.serieEnCours({ derniere: "2026-W53", serie: 3 }, "2027-W01")).toBe(3);
  expect(R.serieEnCours({ derniere: "2026-W52", serie: 3 }, "2027-W01")).toBe(0);
  expect(R.badgesGagnes({ serie: 8, score: 10, participations: 8 })).toEqual(["premier", "serie4", "serie8", "parfait"]);
  expect(R.nomPublic("gédéon NKULI")).toBe("Gédéon N.");
  expect(R.nomPublic("Jolie")).toBe("Jolie");
  expect(R.nomPublic("  ")).toBe("Participant");
});

test("inactivité avant le défi (temps de formation, jours de Kinshasa)", () => {
  const now = new Date("2027-01-20T10:00:00Z");
  expect(R.joursInactif({ j: { "2027-01-02": 300, "2027-01-05": 120, "2027-01-20": 50 } }, now)).toBe(15);
  expect(R.joursInactif({ j: { "2027-01-20": 50 } }, now)).toBe(null);
  expect(R.joursInactif(null, now)).toBe(null);
  expect(R.jourKinshasa(new Date("2027-01-19T23:30:00Z"))).toBe("2027-01-20");
});
