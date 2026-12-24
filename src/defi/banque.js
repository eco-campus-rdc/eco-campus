// ══════════════ DÉFI DE LA SEMAINE : BANQUE DE QUESTIONS ══════════════
// Les QCM de chaque parcours (un thème = un parcours), avec le module d'origine pour « Revoir la leçon ».
// Copiée dans api/_defi-banque.json pour le serveur (banque.test.js vérifie qu'elle suit le contenu des cours).
import { MODULES_DT } from "../travail/modules";
import { MODULES_PAIE } from "../paie/modules";
import { MODULES_ETH } from "../ethique/modules";
import { MODULES_FRAUDE } from "../fraude/modules";
import { MODULES_MINES } from "../mines/modules";
import { MODULES_COMMERCE } from "../commerce/modules";
import { MODULES_GESTION } from "../gestion/modules";
import { MODULES_ANGLAIS } from "../anglais/modules";
import { MODULES_ANGLAIS_FIN } from "../anglaisfin/modules";
import { MODULES_IFRS } from "../ifrs/modules";
import { MODULES_SYS1 } from "../syscohada/modules";
import { MODULES_FISC } from "../fiscal/modules";
import { MODULES_FIN } from "../finance/modules";
import { MODULES_SYC } from "../sycebnl/modules";
import { MODULES_BQ } from "../banque/modules";
import { MODULES_RECOUV } from "../recouvrement/modules";
import { MODULES_EDUF } from "../eduf/modules";
import { PARCOURS, EXAMENS, elementsParcours } from "../attest/regles";

const SOURCES = {
  "SYS-N1": MODULES_SYS1, FISC: MODULES_FISC, FIN: MODULES_FIN, SYCEBNL: MODULES_SYC, BANQUE: MODULES_BQ, RECOUV: MODULES_RECOUV,
  EDUF: MODULES_EDUF, DTRAV: MODULES_DT, PAIE: MODULES_PAIE, ETHIQ: MODULES_ETH, FRAUDE: MODULES_FRAUDE, MINES: MODULES_MINES,
  IFRS: MODULES_IFRS, COMM: MODULES_COMMERCE, GEST: MODULES_GESTION, ANG: MODULES_ANGLAIS, APF: MODULES_ANGLAIS_FIN,
};
const texte = v => String(v == null ? "" : v).trim();

export function construireBanque() {
  const themes = {};
  for (const [id, modules] of Object.entries(SOURCES)) {
    const p = PARCOURS.find(x => x.id === id);
    const elements = elementsParcours(id, []);
    const cleDe = mid => (elements.find(e => e.cle === mid || e.cle.split("-").pop() === mid) || {}).cle || null;
    const questions = [];
    for (const m of modules) {
      (m.qcm || []).forEach((q, i) => {
        const r = (q.r || []).map(texte);
        if (!texte(q.q) || r.length < 2 || r.some(x => !x) || !Number.isInteger(q.b) || q.b < 0 || q.b >= r.length) return;
        questions.push({ id: `${m.id}-${i}`, m: m.id, mt: `${m.id} · ${texte(m.titre)}`, cle: cleDe(m.id), libre: !!m.libre, q: texte(q.q), r, b: q.b, e: texte(q.e) });
      });
    }
    themes[id] = { id, titre: p ? (p.court || p.titre) : id, vue: EXAMENS[id] ? EXAMENS[id].vue : null, questions };
  }
  return { themes };
}
