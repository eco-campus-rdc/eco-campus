// ══════════════════ TESTS PSYCHOTECHNIQUES : QUESTIONS GÉNÉRÉES ══════════════════
// Exercices fabriqués à chaque série (nombres tirés au hasard, règle fixée par le niveau) : suites de nombres,
// calcul et problèmes, dominos, schémas de nombres (roue, triangles, pyramide) et engrenages.
// Même format que la banque (App.jsx › PSY_BANK) : { id, cat, niv, q, opts, a, exp, schema? } ; la bonne réponse
// est en tête (a = 0) : le tirage (serie.js) permute ensuite les options.

const NIVEAUX = ["facile", "moyen", "difficile", "tresdiff", "expert"];
const rangNiv = niv => Math.max(0, NIVEAUX.indexOf(niv));
let compteur = 0;

// Outils de hasard autour d'une fonction alea() ∈ [0, 1[
const outils = alea => ({
  ent: (a, b) => a + Math.floor(alea() * (b - a + 1)),
  pick: t => t[Math.floor(alea() * t.length)],
  p: x => alea() < x,
});

export const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); // 12 000
const fc = n => `${fmt(n)} FC`;
const usd = n => `${fmt(n)} USD`;
const dec = x => String(x).replace(".", ",");

// Quatre options distinctes, la bonne en tête ; les distracteurs invalides (négatifs, non entiers, doublons) sont écartés
function options(bonne, distracteurs, forme = String, pas = 1) {
  const out = [forme(bonne)], ok = v => typeof v !== "number" || (Number.isFinite(v) && v >= 0 && Number.isInteger(v));
  for (const d of distracteurs) { if (!ok(d)) continue; const s = forme(d); if (!out.includes(s)) out.push(s); if (out.length === 4) break; }
  for (let k = 1; out.length < 4 && typeof bonne === "number"; k++) {
    for (const v of [bonne + k * pas, bonne - k * pas]) { if (out.length < 4 && ok(v) && !out.includes(forme(v))) out.push(forme(v)); }
  }
  return { opts: out, a: 0 };
}

const question = (cat, niv, champs) => ({ id: `gen-${cat}-${niv}-${(++compteur).toString(36)}`, cat, niv, gen: true, ...champs });
const signe = k => (k >= 0 ? `+ ${k}` : `− ${-k}`);

