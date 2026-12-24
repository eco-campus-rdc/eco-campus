import React, { useCallback, useEffect, useMemo, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { appelDefi } from "./api";
import StatsDefi from "./StatsDefi";
import { useConfigEssai } from "../essai/AdminEssai";
import { etatEssai } from "../essai/essai";
import * as D from "./regles";

// ══════════════ ADMIN › COMMUNICATION › DÉFI DE LA SEMAINE ══════════════
// Thème et questions des semaines à venir (tirage automatique, questions remplaçables tant que personne n'a joué),
// participation, partages et inscriptions venues des liens du défi (users.origine = « defi »).
const carte = K => ({ background: K.card, border: `1px solid ${K.b0}`, boxShadow: K.sh, borderRadius: 14, padding: "14px 16px", marginBottom: 14 });
const jourMois = d => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Africa/Kinshasa" });
const libelle = (s, actuelle) => { const a = D.debutSemaine(s), b = new Date(D.finSemaine(s) - 1); return `${s === actuelle ? "Cette semaine" : "Semaine"} du ${jourMois(a)} au ${jourMois(b)}`; };

export default function AdminDefis({ K, mob, db, users = [] }) {
  const actuelle = D.semaineDe();
  const semaines = useMemo(() => [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map(n => D.decalerSemaine(actuelle, n)), [actuelle]);
  const cfg = useConfigEssai(db);
  const essaiDe = useCallback(u => { try { return etatEssai({ creeLe: u.createdAt, parrainUid: u.parrainUid, cfg }).enCours; } catch { return false; } }, [cfg]);
  const [sem, sSem] = useState(actuelle), [a, sA] = useState(null), [err, sErr] = useState(null), [occupe, sOccupe] = useState(false), [hist, sHist] = useState([]);

  const charger = useCallback(async s => { sErr(null); try { sA(await appelDefi("apercu", { semaine: s })); } catch (e) { sErr(e.message); } }, []);
  useEffect(() => { sA(null); charger(sem); }, [sem, charger]);
  useEffect(() => {
    let vivant = true;
    Promise.all([1, 2, 3, 4, 5, 6].map(n => D.decalerSemaine(actuelle, -n)).map(async s => { const x = await getDoc(doc(db, "defis", s)).catch(() => null); return { s, ...(x && x.exists() ? x.data() : {}) }; }))
      .then(l => vivant && sHist(l.filter(x => x.participants)));
    return () => { vivant = false; };
  }, [db, actuelle]);

  const ecrire = async cfg => { sOccupe(true); try { await setDoc(doc(db, "defisConfig", sem), cfg, { merge: true }); await charger(sem); } catch (e) { sErr("Enregistrement impossible : " + e.message); } sOccupe(false); };
  const viaDefi = users.filter(u => u.origine === "defi");
  const debut = D.debutSemaine(actuelle).getTime();
  const viaDefiSemaine = viaDefi.filter(u => { const t = u.createdAtMs || Date.parse(String(u.createdAt || "").split("/").reverse().join("-")); return t >= debut - 86400000; }).length;
  const st = a && a.stats, moy = st && st.participants ? (st.sommeScores / st.participants).toFixed(1).replace(".", ",") : "—";
  const kpi = (v, l, c) => <div style={{ background: K.card, border: `1px solid ${K.b0}`, borderRadius: 12, padding: "11px 13px" }}><div style={{ fontWeight: 900, fontSize: 20, color: c || K.t1 }}>{v}</div><div style={{ fontSize: 12, color: K.t3 }}>{l}</div></div>;

  return <div style={{ animation: "fadeIn .3s ease" }}>
    <div className="h-sec" style={{ color: K.t1, display: "flex", alignItems: "center", gap: 8 }}><i className="ti ti-flame" style={{ color: "#C2410C" }} />Défi de la semaine</div>
    <div style={{ fontSize: 13.5, color: K.t2, marginBottom: 12, lineHeight: 1.55 }}>QCM gratuit de 10 questions en 5 minutes, pour tous les inscrits. Le thème tourne chaque lundi ; vous pouvez le changer et remplacer des questions tant que personne n'a commencé la semaine. Les annonces (notification du lundi, rappel du vendredi, e-mail aux inactifs) ne partent pas automatiquement.</div>

    <div style={{ display: "grid", gridTemplateColumns: mob ? "repeat(2,minmax(0,1fr))" : "repeat(5,minmax(0,1fr))", gap: 8, marginBottom: 14 }}>
      {kpi(st && sem === actuelle ? st.participants : "…", "Participants (semaine)", K.em)}
      {kpi(st && sem === actuelle ? moy : "…", "Score moyen / 10")}
      {kpi(st && sem === actuelle ? st.partages : "…", "Résultats partagés", "#128C4A")}
      {kpi(viaDefiSemaine, "Inscrits via le défi (7 j)", "#C2410C")}
      {kpi(viaDefi.length, "Inscrits via le défi (total)")}
    </div>

    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
      <select value={sem} onChange={e => sSem(e.target.value)} style={{ padding: "9px 12px", borderRadius: 10, border: `1px solid ${K.b1}`, background: K.card, color: K.t1, fontFamily: "'Outfit',sans-serif", fontSize: 14, fontWeight: 700 }}>
        {semaines.map(s => <option key={s} value={s}>{libelle(s, actuelle)}{s < actuelle ? " (terminée)" : s > actuelle ? " (à venir)" : ""}</option>)}
      </select>
      {sem !== actuelle && <button onClick={() => sSem(actuelle)} className="bt" style={{ background: "none", border: "none", color: K.em, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>Revenir à cette semaine</button>}
    </div>
    {a && sem <= actuelle && <StatsDefi K={K} mob={mob} db={db} semaine={sem} doc={a.stats} users={users} essaiDe={essaiDe} />}
    {err && <div style={{ color: K.er, fontSize: 13.5, marginBottom: 10 }}>{err}</div>}
    {!a && !err && <div style={{ color: K.t3, fontSize: 13.5 }}>Chargement…</div>}

    {a && <div style={carte(K)}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
        <div style={{ fontWeight: 900, fontSize: 16, color: K.t1, flex: 1 }}>Thème : {a.theme.titre}</div>
        {a.fige ? <span style={{ fontSize: 12.5, color: K.t3, display: "flex", alignItems: "center", gap: 5 }}><i className="ti ti-lock" />Figé : le défi a commencé ({st.commences} participant{st.commences > 1 ? "s" : ""})</span>
          : <select disabled={occupe} value={a.theme.id} onChange={e => ecrire({ theme: e.target.value, exclus: [] })} style={{ padding: "7px 10px", borderRadius: 10, border: `1px solid ${K.b1}`, background: K.card, color: K.t1, fontFamily: "'Outfit',sans-serif", fontSize: 13.5 }}>
            {a.themes.map(t => <option key={t.id} value={t.id}>{t.titre}{t.id === a.themeDefaut ? " (rotation)" : ""} · {t.n} questions</option>)}
          </select>}
      </div>
      {a.questions.map((q, i) => <div key={q.id} style={{ borderTop: `1px solid ${K.b0}`, padding: "9px 0", display: "flex", gap: 10, alignItems: "flex-start" }}>
        <b style={{ color: K.t3, width: 22, flexShrink: 0 }}>{i + 1}.</b>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, color: K.t1, fontWeight: 600, lineHeight: 1.45 }}>{q.q}</div>
          <div style={{ fontSize: 12.5, color: "#15803D", marginTop: 3 }}><i className="ti ti-check" /> {q.r[q.b]}</div>
          <div style={{ fontSize: 11.5, color: K.t3 }}>{q.mt}</div>
        </div>
        {!a.fige && <button disabled={occupe} onClick={() => ecrire({ theme: a.theme.id, exclus: [...a.exclus, q.id] })} className="bt" style={{ border: `1px solid ${K.b1}`, background: K.card, color: K.t2, borderRadius: 9, padding: "5px 9px", fontSize: 12, cursor: "pointer", fontFamily: "'Outfit',sans-serif", flexShrink: 0 }}><i className="ti ti-refresh" /> Remplacer</button>}
      </div>)}
      {!a.fige && a.exclus.length > 0 && <button disabled={occupe} onClick={() => ecrire({ theme: a.theme.id, exclus: [] })} className="bt" style={{ marginTop: 6, background: "none", border: "none", color: K.em, fontSize: 12.5, cursor: "pointer", fontWeight: 700 }}>Annuler les {a.exclus.length} remplacement{a.exclus.length > 1 ? "s" : ""}</button>}
    </div>}

    {a && sem === actuelle && st.top.length > 0 && <div style={carte(K)}>
      <div style={{ fontWeight: 900, fontSize: 15, color: K.t1, marginBottom: 6 }}>Top {st.top.length} de la semaine</div>
      {st.top.map((p, i) => <div key={i} style={{ display: "flex", gap: 10, fontSize: 13.5, color: K.t1, padding: "4px 0" }}><b style={{ width: 22 }}>{i + 1}.</b><span style={{ flex: 1 }}>{p.n}</span><b>{p.s}/10</b><span style={{ color: K.t3, width: 80, textAlign: "right" }}>{D.fmtDuree(p.d)}</span></div>)}
      <div style={{ fontSize: 12, color: K.t3, marginTop: 6 }}>Score parfait : {st.parfaits} · défis commencés : {st.commences}</div>
    </div>}

    {hist.length > 0 && <div style={carte(K)}>
      <div style={{ fontWeight: 900, fontSize: 15, color: K.t1, marginBottom: 6 }}>Semaines précédentes</div>
      {hist.map(h => <div key={h.s} style={{ display: "flex", gap: 10, fontSize: 13.5, color: K.t1, padding: "4px 0", flexWrap: "wrap" }}><span style={{ flex: 1, minWidth: 160 }}>{libelle(h.s, actuelle)}</span><span>{h.participants} participant{h.participants > 1 ? "s" : ""}</span><span style={{ color: K.t3 }}>moy. {(h.sommeScores / h.participants).toFixed(1).replace(".", ",")}</span><span style={{ color: K.t3 }}>{h.partages || 0} partage{(h.partages || 0) > 1 ? "s" : ""}</span>{h.top && h.top[0] && <span style={{ color: "#C98A1B", fontWeight: 700 }}>1er : {h.top[0].n}</span>}</div>)}
    </div>}
  </div>;
}
