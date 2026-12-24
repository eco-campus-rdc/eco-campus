import { actif, cleChamp, donneesEnvoi, duree, jourCle, tempsJours, tempsParcours, vuesParcours, MAX_ENVOI } from "./suivi";

test("durées lisibles", () => {
  expect(duree(0)).toBe("0 min");
  expect(duree(30)).toBe("moins d'une minute");
  expect(duree(45 * 60)).toBe("45 min");
  expect(duree(3 * 3600 + 20 * 60)).toBe("3 h 20");
  expect(duree(2 * 3600 + 5 * 60)).toBe("2 h 05");
  expect(duree(7200)).toBe("2 h");
});

test("temps actif : onglet visible et action récente, ou son en lecture", () => {
  expect(actif(true, 30000, false)).toBe(true);
  expect(actif(true, 5 * 60000, false)).toBe(false);
  expect(actif(true, 5 * 60000, true)).toBe(true);
  expect(actif(false, 0, true)).toBe(false);
});

test("temps par parcours et par période", () => {
  const t = { r: { dcom: 1200, jrn: 600, cpt: 300, fisc: 60 }, j: { [jourCle()]: 900, "2000-01-01": 5000 } };
  expect(vuesParcours("COMM")).toEqual(["dcom"]);
  expect(tempsParcours(t, "COMM")).toBe(1200);
  expect(tempsParcours(t, "SYS-N2")).toBe(900);
  expect(tempsParcours(null, "FISC")).toBe(0);
  expect(tempsJours(t, 7)).toBe(900);
});

test("envoi plafonné et clés sûres", () => {
  const inc = v => ({ inc: v }), ts = () => "ts";
  const d = donneesEnvoi({ t: 360, r: { dcom: 360 }, m: { "DC-4": 240 }, j: { "2026-12-24": 360 } }, inc, ts);
  expect(d.total).toEqual({ inc: MAX_ENVOI });
  expect(d.r.dcom).toEqual({ inc: 180 });
  expect(d.m["DC-4"]).toEqual({ inc: 120 });
  expect(d.maj).toBe("ts");
  expect(cleChamp("a.b/c d")).toBe("a_b_c_d");
});
