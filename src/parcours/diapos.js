// ══════════════════ DIAPORAMA COMMENTÉ : CONSTRUCTION DES DIAPOSITIVES ══════════════════
// Transforme un module de parcours (blocs de leçon) en diapositives commentées, sans réécrire le contenu :
// chaque diapositive a des étapes ; chaque étape a un texte « dit » (lu par la voix off et affiché en sous-titre)
// et révèle une partie du contenu (carte, ligne de tableau, écriture…). Utilisé par src/parcours/Diaporama.jsx,
// pour les parcours dont la configuration porte « diaporama: true ».

const net = t => String(t == null ? "" : t).replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
const point = t => { const s = net(t); return s && !/[.!?:;…]$/.test(s) ? `${s}.` : s; };
const maj = t => t.charAt(0).toUpperCase() + t.slice(1);
const fc = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// Découpe un texte en groupes de phrases (au plus « max » caractères par groupe)
export function decouper(texte, max = 260) {
  const brutes = (String(texte || "").replace(/\s+/g, " ").trim().match(/(?:[^.!?]|[.!?]+(?=\S))+[.!?]*(?=\s|$)/g) || []).map(s => s.trim()).filter(Boolean);
  // pas de coupure après une abréviation (« art. 1er », « al. 2 », « n° », « etc. ») ni de fragment trop court
  const phrases = [];
  for (const p of brutes) {
    const prec = phrases[phrases.length - 1];
    if (prec && (/\b(art|arts|al|cf|ex|etc|p|M|Mme|Dr|vol|chap|n°)\.$/i.test(prec) || p.length < 20)) phrases[phrases.length - 1] = `${prec} ${p}`;
    else phrases.push(p);
  }
  const out = [];
  let cur = "";
  // une phrase très longue (énumération) est coupée aux points-virgules
  const morceaux = phrases.flatMap(p => p.length <= 500 ? [p] : p.split(/(?<=;)\s+/));
  for (const p of morceaux) {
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

// Libellés des diapositives (français par défaut ; anglais : src/anglais/english.js, TEXTES_EN)
export const TEXTES_FR = { module: "Module", essentiel: "L'essentiel", retenir: "À retenir", maj: "Mise à jour des textes", pieges: "Les pièges à éviter", objectifs: "À la fin de ce module, vous saurez",
  finTitre: "Félicitations !", finTexte: "Vous avez terminé ce module en diaporama. Validez maintenant vos acquis avec l'évaluation.",
  finDit: "Félicitations ! Vous avez terminé ce module en diaporama. Passez maintenant à l'évaluation pour valider vos acquis.", traduction: true, deuxPoints: " : " };

function diaposDuBloc(b, i, T = TEXTES_FR) {
  const id = `b${i}`;
  if (b.type === "essentiel") {
    const parts = decouper(b.texte);
    return [{ id, type: "essentiel", titre: T.essentiel, ico: "bulb", etapes: parts.map(p => ({ dit: net(p), texte: p })) }];
  }
  if (b.type === "texte") return [{ id, type: "liste", titre: b.titre || T.retenir, ico: "list-check", etapes: [...(b.p || []), ...(b.puces || [])].map(p => ({ dit: point(p), texte: p })) }];
  if (b.type === "exemple") return [{ id, type: "exemple", titre: b.titre || "Exemple chiffré", ico: "calculator", enonce: b.enonce, lignes: b.lignes || [], conclusion: b.conclusion,
    etapes: [...(b.enonce ? [{ dit: net(b.enonce), partie: "enonce", ligne: -1 }] : []),
      ...(b.lignes || []).map(([l, v], j) => ({ dit: `${net(l).replace(/^[−=+-]\s*/, "")} : ${fc(Math.abs(v))} FC.`, partie: "ligne", ligne: j })),
      ...(b.conclusion ? (net(b.conclusion).length > 500 ? decouper(b.conclusion) : [b.conclusion]).map(c => ({ dit: net(c), partie: "conclusion", ligne: (b.lignes || []).length })) : [])] }];
  // Mise à jour des textes (Code des impôts) : ce qui a changé et ce qui reste en vigueur
  if (b.type === "maj") return [{ id, type: "liste", titre: T.maj, ico: "refresh-alert", ton: "alerte", etapes: decouper(b.texte).map(p => ({ dit: net(p), texte: p })) }];
  if (b.type === "pieges") return [{ id, type: "liste", titre: T.pieges, ico: "alert-triangle", ton: "alerte", etapes: (b.puces || []).map(p => ({ dit: point(p), texte: p })) }];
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
  // Fiches d'anglais : le sens est dit en français, puis l'exemple avec la voix anglaise (champ « en »)
  if (b.kind === "fiches") return [{ id, type: "fiches", titre, ico: "cards", fiches: b.fiches,
    etapes: b.fiches.map(f => ({ dit: `${point(f.v)} ${point(f.sens)}${T.traduction ? ` ${point(f.fr)}` : ""}`, en: f.ex.replace(/[[\]]/g, ""), fiche: f })) }];
  if (b.kind === "arbre") return [{ id, type: "arbre", titre, ico: "git-branch", question: b.question, branches: b.branches,
    etapes: [{ dit: `${point(titre)} ${point(b.question)}`, branche: -1 },
      ...b.branches.map((x, j) => ({ dit: `Si : ${point(x.si)} Alors : ${point(x.alors)} ${point(x.d)}`, branche: j }))] }];
  if (b.kind === "caricature") return [{ id, type: "schema", titre, ico: "mood-smile", bloc: b,
    etapes: [{ dit: `${maj(point(titre.replace(/^Caricature\s*:\s*/, "")))} ${point(b.legende)}` }] }];
  if (b.kind === "dilemme") return [{ id, type: "dilemme", titre, ico: "scale", situation: b.situation, options: b.options, question: b.question, piste: b.piste,
    etapes: [{ dit: net(b.situation), partie: "situation" },
      ...b.options.map((o, j) => ({ dit: `Option ${j + 1} : ${point(o.l)} Pour : ${point(o.pour)} Contre : ${point(o.contre)}`, partie: "option", option: j })),
      { dit: `${point(b.question)} ${point(b.piste)}`, partie: "piste" }] }];
  // Simulateurs et schémas interactifs (préavis, budget, crédit, normes IFRS…) : affichés tels quels ; le diaporama
  // se met en pause pour laisser l'apprenant les manipuler.
  return [{ id, type: "schema", interactif: true, titre, ico: "adjustments", bloc: b,
    etapes: [{ dit: `${point(titre)} ${b.note ? point(b.note) : ""} Ce schéma est interactif : essayez-le, puis appuyez sur Suivant pour continuer.`.replace(/\s+/g, " ") }] }];
}

// Diapositives d'un module : couverture, objectifs, contenu de la leçon, puis fin
export function construireDiapos(mod, { parcours = "", objectifs = [], textes = TEXTES_FR } = {}) {
  const T = { ...TEXTES_FR, ...textes };
  const diapos = [{ id: "couverture", type: "couverture", titre: mod.titre, ico: mod.ico,
    etapes: [{ dit: mod.annonce || `${parcours ? `${parcours}. ` : ""}${T.module} ${String(mod.id).replace(/^[A-Z]+/, "")}${T.deuxPoints}${point(mod.titre)} ${point(mod.resume)}` }] }];
  if (objectifs.length) diapos.push({ id: "objectifs", type: "liste", titre: T.objectifs, ico: "target",
    etapes: objectifs.map(o => ({ dit: point(o), texte: o })) });
  (mod.blocs || []).forEach((b, i) => diapos.push(...diaposDuBloc(b, i, T)));
  diapos.push({ id: "fin", type: "fin", titre: T.finTitre, texte: T.finTexte, ico: "confetti", etapes: [{ dit: T.finDit }] });
  return diapos.filter(d => d.etapes.length).map(d => annoncerTitre(d, T));
}

// La voix off annonce le titre de la diapositive avec sa première étape (une seule lecture, pas de blanc entre les deux),
// sauf s'il est déjà dit (tableau, arbre, caricature…) ; les animations restent calées sur leur scène.
const simple = t => net(t).toLowerCase().replace(/^caricature\s*:\s*/, "").replace(/[^a-z0-9à-ÿ]+/g, " ").trim();
function annoncerTitre(d, T) {
  if (["couverture", "fin", "animation"].includes(d.type) || !net(d.titre)) return d;
  const [e, ...reste] = d.etapes;
  if (simple(e.dit).includes(simple(d.titre))) return d;
  const dit = /[:：]$/.test(net(d.titre)) || d.id === "objectifs"
    ? `${net(d.titre).replace(/\s*:$/, "")}${T.deuxPoints}${net(e.dit).replace(/^\p{Lu}(?!\p{Lu})/u, c => c.toLowerCase())}`
    : `${point(d.titre)} ${net(e.dit)}`;
  return { ...d, etapes: [{ ...e, dit }, ...reste] };
}

// Position globale (progression de 0 à 1) d'après la diapositive et l'étape en cours
export const progression = (diapos, i, k) => {
  if (!diapos.length) return 0;
  const n = diapos[i] ? diapos[i].etapes.length : 1;
  return Math.min(1, (i + (k + 1) / n) / diapos.length);
};