// ───── Suites de nombres (texte) ─────
function suiteNombres(niv, R) {
  const r = rangNiv(niv);
  let t, rep, exp, distr;
  const fin = () => ({ last: t[t.length - 1], prev: t[t.length - 2] });
  if (r === 0) {
    const k = R.ent(2, 9), desc = R.p(0.3), a = R.ent(1, 20);
    t = [0, 1, 2, 3, 4].map(i => (desc ? a + 6 * k - k * i : a + k * i));
    rep = desc ? a + k : a + 5 * k;
    exp = `On ${desc ? "retire" : "ajoute"} ${k} à chaque fois : ${t[4]} ${desc ? "−" : "+"} ${k} = ${rep}.`;
    distr = [rep + 1, rep - 1, desc ? rep - k : rep + k];
  } else if (r === 1) {
    if (R.p(0.5)) {
      const m = R.pick([2, 3]), a = m === 2 ? R.ent(1, 6) : R.ent(1, 3);
      t = [0, 1, 2, 3, 4].map(i => a * m ** i); rep = t[4] * m;
      exp = `Chaque nombre est multiplié par ${m} : ${t[4]} × ${m} = ${rep}.`;
      const { last, prev } = fin(); distr = [last + (last - prev), rep + m, rep - m];
    } else {
      const p = R.ent(3, 9), q = R.ent(1, p - 1), a = R.ent(5, 15);
      t = [a]; for (let i = 1; i < 6; i++) t.push(t[i - 1] + (i % 2 ? p : -q));
      rep = t[5] + p;
      exp = `On ajoute ${p}, puis on retire ${q}, tour à tour : ${t[5]} + ${p} = ${rep}.`;
      distr = [t[5] - q, rep + 1, t[5] + p - q];
    }
  } else if (r === 2) {
    if (R.p(0.5)) {
      const d0 = R.ent(1, 4), s = R.ent(1, 2), a = R.ent(1, 10);
      t = [a]; for (let i = 1; i < 5; i++) t.push(t[i - 1] + d0 + s * (i - 1));
      const dn = d0 + s * 4; rep = t[4] + dn;
      exp = `Les écarts augmentent de ${s} à chaque fois (+${d0}, +${d0 + s}, +${d0 + 2 * s}, +${d0 + 3 * s}) ; le suivant est +${dn} : ${t[4]} + ${dn} = ${rep}.`;
      distr = [t[4] + dn - s, rep + s, rep - 1];
    } else {
      const plus = R.p(0.5), a = plus ? R.ent(1, 5) : R.ent(2, 6);
      t = [a]; for (let i = 1; i < 5; i++) t.push(t[i - 1] * 2 + (plus ? 1 : -1));
      rep = t[4] * 2 + (plus ? 1 : -1);
      exp = `Chaque nombre est doublé, puis on ${plus ? "ajoute" : "retire"} 1 : ${t[4]} × 2 ${plus ? "+" : "−"} 1 = ${rep}.`;
      const { last, prev } = fin(); distr = [t[4] * 2, t[4] * 2 + (plus ? 2 : -2), last + (last - prev)];
    }
  } else if (r === 3) {
    if (R.p(0.5)) {
      const a = R.ent(1, 9), p = R.ent(2, 6), b = R.ent(20, 40), q = R.ent(2, 5);
      const A = i => a + p * i, B = i => b - q * i;
      t = [A(0), B(0), A(1), B(1), A(2), B(2), A(3)]; rep = B(3);
      exp = `Deux suites alternées : ${A(0)}, ${A(1)}, ${A(2)}, ${A(3)} (+${p}) et ${B(0)}, ${B(1)}, ${B(2)}, … (−${q}) : ${B(2)} − ${q} = ${rep}.`;
      distr = [A(4), B(3) + q * 2, rep + 1];
    } else {
      const m = R.ent(2, 6), c = R.pick([-1, 1, 2, 3, -2]);
      t = [0, 1, 2, 3, 4].map(i => (m + i) ** 2 + c); const n = m + 5; rep = n * n + c;
      exp = `Ce sont les carrés ${c > 0 ? "plus" : "moins"} ${Math.abs(c)} : ${m}² ${signe(c)}, ${m + 1}² ${signe(c)}… puis ${n}² ${signe(c)} = ${rep}.`;
      const { last, prev } = fin(); distr = [last + (last - prev), rep + 1, n * n];
    }
  } else {
    const v = R.ent(0, 2);
    if (v === 0) {
      const a = R.ent(1, 6), b = R.ent(2, 9);
      t = [a, b]; for (let i = 2; i < 6; i++) t.push(t[i - 1] + t[i - 2]); rep = t[5] + t[4];
      exp = `Chaque nombre est la somme des deux précédents : ${t[4]} + ${t[5]} = ${rep}.`;
      distr = [t[5] * 2, rep + 1, t[5] + t[5] - t[4]];
    } else if (v === 1) {
      const k = R.pick([2, 3]), m = R.ent(1, 4), a = R.ent(m + 1, m + 4);
      t = [a]; for (let i = 1; i < 5; i++) t.push(t[i - 1] * k - m); rep = t[4] * k - m;
      exp = `Chaque nombre est multiplié par ${k}, puis on retire ${m} : ${t[4]} × ${k} − ${m} = ${rep}.`;
      distr = [t[4] * k, t[4] * k + m, rep - 1];
    } else {
      const d = R.ent(1, 3), a = R.ent(1, 20);
      t = [a]; for (let i = 1; i < 6; i++) t.push(t[i - 1] + d * 2 ** (i - 1)); rep = t[5] + d * 32;
      exp = `Les écarts doublent à chaque fois (+${d}, +${2 * d}, +${4 * d}…) ; le suivant est +${32 * d} : ${t[5]} + ${32 * d} = ${rep}.`;
      distr = [t[5] + d * 16, t[5] + d * 64, rep + d];
    }
  }
  return question("suites", niv, { q: `Quel nombre continue la suite : ${t.join(", ")}, … ?`, ...options(rep, distr), exp });
}

