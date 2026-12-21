import fs from "fs";
import path from "path";
import { construireManifeste, passages, caracteres } from "./manifeste";
import { cleVoix, empreinte, VOIX_HD } from "./cle";

// La liste blanche des textes des cours (api/_voix-manifeste.json) doit suivre le contenu :
// MAJ_VOIX=1 CI=true npx react-scripts test --watchAll=false src/voix   (régénère le fichier)
const FICHIER = path.join(__dirname, "..", "..", "api", "_voix-manifeste.json");
const man = construireManifeste();

test("liste blanche des voix HD à jour (sinon : MAJ_VOIX=1 … test src/voix)", () => {
  const json = JSON.stringify(man);
  if (process.env.MAJ_VOIX === "1") fs.writeFileSync(FICHIER, json);
  expect(fs.readFileSync(FICHIER, "utf8")).toBe(json);
});

test("clés stables, distinctes selon le mode et la version des voix", () => {
  expect(empreinte("get in")).toBe(empreinte("get in"));
  expect(empreinte("get in")).not.toBe(empreinte("get on"));
  expect(cleVoix("fr", "Bonjour")).toBe(`${VOIX_HD.version}-fr-${empreinte("Bonjour")}-7`);
  expect(cleVoix("fr", "Bonjour")).not.toBe(cleVoix("en", "Bonjour"));
  expect(cleVoix("fr", "x")).toMatch(/^[a-z0-9-]+$/);
});

test("passages par langue : français préparé pour l'oral, anglais intact, textes bilingues découpés", () => {
  expect(passages("fr", "Montant : 3 239 880 FC.")[0][1]).not.toMatch(/3 239/);
  expect(passages("en", " She got in the taxi. ")).toEqual([["en", "She got in the taxi."]]);
  expect(passages("bd0", "On dit get in pour monter.")).toEqual([["fr", "On dit"], ["en", "get in"], ["fr", "pour monter."]]);
  expect(passages("bi0", "On dit get in pour monter.")).toEqual(passages("bd0", "On dit get in pour monter."));
});

test("contenu : tous les parcours, moins de 1,4 million de caractères (environ 35 $ de voix Gemini Pro et Chirp), chaque texte sous la limite de Gemini (4 000 octets)", () => {
  const n = Object.keys(man.e).length, c = caracteres(man);
  expect(n).toBeGreaterThan(2500);
  expect(c).toBeLessThan(1400000);
  Object.values(man.e).forEach(p => { p.forEach(([l, t]) => { expect(["fr", "en"]).toContain(l); expect(t.length).toBeGreaterThan(0); }); expect(Buffer.byteLength(p.map(([, t]) => t).join(" "))).toBeLessThan(4000); });
  // les clés du parcours d'anglais en mode bilingue contiennent bien de l'anglais
  expect(Object.values(man.e).some(p => p.some(([l, t]) => l === "en" && /get in/.test(t)))).toBe(true);
});

test("phrasal verbs : textes mêlés lus en voix découpée (modes « bd »), plus aucune clé « bi » (une seule voix Gemini)", () => {
  expect(Object.keys(man.e).filter(k => /^v2-bi0?-/.test(k))).toHaveLength(0);
  const pv = Object.entries(man.e).filter(([k]) => /^v2-bd0?-/.test(k)).map(([, p]) => p);
  expect(pv.length).toBeGreaterThan(150);
  expect(pv.some(p => p.some(([l, t]) => l === "en" && t === "get in"))).toBe(true);
});

test("anglais pour la finance : voix HD, termes anglais lus par la voix anglaise (modes « te »)", () => {
  const apf = Object.entries(man.e).filter(([k]) => /^v2-te0?-/.test(k)).map(([, p]) => p);
  expect(apf.length).toBeGreaterThan(300);
  expect(apf.some(p => p.some(([l, t]) => l === "en" && t === "trial balance"))).toBe(true);
  // « On parle de debit et de credit, on passe des journal entries… »
  const p = apf.find(x => x.some(([, t]) => t === "journal entries"));
  expect(p.slice(0, 4)).toEqual([["fr", "On parle de"], ["en", "debit"], ["fr", "et de"], ["en", "credit"]]);
  expect(man.voix.termes).toEqual({ fr: "fr-FR-Chirp3-HD-Orus", en: "en-GB-Chirp3-HD-Orus" });
});

test("anglais pour la finance, version anglaise du diaporama : anglais, intitulés SYSCOHADA lus par la voix française (mode « ef »)", () => {
  const ef = Object.entries(man.e).filter(([k]) => /^v2-ef-/.test(k)).map(([, p]) => p);
  expect(ef.length).toBeGreaterThan(250);
  // « 101 ; SYSCOHADA title: Capital social ; In English: Share capital. »
  expect(ef.find(p => p.some(([l, t]) => l === "fr" && t === "Capital social"))).toEqual([["en", "101; SYSCOHADA title:"], ["fr", "Capital social"], ["en", "; In English: Share capital."]]);
  // « Dr » et « Cr » épelés, jamais « Doctor »
  expect(ef.some(p => p.some(([l, t]) => l === "en" && /D R and C R/.test(t)))).toBe(true);
  expect(ef.every(p => p.every(([, t]) => !/[‹›]/.test(t)))).toBe(true);
  expect(passages("ef", "The ‹balance générale› is the trial balance.")).toEqual([["en", "The"], ["fr", "balance générale"], ["en", "is the trial balance."]]);
});
