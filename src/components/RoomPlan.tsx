import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { calculate, number, spacePlan, type Space } from '../lib/calc';
import type { Family, Kit } from '../data/kits';
export function RoomPlan({space,family,kit}:{space:Space;family:Family;kit:Kit|null}) {
 const c=calculate(space),{points,paths}=spacePlan(space,family,kit);
 const scale=320/Math.max(c.length,c.width,1),w=c.length*scale,h=c.width*scale;
 const extent=Math.sqrt(c.area/Math.max(points.length,1))*scale;
 const series=family==='100v'||family==='colgante';
 // Only the SVG is inset: estimation continues to use the original metric paths.
 const visualPaths=paths.map((path,i)=>{
  if(space.mount!=='pared')return path.map(p=>({x:p.x*scale,y:p.y*scale}));
  const inset=Math.min(10+(series?0:i*5),Math.min(w,h)/4);
  const inside=(p:{x:number;y:number})=>({x:Math.max(inset,Math.min(w-inset,p.x*scale)),y:Math.max(inset,Math.min(h-inset,p.y*scale))});
  const visual=path.map(inside);
  visual.unshift({x:0,y:h/2},{x:inset,y:h/2});
  const end=path.at(-1);
  if(end&&!series){const last=visual.at(-1)!;visual.push({x:end.x*scale,y:last.y},{x:end.x*scale,y:end.y*scale});}
  return visual;
 });
 return <div className="plan-box">
  <div className="plan-top"><span>VISTA SUPERIOR · A ESCALA</span><span>{number(c.length)} × {number(c.width)} m</span></div>
  <TransformWrapper minScale={1} maxScale={4} wheel={{step:0.025}} centerOnInit>
   {({zoomIn,zoomOut,resetTransform})=><>
   <TransformComponent wrapperStyle={{width:'100%',height:330}} contentStyle={{width:'100%',height:'100%'}}>
    <svg viewBox={`-46 -35 ${w+92} ${h+70}`} role="img" aria-label={`Plano de ${space.name}, ${points.length} parlantes y cableado ${family==='100v'||family==='colgante'?'en un recorrido':'individual'}`} className="room-svg">
     <defs><clipPath id={`room-${space.id}`}><rect width={w} height={h}/></clipPath><pattern id={`grid-${space.id}`} width={scale} height={scale} patternUnits="userSpaceOnUse"><path d={`M ${scale} 0 L 0 0 0 ${scale}`} className="grid-line" fill="none"/></pattern></defs>
     <rect width={w} height={h} className="room-fill"/><rect width={w} height={h} fill={`url(#grid-${space.id})`}/>
     <rect width={w} height={h} className="room-outline" fill="none"/>
     <g clipPath={`url(#room-${space.id})`}>
      {points.map((p,i)=>{const x=p.x*scale,y=p.y*scale;return <rect key={i} x={space.mount==='pared'?(p.x===0?x:p.x===c.length?x-extent:x-extent/2):x-extent/2} y={space.mount==='pared'?(p.y===0?y:p.y===c.width?y-extent:y-extent/2):y-extent/2} width={extent} height={extent} className="coverage-rect"/>;})}
      {visualPaths.map((path,i)=><polyline key={i} data-testid="plan-cable" points={path.map(p=>`${p.x},${p.y}`).join(' ')} className={`cable-line ${series?'cable-series':'cable-individual'}`} fill="none"/>)}
      {series&&space.mount==='pared'&&points.map((p,i)=>{const inset=Math.min(10,Math.min(w,h)/4),x=p.x*scale,y=p.y*scale,ix=Math.max(inset,Math.min(w-inset,x)),iy=Math.max(inset,Math.min(h-inset,y));return <polyline key={`join-${i}`} points={`${ix},${iy} ${x},${iy} ${x},${y}`} className="cable-line cable-series" fill="none"/>;})}
     </g>
     <line x1={0} y1={-20} x2={w} y2={-20} className="dimension-line"/><path d={`M0 -24v8 M${w} -24v8`} className="dimension-line"/>
     <text x={w/2} y={-26} textAnchor="middle" className="dimension-text">{number(c.length)} m</text>
     <line x1={w+20} y1={0} x2={w+20} y2={h} className="dimension-line"/><path d={`M${w+16} 0h8 M${w+16} ${h}h8`} className="dimension-line"/>
     <text transform={`translate(${w+32},${h/2}) rotate(90)`} textAnchor="middle" className="dimension-text">{number(c.width)} m</text>
     <text x={w/2} y={h/2} textAnchor="middle" className="area-text">{number(c.area)} m²</text>
     {points.map((p,i)=><g key={i} transform={`translate(${p.x*scale},${p.y*scale})`}><circle r={9} className="speaker-dot"/><text textAnchor="middle" y={3} className="speaker-number">{i+1}</text></g>)}
     <g transform={`translate(-10,${h/2})`}><rect x={-10} y={-7} width={20} height={14} rx={2} className="amplifier"/><circle cx={5} r={2} className="amp-light"/><text x={-5} y={23} textAnchor="middle" className="dimension-text">AMP</text></g>
    </svg>
   </TransformComponent>
   <div className="plan-tools"><span>Amplía o mueve el plano</span><button type="button" aria-label="Alejar plano" onClick={()=>zoomOut()}><Minus size={16}/></button><button type="button" aria-label="Acercar plano" onClick={()=>zoomIn()}><Plus size={16}/></button><button type="button" aria-label="Restablecer plano" onClick={()=>resetTransform()}><RotateCcw size={15}/></button></div>
   </>}
  </TransformWrapper>
  <div className="plan-legend"><span><i className="legend-speaker"/>Parlante</span><span><i className="legend-coverage"/>Cobertura orientativa</span><span><i className="legend-cable"/>Cable</span></div>
 </div>;
}
