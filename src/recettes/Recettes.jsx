import React,{useEffect,useMemo,useState}from"react";
import{collection,onSnapshot,addDoc,updateDoc,doc,writeBatch}from"firebase/firestore";
import{DUR}from"../acces/acces";
import{syntheseRecettes,produitsConstatesDAvance,csvJournal,csvEncaissements,aReprendre,nouveauPaiement,prixDeDuree,operateurDuNumero,libelleOperateur,OPERATEURS_TOUS,COMPTES_DEFAUT}from"./recettes";

// ══════════════════ ADMIN › PILOTAGE › RECETTES ══════════════════
// Journal des encaissements (paiements/), indicateurs, échéances à renouveler et exports comptables SYSCOHADA.
const COUL_OFFRE={m:"#0D9488",t:"#2563EB",a:"#B7791F","":"#64748B"};
const COUL_OP={mpesa:"#DC2626",airtel:"#E11D48",orange:"#F97316",afrimoney:"#7C3AED",carte:"#2563EB",especes:"#16A34A",virement:"#0D9488","":"#64748B"};
const usd=n=>n==null?"—":`${Number(n).toLocaleString("fr-FR",{minimumFractionDigits:0,maximumFractionDigits:2})} $`;
const dFr=iso=>iso?new Date(iso).toLocaleDateString("fr-FR"):"—";
const auj=()=>new Date().toISOString().slice(0,10);
function telecharger(nom,texte){
  const url=URL.createObjectURL(new Blob([texte],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download=nom;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}

export default function Recettes({K,mob,db,users,offres,exclus=[]}){
  const[P,sP]=useState(null),[err,sErr]=useState(""),[msg,sMsg]=useState("");
  const[ajout,sAjout]=useState(false),[filtre,sFiltre]=useState(""),[voirTout,sVoirTout]=useState(false),[occupe,sOccupe]=useState(false);
  const an=new Date().getFullYear();
  const[ex,sEx]=useState({du:`${an}-01-01`,au:`${an}-12-31`,cloture:`${an}-12-31`,...COMPTES_DEFAUT,tauxTVA:"0",tauxChange:""});
  useEffect(()=>onSnapshot(collection(db,"paiements"),s=>sP(s.docs.map(d=>({id:d.id,...d.data()}))),e=>sErr(e.message)),[db]);
  const R=useMemo(()=>syntheseRecettes(P||[],users,{exclus}),[P,users,exclus]);
  const rep=useMemo(()=>P?aReprendre(users.filter(u=>!exclus.includes(u.mail)),P,offres):{lignes:[],sansPrix:[]},[P,users,offres,exclus]);
  const pca=useMemo(()=>produitsConstatesDAvance(P||[],new Date(ex.cloture+"T23:59:59").toISOString()),[P,ex.cloture]);
  const carte={background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"14px 16px",marginBottom:14};
  const titre={fontWeight:800,fontSize:15,color:K.t1,marginBottom:2};
  const sous={fontSize:12.5,color:K.t3,marginBottom:10,lineHeight:1.5};
  const champ={width:"100%",padding:"8px 10px",background:K.c2,border:`1px solid ${K.b0}`,borderRadius:9,color:K.t1,fontSize:13.5,boxSizing:"border-box",fontFamily:"'Outfit',sans-serif"};
  const lbl={fontSize:12,fontWeight:700,color:K.t2,marginBottom:4};
  const bouton=(v="s")=>({fontSize:13,fontWeight:700,borderRadius:10,padding:"8px 13px",cursor:"pointer",fontFamily:"'Outfit',sans-serif",minHeight:36,
    background:v==="p"?K.em:v==="d"?K.erBg:K.c2,color:v==="p"?"#fff":v==="d"?K.er:K.t2,border:`1px solid ${v==="p"?K.em:v==="d"?K.erBd:K.b1}`});
  const flash=m=>{sMsg(m);setTimeout(()=>sMsg(""),4000);};

  const annuler=async p=>{
    const motif=window.prompt(`Annuler l'encaissement de ${usd(p.montant)} (${p.nom||p.mail||"—"}, ${dFr(p.date)}) ?\nIndiquez le motif (remboursement, erreur de saisie…) :`);
    if(motif==null)return;
    await updateDoc(doc(db,"paiements",p.id),{statut:"annule",annuleLe:new Date().toISOString(),note:`${p.note?p.note+" · ":""}Annulé : ${motif}`.slice(0,300)});
    flash("Encaissement annulé : il sort des totaux et des exports comptables.");
  };
  const reprendre=async()=>{
    const L=rep.lignes,tot=L.reduce((a,l)=>a+l.montant,0);
    if(!L.length||!window.confirm(`Créer ${L.length} ligne${L.length>1?"s":""} de reprise pour les abonnements payés avant le journal (total estimé ${usd(tot)}) ?\n\nMontant = prix actuel de l'offre correspondant à la durée. Vérifiez ensuite chaque ligne et annulez celles qui ne correspondent pas à un encaissement réel.`))return;
    sOccupe(true);
    try{for(let i=0;i<L.length;i+=400){const b=writeBatch(db);L.slice(i,i+400).forEach(l=>b.set(doc(collection(db,"paiements")),l));await b.commit();}flash(`${L.length} ligne(s) de reprise créée(s).`);}
    catch(e){flash("Échec de la reprise : "+e.message);}
    sOccupe(false);
  };
  const comptes={tresorerie:ex.tresorerie,libTresorerie:ex.libTresorerie,produit:ex.produit,libProduit:ex.libProduit,tva:ex.tva,pca:ex.pca,tauxTVA:(parseFloat(String(ex.tauxTVA).replace(",","."))||0)/100,tauxChange:parseFloat(String(ex.tauxChange).replace(",","."))||0};
  const exporterJournal=()=>telecharger(`eco-campus-journal-ventes-${ex.du}-${ex.au}.csv`,csvJournal(P||[],{du:ex.du,au:ex.au,comptes,cloture:ex.cloture?new Date(ex.cloture+"T23:59:59").toISOString():null}));

  if(err)return <div style={{...carte,color:K.er,fontSize:13.5}}>Lecture du journal impossible : {err}</div>;
  if(!P)return <div style={{...carte,color:K.t3,fontSize:13.5}}>Chargement du journal des encaissements…</div>;
  const liste=P.slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).filter(p=>!filtre||`${p.nom} ${p.mail} ${p.ref} ${p.tel}`.toLowerCase().includes(filtre.toLowerCase()));
  const H=130;

  return <div style={{animation:"fadeIn .35s ease"}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:12}}>
      <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:21,color:K.t1}}><i className="ti ti-cash" style={{color:K.em,marginRight:7,fontSize:20}}/>Recettes</div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
        <button className="bt" style={bouton("p")} onClick={()=>sAjout(true)}><i className="ti ti-plus"/> Ajouter un encaissement</button>
        <button className="bt" style={bouton()} onClick={()=>telecharger(`eco-campus-encaissements-${auj()}.csv`,csvEncaissements(P))}><i className="ti ti-download"/> Encaissements (CSV)</button>
      </div>
    </div>
    {msg&&<div style={{background:K.emBg,border:`1px solid ${K.emBd}`,color:K.t1,borderRadius:10,padding:"8px 12px",fontSize:13,marginBottom:10}}>{msg}</div>}

    {rep.lignes.length>0&&<div style={{...carte,background:K.waBg,border:`1px solid ${K.waBd}`}}>
      <div style={titre}>{rep.lignes.length} abonnement{rep.lignes.length>1?"s":""} payé{rep.lignes.length>1?"s":""} sans ligne au journal</div>
      <div style={sous}>Accès validés avant la mise en place du journal (9 décembre 2026). La reprise crée une ligne estimée par abonné (prix de l'offre, date de génération du code) pour que les totaux et le revenu récurrent soient complets. Total estimé : <b style={{color:K.t1}}>{usd(rep.lignes.reduce((a,l)=>a+l.montant,0))}</b>.{rep.sansPrix.length>0&&<> {rep.sansPrix.length} accès (6 mois ou à vie) n'ont pas de prix d'offre : ajoutez-les à la main si un paiement a été reçu.</>}</div>
      <button className="bt" style={bouton("p")} disabled={occupe} onClick={reprendre}>{occupe?"Reprise en cours…":"Reprendre les abonnements existants"}</button>
    </div>}

    <div style={{display:"grid",gridTemplateColumns:mob?"repeat(2,1fr)":"repeat(3,1fr)",gap:8,marginBottom:12}}>
      {[[usd(R.ceMois),`Ce mois-ci · ${R.nCeMois} paiement${R.nCeMois>1?"s":""}`,K.em],
        [usd(R.moisPrec),R.evolution==null?"Mois précédent":`Mois précédent · ce mois ${R.evolution>0?"+":""}${R.evolution} %`,K.t1],
        [usd(R.annee),`Depuis le 1er janvier ${an}`,K.in_],
        [usd(R.rmr),"Revenu mensuel récurrent (abonnements en cours ÷ nombre de mois)",K.em],
        [R.abonnesActifs,"Abonnés payants actifs",K.t1],
        [usd(R.panierMoyen),`Panier moyen · ${R.n} paiement${R.n>1?"s":""} au total`,K.t1]].map(([v,l,c])=><div key={l} className="tile" style={{padding:"12px 13px",cursor:"default"}}>
        <div style={{fontWeight:900,fontSize:20,color:c,lineHeight:1.1}}>{v}</div>
        <div style={{fontSize:12,color:K.t3,marginTop:4,lineHeight:1.35}}>{l}</div>
      </div>)}
    </div>

    <div style={carte}>
      <div style={titre}>Encaissements des 12 derniers mois</div>
      <div style={sous}>Montants en dollars, à la date d'encaissement.</div>
      <div role="img" aria-label={`Encaissements des 12 derniers mois : ${usd(R.mois.reduce((a,m)=>a+m.montant,0))}`} style={{display:"flex",alignItems:"flex-end",gap:mob?3:6,height:H,borderBottom:`1px solid ${K.b1}`}}>
        {R.mois.map((m,i)=><div key={m.cle} title={`${m.label} : ${usd(m.montant)} (${m.n})`} style={{flex:1,height:"100%",display:"flex",flexDirection:"column",justifyContent:"flex-end",alignItems:"center"}}>
          {m.montant>0&&!mob&&<div style={{fontSize:10.5,color:K.t2,fontWeight:700,marginBottom:2}}>{Math.round(m.montant)}</div>}
          <div style={{width:"100%",height:`${m.montant/R.max*100}%`,minHeight:m.montant?2:0,background:i===11?K.em:K.in_,opacity:i===11?1:.75,borderRadius:"3px 3px 0 0"}}/>
        </div>)}
      </div>
      <div style={{display:"flex",gap:mob?3:6,fontSize:10.5,color:K.t3,marginTop:4}}>{R.mois.map((m,i)=><div key={m.cle} style={{flex:1,textAlign:"center",overflow:"hidden",whiteSpace:"nowrap"}}>{mob&&i%2?"":m.label.split(" ")[0]}</div>)}</div>
    </div>

    <div style={{display:"grid",gridTemplateColumns:mob?"1fr":"1fr 1fr",gap:mob?0:12}}>
      {[["Par offre",R.parOffre,COUL_OFFRE],["Par moyen de paiement",R.parOperateur,COUL_OP]].map(([t,L,C])=><div key={t} style={carte}>
        <div style={{...titre,marginBottom:10}}>{t}</div>
        {!L.length?<div style={{fontSize:13,color:K.t3}}>Aucun encaissement.</div>:<div style={{display:"flex",flexDirection:"column",gap:7}}>
          {L.map(o=><div key={o.id||"ns"} style={{display:"grid",gridTemplateColumns:"minmax(0,1.2fr) 1fr auto",gap:9,alignItems:"center",fontSize:13}}>
            <div style={{display:"flex",alignItems:"center",gap:7,color:K.t1,fontWeight:600,minWidth:0}}><span style={{width:10,height:10,borderRadius:3,background:C[o.id]||C[""],flexShrink:0}}/><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{o.label}</span></div>
            <div style={{height:7,background:K.b0,borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",width:`${o.part}%`,background:C[o.id]||C[""],borderRadius:99}}/></div>
            <div style={{textAlign:"right",color:K.t3,whiteSpace:"nowrap"}}><b style={{color:K.t1}}>{usd(o.montant)}</b> · {o.n}</div>
          </div>)}
        </div>}
      </div>)}
    </div>

    <div style={carte}>
      <div style={titre}>À renouveler dans les 30 jours</div>
      <div style={sous}>{R.aRenouveler.length?<>{R.aRenouveler.length} abonné{R.aRenouveler.length>1?"s":""} payant{R.aRenouveler.length>1?"s":""} · recette potentielle <b style={{color:K.t1}}>{usd(R.montantARenouveler)}</b> (dernier montant payé).</>:"Aucune échéance dans les 30 prochains jours."}</div>
      {R.aRenouveler.length>0&&<div style={{display:"flex",flexDirection:"column",gap:5}}>
        {R.aRenouveler.map(r=><div key={r.uid} style={{display:"flex",justifyContent:"space-between",gap:10,fontSize:13,padding:"7px 10px",background:K.c2,border:`1px solid ${K.b0}`,borderRadius:9}}>
          <div style={{minWidth:0}}><div style={{color:K.t1,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis"}}>{r.nom}</div><div style={{color:K.t3,fontSize:12}}>{r.mail}</div></div>
          <div style={{textAlign:"right",whiteSpace:"nowrap"}}><div style={{color:r.jours<=7?K.wa:K.t1,fontWeight:700}}>{r.jours<=0?"Expire aujourd'hui":`Dans ${r.jours} j`}</div><div style={{color:K.t3,fontSize:12}}>{dFr(r.expiration)} · {usd(r.montant)}</div></div>
        </div>)}
      </div>}
    </div>

    <div style={carte}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:8}}>
        <div style={titre}>Journal des encaissements</div>
        <input value={filtre} onChange={e=>sFiltre(e.target.value)} placeholder="Nom, e-mail, référence…" style={{...champ,width:mob?"100%":220}}/>
      </div>
      {!liste.length?<div style={{fontSize:13,color:K.t3}}>{P.length?"Aucun résultat.":"Aucun encaissement enregistré. Chaque validation d'accès avec un montant en crée un."}</div>:
      <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12.5,minWidth:560}}>
        <thead><tr style={{color:K.t3,textAlign:"left"}}>{["Date","Apprenant","Offre","Montant","Moyen","Réf.",""].map(h=><th key={h} style={{padding:"6px 6px",borderBottom:`1px solid ${K.b1}`,fontWeight:700}}>{h}</th>)}</tr></thead>
        <tbody>{(voirTout?liste:liste.slice(0,30)).map(p=>{const an_=p.statut==="annule";return <tr key={p.id} style={{color:an_?K.t3:K.t1,textDecoration:an_?"line-through":"none"}}>
          <td style={{padding:"6px",borderBottom:`1px solid ${K.b0}`,whiteSpace:"nowrap"}}>{dFr(p.date)}</td>
          <td style={{padding:"6px",borderBottom:`1px solid ${K.b0}`}}><div style={{fontWeight:600}}>{p.nom||"—"}</div><div style={{color:K.t3,fontSize:11.5}}>{p.mail}{p.source==="reprise"?" · reprise":p.source==="agregateur"?" · automatique":""}</div></td>
          <td style={{padding:"6px",borderBottom:`1px solid ${K.b0}`}}>{(DUR.find(d=>d.id===p.dureeId)||{}).l||"—"}</td>
          <td style={{padding:"6px",borderBottom:`1px solid ${K.b0}`,fontWeight:800,whiteSpace:"nowrap"}}>{usd(p.montant)}</td>
          <td style={{padding:"6px",borderBottom:`1px solid ${K.b0}`}}>{libelleOperateur(p.operateur)}</td>
          <td style={{padding:"6px",borderBottom:`1px solid ${K.b0}`,fontFamily:"'JetBrains Mono',monospace",fontSize:11.5}}>{p.ref||"—"}</td>
          <td style={{padding:"6px",borderBottom:`1px solid ${K.b0}`,textAlign:"right"}}>{an_?<span style={{fontSize:11.5,textDecoration:"none"}}>Annulé</span>:<button className="bt" onClick={()=>annuler(p)} style={{...bouton("d"),fontSize:11.5,padding:"4px 8px",minHeight:28}}>Annuler</button>}</td>
        </tr>;})}</tbody>
      </table></div>}
      {liste.length>30&&<button className="bt" onClick={()=>sVoirTout(!voirTout)} style={{...bouton(),marginTop:8}}>{voirTout?"Afficher les 30 derniers":`Afficher les ${liste.length} lignes`}</button>}
    </div>

    <div style={carte}>
      <div style={titre}>Export comptable (SYSCOHADA révisé)</div>
      <div style={sous}>Journal des ventes « VT » : débit trésorerie, crédit produit (et TVA facturée si un taux est saisi), une pièce par encaissement. À la clôture, écriture d'OD des produits constatés d'avance pour la part non courue des abonnements. Fichier CSV « ; » qui s'ouvre directement dans Excel.</div>
      <div style={{display:"grid",gridTemplateColumns:mob?"1fr 1fr":"repeat(4,1fr)",gap:9,marginBottom:10}}>
        {[["du","Du","date"],["au","Au","date"],["cloture","Clôture (PCA)","date"],["tauxChange","Taux USD → CDF (vide = USD)","text"],
          ["tresorerie","Compte de trésorerie","text"],["libTresorerie","Libellé trésorerie","text"],["produit","Compte de produit","text"],["tauxTVA","TVA (%)","text"],
          ["tva","Compte TVA facturée","text"],["pca","Compte PCA","text"]].map(([k,l,t])=><div key={k}><div style={lbl}>{l}</div><input type={t} value={ex[k]} onChange={e=>sEx({...ex,[k]:e.target.value})} style={champ}/></div>)}
      </div>
      <div style={{fontSize:12.5,color:K.t3,marginBottom:10,lineHeight:1.5}}>Produits constatés d'avance au {dFr(ex.cloture)} : <b style={{color:K.t1}}>{usd(pca.total)}</b> sur {pca.lignes.length} abonnement{pca.lignes.length>1?"s":""} (montants TTC ; l'écriture est passée hors TVA). Comptes par défaut : 5211 Mobile Money, 706 Services vendus, 4431 TVA facturée, 477 PCA. La TVA reste à 0 tant que l'assujettissement n'est pas confirmé.</div>
      <button className="bt" style={bouton("p")} onClick={exporterJournal}><i className="ti ti-file-spreadsheet"/> Télécharger le journal</button>
    </div>

    {ajout&&<AjoutEncaissement K={K} db={db} users={users} offres={offres} fermer={()=>sAjout(false)} flash={flash} champ={champ} lbl={lbl} bouton={bouton}/>}
  </div>;
}

