import React from"react";
import{ENCRE}from"./Perso";

// ══════════════════ ÉLÉMENTS DE DÉCOR DES CARICATURES ══════════════════
// Bulle, bureau, enveloppe et billets : partagés par les caricatures de l'Éthique (Caricature.jsx), de la Fraude et
// corruption (src/fraude/Scenes.jsx) et les caricatures animées (réexportés par Caricature.jsx).

// Bulle de parole (lignes déjà coupées) ; pointe vers (px, py) ; pense : bulle de pensée
export function Bulle({x,y,w,lignes,px,py,pense,taille=11.5}){
  const h=lignes.length*taille*1.25+12;
  return <g>
    {pense?<><circle cx={px} cy={py} r={3} fill="#fff" stroke={ENCRE} strokeWidth={1.1}/><circle cx={(px+x+w/2)/2} cy={(py+y+h)/2} r={5} fill="#fff" stroke={ENCRE} strokeWidth={1.1}/></>
      :<path d={`M${x+w*.35},${y+h-1} L${px},${py} L${x+w*.55},${y+h-1} Z`} fill="#fff" stroke={ENCRE} strokeWidth={1.1} strokeLinejoin="round"/>}
    <rect x={x+1.5} y={y+2.5} width={w} height={h} rx={pense?h/2:11} fill="#0A2A5C" opacity={.12}/>
    <rect x={x} y={y} width={w} height={h} rx={pense?h/2:11} fill="#fff" stroke={ENCRE} strokeWidth={1.1}/>
    {!pense&&<path d={`M${x+w*.35+1.5},${y+h-1.2} L${x+w*.55-1.5},${y+h-1.2}`} stroke="#fff" strokeWidth={2.6}/>}
    {lignes.map((l,i)=><text key={i} x={x+w/2} y={y+9+taille*(i+.9)*1.18} textAnchor="middle" fontSize={taille} fontWeight={700} fill={ENCRE}>{l}</text>)}
  </g>;
}

export const Bureau=({x,y,w=120})=><g><rect x={x} y={y} width={w} height={10} rx={2} fill="#92400E"/><rect x={x+6} y={y+10} width={w-12} height={36} fill="#B45309"/><rect x={x+w/2-14} y={y+18} width={28} height={4} rx={2} fill="#78350F"/></g>;
export const Enveloppe=({x,y,r=0})=><g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-16} y={-10} width={32} height={20} rx={2} fill="#FDE68A" stroke={ENCRE} strokeWidth={1.3}/><path d="M-16,-10 L0,3 L16,-10" fill="none" stroke={ENCRE} strokeWidth={1.3}/><text x={0} y={7} textAnchor="middle" fontSize={8} fontWeight={900} fill="#15803D">$$</text></g>;
export const Billets=({x,y})=><g transform={`translate(${x} ${y})`}>{[0,1,2].map(i=><rect key={i} x={-14+i*3} y={-8-i*4} width={28} height={14} rx={2} fill="#86EFAC" stroke="#166534" strokeWidth={1.2}/>)}<text x={-8} y={-5} fontSize={9} fontWeight={900} fill="#166534">$</text></g>;
