import { CONTENU } from "./fiches";

// ══════════════════ ANGLAIS : LECTURE BILINGUE (français + anglais) ══════════════════
// Les textes du parcours d'anglais mélangent les deux langues (« on dit get in pour monter »). La voix française
// prononce mal l'anglais : on découpe donc chaque texte en passages français et anglais, lus chacun avec sa voix.
// Un passage anglais est une suite de mots du vocabulaire anglais du parcours contenant au moins un mot « sûr »
// (les mots qui existent aussi en français, comme on, in, taxi ou bus, ne suffisent pas à basculer en anglais).

const mots = t => (String(t).match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) || []).map(m => m.toLowerCase().replace(/’/g, "'"));
const COLONNES_ANGLAISES = /^(phrase|exemple|phrasal verb|verbe|monter|descendre)$/i;
const SUPPLEMENT = "phrasal verbs verb wear wears wearing get dressed fill out set off turn off recall reimburse backup home late tie every day work the morning all ing look out call me";

export const VOCAB = new Set([
  ...CONTENU.flatMap(c => c.fiches.flatMap(f => [...mots(f.v), ...mots(f.ex)])),
  ...CONTENU.flatMap(c => c.tableau.lignes.flatMap(l => l.filter((_, k) => COLONNES_ANGLAISES.test(c.tableau.entetes[k] || "")).flatMap(mots)))
    .filter(w => !/[À-ÿ]/.test(w)),
  ...mots(SUPPLEMENT),
]);
// Mots communs aux deux langues (ou noms propres) : ils restent en français s'ils sont seuls
export const AMBIGUS = new Set(["on", "in", "a", "an", "car", "six", "minutes", "bus", "taxi", "photo", "budget", "train", "moto", "stop", "job", "report",
  "cap", "me", "us", "front", "office", "stock", "pagne", "gombe", "victoire", "kinshasa", "kintambo", "tshala", "junior", "grace", "mama", "nsimba", "kalala", "papa",
  "taxis", "photos", "test", "or", "as", "son", "site"]);

// Particules communes aux deux langues : en tête d'un passage anglais, elles restent anglaises (« in, on, off »)
const PARTICULES_AMBIGUES = new Set(["in", "on", "a", "an", "me", "us"]);
const estAnglais = w => VOCAB.has(w);
const estSur = w => estAnglais(w) && !AMBIGUS.has(w);

// Découpe un texte en [{ t, en }] (passages consécutifs de même langue fusionnés)
export function segmentsLangues(texte) {
  const t = String(texte || ""), toks = [];
  let dernier = 0;
  for (const m of t.matchAll(/[A-Za-zÀ-ÿ]+(?:['’][A-Za-zÀ-ÿ]+)?/g)) {
    if (m.index > dernier) toks.push({ sep: t.slice(dernier, m.index) });
    toks.push({ mot: m[0], w: m[0].toLowerCase().replace(/’/g, "'") });
    dernier = m.index + m[0].length;
  }
  if (dernier < t.length) toks.push({ sep: t.slice(dernier) });
  // Passages anglais : mots anglais reliés par des espaces, virgules, tirets ou barres obliques
  const en = new Array(toks.length).fill(false);
  let i = 0;
  while (i < toks.length) {
    if (!(toks[i].mot && estAnglais(toks[i].w))) { i++; continue; }
    let j = i, fin = i;
    while (j < toks.length) {
      const x = toks[j];
      if (x.mot) { if (!estAnglais(x.w) || /[À-ÿ]/.test(x.mot)) break; fin = j; j++; continue; }
      if (/^[\s,/-]+$/.test(x.sep)) { j++; continue; }
      break;
    }
    // On retire les mots ambigus en tête (« taxi, get in ») ; en queue, ils font partie du verbe (« get in ») ; il faut au moins un mot sûr
    let a = i, b = fin;
    while (a <= b && (!toks[a].mot || (AMBIGUS.has(toks[a].w) && !PARTICULES_AMBIGUES.has(toks[a].w)))) a++;
    while (b >= a && !toks[b].mot) b--;
    const sur = toks.slice(a, b + 1).some(x => x.mot && estSur(x.w));
    if (sur && a <= b) for (let k = a; k <= b; k++) en[k] = true;
    i = fin + 1;
  }
  const out = [];
  toks.forEach((x, k) => {
    const texteTok = x.mot || x.sep;
    // un séparateur entre deux passages anglais reste anglais
    const langue = x.mot ? en[k] : (en[k - 1] && en[k + 1]);
    const prec = out[out.length - 1];
    if (prec && prec.en === langue) prec.t += texteTok; else out.push({ t: texteTok, en: langue });
  });
  // les morceaux sans lettre (ponctuation seule) rejoignent le passage précédent
  return out.reduce((r, s) => { if (r.length && !/[A-Za-zÀ-ÿ0-9]/.test(s.t)) r[r.length - 1].t += s.t; else r.push({ ...s }); return r; }, [])
    .filter(s => s.t.trim());
}

// Voix anglaise de l'appareil (sans dépendre du lecteur audio)
export function voixAnglaise() {
  const s = typeof window !== "undefined" && window.speechSynthesis; if (!s || !s.getVoices) return null;
  const v = s.getVoices();
  return v.find(x => /^en[-_]GB/i.test(x.lang)) || v.find(x => /^en[-_]US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null;
}

// Lit un texte bilingue : chaque passage avec sa voix, l'un après l'autre. lire(t, en, fin) lit un passage et renvoie
// une fonction d'annulation ; fin() est appelée une fois à la fin du texte. Renvoie une fonction d'annulation.
export function lireBilingue(texte, lire, fin) { return lireParties(segmentsLangues(texte), lire, fin); }
// Même lecture pour des passages déjà découpés [{ t, en }] (par exemple segmentsTermes, anglais pour la finance)
export function lireParties(parts, lire, fin) {
  let i = 0, stop = false, annuler = () => {};
  const suite = () => { if (stop) return; if (i >= parts.length) { fin(); return; } const p = parts[i++]; annuler = lire(p.t, p.en, suite); };
  suite();
  return () => { stop = true; annuler(); };
}
