import React from"react";
import{Perso,ENCRE}from"../ethique/Perso";
import{Bulle,Bureau,Enveloppe,Billets}from"../ethique/Decor";

// ══════════════════ LA PAIE EN RDC : CARICATURES ══════════════════
// Dessins de presse originaux (SVG 320 × 200), affichés par le schéma « caricature » de l'Éthique
// (src/ethique/Caricature.jsx cherche dans ses scènes, puis dans celles de la Fraude, du Recouvrement, puis ici).
// Personnages génériques : aucune personne ni entreprise réelle n'est visée. Couleurs fixes, lisibles en thème clair comme sombre.

const Fond=({ciel,sol,h=174})=><><rect width={320} height={200} fill={ciel}/><rect y={h} width={320} height={200-h} fill={sol}/></>;
const Panneau=({x,y,w,h=22,texte,fond="#fff",col=ENCRE,taille=9.5,r=0})=><g transform={`translate(${x} ${y}) rotate(${r})`}>
  <rect x={-w/2} y={-h/2} width={w} height={h} rx={3} fill={fond} stroke={ENCRE} strokeWidth={1.3}/>
  <text x={0} y={taille*.36} textAnchor="middle" fontSize={taille} fontWeight={900} fill={col}>{texte}</text></g>;
const Papier=({x,y,w=28,h=34,r=0,titre,col="#fff",lignes=3})=><g transform={`translate(${x} ${y}) rotate(${r})`}>
  <rect x={-w/2} y={-h/2} width={w} height={h} rx={2} fill={col} stroke={ENCRE} strokeWidth={1.2}/>
  {titre&&<text x={0} y={-h/2+9} textAnchor="middle" fontSize={6} fontWeight={900} fill={ENCRE}>{titre}</text>}
  {Array.from({length:lignes},(_,i)=><rect key={i} x={-w/2+4} y={-h/2+14+i*5} width={w-8} height={2} rx={1} fill="#9CA3AF"/>)}</g>;
// Feuille de calendrier (jour en gros)
const Calendrier=({x,y,jour,col="#DC2626",barre})=><g transform={`translate(${x} ${y})`}>
  <rect width={48} height={52} rx={2} fill="#fff" stroke={ENCRE} strokeWidth={1.3}/><rect width={48} height={13} fill={col}/>
  <text x={24} y={9.5} textAnchor="middle" fontSize={7} fontWeight={900} fill="#fff">DÉCEMBRE</text>
  <text x={24} y={42} textAnchor="middle" fontSize={22} fontWeight={900} fill={ENCRE}>{jour}</text>
  {barre&&<path d="M6,20 L42,48 M42,20 L6,48" stroke="#DC2626" strokeWidth={2.4} strokeLinecap="round"/>}</g>;

