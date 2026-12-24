// ══════════════════ TESTS PSYCHOTECHNIQUES : MODE CONCOURS DE RECRUTEMENT ══════════════════
// Trois sections chronométrées séparément, comme les tests en ligne des banques, cabinets et grandes entreprises :
// raisonnement numérique, verbal et logique. On ne revient pas sur une section terminée. À la fin : score par
// section et position par rapport aux autres candidats (meilleur score de chacun, servi par /api/psycho).
import { melanger, permuterOptions, bilanMatieres, versObjet } from "./serie";
import { genererQuestion, generateursPour } from "./generateurs";

export const FORMATS = {
  standard: { id: "standard", label: "Standard", niveaux: ["moyen", "difficile"], d: "Niveau des recrutements courants : banques, microfinance, ONG, administrations." },
  avance: { id: "avance", label: "Avancé", niveaux: ["tresdiff", "expert"], d: "Niveau des cabinets d'audit, des grandes banques et des multinationales." },
};
export const SECTIONS = [
  { id: "numerique", label: "Raisonnement numérique", ico: "table", d: "Tableaux, graphiques, pourcentages et calculs", dur: { standard: 720, avance: 660 }, compo: [["rnum", 7], ["calc", 3]] },
  { id: "verbal", label: "Raisonnement verbal", ico: "abc", d: "Français, logique verbale et anglais", dur: { standard: 420, avance: 390 }, compo: [["fr", 4], ["logv", 3], ["ang", 3]] },
  { id: "logique", label: "Raisonnement logique", ico: "puzzle", d: "Suites, matrices, figures, dominos et schémas", dur: { standard: 600, avance: 540 }, compo: [["suites", 2], ["num", 2], ["mat", 2], ["fig", 2], ["dominos", 1], ["intel", 1]] },
];
export const cleConcours = f => `concours-${f}`;
export const dureeTotale = f => SECTIONS.reduce((s, x) => s + x.dur[f], 0);
export const nbQuestions = SECTIONS.reduce((s, x) => s + x.compo.reduce((a, c) => a + c[1], 0), 0);
export const SEUIL_CLASSEMENT = 10; // position affichée à partir de 10 candidats

// Questions d'une section : banque des deux niveaux du format (non vues d'abord), questions générées, puis les plus anciennes
export function tirerSection(section, format, banque, precedents = [], alea = Math.random) {
  const niv = FORMATS[format].niveaux, rang = new Map(precedents.map((id, i) => [id, i])), out = [];
  section.compo.forEach(([cat, k]) => {
    const pool = banque.filter(q => q.cat === cat && niv.includes(q.niv));
    const neuves = melanger(pool.filter(q => !rang.has(q.id)), alea), vues = pool.filter(q => rang.has(q.id)).sort((a, b) => rang.get(b.id) - rang.get(a.id));
    const gen = niv.some(n => generateursPour(cat, n).length);
    const nGen = gen ? Math.min(k, Math.max(k - neuves.length, Math.round(k * 0.5))) : 0;
    const pris = neuves.slice(0, k - nGen);
    for (let i = 0; i < nGen; i++) {
      const n = niv.filter(x => generateursPour(cat, x).length);
      const q = genererQuestion(cat, n[Math.floor(alea() * n.length)], { alea }); if (q) pris.push(q);
    }
    pris.push(...vues.slice(0, k - pris.length));
    out.push(...pris.slice(0, k));
  });
  return melanger(out, alea).map(q => permuterOptions(q, alea));
}

// Résultat : series[s] questions, reponses[s] réponses de la section s
export function resultatConcours(series, reponses, bonne) {
  const parSection = {}, toutes = [], rep = [];
  let score = 0, total = 0;
  SECTIONS.forEach((sec, s) => {
    const qs = series[s] || [], r = reponses[s] || [], b = qs.filter((q, i) => bonne(q, r[i])).length;
    parSection[sec.id] = [b, qs.length]; score += b; total += qs.length; toutes.push(...qs); rep.push(...qs.map((_, i) => r[i]));
  });
  const bilan = bilanMatieres(toutes, rep, bonne);
  return { score, total, pct: total ? Math.round(score / total * 100) : 0, parSection, parMatiere: versObjet(bilan), bilan };
}

// Position parmi les candidats : repartition[p] = nombre de candidats dont le meilleur score vaut p %
export function position(repartition, pct) {
  const n = (repartition || []).reduce((a, b) => a + b, 0);
  if (!n) return { n: 0, mieuxQue: null };
  let dessous = 0; for (let i = 0; i < pct; i++) dessous += repartition[i] || 0;
  return { n, mieuxQue: Math.round((dessous + (repartition[pct] || 0) / 2) / n * 100) };
}
