import React from"react";
import{Perso,ENCRE}from"../ethique/Perso";
import{Bulle,Bureau,Billets}from"../ethique/Decor";

// ══════════════════ RECOUVREMENT DES CRÉANCES : CARICATURES ══════════════════
// Dessins de presse originaux (SVG 320 × 200), affichés par le schéma « caricature » de l'Éthique
// (src/ethique/Caricature.jsx cherche dans ses scènes, puis dans celles de la Fraude, puis ici). Personnages génériques :
// aucune personne ni entreprise réelle n'est visée. Couleurs fixes, lisibles en thème clair comme sombre.

const Fond=({ciel,sol,h=174})=><><rect width={320} height={200} fill={ciel}/><rect y={h} width={320} height={200-h} fill={sol}/></>;
const Panneau=({x,y,w,h=22,texte,fond="#fff",col=ENCRE,taille=9.5,r=0})=><g transform={`translate(${x} ${y}) rotate(${r})`}>
  <rect x={-w/2} y={-h/2} width={w} height={h} rx={3} fill={fond} stroke={ENCRE} strokeWidth={1.3}/>
  <text x={0} y={taille*.36} textAnchor="middle" fontSize={taille} fontWeight={900} fill={col}>{texte}</text></g>;
const Papier=({x,y,w=28,h=34,r=0,titre,col="#fff",lignes=3})=><g transform={`translate(${x} ${y}) rotate(${r})`}>
  <rect x={-w/2} y={-h/2} width={w} height={h} rx={2} fill={col} stroke={ENCRE} strokeWidth={1.2}/>
  {titre&&<text x={0} y={-h/2+9} textAnchor="middle" fontSize={6} fontWeight={900} fill={ENCRE}>{titre}</text>}
  {Array.from({length:lignes},(_,i)=><rect key={i} x={-w/2+4} y={-h/2+14+i*5} width={w-8} height={2} rx={1} fill="#9CA3AF"/>)}</g>;
const Horloge=({x,y,r=18,h=0,m=0,fond="#fff"})=>{const a=d=>(d-90)*Math.PI/180;
  return <g transform={`translate(${x} ${y})`}><circle r={r} fill={fond} stroke={ENCRE} strokeWidth={1.8}/>
    {[0,90,180,270].map(d=><path key={d} d={`M${Math.cos(a(d))*(r-3)},${Math.sin(a(d))*(r-3)} L${Math.cos(a(d))*(r-6)},${Math.sin(a(d))*(r-6)}`} stroke={ENCRE} strokeWidth={1.4}/>)}
    <path d={`M0,0 L${Math.cos(a(h*30+m/2))*r*.5},${Math.sin(a(h*30+m/2))*r*.5}`} stroke={ENCRE} strokeWidth={2.4} strokeLinecap="round"/>
    <path d={`M0,0 L${Math.cos(a(m*6))*r*.78},${Math.sin(a(m*6))*r*.78}`} stroke={ENCRE} strokeWidth={1.5} strokeLinecap="round"/>
    <circle r={1.8} fill={ENCRE}/></g>;};

