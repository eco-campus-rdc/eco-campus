import React,{useCallback,useEffect,useState}from"react";
import{getAuth}from"firebase/auth";

// ══════════════════ E-MAILS AUTOMATIQUES : SUIVI DES ENVOIS (onglet Audit de l'administrateur) ══════════════════
// Deux sources, lues par le serveur (POST /api/courriels { action: "suivi" }) :
//   - le journal de la tâche quotidienne (journalTaches) : combien d'e-mails sont partis et combien ont échoué, jour par jour ;
//   - les événements Brevo : pour chaque e-mail, s'il a été délivré, ouvert, cliqué ou rejeté (et pourquoi).
// Tout e-mail d'Éco-Campus passe par Brevo : les relances automatiques (étiquette « relance-auto ») sont séparées des autres
// (e-mails du site via EmailJS, codes d'accès, messages Gmail envoyés depuis contact@).
const STATUTS={clique:["Cliqué","em"],ouvert:["Ouvert","em"],delivre:["Délivré","in_"],envoye:["Envoyé, en cours","t3"],differe:["Différé","wa"],rejete:["Rejeté","er"],bloque:["Bloqué","er"],spam:["Signalé spam","er"]};
const fJour=j=>new Date(j+"T12:00:00").toLocaleDateString("fr-FR",{weekday:"short",day:"2-digit",month:"short"});
const fHeure=ms=>ms?new Date(ms).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",timeZone:"Africa/Kinshasa"}):"—";
const pc=(a,b)=>b?` · ${Math.round(a*100/b)} %`:"";

