import React,{useState,useEffect,useRef,useMemo,useCallback}from"react";
import{Lumiere,STYLE_CADRE}from"../ethique/Rendu";
import{voixHDEnCours,prechargerHD}from"../voix/lecteurHD";
import{construireDiapos,progression}from"./diapos";
import{parler,synthese,lireSon,ecrireSon,modeVoix,ecrireModeVoix,dureeSecours,EVT_AUDIO}from"../mines/voix";
import{SCENES_ANIMEES}from"../mines/Animation";
import{SCENES_COMMERCE}from"../commerce/Scenes";
import{SCENES_GESTION}from"../gestion/Scenes";
import{SCENES_SYS1}from"../syscohada/Scenes";
import{VieContext}from"../ethique/Perso";
import{OBJECTIFS_MODULES}from"./objectifsModules";
import{useEcranAllume,useAuRetour}from"../audio/veille";
import{SCHEMAS}from"../fiscal/CodeImpots";
import{Fiche}from"../anglais/Lecon";
import{parlerAnglais,parlerBilingue,parlerTermes,parlerAnglaisTermes}from"../mines/voix";
import{sansChevrons}from"../anglaisfin/termes";
import{lirePosition,ecrirePosition}from"./reprise";
import AttenteVoixHD from"../voix/AttenteVoixHD";

// ══════════════════ DIAPORAMA COMMENTÉ D'UN MODULE ══════════════════
// Plein écran : les diapositives défilent seules, commentées à voix haute (même voix que les caricatures animées),
// avec sous-titres (CC), étapes à l'intérieur de chaque diapositive, boutons précédent / suivant et clavier (← → espace Échap).
// Activé par « diaporama: true » dans la configuration du parcours (src/parcours/ParcoursModules.jsx).
// onFin(secondes) : appelé quand l'apprenant atteint la diapositive finale ; onEval : passer à l'évaluation.

const ENCRE="#1F2937";
const gras=t=>String(t||"").split("**").map((s,i)=>i%2?<b key={i}>{s}</b>:<React.Fragment key={i}>{s}</React.Fragment>);
const fc=(n,sep=" ")=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,sep);
const scene=s=>SCENES_ANIMEES[s]||SCENES_COMMERCE[s]||SCENES_GESTION[s]||SCENES_SYS1[s];

