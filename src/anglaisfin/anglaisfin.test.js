import { MODULES_ANGLAIS_FIN, PLAN_ANGLAIS_FIN } from "./modules";
import { SCHEMAS } from "../fiscal/CodeImpots";
import PLAN from "../ef/syscohada/plan.json";

const COMPTES = Object.fromEntries(PLAN);
const sansAccents = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").replace(/\./g, "").toLowerCase();
const APF1 = MODULES_ANGLAIS_FIN[0];
const bloc = titre => APF1.blocs.find(b => (b.titre || "").startsWith(titre));

test("plan du parcours en 6 modules ; APF1 rédigé, gratuit, aligné sur le plan", () => {
  expect(PLAN_ANGLAIS_FIN.map(([id]) => id)).toEqual(["APF1", "APF2", "APF3", "APF4", "APF5", "APF6"]);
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
