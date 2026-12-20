import React,{createContext,useContext,useRef}from"react";

// ══════════════════ PERSONNAGE DES CARICATURES (version 2) ══════════════════
// Personnage debout, pieds en (x, y), environ 130 unités de haut à l'échelle 1 (même encombrement que la version 1 :
// les bulles et décors des scènes existantes restent bien placés).
// Mêmes paramètres qu'avant : s, peau, haut, bas, expr (content | inquiet | malin | neutre | choque | severe),
// bras (bas | tend | leve | pointe | dos | porte, ou un geste en cours { de, vers, p } donné par geste()),
// cravate, lunettes, foulard (femme : foulard noué sur la tête et robe en wax), miroir.
// Nouveaux paramètres facultatifs : coiffure (courte | rase | raie | tresses | afro), tenue (robe | pantalon), parle (la bouche bouge),
// marche (phase du pas, en radians, par exemple t * 9 : jambes et bras se balancent, le corps rebondit un peu).
// Gestes : quand une scène change la pose d'un bras (bras={t<4?"tend":"bas"}), le passage se fait en douceur (0,5 s
// d'horloge de vie) ; geste() permet aussi de régler soi-même les enchaînements.
// Vie : dans un lecteur animé, VieContext fournit h, une horloge en secondes qui avance même quand la scène attend
// la fin de la voix. Le personnage respire, cligne des yeux et bouge un peu la tête ; sans horloge (dessin fixe,
// appareil qui demande moins d'animations), il reste immobile.

export const PEAUX=["#8D5524","#6B3E1F","#A0662E","#5A3214"];
export const ENCRE="#1B2A47"; // encre bleu nuit (plus douce que le noir)
export const VieContext=createContext(null);

// Angles des bras en degrés (0 = vers le bas, 90 = à l'horizontale devant soi, 180 = vers le haut) : [épaule, coude]
const POSES={bas:[6,2],tend:[72,86],leve:[150,168],pointe:[104,114],dos:[-18,-118],porte:[38,104]};
const pose=b=>POSES[b]||POSES.bas;
const lisse=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const angles=bras=>{
  if(bras&&typeof bras==="object"){const a=pose(bras.de),b=pose(bras.vers),p=lisse(bras.p);return[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p];}
  return pose(bras);
};
// Geste fluide : geste(t, [[0, "bas"], [3, "pointe"], [7, "bas"]]) passe d'une pose à l'autre en `duree` secondes
export function geste(t,etapes,duree=0.6){
  let k=0;for(let i=0;i<etapes.length;i++)if(t>=etapes[i][0])k=i;
  if(k===0||t>=etapes[k][0]+duree)return etapes[k][1];
  return{de:etapes[k-1][1],vers:etapes[k][1],p:(t-etapes[k][0])/duree};
}

const rad=d=>d*Math.PI/180;
const fonce=(hex,f=.78)=>{const n=parseInt(hex.slice(1),16);const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*f));return`rgb(${c.join(",")})`;};

// Main : paume allongée dans le prolongement de l'avant-bras, pouce sur le côté
function Main({x,y,angle,cote,peau}){
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <ellipse cx={1} cy={0} rx={5.4} ry={4.3} fill={peau}/>
    <ellipse cx={-0.6} cy={-3.6*cote} rx={2.6} ry={1.7} fill={peau} transform={`rotate(${-28*cote} -0.6 ${-3.6*cote})`}/>
    <path d={`M3.4,-1.6 L5.6,-1.6 M3.6,1.1 L5.8,1.1`} stroke="rgba(0,0,0,.18)" strokeWidth={.7} strokeLinecap="round"/>
  </g>;
}

function Bras({cote,a1,a2,col,peau}){
  // cote : 1 = bras droit (devant, côté du geste), -1 = bras gauche
  const ex=16*cote,ey=-80,l1=22,l2=20;
  const cx=ex+Math.sin(rad(a1))*l1*cote,cy=ey+Math.cos(rad(a1))*l1;
  const mx=cx+Math.sin(rad(a2))*l2*cote,my=cy+Math.cos(rad(a2))*l2;
  return <g>
    <path d={`M${ex},${ey} L${cx},${cy}`} stroke={col} strokeWidth={9} strokeLinecap="round"/>
    <path d={`M${cx},${cy} L${mx},${my}`} stroke={col} strokeWidth={8} strokeLinecap="round"/>
    <path d={`M${cx+(mx-cx)*.78},${cy+(my-cy)*.78} L${mx},${my}`} stroke={peau} strokeWidth={6.5} strokeLinecap="round"/>
    <Main x={mx+Math.sin(rad(a2))*2*cote} y={my+Math.cos(rad(a2))*2} angle={Math.atan2(my-cy,mx-cx)*180/Math.PI} cote={cote} peau={peau}/>
  </g>;
}

