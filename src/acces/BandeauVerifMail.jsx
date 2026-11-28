import React,{useCallback,useEffect,useRef,useState}from"react";
import{getAuth,sendEmailVerification}from"firebase/auth";
import{mailVerifie,lienRetour,attenteRenvoi,messageErreurEnvoi}from"./verifMail";
import{SITE_URL}from"../site";

// ══════════════════ VÉRIFICATION SOUPLE DE L'ADRESSE E-MAIL ══════════════════
// État relu dans Firebase Authentication (au chargement, au retour sur l'onglet, sur « J'ai confirmé ») ;
// recopie dans users/{uid}.mailVerifie par le serveur (/api/verifmail) pour le badge de l'administration.

const CLE_ENVOI="ec-verifmail-envoi";
const lireEnvoi=()=>{try{return +sessionStorage.getItem(CLE_ENVOI)||0;}catch{return 0;}};
const ecrireEnvoi=t=>{try{sessionStorage.setItem(CLE_ENVOI,String(t));}catch{}};
const retourDuLien=()=>{try{return new URLSearchParams(window.location.search).get("mailverifie")==="1";}catch{return false;}};

// Envoi du lien de confirmation (inscription et renvoi) ; sans adresse de retour si le domaine n'est pas autorisé
export async function envoyerLienVerification(user){
  try{await sendEmailVerification(user,{url:lienRetour(SITE_URL)});}
  catch(e){
    if(e&&/continue-uri|unauthorized-domain/.test(e.code||""))await sendEmailVerification(user);
    else throw e;
  }
  ecrireEnvoi(Date.now());
}

export function useVerifMail({uid,enregistre,charge}){
  const[verifie,sVerifie]=useState(()=>mailVerifie(getAuth().currentUser));
  const[dernier,sDernier]=useState(lireEnvoi);
  const[maintenant,sMaintenant]=useState(Date.now());
  const[msg,sMsg]=useState(null),[busy,sBusy]=useState(false);
  const[confirme,sConfirme]=useState(retourDuLien);
  const synchro=useRef(null);
  const user=getAuth().currentUser;
  const mail=user?.email||"";

  const actualiser=useCallback(async()=>{
    const u=getAuth().currentUser;if(!u)return false;
    try{await u.reload();}catch(e){}
    const v=mailVerifie(getAuth().currentUser);
    sVerifie(v);
    if(v){try{await getAuth().currentUser.getIdToken(true);}catch(e){}}
    return v;
  },[]);

  // Tant que l'adresse n'est pas confirmée : relecture au chargement et à chaque retour sur l'application
  useEffect(()=>{
    if(verifie)return;
    actualiser();
    const h=()=>{if(document.visibilityState==="visible")actualiser();};
    document.addEventListener("visibilitychange",h);window.addEventListener("focus",h);
    return()=>{document.removeEventListener("visibilitychange",h);window.removeEventListener("focus",h);};
  },[verifie,actualiser]);

  // Recopie pour l'administration, une fois par état et par session
  useEffect(()=>{
    if(!uid||!charge||enregistre===verifie||synchro.current===verifie)return;
    synchro.current=verifie;
    (async()=>{try{const u=getAuth().currentUser;if(!u)return;
      await fetch("/api/verifmail",{method:"POST",headers:{Authorization:`Bearer ${await u.getIdToken()}`}});}catch(e){}})();
  },[uid,charge,enregistre,verifie]);

  // Compte à rebours du bouton « Renvoyer »
  const attente=attenteRenvoi(dernier,maintenant),enAttente=attente>0;
  useEffect(()=>{if(!enAttente)return;const t=setInterval(()=>sMaintenant(Date.now()),1000);return()=>clearInterval(t);},[enAttente]);

  const renvoyer=useCallback(async()=>{
    const u=getAuth().currentUser;if(!u)return;
    sMsg(null);sBusy(true);
    try{await envoyerLienVerification(u);const t=Date.now();sDernier(t);sMaintenant(t);
      sMsg({t:"o",m:`Lien envoyé à ${u.email}. Ouvrez l'e-mail d'Éco-Campus RDC (regardez aussi dans les spams), touchez le lien, puis revenez ici.`});}
    catch(e){sMsg({t:"e",m:messageErreurEnvoi(e&&e.code)});}
    sBusy(false);
  },[]);
  const jaiConfirme=useCallback(async()=>{
    sMsg(null);sBusy(true);
    const v=await actualiser();
    if(!v)sMsg({t:"e",m:"Adresse pas encore confirmée : ouvrez le lien reçu par e-mail, puis touchez à nouveau « J'ai confirmé »."});
    sBusy(false);
  },[actualiser]);
  const fermerConfirmation=useCallback(()=>{
    sConfirme(false);
    try{const p=new URLSearchParams(window.location.search);p.delete("mailverifie");const q=p.toString();window.history.replaceState(null,"",window.location.pathname+(q?`?${q}`:""));}catch(e){}
  },[]);

  return{verifie,mail,attente,msg,busy,renvoyer,jaiConfirme,confirme,fermerConfirmation};
}

