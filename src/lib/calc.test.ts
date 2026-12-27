import { describe, expect, it } from 'vitest';
import { cartUrl, cableEstimate, cableLength, cablePlan, calculate, newSpace, parseMeters, quote, rangeText, REMOTE_REGION, roomierKit, spacePlan, speakerPositions, speakersFor, summary, warnings, type Mount, type Space } from './calc';
import { alternatives, kits, microphones, type Family } from '../data/kits';
import { colorsOf, photoUrl, shop, variantId } from '../data/shop';
const space=(patch:Partial<Space>)=>({...newSpace(1),...patch});
const cases:[string,string,string,Mount,Family,number|null,number|null,number|null][]=[
 ['10x10','10','10','pared','economico',4,279990,400000],['10x10 100V','10','10','pared','100v',4,449990,550000],
 ['20x12','20','12','pared','economico',6,499990,699990],['20x12 100V','20','12','pared','100v',6,649990,849990],
 ['18x10','18','10','pared','economico',6,499990,699990],['20x15','20','15','pared','economico',8,649990,849990],
 ['25x20 solo 100V','25','20','pared','economico',10,989990,1199990],['25x25 a medida','25','25','pared','economico',null,null,null],
 ['11x10 cielo','11','10','cielo','cielo',4,269990,389990],['15x10 cielo','15','10','cielo','cielo',6,499990,659990],
 ['10x10 jardinera','10','10','jardinera','jardinera',4,729980,null],['10x6','10','6','pared','economico',2,199990,279990],
 ['15x10 colgante','15','10','colgante','colgante',4,549990,641990],
];
describe('Recomendación según m² de cada kit',()=>{
 it.each(cases)('%s',(_n,length,width,mount,family,count,equipment,installed)=>{const k=calculate(space({length,width,mount,family})).selected.kit;expect(k?.speakers??null).toBe(count);expect(k?.equipment??null).toBe(equipment);expect(k?.installed??null).toBe(installed);});
 it('Límites de tramo',()=>{expect([99.9,100,150,150.1,289.9,290,400,400.1,600,600.1].map(a=>speakersFor('pared',a))).toEqual([2,4,4,6,6,8,8,10,10,null]);expect([120,180,240,300,301].map(a=>speakersFor('cielo',a))).toEqual([4,6,8,10,null]);expect([150,151,290,401].map(a=>speakersFor('colgante',a))).toEqual([4,6,8,null]);expect([150,294,295].map(a=>speakersFor('jardinera',a))).toEqual([4,6,null]);});
 it('A medida calcula parlantes',()=>{expect(calculate(space({length:'25',width:'25'})).needed).toBe(13);expect(calculate(space({length:'20',width:'20',mount:'cielo'})).needed).toBe(14);});
 it('Económico y 100V muestran la misma cantidad hasta 400 m²',()=>{for(let a=10;a<=400;a+=5){const o=calculate(space({length:String(a/10),width:'10'})).options;expect(o[0]!.kit?.speakers).toBe(o[1]!.kit?.speakers);}});
 it('Explica el tramo',()=>{const t=(p:Partial<Space>)=>{const s=space(p),o=calculate(s).selected;return rangeText(s,o.family,o.kit!);};
  expect(t({})).toBe('El kit de 4 parlantes cubre de 100 a 150 m².');expect(t({length:'18'})).toBe('El kit de 4 llega a 150 m²; para 180 m² corresponde el de 6.');
  expect(t({length:'45',family:'100v'})).toBe('El kit de 8 llega a 400 m²; para 450 m² corresponde el de 10.');expect(t({length:'4'})).toContain('te queda con holgura');expect(t({length:'16',mount:'cielo'})).toBe('El kit de 6 parlantes cubre hasta 180 m².');});
 it('Bar y gimnasio sugieren el kit siguiente',()=>{const s=space({place:'Bar'}),o=calculate(s).selected;expect(roomierKit(s,o.family,o.kit)?.speakers).toBe(6);expect(roomierKit(space({}),o.family,o.kit)).toBeNull();});
 it('Alternativas',()=>{expect(calculate(space({mount:'jardinera'})).extra.map(k=>k.equipment)).toEqual([619960]);expect(calculate(space({})).extra).toHaveLength(3);expect(calculate(space({length:'15.5'})).extra.map(k=>k.equipment)).toEqual([699990]);expect(calculate(space({length:'20'})).extra).toEqual([]);});
});
describe('Cable y rollos',()=>{
 it.each([[10,10,4,39,44],[20,12,6,64,106],[20,12,8,64,141]])('%s × %s con %s parlantes',(l,w,n,series,single)=>{const p=speakerPositions(l,w,n,'pared');expect(cableEstimate(cablePlan(l,w,p,true),0).meters).toBe(series);expect(cableEstimate(cablePlan(l,w,p,false),0).meters).toBe(single);});
 it('Distancia al amplificador: por parlante en económico, una vez en 100V',()=>{const a=quote(space({ampDistance:'15'}));expect([a.rolls,a.equipment,a.installed]).toEqual([1,309980,429990]);const s=space({ampDistance:'15',family:'100v'}),o=calculate(s).selected;expect(spacePlan(s,o.family,o.kit).cable).toMatchObject({meters:55,rolls:0});expect(spacePlan(space({ampDistance:'15'}),'economico',a.kit).cable.meters).toBe(110);});
 it('Rollos manuales nunca bajan de lo sugerido',()=>{expect(quote(space({extraRolls:2})).rolls).toBe(2);expect(quote(space({ampDistance:'15',extraRolls:0})).rolls).toBe(1);});
 it('100V nunca usa más cable con 4 o más parlantes, sin diagonales',()=>{for(const l of [2,6,10,20,35])for(const w of [2,6,10,20,35])for(const n of [4,6,8,10]){const p=speakerPositions(l,w,n,'pared'),one=cablePlan(l,w,p,true),many=cablePlan(l,w,p,false);expect(cableLength(one)).toBeLessThanOrEqual(cableLength(many)+1e-6);for(const path of [...one,...many])for(let i=1;i<path.length;i++)expect(path[i]!.x===path[i-1]!.x||path[i]!.y===path[i-1]!.y).toBe(true);}});
});
describe('Complementos',()=>{
 it('Tele por cable',()=>{const q=quote(space({tv:true}));expect([q.equipment,q.installed]).toEqual([304980,424990]);});
 it('Micrófono de mano: kit de voceo en económico, aparte en 100V',()=>{const a=quote(space({mic:'hand'}));expect([a.family,a.equipment,a.installed,a.lines.length]).toEqual(['microfono',304990,425000,0]);const b=quote(space({mic:'hand',family:'100v'}));expect([b.equipment,b.installed]).toEqual([464980,564990]);expect(quote(space({mic:'hand',length:'6'})).kit?.speakers).toBe(4);});
 it('Inalámbrico + tele',()=>{expect(quote(space({mic:'pro',tv:true})).equipment).toBe(484970);});
 it('Regiones sin precio instalado; jardinera por cotizar',()=>{expect(quote(space({region:'Otra región'})).installed).toBeNull();expect(quote(space({mount:'jardinera',tv:true})).installed).toBeNull();});
});
describe('Mensaje y avisos',()=>{
 it('WhatsApp lista complementos con link limpio',()=>{const t=summary([space({tv:true,mic:'mini',ampDistance:'15'})]);expect(t).toContain('Kit de conexión a la tele por cable: $24.990');expect(t).toContain('homeav.cl/products/conversor-audio-digital-analogo-optico-rca');expect(t).toContain('Rollo de cable de 90 m: $29.990');expect(t).toContain('Amplificador a 15 m');expect(t).toContain('Total solo equipos: $411.960');expect(t).not.toContain('utm_');expect(t).not.toContain('unir los espacios');expect(summary([newSpace(1),newSpace(2)])).toContain('unir los espacios');});
 it('A medida sin precio',()=>{expect(summary([space({length:'25',width:'25'})])).toContain('unos 13 parlantes');});
 it('Decimales y avisos',()=>{expect(parseMeters('10,5')).toBe(10.5);expect(calculate(space({length:''})).valid).toBe(false);expect(warnings(newSpace(1))).toEqual([]);expect(warnings(space({height:'5',mount:'cielo'}))).toHaveLength(3);});
});
describe('Foto y compra',()=>{
 it('Cada kit y complemento tiene foto y variante para comprar',()=>{
  for(const k of [...Object.values(kits).flat(),...alternatives])for(const c of ['Blanco','Negro'] as const){expect(photoUrl(k.handle,c)).toContain('cdn.shopify.com');expect(variantId(k.handle,c,false)).toMatch(/^\d+$/);if(k.installed!==null)expect(variantId(k.handle,c,true)).toMatch(/^\d+$/);}
  for(const m of microphones)if(m.handle)expect(shop[m.handle]).toBeDefined();
 });
 it('Carrito con kit, instalación y complementos',()=>{
  expect(cartUrl([space({})])).toContain('/cart/50211463004455:1?storefront=true');
  expect(cartUrl([space({color:'Negro',install:true,tv:true,ampDistance:'15'})])).toContain('/cart/52735086952743:1,48886491873575:1,53556278984999:1?');
  expect(cartUrl([space({}),space({id:2})])).toContain('/cart/50211463004455:2?');expect(cartUrl([space({length:'25',width:'25'})])).toBeNull();
 });
 it('Regiones no compran instalación; el total sigue la opción',()=>{const s=space({install:true});expect(quote(s).total).toBe(400000);const r=space({install:true,region:'Otra región'});expect(quote(r).total).toBe(279990);expect(cartUrl([r])).toContain('50211463004455:1');expect(colorsOf('kit-musica-ambiental-4-parlantes-cielo')).toEqual([]);expect(summary([s])).toContain('Lo quiero con instalación');});
});


describe('Comunas alejadas',()=>{
 it('Suma $25.000 a la instalación y usa la variante correspondiente',()=>{const remote=space({region:REMOTE_REGION,install:true,color:'Blanco'});expect(quote(remote).total).toBe(425000);expect(cartUrl([remote])).toContain('53626866204967:1');expect(summary([remote])).toContain('Con instalación en comunas alejadas: $425.000');const local=space({install:true,color:'Blanco'});expect(quote(local).total).toBe(400000);expect(cartUrl([local])).toContain('52735086985511:1');});
 it('Jardinera queda por cotizar y otra región no ofrece instalación',()=>{expect(quote(space({mount:'jardinera',region:REMOTE_REGION,install:true})).installed).toBeNull();expect(quote(space({region:'Otra región',install:true})).installed).toBeNull();});
});
