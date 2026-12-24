// ══════════════ ATTESTATION : DOCUMENT PDF ══════════════
// Généré dans le navigateur à partir de l'attestation délivrée par le serveur (attestations/{numero}).
// jsPDF et le générateur de QR code sont chargés à la demande (cdnjs) ; sans QR code, le lien reste imprimé.
import { doc, getDoc } from "firebase/firestore";
import { SITE_LABEL } from "../site";
import { TEMPS_MIN_CERTIF } from "./regles";
import { duree } from "../temps/suivi";

const charger = (src, test) => new Promise((ok, ko) => {
  if (test()) return ok(test());
  const s = document.createElement("script");
  s.src = src; s.onload = () => (test() ? ok(test()) : ko(new Error("chargement")));
  s.onerror = () => ko(new Error("Impossible de charger le générateur PDF. Vérifiez votre connexion."));
  document.head.appendChild(s);
});
const jsPDFdispo = () => charger("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", () => window.jspdf && window.jspdf.jsPDF);
const qrDispo = () => charger("https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js", () => window.qrcode);

// Sceau d'Éco-Campus (public/sceau.png), chargé en image intégrée ; sans réseau, l'attestation est produite sans sceau
export async function chargerImage(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const blob = await r.blob();
    return await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => ok(null); f.readAsDataURL(blob); });
  } catch (e) { return null; }
}

export const chargerSceau = (url = "/sceau.png") => chargerImage(url);

// Signature de la Direction : image PNG (data URL) dans config/signature, importée par l'administrateur.
// Gardée hors du dépôt et hors des fichiers publics ; lisible par les seuls utilisateurs connectés. Sans elle : ligne vide.
export const SIGNATURE_MAX = 400 * 1024;
export async function chargerSignature(db) {
  if (!db) return null;
  try { const s = await getDoc(doc(db, "config", "signature")); const im = s.exists() && s.data().image; return typeof im === "string" && im.startsWith("data:image/png;base64,") ? im : null; }
  catch (e) { return null; }
}

// Temps effectif figé à la délivrance (api/attestation.js) : imprimé à partir de 30 minutes ;
// « depuis le 24/12/2026 » si l'apprenant était inscrit avant la mise en service du suivi du temps.
export function texteTempsEffectif(a) {
  if (!a || typeof a.tempsEffectif !== "number" || a.tempsEffectif < TEMPS_MIN_CERTIF) return null;
  const depuis = a.tempsDepuis && a.debut && String(a.debut).slice(0, 10) < a.tempsDepuis ? ` (depuis le ${dateFr(a.tempsDepuis)})` : "";
  return `${duree(a.tempsEffectif)}${depuis}`;
}

export const lienVerification = numero => `${window.location.origin}/?attestation=${encodeURIComponent(numero)}`;
const dateFr = iso => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—");

// Signature manuscrite de la Direction (config/signature, encre bleue sur fond transparent), posée sur la ligne
function signer(d, signature, sx, yLigne, l = 38) {
  if (!signature) return;
  const h = l * 0.714;
  try { d.addImage(signature, "PNG", sx - l / 2 + 3, yLigne - h + 1.5, l, h, "signature", "FAST"); } catch (e) { /* facultative */ }
}

// Fond blanc et filet or sous le QR code (lisible sur le fond ivoire à motif)
function cadreQR(d, x, y, t) { d.setFillColor(255, 255, 255); d.setDrawColor(...OR); d.setLineWidth(0.3); d.roundedRect(x - 2, y - 2, t + 4, t + 4, 1.5, 1.5, "FD"); }

// QR code dessiné en carrés vectoriels (net à l'impression)
function dessinerQR(d, qrcode, texte, x, y, taille) {
  const q = qrcode(0, "M");
  q.addData(texte); q.make();
  const n = q.getModuleCount(), c = taille / n;
  d.setFillColor(20, 20, 20);
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) d.rect(x + k * c, y + r * c, c + 0.02, c + 0.02, "F");
}

