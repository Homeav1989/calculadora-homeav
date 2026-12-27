import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Cable, CheckCircle2, Copy, ExternalLink, Info, MessageCircle, Mic, Minus, Pencil, Plus, Ruler, ShoppingCart, Speaker, Trash2, Tv } from 'lucide-react';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './components/ui/select';
import { RoomPlan } from './components/RoomPlan';
import { calculate, cartUrl, familyLabels, includedRolls, installedPrice, money, mountLabels, newSpace, number, places, quote, rangeText, REMOTE_REGION, roomierKit, spacePlan, summary, warnings, type Mount, type Space } from './lib/calc';
import { cableRoll, microphones, productUrl, tvConnection, type Family, type Kit, type MicrophoneId } from './data/kits';
import { colorsOf, photoUrl, type Color } from './data/shop';
import logoUrl from './assets/homeav-logo.png';
const logo={url:logoUrl};
function Dropdown({label,value,items,onChange}:{label:string;value:string;items:{value:string;label:string}[];onChange:(value:string)=>void}) {return <div className="field"><label>{label}</label><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label} className="form-select"><SelectValue/></SelectTrigger><SelectContent>{items.map(i=><SelectItem key={i.value} value={i.value} className="min-h-11">{i.label}</SelectItem>)}</SelectContent></Select></div>;}
function Choice({label,value,onChange,items}:{label:string;value:string;onChange:(v:string)=>void;items:string[]}){return <fieldset className="field"><legend>{label}</legend><div className="segmented">{items.map(v=><button type="button" key={v} aria-pressed={v===value} onClick={()=>onChange(v)}>{v}</button>)}</div></fieldset>;}
function SpaceForm({space,update,multiple}:{space:Space;update:(patch:Partial<Space>)=>void;multiple:boolean}) {return <section className="form-panel" aria-label={`Datos de ${space.name}`}>
 <div className="section-heading"><span className="step-number">01</span><div><h2>Cuéntanos de tu espacio</h2><p>Cambia los datos y mira el resultado al instante.</p></div></div>
 <div className="form-fields">
 {multiple&&<div className="field name-field"><label htmlFor={`name-${space.id}`}>Nombre del espacio</label><div className="input-icon"><input id={`name-${space.id}`} value={space.name} maxLength={60} onChange={e=>update({name:e.target.value})}/><Pencil size={15}/></div></div>}
 <Dropdown label="Tipo de lugar" value={space.place} items={places.map(p=>({value:p,label:p}))} onChange={v=>update(v==='Terraza o jardín'?{place:v,mount:'jardinera',family:'jardinera'}:space.mount==='jardinera'?{place:v,mount:'pared',family:'economico'}:{place:v})}/>
 <div className="field"><label>Medidas del espacio</label><div className="dimensions">{(['length','width','height'] as const).map((key,i)=><div key={key}><label htmlFor={`${key}-${space.id}`}>{['Largo','Ancho','Altura'][i]}</label><div className="unit-input"><input id={`${key}-${space.id}`} inputMode="decimal" value={space[key]} onChange={e=>update({[key]:e.target.value})} aria-label={['Largo en metros','Ancho en metros','Altura en metros'][i]}/><span>m</span></div></div>)}</div><p className="field-help"><Ruler size={13}/> Mide de muro a muro. Puedes usar decimales.</p></div>
 <div><Dropdown label="¿Dónde irán los parlantes?" value={space.mount} items={Object.entries(mountLabels).map(([value,label])=>({value,label}))} onChange={v=>update({mount:v as Mount,family:v==='pared'?'economico':v as Family})}/><p className="field-help">{space.mount==='cielo'?'Cielo americano o falso, con espacio arriba.':space.mount==='pared'?'Parlantes fijados en los muros del espacio.':space.mount==='colgante'?'Para cielos altos o sin cielo falso.':'Parlantes exteriores con sonido en 360°.'}</p></div>
 <div className="field"><label htmlFor={`amp-${space.id}`}>¿A cuántos metros del espacio queda el amplificador?</label><div className="unit-input"><input id={`amp-${space.id}`} inputMode="decimal" value={space.ampDistance} onChange={e=>update({ampDistance:e.target.value})} aria-label="Distancia al amplificador en metros"/><span>m</span></div><p className="field-help">Déjalo en 0 si va en el mismo espacio.</p></div>
 <div className="form-bottom"><Choice label="¿Dónde está?" items={['Santiago',REMOTE_REGION,'Otra región']} value={space.region} onChange={v=>update({region:v})}/>{space.region===REMOTE_REGION&&<p className="field-help">Colina, Lampa, Padre Hurtado, Peñaflor, Talagante, El Monte, Isla de Maipo, Calera de Tango, Buin, Paine, Pirque y San José de Maipo.</p>}</div>
 </div>
 <div className="form-note"><Info size={16}/><span>Un cálculo orientativo, según los m² que cubre cada kit.</span></div>
 </section>;}
