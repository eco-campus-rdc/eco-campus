// ══════════════════ TEMPS DE FORMATION : TEMPS ACTIF PAR RUBRIQUE ET PAR MODULE ══════════════════
// Compte le temps réellement passé par chaque apprenant :
// - onglet visible ET une action (clic, toucher, défilement, saisie) dans les 2 dernières minutes, ou un son en lecture ;
// - rubrique = vue de l'application (« fisc », « dcom », « mods »…), module = clé de l'élément du parcours ouvert.
// Cumul dans temps/{uid} : total, r (par rubrique), m (par module), j (par jour, AAAA-MM-JJ), maj.
// Envoi toutes les 2 minutes d'activité (et quand l'onglet est masqué), au plus 3 minutes par envoi (règle Firestore).
// Le temps antérieur à la mise en ligne n'est pas connu.
import { doc, increment, serverTimestamp, setDoc } from "firebase/firestore";
import { tempsEffectifParcours, vuesParcours as vuesP } from "../attest/regles";

export const PAS = 15;          // secondes entre deux relevés
export const ENVOI = 120;       // secondes d'activité avant un envoi
export const INACTIF = 120;     // secondes sans action au-delà desquelles on ne compte plus
export const MAX_ENVOI = 180;   // plafond d'un envoi (aussi vérifié par les règles Firestore)

// Clé sûre pour un champ de carte Firestore
export const cleChamp = s => String(s == null ? "" : s).replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 60);
// Jour local de l'appareil (Kinshasa pour la plupart des apprenants)
export const jourCle = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Rubriques qui hébergent chaque parcours certifiant (SYSCOHADA N2 : monographie ZAO et Guide des comptes)
// (définies dans src/attest/regles.js, partagées avec le serveur qui fige le temps effectif sur le certificat)
export const vuesParcours = vuesP;
export const tempsParcours = tempsEffectifParcours;

// Temps des N derniers jours (aujourd'hui compris)
export function tempsJours(t, n, maintenant = new Date()) {
  const j = (t && t.j) || {};
  let s = 0;
  for (let i = 0; i < n; i++) { const d = new Date(maintenant); d.setDate(d.getDate() - i); s += j[jourCle(d)] || 0; }
  return s;
}

// « 3 h 20 », « 45 min », « moins d'une minute »
export function duree(sec) {
  const m = Math.floor((sec || 0) / 60);
  if (m < 1) return sec > 0 ? "moins d'une minute" : "0 min";
  const h = Math.floor(m / 60), r = m % 60;
  return h ? `${h} h${r ? ` ${String(r).padStart(2, "0")}` : ""}` : `${m} min`;
}

// Données de l'envoi (incréments Firestore) à partir de l'attente accumulée
export function donneesEnvoi(att, inc = increment, ts = serverTimestamp) {
  const t = Math.min(att.t, MAX_ENVOI), k = att.t > 0 ? t / att.t : 0;
  const carte = o => Object.fromEntries(Object.entries(o).map(([c, v]) => [c, inc(Math.round(v * k))]));
  return { total: inc(t), r: carte(att.r), m: carte(att.m), j: carte(att.j), maj: ts() };
}

// ── Suivi de l'apprenant connecté (un seul à la fois) ──
const etat = { db: null, uid: null, rubrique: null, module: null, derniere: 0, att: { t: 0, r: {}, m: {}, j: {} } };
const vide = () => ({ t: 0, r: {}, m: {}, j: {} });

export function definirRubrique(r) { etat.rubrique = r ? cleChamp(r) : null; }
export function definirModule(m) { etat.module = m ? cleChamp(m) : null; }

const sonEnLecture = () => {
  try {
    if (window.speechSynthesis && window.speechSynthesis.speaking) return true;
    return Array.from(document.querySelectorAll("audio,video")).some(a => !a.paused && !a.ended);
  } catch (e) { return false; }
};
export const actif = (visible, depuis, son) => visible && (depuis < INACTIF * 1000 || son);

function releve() {
  if (!etat.uid || !etat.rubrique) return;
  if (!actif(document.visibilityState === "visible", Date.now() - etat.derniere, sonEnLecture())) return;
  const a = etat.att, j = jourCle();
  a.t += PAS; a.r[etat.rubrique] = (a.r[etat.rubrique] || 0) + PAS; a.j[j] = (a.j[j] || 0) + PAS;
  if (etat.module) a.m[etat.module] = (a.m[etat.module] || 0) + PAS;
  if (a.t >= ENVOI) envoyer();
}

export function envoyer() {
  const a = etat.att;
  if (!etat.db || !etat.uid || a.t <= 0) return;
  etat.att = vide();
  setDoc(doc(etat.db, "temps", etat.uid), donneesEnvoi(a), { merge: true }).catch(() => { /* hors ligne : envoi perdu */ });
}

/** Démarre le suivi pour un apprenant ; renvoie la fonction d'arrêt (qui envoie le reliquat). */
export function demarrerSuivi(db, uid) {
  if (!db || !uid || typeof document === "undefined") return () => {};
  etat.db = db; etat.uid = uid; etat.derniere = Date.now(); etat.att = vide();
  const bouge = () => { etat.derniere = Date.now(); };
  const evts = ["pointerdown", "keydown", "scroll", "touchstart", "wheel"];
  evts.forEach(e => window.addEventListener(e, bouge, { passive: true, capture: true }));
  const vis = () => { if (document.visibilityState === "visible") bouge(); else envoyer(); };
  document.addEventListener("visibilitychange", vis);
  window.addEventListener("pagehide", envoyer);
  const t = setInterval(releve, PAS * 1000);
  return () => {
    clearInterval(t); envoyer();
    evts.forEach(e => window.removeEventListener(e, bouge, { capture: true }));
    document.removeEventListener("visibilitychange", vis);
    window.removeEventListener("pagehide", envoyer);
    etat.uid = null; etat.db = null;
  };
}
