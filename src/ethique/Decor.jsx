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

// ══════════════════ FOND COMMUN DES SCÈNES (ciel + sol) ══════════════════
// Même signature que les anciens fonds locaux : <Fond ciel sol h/>. Ciel en léger dégradé, silhouette très pâle
// de Kinshasa à l'horizon (immeubles, tour, palmiers), sol en dégradé avec une ligne de lumière.
// Dessiné en premier : tout le reste de la scène passe devant.
const eclaircir=(hex,f)=>{const n=parseInt(String(hex).slice(1),16);if(isNaN(n))return hex;const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v+(255-v)*f));return`rgb(${c.join(",")})`;};
const assombrir=(hex,f)=>{const n=parseInt(String(hex).slice(1),16);if(isNaN(n))return hex;const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*(1-f)));return`rgb(${c.join(",")})`;};
const IMMEUBLES=[[0,22,26],[24,16,40],[44,30,20],[78,14,52],[96,24,30],[124,18,24],[146,10,66],[160,26,34],[190,20,22],[214,28,44],[246,16,30],[266,22,58],[292,28,26]];
export function Fond({ciel="#E0F2FE",sol="#D6D3D1",h=170}){
  const id=`fond-${String(ciel).slice(1)}-${String(sol).slice(1)}-${h}`;
  return <>
    <defs>
      <linearGradient id={`${id}-c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={eclaircir(ciel,.45)}/><stop offset="1" stopColor={ciel}/></linearGradient>
      <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={eclaircir(sol,.18)}/><stop offset="1" stopColor={assombrir(sol,.1)}/></linearGradient>
    </defs>
    <rect width={320} height={200} fill={`url(#${id}-c)`}/>
    <g fill="#0A2A5C" opacity={.07}>
      {IMMEUBLES.map(([x,w,hh],i)=><rect key={i} x={x} y={h-hh} width={w} height={hh} rx={1}/>)}
      <rect x={151} y={h-84} width={4} height={20}/>
      {[[112,h],[236,h]].map(([x,y],i)=><g key={i}><path d={`M${x},${y} Q${x+2},${y-18} ${x+1},${y-34}`} stroke="#0A2A5C" strokeWidth={2.2} fill="none"/>
        {[-60,-20,20,60,100,140].map(a=><path key={a} d={`M${x+1},${y-34} q${Math.cos(a*Math.PI/180)*10},${Math.sin(a*Math.PI/180)*4-3} ${Math.cos(a*Math.PI/180)*16},${Math.sin(a*Math.PI/180)*8+4}`} stroke="#0A2A5C" strokeWidth={2.4} fill="none" strokeLinecap="round"/>)}</g>)}
    </g>
    <rect y={h} width={320} height={200-h} fill={`url(#${id}-s)`}/>
    <rect y={h} width={320} height={1.4} fill="#fff" opacity={.45}/>
  </>;
}
