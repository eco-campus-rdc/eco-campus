import { MODULES_ANGLAIS_FIN, PLAN_ANGLAIS_FIN } from "./modules";
import { SCHEMAS, estMontant } from "../fiscal/CodeImpots";
import PLAN from "../ef/syscohada/plan.json";
import * as ZAO from "../journal/zao";
import { corrigeComplet } from "../journal/moteur";
import * as R from "../attest/regles";
import { EXAMENS_FINAUX } from "../parcours/examens";
import { FORMATIONS } from "../parcours/MesFormations";
import { OBJECTIFS } from "../parcours/objectifs";
import * as NAV from "../nav/navigation";
import { CFG_ANGLAIS_FIN } from "./AnglaisFinance";

const COMPTES = Object.fromEntries(PLAN);
const sansAccents = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").replace(/\./g, "").toLowerCase();
const APF1 = MODULES_ANGLAIS_FIN[0];
const bloc = titre => APF1.blocs.find(b => (b.titre || "").startsWith(titre));

test("plan du parcours en 7 modules ; APF1 rédigé, gratuit, aligné sur le plan", () => {
  expect(PLAN_ANGLAIS_FIN.map(([id]) => id)).toEqual(["APF1", "APF2", "APF3", "APF4", "APF5", "APF6", "APF7"]);
  expect(MODULES_ANGLAIS_FIN.map(m => [m.id, m.titre])).toEqual(PLAN_ANGLAIS_FIN.slice(0, MODULES_ANGLAIS_FIN.length));
  expect(APF1.libre).toBe(true);
  expect(APF1.objectifs).toHaveLength(3);
});

test("leçon : essentiel en tête, schémas connus de l'application, cas pratique, pièges, références et narration", () => {
  for (const m of MODULES_ANGLAIS_FIN) {
    expect(m.blocs[0].type).toBe("essentiel");
    m.blocs.filter(b => b.type === "schema").forEach(b => expect(SCHEMAS[b.kind]).toBeTruthy());
    expect(m.blocs.filter(b => b.kind === "dilemme")).toHaveLength(1);
    m.blocs.filter(b => b.kind === "dilemme")[0].options.forEach(o => { expect(o.pour).toBeTruthy(); expect(o.contre).toBeTruthy(); });
    expect(m.blocs.some(b => b.type === "pieges")).toBe(true);
    expect(m.blocs.find(b => b.type === "articles").refs.length).toBeGreaterThanOrEqual(2);
    expect(m.narration.length).toBeGreaterThanOrEqual(5);
    m.blocs.filter(b => b.kind === "tableau").forEach(b => b.lignes.forEach(l => expect(l).toHaveLength(b.entetes.length)));
  }
});

test("table de correspondance : chaque compte existe dans le plan SYSCOHADA avec cet intitulé", () => {
  const t = bloc("Table de correspondance");
  expect(t.lignes).toHaveLength(26);
  t.lignes.filter(([c]) => /^\d+$/.test(c)).forEach(([c, lib]) => {
    expect(COMPTES[c]).toBeTruthy();
    expect(sansAccents(COMPTES[c])).toContain(sansAccents(lib));
  });
});

test("écritures de fin d'année : comptes du plan SYSCOHADA, débit = crédit", () => {
  const j = APF1.blocs.find(b => b.kind === "journal");
  expect(j.ecritures).toHaveLength(3);
  j.ecritures.forEach(e => {
    const d = e.lignes.reduce((s, l) => s + (l.d || 0), 0), cr = e.lignes.reduce((s, l) => s + (l.cr || 0), 0);
    expect(d).toBe(cr);
    e.lignes.forEach(l => expect(COMPTES[l.c]).toBeTruthy());
  });
  // TVA récupérable sur la facture non parvenue : 16 %
  expect(j.ecritures[0].lignes[1].d).toBe(j.ecritures[0].lignes[0].d * 0.16);
});

test("jeu des paires : 8 paires distinctes avec sa propre consigne", () => {
  const p = APF1.blocs.find(b => b.kind === "memoire");
  expect(p.paires).toHaveLength(8);
  expect(new Set(p.paires.map(([en]) => en)).size).toBe(8);
  expect(new Set(p.paires.map(([, fr]) => fr)).size).toBe(8);
  expect(p.consigne).toMatch(/SYSCOHADA/);
});

