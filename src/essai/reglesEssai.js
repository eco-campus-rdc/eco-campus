// ══════════════════ ESSAI ET PARRAINAGE : RÈGLES PARTAGÉES (CommonJS) ══════════════════
// Utilisées par l'application (src/essai/essai.js les réexporte) et par la fonction serveur api/filleuls.js.

// depuis : mise en service de l'essai. Les comptes plus anciens n'en bénéficient que par une campagne (aucun message « essai terminé »).
// offre : offre limitée dans le temps { jours, du, au } (ex. 14 jours pour toute inscription entre deux dates).
const ESSAI_DEFAUT = { actif: true, jours: 7, bonusParrain: 7, recompenseJours: 30, campagne: null, depuis: "2026-11-20T00:00:00Z", offre: null };
const JOUR = 86400000;
const lireConfigEssai = c => {
  const x = { ...ESSAI_DEFAUT, ...(c || {}) };
  const n = (v, d, max) => { const k = Math.round(Number(v)); return k >= 0 && k <= max ? k : d; };
  return { actif: x.actif !== false, jours: n(x.jours, 7, 60), bonusParrain: n(x.bonusParrain, 7, 60), recompenseJours: n(x.recompenseJours, 30, 365), campagne: x.campagne || null, depuis: x.depuis || ESSAI_DEFAUT.depuis, offre: lireOffre(x.offre) };
};

// Offre limitée : valide si jours entre 1 et 60 et période du < au (au : fin exclue). Sinon null.
function lireOffre(o) {
  if (!o || typeof o !== "object") return null;
  const jours = Math.round(Number(o.jours)), du = dateEnMs(o.du), au = dateEnMs(o.au);
  if (!(jours >= 1 && jours <= 60) || !du || !au || au <= du) return null;
  return { jours, du: new Date(du).toISOString(), au: new Date(au).toISOString() };
}
// Offre ouverte à cet instant (pour l'afficher sur l'accueil et à l'inscription)
const offreOuverte = (cfg, maintenant = Date.now()) => {
  const o = lireConfigEssai(cfg).offre;
  // Une offre qui ne dépasse pas l'essai normal n'apporte rien : elle n'est ni affichée ni appliquée
  return o && lireConfigEssai(cfg).actif && o.jours > lireConfigEssai(cfg).jours && maintenant >= dateEnMs(o.du) && maintenant < dateEnMs(o.au) ? o : null;
};

// « 3/10/2026 » (inscription) ou ISO → horodatage
function dateEnMs(v) {
  if (!v) return null;
  if (typeof v === "number") return v;
  const m = String(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
  const t = Date.parse(v);
  return isNaN(t) ? null : t;
}

/**
 * État de l'essai d'un compte.
 * @param {{ creeLe: number|string, parrainUid?: string, cfg?: object, maintenant?: number }} p
 * @returns {{ actif, debut, fin, jours, joursRestants, enCours, termine, parrainBonus }}
 */
function etatEssai({ creeLe, parrainUid, cfg, maintenant = Date.now() }) {
  const c = lireConfigEssai(cfg), cree = dateEnMs(creeLe), camp = dateEnMs(c.campagne);
  const bonus = parrainUid ? c.bonusParrain : 0;
  let jours = c.jours + bonus;
  if (!c.actif || !cree || (jours <= 0 && !c.offre)) return { actif: false, debut: null, fin: null, jours, joursRestants: 0, enCours: false, termine: false, parrainBonus: !!parrainUid, offre: false };
  const parCampagne = camp && camp <= maintenant && camp > cree;
  const inactif = { actif: false, debut: null, fin: null, jours, joursRestants: 0, enCours: false, termine: false, parrainBonus: !!parrainUid, offre: false };
  if (!parCampagne && cree < dateEnMs(c.depuis)) return inactif; // compte antérieur à l'essai, hors campagne
  const debut = parCampagne ? camp : cree;
  // Offre limitée : un compte créé (ou une campagne lancée) pendant l'offre garde sa durée, même après la fin de l'offre
  const o = c.offre, parOffre = !!o && debut >= dateEnMs(o.du) && debut < dateEnMs(o.au) && o.jours > c.jours;
  if (parOffre) jours = o.jours + bonus;
  if (jours <= 0) return inactif;
  const fin = debut + jours * JOUR;
  const enCours = maintenant >= debut && maintenant < fin;
  return { actif: true, debut, fin, jours, joursRestants: enCours ? Math.ceil((fin - maintenant) / JOUR) : 0, enCours, termine: maintenant >= fin, parrainBonus: !!parrainUid, offre: parOffre };
}

// ── « Mes filleuls » : ce que le parrain voit de ses filleuls (api/filleuls.js) ──
// Données limitées : prénom et initiale du nom, mois d'inscription, statut. Ni e-mail, ni téléphone, ni notes.
const nomAffiche = nom => {
  const m = String(nom || "").trim().split(/\s+/).filter(Boolean);
  if (!m.length) return "Un ami";
  const p = m[0].charAt(0).toUpperCase() + m[0].slice(1).toLowerCase();
  return m[1] ? `${p} ${m[1].charAt(0).toUpperCase()}.` : p;
};
const estAbonne = (u, maintenant) => u.abonnement === "actif" && (dateEnMs(u.dateExpiration) || 0) > maintenant;
/**
 * Filleuls d'un parrain, du plus récent au plus ancien, et totaux.
 * statut : « recompense » (abonné, récompense versée au parrain) | « abonne » | « essai » | « inscrit »
 */
function resumeFilleuls(filleuls, cfg, maintenant = Date.now()) {
  const c = lireConfigEssai(cfg);
  const liste = (filleuls || []).map(u => {
    const ess = etatEssai({ creeLe: u.createdAt, parrainUid: u.parrainUid, cfg: c, maintenant });
    const abonne = estAbonne(u, maintenant);
    const statut = u.parrainRecompense ? "recompense" : abonne ? "abonne" : ess.enCours ? "essai" : "inscrit";
    return { nom: nomAffiche(u.nom), inscritLe: dateEnMs(u.createdAt), statut, joursEssai: ess.enCours ? ess.joursRestants : 0, recompenseLe: u.parrainRecompense || null };
  }).sort((a, b) => (b.inscritLe || 0) - (a.inscritLe || 0));
  const n = s => liste.filter(x => x.statut === s).length;
  return { filleuls: liste, totaux: { inscrits: liste.length, enEssai: n("essai"), abonnes: n("abonne") + n("recompense"), recompenses: n("recompense") }, recompenseJours: c.recompenseJours, bonusParrain: c.bonusParrain, jours: c.jours };
}

module.exports = { ESSAI_DEFAUT, JOUR, lireConfigEssai, lireOffre, offreOuverte, dateEnMs, etatEssai, nomAffiche, resumeFilleuls };