// ───── Calcul et problèmes (texte, montants en francs congolais ou en dollars) ─────
function calcul(niv, R) {
  const r = rangNiv(niv);
  if (r === 0) {
    if (R.p(0.5)) {
      const a = R.ent(12, 89), b = R.ent(12, 89), s = a + b;
      return question("calc", niv, { q: `Combien font ${a} + ${b} ?`, ...options(s, [s + 10, s - 10, s + 1]), exp: `${a} + ${b} = ${s}.` });
    }
    const a = R.ent(6, 12), b = R.ent(3, 9), p = a * b;
    return question("calc", niv, { q: `Combien font ${a} × ${b} ?`, ...options(p, [p + a, p - b, p + 1]), exp: `${a} × ${b} = ${p}.` });
  }
  if (r === 1) {
    if (R.p(0.5)) {
      const pc = R.pick([10, 20, 25, 50]), prix = R.pick([2, 4, 6, 8, 12, 16, 20, 24, 40]) * 1000, rem = prix * pc / 100;
      return question("calc", niv, { q: `Un article coûte ${fc(prix)}. Le vendeur accorde une remise de ${pc} %. Quel est le montant de la remise ?`,
        ...options(rem, [prix - rem, rem * 2, rem / 10], fc, 500), exp: `${pc} % de ${fc(prix)} = ${fmt(prix)} × ${pc} ÷ 100 = ${fc(rem)}.` });
    }
    const n = R.ent(3, 8), part = R.ent(4, 30) * 5000, total = n * part;
    return question("calc", niv, { q: `Une prime de ${fc(total)} est partagée à parts égales entre ${n} agents. Combien reçoit chacun ?`,
      ...options(part, [part + 5000, part - 5000, total / (n + 1)], fc, 2500), exp: `${fmt(total)} ÷ ${n} = ${fc(part)}.` });
  }
  if (r === 2) {
    if (R.p(0.5)) {
      const ht = R.ent(2, 40) * 25000, ttc = ht * 116 / 100;
      return question("calc", niv, { q: `Une facture s'élève à ${fc(ht)} hors taxes. Avec une TVA de 16 %, quel est le montant TTC ?`,
        ...options(ttc, [ht * 16 / 100, ht * 84 / 100, ht * 106 / 100], fc, 1000), exp: `TVA = ${fmt(ht)} × 16 % = ${fc(ht * 16 / 100)} ; TTC = ${fmt(ht)} + ${fmt(ht * 16 / 100)} = ${fc(ttc)}.` });
    }
    const n = R.ent(3, 6), m = R.ent(7, 12), u = R.ent(2, 9) * 500;
    return question("calc", niv, { q: `${n} cahiers coûtent ${fc(n * u)}. Combien coûtent ${m} cahiers ?`,
      ...options(m * u, [m * u + u, n * u + m, m * u - u], fc, 500), exp: `Un cahier coûte ${fmt(n * u)} ÷ ${n} = ${fc(u)} ; ${m} cahiers : ${m} × ${fmt(u)} = ${fc(m * u)}.` });
  }
  if (r === 3) {
    const v = R.ent(0, 2), taux = R.pick([2700, 2750, 2800, 2850, 2900]);
    if (v === 0) {
      const d = R.pick([20, 30, 40, 50, 60, 80, 120, 150]), f = d * taux;
      return question("calc", niv, { q: `Au taux de ${fmt(taux)} FC pour 1 USD (taux d'exemple), combien de francs congolais faut-il pour ${usd(d)} ?`,
        ...options(f, [f / 10, (d + 10) * taux, d * (taux + 100)], fc, 1000), exp: `${d} × ${fmt(taux)} = ${fc(f)}.` });
    }
    if (v === 1) {
      const d = R.pick([20, 30, 40, 50, 60, 80, 120, 150]), f = d * taux;
      return question("calc", niv, { q: `Vous avez ${fc(f)}. Au taux de ${fmt(taux)} FC pour 1 USD (taux d'exemple), combien de dollars obtenez-vous ?`,
        ...options(d, [d + 10, d - 10, d * 10], usd, 5), exp: `${fmt(f)} ÷ ${fmt(taux)} = ${usd(d)}.` });
    }
    let C, t, m, i;
    do { C = R.pick([1000, 1500, 2000, 2500, 3000, 4000, 5000]); t = R.pick([6, 9, 12, 15, 18]); m = R.pick([3, 4, 6, 8, 9]); i = C * t * m / 1200; } while (!Number.isInteger(i));
    return question("calc", niv, { q: `Un prêt de ${usd(C)} est accordé au taux d'intérêt simple de ${t} % par an, pendant ${m} mois. Quel est le montant des intérêts ?`,
      ...options(i, [C * t / 100, i * 2, C * t * m / 100], usd, 5), exp: `Intérêts = ${fmt(C)} × ${t} % × ${m}/12 = ${usd(i)}.` });
  }
  const v = R.ent(0, 2);
  if (v === 0) {
    const r1 = R.pick([10, 20, 25, 30]), r2 = R.pick([5, 10, 20]), prix = R.ent(2, 20) * 20000;
    const net = prix * (100 - r1) * (100 - r2) / 10000, faux = prix * (100 - r1 - r2) / 100;
    return question("calc", niv, { q: `Un article affiché ${fc(prix)} bénéficie d'une remise de ${r1} %, puis d'une seconde remise de ${r2 } % sur le prix déjà réduit. Quel est le prix final ?`,
      ...options(net, [faux, prix * (100 - r1) / 100, net - 1000], fc, 1000),
      exp: `${fmt(prix)} × ${dec((100 - r1) / 100)} = ${fmt(prix * (100 - r1) / 100)}, puis × ${dec((100 - r2) / 100)} = ${fc(net)}. Les remises successives ne s'additionnent pas (ce ne serait pas ${r1 + r2} %).` });
  }
  if (v === 1) {
    let A, p, B;
    do { A = R.pick([40, 50, 80, 120, 160, 200, 250]); p = R.pick([5, 10, 15, 20, 25, -10, -20, -25]); B = A * (100 + p) / 100; } while (!Number.isInteger(B));
    const pct = x => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(x)} %`, brut = B - A, surB = Math.round((B - A) / B * 100);
    return question("calc", niv, { q: `Le chiffre d'affaires d'une agence passe de ${A} à ${B} millions de FC. Quelle est la variation en pourcentage ?`,
      ...options(pct(p), [pct(brut), pct(surB), pct(-p), pct(p + 5), pct(p * 2), pct(p - 5), pct(p + 10)]), exp: `(${B} − ${A}) ÷ ${A} × 100 = ${pct(p)} : la variation se calcule toujours par rapport à la valeur de départ.` });
  }
  const ht = R.ent(2, 40) * 25000, ttc = ht * 116 / 100;
  return question("calc", niv, { q: `Une facture TTC s'élève à ${fc(ttc)}, TVA de 16 % comprise. Quel est le montant hors taxes ?`,
    ...options(ht, [Math.round(ttc * 0.84), ttc - ht, Math.round(ttc * 0.86)], fc, 1000), exp: `HT = TTC ÷ 1,16 = ${fmt(ttc)} ÷ 1,16 = ${fc(ht)}. Retirer 16 % du TTC donnerait un résultat faux.` });
}

