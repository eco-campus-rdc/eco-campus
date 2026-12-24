import React,{useMemo,useState}from"react";
import{resumePsycho,csvPsycho,dateHeure,duree,SEUIL_PSY}from"./psycho";

// ══════════════════ ADMIN › PILOTAGE › TESTS PSYCHOTECHNIQUES ══════════════════
// Qui a passé les tests, avec quels résultats ; statistiques par type de test et par niveau ; export CSV.
const COL_FAMILLE={"Mode concours":"#0F766E","Test mixte":"#1E4FA3","Suites et schémas":"#7C3AED","Puzzle de la carte":"#15803D","Où se trouve ?":"#C2410C"};

export default function Psychotechnique({K,mob,scores,exclus=[]}){
  const R=useMemo(()=>resumePsycho(scores,{exclus}),[scores,exclus]);
  const[q,sQ]=useState(""),[ouvert,sOuvert]=useState(null),[tout,sTout]=useState(false);
  const filtre=q.trim().toLowerCase();
  const liste=R.personnes.filter(p=>!filtre||`${p.nom} ${p.mail}`.toLowerCase().includes(filtre));
  const vus=tout||filtre?liste:liste.slice(0,15);
  const carte={background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"14px 16px",marginBottom:14};
  const couleur=p=>p>=SEUIL_PSY?K.em:p>=50?K.wa:K.er;
  const exporter=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csvPsycho(R)],{type:"text/csv;charset=utf-8"}));a.download=`tests-psychotechniques-${new Date().toISOString().slice(0,10)}.csv`;a.click();};

  return <div style={{animation:"fadeIn .35s ease"}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:12}}>
      <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:21,color:K.t1}}><i className="ti ti-brain" style={{color:K.in_,marginRight:7,fontSize:20}}/>Tests psychotechniques</div>
      <button onClick={exporter} disabled={!R.total} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:K.c2,border:`1px solid ${K.b1}`,borderRadius:10,padding:"8px 13px",color:K.t1,fontWeight:800,fontSize:13,cursor:R.total?"pointer":"default",opacity:R.total?1:.5,fontFamily:"'Outfit',sans-serif"}}><i className="ti ti-file-spreadsheet" style={{fontSize:16,color:"#15803D"}}/>Exporter (Excel)</button>
    </div>

    {/* Chiffres clés */}
    <div style={{display:"grid",gridTemplateColumns:mob?"repeat(2,1fr)":"repeat(5,1fr)",gap:8,marginBottom:14}}>
      {[[R.total,"Tests passés",K.in_],[R.personnes.length,"Personnes",K.t1],[R.moyenne==null?"—":`${R.moyenne} %`,"Score moyen",K.em],[R.reussite==null?"—":`${R.reussite} %`,`Réussis (≥ ${SEUIL_PSY} %)`,K.wa],
        [`${R.j7.tests} · ${R.j30.tests}`,"Tests sur 7 j · 30 j","#7C3AED"]].map(([v,l,c])=><div key={l} className="tile" style={{padding:"12px 13px",cursor:"default"}}>
        <div style={{fontWeight:900,fontSize:20,color:c,lineHeight:1.1}}>{v}</div>
        <div style={{fontSize:12,color:K.t3,marginTop:4}}>{l}</div>
      </div>)}
    </div>
    <div style={{fontSize:12.5,color:K.t3,margin:"-6px 0 14px"}}>Personnes actives : {R.j7.personnes} sur les 7 derniers jours, {R.j30.personnes} sur les 30 derniers jours.</div>

    {!R.total?<div style={{...carte,textAlign:"center",color:K.t3,fontSize:14}}>Aucun test passé pour l'instant. Les résultats apparaîtront ici dès qu'un apprenant aura terminé un test (Carrière › Tests psychotechniques).</div>:<>

    {/* Par type de test et niveau */}
    <div style={carte}>
      <div style={{fontWeight:800,fontSize:15,color:K.t1,marginBottom:3}}>Par type de test et niveau</div>
      <div style={{fontSize:12.5,color:K.t3,marginBottom:10}}>Un taux de réussite très haut signale un niveau trop facile ; très bas, un niveau trop difficile.</div>
      <div style={{display:"flex",flexDirection:"column",gap:7}}>
        {R.parTest.map(g=>{const c=COL_FAMILLE[g.famille]||K.in_;return <div key={g.famille+g.label} style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",background:K.c2,border:`1px solid ${K.b0}`,borderRadius:10,padding:"8px 11px"}}>
          <div style={{flex:"2 1 200px",minWidth:0}}>
            <div style={{fontWeight:700,fontSize:13.5,color:K.t1}}>{g.label}</div>
            <div style={{fontSize:12,color:c,fontWeight:700}}>{g.famille}</div>
          </div>
          <div style={{flex:"1 1 120px",fontSize:12.5,color:K.t2}}>{g.n} test{g.n>1?"s":""} · {g.personnes} pers.</div>
          <div style={{flex:"1 1 150px"}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:K.t3,marginBottom:3}}><span>moy. <b style={{color:couleur(g.moyenne)}}>{g.moyenne} %</b></span><span>réussite {g.reussite} %</span></div>
            <div style={{height:5,background:K.b0,borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",width:`${g.reussite}%`,background:c,borderRadius:99}}/></div>
          </div>
        </div>;})}
      </div>
    </div>

    {/* Par matière (détail enregistré depuis la mise en ligne du bilan par matière) */}
    {R.parMatiere.length>0&&<div style={carte}>
      <div style={{fontWeight:800,fontSize:15,color:K.t1,marginBottom:3}}>Réussite par matière</div>
      <div style={{fontSize:12.5,color:K.t3,marginBottom:10}}>Toutes les questions des tests mixtes et « Suites et schémas », de la matière la moins réussie à la mieux réussie.</div>
      <div style={{display:"grid",gridTemplateColumns:mob?"1fr":"1fr 1fr",gap:"8px 18px"}}>
        {R.parMatiere.map(m=><div key={m.id}>
          <div style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:13,color:K.t1,marginBottom:3}}><span>{m.label}</span><span><b style={{color:couleur(m.pct)}}>{m.pct} %</b> <span style={{color:K.t3,fontSize:12}}>({m.bonnes}/{m.total})</span></span></div>
          <div style={{height:6,background:K.b0,borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",width:`${Math.max(m.pct,2)}%`,background:couleur(m.pct),borderRadius:99}}/></div>
        </div>)}
      </div>
    </div>}

    {/* Par personne */}
    <div style={carte}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap",marginBottom:10}}>
        <div style={{fontWeight:800,fontSize:15,color:K.t1}}>Par personne ({R.personnes.length})</div>
        <input value={q} onChange={e=>sQ(e.target.value)} placeholder="Rechercher un nom ou un e-mail" style={{flex:"0 1 260px",background:K.c2,border:`1px solid ${K.b1}`,borderRadius:9,padding:"7px 10px",color:K.t1,fontSize:13.5,fontFamily:"'Outfit',sans-serif"}}/>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {vus.map(p=>{const open=ouvert===p.uid;return <div key={p.uid} style={{background:K.c2,border:`1px solid ${K.b0}`,borderRadius:10,padding:"8px 11px"}}>
          <div onClick={()=>sOuvert(open?null:p.uid)} className="bt" style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",cursor:"pointer"}}>
            <div style={{flex:"2 1 180px",minWidth:0}}>
              <div style={{fontWeight:700,fontSize:13.5,color:K.t1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.nom||p.mail||"Apprenant"}</div>
              {p.mail&&<div style={{fontSize:12,color:K.t3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.mail}</div>}
            </div>
            <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:12,fontWeight:800,borderRadius:99,padding:"3px 9px",background:K.inBg,color:K.in_,border:`1px solid ${K.inBd}`}}>{p.n} test{p.n>1?"s":""}</span>
              <span style={{fontSize:12,fontWeight:800,borderRadius:99,padding:"3px 9px",background:`${couleur(p.meilleur)}14`,color:couleur(p.meilleur),border:`1px solid ${couleur(p.meilleur)}33`}}>meilleur {p.meilleur} %</span>
              <span style={{fontSize:12,color:K.t2}}>moy. {p.moyenne} %</span>
              <span style={{fontSize:12,color:K.t3}}>{dateHeure(p.dernier).slice(0,10)}</span>
              <i className={`ti ti-chevron-${open?"up":"down"}`} style={{color:K.t3}}/>
            </div>
          </div>
          {open&&<div style={{marginTop:8,borderTop:`1px solid ${K.b0}`,paddingTop:7,display:"flex",flexDirection:"column",gap:4}}>
            {p.tests.map(s=><div key={s.id||`${s.t}-${s.niveau}`} style={{display:"flex",gap:8,flexWrap:"wrap",fontSize:12.5,color:K.t2,alignItems:"baseline"}}>
              <span style={{color:K.t3,minWidth:mob?0:118}}>{dateHeure(s.t)||"date inconnue"}</span>
              <span style={{flex:"1 1 160px",fontWeight:600}}>{s.niveauLabel||s.niveau}</span>
              <span style={{fontWeight:800,color:couleur(s.pct)}}>{s.pct} %</span>
              <span style={{color:K.t3}}>{s.score}/{s.total}{s.erreurs!=null?` · ${s.erreurs} erreur${s.erreurs>1?"s":""}`:""}{s.dureeUtilisee!=null?` · ${duree(s.dureeUtilisee)}`:""}</span>
            </div>)}
          </div>}
        </div>;})}
      </div>
      {!filtre&&liste.length>15&&<button onClick={()=>sTout(!tout)} className="bt" style={{background:"none",border:"none",color:K.in_,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif",padding:"8px 0 0"}}>{tout?"Réduire":`Voir les ${liste.length} personnes`}</button>}
      {filtre&&!liste.length&&<div style={{fontSize:13,color:K.t3}}>Aucune personne ne correspond à « {q} ».</div>}
    </div>
    </>}
  </div>;
}
