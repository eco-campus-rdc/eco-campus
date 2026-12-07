import React from"react";
import{TOUTES_RESSOURCES,urlRessource,modulesDeRessource}from"./ressources";

// Tous les modèles Excel en une page (espace formateur), avec les modules où l'apprenant les retrouve.
export default function Catalogue({K,mob}){
  return <div style={{animation:"fadeIn .35s ease"}}>
    <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:21,color:K.t1,marginBottom:6}}>Modèles Excel ({TOUTES_RESSOURCES.length})</div>
    <div style={{fontSize:13.5,color:K.t3,marginBottom:14,lineHeight:1.55}}>Les modèles proposés aux apprenants dans les leçons : formules intégrées, cellules à saisir en jaune, mode d'emploi et exemple. Utilisez-les en séance ou comme base d'exercices.</div>
    <div style={{display:"flex",flexDirection:"column",gap:9}}>
      {TOUTES_RESSOURCES.map(r=>{const m=modulesDeRessource(r);return <div key={r.fichier} style={{display:"flex",gap:12,alignItems:mob?"flex-start":"center",flexDirection:mob?"column":"row",background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"12px 14px"}}>
        <i className="ti ti-file-spreadsheet" style={{fontSize:30,color:"#16A34A",flexShrink:0}}/>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:800,fontSize:14.5,color:K.t1}}>{r.titre}</div>
          <div style={{fontSize:13,color:K.t2,lineHeight:1.5}}>{r.texte}</div>
          {m.length>0&&<div style={{fontSize:12,color:K.t3,marginTop:4}}><i className="ti ti-map-pin" style={{marginRight:3}}/>Dans les modules : {m.join(", ")}</div>}
        </div>
        <a href={urlRessource(r)} download={r.fichier} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:"#16A34A",color:"#fff",borderRadius:10,padding:"8px 13px",fontWeight:800,fontSize:13,textDecoration:"none",whiteSpace:"nowrap",flexShrink:0}}>
          <i className="ti ti-download" style={{fontSize:16}}/>Télécharger</a>
      </div>;})}
    </div>
  </div>;
}