// ───── Dominos (dessinés) : chaque moitié avance d'un pas fixe, de 0 à 6 en boucle ─────
const PAS_DOMINOS = [[1, 1], [1, 2], [2, 6], [3, 2], [3, 5]];
function dominos(niv, R) {
  const r = rangNiv(niv), [s1, s2] = PAS_DOMINOS[r], n = r === 4 ? 3 : 4, m = x => ((x % 7) + 7) % 7;
  const h0 = R.ent(0, 6), b0 = R.ent(0, 6), items = [];
  for (let i = 0; i < n; i++) items.push([m(h0 + s1 * i), m(b0 + s2 * i)]);
  const rep = [m(h0 + s1 * n), m(b0 + s2 * n)], k = d => d.join("|");
  const cands = [[rep[1], rep[0]], [m(rep[0] + 1), rep[1]], [rep[0], m(rep[1] + 1)], [m(rep[0] - 1), rep[1]], [rep[0], m(rep[1] - 1)], [m(rep[0] + 1), m(rep[1] + 1)]];
  const opts = [rep]; for (const c of cands) if (opts.length < 4 && !opts.some(o => k(o) === k(c))) opts.push(c);
  const pas = s => (s <= 3 ? `+${s}` : `−${7 - s}`);
  return question("dominos", niv, { q: "Quel domino continue la suite ?", schema: { t: "dominos", items: [...items, null] }, opts: opts.map(d => ({ domino: d })), a: 0,
    exp: `En haut : ${pas(s1)} à chaque domino ; en bas : ${pas(s2)} (les valeurs vont de 0 à 6 : après 6, on repasse à 0). Réponse : ${rep[0]} | ${rep[1]}.` });
}

// ───── Schémas de nombres (dessinés) ─────
function roue(niv, R) {
  const r = rangNiv(niv); let t, regle;
  if (r === 0) { const k = R.ent(2, 5), a = R.ent(1, 10); t = [0, 1, 2, 3, 4, 5].map(i => a + k * i); regle = `On ajoute ${k} à chaque secteur`; }
  else if (r === 1) {
    if (R.p(0.5)) { const a = R.ent(1, 3); t = [0, 1, 2, 3, 4, 5].map(i => a * 2 ** i); regle = "Chaque nombre est le double du précédent"; }
    else { const k = R.ent(3, 7), a = R.ent(5 * k + 1, 5 * k + 15); t = [0, 1, 2, 3, 4, 5].map(i => a - k * i); regle = `On retire ${k} à chaque secteur`; }
  } else if (r === 2) { const a = R.ent(1, 9), d = R.ent(1, 3); t = [a]; for (let i = 1; i < 6; i++) t.push(t[i - 1] + d + i - 1); regle = `Les écarts augmentent de 1 (+${d}, +${d + 1}, +${d + 2}…)`; }
  else if (r === 3) { const plus = R.p(0.5), a = R.ent(2, 4); t = [a]; for (let i = 1; i < 6; i++) t.push(t[i - 1] * 2 + (plus ? 1 : -1)); regle = `Chaque nombre est doublé, puis on ${plus ? "ajoute" : "retire"} 1`; }
  else { const a = R.ent(1, 4), b = R.ent(2, 6); t = [a, b]; for (let i = 2; i < 6; i++) t.push(t[i - 1] + t[i - 2]); regle = "Chaque nombre est la somme des deux précédents"; }
  const j = R.ent(2, 5), rep = t[j], items = t.map((v, i) => (i === j ? null : v));
  const ecart = j > 0 ? t[j] - t[j - 1] : 1;
  return question("num", niv, { q: "Les nombres de la roue se suivent dans le sens des aiguilles d'une montre, en partant du haut. Lequel manque ?",
    schema: { t: "roue", items }, ...options(rep, [rep + 1, rep - 1, rep + Math.abs(ecart), rep + 2]), exp: `${regle} : ${t.join(", ")}.` });
}