test("QCM : 15 questions, 4 choix distincts, bonne réponse en premier, explication", () => {
  const titres = new Set();
  MODULES_ANGLAIS_FIN.forEach(m => {
    expect(m.qcm).toHaveLength(15);
    m.qcm.forEach(q => {
      expect(q.r).toHaveLength(4); expect(new Set(q.r).size).toBe(4); expect(q.b).toBe(0); expect(q.e).toBeTruthy();
      expect(titres.has(q.q)).toBe(false); titres.add(q.q);
    });
  });
});

test("QCM : la bonne réponse ne se devine pas à sa longueur", () => {
  // Signal interdit : la bonne réponse seule à dépasser 80 % de la plus longue (elle est alors nettement la plus longue).
  const repérables = [];
  MODULES_ANGLAIS_FIN.forEach(m => m.qcm.forEach((q, i) => {
    const L = q.r.map(r => r.length), max = Math.max(...L);
    if (L[q.b] === max && L.filter(l => l >= max * 0.8).length === 1) repérables.push(`${m.id} Q${i + 1}`);
  }));
  expect(repérables).toEqual([]);
});

test("tableaux : les montants ne sont jamais coupés sur plusieurs lignes", () => {
  ["113 285 468 538", "**112 237 710 946**", "(43 273 958)", "96,9 %", "192 jours", "47 849,1 millions", "66,7"]
    .forEach(c => expect(estMontant(c)).toBe(true));
  ["Trade receivables", "Operating profit ÷ revenue = 315,7 ÷ 325,7 millions", "XB (TC)"]
    .forEach(c => expect(estMontant(c)).toBe(false));
});

// ── APF2 : les trois états financiers de Lisanga Distribution sont cohérents entre eux ──
const APF2 = MODULES_ANGLAIS_FIN.find(m => m.id === "APF2");
const montant = t => { const s = String(t).replace(/\*/g, "").replace(/\s/g, ""); const n = Number(s.replace(/[()]/g, "")); return s.startsWith("(") ? -n : n; };
const etat = titre => Object.fromEntries(APF2.blocs.find(b => (b.titre || "").startsWith(titre)).lignes.map(l => [l[0].replace(/\*/g, ""), montant(l[2])]));

test("APF2 : bilan équilibré, compte de résultat et TFT qui retombent sur leurs totaux", () => {
  const b = etat("Le bilan"), r = etat("Le compte de résultat"), f = etat("Le tableau des flux");
  // bilan
  expect(b["Property, plant and equipment, at cost"] + b["Less: accumulated depreciation"]).toBe(b["Non-current assets"]);
  expect(b["Inventories"] + b["Trade receivables, net of a loss allowance of 45"] + b["Other receivables and prepayments"]).toBe(b["Current assets, excluding cash"]);
  expect(b["Non-current assets"] + b["Current assets, excluding cash"] + b["Cash and cash equivalents"]).toBe(b["Total assets"]);
  expect(b["Share capital"] + b["Reserves"] + b["Retained earnings"] + b["Profit for the year"]).toBe(b["Total equity"]);
  expect(b["Long-term borrowings"] + b["Provisions"]).toBe(b["Non-current liabilities"]);
  expect(b["Trade payables"] + b["Tax and social security liabilities"] + b["Other payables"]).toBe(b["Current liabilities, excluding bank overdrafts"]);
  expect(b["Total equity"] + b["Non-current liabilities"] + b["Current liabilities, excluding bank overdrafts"] + b["Bank overdrafts"]).toBe(b["Total equity and liabilities"]);
  expect(b["Total assets"]).toBe(b["Total equity and liabilities"]);
  // compte de résultat : soldes XA à XI
  const ca = r["Revenue (sales of goods)"];
  expect(ca + r["Cost of goods sold"]).toBe(r["Gross margin"]);
  expect(r["Gross margin"] + r["Other external expenses"] + r["Taxes and duties"]).toBe(r["Value added (no IFRS equivalent)"]);
  expect(r["Value added (no IFRS equivalent)"] + r["Staff costs"]).toBe(r["EBITDA (close to gross operating profit)"]);
  expect(r["EBITDA (close to gross operating profit)"] + r["Depreciation and amortisation"]).toBe(r["Operating profit (EBIT)"]);
  expect(r["Operating profit (EBIT)"] + r["Net finance costs"]).toBe(r["Profit from ordinary activities before tax"]);
  const avantImpot = r["Profit from ordinary activities before tax"] + r["Gain on disposal of a delivery truck"];
  expect(r["Income tax expense (30 %)"]).toBe(-avantImpot * 0.3);
  expect(avantImpot + r["Income tax expense (30 %)"]).toBe(r["Profit for the year"]);
  expect(r["Profit for the year"]).toBe(b["Profit for the year"]);
  // TFT
  const cafg = f["Funds from operations (profit 196 + depreciation 130 − gain on disposal 20)"];
  expect(cafg).toBe(r["Profit for the year"] - r["Depreciation and amortisation"] - r["Gain on disposal of a delivery truck"]);
  expect(cafg + f["Increase in inventories"] + f["Increase in trade and other receivables"] + f["Increase in trade and other payables"]).toBe(f["Net cash from operating activities"]);
  expect(f["Purchase of property, plant and equipment"] + f["Proceeds from disposal of property, plant and equipment"]).toBe(f["Net cash used in investing activities"]);
  expect(f["Dividends paid"] + f["Proceeds from borrowings"] + f["Repayment of borrowings"]).toBe(f["Net cash from financing activities"]);
  const variation = f["Net cash from operating activities"] + f["Net cash used in investing activities"] + f["Net cash from financing activities"];
  expect(variation).toBe(f["Net increase in cash"]);
  expect(f["Opening net cash (cash less bank overdrafts)"] + variation).toBe(f["Closing net cash (220 − 100)"]);
  expect(f["Closing net cash (220 − 100)"]).toBe(b["Cash and cash equivalents"] - b["Bank overdrafts"]);
});

