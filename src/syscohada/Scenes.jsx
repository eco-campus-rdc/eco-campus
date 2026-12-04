import React from"react";
import{Perso,Bulle,ENCRE,Billets,geste}from"../ethique/Caricature";

// ══════════════════ CARICATURES ANIMÉES : SYSCOHADA NIVEAU 1 ══════════════════
// Scènes jouées par le lecteur commun (CaricatureAnimee, src/mines/Animation.jsx) et par le diaporama commenté :
// { duree, dessin(t) → SVG 320 × 200 }. Cas suivi : MBOKA SARL (modules S2 et S6, src/syscohada/modules1.js et modules2.js) ;
// montants identiques aux écritures du module (vérifiés par src/syscohada/syscohada1.test.js).
// Personnages imaginaires : Papa Mboka (gérant), Mama Ngalula (comptable), Junior (stagiaire), l'agent de la DGI.

const clamp=x=>Math.max(0,Math.min(1,x));
const L=(t,a,b)=>clamp((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3);
const mix=(a,b,p)=>a+(b-a)*p;
const fc=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g," ");
const Fade=({t,a,b=a+0.5,children})=>{const o=L(t,a,b);return o<=0?null:<g opacity={o}>{children}</g>;};
const Fond=({ciel="#EEF2FF",sol="#CBD5E1",h=176})=><><rect width={320} height={200} fill={ciel}/><rect y={h} width={320} height={200-h} fill={sol}/></>;
const Tampon=({x,y,texte,col="#16A34A",r=-8})=><g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-texte.length*2.6-6} y={-9} width={texte.length*5.2+12} height={18} rx={3} fill="#fff" stroke={col} strokeWidth={2}/><text x={0} y={4} textAnchor="middle" fontSize={8.5} fontWeight={900} fill={col}>{texte}</text></g>;
const Cartouche=({x,y,texte,col="#1D4ED8"})=><g><rect x={x} y={y} width={texte.length*4.6+14} height={15} rx={7.5} fill={col}/><text x={x+7} y={y+10.5} fontSize={7.8} fontWeight={900} fill="#fff">{texte}</text></g>;

// ── Personnages ──
const Mboka=p=><Perso peau={0} haut="#1D4ED8" cravate="#FBBF24" {...p}/>;
const Ngalula=p=><Perso peau={2} haut="#A3122A" foulard="#FDE047" lunettes {...p}/>;
const Junior=p=><Perso peau={1} haut="#16A34A" bas="#374151" {...p}/>;
const Agent=p=><Perso peau={3} haut="#334155" cravate="#2563EB" {...p}/>;

// ── S2 : la balance de la partie double ──
// Cartes posées sur les plateaux : { cote: "D" | "C", a: instant d'apparition, b: instant de retrait (facultatif), c: compte, l, m: montant, faux }
const CARTES=[
  {cote:"D",a:4.6,c:"521",l:"Banques",m:10000000},
  {cote:"C",a:5.6,c:"101",l:"Capital",m:10000000},
  {cote:"D",a:9.2,c:"601",l:"Achats",m:2000000},
  {cote:"D",a:9.8,c:"4452",l:"TVA récup.",m:320000},
  {cote:"C",a:10.6,b:12.4,c:"521",l:"Banques",m:2320000},
  {cote:"C",a:12.4,b:14.6,c:"521",l:"Banques",m:2000000,faux:true},
  {cote:"C",a:14.6,c:"521",l:"Banques",m:2320000},
];
const Plateau=({x,y,cartes,titre,col,total})=><g>
  <path d={`M${x-46},${y-56} L${x-44},${y} M${x+46},${y-56} L${x+44},${y}`} stroke="#94A3B8" strokeWidth={0.9}/>
  {cartes.map((k,i)=><g key={i} opacity={k.p} transform={`translate(${x-43} ${y-14*(i+1)-(1-k.p)*14})`}>
    <rect width={86} height={12.5} rx={2.5} fill={k.faux?"#FEE2E2":"#fff"} stroke={k.faux?"#DC2626":ENCRE} strokeWidth={0.9}/>
    <text x={4} y={8.6} fontSize={5.6} fontWeight={900} fill={k.faux?"#DC2626":"#475569"}>{k.c}</text>
    <text x={20} y={8.6} fontSize={5.6} fontWeight={700} fill={ENCRE}>{k.l}</text>
    <text x={82} y={8.6} textAnchor="end" fontSize={5.6} fontWeight={900} fill={k.faux?"#DC2626":ENCRE}>{fc(k.m)}</text>
  </g>)}
  <path d={`M${x-48},${y} L${x+48},${y} L${x+40},${y+6} L${x-40},${y+6} Z`} fill={col} stroke={ENCRE} strokeWidth={1}/>
  <text x={x} y={y+16} textAnchor="middle" fontSize={7} fontWeight={900} fill={col}>{titre}</text>
  {total>0&&<text x={x} y={y+25} textAnchor="middle" fontSize={7} fontWeight={800} fill={ENCRE}>{fc(total)}</text>}