// ── Contenu d'une diapositive (k : étape en cours, les étapes précédentes restent visibles) ──
function Contenu({K,d,k,col,mob,actions}){
  const fs=mob?15:18;
  const actif=j=>j===k,vu=j=>j<=k;
  // data-actif : passage en cours de lecture, amené à l'écran par le défilement automatique (voir suivreLecture)
  const A=b=>b?{"data-actif":""}:{};
  const apparition={animation:"fadeIn .45s ease"};
  if(d.type==="couverture")return <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",height:"100%",gap:14,padding:10}}>
    <div style={{width:mob?70:96,height:mob?70:96,borderRadius:24,background:`${col}18`,display:"flex",alignItems:"center",justifyContent:"center"}}><i className={`ti ti-${d.ico||"presentation"}`} style={{fontSize:mob?40:56,color:col}}/></div>
    <div style={{fontFamily:"'Fraunces',serif",fontWeight:800,fontSize:mob?24:36,lineHeight:1.15,color:ENCRE,maxWidth:760}}>{d.titre}</div>
    <div style={{fontSize:mob?14:17,color:"#475569",lineHeight:1.55,maxWidth:680}}>{d.resume}</div>
  </div>;
  if(d.type==="fin")return <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",height:"100%",gap:12}}>
    <i className="ti ti-confetti" style={{fontSize:mob?60:84,color:col}}/>
    <div style={{fontFamily:"'Fraunces',serif",fontWeight:800,fontSize:mob?28:40,color:ENCRE}}>{d.titre}</div>
    <div style={{fontSize:mob?15:18,color:"#475569",maxWidth:560,lineHeight:1.55}}>{d.texte}</div>
    {actions}
  </div>;
  if(d.type==="essentiel"||d.type==="liste")return <div style={{display:"flex",flexDirection:"column",gap:mob?9:12}}>
    {d.etapes.map((e,j)=>vu(j)&&<div key={j} {...A(actif(j))} style={{...apparition,display:"flex",gap:12,alignItems:"flex-start",background:actif(j)?(d.ton==="alerte"?"#FEF2F2":`${col}12`):"#F8FAFC",border:`1.5px solid ${actif(j)?(d.ton==="alerte"?"#FCA5A5":`${col}66`):"#E2E8F0"}`,borderRadius:14,padding:mob?"10px 12px":"13px 16px",transition:"background .3s"}}>
      <span style={{flexShrink:0,width:mob?26:30,height:mob?26:30,borderRadius:"50%",background:d.ton==="alerte"?"#DC2626":col,color:"#fff",fontWeight:900,fontSize:mob?13:15,display:"flex",alignItems:"center",justifyContent:"center"}}>{d.ton==="alerte"?"!":j+1}</span>
      <div style={{fontSize:fs,color:ENCRE,lineHeight:1.55}}>{gras(e.texte)}</div>
    </div>)}
  </div>;
  if(d.type==="cartes")return <div style={{display:"grid",gridTemplateColumns:`repeat(auto-fill,minmax(${mob?140:210}px,1fr))`,gap:mob?9:12}}>
    {d.etapes.map((e,j)=>vu(j)&&<div key={j} {...A(actif(j))} style={{...apparition,background:actif(j)?`${col}12`:"#F8FAFC",border:`1.5px solid ${actif(j)?col:"#E2E8F0"}`,borderRadius:14,padding:mob?"10px 11px":"14px 15px"}}>
      <i className={`ti ti-${e.carte.ico||"point"}`} style={{fontSize:mob?22:28,color:col}}/>
      <div style={{fontWeight:800,fontSize:mob?14.5:17,color:ENCRE,margin:"5px 0 3px"}}>{e.carte.t}</div>
      <div style={{fontSize:mob?13:15,color:"#475569",lineHeight:1.5}}>{gras(e.carte.d)}</div>
    </div>)}
  </div>;
  if(d.type==="flux")return <div style={{display:"flex",flexDirection:"column",gap:mob?7:9}}>
    {d.etapes.map((e,j)=>vu(j)&&<div key={j} {...A(actif(j))} style={{...apparition,display:"flex",gap:12,alignItems:"center"}}>
      <span style={{flexShrink:0,minWidth:mob?34:42,height:mob?34:42,borderRadius:12,background:actif(j)?col:`${col}22`,color:actif(j)?"#fff":col,fontWeight:900,fontSize:mob?14:17,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 6px"}}>{e.etape.op||j+1}</span>
      <div style={{flex:1,background:actif(j)?`${col}12`:"#F8FAFC",border:`1.5px solid ${actif(j)?`${col}66`:"#E2E8F0"}`,borderRadius:12,padding:mob?"8px 11px":"10px 14px"}}>
        <b style={{fontSize:mob?14.5:17,color:ENCRE}}>{e.etape.l}</b> <span style={{fontSize:mob?13.5:16,color:"#475569"}}>— {gras(e.etape.d)}</span>
      </div>
    </div>)}
  </div>;
  if(d.type==="tableau")return <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:mob?12.5:15}}>
    <thead><tr>{d.entetes.map((h,j)=><th key={j} style={{background:col,color:"#fff",padding:mob?"7px 8px":"10px 12px",textAlign:"left",fontWeight:800}}>{h}</th>)}</tr></thead>
    <tbody>{d.lignes.map((l,j)=>j<k&&<tr key={j} {...A(j===k-1)} style={{...apparition,background:j===k-1?`${col}14`:j%2?"#F8FAFC":"#fff"}}>{l.map((c,m)=><td key={m} style={{padding:mob?"7px 8px":"9px 12px",borderBottom:"1px solid #E2E8F0",color:ENCRE,fontWeight:m?400:700,verticalAlign:"top",lineHeight:1.45}}>{gras(c)}</td>)}</tr>)}</tbody>
  </table></div>;
  if(d.type==="journal")return <div style={{display:"flex",flexDirection:"column",gap:mob?9:12}}>
    {d.ecritures.map((e,j)=>vu(j)&&<div key={j} {...A(actif(j))} style={{...apparition,border:`1.5px solid ${actif(j)?col:"#E2E8F0"}`,borderRadius:12,overflow:"hidden"}}>
      <div style={{background:actif(j)?`${col}14`:"#F8FAFC",padding:mob?"7px 10px":"9px 13px",fontWeight:800,fontSize:mob?13:15,color:ENCRE}}>{e.date?`${e.date} · `:""}{e.libelle}</div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:mob?12:14.5,fontVariantNumeric:"tabular-nums"}}><tbody>{e.lignes.map((l,m)=><tr key={m}>
        <td style={{padding:mob?"4px 8px":"5px 12px",width:mob?44:60,color:"#64748B",fontWeight:700}}>{l.c}</td>
        <td style={{padding:mob?"4px 8px":"5px 12px",color:ENCRE,paddingLeft:l.cr?(mob?22:40):undefined}}>{l.l}</td>
        <td style={{padding:mob?"4px 8px":"5px 12px",textAlign:"right",color:ENCRE,whiteSpace:"nowrap"}}>{l.d?fc(l.d,d.milliers):""}</td>
        <td style={{padding:mob?"4px 8px":"5px 12px",textAlign:"right",color:ENCRE,whiteSpace:"nowrap"}}>{l.cr?fc(l.cr,d.milliers):""}</td></tr>)}</tbody></table>
    </div>)}
  </div>;
  if(d.type==="fiches"){const f=(d.etapes[k]||d.etapes[0]).fiche;return <div key={f.v} style={{animation:"fadeIn .45s ease",maxWidth:820,margin:"0 auto"}}><Fiche K={K} f={f} col={col} grand={!mob}/></div>;}
  if(d.type==="exemple")return <div style={{display:"flex",flexDirection:"column",gap:mob?9:12}}>
    {d.enonce&&<div {...A(k===0)} style={{background:k===0?`${col}12`:"#F8FAFC",border:`1.5px solid ${k===0?`${col}66`:"#E2E8F0"}`,borderRadius:14,padding:mob?"10px 12px":"13px 16px",fontSize:mob?14:17,color:ENCRE,lineHeight:1.55}}>{gras(d.enonce)}</div>}
    <div style={{borderRadius:12,overflow:"hidden",border:"1.5px solid #E2E8F0"}}>{d.lignes.map(([l,v,st],j)=>{const e=d.etapes[k]||{};if(!(e.ligne>=j))return null;const r=st==="resultat",cur=e.partie==="ligne"&&e.ligne===j;
      return <div key={j} {...A(e.partie!=="conclusion"&&e.ligne===j)} style={{...{animation:"fadeIn .45s ease"},display:"flex",justifyContent:"space-between",gap:10,padding:mob?"8px 10px":"10px 14px",fontSize:mob?13.5:16,background:r?col:cur?`${col}14`:st==="total"?"#F1F5F9":"#fff",color:r?"#fff":ENCRE,fontWeight:st||cur?800:500,borderTop:j?"1px solid #E2E8F0":"none"}}>
        <span>{gras(l)}</span><span style={{whiteSpace:"nowrap",fontVariantNumeric:"tabular-nums",color:r?"#fff":v<0?"#B91C1C":ENCRE}}>{v<0?"− ":""}{fc(Math.abs(v))} FC</span></div>;})}</div>
    {(d.etapes[k]||{}).partie==="conclusion"&&<div data-actif="" style={{animation:"fadeIn .45s ease",background:"#ECFDF5",border:"1.5px solid #6EE7B7",borderRadius:14,padding:mob?"10px 12px":"13px 16px",fontSize:mob?14:17,color:ENCRE,lineHeight:1.55}}>{gras(d.conclusion)}</div>}
  </div>;
  if(d.type==="arbre")return <div style={{display:"flex",flexDirection:"column",gap:mob?8:11}}>
    <div style={{alignSelf:"center",background:col,color:"#fff",borderRadius:99,padding:mob?"8px 16px":"10px 22px",fontWeight:800,fontSize:mob?15:19}}>{d.question}</div>
    {d.branches.map((x,j)=>j<k&&<div key={j} {...A(j===k-1)} style={{animation:"fadeIn .45s ease",display:"grid",gridTemplateColumns:mob?"1fr":"1.2fr auto 1fr",gap:mob?4:12,alignItems:"center",background:j===k-1?`${col}12`:"#F8FAFC",border:`1.5px solid ${j===k-1?`${col}66`:"#E2E8F0"}`,borderRadius:14,padding:mob?"9px 11px":"12px 16px"}}>
      <div style={{fontSize:mob?13.5:16,color:ENCRE}}><b>{d.si||"Si"}</b> {gras(x.si)}</div>
      <i className="ti ti-arrow-right" style={{color:col,fontSize:20,display:mob?"none":"block"}}/>
      <div><div style={{fontWeight:800,fontSize:mob?14.5:17,color:col}}>{x.alors}</div><div style={{fontSize:mob?13:15,color:"#475569",lineHeight:1.45}}>{gras(x.d)}</div></div>
    </div>)}
  </div>;
  if(d.type==="schema"){const S=SCHEMAS[d.bloc.kind];if(!S)return null;
    return <div style={{maxWidth:820,margin:"0 auto"}}>
      {d.interactif&&<div style={{display:"inline-flex",alignItems:"center",gap:6,fontSize:12.5,fontWeight:800,color:col,background:`${col}14`,borderRadius:99,padding:"4px 11px",marginBottom:10}}><i className="ti ti-hand-finger"/>{d.badge||"Interactif : essayez, puis appuyez sur Suivant"}</div>}
      <S K={K} col={col} {...d.bloc}/>
      {d.bloc.note&&<div style={{fontSize:13,color:"#64748B",marginTop:10,lineHeight:1.5}}>{gras(d.bloc.note)}</div>}
    </div>;}
  if(d.type==="dilemme"){const et=d.etapes[k]||{},nOpt=d.etapes.slice(0,k+1).filter(e=>e.partie==="option").length;
    return <div style={{display:"flex",flexDirection:"column",gap:mob?9:12}}>
      <div style={{background:et.partie==="situation"?`${col}12`:"#F8FAFC",border:`1.5px solid ${et.partie==="situation"?col:"#E2E8F0"}`,borderRadius:14,padding:mob?"10px 12px":"13px 16px",fontSize:fs,color:ENCRE,lineHeight:1.55}}><b>{(d.etiquettes||{}).situation||"Situation."} </b>{gras(d.situation)}</div>
      <div style={{display:"grid",gridTemplateColumns:mob?"1fr":"1fr 1fr",gap:mob?8:12}}>{d.options.slice(0,nOpt).map((o,j)=><div key={j} style={{...apparition,border:`1.5px solid ${et.option===j?col:"#E2E8F0"}`,borderRadius:14,padding:mob?"9px 11px":"12px 14px",background:"#fff"}}>
        <div style={{fontWeight:800,fontSize:mob?14:16,color:ENCRE,marginBottom:6}}>{(d.etiquettes||{}).option||"Option"} {j+1}{(d.etiquettes||{}).deuxPoints||" : "}{gras(o.l)}</div>
        <div style={{fontSize:mob?13:15,color:"#15803D",lineHeight:1.5}}><i className="ti ti-thumb-up"/> {gras(o.pour)}</div>
        <div style={{fontSize:mob?13:15,color:"#B91C1C",lineHeight:1.5,marginTop:4}}><i className="ti ti-thumb-down"/> {gras(o.contre)}</div>
      </div>)}</div>
      {et.partie==="piste"&&<div style={{...apparition,background:"#ECFDF5",border:"1.5px solid #6EE7B7",borderRadius:14,padding:mob?"10px 12px":"13px 16px",fontSize:fs,color:ENCRE,lineHeight:1.55}}><b>{gras(d.question)}</b><br/>{gras(d.piste)}</div>}
    </div>;}
  return null;
}

