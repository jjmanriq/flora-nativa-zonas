# Parche 5.9: catálogo U. de Concepción como fuente principal (2026-12-06)

Base: www de la app 5.8 (rama claude/project-thread-oxbedd, apk-58/). Copiar `www/*` encima de assets/public.

## Archivos (en www/)
1. catalogo.js (NUEVO, 5,6 MB). Se carga después de glosario.js y antes de udec.js. Contiene:
   - window.UCAT[id]: todo lo del catálogo por especie (n nombre con autor, cl clase, or orden, fa familia, h hábito, o origen, r regiones, i islas, a altura [min,max], p países, s nombres antiguos, c nombres comunes, no notas, u url, ss subespecies/variedades con sus propios datos, l = nombre UdeC cuando el catálogo la incluye en otra especie).
   - window.UFUERA[id]: especies de la app que el catálogo no trae ('j' jardín/introducida, 'n' nativa).
   - Cambios a SP, COMUNES, DIST, ETQ, ZONA, CAT, RASGOS y reemplazo completo de GEN, FAM y FAM_CI.
   - window.UDEC_NUEVAS: tipo/cuánto vive/vivaz de las especies nuevas.
2. udec.js: una línea nueva tras `W.UDEC = {...}`: `Object.assign(W.UDEC, W.UDEC_NUEVAS || {});`
3. index.html: `<script src="catalogo.js">` antes de udec.js.
4. app.js: bloque «Catálogo U. de Concepción» y Subespecies en la ficha (ucatHTML), autor junto al nombre, nombres comunes vacíos se ocultan (comunes0), campos vacíos de la ficha técnica se ocultan, «A simple vista» solo si hay rasgos, puntos clave sin «diez» vacío.
5. app.css: estilos .au .lbls .usub .ufuera.

## Números
- 6.189 especies (2.596 + 3.593 nuevas), 1.492 géneros (505 nuevos, 20 quedaron vacíos y se quitaron), 229 familias (26 nuevas, 2 vacías quitadas).
- Manda la UdeC: 75 renombradas (nombre viejo queda en «sinonimo»), 32 cambian de familia, 369 cambian de origen, 1.340 regiones y 1.465 alturas corregidas, 476 con nombres comunes agregados, 24 con categoría de amenaza (RCE, fuente M).
- 905 especies de la app fuera del catálogo (866 introducidas/jardín, 39 nativas o grupos): se marcan en la ficha.

## Prueba
Playwright (scripts/t59.js) sobre todas las fichas nuevas (muestra 1 de 15 y luego todas), 400 géneros, 229 familias y pantallas principales: sin errores.

## Para el reconocimiento
- ids_nuevas_recow_y_recon.txt: las 3.593 nuevas son silvestres → van en RECOW y en RECON.
- fotos_nuevas.csv (id_especie,url,licencia,observacion): iNat S3 medium, observaciones grado investigación en el recuadro de Chile, máx. 45 por especie.

## Lo que no se pudo sin el PC
Fotos y mapas del sitio catalogoplantas.udec.cl (bloqueado desde la nube) y cotejo con el PDF de Gayana.
