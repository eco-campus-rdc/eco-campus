import React from"react";
import{Perso,Billets}from"../ethique/Caricature";

// ══════════════════ ANGLAIS : ILLUSTRATIONS DES PHRASAL VERBS ══════════════════
// Dessins originaux (SVG 160 × 110), un par fiche (src/anglais/fiches.js, champ « scene ») : un personnage,
// l'objet et une flèche orange qui montre le mouvement exprimé par la particule.

const T="#334155",O="#EA580C",G="#F1F5F9";
const Sol=()=><path d="M4,101 L156,101" stroke="#CBD5E1" strokeWidth={1.4}/>;
function Fl({x1,y1,x2,y2,c=O,courbe=0}){
  const mx=(x1+x2)/2-(y2-y1)*courbe,my=(y1+y2)/2+(x2-x1)*courbe,a=Math.atan2(y2-my,x2-mx),L=6;
  const p1=[x2-L*Math.cos(a-.5),y2-L*Math.sin(a-.5)],p2=[x2-L*Math.cos(a+.5),y2-L*Math.sin(a+.5)];
  return <g><path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round"/><path d={`M${p1[0]},${p1[1]} L${x2},${y2} L${p2[0]},${p2[1]}`} fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"/></g>;
}
const Txt=({x,y,t,s=7,c=T,a="middle",w=800})=><text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} fontFamily="'Outfit',sans-serif">{t}</text>;
const Roue=({x,y})=><g><circle cx={x} cy={y} r={7} fill={T}/><circle cx={x} cy={y} r={3} fill="#E5E7EB"/></g>;
const Taxi=({x,y,ouverte})=><g>
  <path d={`M${x},${y-8} L${x+4},${y-24} L${x+18},${y-36} L${x+56},${y-36} L${x+68},${y-24} L${x+80},${y-22} L${x+80},${y-8} Z`} fill="#FDE047" stroke={T} strokeWidth={1.3}/>
  <path d={`M${x+21},${y-33} L${x+36},${y-33} L${x+36},${y-24} L${x+12},${y-24} Z M${x+40},${y-33} L${x+54},${y-33} L${x+63},${y-24} L${x+40},${y-24} Z`} fill="#BFDBFE" stroke={T} strokeWidth={.8}/>
  <rect x={x+30} y={y-42} width={16} height={6} rx={1.5} fill="#fff" stroke={T} strokeWidth={.8}/><Txt x={x+38} y={y-37.3} t="TAXI" s={4.6}/>
  <Roue x={x+18} y={y-6}/><Roue x={x+64} y={y-6}/>
  {ouverte&&<path d={`M${x+14},${y-24} L${x+2},${y-30} L${x+2},${y-10} L${x+14},${y-8} Z`} fill="#FEF08A" stroke={T} strokeWidth={1.1}/>}
</g>;
const Bus=({x,y,ouverte})=><g>
  <rect x={x} y={y-50} width={96} height={44} rx={5} fill="#DBEAFE" stroke={T} strokeWidth={1.3}/>
  <rect x={x} y={y-22} width={96} height={6} fill="#1D4ED8"/>
  {[0,1,2,3].map(i=><rect key={i} x={x+6+i*16} y={y-44} width={12} height={14} rx={1.5} fill="#fff" stroke={T} strokeWidth={.8}/>)}
  <rect x={x+72} y={y-44} width={18} height={36} rx={1.5} fill={ouverte?"#1E293B":"#fff"} stroke={T} strokeWidth={1}/>
  {!ouverte&&<path d={`M${x+81},${y-44} L${x+81},${y-8}`} stroke={T} strokeWidth={.8}/>}
  <Txt x={x+36} y={y-10.5} t="TRANSCO" s={5.5} c="#fff"/><Roue x={x+18} y={y-5}/><Roue x={x+78} y={y-5}/>
</g>;
const Papier=({x,y,l=4,coche,s=1,titre})=><g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x={-12} y={-16} width={24} height={32} rx={1.5} fill="#fff" stroke={T} strokeWidth={1.1}/>
  {titre&&<Txt x={0} y={-10} t={titre} s={4.2}/>}
  {[...Array(l)].map((_,i)=><g key={i}><rect x={-8} y={-7+i*5.5} width={3} height={3} fill="none" stroke={T} strokeWidth={.6}/><path d={`M-3,${-5.5+i*5.5} L8,${-5.5+i*5.5}`} stroke="#94A3B8" strokeWidth={1}/>
    {coche&&i<coche&&<path d={`M-8,${-6+i*5.5} L-6.5,${-4.2+i*5.5} L-4,${-8+i*5.5}`} stroke={O} strokeWidth={1.1} fill="none"/>}</g>)}
