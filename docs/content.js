// Contenido de la versión de prueba: 2 familias, 6 especies.
window.FAM = {
  nothofagaceae: {
    id: 'nothofagaceae', nombre: 'Nothofagáceas', cientifico: 'Nothofagaceae',
    apodo: 'La familia de los robles del sur', tipo: 'Árboles', plate: 'lenga',
    rasgos: [
      ['Árboles o arbustos leñosos', ' que casi siempre dominan el bosque.'],
      ['Hoja simple, [alterna], chica (1 a 4 cm)', ' y de borde dentado.'],
      ['Flores diminutas y verdosas', ' (las poliniza el viento). El fruto son [nuececillas] dentro de una [cúpula].']
    ],
    truco: 'Si es un árbol de Magallanes con hoja chica y dentada, casi seguro es una Nothofagácea.',
    dato: 'En Chile esta familia tiene un solo género: Nothofagus.',
    generos: ['nothofagus']
  },
  berberidaceae: {
    id: 'berberidaceae', nombre: 'Berberidáceas', cientifico: 'Berberidaceae',
    apodo: 'La familia de los calafates', tipo: 'Arbustos', plate: 'calafate',
    rasgos: [
      ['Arbustos con espinas', ', casi siempre de 3 puntas ([espina trífida]), en la base de cada grupo de hojas.'],
      ['Madera amarilla por dentro', ': raspa una ramita y lo vas a ver.'],
      ['Flores amarillas o anaranjadas', ' y [bayas] azul-negras con un polvillo blanco ([pruina]).']
    ],
    truco: 'Espina de 3 puntas + madera amarilla = Berberis.',
    dato: 'En Chile la familia está representada solo por el género Berberis.',
    generos: ['berberis']
  }
};

window.GEN = {
  nothofagus: {
    id: 'nothofagus', nombre: 'Nothofagus', familia: 'nothofagaceae',
    intro: 'Fíjate en 2 cosas: si bota la hoja en otoño y cómo es el borde de la hoja.',
    especies: ['lenga', 'nirre', 'coigue'],
    filas: [
      ['¿Bota la hoja?', 'Sí, y se pone roja en otoño', 'Sí, se pone amarilla o rojiza', 'No, verde todo el año'],
      ['Borde de la hoja', 'Dientes redondeados regulares, 2 por cada nervio', 'Crespo, ondulado e irregular', 'Finamente [aserrado]'],
      ['Textura', 'Blanda', 'Blanda y arrugada', 'Dura y brillante ([coriácea])'],
      ['Dónde crece', 'Bosque de montaña y límite del bosque', 'Turbales, bordes de bosque y estepa', 'Costa y canales húmedos'],
      ['Forma', 'Árbol alto; achaparrado en altura', 'Árbol torcido o arbusto', 'Árbol denso']
    ]
  },
  berberis: {
    id: 'berberis', nombre: 'Berberis', familia: 'berberidaceae',
    intro: 'Fíjate en la hoja: las flores y los frutos se parecen mucho entre ellas.',
    especies: ['calafate', 'chelia', 'enano'],
    filas: [
      ['Hoja', 'Chica (1–2 cm), de borde liso, en grupitos', 'Brillante, con dientes que pinchan, como acebo', 'Angosta como aguja, con el borde enrollado'],
      ['Flor', 'Solitaria, colgante y globosa, amarilla', 'En [racimo], anaranjada', '1 o 2 por grupo, pequeña, amarilla'],
      ['Altura', '1 a 2 m', '1 a 3 m', 'Menos de 50 cm, rastrero'],
      ['Dónde crece', 'Estepa, matorral y bordes de bosque', 'Bosque húmedo y canales', 'Estepa y laderas secas']
    ]
  }
};

