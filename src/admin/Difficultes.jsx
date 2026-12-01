import React,{useMemo,useState}from"react";
import{apprenantsEnDifficulte}from"../parcours/essais";
import{SEUIL_ELEMENT}from"../attest/regles";

// ══════════════════ APPRENANTS QUI BLOQUENT (onglet Audit de l'administrateur) ══════════════════
// Au moins MIN tentatives sur un module ou un examen sans l'avoir réussi (historique : src/parcours/essais.js).
// Sert à relancer ces apprenants (message, conseil, séance de rattrapage).
const MIN=3;
const fmt=d=>{try{return new Date(d).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"});}catch(e){return"";}};

export default function Difficultes({K,mob,users,exclure=[]}){
  const[tout,sTout]=useState(false);
  const liste=useMemo(()=>apprenantsEnDifficulte((users||[]).filter(u=>u.role!=="formateur"&&!exclure.includes(u.mail)),{min:MIN}),[users]);
  const vus=tout?liste:liste.slice(0,8);
  return <div style={{background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"14px 16px",marginBottom:14}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap",marginBottom:4}}>
      <div style={{fontWeight:800,fontSize:15,color:K.t1}}><i className="ti ti-alert-triangle" style={{color:K.wa,marginRight:6}}/>Apprenants qui bloquent ({liste.length})</div>
      <div style={{fontSize:12,color:K.t3}}>{MIN} tentatives ou plus, sans atteindre {SEUIL_ELEMENT} %</div>
    </div>
    {!liste.length?<div style={{fontSize:13.5,color:K.t3,marginTop:6}}>Aucun apprenant en difficulté pour l'instant. L'historique des tentatives est enregistré depuis le 1er décembre 2026.</div>
    :<div style={{display:"flex",flexDirection:"column",gap:6,marginTop:8}}>
      {vus.map(x=><div key={`${x.uid}-${x.cle}`} style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",background:K.c2,border:`1px solid ${K.b0}`,borderRadius:10,padding:"8px 11px"}}>
        <div style={{flex:"1 1 180px",minWidth:0}}>
          <div style={{fontWeight:700,fontSize:13.5,color:K.t1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{x.nom||x.mail||"Apprenant"}</div>
          {!mob&&x.mail&&<div style={{fontSize:12,color:K.t3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{x.mail}</div>}
        </div>
        <div style={{flex:"2 1 220px",minWidth:0,fontSize:13,color:K.t2}}><b>{x.parcours}</b>{x.parcours?" · ":""}{x.titre}</div>
        <div style={{display:"flex",gap:6,alignItems:"center",flexShrink:0}}>
          <span style={{fontSize:12,fontWeight:800,borderRadius:99,padding:"3px 9px",background:K.waBg,color:K.wa,border:`1px solid ${K.waBd}`}}>{x.n} tentatives</span>
          <span style={{fontSize:12,fontWeight:800,borderRadius:99,padding:"3px 9px",background:K.erBg,color:K.er,border:`1px solid ${K.erBd}`}}>max {x.meilleur} %</span>
          <span style={{fontSize:12,color:K.t3}}>{fmt(x.date)}</span>
        </div>
      </div>)}
      {liste.length>8&&<button onClick={()=>sTout(!tout)} className="bt" style={{alignSelf:"flex-start",background:"none",border:"none",color:K.in_,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif",padding:"4px 0"}}>{tout?"Réduire":`Voir les ${liste.length}`}</button>}
    </div>}
  </div>;
}
