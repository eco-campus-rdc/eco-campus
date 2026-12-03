import React,{useEffect,useState}from"react";
import{getAuth}from"firebase/auth";

// ══════════════════ RELANCES AUTOMATIQUES PAR E-MAIL (onglet Audit de l'administrateur) ══════════════════
// Réglage de la séquence envoyée chaque matin à 8 h par la tâche quotidienne (src/auto/courriels.js, functions/taches.js) :
// clé API Brevo (vérifiée puis gardée côté serveur, jamais réaffichée), marche / arrêt, aperçu des envois du jour, e-mail de test.
const ETAPES=[["Accès expiré","Une fois, pour une échéance de moins de 30 jours"],["Accès qui expire dans 7 jours","Invitation à renouveler"],["Essai gratuit : 2 jours restants","Choix de l'abonnement"],
  ["J+1 après l'inscription","Si aucun module n'est commencé : « votre premier module gratuit vous attend »"],["J+3 après l'inscription","Si aucun module n'est commencé : « 15 minutes par jour suffisent »"],
  ["10 jours sans connexion","« Vous nous manquez », une fois par période d'inactivité"]];
const LIB={expire:"Accès expiré",exp7:"Expire dans 7 jours",essai2:"Fin d'essai",j1:"J+1",j3:"J+3",j10:"10 jours sans connexion"};

async function appel(methode,corps){
  const u=getAuth().currentUser;if(!u)throw new Error("Reconnectez-vous.");
  const r=await fetch("/api/courriels",{method:methode,headers:{"Content-Type":"application/json",Authorization:`Bearer ${await u.getIdToken()}`},body:corps?JSON.stringify(corps):undefined});
  const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw new Error(d.raison||"Erreur du serveur.");return d;
}