window.SP = {
  lenga: {
    id: 'lenga', comun: 'Lenga', cientifico: 'Nothofagus pumilio', genero: 'nothofagus', familia: 'nothofagaceae',
    forma: 'Árbol [caducifolio] de hasta 30 m; achaparrado en el límite del bosque.',
    diez: 'Cuenta los dientes entre dos nervios de la hoja. Si son 2 dientes redondeados, es lenga.',
    confirma: 'En otoño la hoja se pone roja o anaranjada. Muchas veces tiene [farolito chino] colgando de las ramas.',
    confunde: [['nirre', 'El ñirre tiene el borde crespo, sin ese patrón regular de 2 dientes, y crece en suelos más húmedos y bajos.']],
    tip: 'Las bolitas anaranjadas pegadas a las ramas son [llao llao], un hongo que parasita a la lenga y al coigüe.',
    organos: {
      hoja: 'Simple, [alterna], elíptica, 2–4 cm. Borde con dientes redondeados de a pares entre nervios. Roja en otoño.',
      flor: 'Diminuta y verdosa, poco visible. Florece de octubre a noviembre.',
      fruto: 'Nuececilla con 3 alas dentro de una [cúpula] de 4 valvas.',
      tronco: 'Corteza gris, lisa en árboles jóvenes y agrietada en los viejos, con líquenes.'
    },
    floracion: 'Oct–Nov', ambiente: 'Bosque de montaña y límite arbóreo', donde: 'Tierra del Fuego, Torres del Paine, canales',
    philippi: 'nothofagus-pumilio-rio-mayer-mte-2.jpg'
  },
  nirre: {
    id: 'nirre', comun: 'Ñirre', cientifico: 'Nothofagus antarctica', genero: 'nothofagus', familia: 'nothofagaceae',
    forma: 'Árbol o arbusto [caducifolio], a menudo torcido; desde árbol de 15 m hasta mata rastrera.',
    diez: 'Mira el borde de la hoja: si es crespo, ondulado y como arrugado, es ñirre.',
    confirma: 'Hojas chicas (1–3 cm), de base asimétrica y algo aromáticas. Crece en turbales y bordes de bosque, donde la lenga no llega.',
    confunde: [['lenga', 'La lenga tiene dientes redondeados regulares, 2 por nervio, y la hoja es plana, no crespa.']],
    tip: 'Es el Nothofagus más tolerante: lo vas a ver tanto en turbales empapados como en la transición a la estepa, muchas veces con farolito chino.',
    organos: {
      hoja: 'Simple, [alterna], 1–3 cm, base asimétrica. Borde crespo, ondulado e irregularmente lobulado. Amarilla o rojiza en otoño.',
      flor: 'Diminuta y verdosa; la masculina cuelga con estambres rojizos. Octubre a noviembre.',
      fruto: 'Nuececillas pequeñas en una [cúpula] de 4 valvas.',
      tronco: 'Corteza gris oscura y agrietada; ramas tortuosas.'
    },
    floracion: 'Oct–Nov', ambiente: 'Bordes de bosque, turbales y transición a la estepa', donde: 'Tierra del Fuego, Torres del Paine, canales',
    philippi: 'nothofagus_antarctica_glaciar-marinelli-mte.jpg'
  },
  coigue: {
    id: 'coigue', comun: 'Coigüe de Magallanes', cientifico: 'Nothofagus betuloides', genero: 'nothofagus', familia: 'nothofagaceae',
    forma: 'Árbol [siempreverde] de hasta 25 m, de copa densa.',
    diez: 'Toca la hoja: si es dura, brillante y verde en pleno invierno, es coigüe.',
    confirma: 'Borde finamente [aserrado] y puntitos glandulares en el envés. Es el único Nothofagus siempreverde de la zona.',
    confunde: [['lenga', 'La lenga bota la hoja y su hoja es blanda, con 2 dientes redondeados por nervio.'], ['nirre', 'El ñirre bota la hoja y su borde es crespo.']],
    tip: 'En los canales forma bosques mixtos con la lenga: en otoño la lenga se pone roja y el coigüe queda verde oscuro. Así los separas desde lejos.',
    organos: {
      hoja: 'Simple, [alterna], 1–2,5 cm, gruesa y brillante ([coriácea]). Borde finamente [aserrado].',
      flor: 'Diminuta; la masculina con estambres rojos. Octubre a diciembre.',
      fruto: 'Nuececillas pequeñas en una [cúpula] de 4 valvas.',
      tronco: 'Corteza gris oscura que se agrieta y desprende en placas.'
    },
    floracion: 'Oct–Dic', ambiente: 'Bosque húmedo costero y de canales', donde: 'Tierra del Fuego, canales, Torres del Paine',
    philippi: 'nothofagus_betuloides_lago-leones-_mte.jpg'
  },
  calafate: {
    id: 'calafate', comun: 'Calafate', cientifico: 'Berberis microphylla', genero: 'berberis', familia: 'berberidaceae',
    sinonimo: 'Berberis buxifolia',
    forma: 'Arbusto espinoso de 1 a 2 m.',
    diez: 'Busca la espina de 3 puntas, las hojitas lisas en grupo y la flor amarilla colgante.',
    confirma: 'La [baya] azul-negra comestible, que madura en verano.',
    confunde: [['chelia', 'La chelia tiene hojas con dientes que pinchan y flores en racimo.'], ['enano', 'El calafate enano es rastrero y de hojas como aguja.']],
    tip: 'Se llamaba Berberis buxifolia, así que en libros antiguos vas a encontrar ese nombre. Dice la leyenda que quien come calafate vuelve a la Patagonia.',
    organos: {
      hoja: 'Simple, 1–2 cm, de borde liso (entero), en grupitos ([fascículo]) sobre las espinas.',
      flor: 'Amarilla, globosa, solitaria y colgante de un [pedicelo] largo. Octubre a diciembre.',
      fruto: '[Baya] redonda azul-negra con [pruina], comestible. Madura en verano.',
      tronco: '[Espina trífida] en la base de cada grupo de hojas; madera amarilla al corte.'
    },
    floracion: 'Oct–Dic', ambiente: 'Estepa, matorral y bordes de bosque', donde: 'Tierra del Fuego, Torres del Paine, canales'
  },
  chelia: {
    id: 'chelia', comun: 'Chelia o michay', cientifico: 'Berberis ilicifolia', genero: 'berberis', familia: 'berberidaceae',
    forma: 'Arbusto [siempreverde] de 1 a 3 m.',
    diez: 'Mira la hoja: brillante y con dientes que terminan en espina, como un acebo.',
    confirma: 'Flores anaranjadas en [racimo] corto y bayas ovaladas negro-azuladas. Crece bajo el bosque húmedo.',
    confunde: [['calafate', 'El calafate tiene hojas de borde liso y flores solitarias amarillas.']],
    tip: 'Es uno de los primeros arbustos en florecer en el bosque magallánico: sus racimos anaranjados se ven desde lejos en octubre.',
    organos: {
      hoja: 'Simple, 2–4 cm, brillante y [coriácea], con dientes terminados en espina (como acebo).',
      flor: 'Anaranjada a rojiza, en [racimo] corto y colgante. Octubre a diciembre.',
      fruto: '[Baya] ovalada negro-azulada, con [pruina].',
      tronco: '[Espina trífida]; madera amarilla al corte.'
    },
    floracion: 'Oct–Dic', ambiente: 'Bosque húmedo y canales', donde: 'Tierra del Fuego, canales, Torres del Paine'
  },
  enano: {
    id: 'enano', comun: 'Calafate enano', cientifico: 'Berberis empetrifolia', genero: 'berberis', familia: 'berberidaceae',
    otros: 'Uva de la cordillera, calafatillo',
    forma: 'Arbusto bajo y rastrero, de menos de 50 cm.',
    diez: 'Un Berberis bajito con hojas como agujas: es el calafate enano.',
    confirma: 'Hojas muy angostas de borde enrollado, tallos rojizos y espinas de 3 puntas. Crece pegado al suelo en la estepa.',
    confunde: [['calafate', 'El calafate es un arbusto alto de hojas planas y lisas.']],
    tip: 'Fuera de la flor se puede confundir con la murtilla, pero la murtilla no tiene espinas.',
    organos: {
      hoja: 'Muy angosta, 1–2 cm, con el borde enrollado: parece una aguja.',
      flor: 'Amarilla, pequeña, 1 o 2 por grupo. Noviembre a diciembre.',
      fruto: '[Baya] negra y pequeña.',
      tronco: '[Espina trífida]; tallos rojizos y rastreros.'
    },
    floracion: 'Nov–Dic', ambiente: 'Estepa y laderas secas', donde: 'Torres del Paine, Tierra del Fuego'
  }
};