async function chargerSuivi(jours){
  const u=getAuth().currentUser;if(!u)throw new Error("Reconnectez-vous.");
  const r=await fetch("/api/courriels",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${await u.getIdToken()}`},body:JSON.stringify({action:"suivi",jours})});
  const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw new Error(d.raison||"Erreur du serveur.");return d;
}

export default function SuiviCourriels({K,mob}){
  const[jours,sJours]=useState(7),[d,sD]=useState(null),[err,sErr]=useState(""),[busy,sBusy]=useState(false),[tout,sTout]=useState(false),[vue,sVue]=useState("relances");
  const charger=useCallback(async j=>{sBusy(true);sErr("");try{sD(await chargerSuivi(j));}catch(e){sErr(e.message);}finally{sBusy(false);}},[]);
  useEffect(()=>{charger(jours);},[charger,jours]);
  const carte={background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"14px 16px",marginBottom:14};
  const puce=on=>({border:`1px solid ${on?K.in_:K.b1}`,background:on?K.in_:K.c2,color:on?"#fff":K.t2,borderRadius:99,padding:"5px 12px",fontWeight:700,fontSize:12.5,cursor:"pointer",fontFamily:"'Outfit',sans-serif"});
  const Kpi=({v,l,c})=><div style={{background:K.c2,borderRadius:12,padding:"9px 12px",flex:"1 1 110px"}}><div style={{fontSize:21,fontWeight:900,color:c||K.t1}}>{v}</div><div style={{fontSize:12,color:K.t2,fontWeight:600}}>{l}</div></div>;
  const g=d&&d.brevo&&d.brevo[vue],t=g&&g.totaux,msgs=(g&&g.messages)||[];
  const nb=k=>d&&d.brevo&&d.brevo[k]?d.brevo[k].totaux.envoyes:0;
  const totalJournal=d?d.journal.reduce((s,x)=>s+x.mails,0):0,echecsJournal=d?d.journal.reduce((s,x)=>s+x.echecs,0):0;

  return <div style={carte}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap",marginBottom:6}}>
      <div style={{fontWeight:800,fontSize:15,color:K.t1}}><i className="ti ti-mail-check" style={{color:K.in_,marginRight:6}}/>E-mails automatiques : suivi des envois</div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
        {[7,14,30].map(j=><button key={j} onClick={()=>sJours(j)} className="bt" style={puce(jours===j)}>{j} jours</button>)}
        <button onClick={()=>charger(jours)} disabled={busy} className="bt" style={puce(false)} aria-label="Actualiser"><i className="ti ti-refresh" style={busy?{display:"inline-block",animation:"spin .8s linear infinite"}:undefined}/></button>
      </div>
    </div>
    <div style={{fontSize:13,color:K.t2,lineHeight:1.55,marginBottom:10}}>Ce que Brevo a constaté pour chaque e-mail : délivré dans la boîte, ouvert, cliqué ou rejeté. Tous les e-mails d'Éco-Campus passent par Brevo ; les relances du matin sont séparées des autres (site, codes d'accès, Gmail). Les e-mails de test ne sont pas comptés.</div>
    {err&&<div style={{fontSize:13,fontWeight:700,color:K.er,marginBottom:8}}>{err}</div>}
    {!d&&!err&&<div style={{fontSize:13,color:K.t3}}>Chargement…</div>}
    {d&&<>
      {d.brevo&&<div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
        {[["relances","Relances automatiques"],["autres","Autres e-mails (site, Gmail)"]].map(([k,l])=><button key={k} onClick={()=>{sVue(k);sTout(false);}} className="bt" style={puce(vue===k)}>{l} · {nb(k)}</button>)}
      </div>}
      {t?<div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}}>
        <Kpi v={t.envoyes} l="Envoyés"/><Kpi v={t.delivres} l={`Délivrés${pc(t.delivres,t.envoyes)}`} c={K.in_}/><Kpi v={t.ouverts} l={`Ouverts${pc(t.ouverts,t.delivres)}`} c={K.em}/>
        <Kpi v={t.rejetes} l="Rejetés ou bloqués" c={t.rejetes?K.er:K.t3}/><Kpi v={t.enAttente} l="En cours" c={K.t3}/>
      </div>:<div style={{fontSize:13,color:d.brevoErreur?K.wa:K.t3,marginBottom:10}}>{d.brevoErreur||"Clé Brevo non enregistrée : seul le journal des envois est disponible."}</div>}

      {vue==="relances"&&<><div style={{fontSize:13,fontWeight:800,color:K.t1,marginBottom:6}}>Relances, jour par jour <span style={{fontWeight:600,color:K.t3}}>· {totalJournal} parti{totalJournal>1?"s":""}{echecsJournal?`, ${echecsJournal} échec${echecsJournal>1?"s":""}`:""}</span></div>
      <div style={{display:"grid",gridTemplateColumns:mob?"repeat(2,1fr)":"repeat(auto-fill,minmax(118px,1fr))",gap:6,marginBottom:12}}>
        {d.journal.map(x=>{const sans=!x.passages;return <div key={x.jour} title={sans?"La tâche du matin n'a pas laissé de trace ce jour-là : elle n'a pas tourné ou s'est arrêtée avant la fin":""} style={{background:sans?K.waBg:K.c2,border:`1px solid ${sans?K.waBd:K.b0}`,borderRadius:10,padding:"7px 9px"}}>
          <div style={{fontSize:12,color:K.t3,fontWeight:700,textTransform:"capitalize"}}>{fJour(x.jour)}</div>
          <div style={{fontSize:14,fontWeight:800,color:sans?K.wa:K.t1}}>{sans?"Pas de passage":`${x.mails} e-mail${x.mails>1?"s":""}`}</div>
          {x.echecs>0&&<div style={{fontSize:12,fontWeight:800,color:K.er}}>{x.echecs} échec{x.echecs>1?"s":""}</div>}
        </div>;})}
      </div></>}

      {t&&<>
        <div style={{fontSize:13,fontWeight:800,color:K.t1,marginBottom:4}}>{msgs.length?"Détail par destinataire":(vue==="relances"?"Aucune relance sur la période.":"Aucun autre e-mail sur la période.")}</div>
        {(tout?msgs:msgs.slice(0,25)).map((m,i)=>{const[l,c]=STATUTS[m.statut]||[m.statut,"t3"];return <div key={i} style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"baseline",fontSize:12.5,color:K.t2,padding:"6px 0",borderTop:`1px solid ${K.b0}`}}>
          <span style={{color:K.t3,minWidth:88,fontFamily:"'JetBrains Mono',monospace",fontSize:11.5}}>{fHeure(m.date)}</span>
          <b style={{color:K.t1,minWidth:mob?0:190,wordBreak:"break-all"}}>{m.mail}</b>
          <span style={{flex:"1 1 180px",minWidth:0}}>{m.sujet}{m.raison&&<span style={{display:"block",color:K.er,fontSize:12}}>{m.raison}</span>}</span>
          <span style={{fontWeight:800,color:K[c]||K.t3,whiteSpace:"nowrap"}}>{l}</span>
        </div>;})}
        {msgs.length>25&&<button onClick={()=>sTout(!tout)} className="bt" style={{...puce(false),marginTop:8}}>{tout?"Réduire":`Voir les ${msgs.length} e-mails`}</button>}
      </>}
    </>}
  </div>;
}