const bouton=(K,p)=>({display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,padding:"9px 14px",borderRadius:11,fontSize:13.5,fontWeight:800,cursor:"pointer",fontFamily:"'Outfit',sans-serif",minHeight:40,
  ...(p?{background:`linear-gradient(135deg,${K.emD},${K.em})`,color:"#fff",border:"none"}:{background:"transparent",color:K.t1,border:`1px solid ${K.b1}`})});

function Boutons({K,v}){
  return <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:10}}>
    <button onClick={v.jaiConfirme} disabled={v.busy} className="bt" style={{...bouton(K,true),opacity:v.busy?.6:1}}><i className="ti ti-circle-check"/>J'ai confirmé</button>
    <button onClick={v.renvoyer} disabled={v.busy||v.attente>0} className="bt" style={{...bouton(K,false),opacity:v.busy||v.attente>0?.55:1}}><i className="ti ti-send"/>{v.attente>0?`Renvoyer (${v.attente} s)`:"Renvoyer le lien"}</button>
  </div>;
}
function Message({K,msg}){
  if(!msg)return null;const e=msg.t==="e";
  return <div style={{marginTop:10,background:e?K.erBg:K.emBg,border:`1px solid ${e?K.erBd:K.emBd}`,color:e?K.er:K.em,borderRadius:10,padding:"9px 12px",fontSize:13,fontWeight:600,lineHeight:1.5}}>{msg.m}</div>;
}

// Bandeau de l'accueil : rappel tant que l'adresse n'est pas confirmée ; confirmation au retour du lien
export function BandeauVerifMail({K,mob,v}){
  if(v.verifie){
    if(!v.confirme)return null;
    return <div style={{background:K.emBg,border:`1px solid ${K.emBd}`,borderRadius:14,padding:"12px 14px",marginBottom:14,display:"flex",gap:10,alignItems:"center"}}>
      <i className="ti ti-circle-check" style={{fontSize:22,color:K.em}}/>
      <div style={{flex:1,fontSize:14,fontWeight:700,color:K.t1}}>Adresse e-mail confirmée. Merci !</div>
      <button onClick={v.fermerConfirmation} className="bt" aria-label="Fermer" style={{background:"none",border:"none",color:K.t3,fontSize:20,cursor:"pointer"}}>×</button>
    </div>;
  }
  return <div style={{background:K.card,border:`1px solid ${K.waBd||K.b1}`,borderLeft:`4px solid ${K.wa}`,borderRadius:16,padding:mob?"14px 14px":"16px 20px",marginBottom:14}}>
    <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
      <i className="ti ti-mail-exclamation" style={{fontSize:26,color:K.wa,flexShrink:0}}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontWeight:800,fontSize:15,color:K.t1}}>Confirmez votre adresse e-mail</div>
        <div style={{fontSize:13.5,color:K.t2,lineHeight:1.55,marginTop:3}}>Un lien a été envoyé à <b style={{color:K.t1,wordBreak:"break-all"}}>{v.mail}</b>. Votre adresse confirmée permet de recevoir votre <b>code d'accès</b> après paiement et vos <b>attestations</b>. Regardez aussi dans les spams.</div>
      </div>
    </div>
    <Boutons K={K} v={v}/>
    <Message K={K} msg={v.msg}/>
  </div>;
}

// Bloc affiché à la place du paiement tant que l'adresse n'est pas confirmée
export function BlocVerifMail({K,v,raison}){
  return <div style={{background:K.waBg||K.c2,border:`1px solid ${K.waBd||K.b1}`,borderRadius:12,padding:"13px 14px",marginBottom:12}}>
    <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
      <i className="ti ti-mail-exclamation" style={{fontSize:22,color:K.wa,flexShrink:0}}/>
      <div style={{fontSize:13.5,color:K.t2,lineHeight:1.55}}><b style={{color:K.t1}}>Confirmez d'abord votre adresse e-mail.</b> {raison} Le lien a été envoyé à <b style={{color:K.t1,wordBreak:"break-all"}}>{v.mail}</b> (regardez aussi dans les spams).</div>
    </div>
    <Boutons K={K} v={v}/>
    <Message K={K} msg={v.msg}/>
  </div>;
}
