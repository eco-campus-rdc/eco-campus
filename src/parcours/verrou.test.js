// Message « leçon verrouillée » : venu de « Revoir la leçon » (Défi de la semaine) sur un module pas encore accessible
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LeconVerrouillee } from "./ParcoursModules";

const K = { waBg: "#fff", waBd: "#eee", wa: "#c60", t1: "#000", t2: "#333", b1: "#ccc" };
const S2 = { id: "S2", court: "La partie double", titre: "La partie double : journal, grand livre et balance" };
const S1 = { id: "S1", court: "Le cadre" };
const rendu = p => renderToStaticMarkup(<LeconVerrouillee K={K} mod={S2} onFermer={() => {}} {...p} />);

test("leçon réservée aux abonnés : message d'abonnement et bouton d'accès", () => {
  const h = rendu({ abonnement: true, avant: S1, onSub: () => {} });
  expect(h).toContain("La leçon S2 · La partie double est verrouillée");
  expect(h).toContain("fait partie de l&#x27;abonnement");
  expect(h).toMatch(/Obtenir l&#x27;accès|Activer mon accès/);
  expect(h).not.toMatch(/USD|\$|prix|tarif/i);
});

test("leçon pas encore ouverte dans le parcours : indique le module à réussir d'abord", () => {
  const h = rendu({ abonnement: false, avant: S1, onSub: () => {} });
  expect(h).toContain("réussissez d&#x27;abord <b>S1 · Le cadre</b> à 70 %");
  expect(h).not.toContain("abonnement");
  expect(h).not.toMatch(/Obtenir l&#x27;accès|Activer mon accès/);
});
