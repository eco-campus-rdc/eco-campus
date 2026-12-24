import React, { useEffect, useMemo, useRef, useState } from "react";
import Schema, { OptionDessin, estDessin } from "./Schema";
import { decrire } from "./visuels";
import { lirePrecedents, ecrirePrecedents } from "./serie";
import { FORMATS, SECTIONS, tirerSection, resultatConcours, position, cleConcours, dureeTotale, nbQuestions, SEUIL_CLASSEMENT } from "./concours";

// ══════════════════ MODE CONCOURS DE RECRUTEMENT ══════════════════
// Consignes → section 1 → pause → section 2 → pause → section 3 → résultat (score par section, position parmi les
// candidats, bilan par matière, correction). Chaque section a son propre chrono ; on ne revient pas en arrière.
const mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
const minutes = s => `${Math.round(s / 60)} min`;
const couleur = (K, p) => (p >= 70 ? K.em : p >= 40 ? K.wa : K.rd);

export default function Concours({ K, mob, format, banque, bonne, onEnregistrer, onQuitter }) {
  const F = FORMATS[format];
  const series = useMemo(() => {
    const test = cleConcours(format), vus = lirePrecedents(test);
    const s = SECTIONS.map(sec => tirerSection(sec, format, banque, vus));
    ecrirePrecedents(test, s.flat().map(q => q.id));
    return s;
  }, [format, banque]);
  const [etape, sEtape] = useState("consignes"); // consignes | section | pause | fin
  const [s, sS] = useState(0), [idx, sIdx] = useState(0), [tLeft, sTLeft] = useState(0);
  const [rep, sRep] = useState(() => series.map(x => new Array(x.length).fill(null)));
  const [durees, sDurees] = useState([]), [res, sRes] = useState(null), [classement, sClassement] = useState(null), [voir, sVoir] = useState(false);
  const sec = SECTIONS[s], qs = series[s], q = qs && qs[idx];

  const commencer = k => { sS(k); sIdx(0); sTLeft(SECTIONS[k].dur[format]); sEtape("section"); window.scrollTo({ top: 0 }); };
  // Fin de section (bouton ou chrono) : fonction relue à chaque rendu (état courant), appelée par l'effet du chrono
  const finSection = useRef(null);
  finSection.current = () => {
    const d = [...durees]; d[s] = sec.dur[format] - Math.max(0, tLeft); sDurees(d);
    window.scrollTo({ top: 0 });
    if (s < SECTIONS.length - 1) { sEtape("pause"); return; }
    const r = resultatConcours(series, rep, bonne);
    sRes(r); sEtape("fin");
    const doc = { niveau: cleConcours(format), niveauLabel: `Mode concours · ${F.label}`, score: r.score, total: r.total, pct: r.pct, parSection: r.parSection, parMatiere: r.parMatiere, dureeUtilisee: d.reduce((a, b) => a + (b || 0), 0) };
    Promise.resolve(onEnregistrer && onEnregistrer(doc)).catch(() => {}).finally(() => {
      fetch(`/api/psycho?test=${cleConcours(format)}`).then(x => x.json()).then(sClassement).catch(() => sClassement({ ok: false }));
    });
  };
  useEffect(() => {
    if (etape !== "section") return undefined;
    const t = setInterval(() => sTLeft(x => x - 1), 1000);
    return () => clearInterval(t);
  }, [etape, s]);
  useEffect(() => { if (etape === "section" && tLeft <= 0) finSection.current(); }, [etape, tLeft]);
  const choisir = v => sRep(r => { const c = r.map(x => x.slice()); c[s][idx] = v; return c; });

  const carte = { background: K.card, border: `1px solid ${K.b1}`, boxShadow: K.sh, borderRadius: 18, padding: mob ? "20px 16px" : "26px 26px", marginBottom: 14 };
  const bouton = (plein = true) => ({ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "13px 18px", minHeight: 46, borderRadius: 12, border: plein ? "none" : `1px solid ${K.b1}`, background: plein ? "#0F766E" : "transparent", color: plein ? "#fff" : K.t2, fontWeight: 800, fontSize: 14.5, cursor: "pointer", fontFamily: "'Outfit',sans-serif" });
  const enTete = <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 800, letterSpacing: .6, textTransform: "uppercase", background: "#0F766E14", color: "#0F766E", border: "1px solid #0F766E40", borderRadius: 99, padding: "4px 10px" }}><i className="ti ti-briefcase" />Mode concours · {F.label}</div>;
  const listeSections = <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "14px 0" }}>
    {SECTIONS.map((x, k) => <div key={x.id} style={{ display: "flex", alignItems: "center", gap: 12, background: K.c2, borderRadius: 12, padding: "10px 12px", opacity: etape === "pause" && k < s + 1 ? .55 : 1 }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: "#0F766E1A", color: "#0F766E", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><i className={`ti ti-${x.ico}`} style={{ fontSize: 18 }} /></div>
      <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 800, fontSize: 14, color: K.t1 }}>{k + 1}. {x.label}{etape === "pause" && k <= s ? " · terminée" : ""}</div><div style={{ fontSize: 12.5, color: K.t3 }}>{x.d}</div></div>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: K.t2, whiteSpace: "nowrap" }}>{series[k].length} q. · {minutes(x.dur[format])}</div>
    </div>)}
  </div>;

  // ── Consignes ──
  if (etape === "consignes") return <div style={{ maxWidth: 640, margin: "0 auto", padding: mob ? "12px" : "22px 0" }}>
    <div style={carte}>
      {enTete}
      <div style={{ fontSize: mob ? 21 : 25, fontWeight: 900, color: K.t1, margin: "10px 0 4px" }}>Test de recrutement : mise en situation</div>
      <div style={{ fontSize: 14, color: K.t2, lineHeight: 1.6 }}>{F.d} {nbQuestions} questions en {SECTIONS.length} sections, {minutes(dureeTotale(format))} au total.</div>
      {listeSections}
      <div style={{ fontSize: 13.5, color: K.t2, lineHeight: 1.65 }}>
        <div><i className="ti ti-clock" style={{ color: "#0F766E", marginRight: 6 }} />Chaque section a son propre chronomètre : à zéro, la section se termine.</div>
        <div><i className="ti ti-arrow-back-up" style={{ color: "#0F766E", marginRight: 6 }} />Vous pouvez revenir sur une question de la section en cours, mais pas sur une section terminée.</div>
        <div><i className="ti ti-calculator" style={{ color: "#0F766E", marginRight: 6 }} />Brouillon et calculatrice autorisés, comme dans la plupart des tests en ligne.</div>
        <div><i className="ti ti-eye-off" style={{ color: "#0F766E", marginRight: 6 }} />Le score n'est affiché qu'à la fin, avec votre position parmi les candidats.</div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
        <button onClick={onQuitter} className="bt" style={{ ...bouton(false), flex: "1 1 120px" }}>← Retour</button>
        <button onClick={() => commencer(0)} className="bt" style={{ ...bouton(), flex: "2 1 200px" }}>Commencer la section 1 <i className="ti ti-arrow-right" /></button>
      </div>
    </div>
  </div>;

  // ── Pause entre deux sections ──
  if (etape === "pause") return <div style={{ maxWidth: 640, margin: "0 auto", padding: mob ? "12px" : "22px 0" }}>
    <div style={carte}>
      {enTete}
      <div style={{ fontSize: 21, fontWeight: 900, color: K.t1, margin: "10px 0 4px" }}>Section {s + 1} terminée</div>
      <div style={{ fontSize: 14, color: K.t2 }}>Prenez une courte pause si besoin. Le chronomètre de la section suivante démarre quand vous cliquez.</div>
      {listeSections}
      <button onClick={() => commencer(s + 1)} className="bt" style={{ ...bouton(), width: "100%" }}>Commencer la section {s + 2} : {SECTIONS[s + 1].label} <i className="ti ti-arrow-right" /></button>
    </div>
  </div>;

  // ── Section en cours ──
  if (etape === "section") {
    const bas = tLeft <= 60, r = rep[s][idx];
    return <div style={{ maxWidth: 660, margin: "0 auto", padding: mob ? "12px" : "22px 0" }}>
      <div style={{ position: "sticky", top: 0, zIndex: 5, background: K.bg, padding: "6px 0 10px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12, fontWeight: 700, color: K.t3, marginBottom: 5 }}>
            <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s + 1}/{SECTIONS.length} · {sec.label}</span><span style={{ whiteSpace: "nowrap" }}>Q. {idx + 1}/{qs.length}</span>
          </div>
          <div style={{ display: "flex", gap: 3 }}>{qs.map((_, i) => <button key={i} onClick={() => sIdx(i)} aria-label={`Question ${i + 1}`} style={{ flex: 1, height: 7, border: "none", padding: 0, borderRadius: 99, cursor: "pointer", background: i === idx ? "#0F766E" : rep[s][i] != null && rep[s][i] !== "" ? "#0F766E66" : K.b1 }} />)}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: bas ? K.rdBg : K.c2, border: `1px solid ${bas ? K.rdBd : K.b0}`, borderRadius: 10, padding: "7px 11px", flexShrink: 0 }}>
          <i className="ti ti-clock" style={{ fontSize: 14, color: bas ? K.rd : K.t2 }} />
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, fontWeight: 700, color: bas ? K.rd : K.t1 }}>{mmss(tLeft)}</span>
        </div>
      </div>
      <div style={carte}>
        <div style={{ fontSize: mob ? 16 : 17.5, fontWeight: 700, color: K.t1, lineHeight: 1.5, marginBottom: 14 }}>{q.q}</div>
        {q.schema && <Schema K={K} s={q.schema} />}
        {q.libre ? <input value={typeof r === "string" ? r : ""} onChange={e => choisir(e.target.value)} placeholder="Tapez votre réponse…" style={{ width: "100%", boxSizing: "border-box", background: K.c2, border: `1.5px solid ${K.b1}`, borderRadius: 11, padding: "13px 15px", color: K.t1, fontSize: 15, fontFamily: "'Outfit',sans-serif" }} />
          : <div style={q.opts.some(estDessin) ? { display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 } : { display: "flex", flexDirection: "column", gap: 9 }}>
            {q.opts.map((o, i) => { const sel = r === i; return <button key={i} onClick={() => choisir(i)} className="bt" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 11, border: `1.5px solid ${sel ? "#0F766E" : K.b0}`, background: sel ? "#0F766E18" : K.c2, cursor: "pointer", textAlign: "left", fontFamily: "'Outfit',sans-serif" }}>
              <span style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0, border: `1.5px solid ${sel ? "#0F766E" : K.b1}`, background: sel ? "#0F766E" : "transparent", color: sel ? "#fff" : K.t3, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800 }}>{String.fromCharCode(65 + i)}</span>
              {estDessin(o) ? <span aria-label={decrire(o)} style={{ display: "flex", flex: 1, justifyContent: "center" }}><OptionDessin K={K} o={o} /></span> : <span style={{ fontSize: 14.5, fontWeight: 600, color: K.t1 }}>{o}</span>}
            </button>; })}
          </div>}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => sIdx(i => Math.max(0, i - 1))} disabled={idx === 0} className="bt" aria-label="Question précédente" style={{ ...bouton(false), flex: 1, opacity: idx === 0 ? .5 : 1, whiteSpace: "nowrap" }}>{mob ? "←" : "← Précédente"}</button>
        {idx < qs.length - 1 ? <button onClick={() => sIdx(i => i + 1)} className="bt" style={{ ...bouton(), flex: 2 }}>Suivante →</button>
          : <button onClick={() => finSection.current()} className="bt" style={{ ...bouton(), flex: 2 }}>Terminer la section ✓</button>}
      </div>
      {idx === qs.length - 1 && rep[s].some(x => x == null || x === "") && <div style={{ fontSize: 12.5, color: K.wa, textAlign: "center", marginTop: 8 }}>{rep[s].filter(x => x == null || x === "").length} question(s) sans réponse dans cette section.</div>}
    </div>;
  }

  // ── Résultat ──
  const pos = classement && classement.ok ? position(classement.repartition, res.pct) : null;
  const faibles = res.bilan.filter(b => b.bonnes / b.total < .6).sort((a, b) => a.bonnes / a.total - b.bonnes / b.total).slice(0, 2);
  return <div style={{ maxWidth: 660, margin: "0 auto", padding: mob ? "12px" : "22px 0" }}>
    <div style={{ ...carte, textAlign: "center" }}>
      {enTete}
      <div style={{ fontSize: 40, fontWeight: 900, color: couleur(K, res.pct), margin: "12px 0 2px" }}>{res.pct} %</div>
      <div style={{ fontSize: 16, fontWeight: 800, color: K.t1 }}>{res.score} / {res.total} bonnes réponses</div>
      <div style={{ fontSize: 13, color: K.t3, marginTop: 2 }}>Temps utilisé : {mmss(durees.reduce((a, b) => a + (b || 0), 0))} sur {mmss(dureeTotale(format))}</div>
      <div style={{ background: "#0F766E10", border: "1px solid #0F766E33", borderRadius: 12, padding: "12px 14px", marginTop: 14, fontSize: 14, color: K.t1, lineHeight: 1.5 }}>
        {!classement ? "Calcul de votre position parmi les candidats…"
          : !pos ? "Position parmi les candidats indisponible pour le moment."
            : pos.n < SEUIL_CLASSEMENT ? <>Votre position s'affichera à partir de {SEUIL_CLASSEMENT} candidats (actuellement {pos.n}). Revenez bientôt !</>
              : <><i className="ti ti-trophy" style={{ color: "#0F766E", marginRight: 6 }} />Vous faites mieux que <b>{pos.mieuxQue} %</b> des candidats ({pos.n} candidats, meilleur score de chacun).{pos.mieuxQue < 30 && <> Entraînez-vous puis retentez : seul votre meilleur score compte.</>}</>}
      </div>
    </div>
    <div style={carte}>
      <div style={{ fontSize: 16, fontWeight: 900, color: K.t1, marginBottom: 10 }}>Score par section</div>
      {SECTIONS.map((x, k) => { const [b, t] = res.parSection[x.id], p = t ? Math.round(b / t * 100) : 0; return <div key={x.id} style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, fontSize: 14, marginBottom: 4 }}><i className={`ti ti-${x.ico}`} style={{ color: "#0F766E" }} /><span style={{ flex: 1, color: K.t1, fontWeight: 600 }}>{x.label}</span><span style={{ fontSize: 12, color: K.t3 }}>{mmss(durees[k] || 0)}</span><b style={{ color: couleur(K, p), minWidth: 44, textAlign: "right" }}>{b}/{t}</b></div>
        <div style={{ height: 8, background: K.c2, borderRadius: 99, overflow: "hidden" }}><div style={{ width: `${Math.max(p, 3)}%`, height: "100%", background: couleur(K, p), borderRadius: 99 }} /></div>
      </div>; })}
      {faibles.length > 0 && <div style={{ fontSize: 13, color: K.t2, lineHeight: 1.55, marginTop: 6 }}>À travailler en priorité : {faibles.map(b => <b key={b.id} style={{ color: K.rd }}>{b.label} ({b.bonnes}/{b.total})</b>).reduce((a, x) => [a, " et ", x])}. Les tests par niveau vous permettent de vous entraîner matière par matière.</div>}
      <div style={{ display: "grid", gridTemplateColumns: mob ? "1fr" : "1fr 1fr", gap: 10, marginTop: 14 }}>
        <button onClick={() => sVoir(v => !v)} className="bt" style={bouton(false)}><i className={`ti ti-${voir ? "eye-off" : "eye"}`} />{voir ? "Masquer la correction" : "Voir la correction"}</button>
        <button onClick={onQuitter} className="bt" style={bouton()}>Terminer</button>
      </div>
    </div>
    {voir && SECTIONS.map((x, k) => <div key={x.id} style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: K.t3, letterSpacing: .5, textTransform: "uppercase", margin: "4px 2px 8px" }}>{x.label}</div>
      {series[k].map((qq, i) => { const r = rep[k][i], ok = bonne(qq, r); return <div key={qq.id} style={{ background: K.card, border: `1px solid ${ok ? K.emBd : K.rdBd}`, borderRadius: 12, padding: "12px 14px", marginBottom: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: K.t1, lineHeight: 1.4, marginBottom: 6 }}><i className={`ti ti-${ok ? "check" : "x"}`} style={{ color: ok ? K.em : K.rd, marginRight: 6 }} />{i + 1}. {qq.q}</div>
        {qq.schema && <Schema K={K} s={qq.schema} />}
        <div style={{ fontSize: 13, color: K.t2, lineHeight: 1.6 }}>
          {r == null || r === "" ? <div style={{ color: K.wa }}>Sans réponse</div> : !ok && <div>Votre réponse : <b style={{ color: K.rd }}>{qq.libre ? r : decrire(qq.opts[r])}</b></div>}
          <div>Bonne réponse : <b style={{ color: K.em }}>{qq.libre ? qq.a : decrire(qq.opts[qq.a])}</b></div>
          <div style={{ color: K.t3, fontStyle: "italic", marginTop: 3 }}>{qq.exp}</div>
        </div>
      </div>; })}
    </div>)}
  </div>;
}