function Cheveux({coiffure,foulard}){
  if(foulard)return <g>
    <path d="M-16,-111 Q-17,-131 0,-133 Q17,-131 16,-111 Q8,-118 0,-118 Q-8,-118 -16,-111 Z" fill={foulard}/>
    <path d="M-6,-131 Q0,-145 8,-138 Q14,-132 4,-128 Z" fill={foulard} stroke={fonce(foulard,.8)} strokeWidth={.8}/>
    <path d="M-14,-118 Q0,-124 14,-118" stroke={fonce(foulard,.75)} strokeWidth={1.2} fill="none"/>
    {[-9,-1,7].map(v=><circle key={v} cx={v} cy={-126} r={1.6} fill={fonce(foulard,.7)}/>)}
  </g>;
  const noir="#111827";
  switch(coiffure){
    case"rase":return <path d="M-14,-112 Q-13,-124 0,-124.5 Q13,-124 14,-112 Q8,-119 0,-119.5 Q-8,-119 -14,-112 Z" fill="#111827" opacity={.85}/>;
    case"raie":return <><path d="M-15,-110 Q-16,-126 0,-127 Q16,-126 15,-110 Q11,-119 0,-120 Q-11,-119 -15,-110 Z" fill={noir}/><path d="M-6,-126 L-3,-120" stroke="#374151" strokeWidth={1}/></>;
    case"tresses":return <><path d="M-16,-108 Q-17,-128 0,-129 Q17,-128 16,-108 Q10,-120 0,-120 Q-10,-120 -16,-108 Z" fill={noir}/>{[-14,-9,9,14].map(v=><path key={v} d={`M${v},-112 L${v*1.1},-92`} stroke={noir} strokeWidth={2.6} strokeLinecap="round"/>)}</>;
    case"afro":return <path d="M-19,-104 Q-24,-132 0,-136 Q24,-132 19,-104 Q15,-118 0,-120 Q-15,-118 -19,-104 Z" fill={noir}/>;
    default:return <path d="M-15,-111 Q-15,-127 0,-128 Q15,-127 15,-111 Q9,-120 0,-120.5 Q-9,-120 -15,-111 Z" fill={noir}/>;
  }
}

