import { CONTENU, PARTICULES, exempleSimple, exempleATrou, exempleAvec } from "./fiches";

// ══════════════════ ANGLAIS : LES PHRASAL VERBS — MODULES DU PARCOURS ══════════════════
// Leçon : l'essentiel, les fiches illustrées (kind « fiches »), un tableau de contraste, un jeu de mémoire
// d'entraînement (kind « memoire »), les pièges et les références. Évaluation : jeux (src/anglais/Jeux.jsx).
// Les 15 QCM par module (banque de l'examen final) sont produits à partir des fiches : particule, sens, traduction.

export const NB_Q_FINAL_ANGLAIS = 30;

// Choix faux déterministes : n éléments de la liste, différents de « bon », à partir d'un décalage
export function distracteurs(liste, bon, n, decalage = 0) {
  const autres = [...new Set(liste)].filter(x => x !== bon);
  return Array.from({ length: Math.min(n, autres.length) }, (_, i) => autres[(decalage + i * 2) % autres.length]).filter((x, i, a) => a.indexOf(x) === i);
}
const completer = (choix, bon, liste, n, d) => {
  const r = [...choix];
  for (let k = 0; r.length < n && k < liste.length * 2; k++) { const x = liste[(d + k) % liste.length]; if (x !== bon && !r.includes(x)) r.push(x); }
  return r;
};

// Particules à ne jamais proposer comme choix faux : elles formeraient un équivalent correct
// (fill out = fill in en anglais américain, hand over ≈ hand in, cut back ≈ cut down, pay off ≈ pay back)
export const EQUIVALENTS = { "fill in": ["out"], "hand in": ["over"], "cut down on": ["back", "down"], "pay back": ["off"], "get to": ["at", "in"] };
export const particulesPour = f => PARTICULES.filter(p => !(EQUIVALENTS[f.v] || []).includes(p));

export function qcmDuModule(m, rang = 0) {
  const q = [];
  m.fiches.forEach((f, i) => {
    const d = rang * 5 + i;
    const pool = particulesPour(f);
    const parts = completer(distracteurs(pool, f.part, 3, d), f.part, pool, 3, d);
    q.push({ q: `Complétez (« ${f.fr} ») : ${exempleATrou(f, "…")}`, r: [f.part, ...parts], b: 0, e: `${f.v} : ${f.sens}` });
    const sens = m.fiches.filter(x => x !== f).map(x => x.sens);
    q.push({ q: `Que signifie « ${f.v} » ?`, r: [f.sens, ...completer(distracteurs(sens, f.sens, 3, i), f.sens, sens, 3, i)], b: 0, e: `« ${exempleSimple(f.ex)} » : ${f.fr}` });
    const autres = completer(distracteurs(pool, f.part, 3, d + 3), f.part, pool, 3, d + 3);
    q.push({ q: `Comment dit-on : « ${f.fr} » ?`, r: [exempleSimple(f.ex), ...autres.map(p => exempleAvec(f, p))], b: 0, e: `${f.v} : ${f.sens}` });
  });
  return q;
}

export const MODULES_ANGLAIS = CONTENU.map((c, rang) => ({
  id: c.id, titre: c.titre, court: c.court, ico: c.ico, col: c.col, duree: c.duree, libre: !!c.libre, resume: c.resume, fiches: c.fiches,
  blocs: [
    { type: "essentiel", texte: c.essentiel },
    { type: "schema", kind: "fiches", titre: `Les ${c.fiches.length} phrasal verbs du module`, fiches: c.fiches },
    { type: "schema", kind: "tableau", titre: c.tableau.titre, entetes: c.tableau.entetes, lignes: c.tableau.lignes },
    { type: "schema", kind: "memoire", titre: "Entraînement : le jeu des paires", paires: c.fiches.map(f => [f.v, f.sens]) },
    { type: "pieges", puces: c.pieges },
    { type: "articles", refs: ["Cambridge Dictionary (dictionary.cambridge.org) : définitions et exemples des verbes à particule du module.",
      "Oxford Learner's Dictionaries (oxfordlearnersdictionaries.com) : emploi des phrasal verbs et place du complément."] },
  ],
  narration: c.narration,
  qcm: qcmDuModule(c, rang),
}));
