import React,{useMemo,useState}from"react";
import{groupesDoublons,planFusion,planRetablissement,finParDefaut}from"./comptesDoubles";

// ══════════════════ ADMINISTRATION : COMPTES EN DOUBLE ══════════════════
// Apprenants réinscrits avec une autre adresse (mot de passe oublié). Le compte connecté le plus récemment est proposé
// comme compte à garder ; « Fusionner » lui transfère la progression, les scores et l'abonnement le plus favorable de l'autre,
// qui ne reçoit plus d'e-mails ni de relances. onFusion(gardeUid, champsGarde, ancienUid, champsAncien) écrit dans Firestore.
// « Rétablir ce compte » (comptes déjà fusionnés) refait la fusion dans l'autre sens, quand le mauvais compte a été gardé :
// onRetablir(retabliUid, champsRetabli, neutraliseUid, champsNeutralise).
const fJ=ms=>ms?new Date(ms).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"}):"jamais";
const nMods=u=>Object.values(u.progress||{}).filter(v=>v==="done").length;
const abo=u=>u.abonnement==="actif"?`actif jusqu'au ${u.dateExpiration?new Date(u.dateExpiration).toLocaleDateString("fr-FR"):"—"}`:u.abonnement||"aucun";

export default function Doublons({K,mob,users,connexions,onFusion,onLienMdp,onRetablir}){
  const groupes=useMemo(()=>groupesDoublons(users,connexions),[users,connexions]);
  const[choix,sChoix]=useState({}),[busy,sBusy]=useState(""),[ret,sRet]=useState(null),[fin,sFin]=useState("");
  const fusionnes=users.filter(u=>u.fusionneVers);
  const carte={background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:16,padding:mob?"13px":"16px 18px",marginBottom:12};
  const bt=(v)=>({display:"inline-flex",alignItems:"center",gap:5,border:v==="p"?"none":`1px solid ${K.b1}`,background:v==="p"?K.em:K.c2,color:v==="p"?"#fff":K.t1,borderRadius:10,padding:"7px 12px",fontWeight:800,fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif",minHeight:36});
  const fusionner=async(g,k)=>{
    const garde=g.find(u=>u.uid===(choix[k]||g[0].uid)),autres=g.filter(u=>u.uid!==garde.uid);
    if(!window.confirm(`Garder le compte ${garde.mail} et y fusionner :\n${autres.map(u=>`• ${u.mail}`).join("\n")}\n\nLa progression, les scores et l'abonnement le plus long sont transférés. Les autres comptes ne reçoivent plus d'e-mails et n'ont plus d'accès.`))return;
    sBusy(k);
    try{let cible=garde;
      for(const a of autres){const p=planFusion(cible,a);await onFusion(cible.uid,p.garde,a.uid,p.ancien);cible={...cible,...p.garde};}
    }catch(e){window.alert("Fusion impossible : "+e.message);}
    sBusy("");
  };
  const ouvrir=u=>{const g=users.find(x=>x.uid===u.fusionneVers);sRet(ret===u.uid?null:u.uid);sFin(g?finParDefaut(u,g):"");};
  const retablir=async(u,g)=>{
    if(!window.confirm(`Rétablir le compte ${u.mail} ?\n\nIl reprend la progression, les scores et l'accès de ${g.mail}${fin?` (accès jusqu'au ${new Date(fin+"T12:00:00").toLocaleDateString("fr-FR")})`:""}.\n${g.mail} est neutralisé : à la connexion, il renvoie vers ${u.mail}.`))return;
    sBusy(u.uid);
    try{const p=planRetablissement(u,g,fin);await onRetablir(u.uid,p.retabli,g.uid,p.neutralise);sRet(null);}
    catch(e){window.alert("Rétablissement impossible : "+e.message);}
    sBusy("");
  };
  return <div>
    <div style={{...carte,background:K.inBg,border:`1px solid ${K.inBd}`,fontSize:13.5,color:K.t2,lineHeight:1.55}}>
      <b style={{color:K.t1}}>Comptes en double probables</b> : même nom, ou adresses presque identiques. Le compte <b>connecté le plus récemment</b> est proposé par défaut ; vérifiez avant de fusionner. Pour un apprenant qui a seulement oublié son mot de passe, envoyez-lui plutôt un <b>lien de mot de passe</b>.
    </div>
    {!groupes.length&&<div style={{...carte,textAlign:"center",color:K.t3,fontSize:14}}>Aucun doublon probable.</div>}
    {groupes.map(g=>{const k=g.map(u=>u.uid).join("-"),sel=choix[k]||g[0].uid;
      return <div key={k} style={carte}>
        <div style={{fontWeight:800,fontSize:15,color:K.t1,marginBottom:8}}><i className="ti ti-users-group" style={{color:K.wa,marginRight:6}}/>{g[0].nom}</div>
        {g.map(u=><label key={u.uid} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"9px 10px",borderRadius:12,marginBottom:6,cursor:"pointer",background:sel===u.uid?K.emBg:K.c2,border:`1px solid ${sel===u.uid?K.emBd:K.b0}`}}>
          <input type="radio" name={k} checked={sel===u.uid} onChange={()=>sChoix(c=>({...c,[k]:u.uid}))} style={{marginTop:3}}/>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontWeight:700,fontSize:14,color:K.t1,wordBreak:"break-all"}}>{u.mail}{sel===u.uid&&<span style={{marginLeft:7,fontSize:11.5,fontWeight:800,color:K.em}}>à garder</span>}</div>
            <div style={{fontSize:12.5,color:K.t3,lineHeight:1.5}}>{u.nom} · dernière connexion : <b style={{color:K.t2}}>{fJ(u.derniere)}</b> · inscrit le {u.createdAt||"—"} · {nMods(u)} module{nMods(u)>1?"s":""} terminé{nMods(u)>1?"s":""} · abonnement : {abo(u)}</div>
          </div>
          <button onClick={e=>{e.preventDefault();onLienMdp(u);}} title="Envoyer un lien pour choisir un nouveau mot de passe" className="bt" style={{...bt("s"),padding:"6px 9px"}}><i className="ti ti-key"/>{mob?"":"Lien mot de passe"}</button>
        </label>)}
        <div style={{display:"flex",justifyContent:"flex-end",marginTop:4}}><button onClick={()=>fusionner(g,k)} disabled={!!busy} className="bt" style={{...bt("p"),opacity:busy?.5:1}}><i className="ti ti-git-merge"/>{busy===k?"Fusion…":"Fusionner dans le compte gardé"}</button></div>
      </div>;})}
    {fusionnes.length>0&&<div style={carte}>
      <div style={{fontWeight:800,fontSize:14,color:K.t1,marginBottom:6}}>Comptes déjà fusionnés ({fusionnes.length})</div>
      <div style={{fontSize:12.5,color:K.t3,lineHeight:1.5,marginBottom:4}}>Le mauvais compte a été gardé (adresse mal saisie, e-mails qui n'arrivent pas) ? <b style={{color:K.t2}}>Rétablir ce compte</b> refait la fusion dans l'autre sens.</div>
      {fusionnes.map(u=>{const g=users.find(x=>x.uid===u.fusionneVers),ouvert=ret===u.uid;
        return <div key={u.uid} style={{fontSize:13,color:K.t2,padding:"7px 0",borderTop:`1px solid ${K.b0}`}}>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:mob?"wrap":"nowrap"}}>
            <div style={{flex:"1 1 220px",minWidth:0,overflowWrap:"anywhere",lineHeight:1.5}}>
              <div style={{fontWeight:700,color:K.t1}}>{u.mail}</div>
              <div style={{fontSize:12.5,color:K.t3}}>fusionné dans <span style={{color:K.t2}}>{u.fusionneVersMail||"—"}</span>{u.fusionneLe?` le ${new Date(u.fusionneLe).toLocaleDateString("fr-FR")}`:""}</div>
            </div>
            {onRetablir&&g&&!g.fusionneVers&&<button onClick={()=>ouvrir(u)} className="bt" style={{...bt(ouvert?"p":"s"),padding:"6px 10px",flexShrink:0}}><i className="ti ti-arrow-back-up"/>Rétablir ce compte</button>}
          </div>
          {ouvert&&g&&<div style={{marginTop:8,background:K.c2,border:`1px solid ${K.b0}`,borderRadius:12,padding:"11px 12px",lineHeight:1.55}}>
            <div style={{color:K.t1,fontWeight:700,marginBottom:4,overflowWrap:"anywhere"}}>{u.mail} redevient le compte de connexion</div>
            <div style={{fontSize:12.5,color:K.t3,marginBottom:8,overflowWrap:"anywhere"}}>Il reprend la progression et les scores des deux comptes. {g.mail} (abonnement : {abo(g)}) est neutralisé : à la connexion, il renvoie vers {u.mail}.</div>
            <label style={{display:"block",fontSize:12.5,fontWeight:700,color:K.t1,marginBottom:4}}>Fin de l'accès</label>
            <input type="date" value={fin} onChange={e=>sFin(e.target.value)} style={{padding:"8px 10px",background:K.card,border:`1px solid ${K.b1}`,borderRadius:10,color:K.t1,fontSize:14,fontFamily:"'Outfit',sans-serif",marginBottom:4}}/>
            <div style={{fontSize:12,color:K.t3,marginBottom:9}}>Proposée : la date la plus lointaine des deux comptes. Aucun montant n'est enregistré en recette.</div>
            <div style={{display:"flex",gap:8,justifyContent:"flex-end",flexWrap:"wrap"}}>
              <button onClick={()=>sRet(null)} className="bt" style={bt("s")}>Annuler</button>
              <button onClick={()=>retablir(u,g)} disabled={!!busy} className="bt" style={{...bt("p"),opacity:busy?.5:1}}><i className="ti ti-arrow-back-up"/>{busy===u.uid?"Rétablissement…":"Rétablir"}</button>
            </div>
          </div>}
        </div>;})}
    </div>}
  </div>;
}
