// Reclasificación 2026-11-28 (pedido de Jorge): «tipo de especie» inclusivo y sin límites rígidos, y la flor
// por número de piezas (de a 3, 4 o 5) y forma. Se carga después de datos.js y corrige CAT, RASGOS y PREG.
(function () {
  const W = window;
  // Tipos de especie: cada uno abre su lámina del glosario (g = término).
  W.TIPOS = [
    { id: 'arbol', n: 'Árbol', g: 'árbol' },
    { id: 'arbusto', n: 'Arbusto', g: 'arbusto' },
    { id: 'mata', n: 'Mata', g: 'mata' },
    { id: 'hierba', n: 'Hierba', g: 'hierba' },
    { id: 'trepadora', n: 'Trepadora', g: 'trepadora' },
    { id: 'rastrera', n: 'Rastrera', g: 'rastrera' },
    { id: 'cojin', n: 'En cojín', g: 'en cojín' },
    { id: 'roseta', n: 'Roseta', g: 'roseta' },
    { id: 'pasto', n: 'Pasto o junco', g: 'pasto o junco' },
    { id: 'cana', n: 'Caña', g: 'caña' },
    { id: 'suculenta', n: 'Suculenta', g: 'suculenta' },
    { id: 'cactus', n: 'Cactus', g: 'cactus' },
    { id: 'acuatica', n: 'Acuática', g: 'acuática' },
    { id: 'epifita', n: 'Sobre otra planta', g: 'epífita' },
    { id: 'parasita', n: 'Parásita', g: 'parásita' },
    { id: 'conifera', n: 'Conífera', g: 'conífera' },
    { id: 'helecho', n: 'Helecho o pariente', g: 'helecho' },
    { id: 'hongo', n: 'Hongo o liquen', g: 'hongo' }
  ];
  const add = (ids, t) => ids.forEach((id) => { const c = W.CAT[id]; if (c && !c.tipos.includes(t)) c.tipos.push(t); });
  const set = (ids, l) => ids.forEach((id) => { if (W.CAT[id]) W.CAT[id].tipos = l.slice(); });
  set(['misodendrum-punctulatum'], ['parasita']);
  add(['pilgerodendron-uviferum', 'podocarpus-nubigenus', 'lepidothamnus-fonkii'], 'conifera');
  add(['hippuris-vulgaris', 'schoenoplectus-californicus'], 'acuatica');
  add(['hymenophyllum-secundum'], 'epifita');
  add(['plantago-barbata', 'taraxacum-gilliesii', 'taraxacum-officinale', 'hypochaeris-incana', 'armeria-maritima', 'primula-magellanica',
    'pinguicula-antarctica', 'drosera-uniflora', 'perezia-recurvata', 'perezia-magellanica', 'leucheria-hahnii', 'chloraea-magellanica'], 'roseta');
  add(['micromeria-darwinii', 'junellia-odonellii', 'nassauvia-glomerulosa', 'gutierrezia-baccharoides', 'baccharis-magellanica',
    'gaultheria-pumila', 'lebetanthus-myrsinites', 'myrteola-nummularia', 'empetrum-rubrum', 'senecio-patagonicus'], 'mata');
  add(['astelia-pumila'], 'pasto');

  // Flor: número de piezas de color (o de tépalos) y forma.
  const N_DE = { '3o6': ['6'], '4': ['4'], '5': ['5'], muchas: ['mas'], cabezuela: ['mas'], mariposa: ['5'], labio: [], sinpetalos: ['0'] };
  const F_DE = { '3o6': ['estrella'], '4': ['estrella'], '5': ['estrella'], muchas: ['estrella'], cabezuela: ['cabezuela'], mariposa: ['mariposa'], labio: ['labio'], sinpetalos: ['sinpetalos'] };
  const N_OVR = {
    calafate: ['6', 'mas'], chelia: ['6', 'mas'], enano: ['6', 'mas'], 'philesia-magellanica': ['3', '6'],
    'embothrium-coccineum': ['4'], 'anemone-multifida': ['5', '6', 'mas'], 'caltha-sagittata': ['5', 'mas'], 'caltha-appendiculata': ['5', 'mas'],
    'hamadryas-magellanica': ['5', 'mas'], 'armeria-maritima': ['5'], 'valeriana-carnosa': ['5'], 'valeriana-clarionifolia': ['5'],
    'valeriana-lapathifolia': ['5'], 'valeriana-magellanica': ['5'], 'pinguicula-antarctica': ['5'], 'euphrasia-antarctica': ['5'],
    'micromeria-darwinii': ['5'], 'ourisia-ruellioides': ['5'], 'marsippospermum-grandiflorum': ['6'], 'juncus-scheuchzerioides': ['0', '6'],
    'rostkovia-magellanica': ['0', '6'], 'astelia-pumila': ['6']
  };
  ['chloraea-magellanica', 'gavilea-lutea', 'codonorchis-lessonii', 'gavilea-littoralis', 'chloraea-alpina', 'chloraea-gaudichaudii', 'chloraea-leptopetala',
    'gavilea-araucana', 'gavilea-chica', 'gavilea-glandulifera', 'gavilea-kingii', 'gavilea-supralabellata'].forEach((id) => (N_OVR[id] = ['6']));
  const F_OVR = {
    'embothrium-coccineum': ['tubo'], 'fuchsia-magellanica': ['tubo'], 'desfontainia-spinosa': ['tubo'], 'philesia-magellanica': ['campana'],
    'gaultheria-mucronata': ['campana'], 'gaultheria-pumila': ['campana'], 'gaultheria-antarctica': ['campana'], 'lebetanthus-myrsinites': ['campana'],
    'luzuriaga-marginata': ['estrella'], 'juncus-scheuchzerioides': ['sinpetalos'], 'rostkovia-magellanica': ['sinpetalos'], 'marsippospermum-grandiflorum': ['sinpetalos']
  };
  for (const [id, r] of Object.entries(W.RASGOS)) {
    const old = r.flor_forma || [];
    if (!r.flor_n) r.flor_n = N_OVR[id] || [...new Set(old.flatMap((v) => N_DE[v] || []))];
    r.flor_forma = F_OVR[id] || [...new Set(old.flatMap((v) => F_DE[v] || [v]))];
  }
  // Preguntas a simple vista: cada opción con su lámina del glosario (g).
  W.PREG = [
    { k: 'espinas', q: '¿Tiene espinas?', o: [['si', 'Sí, tiene espinas', 'espina'], ['no', 'No tiene', null]] },
    { k: 'hoja_tipo', q: '¿La hoja es una sola lámina o está dividida en hojitas?', o: [['simple', 'Una sola lámina (simple)', 'hoja simple'], ['compuesta', 'Dividida en hojitas (compuesta)', 'hoja compuesta']] },
    { k: 'hoja_disp', q: '¿Cómo salen las hojas en la rama?', o: [['alterna', 'De a una, alternadas (alterna)', 'alterna'], ['opuesta', 'De a dos, una frente a otra (opuesta)', 'opuesta'], ['grupitos', 'En grupitos desde un punto (fascículo)', 'fascículo']] },
    { k: 'hoja_borde', q: '¿Cómo es el borde de la hoja?', o: [['liso', 'Liso, sin dientes (entero)', 'entero'], ['dentado', 'Con dientes, ondas o espinitas', 'dentado']] },
    { k: 'hoja_tam', q: '¿Qué largo tiene la hoja?', o: [['chica', 'Menos de 2 cm (una uña)', null], ['mediana', 'De 2 a 5 cm (un dedo)', null], ['grande', 'Más de 5 cm', null]] },
    { k: 'flor_n', q: '¿Cuántos pétalos tiene la flor?', ayuda: 'Cuenta las piezas de color. Si hay dos vueltas de 3 iguales, son 6. De a 3 o 6 suele ser monocotiledónea (lirios, orquídeas); de a 4 o 5, dicotiledónea (fucsia, rosa). Hay excepciones, como el calafate.',
      o: [['3', '3', 'flor de a 3'], ['4', '4', 'flor de a 4'], ['5', '5', 'flor de a 5'], ['6', '6', 'tépalo'], ['mas', 'Más de 6', 'flor de muchas piezas'], ['0', 'No se ven pétalos', 'perigonio']] },
    { k: 'flor_forma', q: '¿Qué forma tiene la flor?', o: [['estrella', 'Abierta, pareja como estrella', 'actinomorfa'], ['campana', 'Campana', 'acampanada'], ['tubo', 'Tubo largo', 'tubular'],
      ['mariposa', 'Como mariposa', 'flor amariposada'], ['labio', 'Con un labio', 'flor labiada'], ['cabezuela', 'Muchas florcitas juntas, como margarita', 'cabezuela'], ['sinpetalos', 'Sin pétalos visibles', 'perigonio']] }
  ];
})();