function Visage({expr,lunettes,cligne,bouche}){
  const sourcils={malin:["M-10,-7 L-3,-5.5","M3,-7.5 L10,-9.5"],severe:["M-10,-8.5 L-3,-5.5","M3,-5.5 L10,-8.5"],
    inquiet:["M-10,-6 L-3,-9","M3,-9 L10,-6"],choque:["M-10,-10 Q-6.5,-12 -3,-10","M3,-10 Q6.5,-12 10,-10"],content:["M-10,-8 Q-6.5,-10 -3,-8","M3,-8 Q6.5,-10 10,-8"]}[expr]||["M-10,-8 L-3,-8","M3,-8 L10,-8"];
  const ouvert=expr==="choque"?1.25:1;
  const yeux=cligne?<><path d="M-9,-2 Q-6.5,-0.5 -4,-2" stroke={ENCRE} strokeWidth={1.4} fill="none"/><path d="M4,-2 Q6.5,-0.5 9,-2" stroke={ENCRE} strokeWidth={1.4} fill="none"/></>
    :<>{[-6.5,6.5].map(cx=><g key={cx}><ellipse cx={cx} cy={-2} rx={3.9} ry={3.2*ouvert} fill="#fff"/>
      <circle cx={cx+.4} cy={-1.7} r={2.3} fill="#4A2A14"/><circle cx={cx+.4} cy={-1.7} r={1.2} fill="#120A05"/>
      <circle cx={cx+1.3} cy={-2.8} r={.85} fill="#fff"/><circle cx={cx-.5} cy={-.8} r={.4} fill="#fff" opacity={.8}/>
      <path d={`M${cx-3.9},${-2.4*ouvert-1.2} Q${cx},${-5.2*ouvert-.4} ${cx+3.9},${-2.4*ouvert-1.2}`} stroke={ENCRE} strokeWidth={.9} fill="none" strokeLinecap="round"/></g>)}</>;
  // Bouche : forme selon l'expression ; quand le personnage parle, elle s'ouvre (bouche = 0 à 1)
  const formes={content:"M-5.5,7 Q0,11.5 5.5,7",inquiet:"M-5,10 Q0,6.5 5,10",malin:"M-5,8.5 Q1,11 6,6.5",neutre:"M-4.5,8.5 L4.5,8.5",severe:"M-5,9 L5,8"};
  return <g>
    <path d={sourcils[0]} stroke={ENCRE} strokeWidth={1.7} strokeLinecap="round" fill="none"/>
    <path d={sourcils[1]} stroke={ENCRE} strokeWidth={1.7} strokeLinecap="round" fill="none"/>
    {yeux}
    {lunettes&&<g stroke={ENCRE} strokeWidth={1.2} fill="rgba(255,255,255,.12)"><rect x={-11.5} y={-6.5} width={10} height={8.5} rx={3}/><rect x={1.5} y={-6.5} width={10} height={8.5} rx={3}/><path d="M-1.5,-3 L1.5,-3" fill="none"/></g>}
    <path d="M-1,1 Q0,4.5 2.5,4" stroke="rgba(0,0,0,.35)" strokeWidth={1.2} fill="none" strokeLinecap="round"/>
    {expr==="choque"?<ellipse cx={0} cy={9} rx={3} ry={3.8} fill="#4B1D1D"/>
      :bouche>0.08?<ellipse cx={0} cy={8.5} rx={3.8} ry={0.8+2.6*bouche} fill="#4B1D1D"/>
      :<path d={formes[expr]||formes.neutre} stroke="#4B1D1D" strokeWidth={1.8} fill="none" strokeLinecap="round"/>}
    {(expr==="content"||expr==="malin")&&<>{[-9.5,9.5].map(v=><ellipse key={v} cx={v} cy={4} rx={3} ry={1.7} fill="#F87171" opacity={.22}/>)}</>}
    {expr==="inquiet"&&<path d="M13,-12 Q16.5,-6 13,-3.5 Q9.5,-6 13,-12 Z" fill="#60A5FA"/>}
  </g>;
}

