// Nombres, rasgos a simple vista, detalles con lupa, distribución en Chile y glosario ampliado.
// Fuente taxonómica de referencia: Rodríguez et al. (2018), Catálogo de las plantas vasculares de Chile.

window.FAM_CI = { nothofagaceae: 'Nothofagaceae', berberidaceae: 'Berberidaceae' };

// Todos los nombres comunes (siempre se muestran entre paréntesis).
window.COMUNES = {
  lenga: ['lenga', 'roble de Tierra del Fuego'],
  nirre: ['ñirre', 'ñire'],
  coigue: ['coigüe de Magallanes', 'guindo'],
  calafate: ['calafate', 'michay'],
  chelia: ['chelia', 'michay', 'palo amarillo'],
  enano: ['calafate enano', 'uva de la cordillera', 'calafatillo']
};

// Distribución en Chile: regiones (códigos) y altitud en metros.
window.REGIONES = {
  AP: 'Arica y Parinacota', TA: 'Tarapacá', AN: 'Antofagasta', AT: 'Atacama', CO: 'Coquimbo', VA: 'Valparaíso',
  RM: 'Metropolitana', LI: "O'Higgins", ML: 'Maule', NB: 'Ñuble', BI: 'Biobío', AR: 'La Araucanía', LR: 'Los Ríos',
  LL: 'Los Lagos', AI: 'Aysén', MA: 'Magallanes'
};
window.DIST = {
  lenga: { reg: ['ML', 'NB', 'BI', 'AR', 'LR', 'LL', 'AI', 'MA'], alt: [0, 2000] },
  nirre: { reg: ['ML', 'NB', 'BI', 'AR', 'LR', 'LL', 'AI', 'MA'], alt: [0, 2000] },
  coigue: { reg: ['LR', 'LL', 'AI', 'MA'], alt: [0, 1200] },
  calafate: { reg: ['ML', 'NB', 'BI', 'AR', 'LR', 'LL', 'AI', 'MA'], alt: [0, 2000] },
  chelia: { reg: ['LR', 'LL', 'AI', 'MA'], alt: [0, 900] },
  enano: { reg: ['CO', 'VA', 'RM', 'LI', 'ML', 'NB', 'BI', 'AR', 'LR', 'LL', 'AI', 'MA'], alt: [0, 3500] }
};
// Región aproximada según latitud (sin señal). Cerca de los límites puede fallar: se usa con tolerancia de 1 región.
window.regionPorLat = function (lat) {
  const T = [[-19, 'AP'], [-21.6, 'TA'], [-26, 'AN'], [-29.3, 'AT'], [-32.2, 'CO'], [-33.0, 'VA'], [-34.0, 'RM'], [-35.0, 'LI'],
    [-36.2, 'ML'], [-37.2, 'NB'], [-38.5, 'BI'], [-39.6, 'AR'], [-40.5, 'LR'], [-43.8, 'LL'], [-49.0, 'AI'], [-90, 'MA']];
  for (const [l, r] of T) if (lat > l) return r;
  return 'MA';
};
window.ORDEN_REG = ['AP', 'TA', 'AN', 'AT', 'CO', 'VA', 'RM', 'LI', 'ML', 'NB', 'BI', 'AR', 'LR', 'LL', 'AI', 'MA'];