// Nom en casse soignée quand il a été saisi tout en minuscules ou tout en majuscules (« gedeon nkuli » → « Gedeon Nkuli »)
export const nomAffiche = nom => {
  const n = String(nom || "").trim().replace(/\s+/g, " ");
  if (!n || (n !== n.toLowerCase() && n !== n.toUpperCase())) return n || "—";
  return n.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, sep, l) => sep + l.toUpperCase());
};

// ── Décor commun aux deux pages : fond ivoire, filigrane kuba, emblème et cadre sobre (deux filets) ──
const MARINE = [10, 42, 92], OR = [218, 168, 84], OR_FONCE = [183, 121, 31];
function losange(d, x, y, r, style) { d.lines([[r, r], [-r, r], [-r, -r], [r, -r]], x, y - r, [1, 1], style, true); }
function decor(d, { filigrane, logo, logoY = 16, logoL = 50 }) {
  const W = 297, H = 210;
  // Fond ivoire pleine page
  d.setFillColor(251, 248, 240); d.rect(0, 0, W, H, "F");
  // Filigrane kuba (losanges très clairs) à l'intérieur du cadre
  d.setDrawColor(236, 226, 203); d.setLineWidth(0.25); d.setFillColor(232, 219, 190);
  for (let y = 18; y < H - 14; y += 11) for (let x = 18 + (Math.round((y - 18) / 11) % 2) * 5.5; x < W - 14; x += 11) { losange(d, x, y, 3.6, "S"); d.circle(x, y, 0.5, "F"); }
  // Cadre sobre : filet bleu marine et filet or fin, sans ornement
  d.setDrawColor(...MARINE); d.setLineWidth(0.8); d.rect(9, 9, W - 18, H - 18);
  d.setDrawColor(...OR); d.setLineWidth(0.35); d.rect(11.5, 11.5, W - 23, H - 23);
  // Emblème en filigrane au centre
  if (filigrane) { try { d.addImage(filigrane, "PNG", W / 2 - 50, 62, 100, 80, "filigrane", "FAST"); } catch (e) { /* facultatif */ } }
  if (logo) { try { d.addImage(logo, "PNG", W / 2 - logoL / 2, logoY, logoL, logoL * 160 / 689, "logo", "FAST"); } catch (e) { /* facultatif */ } }
}
// Filet or avec losange central (sous les titres)
function filetOrne(d, C, y, demi = 50) {
  d.setDrawColor(...OR); d.setLineWidth(0.6); d.line(C - demi, y, C - 5, y); d.line(C + 5, y, C + demi, y);
  d.setFillColor(...OR_FONCE); losange(d, C, y, 2.2, "F");
}