</g>;
const Tel=({x,y,r=0,ondes})=><g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-6} y={-11} width={12} height={22} rx={2.5} fill={T}/><rect x={-4.5} y={-8} width={9} height={14} rx={1} fill="#93C5FD"/>
  {ondes&&<g stroke={O} strokeWidth={1.4} fill="none"><path d="M9,-8 Q13,-3 9,2"/><path d="M13,-11 Q19,-3 13,5"/></g>}</g>;
const Table=({x,y,w=60})=><g><rect x={x} y={y-24} width={w} height={4} rx={1} fill="#A16207"/><path d={`M${x+4},${y-20} L${x+4},${y} M${x+w-4},${y-20} L${x+w-4},${y}`} stroke="#A16207" strokeWidth={2.4}/></g>;
const Laptop=({x,y})=><g><rect x={x} y={y-24} width={30} height={20} rx={1.5} fill="#E2E8F0" stroke={T} strokeWidth={1.1}/><rect x={x+3} y={y-21} width={24} height={14} fill="#BFDBFE"/><path d={`M${x-4},${y-3} L${x+34},${y-3}`} stroke={T} strokeWidth={2.2} strokeLinecap="round"/></g>;
const Loupe=({x,y,s=1})=><g transform={`translate(${x} ${y}) scale(${s})`}><circle r={6} fill="rgba(234,88,12,.08)" stroke={O} strokeWidth={2}/><path d="M4.5,4.5 L10,10" stroke={O} strokeWidth={2.6} strokeLinecap="round"/></g>;
const Croix=({x,y})=><g stroke="#DC2626" strokeWidth={2.4} strokeLinecap="round"><path d={`M${x-5},${y-5} L${x+5},${y+5} M${x+5},${y-5} L${x-5},${y+5}`}/></g>;
const Coche=({x,y,c="#16A34A"})=><g><circle cx={x} cy={y} r={6.5} fill={c}/><path d={`M${x-3},${y} L${x-1},${y+2.5} L${x+3.5},${y-2.5}`} stroke="#fff" strokeWidth={1.6} fill="none"/></g>;
const Bulle=({x,y,t,w})=><g><rect x={x} y={y} width={w||t.length*4.2+10} height={14} rx={7} fill="#fff" stroke={T} strokeWidth={1}/><Txt x={x+(w||t.length*4.2+10)/2} y={y+9.6} t={t} s={6.4}/></g>;

