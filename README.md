# Calculadora de sonorización Home AV

Recomienda un kit de homeav.cl según el tipo de lugar, los m² y el montaje.

- Precios y m² de cada kit: `src/data/kits.ts`
- Fotos y variantes de Shopify: `src/data/shop.ts`
- Recargo de comunas alejadas: `REMOTE_FEE` en `src/lib/calc.ts`

Cada cambio en `main` corre las pruebas y, si pasan, publica la página en GitHub Pages.

    npm install --legacy-peer-deps
    npm run dev     # probar en el computador
    npm test        # revisar los cálculos
    npm run build   # generar la página en dist/

Este repositorio es público: no guardar aquí claves ni datos de clientes.
