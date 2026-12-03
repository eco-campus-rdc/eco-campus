import { CONTENU, PARTICULES, exempleSimple, exempleATrou, exempleAvec, segmentsExemple } from "./fiches";
import { MODULES_ANGLAIS, NB_Q_FINAL_ANGLAIS, EQUIVALENTS, particulesPour } from "./modules";
import { DESSINS } from "./Dessins";
import { creerDefis, points, etoiles, DUREE_DEFI } from "./Jeux";
import { CFG_ANGLAIS } from "./Anglais";
import { EXAMENS, PARCOURS, ANG, elementsParcours, etatParcours } from "../attest/regles";
import { EXAMENS_FINAUX } from "../parcours/examens";
import { OBJECTIFS } from "../parcours/objectifs";
import { OBJECTIFS_MODULES } from "../parcours/objectifsModules";
import { FORMATIONS } from "../parcours/MesFormations";
import { texteModuleAnglais } from "../audio/lecture";
import { construireDiapos } from "../parcours/diapos";
import { SCHEMAS } from "../fiscal/CodeImpots";

const fiches = CONTENU.flatMap(c => c.fiches);

test("6 modules, 30 phrasal verbs distincts, PV1 gratuit, alignés sur regles.js", () => {
  expect(MODULES_ANGLAIS.map(m => m.id)).toEqual(["PV1", "PV2", "PV3", "PV4", "PV5", "PV6"]);
  expect(ANG).toEqual(MODULES_ANGLAIS.map(m => [m.id, m.titre]));
  expect(MODULES_ANGLAIS.filter(m => m.libre).map(m => m.id)).toEqual(["PV1"]);
  expect(fiches).toHaveLength(30);
  expect(new Set(fiches.map(f => f.v)).size).toBe(30);
  expect(CFG_ANGLAIS).toMatchObject({ id: "ANG", libre: "PV1", jeux: true, diaporama: true });
  expect(CFG_ANGLAIS.cle("PV3")).toBe("PV-PV3");
});

test("chaque fiche : verbe = verbe + particule, exemple mis en valeur, traduction, dessin existant", () => {
  fiches.forEach(f => {
    expect(PARTICULES).toContain(f.part);
    expect(f.v.endsWith(f.part)).toBe(true);
    expect(f.sens).toMatch(/\.$/);
    expect(f.ex).toMatch(/\[[^\]]+\]/);
    expect(f.fr.length).toBeGreaterThan(10);
    expect(DESSINS[f.scene]).toBeTruthy();
    expect(DESSINS[f.scene]()).toBeTruthy();
    // la particule est bien dans la partie mise en valeur et peut être remplacée par un trou
    expect(exempleATrou(f)).toMatch(/___/);
    expect(exempleATrou(f).replace("___", f.part)).toBe(exempleSimple(f.ex));
    expect(segmentsExemple(f.ex).some(s => s.fort)).toBe(true);
  });
  expect(new Set(fiches.map(f => f.scene)).size).toBe(30);
});

test("leçon : essentiel, fiches, tableau, jeu des paires, pièges, références, narration ; schémas connus", () => {
  MODULES_ANGLAIS.forEach(m => {
    expect(m.blocs.map(b => b.kind || b.type)).toEqual(["essentiel", "fiches", "tableau", "memoire", "pieges", "articles"]);
    m.blocs.filter(b => b.type === "schema").forEach(b => expect(SCHEMAS[b.kind]).toBeTruthy());
    expect(m.blocs[3].paires).toHaveLength(5);
    expect(m.narration.length).toBeGreaterThanOrEqual(5);
    expect(texteModuleAnglais(m).length).toBeGreaterThan(m.narration.length);
    expect(OBJECTIFS_MODULES[m.id]).toHaveLength(3);
  });
});

