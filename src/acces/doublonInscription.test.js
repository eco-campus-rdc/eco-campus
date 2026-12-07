import { comptesProbables, masquerMail } from "./doublonInscription";

const users = [
  { uid: "a", nom: "Gédéon Ilondo", mail: "gedeonilond@gmail.com", lastLogin: 20 },
  { uid: "b", nom: "Ruth Mufundu", mail: "mufundulukay@uclouvain.be", lastLogin: 5 },
  { uid: "c", nom: "Jean Kabasele", mail: "jkab@yahoo.fr", fusionneVers: "x" },
  { uid: "d", nom: "Formateur Ilondo Gedeon", mail: "f@x.cd", role: "formateur" },
];

test("retrouve l'ancien compte au même nom, accents et ordre indifférents", () => {
  const r = comptesProbables({ nom: "ILONDO gedeon", mail: "gedeon.nouveau@gmail.com" }, users);
  expect(r.map(u => u.uid)).toEqual(["a"]);
});

test("adresse presque identique, même avec un autre nom", () => {
  expect(comptesProbables({ nom: "G I", mail: "gedeonilondo@gmail.com" }, users).map(u => u.uid)).toEqual(["a"]);
});

test("ignore la même adresse, les comptes fusionnés, les formateurs et les inconnus", () => {
  expect(comptesProbables({ nom: "Gédéon Ilondo", mail: "GedeonIlond@gmail.com" }, users)).toEqual([]);
  expect(comptesProbables({ nom: "Jean Kabasele", mail: "jean@x.cd" }, users)).toEqual([]);
  expect(comptesProbables({ nom: "Marie Tshala", mail: "marie@x.cd" }, users)).toEqual([]);
});

test("l'adresse n'est jamais renvoyée en clair", () => {
  expect(masquerMail("gedeonilond@gmail.com")).toBe("ge•••@gmail.com");
  expect(masquerMail("x@y.cd")).toBe("x•••@y.cd");
});
