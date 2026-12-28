import { jouerHD, urlVoix, voixHDEnCours, ecrireVoixHD, surAttenteHD, passerVoixTelephone, reseauLent, oublierLenteur, prechargerHD } from "./lecteurHD";
import { cleVoix } from "./cle";

// Faux élément <audio> : play() réussit ou échoue, ended / error déclenchés à la main
let joue = [], reussite = true, charge = true;
function FauxAudio() { this.paused = true; this.ended = false; this.readyState = 0; this.playbackRate = 1; }
FauxAudio.prototype.play = function () { joue.push(this.src); if (!reussite) return Promise.reject(new Error("bloqué")); this.paused = false; this.readyState = charge ? 4 : 0; return Promise.resolve(); };
FauxAudio.prototype.pause = function () { this.paused = true; };
FauxAudio.prototype.load = function () {};
FauxAudio.prototype.removeAttribute = function (n) { if (n === "src") this.src = ""; };
let audio = null;
window.Audio = function FauxConstructeur() { audio = new FauxAudio(); return audio; };
const attendre = () => new Promise(r => setTimeout(r, 0));
beforeEach(() => { joue = []; reussite = true; charge = true; ecrireVoixHD(true); oublierLenteur(); });

test("joue le MP3 HD du texte, puis appelle fin une seule fois", async () => {
  const fin = jest.fn(), secours = jest.fn();
  jouerHD("Bonjour à tous.", "fr", fin, { vitesse: 1.15, secours });
  await attendre();
  expect(joue[0]).toBe(urlVoix("fr", "Bonjour à tous."));
  expect(joue[0]).toBe(`/api/voix?k=${cleVoix("fr", "Bonjour à tous.")}`);
  expect(audio.playbackRate).toBe(1.15);
  expect(voixHDEnCours()).toBe(true);
  audio.onended(); audio.onended && audio.onended();
  expect(fin).toHaveBeenCalledTimes(1);
  expect(secours).not.toHaveBeenCalled();
});

test("fichier indisponible : la voix du téléphone prend le relais, et ce texte n'est plus redemandé", async () => {
  const fin = jest.fn(), secours = jest.fn(f => { f(); return () => {}; });
  jouerHD("Texte hors liste.", "fr", fin, { secours });
  await attendre();
  audio.onerror();
  expect(secours).toHaveBeenCalledTimes(1);
  expect(fin).toHaveBeenCalledTimes(1);
  joue = [];
  jouerHD("Texte hors liste.", "fr", () => {}, { secours });
  expect(joue).toHaveLength(0);
  expect(secours).toHaveBeenCalledTimes(2);
});

test("lecture refusée par le navigateur : secours ; voix HD désactivée : secours directement", async () => {
  reussite = false;
  const secours = jest.fn(() => () => {});
  jouerHD("Autre texte.", "en", () => {}, { secours });
  await attendre();
  expect(secours).toHaveBeenCalledTimes(1);
  reussite = true; ecrireVoixHD(false); joue = [];
  jouerHD("Encore un texte.", "fr", () => {}, { secours });
  expect(joue).toHaveLength(0);
  expect(secours).toHaveBeenCalledTimes(2);
});

test("annuler arrête le son sans appeler fin", async () => {
  const fin = jest.fn();
  const annuler = jouerHD("Un texte à arrêter.", "fr", fin, { secours: () => () => {} });
  await attendre();
  annuler();
  expect(audio.paused).toBe(true);
  expect(audio.onended).toBe(null);
  expect(fin).not.toHaveBeenCalled();
});

test("fichier téléchargé d'avance : lu depuis la mémoire (pas d'attente du réseau), fin(true) quand la voix HD va au bout", async () => {
  const { prechargerHD } = require("./lecteurHD");
  URL.createObjectURL = () => "blob:voix-1"; URL.revokeObjectURL = () => {};
  global.fetch = async () => ({ ok: true, headers: { get: () => null }, blob: async () => "mp3" });
  prechargerHD("Phrase préparée d'avance.", "fr");
  await attendre(); await attendre();
  const fin = jest.fn();
  jouerHD("Phrase préparée d'avance.", "fr", fin);
  await attendre();
  expect(joue[0]).toBe("blob:voix-1");
  audio.onended();
  expect(fin).toHaveBeenCalledTimes(1);
  expect(fin).toHaveBeenCalledWith(true);
});

// ── Réseau lent ──
test("coupure du réseau : voix du téléphone pour ce passage, mais la voix HD est retentée ensuite", async () => {
  const secours = jest.fn(f => { f(); return () => {}; });
  jouerHD("Passage coupé.", "fr", () => {}, { secours });
  await attendre();
  audio.error = { code: 2 }; audio.onerror(); audio.error = null;
  expect(secours).toHaveBeenCalledTimes(1);
  joue = [];
  jouerHD("Passage coupé.", "fr", () => {}, { secours });
  await attendre();
  expect(joue).toHaveLength(1);
});

test("chargement lent : « Chargement de la voix HD… » après 2,5 s, et « Voix du téléphone » bascule tout de suite", async () => {
  jest.useFakeTimers();
  try {
    charge = false;
    const vu = [];
    const desabonner = surAttenteHD(v => vu.push(v));
    const fin = jest.fn(), secours = jest.fn(f => { f(); return () => {}; });
    jouerHD("Passage qui tarde.", "fr", fin, { secours });
    jest.advanceTimersByTime(2000);
    expect(vu[vu.length - 1]).toBe(null);
    jest.advanceTimersByTime(600);
    expect(vu[vu.length - 1]).toEqual({ lent: false });
    passerVoixTelephone();
    expect(secours).toHaveBeenCalledTimes(1);
    expect(fin).toHaveBeenCalledTimes(1);
    expect(vu[vu.length - 1]).toBe(null);
    desabonner();
  } finally { jest.useRealTimers(); }
});

test("réseau lent : on attend la voix HD jusqu'à 35 s (12 s sinon), puis la séance reste en mode lent", async () => {
  jest.useFakeTimers();
  const avant = navigator.connection;
  try {
    charge = false;
    Object.defineProperty(navigator, "connection", { value: { effectiveType: "3g" }, configurable: true });
    expect(reseauLent()).toBe(true);
    const secours = jest.fn(f => { f(); return () => {}; });
    jouerHD("Long passage.", "fr", () => {}, { secours });
    jest.advanceTimersByTime(13000);
    expect(secours).not.toHaveBeenCalled();
    jest.advanceTimersByTime(23000);
    expect(secours).toHaveBeenCalledTimes(1);
    Object.defineProperty(navigator, "connection", { value: { effectiveType: "4g", downlink: 10 }, configurable: true });
    expect(reseauLent()).toBe(true); // lenteur constatée : gardée pour la séance
    oublierLenteur();
    expect(reseauLent()).toBe(false);
  } finally {
    Object.defineProperty(navigator, "connection", { value: avant, configurable: true });
    jest.useRealTimers();
  }
});

test("réseau lent : un seul fichier téléchargé d'avance à la fois", () => {
  const avant = navigator.connection, f0 = global.fetch;
  const appels = [];
  global.fetch = jest.fn(u => { appels.push(u); return new Promise(() => {}); });
  try {
    Object.defineProperty(navigator, "connection", { value: { effectiveType: "2g" }, configurable: true });
    prechargerHD("Diapositive deux.", "fr"); prechargerHD("Diapositive trois.", "fr"); prechargerHD("Diapositive quatre.", "fr");
    expect(appels).toHaveLength(1);
  } finally {
    Object.defineProperty(navigator, "connection", { value: avant, configurable: true });
    global.fetch = f0;
  }
});
