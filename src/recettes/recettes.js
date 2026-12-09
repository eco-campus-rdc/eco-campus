// ══════════════════ RECETTES : JOURNAL DES ENCAISSEMENTS ET SUIVI (ADMIN › PILOTAGE › RECETTES) ══════════════════
// paiements/{id} (lecture et écriture : administrateur seulement) :
//   { uid, nom, mail, offre ("m" | "t" | "a" | null), dureeId, montant (USD), devise: "USD", ref, tel, operateur,
//     date (ISO : encaissement), debut, fin (ISO : période d'accès payée), source ("manuel" | "reprise" | "agregateur"),
//     statut ("valide" | "annule"), note, creeLe (ISO) }
// Une ligne est écrite quand l'administrateur valide une demande d'accès avec un montant encaissé ; plus tard, le
// paiement automatique (agrégateur Mobile Money) écrira les siennes avec source « agregateur ».
import { DUR, OFFRES, OPERATEURS } from "../acces/acces";

const JOUR = 86400000;
const deux = n => String(n).padStart(2, "0");
const arr = n => Math.round(n * 100) / 100;
export const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
export const OPERATEURS_TOUS = [...OPERATEURS, { k: "afrimoney", l: "Afrimoney (Africell)" }, { k: "carte", l: "Carte bancaire" }, { k: "especes", l: "Espèces" }, { k: "virement", l: "Virement bancaire" }];
export const libelleOperateur = k => (OPERATEURS_TOUS.find(o => o.k === k) || {}).l || "Non précisé";

// Durée payée → offre correspondante (les durées bonus de la semaine découverte gardent le prix de l'offre de base)
const OFFRE_DE_DUREE = { "1m": "m", "3m": "t", "4m": "t", "1a": "a", "13m": "a" };
export const offreDeDuree = dureeId => OFFRE_DE_DUREE[dureeId] || null;
/** Prix (USD) de l'offre qui correspond à une durée, avec les prix réglés par l'admin ; null si aucune (6 mois, à vie). */
export function prixDeDuree(dureeId, offres = OFFRES) {
  const o = offres.find(x => x.id === offreDeDuree(dureeId));
  return o ? o.prix : null;
}

