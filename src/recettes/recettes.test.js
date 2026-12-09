import { operateurDuNumero, nouveauPaiement, syntheseRecettes, produitsConstatesDAvance, csvJournal, csvEncaissements, aReprendre, prixDeDuree } from "./recettes";
import { offresAvecPrix } from "../acces/acces";

const J = 86400000;
test("opérateur déduit du numéro RDC", () => {
  expect(operateurDuNumero("0812345678")).toBe("mpesa");
  expect(operateurDuNumero("+243 97 123 4567")).toBe("airtel");
  expect(operateurDuNumero("243894405989")).toBe("orange");
  expect(operateurDuNumero("0901234567")).toBe("afrimoney");
  expect(operateurDuNumero("12345")).toBeNull();
  expect(operateurDuNumero("")).toBeNull();
});

test("prix d'une durée, y compris les durées bonus", () => {
  const offres = offresAvecPrix({ prix: { t: 15 } });
  expect(prixDeDuree("3m", offres)).toBe(15);
  expect(prixDeDuree("4m", offres)).toBe(15);
  expect(prixDeDuree("13m")).toBe(40);
  expect(prixDeDuree("6m")).toBeNull();
  expect(prixDeDuree("v")).toBeNull();
});

test("nouvelle ligne d'encaissement", () => {
  const p = nouveauPaiement({ u: { uid: "u1", nom: "Awa", mail: "a@x.cd", demandeRef: "PP1", demandeTel: "0821112222", demandeDate: "08/12/2026" }, dureeId: "3m", montant: "12", date: "2026-12-08T10:00:00.000Z" });
  expect(p).toMatchObject({ uid: "u1", offre: "t", montant: 12, devise: "USD", ref: "PP1", operateur: "mpesa", source: "manuel", statut: "valide", fin: "2027-03-08T10:00:00.000Z" });
  expect(() => nouveauPaiement({ u: {}, dureeId: "3m", montant: 0 })).toThrow();
});

const maintenant = new Date(2026, 11, 9, 12).getTime();
const P = [
  { uid: "a", nom: "A", montant: 12, offre: "t", dureeId: "3m", operateur: "mpesa", source: "manuel", date: new Date(2026, 11, 2).toISOString(), debut: new Date(2026, 11, 2).toISOString(), fin: new Date(2027, 2, 2).toISOString(), statut: "valide" },
  { uid: "b", nom: "B", montant: 40, offre: "a", dureeId: "1a", operateur: "airtel", source: "reprise", date: new Date(2026, 10, 15).toISOString(), debut: new Date(2026, 10, 15).toISOString(), fin: new Date(2027, 10, 15).toISOString(), statut: "valide" },
  { uid: "c", nom: "C", montant: 5, offre: "m", dureeId: "1m", operateur: "orange", source: "manuel", date: new Date(2026, 10, 20).toISOString(), debut: new Date(2026, 10, 20).toISOString(), fin: new Date(2026, 11, 20).toISOString(), statut: "valide" },
  { uid: "d", nom: "D", montant: 12, offre: "t", dureeId: "3m", date: new Date(2026, 11, 5).toISOString(), statut: "annule" },
];
const users = [
  { uid: "a", mail: "a@x.cd", abonnement: "actif", codeValide: true, activationCode: "EC-1", dureeId: "3m", dateExpiration: new Date(2027, 2, 2).toISOString() },
  { uid: "c", mail: "c@x.cd", nom: "C", abonnement: "actif", codeValide: true, activationCode: "EC-2", dureeId: "1m", dateExpiration: new Date(2026, 11, 20).toISOString() },
  { uid: "o", mail: "o@x.cd", abonnement: "actif", codeValide: true, activationCode: "OF-ABCDEFGH", dureeId: "1m", dateExpiration: new Date(2026, 11, 30).toISOString() },
];

