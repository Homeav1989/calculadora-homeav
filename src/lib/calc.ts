import { kits, alternatives, microphones, tvConnection, cableRoll, cleanProductUrl, ROLL_METERS, ROLL_PRICE, type Family, type Kit, type MicrophoneId } from '../data/kits';
import { colorsOf, variantId, type Color } from '../data/shop';
export type Mount = 'pared' | 'cielo' | 'colgante' | 'jardinera';
export const mountLabels: Record<Mount,string> = {pared:'En la pared',cielo:'En el cielo',colgante:'Colgantes',jardinera:'Tipo jardinera (exterior)'};
export const familyLabels: Record<Family,string> = {economico:'Económico','100v':'Línea 100V',microfono:'Económico con micrófono',cielo:'Parlantes de cielo',colgante:'Colgantes línea 100V',jardinera:'Parlantes jardinera'};
export const REMOTE_REGION='Comunas alejadas';
export const REMOTE_FEE=25000;
export function installedPrice(kit:Kit,region:string):number|null {if(kit.installed===null||region==='Otra región')return null;return region===REMOTE_REGION?kit.installed+REMOTE_FEE:kit.installed;}
export const places = ['Casa o quincho','Oficina o consulta','Tienda','Cafetería o restaurante','Bar','Gimnasio','Terraza o jardín'];
export interface Space {id:number; name:string; place:string; length:string; width:string; height:string; ampDistance:string; mount:Mount; region:string; family:Family; mic:MicrophoneId; tv:boolean; extraRolls:number; color:Color; install:boolean}
export const newSpace = (id:number): Space => ({id,name:id===1?'Mi espacio':`Espacio ${id}`,place:'Cafetería o restaurante',length:'10',width:'10',height:'3',ampDistance:'0',mount:'pared',region:'Santiago',family:'economico',mic:'none',tv:false,extraRolls:0,color:'Blanco',install:false});
export const parseMeters = (value:string): number => {const n=Number(value.trim().replace(',','.')); return Number.isFinite(n)&&n>0?n:0;};
export const money = (n:number) => '$'+Math.round(n).toLocaleString('es-CL');
export const number = (n:number) => Number(n.toFixed(2)).toLocaleString('es-CL');
const EPS = 1e-6;
/** Tramos de m² según la ficha de cada kit: [parlantes, m² máximo, ¿incluye el máximo?] */
const tiers: Record<Mount,[number,number,boolean][]> = {
 pared:[[2,100,false],[4,150,true],[6,290,false],[8,400,true],[10,600,true]],
 cielo:[[4,120,true],[6,180,true],[8,240,true],[10,300,true]],
 colgante:[[4,150,true],[6,290,false],[8,400,true]],
 jardinera:[[4,150,true],[6,294,true]],
};
export function speakersFor(mount:Mount,area:number):number|null {
 return tiers[mount].find(([,max,inclusive])=>inclusive?area<=max+EPS:area<max-EPS)?.[0]??null;
}
export function selectKit(family:Family,count:number|null):Kit|null {
 if(count===null)return null;
 const wanted=family==='microfono'?Math.max(4,count):count;
 return kits[family].find(k=>k.speakers===wanted)??null;
}
export function calculate(space:Space) {
 const length=parseMeters(space.length),width=parseMeters(space.width),height=parseMeters(space.height),area=length*width;
 const count=speakersFor(space.mount,area),needed=count??Math.ceil(area/(space.mount==='cielo'?30:49)-EPS);
 const basic:Family=space.mic==='hand'?'microfono':'economico';
 const families:Family[]=space.mount==='pared'?[basic,'100v']:[space.mount];
 const options=families.map(family=>({family,kit:selectKit(family,count)}));
 const wanted:Family=space.mount==='pared'?(space.family==='100v'?'100v':basic):space.mount;
 const selected=options.find(o=>o.family===wanted&&o.kit)??options.find(o=>o.kit)??options.find(o=>o.family===wanted)??options[0]!;
 const fits=(k:Kit)=>k.handle.startsWith('kit-exterior')?space.mount==='jardinera'&&area<=150+EPS:space.mount==='pared'&&(k.handle.startsWith('set-musica-2-1')?area<=140+EPS:k.handle.startsWith('kit-musica-4-1')?area>=100-EPS&&area<=160+EPS:area>=100-EPS&&area<=150+EPS);
 const extra=alternatives.filter(fits).slice(0,3);
 return {length,width,height,area,needed,options,selected,extra,valid:length>0&&width>0&&height>0};
}
/** Explica la elección con los m² publicados en la ficha del kit. */
export function rangeText(space:Space,family:Family,kit:Kit):string {
 const {area}=calculate(space),between=kit.range.match(/^(\d+) a (\d+)$/);
 if(!between)return `El kit de ${kit.speakers} parlantes cubre ${kit.range} m².`;
 if(area>=Number(between[1])-EPS)return `El kit de ${kit.speakers} parlantes cubre de ${kit.range} m².`;
 const previous=kits[family].filter(k=>k.speakers<kit.speakers).at(-1);
 const previousMax=previous?.range.match(/(\d+)$/)?.[1];
 return previous&&previousMax&&area>Number(previousMax)?`El kit de ${previous.speakers} llega a ${previousMax} m²; para ${number(area)} m² corresponde el de ${kit.speakers}.`:`El kit de ${kit.speakers} parlantes cubre de ${kit.range} m²: te queda con holgura.`;
}
/** En lugares ruidosos, el kit siguiente de la misma línea. */
export function roomierKit(space:Space,family:Family,kit:Kit|null):Kit|null {
 return kit&&(space.place==='Bar'||space.place==='Gimnasio')?kits[family].find(k=>k.speakers>kit.speakers)??null:null;
}
export interface Point {x:number;y:number}
export function speakerPositions(length:number,width:number,count:number,mount:Mount):Point[] {
 if(count<=0||length<=0||width<=0)return [];
 if(mount==='pared') {
  if(count===1)return [{x:0,y:0}];
  if(count===2)return [{x:0,y:0},{x:length,y:width}];
  const horizontal=length>=width,top=Math.ceil(count/2),bottom=Math.floor(count/2);
  return [top,bottom].flatMap((n,row)=>Array.from({length:n},(_,i)=>{const along=n===1?0.5:i/(n-1);return horizontal?{x:along*length,y:row*width}:{x:row*length,y:along*width};}));
 }
 const columns=Math.max(1,Math.round(Math.sqrt(count*length/width))),rowCount=Math.ceil(count/columns);
 return Array.from({length:count},(_,i)=>{const row=Math.floor(i/columns),inRow=Math.min(columns,count-row*columns);return {x:((i%columns)+0.5)*length/inRow,y:(row+0.5)*width/rowCount};});
}
export function cablePlan(length:number,width:number,points:Point[],series:boolean):Point[][] {
 const amplifier={x:0,y:width/2};
 if(series){
  // Compare horizontal and vertical serpentine traversals without mutating speaker positions.
  const candidates = (['y','x'] as const).flatMap(axis => {
   const along = axis==='y'?'x':'y';
   const groups = [...new Set(points.map(p=>p[axis]))].sort((a,b)=>a-b);
   return [false,true].flatMap(reverseGroups=>[false,true].map(reverseFirst=>{
    const ordered=(reverseGroups?[...groups].reverse():groups).flatMap((value,i)=>{
     const row=points.filter(p=>p[axis]===value).sort((a,b)=>a[along]-b[along]);
     return (i%2===1)!==reverseFirst?row.reverse():row;
    });
    const route:Point[]=[amplifier];let prev=amplifier;
    for(const p of ordered){route.push({x:prev.x,y:p.y},p);prev=p;}
    return route;
   }));
  });
  const shortest=candidates.sort((a,b)=>cableLength([a])-cableLength([b]))[0]??[amplifier];
  return [shortest];
 }
 return points.map(p=>[amplifier,{x:0,y:p.y},p]);
}
export function cableLength(paths:Point[][]):number {return paths.reduce((sum,path)=>sum+path.reduce((s,p,i)=>{const prev=path[i-1];return s+(prev?Math.abs(p.x-prev.x)+Math.abs(p.y-prev.y):0);},0),0);}
export const includedRolls = (kit:Kit) => Math.max(1,Math.round(kit.cable/95));
export function cableEstimate(paths:Point[][],included:number,distance=0) {
 const meters=Math.ceil((cableLength(paths)+distance*paths.length)*1.1-EPS),missing=Math.max(0,meters-included),rolls=Math.ceil(missing/ROLL_METERS);
 return {meters,missing,rolls,price:rolls*ROLL_PRICE};
}
export function spacePlan(space:Space,family:Family,kit:Kit|null) {
 const c=calculate(space),points=speakerPositions(c.length,c.width,kit?.speakers??c.needed,space.mount),paths=cablePlan(c.length,c.width,points,family==='100v'||family==='colgante');
 return {points,paths,cable:cableEstimate(paths,kit?.cable??0,parseMeters(space.ampDistance))};
}
export interface ExtraLine {id:string;name:string;quantity:number;price:number;handle:string}
/** Kit + complementos elegidos para un espacio. */
export function quote(space:Space) {
 const c=calculate(space),{family,kit}=c.selected,suggestedRolls=kit?spacePlan(space,family,kit).cable.rolls:0,rolls=kit?Math.max(suggestedRolls,space.extraRolls):0;
 const lines:ExtraLine[]=[];
 if(rolls>0)lines.push({id:'rolls',name:cableRoll.name,quantity:rolls,price:rolls*cableRoll.price,handle:cableRoll.handle});
 const mic=microphones.find(m=>m.id===space.mic)!,micIncluded=family==='microfono'&&kit!==null;
 if(mic.id!=='none'&&!micIncluded)lines.push({id:'mic',name:mic.id==='hand'?'Micrófono de mano con cable':`Micrófono ${mic.name.replace(/^./,l=>l.toLowerCase())}`,quantity:1,price:mic.price,handle:mic.handle});
 if(space.tv)lines.push({id:'tv',name:'Kit de conexión a la tele por cable',quantity:1,price:tvConnection.price,handle:tvConnection.handle});
 const extras=lines.reduce((sum,l)=>sum+l.price,0);
 const equipment=kit?kit.equipment+extras:0,kitInstalled=kit?installedPrice(kit,space.region):null,installed=kitInstalled===null?null:kitInstalled+extras,withInstall=space.install&&installed!==null;
 return {family,kit,suggestedRolls,rolls,micIncluded,lines,extras,equipment,installed,withInstall,total:withInstall?installed!:equipment};
}
/** Link que deja en el carrito de homeav.cl el kit y los complementos de todos los espacios. */
export function cartUrl(spaces:Space[]):string|null {
 const items=new Map<string,number>(),add=(id:string,n:number)=>items.set(id,(items.get(id)??0)+n);
 for(const s of spaces){
  const q=quote(s),kitId=q.kit&&variantId(q.kit.handle,s.color,q.withInstall,s.region===REMOTE_REGION);
  if(!kitId)return null;
  add(kitId,1);
  for(const l of q.lines){const id=variantId(l.handle,s.color,false);if(!id)return null;add(id,l.quantity);}
 }
 return items.size?`https://homeav.cl/cart/${[...items].map(([id,n])=>`${id}:${n}`).join(',')}?storefront=true&utm_source=calculadora&utm_medium=app&utm_campaign=calculadora-sonorizacion`:null;
}
export function warnings(space:Space):string[] {const h=parseMeters(space.height);return [h>3?'Sobre 3 m el trabajo puede necesitar plataforma elevadora, se cotiza aparte':'',h>4&&(space.mount==='pared'||space.mount==='cielo')?'Con esta altura conviene mirar parlantes colgantes':'',space.mount==='cielo'?'Necesita cielo americano o falso con espacio arriba':'',space.mount==='colgante'&&h<3?'Quedarían muy bajos: mejor pared o cielo':''].filter(Boolean);}
export function summary(spaces:Space[]):string {
 const blocks=spaces.map(s=>{
  const c=calculate(s),q=quote(s),k=q.kit,amp=parseMeters(s.ampDistance),out=[`${s.name} — ${s.place}`,`Medidas: ${s.length} × ${s.width} m (${number(c.area)} m²), altura ${s.height} m.`,`Parlantes: ${mountLabels[s.mount]}.${amp>0?` Amplificador a ${number(amp)} m.`:''}`];
  if(k)out.push(`Kit ${k.speakers} parlantes, ${familyLabels[q.family]}${colorsOf(k.handle).length>1?`, color ${s.color.toLowerCase()}`:''}: ${money(k.equipment)}`,cleanProductUrl(k.handle));
  else out.push(`Proyecto a medida: unos ${c.needed} parlantes.`);
  for(const l of q.lines)out.push(`+ ${l.quantity>1?`${l.quantity} × `:''}${l.name}: ${money(l.price)}`,cleanProductUrl(l.handle));
  if(k){const installation=s.region==='Otra región'?'':q.installed===null?'. Instalación: por cotizar':s.region===REMOTE_REGION?`. Con instalación en comunas alejadas: ${money(q.installed)}`:`. Con instalación: ${money(q.installed)}`;out.push(`Total solo equipos: ${money(q.equipment)}${installation}`);}
  if(q.withInstall)out.push('Lo quiero con instalación.');
  out.push(`Ubicación: ${s.region}.`);
  return out.join('\n');
 });
 return 'Hola Home AV, quiero cotizar mi sonorización.\n\n'+blocks.join('\n\n')+(spaces.length>1?'\n\nUn técnico puede unir los espacios en un solo amplificador con zonas; el total puede variar.':'');
}
