import React from"react";
import{Perso,Bulle,ENCRE}from"../ethique/Caricature";

// ══════════════════ CARICATURES ANIMÉES : ADMINISTRATION DES ENTREPRISES ══════════════════
// Scènes jouées par le lecteur commun (CaricatureAnimee, src/mines/Animation.jsx) : { duree, dessin(t) → SVG 320 × 200 }.
// Personnages imaginaires de Lisanga Pain SARL : Maman Lisanga (gérante), Papa Ngoy (associé), Grâce (RH), Junior
// (commercial), Mado (production), Kevin (apprenti), Patrick (pâtissier). Chiffres du cas suivi (src/gestion/modules.js).

const clamp=x=>Math.max(0,Math.min(1,x));
const L=(t,a,b)=>clamp((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3);
const mix=(a,b,p)=>a+(b-a)*p;
// Apparition douce : fondu et léger glissement vers le haut (plus de rebond)
const Pop=({t,a,children,x=0,y=0})=>{const p=eo(L(t,a,a+0.7));return p<=0?null:<g transform={`translate(${x} ${y+(1-p)*6})`} opacity={p}>{children}</g>;};
const Fade=({t,a,b=a+0.5,children})=>{const o=L(t,a,b);return o<=0?null:<g opacity={o}>{children}</g>;};
const Fond=({ciel="#E0F2FE",sol="#D6D3D1",h=170})=><><rect width={320} height={200} fill={ciel}/><rect y={h} width={320} height={200-h} fill={sol}/></>;

// ── Personnages ──
const Lisanga=p=><Perso peau={2} haut="#0E7490" foulard="#F59E0B" {...p}/>;
const Ngoy=p=><Perso peau={0} haut="#1E3A8A" cravate="#DC2626" {...p}/>;
const Grace=p=><Perso peau={1} haut="#B45309" foulard="#FDE68A" lunettes {...p}/>;
const Junior=p=><Perso peau={3} haut="#BE185D" {...p}/>;
const Mado=p=><Perso peau={2} haut="#15803D" foulard="#FFFFFF" {...p}/>;
const Kevin=p=><Perso peau={0} haut="#F97316" {...p}/>;

// ── Décor ──
const Boite=({x,y,w=70,h=22,titre,sous,col="#fff",bord=ENCRE})=><g transform={`translate(${x} ${y})`}><rect x={-w/2} y={-h/2} width={w} height={h} rx={5} fill={col} stroke={bord} strokeWidth={1.3}/>
  <text x={0} y={sous?-1:3} textAnchor="middle" fontSize={Math.min(8,(w-6)/(titre.length*.56))} fontWeight={900} fill={ENCRE}>{titre}</text>
  {sous&&<text x={0} y={8} textAnchor="middle" fontSize={6} fontWeight={700} fill="#4B5563">{sous}</text>}</g>;
const Fleche=({x1,y1,x2,y2,col=ENCRE,p=1})=>{const x=mix(x1,x2,p),y=mix(y1,y2,p),a=Math.atan2(y2-y1,x2-x1);
  return <g><path d={`M${x1},${y1} L${x},${y}`} stroke={col} strokeWidth={1.6}/>{p>.95&&<path d={`M${x2},${y2} l${-6*Math.cos(a-.5)},${-6*Math.sin(a-.5)} M${x2},${y2} l${-6*Math.cos(a+.5)},${-6*Math.sin(a+.5)}`} stroke={col} strokeWidth={1.6}/>}</g>;};
const Boulangerie=({x,y})=><g transform={`translate(${x} ${y})`}>
  <rect x={-50} y={-58} width={100} height={58} fill="#FEF3C7" stroke={ENCRE} strokeWidth={1.3}/>
  <path d="M-56,-58 L0,-82 L56,-58 Z" fill="#B45309" stroke={ENCRE} strokeWidth={1.3}/>
  <rect x={-44} y={-74+20} width={88} height={13} rx={2} fill="#0E7490"/><text x={0} y={-44.5} textAnchor="middle" fontSize={7.5} fontWeight={900} fill="#fff">LISANGA PAIN</text>
  <rect x={-38} y={-34} width={34} height={22} fill="#BFDBFE" stroke={ENCRE} strokeWidth={.8}/>{[-30,-20,-12].map(v=><ellipse key={v} cx={v} cy={-18} rx={4} ry={2.5} fill="#D97706"/>)}
  <rect x={10} y={-34} width={20} height={34} fill="#78350F"/>
</g>;
const Pain=({x,y,s=1})=><g transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx={16} ry={8} fill="#D97706" stroke="#78350F" strokeWidth={1.2}/>{[-8,0,8].map(v=><path key={v} d={`M${v-3},-4 L${v+3},3`} stroke="#FDE68A" strokeWidth={1.6}/>)}</g>;
const Jauge=({x,y,titre,val,cible,col})=><g transform={`translate(${x} ${y})`}><rect width={92} height={40} rx={6} fill="#fff" stroke={ENCRE} strokeWidth={1.1}/>
  <circle cx={80} cy={10} r={5.5} fill={col} stroke={ENCRE} strokeWidth={.8}/>
  <text x={6} y={12} fontSize={6.5} fontWeight={800} fill="#4B5563">{titre}</text>
  <text x={6} y={26} fontSize={9.5} fontWeight={900} fill={ENCRE}>{val}</text>
  <text x={6} y={35} fontSize={5.8} fontWeight={700} fill="#6B7280">cible : {cible}</text></g>;

export const SCENES_GESTION={
  // AE1 : l'entreprise et ses parties prenantes
  entreprise:{duree:14,dessin:t=>{
    const pp=[["Clients",58,40,"#DBEAFE","du bon pain"],["Salariés",160,24,"#FEF3C7","un salaire"],["Fournisseurs",262,40,"#DCFCE7","être payés"],["Banque",34,104,"#E0E7FF","remboursement"],["État",286,104,"#FEE2E2","impôts"],["Associés",160,66,"#F3E8FF","dividende"]];
    return <>
      <Fond ciel="#ECFEFF" sol="#D6D3D1" h={176}/>
      <Boulangerie x={160} y={176}/>
      <Lisanga x={112} y={178} s={.42} expr="content" bras={t>10?"tend":"bas"}/>
      {pp.map(([n,x,y,c,att],i)=>{const a=3.4+i*.45;return <Pop key={n} t={t} a={a} x={x} y={y}><g><Boite x={0} y={0} w={68} h={t>=7?26:20} titre={n} sous={t>=7?att:null} col={c}/></g></Pop>;})}
      {t>=3.8&&pp.map(([n,x,y],i)=><Fade key={n} t={t} a={3.8+i*.45}><path d={`M160,118 L${x},${y+12}`} stroke="#94A3B8" strokeWidth={1} strokeDasharray="3 2"/></Fade>)}
      {t<3.4&&<Pop t={t} a={.4} x={250} y={110}><g><Pain x={0} y={0}/><Pain x={12} y={10} s={.8}/></g></Pop>}
      {t>=10.5&&<Pop t={t} a={10.5} x={64} y={150}><g><rect x={-38} y={-26} width={76} height={46} rx={3} fill="#fff" stroke={ENCRE} strokeWidth={1.3}/><text x={0} y={-14} textAnchor="middle" fontSize={8} fontWeight={900} fill="#0E7490">STATUTS · SARL</text><text x={0} y={-2} textAnchor="middle" fontSize={6.5} fontWeight={700} fill={ENCRE}>Lisanga · Ngoy</text><rect x={-30} y={6} width={60} height={10} rx={2} fill="#0E7490"/><text x={0} y={13.5} textAnchor="middle" fontSize={6.5} fontWeight={900} fill="#fff">RCCM ✓</text></g></Pop>}
    </>;}},
  // AE2 : l'organigramme et le processus
  organigramme:{duree:13.5,dessin:t=>{
    const deb=t<3.5,svc=[["Production","Mado",40],["Commercial","Junior",120],["RH et admin.","Grâce",200],["Comptabilité","",280]];
    const proc=["Acheter","Produire","Vendre","Encaisser"];
    return <>
      <Fond ciel="#EFF6FF" sol="#BFDBFE" h={182}/>
      {deb&&<><Lisanga x={160} y={176} s={.62} expr="inquiet" bras="leve" parle={t>=2&&t<5}/>{["FARINE","FOUR","CAISSE","PAIE"].map((m,i)=><Pop key={m} t={t} a={.3+i*.5} x={70+i*60} y={50+(i%2)*26}><g><rect x={-24} y={-9} width={48} height={18} rx={9} fill="#FEE2E2" stroke="#B91C1C"/><text x={0} y={3} textAnchor="middle" fontSize={7} fontWeight={900} fill="#B91C1C">{m}</text></g></Pop>)}
        {t>=2&&<Bulle x={186} y={96} w={96} lignes={["Je fais tout,","je n'en peux plus !"]} px={176} py={108} taille={8.5}/>}</>}
      {!deb&&<>
        <Pop t={t} a={3.5} x={160} y={30}><Boite x={0} y={0} w={86} h={24} titre="Gérante" sous="Maman Lisanga" col="#CFFAFE"/></Pop>
        {svc.map(([n,p,x],i)=><g key={n}><Fade t={t} a={4.4+i*.4}><path d={`M160,42 L160,56 L${x},56 L${x},${66}`} stroke={ENCRE} strokeWidth={1.2} fill="none"/></Fade>
          <Pop t={t} a={4.6+i*.4} x={x} y={78}><Boite x={0} y={0} w={72} h={24} titre={n} sous={p||"à recruter"} col={i===3?"#F3F4F6":"#fff"}/></Pop>
          {t>=7&&i<3&&<Pop t={t} a={7.2+i*.4} x={x+26} y={94}><g><rect x={-9} y={-11} width={18} height={22} rx={1.5} fill="#FEF9C3" stroke={ENCRE} strokeWidth={.9}/>{[-5,-1,3].map(v=><rect key={v} x={-6} y={v} width={12} height={1.6} fill="#9CA3AF"/>)}<text x={0} y={-6} textAnchor="middle" fontSize={4} fontWeight={900} fill={ENCRE}>POSTE</text></g></Pop>}</g>)}
        {t>=10.5&&proc.map((p,i)=><g key={p}><Pop t={t} a={10.6+i*.45} x={46+i*76} y={148}><Boite x={0} y={0} w={60} h={20} titre={p} col="#DCFCE7"/></Pop>
          {i<3&&<Fade t={t} a={10.9+i*.45}><Fleche x1={78+i*76} y1={148} x2={92+i*76} y2={148}/></Fade>}</g>)}
        {t>=10.5&&<Fade t={t} a={10.5}><text x={160} y={130} textAnchor="middle" fontSize={7.5} fontWeight={900} fill="#15803D">PROCESSUS DE RÉALISATION</text></Fade>}
      </>}
    </>;}},
  // AE3 : la réunion du lundi
  leadership:{duree:13.5,dessin:t=>{
    const dir=t>=3.5&&t<7,part=t>=7&&t<10.5,fin=t>=10.5;
    return <>
      <Fond ciel="#F5F3FF" sol="#DDD6FE" h={176}/>
      <rect x={70} y={128} width={180} height={10} rx={3} fill="#92400E"/><rect x={80} y={138} width={160} height={36} fill="#B45309"/>
      <Lisanga x={160} y={128} s={.5} expr={part?"content":dir?"severe":"neutre"} bras={dir?"pointe":part?"tend":"bas"} parle={dir||part}/>
      <Kevin x={56} y={178} s={.5} expr={dir?"inquiet":"neutre"}/>
      <Mado x={266} y={178} s={.5} expr={part?"content":"neutre"} bras={part?"tend":"bas"} miroir/>
      {t<3.5&&<Pop t={t} a={.4} x={160} y={26}><g><rect x={-62} y={-14} width={124} height={28} rx={5} fill="#fff" stroke="#B91C1C" strokeWidth={1.5}/><text x={0} y={-2} textAnchor="middle" fontSize={8} fontWeight={900} fill="#B91C1C">Ventes du week-end</text><text x={0} y={9} textAnchor="middle" fontSize={9} fontWeight={900} fill="#B91C1C">− 15 %</text></g></Pop>}
      {dir&&<><Bulle x={8} y={8} w={128} lignes={["Kevin : 5 kg de farine,","3 litres d'eau, pétris 10 min."]} px={150} py={72} taille={8.5}/><Fade t={t} a={3.6}><Boite x={60} y={88} w={60} h={16} titre="DIRECTIF" col="#FEE2E2"/></Fade></>}
      {part&&<><Bulle x={180} y={8} w={130} lignes={["Mado, que proposes-tu","pour le week-end ?"]} px={172} py={72} taille={8.5}/><Fade t={t} a={7.1}><Boite x={262} y={88} w={76} h={16} titre="PARTICIPATIF" col="#DCFCE7"/></Fade></>}
      {fin&&<Pop t={t} a={10.6} x={160} y={33}><g><rect x={-88} y={-28} width={176} height={56} rx={5} fill="#fff" stroke={ENCRE} strokeWidth={1.4}/><text x={0} y={-16} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#7C3AED">DÉCISIONS DU LUNDI</text>
        {[["Fournée réduite le dimanche","Mado","dim."],["Offre spéciale écoles","Junior","15/12"],["Former Kevin au four","Mado","vend."]].map(([d,q,j],i)=><text key={d} x={-80} y={-3+i*11} fontSize={7} fontWeight={700} fill={ENCRE}>{i+1}. {d} · {q} · {j}</text>)}</g></Pop>}
    </>;}},
  // AE4 : recruter un pâtissier
  recrutement:{duree:13.5,dessin:t=>{
    const n=Math.round(mix(40,8,eo(L(t,4.2,6.6))));
    return <>
      <Fond ciel="#FFFBEB" sol="#FDE68A" h={176}/>
      {(t<7||t>=10.5)&&<Grace x={36} y={178} s={.5} expr="content" bras={t<3.5?"tend":"pointe"}/>}
      {t<3.5&&<Pop t={t} a={.4} x={150} y={70}><g><rect x={-60} y={-50} width={120} height={100} rx={4} fill="#fff" stroke={ENCRE} strokeWidth={1.3}/><text x={0} y={-36} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#B45309">FICHE DE POSTE</text>
        {["Pâtissier (H/F)","Mission : gâteaux sur commande","Rattachement : Mado","Profil : 2 ans d'expérience","Hygiène, rigueur, ponctualité"].map((l,i)=><text key={l} x={-52} y={-20+i*13} fontSize={6.6} fontWeight={i?700:900} fill={ENCRE}>{l}</text>)}</g></Pop>}
      {t>=3.5&&t<7&&<g>
        <path d="M110,40 L250,40 L205,120 L155,120 Z" fill="#FEF3C7" stroke={ENCRE} strokeWidth={1.3}/>
        <text x={180} y={58} textAnchor="middle" fontSize={9} fontWeight={900} fill={ENCRE}>{n} candidatures</text>
        <text x={180} y={74} textAnchor="middle" fontSize={6.5} fontWeight={700} fill="#4B5563">critères fixés à l'avance</text>
        {[...Array(Math.min(n,24))].map((_,i)=><rect key={i} x={124+(i%12)*9.5} y={82+Math.floor(i/12)*10} width={7} height={8} rx={1} fill="#fff" stroke="#9CA3AF" strokeWidth={.6}/>)}
      </g>}
      {t>=7&&t<10.5&&<>
        <Grace x={178} y={176} s={.48} expr="neutre" bras="tend"/>
        <Perso x={240} y={176} s={.48} peau={3} haut="#F1F5F9" expr="content" bras={t>8.6?"tend":"bas"} miroir/>
        <rect x={150} y={146} width={110} height={8} rx={2} fill="#92400E"/><rect x={158} y={154} width={94} height={22} fill="#B45309"/>
        <Pop t={t} a={7.3} x={110} y={60}><g><rect x={-46} y={-22} width={92} height={44} rx={5} fill="#fff" stroke={ENCRE} strokeWidth={1.2}/><text x={0} y={-8} textAnchor="middle" fontSize={7.5} fontWeight={900} fill={ENCRE}>Essai en atelier</text><text x={0} y={5} textAnchor="middle" fontSize={7} fontWeight={700} fill="#15803D">Patrick : 17/20 ✓</text></g></Pop>
        {t>=8.6&&<Pop t={t} a={8.6} x={206} y={40}><g><rect x={-30} y={-18} width={60} height={36} rx={3} fill="#fff" stroke={ENCRE} strokeWidth={1.2}/><text x={0} y={-5} textAnchor="middle" fontSize={7.5} fontWeight={900} fill={ENCRE}>CONTRAT</text><path d="M-18,8 q5,-7 10,0 t10,0 t10,0" stroke="#1D4ED8" strokeWidth={1.4} fill="none"/></g></Pop>}
      </>}
      {t>=10.5&&<>
        <Boulangerie x={240} y={176}/>
        <Perso x={150} y={178} s={.5} peau={3} haut="#F1F5F9" expr="content"/>
        <Mado x={110} y={178} s={.5} expr="content" bras="tend"/>
        <Pop t={t} a={10.7} x={140} y={40}><g><rect x={-62} y={-24} width={124} height={48} rx={6} fill="#fff" stroke="#15803D" strokeWidth={1.5}/><text x={0} y={-10} textAnchor="middle" fontSize={8} fontWeight={900} fill="#15803D">JOUR 1 : INTÉGRATION</text><text x={0} y={3} textAnchor="middle" fontSize={6.8} fontWeight={700} fill={ENCRE}>Accueil · règles d'hygiène</text><text x={0} y={14} textAnchor="middle" fontSize={6.8} fontWeight={700} fill={ENCRE}>Tutrice : Mado</text></g></Pop>
      </>}
    </>;}},
  // AE5 : marketing, prix et fidélisation
  marketing:{duree:13.5,dessin:t=>{
    const seg=[["Familles",50,38],["Écoles",130,30],["Hôtels",210,38],["Fêtes",280,58]];
    const P4=[["PRODUIT","pain croustillant",60,54],["PRIX","500 FC",260,54],["PLACE","comptoir, livraison",60,124],["PROMOTION","WhatsApp, dégustation",260,124]];
    const tampons=Math.min(10,Math.floor(L(t,10.8,13)*10)+(t>=10.8?1:0));
    return <>
      <Fond ciel="#FDF2F8" sol="#FBCFE8" h={176}/>
      <Junior x={26} y={178} s={.46} expr="content" bras="pointe"/>
      {t<3.5&&seg.map(([n,x,y],i)=><Pop key={n} t={t} a={.4+i*.5} x={x} y={y}><g><circle r={20} fill="#fff" stroke="#BE185D" strokeWidth={1.5}/><text x={0} y={3} textAnchor="middle" fontSize={7.5} fontWeight={900} fill="#BE185D">{n}</text></g></Pop>)}
      {t>=3.5&&t<7&&<><Pain x={160} y={92} s={1.4}/>{P4.map(([n,d,x,y],i)=><Pop key={n} t={t} a={3.6+i*.5} x={x} y={y}><Boite x={0} y={0} w={92} h={26} titre={n} sous={d} col="#fff" bord="#BE185D"/></Pop>)}</>}
      {t>=7&&t<10.5&&<g>
        <path d="M60,150 L290,150" stroke={ENCRE} strokeWidth={1.4}/>
        {[["Coût de revient","400 FC",110,"#B91C1C"],["Concurrent","500 FC",200,"#6B7280"],["Accepté","550 FC",240,"#15803D"]].map(([n,v,x,c],i)=><Pop key={n} t={t} a={7.2+i*.5} x={x} y={150}><g><path d="M0,0 L0,-30" stroke={c} strokeWidth={2}/><text x={0} y={-44} textAnchor="middle" fontSize={7} fontWeight={800} fill={c}>{n}</text><text x={0} y={-34} textAnchor="middle" fontSize={8} fontWeight={900} fill={c}>{v}</text></g></Pop>)}
        <Fade t={t} a={8.8}><g transform="translate(200 82)"><rect x={-40} y={-16} width={80} height={24} rx={12} fill="#BE185D"/><text x={0} y={0} textAnchor="middle" fontSize={9} fontWeight={900} fill="#fff">Prix : 500 FC</text></g><text x={160} y={172} textAnchor="middle" fontSize={7} fontWeight={800} fill={ENCRE}>marge 100 FC = 20 % du prix</text></Fade>
      </g>}
      {t>=10.5&&<g transform="translate(90 50)"><rect width={190} height={76} rx={8} fill="#fff" stroke="#BE185D" strokeWidth={1.6}/>
        <text x={95} y={15} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#BE185D">CARTE DE FIDÉLITÉ LISANGA PAIN</text>
        {[...Array(10)].map((_,i)=><g key={i} transform={`translate(${20+(i%5)*37} ${32+Math.floor(i/5)*24})`}><circle r={9} fill={i<tampons?"#BE185D":"#fff"} stroke="#BE185D" strokeWidth={1.2}/>{i===9?<text x={0} y={3} textAnchor="middle" fontSize={6} fontWeight={900} fill={i<tampons?"#fff":"#BE185D"}>🎂</text>:i<tampons&&<path d="M-4,0 L-1,3 L4,-3" stroke="#fff" strokeWidth={1.8} fill="none"/>}</g>)}
      </g>}
    </>;}},
  // AE6 : Pareto, PDCA et 5S
  qualite:{duree:13.5,dessin:t=>{
    const barres=[["Retards",40],["Trop cuit",20],["Monnaie",10],["Emballage",6],["Autres",4]],rot=t*40;
    return <>
      <Fond ciel="#F0FDF4" sol="#BBF7D0" h={178}/>
      <Mado x={24} y={180} s={.46} expr={t<7?"neutre":"content"} bras="pointe"/>
      {t<7&&<g transform="translate(60 30)">
        <path d="M0,0 L0,120 L240,120" stroke={ENCRE} strokeWidth={1.3} fill="none"/>
        {barres.map(([n,v],i)=>{const h=v*2.5*eo(L(t,.4+i*.35,1.2+i*.35)),hl=t>=3.5&&i<2;return <g key={n}><rect x={12+i*46} y={120-h} width={34} height={h} fill={hl?"#DC2626":"#86EFAC"} stroke={ENCRE} strokeWidth={.8}/><text x={29+i*46} y={132} textAnchor="middle" fontSize={6.5} fontWeight={800} fill={ENCRE}>{n}</text>{h>8&&<text x={29+i*46} y={116-h} textAnchor="middle" fontSize={7} fontWeight={900} fill={ENCRE}>{v}</text>}</g>;})}
        {t>=3.6&&<Fade t={t} a={3.6}><rect x={110} y={-6} width={120} height={22} rx={5} fill="#DC2626"/><text x={170} y={9} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#fff">2 causes = 75 %</text></Fade>}
      </g>}
      {t>=7&&t<10.5&&<g transform="translate(170 92)">
        {[["C","#F59E0B"],["A","#DC2626"],["P","#2563EB"],["D","#16A34A"]].map(([l,c],i)=><path key={l} d={`M0,0 L${58*Math.cos(i*Math.PI/2)},${58*Math.sin(i*Math.PI/2)} A58,58 0 0,1 ${58*Math.cos((i+1)*Math.PI/2)},${58*Math.sin((i+1)*Math.PI/2)} Z`} fill={c} stroke="#fff" strokeWidth={2}/>)}
        <g transform={`rotate(${rot})`}><circle r={66} fill="none" stroke="#94A3B8" strokeWidth={1.2} strokeDasharray="4 4"/><path d="M66,-7 L74,4 L58,4 Z" fill={ENCRE}/></g>
        {[["Planifier",-1,-1],["Faire",1,-1],["Vérifier",1,1],["Agir",-1,1]].map(([l,sx,sy])=><text key={l} x={sx*30} y={sy*30+3} textAnchor="middle" fontSize={8} fontWeight={900} fill="#fff">{l}</text>)}
        <circle r={14} fill="#fff" stroke={ENCRE}/><text y={3} textAnchor="middle" fontSize={7} fontWeight={900} fill={ENCRE}>PDCA</text>
      </g>}
      {t>=10.5&&<g>{["Trier","Ranger","Nettoyer","Standardiser","Respecter"].map((s,i)=><Pop key={s} t={t} a={10.6+i*.45} x={92+i*48} y={60+(i%2)*40}><g><circle r={21} fill="#fff" stroke="#15803D" strokeWidth={1.6}/><text x={0} y={-3} textAnchor="middle" fontSize={11} fontWeight={900} fill="#15803D">S{i+1}</text><text x={0} y={9} textAnchor="middle" fontSize={6.2} fontWeight={800} fill={ENCRE}>{s}</text></g></Pop>)}</g>}
    </>;}},
  // AE7 : le tableau de bord de novembre
  tableau:{duree:13.5,dessin:t=>{
    const ca=(40.5*eo(L(t,3.5,5))).toFixed(1).replace(".",",");
    return <>
      <Fond ciel="#EFF6FF" sol="#CBD5E1" h={180}/>
      <Lisanga x={26} y={182} s={.46} expr={t>=7&&t<10.5?"inquiet":"content"} bras="pointe"/>
      <text x={186} y={16} textAnchor="middle" fontSize={9} fontWeight={900} fill="#0A2A5C">TABLEAU DE BORD · NOVEMBRE</text>
      <Pop t={t} a={.3} x={62} y={24}><Jauge x={0} y={0} titre="Chiffre d'affaires" val={t>=3.5?`${ca} M FC`:"…"} cible="45 M FC" col={t>=5?"#F59E0B":"#E5E7EB"}/></Pop>
      <Pop t={t} a={.6} x={162} y={24}><Jauge x={0} y={0} titre="Marge sur matières" val="40 %" cible="40 %" col={t>=5?"#22C55E":"#E5E7EB"}/></Pop>
      <Pop t={t} a={.9} x={62} y={70}><Jauge x={0} y={0} titre="Pertes" val={t>=7?"6 %":"…"} cible="4 % au plus" col={t>=7?"#DC2626":"#E5E7EB"}/></Pop>
      <Pop t={t} a={1.2} x={162} y={70}><Jauge x={0} y={0} titre="Livraisons à l'heure" val={t>=7?"95 %":"…"} cible="95 % au moins" col={t>=7?"#22C55E":"#E5E7EB"}/></Pop>
      <Pop t={t} a={1.5} x={62} y={116}><Jauge x={0} y={0} titre="Réclamations" val={t>=7?"22":"…"} cible="15 au plus" col={t>=7?"#DC2626":"#E5E7EB"}/></Pop>
      <Pop t={t} a={1.8} x={162} y={116}><Jauge x={0} y={0} titre="Trésorerie" val={t>=7?"6,2 M FC":"…"} cible="5 M FC au moins" col={t>=7?"#22C55E":"#E5E7EB"}/></Pop>
      {t>=3.8&&t<7&&<Fade t={t} a={3.8}><g transform="translate(258 44)"><rect x={-2} y={-14} width={62} height={44} rx={5} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={1.3}/><text x={29} y={-2} textAnchor="middle" fontSize={7} fontWeight={900} fill="#92400E">ÉCART</text><text x={29} y={11} textAnchor="middle" fontSize={8} fontWeight={900} fill="#92400E">− 4,5 M FC</text><text x={29} y={23} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#92400E">− 10 %</text></g></Fade>}
      {t>=10.5&&<Pop t={t} a={10.6} x={286} y={98}><g><rect x={-32} y={-46} width={64} height={92} rx={5} fill="#fff" stroke="#0A2A5C" strokeWidth={1.4}/><text x={0} y={-33} textAnchor="middle" fontSize={7} fontWeight={900} fill="#0A2A5C">DÉCISIONS</text>
        {["Moins de","fournées le","dimanche","—","Offre","écoles","—","Mesure en","décembre"].map((l,i)=><text key={i} x={0} y={-20+i*9.5} textAnchor="middle" fontSize={6.3} fontWeight={l==="—"?400:700} fill={ENCRE}>{l}</text>)}</g></Pop>}
    </>;}},
};
export const SCENES_ADMIN_ENTREPRISES=Object.keys(SCENES_GESTION);