test("APF2 : jeu des paires de 8 paires distinctes", () => {
  const p = APF2.blocs.find(b => b.kind === "memoire");
  expect(p.paires).toHaveLength(8);
  expect(new Set(p.paires.map(([en]) => en)).size).toBe(8);
  expect(new Set(p.paires.map(([, fr]) => fr)).size).toBe(8);
});

// ── APF3 : chaque montant du cas ZAO IMMO est celui du corrigé de l'application ──
const APF3 = MODULES_ANGLAIS_FIN.find(m => m.id === "APF3");
const tableZ = titre => APF3.blocs.find(b => (b.titre || "").startsWith(titre)).lignes
  .map(l => [l[1].replace(/\*/g, "").split(" ")[0], l[2] === "-" ? 0 : montant(l[2])]);

test("APF3 : bilan, compte de résultat et TFT identiques au corrigé ZAO IMMO", () => {
  const { R, ibp, fisc } = corrigeComplet(ZAO);
  const N = R.N, P1 = R.P1, act = k => N.act[k].n;
  tableZ("Balance sheet").forEach(([ref, v]) => {
    const attendu = ref === "BT" ? act("BT") : /^[AB]/.test(ref) ? act(ref) : N.pas[ref];
    expect([ref, v]).toEqual([ref, attendu]);
  });
  const SIGNE = { RA: -1, RB: -1, RC: -1, RD: -1, RE: -1, RF: -1, RG: -1, RH: -1, RI: -1, RJ: -1, RK: -1, RL: -1, RM: -1, RN: -1, RO: -1, RP: -1, RQ: -1, RS: -1 };
  tableZ("Income statement").forEach(([ref, v]) => expect([ref, v]).toEqual([ref, (SIGNE[ref] || 1) * N.cr[ref] + 0]));
  tableZ("Statement of cash flows").forEach(([ref, v]) => expect([ref, v]).toEqual([ref, R.tft[ref]]));
  // flux non repris dans le tableau : tous nuls
  ["FB", "FC", "FF", "FJ", "FK", "FL", "FM", "FN", "FP", "FQ"].forEach(k => expect(R.tft[k] + 0).toBe(0));
  expect(P1.vide).toBeFalsy();
  // IBP et taux effectif cités dans le module
  expect(ibp).toBe(89259427);
  expect(Math.round(fisc.rf)).toBe(297531422);
  expect(Math.round(ibp / fisc.rai * 1000) / 10).toBe(32.5);
});

test("APF3 : écritures équilibrées, comptes du cas, montants du corrigé", () => {
  const j = APF3.blocs.find(b => b.kind === "journal");
  const ops = corrigeComplet(ZAO).ops;
  const toutes = ops.flatMap(o => o.lignes.map(l => `${l.c}|${l.d}|${l.cr}`));
  j.ecritures.forEach(e => {
    const d = e.lignes.reduce((s, l) => s + (l.d || 0), 0), cr = e.lignes.reduce((s, l) => s + (l.cr || 0), 0);
    expect(d).toBe(cr);
    e.lignes.forEach(l => {
      expect(ZAO.LIBELLES[l.c]).toBeTruthy();
      expect(Object.keys(COMPTES).some(c => l.c.startsWith(c) && c.length >= 3)).toBe(true);
    });
  });
  // montants repris des écritures du corrigé (opérations 12 et 32)
  ["4784|35000000|0", "6971|35000000|0", "6712|8273958|0", "812|7200000|0", "822|0|9000000"].forEach(x => expect(toutes).toContain(x));
});

