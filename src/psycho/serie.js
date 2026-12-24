// ══════════════════ TESTS PSYCHOTECHNIQUES : TIRAGE DES SÉRIES ══════════════════
// À chaque série (et à chaque « Recommencer ») :
// - les questions sont tirées au hasard, en privilégiant celles de la banque absentes de la série précédente ;
// - l'ordre des questions est aléatoire ;
// - l'ordre des réponses proposées est permuté (la bonne réponse change de place), sauf quand les options
//   désignent elles-mêmes une position (« Figure A », « A », « B »… alignées sur les lettres de l'écran).

export const melanger = (t, alea = Math.random) => { const x = t.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// Options liées à leur place (lettres) : on ne les déplace pas
export const ordreFixe = q => !q.opts || q.opts.every(o => typeof o === "string" && /^(Figure )?[A-Z]$/.test(o.trim()));

// Permute les options d'une question ; la réponse attendue suit sa nouvelle place. Jamais l'ordre d'origine quand c'est possible.
export function permuterOptions(q, alea = Math.random) {
  if (q.libre || ordreFixe(q) || q.opts.length < 2) return q;
  const id = q.opts.map((_, i) => i);
  let p = melanger(id, alea);
  for (let k = 0; k < 5 && p.every((v, i) => v === i); k++) p = melanger(id, alea);
  if (p.every((v, i) => v === i)) p = [...id.slice(1), id[0]];
  return { ...q, opts: p.map(i => q.opts[i]), a: p.indexOf(q.a) };
}

// Série de n questions tirées dans pool ; precedents : identifiants de la série précédente (renouvelés en priorité)
export function tirerSerie(pool, n, precedents = [], alea = Math.random) {
  const vus = new Set(precedents);
  const neufs = melanger(pool.filter(q => !vus.has(q.id)), alea), revus = melanger(pool.filter(q => vus.has(q.id)), alea);
  const choisies = [...neufs, ...revus].slice(0, Math.min(n, pool.length));
  return melanger(choisies, alea).map(q => permuterOptions(q, alea));
}

// Mémoire des questions déjà posées par test (navigateur), les plus récentes en tête : les 3 dernières séries environ.
// Les questions générées ne sont pas mémorisées (elles changent à chaque fois). Sans stockage : tirage simplement aléatoire.
const cle = test => `psy-derniere-serie-${test}`;
export const MEMOIRE = 60;
export function lirePrecedents(test) { try { return JSON.parse(localStorage.getItem(cle(test)) || "[]"); } catch (e) { return []; } }
export const fusionnerHistorique = (ids, anciens = []) => [...new Set([...ids.filter(id => !String(id).startsWith("gen-")), ...anciens])].slice(0, MEMOIRE);
export function ecrirePrecedents(test, ids) { try { localStorage.setItem(cle(test), JSON.stringify(fusionnerHistorique(ids, lirePrecedents(test)))); } catch (e) { /* stockage indisponible */ } }

// ── Séries équilibrées par matière ──
// Chaque série contient au moins une question de chaque matière disponible au niveau (si le nombre de questions le
// permet), le reste étant réparti selon la taille de la banque. Dans chaque matière : questions de la banque pas
// encore vues en priorité, puis questions générées (suites, calcul, dominos, schémas de nombres, engrenages), puis
// les questions vues il y a le plus longtemps.
export const MATIERES = [
  { id: "suites", label: "Suites et schémas de nombres", cats: ["suites", "num"] },
  { id: "figures", label: "Figures et matrices", cats: ["fig", "mat"] },
  { id: "dominos", label: "Dominos et cartes", cats: ["dominos"] },
  { id: "calcul", label: "Calcul et problèmes", cats: ["calc"] },
  { id: "logique", label: "Logique et jeux d'intelligence", cats: ["intel", "logv"] },
  { id: "francais", label: "Français", cats: ["fr"] },
  { id: "anglais", label: "Anglais", cats: ["ang"] },
  { id: "attention", label: "Attention et observation", cats: ["att"] },
  { id: "meca", label: "Engrenages et mécanique", cats: ["meca"] },
  { id: "numerique", label: "Raisonnement numérique", cats: ["rnum"] },
];
export const matiereDe = cat => (MATIERES.find(m => m.cats.includes(cat)) || { id: "autre" }).id;

// Répartition de n places entre les matières (poids = taille de la banque, au moins une place chacune si possible)
export function quotas(matieres, n, alea = Math.random) {
  const q = Object.fromEntries(matieres.map(m => [m.id, 0]));
  if (!matieres.length) return q;
  const ordre = melanger(matieres, alea);
  if (n < matieres.length) { ordre.slice(0, n).forEach(m => { q[m.id] = 1; }); return q; }
  matieres.forEach(m => { q[m.id] = 1; });
  const reste = n - matieres.length, total = matieres.reduce((s, m) => s + m.poids, 0) || 1;
  const parts = ordre.map(m => ({ id: m.id, v: (reste * m.poids) / total }));
  parts.forEach(p => { q[p.id] += Math.floor(p.v); });
  let manque = n - Object.values(q).reduce((s, v) => s + v, 0);
  parts.sort((x, y) => (y.v - Math.floor(y.v)) - (x.v - Math.floor(x.v)));
  for (let i = 0; manque > 0; i = (i + 1) % parts.length, manque--) q[parts[i].id]++;
  return q;
}

// pool : questions de la banque du niveau (déjà filtrées) ; generer(cat) → question générée ou null ; cats générables
export function tirerSerieEquilibree(pool, n, precedents = [], { generer = null, catsGenerees = [], alea = Math.random } = {}) {
  const rang = new Map(precedents.map((id, i) => [id, i]));
  const matieres = MATIERES.map(m => {
    const banque = pool.filter(x => m.cats.includes(x.cat)), gens = m.cats.filter(c => catsGenerees.includes(c));
    return { ...m, banque, gens, poids: Math.max(banque.length, gens.length ? 4 : 0) };
  }).filter(m => m.poids > 0);
  const q = quotas(matieres, n, alea), choisies = [];
  matieres.forEach(m => {
    const k = q[m.id]; if (!k) return;
    const neuves = melanger(m.banque.filter(x => !rang.has(x.id)), alea);
    const vues = m.banque.filter(x => rang.has(x.id)).sort((x, y) => rang.get(y.id) - rang.get(x.id)); // les plus anciennes d'abord
    const nGen = generer && m.gens.length ? Math.min(k, Math.max(k - neuves.length, Math.round(k * 0.4))) : 0;
    const pris = neuves.slice(0, k - nGen);
    for (let i = 0; i < nGen; i++) { const g = generer(m.gens[Math.floor(alea() * m.gens.length)]); if (g) pris.push(g); }
    pris.push(...vues.slice(0, k - pris.length));
    choisies.push(...pris.slice(0, k));
  });
  // Complément éventuel (banque trop petite) : toute question restante
  if (choisies.length < n) choisies.push(...melanger(pool.filter(x => !choisies.includes(x)), alea).slice(0, n - choisies.length));
  return melanger(choisies, alea).map(x => permuterOptions(x, alea));
}

// Bilan d'une série par matière : [{ id, label, bonnes, total }] dans l'ordre des matières
export function bilanMatieres(qs, reponses, bonne) {
  return MATIERES.map(m => {
    const idx = qs.map((x, i) => i).filter(i => m.cats.includes(qs[i].cat));
    return { id: m.id, label: m.label, bonnes: idx.filter(i => bonne(qs[i], reponses[i])).length, total: idx.length };
  }).filter(b => b.total > 0);
}
export const versObjet = bilan => Object.fromEntries(bilan.map(b => [b.id, [b.bonnes, b.total]]));
