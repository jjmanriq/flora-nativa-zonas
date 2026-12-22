// Datos para identificar: colores, tipos de planta, ambientes y rasgos de cada especie (catastro v2).
window.COLORES = [
  { id: 'blanco', n: 'Blanco', c: '#ffffff' },
  { id: 'amarillo', n: 'Amarillo', c: '#f2c230' },
  { id: 'naranja', n: 'Naranja', c: '#ec8a2c' },
  { id: 'rojo', n: 'Rojo', c: '#c8352e' },
  { id: 'rosado', n: 'Rosado o lila', c: '#d98bc4' },
  { id: 'azul', n: 'Azul o morado', c: '#5b5fc7' },
  { id: 'verde', n: 'Verde o poco visible', c: '#8fae6a' }
];

window.TIPOS = [
  { id: 'arbol', n: 'Árbol', d: 'Leñosa, con un solo tronco que se ramifica arriba. Mide más de 5 m.', ej: 'Lenga, coigüe de Magallanes, canelo, notro.' },
  { id: 'arbusto', n: 'Arbusto', d: 'Leñosa, con varios tallos que salen desde la base. Mide de 1 a 5 m.', ej: 'Calafate, chelia, mata negra, ñirre achaparrado.' },
  { id: 'hierba', n: 'Hierba', d: 'Tallo blando y verde, sin madera. Casi siempre mide menos de 1 m.', ej: 'Palomita, zapatito de la virgen, violeta amarilla.' },
  { id: 'trepadora', n: 'Trepadora', d: 'No se sostiene sola: sube apoyándose en otras plantas.', ej: 'Coicopihue, clavel del campo (Mutisia), arvejilla.' },
  { id: 'rastrera', n: 'Rastrera', d: 'Crece extendida sobre el suelo.', ej: 'Calafate enano, murtilla, chaura, frutilla del diablo.' },
  { id: 'suculenta', n: 'Suculenta', d: 'Tallos u hojas gruesos y carnosos, que guardan agua.', ej: 'En Magallanes son raras; la salicornia de las marismas costeras es un ejemplo.' },
  { id: 'pasto', n: 'Pasto o junco', d: 'Hojas largas y angostas como cinta. Flores chicas, sin pétalos de color, en espigas o penachos.', ej: 'Coirón, junco, cortadera.' },
  { id: 'helecho', n: 'Helecho', d: 'No tiene flor. La hoja nueva sale enrollada como un caracol y bajo la hoja hay puntitos de esporas.', ej: 'Pluma de mar, costilla de vaca, hierba loza.' },
  { id: 'hongo', n: 'Hongo o parásita', d: 'Crece sobre otra planta: hongos como el llao llao o matas colgantes como el farolito chino.', ej: 'Llao llao, digüeñe, farolito chino.' },
  { id: 'cojin', n: 'En cojín', d: 'Muchos tallitos apretados que forman un montículo firme y redondeado, que a veces se puede pisar.', ej: 'Llareta (Azorella), leña dura (Bolax), Donatia de las turberas.' }
];
window.REGLA_TIPO = '¿Crece sobre otra planta o es un hongo? Hongo o parásita. ¿No tiene flor y la hoja nueva sale enrollada? Helecho. ¿Tiene madera? Sí: árbol si tiene un tronco, arbusto si tiene varios tallos. No: si es carnosa, suculenta; si sube, trepadora; si se arrastra, rastrera; si forma un montículo apretado, en cojín; si tiene hojas como cinta y flores en espiga, pasto o junco; si no es nada de lo anterior, hierba.';

window.AMBIENTES = [
  { id: 'bosque', n: 'Bosque' },
  { id: 'matorral', n: 'Matorral' },
  { id: 'estepa', n: 'Estepa' },
  { id: 'humedal', n: 'Turbera o vega' },
  { id: 'costa', n: 'Costa' },
  { id: 'desierto', n: 'Desierto' },
  { id: 'altura', n: 'Alta montaña o altiplano' }
];