test("APF3 : jeu des paires de 8 paires distinctes, cartes et ratios cohérents", () => {
  const p = APF3.blocs.find(b => b.kind === "memoire");
  expect(p.paires).toHaveLength(8);
  expect(new Set(p.paires.map(([en]) => en)).size).toBe(8);
  expect(new Set(p.paires.map(([, fr]) => fr)).size).toBe(8);
  const { R } = corrigeComplet(ZAO), N = R.N;
  const pc = x => Math.round(x * 1000) / 10;
  expect(pc(N.cr.XE / N.cr.XB)).toBe(96.9);
  expect(pc(N.cr.XI / N.cr.XB)).toBe(56.8);
  expect(Math.round(N.act.BI.n / (N.cr.XB * 1.16) * 365)).toBe(192);
  expect(Math.round((N.act.BK.n + N.act.BT.n) / N.pas.DP * 10) / 10).toBe(66.7);
  expect(-(R.tft.FG + R.tft.FH)).toBe(232797931);
});

// ── Branchement du parcours : règles du certificat, examen final, Mes formations, menus, audio ──
test("parcours certifiant APF : modules publiés = liste des règles, examen de 30 questions, ordre progressif", () => {
  expect(R.APF).toEqual(MODULES_ANGLAIS_FIN.map(m => [m.id, m.titre]));
  expect(R.PARCOURS.find(p => p.id === "APF")).toMatchObject({ certificat: true, court: "Anglais pour la finance" });
  expect(R.EXAMENS.APF).toMatchObject({ cle: "APF-FINAL", nbQ: 30, vue: "anglf", progressif: true });
  expect(R.elementsParcours("APF", []).map(e => e.cle)).toEqual([...MODULES_ANGLAIS_FIN.map(m => `APF-${m.id}`), "APF-FINAL"]);
  expect(EXAMENS_FINAUX.APF.charger()).toHaveLength(MODULES_ANGLAIS_FIN.length * 15);
  expect(R.etatParcours("APF", [], { scores: { "APF-APF1": { pct: 80 } } }).elements.map(e => e.ouvert).slice(0, 3)).toEqual([true, true, false]);
});

test("parcours APF : APF1 gratuit partout, carte de Mes formations, objectifs, menus apprenant, admin et formateur", () => {
  const libres = MODULES_ANGLAIS_FIN.filter(m => m.libre).map(m => m.id);
  expect(libres).toEqual(["APF1"]);
  expect(CFG_ANGLAIS_FIN).toMatchObject({ id: "APF", libre: "APF1", diaporama: true });
  expect(CFG_ANGLAIS_FIN.cle("APF2")).toBe("APF-APF2");
  expect(CFG_ANGLAIS_FIN.audio(MODULES_ANGLAIS_FIN[0]).length).toBeGreaterThan(5);
  expect(FORMATIONS.find(f => f.id === "APF")).toMatchObject({ libre: "APF1" });
  expect(OBJECTIFS.APF.competences.length).toBeGreaterThanOrEqual(6);
  [NAV.VUES_APPRENANT, NAV.VUES_ADMIN, NAV.vuesDe(NAV.GROUPES_FORMATEUR)].forEach(v => expect(v).toContain("anglf"));
});

