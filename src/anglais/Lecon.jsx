import React,{useState,useEffect,useRef}from"react";
import{Dessin}from"./Dessins";
import{segmentsExemple,exempleSimple}from"./fiches";
import{parlerAnglais,synthese,EVT_AUDIO}from"../mines/voix";

// ══════════════════ ANGLAIS : FICHES ILLUSTRÉES ET JEU DES PAIRES (blocs de leçon) ══════════════════
// kind « fiches » : une fiche par phrasal verb (verbe, sens, exemple avec la particule en couleur, traduction, dessin,
// prononciation anglaise). kind « memoire » : jeu des paires anglais ↔ français, pour s'entraîner (non noté) ; consigne
// facultative (par défaut celle des phrasal verbs), utilisée aussi par le parcours d'anglais pour la finance.

const ORANGE="#EA580C";
export function Exemple({ex,col=ORANGE,taille=15}){
  return <span style={{fontStyle:"italic",fontSize:taille,lineHeight:1.5}}>{segmentsExemple(ex).map((s,i)=>s.fort?<b key={i} style={{color:col,fontStyle:"italic"}}>{s.t}</b>:<React.Fragment key={i}>{s.t}</React.Fragment>)}</span>;
}

export function Ecouter({K,texte,col=ORANGE,petit}){
  const[parle,sParle]=useState(false),annuler=useRef(()=>{});
  useEffect(()=>()=>annuler.current(),[]);
  if(!synthese())return null;
  const dire=()=>{const s=synthese();if(s.speaking)s.cancel();window.dispatchEvent(new CustomEvent(EVT_AUDIO,{detail:"anglais"}));sParle(true);annuler.current=parlerAnglais(texte,()=>sParle(false));};
  return <button onClick={dire} className="bt" aria-label={`Écouter : ${texte}`} title="Écouter la prononciation"
    style={{display:"inline-flex",alignItems:"center",gap:4,border:`1px solid ${col}55`,background:parle?col:`${col}12`,color:parle?"#fff":col,borderRadius:99,padding:petit?"3px 8px":"5px 11px",fontSize:petit?11.5:12.5,fontWeight:800,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>
    <i className={`ti ti-${parle?"volume":"volume-2"}`} style={{fontSize:petit?13:15}}/>{petit?"":"Écouter"}</button>;
}

export function Fiche({K,f,col,grand}){
  return <div style={{display:"grid",gridTemplateColumns:"minmax(0,1.25fr) minmax(0,1fr)",gap:12,alignItems:"center",padding:grand?"6px 0":"12px 0"}}>
    <div style={{minWidth:0}}>
      <div style={{fontFamily:"'Fraunces',serif",fontWeight:800,fontSize:grand?30:21,color:K.t1,lineHeight:1.1}}>{f.v.charAt(0).toUpperCase()+f.v.slice(1)}</div>
      <div style={{fontSize:grand?16:14,color:K.t2,lineHeight:1.5,margin:"6px 0 8px"}}>{f.sens}</div>
      <div style={{color:K.t1}}><Exemple ex={f.ex} col={col||ORANGE} taille={grand?18:15}/></div>
      <div style={{fontSize:grand?14:12.5,color:K.t3,margin:"3px 0 8px"}}>{f.fr}</div>
      <Ecouter K={K} texte={exempleSimple(f.ex)} col={col||ORANGE}/>
    </div>
    <div style={{background:"#fff",borderRadius:12}}><Dessin scene={f.scene} titre={exempleSimple(f.ex)}/></div>
  </div>;
}

export function Fiches({K,col,fiches=[]}){
  return <div>{fiches.map((f,i)=><div key={f.v} style={{borderTop:i?`1px solid ${K.b0}`:"none"}}><Fiche K={K} f={f} col={col}/></div>)}</div>;
}

// ── Jeu des paires : retrouver chaque phrasal verb et son sens ──
const melanger=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
export function Memoire({K,col,paires=[],consigne="Retournez deux cartes : un phrasal verb et son sens."}){
  const c=col||ORANGE;
  const nouvelles=()=>melanger(paires.flatMap(([en,fr],i)=>[{id:`e${i}`,p:i,t:en,en:true},{id:`f${i}`,p:i,t:fr,en:false}]));
  const[cartes,sCartes]=useState(nouvelles),[ouvertes,sOuvertes]=useState([]),[trouvees,sTrouvees]=useState([]),[coups,sCoups]=useState(0);
  const fini=trouvees.length===paires.length;
  useEffect(()=>{if(ouvertes.length<2)return;const[a,b]=ouvertes.map(id=>cartes.find(x=>x.id===id));
    const t=setTimeout(()=>{if(a.p===b.p&&a.en!==b.en)sTrouvees(x=>[...x,a.p]);sOuvertes([]);},a.p===b.p?350:900);return()=>clearTimeout(t);},[ouvertes,cartes]);
  const tourner=k=>{if(ouvertes.length>=2||ouvertes.includes(k.id)||trouvees.includes(k.p))return;const o=[...ouvertes,k.id];sOuvertes(o);if(o.length===2)sCoups(n=>n+1);};
  const rejouer=()=>{sCartes(nouvelles());sOuvertes([]);sTrouvees([]);sCoups(0);};
  return <div>
    <div style={{fontSize:13,color:K.t2,marginBottom:10,lineHeight:1.5}}>{consigne} Les paires trouvées restent visibles. <b>Ce jeu ne compte pas dans la note</b> : il sert à mémoriser avant l'évaluation.</div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(118px,1fr))",gap:8}}>
      {cartes.map(k=>{const vu=ouvertes.includes(k.id)||trouvees.includes(k.p),ok=trouvees.includes(k.p);
        return <button key={k.id} onClick={()=>tourner(k)} className="bt" aria-label={vu?k.t:"Carte cachée"} style={{minHeight:74,borderRadius:12,padding:"8px 9px",cursor:vu?"default":"pointer",fontFamily:"'Outfit',sans-serif",
          border:`1.5px solid ${ok?"#16A34A":vu?c:K.b1}`,background:ok?"#ECFDF5":vu?"#fff":`linear-gradient(135deg,${c},${c}B0)`,color:vu?K.t1:"#fff",
          fontSize:k.en?15:12.5,fontWeight:k.en?900:600,lineHeight:1.3,transition:"background .25s"}}>
          {vu?k.t:<i className="ti ti-cards" style={{fontSize:22,opacity:.85}}/>}</button>;})}
    </div>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,marginTop:10,flexWrap:"wrap"}}>
      <span style={{fontSize:13,color:K.t2}}>{fini?<b style={{color:"#16A34A"}}>Bravo ! {paires.length} paires en {coups} coups{coups<=paires.length+2?" : mémoire d'éléphant 🐘":""}</b>:<>Paires trouvées : <b>{trouvees.length} / {paires.length}</b> · coups : {coups}</>}</span>
      <button onClick={rejouer} className="bt" style={{display:"inline-flex",alignItems:"center",gap:5,background:K.c2,border:`1px solid ${K.b1}`,color:K.t2,borderRadius:99,padding:"6px 12px",fontSize:12.5,fontWeight:800,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}><i className="ti ti-refresh"/>Rejouer</button>
    </div>
  </div>;
}

export const SCHEMAS_ANGLAIS={fiches:Fiches,memoire:Memoire};