test("synthèse des recettes", () => {
  const R = syntheseRecettes(P, users, { maintenant });
  expect(R.mois).toHaveLength(12);
  expect(R.ceMois).toBe(12);
  expect(R.moisPrec).toBe(45);
  expect(R.evolution).toBe(-73);
  expect(R.annee).toBe(57);
  expect(R.n).toBe(3);
  expect(R.panierMoyen).toBe(19);
  expect(R.abonnesActifs).toBe(2);
  expect(R.aRenouveler).toEqual([expect.objectContaining({ uid: "c", jours: 11, montant: 5 })]);
  expect(R.parOffre[0]).toMatchObject({ id: "a", montant: 40 });
  expect(R.parOperateur.map(o => o.id)).toEqual(["airtel", "mpesa", "orange"]);
  expect(R.rmr).toBeGreaterThan(11);
  expect(R.rmr).toBeLessThan(12.5);
});

test("produits constatés d'avance au 31 décembre", () => {
  const { lignes, total } = produitsConstatesDAvance(P, new Date(2026, 11, 31).toISOString());
  expect(lignes.map(l => l.uid).sort()).toEqual(["a", "b"]);
  const a = lignes.find(l => l.uid === "a");
  expect(a.joursRestants).toBe(61);
  expect(a.pca).toBeCloseTo(12 * 61 / 90, 1);
  expect(total).toBeGreaterThan(40);
});

test("journal SYSCOHADA : TTC, TVA, change et PCA", () => {
  const csv = csvJournal(P, { comptes: { tauxTVA: 0.16, tauxChange: 2800 }, cloture: new Date(2026, 11, 31).toISOString() });
  const L = csv.replace("﻿", "").split("\n").map(l => l.split(";"));
  expect(L[0]).toEqual(["Date", "Journal", "N° pièce", "Compte", "Libellé", "Débit (CDF)", "Crédit (CDF)"]);
  expect(L.filter(l => l[1] === "VT")).toHaveLength(9);
  const premiere = L.filter(l => l[2] === "VT-0001");
  expect(premiere.map(l => l[3])).toEqual(["5211", "706", "4431"]);
  expect(premiere[0][5]).toBe("112000,00");
  expect(premiere[1][6]).toBe("96551,72");
  expect(premiere[2][6]).toBe("15448,28");
  expect(L.filter(l => l[2] === "PCA-1").map(l => l[3])).toEqual(["706", "477"]);
  const deb = L.slice(1).reduce((a, l) => a + (parseFloat((l[5] || "0").replace(",", ".")) || 0), 0);
  const cre = L.slice(1).reduce((a, l) => a + (parseFloat((l[6] || "0").replace(",", ".")) || 0), 0);
  expect(Math.abs(deb - cre)).toBeLessThan(0.05);
  expect(csvEncaissements(P).split("\n")).toHaveLength(5);
});

test("reprise des abonnements payés existants", () => {
  const u = [
    { uid: "x", nom: "X", abonnement: "actif", codeValide: true, activationCode: "EC-9", dureeId: "3m", dateExpiration: "2027-02-01T00:00:00.000Z", codeGenereLe: "2026-11-03T08:00:00.000Z" },
    { uid: "y", abonnement: "expiré", codeValide: true, activationCode: "EC-8", dureeId: "6m", dateExpiration: "2026-10-01T00:00:00.000Z" },
    { uid: "a", abonnement: "actif", codeValide: true, activationCode: "EC-1", dureeId: "3m", dateExpiration: "2027-03-02T00:00:00.000Z" },
    { uid: "o", abonnement: "actif", codeValide: true, activationCode: "OF-ABCDEFGH", dureeId: "1m", dateExpiration: "2026-12-30T00:00:00.000Z" },
    { uid: "f", role: "formateur", codeValide: true, activationCode: "EC-7", dureeId: "1a", dateExpiration: "2027-12-30T00:00:00.000Z" },
  ];
  const R = aReprendre(u, P);
  expect(R.lignes).toHaveLength(1);
  expect(R.lignes[0]).toMatchObject({ uid: "x", montant: 12, source: "reprise", date: "2026-11-03T08:00:00.000Z", fin: "2027-02-01T00:00:00.000Z" });
  expect(R.sansPrix.map(x => x.uid)).toEqual(["y"]);
});
