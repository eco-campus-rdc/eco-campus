// ══════════════════ NAVIGATION : RUBRIQUES ET SOUS-RUBRIQUES ══════════════════
// Chaque écran (« vue » de l'apprenant, « onglet » de l'admin) appartient à une seule rubrique :
// le menu principal affiche les rubriques, une barre de sous-rubriques affiche leurs écrans.
// Une vue = [clé, icône Tabler, libellé]. navigation.test.js vérifie qu'aucun écran n'apparaît deux fois.

export const GROUPES_APPRENANT = [
  { k: "home", ico: "home-2", label: "Accueil", vues: [["home", "home-2", "Accueil"], ["defi", "flame", "Défi de la semaine"]] },
  // Les formations certifiantes (mêmes noms courts que sur les certificats, voir src/attest/regles.js) précédées de leur
  // page d'accueil ; les outils pratiques et les supports sont dans « Ressources ».
  { k: "parcours", ico: "certificate", label: "Mes formations", court: "Formations", vues: [
    ["form", "layout-grid", "Vue d'ensemble"], ["mods", "book-2", "SYSCOHADA · Niveau 1"], ["dcom", "file-invoice", "Documents commerciaux"], ["jrn", "notebook", "SYSCOHADA · Niveau 2"],
    ["fisc", "receipt-tax", "Fiscalité RDC"], ["fin", "chart-pie", "Finance d'entreprise"], ["banq", "building-bank", "Comptabilité bancaire"], ["recouv", "gavel", "Recouvrement des créances"],
    ["syc", "building-community", "SYCEBNL"], ["dtrav", "scale", "Droit du travail"], ["paie", "receipt", "La paie en RDC"], ["ethique", "compass", "Éthique"], ["fraude", "shield-x", "Fraude et corruption"], ["mines", "pick", "Code minier"], ["ifrs", "world", "IFRS"], ["gest", "building-store", "Administration des entreprises"], ["eduf", "pig-money", "Éducation financière"], ["angl", "language", "Anglais · phrasal verbs"], ["anglf", "file-dollar", "Anglais pour la finance"],
  ] },
  { k: "apprendre", ico: "tools", label: "Ressources", vues: [
    ["ef", "report-money", "Atelier États financiers"], ["cpt", "books", "Guide des comptes"], ["modeles", "file-spreadsheet", "Modèles Excel"], ["audio", "headphones", "Écouter les cours"],
    ["pres", "presentation", "Présentations"], ["videos", "video", "Vidéos"], ["parcs", "trees", "Parcs et sites de la RDC"],
  ] },
  { k: "resultats", ico: "trophy", label: "Mes résultats", court: "Résultats", vues: [["res", "trophy", "Mes résultats"]] },
  { k: "carriere", ico: "briefcase", label: "Carrière", vues: [["stages", "briefcase", "Stages"], ["psycho", "brain", "Tests psychotechniques"]] },
  { k: "echanges", ico: "message-circle", label: "Échanges", vues: [["msg", "message-circle", "Messages"], ["sugg", "bulb", "Suggestions"], ["filleuls", "users-plus", "Mes filleuls"]] },
];
// Accessibles par le profil (Paramètres) et la page À propos, hors menu
// « tdb » : tableau de bord en lecture seule, ouvert depuis l'accueil des observateurs désignés par l'administrateur
export const HORS_MENU_APPRENANT = ["param", "apropos", "services", "tdb"];
// Anciennes adresses (?vue=prog) et liens des notifications déjà envoyées
export const ALIAS_APPRENANT = { prog: "res" };
// Lien direct vers la fenêtre d'abonnement (boutons des e-mails « Renouveler mon accès », « Choisir mon abonnement ») :
// ?vue=acces ouvre la fenêtre par-dessus l'accueil (ce n'est pas une vue)
export const ouvreAbonnement = search => { try { return new URLSearchParams(search || "").get("vue") === "acces"; } catch { return false; } };