const REGLES_TRI = [
  null,
  { f: ([h, g, d]) => h + g + d, txt: "centre = haut + gauche + droite", calc: ([h, g, d], c) => `${h} + ${g} + ${d} = ${c}`, val: R => [R.ent(1, 9), R.ent(1, 9), R.ent(1, 9)] },
  { f: ([h, g, d]) => h * g - d, txt: "centre = haut × gauche − droite", calc: ([h, g, d], c) => `${h} × ${g} − ${d} = ${c}`, val: R => { const h = R.ent(2, 6), g = R.ent(2, 6); return [h, g, R.ent(1, Math.min(9, h * g - 1))]; } },
  { f: ([h, g, d]) => (g + d) * h, txt: "centre = (gauche + droite) × haut", calc: ([h, g, d], c) => `(${g} + ${d}) × ${h} = ${c}`, val: R => [R.ent(2, 5), R.ent(1, 6), R.ent(1, 6)] },
  { f: ([h, g, d]) => h * g + d, txt: "centre = haut × gauche + droite", calc: ([h, g, d], c) => `${h} × ${g} + ${d} = ${c}`, val: R => [R.ent(2, 6), R.ent(2, 6), R.ent(1, 9)] },
];
function triangles(niv, R) {
  const r = Math.max(1, rangNiv(niv)), regle = REGLES_TRI[r];
  const t = [0, 1, 2].map(() => { const v = regle.val(R); return [...v, regle.f(v)]; });
  const dernier = t[2], cacheCoin = r === 4, rep = cacheCoin ? dernier[2] : dernier[3];
  const items = t.map((x, i) => (i < 2 ? x : cacheCoin ? [x[0], x[1], null, x[3]] : [x[0], x[1], x[2], null]));
  const distr = cacheCoin ? [rep + 1, rep - 1, dernier[3] - dernier[0]] : [dernier[0] + dernier[1] + dernier[2], rep + 1, rep - 1];
  return question("num", niv, { q: "Les trois triangles suivent la même règle. Quel nombre remplace le point d'interrogation ?", schema: { t: "triangles", items },
    ...options(rep, distr), exp: `Règle : ${regle.txt}. Dernier triangle : ${regle.calc(dernier.slice(0, 3), dernier[3])}${cacheCoin ? `, donc droite = ${dernier[3]} − ${dernier[0]} × ${dernier[1]} = ${rep}` : ""}.` });
}

function pyramide(niv, R) {
  const r = rangNiv(niv), base = [0, 1, 2, 3].map(() => R.ent(1, r === 4 ? 15 : 9));
  const rangs = [base]; while (rangs[0].length > 1) { const b = rangs[0]; rangs.unshift(b.slice(1).map((v, i) => b[i] + v)); }
  const vue = rangs.map(x => x.slice()); let rep, exp;
  const sommet = rangs[0][0];
  if (r <= 2) { vue[0][0] = null; rep = sommet; exp = `Chaque case est la somme des deux cases en dessous : ${rangs[1].join(" + ")} = ${sommet}.`; }
  else if (r === 3) {
    vue[0][0] = null; vue[1][1] = null; vue[2][1] = null; rep = sommet;
    exp = `Chaque case est la somme des deux cases en dessous : ${base[1]} + ${base[2]} = ${rangs[2][1]}, puis ${rangs[2][1]} + ${rangs[2][2]} = ${rangs[1][1]}, et enfin ${rangs[1][0]} + ${rangs[1][1]} = ${sommet}.`;
  }
  else { vue[3][1] = null; rep = base[1]; exp = `Chaque case est la somme des deux cases en dessous : ${rangs[2][0]} = ${base[0]} + ?, donc ? = ${rangs[2][0]} − ${base[0]} = ${rep}.`; }
  return question("num", niv, { q: "Dans cette pyramide, chaque case est la somme des deux cases situées juste en dessous. Quel nombre remplace le point d'interrogation ?",
    schema: { t: "pyramide", rangs: vue }, ...options(rep, [rep + 1, rep - 1, rep + 2]), exp });
}