// Tipos de especie condensados (2026-11-28, plan «interfaz simple»): 7 de Pumahuida + 5 que no caben sin forzar.
// Conífera pasa a la hoja (aguja o escama) y roseta a «cómo salen las hojas»: sus especies quedan en árbol, arbusto o hierba.
(function () {
  const W = window;
  W.TIPOS = [
    { id: 'arbol', n: 'Árbol', g: 'árbol', img: 'img/tipos/arbol.webp' },
    { id: 'arbusto', n: 'Arbusto o mata', g: 'arbusto', img: 'img/tipos/arbusto.webp' },
    { id: 'hierba', n: 'Hierba', g: 'hierba', img: 'img/tipos/hierba.webp' },
    { id: 'bulbo', n: 'Hierba con bulbo', g: 'bulbo', img: 'img/tipos/bulbo.webp' },
    { id: 'trepadora', n: 'Trepadora', g: 'trepadora', img: 'img/tipos/trepadora.webp' },
    { id: 'cactus', n: 'Cactus, chagual o suculenta', g: 'cactus', img: 'img/tipos/cactus.webp' },
    { id: 'pasto', n: 'Pasto, junco o caña', g: 'pasto o junco', img: 'img/tipos/pasto.webp' },
    { id: 'suelo', n: 'Pegada al suelo (cojín o rastrera)', g: 'en cojín', img: 'img/tipos/suelo.webp' },
    { id: 'helecho', n: 'Helecho', g: 'helecho', img: 'img/tipos/helecho.webp' },
    { id: 'acuatica', n: 'Acuática', g: 'acuática', img: 'img/tipos/acuatica.webp' },
    { id: 'sobre', n: 'Sobre otra planta', g: 'epífita', img: 'img/tipos/sobre.webp' },
    { id: 'hongo', n: 'Hongo o liquen', g: 'hongo', img: 'img/tipos/hongo.webp' }
  ];
  W.TIPO_DE = { mata: 'arbusto', rastrera: 'suelo', cojin: 'suelo', roseta: 'hierba', cana: 'pasto', suculenta: 'cactus', cactus: 'cactus',
    epifita: 'sobre', parasita: 'sobre', conifera: null };
  for (const [id, c] of Object.entries(W.CAT)) {
    const t = new Set();
    c.tipos.forEach((x) => { const y = x in W.TIPO_DE ? W.TIPO_DE[x] : x; if (y) t.add(y); });
    if (c.tipos.includes('conifera') && !t.has('arbol') && !t.has('arbusto')) t.add('arbol');
    c.tipos = [...t];
  }
  const BULBO = ['orchidaceae', 'iridaceae', 'amaryllidaceae'];
  for (const [id, s] of Object.entries(W.SP)) {
    if (!W.CAT[id]) continue;
    if (BULBO.includes(s.familia) || ['alstroemeria-patagonica', 'oxalis-enneaphylla', 'oxalis-laciniata'].includes(id)) {
      if (!W.CAT[id].tipos.includes('bulbo')) W.CAT[id].tipos.push('bulbo');
    }
  }
  // 8 colores (el negro del dibujo pasa a «café o granate»: no hay flores nativas negras).
  W.COLORES = [
    { id: 'blanco', n: 'Blanco', c: '#ffffff' }, { id: 'amarillo', n: 'Amarillo', c: '#f2c230' }, { id: 'naranja', n: 'Naranja', c: '#ec8a2c' },
    { id: 'rojo', n: 'Rojo', c: '#c8352e' }, { id: 'rosado', n: 'Rosado o lila', c: '#d98bc4' }, { id: 'azul', n: 'Azul o morado', c: '#5b5fc7' },
    { id: 'verde', n: 'Verde', c: '#8fae6a' }, { id: 'cafe', n: 'Café o granate', c: '#6b2e2e' }
  ];
})();