function KitPhoto({space,kit,className=''}:{space:Space;kit:Kit;className?:string}) {
 return <img className={`kit-photo ${className}`} src={photoUrl(kit.handle,space.color)} alt={`Kit de ${kit.speakers} parlantes con amplificador y cable`} width={640} height={480} loading="lazy"/>;
}
function KitCard({space,family,kit,selected,onSelect}:{space:Space;family:Family;kit:Kit|null;selected:boolean;onSelect:()=>void}) {
 if(!kit)return <div className="kit-card unavailable"><h3>{familyLabels[family]}</h3><p>Para este tamaño, solo línea 100V</p></div>;
 const {cable}=spacePlan(space,family,kit),installation=installedPrice(kit,space.region);
 return <article className={`kit-card ${selected?'selected':''}`}>
 <button className="kit-choice" type="button" aria-pressed={selected} onClick={onSelect}><span className="radio-circle">{selected&&<span/>}</span><strong>{familyLabels[family]}</strong>{selected&&<span className="selected-label">Elegido</span>}</button>
 <KitPhoto space={space} kit={kit}/>
 <p className="kit-spec">{kit.speakers} parlantes · {family==='100v'?'5” · aptos para exterior':family==='economico'||family==='microfono'?'4” · 8 ohms':family==='colgante'?'6” · negro · piola de 1 m':family==='cielo'?'6” · empotrados':'exterior · sonido 360°'}</p>
 <div className="price-block"><span>Solo equipos</span><strong>{money(kit.equipment)}</strong></div>
 {space.region!=='Otra región'?<div className="installed-price"><span>{installation===null?'Instalación':'Con instalación'}</span><strong>{installation===null?'Por cotizar':money(installation)}</strong></div>:<p className="region-note">Lo enviamos con manual y asesoría telefónica. Instalación en regiones: consultar</p>}
 <div className="kit-includes"><Cable size={14}/><span>Incluye {includedRolls(kit)} {includedRolls(kit)===1?'rollo':'rollos'} de cable ({kit.cable} m) · {kit.zones} {kit.zones===1?'zona':'zonas'}</span></div>
 {cable.rolls>0&&<p className="kit-extra">Para tus medidas suma {cable.rolls} {cable.rolls===1?'rollo':'rollos'} de cable: {money(cable.price)}</p>}
 <a className={`kit-link ${selected?'primary-link':''}`} href={productUrl(kit.handle)} target="_blank" rel="noopener noreferrer">Ver kit en homeav.cl <ExternalLink size={14}/></a>
 </article>;
}
function Extras({space,update}:{space:Space;update:(p:Partial<Space>)=>void}) {
 const q=quote(space),mic=microphones.find(m=>m.id===space.mic)!;
 return <section className="extras" aria-label={`Complementos de ${space.name}`}>
 <div className="plan-heading"><div><span className="step-number">03</span><h3>Agrega a tu kit</h3></div><span>Opcional</span></div>
 {q.kit&&<div className="extra-row"><Cable size={18}/><div className="extra-text"><strong>Rollos extra de cable</strong><p>{q.suggestedRolls>0?`Para tus medidas ${q.suggestedRolls===1?'falta 1 rollo':`faltan ${q.suggestedRolls} rollos`}.`:'El cable del kit te alcanza.'} {money(cableRoll.price)} c/u, 90 m. <a href={productUrl(cableRoll.handle)} target="_blank" rel="noopener noreferrer">Ver</a></p></div>
  <div className="stepper"><button type="button" aria-label="Quitar un rollo" disabled={q.rolls<=q.suggestedRolls} onClick={()=>update({extraRolls:q.rolls-1})}><Minus size={15}/></button><output aria-label="Rollos extra">{q.rolls}</output><button type="button" aria-label="Agregar un rollo" disabled={q.rolls>=Math.max(5,q.suggestedRolls)} onClick={()=>update({extraRolls:q.rolls+1})}><Plus size={15}/></button></div></div>}
 <div className="extra-row extra-mic"><Mic size={18}/><div className="extra-text"><Dropdown label="Micrófono" value={space.mic} items={microphones.map(m=>({value:m.id,label:m.price?`${m.name} · ${money(m.price)}`:m.name}))} onChange={v=>update({mic:v as MicrophoneId})}/>
  {q.micIncluded?<p>Tu kit cambia al de voceo, que ya trae el micrófono de mano con cable de 3 m.</p>:mic.id!=='none'&&<p>Se conecta a la entrada de micrófono del amplificador. <a href={productUrl(mic.handle)} target="_blank" rel="noopener noreferrer">Ver</a></p>}</div></div>
 <label className={`extra-row extra-check ${space.tv?'checked':''}`}><Tv size={18}/><div className="extra-text"><strong>{tvConnection.name} · {money(tvConnection.price)}</strong><p>Para usar el sonido de la tele por cable, además del Bluetooth. Trae conversor óptico a RCA, cable óptico de 5 m y cable RCA de 1,5 m. <a href={productUrl(tvConnection.handle)} target="_blank" rel="noopener noreferrer">Ver</a></p>{space.tv&&<p className="extra-hint">La tele debe tener salida óptica y estar a unos 5 m del amplificador.</p>}</div><input type="checkbox" checked={space.tv} onChange={e=>update({tv:e.target.checked})} aria-label={tvConnection.name}/></label>
 </section>;
}
function Purchase({space,update,multiple}:{space:Space;update:(p:Partial<Space>)=>void;multiple:boolean}) {
 const c=calculate(space),q=quote(space),kit=q.kit;
 if(!c.valid)return null;
 if(!kit)return <article className="purchase custom"><div><h3>{multiple?`${space.name}: proyecto a medida`:'Proyecto a medida'}</h3><p>Unos {c.needed} parlantes para {number(c.area)} m². Te lo cotizamos por WhatsApp.</p></div></article>;
 const colors=colorsOf(kit.handle),color=colors.includes(space.color)?space.color:colors[0],installation=installedPrice(kit,space.region);
 return <article className="purchase">
 <KitPhoto space={color?{...space,color}:space} kit={kit}/>
 <div className="purchase-body">
  {multiple&&<p className="purchase-space">{space.name} · {number(c.area)} m²</p>}
  <h3>Kit de {kit.speakers} parlantes, {familyLabels[q.family].toLowerCase().replace('100v','100V')}</h3>
  <div className="purchase-options">
   {colors.length>1&&<Choice label="Color" items={colors} value={space.color} onChange={v=>update({color:v as Color})}/>}
   {q.installed!==null&&<Choice label="Opción" items={['Solo equipos','Con instalación']} value={q.withInstall?'Con instalación':'Solo equipos'} onChange={v=>update({install:v==='Con instalación'})}/>}
  </div>
  <div className="breakdown"><div><span>Kit {q.withInstall?'con instalación':'solo equipos'}</span><span>{money(q.withInstall?installation!:kit.equipment)}</span></div>
   {q.lines.map(l=><div key={l.id}><span>{l.quantity>1?`${l.quantity} × `:''}{l.name}</span><span>{money(l.price)}</span></div>)}
   <div className="breakdown-total"><span>Total</span><strong>{money(q.total)}</strong></div>
   {q.withInstall&&q.lines.length>0&&<p>La instalación publicada es del kit; la conexión de complementos se confirma al cotizar.</p>}
   {q.installed===null&&<p>{space.region!=='Otra región'?'Instalación por cotizar.':'Lo enviamos con manual y asesoría telefónica. Instalación en regiones: consultar.'}</p>}
  </div>
 </div></article>;
}
function Results({space,update}:{space:Space;update:(p:Partial<Space>)=>void}) {
 const c=calculate(space),{family,kit}=c.selected,plan=spacePlan(space,family,kit),alerts=warnings(space),roomier=roomierKit(space,family,kit);
 if(!c.valid)return <section className="results-panel"><div className="empty-result"><Ruler size={32}/><h2>Revisa las medidas</h2><p>Ingresa largo, ancho y altura mayores que cero para ver tu recomendación.</p></div></section>;
 return <section id="resultado" className="results-panel" aria-label={`Resultado de ${space.name}`}>
 <div className="result-header"><div className="eyebrow"><span className="live-dot"/> TU RESULTADO EN VIVO</div><div className="result-title"><h2>{kit?<>Necesitas <span>{kit.speakers} parlantes</span></>:<>Proyecto <span>a medida</span></>}</h2><span className="area-badge">{number(c.area)} m²</span></div>
 <p className="calculation">{kit?rangeText(space,family,kit):`Tu espacio necesita unos ${c.needed} parlantes, más que nuestros kits. Lo armamos a medida.`}</p>{roomier&&<p className="roomier">En lugares con mucho ruido, el <a href={productUrl(roomier.handle)} target="_blank" rel="noopener noreferrer">kit de {roomier.speakers} parlantes</a> te da más holgura.</p>}</div>
 {kit&&<><div className="kit-grid" data-options={c.options.length}>{c.options.map(o=><KitCard key={o.family} space={space} family={o.family} kit={o.kit} selected={o.family===family} onSelect={()=>update({family:o.family})}/>)}</div>
 {c.options.length===2&&c.options.every(o=>o.kit)&&<p className="cable-comparison">Cable estimado: económico {spacePlan(space,c.options[0]!.family,c.options[0]!.kit).cable.meters} m, línea 100V {spacePlan(space,c.options[1]!.family,c.options[1]!.kit).cable.meters} m</p>}
 {space.mount==='pared'&&<p className="comparison-note"><Info size={15}/><span>El económico lleva un cable desde el amplificador a cada parlante; el de 100V usa un solo cable para todos y tiene parlante más grande (5” contra 4”).</span></p>}</>}
 <div className="plan-heading"><div><span className="step-number">02</span><h3>Así se distribuirían</h3></div><span>Ubicación orientativa</span></div>
 {space.mount==='pared'&&kit&&<div className="plan-selector" aria-label="Cableado del plano">{c.options.filter(o=>o.kit).map(o=><button type="button" key={o.family} aria-pressed={family===o.family} onClick={()=>update({family:o.family})}>{familyLabels[o.family]}</button>)}</div>}
 <RoomPlan key={`${space.id}-${space.mount}`} space={space} family={family} kit={kit}/>
 <div className="cable-summary"><Cable size={19}/><div><strong>Cable estimado <span>· incluye 10% adicional</span></strong>{kit?<>{plan.cable.missing===0?<p>Usarías unos {plan.cable.meters} m; el kit trae {kit.cable} m.</p>:<p>Usarías unos {plan.cable.meters} m y el kit trae {kit.cable} m: sumamos {plan.cable.rolls} {plan.cable.rolls===1?'rollo':'rollos'} de 90 m ({money(plan.cable.price)}).</p>}</>:<p>Usarías unos {plan.cable.meters} m. El cable se confirma en la cotización.</p>}</div></div>
 {alerts.length>0&&<div className="alerts">{alerts.map(a=><p key={a}><Info size={15}/><span>{a}</span></p>)}</div>}
 <Extras space={space} update={update}/>
 {kit&&c.extra.length>0&&<details className="alternatives"><summary>También puedes mirar <span>{c.extra.length} alternativas</span></summary><div className="alternative-list">{c.extra.map(k=><div key={k.handle}><div><h4>{k.name}</h4><p>Equipos {money(k.equipment)}{space.region!=='Otra región'?installedPrice(k,space.region)===null?' · Instalación: por cotizar':` · Con instalación ${money(installedPrice(k,space.region)!)}`:''}</p>{k.handle.includes('inalambrico')?<p>Sin cable de audio; cada parlante necesita un enchufe.</p>:k.cable===0?<p>Cable incluido: consultar en homeav.cl.</p>:null}</div><a aria-label={`Ver ${k.name}`} href={productUrl(k.handle)} target="_blank" rel="noopener noreferrer"><ExternalLink size={17}/></a></div>)}</div></details>}
 </section>;
}
export default function Calculator(){
 const [spaces,setSpaces]=useState<Space[]>([newSpace(1)]),[active,setActive]=useState(1),[copied,setCopied]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 const space=spaces.find(s=>s.id===active)??spaces[0]!;
 const updateSpace=(id:number,patch:Partial<Space>)=>setSpaces(prev=>prev.map(s=>s.id===id?{...s,...patch}:s)),update=(patch:Partial<Space>)=>updateSpace(space.id,patch);
 const addSpace=()=>{const id=Math.max(...spaces.map(s=>s.id))+1;setSpaces(prev=>[...prev,newSpace(id)]);setActive(id);};
 const valid=spaces.every(s=>calculate(s).valid);
 const totals=spaces.reduce((t,s)=>{const c=calculate(s),q=quote(s);return {speakers:t.speakers+(q.kit?.speakers??c.needed),area:t.area+c.area,total:t.total+q.total,custom:t.custom||!q.kit};},{speakers:0,area:0,total:0,custom:false}),buy=valid?cartUrl(spaces):null;
 const copy=async()=>{try{await navigator.clipboard.writeText(summary(spaces));setCopied(true);}catch{const text=document.createElement('textarea');text.value=summary(spaces);document.body.appendChild(text);text.select();const ok=document.execCommand('copy');text.remove();setCopied(ok);}};
 return <><header className="site-header"><div className="header-inner"><a href="https://homeav.cl" aria-label="Home AV, ir a la tienda" target="_blank" rel="noopener noreferrer"><div className="logo-crop"><img src={logo.url} alt="Home AV" fetchPriority="high"/></div></a><div className="header-right"><span>SONORIZACIÓN DE ESPACIOS</span><a href="https://homeav.cl" target="_blank" rel="noopener noreferrer">Ir a homeav.cl <ArrowRight size={15}/></a></div></div></header>
 <main className="page-container">
 <section className="intro"><div className="eyebrow"><span className="eyebrow-line"/> CALCULADORA DE SONORIZACIÓN HOME AV</div><h1>¿Cuántos parlantes necesita tu local?</h1><p>Descubre cuántos parlantes necesita tu espacio,<br className="desktop-break"/> qué kit te sirve y dónde instalarlos.</p><a className="mobile-start" href="#calculadora">Describe tu espacio <ArrowDown size={15}/></a></section>
 <div className="workspace-bar" id="calculadora"><div className="space-tabs" role="tablist" aria-label="Tus espacios">{spaces.map((s,i)=><button role="tab" type="button" key={s.id} aria-selected={s.id===space.id} onClick={()=>setActive(s.id)}><span className="tab-index">{String(i+1).padStart(2,'0')}</span>{s.name||`Espacio ${i+1}`}</button>)}</div><button className="add-space" type="button" onClick={addSpace} disabled={spaces.length>=4||!ready}><Plus size={16}/><span>Agregar otro espacio</span></button></div>
 {spaces.length>1&&<div className="space-management"><span>{spaces.length} de 4 espacios · Cada uno tiene su propio kit.</span><button type="button" onClick={()=>{setSpaces(prev=>prev.filter(s=>s.id!==space.id));setActive(spaces.find(s=>s.id!==space.id)!.id);}}><Trash2 size={14}/> Eliminar este espacio</button></div>}
 <div className="calculator-layout"><SpaceForm space={space} update={update} multiple={spaces.length>1}/><Results space={space} update={update}/></div>
 <section className="final-summary" id="compra"><div className="summary-top"><div className="summary-icon"><Speaker size={23}/></div><div><h2>{spaces.length===1?'Tu kit':'Tus kits'}</h2></div></div>
 {spaces.map(s=><Purchase key={s.id} space={s} update={p=>updateSpace(s.id,p)} multiple={spaces.length>1}/>)}
 <div className="summary-bottom"><div className="summary-totals"><span>{totals.speakers} parlantes · {number(totals.area)} m² en total</span>{valid?<strong>{totals.custom?'Proyecto a medida':money(totals.total)}<small>{totals.custom?'Cotización personalizada':'IVA incluido. El envío se calcula en la tienda.'}</small></strong>:<strong>Revisa las medidas de tus espacios</strong>}</div><div className="summary-cta">{buy&&<a className="buy-button" href={buy} target="_blank" rel="noopener noreferrer"><ShoppingCart size={19}/>Comprar en homeav.cl</a>}<a className={`whatsapp-button ${!valid?'disabled-link':''}`} aria-disabled={!valid} href={valid?`https://wa.me/56976972716?text=${encodeURIComponent(summary(spaces))}`:undefined} target="_blank" rel="noopener noreferrer"><MessageCircle size={20}/>Cotizar por WhatsApp <ArrowRight size={17}/></a><button className="copy-button" type="button" onClick={copy} disabled={!valid}>{copied?<CheckCircle2 size={16}/>:<Copy size={16}/>} {copied?'Resumen copiado':'Copiar resumen'}</button><span role="status" className="sr-only">{copied?'Resumen copiado al portapapeles':''}</span></div></div>
 {spaces.length>1&&<p className="zones-note"><Info size={15}/>Un técnico puede unir los espacios en un solo amplificador con zonas; el total puede variar.</p>}</section>
 </main><footer className="site-footer"><div><div className="footer-brand">HOME AV <span>Sonido para tu espacio.</span></div><p>Cálculo orientativo. Un técnico de Home AV confirma cantidad y ubicación. No incluye canalización, se cotiza aparte. Precios con IVA de referencia al 26-12-2026; vale el precio publicado en homeav.cl.</p><a href="mailto:contacto@homeav.cl">contacto@homeav.cl <ArrowRight size={14}/></a></div></footer>
 <div className="mobile-dock">{valid&&<a className="dock-result" href="#compra">{totals.speakers} parlantes · {totals.custom?'a medida':money(totals.total)} <ArrowDown size={13}/></a>}<a className={`whatsapp-button ${!valid?'disabled-link':''}`} aria-disabled={!valid} href={valid?`https://wa.me/56976972716?text=${encodeURIComponent(summary(spaces))}`:undefined} target="_blank" rel="noopener noreferrer"><MessageCircle size={20}/>Cotizar por WhatsApp <ArrowRight size={17}/></a></div></>;
}
