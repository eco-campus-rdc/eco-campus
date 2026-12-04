import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Perso, VieContext, geste } from "./Perso";

test("geste() enchaîne les poses en douceur, puis garde la pose atteinte", () => {
  const e = [[0, "bas"], [3, "pointe"], [7, "bas"]];
  expect(geste(1, e)).toBe("bas");
  expect(geste(3.3, e)).toEqual({ de: "bas", vers: "pointe", p: expect.any(Number) });
  expect(geste(5, e)).toBe("pointe");
  expect(geste(9, e)).toBe("bas");
});

test("le personnage se dessine sans horloge (dessin fixe) comme dans un lecteur animé", () => {
  const fixe = renderToStaticMarkup(<svg><Perso x={50} y={180} expr="content" bras="pointe" foulard="#FDE047" parle /></svg>);
  expect(fixe).toContain("pattern"); // robe en wax
  const vivant = renderToStaticMarkup(<svg><VieContext.Provider value={{ h: 1.3 }}><Perso x={50} y={180} bras={{ de: "bas", vers: "leve", p: 0.5 }} parle marche={2} /></VieContext.Provider></svg>);
  expect(vivant).toContain("<g");
  expect(vivant).not.toContain("NaN");
});