// ── Caricature animée dans une diapositive : l'horloge avance de l'étape k jusqu'au début de l'étape suivante ──
function Scene({d,k,joue,onArrivee}){
  const S=scene(d.scene),bornes=d.etapes.map(e=>e.t);
  const debut=bornes[k]||0,finEtape=k+1<bornes.length?bornes[k+1]-0.02:(S?S.duree:0);
  const[t,sT]=useState(debut),tRef=useRef(debut),arr=useRef(onArrivee);arr.current=onArrivee;
  useEffect(()=>{tRef.current=debut;sT(debut);},[d.id,k]);
  useEffect(()=>{
    if(!S)return;
    if(!joue){if(tRef.current>=finEtape)arr.current&&arr.current();return;}
    let id,der=null;
    const pas=ts=>{if(der==null)der=ts;const n=Math.min(finEtape,tRef.current+Math.min(.1,(ts-der)/1000));der=ts;tRef.current=n;sT(n);
      if(n>=finEtape){arr.current&&arr.current();return;}id=requestAnimationFrame(pas);};
    id=requestAnimationFrame(pas);return()=>cancelAnimationFrame(id);
  },[joue,d.id,k,S,finEtape]);
  // Horloge de « vie » des personnages (respiration, clignement, bouche) : elle tourne tant que la diapositive est jouée,
  // y compris quand la scène attend la fin de la voix ; immobile si l'appareil demande moins d'animations
  const[h,sH]=useState(0);
  const reduit=typeof window!=="undefined"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(()=>{
    if(!joue||reduit)return;
    let id,der=null;
    const pas=ts=>{if(der!=null)sH(x=>x+Math.min(.1,(ts-der)/1000));der=ts;id=requestAnimationFrame(pas);};
    id=requestAnimationFrame(pas);return()=>cancelAnimationFrame(id);
  },[joue,reduit]);
  if(!S)return null;
  return <svg viewBox="0 0 320 200" role="img" aria-label={d.titre} style={{display:"block",width:"100%",height:"100%",maxHeight:"100%",fontFamily:"'Outfit',sans-serif"}}><VieContext.Provider value={joue&&!reduit?{h}:null}>{S.dessin(t)}</VieContext.Provider><Lumiere/></svg>;
}

