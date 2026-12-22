# Parche 5.9 v3 (final de este hilo), 2026-12-07

Reemplaza v1 y v2. Base: www de la 5.8.
1. www/: app.js, app.css, udec.js, index.html, pisos.js, datos.js.gz (descomprimir) + catalogo.js.gz (descomprimir a www/catalogo.js). SHA256 en SHA256_v3.txt.
2. Imágenes del sitio UdeC: ../udec-liviano/liviano01.zip.part* y liviano02.zip.part* (cat en orden → zip; SHA en udec-liviano/sha256.txt). Descomprimir todas las .webp en www/img/udec/ (11.002 archivos, 471 MB: 5.555 fotos 800 px y 5.447 mapas). Pesan mucho para la APK: lo ideal es que vayan en los paquetes de zona como las demás fotos (PH con f0). Si las paquetes, pon f0 en las entradas fuente:'udec' de PH (las crea el final de catalogo.js) y deja los mapas (UMAPA) dentro de la APK (87 MB) o también en paquetes: la fila «Mapa» se oculta sola si la imagen no está.
3. udec_archivos.csv: id_especie,archivo,tipo(foto|mapa),orden. 3.106 especies con foto UdeC (1.722 nuevas), 5.062 con mapa. Muchas fotos UdeC son de ejemplares de herbario (Herbario CONC): sirven poco para entrenar; úsalas para entrenar solo si mejora la medición.
4. Nombres: 61 alias (alias.json, id_app → id_catálogo). Suma esas clases del reconocimiento a su especie del catálogo.
5. Cotejo con el sitio (fichas.csv): casi idéntico al espejo; se aplicaron las diferencias (hábito, regiones, altitud, países, sinónimos, familia; 18 nombres de híbridos con ×). 9 páginas ya no existen en el sitio (8 Euphrasia y Urocarpidium mathewsii): se mantienen.
6. Prueba: Playwright sobre todas las fichas nuevas, géneros, familias y pantallas principales: sin errores. Auditoría de nombres: las 5.220 especies del catálogo muestran su nombre UdeC, sin repetidas; 908 fuera del catálogo (jardín y grupos) con su nombre de siempre y marcadas en la ficha.
7. Sin fotos de ninguna fuente quedan 494 especies nuevas.