test("QCM de l'examen : 15 par module, 4 choix distincts, bonne réponse en premier, aucun équivalent correct parmi les faux", () => {
  const titres = new Set();
  MODULES_ANGLAIS.forEach(m => {
    expect(m.qcm).toHaveLength(15);
    m.qcm.forEach(q => {
      expect(q.r).toHaveLength(4); expect(new Set(q.r).size).toBe(4); expect(q.b).toBe(0); expect(q.e).toBeTruthy();
      expect(titres.has(q.q)).toBe(false); titres.add(q.q);
    });
    m.fiches.forEach(f => (EQUIVALENTS[f.v] || []).forEach(p => {
      expect(particulesPour(f)).not.toContain(p);
      m.qcm.filter(q => q.q.startsWith("Complétez") && q.e.startsWith(`${f.v} :`)).forEach(q => expect(q.r).not.toContain(p));
    }));
  });
  expect(exempleAvec(fiches[0], "on")).toBe("She got on the taxi at Victoire.");
});

test("jeux : 15 défis par partie (3 par verbe), choix distincts contenant la bonne réponse ; points et étoiles", () => {
  MODULES_ANGLAIS.forEach(m => {
    const d = creerDefis(m.fiches, x => x);
    expect(d).toHaveLength(15);
    expect(d.filter(x => x.type === "image")).toHaveLength(5);
    expect(d.filter(x => x.type === "particule")).toHaveLength(5);
    expect(d.filter(x => x.type === "sens")).toHaveLength(5);
    d.forEach(x => { expect(x.choix).toContain(x.bon); expect(new Set(x.choix).size).toBe(x.choix.length); expect(x.choix.length).toBe(4); });
  });
  expect(points(false, 2, 3)).toBe(0);
  expect(points(true, 0, 1)).toBe(150);
  expect(points(true, DUREE_DEFI, 1)).toBe(100);
  expect(points(true, DUREE_DEFI, 4)).toBe(130);
  expect([etoiles(95), etoiles(75), etoiles(50), etoiles(20)]).toEqual([3, 2, 1, 0]);
});

