import { cleVoix } from "./cle";

// ══════════════════ VOIX HD : LECTURE DANS LE NAVIGATEUR ══════════════════
// Joue le MP3 HD d'un texte (/api/voix?k=<clé>, voir api/voix.js). Si le fichier est indisponible (texte hors liste
// blanche, pas de réseau, serveur trop lent), la lecture bascule sur la voix du téléphone (« secours »).
// Un seul élément <audio> est réutilisé : sur iPhone, il reste autorisé à jouer après le premier geste de l'apprenant.
// Un vrai fichier audio continue écran éteint, contrairement à la synthèse vocale du navigateur.

const DELAI_MAX_MS = 12000; // au-delà, la voix du téléphone prend le relais
const absentes = new Set();
// Fichiers déjà téléchargés (prechargerHD) : lus depuis la mémoire, sans attente du réseau, pour des pauses régulières
const prets = new Map(), enCours = new Set(), PRETS_MAX = 40;
let element = null;

export const urlVoix = (mode, texte) => `/api/voix?k=${encodeURIComponent(cleVoix(mode, texte))}`;
export function voixHDActive() { try { return localStorage.getItem("ec_voix_hd") !== "0"; } catch (e) { return true; } }
export function ecrireVoixHD(on) { try { localStorage.setItem("ec_voix_hd", on ? "1" : "0"); } catch (e) { /* stockage indisponible */ } }
const possible = () => typeof window !== "undefined" && typeof window.Audio === "function" && voixHDActive();

// Une voix HD est-elle en train de jouer ? (on ne la coupe pas quand l'écran s'éteint)
export const voixHDEnCours = () => !!(element && element.src && !element.paused && !element.ended);

// Lit un texte ; fin() est appelée une seule fois à la fin : fin(true) si la voix HD a été lue jusqu'au bout, fin() sinon
// (voix de secours). Renvoie une fonction d'annulation.
// secours(fin) : lecture de remplacement (voix du téléphone), qui renvoie sa propre fonction d'annulation.
export function jouerHD(texte, mode, fin, { vitesse = 1, secours } = {}) {
  const k = cleVoix(mode, texte);
  const remplacer = () => (secours ? secours(fin) : (fin(), () => {}));
  if (!possible() || absentes.has(k)) return remplacer();
  if (!element) element = new window.Audio();
  const a = element;
  let fait = false, annulerSecours = null;
  const detacher = () => { clearTimeout(minuteur); a.onended = null; a.onerror = null; a.onplaying = null; };
  const finir = hd => { if (fait) return; fait = true; detacher(); if (hd) fin(true); else fin(); };
  // erreur : fichier indisponible pour la séance ; simple lenteur (voix en cours de fabrication) : retentée à la prochaine écoute
  const basculer = (lent = false) => {
    if (fait) return;
    if (!lent) absentes.add(k);
    detacher();
    try { a.pause(); a.removeAttribute("src"); a.load(); } catch (e) { /* lecteur déjà arrêté */ }
    annulerSecours = secours ? secours(() => { if (!fait) { fait = true; fin(); } }) : (finir(), null);
  };
  a.onended = () => finir(true);
  a.onerror = () => basculer();
  a.onplaying = () => clearTimeout(minuteur);
  const minuteur = setTimeout(() => { if (a.readyState < 3) basculer(true); }, DELAI_MAX_MS);
  a.src = prets.get(k) || urlVoix(mode, texte);
  a.playbackRate = vitesse || 1;
  try {
    const p = a.play();
    if (p && p.catch) p.catch(e => { if (!(e && e.name === "AbortError")) basculer(); });
  } catch (e) { basculer(); }
  return () => { fait = true; detacher(); try { a.pause(); } catch (e) { /* rien */ } if (annulerSecours) annulerSecours(); };
}

// Prépare le fichier suivant (diaporama, « Écouter le cours ») pour enchaîner sans attente
export function prechargerHD(texte, mode) {
  if (!possible() || !texte) return;
  const k = cleVoix(mode, texte);
  if (absentes.has(k) || typeof fetch !== "function") return;
  if (prets.has(k) || enCours.has(k)) return;
  enCours.add(k);
  const memoire = typeof URL !== "undefined" && typeof URL.createObjectURL === "function";
  try {
    fetch(urlVoix(mode, texte)).then(async r => {
      if (!r.ok) { absentes.add(k); return; }
      // voix de secours (Gemini indisponible) : pas gardée, la vraie voix sera redemandée
      if (!memoire || (r.headers && r.headers.get && r.headers.get("x-voix") === "secours")) return;
      const url = URL.createObjectURL(await r.blob());
      prets.set(k, url);
      while (prets.size > PRETS_MAX) {
        const [vieille, u] = prets.entries().next().value;
        if (element && element.src === u) break;
        prets.delete(vieille); URL.revokeObjectURL(u);
      }
    }).catch(() => {}).finally(() => enCours.delete(k));
  } catch (e) { enCours.delete(k); }
}
