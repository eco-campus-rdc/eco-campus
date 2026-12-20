import React,{useEffect,useState}from"react";

// ══════════════════ RENDU DES ILLUSTRATIONS (CARICATURES ET SCÈNES ANIMÉES) ══════════════════
// Couche commune posée au-dessus de chaque dessin 320 × 200, sans toucher aux scènes elles-mêmes :
// lumière douce venant du haut, léger assombrissement du sol et des bords (profondeur), couleurs un peu adoucies,
// cadre arrondi avec ombre portée au lieu du contour noir.

// Style du <svg> de la vignette (Caricature, CaricatureAnimee)
export const STYLE_VIGNETTE={display:"block",borderRadius:16,background:"#fff",fontFamily:"'Outfit',sans-serif",
  boxShadow:"0 1px 2px rgba(10,42,92,.08),0 10px 26px rgba(10,42,92,.16)",filter:"saturate(.9)"};
// Cadre HTML autour d'une scène (diaporama commenté)
export const STYLE_CADRE={borderRadius:16,overflow:"hidden",boxShadow:"0 1px 2px rgba(10,42,92,.08),0 10px 26px rgba(10,42,92,.16)",filter:"saturate(.9)"};

// À placer en dernier dans le <svg> : ne capte pas les clics
export function Lumiere({w=320,h=200}){
  return <g pointerEvents="none">
    <defs>
      <linearGradient id="ec-lum-ciel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".12"/><stop offset=".35" stopColor="#fff" stopOpacity="0"/>
        <stop offset=".82" stopColor="#0A2A5C" stopOpacity="0"/><stop offset="1" stopColor="#0A2A5C" stopOpacity=".09"/>
      </linearGradient>
      <radialGradient id="ec-lum-bords" cx=".5" cy=".42" r=".75">
        <stop offset=".62" stopColor="#0A2A5C" stopOpacity="0"/><stop offset="1" stopColor="#0A2A5C" stopOpacity=".12"/>
      </radialGradient>
      <radialGradient id="ec-lum-soleil" cx=".18" cy="0" r=".7">
        <stop offset="0" stopColor="#FFF4D6" stopOpacity=".10"/><stop offset="1" stopColor="#FFF7E0" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#ec-lum-ciel)"/>
    <rect width={w} height={h} fill="url(#ec-lum-soleil)"/>
    <rect width={w} height={h} fill="url(#ec-lum-bords)"/>
  </g>;
}

// Bouton « Agrandir » : l'illustration passe en plein écran (tournée en paysage sur un téléphone tenu droit),
// pour lire les montants et les petits textes. L'élément n'est pas recréé : une animation continue de jouer.
const taille=(ratio)=>{
  const vw=window.innerWidth,vh=window.innerHeight,tourner=vh>vw&&vw<700;
  return{tourner,w:Math.floor(tourner?Math.min(vh-24,(vw-24)*ratio):Math.min(vw-24,(vh-24)*ratio))};
};
export function Agrandissable({children,superpose,ratio=1.6,max=560,titre="l'illustration"}){
  const[grand,sGrand]=useState(false),[dim,sDim]=useState(null);
  useEffect(()=>{
    if(!grand)return;
    const maj=()=>sDim(taille(ratio));maj();
    const touche=e=>{if(e.key==="Escape")sGrand(false);};
    window.addEventListener("resize",maj);window.addEventListener("keydown",touche);
    return()=>{window.removeEventListener("resize",maj);window.removeEventListener("keydown",touche);};
  },[grand,ratio]);
  const rond={position:"absolute",zIndex:2,width:34,height:34,borderRadius:"50%",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
    background:"rgba(255,255,255,.88)",color:"#0A2A5C",boxShadow:"0 2px 8px rgba(10,42,92,.25)"};
  if(!grand)return <div style={{maxWidth:max,margin:"0 auto"}}>
    <div style={{position:"relative"}}>{children}{superpose}</div>
    <div style={{display:"flex",justifyContent:"flex-end",marginTop:6}}>
      <button onClick={()=>sGrand(true)} className="bt" aria-label={`Agrandir ${titre}`} style={{display:"inline-flex",alignItems:"center",gap:5,background:"none",border:"none",color:"#4A5B78",fontWeight:700,fontSize:12.5,cursor:"pointer",fontFamily:"'Outfit',sans-serif",padding:"4px 6px"}}>
        <i className="ti ti-arrows-maximize" style={{fontSize:15}}/>Agrandir</button>
    </div>
  </div>;
  return <div role="dialog" aria-modal="true" aria-label={`${titre} en grand`} onClick={()=>sGrand(false)}
    style={{position:"fixed",inset:0,zIndex:1500,background:"rgba(5,12,30,.92)",display:"flex",alignItems:"center",justifyContent:"center"}}>
    <div onClick={e=>e.stopPropagation()} style={{position:"relative",flexShrink:0,width:dim?dim.w:"90vw",transform:dim&&dim.tourner?"rotate(90deg)":"none"}}>
      {children}
    </div>
    <button onClick={()=>sGrand(false)} className="bt" aria-label="Fermer" title="Fermer" style={{...rond,top:12,right:12,position:"fixed",width:40,height:40}}><i className="ti ti-x" style={{fontSize:20}}/></button>
  </div>;
}