test("parcours certifiant : examen final de 30 questions tiré des 90 QCM, dans Mes formations, diaporama avec voix anglaise", () => {
  expect(PARCOURS.find(p => p.id === "ANG")).toMatchObject({ certificat: true, court: "Anglais · phrasal verbs" });
  expect(EXAMENS.ANG).toMatchObject({ cle: "PV-FINAL", nbQ: NB_Q_FINAL_ANGLAIS, vue: "angl", progressif: true });
  expect(elementsParcours("ANG", []).map(e => e.cle)).toEqual([...MODULES_ANGLAIS.map(m => `PV-${m.id}`), "PV-FINAL"]);
  expect(EXAMENS_FINAUX.ANG.charger()).toHaveLength(90);
  expect(etatParcours("ANG", [], { scores: { "PV-PV1": { pct: 80 } } }).elements.map(e => e.ouvert).slice(0, 3)).toEqual([true, true, false]);
  expect(FORMATIONS.find(f => f.id === "ANG")).toMatchObject({ libre: "PV1" });
  expect(OBJECTIFS.ANG.competences).toHaveLength(6);
  const d = construireDiapos(MODULES_ANGLAIS[0]).find(x => x.type === "fiches");
  expect(d.etapes).toHaveLength(5);
  expect(d.etapes[0]).toMatchObject({ en: "She got in the taxi at Victoire." });
  expect(d.etapes[0].dit).not.toMatch(/\[/);
});

import { segmentsLangues, lireBilingue, VOCAB } from "./langues";
const marque = t => segmentsLangues(t).map(s => (s.en ? `[${s.t}]` : s.t)).join("");

test("lecture bilingue : les passages anglais sont repérés, le français reste en français", () => {
  expect(marque("Dans un taxi, on dit get in pour monter et get out of pour descendre."))
    .toBe("Dans un taxi, on dit [get in] pour monter et [get out of] pour descendre.");
  expect(marque("Module 1 : Se déplacer : get in, get on, get off, get out of, get to. Monter et descendre d'un taxi."))
    .toBe("Module 1 : Se déplacer : [get in, get on, get off, get out of, get to]. Monter et descendre d'un taxi.");
  expect(marque("Get to signifie arriver quelque part : I got to the office at eight.")).toBe("[Get to] signifie arriver quelque part : [I got to the office at eight.]");
  expect(marque("Une particule (in, on, off, out, up…) change le sens.")).toBe("Une particule ([in, on, off, out, up]…) change le sens.");
  // les mots communs aux deux langues ne suffisent pas à passer en anglais
  expect(segmentsLangues("On prend le bus ou un taxi à Victoire.").every(s => !s.en)).toBe(true);
  expect(segmentsLangues("Elle est montée dans le taxi.").every(s => !s.en)).toBe(true);
  // tous les verbes et exemples du parcours sont reconnus comme de l'anglais
  fiches.forEach(f => { expect(marque(`Exemple : ${f.v}.`)).toBe(`Exemple : [${f.v}.]`); f.v.split(" ").forEach(w => expect(VOCAB.has(w)).toBe(true)); });
});

test("lecture bilingue : chaque passage est lu dans l'ordre avec sa voix, l'annulation arrête la suite", () => {
  const lus = [];
  let fini = false;
  lireBilingue("On dit get on the bus pour monter.", (t, en, suite) => { lus.push([en ? "EN" : "FR", t.trim()]); suite(); return () => {}; }, () => { fini = true; });
  expect(lus).toEqual([["FR", "On dit"], ["EN", "get on the bus"], ["FR", "pour monter."]]);
  expect(fini).toBe(true);
  const lus2 = []; let attente = null;
  const stop = lireBilingue("On dit get in pour monter.", (t, en, suite) => { lus2.push(t); attente = suite; return () => {}; }, () => lus2.push("FIN"));
  stop(); attente();
  expect(lus2).toEqual(["On dit "]);
});

import { ANGLAIS, TEXTES_EN, moduleEnAnglais } from "./english";

test("diaporama tout en anglais : chaque module a sa version anglaise, sans traduction lue", () => {
  MODULES_ANGLAIS.forEach(m => {
    const a = ANGLAIS[m.id];
    expect(a).toBeTruthy();
    expect(a.objectifs).toHaveLength(3);
    expect(Object.keys(a.defs).sort()).toEqual(m.fiches.map(f => f.v).sort());
    Object.values(a.defs).forEach(d => expect(d).toMatch(/^[A-Z].*\.$/));
    // pas de français dans les textes anglais (lettres accentuées), hors mots cités entre guillemets et « pagne »
    const anglais = [a.titre, a.resume, a.essentiel, ...a.objectifs, ...Object.values(a.defs), a.tableau.titre, ...a.tableau.entetes, ...a.tableau.lignes.flat(), ...a.pieges].join(" ");
    expect(anglais.replace(/«[^»]*»/g, "")).not.toMatch(/[àâçéèêëîïôûùü]/i);
    const me = moduleEnAnglais(m);
    expect(me.fiches.map(f => f.ex)).toEqual(m.fiches.map(f => f.ex));
    const d = construireDiapos(me, { parcours: "English · phrasal verbs", objectifs: a.objectifs, textes: TEXTES_EN });
    expect(d.map(x => x.titre)).toEqual(expect.arrayContaining(["Key points", "Common mistakes", "By the end of this module, you will be able to", "Well done!"]));
    const fiche = d.find(x => x.type === "fiches").etapes[0];
    expect(fiche.dit.endsWith(`${m.fiches[0].v}. ${a.defs[m.fiches[0].v]}`)).toBe(true); // précédé du titre de la diapositive
    expect(d[0].etapes[0].dit).toMatch(/^English · phrasal verbs\. Module \d: /);
  });
  // le français reste la langue par défaut
  const fr = construireDiapos(MODULES_ANGLAIS[0]);
  expect(fr.find(x => x.type === "fiches").etapes[0].dit).toMatch(/Elle est montée dans le taxi/);
  expect(fr[fr.length - 1].titre).toBe("Félicitations !");
});