</g>;

// ── S6 : les bocaux de la TVA ──
const Bocal=({x,niveau,max=2400000,titre,col,montant})=>{const h=64*clamp(niveau/max);return <g>
  <rect x={x} y={92} width={52} height={70} rx={6} fill="#F8FAFC" stroke={ENCRE} strokeWidth={1.3}/>
  <rect x={x+3} y={159-h} width={46} height={h} rx={3} fill={col} opacity={0.85}/>
  {[...Array(Math.floor(h/9))].map((_,i)=><ellipse key={i} cx={x+14+(i%3)*12} cy={154-i*8.5} rx={4.5} ry={2} fill="#FDE68A" stroke="#B45309" strokeWidth={0.6}/>)}
  <rect x={x-4} y={86} width={60} height={8} rx={2} fill="#64748B"/>
  <text x={x+26} y={172} textAnchor="middle" fontSize={6.8} fontWeight={900} fill={ENCRE}>{titre}</text>
  <text x={x+26} y={81} textAnchor="middle" fontSize={7.5} fontWeight={900} fill={col}>{fc(montant)}</text>
</g>;};

export const SCENES_SYS1={
  // S2 : débit = crédit, toujours
  partieDouble:{duree:18,dessin:t=>{
    const vis=CARTES.map(k=>({...k,p:eo(L(t,k.a,k.a+0.8))*(k.b!=null?1-L(t,k.b-0.3,k.b):1)})).filter(k=>k.p>0.01);
    const D=vis.filter(k=>k.cote==="D"),C=vis.filter(k=>k.cote==="C");
    const sD=D.reduce((s,k)=>s+k.m*k.p,0),sC=C.reduce((s,k)=>s+k.m*k.p,0);
    const ecart=sD-sC,ang=Math.max(-1,Math.min(1,ecart/1500000))*14,r=ang*Math.PI/180;
    const px=160,py=46,b=78,xg=px-b*Math.cos(r),yg=py+b*Math.sin(r),xd=px+b*Math.cos(r),yd=py-b*Math.sin(r);
    const juste=Math.abs(ecart)<1000&&t>6.4;
    const erreur=t>=12.8&&t<14.6;
    return <>
      <Fond/>
      <text x={8} y={14} fontSize={8.5} fontWeight={900} fill={ENCRE}>MBOKA SARL · janvier</text>
      {/* support et fléau */}
      <rect x={156} y={py} width={8} height={122} fill="#78716C"/><path d="M134,176 L186,176 L176,166 L144,166 Z" fill="#57534E"/>
      <line x1={xg} y1={yg} x2={xd} y2={yd} stroke="#57534E" strokeWidth={5} strokeLinecap="round"/>
      <circle cx={px} cy={py} r={5} fill="#FBBF24" stroke={ENCRE} strokeWidth={1}/>
      <path d={`M${px},${py-4} L${px+ang*1.6},${py-24}`} stroke="#DC2626" strokeWidth={2} strokeLinecap="round"/>
      <Plateau x={xg} y={yg+56} cartes={D} titre="DÉBIT · emplois" col="#1D4ED8" total={t>4.6?sD:0}/>
      <Plateau x={xd} y={yd+56} cartes={C} titre="CRÉDIT · ressources" col="#0F766E" total={t>5.6?sC:0}/>
      {juste&&!erreur&&t<12.4&&<Fade t={t} a={6.6}><Tampon x={160} y={28} texte="DÉBIT = CRÉDIT" r={0}/></Fade>}
      {t>=15.2&&<Fade t={t} a={15.2}><Tampon x={160} y={28} texte="ÉQUILIBRÉ" r={0}/></Fade>}
      {erreur&&<Fade t={t} a={12.9}><Tampon x={160} y={28} texte={`ÉCART : ${fc(320000)} FC`} col="#DC2626" r={0}/></Fade>}
      {/* personnages : gestes fluides, la bouche bouge pendant les répliques, entrées en marchant */}
      <Mboka x={30} y={194} s={.5} expr={t<4?"content":"neutre"} bras={geste(t,[[0,"bas"],[0.5,"tend"],[4,"bas"]])} parle={t>=0.3&&t<3.6}/>
      {t<4&&<g transform={`translate(${mix(54,100,eo(L(t,1.6,3.4)))} ${mix(150,120,eo(L(t,1.6,3.4)))}) scale(.7)`} opacity={1-L(t,3.4,4)}><Billets x={0} y={0}/></g>}
      {t>=0.3&&t<4&&<Fade t={t} a={0.3}><Bulle x={40} y={88} w={104} lignes={["J'apporte 10 millions","de capital en banque !"]} px={42} py={128} taille={7.8}/></Fade>}
      {t>=11.4&&<Junior x={mix(350,296,eo(L(t,11.4,12.4)))} y={194} s={.5} expr={erreur?"inquiet":"content"} marche={t<12.4?t*9:null} bras={geste(t,[[0,"bas"],[12.4,"leve"],[14.6,"bas"]])} parle={t>=12.4&&t<14.4} miroir/>}
      {t>=12.4&&t<14.6&&<Fade t={t} a={12.4}><Bulle x={190} y={138} w={88} lignes={["J'ai oublié la TVA","au crédit…"]} px={282} py={136} taille={7.2}/></Fade>}
      {t>=14&&<Ngalula x={mix(350,262,eo(L(t,14,15.2)))} y={194} s={.5} expr="content" marche={t<15.2?t*9:null} bras={geste(t,[[0,"bas"],[15.4,"pointe"]])} parle={t>=15.6&&t<17.6} miroir/>}
      {t>=15.6&&<Fade t={t} a={15.6}><Bulle x={146} y={134} w={86} lignes={["Emploi au débit,","ressource au crédit !"]} px={246} py={140} taille={7.2}/></Fade>}
    </>;}},
  // S6 : la TVA, l'argent de l'État
  tva:{duree:21,dessin:t=>{
    const avril=t>=17,env=eo(L(t,13,15));
    const fact=avril?900000:2400000*eo(L(t,0.8,4.2))-(t>=10.4?1280000*eo(L(t,10.4,12)):0)-(t>=13?1120000*env:0);
    const recup=avril?1300000*eo(L(t,17.6,19))+0:1280000*eo(L(t,5.4,8.2))*(1-eo(L(t,10.4,12)));
    const factAffiche=avril?900000:Math.round(2400000*eo(L(t,0.8,4.2))/10000)*10000;
    const recupAffiche=avril?Math.round(1300000*eo(L(t,17.6,19))/10000)*10000:Math.round(1280000*eo(L(t,5.4,8.2))/10000)*10000;
    const enveloppe=t>=12&&t<17;
    return <>
      <Fond ciel="#FFF7ED" sol="#E7E5E4" h={176}/>
      <text x={8} y={14} fontSize={8.5} fontWeight={900} fill={ENCRE}>MBOKA SARL · {avril?"avril":"mars"}</text>
      {/* client qui paie TTC */}
      {!avril&&t<5.4&&<><Perso x={30} y={194} s={.42} peau={2} haut="#7C3AED" expr="content" bras="tend" parle={t>=0.3&&t<5}/>
        {t<4.4&&<g transform={`translate(${mix(50,108,L(t,0.8,4.2))} ${mix(150,96,L(t,0.8,4.2))}) scale(.55)`}><Billets x={0} y={0}/></g>}
        {t>=0.3&&<Bulle x={8} y={92} w={84} lignes={["Prix TTC,","TVA comprise !"]} px={32} py={136} taille={7.8}/>}</>}
      {!avril&&t>=5.4&&t<9.4&&<><Fade t={t} a={5.4}><g transform="translate(14 60)">
        <rect width={70} height={44} rx={4} fill="#fff" stroke={ENCRE} strokeWidth={1}/>
        <text x={6} y={12} fontSize={6.4} fontWeight={900} fill={ENCRE}>Factures reçues</text>
        <text x={6} y={24} fontSize={6} fontWeight={700} fill={ENCRE}>Achats : {fc(1120000)}</text>
        <text x={6} y={35} fontSize={6} fontWeight={700} fill={ENCRE}>Loyer : {fc(160000)}</text>
      </g></Fade><Ngalula x={40} y={194} s={.42} expr="content" bras="pointe"/></>}
      <Bocal x={96} niveau={fact} titre="TVA facturée" col="#DC2626" montant={t<10.4||avril?factAffiche:Math.round(fact/10000)*10000}/>
      <Bocal x={170} niveau={recup} titre="TVA récupérable" col="#2563EB" montant={t<10.4||avril?recupAffiche:Math.round(recup/10000)*10000}/>
      {/* liquidation */}
      {!avril&&t>=9.4&&<Fade t={t} a={9.4}><g transform="translate(70 24)">
        <rect width={180} height={30} rx={5} fill="#1E293B"/>
        <text x={90} y={13} textAnchor="middle" fontSize={7} fontWeight={900} fill="#FDE68A">Liquidation au 31 mars</text>
        <text x={90} y={24} textAnchor="middle" fontSize={7.4} fontWeight={900} fill="#fff">{fc(2400000)} − {fc(1280000)} = {fc(1120000)}</text>
      </g></Fade>}
      {/* l'État */}
      <g transform="translate(250 96)"><rect width={64} height={80} fill="#E2E8F0" stroke={ENCRE} strokeWidth={1.1}/><rect x={-3} y={-10} width={70} height={12} rx={2} fill="#1E3A8A"/><text x={32} y={-1.5} textAnchor="middle" fontSize={7.5} fontWeight={900} fill="#fff">DGI · ÉTAT</text></g>
      {enveloppe&&<g transform={`translate(${mix(122,268,env)} ${mix(118,112,env)-Math.sin(env*Math.PI)*36})`}>
        <rect x={-20} y={-12} width={40} height={24} rx={2} fill="#FDE68A" stroke={ENCRE} strokeWidth={1.1}/><path d="M-20,-12 L0,2 L20,-12" fill="none" stroke={ENCRE} strokeWidth={1}/>
        <text x={0} y={9} textAnchor="middle" fontSize={5.4} fontWeight={900} fill={ENCRE}>TVA DUE</text></g>}
      <Agent x={282} y={194} s={.42} expr={t>=14.6&&!avril?"content":"neutre"} bras={t>=13&&t<15.5?"tend":"bas"} miroir/>
      {t>=15&&t<17&&<Tampon x={262} y={64} texte="PAYÉ LE 15/04"/>}
      {t>=15.4&&t<17&&<Fade t={t} a={15.4}><Cartouche x={110} y={58} texte="Ni charge, ni produit" col="#0F766E"/></Fade>}
      {avril&&t>=18.6&&<Fade t={t} a={18.6}><g transform="translate(66 22)"><rect width={190} height={34} rx={6} fill="#ECFDF5" stroke="#16A34A" strokeWidth={1.3}/>
        <text x={95} y={14} textAnchor="middle" fontSize={7.4} fontWeight={900} fill="#15803D">Récupérable &gt; facturée</text>
        <text x={95} y={26} textAnchor="middle" fontSize={7.4} fontWeight={900} fill={ENCRE}>Crédit de TVA {fc(400000)} → reporté en mai</text></g></Fade>}
    </>;}},
};
export const SCENES_SYSCOHADA=Object.keys(SCENES_SYS1);
