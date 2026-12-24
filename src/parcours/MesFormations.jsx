import React,{useEffect,useMemo,useState}from"react";
import{doc,onSnapshot}from"firebase/firestore";
import{GrilleTuiles,AVEC_DIAPORAMA}from"./Tuiles";
import{PARCOURS,EXAMENS,SEUIL_ELEMENT,SEUIL_MOYENNE,etatParcours,evaluer}from"../attest/regles";
import{LIB_ACCES}from"../acces/plateforme";
import Objectifs from"./Objectifs";
import{demanderOuverture,parcoursCommence}from"./reprise";
import{PastillesPlateforme,LigneParcours}from"../communaute/Compteurs";
import{duree,tempsJours,tempsParcours}from"../temps/suivi";

// ══════════════════ MES FORMATIONS : LES PARCOURS CERTIFIANTS ══════════════════
// Une carte par parcours (même présentation pour tous) : niveau, durée, progression et bouton « prochaine étape »
// (continuer le module en cours, passer l'examen final, améliorer ses notes, obtenir le certificat).
// En dessous, les outils pratiques (ateliers et référentiels) qui ne délivrent pas de certificat.

// Ordre conseillé et présentation (les titres et noms courts viennent de PARCOURS, comme sur les certificats)
export const FORMATIONS = [
  { id: "SYS-N1", ico: "book-2", col: "#0A2A5C", niveau: "Débutant", libre: "S1",
    resume: "12 modules dans l'ordre : cadre OHADA, partie double, bilan, résultat, achats et ventes, TVA, effets, stocks, paie, immobilisations, provisions et clôture, avec écritures au journal." },
  { id: "COMM", ico: "file-invoice", col: "#C2410C", niveau: "Débutant", libre: "DC1",
    resume: "Du devis au reçu : facture pro forma, bon de commande, livraison et réserves, facture normalisée, remise, escompte et TVA à 16 %, avoirs, règlements, écritures SYSCOHADA et contrôle avant paiement, avec caricatures animées." },
  { id: "SYS-N2", ico: "notebook", col: "#1D4ED8", niveau: "Intermédiaire", libre: false,
    resume: "Tenir la comptabilité d'une société sur un exercice complet (ZAO IMMO SARL) et maîtriser l'imputation classe par classe." },
  { id: "FISC", ico: "receipt-tax", col: "#A3122A", niveau: "Intermédiaire", libre: "F1",
    resume: "IS et IRPP de la réforme 2026, TVA, paie, facture normalisée, contrôle fiscal, contentieux et import-export." },
  { id: "FIN", ico: "chart-pie", col: "#B7791F", niveau: "Avancé", libre: "FE1",
    resume: "Coût du capital, investissement, financement, évaluation, change USD/CDF et affectation du résultat OHADA." },
  { id: "BANQUE", ico: "building-bank", col: "#0F766E", niveau: "Spécialisation", libre: "B1",
    resume: "Le Guide comptable de la BCC : dépôts, crédits, compensation, devises, créances en souffrance, états financiers et analyse d'une banque." },
  { id: "RECOUV", ico: "gavel", col: "#0F766E", niveau: "Spécialisation", libre: "RC1",
    resume: "Quatre niveaux, après la Banque : relances et mise en demeure, titre exécutoire et injonction de payer selon l'Acte uniforme révisé en 2023, saisies sur comptes et mobile money, sûretés, puis un dossier complet avec ses écritures SYSCOHADA, avec caricatures et cas pratiques." },
  { id: "SYCEBNL", ico: "building-community", col: "#0F766E", niveau: "Spécialisation", libre: "SB1",
    resume: "Associations, ONG, fondations, églises : dotations, fonds affectés, bailleurs, bénévolat et analyse financière." },
  { id: "IFRS", ico: "world", col: "#0F766E", niveau: "Spécialisation", libre: "IF1",
    resume: "Les normes IFRS vues d'une banque : IFRS 9 (classement, TIE, pertes attendues), IFRS 15 et 16, impôts différés, devises USD/CDF, dépréciations, provisions et groupes, avec simulateurs, arbres de décision et flashcards." },
  { id: "DTRAV", ico: "scale", col: "#7C3AED", niveau: "Intermédiaire", libre: "DT1",
    resume: "Le Code du travail et la réforme de 2016 : contrats, essai, discipline, maternité, temps de travail, congés, préavis, licenciement et recours." },
  { id: "PAIE", ico: "receipt", col: "#16A34A", niveau: "Intermédiaire", libre: "PA1",
    resume: "Quatre niveaux, après le Droit du travail : lire un bulletin, construire le brut et l'assiette, calculer l'impôt sur salaires 2026, déclarer à la CNSS, à la DGI, à l'INPP et à l'ONEM, passer les écritures SYSCOHADA et contrôler la paie, avec simulateurs, caricatures et cas pratiques." },
  { id: "ETHIQ", ico: "compass", col: "#B91C1C", niveau: "Tous publics", libre: "ET1",
    resume: "Quatre niveaux, de la vie quotidienne au bien commun : méthode, grandes théories, corruption et conflits d'intérêts, éthique du comptable, lancement d'alerte, redevabilité, numérique et environnement, avec caricatures et cas pratiques." },
  { id: "FRAUDE", ico: "shield-x", col: "#9A3412", niveau: "Tous publics", libre: "FC1",
    resume: "Quatre niveaux, après l'Éthique : fraude, corruption, concussion et trafic d'influence selon le Code pénal, la mendicité corruptive au guichet comme au supermarché, postes exposés, fraude en entreprise, blanchiment et signalement, avec caricatures et cas pratiques." },
  { id: "MINES", ico: "pick", col: "#92400E", niveau: "Tous publics", libre: "MI1",
    resume: "Le Code minier révisé en 2018 : propriété du sous-sol, permis et parts de l'État, artisanal et traçabilité, redevance et superprofits, communautés, environnement et transparence, avec caricatures animées." },
  { id: "GEST", ico: "building-store", col: "#0E7490", niveau: "Tous publics", libre: "AE1",
    resume: "Administrer une PME avec méthode : forme juridique OHADA, organisation et processus, leadership, ressources humaines, marketing et fidélisation, qualité, budget et tableau de bord, sur le cas d'une boulangerie de Kinshasa, avec caricatures animées." },
  { id: "EDUF", ico: "pig-money", col: "#15803D", niveau: "Tous publics", libre: "EF1", nLibres: 3,
    resume: "Pour tous : budget, épargne, Mobile Money, crédit, dollar et inflation, assurances, arnaques et projets d'avenir, avec simulateurs." },
  { id: "ANG", ico: "language", col: "#EA580C", niveau: "Tous publics", libre: "PV1",
    resume: "30 phrasal verbs du quotidien et du bureau (transports, vêtements, regarder et chercher, e-mails, téléphone, argent), chacun illustré, traduit et prononcé en anglais, avec le jeu des paires et des évaluations en jeux." },
  { id: "APF", ico: "file-dollar", col: "#0F766E", niveau: "Comptables et financiers", libre: "APF1",
    resume: "L'anglais du métier : vocabulaire comptable et correspondance SYSCOHADA, lecture d'un balance sheet, d'un income statement et d'un cash flow statement, le cas ZAO IMMO SARL présenté en anglais à un investisseur, puis l'anglais bancaire : KYC, lutte contre le blanchiment et crédit documentaire, les écrits professionnels : e-mails, rapport mensuel et réponses à l'auditeur, l'audit : constats, lettre de recommandations et plan d'action, et la carrière : CV et entretien d'embauche en anglais." },
];
export const OUTILS = [
  { vue: "ef", ico: "report-money", titre: "Atelier États financiers", d: "Bilan, compte de résultat, TFT et notes annexes à partir d'une balance." },
  { vue: "cpt", ico: "books", titre: "Guide des comptes", d: "Contenu et fonctionnement des comptes SYSCOHADA révisé, exercice « Quel compte ? »." },
  { vue: "modeles", ico: "file-spreadsheet", titre: "Modèles Excel", d: "Paie, TVA, IS, amortissements, trésorerie, factures… prêts à l'emploi, avec mode d'emploi." },
  { vue: "audio", ico: "headphones", titre: "Écouter les cours", d: "Toutes les leçons en audio, à écouter partout." },
];