window.MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
window.MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Por especie: colores de flor, tipos, meses de flor, meses de fruto, ambientes.
window.CAT = {
  lenga: { colores: ['verde'], tipos: ['arbol', 'arbusto'], flor: [10, 11], fruto: [12, 1, 2, 3], amb: ['bosque', 'altura'] },
  nirre: { colores: ['verde'], tipos: ['arbol', 'arbusto'], flor: [10, 11], fruto: [12, 1, 2, 3], amb: ['bosque', 'matorral', 'estepa', 'humedal'] },
  coigue: { colores: ['verde', 'rojo'], tipos: ['arbol'], flor: [10, 11, 12], fruto: [1, 2, 3, 4], amb: ['bosque', 'costa'] },
  calafate: { colores: ['amarillo'], tipos: ['arbusto'], flor: [10, 11, 12], fruto: [12, 1, 2, 3], amb: ['bosque', 'matorral', 'estepa', 'costa'] },
  chelia: { colores: ['naranja', 'amarillo'], tipos: ['arbusto'], flor: [10, 11, 12], fruto: [1, 2, 3], amb: ['bosque', 'costa'] },
  enano: { colores: ['amarillo'], tipos: ['arbusto', 'rastrera'], flor: [11, 12], fruto: [1, 2, 3], amb: ['matorral', 'estepa', 'altura'] }
};

// Ambiente estimado sin señal a partir de la posición GPS y la altura.
// Es una aproximación por zonas (no el catastro de CONAF): siempre se puede corregir a mano.
window.estimarAmbiente = function (lat, lon, alt) {
  const r = { amb: [], txt: '' };
  const N = { bosque: 'bosque', matorral: 'matorral', estepa: 'estepa', altura: 'alta montaña', costa: 'costa', desierto: 'desierto', humedal: 'turbera o vega' };
  const enMag = !(lat > -48.5 || lat < -56.5 || lon < -76 || lon > -66);
  if (lon > -66 || lon < -76 || lat > -17 || lat < -56.5) {
    if (lon < -78) { r.txt = 'Estás en una isla oceánica: elige el ambiente a mano.'; return r; }
    r.txt = 'Estás fuera de Chile continental: elige el ambiente a mano.'; return r;
  }
  if (enMag) {
    let z;
    if (lon > -70.5 && lat < -52.5) { // Tierra del Fuego e islas del sur
      z = lat > -53.9 ? 'estepa' : lat > -54.3 ? 'matorral' : 'bosque';
    } else if (lat <= -54.3 || lon < -73.6) {
      z = 'bosque'; // archipiélagos y fiordos occidentales
    } else { // continente: límite bosque-estepa aproximado
      const b = -72.6 + (lat + 50.5) / -2.7 * 1.65;
      z = lon > b + 0.25 ? 'estepa' : lon > b - 0.25 ? 'matorral' : 'bosque';
    }
    r.amb.push(z);
    if (alt != null && alt > 550) r.amb = ['altura'];
    const dc = distCosta(lat, lon);
    if (dc != null && dc < 1.5) r.amb.push('costa');
  } else {
    // Resto de Chile: reglas gruesas por latitud y altura (límite del bosque baja hacia el sur).
    const lim = lat > -30 ? 3200 : lat > -36 ? 2400 : lat > -42 ? 1700 : 1100;
    let z = lat > -30 ? 'desierto' : lat > -36 ? 'matorral' : lat > -44 ? 'bosque' : (lon > -72 ? 'estepa' : 'bosque');
    if (alt != null && alt > lim) z = 'altura';
    r.amb.push(z);
  }
  r.txt = 'Estimado: ' + r.amb.map((a) => N[a]).join(' y ') + (alt != null ? ` · ${Math.round(alt)} m de altura` : '') + (enMag ? '.' : '. Fuera de Magallanes es una estimación gruesa.');
  return r;
};

// Distancia aproximada (km) a la línea de costa, usando el contorno del mapa incluido en la app.
let _pts = null;
function distCosta(lat, lon) {
  const M = window.MAPA; if (!M) return null;
  if (!_pts) { _pts = []; M.d.replace(/(-?\d+),(-?\d+)/g, (m, x, y) => { x = +x; y = +y; if (x > 0 && y > 0 && x < M.W && y < M.H) _pts.push(x, y); }); }
  const x = (lon - M.B.x0) * M.K * M.S, y = (M.B.y1 - lat) * M.S;
  let best = 1e9;
  for (let i = 0; i < _pts.length; i += 2) {
    const dx = _pts[i] - x, dy = _pts[i + 1] - y, d = dx * dx + dy * dy;
    if (d < best) best = d;
  }
  return Math.sqrt(best) * 111 / M.S;
}
window.distCosta = distCosta;