/** Opérateur Mobile Money déduit du numéro (préfixes RDC) : 81-83 Vodacom M-Pesa, 84/85/89 Orange, 97-99 Airtel, 90 Africell. */
export function operateurDuNumero(tel) {
  let d = String(tel || "").replace(/\D/g, "");
  if (d.startsWith("243")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  if (d.length !== 9) return null;
  const p = d.slice(0, 2);
  if (["81", "82", "83"].includes(p)) return "mpesa";
  if (["84", "85", "89"].includes(p)) return "orange";
  if (["97", "98", "99"].includes(p)) return "airtel";
  if (p === "90") return "afrimoney";
  return null;
}

/** Ligne du journal des encaissements, prête à écrire dans paiements/. */
export function nouveauPaiement({ u = {}, dureeId, montant, ref, tel, operateur, date = new Date().toISOString(), fin = null, source = "manuel", note = "" }) {
  const m = arr(Number(montant));
  if (!(m > 0)) throw new Error("Montant encaissé invalide.");
  const d = DUR.find(x => x.id === dureeId);
  const debut = date;
  const finCalc = fin || (d ? new Date(Date.parse(date) + d.j * JOUR).toISOString() : null);
  const telV = String(tel ?? u.demandeTel ?? "").slice(0, 30);
  return {
    uid: u.uid || null, nom: String(u.nom || "").slice(0, 120), mail: String(u.mail || "").slice(0, 160),
    offre: offreDeDuree(dureeId), dureeId: dureeId || null, montant: m, devise: "USD",
    ref: String(ref ?? u.demandeRef ?? "").slice(0, 60), tel: telV,
    operateur: operateur || operateurDuNumero(telV) || null,
    date, debut, fin: finCalc, source, statut: "valide", note: String(note || "").slice(0, 300),
    demandeDate: u.demandeDate || null, creeLe: new Date().toISOString(),
  };
}

const valides = P => (P || []).filter(p => p && p.statut !== "annule" && Number(p.montant) > 0 && p.date);
const cleMois = t => { const d = new Date(t); return `${d.getFullYear()}-${deux(d.getMonth() + 1)}`; };
const somme = L => arr(L.reduce((a, p) => a + Number(p.montant), 0));
const estPaye = u => u && u.codeValide && u.activationCode && !/^OF-/.test(u.activationCode) && u.role !== "formateur";

/**
 * Synthèse des recettes.
 * @param {object[]} paiements lignes de paiements/
 * @param {object[]} users fiches (abonnés actifs, échéances)
 */
export function syntheseRecettes(paiements, users = [], { maintenant = Date.now(), exclus = [] } = {}) {
  const P = valides(paiements);
  const now = new Date(maintenant);
  const mois = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    mois.push({ cle: `${d.getFullYear()}-${deux(d.getMonth() + 1)}`, label: `${MOIS_COURTS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, montant: 0, n: 0 });
  }
  const idx = new Map(mois.map((m, i) => [m.cle, i]));
  P.forEach(p => { const i = idx.get(cleMois(p.date)); if (i != null) { mois[i].montant = arr(mois[i].montant + Number(p.montant)); mois[i].n++; } });
  const annee = String(now.getFullYear());
  const parCle = (cle, libelle) => {
    const m = new Map();
    P.forEach(p => { const k = cle(p) || ""; const e = m.get(k) || { id: k, label: libelle(k), montant: 0, n: 0 }; e.montant = arr(e.montant + Number(p.montant)); e.n++; m.set(k, e); });
    const tot = somme(P);
    return [...m.values()].map(e => ({ ...e, part: tot ? Math.round((e.montant / tot) * 100) : 0 })).sort((a, b) => b.montant - a.montant);
  };
  // Abonnés payants dont l'accès court encore, et revenu mensuel récurrent (montant ÷ nombre de mois payés)
  const actifs = (users || []).filter(u => u && !exclus.includes(u.mail) && u.abonnement === "actif" && estPaye(u) && Date.parse(u.dateExpiration) > maintenant);
  const enCours = P.filter(p => p.fin && Date.parse(p.fin) > maintenant && p.dureeId !== "v");
  const rmr = arr(enCours.reduce((a, p) => { const j = (Date.parse(p.fin) - Date.parse(p.debut || p.date)) / JOUR; return a + (j > 0 ? Number(p.montant) / (j / 30.4375) : 0); }, 0));
  const dernier = new Map();
  P.slice().sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).forEach(p => { if (p.uid) dernier.set(p.uid, p); });
  const aRenouveler = actifs
    .filter(u => Date.parse(u.dateExpiration) - maintenant <= 30 * JOUR && u.dureeId !== "v")
    .map(u => ({ uid: u.uid, nom: u.nom || u.mail, mail: u.mail, expiration: u.dateExpiration, jours: Math.ceil((Date.parse(u.dateExpiration) - maintenant) / JOUR), montant: dernier.get(u.uid)?.montant ?? null }))
    .sort((a, b) => Date.parse(a.expiration) - Date.parse(b.expiration));
  const ceMois = mois[11], moisPrec = mois[10];
  return {
    mois, max: Math.max(1, ...mois.map(m => m.montant)),
    ceMois: ceMois.montant, nCeMois: ceMois.n, moisPrec: moisPrec.montant,
    evolution: moisPrec.montant ? Math.round(((ceMois.montant - moisPrec.montant) / moisPrec.montant) * 100) : null,
    annee: somme(P.filter(p => cleMois(p.date).startsWith(annee))), total: somme(P), n: P.length,
    panierMoyen: P.length ? arr(somme(P) / P.length) : null,
    abonnesActifs: actifs.length, rmr,
    aRenouveler, montantARenouveler: arr(aRenouveler.reduce((a, r) => a + (r.montant || 0), 0)),
    parOffre: parCle(p => p.offre, k => (OFFRES.find(o => o.id === k) || {}).l || "Autre durée"),
    parOperateur: parCle(p => p.operateur, libelleOperateur),
    parSource: parCle(p => p.source, k => ({ manuel: "Validation manuelle", reprise: "Reprise (abonnements antérieurs)", agregateur: "Paiement automatique" }[k] || "Autre")),
  };
}

/** Produits constatés d'avance à une date de clôture : part non courue des abonnements payés (accès « à vie » exclus). */
export function produitsConstatesDAvance(paiements, dateCloture) {
  const D = Date.parse(dateCloture);
  const lignes = valides(paiements).filter(p => p.dureeId !== "v" && p.debut && p.fin && Date.parse(p.date) <= D && Date.parse(p.fin) > D)
    .map(p => {
      const deb = Date.parse(p.debut), fin = Date.parse(p.fin), total = (fin - deb) / JOUR, restant = (fin - Math.max(D, deb)) / JOUR;
      return { ...p, joursTotal: Math.round(total), joursRestants: Math.round(restant), pca: arr(Number(p.montant) * Math.min(1, restant / total)) };
    });
  return { lignes, total: arr(lignes.reduce((a, l) => a + l.pca, 0)) };
}

export const COMPTES_DEFAUT = { tresorerie: "5211", libTresorerie: "Mobile Money", produit: "706", libProduit: "Services vendus : formation en ligne", tva: "4431", pca: "477", tauxTVA: 0, tauxChange: 0 };

const nb = v => (Math.round(v * 100) / 100).toFixed(2).replace(".", ",");
const cellule = v => { const s = String(v ?? ""); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const dateFr = iso => { const d = new Date(iso); return `${deux(d.getDate())}/${deux(d.getMonth() + 1)}/${d.getFullYear()}`; };

/**
 * Journal des ventes (SYSCOHADA révisé), CSV « ; » pour Excel : une écriture par encaissement, puis, si une date de clôture
 * est donnée, l'écriture des produits constatés d'avance. Prix saisis TTC ; montants en CDF si un taux de change est donné.
 */
export function csvJournal(paiements, { du = null, au = null, comptes = {}, cloture = null } = {}) {
  const c = { ...COMPTES_DEFAUT, ...comptes };
  const taux = Number(c.tauxChange) > 0 ? Number(c.tauxChange) : 1, devise = taux === 1 ? "USD" : "CDF";
  const tva = Number(c.tauxTVA) > 0 ? Number(c.tauxTVA) : 0;
  const P = valides(paiements).filter(p => (!du || Date.parse(p.date) >= Date.parse(du)) && (!au || Date.parse(p.date) < Date.parse(au) + JOUR))
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  const L = [["Date", "Journal", "N° pièce", "Compte", "Libellé", `Débit (${devise})`, `Crédit (${devise})`]];
  P.forEach((p, i) => {
    const piece = `VT-${String(i + 1).padStart(4, "0")}`;
    const ttc = arr(Number(p.montant) * taux), ht = arr(ttc / (1 + tva)), t = arr(ttc - ht);
    const lib = `${(OFFRES.find(o => o.id === p.offre) || {}).l || "Abonnement"} ${p.nom || ""}${p.ref ? ` réf. ${p.ref}` : ""}`.trim();
    L.push([dateFr(p.date), "VT", piece, c.tresorerie, `${c.libTresorerie} · ${lib}`, nb(ttc), ""]);
    L.push([dateFr(p.date), "VT", piece, c.produit, `${c.libProduit} · ${lib}`, "", nb(ht)]);
    if (t) L.push([dateFr(p.date), "VT", piece, c.tva, `TVA facturée · ${lib}`, "", nb(t)]);
  });
  if (cloture) {
    const { total } = produitsConstatesDAvance(paiements, cloture);
    const m = arr((total * taux) / (1 + tva));
    if (m) {
      L.push([dateFr(cloture), "OD", "PCA-1", c.produit, `Produits constatés d'avance au ${dateFr(cloture)} (part non courue des abonnements)`, nb(m), ""]);
      L.push([dateFr(cloture), "OD", "PCA-1", c.pca, `Produits constatés d'avance au ${dateFr(cloture)}`, "", nb(m)]);
    }
  }
  return "﻿" + L.map(l => l.map(cellule).join(";")).join("\n");
}

/** Liste des encaissements, CSV « ; ». */
export function csvEncaissements(paiements) {
  const L = [["Date", "Apprenant", "E-mail", "Offre", "Durée", "Montant (USD)", "Opérateur", "Référence", "Téléphone", "Accès jusqu'au", "Origine", "Statut", "Note"]];
  (paiements || []).slice().sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).forEach(p => L.push([
    dateFr(p.date), p.nom, p.mail, (OFFRES.find(o => o.id === p.offre) || {}).l || "", (DUR.find(d => d.id === p.dureeId) || {}).l || "",
    nb(Number(p.montant) || 0), libelleOperateur(p.operateur), p.ref, p.tel, p.fin ? dateFr(p.fin) : "",
    { manuel: "Validation manuelle", reprise: "Reprise", agregateur: "Paiement automatique" }[p.source] || p.source, p.statut === "annule" ? "Annulé" : "Valide", p.note,
  ]));
  return "﻿" + L.map(l => l.map(cellule).join(";")).join("\n");
}

