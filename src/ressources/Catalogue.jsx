import React from"react";
import{TOUTES_RESSOURCES,urlRessource,emplacementsDe}from"./ressources";

// ══════════════════ MODÈLES EXCEL : CATALOGUE COMPLET ══════════════════
// Espace formateur et administrateur : tout se télécharge. Apprenants (acces = abonné ou essai en cours) :
// téléchargement direct ; sinon, bouton d'abonnement. Chaque modèle indique les modules où il se trouve (onModule les ouvre).
const INTRO={
  staff:"Les modèles proposés aux apprenants dans les leçons : formules intégrées, cellules à saisir en jaune, mode d'emploi et exemple. Utilisez-les en séance ou comme base d'exercices.",
  apprenant:"Des fichiers Excel prêts à l'emploi pour votre travail : formules intégrées, cellules à saisir en jaune, mode d'emploi et exemple corrigé. Chacun accompagne un module de cours, que vous pouvez ouvrir pour comprendre la méthode.",
};

export default function Catalogue({K,mob,apprenant=false,acces=true,onSub,onModule}){
  return <div style={{animation:"fadeIn .35s ease",maxWidth:apprenant?900:undefined,margin:apprenant?"0 auto":undefined}}>
    <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:21,color:K.t1,marginBottom:6}}><i className="ti ti-file-spreadsheet" style={{color:"#16A34A",marginRight:7}}/>Modèles Excel ({TOUTES_RESSOURCES.length})</div>
    <div style={{fontSize:13.5,color:K.t3,marginBottom:14,lineHeight:1.55}}>{apprenant?INTRO.apprenant:INTRO.staff}</div>
    {!acces&&<div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",background:K.waBg,border:`1px solid ${K.waBd}`,borderRadius:14,padding:"11px 14px",marginBottom:14}}>
      <i className="ti ti-lock" style={{fontSize:18,color:K.wa}}/>
      <div style={{flex:1,minWidth:200,fontSize:13.5,color:K.t1,lineHeight:1.5}}>Le téléchargement des modèles est inclus dans l'abonnement et dans l'essai gratuit.</div>
      {onSub&&<button onClick={onSub} className="bt" style={{background:"#16A34A",color:"#fff",border:"none",borderRadius:10,padding:"8px 14px",fontWeight:800,fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>Débloquer les modèles</button>}
    </div>}
    <div style={{display:"flex",flexDirection:"column",gap:9}}>
      {TOUTES_RESSOURCES.map(r=>{const m=emplacementsDe(r);return <div key={r.fichier} style={{display:"flex",gap:12,alignItems:mob?"flex-start":"center",flexDirection:mob?"column":"row",background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"12px 14px"}}>
        <i className="ti ti-file-spreadsheet" style={{fontSize:30,color:"#16A34A",flexShrink:0}}/>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:800,fontSize:14.5,color:K.t1}}>{r.titre}</div>
          <div style={{fontSize:13,color:K.t2,lineHeight:1.5}}>{r.texte}</div>
          {m.length>0&&<div style={{display:"flex",gap:5,flexWrap:"wrap",alignItems:"center",marginTop:6,fontSize:12,color:K.t3}}>
            <i className="ti ti-map-pin"/>Dans {m.length>1?"les modules":"le module"} :
            {m.map(x=>{const lib=`${x.court} · ${x.module}`;return onModule&&x.vue
              ?<button key={lib} onClick={()=>onModule(x)} title={x.titre} className="bt" style={{background:K.c2,border:`1px solid ${K.b1}`,borderRadius:99,padding:"3px 9px",fontSize:12,fontWeight:700,color:K.t1,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>{lib}</button>
              :<span key={lib} title={x.titre} style={{background:K.c2,border:`1px solid ${K.b0}`,borderRadius:99,padding:"3px 9px",fontWeight:600}}>{lib}</span>;})}
          </div>}
        </div>
        {acces
          ?<a href={urlRessource(r)} download={r.fichier} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:"#16A34A",color:"#fff",borderRadius:10,padding:"8px 13px",fontWeight:800,fontSize:13,textDecoration:"none",whiteSpace:"nowrap",flexShrink:0}}>
            <i className="ti ti-download" style={{fontSize:16}}/>Télécharger</a>
          :<button onClick={onSub} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:K.c2,color:K.t1,border:`1px solid ${K.b1}`,borderRadius:10,padding:"8px 13px",fontWeight:800,fontSize:13,whiteSpace:"nowrap",flexShrink:0,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>
            <i className="ti ti-lock" style={{fontSize:16}}/>Abonnés</button>}
      </div>;})}
    </div>
  </div>;
}
