import React, { useState } from "react";
import { tempsRestant } from "./api";
import * as D from "./regles";

// Éléments communs à la page de l'apprenant et à la page publique du défi
export const carte = K => ({ background: K.card, border: `1px solid ${K.b0}`, boxShadow: K.sh, borderRadius: 16 });
export const bouton = (K, plein = true) => ({
  ...(plein ? { background: "linear-gradient(135deg,#C2410C,#EA580C)", color: "#fff", border: "none" } : { background: K.card, color: K.t1, border: `1px solid ${K.b1}` }),
  borderRadius: 12, padding: "11px 16px", fontWeight: 800, fontSize: 14.5, cursor: "pointer", fontFamily: "'Outfit',sans-serif", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
});
const pastille = { background: "rgba(255,255,255,.16)", borderRadius: 99, padding: "5px 11px", display: "inline-flex", alignItems: "center", gap: 6 };

export function BandeauDefi({ mob, d, serie, sousTitre }) {
  return <div style={{ background: "linear-gradient(135deg,#001433,#0A2A5C 50%,#C2410C)", borderRadius: 20, padding: mob ? "20px 18px" : "26px 28px", color: "#fff", marginBottom: 16, position: "relative", overflow: "hidden" }}>
    <i className="ti ti-flame" style={{ position: "absolute", right: -14, bottom: -26, fontSize: 160, opacity: .1 }} />
    <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.2, textTransform: "uppercase", opacity: .85 }}>Défi de la semaine · gratuit</div>
    <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 800, fontSize: mob ? 24 : 31, lineHeight: 1.15, margin: "6px 0 8px" }}>{d ? d.theme.titre : "Chargement…"}</div>
    <div style={{ fontSize: 14.5, opacity: .92, lineHeight: 1.55, maxWidth: 620 }}>{sousTitre || "10 questions, 5 minutes, une seule tentative. Un nouveau thème chaque lundi : grimpez au classement et tenez votre série."}</div>
    {d && <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 12, fontSize: 12.5, fontWeight: 700 }}>
      <span style={pastille}><i className="ti ti-hourglass" />Fin dans {tempsRestant(d.fin)}</span>
      {d.participants > 0 && <span style={pastille}><i className="ti ti-users" />{d.participants} participant{d.participants > 1 ? "s" : ""}</span>}
      {serie > 0 && <span style={{ ...pastille, background: "rgba(245,199,107,.25)" }}><i className="ti ti-flame" />Ma série : {serie} semaine{serie > 1 ? "s" : ""}</span>}
    </div>}
  </div>;
}

