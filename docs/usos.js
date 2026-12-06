// Usos con seguridad: comestible (3 etiquetas), medicinal tradicional (sin dosis) y jardín. Cada dato con su fuente.
window.FUENTES = {
  rapoport: 'Rapoport, Ladio y Sanz (2003). Plantas silvestres comestibles de la Patagonia andino-argentino-chilena.',
  munoz: 'Muñoz, Montes y Wilkomirsky (2004). Plantas medicinales de uso en Chile. Editorial Universitaria.',
  riedemann: 'Riedemann y Aldunate (2003). Flora nativa de valor ornamental: zona sur y austral de Chile.',
  philippi: 'Fundación R.A. Philippi, catálogo de flora nativa (fundacionphilippi.cl).'
};
window.COME = {
  si: { n: 'Se come', s: '✓' },
  cuidado: { n: 'Se come con cuidado', s: '!' },
  no: { n: 'No se come', s: '×' },
  experto: { n: 'Solo con experto', s: '!!' }
};
window.ZONAS = { magallanes: 'Magallanes', sur: 'Sur (Temuco a Puerto Montt)', central: 'Zona central (Santiago y Valparaíso)' };

const _notho = (extra) => ({
  come: 'no', que: 'El árbol no se come. En sus ramas crece el digüeñe, un hongo anaranjado que sí se come en primavera.' + (extra || ''),
  fComo: 'rapoport', medicinal: null
});
window.USOS = {
  lenga: Object.assign(_notho(), { jardin: { zonas: ['magallanes', 'sur'], cuidados: 'Pleno sol, suelo profundo y húmedo, riego en verano. Resiste heladas fuertes.', reproduce: 'Semilla, con 1 a 2 meses de frío húmedo antes de sembrar.', f: 'riedemann' } }),
  nirre: Object.assign(_notho(), { jardin: { zonas: ['magallanes', 'sur'], cuidados: 'Sol o media sombra. Aguanta viento, suelo húmedo y suelo pobre. Resiste heladas fuertes.', reproduce: 'Semilla, con 1 a 2 meses de frío húmedo antes de sembrar.', f: 'riedemann' } }),
  coigue: Object.assign(_notho(), { jardin: { zonas: ['magallanes', 'sur'], cuidados: 'Media sombra cuando es joven, mucha humedad en el aire y en el suelo. Resiste heladas.', reproduce: 'Semilla, con frío húmedo antes de sembrar.', f: 'riedemann' } }),
  calafate: {
    come: 'si', que: 'Las bayas maduras, de diciembre a marzo: crudas o en mermelada. La raíz y la corteza no.', fComo: 'rapoport',
    ojo: 'Sus parecidas chelia y calafate enano también tienen bayas que se comen. No la confundas con bayas rojas o anaranjadas (frutilla del diablo, nertera), que no se comen.',
    medicinal: { txt: 'Uso tradicional: infusión de la raíz o la corteza para molestias digestivas. Contienen berberina.', parte: 'Raíz y corteza', f: 'munoz' },
    jardin: { zonas: ['magallanes', 'sur', 'central'], cuidados: 'Pleno sol, poco riego, suelo pobre con buen drenaje. Resiste heladas fuertes.', reproduce: 'Semilla con 2 a 3 meses de frío húmedo, o esqueje de rama semidura.', f: 'riedemann' }
  },
  chelia: {
    come: 'si', que: 'Las bayas maduras, de enero a marzo. La raíz y la corteza no.', fComo: 'rapoport',
    ojo: 'No la confundas con bayas rojas o anaranjadas (frutilla del diablo, nertera), que no se comen.',
    medicinal: null,
    jardin: { zonas: ['magallanes', 'sur'], cuidados: 'Media sombra, riego regular, suelo húmedo y algo ácido. Resiste heladas.', reproduce: 'Semilla con frío húmedo, o esqueje.', f: 'riedemann' }
  },
  enano: {
    come: 'si', que: 'Las bayas maduras, de enero a marzo. Son chicas y pocas: deja para la fauna.', fComo: 'rapoport',
    ojo: 'No la confundas con bayas rojas o anaranjadas (frutilla del diablo, nertera), que no se comen.',
    medicinal: null,
    jardin: { zonas: ['magallanes'], cuidados: 'Pleno sol, muy poco riego, suelo pedregoso. Ideal para roqueríos. Resiste heladas fuertes.', reproduce: 'Semilla con frío húmedo.', f: 'riedemann' }
  }
};
window.AVISO_USOS = 'En los parques nacionales no se saca nada: ni plantas, ni frutos, ni semillas. Los usos medicinales son solo información: no se usan en el embarazo, en niños ni junto con medicamentos.';
