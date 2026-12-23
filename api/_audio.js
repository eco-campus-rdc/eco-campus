// ══════════════════ VOIX HD : TRAITEMENT DU SON (sans ffmpeg) ══════════════════
// La synthèse est demandée en PCM 16 bits (LINEAR16, 24 kHz mono). Avant l'encodage MP3 :
// - les silences du début et de la fin sont retirés (on garde une petite marge) ;
// - les silences intérieurs trop longs (« temps morts ») sont raccourcis, les pauses naturelles restent.
// Encodage MP3 en JavaScript pur (@breezystack/lamejs, module ESM chargé à la demande).
const TAUX = 24000;
const TRAME = 240;          // 10 ms
const SEUIL = 600;          // amplitude en dessous de laquelle une trame est un silence
const MARGE_DEBUT = 0.06;   // s gardées avant la première syllabe
const MARGE_FIN = 0.15;     // s gardées après la dernière
const PAUSE_MAX = 0.6;      // s : au-delà, une pause intérieure est raccourcie…
const PAUSE_GARDEE = 0.35;  // … à cette durée

// Échantillons 16 bits d'une réponse LINEAR16 (fichier WAV) ou PCM brut
function pcm(buf) {
  let debut = 0, fin = buf.length;
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WAVE") {
    let o = 12; debut = -1;
    while (o + 8 <= buf.length) {
      const id = buf.toString("ascii", o, o + 4), n = buf.readUInt32LE(o + 4);
      if (id === "data") { debut = o + 8; fin = Math.min(buf.length, n > 0 && n < 0xffffffff ? debut + n : buf.length); break; }
      o += 8 + n + (n % 2);
    }
    if (debut < 0) debut = 44;
  }
  const octets = (fin - debut) - ((fin - debut) % 2), s = new Int16Array(octets / 2);
  for (let i = 0; i < s.length; i++) s[i] = buf.readInt16LE(debut + 2 * i);
  return s;
}

// Rogne le début et la fin, raccourcit les longs silences intérieurs
function resserrer(s, taux = TAUX, { debut = MARGE_DEBUT, fin: margeFin = MARGE_FIN } = {}) {
  const n = Math.ceil(s.length / TRAME), voix = new Uint8Array(n);
  for (let t = 0; t < n; t++) {
    let m = 0; const fin = Math.min(s.length, (t + 1) * TRAME);
    for (let i = t * TRAME; i < fin; i++) { const v = s[i] < 0 ? -s[i] : s[i]; if (v > m) m = v; }
    voix[t] = m >= SEUIL ? 1 : 0;
  }
  const premiere = voix.indexOf(1), derniere = voix.lastIndexOf(1);
  if (premiere < 0) return s.subarray(0, 0);
  const a = Math.max(0, premiere * TRAME - Math.round(debut * taux));
  const b = Math.min(s.length, (derniere + 1) * TRAME + Math.round(margeFin * taux));
  const max = Math.round(PAUSE_MAX * taux / TRAME), garde = Math.round(PAUSE_GARDEE * taux / TRAME);
  const morceaux = []; let i = a;
  for (let t = premiere; t <= derniere; t++) {
    if (voix[t]) continue;
    let u = t; while (u <= derniere && !voix[u]) u++;
    if (u - t > max) {
      // on garde la moitié de la pause conservée de chaque côté du silence coupé
      const coupeDebut = (t + Math.floor(garde / 2)) * TRAME, coupeFin = (u - Math.ceil(garde / 2)) * TRAME;
      morceaux.push(s.subarray(i, coupeDebut)); i = coupeFin;
    }
    t = u - 1;
  }
  morceaux.push(s.subarray(i, b));
  if (morceaux.length === 1) return morceaux[0];
  const out = new Int16Array(morceaux.reduce((x, m) => x + m.length, 0)); let o = 0;
  for (const m of morceaux) { out.set(m, o); o += m.length; }
  return out;
}

let lame = null;
async function encoderMp3(s, taux = TAUX, kbps = 48) {
  if (!lame) lame = await import("@breezystack/lamejs");
  const Enc = lame.Mp3Encoder || (lame.default && lame.default.Mp3Encoder);
  const enc = new Enc(1, taux, kbps), out = [];
  for (let i = 0; i < s.length; i += 1152) { const b = enc.encodeBuffer(s.subarray(i, i + 1152)); if (b.length) out.push(Buffer.from(b)); }
  const f = enc.flush(); if (f.length) out.push(Buffer.from(f));
  return Buffer.concat(out);
}

// LINEAR16 → MP3 sans temps morts
async function mp3SansTempsMorts(buf) { return encoderMp3(resserrer(pcm(buf))); }

// Plusieurs passages LINEAR16 (une voix par langue) → un seul MP3 : bords rognés au plus près,
// une courte pause entre deux passages, pour que la phrase s'enchaîne comme d'une seule voix
const RACCORD = 0.06; // s de silence entre deux passages
function raccorder(bufs, taux = TAUX) {
  const morceaux = bufs.map(b => resserrer(pcm(b), taux, { debut: 0.03, fin: 0.05 })).filter(m => m.length);
  const pause = Math.round(RACCORD * taux), total = morceaux.reduce((n, m) => n + m.length, 0) + pause * Math.max(0, morceaux.length - 1);
  const out = new Int16Array(total); let o = 0;
  morceaux.forEach((m, i) => { if (i) o += pause; out.set(m, o); o += m.length; });
  return out;
}
async function assembler(bufs, taux = TAUX) { return encoderMp3(raccorder(bufs, taux), taux); }

module.exports = { TAUX, pcm, resserrer, encoderMp3, mp3SansTempsMorts, raccorder, assembler };
