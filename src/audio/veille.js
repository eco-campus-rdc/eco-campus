import { useEffect, useRef } from "react";

// ══════════════════ LECTURE AUDIO ET MISE EN VEILLE DU TÉLÉPHONE ══════════════════
// La voix off (synthèse vocale du navigateur) s'arrête quand l'écran s'éteint : Android et iOS suspendent la page.
// 1. useEcranAllume(actif) : tant qu'un audio joue, on demande au navigateur de garder l'écran allumé
//    (API Screen Wake Lock : Chrome Android, Safari iOS 16.4+, navigateurs de bureau). Le verrou est rendu
//    automatiquement quand la page est cachée ; on le redemande à son retour si la lecture continue.
// 2. useAuRetour(onCache) : si la page est cachée malgré tout (bouton marche/arrêt, autre application),
//    le lecteur se met en pause au lieu d'avancer « à vide » ; l'apprenant reprend au même endroit.

const verrouDispo = () => typeof navigator !== "undefined" && navigator.wakeLock && typeof navigator.wakeLock.request === "function";

export function useEcranAllume(actif) {
  const verrou = useRef(null), actifRef = useRef(actif);
  actifRef.current = actif;
  useEffect(() => {
    if (!verrouDispo()) return undefined;
    let fini = false;
    const prendre = async () => {
      if (fini || !actifRef.current || verrou.current || document.visibilityState !== "visible") return;
      try {
        const v = await navigator.wakeLock.request("screen");
        if (fini || !actifRef.current) { v.release().catch(() => {}); return; }
        verrou.current = v;
        v.addEventListener && v.addEventListener("release", () => { if (verrou.current === v) verrou.current = null; });
      } catch (e) { /* refusé (batterie faible, onglet en arrière-plan) : la lecture continue sans verrou */ }
    };
    const rendre = () => { const v = verrou.current; verrou.current = null; if (v) v.release().catch(() => {}); };
    const vu = () => { if (document.visibilityState === "visible") prendre(); };
    if (actif) prendre(); else rendre();
    document.addEventListener("visibilitychange", vu);
    return () => { fini = true; document.removeEventListener("visibilitychange", vu); rendre(); };
  }, [actif]);
}

export function useAuRetour(onCache) {
  const ref = useRef(onCache);
  ref.current = onCache;
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const vu = () => { if (document.visibilityState === "hidden" && ref.current) ref.current(); };
    const quitte = () => { if (ref.current) ref.current(); };
    document.addEventListener("visibilitychange", vu);
    window.addEventListener("pagehide", quitte);
    return () => { document.removeEventListener("visibilitychange", vu); window.removeEventListener("pagehide", quitte); };
  }, []);
}