// Page qui héberge un élément du parcours
const vueElement = (id, cle) => (id === "SYS-N2" ? (cle === "JRN-ZAO" ? "jrn" : "cpt") : EXAMENS[id].vue);
const sansNumero = t => String(t || "").replace(/^[A-Z]+\d+\s·\s/, "");

// Prochaine étape d'un parcours : { lib, court, sous, ico, go: vue | "exam" | "res", v }
// lib : libellé complet ; court + sous : bouton sur deux lignes (action courte, puis le module concerné en petit)
export function prochaineEtape(id, et, ev) {
  const x = EXAMENS[id];
  if (ev.reussite) return { lib: "Obtenir mon certificat", court: "Obtenir mon certificat", ico: "certificate", go: "res" };
  if (et.final != null && et.final >= SEUIL_ELEMENT) { const a = ev.elements.find(e => e.evalue && e.pct != null && !e.final && e.pct < 95) || {}; return { lib: `Améliorer mes notes (moyenne ${ev.moyenne} % pour ${SEUIL_MOYENNE} %)`, court: "Améliorer mes notes", sous: `Moyenne ${ev.moyenne} % pour ${SEUIL_MOYENNE} % exigés`, ico: "trending-up", go: vueElement(id, a.cle), cle: a.cle }; }
  if (et.finalOuvert) { const l = et.final != null ? "Repasser l'examen final" : "Passer l'examen final"; return { lib: l, court: l, ico: "certificate", go: "exam", v: x.vue }; }
  const e = et.elements.find(e => !e.reussi && e.ouvert);
  if (e) {
    const verbe = e.pct != null || e.fait ? "Reprendre" : et.nReussis ? "Continuer" : "Commencer";
    return { lib: `${verbe} : ${sansNumero(e.titre)}`, court: { Reprendre: "Reprendre le module", Continuer: "Continuer le parcours", Commencer: "Commencer le parcours" }[verbe], sous: sansNumero(e.titre),
      ico: e.pct != null ? "refresh" : "player-play", go: vueElement(id, e.cle), cle: e.cle };
  }
  if (et.tousReussis) return { lib: `Moyenne ${et.moyenne} % : portez-la à ${SEUIL_MOYENNE} % pour l'examen`, court: "Améliorer ma moyenne", sous: `${et.moyenne} % : portez-la à ${SEUIL_MOYENNE} % pour l'examen`, ico: "trending-up", go: vueElement(id, et.elements[0] && et.elements[0].cle) };
  return { lib: "Voir le parcours", court: "Voir le parcours", ico: "arrow-right", go: x.vue };
}

