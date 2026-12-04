import React from"react";
import{Perso,Bulle,ENCRE,Billets,geste}from"../ethique/Caricature";

// ══════════════════ CARICATURES ANIMÉES : LES DOCUMENTS COMMERCIAUX ══════════════════
// Scènes jouées par le lecteur commun (CaricatureAnimee, src/mines/Animation.jsx) : { duree, dessin(t) → SVG 320 × 200 }.
// Personnages imaginaires : Mama Nsimba (Nsimba Bureautique), Papa Kalala (Librairie Kalala), Tshala (comptable stagiaire)
// et Djo (livreur). Montants du cas suivi dans src/commerce/modules.js (vérifiés par les tests).

const clamp=x=>Math.max(0,Math.min(1,x));
const L=(t,a,b)=>clamp((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3);
const mix=(a,b,p)=>a+(b-a)*p;
const fc=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g," ");
// Apparition douce : fondu et léger glissement vers le haut (plus de rebond)
const Pop=({t,a,children,x=0,y=0})=>{const p=eo(L(t,a,a+0.7));return p<=0?null:<g transform={`translate(${x} ${y+(1-p)*6})`} opacity={p}>{children}</g>;};
const Fade=({t,a,b=a+0.5,children})=>{const o=L(t,a,b);return o<=0?null:<g opacity={o}>{children}</g>;};

// ── Personnages ──
const Nsimba=p=><Perso peau={2} haut="#C2410C" foulard="#FDE047" {...p}/>;
const Kalala=p=><Perso peau={0} haut="#1E3A8A" cravate="#FBBF24" lunettes {...p}/>;
const Tshala=p=><Perso peau={1} haut="#7C3AED" foulard="#F472B6" {...p}/>;
const Djo=p=><Perso peau={3} haut="#16A34A" bas="#374151" {...p}/>;

// ── Décor ──
const Doc=({x,y,titre,r=0,col="#fff",s=1,coche})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
  <rect x={-17} y={-22} width={34} height={44} rx={2} fill={col} stroke={ENCRE} strokeWidth={1.2}/>
  {[-6,-1,4,9].map(v=><rect key={v} x={-12} y={v} width={24} height={2} fill="#9CA3AF"/>)}
  {titre&&<text x={0} y={-12} textAnchor="middle" fontSize={Math.min(6.5,30/(titre.length*.6))} fontWeight={900} fill={ENCRE}>{titre}</text>}
  {coche&&<g transform="translate(12 16)"><circle r={6} fill="#16A34A"/><path d="M-3,0 L-1,2.5 L3.5,-2.5" stroke="#fff" strokeWidth={1.8} fill="none"/></g>}
</g>;
const Boutique=({x,y,w=96,nom,col="#FDBA74"})=><g transform={`translate(${x} ${y})`}>
  <rect x={0} y={-62} width={w} height={62} fill="#FFF7ED" stroke={ENCRE} strokeWidth={1.2}/>
  <rect x={-4} y={-74} width={w+8} height={14} rx={2} fill={col} stroke={ENCRE} strokeWidth={1.2}/>
  <text x={w/2} y={-64} textAnchor="middle" fontSize={Math.min(8,(w-4)/(nom.length*.6))} fontWeight={900} fill={ENCRE}>{nom}</text>
  <rect x={8} y={-50} width={w-16} height={22} fill="#BFDBFE" stroke={ENCRE} strokeWidth={.8}/>
</g>;
const Carton=({x,y,mouille})=><g transform={`translate(${x} ${y})`}>
  <rect x={-9} y={-12} width={18} height={12} fill={mouille?"#93C5FD":"#D6A35C"} stroke={ENCRE} strokeWidth={.9}/><path d="M-9,-8 L9,-8" stroke={ENCRE} strokeWidth={.6}/>
  <text x={0} y={-2.5} textAnchor="middle" fontSize={4.5} fontWeight={900} fill={ENCRE}>A4</text>
  {mouille&&<path d="M5,1 Q6,4 5,6 Q4,4 5,1 Z" fill="#2563EB"/>}