// Rasgos que se ven a simple vista: sirven de filtro y para las preguntas inteligentes.
window.PREG = [
  { k: 'espinas', q: '¿Tiene espinas?', o: [['si', 'Sí, tiene espinas'], ['no', 'No tiene']] },
  { k: 'hoja_tipo', q: '¿La hoja es una sola lámina o está dividida en hojitas?', o: [['simple', 'Una sola lámina (simple)'], ['compuesta', 'Dividida en hojitas (compuesta)']] },
  { k: 'hoja_disp', q: '¿Cómo salen las hojas en la rama?', o: [['alterna', 'De a una, alternadas (alterna)'], ['opuesta', 'De a dos, una frente a otra (opuesta)'], ['grupitos', 'En grupitos desde un punto (fascículo)']] },
  { k: 'hoja_borde', q: '¿Cómo es el borde de la hoja?', o: [['liso', 'Liso, sin dientes (entero)'], ['dentado', 'Con dientes, ondas o espinitas']] },
  { k: 'hoja_tam', q: '¿Qué largo tiene la hoja?', o: [['chica', 'Menos de 2 cm (una uña)'], ['mediana', 'De 2 a 5 cm (un dedo)'], ['grande', 'Más de 5 cm']] },
  { k: 'flor_forma', q: '¿Cómo es la flor?', o: [['3o6', '3 o 6 partes'], ['4', '4 pétalos'], ['5', '5 pétalos'], ['muchas', 'Muchos pétalos'], ['cabezuela', 'Cabezuela de muchas florcitas'], ['mariposa', 'Como mariposa'], ['labio', 'Con un labio'], ['sinpetalos', 'Sin pétalos visibles']] }
];
window.RASGOS = {
  lenga: { espinas: ['no'], hoja_tipo: ['simple'], hoja_disp: ['alterna'], hoja_borde: ['dentado'], hoja_tam: ['mediana'], flor_forma: ['sinpetalos'] },
  nirre: { espinas: ['no'], hoja_tipo: ['simple'], hoja_disp: ['alterna'], hoja_borde: ['dentado'], hoja_tam: ['chica', 'mediana'], flor_forma: ['sinpetalos'] },
  coigue: { espinas: ['no'], hoja_tipo: ['simple'], hoja_disp: ['alterna'], hoja_borde: ['dentado'], hoja_tam: ['chica', 'mediana'], flor_forma: ['sinpetalos'] },
  calafate: { espinas: ['si'], hoja_tipo: ['simple'], hoja_disp: ['grupitos'], hoja_borde: ['liso'], hoja_tam: ['chica'], flor_forma: ['3o6'] },
  chelia: { espinas: ['si'], hoja_tipo: ['simple'], hoja_disp: ['grupitos'], hoja_borde: ['dentado'], hoja_tam: ['mediana'], flor_forma: ['3o6'] },
  enano: { espinas: ['si'], hoja_tipo: ['simple'], hoja_disp: ['grupitos'], hoja_borde: ['liso'], hoja_tam: ['chica'], flor_forma: ['3o6'] }
};

// Detalles que necesitan lupa: van en la ficha para confirmar, no como filtro.
const LUPA_NOTHO = [
  ['Sexo de las flores', 'Flores [unisexuales]: masculinas y femeninas separadas, en la misma planta.'],
  ['Pétalos y sépalos', 'No tiene pétalos. Solo una envoltura chica en forma de campanita ([perigonio]).'],
  ['Estambres', 'Las flores masculinas tienen muchos [estambres] (8 a 40 según la especie), que cuelgan para que el viento lleve el polen.'],
  ['Ovario', 'Las flores femeninas van de a 3 dentro de una [cúpula]; el [ovario] queda bajo la envoltura ([ovario ínfero]).'],
  ['Simetría', 'Radial ([actinomorfa]).']
];
const LUPA_BERB = [
  ['Partes de la flor', 'En múltiplos de 3. 6 a 9 [sépalos] amarillos que parecen pétalos, en 2 o 3 vueltas, y 6 [pétalos] más chicos, cada uno con 2 glándulas de néctar en la base.'],
  ['Estambres', '6 [estambres], uno frente a cada pétalo. Si los tocas con una ramita, se doblan hacia el centro.'],
  ['Ovario', '[Ovario súpero], con un [estigma] ancho y casi sin [estilo].'],
  ['Simetría', 'Radial ([actinomorfa]).']
];
window.LUPA = { lenga: LUPA_NOTHO, nirre: LUPA_NOTHO, coigue: LUPA_NOTHO, calafate: LUPA_BERB, chelia: LUPA_BERB, enano: LUPA_BERB };

