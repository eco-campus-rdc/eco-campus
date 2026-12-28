import React, { useEffect, useState } from "react";
import { surAttenteHD, passerVoixTelephone } from "./lecteurHD";

// « Chargement de la voix HD… » pendant qu'un fichier de voix HD arrive (réseau lent), avec le choix de ne pas attendre :
// le passage en cours est alors lu par la voix du téléphone, les suivants retentent la voix HD (déjà téléchargée d'avance).
// sombre : sur le fond foncé du diaporama ; sinon couleurs du thème (K).
export default function AttenteVoixHD({ K, sombre = false, sx }) {
  const [a, sA] = useState(null);
  useEffect(() => surAttenteHD(sA), []);
  if (!a) return null;
  const fond = sombre ? "rgba(255,255,255,.12)" : K.c2, texte = sombre ? "#fff" : K.t2;
  return <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flexWrap: "wrap", fontSize: 13, color: texte, ...sx }}>
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: fond, borderRadius: 99, padding: "6px 11px" }}>
      <i className="ti ti-loader-2" style={{ fontSize: 15, animation: "spin 1s linear infinite" }} />
      Chargement de la voix HD…{a.lent ? " (réseau lent)" : ""}
    </span>
    <button onClick={passerVoixTelephone} className="bt" style={{ background: "none", border: `1px solid ${sombre ? "rgba(255,255,255,.35)" : K.b1}`, color: texte, borderRadius: 99, padding: "5px 11px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>
      Voix du téléphone
    </button>
  </div>;
}
