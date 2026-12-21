import LEXIQUE from "./lexique.json";
import { lireParties } from "../anglais/langues";

// ══════════════════ ANGLAIS POUR LA FINANCE : PASSAGES ANGLAIS D'UN TEXTE FRANÇAIS ══════════════════
// Les textes du parcours mêlent le français et l'anglais (« on vérifie l'équilibre avec le trial balance »).
// Pour la voix, chaque texte est découpé en passages français et anglais : le français est lu par la voix française,
// l'anglais par la voix anglaise britannique (même timbre), voir api/voix.js.
//
// Le lexique (lexique.json) classe chaque mot sans accent des textes du parcours :
// - « en » : mot anglais (trade, payables, statement…) ;
// - « amb » : mot des deux langues (balance, capital, total, sigles…) : anglais seulement à côté d'un mot anglais ;
// - « fr » : mot français.
// Classement établi d'après la fréquence des mots dans chaque langue (wordfreq), puis relu à la main.
// Un mot nouveau doit y être ajouté (test src/anglaisfin/termes.test.js) ; un mot absent est lu en français.

const CLASSE = new Map();
["en", "amb", "fr"].forEach(c => (LEXIQUE[c] || []).forEach(w => CLASSE.set(w, c)));

// Petits mots des deux langues : jamais anglais en fin de passage (« credit, on passe… »)
const PETITS = new Set(["a", "an", "on", "in", "or", "as", "me", "us", "son", "site", "cent"]);
const MOT = /[A-Za-zÀ-ÿ]+(?:[-'’][A-Za-zÀ-ÿ]+)*/y;
const NOMBRE = /\d+(?:[.,]\d+)*(?:\s?%)?/y;
const ELISION = /^((?:[lLdDnNsScCjJmM]|[qQ]u)['’])([A-Za-z].*)$/;
const LIEN = /^[\s,/()–.-]+$/;
const PONCTUATION = /[,;:()/]|\.(\s|$)/;

// Découpe en jetons : mots (« w »), nombres (« n ») et séparateurs (« s ») ; l'élision (« l'income ») est un mot français à part
export function jetons(texte) {
  const t = String(texte == null ? "" : texte), out = [];
  let i = 0, sep = "";
  const finSep = () => { if (sep) { out.push({ k: "s", x: sep }); sep = ""; } };
  while (i < t.length) {
    const avant = i > 0 ? t[i - 1] : "";
    MOT.lastIndex = i; NOMBRE.lastIndex = i;
    const m = /[A-Za-zÀ-ÿ]/.test(avant) ? null : MOT.exec(t);
    const n = m ? null : NOMBRE.exec(t);
    if (m) {
      finSep();
      const e = ELISION.exec(m[0]);
      if (e) { out.push({ k: "w", x: e[1] }); out.push({ k: "w", x: e[2] }); } else out.push({ k: "w", x: m[0] });
      i += m[0].length;
    } else if (n && n.index === i) { finSep(); out.push({ k: "n", x: n[0] }); i += n[0].length; }
    else { sep += t[i]; i++; }
  }
  finSep();
  return out;
}

export function classe(mot) {
  if (/[À-ÿ]/.test(mot) || /['’]$/.test(mot)) return "fr";
  return CLASSE.get(mot) || "fr";
}

// Découpe un texte en [{ t, en }] (passages consécutifs de même langue fusionnés), comme segmentsLangues
export function segmentsTermes(texte) {
  const T = jetons(texte), n = T.length, en = new Array(n).fill(false);
  const cl = q => (T[q].k === "w" ? classe(T[q].x) : T[q].k === "n" ? "num" : "sep");
  const sep = (x, y) => T.slice(x + 1, y).filter(j => j.k === "s").map(j => j.x).join("");
  let i = 0;
  while (i < n) {
    if (T[i].k !== "w" || cl(i) === "fr") { i++; continue; }
    let j = i, fin = i;
    while (j < n) {
      if (T[j].k === "w") { if (cl(j) === "fr") break; fin = j; j++; continue; }
      if (T[j].k === "n" || LIEN.test(T[j].x)) { j++; continue; }
      break;
    }
    // nombre collé à la fin (« 31 December 2021 ») : lu en anglais
    if (fin + 2 < n && T[fin + 1].k === "s" && /^\s+$/.test(T[fin + 1].x) && T[fin + 2].k === "n") fin += 2;
    let a = i, b = fin;
    // en tête : un mot des deux langues suivi d'une ponctuation reste français
    while (a < b) {
      if (T[a].k !== "w") { a++; continue; }
      if (cl(a) !== "amb") break;
      let q = a + 1; while (q <= b && T[q].k === "s") q++;
      if (PONCTUATION.test(sep(a, q))) { a = q; continue; }
      break;
    }
    // en queue : un mot des deux langues précédé d'une ponctuation, ou un petit mot, reste français
    while (b > a) {
      if (T[b].k === "s") { b--; continue; }
      if (T[b].k === "n" || cl(b) !== "amb") break;
      let q = b - 1; while (q >= a && T[q].k === "s") q--;
      if (PETITS.has(T[b].x.toLowerCase()) || PONCTUATION.test(sep(q, b))) { b = q; continue; }
      break;
    }
    while (b > a && T[b].k === "s") b--;
    let anglais = false;
    for (let q = a; q <= b; q++) if (T[q].k === "w" && cl(q) === "en") anglais = true;
    if (anglais) for (let q = a; q <= b; q++) en[q] = true;
    i = fin + 1;
  }
  const out = [];
  T.forEach((j, q) => { const d = out[out.length - 1]; if (d && d.en === en[q]) d.t += j.x; else out.push({ t: j.x, en: en[q] }); });
  return out;
}

// Mots sans accent absents du lexique (à classer dans lexique.json)
export const motsInconnus = texte => jetons(texte).filter(j => j.k === "w" && !/[À-ÿ]/.test(j.x) && !/['’]$/.test(j.x) && !CLASSE.has(j.x)).map(j => j.x);

// Lecture par la voix du téléphone (secours) : chaque passage avec la voix de sa langue, comme lireBilingue
export const lireTermes = (texte, lire, fin) => lireParties(segmentsTermes(texte), lire, fin);

// ── Version anglaise du diaporama (src/anglaisfin/english.js) : texte anglais, passages français entre ‹ › ──
// (intitulés SYSCOHADA, faux amis) ; chaque passage est lu par la voix de sa langue.
export function segmentsFrancais(texte) {
  const out = [];
  String(texte || "").split(/([‹›])/).reduce((fr, x) => {
    if (x === "‹") return true;
    if (x === "›") return false;
    if (x) { const d = out[out.length - 1]; if (d && d.en === !fr) d.t += x; else out.push({ t: x, en: !fr }); }
    return fr;
  }, false);
  return out;
}
export const sansChevrons = t => String(t == null ? "" : t).replace(/[‹›]/g, "");
export const lireAnglaisTermes = (texte, lire, fin) => lireParties(segmentsFrancais(texte), lire, fin);
