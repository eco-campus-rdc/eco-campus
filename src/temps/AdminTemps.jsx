import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { PARCOURS, elementsParcours } from "../attest/regles";
import { cleChamp, duree, tempsJours, tempsParcours, vuesParcours } from "./suivi";

// ══════════════ ADMIN : TEMPS DE FORMATION PAR APPRENANT ══════════════
// temps/{uid} : temps actif cumulé (total, par rubrique, par module, par jour). Détail par parcours et par module,
// export Excel (CSV). Le comptage a commencé à la mise en ligne du suivi : le temps antérieur n'est pas connu.

const tsMs = t => (!t ? 0 : typeof t === "number" ? t : t.toMillis ? t.toMillis() : t.seconds ? t.seconds * 1000 : 0);
const heures = s => (Math.round(((s || 0) / 3600) * 100) / 100).toString().replace(".", ",");
const VUES_PARCOURS = new Set(PARCOURS.flatMap(p => vuesParcours(p.id).map(cleChamp)));

export default function AdminTemps({ K, mob, db, users = [], libelles = {}, modules = [] }) {
  const [temps, sTemps] = useState(null), [q, sQ] = useState(""), [ouvert, sOuvert] = useState(null), [err, sErr] = useState("");
  useEffect(() => onSnapshot(collection(db, "temps"), s => sTemps(s.docs.map(d => ({ uid: d.id, ...d.data() }))), e => { sErr(e.message); sTemps([]); }), [db]);

  const parUid = useMemo(() => Object.fromEntries(users.map(u => [u.uid, u])), [users]);
  const titres = useMemo(() => {
    const o = {};
    PARCOURS.forEach(p => { try { elementsParcours(p.id, modules).forEach(e => { o[cleChamp(e.cle)] = e.titre; }); } catch (e) { /* parcours sans éléments */ } });
    modules.forEach(m => { if (m && m.id && !o[cleChamp(m.id)]) o[cleChamp(m.id)] = m.titre; });
    return o;
  }, [modules]);
  const lignes = useMemo(() => (temps || []).map(t => {
    const u = parUid[t.uid] || {};
    return { ...t, nom: u.nom || "(compte supprimé)", mail: u.mail || "", s7: tempsJours(t, 7), s30: tempsJours(t, 30) };
  }).filter(l => !q.trim() || `${l.nom} ${l.mail}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (b.total || 0) - (a.total || 0)), [temps, parUid, q]);
  const somme = k => lignes.reduce((n, l) => n + (l[k] || 0), 0);

  const exporter = () => {
    const tete = ["Nom", "E-mail", "Total (h)", "7 derniers jours (h)", "30 derniers jours (h)", "Dernière activité", ...PARCOURS.map(p => `${p.court} (h)`)];
    const rangs = lignes.map(l => [l.nom, l.mail, heures(l.total), heures(l.s7), heures(l.s30), l.maj ? new Date(tsMs(l.maj)).toLocaleString("fr-FR") : "",
      ...PARCOURS.map(p => heures(tempsParcours(l, p.id)))]);
    const csv = "\uFEFF" + [tete, ...rangs].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `temps-de-formation-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  const carte = { background: K.card, border: `1px solid ${K.b0}`, borderRadius: 12 };
  const kpi = (v, l, c) => <div style={{ ...carte, padding: "10px 13px", flex: 1, minWidth: 130 }}><div style={{ fontWeight: 800, fontSize: 18, color: c }}>{v}</div><div style={{ fontSize: 12, color: K.t3, marginTop: 2 }}>{l}</div></div>;

  return <div style={{ animation: "fadeIn .35s ease" }}>
    <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 21, color: K.t1, display: "flex", alignItems: "center", gap: 7, marginBottom: 4 }}><i className="ti ti-clock-hour-4" style={{ color: K.em }} />Temps de formation</div>
    <div style={{ fontSize: 13, color: K.t3, marginBottom: 12, lineHeight: 1.5 }}>Temps actif devant l'écran (onglet ouvert et activité dans les 2 dernières minutes, ou cours audio en lecture), par apprenant, parcours et module. Comptage depuis la mise en ligne du suivi.</div>
    {err && <div style={{ background: K.erBg, border: `1px solid ${K.erBd}`, color: K.er, borderRadius: 10, padding: "9px 12px", fontSize: 13, marginBottom: 10 }}>{err}</div>}
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
      {kpi(duree(somme("total")), "Temps total", K.t1)}{kpi(duree(somme("s7")), "7 derniers jours", K.em)}{kpi(duree(somme("s30")), "30 derniers jours", K.in_ || K.em)}{kpi(lignes.filter(l => l.s7 > 0).length, "Apprenants actifs (7 j)", K.wa || K.t1)}
    </div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
      <input value={q} onChange={e => sQ(e.target.value)} placeholder="Nom ou e-mail…" style={{ flex: 1, minWidth: 180, padding: "9px 12px", borderRadius: 10, border: `1px solid ${K.b1}`, background: K.card, color: K.t1, fontSize: 14, fontFamily: "'Outfit',sans-serif" }} />
      <button onClick={exporter} disabled={!lignes.length} className="bt" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 13px", borderRadius: 10, border: "none", background: K.em, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}><i className="ti ti-file-spreadsheet" style={{ fontSize: 16 }} />Exporter (Excel)</button>
    </div>
    {temps === null && <div style={{ color: K.t3, fontSize: 14, padding: 18, textAlign: "center" }}>Chargement…</div>}
    {temps && !lignes.length && <div style={{ ...carte, color: K.t3, fontSize: 14, padding: 18, textAlign: "center" }}>Aucun temps enregistré pour le moment. Les chiffres apparaissent dès que les apprenants suivent un cours.</div>}
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {lignes.map(l => {
        const o = ouvert === l.uid;
        const parc = PARCOURS.map(p => ({ p, s: tempsParcours(l, p.id) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
        const autres = Object.entries(l.r || {}).filter(([v, s]) => s > 0 && !VUES_PARCOURS.has(v)).sort((a, b) => b[1] - a[1]);
        const mods = Object.entries(l.m || {}).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
        return <div key={l.uid} style={{ ...carte, padding: "11px 13px" }}>
          <div onClick={() => sOuvert(o ? null : l.uid)} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", cursor: "pointer" }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ fontWeight: 800, fontSize: 14, color: K.t1 }}>{l.nom}</div>
              <div style={{ fontSize: 12.5, color: K.t3, marginTop: 1 }}>{l.mail}{l.maj ? ` · actif le ${new Date(tsMs(l.maj)).toLocaleDateString("fr-FR")}` : ""}{parc[0] ? ` · surtout ${parc[0].p.court}` : ""}</div>
            </div>
            <div style={{ display: "flex", gap: 14, fontSize: 12.5, color: K.t2 }}>
              <div><b style={{ color: K.t1, fontSize: 14 }}>{duree(l.total)}</b><div style={{ color: K.t3 }}>au total</div></div>
              {!mob && <div><b style={{ color: K.t1, fontSize: 14 }}>{duree(l.s7)}</b><div style={{ color: K.t3 }}>7 jours</div></div>}
              {!mob && <div><b style={{ color: K.t1, fontSize: 14 }}>{duree(l.s30)}</b><div style={{ color: K.t3 }}>30 jours</div></div>}
            </div>
            <i className={`ti ti-chevron-${o ? "up" : "down"}`} style={{ color: K.t3, fontSize: 18 }} />
          </div>
          {o && <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${K.b0}`, display: "grid", gridTemplateColumns: mob ? "minmax(0,1fr)" : "repeat(2,minmax(0,1fr))", gap: 14 }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 13, color: K.t1, marginBottom: 6 }}>Par parcours et rubrique</div>
              {[...parc.map(x => [x.p.court, x.s]), ...autres.map(([v, s]) => [libelles[v] || v, s])].map(([n, s]) =>
                <div key={n} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13, color: K.t2, padding: "3px 0" }}><span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n}</span><b style={{ color: K.t1, flexShrink: 0 }}>{duree(s)}</b></div>)}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 13, color: K.t1, marginBottom: 6 }}>Par module</div>
              {!mods.length && <div style={{ fontSize: 13, color: K.t3 }}>Aucun module ouvert pour le moment.</div>}
              {mods.slice(0, 25).map(([c, s]) =>
                <div key={c} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13, color: K.t2, padding: "3px 0" }}><span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{titres[c] || c}</span><b style={{ color: K.t1, flexShrink: 0 }}>{duree(s)}</b></div>)}
            </div>
          </div>}
        </div>;
      })}
    </div>
  </div>;
}