export default function RelancesEmail({K,mob}){
  const[etat,sEtat]=useState(null),[cle,sCle]=useState(""),[a,sA]=useState("contact@ecocampus-rdc.com"),[msg,sMsg]=useState(null),[busy,sBusy]=useState(""),[apercu,sApercu]=useState(null),[ouvert,sOuvert]=useState(false);
  useEffect(()=>{appel("GET").then(sEtat).catch(e=>sMsg({ko:true,t:e.message}));},[]);
  const faire=async(nom,corps,apres)=>{sBusy(nom);sMsg(null);try{const d=await appel("POST",corps);apres(d);}catch(e){sMsg({ko:true,t:e.message});}finally{sBusy("");}};
  const bouton=(prim)=>({display:"inline-flex",alignItems:"center",gap:6,border:prim?"none":`1px solid ${K.b1}`,background:prim?K.in_:K.c2,color:prim?"#fff":K.t2,borderRadius:9,padding:"8px 13px",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif"});
  const champ={flex:"1 1 220px",minWidth:0,padding:"9px 12px",borderRadius:9,border:`1px solid ${K.b1}`,background:K.card,color:K.t1,fontSize:14,fontFamily:"'Outfit',sans-serif"};
  const actif=etat&&etat.configure&&etat.actif;
  return <div style={{background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"14px 16px",marginBottom:14}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}>
      <div style={{fontWeight:800,fontSize:15,color:K.t1}}><i className="ti ti-mail-fast" style={{color:K.in_,marginRight:6}}/>Relances automatiques par e-mail</div>
      {etat&&<span style={{fontSize:12,fontWeight:800,borderRadius:99,padding:"3px 10px",background:actif?K.emBg:K.waBg,color:actif?K.em:K.wa,border:`1px solid ${actif?K.emBd:K.waBd}`}}>{!etat.configure?"Clé Brevo à enregistrer":actif?"Actives · chaque jour à 8 h":"En pause"}</span>}
    </div>
    <div style={{fontSize:13,color:K.t2,lineHeight:1.55,margin:"6px 0 10px"}}>Envoyées par Brevo depuis contact@ecocampus-rdc.com : un e-mail par semaine au plus et par apprenant, jamais aux comptes qui ont coupé « Copie par e-mail », et rien d'antérieur à la mise en route (pas d'envoi en rafale aux anciens comptes).
      <button onClick={()=>sOuvert(!ouvert)} className="bt" style={{background:"none",border:"none",color:K.in_,fontWeight:700,cursor:"pointer",padding:"0 4px",fontSize:13,fontFamily:"'Outfit',sans-serif"}}>{ouvert?"Masquer la séquence":"Voir la séquence"}</button></div>
    {ouvert&&<div style={{display:"flex",flexDirection:"column",gap:5,marginBottom:10}}>{ETAPES.map(([t,d],i)=><div key={t} style={{display:"flex",gap:8,fontSize:13,color:K.t2,background:K.c2,borderRadius:9,padding:"7px 10px"}}><b style={{color:K.t1,minWidth:18}}>{i+1}.</b><span><b style={{color:K.t1}}>{t}</b> · {d}</span></div>)}</div>}

    {etat&&etat.configure&&<div style={{fontSize:13,color:K.t2,marginBottom:10}}>Clé Brevo enregistrée (…{etat.fin}){etat.compte?` · compte ${etat.compte}`:""}{etat.depuis?` · en service depuis le ${new Date(etat.depuis).toLocaleDateString("fr-FR")}`:""}.</div>}
    <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}}>
      <input type="password" autoComplete="off" value={cle} onChange={e=>sCle(e.target.value)} placeholder={etat&&etat.configure?"Remplacer la clé API Brevo (xkeysib-…)":"Clé API Brevo (xkeysib-…)"} style={champ}/>
      <button disabled={!cle||!!busy} onClick={()=>faire("cle",{action:"cle",cle},d=>{sEtat(d);sCle("");sMsg({t:"Clé vérifiée auprès de Brevo et enregistrée : les relances partiront demain à 8 h."});})} className="bt" style={{...bouton(true),opacity:!cle||busy?.6:1}}><i className="ti ti-key"/>{busy==="cle"?"Vérification…":"Enregistrer la clé"}</button>
    </div>
    {etat&&etat.configure&&<div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:8}}>
      <button disabled={!!busy} onClick={()=>faire("apercu",{action:"apercu"},d=>sApercu(d.liste))} className="bt" style={bouton(false)}><i className="ti ti-eye"/>{busy==="apercu"?"Calcul…":"Aperçu des envois de demain"}</button>
      <button disabled={!!busy} onClick={()=>faire("actif",{action:"actif",actif:!etat.actif},d=>{sEtat(d);sMsg({t:d.actif?"Relances réactivées.":"Relances mises en pause : aucun e-mail ne partira."});})} className="bt" style={bouton(false)}><i className={`ti ti-${etat.actif?"player-pause":"player-play"}`}/>{etat.actif?"Mettre en pause":"Réactiver"}</button>
    </div>}
    {etat&&etat.configure&&<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
      <input type="email" value={a} onChange={e=>sA(e.target.value)} style={champ} aria-label="Adresse pour l'e-mail de test"/>
      <button disabled={!a||!!busy} onClick={()=>faire("test",{action:"test",a},d=>sMsg({t:`${d.envoyes} e-mails de test envoyés à ${a} (J+1, 10 jours sans connexion, expiration dans 7 jours).`}))} className="bt" style={bouton(false)}><i className="ti ti-send"/>{busy==="test"?"Envoi…":"Envoyer un test"}</button>
    </div>}
    {msg&&<div style={{marginTop:10,fontSize:13,fontWeight:700,color:msg.ko?K.er:K.em}}>{msg.t}</div>}
    {apercu&&<div style={{marginTop:10}}>
      <div style={{fontSize:13,fontWeight:800,color:K.t1,marginBottom:6}}>{apercu.length?`${apercu.length} e-mail${apercu.length>1?"s":""} partiraient au prochain passage :`:"Aucun e-mail ne partirait au prochain passage."}</div>
      {apercu.slice(0,30).map((m,i)=><div key={i} style={{display:"flex",gap:8,flexWrap:"wrap",fontSize:12.5,color:K.t2,padding:"5px 0",borderTop:`1px solid ${K.b0}`}}>
        <b style={{color:K.t1,minWidth:mob?0:160}}>{m.nom||m.mail}</b><span style={{color:K.t3}}>{m.mail}</span><span style={{marginLeft:"auto",fontWeight:800,color:K.in_}}>{LIB[m.type]||m.type}</span></div>)}
    </div>}
  </div>;
}
