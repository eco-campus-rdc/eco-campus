import React from"react";

// ══════════════════ RENDU DES ILLUSTRATIONS (CARICATURES ET SCÈNES ANIMÉES) ══════════════════
// Couche commune posée au-dessus de chaque dessin 320 × 200, sans toucher aux scènes elles-mêmes :
// lumière douce venant du haut, léger assombrissement du sol et des bords (profondeur), couleurs un peu adoucies,
// cadre arrondi avec ombre portée au lieu du contour noir.

// Style du <svg> de la vignette (Caricature, CaricatureAnimee)
export const STYLE_VIGNETTE={display:"block",borderRadius:16,background:"#fff",fontFamily:"'Outfit',sans-serif",
  boxShadow:"0 1px 2px rgba(10,42,92,.08),0 10px 26px rgba(10,42,92,.16)",filter:"saturate(.9)"};
// Cadre HTML autour d'une scène (diaporama commenté)
export const STYLE_CADRE={borderRadius:16,overflow:"hidden",boxShadow:"0 1px 2px rgba(10,42,92,.08),0 10px 26px rgba(10,42,92,.16)",filter:"saturate(.9)"};

// À placer en dernier dans le <svg> : ne capte pas les clics
export function Lumiere({w=320,h=200}){
  return <g pointerEvents="none">
    <defs>
      <linearGradient id="ec-lum-ciel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".12"/><stop offset=".35" stopColor="#fff" stopOpacity="0"/>
        <stop offset=".82" stopColor="#0A2A5C" stopOpacity="0"/><stop offset="1" stopColor="#0A2A5C" stopOpacity=".09"/>
      </linearGradient>
      <radialGradient id="ec-lum-bords" cx=".5" cy=".42" r=".75">
        <stop offset=".62" stopColor="#0A2A5C" stopOpacity="0"/><stop offset="1" stopColor="#0A2A5C" stopOpacity=".12"/>
      </radialGradient>
      <radialGradient id="ec-lum-soleil" cx=".18" cy="0" r=".7">
        <stop offset="0" stopColor="#FFF4D6" stopOpacity=".10"/><stop offset="1" stopColor="#FFF7E0" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#ec-lum-ciel)"/>
    <rect width={w} height={h} fill="url(#ec-lum-soleil)"/>
    <rect width={w} height={h} fill="url(#ec-lum-bords)"/>
  </g>;
}