export const SCENES_RECOUVREMENT={
  // RC1 : « Le tiroir « On verra » » (les factures non relancées vieillissent, puis se prescrivent)
  onverra:()=><>
    <Fond ciel="#FEF9C3" sol="#FDE68A"/>
    <g transform="translate(28 18)"><rect width={46} height={50} rx={2} fill="#fff" stroke={ENCRE} strokeWidth={1.3}/><rect width={46} height={12} fill="#DC2626"/>
      <text x={23} y={9} textAnchor="middle" fontSize={7} fontWeight={900} fill="#fff">CALENDRIER</text>
      <text x={23} y={38} textAnchor="middle" fontSize={15} fontWeight={900} fill={ENCRE}>5 ans</text></g>
    {[[86,22,18],[104,40,-12],[96,62,24]].map(([x,y,r],i)=><Papier key={i} x={x} y={y} w={14} h={12} r={r} lignes={1}/>)}
    <Perso x={70} y={180} peau={2} haut="#0F766E" expr="content" bras="tend" lunettes/>
    <g transform="translate(104 110)"><rect width={96} height={66} fill="#92400E" stroke={ENCRE} strokeWidth={1.4}/>
      <rect x={6} y={-12} width={84} height={20} fill="#B45309" stroke={ENCRE} strokeWidth={1.3}/>
      <rect x={34} y={-6} width={28} height={8} rx={2} fill="#FEF3C7" stroke={ENCRE} strokeWidth={.8}/><text x={48} y={0.5} textAnchor="middle" fontSize={5.5} fontWeight={900} fill={ENCRE}>ON VERRA</text>
      <rect x={6} y={16} width={84} height={20} fill="#B45309" stroke={ENCRE} strokeWidth={1.3}/><rect x={6} y={40} width={84} height={20} fill="#B45309" stroke={ENCRE} strokeWidth={1.3}/></g>
    {[[118,94,-20],[132,88,8],[150,92,-6],[168,86,14],[184,96,-14]].map(([x,y,r],i)=><Papier key={i} x={x} y={y} w={22} h={18} r={r} titre="FACTURE" lignes={1}/>)}
    {[[214,166,-30],[236,170,20],[196,172,8]].map(([x,y,r],i)=><Papier key={i} x={x} y={y} w={22} h={16} r={r} titre="FACTURE" lignes={1}/>)}
    <rect x={252} y={40} width={62} height={134} fill="#E0F2FE" stroke={ENCRE} strokeWidth={1.4}/>
    <Perso x={286} y={176} s={.7} peau={0} haut="#7C3AED" expr="malin" bras="porte" miroir/>
    <g transform="translate(300 96)"><rect x={-10} y={-10} width={22} height={20} rx={4} fill="#A16207" stroke={ENCRE} strokeWidth={1.2}/><path d="M-4,-10 Q1,-17 6,-10" stroke={ENCRE} strokeWidth={1.3} fill="none"/></g>
    <text x={268} y={70} fontSize={11} fill={ENCRE}>♪</text>
    <Bulle x={100} y={6} w={146} lignes={["Celle-là aussi,","on verra plus tard…"]} px={84} py={60} taille={10.5}/>
  </>,
  // RC2 : « La facture n'est pas un titre » (cent factures n'ouvrent aucune porte sans titre exécutoire)
  pastitre:()=><>
    <Fond ciel="#E0E7FF" sol="#A5B4FC"/>
    <rect x={186} y={30} width={128} height={146} fill="#CBD5E1" stroke={ENCRE} strokeWidth={1.4}/>
    <Panneau x={250} y={42} w={86} h={16} texte="ENTREPÔT" taille={8.5}/>
    <rect x={200} y={62} width={50} height={40} fill="#BFDBFE" stroke={ENCRE} strokeWidth={1.2}/>
    <Perso x={226} y={118} s={.42} peau={3} haut="#111827" expr="content" bras="tend" cravate="#FBBF24" miroir/>
    <g transform="translate(212 84)"><rect x={-4} y={-4} width={8} height={8} rx={1} fill="#fff" stroke={ENCRE} strokeWidth={.8}/><path d="M-1,-6 Q0,-9 1,-6" stroke="#9CA3AF" strokeWidth={.8} fill="none"/></g>
    <rect x={262} y={104} width={40} height={72} fill="#78716C" stroke={ENCRE} strokeWidth={1.4}/>
    <g transform="translate(282 140)"><rect x={-8} y={-6} width={16} height={12} rx={2} fill="#FBBF24" stroke={ENCRE} strokeWidth={1.2}/><path d="M-5,-6 Q-5,-14 0,-14 Q5,-14 5,-6" stroke={ENCRE} strokeWidth={1.8} fill="none"/></g>
    <Perso x={66} y={182} peau={1} haut="#DC2626" expr="choque" bras="leve"/>
    {[[86,36,-14],[100,28,6],[112,40,18],[94,48,-4]].map(([x,y,r],i)=><Papier key={i} x={x} y={y} w={22} h={18} r={r} titre="FACTURE" lignes={1}/>)}
    <Perso x={140} y={182} peau={2} haut="#1E3A8A" expr="neutre" bras="tend" cravate="#0F172A" lunettes miroir/>
    <Panneau x={136} y={80} w={86} h={18} texte="Titre exécutoire ?" fond="#DCFCE7" col="#166534" taille={8} r={-4}/>
    <Bulle x={6} y={4} w={78} lignes={["Ouvrez,","j'ai cent","factures !"]} px={60} py={60} taille={9.5}/>
  </>,
  // RC3 : « Le chronomètre du greffe » (les délais de l'injonction de payer)
  chrono:()=><>
    <Fond ciel="#F1F5F9" sol="#CBD5E1"/>
    <rect x={10} y={8} width={300} height={22} rx={3} fill="#1E293B"/><text x={160} y={23} textAnchor="middle" fontSize={10} fontWeight={900} fill="#fff">GREFFE DU TRIBUNAL</text>
    <g transform="translate(160 78)"><circle r={36} fill="#fff" stroke={ENCRE} strokeWidth={2.4}/>
      <path d="M0,0 L0,-30" stroke="#DC2626" strokeWidth={2.6} strokeLinecap="round"/><path d="M0,0 L24,10" stroke="#2563EB" strokeWidth={2.6} strokeLinecap="round"/><path d="M0,0 L-22,16" stroke="#16A34A" strokeWidth={2.6} strokeLinecap="round"/>
      <circle r={3} fill={ENCRE}/></g>
    <Panneau x={160} y={34} w={44} h={12} texte="3 jours" fond="#FEE2E2" col="#B91C1C" taille={7}/>
    <Panneau x={214} y={94} w={48} h={12} texte="10 jours" fond="#DBEAFE" col="#1D4ED8" taille={7}/>
    <Panneau x={110} y={106} w={44} h={12} texte="3 mois" fond="#DCFCE7" col="#15803D" taille={7}/>
    <Perso x={60} y={182} peau={0} haut="#0891B2" expr="inquiet" bras="porte" marche={1.2}/>
    <Papier x={84} y={118} w={26} h={30} r={-12} titre="REQUÊTE" lignes={3}/>
    <path d="M18,150 l-12,0 M22,160 l-14,0 M18,170 l-10,0" stroke="#64748B" strokeWidth={1.6}/>
    <Bureau x={196} y={140} w={110}/>
    <Perso x={262} y={182} s={.82} peau={2} haut="#9A3412" expr="neutre" bras="tend" miroir/>
    <Papier x={232} y={132} w={30} h={18} r={-4} col="#FEF3C7" titre="ORDONNANCE" lignes={1}/>
    <g transform="translate(286 128) rotate(-14)"><rect x={-24} y={-7} width={48} height={14} rx={2} fill="none" stroke="#DC2626" strokeWidth={1.6}/><text x={0} y={3.5} textAnchor="middle" fontSize={7} fontWeight={900} fill="#DC2626">NON AVENUE</text></g>
    <text x={252} y={96} fontSize={12} fontWeight={900} fill="#64748B">z z Z</text>
  </>,
  // RC4 : « Une heure trop tard » (le tiers saisi qui paie après la saisie paie deux fois)
  tropTard:()=><>
    <Fond ciel="#ECFDF5" sol="#A7F3D0"/>
    <rect x={8} y={8} width={170} height={20} rx={3} fill="#0F766E"/><text x={93} y={22} textAnchor="middle" fontSize={9} fontWeight={900} fill="#fff">BANQUE DU FLEUVE · GUICHET</text>
    <Horloge x={214} y={30} r={18} h={11} m={0}/>
    <Perso x={46} y={176} peau={3} haut="#334155" expr="inquiet" bras="tend" cravate="#0EA5E9"/>
    <rect x={8} y={118} width={150} height={58} fill="#115E59" stroke={ENCRE} strokeWidth={1.3}/><rect x={2} y={112} width={162} height={8} rx={2} fill="#14B8A6"/>
    <Billets x={96} y={106}/>
    <Papier x={140} y={100} w={34} h={30} r={6} col="#fff" titre="SAISIE" lignes={3}/>
    <Panneau x={140} y={124} w={42} h={11} texte="signifiée 10 h" fond="#FEE2E2" col="#B91C1C" taille={6} r={6}/>
    <Perso x={196} y={182} s={.85} peau={1} haut="#1E3A8A" expr="neutre" bras="pointe" lunettes miroir/>
    <Perso x={262} y={182} s={.85} peau={0} haut="#CA8A04" expr="content" bras="porte" marche={.8} miroir/>
    <g transform="translate(244 128)"><Billets x={0} y={0}/></g>
    <g transform="translate(296 70)"><Perso x={0} y={60} s={.45} peau={2} haut="#0F172A" expr="choque" bras="leve" cravate="#DC2626"/></g>
    <Bulle x={226} y={58} w={60} lignes={["Merci !"]} px={262} py={88} taille={9.5}/>
  </>,
  // RC5 : « La caution qui n'avait rien lu » (le cautionnement solidaire signé sans mention manuscrite)
  caution:()=><>
    <Fond ciel="#FDF2F8" sol="#F9A8D4"/>
    <Panneau x={160} y={16} w={140} h={18} texte="IMF · SERVICE DES CRÉDITS" taille={8}/>
    <Bureau x={70} y={132} w={180}/>
    <g transform="translate(150 112) rotate(-4)"><rect x={-34} y={-22} width={68} height={44} rx={2} fill="#fff" stroke={ENCRE} strokeWidth={1.3}/>
      <text x={0} y={-14} textAnchor="middle" fontSize={4.6} fontWeight={700} fill={ENCRE}>Je me porte caution solidaire…</text>
      {[0,1,2,3].map(i=><rect key={i} x={-30} y={-9+i*5} width={60} height={1.6} fill="#9CA3AF"/>)}
      <rect x={-30} y={12} width={34} height={7} fill="none" stroke="#DC2626" strokeWidth={1} strokeDasharray="2 1.5"/>
      <text x={-13} y={17.5} textAnchor="middle" fontSize={3.6} fill="#DC2626">mention manuscrite</text>
      <path d="M8,16 q4,-6 8,0 t8,0" stroke="#1D4ED8" strokeWidth={1.2} fill="none"/></g>
    <Perso x={114} y={180} peau={1} haut="#16A34A" expr="content" bras="tend"/>
    <Perso x={74} y={180} s={.92} peau={3} haut="#F59E0B" expr="malin" bras="leve"/>
    <Perso x={262} y={180} s={.9} peau={0} haut="#1D4ED8" expr="inquiet" bras="pointe" lunettes miroir/>
    <Bulle x={2} y={30} w={112} lignes={["C'est juste une","formalité !"]} px={72} py={70} taille={9.5}/>
    <Bulle x={210} y={40} w={104} lignes={["Et la somme","écrite à la main ?"]} px={252} py={84} taille={9} pense/>
  </>,
  // RC6 : « La course de relais » (commercial, juriste et comptable se passent la facture jusqu'au 416 soldé)
  relais:()=><>
    <Fond ciel="#E0F2FE" sol="#FCA5A5" h={150}/>
    {[158,170,182].map(y=><rect key={y} x={0} y={y} width={320} height={1.5} fill="#fff"/>)}
    <rect x={0} y={20} width={320} height={34} fill="#CBD5E1"/>
    {[20,60,100,140,180,220].map(x=><g key={x}><circle cx={x+10} cy={32} r={4} fill="#64748B"/><rect x={x+5} y={36} width={10} height={12} rx={2} fill="#94A3B8"/></g>)}
    <g transform="translate(250 32)"><Perso x={0} y={22} s={.22} peau={3} haut="#111827" expr="severe" bras="bas"/></g>
    <Panneau x={262} y={14} w={74} h={12} texte="Je ne paierai jamais" fond="#FEE2E2" col="#B91C1C" taille={5.5} r={-6}/>
    <rect x={292} y={60} width={6} height={124} fill="#111827"/><Panneau x={292} y={68} w={46} h={14} texte="416 soldé" fond="#DCFCE7" col="#166534" taille={7}/>
    <Perso x={58} y={186} s={.78} peau={2} haut="#7C3AED" expr="content" bras="tend" marche={2}/>
    <g transform="translate(46 112)"><rect x={-5} y={-5} width={10} height={14} rx={2} fill="#111827"/></g>
    <Perso x={150} y={186} s={.78} peau={1} haut="#0F172A" expr="severe" bras="tend" marche={4} foulard="#FDE047"/>
    <Papier x={128} y={116} w={18} h={14} r={-8} titre="TITRE" lignes={1}/>
    <Papier x={100} y={118} w={18} h={12} r={10} titre="FACTURE" lignes={1}/>
    <Perso x={240} y={186} s={.78} peau={0} haut="#0E7490" expr="content" bras="leve" marche={5} lunettes/>
    <g transform="translate(222 118)"><rect x={-8} y={-10} width={16} height={20} rx={2} fill="#E5E7EB" stroke={ENCRE} strokeWidth={1}/><rect x={-5} y={-7} width={10} height={4} fill="#86EFAC"/></g>
  </>,
};
export const SCENES_RC=Object.keys(SCENES_RECOUVREMENT);
