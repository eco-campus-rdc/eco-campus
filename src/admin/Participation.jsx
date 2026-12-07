import React,{useMemo,useState}from"react";
import{participation,csvParticipation}from"./participation";
import{SEUIL_ELEMENT}from"../attest/regles";

// ══════════════════ ADMIN › PILOTAGE › STATISTIQUES : PARTICIPATION AUX PARCOURS ══════════════════
// Parcours les plus et les moins suivis, taux de participation et d'achèvement, entonnoir par élément et point de décrochage.
const TRIS=[["participants","Les plus suivis"],["achevement","Achèvement"],["moyenne","Moyenne des notes"]];

export default function Participation({K,mob,users,exclus=[]}){
  const R=useMemo(()=>participation(users,{exclus}),[users,exclus]);
  const[tri,sTri]=useState("participants"),[ouvert,sOuvert]=useState(null);
  const carte={background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"14px 16px",marginBottom:14};
  const liste=useMemo(()=>R.parcours.slice().sort((a,b)=>(b[tri]??-1)-(a[tri]??-1)||b.participants-a.participants),[R,tri]);
  const max=Math.max(1,...R.parcours.map(p=>p.participants));
  const suivis=R.parcours.filter(p=>p.participants>0);
  const plus=suivis[0],moins=suivis.length>1?suivis[suivis.length-1]:null;
  const exporter=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csvParticipation(R)],{type:"text/csv;charset=utf-8"}));a.download=`participation-parcours-${new Date().toISOString().slice(0,10)}.csv`;a.click();};
  const pill=(txt,c,bg,bd)=><span style={{fontSize:11.5,fontWeight:800,borderRadius:99,padding:"2px 8px",background:bg,color:c,border:`1px solid ${bd}`,whiteSpace:"nowrap"}}>{txt}</span>;

  return <div style={{animation:"fadeIn .35s ease",marginBottom:18}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:12}}>
      <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:21,color:K.t1}}><i className="ti ti-chart-bar" style={{color:K.in_,marginRight:7,fontSize:20}}/>Participation aux parcours</div>
      <button onClick={exporter} disabled={!R.apprenants} className="bt" style={{display:"inline-flex",alignItems:"center",gap:6,background:K.c2,border:`1px solid ${K.b1}`,borderRadius:10,padding:"8px 13px",color:K.t1,fontWeight:800,fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}><i className="ti ti-file-spreadsheet" style={{fontSize:16,color:"#15803D"}}/>Exporter (Excel)</button>
    </div>

    {/* Chiffres clés */}
    <div style={{display:"grid",gridTemplateColumns:mob?"repeat(2,1fr)":"repeat(5,1fr)",gap:8,marginBottom:8}}>
      {[[R.apprenants,"Apprenants inscrits",K.t1],[`${R.taux} %`,`Ont commencé un parcours (${R.participants})`,K.in_],[R.parcoursParParticipant??"—","Parcours suivis par participant","#7C3AED"],
        [R.achevement==null?"—":`${R.achevement} %`,"Parcours commencés et terminés",K.em],[R.actifs30,"Actifs sur 30 jours (évaluations)",K.wa]].map(([v,l,c])=><div key={l} className="tile" style={{padding:"12px 13px",cursor:"default"}}>
        <div style={{fontWeight:900,fontSize:20,color:c,lineHeight:1.1}}>{v}</div>
        <div style={{fontSize:12,color:K.t3,marginTop:4}}>{l}</div>
      </div>)}
    </div>
    {plus&&<div style={{fontSize:13.5,color:K.t2,margin:"0 0 14px"}}>
      Le plus suivi : <b style={{color:K.t1}}>{plus.titre}</b> ({plus.participants} apprenant{plus.participants>1?"s":""}, {plus.taux} %).
      {moins&&<> Le moins suivi parmi les parcours commencés : <b style={{color:K.t1}}>{moins.titre}</b> ({moins.participants}).</>}
      {R.parcours.length-suivis.length>0&&<> {R.parcours.length-suivis.length} parcours n'ont encore aucun participant.</>}
    </div>}

    {/* Classement des parcours */}
    <div style={carte}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap",marginBottom:4}}>
        <div style={{fontWeight:800,fontSize:15,color:K.t1}}>Classement des parcours</div>
        <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{TRIS.map(([k,l])=><button key={k} onClick={()=>sTri(k)} className="bt" style={{fontSize:12.5,fontWeight:700,borderRadius:99,padding:"5px 11px",cursor:"pointer",fontFamily:"'Outfit',sans-serif",background:tri===k?K.in_:K.c2,color:tri===k?"#fff":K.t2,border:`1px solid ${tri===k?K.in_:K.b1}`}}>{l}</button>)}</div>
      </div>
      <div style={{fontSize:12.5,color:K.t3,marginBottom:10}}>Taux de participation : part des {R.apprenants} apprenants qui ont commencé le parcours. Touchez un parcours pour voir où les apprenants s'arrêtent.</div>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {liste.map((p,i)=>{const open=ouvert===p.id;return <div key={p.id} style={{background:K.c2,border:`1px solid ${K.b0}`,borderRadius:10,padding:"9px 11px"}}>
          <div onClick={()=>sOuvert(open?null:p.id)} className="bt" style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",cursor:"pointer"}}>
            <div style={{width:22,fontWeight:900,fontSize:13,color:K.t3,flexShrink:0}}>{i+1}</div>
            <div style={{flex:"2 1 190px",minWidth:0}}>
              <div style={{fontWeight:700,fontSize:13.5,color:K.t1,display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>{p.titre}
                {tri==="participants"&&p===plus&&pill("Le plus suivi",K.em,K.emBg,K.emBd)}
                {tri==="participants"&&p===moins&&pill("Le moins suivi",K.wa,K.waBg,K.waBd)}
                {!p.participants&&pill("Aucun participant",K.er,K.erBg,K.erBd)}</div>
              <div style={{height:6,background:K.b0,borderRadius:99,overflow:"hidden",marginTop:5}}><div style={{height:"100%",width:`${p.participants/max*100}%`,background:K.in_,borderRadius:99}}/></div>
            </div>
            <div style={{display:"flex",gap:mob?10:16,alignItems:"center",flexWrap:"wrap",fontSize:12.5,color:K.t2}}>
              <span><b style={{color:K.t1,fontSize:14}}>{p.participants}</b> · {p.taux} %</span>
              <span title="Progression moyenne des participants">prog. <b style={{color:K.t1}}>{p.progression??"—"}{p.progression!=null?" %":""}</b></span>
              <span title="Participants qui ont tout terminé">terminés <b style={{color:K.t1}}>{p.termines}</b></span>
              <span title="Certificats de réussite possibles">réussis <b style={{color:K.em}}>{p.reussis}</b></span>
              <span>moy. <b style={{color:p.moyenne==null?K.t3:p.moyenne>=SEUIL_ELEMENT?K.em:K.wa}}>{p.moyenne??"—"}{p.moyenne!=null?" %":""}</b></span>
              <i className={`ti ti-chevron-${open?"up":"down"}`} style={{color:K.t3}}/>
            </div>
          </div>
          {open&&<div style={{marginTop:9,borderTop:`1px solid ${K.b0}`,paddingTop:8}}>
            {p.decrochage&&<div style={{fontSize:12.5,color:K.wa,fontWeight:700,marginBottom:7}}><i className="ti ti-trending-down" style={{marginRight:5}}/>Principal décrochage : {p.decrochage.perte} apprenant{p.decrochage.perte>1?"s":""} s'arrêtent entre « {p.decrochage.apres} » et « {p.decrochage.avant} ».</div>}
            {!p.participants?<div style={{fontSize:12.5,color:K.t3}}>Personne n'a encore commencé ce parcours.</div>:
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              {p.etapes.map(e=><div key={e.cle} style={{display:"grid",gridTemplateColumns:mob?"minmax(0,1fr) 64px":"minmax(0,1fr) 160px 74px",gap:8,alignItems:"center",fontSize:12.5}}>
                <div style={{color:e.final?K.t1:K.t2,fontWeight:e.final?700:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.titre}</div>
                {!mob&&<div style={{height:5,background:K.b0,borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",width:`${e.faits/p.participants*100}%`,background:e.final?K.em:K.in_,borderRadius:99}}/></div>}
                <div style={{textAlign:"right",color:K.t3,whiteSpace:"nowrap"}}><b style={{color:K.t1}}>{e.faits}</b> / {p.participants}</div>
              </div>)}
            </div>}
            <div style={{fontSize:12,color:K.t3,marginTop:7}}>{p.actifs30} participant{p.actifs30>1?"s":""} actif{p.actifs30>1?"s":""} sur ce parcours ces 30 derniers jours.</div>
          </div>}
        </div>;})}
      </div>
    </div>

    {/* Modules */}
    <div style={{display:"grid",gridTemplateColumns:mob?"1fr":"1fr 1fr",gap:14}}>
      {[["Modules les plus suivis","trending-up",K.em,R.plusSuivis],["Modules les moins suivis","trending-down",K.wa,R.moinsSuivis]].map(([t,ico,c,L])=><div key={t} style={{...carte,marginBottom:0}}>
        <div style={{fontWeight:800,fontSize:15,color:K.t1,marginBottom:8}}><i className={`ti ti-${ico}`} style={{color:c,marginRight:6}}/>{t}</div>
        {!L.length?<div style={{fontSize:13,color:K.t3}}>{R.plusSuivis.length?"Pas encore assez de modules commencés pour comparer.":"Aucun module commencé pour l'instant."}</div>:
        L.map(m=><div key={m.cle} style={{display:"flex",justifyContent:"space-between",gap:10,padding:"6px 0",borderBottom:`1px solid ${K.b0}`,fontSize:13}}>
          <div style={{minWidth:0}}><div style={{color:K.t1,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.titre}</div><div style={{fontSize:12,color:K.t3}}>{m.parcours}</div></div>
          <b style={{color:c,whiteSpace:"nowrap"}}>{m.apprenants} appr.</b>
        </div>)}
      </div>)}
    </div>
    <div style={{fontSize:12.5,color:K.t3,margin:"10px 0 0"}}>{R.jamais.length} module{R.jamais.length>1?"s":""} sur {R.nModules} n'{R.jamais.length>1?"ont":"a"} encore été commencé{R.jamais.length>1?"s":""} par aucun apprenant. Comptes administrateur et formateurs exclus.</div>
  </div>;
}
