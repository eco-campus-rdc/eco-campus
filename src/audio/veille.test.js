import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { useEcranAllume, useAuRetour } from "./veille";

global.IS_REACT_ACT_ENVIRONMENT = true;
let etatPage = "visible";
Object.defineProperty(document, "visibilityState", { configurable: true, get: () => etatPage });
const cacher = () => { etatPage = "hidden"; document.dispatchEvent(new Event("visibilitychange")); };
const montrer = () => { etatPage = "visible"; document.dispatchEvent(new Event("visibilitychange")); };

function verrouFactice() {
  const journal = [];
  navigator.wakeLock = { request: jest.fn(async () => { const v = { release: jest.fn(async () => journal.push("rendu")) }; journal.push("pris"); return v; }) };
  return journal;
}
const attendre = () => act(() => new Promise(r => setTimeout(r, 0)));

function Essai({ actif, onCache }) { useEcranAllume(actif); useAuRetour(onCache); return null; }

test("l'écran reste allumé pendant la lecture, le verrou est rendu à l'arrêt et repris au retour", async () => {
  const journal = verrouFactice(), div = document.createElement("div"), root = createRoot(div);
  await act(async () => root.render(<Essai actif={false} />));
  expect(navigator.wakeLock.request).not.toHaveBeenCalled();
  await act(async () => root.render(<Essai actif />)); await attendre();
  expect(journal).toEqual(["pris"]);
  await act(async () => root.render(<Essai actif={false} />)); await attendre();
  expect(journal).toEqual(["pris", "rendu"]);
  // lecture relancée, page cachée puis revenue : le verrou (rendu par le navigateur) est redemandé
  await act(async () => root.render(<Essai actif />)); await attendre();
  expect(navigator.wakeLock.request).toHaveBeenCalledTimes(2);
  await act(async () => { cacher(); montrer(); }); await attendre();
  expect(navigator.wakeLock.request).toHaveBeenCalledTimes(2); // verrou toujours détenu : pas de double demande
  await act(async () => root.unmount()); await attendre();
  expect(journal[journal.length - 1]).toBe("rendu");
});

test("sans API Wake Lock, rien ne casse", async () => {
  delete navigator.wakeLock;
  const div = document.createElement("div"), root = createRoot(div);
  await act(async () => root.render(<Essai actif />));
  await act(async () => root.unmount());
});

test("la page cachée met le lecteur en pause (une fois par mise en veille)", async () => {
  verrouFactice();
  const onCache = jest.fn(), div = document.createElement("div"), root = createRoot(div);
  await act(async () => root.render(<Essai actif onCache={onCache} />));
  await act(async () => { cacher(); });
  expect(onCache).toHaveBeenCalledTimes(1);
  await act(async () => { montrer(); });
  expect(onCache).toHaveBeenCalledTimes(1);
  await act(async () => root.unmount());
  await act(async () => { cacher(); montrer(); });
  expect(onCache).toHaveBeenCalledTimes(1); // plus d'écoute après le démontage
});