export async function telechargerAttestation(a, db) {
  const jsPDF = await jsPDFdispo();
  let qrcode = null;
  try { qrcode = await qrDispo(); } catch (e) { qrcode = null; }
  const [sceau, logo, filigrane, signature] = await Promise.all([chargerSceau(), chargerImage("/logo.png"), chargerImage("/certif-filigrane.png"), chargerSignature(db)]);
  const nom = nomAffiche(a.nom);
  const reussite = a.type === "reussite", lien = lienVerification(a.numero);
  const certificat = reussite && !!a.certificat;
  const d = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
  const C = 148.5;
  decor(d, { filigrane, logo, logoY: 19, logoL: 48 });

  d.setTextColor(...MARINE); d.setFont("times", "bold"); d.setFontSize(29);
  d.text(certificat ? "CERTIFICAT DE RÉUSSITE" : reussite ? "ATTESTATION DE RÉUSSITE" : "ATTESTATION DE SUIVI DE FORMATION", C, 44, { align: "center" });
  filetOrne(d, C, 49, 56);
  d.setFont("helvetica", "normal"); d.setFontSize(9); d.setTextColor(120, 110, 90);
  d.text(`N° ${a.numero}`, C, 55, { align: "center" });

  d.setFontSize(12.5); d.setTextColor(80, 80, 80);
  // Toujours « Éco-Campus RDC » : les attestations déjà délivrées portent encore l'ancien organisme dans leur fiche.
  d.text("Éco-Campus RDC atteste que", C, 64, { align: "center" });
  d.setFont("times", "bolditalic"); d.setFontSize(30); d.setTextColor(...MARINE);
  d.text(nom, C, 77, { align: "center" });
  const ln = Math.min(Math.max(d.getTextWidth(nom) / 2 + 12, 40), 120);
  d.setDrawColor(...OR); d.setLineWidth(0.4); d.line(C - ln, 80.5, C + ln, 80.5);
  d.setFont("helvetica", "normal"); d.setFontSize(12); d.setTextColor(80, 80, 80);
  d.text(reussite ? "a suivi et réussi le parcours de formation" : "a suivi l'intégralité du parcours de formation", C, 88, { align: "center" });
  d.setFont("helvetica", "bold"); d.setFontSize(14.5); d.setTextColor(...MARINE);
  d.text(a.parcoursTitre || "", C, 96, { align: "center", maxWidth: 250 });
  d.setFont("helvetica", "normal"); d.setFontSize(11.5); d.setTextColor(60, 60, 60);
  if (reussite) {
    const t1 = `avec une moyenne de ${a.moyenne} %`, t2 = a.mention ? `  —  mention ${a.mention}` : "";
    d.setFont("helvetica", "normal"); const w1 = d.getTextWidth(t1); d.setFont("helvetica", "bold"); const w2 = d.getTextWidth(t2);
    const x0 = C - (w1 + w2) / 2;
    d.setFont("helvetica", "normal"); d.setTextColor(60, 60, 60); d.text(t1, x0, 104);
    if (t2) { d.setFont("helvetica", "bold"); d.setTextColor(...OR_FONCE); d.text(t2, x0 + w1, 104); }
  } else if (a.moyenne != null) d.text(`Score moyen obtenu : ${a.moyenne} %`, C, 104, { align: "center" });
  d.setFont("helvetica", "normal"); d.setFontSize(9.5); d.setTextColor(100, 100, 100);
  const te = texteTempsEffectif(a);
  d.text(`Volume horaire indicatif : ${a.heures} h${te ? `  ·  Temps effectif : ${te}` : ""}  ·  Période : du ${dateFr(a.debut)} au ${dateFr(a.fin)}`, C, 110.5, { align: "center", maxWidth: 255 });

  // Éléments du parcours (deux colonnes au-delà de 6)
  const E = a.elements || [], deux = E.length > 6, lignes = deux ? Math.ceil(E.length / 2) : E.length;
  const pas = 4.6, nl = Math.min(lignes, 7);
  if (E.length) {
    d.setFillColor(255, 255, 255); d.setDrawColor(...OR); d.setLineWidth(0.3);
    d.roundedRect(deux ? 34 : 64, 114, deux ? 229 : 169, nl * pas + 4.5, 2, 2, "FD");
  }
  d.setFontSize(8.5); d.setTextColor(90, 90, 90);
  E.slice(0, 14).forEach((e, i) => {
    const col = deux && i >= lignes ? 1 : 0, ligne = deux && i >= lignes ? i - lignes : i;
    const x = deux ? (col ? C + 6 : 40) : 70, y = 119 + ligne * pas;
    const t = `${e.titre}${e.evalue && e.pct != null ? ` — ${e.pct} %` : e.evalue ? "" : " — terminé"}`;
    d.text(`• ${t.length > 72 ? `${t.slice(0, 70)}…` : t}`, x, y);
  });

  // Lieu, date, signature
  d.setFontSize(10.5); d.setTextColor(80, 80, 80);
  d.text(`Fait à Kinshasa, le ${dateFr(a.date)}`, 52, 172);
  const sx = 215;
  signer(d, signature, sx, 172);
  d.setDrawColor(150, 150, 150); d.setLineWidth(0.3); d.line(sx - 32, 172, sx + 32, 172);
  d.setFont("helvetica", "bold"); d.setFontSize(11); d.setTextColor(20, 20, 20);
  d.text("Pour Éco-Campus RDC", sx, 178, { align: "center" });
  d.setFont("helvetica", "normal"); d.setFontSize(9.5); d.setTextColor(90, 90, 90);
  d.text("La Direction pédagogique", sx, 183, { align: "center" });

  // Sceau, au centre entre le lieu et la signature
  if (sceau) { try { d.addImage(sceau, "PNG", C - 16, 151, 32, 32); } catch (e) { /* sceau facultatif */ } }

  // Vérification
  if (qrcode) { try { cadreQR(d, 22, 158, 24); dessinerQR(d, qrcode, lien, 22, 158, 24); } catch (e) { /* QR facultatif */ } }
  d.setFont("helvetica", "normal"); d.setFontSize(7.5); d.setTextColor(110, 110, 110);
  d.text(`Vérifier l'authenticité : ${lien}${E.length ? "  ·  Relevé de notes en page 2" : ""}`, C, 188.5, { align: "center" });
  d.setFont("helvetica", "bold"); d.setTextColor(...MARINE); d.setFontSize(8.5);
  d.text(`Éco-Campus RDC · ${SITE_LABEL} · +243 894 405 989`, C, 193.5, { align: "center" });
  if (E.length) releve(d, a, { certificat, reussite, lien, qrcode, logo, nom, signature });
  d.save(`${certificat ? "certificat" : "attestation"}-${a.numero}.pdf`);
}

