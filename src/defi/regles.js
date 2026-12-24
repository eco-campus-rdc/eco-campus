// ══════════════ DÉFI DE LA SEMAINE : RÈGLES COMMUNES ══════════════
// Fichier CommonJS partagé par l'application et la fonction serveur api/defi.js (tirage, chrono, points, série).
// - Une semaine va du lundi 00:00 au dimanche 23:59, heure de Kinshasa (UTC+1). Clé : « 2026-W52 » (semaine ISO).
// - Chaque semaine : un thème (un parcours), 10 questions tirées de ses QCM (une par module, à tour de rôle),
//   propositions mélangées. Le tirage dépend seulement de la semaine, du thème et des questions écartées par
//   l'administrateur : tous les participants ont le même défi. Il est figé au premier participant.
// - 5 minutes, une seule tentative ; classement : score, puis temps le plus court.

const NB_QUESTIONS = 10;
const DUREE = 300;          // secondes de jeu
const GRACE = 30;           // délai d'envoi toléré après la fin du chrono (réseau lent)
const DECALAGE = 3600000;   // Kinshasa : UTC+1, sans heure d'été
const SERIES = [4, 8, 12];  // badges de série (semaines d'affilée)
const TOP = 10;

// Ordre de rotation des thèmes (une semaine chacun), modifiable semaine par semaine dans Admin › Défis
const ROTATION = ["FISC", "SYS-N1", "PAIE", "APF", "COMM", "EDUF", "BANQUE", "DTRAV", "FIN", "RECOUV", "IFRS", "ETHIQ", "SYCEBNL", "FRAUDE", "GEST", "ANG", "MINES"];