// Clave por órgano: cada paso tiene una pregunta y opciones que llevan a otro paso o a una especie.
window.CLAVE = {
  hoja: { q: '¿Cómo es la planta y su hoja?', opts: [
    { t: 'Árbol o arbusto sin espinas, hoja chica y dentada', d: 'Nothofagáceas', img: 'plate:lenga:hoja', go: 'notho_hoja' },
    { t: 'Arbusto con espinas de 3 puntas y hojas en grupitos', d: 'Berberidáceas', img: 'plate:calafate:hoja', go: 'berb_hoja' }
  ]},
  flor: { q: '¿Cómo es la flor?', opts: [
    { t: 'Diminuta y verdosa, casi no se ve', d: 'La poliniza el viento: Nothofagáceas', img: 'plate:lenga:flor', go: 'notho_hoja', nota: 'En este género las flores casi no sirven para separar especies. Sigue con la hoja.' },
    { t: 'Amarilla o anaranjada, como campanita', d: 'Berberidáceas', img: 'plate:calafate:flor', go: 'berb_flor' }
  ]},
  fruto: { q: '¿Cómo es el fruto?', opts: [
    { t: 'Nuececillas dentro de una cúpula leñosa', d: 'Nothofagáceas', img: 'plate:lenga:fruto', go: 'notho_hoja', nota: 'El fruto es igual en las 3 especies. Sigue con la hoja.' },
    { t: 'Baya azul-negra con polvillo blanco', d: 'Berberidáceas', img: 'plate:calafate:fruto', go: 'berb_fruto' }
  ]},
  tronco: { q: '¿Cómo es el tronco o tallo?', opts: [
    { t: 'Tronco de árbol con corteza gris agrietada', d: 'Nothofagáceas', img: 'plate:lenga:tronco', go: 'notho_hoja' },
    { t: 'Tallos con espinas de 3 puntas y madera amarilla', d: 'Berberidáceas', img: 'plate:calafate:tronco', go: 'berb_hoja' }
  ]},
  notho_hoja: { q: 'Nothofagus: mira el borde de la hoja', opts: [
    { t: 'Dientes redondeados, 2 entre cada nervio', d: 'Hoja blanda, roja en otoño', img: 'plate:lenga:hoja', sp: 'lenga' },
    { t: 'Borde crespo, ondulado, como arrugado', d: 'Hoja blanda y chica', img: 'plate:nirre:hoja', sp: 'nirre' },
    { t: 'Finamente aserrado, hoja dura y brillante', d: 'Verde todo el año', img: 'plate:coigue:hoja', sp: 'coigue' }
  ]},
  berb_hoja: { q: 'Berberis: mira la hoja', opts: [
    { t: 'Chica, de borde liso, en grupitos', d: 'Arbusto de 1–2 m', img: 'plate:calafate:hoja', sp: 'calafate' },
    { t: 'Brillante, con dientes que pinchan', d: 'Como acebo', img: 'plate:chelia:hoja', sp: 'chelia' },
    { t: 'Angosta como aguja, borde enrollado', d: 'Arbusto rastrero', img: 'plate:enano:hoja', sp: 'enano' }
  ]},
  berb_flor: { q: 'Berberis: ¿cómo salen las flores?', opts: [
    { t: 'Solitaria, colgante, amarilla', d: 'Arbusto de 1–2 m', img: 'plate:calafate:flor', sp: 'calafate' },
    { t: 'En racimo, anaranjada', d: 'Hojas tipo acebo', img: 'plate:chelia:flor', sp: 'chelia' },
    { t: 'Pequeña, 1 o 2, en arbusto pegado al suelo', d: 'Hojas como aguja', img: 'plate:enano:flor', sp: 'enano' }
  ]},
  berb_fruto: { q: 'Berberis: ¿cómo es la baya?', opts: [
    { t: 'Redonda, una por tallito, en arbusto alto', d: 'Hoja lisa', img: 'plate:calafate:fruto', sp: 'calafate' },
    { t: 'Ovalada, en racimo', d: 'Hojas tipo acebo', img: 'plate:chelia:fruto', sp: 'chelia' },
    { t: 'Negra y chica, en arbusto rastrero', d: 'Hojas como aguja', img: 'plate:enano:fruto', sp: 'enano' }
  ]}
};

