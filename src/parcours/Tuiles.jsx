import React from"react";
import{TOUTES_RESSOURCES}from"../ressources/ressources";
import{EXAMENS,elementsParcours}from"../attest/regles";

// ══════════════════ LES PARCOURS EN TUILES ══════════════════
// Grille de tuiles (2 colonnes sur téléphone) : accueil de l'administrateur (rubrique « Parcours métier »)
// et « Mes formations » de l'apprenant (vue en tuiles, avec la progression).
// tuile : { k, ico, col, titre, sous, pct?, etat?: "reussi" | "libre" | "verrou", libre? (libellé), badge?, diaporama? }

// Parcours qui proposent le diaporama commenté (cfg.diaporama, vérifié par src/parcours/tuiles.test.js)
export const AVEC_DIAPORAMA=["COMM","GEST","MINES","ETHIQ","FRAUDE","DTRAV","PAIE","IFRS","EDUF","SYS-N1","ANG","APF","BANQUE","RECOUV","SYCEBNL","FIN","FISC"];
const AUTRES={ef:{col:"#0A2A5C",sous:"Atelier pratique"},modeles:{col:"#16A34A",sous:`${TOUTES_RESSOURCES.length} fichiers à télécharger`},parcs:{col:"#15803D",sous:"Ressource découverte"}};

// Parcours certifiant ouvert par un écran (vue) : son identifiant (EXAMENS[id].vue) ; côté administrateur, les deux
// niveaux SYSCOHADA ont leur propre écran d'aperçu (sysn1 : modules du N1 ; sysn2 : monographie ZAO et Guide des comptes)
const VUES_ADMIN_PARCOURS={sysn1:"SYS-N1",sysn2:"SYS-N2"};
export const parcoursDeVue=vue=>VUES_ADMIN_PARCOURS[vue]||Object.keys(EXAMENS).find(id=>EXAMENS[id].vue===vue)||null;
export const nbModules=id=>elementsParcours(id,[]).filter(e=>!e.final).length;

// Tuiles de la rubrique « Parcours métier » de l'administrateur : vues = [[clé, icône, libellé]], formations = FORMATIONS
export function tuilesAdmin(vues,formations,badges={}){
  return vues.map(([k,ico,titre])=>{
    const id=parcoursDeVue(k),f=id&&formations.find(x=>x.id===id),a=AUTRES[k]||{};
    const n=id?nbModules(id):0;
    return{k,ico,titre,col:(f&&f.col)||a.col||"#0A2A5C",badge:badges[k]||0,diaporama:!!id&&AVEC_DIAPORAMA.includes(id),
      sous:id?`${n} ${id==="SYS-N2"?"exercices":"modules"} · certifiant`:a.sous||""};
  });
}

export function GrilleTuiles({K,mob,tuiles,onClic}){
  return <div style={{display:"grid",gridTemplateColumns:mob?"repeat(2,minmax(0,1fr))":"repeat(auto-fill,minmax(190px,1fr))",gap:mob?9:12}}>
    {tuiles.map(t=>{const ok=t.etat==="reussi",lk=t.etat==="verrou";
      return <button key={t.k} onClick={()=>onClic(t)} className="bt hv" aria-label={`${t.titre}${lk?" (accès abonné)":""}`}
        style={{position:"relative",display:"flex",flexDirection:"column",alignItems:"flex-start",gap:7,textAlign:"left",minHeight:mob?128:138,padding:mob?"12px 11px 11px":"14px 14px 12px",
          background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:16,cursor:"pointer",fontFamily:"'Outfit',sans-serif",overflow:"hidden",opacity:lk?.8:1}}>
        <span style={{position:"absolute",inset:"0 0 auto 0",height:4,background:t.col}}/>
        <i className={`ti ti-${t.ico}`} style={{position:"absolute",right:-8,bottom:-14,fontSize:72,color:t.col,opacity:.07}}/>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%"}}>
          <span style={{width:mob?38:42,height:mob?38:42,borderRadius:12,background:`linear-gradient(135deg,${t.col},${t.col}B8)`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <i className={`ti ti-${t.ico}`} style={{fontSize:mob?19:21,color:"#fff"}}/></span>
          {t.badge>0?<span style={{background:K.rd,color:"#fff",borderRadius:99,fontSize:11.5,fontWeight:800,padding:"1px 8px"}}>{t.badge}</span>
            :ok?<i className="ti ti-circle-check-filled" style={{fontSize:20,color:K.em}} title="Réussi"/>
            :lk?<i className="ti ti-lock" style={{fontSize:18,color:K.t3}} title="Accès abonné"/>
            :t.etat==="libre"?<span style={{fontSize:10.5,fontWeight:800,color:K.in_,background:K.inBg,border:`1px solid ${K.inBd}`,borderRadius:99,padding:"2px 7px"}}>{t.libre||"Gratuit"}</span>:null}
        </div>
        <div style={{fontWeight:800,fontSize:mob?14:15,color:K.t1,lineHeight:1.25}}>{t.titre}</div>
        {t.sous&&<div style={{fontSize:mob?11.5:12.5,color:K.t3,lineHeight:1.35}}>{t.sous}</div>}
        {t.diaporama&&<span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:10.5,fontWeight:800,color:"#92400E",background:"#FEF3C7",borderRadius:99,padding:"2px 7px"}}><i className="ti ti-presentation" style={{fontSize:12}}/>Diaporama</span>}
        {t.pct!=null&&<div style={{width:"100%",marginTop:"auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11.5,color:K.t2,marginBottom:3}}><span>Progression</span><b style={{color:ok?K.em:t.col}}>{t.pct} %</b></div>
          <div style={{height:6,background:K.c2,borderRadius:99,overflow:"hidden"}}><div style={{width:`${t.pct}%`,height:"100%",background:ok?K.em:t.col,borderRadius:99}}/></div>
        </div>}
      </button>;})}
  </div>;
}
