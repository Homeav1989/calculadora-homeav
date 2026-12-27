export type Family = 'economico' | '100v' | 'microfono' | 'cielo' | 'colgante' | 'jardinera';
export interface Kit { speakers: number; handle: string; equipment: number; installed: number | null; range: string; cable: number; zones: number; name?: string }
type Row = [number, string, number, number | null, string, number, number];
const rows: Record<Family, Row[]> = {
 economico: [[2,'kit-musica-ambiental-2-parlantes',199990,279990,'50 a 100',100,1],[4,'kit-de-musica-ambiental-4-parlantes-sin-instalacion',279990,400000,'100 a 150',100,1],[6,'kit-de-musica-ambiental-6-parlantes-sin-instalacion',499990,699990,'216 a 294',200,4],[8,'kit-de-musica-ambiental-8-parlantes-sin-instalacion',649990,849990,'290 a 400',200,4]],
 '100v': [[2,'kit-musica-ambiental-2-parlantes-exterior',280000,360000,'50 a 100',100,2],[4,'set-musica-ambiental-4-parlantes-exterior',449990,550000,'100 a 150',100,2],[6,'kit-musica-ambiental-6-parlantes-reforzado',649990,849990,'216 a 300',200,1],[8,'kit-musica-ambiental-8-parlantes-reforzado',889990,1089990,'288 a 400',200,1],[10,'kit-de-audio-10-parlantes',989990,1199990,'500 a 600',180,1]],
 microfono: [[4,'kit-de-voceo-4-parlantes',304990,425000,'100 a 150',100,1],[6,'kit-de-voceo-6-parlantes',529990,724990,'216 a 294',200,4],[8,'kit-de-voceo-8-parlantes',674990,874990,'290 a 400',200,4]],
 cielo: [[4,'kit-musica-ambiental-4-parlantes-cielo',269990,389990,'80 a 120',90,1],[6,'kit-musica-ambiental-6-parlantes-cielo',499990,659990,'hasta 180',180,1],[8,'kit-musica-ambiental-8-parlantes-cielo',599990,779990,'hasta 240',180,1],[10,'kit-musica-ambiental-10-parlantes-cielo',689990,889990,'hasta 300',180,1]],
 colgante: [[4,'kit-4-parlantes-ambientales-colgantes',549990,641990,'hasta 150',90,1],[6,'kit-6-parlantes-ambientales-colgantes',709990,869990,'hasta 290',180,1],[8,'kit-8-parlantes-ambientales-colgantes',949990,1081990,'hasta 400',180,1]],
 jardinera: [[4,'kit-4-parlantes-jardinera-exterior',729980,null,'hasta 150',180,4],[6,'kit-6-parlantes-jardinera-exterior',969980,null,'hasta 294',180,4]],
};
export const kits = Object.fromEntries(Object.entries(rows).map(([family, data]) => [family, data.map(([speakers,handle,equipment,installed,range,cable,zones]) => ({speakers,handle,equipment,installed,range,cable,zones}))])) as Record<Family, Kit[]>;
export const alternatives: Kit[] = [
 {name:'Mixto exterior · 2 jardineras + 2 murales',speakers:4,handle:'kit-exterior-2-parlantes-jardinera-2-murales',equipment:619960,installed:null,range:'hasta 150',cable:180,zones:4},
 {name:'Más graves · 2 parlantes + subwoofer',speakers:2,handle:'set-musica-2-1-ambiental-retail',equipment:599990,installed:679990,range:'hasta 140',cable:0,zones:1},
 {name:'Más graves · 4 parlantes + subwoofer',speakers:4,handle:'kit-musica-4-1-ambiental-retail-250-w',equipment:699990,installed:819990,range:'hasta 160',cable:0,zones:1},
 {name:'Inalámbrico · 4 parlantes',speakers:4,handle:'kit-musica-ambiental-4-parlantes-inalambrico-novik',equipment:299990,installed:404990,range:'hasta 150',cable:0,zones:1},
];
export const ROLL_PRICE = 29990;
export const ROLL_METERS = 90;
export const productUrl = (handle: string) => `https://homeav.cl/products/${handle}?utm_source=calculadora&utm_medium=app&utm_campaign=calculadora-sonorizacion`;

export const microphones = [
 {id:'none',name:'Sin micrófono',handle:'',price:0},
 {id:'hand',name:'De mano con cable, para avisos',handle:'microfono-de-mano-fiddler-con-cable-4-mts',price:14990},
 {id:'desk',name:'De mesa, cuello de ganso Novik FNK10',handle:'microfono-cuello-de-ganso-condensador-novik-fnk10',price:42990},
 {id:'mini',name:'Inalámbrico de mano SKP Mini I',handle:'microfono-inalambrico-profesional-skp-mini-i',price:76990},
 {id:'double',name:'Doble inalámbrico SKP UHF 300D',handle:'microfono-doble-inalambrico-skp-uhf-300d',price:140000},
 {id:'pro',name:'Inalámbrico SKP UHF 700 Pro',handle:'kit-microfono-inalambrico-skp-uhf-700pro',price:179990},
] as const;
export type MicrophoneId = typeof microphones[number]['id'];
export const tvConnection = {name:'Conectar la tele por cable',handle:'conversor-audio-digital-analogo-optico-rca',price:24990};
export const cableRoll = {name:'Rollo de cable de 90 m',handle:'rollo-cable-parlante-2x16-awg-90-mts',price:ROLL_PRICE};
export const cleanProductUrl = (handle:string) => `https://homeav.cl/products/${handle}`;