export function Perso({x,y,s=1,peau=0,haut="#2563EB",bas="#1F2937",expr="neutre",bras="bas",cravate,lunettes,foulard,miroir,coiffure,tenue,parle,marche}){
  const vie=useContext(VieContext);
  const h=vie&&vie.h!=null?vie.h:null;
  const P=PEAUX[peau%PEAUX.length];
  const femme=!!foulard,robe=(tenue||(femme?"robe":"pantalon"))==="robe";
  const coif=coiffure||["courte","raie","rase","courte"][peau%4];
  const graine=(x*7.31+y*3.17)%10;
  // Vie : respiration, clignement, petit mouvement de tête, bouche qui parle
  const souffle=h==null?0:Math.sin(h*2.1+graine)*.7;
  const cligne=h!=null&&((h+graine)%3.9)<0.13;
  const tete=h==null?0:Math.sin(h*.9+graine)*2.2;
  const bouche=h!=null&&parle?Math.abs(Math.sin(h*13+graine))*(.55+.45*Math.abs(Math.sin(h*4.3))):0;
  const pas=marche==null?0:Math.sin(marche),rebond=marche==null?0:-Math.abs(Math.cos(marche))*1.6;
  // Lissage automatique : on retient la dernière pose affichée et l'instant du changement (horloge de vie)
  const mem=useRef({cle:null,de:null,h0:0,der:null});
  let[a1,a2]=angles(bras);
  if(typeof bras==="string"&&h!=null){
    const m=mem.current;
    if(m.cle!==bras){m.de=m.cle==null?null:m.der;m.h0=h;m.cle=bras;}
    const p=lisse((h-m.h0)/0.5);
    if(m.de&&p<1){a1=m.de[0]+(a1-m.de[0])*p;a2=m.de[1]+(a2-m.de[1])*p;}
    m.der=[a1,a2];
  }else{mem.current.cle=typeof bras==="string"?bras:null;mem.current.der=[a1,a2];}
  const wax=`wax${String(haut).slice(1)}`;
  const larg=[1,1.1,.94,1.05][[...String(haut)].reduce((a,c)=>a+c.charCodeAt(0),peau*7)%4];
  return <g transform={`translate(${x} ${y}) scale(${miroir?-s:s} ${s})`}>
    {robe&&<defs><pattern id={wax} width={9} height={9} patternUnits="userSpaceOnUse"><rect width={9} height={9} fill={haut}/><circle cx={4.5} cy={4.5} r={2.3} fill="none" stroke="#FDE68A" strokeWidth={1.1}/><circle cx={0} cy={0} r={1.2} fill="#FDE68A"/><circle cx={9} cy={9} r={1.2} fill="#FDE68A"/></pattern></defs>}
    {/* ombre au sol (reste fixe quand le personnage marche) */}
    <ellipse cx={0} cy={0.5} rx={23} ry={4.2} fill="#0A2A5C" opacity={.16}/>
    {/* jambes et chaussures */}
    <g transform={`translate(0 ${rebond})`}>
    <g transform={`scale(${larg} 1)`}>
    <g transform={`rotate(${pas*16} -8 -46)`}>{robe?<rect x={-9} y={-20} width={6.5} height={18} rx={3} fill={P}/>:<path d="M-14,-46 L-2,-46 L-3,-3 L-12,-3 Z" fill={bas}/>}<ellipse cx={-8.5} cy={-1.5} rx={8} ry={3.4} fill={ENCRE}/><ellipse cx={-11} cy={-3} rx={3} ry={1} fill="#fff" opacity={.22}/></g>
    <g transform={`rotate(${-pas*16} 8 -46)`}>{robe?<rect x={2.5} y={-20} width={6.5} height={18} rx={3} fill={P}/>:<path d="M2,-46 L14,-46 L12,-3 L3,-3 Z" fill={bas}/>}<ellipse cx={8.5} cy={-1.5} rx={8} ry={3.4} fill={ENCRE}/><ellipse cx={11} cy={-3} rx={3} ry={1} fill="#fff" opacity={.22}/></g>
    <g transform={`translate(0 ${souffle*.4})`}>
      {/* bras arrière (gauche), légèrement plus sombre */}
      <Bras cote={-1} a1={8-pas*18} a2={4-pas*10} col={fonce(haut,.85)} peau={P}/>
      {/* buste */}
      {robe?<path d="M-15,-84 Q-17,-60 -13,-48 L-21,-18 Q0,-13 21,-18 L13,-48 Q17,-60 15,-84 Q0,-89 -15,-84 Z" fill={`url(#${wax})`} stroke={fonce(haut,.7)} strokeWidth={.8}/>
        :<path d="M-16,-84 Q-18,-62 -14,-44 L14,-44 Q18,-62 16,-84 Q0,-89 -16,-84 Z" fill={haut}/>}
      <path d="M-16,-84 Q-18,-62 -14,-44 L-8,-44 Q-11,-62 -10,-84 Z" fill="#000" opacity={robe?.08:.12}/>
      {!robe&&<path d="M-14,-46 L14,-46" stroke={fonce(bas,.8)} strokeWidth={3}/>}
      {!robe&&<path d="M-6,-86 L0,-78 L6,-86" fill="#fff" stroke={fonce(haut,.7)} strokeWidth={.8}/>}
      {cravate&&<path d="M0,-79 L-3,-75 L-1.5,-58 L0,-55 L1.5,-58 L3,-75 Z" fill={cravate} stroke={fonce(cravate,.7)} strokeWidth={.6}/>}
      {/* cou et tête */}
      <rect x={-4.5} y={-93} width={9} height={9} rx={3} fill={P}/><rect x={-4.5} y={-93} width={9} height={4} rx={2} fill="#000" opacity={.18}/>
      <g transform={`scale(${1/larg} 1) rotate(${tete} 0 -92) translate(0 -92) scale(1.12) translate(0 92)`}>
        <ellipse cx={-14.5} cy={-105} rx={3} ry={4} fill={P}/><ellipse cx={14.5} cy={-105} rx={3} ry={4} fill={P}/>
        <ellipse cx={0} cy={-107} rx={14.5} ry={16.5} fill={P}/>
        <Cheveux coiffure={coif} foulard={foulard}/>
        <g transform="translate(0 -105)"><Visage expr={expr} lunettes={lunettes} cligne={cligne} bouche={bouche}/></g>
      </g>
      {/* bras avant (droit) : celui des gestes */}
      <Bras cote={1} a1={a1+(bras==='bas'?pas*18:0)} a2={a2+(bras==='bas'?pas*10:0)} col={haut} peau={P}/>
    </g>
    </g>
    </g>
  </g>;
}
