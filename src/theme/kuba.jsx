import React from "react";

// ══════════════════ FILIGRANE KUBA DES TUILES ══════════════════
// Losanges en quinconce inspirés des tissus en raphia kuba (Kasaï), comme sur l'image de partage du Défi de la semaine.
// Le motif prend la couleur de la tuile (col) : tuile claire → losanges colorés dans le coin ; carte foncée → losanges
// blancs sur toute la surface (plein). Thème Éco-Campus seulement (K.motif), comme le filigrane du fond de page.
// Le parent doit être positionné, avec overflow: hidden et isolation: isolate (le motif passe sous le contenu).
export const kubaSvg = (col = "#0A2A5C", op = 0.2, trait = 1.3) => `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><g fill='none' stroke='${col}' stroke-opacity='${op}' stroke-width='${trait}'>` +
  "<path d='M20 11 29 20 20 29 11 20Z'/><path d='M20 16 24 20 20 24 16 20Z'/><path d='M0 -9 9 0 0 9 -9 0Z'/><path d='M40 -9 49 0 40 9 31 0Z'/><path d='M0 31 9 40 0 49 -9 40Z'/><path d='M40 31 49 40 40 49 31 40Z'/></g></svg>")}")`;

const MASQUES = {
  coin: "radial-gradient(115% 105% at 100% 100%,#000 0%,rgba(0,0,0,.55) 42%,transparent 78%)",
  plein: "linear-gradient(105deg,rgba(0,0,0,.25) 0%,#000 65%)",
};

export function Kuba({ K, col = "#0A2A5C", op = 0.22, mode = "coin", taille = 40 }) {
  if (K && !K.motif) return null;
  const masque = MASQUES[mode] || MASQUES.coin;
  return <span aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none", borderRadius: "inherit",
    backgroundImage: kubaSvg(col, op), backgroundSize: `${taille}px ${taille}px`, WebkitMaskImage: masque, maskImage: masque }} />;
}