// ── Semaines ──
function semaineDe(date = new Date()) {
  const k = new Date(new Date(date).getTime() + DECALAGE); // heure de Kinshasa, lue en UTC
  const j = new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()));
  const jour = j.getUTCDay() || 7;
  j.setUTCDate(j.getUTCDate() + 4 - jour); // jeudi de la semaine ISO
  const an = j.getUTCFullYear();
  const n = Math.ceil(((j - Date.UTC(an, 0, 1)) / 86400000 + 1) / 7);
  return `${an}-W${String(n).padStart(2, "0")}`;
}
// Lundi 00:00 (heure de Kinshasa) de la semaine, en instant UTC
function debutSemaine(semaine) {
  const m = /^(\d{4})-W(\d{2})$/.exec(String(semaine || ""));
  if (!m) return null;
  const an = +m[1], n = +m[2];
  const j4 = new Date(Date.UTC(an, 0, 4));
  const lundi1 = Date.UTC(an, 0, 4) - ((j4.getUTCDay() || 7) - 1) * 86400000;
  return new Date(lundi1 + (n - 1) * 7 * 86400000 - DECALAGE);
}
const finSemaine = s => new Date(debutSemaine(s).getTime() + 7 * 86400000);
const semaineValide = s => !!debutSemaine(s) && semaineDe(debutSemaine(s)) === s;
const decalerSemaine = (s, n) => semaineDe(new Date(debutSemaine(s).getTime() + n * 7 * 86400000 + 3 * 86400000));
// Mois du défi (celui du lundi de la semaine) : « 2027-01 »
const moisDe = s => { const d = new Date(debutSemaine(s).getTime() + DECALAGE); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
const ANCRE = "2026-W52"; // première semaine du défi (21 au 27/12/2026) : FISC, puis la rotation
const themeParDefaut = s => { const n = Math.round((debutSemaine(s) - debutSemaine(ANCRE)) / (7 * 86400000)); return ROTATION[((n % ROTATION.length) + ROTATION.length) % ROTATION.length]; };

// ── Hasard reproductible ──
function graine(txt) { let h = 2166136261; for (const c of String(txt)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function aleatoire(txt) { let a = graine(txt); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function melanger(t, rnd) { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Propositions mélangées, identiques pour tous les participants (la bonne réponse change de place)
function preparer(q, semaine) {
  const ordre = melanger(q.r.map((_, i) => i), aleatoire(`${semaine}|${q.id}|r`));
  return { ...q, r: ordre.map(i => q.r[i]), b: ordre.indexOf(q.b) };
}

// 10 questions du thème : modules dans un ordre tiré au sort, une question par module à tour de rôle
function tirer(theme, semaine, exclus = []) {
  if (!theme || !Array.isArray(theme.questions)) return [];
  const ex = new Set(exclus || []);
  const rnd = aleatoire(`${semaine}|${theme.id}`);
  const parModule = {};
  for (const q of theme.questions) if (!ex.has(q.id)) (parModule[q.m] = parModule[q.m] || []).push(q);
  const files = melanger(Object.keys(parModule), rnd).map(m => melanger(parModule[m], rnd));
  const choix = [];
  for (let tour = 0; choix.length < NB_QUESTIONS && files.some(f => f.length > tour); tour++)
    for (const f of files) if (f[tour] && choix.length < NB_QUESTIONS) choix.push(f[tour]);
  return choix.map(q => preparer(q, semaine));
}
// Deux questions d'essai pour la page publique : module en accès libre, hors des 10 du défi
function exemples(theme, semaine, ids = []) {
  if (!theme) return [];
  const pris = new Set(ids);
  const libres = theme.questions.filter(q => q.libre && !pris.has(q.id));
  return melanger(libres.length >= 2 ? libres : theme.questions.filter(q => !pris.has(q.id)), aleatoire(`${semaine}|essai`)).slice(0, 2).map(q => preparer(q, semaine));
}
// Questions envoyées au joueur : sans la bonne réponse ni l'explication
const sansReponse = q => ({ id: q.id, q: q.q, r: q.r });

// ── Résultat ──
function noter(questions, reponses) {
  const rep = Array.isArray(reponses) ? reponses : [];
  return questions.reduce((n, q, i) => n + (Number.isInteger(rep[i]) && rep[i] === q.b ? 1 : 0), 0);
}
// Durée retenue (secondes) et validité : au-delà de 5 min + 30 s, la copie arrive hors délai et vaut 0
function chrono(debutMs, finMs) {
  const s = Math.max(1, Math.round((finMs - debutMs) / 1000));
  return { duree: Math.min(s, DUREE), horsDelai: s > DUREE + GRACE };
}
// Clés de classement (un seul champ trié : pas d'index composé) : score puis rapidité
const cleSemaine = (score, duree) => score * 1000 + (999 - Math.min(Math.max(0, duree), 999));
const cleMois = (points, duree) => points * 100000 + (99999 - Math.min(Math.max(0, duree), 99999));

// Série : semaines d'affilée avec une participation terminée
function nouvelleSerie(joueur, semaine) {
  const j = joueur || {};
  if (j.derniere === semaine) return j.serie || 1;
  return j.derniere && decalerSemaine(j.derniere, 1) === semaine ? (j.serie || 0) + 1 : 1;
}
// Série affichée : elle reste en cours tant que la semaine suivante n'est pas terminée sans participation
function serieEnCours(joueur, semaine) {
  const j = joueur || {};
  if (!j.derniere) return 0;
  return j.derniere === semaine || decalerSemaine(j.derniere, 1) === semaine ? (j.serie || 0) : 0;
}

// Nom public : prénom et initiale (« Gédéon N. »), jamais le nom complet
function nomPublic(nom) {
  const mots = String(nom || "").trim().split(/\s+/).filter(Boolean).map(m => m.charAt(0).toUpperCase() + m.slice(1).toLowerCase());
  if (!mots.length) return "Participant";
  return mots.length === 1 ? mots[0] : `${mots[0]} ${mots[mots.length - 1].charAt(0)}.`;
}

// Badges du défi (fiche defiJoueurs/{uid})
const BADGES = [
  { k: "premier", ico: "flame", t: "Premier défi", d: "Un premier défi relevé" },
  { k: "serie4", ico: "calendar-check", t: "4 semaines d'affilée", d: "Série de 4 défis" },
  { k: "serie8", ico: "calendar-star", t: "8 semaines d'affilée", d: "Série de 8 défis" },
  { k: "serie12", ico: "crown", t: "12 semaines d'affilée", d: "Série de 12 défis" },
  { k: "parfait", ico: "star", t: "Score parfait", d: "10 / 10 à un défi" },
  { k: "top10", ico: "trophy", t: "Top 10 de la semaine", d: "Dans les 10 premiers d'une semaine" },
  { k: "champion", ico: "award", t: "Champion du mois", d: "Premier du classement d'un mois" },
];
function badgesGagnes({ serie = 0, score = 0, participations = 0 } = {}) {
  const b = [];
  if (participations >= 1) b.push("premier");
  for (const n of SERIES) if (serie >= n) b.push(`serie${n}`);
  if (score === NB_QUESTIONS) b.push("parfait");
  return b;
}

// ── Statistiques ──
// Entonnoir de la page publique (visiteurs) et provenance des ouvertures de la page du défi (inscrits)
const EVENEMENTS = ["visite", "essai", "clic_inscription"];
const SOURCES = ["accueil", "menu", "notification", "banniere", "lien"];
// Jour (AAAA-MM-JJ) à Kinshasa, comme les clés de temps/{uid}.j
const jourKinshasa = (d = new Date()) => new Date(new Date(d).getTime() + DECALAGE).toISOString().slice(0, 10);
// Jours sans activité avant le défi : dernier jour de temps de formation avant aujourd'hui (null si aucun)
function joursInactif(temps, maintenant = new Date()) {
  const auj = jourKinshasa(maintenant);
  const jours = Object.keys((temps && temps.j) || {}).filter(k => k < auj && temps.j[k] > 0).sort();
  if (!jours.length) return null;
  return Math.round((Date.parse(auj) - Date.parse(jours[jours.length - 1])) / 86400000);
}
const INACTIF = 14; // « revenu grâce au défi » : au moins 14 jours sans activité avant de jouer

const fmtDuree = s => (s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s` : `${s} s`);

module.exports = {
  NB_QUESTIONS, DUREE, GRACE, ROTATION, SERIES, TOP, BADGES, ANCRE,
  semaineDe, debutSemaine, finSemaine, semaineValide, decalerSemaine, moisDe, themeParDefaut,
  aleatoire, preparer, tirer, exemples, sansReponse, noter, chrono, cleSemaine, cleMois,
  nouvelleSerie, serieEnCours, nomPublic, badgesGagnes, fmtDuree,
  EVENEMENTS, SOURCES, INACTIF, jourKinshasa, joursInactif,
};
