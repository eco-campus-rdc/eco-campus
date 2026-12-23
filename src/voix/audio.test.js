// Traitement du son des voix HD (api/_audio.js) : silences de début et de fin retirés, temps morts raccourcis
const { pcm, resserrer, raccorder, TAUX } = require("../../api/_audio");

const seg = (s, amp) => Int16Array.from({ length: Math.round(s * TAUX) }, (_, i) => (amp ? Math.round(amp * Math.sin(i / 8)) : 0));
const suite = (...a) => { const o = new Int16Array(a.reduce((x, m) => x + m.length, 0)); let k = 0; a.forEach(m => { o.set(m, k); k += m.length; }); return o; };
const duree = s => s.length / TAUX;

test("début et fin rognés, pause courte gardée, long silence raccourci à 0,35 s", () => {
  const s = suite(seg(0.5, 0), seg(1, 8000), seg(0.4, 0), seg(1, 8000), seg(1.5, 0), seg(0.5, 8000), seg(0.8, 0));
  expect(duree(resserrer(s))).toBeCloseTo(0.06 + 1 + 0.4 + 1 + 0.35 + 0.5 + 0.15, 1);
  // un bruit de fond faible n'est pas pris pour de la voix
  expect(duree(resserrer(suite(seg(0.5, 300), seg(1, 8000), seg(0.5, 300))))).toBeCloseTo(0.06 + 1 + 0.15, 1);
  expect(resserrer(seg(1, 0)).length).toBe(0);
});

test("lecture du son reçu de Google : WAV (LINEAR16) ou PCM brut", () => {
  const s = seg(0.2, 5000), data = Buffer.from(s.buffer);
  const h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(TAUX, 24); h.writeUInt32LE(TAUX * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40);
  expect(Array.from(pcm(Buffer.concat([h, data])))).toEqual(Array.from(s));
  expect(Array.from(pcm(data))).toEqual(Array.from(s));
});

test("passages d'une voix par langue raccordés : bords rognés au plus près, 0,06 s entre deux passages", () => {
  const morceau = parole => Buffer.from(suite(seg(0.4, 0), seg(parole, 8000), seg(0.5, 0)).buffer);
  const s = raccorder([morceau(1), morceau(0.5), morceau(0.8)]);
  expect(duree(s)).toBeCloseTo(3 * (0.03 + 0.05) + 1 + 0.5 + 0.8 + 2 * 0.06, 1);
  // un passage muet ne laisse pas de trou
  expect(duree(raccorder([morceau(1), Buffer.from(seg(0.5, 0).buffer)]))).toBeCloseTo(0.03 + 1 + 0.05, 1);
});
