import React,{useState,useEffect,useRef,useMemo}from"react";
import{doc,updateDoc,arrayUnion}from"firebase/firestore";
import{Dessin}from"./Dessins";
import{Exemple,Ecouter}from"./Lecon";
import{exempleSimple,exempleATrou}from"./fiches";
import{particulesPour}from"./modules";
import{cleEssais,nouvelEssai}from"../parcours/essais";

// ══════════════════ ANGLAIS : L'ÉVALUATION EN JEUX ══════════════════
// 15 défis par partie (3 par phrasal verb, ordre et choix tirés au hasard) :
//  - « Quelle image ? »      : le dessin d'une fiche → choisir le phrasal verb ;
//  - « La bonne particule »  : la phrase à trou (avec sa traduction) → choisir la particule ;
//  - « Que veut dire… ? »    : la phrase anglaise → choisir sa traduction.
// Points (100 par bonne réponse + bonus de rapidité), série de bonnes réponses, étoiles. La note (% de bonnes réponses)
// est enregistrée comme celle d'un QCM : scores[cle] si elle progresse, et l'historique des tentatives (src/parcours/essais.js).

export const DUREE_DEFI=15; // secondes
const melanger=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const piocher=(liste,bon,n)=>melanger([...new Set(liste)].filter(x=>x!==bon)).slice(0,n);

// Défis d'une partie (pur, testable : alea remplace le hasard)
export function creerDefis(fiches,alea=melanger){
  const d=[];
  fiches.forEach(f=>{
    d.push({type:"image",f,consigne:"Quelle image ? Choisissez le phrasal verb.",bon:f.v,choix:alea([f.v,...piocher(fiches.map(x=>x.v),f.v,3)])});
    const trou=exempleATrou(f);
    if(trou)d.push({type:"particule",f,consigne:"La bonne particule",trou,bon:f.part,choix:alea([f.part,...piocher(particulesPour(f),f.part,3)])});
    d.push({type:"sens",f,consigne:"Que veut dire cette phrase ?",bon:f.fr,choix:alea([f.fr,...piocher(fiches.map(x=>x.fr),f.fr,3)])});
  });
  return alea(d);
}
export const points=(ok,secondes,serie)=>ok?100+Math.max(0,Math.round((DUREE_DEFI-secondes)/DUREE_DEFI*50))+Math.max(0,serie-1)*10:0;
export const etoiles=pct=>pct>=90?3:pct>=70?2:pct>=40?1:0;

// Petits sons (WebAudio), coupables
const lireSonJeu=()=>{try{return localStorage.getItem("ec_jeux_son")!=="0";}catch(e){return true;}};
let ctx=null;
function bip(ok){try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);
  o.frequency.value=ok?880:220;o.type=ok?"triangle":"sawtooth";g.gain.setValueAtTime(.08,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+(ok?.25:.35));
  o.start();o.stop(ctx.currentTime+(ok?.25:.35));if(ok){const o2=ctx.createOscillator(),g2=ctx.createGain();o2.connect(g2);g2.connect(ctx.destination);o2.frequency.value=1320;o2.type="triangle";
    g2.gain.setValueAtTime(.06,ctx.currentTime+.1);g2.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35);o2.start(ctx.currentTime+.1);o2.stop(ctx.currentTime+.35);}}catch(e){/* son indisponible */}}