/**
 * Reprise des abonnements payés avant la mise en place du journal : une ligne estimée par abonné payant (code non offert)
 * qui n'a encore aucune ligne. Montant = prix de l'offre correspondant à sa durée ; date = génération du code, ou
 * expiration moins la durée. Les durées sans prix (6 mois, à vie) sont signalées à part, à compléter à la main.
 */
export function aReprendre(users, paiements, offres = OFFRES) {
  const deja = new Set(valides(paiements).map(p => p.uid).concat((paiements || []).filter(p => p.statut === "annule").map(p => p.uid)));
  const L = [], sansPrix = [];
  (users || []).filter(u => estPaye(u) && u.uid && !deja.has(u.uid) && u.dateExpiration).forEach(u => {
    const d = DUR.find(x => x.id === u.dureeId);
    const prix = prixDeDuree(u.dureeId, offres);
    if (!d || prix == null) { sansPrix.push(u); return; }
    const date = u.codeGenereLe || new Date(Date.parse(u.dateExpiration) - d.j * JOUR).toISOString();
    L.push(nouveauPaiement({ u, dureeId: u.dureeId, montant: prix, ref: u.demandeRef || "", tel: u.demandeTel || "", date, fin: u.dateExpiration, source: "reprise", note: "Montant estimé d'après l'offre : à vérifier." }));
  });
  return { lignes: L, sansPrix };
}