function AjoutEncaissement({K,db,users,offres,fermer,flash,champ,lbl,bouton}){
  const[f,sF]=useState({mail:"",dureeId:"3m",montant:String(prixDeDuree("3m",offres)??""),operateur:"",ref:"",tel:"",date:auj(),note:""});
  const[err,sErr]=useState(""),[occ,sOcc]=useState(false);
  const u=users.find(x=>(x.mail||"").toLowerCase()===f.mail.trim().toLowerCase());
  const maj=(k,v)=>{const n={...f,[k]:v};if(k==="dureeId"){const p=prixDeDuree(v,offres);if(p!=null)n.montant=String(p);}if(k==="tel"&&!f.operateur){const o=operateurDuNumero(v);if(o)n.operateur=o;}sF(n);};
  const enregistrer=async()=>{
    sErr("");
    if(!u)return sErr("Choisissez un apprenant inscrit (adresse e-mail exacte).");
    try{
      const date=new Date(f.date+"T12:00:00").toISOString();
      const p=nouveauPaiement({u,dureeId:f.dureeId,montant:String(f.montant).replace(",","."),ref:f.ref,tel:f.tel||u.demandeTel||"",operateur:f.operateur||null,date,note:f.note});
      sOcc(true);await addDoc(collection(db,"paiements"),p);flash(`Encaissement de ${usd(p.montant)} enregistré pour ${u.nom||u.mail}.`);fermer();
    }catch(e){sErr(e.message);sOcc(false);}
  };
  return <div onClick={e=>{if(e.target===e.currentTarget)fermer();}} style={{position:"fixed",inset:0,background:"rgba(0,12,30,.55)",backdropFilter:"blur(6px)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:999}}>
    <div style={{width:"100%",maxWidth:480,background:K.card,border:`1px solid ${K.b1}`,borderRadius:"24px 24px 0 0",padding:"16px 20px max(18px,env(safe-area-inset-bottom))",maxHeight:"92vh",overflowY:"auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
        <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:19,color:K.t1}}>Ajouter un encaissement</div>
        <button onClick={fermer} className="bt" style={{background:K.c2,border:`1px solid ${K.b0}`,color:K.t2,width:34,height:34,borderRadius:"50%",fontSize:19,cursor:"pointer"}}>×</button>
      </div>
      <div style={{fontSize:12.5,color:K.t3,marginBottom:12,lineHeight:1.5}}>Pour un paiement reçu hors validation (renouvellement réglé à part, espèces, virement). N'active pas l'accès : utilisez « Valider » dans les demandes pour cela.</div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        <div><div style={lbl}>Apprenant (e-mail)</div><input list="ec-rec-mails" value={f.mail} onChange={e=>maj("mail",e.target.value)} style={champ} placeholder="nom@exemple.com"/>
          <datalist id="ec-rec-mails">{users.filter(x=>x.mail).slice(0,500).map(x=><option key={x.uid} value={x.mail}>{x.nom}</option>)}</datalist>
          {u&&<div style={{fontSize:12,color:K.em,marginTop:3}}>{u.nom||u.mail}</div>}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
          <div><div style={lbl}>Durée payée</div><select value={f.dureeId} onChange={e=>maj("dureeId",e.target.value)} style={champ}>{DUR.map(d=><option key={d.id} value={d.id}>{d.l}</option>)}</select></div>
          <div><div style={lbl}>Montant encaissé ($)</div><input inputMode="decimal" value={f.montant} onChange={e=>maj("montant",e.target.value)} style={champ}/></div>
          <div><div style={lbl}>Date d'encaissement</div><input type="date" value={f.date} onChange={e=>maj("date",e.target.value)} style={champ}/></div>
          <div><div style={lbl}>Moyen de paiement</div><select value={f.operateur} onChange={e=>maj("operateur",e.target.value)} style={champ}><option value="">Non précisé</option>{OPERATEURS_TOUS.map(o=><option key={o.k} value={o.k}>{o.l}</option>)}</select></div>
          <div><div style={lbl}>Référence de transaction</div><input value={f.ref} onChange={e=>maj("ref",e.target.value)} style={champ}/></div>
          <div><div style={lbl}>Téléphone payeur</div><input inputMode="tel" value={f.tel} onChange={e=>maj("tel",e.target.value)} style={champ}/></div>
        </div>
        <div><div style={lbl}>Note</div><input value={f.note} onChange={e=>maj("note",e.target.value)} style={champ}/></div>
        {err&&<div style={{color:K.er,fontSize:13}}>{err}</div>}
        <button className="bt" disabled={occ} onClick={enregistrer} style={{...bouton("p"),minHeight:44}}>{occ?"Enregistrement…":"Enregistrer l'encaissement"}</button>
      </div>
    </div>
  </div>;
}
