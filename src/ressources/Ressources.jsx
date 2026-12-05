import React from"react";
import{ressourcesDe,urlRessource}from"./ressources";

// Bloc « Ressources à télécharger » d'un module (modèles Excel de public/ressources/).
export default function Ressources({K,mob,parcours,module,col}){
  const liste=ressourcesDe(parcours,module);
  if(!liste.length)return null;
  return <div style={{background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:16,padding:mob?"14px":"16px 18px",marginBottom:14}}>
    <div style={{display:"flex",alignItems:"center",gap:8,fontWeight:800,fontSize:16,color:K.t1,marginBottom:4}}>
      <i className="ti ti-download" style={{color:col,fontSize:20}}/>Ressources à télécharger</div>
    <div style={{fontSize:13,color:K.t3,marginBottom:10,lineHeight:1.5}}>Modèles Excel prêts à l'emploi : formules intégrées, cellules à saisir en jaune, mode d'emploi et exemple tiré de ce module.</div>
    {liste.map(r=><div key={r.fichier} style={{display:"flex",gap:12,alignItems:mob?"flex-start":"center",flexDirection:mob?"column":"row",background:K.c2,border:`1px solid ${K.b0}`,borderRadius:12,padding:"11px 13px",marginBottom:8}}>
      <i className="ti ti-file-spreadsheet" style={{fontSize:30,color:"#16A34A",flexShrink:0}}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontWeight:800,fontSize:14.5,color:K.t1}}>{r.titre}</div>
        <div style={{fontSize:13,color:K.t2,lineHeight:1.5}}>{r.texte}</div>
      </div>
      <a href={urlRessource(r)} download={r.fichier} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:col,color:"#fff",borderRadius:10,padding:"8px 13px",fontWeight:800,fontSize:13,textDecoration:"none",whiteSpace:"nowrap",fontFamily:"'Outfit',sans-serif"}}>
        <i className="ti ti-download" style={{fontSize:16}}/>Télécharger (.xlsx)</a>
    </div>)}
  </div>;
}