window.GLOS = {
  'alterna': 'Una hoja por nudo, alternando a un lado y otro de la rama (no en pares enfrentados).',
  'aserrado': 'Borde con dientes pequeños, agudos y regulares, como una sierra.',
  'baya': 'Fruto carnoso con varias semillas adentro, como el calafate o la uva.',
  'bayas': 'Fruto carnoso con varias semillas adentro, como el calafate o la uva.',
  'caducifolio': 'Que bota todas sus hojas en otoño.',
  'coriácea': 'Hoja gruesa y dura, con textura como de cuero.',
  'cúpula': 'Cubierta leñosa, con forma de copa, que envuelve a los frutitos (como el capuchón de una bellota).',
  'espina trífida': 'Espina dividida en 3 puntas desde una misma base.',
  'fascículo': 'Grupito de hojas que nacen todas juntas desde un mismo punto.',
  'farolito chino': 'Misodendrum: planta parásita que cuelga de las ramas de Nothofagus con flecos plumosos.',
  'llao llao': 'Cyttaria: hongo que forma bolitas anaranjadas en las ramas de Nothofagus. Es comestible.',
  'nuececillas': 'Frutitos secos y duros, con una sola semilla.',
  'pedicelo': 'Tallito que sostiene a cada flor.',
  'pruina': 'Polvillo blanco o azulado que cubre algunos frutos y se sale al frotarlo.',
  'racimo': 'Grupo de flores que salen a lo largo de un eje común.',
  'siempreverde': 'Que mantiene sus hojas todo el año.'
};