export const SCENES_PAIE={
  // PA1 : « L'enveloppe sans bulletin » (le salarié reçoit une enveloppe et ne sait pas ce qu'on lui a retenu)
  sansbulletin:()=><>
    <Fond ciel="#ECFCCB" sol="#BEF264"/>
    <Panneau x={160} y={16} w={176} h={18} texte="JOUR DE PAIE" fond="#166534" col="#fff" taille={9}/>
    <Bureau x={150} y={132} w={150}/>
    <Perso x={250} y={180} peau={2} haut="#1E3A8A" expr="malin" bras="tend" cravate="#FBBF24" miroir/>
    <Enveloppe x={186} y={120} r={-8}/>
    <Perso x={76} y={182} peau={0} haut="#EA580C" expr="inquiet" bras="tend"/>
    <g transform="translate(118 96)"><rect x={-16} y={-12} width={32} height={24} rx={3} fill="#FDE68A" stroke={ENCRE} strokeWidth={1.3}/>
      <text x={0} y={5} textAnchor="middle" fontSize={13} fontWeight={900} fill="#B91C1C">?</text></g>
    <g transform="translate(290 70) rotate(10)"><rect x={-18} y={-22} width={36} height={44} rx={2} fill="#fff" stroke="#9CA3AF" strokeWidth={1} strokeDasharray="3 2"/>
      <text x={0} y={-12} textAnchor="middle" fontSize={5.5} fontWeight={900} fill="#9CA3AF">BULLETIN</text>
      <path d="M-12,-4 L12,16 M12,-4 L-12,16" stroke="#DC2626" strokeWidth={1.8}/></g>
    <Bulle x={6} y={30} w={112} lignes={["Combien de CNSS ?","Combien d'impôt ?"]} px={70} py={82} taille={9.5} pense/>
    <Bulle x={168} y={36} w={100} lignes={["Ne pose pas","de questions !"]} px={236} py={90} taille={9.5}/>
  </>,
  // PA2 : « Le logement qui déborde » (au-delà de 30 % du salaire de base, l'excédent entre dans l'assiette)
  logement:()=><>
    <Fond ciel="#E0F2FE" sol="#93C5FD"/>
    <Panneau x={92} y={18} w={150} h={18} texte="SALAIRE DE BASE 100" taille={8.5}/>
    <g transform="translate(40 60)"><rect width={104} height={114} fill="#fff" stroke={ENCRE} strokeWidth={1.5}/>
      <rect y={80} width={104} height={34} fill="#60A5FA"/><path d="M0,80 L104,80" stroke="#1D4ED8" strokeWidth={2} strokeDasharray="5 3"/>
      <text x={52} y={101} textAnchor="middle" fontSize={9} fontWeight={900} fill="#fff">30 % : immunisé</text></g>
    <g transform="translate(92 62)"><path d="M-30,18 L0,-6 L30,18 Z" fill="#B91C1C" stroke={ENCRE} strokeWidth={1.4}/>
      <rect x={-24} y={18} width={48} height={60} fill="#FDE68A" stroke={ENCRE} strokeWidth={1.4}/><rect x={-7} y={52} width={14} height={26} fill="#92400E"/>
      <rect x={-18} y={28} width={12} height={10} fill="#BFDBFE" stroke={ENCRE} strokeWidth={.8}/><rect x={6} y={28} width={12} height={10} fill="#BFDBFE" stroke={ENCRE} strokeWidth={.8}/></g>
    <g transform="translate(92 20)"><rect x={-20} y={14} width={40} height={20} fill="#FCA5A5" stroke={ENCRE} strokeWidth={1.2}/>
      <text x={0} y={27} textAnchor="middle" fontSize={7} fontWeight={900} fill="#7F1D1D">+ 10 %</text></g>
    <Perso x={214} y={182} peau={1} haut="#7C3AED" expr="content" bras="pointe" foulard="#F472B6" miroir/>
    <Perso x={282} y={182} s={.9} peau={3} haut="#0F766E" expr="severe" bras="pointe" lunettes miroir/>
    <Papier x={266} y={98} w={30} h={30} r={6} titre="ASSIETTE" lignes={3}/>
    <Bulle x={136} y={44} w={92} lignes={["Logement :","40 % du salaire !"]} px={196} py={86} taille={8.5}/>
    <Bulle x={234} y={6} w={82} lignes={["L'excédent :","dans l'assiette !"]} px={278} py={84} taille={8}/>
  </>,
  // PA3 : « Le taux unique » (appliquer 40 % à tout le salaire au lieu de raisonner tranche par tranche)
  tauxunique:()=><>
    <Fond ciel="#F5F3FF" sol="#C4B5FD"/>
    {[["3 %",156,26,"#DCFCE7"],["15 %",186,44,"#DBEAFE"],["30 %",216,64,"#FEF3C7"],["40 %",246,86,"#FEE2E2"]].map(([t,x,h,f])=><g key={t}>
      <rect x={x} y={170-h} width={26} height={h} fill={f} stroke={ENCRE} strokeWidth={1.3}/>
      <text x={x+13} y={166-h} textAnchor="middle" fontSize={8} fontWeight={900} fill={ENCRE}>{t}</text></g>)}
    <path d="M150,172 L282,172" stroke={ENCRE} strokeWidth={1.4}/>
    <Perso x={300} y={182} s={.72} peau={0} haut="#4C1D95" expr="content" bras="pointe" lunettes miroir/>
    <Bureau x={10} y={132} w={124}/>
    <g transform="translate(50 108)"><rect x={-22} y={-26} width={44} height={50} rx={4} fill="#374151" stroke={ENCRE} strokeWidth={1.3}/>
      <rect x={-17} y={-21} width={34} height={12} rx={2} fill="#A7F3D0"/><text x={15} y={-11.5} textAnchor="end" fontSize={8} fontWeight={900} fill="#065F46">× 40 %</text>
      {[0,1,2].map(r=>[0,1,2].map(c=><rect key={`${r}${c}`} x={-17+c*12} y={-4+r*9} width={9} height={6} rx={1} fill="#9CA3AF"/>))}</g>
    <Perso x={104} y={182} peau={2} haut="#B91C1C" expr="malin" bras="tend"/>
    <Perso x={20} y={182} s={.62} peau={3} haut="#0369A1" expr="choque" bras="leve"/>
    <Bulle x={60} y={12} w={120} lignes={["Facile : 40 %","sur tout le salaire !"]} px={104} py={70} taille={9.5}/>
    <Bulle x={196} y={10} w={118} lignes={["Chaque taux,","sa tranche !"]} px={286} py={92} taille={9.5}/>
  </>,
  // PA4 : « Le 16 du mois » (le 15 est la dernière date ; le 16, les majorations attendent)
  seize:()=><>
    <Fond ciel="#FFF7ED" sol="#FDBA74"/>
    <rect x={176} y={26} width={136} height={148} fill="#E5E7EB" stroke={ENCRE} strokeWidth={1.4}/>
    <Panneau x={244} y={38} w={110} h={16} texte="CNSS · DGI · INPP · ONEM" taille={7}/>
    <rect x={222} y={86} width={46} height={88} fill="#6B7280" stroke={ENCRE} strokeWidth={1.4}/>
    <Panneau x={245} y={110} w={42} h={14} texte="FERMÉ" fond="#FEE2E2" col="#B91C1C" taille={7.5}/>
    <Calendrier x={14} y={16} jour="16"/>
    <g transform="translate(78 24) rotate(-8)"><rect width={44} height={46} rx={2} fill="#fff" stroke={ENCRE} strokeWidth={1}/><rect width={44} height={11} fill="#9CA3AF"/>
      <text x={22} y={36} textAnchor="middle" fontSize={18} fontWeight={900} fill="#9CA3AF">15</text><path d="M4,16 L40,44 M40,16 L4,44" stroke="#DC2626" strokeWidth={2}/></g>
    <Perso x={140} y={182} peau={1} haut="#0F766E" expr="choque" bras="tend" marche={1.4}/>
    <Papier x={170} y={120} w={26} h={30} r={-10} titre="DÉCLAR." lignes={3}/>
    <path d="M92,150 l-14,0 M96,160 l-16,0 M92,170 l-12,0" stroke="#9A3412" strokeWidth={1.6}/>
    <g transform="translate(296 150)"><Perso x={0} y={32} s={.5} peau={3} haut="#B91C1C" expr="malin" bras="porte" miroir/></g>
    <Panneau x={292} y={84} w={50} h={14} texte="+ majorations" fond="#FEF3C7" col="#B45309" taille={6.5} r={4}/>
    <Bulle x={22} y={78} w={92} lignes={["J'ai encore","toute la journée ?"]} px={124} py={96} taille={8.5}/>
  </>,
  // PA5 : « Le mauvais tiroir » (l'impôt retenu rangé dans les charges au lieu des dettes envers l'État)
  mauvaistiroir:()=><>
    <Fond ciel="#F0FDFA" sol="#99F6E4"/>
    <g transform="translate(120 40)"><rect width={120} height={134} fill="#B45309" stroke={ENCRE} strokeWidth={1.5}/>
      {[["CHARGES · 64",6],["DETTES · 4472",50],["CHARGES · 66",94]].map(([t,y])=><g key={t}>
        <rect x={8} y={y} width={104} height={36} fill="#D97706" stroke={ENCRE} strokeWidth={1.2}/>
        <rect x={34} y={y+12} width={52} height={12} rx={2} fill="#FEF3C7" stroke={ENCRE} strokeWidth={.8}/>
        <text x={60} y={y+20.5} textAnchor="middle" fontSize={6.5} fontWeight={900} fill={ENCRE}>{t}</text></g>)}</g>
    <Papier x={150} y={22} w={30} h={22} r={-14} titre="IMPÔT" col="#FECACA" lignes={1}/>
    <Perso x={70} y={182} peau={0} haut="#2563EB" expr="content" bras="tend" lunettes/>
    <Perso x={286} y={182} s={.9} peau={2} haut="#15803D" expr="severe" bras="pointe" foulard="#FDE047" miroir/>
    <path d="M262,88 C246,88 246,108 236,108" stroke="#15803D" strokeWidth={2} fill="none"/><path d="M236,108 l6,-5 M236,108 l7,3" stroke="#15803D" strokeWidth={2}/>
    <Bulle x={6} y={34} w={96} lignes={["Encore une","charge de plus…"]} px={66} py={86} taille={9}/>
    <Bulle x={238} y={30} w={78} lignes={["Pas là :","c'est une","dette !"]} px={282} py={80} taille={9}/>
  </>,
  // PA6 : « Le 43e salarié » (un travailleur fictif qui ne vient jamais au travail mais ne rate jamais la paie)
  salariefantome:()=><>
    <Fond ciel="#1E293B" sol="#334155"/>
    <rect x={10} y={10} width={150} height={20} rx={3} fill="#0F172A" stroke="#64748B"/><text x={85} y={24} textAnchor="middle" fontSize={9} fontWeight={900} fill="#E2E8F0">CAISSE · PAIE DE DÉCEMBRE</text>
    <Bureau x={10} y={132} w={130}/>
    <Billets x={70} y={124}/>
    {[180,222,264].map((x,i)=><Perso key={x} x={x} y={182} s={.72} peau={i} haut={["#2563EB","#16A34A","#EA580C"][i]} expr="neutre" bras="bas" miroir/>)}
    <g transform="translate(130 108)" opacity={.82}>
      <path d="M-18,30 Q-22,-16 0,-24 Q22,-16 18,30 L12,24 L6,30 L0,24 L-6,30 L-12,24 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={1.2}/>
      <circle cx={-6} cy={-8} r={3} fill={ENCRE}/><circle cx={6} cy={-8} r={3} fill={ENCRE}/><ellipse cx={0} cy={3} rx={4} ry={3} fill={ENCRE}/>
      <path d="M18,0 Q30,2 32,14" stroke="#CBD5E1" strokeWidth={4} strokeLinecap="round" fill="none"/></g>
    <Panneau x={130} y={64} w={56} h={14} texte="N° 43" fond="#FEF3C7" col="#B45309" taille={8}/>
    <Perso x={300} y={182} s={.6} peau={3} haut="#7C3AED" expr="choque" bras="pointe" lunettes miroir/>
    <Papier x={292} y={104} w={30} h={34} r={8} titre="FICHIER" lignes={4}/>
    <text x={292} y={132} textAnchor="middle" fontSize={7} fontWeight={900} fill="#DC2626">42</text>
    <Bulle x={168} y={38} w={98} lignes={["Présent pour","la paie !"]} px={146} py={86} taille={9.5}/>
  </>,
};
export const SCENES_PA=Object.keys(SCENES_PAIE);