// Glosario ampliado: definición larga y explicación corta (la que va entre paréntesis la primera vez en cada pantalla).
Object.assign(window.GLOS, {
  'opuesta': 'Dos hojas por nudo, una frente a la otra.',
  'simple': 'Hoja de una sola lámina, aunque tenga dientes o lóbulos.',
  'compuesta': 'Hoja dividida en varias hojitas (folíolos) que salen de un mismo eje.',
  'pinnada': 'Hoja compuesta con las hojitas a ambos lados de un eje, como una pluma.',
  'paripinnada': 'Hoja pinnada que termina en un par de hojitas: el total de hojitas es par.',
  'imparipinnada': 'Hoja pinnada que termina en una sola hojita en la punta: el total es impar.',
  'pecíolo': 'Tallito que une la hoja con la rama.',
  'entero': 'Borde de la hoja liso, sin dientes.',
  'sépalos': 'Piezas externas de la flor, casi siempre verdes, que la protegen cuando es botón.',
  'pétalos': 'Piezas de la flor, casi siempre de color, que van por dentro de los sépalos.',
  'tépalos': 'Piezas de la flor cuando sépalos y pétalos son iguales y no se distinguen (como en los lirios).',
  'perigonio': 'Envoltura de la flor cuando no hay pétalos y sépalos separados.',
  'estambres': 'Partes masculinas de la flor: un hilito con una cabecita (antera) que produce el polen.',
  'ovario': 'Parte femenina de la flor que, al madurar, se transforma en el fruto con las semillas.',
  'ovario súpero': 'El ovario queda encima de la base de la flor, a la vista en el centro.',
  'ovario ínfero': 'El ovario queda debajo de donde nacen las otras piezas de la flor, como un bultito bajo la flor.',
  'estilo': 'Cuello delgado que une el ovario con el estigma.',
  'estigma': 'Punta pegajosa de la parte femenina, donde se pega el polen.',
  'unisexuales': 'Flores que tienen solo partes masculinas o solo femeninas.',
  'actinomorfa': 'Flor de simetría radial: se puede partir en mitades iguales por varios lados, como una estrella.',
  'cabezuela': 'Muchas florcitas apretadas que parecen una sola flor, como la margarita.',
  'crenado': 'Borde con dientes redondeados, como festones.',
  'espinoso': 'Borde con dientes que terminan en espina, como el acebo.',
  'umbela': 'Flores con tallitos del mismo largo que salen de un mismo punto, como las varillas de un paraguas.'
});
window.GLOS_CORTO = {
  'alterna': 'de a una, alternadas', 'opuesta': 'de a dos, enfrentadas', 'simple': 'una sola lámina', 'compuesta': 'dividida en hojitas',
  'pinnada': 'hojitas como pluma', 'paripinnada': 'termina en par', 'imparipinnada': 'termina en una hojita', 'pecíolo': 'tallito de la hoja',
  'entero': 'borde liso', 'aserrado': 'dientes finos como sierra', 'coriácea': 'gruesa, como cuero', 'caducifolio': 'bota la hoja en otoño',
  'siempreverde': 'verde todo el año', 'fascículo': 'grupito de hojas', 'espina trífida': 'espina de 3 puntas', 'baya': 'fruto carnoso',
  'bayas': 'frutos carnosos', 'pruina': 'polvillo que se sale al frotar', 'racimo': 'flores a lo largo de un eje', 'pedicelo': 'tallito de la flor',
  'cúpula': 'copa leñosa', 'nuececillas': 'frutitos secos y duros', 'farolito chino': 'planta parásita colgante', 'llao llao': 'hongo comestible',
  'sépalos': 'piezas verdes de afuera', 'pétalos': 'piezas de color', 'tépalos': 'pétalos y sépalos iguales', 'perigonio': 'envoltura sin pétalos',
  'estambres': 'partes que dan el polen', 'ovario': 'futuro fruto', 'ovario súpero': 'encima de la base', 'ovario ínfero': 'bajo la flor',
  'estilo': 'cuello del ovario', 'estigma': 'punta que recibe el polen', 'unisexuales': 'solo masculinas o femeninas',
  'actinomorfa': 'simetría de estrella', 'cabezuela': 'florcitas apretadas', 'crenado': 'dientes redondeados',
  'espinoso': 'dientes con espina', 'umbela': 'flores como paraguas'
};
