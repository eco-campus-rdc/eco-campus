// Carte de résultat à partager (WhatsApp, Facebook…) : image carrée dessinée dans le navigateur
import { lienDefi } from "./api";
import { SITE_LABEL } from "../site";

const chargerImage = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

export function texteDefi({ score, nb = 10, theme, uid }) {
  return `J'ai obtenu ${score}/${nb} au Défi ${theme} de la semaine sur Éco-Campus RDC. 10 questions, 5 minutes, gratuit. Relève le défi : ${lienDefi(uid)}`;
}

export async function imageResultat({ score, nb = 10, duree, theme, nom, rang }) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 1080, 1080);
  g.addColorStop(0, "#001433"); g.addColorStop(.55, "#0A2A5C"); g.addColorStop(1, "#B7791F");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
  // losanges kuba discrets
  x.strokeStyle = "rgba(255,255,255,.06)"; x.lineWidth = 2;
  for (let yy = 0; yy < 1180; yy += 90) for (let xx = (yy / 90) % 2 ? 45 : 0; xx < 1180; xx += 90) { x.beginPath(); x.moveTo(xx, yy - 30); x.lineTo(xx + 30, yy); x.lineTo(xx, yy + 30); x.lineTo(xx - 30, yy); x.closePath(); x.stroke(); }
  const logo = await chargerImage("/logo-clair.png");
  if (logo) { const h = 96, w = logo.width * h / logo.height; x.drawImage(logo, 540 - w / 2, 70, w, h); }
  x.textAlign = "center"; x.fillStyle = "#F5C76B";
  x.font = "800 40px Outfit, Arial, sans-serif"; x.fillText("DÉFI DE LA SEMAINE", 540, 270);
  x.fillStyle = "#fff"; x.font = "700 52px Outfit, Arial, sans-serif"; x.fillText(theme, 540, 340);
  x.font = "900 260px Outfit, Arial, sans-serif"; x.fillText(`${score}/${nb}`, 540, 630);
  x.font = "600 44px Outfit, Arial, sans-serif"; x.fillStyle = "rgba(255,255,255,.9)";
  const m = Math.floor(duree / 60), s = duree % 60;
  x.fillText(`${nom}${duree ? ` · en ${m ? `${m} min ` : ""}${String(s).padStart(m ? 2 : 1, "0")} s` : ""}${rang && rang <= 10 ? ` · ${rang === 1 ? "1er" : `${rang}e`}` : ""}`, 540, 715);
  x.fillStyle = "#fff"; x.beginPath(); x.roundRect ? x.roundRect(190, 820, 700, 120, 60) : x.rect(190, 820, 700, 120); x.fill();
  x.fillStyle = "#0A2A5C"; x.font = "800 46px Outfit, Arial, sans-serif"; x.fillText("Relève le défi !", 540, 897);
  x.fillStyle = "rgba(255,255,255,.85)"; x.font = "600 36px Outfit, Arial, sans-serif"; x.fillText(SITE_LABEL, 540, 1010);
  return new Promise(r => c.toBlob(b => r(b), "image/png"));
}

// Partage natif (téléphone) avec l'image ; sinon WhatsApp avec le texte et le lien
export async function partagerResultat(infos) {
  const texte = texteDefi(infos);
  try {
    const b = await imageResultat(infos);
    const f = b && new File([b], "defi-eco-campus.png", { type: "image/png" });
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: texte }); return "natif"; }
  } catch (e) { if (e && e.name === "AbortError") return null; }
  window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, "_blank", "noopener");
  return "whatsapp";
}
export async function telechargerImage(infos) {
  const b = await imageResultat(infos);
  if (!b) return;
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "defi-eco-campus.png"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