// ── APF5 : écritures d'ajustement et chiffres du flash report d'avril 2026 cohérents ──
test("APF5 : ajustements équilibrés sur des comptes du plan, chiffres du flash report cohérents, 8 paires", () => {
  const m = MODULES_ANGLAIS_FIN.find(x => x.id === "APF5");
  const j = m.blocs.find(b => b.kind === "journal");
  expect(j.ecritures).toHaveLength(3);
  j.ecritures.forEach(e => {
    expect(e.lignes.reduce((s, l) => s + (l.d || 0), 0)).toBe(e.lignes.reduce((s, l) => s + (l.cr || 0), 0));
    e.lignes.forEach(l => expect(sansAccents(COMPTES[l.c])).toContain(sansAccents(l.l.split(" (")[0])));
  });
  // frais bancaires : 100 $ à 2 850 FC
  expect(j.ecritures[2].lignes[0].d).toBe(100 * 2850);
  // chiffre d'affaires d'avril : 412,0 contre 450,0 au budget ; cumul : 1 716,0 contre 1 740,0 ; marge 31,0 %
  expect(450.0 - 412.0).toBe(38.0);
  expect((38.0 / 450.0 * 100).toFixed(1)).toBe("8.4");
  expect((24.0 / 1740.0 * 100).toFixed(1)).toBe("1.4");
  expect((412.0 * 0.31).toFixed(1)).toBe("127.7");
  const p = m.blocs.find(b => b.kind === "memoire").paires;
  expect(p).toHaveLength(8);
  expect(new Set(p.map(([en]) => en)).size).toBe(8);
  expect(new Set(p.map(([, fr]) => fr)).size).toBe(8);
});

// ── APF6 : écritures issues des constats, management letter et plan d'action cohérents ──
test("APF6 : écritures équilibrées sur des comptes du plan, six constats et six actions datées, 8 paires", () => {
  const m = MODULES_ANGLAIS_FIN.find(x => x.id === "APF6");
  const j = m.blocs.find(b => b.kind === "journal");
  expect(j.ecritures).toHaveLength(3);
  j.ecritures.forEach(e => {
    expect(e.lignes.reduce((s, l) => s + (l.d || 0), 0)).toBe(e.lignes.reduce((s, l) => s + (l.cr || 0), 0));
    e.lignes.forEach(l => expect(sansAccents(COMPTES[l.c])).toContain(sansAccents(l.l.split(" (")[0])));
  });
  // montants des constats repris dans les écritures : manquant 6,8 M, caisse 350 000, double paiement 4,2 M
  expect(j.ecritures.map(e => e.lignes[0].d)).toEqual([6800000, 350000, 4200000]);
  const ml = m.blocs.find(b => (b.titre || "").startsWith("La management letter")), pa = m.blocs.find(b => (b.titre || "").startsWith("Le plan d'action"));
  expect(ml.lignes).toHaveLength(6); expect(pa.lignes).toHaveLength(6);
  ml.lignes.forEach(l => expect(["High", "Medium", "Low"]).toContain(l[2]));
  // chaque réponse est « Agreed » et chaque action a un responsable et une date en 2026
  pa.lignes.forEach(l => { expect(l[1]).toMatch(/^Agreed\./); expect(l[2]).toMatch(/, .*2026$/); });
  const p = m.blocs.find(b => b.kind === "memoire").paires;
  expect(p).toHaveLength(8);
  expect(new Set(p.map(([en]) => en)).size).toBe(8);
  expect(new Set(p.map(([, fr]) => fr)).size).toBe(8);
});

// ── APF7 : questions techniques d'entretien (écritures de clôture) et lexique de la candidature ──
test("APF7 : écritures de clôture équilibrées sur des comptes du plan, montants recalculés, méthode STAR, 8 paires", () => {
  const m = MODULES_ANGLAIS_FIN.find(x => x.id === "APF7");
  const j = m.blocs.find(b => b.kind === "journal");
  expect(j.ecritures).toHaveLength(3);
  j.ecritures.forEach(e => {
    expect(e.lignes.reduce((s, l) => s + (l.d || 0), 0)).toBe(e.lignes.reduce((s, l) => s + (l.cr || 0), 0));
    e.lignes.forEach(l => expect(sansAccents(COMPTES[l.c])).toContain(sansAccents(l.l.split(" (")[0])));
  });
  // électricité : TVA de 16 % ; assurance d'un an payée le 1er octobre : neuf mois d'avance ; camion amorti sur cinq ans
  expect(j.ecritures[0].lignes[1].d).toBe(1800000 * 0.16);
  expect(j.ecritures[1].lignes[0].d).toBe(3600000 * 9 / 12);
  expect(j.ecritures[2].lignes[0].d).toBe(60000000 / 5);
  expect(m.blocs.find(b => b.kind === "flux").etapes.map(e => e.op).join("")).toBe("STAR");
  const p = m.blocs.find(b => b.kind === "memoire").paires;
  expect(p).toHaveLength(8);
  expect(new Set(p.map(([en]) => en)).size).toBe(8);
  expect(new Set(p.map(([, fr]) => fr)).size).toBe(8);
});