export function Classements({ K, mob, d, moi }) {
  const [onglet, sOnglet] = useState("semaine");
  const liste = onglet === "semaine" ? d.top : d.mois.top;
  const mois = new Date(`${d.mois.mois}-15`).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  return <div style={{ ...carte(K), padding: mob ? 14 : 18, marginBottom: 14 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
      <div style={{ fontWeight: 900, fontSize: 16, color: K.t1, flex: mob ? "1 1 100%" : 1, display: "flex", alignItems: "center", gap: 8 }}><i className="ti ti-trophy" style={{ color: "#C98A1B" }} />Classement</div>
      {[["semaine", "Cette semaine"], ["mois", `Mois de ${mois.split(" ")[0]}`]].map(([k, l]) => <button key={k} onClick={() => sOnglet(k)} className="bt" style={{ border: `1px solid ${onglet === k ? K.em : K.b1}`, background: onglet === k ? K.em : "transparent", color: onglet === k ? "#fff" : K.t2, borderRadius: 99, padding: "6px 12px", fontWeight: 700, fontSize: 12.5, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>{l}</button>)}
    </div>
    {liste.length === 0 && <div style={{ color: K.t3, fontSize: 13.5, padding: "10px 0" }}>Personne n'a encore terminé {onglet === "semaine" ? "le défi de cette semaine" : "de défi ce mois-ci"}. La première place vous attend !</div>}
    {liste.map((p, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderTop: i ? `1px solid ${K.b0}` : "none" }}>
      <span style={{ width: 30, height: 30, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 13, flexShrink: 0,
        background: i === 0 ? "#F5C76B" : i === 1 ? "#D9DEE7" : i === 2 ? "#E8B48A" : K.c2, color: i < 3 ? "#3A2A05" : K.t2 }}>{i + 1}</span>
      <span style={{ flex: 1, fontWeight: 700, color: K.t1, fontSize: 14, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.n}</span>
      {onglet === "semaine"
        ? <><b style={{ color: K.t1, fontSize: 14 }}>{p.s}/{d.nb}</b><span style={{ color: K.t3, fontSize: 12.5, width: 74, textAlign: "right" }}>{D.fmtDuree(p.d)}</span></>
        : <><b style={{ color: K.t1, fontSize: 14 }}>{p.p} pts</b><span style={{ color: K.t3, fontSize: 12.5, width: 74, textAlign: "right" }}>{p.x} défi{p.x > 1 ? "s" : ""}</span></>}
    </div>)}
    {moi}
    <div style={{ fontSize: 12, color: K.t3, marginTop: 8, lineHeight: 1.5 }}>{onglet === "semaine" ? "Score, puis temps le plus court. " : "Somme des scores du mois ; le premier est sacré Champion du mois. "}Seuls le prénom et l'initiale du nom sont affichés.</div>
  </div>;
}

export function Badges({ K, mob, joueur }) {
  const acquis = new Set(joueur.badges || []);
  return <div style={{ ...carte(K), padding: mob ? 14 : 18, marginBottom: 14 }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
      <div style={{ fontWeight: 900, fontSize: 16, color: K.t1, flex: 1 }}>Mes badges du défi</div>
      <span style={{ fontSize: 13, color: K.t2 }}>Série : <b>{joueur.serie}</b> · record : <b>{joueur.meilleure}</b> · défis relevés : <b>{joueur.participations}</b></span>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: mob ? "repeat(2,minmax(0,1fr))" : "repeat(4,minmax(0,1fr))", gap: 8 }}>
      {D.BADGES.map(b => { const ok = acquis.has(b.k); return <div key={b.k} style={{ border: `1px solid ${ok ? "rgba(201,138,27,.45)" : K.b0}`, background: ok ? "rgba(245,199,107,.14)" : K.c2, borderRadius: 12, padding: "10px 10px", opacity: ok ? 1 : .55 }}>
        <i className={`ti ti-${b.ico}`} style={{ fontSize: 22, color: ok ? "#C98A1B" : K.t3 }} />
        <div style={{ fontWeight: 800, fontSize: 13, color: K.t1, marginTop: 4 }}>{b.t}</div>
        <div style={{ fontSize: 11.5, color: K.t3, lineHeight: 1.35 }}>{b.k === "champion" && joueur.champion && joueur.champion.length ? `Mois : ${joueur.champion.join(", ")}` : b.d}</div>
      </div>; })}
    </div>
  </div>;
}

// Une question : propositions cliquables ; après réponse, bonne et mauvaise réponses colorées
export function Question({ K, q, choix, onChoix, correction, sansEnonce }) {
  return <div>
    {!sansEnonce && <div style={{ fontSize: 16.5, fontWeight: 800, color: K.t1, lineHeight: 1.45, marginBottom: 12 }}>{q.q}</div>}
    <div style={{ display: "grid", gap: 8 }}>
      {q.r.map((r, i) => {
        const bon = correction && i === q.b, faux = correction && choix === i && i !== q.b, sel = !correction && choix === i;
        return <button key={i} onClick={() => !correction && onChoix && onChoix(i)} className="bt" style={{ textAlign: "left", padding: "12px 14px", borderRadius: 12, fontSize: 14.5, lineHeight: 1.4, fontFamily: "'Outfit',sans-serif", cursor: correction ? "default" : "pointer", display: "flex", gap: 10, alignItems: "flex-start",
          border: `2px solid ${bon ? "#15803D" : faux ? "#B91C1C" : sel ? K.em : K.b1}`, background: bon ? "rgba(21,128,61,.10)" : faux ? "rgba(185,28,28,.08)" : sel ? K.emBg : K.card, color: K.t1 }}>
          <span style={{ fontWeight: 900, color: bon ? "#15803D" : faux ? "#B91C1C" : K.t3, flexShrink: 0 }}>{bon ? <i className="ti ti-check" /> : faux ? <i className="ti ti-x" /> : "ABCD"[i]}</span><span>{r}</span>
        </button>;
      })}
    </div>
    {correction && q.e && <div style={{ marginTop: 10, background: K.c2, borderRadius: 12, padding: "10px 12px", fontSize: 13.5, color: K.t2, lineHeight: 1.55 }}><b style={{ color: K.t1 }}>Explication : </b>{q.e}</div>}
  </div>;
}