</g>;
const Camion=({x,y,libelle,charge})=><g transform={`translate(${x} ${y})`}>
  <rect x={-40} y={-30} width={54} height={28} rx={2} fill="#F97316" stroke={ENCRE} strokeWidth={1.2}/>
  {libelle&&<text x={-13} y={-13} textAnchor="middle" fontSize={6.5} fontWeight={900} fill="#fff">{libelle}</text>}
  {charge&&[0,1,2].map(i=><Carton key={i} x={-28+i*14} y={-30}/>)}
  <path d="M14,-22 L28,-22 L34,-11 L34,-2 L14,-2 Z" fill="#1D4ED8" stroke={ENCRE} strokeWidth={1.2}/><rect x={18} y={-19} width={9} height={6} fill="#BFDBFE"/>
  <circle cx={-28} cy={0} r={5} fill={ENCRE}/><circle cx={0} cy={0} r={5} fill={ENCRE}/><circle cx={26} cy={0} r={5} fill={ENCRE}/>
</g>;
const Tampon=({x,y,texte,col="#B91C1C",r=-8})=><g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-texte.length*2.6-6} y={-9} width={texte.length*5.2+12} height={18} rx={3} fill="none" stroke={col} strokeWidth={2}/><text x={0} y={4} textAnchor="middle" fontSize={8.5} fontWeight={900} fill={col}>{texte}</text></g>;
const Qr=({x,y,s=1})=><g transform={`translate(${x} ${y}) scale(${s})`}><rect width={22} height={22} fill="#fff" stroke={ENCRE} strokeWidth={1}/>
  {[[2,2],[14,2],[2,14]].map(([a,b],i)=><g key={i}><rect x={a} y={b} width={6} height={6} fill={ENCRE}/></g>)}
  {[[10,4],[11,10],[15,11],[9,15],[16,16],[12,18],[18,13]].map(([a,b],i)=><rect key={i} x={a} y={b} width={2.5} height={2.5} fill={ENCRE}/>)}</g>;
const Ligne=({x,y,g,d,t,a,gras,col=ENCRE})=><Fade t={t} a={a}><text x={x} y={y} fontSize={8} fontWeight={gras?900:700} fill={col}>{g}</text><text x={x+150} y={y} textAnchor="end" fontSize={8} fontWeight={gras?900:700} fill={col}>{d}</text></Fade>;
const Fond=({ciel="#E0F2FE",sol="#D6D3D1",h=168})=><><rect width={320} height={200} fill={ciel}/><rect y={h} width={320} height={200-h} fill={sol}/></>;

