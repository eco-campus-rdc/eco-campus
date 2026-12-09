import React,{useMemo,useState}from"react";
import{nouveauxInscrits}from"./inscriptions";

// ══════════════════ ADMIN › PILOTAGE › STATISTIQUES : NOUVEAUX INSCRITS PAR JOUR ET PAR ORIGINE ══════════════════
// Histogramme des inscriptions (30 ou 90 jours), empilé par origine du lien d'arrivée (Facebook, WhatsApp, parrainage…).
const COUL={facebook:"#1877F2",instagram:"#C13584",whatsapp:"#16A34A",linkedin:"#0A66C2",tiktok:"#111827",youtube:"#DC2626",google:"#F59E0B",email:"#7C3AED",parrainage:"#B7791F",direct:"#64748B",autre:"#0D9488"};
const coul=(id,K)=>id===""?K.b1:COUL[id]||"#0D9488";

export default function NouveauxInscrits({K,mob,users,exclus=[]}){
  const[jours,sJ]=useState(30),[sel,sSel]=useState(null);
  const R=useMemo(()=>nouveauxInscrits(users,{jours,exclus}),[users,jours,exclus]);
  const carte={background:K.card,border:`1px solid ${K.b0}`,boxShadow:K.sh,borderRadius:14,padding:"14px 16px",marginBottom:14};
  const evol=R.totalPrec?Math.round((R.total-R.totalPrec)/R.totalPrec*100):null;
  const ordre=R.origines.map(o=>o.id);
  const j=sel!=null?R.jours[sel]:null;
  const H=120;
  return <div style={{animation:"fadeIn .35s ease",marginBottom:18}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:12}}>
      <div style={{fontFamily:"'Fraunces',serif",fontWeight:700,fontSize:21,color:K.t1}}><i className="ti ti-user-plus" style={{color:K.em,marginRight:7,fontSize:20}}/>Nouveaux inscrits</div>
      <div style={{display:"flex",gap:5}}>{[30,90].map(n=><button key={n} onClick={()=>{sJ(n);sSel(null);}} className="bt" style={{fontSize:12.5,fontWeight:700,borderRadius:99,padding:"5px 11px",cursor:"pointer",fontFamily:"'Outfit',sans-serif",background:jours===n?K.in_:K.c2,color:jours===n?"#fff":K.t2,border:`1px solid ${jours===n?K.in_:K.b1}`}}>{n} jours</button>)}</div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:mob?"repeat(2,1fr)":"repeat(4,1fr)",gap:8,marginBottom:10}}>
      {[[R.aujourdhui,"Aujourd'hui",K.em],[R.hier,"Hier",K.t1],[R.total,`Sur ${jours} jours`,K.in_],[evol==null?"—":`${evol>0?"+":""}${evol} %`,`Par rapport aux ${jours} jours d'avant (${R.totalPrec})`,evol==null?K.t3:evol>=0?K.em:K.wa]].map(([v,l,c])=><div key={l} className="tile" style={{padding:"12px 13px",cursor:"default"}}>
        <div style={{fontWeight:900,fontSize:20,color:c,lineHeight:1.1}}>{v}</div>
        <div style={{fontSize:12,color:K.t3,marginTop:4}}>{l}</div>
      </div>)}
    </div>
    <div style={carte}>
      <div style={{fontWeight:800,fontSize:15,color:K.t1,marginBottom:2}}>Inscriptions par jour</div>
      <div style={{fontSize:12.5,color:K.t3,marginBottom:10}}>{j?<>Le <b style={{color:K.t1}}>{j.label}</b> : {j.n} inscrit{j.n>1?"s":""}{j.n?" · "+ordre.filter(o=>j.origines[o]).map(o=>`${R.origines.find(x=>x.id===o).label} ${j.origines[o]}`).join(" · "):""}</>:"Touchez une barre pour voir le détail du jour."}</div>
      <div role="img" aria-label={`Inscriptions par jour sur ${jours} jours : ${R.total} au total`} style={{display:"flex",alignItems:"flex-end",gap:jours>30?1:3,height:H,borderBottom:`1px solid ${K.b1}`}}>
        {R.jours.map((d,i)=><div key={d.cle} onClick={()=>sSel(sel===i?null:i)} title={`${d.label} : ${d.n}`} style={{flex:1,height:"100%",display:"flex",flexDirection:"column-reverse",cursor:"pointer",opacity:sel==null||sel===i?1:.45}}>
          {ordre.filter(o=>d.origines[o]).map((o,k,a)=><div key={o} style={{height:`${d.origines[o]/R.max*100}%`,background:coul(o,K),borderRadius:k===a.length-1?"3px 3px 0 0":0,minHeight:2}}/>)}
        </div>)}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:K.t3,marginTop:4}}><span>{R.jours[0].label}</span><span>{R.jours[Math.floor(R.jours.length/2)].label}</span><span>{R.jours[R.jours.length-1].label}</span></div>
    </div>
    <div style={carte}>
      <div style={{fontWeight:800,fontSize:15,color:K.t1,marginBottom:2}}>D'où viennent les inscrits ?</div>
      <div style={{fontSize:12.5,color:K.t3,marginBottom:10}}>Origine du lien d'arrivée, suivie depuis le 9 décembre 2026. Pour une publication ou un boost, ajoutez une étiquette au lien : <b style={{color:K.t1}}>ecocampus-rdc.com/?src=facebook</b> (ou whatsapp, linkedin, email…). Les clics venus de Facebook et d'Instagram sont reconnus même sans étiquette.</div>
      {!R.origines.length?<div style={{fontSize:13,color:K.t3}}>Aucune inscription sur la période.</div>:
      <div style={{display:"flex",flexDirection:"column",gap:7}}>
        {R.origines.map(o=><div key={o.id||"ns"} style={{display:"grid",gridTemplateColumns:mob?"110px 1fr 64px":"150px 1fr 80px",gap:10,alignItems:"center",fontSize:13}}>
          <div style={{display:"flex",alignItems:"center",gap:7,color:K.t1,fontWeight:600}}><span style={{width:10,height:10,borderRadius:3,background:coul(o.id,K),flexShrink:0}}/>{o.label}</div>
          <div style={{height:7,background:K.b0,borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",width:`${o.part}%`,background:coul(o.id,K),borderRadius:99}}/></div>
          <div style={{textAlign:"right",color:K.t3,whiteSpace:"nowrap"}}><b style={{color:K.t1}}>{o.n}</b> · {o.part} %</div>
        </div>)}
      </div>}
      {R.total>R.suivis&&<div style={{fontSize:12,color:K.t3,marginTop:9}}>« Non suivie » : comptes créés avant la mise en place du suivi.</div>}
    </div>
  </div>;
}
