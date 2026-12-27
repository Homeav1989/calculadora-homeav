import { expect, it } from 'vitest';
import { canalDe, marca } from './canal';
it('Reconoce el canal del link',()=>{expect(canalDe('?utm_source=Instagram&fbclid=x')).toBe('instagram');expect(canalDe('?utm_source=facebook')).toBe('facebook');});
it('Ignora canales desconocidos o vacíos',()=>{expect(canalDe('')).toBe('calculadora');expect(canalDe('?utm_source=<x>')).toBe('calculadora');});
it('Arma la marca para Shopify',()=>{expect(marca('instagram')).toBe('utm_source=instagram&utm_medium=calculadora&utm_campaign=calculadora-sonorizacion');});
