// ══════════════════ VOIX HD : CLÉ D'UN TEXTE À LIRE ══════════════════
// Chaque texte lu par la plateforme a une clé stable : version des voix, mode de lecture et empreinte du texte.
// Le navigateur demande /api/voix?k=<clé> ; le serveur ne fabrique que les clés de la liste blanche
// (api/_voix-manifeste.json, produite par src/voix/manifeste.js). Changer de voix : changer VOIX_HD.version.
// v1 : Google Chirp 3 HD, un passage par langue. v2 : Gemini 2.5 Pro TTS (voix Orus), une seule synthèse par texte
// guidée par une consigne de ton, temps morts retirés ; Chirp 3 HD reste la voix de secours.
// Modes : « fr » texte français préparé pour l'oral (texteOral) ; « fr0 » déjà préparé (segments d'« Écouter le cours ») ;
// « en » texte anglais ; « bd » et « bd0 » texte mêlant français et anglais (phrasal verbs ; « bi », « bi0 » avant
// décembre 2026 : une seule voix Gemini) ; « te » et « te0 » texte français aux termes anglais (anglais pour la finance).
// Modes « bd » et « te » : chaque passage lu par la voix Chirp de sa langue, même timbre en français et en anglais
// (VOIX_HD.termes), passages raccordés, voir api/voix.js.
// Depuis le 22 décembre 2026 (coût) : plus de Gemini (modele vide). Les voix Gemini déjà rangées restent servies telles
// quelles (mêmes clés v2) ; tout texte nouveau ou modifié est lu par Chirp 3 HD, voix Orus en français et en anglais
// britannique (VOIX_HD.termes), dans la franchise gratuite mensuelle de Chirp. Remettre « gemini-2.5-pro-tts » rétablit Gemini.

export const VOIX_HD = { version: "v2", modele: "", voix: "Orus", fr: "fr-FR-Chirp3-HD-Orus", en: "en-GB-Chirp3-HD-Charon", termes: { fr: "fr-FR-Chirp3-HD-Orus", en: "en-GB-Chirp3-HD-Orus" } };

// Empreinte rapide sur 53 bits (cyrb53), en base 36
export function empreinte(str, graine = 0) {
  let h1 = 0xdeadbeef ^ graine, h2 = 0x41c6ce57 ^ graine;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export const cleVoix = (mode, texte) => { const t = String(texte == null ? "" : texte); return `${VOIX_HD.version}-${mode}-${empreinte(t)}-${t.length}`; };
