import { nomAffiche } from "./pdf";

test("nom du certificat : casse soignée seulement si saisi tout en minuscules ou tout en majuscules", () => {
  expect(nomAffiche("gedeon nkuli")).toBe("Gedeon Nkuli");
  expect(nomAffiche("  JEAN-PIERRE   KABEYA ")).toBe("Jean-Pierre Kabeya");
  expect(nomAffiche("élodie d'almeida")).toBe("Élodie D'Almeida");
  expect(nomAffiche("Ruth McKenzie")).toBe("Ruth McKenzie");
  expect(nomAffiche("")).toBe("—");
});