// ───── Engrenages (dessinés) ─────
const SENS = ["Dans le sens des aiguilles d'une montre", "En sens inverse des aiguilles d'une montre", "Elle ne tourne pas", "On ne peut pas savoir"];
const sensTxt = s => (s === "h" ? "dans le sens des aiguilles d'une montre" : "en sens inverse des aiguilles d'une montre");
function chaine(niv, R) {
  const r = rangNiv(niv), n = R.ent([2, 3, 4, 5, 5][r], [3, 4, 5, 6, 6][r]), rr = 24, sens = R.p(0.5) ? "h" : "a";
  const roues = Array.from({ length: n }, (_, i) => ({ x: 36 + i * 2 * rr, y: 40, r: rr }));
  const der = String.fromCharCode(64 + n), meme = (n - 1) % 2 === 0, rep = meme ? (sens === "h" ? 0 : 1) : (sens === "h" ? 1 : 0);
  return question("meca", niv, { q: `La roue A tourne ${sensTxt(sens)}. Dans quel sens tourne la roue ${der} ?`, schema: { t: "engrenages", roues, sens },
    opts: SENS, a: rep, exp: `Chaque roue tourne en sens inverse de sa voisine : A, C, E… tournent comme A ; B, D, F… en sens inverse. La roue ${der} tourne donc ${meme ? "comme" : "en sens inverse de"} A.` });
}
function boucle(niv, R) {
  const sens = R.p(0.5) ? "h" : "a";
  return question("meca", niv, { q: `Les trois roues s'engrènent entre elles. La roue A tourne ${sensTxt(sens)}. Dans quel sens tourne la roue C ?`,
    schema: { t: "engrenages", roues: [{ x: 80, y: 48, r: 32 }, { x: 144, y: 48, r: 32 }, { x: 112, y: 103, r: 32 }], sens }, opts: SENS, a: 2,
    exp: "B tourne en sens inverse de A, et C en sens inverse de B, donc comme A. Mais C touche aussi A et devrait tourner en sens inverse de A : trois roues en boucle se bloquent." });
}
function rapport(niv, R) {
  let dA, dB, t, rep;
  do { dA = R.pick([20, 24, 30, 36, 40, 48, 60]); dB = R.pick([12, 15, 20, 24, 30, 36, 40]); t = R.ent(1, 6); rep = dA * t / dB; } while (dA === dB || !Number.isInteger(rep) || rep > 30);
  const rA = Math.min(55, Math.max(22, Math.round(dA * 1.1))), rB = Math.min(55, Math.max(22, Math.round(dB * 1.1))), y = Math.max(rA, rB) + 14, xA = rA + 14;
  const inv = dB * t / dA;
  return question("meca", niv, { q: `La roue A (${dA} dents) fait ${t} tour${t > 1 ? "s" : ""}. Combien de tours fait la roue B (${dB} dents) ?`,
    schema: { t: "engrenages", roues: [{ x: xA, y, r: rA, dents: dA, label: `A · ${dA} dents` }, { x: xA + rA + rB, y, r: rB, dents: dB, label: `B · ${dB} dents` }], sens: "h" },
    ...options(rep, [Number.isInteger(inv) ? inv : null, t, rep + 1, rep * 2].filter(v => v != null)), exp: `Les dents qui passent sont les mêmes pour les deux roues : ${t} × ${dA} = ${t * dA} dents, soit ${t * dA} ÷ ${dB} = ${rep} tour${rep > 1 ? "s" : ""} pour B.` });
}

