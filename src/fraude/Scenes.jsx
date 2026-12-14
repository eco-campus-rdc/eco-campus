import React from"react";
import{Perso,PEAUX,ENCRE}from"../ethique/Perso";
import{Bulle,Bureau,Enveloppe,Billets}from"../ethique/Decor";

// ══════════════════ FRAUDE ET CORRUPTION : CARICATURES ══════════════════
// Dessins de presse originaux (SVG 320 × 200), affichés par le schéma « caricature » de l'Éthique
// (src/ethique/Caricature.jsx cherche d'abord dans ses scènes, puis ici). Personnages génériques :
// aucune personne ni administration réelle n'est visée. Couleurs fixes, lisibles en thème clair comme sombre.

const Fond=({ciel,sol,h=174})=><><rect width={320} height={200} fill={ciel}/><rect y={h} width={320} height={200-h} fill={sol}/></>;
const Panneau=({x,y,w,h=22,texte,fond="#fff",col=ENCRE,taille=9.5,r=0})=><g transform={`translate(${x} ${y}) rotate(${r})`}>
  <rect x={-w/2} y={-h/2} width={w} height={h} rx={3} fill={fond} stroke={ENCRE} strokeWidth={1.3}/>
  <text x={0} y={taille*.36} textAnchor="middle" fontSize={taille} fontWeight={900} fill={col}>{texte}</text></g>;
const Tampon=({x,y,r=0,s=1})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
  <rect x={-4} y={-22} width={8} height={14} rx={3} fill="#78350F"/><rect x={-10} y={-9} width={20} height={6} rx={2} fill="#B91C1C"/><rect x={-11} y={-3} width={22} height={4} rx={1} fill={ENCRE}/></g>;
const Main=({x,y,s=1,miroir})=><g transform={`translate(${x} ${y}) scale(${miroir?-s:s} ${s})`}>
  <path d="M-14,-4 L4,-4 Q14,-6 16,0 Q14,6 4,4 L-14,4 Z" fill={PEAUX[1]} stroke={ENCRE} strokeWidth={1}/>
  <path d="M4,-4 Q8,-10 12,-6" stroke={ENCRE} strokeWidth={1} fill={PEAUX[1]}/></g>;
const Papier=({x,y,w=28,h=34,r=0,titre,col="#fff",lignes=3})=><g transform={`translate(${x} ${y}) rotate(${r})`}>
  <rect x={-w/2} y={-h/2} width={w} height={h} rx={2} fill={col} stroke={ENCRE} strokeWidth={1.2}/>
  {titre&&<text x={0} y={-h/2+9} textAnchor="middle" fontSize={6} fontWeight={900} fill={ENCRE}>{titre}</text>}
  {Array.from({length:lignes},(_,i)=><rect key={i} x={-w/2+4} y={-h/2+14+i*5} width={w-8} height={2} rx={1} fill="#9CA3AF"/>)}</g>;

