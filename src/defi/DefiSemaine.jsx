import React, { useCallback, useEffect, useRef, useState } from "react";
import { appelDefi, oublierEtatDefi, lireReponses, ecrireReponses, mmss, lienDefi, sourceOuverture } from "./api";
import { partagerResultat, telechargerImage } from "./partage";
import { BandeauDefi, Classements, Badges, Question, carte, bouton } from "./DefiCommun";
import * as D from "./regles";

// ══════════════ DÉFI DE LA SEMAINE (apprenant) ══════════════
// Gratuit pour tous les inscrits, abonnés ou non. Le serveur (api/defi.js) tient le chrono, note la copie
// et tient la série ; ici : accueil, quiz chronométré, résultat, correction, partage, classements et badges.

const message = s => (s === 10 ? "Score parfait ! Vous maîtrisez le sujet." : s >= 8 ? "Excellent résultat !" : s >= 6 ? "Bon résultat : la correction vous aide à viser le sans-faute." : s >= 4 ? "Pas mal ! Revoyez les leçons ci-dessous pour progresser." : "Chaque défi fait progresser : revoyez les leçons ci-dessous.");

export default function DefiSemaine({ K, mob, uid, nom, onLecon }) {
  const [d, sD] = useState(null), [err, sErr] = useState(null), [occupe, sOccupe] = useState(false);
  const [rep, sRep] = useState([]), [idx, sIdx] = useState(0), [reste, sReste] = useState(null), [ouverte, sOuverte] = useState(null), [copie, sCopie] = useState(false);
  const envoi = useRef(false);

  const charger = useCallback(async (action = "etat", extra) => {
    sErr(null);
    try {
      if (action !== "etat") oublierEtatDefi();
      const j = await appelDefi(action, extra);
      if (!j.theme) throw new Error("Défi indisponible pour le moment, réessayez.");
      sD(j);
      if (j.enCours) { const r = lireReponses(j.semaine); sRep(r); sIdx(Math.min(r.filter(x => x != null).length, j.nb - 1)); }
      return j;
    } catch (e) { sErr(e.message); return null; }
  }, []);
  useEffect(() => { charger(); appelDefi("ouverture", { source: sourceOuverture() }).catch(() => {}); }, [charger]);

  const rendre = useCallback(async () => {
    if (envoi.current || !d) return;
    envoi.current = true; sOccupe(true);
    const r = Array.from({ length: d.nb }, (_, i) => (Number.isInteger(rep[i]) ? rep[i] : -1));
    const j = await charger("terminer", { reponses: r });
    if (j && j.resultat) { try { localStorage.removeItem(`ec-defi-${d.semaine}`); } catch { /* */ } window.scrollTo({ top: 0, behavior: "smooth" }); }
    sOccupe(false); envoi.current = false;
  }, [d, rep, charger]);

  // Chrono : fin calculée depuis le temps restant donné par le serveur ; copie rendue automatiquement à zéro
  const rendreRef = useRef(rendre);
  rendreRef.current = rendre;
  useEffect(() => {
    if (!d || !d.enCours) { sReste(null); return; }
    const fin = Date.now() + d.enCours.restant;
    let t = null;
    const tic = () => { const r = Math.max(0, fin - Date.now()); sReste(r); if (r === 0) { clearInterval(t); rendreRef.current(); } };
    t = setInterval(tic, 500); tic(); return () => clearInterval(t);
  }, [d]);

  const choisir = i => { const r = [...rep]; r[idx] = i; sRep(r); ecrireReponses(d.semaine, r); };
  const commencer = async () => { sOccupe(true); sRep([]); sIdx(0); await charger("commencer"); sOccupe(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const infosPartage = () => ({ score: d.resultat.score, nb: d.nb, duree: d.resultat.duree, theme: d.theme.titre, nom: D.nomPublic(nom), rang: d.resultat.rang, uid });
  const partager = async () => { const r = await partagerResultat(infosPartage()); if (r) appelDefi("partage").catch(() => {}); };
  const copier = async () => { try { await navigator.clipboard.writeText(lienDefi(uid)); sCopie(true); setTimeout(() => sCopie(false), 2500); appelDefi("partage").catch(() => {}); } catch { /* */ } };

  if (err && !d) return <div style={{ ...carte(K), padding: 18, maxWidth: 900, margin: "0 auto", color: K.t2 }}>{err} <button className="bt" onClick={() => charger()} style={{ ...bouton(K, false), marginLeft: 8, padding: "7px 12px" }}>Réessayer</button></div>;
  const joueur = d ? d.joueur : null;

  // ── Quiz en cours ──
  if (d && d.enCours) {
    const qs = d.enCours.questions, q = qs[idx], fait = rep.filter(x => Number.isInteger(x)).length, urgent = reste != null && reste < 60000;
    return <div style={{ maxWidth: 760, margin: "0 auto", animation: "fadeIn .3s ease" }}>
      <div style={{ position: "sticky", top: 8, zIndex: 5, ...carte(K), padding: "10px 14px", marginBottom: 12, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontWeight: 900, fontSize: 22, color: urgent ? "#B91C1C" : K.t1, fontVariantNumeric: "tabular-nums", minWidth: 62 }}><i className="ti ti-clock" style={{ fontSize: 18, marginRight: 4 }} />{reste == null ? "5:00" : mmss(reste)}</span>
        <div style={{ flex: 1, height: 8, background: K.c2, borderRadius: 99, overflow: "hidden" }}><div style={{ width: `${(reste || 0) / (d.duree * 10)}%`, height: "100%", background: urgent ? "#B91C1C" : "linear-gradient(90deg,#C2410C,#F59E0B)", transition: "width .5s linear" }} /></div>
        <span style={{ fontSize: 13, color: K.t2, fontWeight: 700 }}>{fait}/{d.nb}</span>
      </div>
      <div style={{ display: "flex", gap: 5, marginBottom: 12, flexWrap: "wrap" }}>
        {qs.map((_, i) => <button key={i} onClick={() => sIdx(i)} className="bt" style={{ width: 30, height: 30, borderRadius: 9, border: `2px solid ${i === idx ? K.em : "transparent"}`, background: Number.isInteger(rep[i]) ? K.em : K.c2, color: Number.isInteger(rep[i]) ? "#fff" : K.t2, fontWeight: 800, fontSize: 12.5, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>{i + 1}</button>)}
      </div>
      <div style={{ ...carte(K), padding: mob ? 16 : 22 }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: "#C2410C", letterSpacing: .6, textTransform: "uppercase", marginBottom: 8 }}>Question {idx + 1} sur {d.nb} · {d.theme.titre}</div>
        <Question K={K} q={q} choix={rep[idx]} onChoix={choisir} />
        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
          {idx > 0 && <button className="bt" onClick={() => sIdx(idx - 1)} style={bouton(K, false)}><i className="ti ti-arrow-left" />Précédente</button>}
          <span style={{ flex: 1 }} />
          {idx < d.nb - 1 && <button className="bt" onClick={() => sIdx(idx + 1)} style={{ ...bouton(K, Number.isInteger(rep[idx])) }}>{Number.isInteger(rep[idx]) ? "Suivante" : "Passer"}<i className="ti ti-arrow-right" /></button>}
          {(idx === d.nb - 1 || fait === d.nb) && <button className="bt" disabled={occupe} onClick={rendre} style={{ ...bouton(K), background: "linear-gradient(135deg,#15803D,#16A34A)" }}><i className="ti ti-send" />{occupe ? "Envoi…" : "Rendre ma copie"}</button>}
        </div>
      </div>
      <div style={{ fontSize: 12.5, color: K.t3, marginTop: 10, textAlign: "center" }}>Le chrono continue si vous quittez la page ; la copie est rendue automatiquement à 0:00.</div>
      {err && <div style={{ color: "#B91C1C", fontSize: 13, marginTop: 8, textAlign: "center" }}>{err}</div>}
    </div>;
  }

  const res = d && d.resultat;
  return <div style={{ maxWidth: 900, margin: "0 auto", animation: "fadeIn .3s ease" }}>
    <BandeauDefi mob={mob} d={d} serie={joueur && joueur.serie} />
    {!d && <div style={{ ...carte(K), padding: 18, color: K.t3 }}>Chargement du défi…</div>}

    {d && !res && <div style={{ ...carte(K), padding: mob ? 16 : 22, marginBottom: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: mob ? "1fr" : "repeat(3,minmax(0,1fr))", gap: 10, marginBottom: 16 }}>
        {[["list-numbers", "10 questions", `Tirées du parcours « ${d.theme.titre} »`], ["clock", "5 minutes", "Le chrono démarre au clic"], ["target-arrow", "Une tentative", "Score, puis temps le plus court"]].map(([i, t, s]) =>
          <div key={t} style={{ background: K.c2, borderRadius: 12, padding: "12px 12px", display: "flex", gap: 10, alignItems: "center" }}><i className={`ti ti-${i}`} style={{ fontSize: 24, color: "#C2410C" }} /><div><div style={{ fontWeight: 800, color: K.t1, fontSize: 14.5 }}>{t}</div><div style={{ fontSize: 12.5, color: K.t3 }}>{s}</div></div></div>)}
      </div>
      <button className="bt" disabled={occupe} onClick={commencer} style={{ ...bouton(K), width: "100%", padding: "15px 16px", fontSize: 16.5 }}><i className="ti ti-flame" />{occupe ? "Préparation…" : "Relever le défi"}</button>
      <div style={{ fontSize: 12.5, color: K.t3, marginTop: 8, textAlign: "center" }}>Gratuit, pour tous les inscrits. Corrigé détaillé à la fin, avec un lien vers chaque leçon.</div>
      {err && <div style={{ color: "#B91C1C", fontSize: 13, marginTop: 8, textAlign: "center" }}>{err}</div>}
    </div>}

    {res && <div style={{ ...carte(K), padding: mob ? 16 : 22, marginBottom: 14, textAlign: "center" }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: K.t3, textTransform: "uppercase", letterSpacing: .8 }}>Mon résultat</div>
      <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 900, fontSize: 64, color: res.score >= 8 ? "#15803D" : res.score >= 5 ? "#C2410C" : K.t1, lineHeight: 1.1, margin: "4px 0" }}>{res.score}<span style={{ fontSize: 30, color: K.t3 }}>/{d.nb}</span></div>
      <div style={{ fontSize: 14.5, color: K.t2, marginBottom: 6 }}>{res.horsDelai ? "Copie rendue hors délai : elle compte pour 0." : `en ${D.fmtDuree(res.duree)} · ${res.rang === 1 ? "1er" : `${res.rang}e`} sur ${d.participants}`}</div>
      <div style={{ fontSize: 15, fontWeight: 700, color: K.t1, marginBottom: 14 }}>{message(res.score)}</div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
        <button className="bt" onClick={partager} style={{ ...bouton(K), background: "linear-gradient(135deg,#128C4A,#25D366)" }}><i className="ti ti-brand-whatsapp" />Partager mon résultat</button>
        <button className="bt" onClick={() => telechargerImage(infosPartage())} style={bouton(K, false)}><i className="ti ti-photo-down" />Image</button>
        <button className="bt" onClick={copier} style={bouton(K, false)}><i className={`ti ti-${copie ? "check" : "link"}`} />{copie ? "Lien copié" : "Copier le lien"}</button>
      </div>
      <div style={{ fontSize: 12.5, color: K.t3, marginTop: 10 }}>Vos amis qui s'inscrivent par votre lien deviennent vos filleuls. Prochain défi lundi.</div>
    </div>}

    {res && <div style={{ ...carte(K), padding: mob ? 14 : 18, marginBottom: 14 }}>
      <div style={{ fontWeight: 900, fontSize: 16, color: K.t1, marginBottom: 8 }}>Corrigé</div>
      {res.correction.map((q, i) => { const bon = q.choix === q.b, ouv = ouverte === i; return <div key={q.id} style={{ borderTop: i ? `1px solid ${K.b0}` : "none", padding: "8px 0" }}>
        <button className="bt" onClick={() => sOuverte(ouv ? null : i)} style={{ width: "100%", display: "flex", gap: 10, alignItems: "flex-start", background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: 0, fontFamily: "'Outfit',sans-serif" }}>
          <i className={`ti ti-${bon ? "circle-check" : "circle-x"}`} style={{ fontSize: 20, color: bon ? "#15803D" : "#B91C1C", flexShrink: 0 }} />
          <span style={{ flex: 1, fontSize: 14, color: K.t1, fontWeight: 600, lineHeight: 1.45 }}>{i + 1}. {q.q}</span>
          <i className={`ti ti-chevron-${ouv ? "up" : "down"}`} style={{ color: K.t3 }} />
        </button>
        {ouv && <div style={{ padding: "10px 0 4px 30px" }}>
          <Question K={K} q={q} choix={q.choix} correction sansEnonce />
          {onLecon && d.theme.vue && <button className="bt" onClick={() => onLecon(d.theme.vue, q.cle)} style={{ ...bouton(K, false), marginTop: 10, padding: "8px 12px", fontSize: 13.5 }}><i className="ti ti-book" />Revoir la leçon : {q.mt}</button>}
        </div>}
      </div>; })}
    </div>}

    {d && <Classements K={K} mob={mob} d={d} moi={joueur && <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 13, color: K.t2, cursor: "pointer" }}>
      <input type="checkbox" checked={!joueur.masque} onChange={e => charger("masquer", { masque: !e.target.checked })} />Apparaître dans le classement (prénom et initiale)
    </label>} />}
    {joueur && <Badges K={K} mob={mob} joueur={joueur} />}
  </div>;
}
