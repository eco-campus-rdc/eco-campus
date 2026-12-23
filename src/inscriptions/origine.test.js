import { origineDepuisUrl, normaliserOrigine, libelleOrigine, retenirOrigine, origineRetenue, oublierOrigine, inscriptionDemandee } from "./origine";

test("origine depuis l'adresse : étiquette, utm, fbclid et site précédent", () => {
  expect(origineDepuisUrl("?src=facebook")).toBe("facebook");
  expect(origineDepuisUrl("?src=FB")).toBe("facebook");
  expect(origineDepuisUrl("?utm_source=WhatsApp")).toBe("whatsapp");
  expect(origineDepuisUrl("?src=salon-kinshasa")).toBe("salon-kinshasa");
  expect(origineDepuisUrl("?fbclid=IwAR123")).toBe("facebook");
  expect(origineDepuisUrl("?src=linkedin&fbclid=x")).toBe("linkedin");
  expect(origineDepuisUrl("", "https://l.facebook.com/l.php?u=x")).toBe("facebook");
  expect(origineDepuisUrl("", "https://www.google.cd/")).toBe("google");
  expect(origineDepuisUrl("", "https://ecocampus-rdc.com/")).toBeNull();
  expect(origineDepuisUrl("?src=<script>")).toBeNull();
  expect(origineDepuisUrl("")).toBeNull();
  expect(normaliserOrigine("x".repeat(31))).toBeNull();
  expect(libelleOrigine("facebook")).toBe("Facebook");
  expect(libelleOrigine(undefined)).toBe("Non suivie");
  expect(libelleOrigine("salon-kinshasa")).toBe("Salon-kinshasa");
});

test("origine retenue 30 jours, sinon parrainage ou directe", () => {
  oublierOrigine();
  const t0 = Date.parse("2026-12-09T10:00:00Z");
  expect(origineRetenue({ maintenant: t0 })).toBe("direct");
  expect(origineRetenue({ parrain: "abc", maintenant: t0 })).toBe("parrainage");
  retenirOrigine("?fbclid=1", "", t0);
  expect(origineRetenue({ maintenant: t0 + 86400000 })).toBe("facebook");
  retenirOrigine("", "https://ecocampus-rdc.com/", t0 + 1000); // visite interne : ne remplace pas
  expect(origineRetenue({ maintenant: t0 + 2000 })).toBe("facebook");
  retenirOrigine("?src=whatsapp", "", t0 + 3000);
  expect(origineRetenue({ maintenant: t0 + 4000 })).toBe("whatsapp");
  expect(origineRetenue({ maintenant: t0 + 31 * 86400000 })).toBe("direct");
  oublierOrigine();
  expect(origineRetenue({ maintenant: t0 })).toBe("direct");
});

describe("inscriptionDemandee", () => {
  it("reconnaît ?inscription=1, ?inscription et ?inscription=oui", () => {
    expect(inscriptionDemandee("?src=facebook&inscription=1")).toBe(true);
    expect(inscriptionDemandee("?inscription")).toBe(true);
    expect(inscriptionDemandee("?inscription=OUI")).toBe(true);
  });
  it("ignore les autres adresses", () => {
    expect(inscriptionDemandee("")).toBe(false);
    expect(inscriptionDemandee("?src=facebook")).toBe(false);
    expect(inscriptionDemandee("?inscription=0")).toBe(false);
    expect(inscriptionDemandee(undefined)).toBe(false);
  });
});