export const SCENES_FRAUDE={
  // FC1 : « Gratuit… en théorie » (le guichet où le tampon attend un billet)
  gratuit:()=><>
    <Fond ciel="#FEF3C7" sol="#FCD34D"/>
    <g><rect x={16} y={12} width={136} height={26} rx={3} fill="#fff" stroke={ENCRE} strokeWidth={1.4}/>
      <text x={84} y={29} textAnchor="middle" fontSize={11} fontWeight={900} fill="#15803D">SERVICE GRATUIT</text>
      <Panneau x={116} y={36} w={62} h={14} texte="+ motivation" fond="#FECACA" col="#B91C1C" taille={8} r={-10}/></g>
    <Perso x={108} y={176} peau={0} haut="#334155" expr="malin" bras="tend" cravate="#B91C1C"/>
    <rect x={8} y={118} width={140} height={58} fill="#92400E" stroke={ENCRE} strokeWidth={1.3}/><rect x={2} y={112} width={152} height={8} rx={2} fill="#B45309"/>
    <Tampon x={30} y={112}/>
    {[252,274,296].map((xx,i)=><Perso key={xx} x={xx} y={182} s={.58} peau={i+1} haut={["#7C3AED","#0891B2","#DB2777"][i]} expr="inquiet" foulard={i===2?"#F59E0B":undefined} miroir/>)}
    <Perso x={178} y={182} s={.82} peau={2} haut="#16A34A" expr="choque" foulard="#FDE047" miroir/>
    <Perso x={222} y={182} s={.78} peau={3} haut="#111827" expr="malin" bras="tend" cravate="#FBBF24" miroir/>
    <Enveloppe x={190} y={124} r={12}/>
    <Bulle x={166} y={8} w={148} lignes={["Le dossier est complet,","mais il faut motiver…"]} px={122} py={62} taille={10.5}/>
  </>,
  // FC2 : « Le Code dans le tiroir » (la loi enfermée, les enveloppes sur la table)
  tiroir:()=><>
    <Fond ciel="#E0E7FF" sol="#A5B4FC"/>
    <Bureau x={130} y={122} w={160}/>
    {[0,1,2,3].map(i=><Enveloppe key={i} x={252+(i%2)*4} y={114-i*9} r={i%2?6:-5}/>)}
    <g transform="translate(150 134)"><rect width={68} height={22} fill="#D97706" stroke={ENCRE} strokeWidth={1.3}/>
      <g transform="translate(10 -10) rotate(-6)"><rect width={46} height={18} rx={2} fill="#B91C1C" stroke={ENCRE} strokeWidth={1.2}/>
        <text x={23} y={12} textAnchor="middle" fontSize={7.5} fontWeight={900} fill="#fff">CODE PÉNAL</text></g></g>
    <g transform="translate(232 150)"><path d="M-6,-6 Q-6,-16 0,-16 Q6,-16 6,-10" stroke={ENCRE} strokeWidth={2} fill="none"/><rect x={-8} y={-6} width={16} height={12} rx={2} fill="#FBBF24" stroke={ENCRE} strokeWidth={1.2}/></g>
    <Perso x={76} y={180} peau={2} haut="#0E7490" expr="content" bras="tend" foulard="#F59E0B"/>
    <g><path d="M106,104 L148,136" stroke="#A16207" strokeWidth={4} strokeLinecap="round"/><circle cx={104} cy={102} r={7} fill="none" stroke="#A16207" strokeWidth={3.5}/>
      <path d="M142,132 l5,-5 M146,135 l5,-5" stroke="#A16207" strokeWidth={2.5}/></g>
    <Panneau x={176} y={100} w={110} h={16} texte="Je connais mes droits" fond="#DCFCE7" col="#166534" taille={8.5} r={-8}/>
    <Bulle x={8} y={8} w={154} lignes={["Article 147 bis :","c'est écrit, c'est puni !"]} px={80} py={58} taille={10.5}/>
  </>,
  // FC3 : « Merci de votre visite » (le gardien du supermarché, et la même main au guichet)
  portique:()=><>
    <Fond ciel="#DCFCE7" sol="#86EFAC"/>
    <g><rect x={254} y={56} width={58} height={62} rx={3} fill="#fff" stroke={ENCRE} strokeWidth={1.3}/><rect x={260} y={70} width={46} height={28} fill="#BFDBFE" stroke={ENCRE} strokeWidth={1}/>
      <text x={283} y={66} textAnchor="middle" fontSize={7} fontWeight={900} fill={ENCRE}>GUICHET</text>
      <Main x={268} y={104} s={.8} miroir/><Tampon x={296} y={116} s={.7}/></g>
    <rect x={92} y={40} width={8} height={136} fill="#64748B"/><rect x={226} y={40} width={8} height={136} fill="#64748B"/>
    <rect x={84} y={26} width={158} height={20} rx={3} fill="#DC2626" stroke={ENCRE} strokeWidth={1.3}/>
    <text x={163} y={40} textAnchor="middle" fontSize={9.5} fontWeight={900} fill="#fff">MERCI DE VOTRE VISITE</text>
    <Perso x={130} y={180} peau={1} haut="#BE185D" expr="choque" bras="porte" foulard="#FDE68A"/>
    <g transform="translate(150 112)"><rect x={-11} y={-10} width={22} height={22} rx={3} fill="#F59E0B" stroke={ENCRE} strokeWidth={1.2}/><path d="M-6,-10 Q0,-20 6,-10" stroke={ENCRE} strokeWidth={1.4} fill="none"/></g>
    <Papier x={176} y={110} w={16} h={22} r={8} titre="TICKET" lignes={2}/>
    <Perso x={204} y={180} peau={0} haut="#1E3A8A" expr="malin" bras="tend" miroir/>
    <Bulle x={244} y={2} w={74} lignes={["Et pour le","gardien ?"]} px={206} py={68} taille={9.5}/>
  </>,
  // FC4 : « L'aimant » (les enveloppes vont où se décident l'argent et les autorisations)
  aimant:()=><>
    <Fond ciel="#FFEDD5" sol="#FDBA74"/>
    <rect x={8} y={30} width={60} height={146} fill="#B45309" stroke={ENCRE} strokeWidth={1.3}/><circle cx={58} cy={110} r={3} fill="#FDE68A"/>
    <Panneau x={38} y={22} w={66} h={26} texte="" fond="#fff"/>
    <text x={38} y={19} textAnchor="middle" fontSize={6.5} fontWeight={900} fill={ENCRE}>PASSATION</text><text x={38} y={28} textAnchor="middle" fontSize={6.5} fontWeight={900} fill={ENCRE}>DES MARCHÉS</text>
    <Perso x={94} y={180} peau={3} haut="#111827" expr="malin" bras="dos" cravate="#DC2626"/>
    <Bureau x={110} y={132} w={100}/>
    <g transform="translate(160 112)"><path d="M-18,18 L-18,-2 A18,18 0 0,1 18,-2 L18,18 L8,18 L8,-2 A8,8 0 0,0 -8,-2 L-8,18 Z" fill="#DC2626" stroke={ENCRE} strokeWidth={1.3}/>
      <rect x={-18} y={12} width={10} height={6} fill="#E5E7EB"/><rect x={8} y={12} width={10} height={6} fill="#E5E7EB"/></g>
    {[[200,96,-14],[226,72,8],[250,104,-6],[214,48,12],[244,30,-10]].map(([x,y,r],i)=><g key={i}>
      <path d={`M${x+14},${y} l14,${i%2?-3:3} M${x+16},${y+5} l12,${i%2?-2:2}`} stroke="#9A3412" strokeWidth={1.3}/><Enveloppe x={x} y={y} r={r}/></g>)}
    <rect x={262} y={70} width={52} height={106} fill="#D6D3D1" stroke={ENCRE} strokeWidth={1.3}/>
    <Panneau x={288} y={82} w={44} h={14} texte="ARCHIVES" taille={7.5}/>
    <g stroke="#6B7280" strokeWidth={.8} fill="none"><path d="M262,92 L282,112 M262,100 Q270,100 272,92 M262,108 Q276,108 278,96 M262,92 L262,118"/><path d="M314,140 L294,160 M314,148 Q306,148 304,140 M314,156 Q300,156 298,144"/></g>
    <Bulle x={92} y={6} w={112} lignes={["Ici, tout arrive","tout seul…"]} px={100} py={60} taille={10.5}/>
  </>,
  // FC5 : « Le fournisseur fantôme » (une seule personne crée, valide et paie)
  fantome:()=><>
    <Fond ciel="#F1F5F9" sol="#CBD5E1"/>
    <g transform="translate(8 8)">{[["Achats",0,"#fff"],["Compta",44,"#fff"],["Trésorerie",88,"#fff"]].map(([t,dx,f])=><g key={t}><rect x={dx} y={24} width={40} height={14} rx={2} fill={f} stroke="#94A3B8" strokeWidth={1}/><text x={dx+20} y={33.5} textAnchor="middle" fontSize={6} fontWeight={700} fill="#94A3B8">{t}</text></g>)}
      <path d="M64,14 L64,20 M20,20 L108,20 M20,20 L20,24 M64,20 L64,24 M108,20 L108,24" stroke="#94A3B8" strokeWidth={1}/>
      <rect x={30} y={0} width={68} height={14} rx={2} fill="#FECACA" stroke="#B91C1C" strokeWidth={1.3}/><text x={64} y={9.5} textAnchor="middle" fontSize={6} fontWeight={900} fill="#B91C1C">Crée, valide et paie</text></g>
    <Perso x={58} y={180} peau={0} haut="#0D9488" expr="content" bras="tend" lunettes miroir/>
    <Panneau x={22} y={96} w={46} h={14} texte="BON À PAYER" fond="#FEF3C7" col="#B91C1C" taille={6.5} r={-6}/>
    <Bureau x={96} y={132} w={120}/>
    <g transform="translate(116 74)"><rect width={76} height={54} rx={4} fill="#0F172A"/><rect x={4} y={4} width={68} height={42} rx={2} fill="#E0F2FE"/>
      <text x={38} y={16} textAnchor="middle" fontSize={6} fontWeight={700} fill="#334155">Fournisseur :</text>
      <text x={38} y={26} textAnchor="middle" fontSize={7} fontWeight={900} fill="#0F172A">Ets Fantôme SARL</text>
      <rect x={32} y={54} width={12} height={4} fill="#334155"/></g>
    <g transform="translate(212 104)"><path d="M-16,22 L-16,-6 A16,16 0 0,1 16,-6 L16,22 L10,16 L4,22 L-2,16 L-8,22 L-12,16 Z" fill="#fff" stroke={ENCRE} strokeWidth={1.3}/>
      <circle cx={-5} cy={-4} r={2.2} fill={ENCRE}/><circle cx={5} cy={-4} r={2.2} fill={ENCRE}/><path d="M-5,4 Q0,9 5,4" stroke={ENCRE} strokeWidth={1.3} fill="none"/>
      <path d="M14,4 L30,0" stroke={ENCRE} strokeWidth={1.3}/></g>
    <Papier x={188} y={128} w={20} h={26} r={-10} titre="FACTURE" lignes={2}/>
    <g transform="translate(272 128)"><rect x={-30} y={-26} width={60} height={74} rx={4} fill="#6B7280" stroke={ENCRE} strokeWidth={1.4}/><circle cx={0} cy={6} r={12} fill="#9CA3AF" stroke={ENCRE} strokeWidth={1.2}/><path d="M0,-6 L0,18 M-12,6 L12,6" stroke={ENCRE} strokeWidth={1.2}/><text x={0} y={-14} textAnchor="middle" fontSize={7} fontWeight={900} fill="#fff">COFFRE</text></g>
    <Bulle x={178} y={6} w={136} lignes={["Bonjour, je viens","pour mon paiement !"]} px={212} py={84} taille={10}/>
  </>,
  // FC6 : « La machine à laver » (l'argent sale ressort en villa, en voiture et en actions)
  laverie:()=><>
    <Fond ciel="#E0F2FE" sol="#A8A29E"/>
    <rect x={0} y={170} width={320} height={4} fill="#78716C"/>
    <Perso x={56} y={182} peau={1} haut="#4B5563" expr="malin" bras="leve" cravate="#7F1D1D"/>
    <Billets x={92} y={44}/><Panneau x={70} y={20} w={56} h={14} texte="pot-de-vin" fond="#FECACA" col="#B91C1C" taille={7.5} r={-8}/>
    <g transform="translate(108 58)"><rect width={92} height={116} rx={8} fill="#F8FAFC" stroke={ENCRE} strokeWidth={1.6}/><rect x={4} y={4} width={84} height={18} rx={3} fill="#CBD5E1"/>
      {[16,30].map(xx=><circle key={xx} cx={xx} cy={13} r={4} fill="#64748B"/>)}<rect x={50} y={9} width={30} height={8} rx={2} fill="#0F172A"/>
      <circle cx={46} cy={68} r={30} fill="#BFDBFE" stroke={ENCRE} strokeWidth={2}/><path d="M24,74 Q36,62 46,74 Q56,86 68,72" stroke="#3B82F6" strokeWidth={2} fill="none"/>
      <rect x={-2} y={-4} width={22} height={6} rx={2} fill="#94A3B8"/></g>
    <g transform="translate(214 150)"><rect x={0} y={-6} width={40} height={12} rx={4} fill="#DC2626" stroke={ENCRE} strokeWidth={1}/><rect x={8} y={-14} width={22} height={9} rx={3} fill="#FCA5A5" stroke={ENCRE} strokeWidth={1}/><circle cx={9} cy={7} r={4} fill={ENCRE}/><circle cx={31} cy={7} r={4} fill={ENCRE}/></g>
    <g transform="translate(222 112) rotate(-20)"><circle r={6} fill="none" stroke="#CA8A04" strokeWidth={3}/><path d="M6,0 L20,0 M15,0 L15,5 M19,0 L19,4" stroke="#CA8A04" strokeWidth={3}/></g>
    <Papier x={240} y={84} w={26} h={22} r={10} titre="ACTIONS" col="#FEF9C3" lignes={2}/>
    <Perso x={290} y={182} s={.8} peau={2} haut="#1D4ED8" expr="severe" bras="tend" foulard="#FFFFFF" lunettes miroir/>
    <Papier x={292} y={44} w={46} h={40} titre="SOUPÇON" col="#fff" lignes={4}/>
    <g transform="translate(262 92)"><circle r={7} fill="#E0F2FE" stroke={ENCRE} strokeWidth={1.8}/><path d="M5,5 L11,11" stroke={ENCRE} strokeWidth={2.5}/></g>
    <Bulle x={116} y={6} w={128} lignes={["Ça rentre sale,","ça ressort propre !"]} px={70} py={56} taille={10}/>
  </>,
  // FC7 : « Le parapluie troué » (signaler avec des faits ; la protection reste à compléter)
  parapluie:()=><>
    <Fond ciel="#E2E8F0" sol="#94A3B8"/>
    {[[40,20],[150,14],[96,34],[200,30]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}><ellipse rx={7} ry={4} fill="#1F2937"/><path d="M-7,-4 L-2,-2 M7,-4 L2,-2" stroke="#1F2937" strokeWidth={1.6}/><circle cx={-2.5} cy={0} r={1.2} fill="#fff"/><circle cx={2.5} cy={0} r={1.2} fill="#fff"/></g>)}
    {[[70,46,-10],[176,52,14]].map(([x,y,r],i)=><Papier key={i} x={x} y={y} w={30} h={18} r={r} titre="MUTATION" col="#FEE2E2" lignes={1}/>)}
    <g transform="translate(132 92)"><path d="M-74,0 A74,40 0 0,1 74,0 Q55,-8 37,0 Q18,-8 0,0 Q-18,-8 -37,0 Q-55,-8 -74,0 Z" fill="#7C3AED" stroke={ENCRE} strokeWidth={1.4}/>
      {[[-58,-10,8],[52,-14,7],[-24,-30,6]].map(([x,y,r],i)=><ellipse key={i} cx={x} cy={y} rx={r} ry={r*.7} fill="#E2E8F0" stroke={ENCRE} strokeWidth={1}/>)}
      <text x={0} y={-18} textAnchor="middle" fontSize={6.5} fontWeight={900} fill="#fff">PROTECTION DES</text>
      <text x={0} y={-9} textAnchor="middle" fontSize={6.5} fontWeight={900} fill="#fff">LANCEURS D'ALERTE</text>
      <path d="M0,-40 L0,-46" stroke={ENCRE} strokeWidth={2}/><path d="M0,0 L0,74 Q0,82 -6,80" stroke={ENCRE} strokeWidth={2.2} fill="none"/></g>
    <Perso x={98} y={182} peau={2} haut="#0369A1" expr="inquiet" bras="tend" foulard="#FDE047"/>
    <Papier x={64} y={138} w={30} h={34} r={-6} titre="FAITS" col="#FEF3C7" lignes={3}/>
    <Perso x={252} y={182} peau={0} haut="#15803D" expr="content" bras="tend" miroir/>
    <g><rect x={196} y={102} width={46} height={22} rx={2} fill="#FDE68A" stroke={ENCRE} strokeWidth={1.2} strokeDasharray="3 2"/><text x={219} y={111} textAnchor="middle" fontSize={6} fontWeight={900} fill={ENCRE}>Art. 149</text><text x={219} y={119} textAnchor="middle" fontSize={6} fontWeight={900} fill={ENCRE}>quinquies</text></g>
    <g><rect x={264} y={30} width={50} height={22} rx={2} fill="#fff" stroke={ENCRE} strokeWidth={1.2} strokeDasharray="3 2"/><text x={289} y={44} textAnchor="middle" fontSize={7} fontWeight={900} fill="#6B7280">Loi à venir</text></g>
    <path d="M228,112 Q232,96 242,100" stroke={ENCRE} strokeWidth={1} fill="none"/>
  </>,
};
export const SCENES_FC=Object.keys(SCENES_FRAUDE);
