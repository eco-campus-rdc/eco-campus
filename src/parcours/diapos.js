// ══════════════════ DIAPORAMA COMMENTÉ : CONSTRUCTION DES DIAPOSITIVES ══════════════════
// Transforme un module de parcours (blocs de leçon) en diapositives commentées, sans réécrire le contenu :
// chaque diapositive a des étapes ; chaque étape a un texte « dit » (lu par la voix off et affiché en sous-titre)
// et révèle une partie du contenu (carte, ligne de tableau, écriture…). Utilisé par src/parcours/Diaporama.jsx,
// pour les parcours dont la configuration porte « diaporama: true ».

const net = t => String(t == null ? "" : t).replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
const point = t => { const s = net(t); return s && !/[.!?:;…]$/.test(s) ? `${s}.` : s; };
const fc = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// Découpe un texte en groupes de phrases (au plus « max » caractères par groupe)
export function decouper(texte, max = 260) {
  const phrases = (String(texte || "").replace(/\s+/g, " ").trim().match(/[^.!?]+(?:[.!?]+|$)(?=\s|$)/g) || []).map(s => s.trim()).filter(Boolean);
  const out = [];
  let cur = "";
  for (const p of phrases) {
    if (cur && (cur + " " + p).length > max) { out.push(cur); cur = p; } else cur = cur ? `${cur} ${p}` : p;
  }
  if (cur) out.push(cur);
  return out;
}

// Une écriture au journal, dite sans les numéros de comptes (lus comme des nombres par la synthèse vocale)
const ecritureDite = e => {
  const d = e.lignes.filter(l => l.d), c = e.lignes.filter(l => l.cr);
  const liste = ls => ls.map(l => `${l.l}, ${fc(l.d || l.cr)}`).join(" ; ");
  return `${point(e.libelle)} Au débit : ${liste(d)}. Au crédit : ${liste(c)}.`;
};

function diaposDuBloc(b, i) {
  const id = `b${i}`;
  if (b.type === "essentiel") {
    const parts = decouper(b.texte);
    return [{ id, type: "essentiel", titre: "L'essentiel", ico: "bulb", etapes: parts.map(p => ({ dit: net(p), texte: p })) }];
  }
  if (b.type === "texte") return [{ id, type: "liste", titre: b.titre || "À retenir", ico: "list-check", etapes: (b.puces || []).map(p => ({ dit: point(p), texte: p })) }];
  if (b.type === "pieges") return [{ id, type: "liste", titre: "Les pièges à éviter", ico: "alert-triangle", ton: "alerte", etapes: (b.puces || []).map(p => ({ dit: point(p), texte: p })) }];
  if (b.type !== "schema") return [];
  const titre = b.titre || "";
  if (b.kind === "animation") return [{ id, type: "animation", titre, ico: "movie", scene: b.scene, etapes: b.etapes.map(e => ({ dit: net(e.texte), t: e.t })) }];
  if (b.kind === "cartes") return [{ id, type: "cartes", titre, ico: "layout-grid", etapes: b.cartes.map(c => ({ dit: `${point(c.t)} ${point(c.d)}`, carte: c })) }];
  if (b.kind === "flux") return [{ id, type: "flux", titre, ico: "arrows-right", etapes: b.etapes.map(e => ({ dit: `${point(e.l)} ${point(e.d)}`, etape: e })) }];
  if (b.kind === "tableau") return [{ id, type: "tableau", titre, ico: "table", entetes: b.entetes, lignes: b.lignes,
    etapes: [{ dit: point(titre), ligne: -1 }, ...b.lignes.map((l, j) => ({ ligne: j,
      dit: [l[0], ...l.slice(1).map((c, k) => (c && b.entetes[k + 1] ? `${net(b.entetes[k + 1]).replace(/\s*\?$/, "")} : ${c}` : c))].filter(Boolean).map(net).join(" ; ") + "." }))] }];
  if (b.kind === "journal") return [{ id, type: "journal", titre, ico: "notebook", ecritures: b.ecritures,
    etapes: b.ecritures.map((e, j) => ({ dit: ecritureDite(e), ecriture: j })) }];
  if (b.kind === "dilemme") return [{ id, type: "dilemme", titre, ico: "scale", situation: b.situation, options: b.options, question: b.question, piste: b.piste,
    etapes: [{ dit: net(b.situation), partie: "situation" },
      ...b.options.map((o, j) => ({ dit: `Option ${j + 1} : ${point(o.l)} Pour : ${point(o.pour)} Contre : ${point(o.contre)}`, partie: "option", option: j })),
      { dit: `${point(b.question)} ${point(b.piste)}`, partie: "piste" }] }];
  return [];
}

// Diapositives d'un module : couverture, objectifs, contenu de la leçon, puis fin
export function construireDiapos(mod, { parcours = "", objectifs = [] } = {}) {
  const diapos = [{ id: "couverture", type: "couverture", titre: mod.titre, ico: mod.ico,
    etapes: [{ dit: `${parcours ? `${parcours}. ` : ""}Module ${String(mod.id).replace(/^[A-Z]+/, "")} : ${point(mod.titre)} ${point(mod.resume)}` }] }];
  if (objectifs.length) diapos.push({ id: "objectifs", type: "liste", titre: "À la fin de ce module, vous saurez", ico: "target",
    etapes: objectifs.map(o => ({ dit: point(o), texte: o })) });
  (mod.blocs || []).forEach((b, i) => diapos.push(...diaposDuBloc(b, i)));
  diapos.push({ id: "fin", type: "fin", titre: "Félicitations !", ico: "confetti",
    etapes: [{ dit: "Félicitations ! Vous avez terminé ce module en diaporama. Passez maintenant à l'évaluation pour valider vos acquis." }] });
  return diapos.filter(d => d.etapes.length);
}

// Position globale (progression de 0 à 1) d'après la diapositive et l'étape en cours
export const progression = (diapos, i, k) => {
  if (!diapos.length) return 0;
  const n = diapos[i] ? diapos[i].etapes.length : 1;
  return Math.min(1, (i + (k + 1) / n) / diapos.length);
};
