// ══════════════════ ORIGINE DES INSCRIPTIONS ══════════════════
// D'où viennent les nouveaux inscrits ? Le lien d'arrivée porte une étiquette (?src=facebook, ou ?utm_source=…) ;
// sans étiquette, un lien sorti de Facebook ou d'Instagram se reconnaît à son paramètre fbclid (ajouté par Meta,
// y compris sur les publicités boostées) ou au site d'où vient le visiteur. L'origine est retenue sur l'appareil
// pendant 30 jours, puis enregistrée dans users.origine à la création du compte.
export const ORIGINES = {
  facebook: "Facebook", instagram: "Instagram", whatsapp: "WhatsApp", linkedin: "LinkedIn", tiktok: "TikTok",
  youtube: "YouTube", google: "Google", email: "E-mail", parrainage: "Parrainage", defi: "Défi de la semaine", direct: "Directe", autre: "Autre",
};
export const ORIGINE_VALIDE = /^[a-z0-9-]{2,30}$/;
const CLE = "ec-origine";
const JOURS_RETENUE = 30;

const ALIAS = { fb: "facebook", meta: "facebook", ig: "instagram", wa: "whatsapp", mail: "email", newsletter: "email", brevo: "email", yt: "youtube" };

/** Étiquette normalisée (minuscules, alias) ou null si absente ou invalide. */
export function normaliserOrigine(v) {
  const s = String(v || "").trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (!s) return null;
  const n = ALIAS[s] || s;
  return ORIGINE_VALIDE.test(n) ? n : null;
}

/** Origine déduite de l'adresse d'arrivée (search) et de la page précédente (referrer), ou null. */
export function origineDepuisUrl(search, referrer = "") {
  let p;
  try { p = new URLSearchParams(search || ""); } catch { p = new URLSearchParams(); }
  const explicite = normaliserOrigine(p.get("src") || p.get("utm_source"));
  if (explicite) return explicite;
  if (p.get("fbclid")) return "facebook";
  let hote = "";
  try { hote = new URL(referrer).hostname.toLowerCase(); } catch { return null; }
  if (/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/.test(hote)) return "facebook";
  if (/(^|\.)instagram\.com$/.test(hote)) return "instagram";
  if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(hote)) return "whatsapp";
  if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(hote)) return "linkedin";
  if (/(^|\.)tiktok\.com$/.test(hote)) return "tiktok";
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(hote)) return "youtube";
  if (/(^|\.)google\.[a-z.]+$/.test(hote)) return "google";
  return null;
}

/** Libellé lisible d'une origine enregistrée (« Facebook », « Non suivie » pour les comptes antérieurs au suivi). */
export const libelleOrigine = o => (o ? ORIGINES[o] || o.charAt(0).toUpperCase() + o.slice(1) : "Non suivie");

// ── Mémoire sur l'appareil (localStorage) ──
/** À l'arrivée sur le site : retient l'origine trouvée. Une étiquette nouvelle remplace l'ancienne. */
export function retenirOrigine(search, referrer, maintenant = Date.now()) {
  try {
    const o = origineDepuisUrl(search, referrer);
    if (o) localStorage.setItem(CLE, JSON.stringify({ o, t: maintenant }));
  } catch { /* stockage indisponible */ }
}
/** À l'inscription : origine retenue depuis moins de 30 jours, « parrainage » si un parrain est connu, sinon « direct ». */
export function origineRetenue({ parrain = null, maintenant = Date.now() } = {}) {
  try {
    const r = JSON.parse(localStorage.getItem(CLE) || "null");
    if (r && ORIGINE_VALIDE.test(r.o) && maintenant - r.t < JOURS_RETENUE * 86400000) return r.o;
  } catch { /* stockage indisponible */ }
  return parrain ? "parrainage" : "direct";
}
export function oublierOrigine() { try { localStorage.removeItem(CLE); } catch { /* stockage indisponible */ } }

// ── Lien direct vers l'inscription (publicités, WhatsApp) ──
// ecocampus-rdc.com/?src=facebook&inscription=1 ouvre directement le formulaire d'inscription au lieu de la page d'accueil.
const OUI = ["", "1", "oui", "true"];
/** Vrai si l'adresse demande l'ouverture directe du formulaire d'inscription (?inscription, ?inscription=1, =oui). */
export function inscriptionDemandee(search) {
  let p;
  try { p = new URLSearchParams(search || ""); } catch { return false; }
  return p.has("inscription") && OUI.includes(String(p.get("inscription")).trim().toLowerCase());
}
