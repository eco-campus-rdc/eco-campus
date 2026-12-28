import { cleVoix } from "./cle";

// ══════════════════ VOIX HD : LECTURE DANS LE NAVIGATEUR ══════════════════
// Joue le MP3 HD d'un texte (/api/voix?k=<clé>, voir api/voix.js). Si le fichier est indisponible (texte hors liste
// blanche, pas de réseau, serveur trop lent), la lecture bascule sur la voix du téléphone (« secours »).
// Un seul élément <audio> est réutilisé : sur iPhone, il reste autorisé à jouer après le premier geste de l'apprenant.
// Un vrai fichier audio continue écran éteint, contrairement à la synthèse vocale du navigateur.

// Réseau lent (4G faible) : un MP3 de 20 à 140 Ko peut demander 20 s. On attend alors plus longtemps, l'apprenant voit
// « Chargement de la voix HD… » et peut choisir la voix du téléphone (passerVoixTelephone) ; un seul fichier est
// téléchargé d'avance pour que celui de la diapositive en cours passe en premier.
const DELAI_MAX_MS = 12000;   // réseau normal : au-delà, la voix du téléphone prend le relais
const DELAI_LENT_MS = 35000;  // réseau lent
const SIGNAL_MS = 2500;       // délai avant d'afficher « Chargement de la voix HD… »
const LENT_MS = 6000;         // un fichier plus long à venir : réseau lent pour le reste de la séance
const absentes = new Set();
let lenteurVue = false;
export function reseauLent(nav = typeof navigator !== "undefined" ? navigator : null) {
  if (lenteurVue) return true;
  const c = nav && (nav.connection || nav.mozConnection || nav.webkitConnection);
  return !!(c && (c.saveData || ["slow-2g", "2g", "3g"].includes(c.effectiveType) || (typeof c.downlink === "number" && c.downlink > 0 && c.downlink < 0.6)));
}
export const oublierLenteur = () => { lenteurVue = false; };
// Attente d'une voix HD (affichée par AttenteVoixHD) : null, ou { lent } pendant le chargement
const abonnes = new Set();
let attente = null, forcer = null;
const signaler = v => { attente = v; abonnes.forEach(f => f(v)); };
export function surAttenteHD(f) { abonnes.add(f); f(attente); return () => { abonnes.delete(f); }; }
// Bouton « Voix du téléphone » : le passage en cours est lu par le téléphone ; les suivants retentent la voix HD
export function passerVoixTelephone() { if (forcer) forcer(); }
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
  let fait = false, annulerSecours = null, signal = null;
  const t0 = Date.now(), lent = reseauLent();
  const detacher = () => {
    clearTimeout(minuteur); clearTimeout(signal); a.onended = null; a.onerror = null; a.onplaying = null;
    if (forcer === forcerCe) { forcer = null; if (attente) signaler(null); }
  };
  const finir = hd => { if (fait) return; fait = true; detacher(); if (hd) fin(true); else fin(); };
  // erreur : fichier indisponible pour la séance ; simple lenteur (voix en cours de fabrication) : retentée à la prochaine écoute
  const basculer = (lent = false) => {
    if (fait) return;
    if (!lent) absentes.add(k);
    detacher();
    try { a.pause(); a.removeAttribute("src"); a.load(); } catch (e) { /* lecteur déjà arrêté */ }
    annulerSecours = secours ? secours(() => { if (!fait) { fait = true; fin(); } }) : (finir(), null);
  };
  const forcerCe = () => basculer(true);
  a.onended = () => finir(true);
  // coupure du réseau (MEDIA_ERR_NETWORK) : retentée au passage suivant ; autre erreur (fichier absent) : plus redemandé
  a.onerror = () => basculer(!!(a.error && a.error.code === 2));
  a.onplaying = () => {
    clearTimeout(minuteur); clearTimeout(signal);
    if (Date.now() - t0 > LENT_MS) lenteurVue = true;
    if (forcer === forcerCe) { forcer = null; if (attente) signaler(null); }
  };
  const minuteur = setTimeout(() => { if (a.readyState < 3) { lenteurVue = true; basculer(true); } }, lent ? DELAI_LENT_MS : DELAI_MAX_MS);
  forcer = forcerCe;
  if (!prets.has(k)) signal = setTimeout(() => { if (!fait && a.readyState < 3 && forcer === forcerCe) signaler({ lent }); }, SIGNAL_MS);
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
  if (reseauLent() && enCours.size >= 1) return; // réseau lent : un seul fichier d'avance à la fois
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