// Avancement d'un parcours : étapes réussies sur le total (modules ou exercices, plus l'examen final)
export function avancement(et) {
  const n = et.elements.length, fait = et.nReussis + (et.final != null && et.final >= SEUIL_ELEMENT ? 1 : 0);
  return { n, fait, pct: Math.round(fait / (n + 1) * 100) };
}

// Parcours à mettre en avant sur l'accueil : celui où l'apprenant a été actif le plus récemment (et pas encore réussi),
// sinon le premier commencé, sinon le premier de l'ordre conseillé (SYSCOHADA N1).
const dateDe = x => { const t = x && Date.parse(x.date); return isNaN(t) ? 0 : t; };
export function parcoursEnCours(mods, user) {
  const s = (user && user.scores) || {};
  const L = FORMATIONS.map(f => {
    const et = etatParcours(f.id, mods, user), ev = evaluer(f.id, mods, user);
    const recent = Math.max(0, ...et.elements.map(e => Math.max(dateDe(s[e.cle]), dateDe(s[e.cle] && s[e.cle].derniere))));
    return { f, p: PARCOURS.find(x => x.id === f.id), et, ev, etape: prochaineEtape(f.id, et, ev), ...avancement(et), commence: parcoursCommence(f.id, user), recent };
  });
  const actifs = L.filter(l => l.commence && !l.ev.reussite);
  if (actifs.length) return actifs.reduce((a, b) => (b.recent > a.recent ? b : a));
  return L.find(l => !l.ev.reussite) || L[0];
}

