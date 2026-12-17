import { GROUPES_APPRENANT, GROUPES_ADMIN, GROUPES_FORMATEUR, VUES_APPRENANT, VUES_ADMIN, VUES_FORMATEUR, vuesDe, normaliserVue, groupeDe, badgeGroupe } from "./navigation";

test("aucun écran n'apparaît dans deux rubriques", () => {
  for (const G of [GROUPES_APPRENANT, GROUPES_ADMIN]) {
    const v = vuesDe(G);
    expect(new Set(v).size).toBe(v.length);
    expect(new Set(G.map(g => g.k)).size).toBe(G.length);
    expect(new Set(G.map(g => g.label)).size).toBe(G.length);
    G.forEach(g => expect(g.vues.length).toBeGreaterThan(0));
  }
  expect(new Set(VUES_APPRENANT).size).toBe(VUES_APPRENANT.length);
  expect(new Set(VUES_ADMIN).size).toBe(VUES_ADMIN.length);
});

test("tous les écrans existants restent accessibles", () => {
  // écrans de l'apprenant avant la réorganisation (prog est fusionné dans res)
  ["home", "form", "msg", "pres", "stages", "videos", "ef", "jrn", "cpt", "audio", "parcs", "fisc", "fin", "syc", "banq", "dtrav", "eduf", "psycho", "services", "res", "param", "sugg", "apropos", "tdb"]
    .forEach(v => expect(VUES_APPRENANT).toContain(v));
  // tous les onglets de l'admin (réorganisation en 7 rubriques : rien n'est supprimé)
  ["home", "val", "d", "a", "e", "t", "s", "m", "v", "pr", "st", "dm", "p", "fo", "an", "au", "pl", "ef", "fisc", "fin", "syc", "banq", "dtrav", "eduf", "parcs", "ac", "att", "obs", "essai", "nt", "sg", "msg", "dbl", "rec", "psy", "modeles"]
    .forEach(t => expect(VUES_ADMIN).toContain(t));
  // nouveaux écrans issus de l'ancien « Audit »
  ["bloc", "cx", "mails"].forEach(t => expect(VUES_ADMIN).toContain(t));
  expect(new Set(VUES_ADMIN).size).toBe(VUES_ADMIN.length);
  expect(GROUPES_APPRENANT.length).toBe(6);
  expect(GROUPES_ADMIN.map(g => g.k)).toEqual(["home", "trait", "app", "vente", "com", "cont", "pil"]);
});

test("adresses : alias, vues inconnues et rubriques", () => {
  expect(normaliserVue("prog")).toBe("res");
  expect(normaliserVue("fin")).toBe("fin");
  expect(normaliserVue("n'importe quoi")).toBe("home");
  expect(normaliserVue(null)).toBe("home");
  expect(groupeDe(GROUPES_APPRENANT, "cpt").k).toBe("apprendre");
  expect(groupeDe(GROUPES_APPRENANT, "mods").k).toBe("parcours");
  expect(GROUPES_APPRENANT.find(g => g.k === "parcours").vues[0][0]).toBe("form");
  expect(groupeDe(GROUPES_ADMIN, "dm").k).toBe("trait");
  ["d", "val", "msg", "dm", "sg"].forEach(t => expect(groupeDe(GROUPES_ADMIN, t).k).toBe("trait"));
  expect(groupeDe(GROUPES_ADMIN, "mails").k).toBe("com");
  expect(groupeDe(GROUPES_ADMIN, "paie").k).toBe("cont");
  expect(groupeDe(GROUPES_APPRENANT, "param")).toBe(null);
  expect(badgeGroupe(groupeDe(GROUPES_ADMIN, "d"), { d: 3, a: 0 })).toBe(3);
});

test("formateur : chaque écran une seule fois, rien de l'ancien menu perdu", () => {
  expect(new Set(VUES_FORMATEUR).size).toBe(VUES_FORMATEUR.length);
  ["home", "groupe", "mods", "vids", "pres", "docs", "corr", "fmsg", "stats", "ef", "fisc", "fin", "syc", "banq", "recouv", "eduf", "dtrav", "paie", "ethique", "fraude", "mines", "dcom", "gest", "angl", "ifrs", "sysn1", "parcs", "sugg", "apropos", "param"]
    .forEach(v => expect(VUES_FORMATEUR).toContain(v));
  // ajouts : niveau 2, guide des comptes, modèles Excel, cours audio, tests psychotechniques
  ["sysn2", "cpt", "modeles", "audio", "psycho"].forEach(v => expect(VUES_FORMATEUR).toContain(v));
  expect(GROUPES_FORMATEUR.find(g => g.k === "parc").vues.map(v => v[0])).toEqual(require("./navigation").PARCOURS_ADMIN.map(v => v[0]).filter(k => !["ef", "modeles", "parcs"].includes(k)));
});

test("Modèles Excel : dans les ressources de l'apprenant et dans les parcours de l'administrateur", () => {
  expect(groupeDe(GROUPES_APPRENANT, "modeles").k).toBe("apprendre");
  expect(VUES_ADMIN).toContain("modeles");
});

test("?vue=acces (boutons des e-mails) ouvre la fenêtre d'abonnement, sans être une vue", () => {
  const { ouvreAbonnement, normaliserVue } = require("./navigation");
  expect(ouvreAbonnement("?vue=acces")).toBe(true);
  expect(ouvreAbonnement("?vue=acces&src=lettre")).toBe(true);
  expect(ouvreAbonnement("?vue=paie")).toBe(false);
  expect(ouvreAbonnement("")).toBe(false);
  expect(normaliserVue("acces")).toBe("home");
});