// Affichage : chevrons ‹ › (passages français de la version anglaise, pour la voix) retirés partout sauf dans le texte dit
const affichage=d=>{const net=(v,cle)=>cle==="dit"?v:typeof v==="string"?sansChevrons(v):Array.isArray(v)?v.map(x=>net(x)):v&&typeof v==="object"&&!React.isValidElement(v)?Object.fromEntries(Object.entries(v).map(([c,x])=>[c,net(x,c)])):v;return net(d);};

// bilingue : textes mêlant français et anglais (parcours d'anglais), chaque passage est lu avec sa voix
// termes : textes français aux termes anglais (anglais pour la finance), chaque passage est lu avec la voix de sa langue
// anglais : version anglaise du parcours (bouton FR | EN) : { module, parcours, objectifs, textes, voix } ;
//   voix « en » (tout en anglais) ou « ef » (anglais, passages français entre ‹ › lus par la voix française)
export default function Diaporama({K,mob,mod,cle,parcours,col,onFermer,onFin,onEval,bilingue,termes,anglais}){
  const c=col||mod.col||K.em;
  // Parcours avec une version anglaise : explications en français ou tout en anglais (immersion), choix mémorisé sur l'appareil
  const[langue,sLangue]=useState(()=>{if(!anglais)return"fr";try{return localStorage.getItem("ec_diapo_langue")==="en"?"en":"fr";}catch(e){return"fr";}});
  const en=!!anglais&&langue==="en",voixEn=en&&anglais.voix==="ef"?"ef":"en";
  const modAff=useMemo(()=>en?anglais.module(mod):mod,[mod,en,anglais]);
  const diapos=useMemo(()=>construireDiapos(modAff,en?{parcours:anglais.parcours,objectifs:anglais.objectifs(mod.id),textes:anglais.textes}
    :{parcours,objectifs:OBJECTIFS_MODULES[mod.id]||mod.objectifs||[],textes:mod.textes}).map(d=>d.type==="couverture"?{...d,resume:modAff.resume}:d).map(affichage),[modAff,mod.id,parcours,en,anglais]);
  // Reprise : on repart de la dernière diapositive vue de ce module (gardée sur l'appareil), jamais de la dernière
  const[depart]=useState(()=>{const n=cle?lirePosition(cle):0;return n>0&&n<diapos.length-1?n:0;});
  const[i,sI]=useState(depart),[k,sK]=useState(0),[joue,sJoue]=useState(false),[lance,sLance]=useState(false);
  const[son,sSon]=useState(()=>!!synthese()&&lireSon()),[cc,sCc]=useState(true),[mode,sMode]=useState(modeVoix);
  const jeton=useRef(0),annuler=useRef(()=>{}),attente=useRef(null),debut=useRef(Date.now());
  const idAudio=useRef(`diapo-${Math.random()}`),voixFinie=useRef(false),animFinie=useRef(true);
  const d=diapos[i],e=d.etapes[k],derniere=i===diapos.length-1;

  const taire=useCallback(()=>{annuler.current();annuler.current=()=>{};clearTimeout(attente.current);const s=synthese();if(s&&s.speaking)s.cancel();},[]);
  // Écran allumé pendant le diaporama ; pause propre si le téléphone se met quand même en veille (src/audio/veille.js)
  useEcranAllume(joue);
  useAuRetour(()=>{if(joue&&!voixHDEnCours()){taire();jeton.current++;sJoue(false);}});
  useEffect(()=>{const autre=ev=>{if(ev.detail!==idAudio.current){taire();sJoue(false);}};
    window.addEventListener(EVT_AUDIO,autre);return()=>{window.removeEventListener(EVT_AUDIO,autre);taire();};},[taire]);
  useEffect(()=>{if(cle)ecrirePosition(cle,i,diapos.length);},[cle,i,diapos.length]);
  // Fin du module atteinte
  useEffect(()=>{if(derniere&&onFin)onFin(Math.round((Date.now()-debut.current)/1000));},[derniere]);

  const aller=useCallback((ni,nk=0)=>{taire();jeton.current++;sI(Math.max(0,Math.min(diapos.length-1,ni)));sK(nk);},[diapos.length,taire]);
  const suivant=useCallback(()=>{if(k+1<d.etapes.length){taire();jeton.current++;sK(k+1);}else if(!derniere)aller(i+1);else sJoue(false);},[k,d,derniere,i,aller,taire]);
  const precedent=useCallback(()=>{if(k>0){taire();jeton.current++;sK(k-1);}else if(i>0){const p=diapos[i-1];aller(i-1,p.etapes.length-1);}},[k,i,diapos,aller,taire]);

  // Lecture automatique : on dit l'étape, puis on passe à la suivante (voix finie ET animation arrivée)
  const avancerSiPret=useRef(()=>{});
  avancerSiPret.current=()=>{if(joue&&voixFinie.current&&animFinie.current){if(d.interactif){sJoue(false);return;}const j=jeton.current;attente.current=setTimeout(()=>{if(j===jeton.current)suivant();},k+1<d.etapes.length?300:650);}};
  useEffect(()=>{
    if(!joue||!e)return;
    const j=++jeton.current;voixFinie.current=false;animFinie.current=d.type!=="animation";
    // temps d'affichage minimal : si la voix se termine anormalement vite (appareil sans voix française), le texte reste lisible
    const t0=Date.now(),min=dureeSecours(e.dit+(e.en?` ${e.en}`:""))*500;
    // voix HD lue jusqu'au bout (hd) : pas de durée minimale, la pause après chaque étape reste toujours la même
    const fini=hd=>{if(j!==jeton.current)return;const r=hd?0:min-(Date.now()-t0);
      if(r>0){attente.current=setTimeout(()=>{if(j===jeton.current){voixFinie.current=true;avancerSiPret.current();}},r);return;}
      voixFinie.current=true;avancerSiPret.current();};
    // Voix HD : on télécharge d'avance les 3 étapes suivantes pour enchaîner sans attente du réseau
    if(son){const m=en?voixEn:bilingue?"bd":termes?"te":"fr",apres=[];for(let a=i,b=k+1;apres.length<3&&a<diapos.length;b=0,a++)for(;b<diapos[a].etapes.length&&apres.length<3;b++)apres.push(diapos[a].etapes[b]);
      if(e.en)prechargerHD(e.en,"en");apres.forEach(x=>{prechargerHD(x.dit,m);if(x.en)prechargerHD(x.en,"en");});}
    if(son){window.dispatchEvent(new CustomEvent(EVT_AUDIO,{detail:idAudio.current}));annuler.current=(en?(voixEn==="ef"?parlerAnglaisTermes:parlerAnglais):bilingue?parlerBilingue:termes?parlerTermes:parler)(e.dit,e.en?()=>{if(j!==jeton.current)return;annuler.current=parlerAnglais(e.en,fini);}:fini);}
    else{attente.current=setTimeout(()=>{if(j===jeton.current){voixFinie.current=true;avancerSiPret.current();}},dureeSecours(e.dit+(e.en?` ${e.en}`:""))*1000);}
    return()=>{annuler.current();clearTimeout(attente.current);};
  },[joue,i,k,son]);
  // Défilement automatique : le passage lu est amené à l'écran (au-dessus des flèches d'étape) sans que l'apprenant
  // ait à faire défiler. S'il remonte lui-même relire un passage précédent, on le laisse faire : le suivi reprend dès
  // qu'il revient au passage en cours, qu'il touche une flèche d'étape ou que la diapositive change.
  const zone=useRef(null),libre=useRef(false),geste=useRef(0);
  const placeActif=()=>{const z=zone.current,el=z&&z.querySelector("[data-actif]");if(!el)return null;
    const zr=z.getBoundingClientRect(),er=el.getBoundingClientRect(),haut=zr.top+8,bas=zr.bottom-(d.etapes.length>1?60:10);
    return{z,el,er,haut,bas,visible:er.top>=haut-2&&er.bottom<=bas+2};};
  useEffect(()=>{libre.current=false;if(zone.current)zone.current.scrollTop=0;},[i]);
  useEffect(()=>{
    const suivre=()=>{if(libre.current)return;const p=placeActif();if(!p||p.visible)return;
      // trop haut pour tenir entre le haut et les flèches : on aligne son début en haut de la zone
      const delta=p.er.height>p.bas-p.haut||p.er.top<p.haut?p.er.top-p.haut:p.er.bottom-p.bas;
      p.z.scrollBy({top:delta,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});};
    const r=requestAnimationFrame(suivre),t=setTimeout(suivre,500);
    return()=>{cancelAnimationFrame(r);clearTimeout(t);};
  },[i,k]);
  // Seuls les gestes de l'apprenant (doigt, molette, barre de défilement) comptent, pas le défilement automatique
  const gesteApprenant=()=>{geste.current=Date.now();};
  const auDefilement=()=>{if(Date.now()-geste.current>1200)return;geste.current=Date.now();const p=placeActif();if(p)libre.current=!p.visible;};
  const arriveeAnim=useCallback(()=>{animFinie.current=true;avancerSiPret.current();},[]);

  const lancer=()=>{sLance(true);if(derniere){aller(0);}sJoue(true);};
  const basculer=()=>{if(joue){taire();jeton.current++;sJoue(false);}else lancer();};
  const basculerSon=()=>{const n=!son;sSon(n);ecrireSon(n);if(!n)taire();};
  const basculerLangue=()=>{const l=en?"fr":"en";taire();jeton.current++;sLangue(l);try{localStorage.setItem("ec_diapo_langue",l);}catch(e){/* stockage indisponible */}
    if(joue){sJoue(false);setTimeout(()=>sJoue(true),30);}};
  const basculerVoix=()=>{const m=mode==="femme"?"homme":"femme";sMode(m);ecrireModeVoix(m);if(joue&&son){taire();jeton.current++;sJoue(false);setTimeout(()=>sJoue(true),30);}};
  const fermer=()=>{taire();onFermer&&onFermer();};

  // Clavier et défilement de la page bloqué
  useEffect(()=>{
    const touche=ev=>{if(ev.key==="Escape")fermer();else if(ev.key==="ArrowRight"){sLance(true);suivant();}else if(ev.key==="ArrowLeft")precedent();else if(ev.key===" "){ev.preventDefault();basculer();}};
    window.addEventListener("keydown",touche);return()=>window.removeEventListener("keydown",touche);
  });
  useEffect(()=>{const o=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=o;};},[]);

  const pct=Math.round(progression(diapos,i,k)*100);
  const btn={display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,border:"none",borderRadius:99,minHeight:40,padding:mob?"8px 11px":"8px 15px",fontWeight:800,fontSize:13.5,cursor:"pointer",fontFamily:"'Outfit',sans-serif"};
  const rond={...btn,width:42,padding:0,background:"rgba(255,255,255,.12)",color:"#fff"};
  const nEt=d.etapes.length;
  const actions=<div style={{display:"flex",justifyContent:"center",gap:10,flexWrap:"wrap",marginTop:mob?8:14}}>
    {onEval&&<button onClick={()=>{taire();onEval();}} className="bt" style={{...btn,background:c,color:"#fff",padding:"10px 18px",fontSize:15}}><i className="ti ti-checklist" style={{fontSize:18}}/>{(mod.textes&&mod.textes.evaluer)||"Passer à l'évaluation"}</button>}
    <button onClick={()=>aller(0)} className="bt" style={{...btn,background:"#F1F5F9",color:ENCRE,padding:"10px 16px"}}><i className="ti ti-rotate-clockwise"/>Revoir</button>
    <button onClick={fermer} className="bt" style={{...btn,background:"#F1F5F9",color:ENCRE,padding:"10px 16px"}}><i className="ti ti-door-exit"/>Quitter</button>
  </div>;
  return <div role="dialog" aria-modal="true" aria-label={`Diaporama : ${mod.titre}`} style={{position:"fixed",inset:0,zIndex:1000,background:"#0F172A",display:"flex",flexDirection:"column",fontFamily:"'Outfit',sans-serif"}}>
    {/* Bandeau */}
    <div style={{display:"flex",alignItems:"center",gap:10,padding:mob?"8px 10px":"10px 18px",background:c,color:"#fff"}}>
      <i className="ti ti-presentation" style={{fontSize:20}}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:mob?11:12,fontWeight:800,letterSpacing:.8,textTransform:"uppercase",opacity:.85,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{en?anglais.parcours:parcours} | {mod.textes&&mod.textes.module?`${mod.textes.module} ${String(mod.id).replace(/^[A-Z]+/,"")}`:`Module ${mod.id}`}</div>
        <div style={{fontWeight:800,fontSize:mob?14:16,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{modAff.titre}</div>
      </div>
      <span style={{fontWeight:800,fontSize:13,background:"rgba(255,255,255,.18)",borderRadius:99,padding:"5px 11px",whiteSpace:"nowrap"}}>{i+1} / {diapos.length}</span>
      <button onClick={fermer} className="bt" aria-label="Quitter le diaporama" title="Quitter (Échap)" style={{...rond,background:"rgba(255,255,255,.18)"}}><i className="ti ti-x" style={{fontSize:20}}/></button>
    </div>
    <div style={{height:4,background:"rgba(255,255,255,.15)"}}><div style={{width:`${pct}%`,height:"100%",background:"#FBBF24",transition:"width .4s"}}/></div>

    {/* Diapositive */}
    <div style={{flex:1,minHeight:0,display:"flex",alignItems:"center",justifyContent:"center",padding:mob?8:18}}>
      <div style={{position:"relative",width:"100%",maxWidth:1100,height:"100%",maxHeight:mob?"none":640,background:"#fff",borderRadius:mob?14:20,boxShadow:"0 20px 60px rgba(0,0,0,.45)",display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {d.type!=="couverture"&&d.type!=="fin"&&<div style={{display:"flex",alignItems:"center",gap:10,padding:mob?"10px 12px 6px":"16px 24px 8px"}}>
          <span style={{width:mob?32:38,height:mob?32:38,borderRadius:10,background:d.ton==="alerte"?"#DC2626":c,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><i className={`ti ti-${d.ico}`} style={{fontSize:mob?18:21}}/></span>
          <div style={{flex:1,fontFamily:"'Fraunces',serif",fontWeight:800,fontSize:mob?17:23,color:ENCRE,lineHeight:1.2}}>{d.titre}</div>
          {nEt>1&&<span style={{fontSize:12.5,fontWeight:800,color:c,background:`${c}14`,borderRadius:99,padding:"4px 10px",whiteSpace:"nowrap"}}>{k+1} : {nEt}</span>}
        </div>}
        <div ref={zone} onScroll={auDefilement} onTouchStart={gesteApprenant} onTouchMove={gesteApprenant} onWheel={gesteApprenant} onPointerDown={gesteApprenant} data-type={d.type} style={{flex:1,minHeight:0,overflowY:"auto",overscrollBehavior:"contain",padding:d.type==="animation"?(mob?"4px 8px 8px":"4px 24px 14px"):mob?`6px 12px ${nEt>1?58:14}px`:`8px 24px ${nEt>1?62:20}px`}}>
          {d.type==="animation"?<div style={{height:"100%",minHeight:mob?180:0,display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{width:"100%",maxWidth:760,aspectRatio:"16 / 10",maxHeight:"100%",...STYLE_CADRE}}><Scene d={d} k={k} joue={joue} onArrivee={arriveeAnim}/></div></div>
            :<Contenu K={K} d={d} k={k} col={c} mob={mob} actions={actions}/>}
        </div>
        {/* Flèches d'étape à l'intérieur de la diapositive */}
        {nEt>1&&<div style={{position:"absolute",right:mob?8:14,bottom:mob?8:12,display:"flex",gap:6}}>
          <button onClick={()=>{libre.current=false;sJoue(false);precedent();}} className="bt" disabled={i===0&&k===0} aria-label="Étape précédente" style={{...btn,width:36,minHeight:36,padding:0,background:"#F1F5F9",color:ENCRE,opacity:i===0&&k===0?.4:1}}><i className="ti ti-chevron-left" style={{fontSize:18}}/></button>
          <button onClick={()=>{libre.current=false;sJoue(false);sLance(true);suivant();}} className="bt" aria-label="Étape suivante" style={{...btn,width:36,minHeight:36,padding:0,background:c,color:"#fff"}}><i className="ti ti-chevron-right" style={{fontSize:18}}/></button>
        </div>}
        {!lance&&<button onClick={lancer} className="bt" aria-label="Lancer le diaporama" style={{position:"absolute",inset:0,background:"rgba(15,23,42,.28)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span style={{...btn,background:c,color:"#fff",fontSize:16,padding:"13px 24px",boxShadow:"0 10px 30px rgba(0,0,0,.35)"}}><i className="ti ti-player-play" style={{fontSize:20}}/>{depart>0&&i===depart?`Reprendre à la diapositive ${depart+1}`:`Lancer le diaporama${son?" commenté":""}`}</span></button>}
        {!lance&&depart>0&&i===depart&&<button onClick={()=>{aller(0);lancer();}} className="bt" style={{...btn,position:"absolute",left:"50%",bottom:14,transform:"translateX(-50%)",background:"rgba(255,255,255,.92)",color:c,fontSize:13.5,padding:"8px 15px"}}><i className="ti ti-rotate" style={{fontSize:16}}/>Depuis le début</button>}
      </div>
    </div>

    {/* Sous-titres */}
    {cc&&lance&&e&&<div aria-live="polite" style={{margin:mob?"0 8px 6px":"0 auto 8px",maxWidth:980,width:mob?"auto":"calc(100% - 36px)",background:"rgba(0,0,0,.72)",color:"#fff",borderRadius:10,padding:mob?"7px 10px":"9px 16px",fontSize:mob?13.5:16,lineHeight:1.45,textAlign:"center",maxHeight:mob?88:96,overflowY:"auto"}}>{sansChevrons(e.dit)}{e.en&&<><br/><i style={{color:"#FDBA74"}}>{e.en}</i></>}</div>}

    {/* Réseau lent : voix HD en cours de chargement, avec le choix de la voix du téléphone */}
    {joue&&son&&<AttenteVoixHD sombre sx={{margin:mob?"0 8px 4px":"0 auto 6px"}}/>}

    {/* Barre de commandes */}
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:mob?6:10,padding:mob?"6px 8px 10px":"8px 18px 14px",flexWrap:"wrap"}}>
      <button onClick={()=>{sJoue(false);aller(i-1);}} disabled={i===0} className="bt" aria-label="Diapositive précédente" title="Diapositive précédente" style={{...rond,opacity:i===0?.4:1}}><i className="ti ti-player-skip-back" style={{fontSize:19}}/></button>
      <button onClick={basculer} className="bt" aria-label={joue?"Pause":"Lecture"} style={{...btn,background:"#fff",color:c,minWidth:mob?96:120}}><i className={`ti ti-${joue?"player-pause":derniere?"rotate-clockwise":"player-play"}`} style={{fontSize:19}}/>{joue?"Pause":derniere?"Revoir":lance?"Reprendre":"Lecture"}</button>
      <button onClick={()=>{sJoue(false);sLance(true);aller(i+1);}} disabled={derniere} className="bt" aria-label="Diapositive suivante" title="Diapositive suivante" style={{...rond,opacity:derniere?.4:1}}><i className="ti ti-player-skip-forward" style={{fontSize:19}}/></button>
      <span style={{width:1,height:26,background:"rgba(255,255,255,.2)",margin:"0 2px"}}/>
      <button onClick={()=>sCc(!cc)} className="bt" aria-pressed={cc} aria-label={cc?"Masquer les sous-titres":"Afficher les sous-titres"} title="Sous-titres" style={{...rond,background:cc?"#fff":"rgba(255,255,255,.12)",color:cc?ENCRE:"#fff",fontSize:13,fontWeight:900}}>CC</button>
      {anglais&&<button onClick={basculerLangue} className="bt" aria-label={en?"Explications en anglais : passer en français":"Explications en français : passer en anglais"} title={en?"Explanations in English":"Explications en français"}
        style={{...btn,background:"rgba(255,255,255,.12)",color:"#fff",gap:4,padding:"8px 12px"}}><span style={{opacity:en?.55:1,fontWeight:en?600:900}}>FR</span><span style={{opacity:.5}}>|</span><span style={{opacity:en?1:.55,fontWeight:en?900:600}}>EN</span></button>}
      {synthese()&&<button onClick={basculerSon} className="bt" aria-pressed={son} aria-label={son?"Couper la voix":"Activer la voix"} title={son?"Couper la voix":"Activer la voix"} style={rond}><i className={`ti ti-${son?"volume":"volume-off"}`} style={{fontSize:19}}/></button>}
      {synthese()&&son&&<button onClick={basculerVoix} className="bt" aria-label={`Voix ${mode==="femme"?"de femme":"d'homme"} : changer`} title="Changer de voix" style={{...btn,background:"rgba(255,255,255,.12)",color:"#fff"}}><i className={`ti ti-${mode==="femme"?"woman":"man"}`} style={{fontSize:17}}/>{mob?"":mode==="femme"?"Femme":"Homme"}</button>}
    </div>
  </div>;
}