// Parcours métier de l'administrateur (affichés en tuiles dans la rubrique « Contenus »)
export const PARCOURS_ADMIN = [
  ["sysn1", "book-2", "SYSCOHADA · Niveau 1"], ["sysn2", "notebook", "SYSCOHADA · Niveau 2"],
  ["ef", "report-money", "États financiers"], ["modeles", "file-spreadsheet", "Modèles Excel"], ["dcom", "file-invoice", "Documents commerciaux"], ["fisc", "receipt-tax", "Code des impôts"], ["fin", "chart-pie", "Finance d'entreprise"],
  ["syc", "building-community", "SYCEBNL"], ["banq", "building-bank", "Comptabilité bancaire"], ["recouv", "gavel", "Recouvrement des créances"], ["dtrav", "scale", "Droit du travail"], ["paie", "receipt", "La paie en RDC"], ["ethique", "compass", "Éthique"], ["fraude", "shield-x", "Fraude et corruption"], ["mines", "pick", "Code minier"], ["ifrs", "world", "IFRS"], ["gest", "building-store", "Administration des entreprises"], ["eduf", "pig-money", "Éducation financière"], ["angl", "language", "Anglais · phrasal verbs"], ["anglf", "file-dollar", "Anglais pour la finance"],
  ["parcs", "trees", "Parcs de la RDC"],
];
// Administrateur : 7 rubriques (« À traiter » regroupe tout ce qui attend une action)
export const GROUPES_ADMIN = [
  { k: "home", ico: "layout-grid", label: "Accueil", vues: [["home", "layout-grid", "Tableau de bord"]] },
  { k: "trait", ico: "inbox", label: "À traiter", vues: [
    ["d", "clock", "Demandes d'accès"], ["val", "checklist", "Contenus à valider"], ["msg", "message-circle", "Messages"],
    ["dm", "building", "Demandes de services"], ["sg", "bulb", "Suggestions"],
  ] },
  { k: "app", ico: "users", label: "Apprenants", vues: [
    ["t", "users", "Tous les inscrits"], ["a", "circle-check", "Actifs"], ["e", "clock-off", "Expirés"],
    ["dbl", "users-group", "Comptes en double"], ["pl", "calendar-check", "Présentiel"],
    ["bloc", "alert-triangle", "Apprenants qui bloquent"], ["cx", "plug-connected", "Connexions"], ["tps", "clock-hour-4", "Temps de formation"],
  ] },
  { k: "vente", ico: "ticket", label: "Ventes et accès", court: "Ventes", vues: [
    ["ac", "ticket", "Tarifs et codes offerts"], ["essai", "gift", "Essai, offre limitée et parrainage"], ["rec", "cash", "Recettes"],
    ["att", "certificate", "Attestations"], ["obs", "eye", "Accès lecture au tableau de bord"],
  ] },
  { k: "com", ico: "speakerphone", label: "Communication", vues: [
    ["an", "speakerphone", "Annonces"], ["nt", "bell", "Notifications et bannière"], ["mails", "mail", "E-mails"], ["defis", "flame", "Défi de la semaine"],
  ] },
  { k: "cont", ico: "books", label: "Contenus", vues: [
    ["m", "book-2", "Modules de cours"], ["pr", "presentation", "Présentations"], ["v", "video", "Vidéos"],
    ["p", "file-text", "PDF"], ["st", "briefcase", "Stages"], ["psy", "brain", "Tests psychotechniques"], ["fo", "school", "Formateurs"],
    ...PARCOURS_ADMIN,
  ] },
  { k: "pil", ico: "chart-bar", label: "Pilotage", vues: [["s", "chart-bar", "Statistiques"], ["au", "shield-check", "Audit"]] },
];
export const HORS_MENU_ADMIN = ["param"];

// Formateur : mêmes rubriques et sous-rubriques que l'administrateur (« Parcours » : aperçu des parcours certifiants)
export const GROUPES_FORMATEUR = [
  { k: "home", ico: "home-2", label: "Accueil", vues: [["home", "home-2", "Tableau de bord"]] },
  { k: "suivi", ico: "users-group", label: "Suivi", vues: [["groupe", "users-group", "Mon groupe"], ["corr", "checkbox", "Corrections"], ["stats", "chart-bar", "Statistiques"]] },
  { k: "contenus", ico: "books", label: "Mes contenus", court: "Contenus", vues: [
    ["mods", "book-2", "Mes modules"], ["vids", "video", "Mes vidéos"], ["pres", "presentation", "Mes slides"], ["docs", "files", "Documents"],
  ] },
  { k: "parc", ico: "route", label: "Parcours", vues: [
    ["sysn1", "book-2", "SYSCOHADA · Niveau 1"], ["sysn2", "notebook", "SYSCOHADA · Niveau 2"], ["dcom", "file-invoice", "Documents commerciaux"],
    ["fisc", "receipt-tax", "Code des impôts"], ["fin", "chart-pie", "Finance d'entreprise"], ["syc", "building-community", "SYCEBNL"],
    ["banq", "building-bank", "Comptabilité bancaire"], ["recouv", "gavel", "Recouvrement des créances"], ["dtrav", "scale", "Droit du travail"], ["paie", "receipt", "La paie en RDC"], ["ethique", "compass", "Éthique"], ["fraude", "shield-x", "Fraude et corruption"], ["mines", "pick", "Code minier"],
    ["ifrs", "world", "IFRS"], ["gest", "building-store", "Administration des entreprises"], ["eduf", "pig-money", "Éducation financière"], ["angl", "language", "Anglais · phrasal verbs"], ["anglf", "file-dollar", "Anglais pour la finance"],
  ] },
  { k: "ress", ico: "tools", label: "Ressources", vues: [
    ["ef", "report-money", "Atelier États financiers"], ["cpt", "books", "Guide des comptes"], ["modeles", "file-spreadsheet", "Modèles Excel"],
    ["audio", "headphones", "Écouter les cours"], ["psycho", "brain", "Tests psychotechniques"], ["parcs", "trees", "Parcs de la RDC"],
  ] },
  { k: "ech", ico: "message-circle", label: "Échanges", vues: [["fmsg", "message-circle", "Messages"], ["sugg", "bulb", "Suggestions"]] },
];
export const HORS_MENU_FORMATEUR = ["param", "apropos"];

export const vuesDe = groupes => groupes.flatMap(g => g.vues.map(v => v[0]));
export const VUES_APPRENANT = [...vuesDe(GROUPES_APPRENANT), ...HORS_MENU_APPRENANT];
export const VUES_ADMIN = [...vuesDe(GROUPES_ADMIN), ...HORS_MENU_ADMIN];
export const VUES_FORMATEUR = [...vuesDe(GROUPES_FORMATEUR), ...HORS_MENU_FORMATEUR];

// Vue demandée (adresse, notification, bannière) → vue existante, l'accueil à défaut
export const normaliserVue = (v, valides = VUES_APPRENANT, alias = ALIAS_APPRENANT) => {
  const x = alias[v] || v;
  return valides.includes(x) ? x : "home";
};
export const groupeDe = (groupes, vue) => groupes.find(g => g.vues.some(x => x[0] === vue)) || null;
// Pastille d'une rubrique : somme des pastilles de ses écrans (seuls les écrans « à traiter » en ont)
export const badgeGroupe = (g, badges = {}) => g.vues.reduce((s, [k]) => s + (badges[k] || 0), 0);