export const DESSINS={
  // PV1 : se déplacer
  taxiIn:()=><><Sol/><Taxi x={66} y={101} ouverte/><Perso x={44} y={101} s={.36} peau={2} haut="#DB2777" foulard="#FDE047" bras="tend" expr="content"/><Fl x1={38} y1={60} x2={76} y2={78} courbe={-.25}/></>,
  taxiOut:()=><><Sol/><Taxi x={10} y={101} ouverte/><Perso x={118} y={101} s={.36} peau={0} haut="#1E3A8A" cravate="#FBBF24" lunettes bras="bas" expr="content"/>
    <rect x={128} y={36} width={28} height={65} fill="#E2E8F0" stroke={T} strokeWidth={1}/><Txt x={142} y={46} t="BANK" s={6}/><Fl x1={30} y1={66} x2={100} y2={70} courbe={.2}/></>,
  busOn:()=><><Sol/><Bus x={58} y={101}/><rect x={130} y={57} width={18} height={36} fill="#1E293B"/><Perso x={118} y={101} s={.36} peau={3} haut="#16A34A" bras="tend" expr="content"/><Fl x1={104} y1={84} x2={134} y2={70} courbe={-.2}/>
    <path d="M24,101 L24,58" stroke={T} strokeWidth={1.6}/><rect x={10} y={46} width={28} height={13} rx={2} fill="#1D4ED8"/><Txt x={24} y={55} t="GOMBE" s={5.4} c="#fff"/></>,
  busOff:()=><><Sol/><Bus x={6} y={101} ouverte/><Perso x={112} y={101} s={.36} peau={1} haut="#7C3AED" bras="bas" expr="content"/><Fl x1={86} y1={70} x2={108} y2={92} courbe={-.2}/>
    <path d="M146,101 L146,58" stroke={T} strokeWidth={1.6}/><rect x={128} y={44} width={30} height={14} rx={7} fill="#DC2626"/><Txt x={143} y={53.5} t="STOP" s={6} c="#fff"/></>,
  arriver:()=><><Sol/><rect x={96} y={24} width={56} height={77} fill="#E0E7FF" stroke={T} strokeWidth={1.2}/>{[0,1,2].map(r=>[0,1].map(c=><rect key={`${r}${c}`} x={104+c*24} y={40+r*16} width={16} height={10} fill="#fff" stroke={T} strokeWidth={.7}/>))}
    <rect x={116} y={86} width={16} height={15} fill="#A16207"/><circle cx={124} cy={32} r={6} fill="#fff" stroke={T} strokeWidth={1}/><path d="M124,32 L124,28 M124,32 L127,32" stroke={T} strokeWidth={1}/>
    <Txt x={124} y={20} t="OFFICE · 8:00" s={6}/><Perso x={40} y={101} s={.36} peau={0} haut="#0E7490" cravate="#FDE047" bras="tend" expr="content"/><Fl x1={56} y1={88} x2={110} y2={92}/></>,
  // PV2 : s'habiller
  veste:()=><><Sol/><Perso x={80} y={101} s={.42} peau={2} haut="#F1F5F9" foulard="#DB2777" bras="leve" expr="content"/>
    <path d="M62,52 Q56,70 62,84 L70,84 L70,54 Z M98,52 Q104,70 98,84 L90,84 L90,54 Z" fill="#DB2777" stroke={T} strokeWidth={1}/><Fl x1={104} y1={40} x2={98} y2={60} courbe={-.4}/></>,
  chaussures:()=><><Sol/><rect x={70} y={78} width={34} height={14} rx={3} fill="#E2E8F0" stroke={T} strokeWidth={1}/><Perso x={86} y={101} s={.36} peau={3} haut="#1D4ED8" bras="porte" expr="content"/>
    {[0,1].map(i=><path key={i} d={`M${30+i*16},98 q0,-8 8,-8 l6,0 q4,0 4,8 z`} fill="#78350F" stroke={T} strokeWidth={.9}/>)}<Fl x1={70} y1={92} x2={52} y2={86} courbe={.3}/></>,
  miroir:()=><><Sol/><rect x={100} y={20} width={34} height={78} rx={4} fill="#E0F2FE" stroke={T} strokeWidth={1.4}/><path d="M106,30 L114,24 M108,40 L126,26" stroke="#fff" strokeWidth={2}/>
    <Perso x={60} y={101} s={.4} peau={1} haut="#16A34A" foulard="#FDE047" bras="pointe" expr="content"/><path d="M48,64 L72,64 L80,98 L40,98 Z" fill="#22C55E" stroke={T} strokeWidth={1} opacity={.9}/><Fl x1={86} y1={46} x2={100} y2={52}/>
    <Txt x={30} y={20} t="MARCHÉ" s={6.5} c="#64748B"/></>,
  mariage:()=><><Sol/><path d="M60,22 Q80,8 100,22" fill="none" stroke="#F472B6" strokeWidth={2}/>{[66,80,94].map(x=><circle key={x} cx={x} cy={18} r={3} fill="#FDE047"/>)}
    <Perso x={62} y={101} s={.4} peau={0} haut="#111827" cravate="#DB2777" bras="bas" expr="content"/><Perso x={98} y={101} s={.4} peau={2} haut="#DB2777" foulard="#FDE047" bras="bas" expr="content"/>
    <Fl x1={20} y1={90} x2={20} y2={60}/><Txt x={20} y={98} t="✨" s={9}/></>,
  choisir:()=><><Sol/><path d="M20,30 L140,30" stroke={T} strokeWidth={2}/>{["#DC2626","#2563EB","#16A34A","#EAB308"].map((c,i)=><g key={c}><path d={`M${36+i*28},30 l0,6`} stroke={T}/><path d={`M${26+i*28},36 l20,0 l4,8 l-4,0 l0,20 l-20,0 l0,-20 l-4,0 z`} fill={c} stroke={T} strokeWidth={.8} transform={i===1?"translate(0 -6)":""}/></g>)}
    <Perso x={70} y={101} s={.34} peau={1} haut="#7C3AED" foulard="#F472B6" bras="leve" expr="content"/><Fl x1={74} y1={62} x2={64} y2={52}/><Coche x={78} y={22} /></>,
  // PV3 : regarder et chercher
  photo:()=><><Sol/><rect x={92} y={26} width={52} height={38} rx={2} fill="#fff" stroke={T} strokeWidth={1.4}/><path d="M96,58 Q110,44 118,52 T140,48 L140,60 L96,60 Z" fill="#60A5FA"/><circle cx={132} cy={36} r={4} fill="#FDE047"/>
    <Perso x={44} y={101} s={.4} peau={2} haut="#0891B2" foulard="#FDE047" bras="pointe" expr="content"/><Fl x1={58} y1={40} x2={88} y2={42} courbe={-.2}/></>,
  cles:()=><><Sol/><path d="M80,101 L92,72 L150,72 L138,101 Z" fill="#E2E8F0" stroke={T} strokeWidth={1}/><Perso x={50} y={101} s={.4} peau={0} haut="#475569" bras="tend" expr="inquiet"/>
    <Loupe x={120} y={58} s={1.4}/><g transform="translate(130 92)"><circle r={3} fill="none" stroke="#B45309" strokeWidth={1.6}/><path d="M3,0 L10,0 L10,3 M7,0 L7,2" stroke="#B45309" strokeWidth={1.6} fill="none"/></g><Txt x={112} y={30} t="?" s={16} c={O}/></>,
  soin:()=><><Sol/><Perso x={62} y={101} s={.42} peau={1} haut="#0891B2" foulard="#FDE047" bras="tend" expr="content"/><Perso x={98} y={101} s={.26} peau={1} haut="#FDE047" bras="leve" expr="content"/>
    <path d="M86,40 q-6,-8 0,-12 q6,-2 6,4 q0,-6 6,-4 q6,4 0,12 l-6,6 z" fill="#F43F5E"/>{[0,1,2].map(i=><rect key={i} x={118+i*10} y={92-i*0} width={9} height={9} fill={["#F97316","#22C55E","#3B82F6"][i]} stroke={T} strokeWidth={.6}/>)}</>,
  dico:()=><><Sol/><Table x={56} y={101} w={80}/><Laptop x={84} y={77}/><Perso x={44} y={101} s={.4} peau={3} haut="#64748B" bras="tend" expr="content"/>
    <rect x={92} y={60} width={14} height={5} rx={1} fill="#fff"/><Loupe x={120} y={36}/><Bulle x={96} y={14} t="word = mot"/></>,
  vacances:()=><><Sol/><rect x={98} y={22} width={50} height={48} rx={3} fill="#fff" stroke={T} strokeWidth={1.2}/><rect x={98} y={22} width={50} height={10} fill="#0891B2"/><Txt x={123} y={30} t="DECEMBER" s={5.4} c="#fff"/>
    {[...Array(12)].map((_,i)=><rect key={i} x={102+(i%4)*11} y={36+Math.floor(i/4)*10} width={8} height={7} fill={i===10?O:G}/>)}
    <Perso x={50} y={101} s={.4} peau={2} haut="#16A34A" foulard="#FDE047" bras="leve" expr="content"/><Fl x1={64} y1={50} x2={128} y2={62} courbe={-.25}/><Txt x={30} y={30} t="🌴" s={14}/></>,
  // PV4 : au bureau
  formulaire:()=><><Sol/><Table x={70} y={101} w={70}/><Papier x={104} y={58} l={4} coche={3} s={1.3} titre="FORM"/><Perso x={52} y={101} s={.4} peau={1} haut="#4F46E5" cravate="#FDE047" bras="tend" expr="neutre"/>
    <path d="M118,52 L130,40" stroke={T} strokeWidth={2.2} strokeLinecap="round"/><path d="M130,40 l2,-2" stroke={O} strokeWidth={2.2}/></>,
  remettre:()=><><Sol/><Perso x={44} y={101} s={.4} peau={2} haut="#7C3AED" foulard="#F472B6" bras="tend" expr="content"/><Perso x={120} y={101} s={.4} peau={0} haut="#1E3A8A" cravate="#FBBF24" lunettes bras="tend" expr="content" miroir/>
    <Papier x={82} y={48} l={3} titre="REPORT"/><Fl x1={62} y1={30} x2={100} y2={30} courbe={-.2}/></>,
  salle:()=><><Sol/><rect x={96} y={18} width={54} height={34} fill="#fff" stroke={T} strokeWidth={1.2}/><path d="M102,46 L112,36 L122,40 L134,26 L144,30" stroke={O} strokeWidth={1.6} fill="none"/><Table x={40} y={101} w={80}/>
    {[48,70,92].map(x=><g key={x}><rect x={x} y={84} width={10} height={3} fill={T}/><path d={`M${x+1},87 L${x+1},101 M${x+9},87 L${x+9},101`} stroke={T} strokeWidth={1.2}/></g>)}<Perso x={20} y={101} s={.38} peau={3} haut="#4F46E5" bras="leve" expr="content"/><Fl x1={28} y1={34} x2={92} y2={30} courbe={-.15}/></>,
  audit:()=><><Sol/>{[0,1,2].map(r=>[0,1].map(c=><rect key={`${r}${c}`} x={100+c*22} y={58+r*14} width={20} height={13} fill="#D6A35C" stroke={T} strokeWidth={.8}/>))}<Papier x={60} y={50} l={4} coche={4} s={1.2} titre="STOCK"/>
    <Perso x={30} y={101} s={.38} peau={0} haut="#334155" cravate="#16A34A" lunettes bras="pointe" expr="content"/><Coche x={148} y={50}/></>,
  sauvegarde:()=><><Sol/><Table x={30} y={101} w={60}/><Laptop x={46} y={77}/><path d="M108,46 q-2,-14 12,-14 q4,-10 16,-6 q12,0 10,12 q8,2 6,10 z" fill="#E0F2FE" stroke={T} strokeWidth={1.2}/>
    <Fl x1={78} y1={58} x2={112} y2={44} courbe={-.2}/><Coche x={128} y={40}/><Txt x={126} y={64} t="BACKUP 18:00" s={6}/></>,
  // PV5 : communiquer
  rappeler:()=><><Sol/><Perso x={44} y={101} s={.4} peau={2} haut="#16A34A" foulard="#FDE047" bras="porte" expr="content"/><Tel x={58} y={56} r={-15}/><Perso x={124} y={101} s={.4} peau={0} haut="#1E3A8A" bras="porte" expr="content" miroir/>
    <Tel x={110} y={56} r={15} ondes/><Fl x1={70} y1={36} x2={100} y2={36} courbe={-.3}/><Fl x1={100} y1={46} x2={70} y2={46} courbe={-.3}/><Txt x={84} y={20} t="10 min" s={6.5} c={O}/></>,
  raccrocher:()=><><Sol/><Table x={70} y={101} w={70}/><rect x={96} y={68} width={26} height={8} rx={2} fill={T}/><Tel x={108} y={50} r={90}/>
    <Perso x={52} y={101} s={.4} peau={1} haut="#DC2626" bras="tend" expr="severe"/><Fl x1={108} y1={34} x2={108} y2={62}/><Txt x={136} y={44} t="clic !" s={7} c={O}/></>,
  patienter:()=><><Sol/><Perso x={50} y={101} s={.4} peau={3} haut="#16A34A" bras="porte" expr="content"/><Tel x={64} y={56} r={-10}/><circle cx={118} cy={46} r={20} fill="#fff" stroke={T} strokeWidth={1.4}/>
    <path d="M118,46 L118,33 M118,46 L128,50" stroke={O} strokeWidth={2.2} strokeLinecap="round"/><Bulle x={74} y={10} t="Hold on…"/></>,
  signaler:()=><><Sol/><rect x={86} y={20} width={60} height={70} rx={2} fill="#fff" stroke={T} strokeWidth={1.2}/><Txt x={116} y={31} t="INVOICE" s={6}/>
    {[0,1,2,3].map(i=><g key={i}><path d={`M92,${42+i*10} L124,${42+i*10}`} stroke="#94A3B8" strokeWidth={1.2}/><Txt x={140} y={44+i*10} t={i===2?"1 200":"100"} s={5.6} a="end" c={i===2?"#DC2626":T}/></g>)}
    <circle cx={132} cy={62} r={9} fill="none" stroke="#DC2626" strokeWidth={1.6}/><Perso x={44} y={101} s={.4} peau={0} haut="#0F766E" lunettes cravate="#FDE047" bras="pointe" expr="severe"/><Fl x1={62} y1={50} x2={120} y2={62} courbe={-.15}/></>,
  revoir:()=><><Sol/><Table x={30} y={101} w={100}/>{[0,1,2].map(i=><Papier key={i} x={62+i*18} y={62} l={3} s={.8}/>)}<Loupe x={84} y={58} s={1.5}/>
    <Perso x={20} y={101} s={.38} peau={2} haut="#16A34A" foulard="#FDE047" bras="pointe" expr="content"/><Perso x={146} y={101} s={.38} peau={0} haut="#1E3A8A" bras="bas" expr="content" miroir/><Txt x={84} y={22} t="BUDGET" s={8}/></>,
  // PV6 : argent et affaires
  rembourser:()=><><Sol/><Perso x={40} y={101} s={.4} peau={3} haut="#B45309" bras="tend" expr="content"/><Perso x={122} y={101} s={.4} peau={0} haut="#1E3A8A" cravate="#FBBF24" bras="tend" expr="content" miroir/>
    <g transform="translate(82 56)"><Billets x={0} y={0}/></g><Fl x1={58} y1={34} x2={104} y2={34} courbe={-.25}/><Coche x={82} y={18}/></>,
  panne:()=><><Sol/><Taxi x={14} y={101}/><g transform="translate(108 70)"><rect x={-12} y={-12} width={24} height={30} rx={3} fill="#E5E7EB" stroke={T} strokeWidth={1.2}/><path d="M-8,-12 L-4,-18 L6,-18" stroke={T} strokeWidth={1.6} fill="none"/><Txt x={0} y={8} t="0 L" s={7} c="#DC2626"/></g>
    <Perso x={138} y={101} s={.36} peau={2} haut="#475569" bras="leve" expr="inquiet" miroir/><path d="M30,56 L44,48 L58,56" stroke="#DC2626" strokeWidth={2} fill="none"/><Txt x={44} y={44} t="!" s={10} c="#DC2626"/></>,
  reduire:()=><><Sol/><path d="M28,24 L28,92 L140,92" stroke={T} strokeWidth={1.4} fill="none"/>{[70,58,44,30].map((h,i)=><rect key={i} x={40+i*24} y={92-h} width={16} height={h} fill={i<2?"#94A3B8":O} stroke={T} strokeWidth={.8}/>)}
    <Fl x1={48} y1={14} x2={128} y2={52} courbe={.12}/><Txt x={110} y={18} t="TRAVEL COSTS" s={6}/></>,
  reprendre:()=><><Sol/><rect x={14} y={40} width={50} height={61} fill="#DBEAFE" stroke={T} strokeWidth={1.2}/><Txt x={39} y={36} t="BIG BANK" s={6.5}/><rect x={110} y={62} width={38} height={39} fill="#FEF3C7" stroke={T} strokeWidth={1.2}/>
    <rect x={106} y={52} width={46} height={10} rx={2} fill="#1D4ED8"/><Txt x={129} y={59.5} t="BIG BANK" s={5.6} c="#fff"/><Txt x={129} y={78} t="small bank" s={5.6} c="#94A3B8"/><path d="M112,76 L146,76" stroke="#DC2626" strokeWidth={1.4}/><Fl x1={66} y1={50} x2={108} y2={56} courbe={-.2}/></>,
  refuser:()=><><Sol/><Perso x={50} y={101} s={.42} peau={2} haut="#7C3AED" foulard="#F472B6" bras="tend" expr="severe"/><Papier x={108} y={56} l={3} s={1.3} titre="JOB OFFER"/><Croix x={124} y={40}/>
    <Fl x1={92} y1={86} x2={72} y2={86}/></>,
};

export function Dessin({scene,titre}){
  const D=DESSINS[scene];
  return <svg viewBox="0 0 160 110" role="img" aria-label={titre||scene} style={{display:"block",width:"100%",height:"auto"}}>{D?D():null}</svg>;
}