export default function Jeux({K,mod,db,uid,ancien,cle,seuil=70,onFin,onResultat}){
  const col=mod.col||"#EA580C";
  const[defis,sDefis]=useState(()=>creerDefis(mod.fiches));
  const[i,sI]=useState(0),[choix,sChoix]=useState(null),[res,sRes]=useState([]),[score,sScore]=useState(0),[serie,sSerie]=useState(0),[meilleureSerie,sMeilleure]=useState(0);
  const[reste,sReste]=useState(DUREE_DEFI),[fini,sFini]=useState(false),[gain,sGain]=useState(null),[son,sSon]=useState(lireSonJeu),[erreur,sErreur]=useState("");
  const debut=useRef(Date.now()),enregistre=useRef(false);
  const d=defis[i],n=defis.length,repondu=choix!=null;

  // Minuterie du défi en cours
  useEffect(()=>{if(fini||repondu)return;debut.current=Date.now();sReste(DUREE_DEFI);
    const t=setInterval(()=>{const r=Math.max(0,DUREE_DEFI-(Date.now()-debut.current)/1000);sReste(r);if(r<=0){clearInterval(t);repondre("__temps__");}},100);
    return()=>clearInterval(t);},[i,fini,repondu]);// eslint-disable-line

  function repondre(c){
    if(repondu||fini)return;
    const ok=c===d.bon,sec=(Date.now()-debut.current)/1000,ns=ok?serie+1:0,p=points(ok,sec,ns);
    sChoix(c);sRes(r=>[...r,{f:d.f,type:d.type,ok}]);sScore(x=>x+p);sSerie(ns);sMeilleure(m=>Math.max(m,ns));sGain(ok?p:null);
    if(son)bip(ok);
    if(ok)setTimeout(()=>suivant(),900);
  }
  function suivant(){sGain(null);if(i+1>=n){sFini(true);return;}sChoix(null);sI(x=>x+1);}

  // Fin de partie : note enregistrée (meilleur score) et tentative ajoutée à l'historique
  const nbOk=res.filter(r=>r.ok).length,pct=n?Math.round(nbOk/n*100):0;
  useEffect(()=>{if(!fini||enregistre.current)return;enregistre.current=true;
    if(onResultat)onResultat({s:nbOk,t:n,pct});
    if(!uid||!db)return;const mieux=!ancien||pct>=(ancien.pct||0),maj={[`progress.${cleEssais(cle)}`]:arrayUnion(nouvelEssai(pct))};
    if(mieux)maj[`scores.${cle}`]={s:nbOk,t:n,pct,date:new Date().toISOString()};
    updateDoc(doc(db,"users",uid),maj).then(()=>{if(mieux&&onFin)onFin({s:nbOk,t:n,pct});}).catch(()=>sErreur("Note non enregistrée (connexion ?). Rejouez plus tard."));
  },[fini]);// eslint-disable-line

  const rejouer=()=>{sDefis(creerDefis(mod.fiches));sI(0);sChoix(null);sRes([]);sScore(0);sSerie(0);sMeilleure(0);sFini(false);sGain(null);sErreur("");enregistre.current=false;};
  const basculerSon=()=>{const v=!son;sSon(v);try{localStorage.setItem("ec_jeux_son",v?"1":"0");}catch(e){/* stockage indisponible */}};
  const carte={background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:18};
  const manques=useMemo(()=>[...new Map(res.filter(r=>!r.ok).map(r=>[r.f.v,r.f])).values()],[res]);

  if(fini){const et=etoiles(pct),ok=pct>=seuil;
    return <div style={{...carte,padding:"22px 18px",marginBottom:14,textAlign:"center",animation:"fadeIn .3s ease"}}>
      <div style={{fontSize:38,letterSpacing:4}}>{[0,1,2].map(k=><span key={k} style={{color:k<et?"#F59E0B":"#E2E8F0"}}>★</span>)}</div>
      <div style={{fontFamily:"'Fraunces',serif",fontWeight:800,fontSize:26,color:ok?K.em:K.er,margin:"4px 0"}}>{nbOk} / {n} · {pct} %</div>
      <div style={{display:"flex",justifyContent:"center",gap:10,flexWrap:"wrap",margin:"8px 0 12px"}}>
        <span style={{background:`${col}14`,color:col,borderRadius:99,padding:"5px 12px",fontWeight:800,fontSize:13}}><i className="ti ti-bolt"/> {score} points</span>
        <span style={{background:"#FFF7ED",color:"#C2410C",borderRadius:99,padding:"5px 12px",fontWeight:800,fontSize:13}}>🔥 Meilleure série : {meilleureSerie}</span>
      </div>
      <div style={{fontSize:14.5,color:K.t2,lineHeight:1.6,marginBottom:12}}>{pct>=90?"Excellent : ces phrasal verbs sont à vous !":ok?`Module validé (${seuil} % requis). Rejouez pour battre votre record.`:`Pas encore validé (${seuil} % requis). Revoyez les fiches ci-dessous, faites le jeu des paires, puis rejouez.`}</div>
      {ancien&&ancien.pct>pct&&<div style={{fontSize:12.5,color:K.t3,marginBottom:10}}>Votre meilleur score ({ancien.pct} %) reste enregistré.</div>}
      {erreur&&<div style={{fontSize:12.5,color:K.er,marginBottom:10}}>{erreur}</div>}
      {manques.length>0&&<div style={{textAlign:"left",background:K.c2,borderRadius:14,padding:"10px 12px",margin:"0 0 14px"}}>
        <div style={{fontWeight:800,fontSize:13.5,color:K.t1,marginBottom:6}}>À revoir</div>
        {manques.map(f=><div key={f.v} style={{display:"grid",gridTemplateColumns:"64px 1fr",gap:10,alignItems:"center",padding:"6px 0",borderTop:`1px solid ${K.b0}`}}>
          <div style={{background:"#fff",borderRadius:8}}><Dessin scene={f.scene}/></div>
          <div><b style={{color:col}}>{f.v}</b> <span style={{fontSize:13,color:K.t2}}>: {f.sens}</span><div style={{fontSize:13,color:K.t1}}><Exemple ex={f.ex} col={col} taille={13}/></div></div>
        </div>)}
      </div>}
      <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
        <button onClick={rejouer} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:`linear-gradient(135deg,${col},${col}CC)`,color:"#fff",border:"none",borderRadius:12,padding:"11px 18px",fontWeight:800,fontSize:14,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}><i className="ti ti-player-play"/>Rejouer</button>
        <button onClick={()=>onFin&&onFin(null,true)} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:K.c2,color:K.t1,border:`1px solid ${K.b1}`,borderRadius:12,padding:"11px 18px",fontWeight:800,fontSize:14,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}><i className="ti ti-book-2"/>Retour aux fiches</button>
      </div>
    </div>;}

  const etiquette={image:["photo","Quelle image ?"],particule:["puzzle","La bonne particule"],sens:["language","Que veut dire… ?"]}[d.type];
  return <div style={{...carte,padding:"14px 14px 16px",marginBottom:14}}>
    {/* Tableau de bord du jeu */}
    <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:10}}>
      <span style={{display:"inline-flex",alignItems:"center",gap:5,background:`${col}14`,color:col,borderRadius:99,padding:"4px 10px",fontWeight:800,fontSize:12.5}}><i className={`ti ti-${etiquette[0]}`}/>{etiquette[1]}</span>
      <span style={{fontSize:12.5,fontWeight:800,color:K.t2}}>Défi {i+1} / {n}</span>
      <span style={{marginLeft:"auto",fontWeight:900,fontSize:14,color:K.t1}}><i className="ti ti-bolt" style={{color:"#F59E0B"}}/> {score}</span>
      {serie>=2&&<span style={{fontWeight:900,fontSize:13,color:"#C2410C",animation:"fadeIn .3s ease"}}>🔥 ×{serie}</span>}
      <button onClick={basculerSon} className="bt" aria-label={son?"Couper le son":"Activer le son"} style={{background:"none",border:"none",color:K.t3,cursor:"pointer",fontSize:17,padding:2}}><i className={`ti ti-${son?"volume":"volume-off"}`}/></button>
    </div>
    <div style={{height:5,background:K.c2,borderRadius:99,overflow:"hidden",marginBottom:4}}><div style={{width:`${(i+(repondu?1:0))/n*100}%`,height:"100%",background:col}}/></div>
    <div style={{height:3,background:K.c2,borderRadius:99,overflow:"hidden",marginBottom:12}}><div style={{width:`${reste/DUREE_DEFI*100}%`,height:"100%",background:reste<5?"#DC2626":"#F59E0B",transition:"width .1s linear"}}/></div>

    {/* Énoncé */}
    <div style={{position:"relative"}}>
      {d.type==="image"&&<div style={{maxWidth:300,margin:"0 auto 12px",background:"#fff",border:`1px solid ${K.b0}`,borderRadius:14}}><Dessin scene={d.f.scene}/></div>}
      {d.type==="particule"&&<div style={{textAlign:"center",margin:"6px 0 14px"}}>
        <div style={{fontSize:20,fontWeight:800,color:K.t1,lineHeight:1.4}}>{d.trou.split("___").map((p,k,a)=><React.Fragment key={k}>{p}{k<a.length-1&&<span style={{display:"inline-block",minWidth:56,borderBottom:`3px solid ${col}`,color:col,margin:"0 3px"}}>{repondu?d.bon:" "}</span>}</React.Fragment>)}</div>
        <div style={{fontSize:13.5,color:K.t3,marginTop:4}}>« {d.f.fr} »</div></div>}
      {d.type==="sens"&&<div style={{textAlign:"center",margin:"6px 0 14px"}}>
        <div style={{fontSize:20,fontWeight:800,color:K.t1,lineHeight:1.4,fontStyle:"italic"}}>{exempleSimple(d.f.ex)}</div>
        <div style={{marginTop:6}}><Ecouter K={K} texte={exempleSimple(d.f.ex)} col={col} petit/></div></div>}
      {gain!=null&&<div style={{position:"absolute",right:6,top:0,fontWeight:900,fontSize:20,color:"#16A34A",animation:"fadeIn .3s ease"}}>+{gain}</div>}
    </div>

    {/* Choix */}
    <div style={{display:"grid",gridTemplateColumns:d.type==="sens"?"1fr":"repeat(2,minmax(0,1fr))",gap:8}}>
      {d.choix.map(c=>{const bon=repondu&&c===d.bon,faux=repondu&&c===choix&&c!==d.bon;
        return <button key={c} onClick={()=>repondre(c)} disabled={repondu} className="bt" style={{minHeight:50,borderRadius:13,padding:"10px 12px",fontFamily:"'Outfit',sans-serif",cursor:repondu?"default":"pointer",
          fontSize:d.type==="sens"?14.5:17,fontWeight:d.type==="sens"?600:900,textAlign:d.type==="sens"?"left":"center",
          border:`2px solid ${bon?"#16A34A":faux?"#DC2626":K.b1}`,background:bon?"#DCFCE7":faux?"#FEE2E2":K.card,color:K.t1,transition:"background .2s"}}>
          {bon&&<i className="ti ti-check" style={{color:"#16A34A",marginRight:5}}/>}{faux&&<i className="ti ti-x" style={{color:"#DC2626",marginRight:5}}/>}{c}</button>;})}
    </div>

    {/* Correction après une erreur : on apprend avant de continuer */}
    {repondu&&choix!==d.bon&&<div style={{marginTop:12,background:"#FFF7ED",border:"1px solid #FED7AA",borderRadius:14,padding:"10px 12px",animation:"fadeIn .3s ease"}}>
      <div style={{fontWeight:900,fontSize:14,color:"#C2410C",marginBottom:4}}>{choix==="__temps__"?"Temps écoulé !":"Pas tout à fait."} <span style={{color:K.t1}}>{d.f.v}</span> : <span style={{fontWeight:600,color:K.t2}}>{d.f.sens}</span></div>
      <div style={{color:K.t1}}><Exemple ex={d.f.ex} col={col} taille={14}/> <span style={{fontSize:12.5,color:K.t3}}>({d.f.fr})</span></div>
      <div style={{display:"flex",justifyContent:"flex-end",marginTop:8}}><button onClick={suivant} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:col,color:"#fff",border:"none",borderRadius:11,padding:"9px 16px",fontWeight:800,fontSize:14,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>{i+1<n?"Défi suivant":"Voir mon score"}<i className="ti ti-arrow-right"/></button></div>
    </div>}
  </div>;
}
