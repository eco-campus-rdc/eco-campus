import React, { useEffect, useState } from "react";
import { appelDefi, tempsRestant, noterSource } from "./api";
import { Kuba } from "../theme/kuba";

// Accueil de l'apprenant : invitation au défi de la semaine, ou son score s'il l'a déjà relevé
export default function CarteDefi({ K, mob, onOuvrir }) {
  const [d, sD] = useState(null);
  useEffect(() => { let vivant = true; appelDefi("etat").then(j => vivant && sD(j)).catch(() => {}); return () => { vivant = false; }; }, []);
  if (!d || !d.theme) return null;
  const res = d.resultat, encours = !!d.enCours, serie = d.joueur ? d.joueur.serie : 0;
  return <button onClick={() => { noterSource("accueil"); onOuvrir(); }} className="bt" style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, textAlign: "left", position: "relative", overflow: "hidden", isolation: "isolate", background: "linear-gradient(135deg,#0A2A5C,#C2410C)", color: "#fff", border: "none", borderRadius: 16, padding: mob ? "13px 14px" : "15px 18px", marginBottom: 14, cursor: "pointer", fontFamily: "'Outfit',sans-serif", boxShadow: "0 6px 18px rgba(194,65,12,.22)" }}>
    <Kuba K={K} col="#FFFFFF" op={.12} mode="plein" />
    <span style={{ width: 46, height: 46, borderRadius: 14, background: "rgba(255,255,255,.16)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><i className="ti ti-flame" style={{ fontSize: 26 }} /></span>
    <span style={{ flex: 1, minWidth: 0 }}>
      <span style={{ display: "block", fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", opacity: .85 }}>Défi de la semaine · gratuit</span>
      <span style={{ display: "block", fontWeight: 800, fontSize: mob ? 15 : 16.5, margin: "1px 0" }}>{d.theme.titre}{res ? ` · ${res.score}/${d.nb}` : ""}</span>
      <span style={{ display: "block", fontSize: 13, opacity: .88 }}>{res ? `${res.rang === 1 ? "1er" : `${res.rang}e`} sur ${d.participants}${serie ? ` · série de ${serie} semaine${serie > 1 ? "s" : ""}` : ""} · voir le classement` : encours ? "Défi en cours : reprenez avant la fin du chrono" : `10 questions, 5 minutes · fin dans ${tempsRestant(d.fin)}${d.participants ? ` · ${d.participants} participant${d.participants > 1 ? "s" : ""}` : ""}`}</span>
    </span>
    <span style={{ background: "#fff", color: "#C2410C", borderRadius: 99, padding: "8px 13px", fontWeight: 800, fontSize: 13, flexShrink: 0 }}>{res ? "Voir" : encours ? "Reprendre" : "Jouer"}</span>
  </button>;
}
