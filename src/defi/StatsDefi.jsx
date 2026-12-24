import React, { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { statsDefi, csvParticipants, LIB_SOURCES, STATUTS } from "./stats";
import * as D from "./regles";

// Admin › Défi de la semaine : statistiques d'une semaine (entonnoir public, ouvertures, participation, liste)
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)} %` : "—");

// donnees : { participants, joueurs } déjà lus (aperçus et essais) ; sinon lecture Firestore (règles : admin seulement)
export default function StatsDefi({ K, mob, db, semaine, doc, users, essaiDe, donnees }) {
  const [parts, sParts] = useState(null), [joueurs, sJoueurs] = useState({}), [q, sQ] = useState(""), [err, sErr] = useState(null);
  useEffect(() => {
    if (donnees) { sParts(donnees.participants); sJoueurs(donnees.joueurs || {}); return; }
    let vivant = true; sParts(null); sErr(null);
    Promise.all([getDocs(collection(db, "defis", semaine, "participants")), getDocs(collection(db, "defiJoueurs"))])
      .then(([p, j]) => { if (!vivant) return; sParts(p.docs.map(d => ({ uid: d.id, ...d.data() }))); sJoueurs(Object.fromEntries(j.docs.map(d => [d.id, d.data()]))); })
      .catch(e => { if (vivant) { sErr(e.message); sParts([]); } });
    return () => { vivant = false; };
  }, [db, semaine, donnees]);
  const s = useMemo(() => parts && statsDefi({ semaine, participants: parts, joueurs, users, doc, essaiDe }), [semaine, parts, joueurs, users, doc, essaiDe]);
  if (!s) return <div style={{ color: K.t3, fontSize: 13.5, marginBottom: 14 }}>Chargement des statistiques…</div>;

  const carte = { background: K.card, border: `1px solid ${K.b0}`, boxShadow: K.sh, borderRadius: 14, padding: "14px 16px", marginBottom: 14 };
  const titre = (t, sous) => <div style={{ marginBottom: 10 }}><div style={{ fontWeight: 900, fontSize: 15, color: K.t1 }}>{t}</div>{sous && <div style={{ fontSize: 12.5, color: K.t3, lineHeight: 1.45 }}>{sous}</div>}</div>;
  const maxE = Math.max(1, ...s.entonnoir.map(x => x[1])), maxO = Math.max(1, ...s.ouvertures.sources.map(x => x[1]));
  const filtre = s.lignes.filter(l => !q.trim() || `${l.nom} ${l.mail}`.toLowerCase().includes(q.trim().toLowerCase()));
  const exporter = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csvParticipants(s.lignes, semaine)], { type: "text/csv;charset=utf-8" })); a.download = `defi-participants-${semaine}.csv`; a.click(); };
  const kpi = (v, l, sous, c) => <div style={{ background: K.c2, borderRadius: 12, padding: "10px 12px" }}><div style={{ fontWeight: 900, fontSize: 19, color: c || K.t1 }}>{v}</div><div style={{ fontSize: 12, color: K.t2, fontWeight: 600 }}>{l}</div>{sous && <div style={{ fontSize: 11.5, color: K.t3 }}>{sous}</div>}</div>;

  return <div>
    {err && <div style={{ color: K.er, fontSize: 13, marginBottom: 8 }}>{err}</div>}
    <div style={{ display: "grid", gridTemplateColumns: mob ? "1fr" : "1fr 1fr", gap: 14 }}>
      <div style={carte}>
        {titre("Acquisition : page publique du défi", "Liens partagés par les apprenants et vos messages WhatsApp (visiteurs non connectés, une fois par appareil).")}
        {s.entonnoir.map(([l, n], i) => <div key={l} style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", fontSize: 13, color: K.t1, marginBottom: 3 }}><span style={{ flex: 1 }}>{l}</span><b>{n}</b>{i > 0 && <span style={{ color: K.t3, width: 54, textAlign: "right" }}>{pct(n, s.entonnoir[i - 1][1])}</span>}</div>
          <div style={{ height: 8, background: K.c2, borderRadius: 99 }}><div style={{ width: `${(n / maxE) * 100}%`, height: "100%", borderRadius: 99, background: i < 3 ? "#C2410C" : "#15803D" }} /></div>
        </div>)}
      </div>
      <div style={carte}>
        {titre(`Ouvertures de la page du défi : ${s.ouvertures.uniques} apprenant${s.ouvertures.uniques > 1 ? "s" : ""}`, "Par provenance (un apprenant compte une fois par provenance). « Notification » : cloche et téléphone.")}
        {s.ouvertures.sources.map(([k, n]) => <div key={k} style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", fontSize: 13, color: K.t1, marginBottom: 3 }}><span style={{ flex: 1 }}>{LIB_SOURCES[k]}</span><b>{n}</b></div>
          <div style={{ height: 8, background: K.c2, borderRadius: 99 }}><div style={{ width: `${(n / maxO) * 100}%`, height: "100%", borderRadius: 99, background: k === "notification" ? K.em : "#64748B" }} /></div>
        </div>)}
      </div>
    </div>

    <div style={carte}>
      {titre("Participation", `Statut actuel des comptes. « Revenus » : au moins ${D.INACTIF} jours sans activité avant de jouer (mesure fiable à partir de janvier : le temps de formation est compté depuis le 24/12/2026).`)}
      <div style={{ display: "grid", gridTemplateColumns: mob ? "repeat(2,minmax(0,1fr))" : "repeat(6,minmax(0,1fr))", gap: 8 }}>
        {kpi(pct(s.termines, s.apprenants), "Taux de participation", `${s.termines} sur ${s.apprenants} apprenants`, K.em)}
        {STATUTS.map(st => kpi(s.parStatut[st].participants, st === "Abonné" ? "Abonnés" : st === "En essai" ? "En essai" : "Non abonnés", `${pct(s.parStatut[st].participants, s.parStatut[st].total)} des ${s.parStatut[st].total}`))}
        {kpi(s.revenus, "Revenus grâce au défi", "inactifs depuis 14 j et plus", "#15803D")}
        {kpi(s.abandons, "Abandons", `commencés sans copie rendue (${s.commences} commencés)`, s.abandons ? "#B45309" : K.t1)}
      </div>
    </div>

    <div style={carte}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
        <div style={{ fontWeight: 900, fontSize: 15, color: K.t1, flex: 1, minWidth: 180 }}>Participants ({s.lignes.length})</div>
        <input value={q} onChange={e => sQ(e.target.value)} placeholder="Nom ou e-mail…" style={{ padding: "8px 11px", borderRadius: 10, border: `1px solid ${K.b1}`, background: K.card, color: K.t1, fontFamily: "'Outfit',sans-serif", fontSize: 13.5, minWidth: mob ? "100%" : 220 }} />
        <button onClick={exporter} disabled={!s.lignes.length} className="bt" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 13px", borderRadius: 10, border: "none", background: K.em, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}><i className="ti ti-file-spreadsheet" />Exporter (Excel)</button>
      </div>
      {!s.lignes.length && <div style={{ color: K.t3, fontSize: 13.5 }}>Aucune copie rendue pour cette semaine.</div>}
      {filtre.map(l => <div key={l.uid} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 0", borderTop: `1px solid ${K.b0}`, flexWrap: mob ? "wrap" : "nowrap" }}>
        <b style={{ width: 26, color: K.t3, fontSize: 13 }}>{l.rang}</b>
        <div style={{ flex: 1, minWidth: 160 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: K.t1 }}>{l.nom}{l.nouveau && <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 800, color: "#C2410C", background: "rgba(194,65,12,.1)", borderRadius: 99, padding: "2px 7px" }}>Nouveau via le défi</span>}{l.masque && <span style={{ marginLeft: 6, fontSize: 11, color: K.t3 }}>(hors classement)</span>}</div>
          <div style={{ fontSize: 12, color: K.t3 }}>{l.mail}{l.origine ? ` · origine : ${l.origine}` : ""}{l.inactif != null ? ` · ${l.inactif} j sans activité avant` : ""}</div>
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, borderRadius: 99, padding: "3px 9px", background: l.statut === "Abonné" ? "rgba(21,128,61,.12)" : l.statut === "En essai" ? K.inBg : K.c2, color: l.statut === "Abonné" ? "#15803D" : l.statut === "En essai" ? K.in_ : K.t2 }}>{l.statut}</span>
        <b style={{ width: 46, textAlign: "right", color: K.t1, fontSize: 14 }}>{l.score}/10</b>
        <span style={{ width: 78, textAlign: "right", color: K.t3, fontSize: 12.5 }}>{D.fmtDuree(l.duree)}</span>
        <span style={{ width: 64, textAlign: "right", color: K.t2, fontSize: 12.5 }}>série {l.serie}</span>
      </div>)}
    </div>
  </div>;
}
