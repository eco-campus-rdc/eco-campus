import { choisirVoix, lireReglagesVoix } from "../audio/LecteurAudio";
import { pourLecture } from "../audio/lecture";
import { lireBilingue, voixAnglaise as voixEn } from "../anglais/langues";
import { jouerHD } from "../voix/lecteurHD";
import { lireTermes, lireAnglaisTermes } from "../anglaisfin/termes";

// ══════════════════ VOIX OFF DES CARICATURES ANIMÉES ══════════════════
// Chaque étape est lue à voix haute (synthèse vocale du navigateur, même voix et même vitesse que « Écouter les cours »).
// L'animation attend la fin de la phrase avant de passer à l'étape suivante : l'image et la voix restent synchronisées.

// Avance l'horloge de l'animation de dt secondes.
// bornes : instants de début des étapes ; dite : dernière étape lue ; parle : une phrase est en cours.
// Renvoie { t, dire (indice de l'étape à lire maintenant ou null), fin }.
export function avancer({ t, dt, duree, bornes, dite, parle, son }) {
  let n = t + dt, dire = null;
  if (son) {
    const suivante = dite + 1, borne = suivante < bornes.length ? bornes[suivante] : duree;
    // on attend la fin de la phrase, juste avant l'étape suivante (le sous-titre reste celui qui est lu)
    if (parle && n >= borne - 1e-3) n = Math.max(t, borne - 1e-3);
    else if (!parle && suivante < bornes.length && n >= bornes[suivante]) dire = suivante;
  }
  if (n >= duree && !(son && parle)) return { t: duree, dire, fin: true };
  return { t: Math.min(n, duree), dire, fin: false };
}

// Durée de secours d'une phrase (si le navigateur ne signale pas la fin de la lecture)
export const dureeSecours = (texte, vitesse = 1) => (String(texte).split(/\s+/).length / 2.4) / vitesse + 1.5;

export const EVT_AUDIO = "ec-audio"; // un seul lecteur parle à la fois (même événement que LecteurAudio)
export const synthese = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);
const vitesse = () => { try { return +localStorage.getItem("ec_audio_vitesse") || 1; } catch (e) { return 1; } };

// Hauteur minimale de la voix off : sans voix masculine sur l'appareil, la voix « homme » est une voix féminine
// abaissée ; trop abaissée (0,6 ou 0,45 dans « Écouter les cours »), elle devient métallique dans un dialogue animé.
export const HAUTEUR_MIN_ANIMATION = 0.85;
// Texte affiché → texte prononcé : mêmes règles que « Écouter les cours » (grands nombres lus d'un seul tenant,
// « % » en « pour cent », FC en « francs congolais », sigles épelés…)
export const texteOral = t => pourLecture(t);

// Voix « homme » ou « femme » de la voix off (mêmes réglages que « Écouter les cours », voix précise effacée)
export function modeVoix() { return lireReglagesVoix().mode; }
export function ecrireModeVoix(mode) {
  try { localStorage.setItem("ec_audio_voix", JSON.stringify({ ...lireReglagesVoix(), mode: mode === "femme" ? "femme" : "homme", voix: "" })); } catch (e) { /* stockage indisponible */ }
}

// Lit un texte avec la voix HD (src/voix/lecteurHD.js), sinon avec la voix du téléphone.
// fin() est appelée une seule fois (fin normale, erreur ou durée de secours dépassée). Renvoie une fonction d'annulation.
export function parler(texte, fin) {
  return jouerHD(texte, "fr", fin, { vitesse: vitesse(), secours: f => parlerNavigateur(texte, f) });
}
export function parlerNavigateur(texte, fin) {
  const s = synthese(); if (!s) { fin(); return () => {}; }
  let fait = false; const finir = () => { if (!fait) { fait = true; clearTimeout(minuteur); fin(); } };
  const dit = texteOral(texte), v = vitesse(), u = new SpeechSynthesisUtterance(dit), { v: voix, pitch } = choisirVoix(lireReglagesVoix());
  if (voix) u.voice = voix;
  u.lang = voix ? voix.lang : "fr-FR"; u.rate = v; u.pitch = Math.max(pitch, HAUTEUR_MIN_ANIMATION);
  u.onend = finir; u.onerror = finir;
  const minuteur = setTimeout(finir, dureeSecours(dit, v) * 1000 + 4000);
  try { s.speak(u); } catch (e) { finir(); }
  return () => { fait = true; clearTimeout(minuteur); };
}
export function lireSon() { try { return localStorage.getItem("ec_anim_son") !== "0"; } catch (e) { return true; } }
export function ecrireSon(on) { try { localStorage.setItem("ec_anim_son", on ? "1" : "0"); } catch (e) { /* stockage indisponible */ } }

// ── Voix anglaise (exemples des phrasal verbs, src/anglais) : voix « en-GB » ou « en-US » de l'appareil, un peu plus lente ──
export const voixAnglaise = voixEn;
export function parlerAnglais(texte, fin = () => {}) {
  return jouerHD(texte, "en", fin, { vitesse: Math.min(1, vitesse()), secours: f => parlerAnglaisNavigateur(texte, f) });
}
export function parlerAnglaisNavigateur(texte, fin = () => {}) {
  const s = synthese(); if (!s) { fin(); return () => {}; }
  let fait = false; const finir = () => { if (!fait) { fait = true; clearTimeout(minuteur); fin(); } };
  const u = new SpeechSynthesisUtterance(String(texte)), v = voixAnglaise();
  if (v) u.voice = v;
  u.lang = v ? v.lang : "en-GB"; u.rate = Math.min(1, vitesse()) * 0.9; u.pitch = 1;
  u.onend = finir; u.onerror = finir;
  const minuteur = setTimeout(finir, dureeSecours(texte, 0.9) * 1000 + 4000);
  try { s.speak(u); } catch (e) { finir(); }
  return () => { fait = true; clearTimeout(minuteur); };
}

// Texte mêlant français et anglais (parcours d'anglais) : passages français avec la voix off, passages anglais avec la voix anglaise
// Texte français aux termes anglais (anglais pour la finance) : voix HD « te » ; en secours, voix du téléphone par langue
export function parlerTermes(texte, fin) {
  return jouerHD(texte, "te", fin, { vitesse: vitesse(), secours: f => lireTermes(texte, (t, en, g) => (en ? parlerAnglaisNavigateur(t, g) : parlerNavigateur(t, g)), f) });
}
// Version anglaise du diaporama « Anglais pour la finance » : anglais, passages français entre ‹ › lus par la voix française
export function parlerAnglaisTermes(texte, fin) {
  return jouerHD(texte, "ef", fin, { vitesse: Math.min(1, vitesse()), secours: f => lireAnglaisTermes(texte, (t, en, g) => (en ? parlerAnglaisNavigateur(t, g) : parlerNavigateur(t, g)), f) });
}
export function parlerBilingue(texte, fin) {
  return jouerHD(texte, "bd", fin, { vitesse: vitesse(), secours: f => lireBilingue(texte, (t, en, g) => (en ? parlerAnglaisNavigateur(t, g) : parlerNavigateur(t, g)), f) });
}
