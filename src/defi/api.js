// Défi de la semaine : appels à /api/defi (voir api/defi.js)
import { getAuth } from "firebase/auth";
import { SITE_URL } from "../site";

let publicMemo = null;
// Défi public (thème, classements, questions d'essai) : gardé 2 minutes en mémoire
export async function lireDefiPublic(forcer = false) {
  if (!forcer && publicMemo && Date.now() - publicMemo.t < 120000) return publicMemo.v;
  const r = await fetch("/api/defi");
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(j.raison || "Défi indisponible pour le moment.");
  publicMemo = { t: Date.now(), v: j };
  return j;
}

let etatMemo = null;
export async function appelDefi(action = "etat", extra = {}) {
  if (action === "etat" && etatMemo && Date.now() - etatMemo.t < 60000) return etatMemo.v;
  const u = getAuth().currentUser;
  if (!u) throw new Error("Session expirée : reconnectez-vous.");
  const r = await fetch("/api/defi", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await u.getIdToken()}` }, body: JSON.stringify({ action, ...extra }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(j.raison || "Défi indisponible pour le moment.");
  etatMemo = { t: Date.now(), v: j };
  return j;
}
export const oublierEtatDefi = () => { etatMemo = null; };

// Lien partagé : page du défi, origine « defi » (Admin › Défis compte les inscriptions), parrainage de l'apprenant
export const lienDefi = uid => `${SITE_URL.replace(/\/$/, "")}/?vue=defi&src=defi${uid ? `&parrain=${uid}` : ""}`;

// Réponses en cours gardées sur l'appareil (reprise après rechargement de la page)
const cleRep = s => `ec-defi-${s}`;
export const lireReponses = s => { try { const v = JSON.parse(localStorage.getItem(cleRep(s)) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
export const ecrireReponses = (s, rep) => { try { localStorage.setItem(cleRep(s), JSON.stringify(rep)); } catch { /* stockage indisponible */ } };

export const tempsRestant = fin => {
  const ms = Math.max(0, new Date(fin) - Date.now()), h = Math.floor(ms / 3600000), j = Math.floor(h / 24);
  return j >= 1 ? `${j} j ${h % 24} h` : h >= 1 ? `${h} h ${Math.floor(ms / 60000) % 60} min` : `${Math.max(1, Math.floor(ms / 60000))} min`;
};
export const mmss = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
