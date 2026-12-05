// ══════════════════ GUIDE DES COMPTES : UN DIAPORAMA COMMENTÉ PAR CLASSE (SYSCOHADA N2) ══════════════════
// À partir des données du guide (src/ef/syscohada/classeN.json) : présentation de la classe, puis ses comptes à deux chiffres.
// Lu par le lecteur commun (src/parcours/Diaporama.jsx) et ajouté aux voix HD (src/voix/manifeste.js).
import { decouper } from "../parcours/diapos";

export const COULEUR_CLASSES = "#0A2A5C";
const ICONES = { 1: "building-bank", 2: "building", 3: "packages", 4: "users", 5: "cash", 6: "receipt", 7: "coin", 8: "arrows-exchange", 9: "chart-dots" };
const TEXTES = { module: "Classe", finTitre: "Classe vue !",
  finTexte: "Entraînez-vous maintenant : séries d'opérations à comptabiliser sur cette classe, corrigées ligne par ligne.",
  finDit: "Entraînez-vous maintenant avec les séries d'opérations à comptabiliser sur cette classe.", evaluer: "S'exercer sur la classe" };

// Première phrase (ou début) d'un texte, pour la carte d'un compte
const premiere = t => { const s = String(t || "").replace(/\*\*/g, "").trim(); const m = s.match(/^.{40,260}?[.;](?=\s|$)/); return m ? m[0] : s.slice(0, 220); };

export function moduleClasse(C) {
  const [p1, ...autres] = C.intro || [];
  return { id: `CL${C.classe}`, ico: ICONES[C.classe] || "list-numbers", col: COULEUR_CLASSES, textes: TEXTES,
    titre: C.titre, resume: premiere(p1),
    blocs: [
      { type: "essentiel", texte: p1 || C.titre },
      ...(autres.length ? [{ type: "texte", titre: "Ce qu'il faut savoir", p: autres.flatMap(x => decouper(x, 300)) }] : []),
      { type: "schema", kind: "cartes", titre: `Les comptes de la classe ${C.classe}`,
        cartes: (C.comptes || []).map(x => ({ ico: "hash", t: `${x.c} · ${x.titre}`, d: premiere((x.contenu || [])[0]) })) },
    ] };
}
