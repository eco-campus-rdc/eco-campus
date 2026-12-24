import React from"react";
import fleche from"./morceaux/fleche.png";
import barre1 from"./morceaux/barre1.png";
import barre2 from"./morceaux/barre2.png";
import barre3 from"./morceaux/barre3.png";
import pageG from"./morceaux/page-g.png";
import pageD from"./morceaux/page-d.png";
import socle from"./morceaux/socle.png";
import nom from"./morceaux/nom.png";
import nomClair from"./morceaux/nom-clair.png";

// ══════════════════ ÉCRAN DE CHARGEMENT : LE LOGO SE RASSEMBLE, PUIS SE DISPERSE ══════════════════
// Les 7 pièces du logo (flèche, 3 barres, 2 pages, socle du livre) sont découpées dans l'icône officielle
// (public/icons/ec-512-v2.png) : chacune arrive de l'extérieur en tournant, le logo se reconstitue, un reflet le traverse,
// puis les pièces s'écartent et reviennent, tant que l'application charge. Mouvement réduit : logo fixe.
// [image, décalage x, décalage y (px), rotation (deg), retard (s)] : chaque pièce part dans la direction de sa position.
const MORCEAUX=[
  [socle,-4,46,14,0],[pageG,-50,12,-38,.04],[pageD,48,24,-26,.08],
  [barre1,-26,40,34,.12],[barre2,14,48,-30,.16],[barre3,50,-4,40,.2],[fleche,40,-44,28,.26],
];
const CSS=`
.ec-l{position:relative;width:96px;height:96px;display:flex;align-items:center;justify-content:center}
.ec-l-tuile{position:absolute;inset:0;border-radius:26px;background:#fff;box-shadow:0 10px 30px rgba(10,42,92,.18),0 2px 6px rgba(10,42,92,.08);animation:ec-tuile 3.2s ease-in-out infinite both}
.ec-l-marque{position:relative;width:64px;height:53px}
.ec-l-m{position:absolute;inset:0;width:100%;height:100%;will-change:transform,opacity;animation:ec-morceau 3.2s infinite both;animation-delay:var(--d)}
.ec-l-reflet{position:absolute;inset:0;border-radius:26px;overflow:hidden;pointer-events:none}
.ec-l-reflet::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.7) 50%,transparent 62%);background-size:260% 100%;animation:ec-reflet 3.2s ease-in-out infinite both}
@keyframes ec-morceau{
  0%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(.45);filter:blur(3px);animation-timing-function:cubic-bezier(.16,1,.3,1)}
  36%{opacity:1;transform:none;filter:blur(0)}
  74%{opacity:1;transform:none;filter:blur(0);animation-timing-function:cubic-bezier(.6,0,.85,.3)}
  93%,100%{opacity:0;transform:translate(calc(var(--x) * .85),calc(var(--y) * .85)) rotate(calc(var(--r) * -1)) scale(.55);filter:blur(3px)}
}
@keyframes ec-tuile{0%,28%{transform:scale(.93)}42%{transform:scale(1.045)}52%,76%{transform:scale(1)}100%{transform:scale(.93)}}
@keyframes ec-nom{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes ec-reflet{0%,44%{background-position:130% 0}64%,100%{background-position:-30% 0}}
@media (prefers-reduced-motion:reduce){img[alt="Éco-Campus"],.ec-l-m,.ec-l-tuile,.ec-l-reflet::after{animation:none!important;opacity:1;transform:none;filter:none}}
`;

export default function LogoAnime(){
  return <div className="ec-l" role="img" aria-label="Éco-Campus">
    <style>{CSS}</style>
    <div className="ec-l-tuile"/>
    <div className="ec-l-marque">
      {MORCEAUX.map(([src,x,y,r,d])=><img key={src} src={src} alt="" className="ec-l-m" style={{"--x":`${x}px`,"--y":`${y}px`,"--r":`${r}deg`,"--d":`${d}s`}}/>)}
    </div>
    <div className="ec-l-reflet"/>
  </div>;
}

// Nom « Éco-Campus » du logo officiel (public/logo.png, partie texte avec le tiret rouge), sous le logo animé :
// emblème + nom = le logo intégral, comme en haut à gauche de l'application.
export function NomMarque({sombre}){
  return <img src={sombre?nomClair:nom} alt="Éco-Campus" width={148} height={34}
    style={{display:"block",width:148,height:"auto",animation:"ec-nom .6s ease both .15s"}}/>;
}