// ───── Raisonnement numérique (tableaux et graphiques, comme dans les tests de recrutement des banques et cabinets) ─────
export const CATS_GENEREES = [{ id: "rnum", label: "Raisonnement numérique", ico: "table", col: "#0F766E" }];
const AGENCES = ["Kinshasa", "Lubumbashi", "Goma", "Kisangani", "Matadi", "Mbuji-Mayi", "Bukavu", "Kolwezi"];
const INDICATEURS = [["Chiffre d'affaires", "millions de FC"], ["Dépôts de la clientèle", "millions de FC"], ["Crédits accordés", "millions de FC"], ["Ventes", "milliers d'USD"]];
const melangerR = (R, t) => { const x = t.slice(); for (let i = x.length - 1; i > 0; i--) { const j = R.ent(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const pctS = x => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(x)} %`;
const de = nom => (/^[AEIOUYÉ]/i.test(nom) ? `d'${nom}` : `de ${nom}`);

// Histogramme par agence : écart, total de deux agences, moyenne
function rnumBarres(niv, R) {
  const r = rangNiv(niv), n = R.ent(4, 5), noms = melangerR(R, AGENCES).slice(0, n), [ind, unite] = R.pick(INDICATEURS);
  const v = noms.map(() => R.ent(4, 24) * 5);
  const schema = () => ({ t: "barres", titre: `${ind} par agence (${unite})`, items: noms.map((a, i) => [a, v[i]]) });
  const variante = r === 0 ? R.ent(0, 1) : R.ent(0, 2);
  if (variante === 0) {
    const max = Math.max(...v), min = Math.min(...v), A = noms[v.indexOf(max)], B = noms[v.indexOf(min)], rep = max - min;
    if (rep === 0) return rnumBarres(niv, R);
    const second = [...v].sort((x, y) => y - x)[1];
    return question("rnum", niv, { q: `D'après le graphique, quel est l'écart entre l'agence la plus forte et la plus faible (en ${unite}) ?`, schema: schema(),
      ...options(rep, [max, max - second, rep + 5, min], fmt, 5), exp: `${A} (${max}) − ${B} (${min}) = ${rep} ${unite}.` });
  }
  if (variante === 1) {
    const [i, j, k] = melangerR(R, noms.map((_, x) => x)), rep = v[i] + v[j];
    return question("rnum", niv, { q: `D'après le graphique, quel est le total des agences ${de(noms[i])} et ${de(noms[j])} (en ${unite}) ?`, schema: schema(),
      ...options(rep, [v[i] + v[k], rep + 5, rep - 5], fmt, 5), exp: `${v[i]} + ${v[j]} = ${rep} ${unite}.` });
  }
  while (v.reduce((x, y) => x + y, 0) % n) v[n - 1] += 5;
  const tot = v.reduce((x, y) => x + y, 0), rep = tot / n;
  return question("rnum", niv, { q: `D'après le graphique, quelle est la moyenne par agence (en ${unite}) ?`, schema: schema(),
    ...options(rep, [tot / (n - 1), rep + 5, Math.max(...v) - Math.min(...v), tot], fmt, 5), exp: `Total : ${v.join(" + ")} = ${tot} ; moyenne : ${tot} ÷ ${n} = ${rep}.` });
}

// Tableau : part d'une agence dans le total
function rnumPart(niv, R) {
  let parts;
  do { parts = [0, 1, 2].map(() => R.ent(2, 8) * 5); parts.push(100 - parts.reduce((x, y) => x + y, 0)); } while (parts[3] < 10 || parts[3] > 45 || new Set(parts).size < 3);
  const T = R.pick([200, 400, 600, 800, 1000]), noms = melangerR(R, AGENCES).slice(0, 4), [ind, unite] = R.pick(INDICATEURS), v = parts.map(p => T * p / 100);
  const i = R.ent(0, 3), rep = parts[i], autres = T - v[i];
  return question("rnum", niv, { q: `Quelle part du total représente l'agence ${de(noms[i])} ?`,
    schema: { t: "tableau", titre: `${ind} (${unite})`, cols: ["Agence", "Montant"], lignes: [...noms.map((a, k) => [a, v[k]]), ["Total", T]] },
    ...options(`${rep} %`, [`${rep + 5} %`, `${rep - 5} %`, `${Math.round(v[i] / autres * 100)} %`, `${rep + 10} %`]),
    exp: `${v[i]} ÷ ${T} × 100 = ${rep} %.` });
}

// Tableau sur deux années : variation en % d'une agence
function rnumVariation(niv, R) {
  const P = [-25, -20, -15, -10, -5, 5, 10, 15, 20, 25, 30, 40, 50], noms = melangerR(R, AGENCES).slice(0, 4), [ind, unite] = R.pick(INDICATEURS);
  const lignes = noms.map(a => { const v = R.ent(2, 12) * 20, p = R.pick(P); return [a, v, v * (100 + p) / 100, p]; });
  const i = R.ent(0, 3), [nom, v1, v2, p] = lignes[i];
  return question("rnum", niv, { q: `De 2025 à 2026, quelle est la variation (en %) ${ind === "Ventes" ? "des ventes" : `du montant « ${ind} »`} de l'agence ${de(nom)} ?`,
    schema: { t: "tableau", titre: `${ind} (${unite})`, cols: ["Agence", "2025", "2026"], lignes: lignes.map(l => l.slice(0, 3)) },
    ...options(pctS(p), [pctS(v2 - v1), pctS(Math.round((v2 - v1) / v2 * 100)), pctS(-p), pctS(p + 5), pctS(p * 2), pctS(p - 5)]),
    exp: `(${v2} − ${v1}) ÷ ${v1} × 100 = ${pctS(p)}. La variation se calcule par rapport à l'année de départ (2025).` });
}

// Tableau : agence à la plus forte progression en % (piège : une autre gagne plus en valeur)
function rnumProgression(niv, R) {
  for (;;) {
    const noms = melangerR(R, AGENCES).slice(0, 4), [ind, unite] = R.pick(INDICATEURS), ps = melangerR(R, [5, 10, 15, 20, 25, 30, 40, 50]).slice(0, 4);
    const imax = ps.indexOf(Math.max(...ps));
    const v1 = ps.map((p, k) => (k === imax ? R.ent(2, 5) * 20 : R.ent(5, 15) * 20)), v2 = v1.map((v, k) => v * (100 + ps[k]) / 100), gain = v2.map((v, k) => v - v1[k]);
    const igain = gain.indexOf(Math.max(...gain));
    if (igain === imax || gain.filter(g => g === gain[igain]).length > 1) continue;
    return question("rnum", niv, { q: "Quelle agence a connu la plus forte progression en pourcentage entre 2025 et 2026 ?",
      schema: { t: "tableau", titre: `${ind} (${unite})`, cols: ["Agence", "2025", "2026"], lignes: noms.map((a, k) => [a, v1[k], v2[k]]) },
      opts: [noms[imax], ...noms.filter((_, k) => k !== imax)], a: 0,
      exp: `Progressions : ${noms.map((a, k) => `${a} ${pctS(ps[k])}`).join(", ")}. ${noms[igain]} gagne le plus en valeur (+${gain[igain]}), mais ${noms[imax]} progresse le plus en pourcentage.` });
  }
}

// Expert : projection sur deux ans à taux constant, ou meilleur taux de marge
function rnumAvance(niv, R) {
  if (R.p(0.5)) {
    const noms = melangerR(R, AGENCES).slice(0, 4), p = R.pick([10, 20, 25, 50]), i = R.ent(0, 3);
    const v = noms.map((_, k) => (k === i ? R.ent(1, 5) * 400 : R.ent(10, 90) * 20)), rep = v[i] * (100 + p) * (100 + p) / 10000;
    return question("rnum", niv, { q: `Si le chiffre d'affaires de l'agence ${de(noms[i])} progresse de ${p} % par an, quel sera-t-il en 2028 (en millions de FC) ?`,
      schema: { t: "barres", titre: "Chiffre d'affaires 2026 par agence (millions de FC)", items: noms.map((a, k) => [a, v[k]]) },
      ...options(rep, [v[i] * (100 + 2 * p) / 100, v[i] * (100 + p) / 100, rep + v[i] * p / 100], fmt, 10),
      exp: `Deux hausses successives de ${p} % : ${fmt(v[i])} × ${dec(1 + p / 100)} × ${dec(1 + p / 100)} = ${fmt(rep)}. Ce n'est pas ${fmt(v[i])} × ${dec(1 + 2 * p / 100)} : la 2e hausse s'applique au montant déjà augmenté.` });
  }
  for (;;) {
    const noms = melangerR(R, AGENCES).slice(0, 4), ms = melangerR(R, [5, 8, 10, 12, 15, 20, 25]).slice(0, 4), ca = ms.map(() => R.ent(2, 9) * 100), res = ca.map((c, k) => c * ms[k] / 100);
    const im = ms.indexOf(Math.max(...ms)), ir = res.indexOf(Math.max(...res));
    if (im === ir || res.filter(x => x === res[ir]).length > 1) continue;
    return question("rnum", niv, { q: "Quelle agence a le meilleur taux de marge (résultat ÷ chiffre d'affaires) ?",
      schema: { t: "tableau", titre: "Comptes 2026 (millions de FC)", cols: ["Agence", "Chiffre d'affaires", "Résultat"], lignes: noms.map((a, k) => [a, ca[k], res[k]]) },
      opts: [noms[im], ...noms.filter((_, k) => k !== im)], a: 0,
      exp: `Taux de marge : ${noms.map((a, k) => `${a} ${ms[k]} %`).join(", ")}. ${noms[ir]} a le plus gros résultat (${res[ir]}), mais pas la meilleure marge.` });
  }
}

// Générateurs par catégorie ; « niv » minimal pour chacun ; dessine : produit un schéma (entraînement « Suites et schémas »)
export const GENERATEURS = {
  suites: [{ f: suiteNombres, min: 0, dessine: false }],
  calc: [{ f: calcul, min: 0, dessine: false }],
  dominos: [{ f: dominos, min: 0, dessine: true }],
  num: [{ f: roue, min: 0, dessine: true }, { f: triangles, min: 1, dessine: true }, { f: pyramide, min: 2, dessine: true }],
  meca: [{ f: chaine, min: 0, dessine: true }, { f: rapport, min: 2, dessine: true }, { f: boucle, min: 3, dessine: true }],
  // Tableaux et graphiques : hors entraînement « Suites et schémas » (dessine: false)
  rnum: [{ f: rnumBarres, min: 0, dessine: false }, { f: rnumPart, min: 1, dessine: false }, { f: rnumVariation, min: 2, dessine: false }, { f: rnumProgression, min: 3, dessine: false }, { f: rnumAvance, min: 4, dessine: false }],
};

export function generateursPour(cat, niv, dessine = false) {
  return (GENERATEURS[cat] || []).filter(g => rangNiv(niv) >= g.min && (!dessine || g.dessine));
}

// Une question générée pour une catégorie et un niveau (null si aucune)
export function genererQuestion(cat, niv, { dessine = false, alea = Math.random } = {}) {
  const g = generateursPour(cat, niv, dessine);
  if (!g.length) return null;
  const R = outils(alea);
  return R.pick(g).f(niv, R);
}
