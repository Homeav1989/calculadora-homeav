/** Canal desde el que llegó la persona: se lee de ?utm_source=instagram en el link de la calculadora. */
export const CANALES = ['instagram','facebook','tiktok','whatsapp','linkedin','youtube','google','homeav'];
export function canalDe(search:string):string {
 const value=new URLSearchParams(search).get('utm_source')?.toLowerCase()??'';
 return CANALES.includes(value)?value:'calculadora';
}
export const canal = typeof window==='undefined'?'calculadora':canalDe(window.location.search);
/** Marca que ve Shopify en cada link hacia la tienda. */
export const marca = (source=canal) => `utm_source=${source}&utm_medium=calculadora&utm_campaign=calculadora-sonorizacion`;
