import React, { useEffect, useState } from "react";
import { lireDefiPublic, evenementDefi } from "./api";
import { BandeauDefi, Classements, Question, carte, bouton } from "./DefiCommun";

// ══════════════ PAGE PUBLIQUE DU DÉFI (?vue=defi, visiteurs) ══════════════
// Lien partagé par les apprenants : thème, 2 questions d'essai corrigées, classement ; le défi complet demande un compte gratuit.
export default function DefiPublic({ K, mob, logo, onInscrire, onConnexion, onSite }) {
  const [d, sD] = useState(null), [err, sErr] = useState(null), [choix, sChoix] = useState({});
  useEffect(() => { lireDefiPublic().then(j => { sD(j); evenementDefi(j.semaine, "visite"); }).catch(e => sErr(e.message)); }, []);
  const inscrire = () => { if (d) evenementDefi(d.semaine, "clic_inscription"); onInscrire(); };
  const cta = <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
    <button className="bt" onClick={inscrire} style={{ ...bouton(K), padding: "14px 20px", fontSize: 16 }}><i className="ti ti-flame" />Créer mon compte gratuit et relever le défi</button>
    <button className="bt" onClick={onConnexion} style={bouton(K, false)}>J'ai déjà un compte</button>
  </div>;
  return <div style={{ minHeight: "100vh", padding: mob ? "14px 12px 40px" : "22px 20px 60px", fontFamily: "'Outfit',sans-serif" }}>
    <div style={{ maxWidth: 860, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <button className="bt" onClick={onSite} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>{logo}</button>
        <span style={{ flex: 1 }} />
        <button className="bt" onClick={onConnexion} style={{ ...bouton(K, false), padding: "8px 13px", fontSize: 13.5 }}>Se connecter</button>
      </div>
      <BandeauDefi mob={mob} d={d} sousTitre="Chaque semaine, un QCM gratuit de 10 questions en 5 minutes sur la comptabilité, la fiscalité, la paie, l'anglais financier… Mesurez-vous aux autres apprenants de RDC !" />
      {err && <div style={{ ...carte(K), padding: 16, color: K.t2, marginBottom: 14 }}>{err}</div>}
      {d && <div style={{ ...carte(K), padding: mob ? 16 : 22, marginBottom: 14 }}>
        <div style={{ fontWeight: 900, fontSize: 17, color: K.t1, marginBottom: 4 }}>Échauffez-vous : 2 questions d'essai</div>
        <div style={{ fontSize: 13.5, color: K.t3, marginBottom: 14 }}>Le vrai défi en compte 10, chronométrées.</div>
        {d.exemples.map((q, i) => <div key={i} style={{ marginBottom: 18 }}>
          <Question K={K} q={q} choix={choix[i]} onChoix={c => { sChoix({ ...choix, [i]: c }); evenementDefi(d.semaine, "essai"); }} correction={choix[i] != null} />
        </div>)}
        {cta}
      </div>}
      {d && <Classements K={K} mob={mob} d={d} />}
      {d && <div style={{ textAlign: "center", fontSize: 13, color: K.t3 }}>Inscription gratuite. Le défi reste gratuit pour tous les inscrits, avec ou sans abonnement.</div>}
    </div>
  </div>;
}