// Page 2 : relevé de notes (chaque élément, coefficient, note, résultat ; moyenne pondérée et mention)
function releve(d, a, { certificat, reussite, lien, qrcode, logo, nom, signature }) {
  const E = a.elements || [], C = 148.5, seuilE = (a.seuils && a.seuils.element) || 70, seuilM = (a.seuils && a.seuils.moyenne) || 80;
  d.addPage("a4", "landscape");
  decor(d, { logo, logoY: 18, logoL: 36 });
  d.setTextColor(...MARINE); d.setFont("times", "bold"); d.setFontSize(21);
  d.text("RELEVÉ DE NOTES", C, 36, { align: "center" });
  filetOrne(d, C, 40, 40);
  d.setFont("helvetica", "normal"); d.setFontSize(9); d.setTextColor(120, 110, 90);
  d.text(`Annexé ${certificat ? "au certificat" : "à l'attestation"} n° ${a.numero}`, C, 45.5, { align: "center" });
  d.setFontSize(10.5); d.setTextColor(40, 40, 40);
  d.setFont("helvetica", "bold"); d.setTextColor(...MARINE); d.text(nom, 22, 53);
  d.setFont("helvetica", "normal"); d.setTextColor(40, 40, 40); d.text(a.parcoursTitre || "", 22, 58.5, { maxWidth: 170 });
  d.setFontSize(9.5); d.setTextColor(90, 90, 90);
  d.text(`Période : du ${dateFr(a.debut)} au ${dateFr(a.fin)}`, 275, 53, { align: "right" });
  d.text(`Volume horaire indicatif : ${a.heures} h${texteTempsEffectif(a) ? `  ·  Temps effectif : ${texteTempsEffectif(a)}` : ""}`, 275, 58.5, { align: "right" });

  // Tableau
  const x = [22, 34, 196, 216, 240, 275], y0 = 64, h = Math.min(8, 96 / Math.max(E.length, 1));
  d.setFillColor(255, 255, 255); d.rect(x[0], y0, x[5] - x[0], 8 + E.length * h, "F");
  d.setFillColor(...MARINE); d.rect(x[0], y0, x[5] - x[0], 8, "F");
  d.setFont("helvetica", "bold"); d.setFontSize(9); d.setTextColor(255, 255, 255);
  d.text("N°", x[0] + 3, y0 + 5.4); d.text("Élément évalué", x[1] + 2, y0 + 5.4);
  d.text("Coef.", x[2] + 10, y0 + 5.4, { align: "center" }); d.text("Note", x[3] + 12, y0 + 5.4, { align: "center" });
  d.text("Résultat", x[4] + 17.5, y0 + 5.4, { align: "center" });
  d.setFontSize(h < 7 ? 8 : 9);
  E.forEach((e, i) => {
    const y = y0 + 8 + i * h, ok = e.evalue ? e.pct != null && e.pct >= seuilE : true;
    if (i % 2) { d.setFillColor(244, 246, 250); d.rect(x[0], y, x[5] - x[0], h, "F"); }
    const ty = y + h / 2 + 1.3;
    d.setFont("helvetica", "normal"); d.setTextColor(60, 60, 60);
    d.text(String(i + 1), x[0] + 3, ty);
    const t = String(e.titre || ""); d.setTextColor(25, 25, 25);
    d.text(t.length > 88 ? `${t.slice(0, 86)}…` : t, x[1] + 2, ty);
    d.text(String(e.coef || 1), x[2] + 10, ty, { align: "center" });
    d.setFont("helvetica", "bold");
    d.text(e.evalue ? (e.pct != null ? `${e.pct} %` : "—") : "terminé", x[3] + 12, ty, { align: "center" });
    if (ok) d.setTextColor(13, 122, 107); else d.setTextColor(185, 28, 28);
    d.text(e.evalue ? (e.pct == null ? "non passé" : ok ? "Validé" : "Non validé") : "Fait", x[4] + 17.5, ty, { align: "center" });
  });
  const yb = y0 + 8 + E.length * h;
  d.setDrawColor(10, 42, 92); d.setLineWidth(0.4); d.rect(x[0], y0, x[5] - x[0], yb - y0);
  d.setFillColor(253, 246, 232); d.rect(x[0], yb, x[5] - x[0], 9, "F"); d.rect(x[0], yb, x[5] - x[0], 9);
  d.setFont("helvetica", "bold"); d.setFontSize(10); d.setTextColor(10, 42, 92);
  d.text("Moyenne générale pondérée", x[1] + 2, yb + 6);
  d.text(a.moyenne != null ? `${a.moyenne} %` : "—", x[3] + 12, yb + 6, { align: "center" });
  d.text(reussite ? (a.mention ? `Mention ${a.mention}` : "Réussi") : "Suivi", x[4] + 17.5, yb + 6, { align: "center" });

  d.setFont("helvetica", "normal"); d.setFontSize(8.5); d.setTextColor(100, 100, 100);
  d.text(`Règles de délivrance : chaque élément évalué à ${seuilE} % au moins et moyenne pondérée d'au moins ${seuilM} % (meilleur score retenu). Mentions : Bien à partir de ${seuilM} %, Très bien à partir de 90 %, Excellent à partir de 95 %.`, x[0], yb + 16, { maxWidth: x[5] - x[0] });

  d.setFontSize(10); d.setTextColor(80, 80, 80);
  d.text(`Fait à Kinshasa, le ${dateFr(a.date)}`, 60, 180);
  const sx = 215;
  signer(d, signature, sx, 178, 32);
  d.setDrawColor(150, 150, 150); d.setLineWidth(0.3); d.line(sx - 32, 178, sx + 32, 178);
  d.setFont("helvetica", "bold"); d.setFontSize(10.5); d.setTextColor(20, 20, 20);
  d.text("Pour Éco-Campus RDC", sx, 184, { align: "center" });
  d.setFont("helvetica", "normal"); d.setFontSize(9); d.setTextColor(90, 90, 90);
  d.text("La Direction pédagogique", sx, 189, { align: "center" });
  if (qrcode) { try { cadreQR(d, 22, 166, 20); dessinerQR(d, qrcode, lien, 22, 166, 20); } catch (e) { /* QR facultatif */ } }
  d.setFont("helvetica", "normal"); d.setFontSize(7.5); d.setTextColor(110, 110, 110);
  d.text(`Vérifier l'authenticité : ${lien}`, C, 192, { align: "center" });
}
