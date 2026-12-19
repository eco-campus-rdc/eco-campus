import React,{useEffect,useState}from"react";
import{doc,getDoc}from"firebase/firestore";
import{libellesParcours,libellesPlateforme}from"./compteurs";

// ══════════════════ AFFICHAGE DES COMPTEURS DE LA COMMUNAUTÉ ══════════════════
// Le document config/communaute (calculé chaque heure par le serveur, voir compteurs.js) est lu une seule fois
// par visite et gardé en mémoire : changer de page ne coûte aucune lecture Firestore de plus.
let cache=null,enCours=null;
function charger(db){
  if(cache)return Promise.resolve(cache);
  if(!enCours)enCours=getDoc(doc(db,"config","communaute")).then(s=>{cache=s.exists()?s.data():{};return cache;}).catch(()=>{enCours=null;return null;});
  return enCours;
}
export function useCompteurs(db){
  const[c,sC]=useState(cache);
  useEffect(()=>{if(!db||cache)return;let vivant=true;charger(db).then(x=>{if(vivant&&x)sC(x);});return()=>{vivant=false;};},[db]);
  return c;
}

// Pastilles pour le bandeau coloré d'un parcours (texte blanc sur fond translucide)
export function PastillesParcours({db,id}){
  const L=libellesParcours(useCompteurs(db),id);
  return L.map(l=><span key={l.ico} style={{background:"rgba(255,255,255,.16)",borderRadius:99,padding:"6px 12px",fontWeight:800,fontSize:13}}>
    <i className={`ti ti-${l.ico}`} style={{marginRight:4}}/>{l.texte}</span>);
}

// Ligne discrète sous une carte de « Mes formations »
export function LigneParcours({K,db,id,col}){
  const L=libellesParcours(useCompteurs(db),id,Date.now(),{repli:false});
  if(!L.length)return null;
  return <div style={{display:"flex",gap:10,flexWrap:"wrap",fontSize:12,color:K.t2,fontWeight:700}}>
    {L.map(l=><span key={l.ico}><i className={`ti ti-${l.ico}`} style={{color:col,marginRight:3}}/>{l.texte}</span>)}</div>;
}

// Pastilles de la plateforme entière, dans le bandeau de « Mes formations »
export function PastillesPlateforme({db}){
  const L=libellesPlateforme(useCompteurs(db));
  if(!L.length)return null;
  return <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}>
    {L.map(l=><span key={l.ico} style={{background:"rgba(255,255,255,.16)",borderRadius:99,padding:"6px 12px",fontWeight:800,fontSize:13}}>
      <i className={`ti ti-${l.ico}`} style={{marginRight:4}}/>{l.texte}</span>)}</div>;
}
