import { jourInscription, nouveauxInscrits } from "./inscriptions";

test("jour d'inscription : jj/mm/aaaa, ISO, horodatage", () => {
  expect(jourInscription("8/12/2026")).toBe("2026-12-08");
  expect(jourInscription("08/12/2026")).toBe("2026-12-08");
  expect(jourInscription(new Date(2026, 11, 5, 12).getTime())).toBe("2026-12-05");
  expect(jourInscription("")).toBeNull();
  expect(jourInscription("n'importe quoi")).toBeNull();
});

test("nouveaux inscrits par jour et par origine", () => {
  const maintenant = new Date(2026, 11, 9, 10).getTime();
  const users = [
    { mail: "a@x.cd", createdAt: "09/12/2026", origine: "facebook" },
    { mail: "b@x.cd", createdAt: "09/12/2026", origine: "facebook" },
    { mail: "c@x.cd", createdAt: "08/12/2026", origine: "whatsapp" },
    { mail: "d@x.cd", createdAt: "08/12/2026" },
    { mail: "e@x.cd", createdAt: "01/11/2026" },             // hors des 30 jours, dans les 30 d'avant
    { mail: "f@x.cd", createdAt: "09/12/2026", role: "formateur" },
    { mail: "admin@accessplus.com", createdAt: "09/12/2026" },
    { mail: "g@x.cd", createdAt: "09/12/2026", fusionneVers: "a" },
  ];
  const R = nouveauxInscrits(users, { maintenant, exclus: ["admin@accessplus.com"] });
  expect(R.jours).toHaveLength(30);
  expect(R.jours[29]).toMatchObject({ cle: "2026-12-09", label: "09/12", n: 2 });
  expect(R.aujourdhui).toBe(2);
  expect(R.hier).toBe(2);
  expect(R.total).toBe(4);
  expect(R.totalPrec).toBe(1);
  expect(R.suivis).toBe(3);
  expect(R.max).toBe(2);
  expect(R.origines).toEqual([
    { id: "facebook", label: "Facebook", n: 2, part: 50 },
    { id: "whatsapp", label: "WhatsApp", n: 1, part: 25 },
    { id: "", label: "Non suivie", n: 1, part: 25 },
  ]);
  expect(nouveauxInscrits([], { maintenant, jours: 90 }).jours).toHaveLength(90);
});