export const SCENES_COMMERCE={
  // DC1 : la chaîne des documents
  chaine:{duree:15,dessin:t=>{
    const vol=(a,dx,titre,col)=>{const p=eo(L(t,a,a+1.6));return p>0&&p<1?<Doc x={mix(dx[0],dx[1],p)} y={92-Math.sin(p*Math.PI)*34} titre={titre} r={mix(-10,10,p)} col={col} s={.8}/>:null;};
    const etapes=["Demande","Devis","Commande","Livraison","Réception","Facture","Reçu"],seuils=[0.4,3.2,6.2,9.2,10.6,12.2,13.8];
    const camion=t<9?-60:mix(-60,200,eo(L(t,9,11.2)));
    return <>
      <Fond/>
      <g transform="translate(6 6)">{etapes.map((e,i)=>{const on=t>=seuils[i];return <g key={e} transform={`translate(${i*44.5} 0)`}><rect width={42} height={16} rx={8} fill={on?"#C2410C":"#fff"} stroke={ENCRE} strokeWidth={.8}/><text x={21} y={11} textAnchor="middle" fontSize={6.6} fontWeight={900} fill={on?"#fff":"#6B7280"}>{e}</text></g>;})}</g>
      <Boutique x={8} y={168} w={92} nom="NSIMBA BUREAUTIQUE"/>
      <Boutique x={220} y={168} w={92} nom="LIBRAIRIE KALALA" col="#93C5FD"/>
      <Nsimba x={112} y={170} s={.5} expr="content" bras={t>3&&t<6?"tend":"bas"} parle={t>=3.6&&t<5.9}/>
      <Kalala x={206} y={170} s={.5} expr={t>12?"content":"neutre"} bras={t<3||(t>6&&t<9)?"tend":"bas"} miroir parle={t>=0.3&&t<2.7}/>
      {t>=0.3&&t<3&&<Bulle x={170} y={30} w={120} lignes={["Votre prix pour","50 cartons de A4 ?"]} px={204} py={100} taille={9.5}/>}
      {t>=3.6&&t<6.2&&<Bulle x={40} y={30} w={116} lignes={["60 000 FC le carton,","remise de 5 %"]} px={108} py={100} taille={9.5}/>}
      {vol(0.6,[205,120],"DEMANDE")}{vol(3.4,[115,205],"DEVIS","#FFF7ED")}{vol(6.4,[205,115],"BON DE COMMANDE","#EFF6FF")}
      {t>=9&&t<12&&<Camion x={camion} y={178} libelle="NSIMBA" charge/>}
      {t>=10.2&&t<12.2&&<Pop t={t} a={10.2} x={250} y={60}><Doc x={0} y={0} titre="BON DE LIVRAISON" coche/></Pop>}
      {vol(12.2,[115,205],"FACTURE","#FEF2F2")}
      {t>=13.4&&<g transform={`translate(${mix(200,125,eo(L(t,13.4,14.4)))} 96)`}><Billets x={0} y={0}/></g>}
      <Pop t={t} a={14.2} x={70} y={62}><Doc x={0} y={0} titre="REÇU" coche/></Pop>
    </>;}},
  // DC2 : du devis au bon de commande
  devis:{duree:13,dessin:t=>{
    const zoom=eo(L(t,3.5,4.6)),sign=L(t,7.4,8.8),bc=eo(L(t,10,10.8)),copies=eo(L(t,11.2,12.4));
    return <>
      <Fond ciel="#FEF3C7" sol="#FCD34D" h={170}/>
      <rect x={160} y={124} width={150} height={10} rx={2} fill="#92400E"/><rect x={168} y={134} width={134} height={36} fill="#B45309"/>
      <Kalala x={286} y={172} s={.55} expr={t<3.5?"inquiet":"content"} bras={t>7&&t<10?"tend":"bas"} miroir parle={t>2.6&&t<3.4}/>
      {t<3.5&&[["A","65 000"],["B","60 000"],["C","62 000"]].map(([n,p],i)=>{const q=eo(L(t,.3+i*.7,1.1+i*.7));return q<=0?null:<g key={n} transform={`translate(${mix(250,50+i*60,q)} ${mix(40,70,q)})`}><Doc x={0} y={0} titre={`DEVIS ${n}`}/><text x={0} y={34} textAnchor="middle" fontSize={8} fontWeight={900} fill={ENCRE}>{p} FC</text></g>;})}
      {t<3.5&&t>2.6&&<Bulle x={150} y={10} w={120} lignes={["Trois devis :","je compare."]} px={270} py={92} taille={9.5}/>}
      {t>=3.5&&t<10.6&&<g transform={`translate(${mix(110,80,zoom)} ${mix(70,22,zoom)}) scale(${mix(.5,1,zoom)})`}>
        <rect width={150} height={118} rx={4} fill="#FFF7ED" stroke={ENCRE} strokeWidth={1.4}/>
        <text x={75} y={16} textAnchor="middle" fontSize={8.2} fontWeight={900} fill="#C2410C">DEVIS · NSIMBA BUREAUTIQUE</text>
        <text x={10} y={36} fontSize={8} fontWeight={700} fill={ENCRE}>50 cartons de papier A4</text>
        <text x={10} y={50} fontSize={8} fontWeight={700} fill={ENCRE}>Prix unitaire HT : 60 000 FC</text>
        <text x={10} y={64} fontSize={8} fontWeight={700} fill={ENCRE}>Remise : 5 % · TVA : 16 %</text>
        <text x={10} y={78} fontSize={8} fontWeight={900} fill="#B91C1C">Valable 15 jours</text>
        {sign>0&&<path d={`M20,100 q8,-10 16,0 t16,0 t16,0`} stroke="#1D4ED8" strokeWidth={1.8} fill="none" strokeDasharray={80} strokeDashoffset={80*(1-sign)}/>}
        {t>=7&&<Tampon x={104} y={98} texte="BON POUR ACCORD" col="#16A34A"/>}
      </g>}
      {bc>0&&<g transform={`translate(${mix(250,90,bc)} 70)`}><Doc x={0} y={0} titre="BC N° 0087" col="#EFF6FF" s={1.3} coche/></g>}
      {copies>0&&<><Doc x={mix(90,30,copies)} y={mix(70,140,copies)} titre="COPIE" s={.8}/><Doc x={mix(90,150,copies)} y={mix(70,140,copies)} titre="COPIE" s={.8}/>
        <Fade t={t} a={12.2}><text x={30} y={172} textAnchor="middle" fontSize={7.5} fontWeight={900} fill={ENCRE}>MAGASIN</text><text x={150} y={172} textAnchor="middle" fontSize={7.5} fontWeight={900} fill={ENCRE}>COMPTABILITÉ</text></Fade></>}
    </>;}},
  // DC3 : le jour de la livraison
  livraison:{duree:13.5,dessin:t=>{
    const arrive=eo(L(t,0,2.6)),compte=Math.min(50,Math.floor(L(t,3.6,6.8)*50)),mouille=t>=7,ecrit=L(t,7.4,9.6);
    return <>
      <Fond ciel="#E0F2FE" sol="#A8A29E" h={172}/>
      <rect x={196} y={40} width={124} height={132} fill="#F5F5F4" stroke={ENCRE} strokeWidth={1.2}/><text x={258} y={54} textAnchor="middle" fontSize={8} fontWeight={900} fill={ENCRE}>MAGASIN KALALA</text>
      <Camion x={mix(-70,66,arrive)} y={180} libelle="NSIMBA" charge={t<3}/>
      {t>=2.6&&[...Array(10)].map((_,i)=><Carton key={i} x={214+(i%5)*20} y={170-Math.floor(i/5)*13} mouille={mouille&&i>=8}/>)}
      <Djo x={150} y={172} s={.52} expr={t<7?"content":"inquiet"} bras={t>3&&t<7?"tend":"bas"} parle={t>=3.4&&t<5.9}/>
      <Tshala x={302} y={172} s={.52} expr={mouille?"severe":"neutre"} bras={t>3.5?"pointe":"bas"} miroir parle={t>=6.4&&t<10}/>
      {t>=3.4&&t<6.2&&<Bulle x={94} y={18} w={96} lignes={["Signe vite,","je suis pressé !"]} px={150} py={96} taille={9}/>}
      {t>=3.6&&t<7&&<g><rect x={236} y={70} width={44} height={22} rx={5} fill="#fff" stroke={ENCRE}/><text x={258} y={85} textAnchor="middle" fontSize={11} fontWeight={900} fill="#7C3AED">{compte}/50</text></g>}
      {t>=6.4&&t<10.4&&<Bulle x={206} y={12} w={108} lignes={["2 cartons mouillés :","je l'écris !"]} px={290} py={94} taille={9}/>}
      {t>=7.2&&<g transform="translate(18 18)"><rect width={150} height={64} rx={4} fill="#fff" stroke={ENCRE} strokeWidth={1.3}/>
        <text x={75} y={13} textAnchor="middle" fontSize={8.5} fontWeight={900} fill={ENCRE}>BON DE LIVRAISON N° 0412</text>
        <text x={8} y={27} fontSize={7.5} fontWeight={700} fill={ENCRE}>50 cartons de papier A4 (BC N° 0087)</text>
        <g clipPath="none"><text x={8} y={42} fontSize={7.5} fontWeight={900} fill="#B91C1C" opacity={ecrit}>Réserves : 2 cartons mouillés</text></g>
        <path d={`M100,56 q6,-8 12,0 t12,0`} stroke="#7C3AED" strokeWidth={1.6} fill="none" strokeDasharray={40} strokeDashoffset={40*(1-L(t,9.4,10.2))}/>
        <text x={8} y={56} fontSize={6.5} fill="#6B7280">Signature du client :</text></g>}
      <Pop t={t} a={10.6} x={92} y={124}><g><rect x={-62} y={-24} width={124} height={40} rx={5} fill="#F5F3FF" stroke="#7C3AED" strokeWidth={1.5}/><text x={0} y={-10} textAnchor="middle" fontSize={8} fontWeight={900} fill="#7C3AED">BON DE RÉCEPTION</text><text x={0} y={3} textAnchor="middle" fontSize={7.5} fontWeight={700} fill={ENCRE}>48 cartons en bon état</text><text x={0} y={12} textAnchor="middle" fontSize={7.5} fontWeight={700} fill="#B91C1C">2 à remplacer</text></g></Pop>
    </>;}},
  // DC4 : la facture en cascade
  facture:{duree:14,dessin:t=>{
    const brut=3000000,nc=brut*.95,nf=nc*.98,tva=nf*.16;
    return <>
      <Fond ciel="#FFF1F2" sol="#FECDD3" h={176}/>
      <Nsimba x={40} y={178} s={.62} expr={t>10.5?"content":"neutre"} bras={geste(t,[[0,"bas"],[0.4,"pointe"],[3.4,"tend"],[7,"pointe"],[10.5,"leve"],[12.8,"bas"]],0.7)} parle={(t>=3.6&&t<6.4)||(t>=7.1&&t<9.6)}/>
      <g transform="translate(78 10)"><rect width={232} height={160} rx={5} fill="#fff" stroke={ENCRE} strokeWidth={1.5}/>
        <text x={116} y={16} textAnchor="middle" fontSize={9.5} fontWeight={900} fill="#A3122A">FACTURE N° NB-2026-0412</text>
        <text x={116} y={27} textAnchor="middle" fontSize={6.8} fontWeight={700} fill="#6B7280">Nsimba Bureautique → Librairie Kalala</text>
        <g transform="translate(10 0)">
          <Ligne t={t} a={.4} x={0} y={44} g="50 cartons × 60 000" d={`${fc(brut)} FC`}/>
          <Ligne t={t} a={3.6} x={0} y={58} g="Remise 5 %" d={`− ${fc(brut*.05)}`} col="#B45309"/>
          <Ligne t={t} a={4.6} x={0} y={72} g="Net commercial" d={`${fc(nc)} FC`} gras/>
          <Ligne t={t} a={7.1} x={0} y={86} g="Escompte 2 %" d={`− ${fc(nc*.02)}`} col="#B45309"/>
          <Ligne t={t} a={8.1} x={0} y={100} g="Net financier (HT)" d={`${fc(nf)} FC`} gras/>
          <Ligne t={t} a={10.6} x={0} y={114} g="TVA 16 %" d={`+ ${fc(tva)}`} col="#1D4ED8"/>
          <Fade t={t} a={11.6}><rect x={-4} y={120} width={160} height={16} rx={3} fill="#A3122A"/></Fade>
          <Ligne t={t} a={11.6} x={0} y={131} g="NET À PAYER" d={`${fc(nf+tva)} FC`} gras col="#fff"/>
        </g>
        {t>=12.4&&<Pop t={t} a={12.4} x={196} y={62}><Qr x={-11} y={-11} s={1.2}/></Pop>}
        {t>=12.9&&<Fade t={t} a={12.9}><text x={196} y={92} textAnchor="middle" fontSize={6.5} fontWeight={900} fill="#16A34A">DEF · normalisée</text></Fade>}
      </g>
      {t>=3.6&&t<7&&<Fade t={t} a={3.6}><Bulle x={6} y={6} w={66} lignes={["Remise","d'abord…"]} px={38} py={90} taille={8.5}/></Fade>}
      {t>=7.1&&t<10.4&&<Fade t={t} a={7.1}><Bulle x={6} y={6} w={66} lignes={["Puis","l'escompte"]} px={38} py={90} taille={8.5}/></Fade>}
    </>;}},
  // DC5 : l'avoir, le virement et le reçu
  avoir:{duree:13.5,dessin:t=>{
    const av=eo(L(t,3.6,5.2)),vir=eo(L(t,7.2,9.2)),solde=t<4.6?3239880:t<9.2?3123880:0; // la facture, puis l'avoir, puis le virement
    return <>
      <Fond ciel="#F5F3FF" sol="#DDD6FE" h={172}/>
      <Nsimba x={60} y={174} s={.55} expr="content" bras={t>3.5&&t<7?"tend":"bas"}/>
      <Kalala x={262} y={174} s={.55} expr={t<3.5?"severe":"content"} bras={t>7&&t<9.5?"tend":"bas"} miroir parle={(t>=1.4&&t<3.4)||(t>=7.2&&t<10)}/>
      <Pop t={t} a={.3} x={160} y={40}><g><circle r={18} fill="#fff" stroke={ENCRE} strokeWidth={1.5}/><path d="M0,0 L0,-12 M0,0 L8,4" stroke={ENCRE} strokeWidth={2}/><text x={0} y={32} textAnchor="middle" fontSize={8} fontWeight={900} fill="#B91C1C">2 jours de retard</text></g></Pop>
      {t>=1.4&&t<3.6&&<Bulle x={180} y={64} w={98} lignes={["Un geste","commercial ?"]} px={250} py={104} taille={9}/>}
      <g transform="translate(104 104)"><Doc x={0} y={0} titre="FACTURE 0412" s={1.1}/></g>
      {av>0&&<g transform={`translate(${mix(104,170,av)} ${mix(104,110,av)})`}><Doc x={0} y={0} titre="AVOIR 0031" col="#EDE9FE" s={1.1}/><text x={0} y={34} textAnchor="middle" fontSize={7.5} fontWeight={900} fill="#7C3AED">− 116 000 FC</text></g>}
      {t>=5.2&&t<7.2&&<Fade t={t} a={5.2}><path d="M122,104 L152,108" stroke="#7C3AED" strokeWidth={1.5} strokeDasharray="3 2"/><text x={137} y={98} textAnchor="middle" fontSize={6} fontWeight={800} fill="#7C3AED">réf. 0412</text></Fade>}
      {vir>0&&vir<1&&<g transform={`translate(${mix(240,90,vir)} ${80-Math.sin(vir*Math.PI)*30})`}><rect x={-30} y={-9} width={60} height={18} rx={9} fill="#16A34A"/><text x={0} y={3} textAnchor="middle" fontSize={7} fontWeight={900} fill="#fff">3 123 880 FC</text></g>}
      {t>=7.2&&t<10.4&&<Bulle x={180} y={14} w={104} lignes={["Virement fait","sous 8 jours !"]} px={250} py={100} taille={9}/>}
      <g transform="translate(8 8)"><rect width={108} height={26} rx={5} fill="#fff" stroke={ENCRE} strokeWidth={1.2}/><text x={8} y={11} fontSize={6.5} fontWeight={800} fill="#6B7280">SOLDE DU COMPTE KALALA</text><text x={100} y={22} textAnchor="end" fontSize={9.5} fontWeight={900} fill={solde<1?"#16A34A":ENCRE}>{fc(solde)} FC</text></g>
      <Pop t={t} a={10.6} x={124} y={21}><g><circle r={9} fill="#16A34A"/><path d="M-4,0 L-1,3 L5,-4" stroke="#fff" strokeWidth={2.2} fill="none"/></g></Pop>
    </>;}},
  // DC6 : de la pièce au journal
  comptabiliser:{duree:13.5,dessin:t=>{
    const lignes=[["601 Achats","2 850 000",""],["4452 TVA récupérable","446 880",""],["401 Fournisseurs","","3 239 880"],["773 Escomptes obtenus","","57 000"]];
    const classe=eo(L(t,10.6,12));
    return <>
      <Fond ciel="#EFF6FF" sol="#BFDBFE" h={170}/>
      <Tshala x={86} y={146} s={.5} expr={t>3.5?"content":"neutre"} bras="tend"/>
      <rect x={10} y={128} width={150} height={10} rx={2} fill="#92400E"/><rect x={18} y={138} width={134} height={32} fill="#B45309"/>
      {t<7&&["BC 0087","BR 0412","FACTURE"].map((n,i)=>{const p=eo(L(t,.2+i*.6,1+i*.6));return p<=0?null:<g key={n}><Doc x={mix(40,30+i*40,p)} y={mix(130,54,p)} titre={n} coche={t>2.6} s={.9}/></g>;})}
      {t>=2.6&&t<3.6&&<Tampon x={70} y={92} texte="CONCORDE" col="#16A34A"/>}
      <g transform="translate(164 18)"><rect width={150} height={98} rx={4} fill="#fff" stroke={ENCRE} strokeWidth={1.3}/>
        <text x={75} y={13} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#0A2A5C">JOURNAL DES ACHATS · 12/11</text>
        <path d="M6,18 L144,18 M96,18 L96,92 M122,18 L122,92" stroke="#CBD5E1" strokeWidth={.8}/>
        <text x={109} y={26} textAnchor="middle" fontSize={5.5} fontWeight={800} fill="#6B7280">Débit</text><text x={135} y={26} textAnchor="middle" fontSize={5.5} fontWeight={800} fill="#6B7280">Crédit</text>
        {lignes.map(([c,d,cr],i)=><Fade key={c} t={t} a={3.7+i*.7}><text x={8} y={40+i*14} fontSize={6.4} fontWeight={800} fill={ENCRE}>{c}</text><text x={120} y={40+i*14} textAnchor="end" fontSize={6.2} fontWeight={800} fill={ENCRE}>{d}</text><text x={146} y={40+i*14} textAnchor="end" fontSize={6.2} fontWeight={800} fill={ENCRE}>{cr}</text></Fade>)}
      </g>
      {t>=7&&<Fade t={t} a={7}><g transform="translate(176 126)"><rect width={126} height={38} rx={4} fill="#fff" stroke={ENCRE} strokeWidth={1.1}/>
        <text x={63} y={11} textAnchor="middle" fontSize={7} fontWeight={900} fill={ENCRE}>401 NSIMBA BUREAUTIQUE</text>
        <text x={8} y={22} fontSize={6} fontWeight={700} fill={ENCRE}>Avoir 116 000 · Virement 3 123 880</text>
        <text x={8} y={33} fontSize={6} fontWeight={700} fill={ENCRE}>Facture 3 239 880</text>
        <text x={120} y={33} textAnchor="end" fontSize={8} fontWeight={900} fill={t>=8.6?"#16A34A":ENCRE}>Solde {t>=8.6?"0":"…"}</text></g></Fade>}
      {classe>0&&<g transform={`translate(${mix(84,40,classe)} ${mix(120,64,classe)})`}><rect x={-20} y={-30} width={40} height={56} rx={3} fill="#0A2A5C" stroke={ENCRE}/><rect x={-14} y={-20} width={28} height={16} rx={2} fill="#fff"/><text x={0} y={-13} textAnchor="middle" fontSize={5.5} fontWeight={900} fill={ENCRE}>EXERCICE</text><text x={0} y={-7} textAnchor="middle" fontSize={5.5} fontWeight={900} fill={ENCRE}>2026</text><text x={0} y={16} textAnchor="middle" fontSize={7.5} fontWeight={900} fill="#FDE047">10 ANS</text></g>}
    </>;}},
};
export const SCENES_DOCS_COMMERCE=Object.keys(SCENES_COMMERCE);