export default function MesFormations({ K, mob, db, uid, user, mods, ok, onGo, onExam, onSub, onRaz }) {
  // Temps actif passé sur chaque parcours (temps/{uid}, src/temps/suivi.js)
  const [temps, sTemps] = useState(null);
  useEffect(() => { if (!db || !uid) return; return onSnapshot(doc(db, "temps", uid), s => sTemps(s.exists() ? s.data() : {}), () => sTemps(null)); }, [db, uid]);
  // Recommencer un parcours à zéro : confirmation dans la carte, puis effacement (src/parcours/reprise.js)
  const [raz, sRaz] = useState(null), [razEnCours, sRazEnCours] = useState(false), [razMsg, sRazMsg] = useState(null);
  const confirmerRaz = async id => {
    if (!onRaz) return;
    sRazEnCours(true);
    try { await onRaz(id); sRazMsg({ id, ok: true }); } catch (e) { sRazMsg({ id, ok: false }); }
    sRazEnCours(false); sRaz(null);
  };
  const lignes = useMemo(() => FORMATIONS.map(f => {
    const p = PARCOURS.find(x => x.id === f.id), et = etatParcours(f.id, mods, user), ev = evaluer(f.id, mods, user);
    return { f, p, et, ev, etape: prochaineEtape(f.id, et, ev) };
  }), [mods, user]);
  const agir = (id, s) => {
    if (s.go === "exam") { if (onExam && (id === "SYS-N1" || id === "SYS-N2")) onExam(id); else onGo(s.v); return; }
    demanderOuverture(s.cle); // la page du parcours ouvre directement ce module
    onGo(s.go);
  };
  const carte = { background: K.card, border: `1px solid ${K.b0}`, boxShadow: K.sh, borderRadius: 16 };
  // Affichage : tuiles (par défaut sur téléphone) ou cartes détaillées ; choix mémorisé sur l'appareil
  const [enTuiles, sEnTuiles] = useState(() => { try { const v = localStorage.getItem("ec_formations_vue"); return v ? v === "tuiles" : !!mob; } catch (e) { return !!mob; } });
  const choisir = t => { sEnTuiles(t); try { localStorage.setItem("ec_formations_vue", t ? "tuiles" : "details"); } catch (e) { /* stockage indisponible */ } };
  const tuiles = lignes.map(({ f, p, et, ev }) => {
    const n = et.elements.length, fait = et.nReussis + (et.final != null && et.final >= SEUIL_ELEMENT ? 1 : 0);
    const s = tempsParcours(temps, f.id);
    return { k: f.id, ico: f.ico, col: f.col, titre: p.court, sous: `${n} ${f.id === "SYS-N2" ? "exercices" : "modules"} · ${ev.heures} h${s >= 60 ? ` · ${duree(s)} passées` : ""}`, pct: Math.round(fait / (n + 1) * 100),
      etat: ev.reussite ? "reussi" : !ok && !f.libre ? "verrou" : !ok && f.libre ? "libre" : null, libre: f.nLibres > 1 ? `${f.nLibres} modules gratuits` : "1er module gratuit", diaporama: AVEC_DIAPORAMA.includes(f.id) };
  });
  const ouvrirTuile = t => { if (t.etat === "verrou") { onSub && onSub(); return; } const l = lignes.find(x => x.f.id === t.k); if (l && l.etape.go === EXAMENS[t.k].vue) demanderOuverture(l.etape.cle); onGo(EXAMENS[t.k].vue); };
  const bascule = <div role="group" aria-label="Affichage des formations" style={{ display: "flex", justifyContent: "flex-end", gap: 6, marginBottom: 10 }}>
    {[[true, "layout-grid", "Tuiles"], [false, "list-details", "Détails"]].map(([v, ic, l]) => <button key={l} onClick={() => choisir(v)} aria-pressed={enTuiles === v} className="bt"
      style={{ display: "inline-flex", alignItems: "center", gap: 5, borderRadius: 99, padding: "6px 12px", fontSize: 12.5, fontWeight: 800, cursor: "pointer", fontFamily: "'Outfit',sans-serif",
        background: enTuiles === v ? K.t1 : K.card, color: enTuiles === v ? K.card : K.t2, border: `1px solid ${enTuiles === v ? K.t1 : K.b1}` }}><i className={`ti ti-${ic}`} style={{ fontSize: 15 }} />{l}</button>)}
  </div>;
  return <div style={{ maxWidth: 900, margin: "0 auto", animation: "fadeIn .3s ease" }}>
    <div style={{ background: `linear-gradient(135deg,#001433,#0A2A5C 55%,#B7791F)`, borderRadius: 20, padding: mob ? "20px 18px" : "26px 28px", color: "#fff", marginBottom: 16, position: "relative", overflow: "hidden" }}>
      <i className="ti ti-certificate" style={{ position: "absolute", right: -10, bottom: -22, fontSize: 150, opacity: .1 }} />
      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.2, textTransform: "uppercase", opacity: .85 }}>Parcours métier</div>
      <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 800, fontSize: mob ? 24 : 31, lineHeight: 1.15, margin: "6px 0 8px" }}>Mes formations certifiantes</div>
      <div style={{ fontSize: 14.5, opacity: .92, lineHeight: 1.55, maxWidth: 620 }}>{lignes.length} parcours, une même règle : chaque module s'ouvre quand le précédent est réussi à {SEUIL_ELEMENT} %, puis l'examen final (ouvert à {SEUIL_MOYENNE} % de moyenne) mène au <b>certificat</b> et à son <b>relevé de notes</b>.</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12, fontSize: 12.5, fontWeight: 700, alignItems: "center" }}>
        <span style={{ opacity: .8 }}>Ordre conseillé :</span>
        {lignes.map(({ p }, i) => <React.Fragment key={p.id}><span style={{ background: "rgba(255,255,255,.16)", borderRadius: 99, padding: "4px 10px" }}>{p.court}</span>{i < lignes.length - 1 && <i className="ti ti-chevron-right" style={{ opacity: .6 }} />}</React.Fragment>)}
      </div>
      <PastillesPlateforme db={db} />
    </div>

    {!ok && <div style={{ display: "flex", alignItems: "center", gap: 10, background: K.waBg, border: `1px solid ${K.waBd}`, borderRadius: 14, padding: "11px 14px", marginBottom: 14, flexWrap: "wrap" }}>
      <i className="ti ti-lock-open" style={{ fontSize: 18, color: K.wa }} />
      <div style={{ flex: 1, minWidth: 200, fontSize: 13.5, color: K.t1, lineHeight: 1.5 }}>Le premier module de la Fiscalité, de la Finance d'entreprise, de la Comptabilité bancaire, du SYCEBNL, du Droit du travail et de l'Éthique est gratuit, ainsi que les trois premiers de l'Éducation financière. Les parcours complets, les examens et les certificats sont réservés aux abonnés.</div>
      {onSub && <button onClick={onSub} className="bt" style={{ background: `linear-gradient(135deg,${K.emD},${K.em})`, color: "#fff", border: "none", borderRadius: 11, padding: "9px 14px", fontWeight: 800, fontSize: 13, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>{LIB_ACCES}</button>}
    </div>}

    {temps && <div style={{ display: "flex", alignItems: "center", gap: 10, background: K.card, border: `1px solid ${K.b0}`, borderRadius: 14, padding: "11px 14px", marginBottom: 12, flexWrap: "wrap" }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: K.emBg, border: `1px solid ${K.emBd}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><i className="ti ti-clock-hour-4" style={{ fontSize: 19, color: K.em }} /></div>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontWeight: 800, fontSize: 14.5, color: K.t1 }}>{temps.total ? <>Mon temps de formation : {duree(temps.total)}</> : "Mon temps de formation"}</div>
        <div style={{ fontSize: 12.5, color: K.t3, marginTop: 1, lineHeight: 1.45 }}>{temps.total ? `${duree(tempsJours(temps, 7))} ces 7 derniers jours · temps actif sur les cours, compté automatiquement` : "Le temps passé sur vos cours est compté automatiquement et s'affichera ici."}</div>
      </div>
    </div>}
    {bascule}
    {enTuiles && <GrilleTuiles K={K} mob={mob} tuiles={tuiles} onClic={ouvrirTuile} />}
    {/* minmax(0,1fr) : une colonne ne s'élargit jamais au-delà de l'écran (texte long sur une ligne dans le bouton) */}
    {!enTuiles && <div style={{ display: "grid", gridTemplateColumns: mob ? "minmax(0,1fr)" : "repeat(2,minmax(0,1fr))", gap: 12 }}>
      {lignes.map(({ f, p, et, ev, etape }, i) => {
        const { n, fait, pct } = avancement(et);
        const verrou = !ok && !f.libre, nouveau = fait === 0 && ev.moyenne == null && !parcoursCommence(f.id, user);
        return <div key={f.id} style={{ ...carte, minWidth: 0, padding: "15px 16px", display: "flex", flexDirection: "column", gap: 8, borderTop: `4px solid ${f.col}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: `${f.col}16`, border: `1px solid ${f.col}35`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><i className={`ti ti-${f.ico}`} style={{ fontSize: 21, color: f.col }} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: f.col, letterSpacing: .6, textTransform: "uppercase" }}>{i + 1}. {p.court}</div>
              <div style={{ fontSize: 12, color: K.t3 }}>{f.niveau} · {ev.heures} h · {n} {f.id === "SYS-N2" ? "exercices" : "modules"} + examen</div>
            </div>
            {ev.reussite ? <span style={{ fontSize: 11.5, fontWeight: 800, color: K.em, background: K.emBg, border: `1px solid ${K.emBd}`, borderRadius: 99, padding: "3px 9px" }}>Réussi{ev.mention ? ` · ${ev.mention}` : ""}</span>
              : !ok && f.libre ? <span style={{ fontSize: 11.5, fontWeight: 800, color: K.in_, background: K.inBg, border: `1px solid ${K.inBd}`, borderRadius: 99, padding: "3px 9px" }}>{f.nLibres > 1 ? `${f.nLibres} modules gratuits` : `${f.libre} gratuit`}</span> : null}
          </div>
          <div style={{ fontWeight: 800, fontSize: 15.5, color: K.t1, lineHeight: 1.3 }}>{p.titre}</div>
          <div style={{ fontSize: 13, color: K.t3, lineHeight: 1.5, flex: 1 }}>{f.resume}</div>
          <Objectifs K={K} id={f.id} col={f.col} compact />
          <LigneParcours K={K} db={db} id={f.id} col={f.col} />
          {nouveau
            ? <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 12.5, color: K.t2, fontWeight: 700 }}>
              <span style={{ background: `${f.col}16`, color: f.col, border: `1px solid ${f.col}35`, borderRadius: 99, padding: "3px 10px", fontWeight: 800, fontSize: 11.5, textTransform: "uppercase", letterSpacing: .5 }}>Nouveau</span>
              <span><i className="ti ti-clock" style={{ marginRight: 3 }} />{ev.heures} h</span>
              <span><i className="ti ti-certificate" style={{ marginRight: 3, color: f.col }} />Certificat à la clé</span>
            </div>
            : <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: K.t2, marginBottom: 4 }}>
                <span>{fait} / {n + 1} étapes réussies</span><span>{ev.moyenne != null ? `moyenne ${ev.moyenne} %` : "pas encore de note"}</span>
              </div>
              <div style={{ height: 7, background: K.c2, borderRadius: 99, overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", background: ev.reussite ? K.em : f.col, borderRadius: 99 }} /></div>
            </div>}
          {tempsParcours(temps, f.id) >= 60 && <div style={{ fontSize: 12.5, color: K.t2, display: "flex", alignItems: "center", gap: 5 }}><i className="ti ti-clock-hour-4" style={{ fontSize: 15, color: f.col }} />Temps passé : <b style={{ color: K.t1 }}>{duree(tempsParcours(temps, f.id))}</b></div>}
          <button onClick={() => verrou ? onSub && onSub() : agir(f.id, etape)} className="bt" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, minHeight: 42, borderRadius: 11, fontWeight: 800, fontSize: 13.5, cursor: "pointer", fontFamily: "'Outfit',sans-serif", textAlign: "center", lineHeight: 1.3, padding: "8px 12px",
            ...(verrou ? { background: K.c2, color: K.t1, border: `1px solid ${K.b1}` } : { background: `linear-gradient(135deg,${f.col},${f.col}CC)`, color: "#fff", border: "none" }) }}>
            <i className={`ti ti-${verrou ? "lock" : etape.ico}`} style={{ fontSize: 16, flexShrink: 0 }} />
            <span style={{ minWidth: 0, maxWidth: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span>{verrou ? LIB_ACCES : etape.court || etape.lib}</span>
              {!verrou && etape.sous && <span title={etape.sous} style={{ fontSize: 11.5, fontWeight: 600, opacity: .85, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{etape.sous}</span>}
            </span></button>
          {razMsg && razMsg.id === f.id && <div role="status" style={{ fontSize: 12.5, fontWeight: 700, color: razMsg.ok ? K.em : K.er }}>{razMsg.ok ? "Parcours remis à zéro : vous repartez du premier module." : "La remise à zéro n'a pas abouti. Vérifiez votre connexion et réessayez."}</div>}
          {onRaz && !verrou && parcoursCommence(f.id, user) && (raz !== f.id
            ? <button onClick={() => { sRaz(f.id); sRazMsg(null); }} className="bt" style={{ alignSelf: "center", background: "none", border: "none", color: K.t3, fontSize: 12.5, fontWeight: 700, cursor: "pointer", fontFamily: "'Outfit',sans-serif", display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 6px" }}><i className="ti ti-rotate" style={{ fontSize: 14 }} />Recommencer ce parcours à zéro</button>
            : <div style={{ background: K.waBg, border: `1px solid ${K.waBd}`, borderRadius: 11, padding: "10px 12px", fontSize: 13, color: K.t1, lineHeight: 1.5 }}>
              <b>Recommencer « {p.court} » à zéro ?</b> Vos notes et votre progression dans ce parcours seront effacées, et les modules se rouvriront un par un depuis le premier. {ev.reussite ? "Votre certificat déjà délivré reste valable. " : ""}L'historique de vos tentatives et les délais de l'examen final sont conservés.
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 9 }}>
                <button onClick={() => confirmerRaz(f.id)} disabled={razEnCours} className="bt" style={{ background: K.er, color: "#fff", border: "none", borderRadius: 9, padding: "8px 13px", fontWeight: 800, fontSize: 13, cursor: razEnCours ? "default" : "pointer", opacity: razEnCours ? .6 : 1, fontFamily: "'Outfit',sans-serif" }}>{razEnCours ? "Effacement…" : "Oui, tout recommencer"}</button>
                <button onClick={() => sRaz(null)} disabled={razEnCours} className="bt" style={{ background: K.card, color: K.t1, border: `1px solid ${K.b1}`, borderRadius: 9, padding: "8px 13px", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>Annuler</button>
              </div>
            </div>)}
        </div>;
      })}
    </div>}

    <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "22px 0 10px" }}><i className="ti ti-tools" style={{ fontSize: 19, color: K.t2 }} /><span style={{ fontWeight: 800, fontSize: 16, color: K.t1 }}>Outils pratiques</span><span style={{ fontSize: 12.5, color: K.t3 }}>sans certificat</span></div>
    <div style={{ display: "grid", gridTemplateColumns: mob ? "1fr" : "repeat(2,minmax(0,1fr))", gap: 10 }}>
      {OUTILS.map(o => <div key={o.vue} onClick={() => onGo(o.vue)} className="hv" style={{ ...carte, padding: "12px 14px", cursor: "pointer", display: "flex", gap: 10, alignItems: "flex-start" }}>
        <i className={`ti ti-${o.ico}`} style={{ fontSize: 20, color: K.em, marginTop: 1 }} />
        <div><div style={{ fontWeight: 800, fontSize: 14, color: K.t1 }}>{o.titre}</div><div style={{ fontSize: 12.5, color: K.t3, lineHeight: 1.45, marginTop: 2 }}>{o.d}</div></div>
      </div>)}
    </div>
  </div>;
}
