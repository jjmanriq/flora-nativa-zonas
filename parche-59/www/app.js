(function () {
  const $ = (s) => document.querySelector(s);
  const view = $('#view');
  const ORD_P = ['flor', 'fruto', 'hoja', 'tronco', 'porte'];
  const orgPrin = (os) => ORD_P.find((o) => os.includes(o)) || os.find((o) => o && o !== 'nose') || 'nose'; // la parte que manda al reconocer
  const tieneO = (f, o) => (f.os || [f.o]).includes(o);
  const ORG = { hoja: 'Hoja', flor: 'Flor', fruto: 'Fruto', tronco: 'Tronco', porte: 'Planta entera', otono: 'Otoño', hongo: 'Hongo', soros: 'Soros (esporas)', brote: 'Hoja nueva', cono: 'Conos', otra: 'Otras fotos', nose: 'Sin parte' };
  ((window.RECOW && window.RECOW.pocas) || []).forEach((i) => { if (window.SP[i]) window.SP[i].pocasFotos = true; });
  const ORG_ORDER = ['hoja', 'flor', 'fruto', 'tronco', 'porte', 'otono', 'hongo', 'soros', 'brote', 'cono', 'otra'];
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  // Términos: tocables siempre; la primera vez en cada pantalla llevan su explicación corta entre paréntesis.
  let vistos = new Set();
  const gl = (s) => esc(s).replace(/\[([^\]]+)\]/g, (m, t, off, str) => {
    const k = t.toLowerCase(), c = GLOS_CORTO[k], yaExplicado = str[off - 1] === '(' && str[off + m.length] === ')';
    const first = c && !vistos.has(k) && !yaExplicado; vistos.add(k);
    return `<span class="gl" data-g="${k}">${t}</span>${first ? ` <span class="glc">(${c})</span>` : ''}`;
  });
  const GLO = window.GLO || { temas: [], defs: {}, img: {}, alias: {} };
  Object.assign(window.GLOS, GLO.defs);
  const glKey = (t) => {
    t = String(t).toLowerCase();
    if (GLO.defs[t]) return t; if (GLO.alias[t]) return GLO.alias[t];
    for (const c of [t.slice(0, -2), t.slice(0, -1)]) if (GLO.defs[c]) return c;
    return t;
  };
  const sinCorchetes = (s) => String(s).replace(/\[([^\]]+)\]/g, '$1');
  // Nombres: Familia › Género especie (todos los nombres comunes)
  const comunes0 = (id) => COMUNES[id] || (SP[id].comun ? [SP[id].comun] : []);
  const comunes = (id) => { const l = comunes0(id); return l.length ? l : [SP[id].cientifico]; };
  const comTxt = (id) => comunes0(id).length ? '(' + comunes0(id).join(', ') + ')' : '';
  const famCI = (fid) => FAM_CI[fid] || FAM[fid].nombre;
  const sciI = (id) => `<i>${SP[id].cientifico}</i>`;
  const abrev = (id) => { const p = SP[id].cientifico.split(' '); return `<i>${p[0][0]}. ${p.slice(1).join(' ')}</i>`; };
  const nomLink = (id) => `${sciI(id)} <span class="com">${comTxt(id)}</span>`;
  const nomTxt = (id) => `${SP[id].cientifico} ${comTxt(id)}`;
  const COMP = {}; Object.entries(COMUNES).forEach(([k, l]) => l.forEach((n) => (COMP[n.toLowerCase()] = COMP[n.toLowerCase()] || []).push(k)));
  const compartidos = (id) => comunes0(id).map((n) => [n, (COMP[n.toLowerCase()] || []).filter((x) => x !== id)]).filter(([, o]) => o.length);
  const plate = (sp, part) => part ? `img/laminas/${sp}_${part}.webp` : `img/laminas/${sp}.webp`;
  const hayLam = (src) => !!(window.DIMS || {})[src];
  const ZN = (z) => (ZONAS.find((x) => x.id === +z) || { n: '' }).n;
  const zonasDe = (id) => (window.ZONA || {})[id] || [];
  const esIntro = (id) => SP[id].origen === 'Introducida';
  // Etiqueta de origen y riesgo: solo en la especie. Origen en blanco y negro; riesgo con tonos apagados.
  const ETQ = window.ETQ || {};
  const ICOE = {
    chile: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="1.5" fill="#fff" stroke="#222" stroke-width="1.6"/><rect x="2" y="12" width="20" height="7" fill="#222"/><rect x="2" y="5" width="8" height="7" fill="#222"/><path d="M6 6.3l.85 2.3h2.4l-1.95 1.4.75 2.3L6 10.9l-2.05 1.4.75-2.3L2.75 8.6h2.4z" fill="#fff"/></svg>',
    hoja: '<svg viewBox="0 0 24 24"><path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15z" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 18L15 9" stroke="#222" stroke-width="1.6" stroke-linecap="round"/></svg>',
    avion: '<svg viewBox="0 0 24 24"><path d="M12 3c.9 0 1.4.8 1.4 1.8v5l7 3.9v2l-7-2.1v4.3l2.1 1.5v1.5L12 19.8 8.5 20.9v-1.5l2.1-1.5v-4.3l-7 2.1v-2l7-3.9v-5C10.6 3.8 11.1 3 12 3z" fill="#222"/></svg>',
    preg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#222" stroke-width="1.8"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6" fill="none" stroke="#222" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.8" r="1.1" fill="#222"/></svg>',
    pel: '<svg viewBox="0 0 24 24"><path d="M12 2.5L22.5 21H1.5z" fill="#8e2a3b"/><rect x="11" y="8.5" width="2" height="6.5" rx="1" fill="#fff"/><circle cx="12" cy="17.6" r="1.2" fill="#fff"/></svg>',
    vul: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#a8781e"/><rect x="11" y="6" width="2" height="7.5" rx="1" fill="#fff"/><circle cx="12" cy="16.8" r="1.2" fill="#fff"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#4a6b8a"/><path d="M7.5 12.3l3 3L16.8 9" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    se: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#9a9a9a"/><rect x="7" y="11" width="10" height="2.2" rx="1" fill="#fff"/></svg>',
    ex: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#1a1a1a"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  };
  const ORI = { E: ['chile', 'Endémica'], N: ['hoja', 'Nativa'], I: ['avion', 'Introducida'], X: ['preg', 'Origen incierto'] };
  const RIE = { CR: ['pel', 'En peligro'], EN: ['pel', 'En peligro'], VU: ['vul', 'Vulnerable'], NT: ['vul', 'Casi amenazada'], LC: ['ok', 'Sin amenaza'], DD: ['se', 'Sin evaluar'], NE: ['se', 'Sin evaluar'], EX: ['ex', 'Extinta'], EW: ['ex', 'Extinta en estado silvestre'] };
  const RIE_FRASE = { CR: 'Peligro crítico: puede desaparecer muy pronto.', EN: 'Puede desaparecer si no se protege.', VU: 'Cada vez quedan menos.', NT: 'Hay que vigilarla.', LC: 'Hoy no corre riesgo de desaparecer.', DD: 'No hay datos suficientes para saber si está en riesgo.', NE: 'Nadie ha evaluado todavía si está en riesgo.', EX: 'Está extinta: ya no existe.', EW: 'Ya no existe en estado silvestre: solo sobrevive plantada.' };
  const FUENTE = { M: 'Ministerio del Medio Ambiente', U: 'Lista Roja UICN' };
  const oriDe = (id) => (ETQ[id] && ETQ[id].o) || (esIntro(id) ? 'I' : /^End/.test(SP[id].origen || '') ? 'E' : 'N');
  const rieDe = (id) => oriDe(id) === 'I' ? '' : (ETQ[id] && ETQ[id].r) || 'NE';
  const introTag = (id) => { const o = oriDe(id), r = rieDe(id);
    return `<span class="etq" data-etq="${id}" role="button"><span class="et">${ICOE[ORI[o][0]]}${ORI[o][1]}</span>${r ? `<span class="et">${ICOE[RIE[r][0]]}${RIE[r][1]}</span>` : ''}</span>`; };
  function fichaEtq(id) {
    const s = SP[id], o = oriDe(id), r = rieDe(id), e = ETQ[id] || {};
    const oriF = o === 'E' ? 'Solo crece en Chile.' : o === 'N' ? 'Crece naturalmente en Chile y también en otros países.' : o === 'X' ? 'Ni los expertos saben si llegó sola o la trajeron las personas.' : 'La trajeron las personas' + (s.procede ? ', desde ' + esc(s.procede) : '') + '.';
    const sub = o !== 'I' ? '' : s.invasora ? 'Se reproduce sola, <b>se expande y desplaza a plantas nativas.</b>' : s.vivero ? 'Se cultiva en jardines y viveros.' : 'Ya crece sola en el campo.';
    const row = (ic, b, t, x) => `<div class="etqf">${ICOE[ic]}<div><b>${b}.</b> ${t}${x ? `<small>${x}</small>` : ''}</div></div>`;
    sheet(comunes(id)[0], `<p class="etqn">${esc(famCI(s.familia))} › <i>${esc(s.cientifico)}</i></p>
      ${row(ORI[o][0], ORI[o][1], oriF + (sub ? ' ' + sub : ''), e.z ? esc(e.z) : '')}
      ${r ? row(RIE[r][0], RIE[r][1], RIE_FRASE[r] + (e.n ? ' ' + esc(e.n) : ''), r !== 'NE' && e.f ? `${r} · ${FUENTE[e.f]}` : '') : ''}`, 'Cerrar');
  }
  { const st = document.createElement('style'); st.textContent = `.etq{display:flex;flex-wrap:wrap;gap:4px 14px;margin:5px 0 2px;cursor:pointer}.etq .et{display:inline-flex;align-items:center;gap:5px;font-size:17px;line-height:1.25;color:#333;font-style:normal;font-weight:400}.etq svg{width:22px;height:22px;flex:none}.etq.big{margin:6px 0 10px}.etqn{color:#555;margin:0 0 10px}.etqf{display:flex;gap:12px;align-items:flex-start;margin:12px 0;font-size:19px;line-height:1.4}.etqf svg{width:34px;height:34px;flex:none;margin-top:2px}.etqf small{display:block;font-size:15px;color:#666;margin-top:3px}`; document.head.appendChild(st); }
  const img = (ref) => { const [, sp, part] = ref.split(':'); return plate(sp, part); };
  const hayF = (p) => !p.f0 || ZDL.hay(p.f0);
  const photos = (sp, o) => (window.PH[sp] || []).filter((p) => (!o || p.o === o) && hayF(p));
  const mini = (sp) => (window.MINI || {})[sp] ? `img/mini/${sp}.webp` : null;
  // ¿Faltan fotos de esta especie porque su zona no está bajada y no hay señal?
  const faltanFotos = (sp) => (window.PH[sp] || []).some((p) => !hayF(p));
  // Fotos propias (notas «Visto» con especie): salen primero en fichas y galerías, con «Foto: Jorge».
  window.PROPIAS = {};
  // Orden: tus fotos del teléfono, tus fotos ya incluidas en la app, y después el resto. Sin repetir la misma nota.
  const photosV = (sp, o) => {
    const tel = (PROPIAS[sp] || []).filter((p) => !o || p.o === o), notas = new Set(tel.map((p) => p.nota)), base = photos(sp, o);
    return [...tel, ...base.filter((p) => p.fuente === 'propia' && !notas.has(p.nota)), ...base.filter((p) => p.fuente !== 'propia')];
  };
  async function cargarPropias() {
    Object.values(PROPIAS).forEach((L) => L.forEach((p) => URL.revokeObjectURL(p.f)));
    const P = {}, LI = new Set();
    for (const n of await NOTAS.all()) {
      if (n.estado === 'visto' && n.sp && SP[n.sp]) LI.add(n.sp);
      if (n.estado !== 'visto' || !n.sp || !n.fotos.length || !SP[n.sp]) continue;
      n.fotos.forEach((b, i) => (P[n.sp] = P[n.sp] || []).push({ f: URL.createObjectURL(b), o: (n.orgs || [])[i] || 'porte', fuente: 'propia', cr: n.de || (NOTAS.cfg().nombre || 'Tú'), de: n.de || null, nota: n.id }));
    }
    window.PROPIAS = P; LISTA = [...LI];
  }
  // Memoria: tu lista (las que marcaste «Sé qué es») y las últimas especies que miraste en Identificar o Especies.
  let LISTA = [];
  const vistas = () => (NOTAS.cfg().vistas || []).filter((id) => SP[id]);
  function recordarVista(id) { const v = vistas().filter((x) => x !== id); v.unshift(id); NOTAS.setCfg({ vistas: v.slice(0, 40) }); }
  { const _put = NOTAS.put, _del = NOTAS.del; let tP;
    const refrescar = () => { clearTimeout(tP); tP = setTimeout(cargarPropias, 800); };
    NOTAS.put = async (n) => { const r = await _put(n); refrescar(); return r; };
    NOTAS.del = async (id) => { const r = await _del(id); refrescar(); return r; }; }
  const TIPO_IMG = { arbol: 'arbol', arbusto: 'arbusto', subarbusto: 'subarbusto', hierba: 'hierba', trepadora: 'trepadora', suculenta: 'cactus', pasto: 'pasto', helecho: 'helecho', hongo: 'hongo', acuatica: 'acuatica', sobre: 'sobre', bulbo: 'bulbo' };
  const sinImg = (sp) => `img/tipos/${TIPO_IMG[((CAT[sp] || {}).tipos || [])[0]] || 'hierba'}.webp`;
  // Foto principal, igual en toda la app: la flor; en plantas sin flor vistosa (helechos, coníferas, pastos), la planta entera.
  const sinFlorV = (sp) => !!(SP[sp] || {}).sinFlor || !((((window.FICHA || {}).pt || {})[(SP[sp] || {}).familia]) || ['flor']).includes('flor') || ((CAT[sp] || {}).tipos || []).some((t) => t === 'pasto' || t === 'helecho');
  const ordenPortada = (sp) => sinFlorV(sp) ? ['porte', 'hoja'] : ['flor', 'porte', 'hoja'];
  // Portada = la primera foto revisada del órgano (flor; sin flor: planta). Si esa foto no está a mano, la foto chica (hecha de la misma).
  const primeraDe = (sp, o) => (PROPIAS[sp] || []).find((p) => p.o === o) || (window.PH[sp] || []).find((p) => p.o === o) || null;
  const cover = (sp) => { let p = null; for (const o of ordenPortada(sp)) if ((p = primeraDe(sp, o))) break; if (p && hayF(p)) return p.f; if (mini(sp)) return mini(sp); p = photosV(sp)[0]; return p ? p.f : (hayLam(plate(sp)) ? plate(sp) : sinImg(sp)); };
  const lamOFoto = (sp) => hayLam(plate(sp)) ? plate(sp) : ((photos(sp, 'porte')[0] || photos(sp)[0] || {}).f || mini(sp) || sinImg(sp));
  const fechaTxt = (iso) => { const d = new Date(iso); return `${d.getDate()} ${MESES[d.getMonth()].toLowerCase()} ${d.getFullYear()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const NSP = Object.keys(SP).length, NFAM = Object.keys(FAM).length;
  const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim();
  const lev1 = (a, b) => { // ¿a y b difieren en a lo más 1 letra (cambio, falta o sobra)?
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return d + (a.length - i) + (b.length - j) <= 1;
  };
  const IDX = Object.keys(SP).map((id) => { const s = SP[id]; return { id, t: norm([s.cientifico, s.sinonimo, comunes(id).join(' '), GEN[s.genero].nombre, famCI(s.familia), FAM[s.familia].nombre].join(' ')).split(' ') }; });
  function buscar(q) {
    const ws = norm(q).split(' ').filter((w) => w.length > 1); if (!ws.length) return [];
    const sc = IDX.map((e) => { let k = 0; for (const w of ws) { if (e.t.some((t) => t.startsWith(w))) k += 3; else if (w.length >= 4 && e.t.some((t) => lev1(w, t.slice(0, w.length)) || lev1(w, t))) k += 1; else return { id: e.id, k: -1 }; } return { id: e.id, k }; });
    return sc.filter((x) => x.k > 0).sort((a, b) => b.k - a.k).map((x) => x.id);
  }
  // Parques nacionales (zonas aproximadas, rectángulos): ahí no se saca nada.
  const PARQUES = [['Torres del Paine', -50.75, -51.25, -73.35, -72.55], ['Pali Aike', -52.0, -52.15, -69.85, -69.6], ["Bernardo O'Higgins", -48.0, -51.6, -75.6, -73.4],
    ['Kawésqar', -51.6, -53.6, -75.5, -72.9], ['Alberto de Agostini', -54.1, -55.2, -71.6, -69.2], ['Yendegaia', -54.6, -55.0, -69.2, -68.6], ['Cabo de Hornos', -55.4, -56.1, -68.2, -66.9],
    ['Tierra del Fuego (Argentina)', -54.75, -54.95, -68.65, -68.3], ['Los Glaciares (Argentina)', -49.2, -50.6, -73.6, -72.7]];
  const enParque = (lat, lon) => { const r = PARQUES.find(([, a, b, c, d]) => lat <= a && lat >= b && lon >= c && lon <= d); return r ? r[0] : null; };
  const avisoParque = (lat, lon) => { const n = lat != null && enParque(lat, lon); return n ? `<div class="note parque"><b>Estás en el Parque Nacional ${esc(n)} o muy cerca.</b> Ahí no se saca nada: ni plantas, ni flores, ni frutos, ni semillas. Mira, fotografía y anota.</div>` : ''; };
  const urls = new WeakMap();
  const burl = (b) => { if (!urls.has(b)) urls.set(b, URL.createObjectURL(b)); return urls.get(b); };

  function setBar(crumb, back, tab) {
    $('#crumb').innerHTML = crumb;
    $('#back').style.visibility = back ? 'visible' : 'hidden';
    $('#bar').classList.toggle('vacio', !crumb && !back);
    document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.k === tab));
  }
  function sheet(titulo, html, boton) { $('#gterm').textContent = titulo; $('#gdef').innerHTML = html; $('#gok').textContent = boton || 'Entendido'; $('#glos').hidden = false; }
  function sheetTermino(t) {
    const k = glKey(t), im = GLO.img[k];
    sheet(k.charAt(0).toUpperCase() + k.slice(1), `${im ? anotImg(im, null, [], 'full') : ''}<p>${esc(GLOS[k] || GLOS[t] || '')}</p>`);
  }


  // =====================================================================
  // AHORA y DESPUÉS: 3 pasos (Foto o color · Afina · Resultados).
  // Afina, el color y el lugar SOLO ORDENAN: nunca descartan una especie.
  // =====================================================================
  const nuevoEstado = () => ({ organo: null, colores: [], mes: new Date().getMonth() + 1, tipos: [], amb: [], ambTxt: '', pisoN: '', lugarN: '', pos: null,
    fotos: [], zonasSel: [], pred: null, analizando: false, gpsBusy: false, resp: {}, nPreg: 0, pregHist: [], reg: null, zona: null, alt: null, err: null, notaId: null, guardada: null, texto: '', audios: [] });
  const SA = nuevoEstado();
  let SD = nuevoEstado(), S = SA;
  const SE = nuevoEstado(); // Afinar de Especies: aparte, no se mezcla con Identificar
  window.__est = { SA, SE };
  const VIAS = [
    { o: 'hoja', n: 'Hoja', g: 'hoja simple' },
    { o: 'flor', n: 'Flor', g: 'flor' },
    { o: 'fruto', n: 'Fruto', g: 'baya' },
    { o: 'tronco', n: 'Tronco', g: 'corteza' },
    { o: 'porte', n: 'Planta entera', g: 'árbol' }
  ];
  // Dibujo de cada parte: primero el dibujo nuevo propio (img/partes), si existe; si no, el del glosario.
  const viaImg = (v) => (window.DIMS || {})['img/partes/' + v.o + '.webp'] ? 'img/partes/' + v.o + '.webp' : (GLO.img[v.g] || plate('lenga', v.o));
  const GUIA = {
    flor: 'Acércate hasta que la flor llene casi toda la foto. Si puedes, saca otra de lado.',
    hoja: 'Una ramita con hojas sobre un fondo despejado (tu mano o el cielo sirven). Que se vea bien el borde de la hoja y, si tiene, la espina.',
    fruto: 'Los frutos de cerca, con su tallito y algo de hoja.',
    tronco: 'La corteza a un palmo de distancia, a la altura del pecho, con luz pareja.',
    porte: 'La planta completa, de lejos, con algo del suelo. Si puedes, saca también una hoja o la flor de cerca.'
  };
  const HOJA_K = ['espinas', 'hoja_tipo', 'hoja_disp', 'hoja_borde', 'hoja_tam'], FLOR_K = ['flor_n', 'flor_forma'];
  const ORG_RES = () => S.organo || (S.colores.length ? 'flor' : 'hoja');
  const WHY = { espinas: 'espinas', hoja_tipo: 'tipo de hoja', hoja_disp: 'cómo salen las hojas', hoja_borde: 'borde de la hoja', hoja_tam: 'largo de la hoja', flor_n: 'número de pétalos', flor_forma: 'forma de la flor' };
  const regOk = (id) => { if (!S.reg) return true; const i = ORDEN_REG.indexOf(S.reg); return DIST[id].reg.some((r) => Math.abs(ORDEN_REG.indexOf(r) - i) <= 1); };
  const altOk = (id) => S.alt == null || (S.alt >= DIST[id].alt[0] - 300 && S.alt <= DIST[id].alt[1] + 300);
  const nResp = (K) => K.filter((k) => S.resp[k] && S.resp[k] !== 'nose').length;
  const hayEntrada = () => !!(S.pred || S.analizando || S.colores.length || S.tipos.length || S.reg || nResp(HOJA_K) + nResp(FLOR_K));
  const hayAlgo = () => !!(S.fotos.length || S.colores.length || S.tipos.length || S.reg || S.ambTxt || Object.keys(S.resp).length || S.texto || S.audios.length);

  // Puntaje: foto > color > hoja/flor > tipo > lugar > mes. Cada especie dice qué calza (✓) y qué no (✗).
  const VIVSOLO = (id) => { const z = zonasDe(id); return z.length === 1 && z[0] === 10; };
  // Colores vecinos: un amarillo puede verse naranjo claro o blanco amarillento. Cada color elegido suma: completo si la especie
  // lo tiene, la mitad si tiene un tono vecino. Elegir 2 colores (flor con manchas o centro de otro color) premia a las que tienen ambos.
  const CVEC = { blanco: ['amarillo', 'rosado', 'verde'], amarillo: ['blanco', 'naranja', 'verde'], naranja: ['amarillo', 'rojo'], rojo: ['naranja', 'rosado', 'cafe'],
    rosado: ['blanco', 'rojo', 'azul'], azul: ['rosado'], verde: ['amarillo', 'blanco'], cafe: ['rojo'] };
  function puntajeColor(sp, el) {
    let k = 0;
    for (const c of el) { if (sp.includes(c)) k += 1.5 / Math.sqrt(el.length) ; else if ((CVEC[c] || []).some((v) => sp.includes(v))) k += 0.75 / Math.sqrt(el.length); }
    return k;
  }
  function ordenar() {
    const P = {}; if (S.pred) S.pred.forEach((r) => P[r.sp] = r.p);
    const near = (ms, m) => ms.some((x) => [0, 1, 11].includes(((x - m) % 12 + 12) % 12));
    const iR = S.reg ? ORDEN_REG.indexOf(S.reg) : -1;
    const ZS = S.zonasSel && S.zonasSel.length ? S.zonasSel : S.zona ? [S.zona] : [];
    const conFlor = S.colores.length || S.fotos.some((f) => f.o === 'flor'), conFruto = S.fotos.some((f) => f.o === 'fruto');
    const colF = colorFoto(), fuerte = !!colF && noEnApp(); // si la foto no calza con ninguna, el color manda
    const out = [];
    for (const id of Object.keys(CAT)) {
      const c = CAT[id], d = DIST[id], si = [], no = [];
      let k = S.pred ? Math.log((P[id] || 0) + 0.004) : 0;
      if (S.colores.length) { const pc = puntajeColor(c.colores, S.colores); if (pc > 0) { k += pc; si.push('color de flor'); } else { k -= 1; no.push('color de flor'); } }
      else if (colF && c.colores.length) { const z = COLORFOTO.calza(c.colores, colF); if (z > 0) { k += fuerte ? 2.5 : 0.8; si.push('color de la flor de tu foto'); } else if (z < 0) { k -= fuerte ? 3 : 0.8; no.push('color de la flor de tu foto'); } }
      for (const q of PREG) {
        const v = S.resp[q.k], L = RASGOS[id] && RASGOS[id][q.k];
        if (!v || v === 'nose' || !L || !L.length) continue;
        if (L.includes(v)) { k += 0.8; si.push(WHY[q.k]); } else { k -= 0.5; no.push(WHY[q.k]); }
      }
      if (S.tipos.length) { const tz = TIPO_CALZA(c.tipos, S.tipos); if (tz > 0) { k += tz; si.push('tipo de planta'); } else if (tz < 0) { k += tz; no.push('tipo de planta'); } }
      if (ZS.length && ZS.length < ZONAS.length && zonasDe(id).length) {
        const zs = zonasDe(id);
        if (zs.some((z) => ZS.includes(z))) { k += 1; si.push('vive en tu zona'); }
        else if (zs.some((z) => ZS.some((y) => (ZONA_VEC[y] || []).includes(z)))) k += 0.4;
        else { k -= 0.8; no.push('no es de tu zona'); }
      } else if (iR >= 0 && d) {
        const dd = Math.min(...d.reg.map((r) => Math.abs(ORDEN_REG.indexOf(r) - iR)));
        if (dd === 0) { k += 1; si.push('vive en ' + REGIONES[S.reg]); } else if (dd === 1) k += 0.4; else { k -= 0.8; no.push('no se conoce en ' + REGIONES[S.reg]); }
      }
      if (S.alt != null && d && !altOk(id)) { k -= 0.4; no.push('altura'); }
      if (S.amb.length) { if (c.amb.some((x) => S.amb.includes(x))) { k += 0.5; si.push('ambiente'); } else k -= 0.3; }
      if (S.mes && conFlor && c.flor && c.flor.length) { if (near(c.flor, S.mes)) { k += 0.4; si.push('florece en ' + MESES_L[S.mes - 1]); } else { k -= 0.3; no.push('no florece en ' + MESES_L[S.mes - 1]); } }
      if (S.mes && conFruto && c.fruto && c.fruto.length) { if (near(c.fruto, S.mes)) { k += 0.3; si.push('con fruto en ' + MESES_L[S.mes - 1]); } else { k -= 0.3; no.push('sin fruto en ' + MESES_L[S.mes - 1]); } }
      out.push({ id, k, si, no });
    }
    const m = Math.max(...out.map((r) => r.k)); let t = 0;
    out.forEach((r) => { r.e = Math.exp(r.k - m); t += r.e; });
    out.forEach((r) => { r.p = r.e / t; });
    out.sort((a, b) => b.k - a.k || famCI(SP[a.id].familia).localeCompare(famCI(SP[b.id].familia)));
    return out;
  }

  // Color de flor que se ve en tus fotos (solo si no elegiste un color a mano y todas las fotos que lo muestran coinciden).
  function colorFoto() {
    if (S.colores.length || !window.COLORFOTO) return null;
    const cs = [...new Set(S.fotos.map((f) => f.col).filter(Boolean))];
    return cs.length === 1 ? cs[0] : null;
  }
  // ¿La planta de la foto probablemente no está en la app? Se ve una flor de un color y ninguna de las 3 más parecidas tiene flor de ese color (ni de un color vecino).
  function noEnApp() {
    if (!S.pred || !S.pred.length) return false;
    // Si el motor está bastante seguro, o la reconoce por una foto que confirmaste, el color de la foto no la descarta.
    if (S.pred[0].p >= 0.25 || S.pred[0].propia) return false;
    const k = colorFoto();
    return !!k && !S.pred.slice(0, 3).some((r) => CAT[r.sp] && COLORFOTO.calza(CAT[r.sp].colores, k) >= 0);
  }

  // Pregunta inteligente: la que más separa a las candidatas (ganancia de información).
  function mejorPregunta(ok) {
    if (S.analizando || S.nPreg >= 3 || ok.length < 2 || !(S.pred || S.colores.length)) return null;
    const w = ok.map((r) => r.p), tw = w.reduce((a, b) => a + b, 0);
    if (Math.max(...w) / tw >= 0.85) return null;
    const H = (ps) => -ps.filter((x) => x > 0).reduce((a, x) => a + x * Math.log2(x), 0);
    const H0 = H(w.map((x) => x / tw));
    let best = null;
    for (const q of PREG) {
      if (S.resp[q.k]) continue;
      const opts = q.o.filter(([v]) => ok.some((r) => (RASGOS[r.id][q.k] || []).includes(v)));
      if (opts.length < 2) continue;
      let Hc = 0;
      for (const [v] of opts) {
        const wv = ok.map((r, i) => (RASGOS[r.id][q.k] || []).includes(v) ? w[i] / RASGOS[r.id][q.k].length : 0);
        const pv = wv.reduce((a, b) => a + b, 0) / tw;
        if (pv > 0) { const t = wv.reduce((a, b) => a + b, 0); Hc += pv * H(wv.map((x) => x / t)); }
      }
      const g = H0 - Hc;
      if (g > 0.15 && (!best || g > best.g)) best = { q, g, opts };
    }
    return best;
  }
  function preguntaHTML(b) {
    return `<div class="preg"><b>${esc(b.q.q)}</b>
      <div class="pops">${b.opts.map(([v, n]) => `<button data-resp="${b.q.k}:${v}" data-preg="1">${ICO(b.q.k, v)}<span>${esc(n)}</span></button>`).join('')}</div>
      <button class="btn o" data-resp="${b.q.k}:nose" data-preg="1">No sé o no lo veo</button></div>`;
  }
  // Cada opción de hoja y flor lleva el recorte de su lámina del glosario.
  function ICO(k, v) {
    const q = PREG.find((x) => x.k === k), o = q && q.o.find((x) => x[0] === v), im = o && o[2] && GLO.img[o[2]];
    return im ? `<img class="ico" src="${im}" alt="" loading="lazy">` : '';
  }
  // Certeza en palabras (nunca porcentajes)
  const cert = (p) => p >= 0.75 ? 'Muy probable' : p >= 0.4 ? 'Probable' : p >= 0.15 ? 'Posible' : 'Poco probable';

  // ---------- Pantalla Identificar: 3 recuadros (Foto o color › Afinar › Identificar) ----------
  const valLugar = () => S.zonasSel && S.zonasSel.length ? (S.zonasSel.length === ZONAS.length ? 'Todas las zonas' : S.zonasSel.map(ZN).join(', ')) : (S.lugarN || S.ambTxt || '');
  const valTipo = () => S.tipos.map((t) => (TIPOS.find((x) => x.id === t) || {}).n).filter(Boolean).join(', ');
  const valResp = (K) => { const n = nResp(K); return n ? `${n} de ${K.length}` : ''; };
  // Color con sus tonos vecinos: cada muestra es un degradé.
  const CGRAD = { blanco: 'linear-gradient(135deg,#ffffff,#f4ecd0)', amarillo: 'linear-gradient(135deg,#fff3a6,#f2c200,#f29a1f)', naranja: 'linear-gradient(135deg,#f7c06a,#ec8a2c,#d4531f)',
    rojo: 'linear-gradient(135deg,#e8603c,#c8352e,#8e1b2a)', rosado: 'linear-gradient(135deg,#ffc6dc,#d98bc4,#a970d0)', azul: 'linear-gradient(135deg,#a9c6f2,#5b5fc7,#6a3fa8)',
    verde: 'linear-gradient(135deg,#dfeab8,#8fae6a,#4f7a35)', cafe: 'linear-gradient(135deg,#a8724e,#6b2e2e,#3f1a22)' };
  const CTONO = { blanco: 'de blanco a crema', amarillo: 'de crema a naranjo claro', naranja: 'de amarillo a rojizo', rojo: 'de naranjo a granate', rosado: 'de rosado a lila', azul: 'de celeste a morado', verde: 'de verde claro a oscuro', cafe: 'de café a granate' };
  function bloque1() {
    const CORTO = { 'Rosado o lila': 'Rosado', 'Azul o morado': 'Azul', 'Café o granate': 'Café' };
    return `<div class="lbl3">Saca una foto de…</div>
      <div class="vias v6">${VIAS.map((v) => { const n = S.fotos.filter((f) => tieneO(f, v.o)).length; return `
        <button class="via ${n ? 'on' : ''}" data-pick="${v.o}"><img src="${viaImg(v)}" alt="">${n ? `<b class="cnt">${n}</b>` : ''}<span>${v.o === 'porte' ? 'Planta' : v.n}</span></button>`; }).join('')}
        <label class="via vgal"><input type="file" accept="image/*" multiple id="galVarias" hidden><i>🖼️</i><span>Galería</span></label>
      </div>
      ${S.fotos.some((f) => f.o === 'nose') ? `<div class="mfotos m2">${S.fotos.map((f, i) => f.o === 'nose' ? `<div><img src="${f.url}" alt=""><button class="x" data-quitafoto="${i}" aria-label="Quitar foto">×</button></div>` : '').join('')}</div>` : ''}
      
      ${avisoCalidad()}
      <div class="lbl3">O el color de la flor</div>
      <div class="sw s2">${COLORES.map((c) => `<button class="${S.colores.includes(c.id) ? 'on' : ''}" data-col="${c.id}"><i style="background:${CGRAD[c.id] || c.c}">${S.colores.includes(c.id) ? '✓' : ''}</i><span>${CORTO[c.n] || c.n}</span></button>`).join('')}</div>`;
  }
  // Lo que está afinando, en palabras, para la franja amarilla.
  function afinadoTxt(st) {
    const o = st || S, L = [];
    o.tipos.forEach((t) => { const x = TIPOS.find((y) => y.id === t); if (x) L.push(x.n); });
    PREG.forEach((q) => { const v = o.resp[q.k]; if (!v || v === 'nose') return; const op = q.o.find((x) => x[0] === v); if (op) L.push(op[1].split(' (')[0]); });
    return L;
  }
  const nAfinado = (st) => afinadoTxt(st).length;
  function franja(st, extra) {
    const L = afinadoTxt(st); if (!L.length) return '';
    return `<div class="afi"><b>Afinado:</b> ${esc(L.join(' · '))}${extra || ''}<br><button class="btn o afq" id="quitarAfinar">Quitar filtros de Afinar</button></div>`;
  }
  // La zona no se borra aquí: se cambia o se quita desde su propia fila (decisión de Jorge, B1).
  function quitarAfinar(st) { Object.assign(st, { tipos: [], resp: {}, nPreg: 0, pregHist: [] }); }
  const compartida = (st) => st === SA || st === SE;
  function sincZonas() {
    const z = misZonas(), m = modoLugar(), p = NOTAS.cfg().ultPos;
    [SA, SE, SD].forEach((st) => {
      if (!st || st.notaId) return; // una nota guardada conserva su propio lugar
      st.zonasSel = z.slice(); st.zona = null;
      if (m === 'gps' && p) { // el GPS vale siempre, también después de «Identificar de nuevo»
        const r = ecoGps(); Object.assign(st, { amb: r.amb, ambTxt: r.txt, pisoN: r.piso ? r.piso.n : '', pos: { lat: p.lat, lon: p.lon }, zona: r.zona || null, alt: p.alt != null ? p.alt : null, reg: p.lon > -76 && p.lon < -66 && p.lat < -17 ? regionPorLat(p.lat) : null });
      } else Object.assign(st, { amb: [], ambTxt: '', pisoN: '', pos: null, alt: null, reg: null });
    });
  }
  function ponerZonas(zs) { NOTAS.setCfg({ zonas: zs && zs.length ? [...new Set(zs.map(Number))] : null, lugar: zs && zs.length ? 'zonas' : 'todo' }); sincZonas(); }
  // GPS automático: se actualiza al abrir Identificar o Especies (como mucho cada 3 minutos), sin preguntar nada.
  // 5.8: si no hubo ubicación, reintenta cada 15 segundos (antes esperaba 3 minutos) y lo dice en pantalla.
  let gpsT = 0, gpsBusca = false;
  function pintarLineaZona() { document.querySelectorAll('.znota').forEach((a) => { a.outerHTML = lineaZona(); }); }
  function refrescarGps(forzar) {
    if (modoLugar() !== 'gps' || gpsBusca) return;
    const espera = NOTAS.cfg().ultPos && !NOTAS.gpsError() ? 180000 : 15000;
    if (!forzar && Date.now() - gpsT < espera) return;
    gpsT = Date.now(); gpsBusca = true; setTimeout(pintarLineaZona, 0);
    NOTAS.gps(25000).then((p) => {
      gpsBusca = false; gpsT = Date.now();
      if (!p) { pintarLineaZona(); return; }
      const a = NOTAS.cfg().ultPos, zAntes = (ecoGps() || {}).zona; NOTAS.setCfg({ ultPos: p });
      if (!a || (ecoGps() || {}).zona !== zAntes) render(true); else pintarLineaZona();
    }).catch(() => { gpsBusca = false; });
  }
  // Mientras se ve «Buscando…» sin ubicación, vuelve a intentar solo; y al volver a la app.
  setInterval(() => { if (!document.hidden && document.querySelector('.znota') && !misZonas().length) refrescarGps(); }, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refrescarGps(); });
  const lineaZona = () => {
    const m = modoLugar(), z = misZonas();
    let t;
    if (m === 'gps' && !z.length) {
      const e = NOTAS.gpsError();
      t = gpsBusca ? 'Buscando tu ubicación' : e === 1 ? 'La app no tiene permiso de ubicación. Por ahora busca en todo Chile' : NOTAS.cfg().ultPos ? 'Estás fuera de Chile: buscando en todo Chile' : gpsT ? 'Aún sin ubicación (se reintenta solo). Por ahora busca en todo Chile' : 'Buscando tu ubicación';
    } else t = m === 'todo' || !z.length ? 'Buscando en todo Chile' : `Buscando en ${m === 'gps' ? 'tu zona (GPS)' : 'tus zonas'}: ${esc(zonasTxt(z))}`;
    return `<a class="znota" href="#/miszonas">${t}. Se cambia en Ajustes ›</a>`;
  };
  function filasAfinar(m) {
    const ROWS = [['tipo', 'Tipo de especie', valTipo()], ['hoja', 'Hoja', valResp(HOJA_K)], ['flor', 'Flor', valResp(FLOR_K)]];
    return `<div class="rows">${ROWS.map(([k, t, v]) => `<a class="row ${v ? 'ok' : ''}" href="#/afina/${m}/${k}"><span><b>${t}</b>${v ? `<small>✓ ${esc(v)}</small>` : ''}</span><i>›</i></a>`).join('')}</div>${m === 'd' ? '' : lineaZona()}`;
  }
  // Aviso de foto mala (borrosa u oscura), antes de analizar.
  function avisoCalidad() {
    const m = S.fotos.map((f, i) => [f, i]).filter(([f]) => f.mala);
    return m.map(([f, i]) => `<div class="note mala"><b>${esc(f.mala)}</b> Saca otra para que la app la reconozca mejor.
      <div class="dos"><button class="btn o" data-quitafoto="${i}">Quitarla</button><button class="btn" data-pick="${f.o}">Sacar otra</button></div></div>`).join('');
  }
  function avisoZona() {
    if (!ZDL.nativo) return '';
    const z = zonaAct(), c = NOTAS.cfg();
    if (!ZDL.online()) return Object.keys(ZONAS).some((k) => ZDL.estado(ZONAS[k].id)) ? '' : `<a class="banner" href="#/zonas">Sin señal: verás una sola foto por especie. Baja tus zonas en Ajustes ›</a>`;
    if (ZDL.estado(z) || c.avisoZ === z) return '';
    return `<div class="banner bz"><a href="#/zonas"><b>Baja «${esc(ZN(z))}»</b> para usar la app sin señal ›</a><button class="x" data-noavisoz="${z}" aria-label="Cerrar">×</button></div>`;
  }
  // Identificar: dos paneles que se deslizan (1 Foto o color, 2 Afinar) y un panel fijo abajo.
  let panelId = 0;
  function identificar() {
    setBar('', false, 'inicio');
    const na = nAfinado(SA);
    setTimeout(() => { const tr = $('#ptrack'); if (tr) { tr.scrollLeft = panelId * tr.clientWidth; } }, 0);
    refrescarGps();
    return `<div class="idtop"><h1>¿Qué especie es?</h1></div>
      <div class="ptabs"><button class="${panelId === 0 ? 'on' : ''}" data-panel="0"><span class="pn">1</span>Foto o color</button><button class="${panelId === 1 ? 'on' : ''}" data-panel="1"><span class="pn">2</span>Afinar${na ? `<small>${na}</small>` : ''}</button></div>
      <div class="pwrap"><div class="ptrack" id="ptrack">
        <section class="pnl">${bloque1()}</section>
        <section class="pnl">${franja(SA)}${filasAfinar('a')}</section>
      </div></div>
      <div class="fijo f2">
        <button class="btn xl" id="identificar">IDENTIFICAR</button>
        <div class="dos2"><button class="btn o" id="guardarYa">Guardar</button><a class="btn o" href="#/clave/r/">Sin foto ni flor</a></div>
        <button class="btn o rojo2" id="limpiar">↺ Identificar de nuevo</button>
      </div>`;
  }
  function marcarPanel(i) {
    panelId = i;
    document.querySelectorAll('[data-panel]').forEach((b) => { if (b.closest('.ptabs')) b.classList.toggle('on', +b.dataset.panel === i); });
    document.querySelectorAll('.pdots i').forEach((d, j) => d.classList.toggle('on', j === i));
  }
  document.addEventListener('scroll', (e) => { const t = e.target; if (t.id !== 'ptrack') return; const i = Math.round(t.scrollLeft / t.clientWidth); if (i !== panelId) marcarPanel(i); }, true);

  // ---------- Carrusel con flechas ‹ ›, contador y nombre de la parte ----------
  const CARS = {}; let nCar = 0;
  const marca = (p) => p.fuente === 'propia' ? `<span class="badge">${esc(p.de ? p.de.trim().charAt(0).toUpperCase() : 'Tú')}</span>` : '';
  function carrusel(list, tuya) {
    const id = 'c' + (++nCar); CARS[id] = list;
    if (!list.length) return '';
    return `<div class="car" data-car="${id}"><div class="ctrack">${list.map((p, i) => `<div class="cs" data-ci="${i}"><img ${i > 1 ? 'loading="lazy"' : ''} src="${p.f}" alt="" draggable="false">${p.c ? `<span class="corg">${esc(p.c)}</span>` : ''}${marca(p)}</div>`).join('')}</div>
      ${list.length > 1 ? `<button class="cprev" aria-label="Anterior">‹</button><button class="cnext" aria-label="Siguiente">›</button><span class="ccnt">1/${list.length}</span>` : ''}
      ${tuya ? `<button class="ctuya" data-lado="${esc(tuya.sp)}" aria-label="Comparar con tu foto"><img src="${tuya.url}" alt=""></button>` : ''}</div>`;
  }
  // Fotos de una especie para el carrusel: la parte fotografiada, hoja, flor, fruto, tronco, planta entera; la lámina al final.
  function fotosCar(sp, o, max) {
    const orden = [...new Set([o, 'hoja', 'flor', 'fruto', 'tronco', 'porte'].filter(Boolean).concat(ORG_ORDER))];
    const out = [];
    for (const k of orden) photosV(sp, k).forEach((p) => out.push(Object.assign({}, p, { f: p.f, c: ORG[k] })));
    const L = max ? out.slice(0, max) : out;
    if (!L.length && mini(sp)) L.push({ f: mini(sp), c: '' });
    const lam = o && hayLam(plate(sp, o)) ? plate(sp, o) : hayLam(plate(sp)) ? plate(sp) : null;
    if (lam) L.push({ f: lam, c: 'Lámina', lam: true });
    return L;
  }
  const sinZonaHTML = (sp) => !ZDL.online() && faltanFotos(sp) ? `<p class="hint sz">Sin señal: baja su zona para ver todas sus fotos. <a href="#/zonas">Bajar zonas ›</a></p>` : '';

  let verN = 10;
  function resultados() {
    setBar('Resultados', true, 'inicio');
    let h = '<button class="btn o rnuevo" data-reinicia="1">↺ Identificar de nuevo</button>';
    if (S.fotos.length) h += `<div class="tuyas">${S.fotos.map((f) => `<img src="${f.url}" alt="">`).join('')}${S.analizando ? '<b>Mirando tus fotos…</b>' : S.err ? `<span>${esc(S.err)}</span>` : ''}</div>`;
    if (S.analizando) return h;
    h += avisoCalidad();
    h += gemHTML();
    if (!hayEntrada()) return h + `<div class="note"><b>Aún no elegiste nada.</b> Vuelve y saca una foto o elige el color de la flor. También puedes buscar por nombre en <a href="#/especies">Especies</a>.</div>`;
    const L = ordenar(), o = ORG_RES(), fuera = noEnApp(), poco = !!S.pred && (fuera || L[0].p < 0.25), kc = colorFoto();
    if (fuera) h += `<div class="note"><b>No la reconozco.</b> Puede ser una planta de jardín o de otro país, que no está en la app. ${kc ? 'Estas son las especies de la app más parecidas, con flor ' + (COLORES.find((c) => c.id === kc) || { n: '' }).n.toLowerCase() + ':' : 'Estas son las especies de la app más parecidas:'}</div>`;
    if (poco && !fuera) { const gp = {}; L.slice(0, 15).forEach((r) => { const g = SP[r.id].genero; gp[g] = (gp[g] || 0) + (r.p || 0); });
      const gt = Object.keys(gp).sort((a, b) => gp[b] - gp[a])[0], ng = L.slice(0, 15).filter((r) => SP[r.id].genero === gt).length;
      if (gt && GEN[gt] && ng >= 2 && gp[gt] >= 0.45) h += `<div class="note"><b>Es un <i>${GEN[gt].nombre}</i>, pero no sé cuál.</b> Hay varias muy parecidas. Estas son las más probables:</div>`; }
    h += L.slice(0, verN).map((r, i) => tarjeta(r, o, i, poco)).join('');
    h += `<div class="acc4">${L.length > verN ? '<button class="btn o" id="verMas">Ver 10 más</button>' : ''}
      <button class="btn o" id="otraFoto">+ Agregar otra foto</button>
      ${(S.fotos.length || S.colores.length) && !S.notaId ? '<button class="btn o" id="guardarYa">Guardar para identificar después</button>' : ''}
      <a class="btn o" href="#/afinar/a">Afinar</a>
      <button class="btn o rnuevo" data-reinicia="1">↺ Identificar de nuevo</button></div>`;
    return h;
  }
  const famLink = (fid) => `<a href="#/familia/${fid}">${famCI(fid)}</a>`;
  const genLink = (gid) => `<a href="#/genero/${gid}"><i>${GEN[gid].nombre}</i></a>`;
  function tarjeta(r, o, i, poco) {
    const s = SP[r.id], tuya = S.fotos.length ? { sp: r.id, url: S.fotos[0].url } : null;
    return `<article class="res">
      <div class="rnum">${i + 1}</div>
      ${carrusel(fotosCar(r.id, o), tuya)}${sinZonaHTML(r.id)}
      <div class="tax">${famLink(s.familia)} › ${genLink(s.genero)}</div>
      <h3><i>${s.cientifico}</i></h3>
      <div class="com">${comTxt(r.id)}</div>${introTag(r.id)}
      ${puntosHTML(puntosSp(r.id).slice(0, 1)).replace('<ol class="pts">', '<ol class="pts uno">')}
      <div class="racc"><button class="btn sm" data-esesta="${r.id}">Es esta</button><a class="btn sm o" href="#/especie/${r.id}">Ver ficha</a></div>
    </article>`;
  }
  const filaRes = (r) => `<a href="#/especie/${r.id}"><img loading="lazy" src="${cover(r.id)}" alt=""><div><b>${sciI(r.id)}</b><i>${comTxt(r.id)}</i>${introTag(r.id)}</div><span class="chev">›</span></a>`;

  // Tu foto al lado de la candidata (arriba la tuya, abajo la especie)
  function lado(sp) {
    setBar('Comparar', true, 'inicio');
    const o = ORG_RES(), s = SP[sp];
    return `<div class="lado"><div class="lbl">Tu foto</div>${carrusel(S.fotos.map((f) => ({ f: f.url, c: ORG[f.o] })))}
      <div class="lbl"><i>${s.cientifico}</i> <span class="com">${comTxt(sp)}</span></div>${carrusel(fotosCar(sp, o))}</div>
      ${puntosHTML(puntosSp(sp).slice(0, 2))}
      <div class="racc"><button class="btn sm" data-esesta="${sp}">Es esta</button><a class="btn sm o" href="#/especie/${sp}">Ver ficha</a></div>`;
  }

  // Afinar: arriba la pregunta que más separa a las candidatas; abajo lugar, tipo, hoja y flor.
  function afinar(m) {
    setBar('Afinar', true, m === 'e' ? 'especies' : 'inicio');
    if (m === 'e') return `<h1>Afinar</h1>${franja(SE)}${filasAfinar('e')}<button class="btn xl" data-volver="1">LISTO</button>`;
    const b = m === 'a' && !S.analizando && hayEntrada() ? mejorPregunta(ordenar().slice(0, 30)) : null;
    return `<h1>Afinar</h1>${b ? preguntaHTML(b) : ''}${filasAfinar(m)}
      ${m === 'a' ? '<button class="btn xl" id="verRes">VER RESULTADOS</button>' : '<button class="btn xl" data-volver="1">LISTO</button>'}`;
  }

  function hojaFotos(organo) {
    sheet('Foto de ' + ORG[organo].toLowerCase(), `
      <p class="guia">${esc(GUIA[organo])}</p>
      <label class="btn"><input type="file" accept="image/*" capture="environment" data-via="${organo}" hidden>Sacar foto ahora</label>
      <label class="btn o"><input type="file" accept="image/*" multiple data-via="${organo}" hidden>Elegir de la galería</label>
      ${(() => { const L = S.fotos.map((f, i) => [f, i]).filter(([f]) => tieneO(f, organo)); return L.length ? `<p class="hint">Tus fotos de ${ORG[organo].toLowerCase()}. Toca × para quitar una.</p><div class="mfotos">${L.map(([f, i]) => `<div><img src="${f.url}" alt=""><button class="x" data-quitafoto="${i}" aria-label="Quitar foto">×</button></div>`).join('')}</div>` : '<p class="hint">Puedes sumar varias fotos de la misma planta (flor, hoja, fruto): la app las combina.</p>'; })()}`, 'Cancelar');
  }
  function limpiarFotos(st) { st = st || S; st.fotos.forEach((f) => URL.revokeObjectURL(f.url)); st.fotos = []; st.pred = null; st.err = null; st.organo = null; st.nPreg = 0; st.pregHist = []; }
  async function agregarFotos(files, organo, orgs) {
    const st = S;
    const nuevas = files.map((f, i) => { const os = orgs ? [].concat(orgs[i]) : [organo]; return { url: URL.createObjectURL(f), file: f, o: orgs ? orgPrin(os) : organo, os, t: f.lastModified }; });
    nuevas.forEach((f) => st.fotos.push(f)); st.tFotos = Date.now(); st.guardada = null;
    nuevas.forEach((f) => { f.chico = NOTAS.achicar(f.file); }); // se achica mientras eliges: «Es esta» queda instantáneo
    nuevas.forEach(async (f) => { f.mala = await calidad(f.file); if (f.mala && S === st) render(true); });
    nuevas.forEach(async (f) => { f.gps = await NOTAS.gpsFoto(f.file); });
    const t = Math.min(...st.fotos.map((f) => f.t || Date.now()));
    st.mes = new Date(t).getMonth() + 1; // el mes sale de la fecha de la foto
    st.organo = st.organo || nuevas.map((f) => f.o).find((o) => o && o !== 'nose') || null;
    render(true);
    if (st === SA) analizar(st);
  }
  // ¿Dónde estás? Ciudad o pueblo: las plantas de jardín pesan más. Campo, parque o lejos de pueblos: pesan menos. Sin señal (GPS y lista de lugares de la app).
  let LUGC = null;
  function entorno(la, lo) {
    if (la == null || lo == null) return null;
    if (!LUGC) LUGC = String(window.LUG2 || '').split('\n').map((l) => l.split('|')).filter((x) => x[3] === 'p' || x[3] === 'n').map(([n, a, b, k, p]) => [+a, +b, k, +p]);
    const km = (a, b) => { const dy = (a - la) * 111, dx = (b - lo) * 111 * Math.cos(la * Math.PI / 180); return Math.sqrt(dx * dx + dy * dy); };
    let ciudad = false, parque = false, pueblo = 1e9;
    for (const [a, b, k, p] of LUGC) {
      if (Math.abs(a - la) > 0.2 || Math.abs(b - lo) > 0.25) continue;
      const d = km(a, b);
      if (k === 'n') { if (d < 3) parque = true; continue; }
      if ((p === 1 && d < 8) || (p === 2 && d < 2.5) || (p === 3 && d < 1)) ciudad = true;
      pueblo = Math.min(pueblo, d);
    }
    if (ciudad) return 'ciudad'; // los parques dentro de la ciudad también son jardines
    if (parque || pueblo > 5) return 'campo';
    return null;
  }
  function piJardin(st) {
    const ZS = st.zonasSel && st.zonasSel.length ? st.zonasSel : [];
    if (ZS.includes(10)) return 4;
    const pos = st.pos || NOTAS.cfg().ultPos, e = pos ? entorno(pos.lat, pos.lon) : null;
    return e === 'ciudad' ? 2 : e === 'campo' ? 0.1 : 0.35;
  }
  async function analizar(st) {
    if (!st.fotos.length) { st.pred = null; return; }
    st.analizando = true; st.err = null; if (S === st) render(true);
    try {
      for (const ph of st.fotos) if (!ph.emb) { const cv = await RECO.abrirFoto(ph.file); ph.emb = await RECO.embedImg(cv, true); ph.col = window.COLORFOTO ? COLORFOTO.detectar(cv) : null; const rc = ph.col && COLORFOTO.recorte && COLORFOTO.recorte(cv, ph.col); if (rc) ph.emb = ph.emb.concat(await RECO.embedImg(rc, true)); }
      if (!st.fotos.length || st.fotos.some((p) => !p.emb)) { st.analizando = false; st.pred = null; return; } // empezó de nuevo mientras miraba las fotos
      st.pred = RECO.rank(st.fotos.map((p) => p.emb), piJardin(st), st.fotos.map((p) => p.o));
      if (window.APRENDE) st.pred = APRENDE.ajustar(st.pred, st.fotos.map((p) => p.emb));
      if (!st.pred.length || !isFinite(st.pred[0].p)) throw new Error('sin resultado');
    } catch (e) { st.pred = null; st.err = 'No pude analizar la foto (' + ((e && e.message) || 'error') + '). Prueba con otra foto o elige el color de la flor.'; console.error(e); }
    st.analizando = false;
    if (S === st) render(true);
    gemPedir(st);
  }

  // ---------- 5.8: con señal, Gemini mira las mismas fotos; además, «Ver en Google Lens» ----------
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  let SPN = null;
  function spDeNombre(t) {
    if (!SPN) { SPN = {}; Object.keys(SP).forEach((id) => { const s = SP[id]; [s.cientifico, s.sinonimo].forEach((x) => { if (x) String(x).split(/[;,]/).forEach((y) => { const k = norm(y).split(' ').slice(0, 2).join(' '); if (k && !SPN[k]) SPN[k] = id; }); }); }); }
    return SPN[norm(t).split(' ').slice(0, 2).join(' ')] || null;
  }
  async function gemPedir(st) {
    if (!st.fotos.length || !ZDL.online() || !NOTAS.clave()) { st.gem = null; return; }
    const k = st.fotos.map((f) => f.url).join('|'); if (st.gem && st.gem.k === k) return;
    st.gem = { k, cargando: true }; if (S === st) render(true);
    try {
      const pos = st.pos || NOTAS.cfg().ultPos, lugar = pos ? [cerca(pos.lat, pos.lon), `coordenadas ${pos.lat.toFixed(3)}, ${pos.lon.toFixed(3)}`, 'Chile'].filter(Boolean).join(', ') : 'Chile';
      const partes = [...new Set(st.fotos.map((f) => ORG[f.o]).filter((x) => x && x !== 'Sin parte'))].join(', ').toLowerCase();
      const L = await NOTAS.identificar(st.fotos.map((f) => f.file), { lugar, partes, mes: MESES[new Date().getMonth()] });
      if (!st.gem || st.gem.k !== k) return;
      st.gem = { k, lista: (L || []).map((x) => Object.assign({}, x, { id: spDeNombre(x.cientifico) })) };
    } catch (e) { if (st.gem && st.gem.k === k) st.gem = { k, err: e.message || 'error' }; }
    if (S === st) render(true);
  }
  const SEG = { alta: 'muy probable', media: 'probable', baja: 'poco seguro' };
  function gemHTML() {
    if (!S.fotos.length) return '';
    const lens = ZDL.online() ? '<button class="btn o lensb" id="lens">Ver en Google Lens</button>' : '';
    const g = S.gem; if (!g) return lens ? `<div class="gem">${lens}</div>` : '';
    if (g.cargando) return `<div class="gem"><b>Con internet</b><p class="hint"><i class="spin"></i>Gemini está mirando tus fotos…</p>${lens}</div>`;
    if (g.err) return `<div class="gem"><b>Con internet</b><p class="hint">Gemini no pudo ahora (${esc(g.err)}).</p>${lens}</div>`;
    if (!g.lista.length) return `<div class="gem"><b>Con internet</b><p class="hint">Gemini no la reconoció.</p>${lens}</div>`;
    return `<div class="gem"><b>Con internet, Gemini dice:</b>${g.lista.map((x, i) => `<div class="gemr"><span class="gn">${i + 1}</span><div><i>${esc(x.id ? SP[x.id].cientifico : x.cientifico)}</i>${x.comun ? ` <span class="hint">(${esc(x.comun)})</span>` : ''}<small>${esc(SEG[x.seguridad] || '')}${x.id ? '' : ' · no está en la app'}</small></div>${x.id ? `<button class="btn sm" data-esesta="${x.id}">Es esta</button>` : ''}</div>`).join('')}${lens}</div>`;
  }
  async function abrirLens() {
    const f = S.fotos[0]; if (!f) return;
    const C = window.Capacitor, P = C && C.Plugins;
    if (P && P.Share && P.Filesystem && C.isNativePlatform && C.isNativePlatform()) {
      try { const b = await NOTAS.achicar(f.file, 1600), r = new FileReader(); const data = await new Promise((ok) => { r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(b); });
        const w = await P.Filesystem.writeFile({ path: 'lens.jpg', data, directory: 'CACHE' });
        await P.Share.share({ title: 'Planta', files: [w.uri], dialogTitle: 'Elige Google Lens (o Google)' }); } catch (e) { if (!/cancel/i.test((e && e.message) || '')) toast('No se pudo abrir Lens'); }
      return;
    }
    window.open('https://lens.google.com/', '_blank');
  }

  // ---------- Lugares con nombre (sin señal): pueblos, estancias, cerros, ríos, rutas, puentes… ----------
  const KIND = { p: 'pueblo', e: 'estancia o fundo', c: 'cerro', v: 'volcán', s: 'paso', g: 'glaciar', r: 'río', l: 'lago', b: 'bahía', f: 'fiordo o canal', n: 'parque o reserva', t: 'faro', a: 'valle', k: 'punta o cabo', y: 'playa', x: 'aeródromo', u: 'puente', h: 'refugio', i: 'isla' };
  let LUG = null;
  const lugares = () => {
    if (LUG) return LUG;
    LUG = (window.LUGARES || []).map(([n, la, lo]) => ({ n, la, lo, k: '', p: 1, q: norm(n) }));
    String(window.LUG2 || '').split('\n').forEach((l) => { const [n, la, lo, k, p] = l.split('|'); if (n) LUG.push({ n, la: +la, lo: +lo, k, p: +p || 3, q: norm(n) }); });
    return LUG;
  };
  window.LUG_MAPA = lugares().map((l) => [l.n, l.la, l.lo, l.p]);
  function cerca(la, lo) {
    let best = null, bd = 1e9; const K = Math.cos(la * Math.PI / 180);
    for (const l of lugares()) { const d = Math.hypot(l.la - la, (l.lo - lo) * K) * 111 * (l.p === 3 ? 1.6 : 1); if (d < bd) { bd = d; best = l; } }
    if (!best || bd > 80) return '';
    return `${bd < 2 ? 'En' : 'Cerca de'} ${best.n}${best.k ? ` (${KIND[best.k]})` : ''}`;
  }
  function buscarLugar(q) {
    q = norm(q); if (q.length < 2) return [];
    return lugares().filter((l) => l.q.includes(q)).sort((a, b) => (a.q.startsWith(q) ? 0 : 1) - (b.q.startsWith(q) ? 0 : 1) || a.p - b.p).slice(0, 8);
  }
  function usarLugar(st, la, lo, alt) {
    const r = ecosistema(la, lo, alt == null ? null : alt);
    st.amb = r.amb; st.ambTxt = r.txt; st.pisoN = r.piso ? r.piso.n : ''; st.pos = { lat: la, lon: lo }; st.zona = r.zona || null;
    if (st.zona) { st.ambTxt += ` Zona: ${ZN(st.zona)}.`; NOTAS.setCfg({ zona: st.zona }); if (compartida(st)) { ponerZonas([st.zona]); toast('Tu zona quedó: ' + ZN(st.zona)); } }
    st.lugarN = cerca(la, lo);
    if (lo > -76 && lo < -66 && la < -17) { st.reg = regionPorLat(la); st.ambTxt += ` ${REGIONES[st.reg]}.`; }
    st.alt = alt != null ? alt : null;
  }
  async function detectarAmbiente() {
    const st = S; st.gpsBusy = true; render(true);
    const p = await NOTAS.gps(30000);
    st.gpsBusy = false;
    if (!p) st.gpsErr = 'No hubo señal GPS. Toca tu lugar en el mapa o búscalo por nombre.';
    else { st.gpsErr = ''; usarLugar(st, p.lat, p.lon, p.alt); NOTAS.setCfg({ ultPos: p }); }
    if (S === st) render(true);
  }

  // Qué significa cada opción de «Tipo de planta» (botón «i»).
  const TDEF = {
    trepadora: ['Trepadora', 'Planta que sube apoyándose en otras plantas, rocas o cercos. Se enrosca o se agarra con zarcillos (hilos que se enrollan), espinas o raíces. Ejemplos: copihue, enredaderas.'],
    suculenta: ['Carnosa o cactus', 'Planta con hojas o tallos gruesos y jugosos, que guardan agua para aguantar la sequía. Incluye los cactus, que casi siempre tienen espinas en vez de hojas.'],
    acuatica: ['En el agua', 'Vive dentro del agua o en suelo siempre empapado: lagunas, ríos, vegas y turberas. Puede estar sumergida, flotar o tener solo la base en el agua.'],
    sobre: ['Sobre otra planta', 'Vive pegada a otra planta. Algunas solo se apoyan en ella y no le hacen daño, como los helechos y musgos que cuelgan de los troncos. Otras se alimentan de ella, como el quintral.'],
    pasto: ['Pasto o junco', 'Hojas largas y delgadas como cintas, que nacen desde la base, y flores pequeñas sin pétalos de colores, en espigas o penachos. Incluye pastos, juncos y cortaderas.'],
    helecho: ['Helecho', 'No tiene flores ni semillas. Sus hojas (frondas) nacen enrolladas como un caracol y por debajo suelen tener puntitos café, que guardan el polvo con que se reproduce.'],
    bulbo: ['Con bulbo', 'Bajo tierra guarda una «cebolla» o un tallo engrosado donde junta reserva. Por eso brota y florece cada año aunque se seque arriba. Ejemplos: añañuca, huilli.'],
    hongo: ['Hongo o liquen', 'No son plantas. El hongo no es verde y sale como callampa o costra. El liquen es una mancha o barbita verde grisácea, amarilla o naranja sobre rocas, troncos o suelo.'],
  };
  // ---------- Afina: una pregunta por pantalla ----------
  let MAPA_ECO = null, UB = null;
  function afina(m, k, i) {
    const tab = m === 'e' ? 'especies' : 'inicio';
    if (k === 'tipo') {
      setBar('Afinar · Tipo', true, tab);
      const bt = (t) => { const on = S.tipos.includes(t.id); return `<button class="tc ${on ? 'on' : ''}" data-tipo="${t.id}"><img src="${t.img}" alt=""><span>${on ? '✓ ' : ''}${esc(t.n)}</span>${t.d ? `<small>${esc(t.d)}</small>` : ''}</button>`; };
      const ch = (t) => { const on = S.tipos.includes(t.id); return `<button class="chipt ${on ? 'on' : ''}" data-tipo="${t.id}">${on ? '✓ ' : ''}${esc(t.n)}<span class="ii" data-tinfo="${t.id}" role="button" aria-label="Qué significa">i</span></button>`; };
      const G = (g) => TIPOS.filter((t) => t.grp === g);
      return `<h1>¿Qué tipo de planta es?</h1><p class="lead">Mira la forma, no el tamaño. Según la Universidad de Concepción.</p>
        <div class="tipos">${G('forma').map(bt).join('')}</div>
        <div class="lbl">¿Tiene algo especial? <span class="opc">(opcional)</span></div><div class="chipsT">${G('esp').map(ch).join('')}</div>
        <div class="lbl">¿Se parece a…? <span class="opc">(opcional)</span></div><div class="chipsT">${G('parece').map(ch).join('')}</div>
        <a class="btn o" href="#/decidir/${m}">¿Cómo decidir? Responde sí o no</a>
        <div class="dos"><button class="btn o" data-tiponose="1">No sé</button><button class="btn" data-volver="1">LISTO</button></div>`;
    }
    if (k === 'hoja' || k === 'flor') {
      const K = k === 'hoja' ? HOJA_K : FLOR_K, n = Math.max(0, Math.min(K.length - 1, +i || 0)), q = PREG.find((x) => x.k === K[n]);
      setBar(`Afinar · ${k === 'hoja' ? 'Hoja' : 'Flor'}`, true, tab);
      const sig = n + 1 < K.length ? `#/afina/${m}/${k}/${n + 1}` : 'volver';
      return `<div class="dots">${K.map((x, j) => `<i class="${j === n ? 'on' : S.resp[x] ? 'ok' : ''}"></i>`).join('')}</div>
        <div class="step">${k === 'hoja' ? 'La hoja' : 'La flor'} · pregunta ${n + 1} de ${K.length}</div>
        <h1>${esc(q.q)}</h1>${q.ayuda ? `<p class="lead">${esc(q.ayuda)}</p>` : ''}
        <div class="hbs ${q.o.length > 4 ? 'tres' : ''}">${q.o.map(([v, t, g]) => `<button class="hb ${S.resp[q.k] === v ? 'on' : ''}" data-afresp="${q.k}:${v}" data-sig="${sig}">${g && GLO.img[g] ? `<img src="${GLO.img[g]}" alt="">` : `<b class="hbt">${esc(t.split(' (')[0])}</b>`}<span>${S.resp[q.k] === v ? '✓ ' : ''}${esc(t)}</span></button>`).join('')}</div>
        <button class="btn o" data-afresp="${q.k}:nose" data-sig="${sig}">No sé o no lo veo</button>
        <div class="dos">${n ? `<button class="btn o" data-afir="#/afina/${m}/${k}/${n - 1}">‹ Anterior</button>` : ''}<button class="btn" data-volver="1">Listo</button></div>`;
    }
    // Lugar, en este orden: GPS · zonas en el mapa · un punto en el mapa · Listo
    setBar('Afinar · Lugar', true, tab);
    return `<h1>¿Dónde estás?</h1>
      <button class="btn" id="gpsAmb">${S.gpsBusy ? 'Buscando GPS…' : 'Usar mi GPS'}</button>
      ${S.gpsErr ? `<p class="hint">${esc(S.gpsErr)}</p>` : ''}
      <a class="btn o" href="#/zonas-elegir/${m}">Elegir zonas en el mapa${S.zonasSel && S.zonasSel.length ? ' · ' + S.zonasSel.length : ''}</a>
      <a class="btn o" href="#/punto/${m}">Elige un punto en el mapa</a>
      <div id="ubcard">${lugarActHTML()}</div>
      <button class="btn o" data-volver="1">Listo</button>`;
  }
  // Mapa a pantalla completa: tocas donde estás (o usas el GPS) y la app te ubica sola en su zona.
  function punto(m) {
    setBar('Elige un punto', true, m === 'e' ? 'especies' : 'inicio');
    setTimeout(() => {
      const cv = document.getElementById('ecocv'); if (!cv) return;
      MAPA_ECO = MapaEco(cv, (la, lo) => { UB = { lat: la, lon: lo }; pintarUb(); });
      const pos = S.pos || NOTAS.cfg().ultPos; if (pos) MAPA_ECO.ver(pos.lat, pos.lon, 1.2);
    }, 0);
    UB = null;
    return `<input id="ubq" class="glq" type="search" placeholder="Busca: pueblo, estancia, cerro, río…" autocomplete="off"><div id="ubres" class="ubres"></div>
      <div class="ecow big"><canvas id="ecocv"></canvas><div class="ecoz"><button data-ecoz="1.8" aria-label="Acercar">+</button><button data-ecoz="0.55" aria-label="Alejar">−</button></div>
      <button class="ecogps" id="ubgps">${S.gpsBusy ? 'Buscando…' : '◎ Mi GPS'}</button></div>
      <div id="ubcard"><div class="note">Toca el mapa donde estás. Acerca con dos dedos: aparecen pueblos, estancias, cerros y ríos.</div></div>`;
  }
  const lugarActHTML = () => S.ambTxt || (S.zonasSel && S.zonasSel.length) ? `<div class="note"><b>✓ ${esc(S.lugarN || valLugar() || 'Lugar elegido')}</b><br>${esc(S.ambTxt)}${S.pisoN ? `<br><span class="hint">${esc(S.pisoN)}</span>` : ''}${S.pos ? avisoParque(S.pos.lat, S.pos.lon) : ''}
      <button class="btn o" id="quitarLugar">Quitar el lugar</button></div>` : '<div class="note">Toca el mapa donde estás. Acerca con dos dedos: aparecen pueblos, estancias, cerros y ríos.</div>';
  function pintarUb() {
    const el = document.getElementById('ubcard'); if (!el || !UB) return;
    const r = ecosistema(UB.lat, UB.lon, null), reg = regionPorLat(UB.lat), cn = cerca(UB.lat, UB.lon);
    el.innerHTML = `<div class="note"><b>${esc(cn || (r.piso ? r.piso.s : r.txt))}</b><br>${esc(r.piso ? r.piso.s : r.txt)}${r.zona ? `<br>Zona: <b>${esc(ZN(r.zona))}</b>` : ''}<br><span class="hint">${REGIONES[reg]}</span>
      ${avisoParque(UB.lat, UB.lon)}<button class="btn xl" id="ubusar">USAR ESTE PUNTO</button></div>`;
  }
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'ubq') return;
    const L = buscarLugar(e.target.value.trim());
    document.getElementById('ubres').innerHTML = L.map((l) => `<button data-ubir="${l.la},${l.lo}">${esc(l.n)}${l.k ? ` <small>${KIND[l.k]}</small>` : ''}</button>`).join('');
  });

  // ---------- DESPUÉS: guardar ahora, identificar con calma más tarde ----------
  let recD = null, recDTimer = null;
  function despues() {
    setBar('Guardar para después', true, 'inicio');
    setTimeout(contarGuardadas, 0);
    return `<h1>Guardar para identificar después</h1>
      <a class="banner" href="#/despues/lista" id="dban" style="display:none"></a>
      <section class="caja"><div class="ph"><span class="pn">1</span>Foto o color</div>${bloque1()}</section>
      <section class="caja"><div class="ph"><span class="pn">2</span>Afinar</div>${filasAfinar('d')}</section>
      <section class="caja"><div class="ph"><span class="pn">3</span>Tus notas</div>
      <textarea id="dtx" rows="3" placeholder="Qué ves, dónde, cómo es…">${esc(S.texto)}</textarea>
      ${S.audios.map((a, i) => `<div class="aud"><audio controls preload="none" src="${burl(a.blob)}"></audio><button class="x" data-deldaud="${i}" aria-label="Borrar audio">×</button></div>`).join('')}
      <button class="btn ${recD ? 'rec' : 'o'}" id="dgrabar">${recD ? 'Detener grabación · <span id="rt">0:00</span>' : 'Grabar una nota de voz'}</button>
      </section>
      <button class="btn xl" id="guardarDesp">GUARDAR</button>`;
  }
  async function contarGuardadas() {
    const el = $('#dban'); if (!el) return;
    const n = (await NOTAS.all()).filter((x) => !x.sp).length;
    if (!n) { el.remove(); return; }
    el.style.display = ''; el.innerHTML = `<b>${n}</b> guardada${n > 1 ? 's' : ''} para después <span>Ver ›</span>`;
  }
  let GUARDANDO_D = false;
  async function guardarDespues() {
    if (GUARDANDO_D) return; GUARDANDO_D = true;
    const b = $('#guardarDesp'); if (b) { b.disabled = true; b.innerHTML = '<i class="spin"></i>Guardando…'; }
    try { await guardarDespues2(); } finally { GUARDANDO_D = false; if (b && document.body.contains(b)) { b.disabled = false; b.textContent = 'GUARDAR'; } }
  }
  async function guardarDespues2() {
    const st = SD;
    if (!st.fotos.length && !st.colores.length && !st.texto.trim() && !st.audios.length) { toast('Agrega una foto, un color o una nota'); return; }
    if (recD) await pararGrabD();
    const n = NOTAS.nuevo(null);
    n.estado = 'confirmar'; n.texto = st.texto.trim();
    for (const f of st.fotos) n.fotos.push(await NOTAS.achicar(f.file));
    n.orgs = st.fotos.map((f) => f.o); n.orgsx = st.fotos.map((f) => f.os || [f.o]); n.fpos = st.fotos.map((f) => f.gps || null);
    n.audios = st.audios.map((a) => ({ blob: a.blob, dur: a.dur, trans: null, t: Date.now() }));
    const tf = st.fotos.map((f) => f.t).filter(Boolean);
    if (tf.length) n.fecha = new Date(Math.min(...tf)).toISOString();
    n.afina = { colores: st.colores, tipos: st.tipos, resp: st.resp, orgs: st.fotos.map((f) => f.o), reg: st.reg, zonasSel: st.zonasSel || [], amb: st.amb, ambTxt: st.ambTxt, pisoN: st.pisoN, lugarN: st.lugarN, alt: st.alt };
    if (st.pos) { n.lat = st.pos.lat; n.lon = st.pos.lon; }
    await NOTAS.put(n);
    if (!st.pos) NOTAS.gps().then(async (p) => { if (p) { Object.assign(n, p); await NOTAS.put(n); NOTAS.setCfg({ ultPos: p }); } });
    if (n.audios.length) correrCola();
    limpiarFotos(st); SD = nuevoEstado(); S = SD;
    toast('Guardada en Mis especies › Por identificar');
    location.hash = '#/notas/pend';
  }
  // «Guardar» en Identificar: la planta queda en Mis especies › Por identificar, con sus fotos, sin pasar por otra pantalla.
  let GUARDANDO_P = false;
  async function guardarYa(btn) {
    const st = SA;
    if (!st.fotos.length && !st.colores.length) { location.hash = '#/despues'; return; }
    if (GUARDANDO_P) return;
    if (st.guardadaP && await NOTAS.get(st.guardadaP)) { toast('Ya está en Por identificar'); location.hash = '#/notas/pend'; return; }
    GUARDANDO_P = true; if (btn) { btn.disabled = true; btn.innerHTML = '<i class="spin"></i>Guardando…'; }
    try {
      const n = NOTAS.nuevo(null); n.estado = 'confirmar'; n.texto = '';
      n.fotos = await Promise.all(st.fotos.map((f) => f.chico || (f.chico = NOTAS.achicar(f.file))));
      n.orgs = st.fotos.map((f) => f.o); n.orgsx = st.fotos.map((f) => f.os || [f.o]); n.fpos = st.fotos.map((f) => f.gps || null);
      const tf = st.fotos.map((f) => f.t).filter(Boolean); if (tf.length) n.fecha = new Date(Math.min(...tf)).toISOString();
      n.afina = { colores: st.colores, tipos: st.tipos, resp: st.resp, orgs: n.orgs };
      if (st.pred || st.colores.length) n.cand = ordenar().slice(0, 3).map((r) => r.id);
      const ex = n.fpos.find(Boolean) || st.pos; if (ex) { n.lat = ex.lat; n.lon = ex.lon; }
      await NOTAS.put(n); st.guardadaP = n.id; MIAS = null;
      if (!ex) NOTAS.gps().then(async (p) => { if (!p) return; const m = await NOTAS.get(n.id); if (m && m.lat == null) { Object.assign(m, p); await NOTAS.put(m); NOTAS.setCfg({ ultPos: p }); } });
      toast('Guardada en Mis especies › Por identificar'); location.hash = '#/notas/pend';
    } finally { GUARDANDO_P = false; }
  }
  function despuesLista() {
    setBar('Guardadas', true, 'inicio');
    setTimeout(pintarDL, 0);
    return `<h1>Guardadas para después</h1><div id="dlista"><p class="hint">Cargando…</p></div>`;
  }
  async function pintarDL() {
    const el = $('#dlista'); if (!el) return;
    const ns = (await NOTAS.all()).filter((x) => !x.sp);
    el.innerHTML = ns.length ? ns.map((n) => `<div class="dcard">${n.fotos[0] ? `<img src="${burl(n.fotos[0])}" alt="">` : '<span class="noimg"></span>'}
      <div><b>${fechaTxt(n.fecha)}</b><i>${esc((n.afina && n.afina.lugarN) || (n.lat != null ? ecosistema(n.lat, n.lon, n.alt).txt : 'Sin lugar'))}</i>${n.texto ? `<em>${esc(n.texto.slice(0, 80))}</em>` : ''}</div>
      <button class="btn sm" data-idnota="${n.id}">Identificar ahora</button><a class="lnk" href="#/nota/${n.id}">Ver o borrar la nota</a></div>`).join('')
      : '<div class="note">No tienes nada guardado.</div>';
  }
  async function identificarNota(id) {
    const n = await NOTAS.get(id); if (!n) return;
    limpiarFotos(SA); Object.assign(SA, nuevoEstado());
    const a = n.afina || {};
    Object.assign(SA, { colores: a.colores || [], tipos: TIPO_NUEVO(a.tipos), resp: a.resp || {}, reg: a.reg || null, zonasSel: a.zonasSel || [], amb: a.amb || [], ambTxt: a.ambTxt || '', pisoN: a.pisoN || '', lugarN: a.lugarN || '', alt: a.alt == null ? null : a.alt });
    if (n.lat != null) { SA.pos = { lat: n.lat, lon: n.lon }; if (!SA.ambTxt) usarLugar(SA, n.lat, n.lon, n.alt); }
    SA.mes = new Date(n.fecha).getMonth() + 1;
    SA.fotos = n.fotos.map((b, i) => ({ url: URL.createObjectURL(b), file: b, o: (a.orgs || [])[i] || 'hoja', gps: (n.fpos || [])[i] || null }));
    SA.organo = SA.fotos.length ? SA.fotos[0].o : null;
    SA.notaId = n.id;
    S = SA; location.hash = '#/resultados';
    analizar(SA);
  }
  async function empezarGrabD() {
    try {
      recD = NOTAS.grabadora(); await recD.start(); render(true);
      recDTimer = setInterval(() => { const s = Math.floor(recD.segundos()), el = $('#rt'); if (el) el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
    } catch (e) { recD = null; toast('No se pudo usar el micrófono. Revisa el permiso de la app.'); }
  }
  async function pararGrabD() {
    if (!recD) return; clearInterval(recDTimer);
    const r = recD; recD = null;
    const a = await r.stop();
    SD.audios.push({ blob: a.blob, dur: a.dur });
    if (location.hash.startsWith('#/despues')) render(true);
  }

  // =====================================================================
  // Especies: árbol Familia › Género › Especie, tu zona primero
  // =====================================================================
  const escalera = (n, fid, gid, sid) => `<nav class="esc">
    <a class="pe ${n === 0 ? 'on' : ''}" href="#/familia/${fid}"><small>Familia</small><span>${famCI(fid)}</span></a><b>›</b>
    ${gid ? `<a class="pe ${n === 1 ? 'on' : ''}" href="#/genero/${gid}"><small>Género</small><span><i>${GEN[gid].nombre}</i></span></a>` : '<span class="pe off"><small>Género</small><span>elige</span></span>'}<b>›</b>
    ${sid ? `<span class="pe on"><small>Especie</small><span><i>${SP[sid].cientifico.split(' ').slice(1).join(' ')}</i></span></span>` : '<span class="pe off"><small>Especie</small><span>elige</span></span>'}</nav>`;

  // =====================================================================
  // Fichas: Familia, Género y Especie con el mismo formato (carrusel arriba y puntos clave numerados con un «Como…»)
  // =====================================================================
  const TXT = window.TXT || { f: {}, g: {}, s: {} };
  // [negrita, resto, como]
  const puntosHTML = (L) => L.length ? `<ol class="pts">${L.map(([b, r, c, h], i) => `<li><span class="n">${i + 1}</span><div>${b ? `<b>${gl(b)}</b>` : ''}${r ? gl(r) : ''}${h ? ` <a class="lnk2" href="${h}">Compararlas ›</a>` : ''}${c ? `<span class="como"><b>Como…</b> ${gl(c)}</span>` : ''}</div></li>`).join('')}</ol>` : '';
  // Parte una frase en su idea principal (negrita) y el resto.
  function partir(s) {
    s = String(s || '').trim(); if (!s) return ['', ''];
    const m = s.match(/^(.{12,90}?[.:;])\s+(.+)$/); return m ? [m[1].replace(/[.:;]$/, '') + (m[1].endsWith(':') ? ': ' : '. '), m[2]] : [s, ''];
  }
  const lamFam = (id) => hayLam(`img/laminas/familia/${id}.webp`) ? `img/laminas/familia/${id}.webp` : hayLam(plate(FAM[id].plate)) ? plate(FAM[id].plate) : null;
  const lamGen = (id) => hayLam(`img/laminas/genero/${id}.webp`) ? `img/laminas/genero/${id}.webp` : ((GEN[id].especies.find((s) => hayLam(plate(s))) && plate(GEN[id].especies.find((s) => hayLam(plate(s))))) || null);
  function puntosFam(id) {
    const f = FAM[id], T = TXT.f[id] || {}, como = T.como || [];
    const L = (T.pts || f.rasgos.map((r, i) => [r[0], r[1], como[i] || ''])).map((x) => x.slice());
    if (f.truco) L.push(['Para recordarla: ', f.truco, '']);
    if (f.dato && !T.sinDato) L.push(['Dato: ', f.dato, '']);
    return L;
  }
  function puntosGen(id) {
    const g = GEN[id], T = TXT.g[id];
    if (T && T.length) return T;
    if (g.especies.length === 1) { const s = SP[g.especies[0]], [b, r] = partir(s.diez); return [['En Chile hay una sola especie: ', `${comunes(s.id)[0]} (${s.cientifico}).`, ''], [b, r, '']]; }
    if (g.intro) return [[partir(g.intro)[0], partir(g.intro)[1], '']];
    const lg = (window.FICHA || { lg: {} }).lg[id]; return lg ? [['Lo que lo distingue: ', lg.slice(0, 3).join(' '), '']] : [];
  }
  const esToxica = (id) => { const u = USOS[id], v = SP[id].viv; return !!((u && /t[oó]xic|venen/i.test((u.que || '') + ' ' + (u.ojo || ''))) || (v && v.tox === 'si')); };
  function puntosSp(id) {
    const s = SP[id], T = TXT.s[id] || {}, L = [];
    if (T.pts && T.pts.length) T.pts.forEach((x) => L.push(x.slice()));
    else {
      if (s.diez) { const [b1, r1] = partir(s.diez); L.push([b1, r1, T.como || '']); }
      if (s.confirma) { const [b, r] = partir(s.confirma); L.push([b, r, '']); }
    }
    (s.confunde || []).filter(([o]) => SP[o]).slice(0, 2).forEach(([o, x]) => L.push([`No la confundas con ${comunes(o)[0]}: `, x, '', `#/compara/${id}/${o}`]));
    if (s.tip) { const [b, r] = partir(s.tip); L.push([b, r, '']); }
    if (s.invasora) L.push(['Invasora: ', 'se expande sola y desplaza a las plantas nativas.', '']);
    if (esToxica(id)) L.push(['Tóxica: ', 'no se come.', '']);
    compartidos(id).forEach(([n, o]) => L.push([`Ojo con el nombre «${n}»: `, `también se usa para ${o.map((x) => SP[x].cientifico).join(' y ')}. Confirma con los rasgos.`, '']));
    return L;
  }
  // Ficha igual en familia, género y especie (4.9): puntos clave + 4 partes con lámina y foto.
  const FI = window.FICHA || { tf: {}, tg: {}, lf: {}, lg: {}, pt: {}, dx: {} };
  const partesDe = (fam) => FI.pt[fam] || ['hoja', 'flor', 'fruto', 'porte'];
  const ORGF = { porte: 'Planta', espinas: 'Espinas', semilla: 'Piña o semilla', cono: 'Cono de polen', brote: 'Hoja nueva', soros: 'Esporas', hongo: 'Hongo', corte: 'Por dentro', agalla: 'Agalla' };
  const titP = (o) => ORGF[o] || ORG[o] || o;
  const OFO = { espinas: 'hoja' };
  const lamP = (sp, o) => hayLam(plate(sp, o)) ? plate(sp, o) : null;
  const fotosP = (sp, o) => photos(sp, OFO[o] || o);
  // La foto de cada parte es siempre la primera revisada; no se reemplaza por otra sin revisar si falta la zona.
  const fotoP = (sp, o) => { const p = primeraDe(sp, OFO[o] || o); return p && hayF(p) ? p : null; };
  const fotoSinBajar = (sp, o) => { const p = primeraDe(sp, OFO[o] || o); return !!p && !hayF(p); };
  const txtP = (sp, o) => FI.dx[sp + '_' + o] || (o === 'porte' ? SP[sp].forma : o === 'espinas' ? SP[sp].organos.hoja : SP[sp].organos[o]) || '';
  const pkHTML = (L) => L.length ? `<div class="pkbox"><div class="pkt">Puntos clave</div>${puntosHTML(L)}</div>` : '';
  function partesGrupo(ids, t, lines, fam) {
    const P = partesDe(fam);
    const filas = P.map((o, i) => {
      const L = lamP(t, o) || ids.map((s) => lamP(s, o)).find(Boolean);
      let fs = t, F = fotoP(t, o);
      if (!F) for (const s of ids) { const x = fotoP(s, o); if (x) { F = x; fs = s; break; } }
      const par = L === lamP(t, o) && fs === t ? ` data-par="${t}:${o}"` : '';
      return `<div class="par"><div class="ptit">${titP(o)}</div>
        <div class="pp pp2"${par}>${L ? `<div class="pc lam"><img src="${L}" alt="" draggable="false" style="object-fit:contain"></div>` : '<div class="pc vacio">Aún sin lámina</div>'}${F ? `<div class="pc"><img src="${F.f}" alt="" draggable="false"></div>` : `<div class="pc vacio">${fotoSinBajar(fs, o) ? 'Foto al bajar la zona' : 'Aún sin foto'}</div>`}</div>
        ${fs !== t ? `<p class="fde">Foto: ${esc(comunes(fs)[0])} (<i>${esc(SP[fs].cientifico)}</i>)</p>` : ''}${lines[i] ? `<p class="hint">${gl(lines[i])}</p>` : ''}</div>`;
    }).join('');
    return `<div class="pcols"><span>Lámina</span><span>Foto</span></div>${filas}<p class="fde">Láminas y fotos de ${esc(comunes(t)[0])} (<i>${esc(SP[t].cientifico)}</i>), especie típica${ids.length > 1 ? '' : ''}. <a href="#/especie/${t}">Ver su ficha ›</a></p>`;
  }
  function familias() {
    setBar('Familias', true, 'especies');
    return `<h1>Familias</h1><p class="lead">Aprende primero la familia: es el atajo más rápido.</p>
      <div class="list">${Object.values(FAM).sort((a, b) => famCI(a.id).localeCompare(famCI(b.id))).map((f) => `<a href="#/familia/${f.id}"><img loading="lazy" src="${cover(f.plate)}" alt=""><div><b>${famCI(f.id)}</b><i>${esc(f.apodo)}</i></div><span class="chev">›</span></a>`).join('')}</div>`;
  }

  // Zona única (4.8): una sola selección guardada, compartida por Ajustes, Identificar y Especies. Sin zona = todo Chile.
  const zonasCfg = () => { const c = NOTAS.cfg(); return Array.isArray(c.zonas) ? c.zonas.map(Number).filter((z) => ZONAS.some((x) => x.id === z)) : []; };
  // 5.6: dónde busca la app se elige SOLO en Ajustes › Mis zonas: «gps» (automático), «zonas» (elegidas) o «todo» (todo Chile).
  const modoLugar = () => { const c = NOTAS.cfg(); return c.lugar || (zonasCfg().length ? 'zonas' : 'gps'); };
  let ECOC = { k: '', r: null };
  const ecoGps = () => { const p = NOTAS.cfg().ultPos; if (!p) return null; const k = p.lat + ',' + p.lon + ',' + p.alt; if (ECOC.k !== k) ECOC = { k, r: ecosistema(p.lat, p.lon, p.alt == null ? null : p.alt) }; return ECOC.r; };
  const misZonas = () => { const m = modoLugar(); if (m === 'zonas') return zonasCfg(); if (m === 'gps') { const r = ecoGps(); return r && r.zona ? [r.zona] : []; } return []; };
  const zonasUser = () => { const z = misZonas(); return z.length ? z : ZONAS.map((x) => x.id); };
  const tituloZ = () => misZonas().length ? 'En tus zonas' : 'En Chile';
  const subZ = () => misZonas().length ? zonasTxt(misZonas()) : 'Todas las zonas';
  const enZonas = (id, zs) => zs.length >= ZONAS.length || zonasDe(id).some((z) => zs.includes(z));
  const zonasTxt = (zs) => zs.length === ZONAS.length ? 'Todas las zonas' : zs.map(ZN).join(' · ');
  let verTodo = {};
  function familia(id) {
    const f = FAM[id];
    setBar('Familia', true, 'especies');
    const zs = zonasUser(), sps = spFam(id), enZ = sps.filter((s) => enZonas(s, zs));
    const todo = verTodo['f' + id] || !enZ.length;
    const gz = f.generos.filter((g) => GEN[g].especies.some((s) => enZonas(s, zs))), gr = f.generos.filter((g) => !gz.includes(g));
    const fila = (gid) => { const g = GEN[gid]; return `<a href="#/genero/${gid}"><img loading="lazy" src="${cover(g.especies[0])}" alt=""><div><b><i>${g.nombre}</i></b><i>${g.especies.length} especie${g.especies.length > 1 ? 's' : ''}: ${esc(g.especies.map((s) => comunes(s)[0]).slice(0, 3).join(', '))}${g.especies.length > 3 ? '…' : ''}</i></div><span class="chev">›</span></a>`; };
    const car = (todo ? sps : enZ).slice(0, 8).map((s) => { return { f: cover(s), c: comunes(s)[0] }; });
    return `${escalera(0, id)}
      <h1>${famCI(id)}</h1>
      <p class="lead">${esc(f.apodo)}</p>
      ${pkHTML(puntosFam(id))}
      ${FI.tf[id] ? partesGrupo(sps, FI.tf[id], FI.lf[id] || [], id) : ''}
      ${car.length ? `<div class="lbl">Más fotos</div>${carrusel(car)}` : ''}
      <div class="lbl">${todo && !enZ.length ? 'Géneros' : tituloZ()} <small>${misZonas().length ? zonasTxt(zs) : ''}</small></div>
      <div class="list ls">${(todo && !enZ.length ? f.generos : gz).map(fila).join('')}</div>
      ${gr.length && enZ.length ? (todo ? `<div class="lbl">Resto de Chile</div><div class="list ls">${gr.map(fila).join('')}</div>` : `<button class="btn o" data-vertodo="f${id}">Ver todos los de Chile · ${f.generos.length}</button>`) : ''}`;
  }

  function genero(id) {
    const g = GEN[id];
    setBar('Género', true, 'especies');
    const zs = zonasUser(), ez = g.especies.filter((s) => enZonas(s, zs)), er = g.especies.filter((s) => !ez.includes(s));
    const todo = verTodo['g' + id] || !ez.length;
    const tabla = g.filas && g.filas.length && g.especies.length > 1;
    const fila = (s) => `<a href="#/especie/${s}"><img loading="lazy" src="${cover(s)}" alt=""><div><b>${sciI(s)}</b><i>${comTxt(s)}</i>${introTag(s)}</div><span class="chev">›</span></a>`;
    const car = (todo ? g.especies : ez).slice(0, 8).map((s) => { return { f: cover(s), c: comunes(s)[0] }; });
    return `${escalera(1, g.familia, id)}
      <h1><i>${g.nombre}</i></h1>
      ${TXT.gApodo && TXT.gApodo[id] ? `<p class="lead">${esc(TXT.gApodo[id])}</p>` : ''}
      ${pkHTML(puntosGen(id))}
      ${(() => { const t = FI.tg[id] || g.especies[0]; return partesGrupo(g.especies, t, FI.lg[id] || partesDe(g.familia).map((o) => txtP(t, o)), g.familia); })()}
      ${car.length ? `<div class="lbl">Más fotos</div>${carrusel(car)}` : ''}
      <div class="lbl">${ez.length ? tituloZ() : 'Especies'} <small>${ez.length && misZonas().length ? zonasTxt(zs) : ''}</small></div>
      <div class="list ls big">${(ez.length ? ez : g.especies).map(fila).join('')}</div>
      ${er.length && ez.length ? (todo ? `<div class="lbl">Resto de Chile</div><div class="list ls big">${er.map(fila).join('')}</div>` : `<button class="btn o" data-vertodo="g${id}">Ver todos los de Chile · ${g.especies.length}</button>`) : ''}
      ${tabla ? `<details class="mas"><summary>Cómo distinguirlas</summary><div class="tw"><table><tr><th></th>${g.especies.map((s) => `<th><a href="#/especie/${s}">${abrev(s)}</a></th>`).join('')}</tr>
      ${g.filas.map((r) => `<tr>${r.map((c) => `<td>${gl(c)}</td>`).join('')}</tr>`).join('')}</table></div></details>` : ''}
      ${g.especies.length > 1 ? `<a class="btn o" href="#/compara/${g.especies[0]}/${g.especies[1]}">Compara dos</a>` : ''}`;
  }

  const spFam = (fid) => FAM[fid].generos.flatMap((g) => GEN[g].especies);
  const filaSp = (s) => `<a href="#/especie/${s}"><img loading="lazy" src="${cover(s)}" alt=""><div><b>${sciI(s)}</b><i>${famCI(SP[s].familia)} · ${comTxt(s)}</i>${introTag(s)}</div><span class="chev">›</span></a>`;
  const filaSp2 = (s) => `<a href="#/especie/${s}"><img loading="lazy" src="${cover(s)}" alt=""><div><b>${sciI(s)}</b><i>${comTxt(s)}</i>${introTag(s)}</div><span class="chev">›</span></a>`;
  const REG_Z = { AP: 1, TA: 2, AN: 2, AT: 2, CO: 3, VA: 3, RM: 3, LI: 3, ML: 3, NB: 5, BI: 5, AR: 5, LR: 6, LL: 6, AI: 7, MA: 8 };
  const zonaAct = () => { const c = NOTAS.cfg(); if (+c.zona >= 1 && +c.zona <= 9) return +c.zona; if (c.ultPos) { const r = ecosistema(c.ultPos.lat, c.ultPos.lon, null); if (r.zona) return r.zona; } return REG_Z[c.zona] || 8; };
  let qEsp = '';
  function arbol(fams, ok) {
    return fams.map((f) => {
      const gs = f.generos.filter((g) => GEN[g].especies.some(ok)), n = spFam(f.id).filter(ok).length;
      return `<details class="tf"><summary><span><b>${famCI(f.id)}</b><small>${esc(f.apodo)}</small></span><em>${n}</em></summary>
        <a class="lnk tfl" href="#/familia/${f.id}">Cómo reconocer la familia ›</a>
        ${gs.map((g) => { const es = GEN[g].especies.filter(ok); return `<details class="tgen"><summary><span><i>${GEN[g].nombre}</i></span><em>${es.length}</em></summary><div class="list ls">${es.map(filaSp2).join('')}</div></details>`; }).join('')}</details>`;
    }).join('');
  }
  // Afinar de Especies: aquí sí deja solo las que calzan (una lista no se ordena por parecido). Si a una especie le falta el dato, no se esconde.
  function calzaE(id) {
    const st = SE, c = CAT[id];
    const zs = st.zonasSel && st.zonasSel.length && st.zonasSel.length < ZONAS.length ? st.zonasSel : st.zona ? [st.zona] : null;
    if (zs && !enZonas(id, zs)) return false;
    if (st.tipos.length && c && c.tipos.length && TIPO_CALZA(c.tipos, st.tipos) < 0) return false;
    for (const q of PREG) { const v = st.resp[q.k], L = RASGOS[id] && RASGOS[id][q.k]; if (!v || v === 'nose' || !L || !L.length) continue; if (!L.includes(v)) return false; }
    return true;
  }
  function especies() {
    setBar('', false, 'especies');
    refrescarGps();
    const na = nAfinado(SE);
    const barra = `<a class="afbar" href="#/afinar/e"><span>Afinar</span>${na ? `<small>${na}</small>` : ''}<i>›</i></a>`;
    const herr = `<div class="herr"><a class="btn o" href="#/glosario">Glosario</a><a class="btn o" href="#/milista">Mi lista</a><a class="btn o" href="#/practica">¿Cuál es?</a><a class="btn o" href="#/compara">Compara dos</a><a class="btn o dosc" href="#/florece">Qué florece este mes</a></div>`;
    if (na) {
      const todas = Object.keys(SP), ok = todas.filter(calzaE), okS = new Set(ok);
      const fams = Object.values(FAM).filter((f) => spFam(f.id).some((s) => okS.has(s))).sort((a, b) => famCI(a.id).localeCompare(famCI(b.id)));
      setTimeout(() => { const i = $('#q'); if (i && qEsp) { i.value = qEsp; pintarBusqueda(); } }, 0);
      return `<h1 class="big">Especies</h1>
        <input id="q" type="search" placeholder="Busca por nombre: calafate, Berberis…" autocomplete="off">
        <div id="sres"></div><div id="snorm">${barra}
        ${franja(SE, `<br>Quedan <b>${ok.length.toLocaleString('es-CL')} especies</b> de ${todas.length.toLocaleString('es-CL')}`)}
        ${ok.length ? arbol(fams, (id) => okS.has(id)) : '<div class="note">Ninguna calza con todo lo que elegiste. Quita algo de Afinar o marca «No sé».</div>'}
        ${herr}</div>`;
    }
    const zs = zonasUser();
    const nat = (id) => !esIntro(id), enZ = (id) => nat(id) && enZonas(id, zs), fuera = (id) => nat(id) && !enZonas(id, zs);
    const intZ = Object.keys(SP).filter((id) => esIntro(id) && enZonas(id, zs)).sort((a, b) => SP[a].cientifico.localeCompare(SP[b].cientifico));
    const fams = Object.values(FAM).sort((a, b) => famCI(a.id).localeCompare(famCI(b.id)));
    const fz = fams.filter((f) => spFam(f.id).some(enZ)), fr = fams.filter((f) => spFam(f.id).some(fuera));
    const nz = Object.keys(SP).filter(enZ).length;
    setTimeout(() => { const i = $('#q'); if (i && qEsp) { i.value = qEsp; pintarBusqueda(); } }, 0);
    return `<h1 class="big">Especies</h1>
      <input id="q" type="search" placeholder="Busca por nombre: calafate, Berberis…" autocomplete="off">
      <div id="sres"></div>
      <div id="snorm">
      ${barra}
      ${herr}
      <div class="sec2">${tituloZ()} <small>${fz.length} familias · ${nz} especies nativas</small></div>
      ${fz.length ? arbol(fz, enZ) : ''}
      ${intZ.length ? `<details class="tf intro"><summary><span><b>Introducidas que verás aquí</b><small>Llegaron de otros países</small></span><em>${intZ.length}</em></summary><div class="list ls">${intZ.map(filaSp2).join('')}</div></details>` : ''}
      ${fr.length ? `<div class="sec2">Resto de Chile</div>${arbol(fr, fuera)}` : ''}
      <details class="mas"><summary>Para empezar: 12 familias clave</summary>
      <div class="list tour">${TOUR.filter((f) => FAM[f]).map((f, i) => `<a href="#/familia/${f}"><span class="tn">${i + 1}</span><div><b>${famCI(f)}</b><i>${esc(FAM[f].apodo)}</i></div><span class="chev">›</span></a>`).join('')}</div></details>
      </div>`;
  }

  // ---------- Selector de zonas: mapa alto a la izquierda, casillas a la derecha ----------
  let ZSEL = null, ZCTX = null;
  function zonasElegir(ctx) {
    setBar('Zonas', true, ctx === 'esp' ? 'ajustes' : ctx === 'e' ? 'especies' : 'inicio');
    if (ZCTX !== ctx || !ZSEL) { ZCTX = ctx; ZSEL = ctx !== 'd' ? zonasCfg() : (S.zonasSel && S.zonasSel.length ? [...S.zonasSel] : S.zona ? [S.zona] : []); }
    const todas = ZSEL.length === ZONAS.length;
    return `<h1>${ctx === 'esp' ? 'Mis zonas' : '¿En qué zona estás?'}</h1>
      <div class="zpick">${zmapa(ZSEL, [], 'data-zchk')}
      <div class="zlist"><label class="zchk todas"><input type="checkbox" data-ztodas="1" ${todas ? 'checked' : ''}><span>Todas</span></label>
      ${['Norte', 'Centro', 'Sur', 'Patagonia', 'Jardín'].map((g) => `<div class="zg">${g}</div>${ZONAS.filter((x) => x.g === g).map((x) => `<label class="zchk"><input type="checkbox" data-zchk="${x.id}" ${ZSEL.includes(x.id) ? 'checked' : ''}><span>${esc(x.n)}</span></label>`).join('')}`).join('')}
      </div></div>
      <button class="btn xl" id="zlisto">LISTO</button>`;
  }
  // Mapa de Chile por zonas. on: marcadas (oscuro); medio: bajando o elegidas (gris medio).
  function zmapa(on, medio, attr, aqui) {
    const M = window.ZMAPA;
    return `<svg class="zmap" viewBox="0 0 ${M.w} ${M.h}" preserveAspectRatio="xMidYMin meet">${Object.entries(M.d).map(([z, d]) => `<path d="${d}" ${attr ? `${attr}="${z}"` : ''} class="${on.includes(+z) ? 'on' : medio.includes(+z) ? 'med' : ''}"/>`).join('')}
      ${aqui ? `<circle cx="${(aqui.lon + 76.5) * 10}" cy="${(-17.4 - aqui.lat) * 10}" r="5" class="aqui"/>` : ''}</svg>`;
  }

  // ---------- Compara dos: lado a lado, parte por parte ----------
  let CMP = [null, null], cmpSlot = 0;
  function compara(a, b) {
    setBar('Compara dos', true, 'especies');
    CMP = [SP[a] ? a : null, SP[b] ? b : null];
    const elige = (i) => `<div class="cmpel"><input class="glq" data-cmpq="${i}" type="search" placeholder="Busca la especie ${i + 1}" autocomplete="off"><div class="ubres" id="cmpr${i}"></div></div>`;
    if (!CMP[0] || !CMP[1]) return `<h1>Compara dos</h1>
      ${CMP[0] ? `<div class="note">1. ${nomLink(CMP[0])}</div>` : elige(0)}${CMP[1] ? `<div class="note">2. ${nomLink(CMP[1])}</div>` : elige(CMP[0] ? 1 : 1)}
      ${CMP[0] || CMP[1] ? '' : sugerenciasCmp()}`;
    [a, b] = CMP;
    const dif = (SP[a].confunde.find(([o]) => o === b) || SP[b].confunde.find(([o]) => o === a) || [])[1];
    const orgs = ['hoja', 'flor', 'fruto', 'tronco', 'porte'].filter((o) => photosV(a, o).length || photosV(b, o).length || SP[a].organos[o] || SP[b].organos[o]);
    const celda = (sp, o) => { const p = fotoP(sp, o); return `<div>${p ? `<img src="${p.f}" alt="" data-zoom="${sp}:${o}">` : '<span class="noimg"></span>'}<p>${gl(SP[sp].organos[o] || (o === 'porte' ? SP[sp].forma : '') || '')}</p></div>`; };
    return `<div class="cmp2 cab"><a href="#/especie/${a}"><b>${sciI(a)}</b><i class="com">${comTxt(a)}</i></a><a href="#/especie/${b}"><b>${sciI(b)}</b><i class="com">${comTxt(b)}</i></a></div>
      ${dif ? `<div class="note"><b>La diferencia clave:</b> ${gl(dif)}</div>` : ''}
      <div class="lbl">En 10 segundos</div><div class="cmp2"><div><p>${gl(SP[a].diez)}</p></div><div><p>${gl(SP[b].diez)}</p></div></div>
      ${orgs.map((o) => `<div class="lbl">${ORG[o]}</div><div class="cmp2">${celda(a, o)}${celda(b, o)}</div>`).join('')}
      <div class="lbl">Lo confirma</div><div class="cmp2"><div><p>${gl(SP[a].confirma)}</p></div><div><p>${gl(SP[b].confirma)}</p></div></div>
      <a class="btn o" href="#/compara">Comparar otras dos</a>`;
  }

  // Parejas sugeridas para Compara dos: las que se confunden, las de tu lista y las que miraste hace poco.
  const conFoto = (id) => SP[id] && (photosV(id).length || mini(id));
  function parejas(L, max) { const out = []; for (let i = 0; i + 1 < L.length && out.length < max; i += 2) out.push([L[i], L[i + 1]]); return out; }
  function sugerenciasCmp() {
    const vi = vistas().filter(conFoto), li = LISTA.filter(conFoto), pool = [...new Set(vi.concat(li))], usadas = new Set(), conf = [];
    for (const a of pool) { const b = ((SP[a].confunde || []).find(([o]) => conFoto(o)) || [])[0]; const k = b && [a, b].sort().join('|'); if (b && !usadas.has(k)) { usadas.add(k); conf.push([a, b]); } if (conf.length >= 4) break; }
    const porGen = (L) => [...L].sort((a, b) => SP[a].genero.localeCompare(SP[b].genero));
    const tarjeta = ([a, b]) => `<div class="cmpsug"><div class="cmpd">${[a, b].map((s) => `<div>${carrusel(fotosCar(s))}<b>${esc(comunes(s)[0])}</b><i>${esc(SP[s].cientifico)}</i></div>`).join('<span class="y">y</span>')}</div>
      <a class="btn o sm" href="#/compara/${a}/${b}">Compararlas</a></div>`;
    const sec = (tit, L) => L.length ? `<div class="lbl">${tit}</div>${L.map(tarjeta).join('')}` : '';
    const h = sec('Se confunden: ponte a prueba', conf) + sec('De tu lista', parejas(porGen(li), 3)) + sec('Las que miraste hace poco', parejas(vi, 3));
    return h || '<div class="note">Cuando mires especies en Identificar o en Especies, o las marques en tu lista, aquí te propongo parejas para comparar.</div>';
  }

  // ---------- ¿Cuál es? Práctica con tu lista y lo que has mirado; repite más las que fallas ----------
  const PAUSA = [0, 864e5, 3 * 864e5, 7 * 864e5, 14 * 864e5, 30 * 864e5];
  let PQ = null;
  function paresZona() {
    const zs = zonasUser(), out = [], vist = new Set();
    Object.keys(SP).forEach((a) => (SP[a].confunde || []).forEach(([b, t]) => {
      if (!SP[b]) return; const k = [a, b].sort().join('|'); if (vist.has(k)) return; vist.add(k);
      if (enZonas(a, zs) && enZonas(b, zs) && photosV(a).length && photosV(b).length) out.push({ k, a, b, t });
    }));
    return out;
  }
  function opcionesPrac(sp, pool) {
    const o = [sp], add = (x) => { if (x && x !== sp && SP[x] && !o.includes(x) && o.length < 3) o.push(x); };
    (SP[sp].confunde || []).forEach(([x]) => add(x));
    GEN[SP[sp].genero].especies.filter((x) => enZonas(x, zonasUser())).forEach(add);
    GEN[SP[sp].genero].especies.forEach(add);
    [...pool].sort(() => Math.random() - 0.5).forEach(add);
    return o.sort(() => Math.random() - 0.5);
  }
  function practica() {
    setBar('¿Cuál es?', true, 'especies');
    const pool = [...new Set(LISTA.concat(vistas()))].filter((id) => photosV(id).length);
    const R = NOTAS.cfg().prac || {}, N = NOTAS.cfg().pracN || { ok: 0, tot: 0 };
    if (!PQ || PQ.hecho === 'sig') {
      if (pool.length >= 2) {
        const ahora = Date.now(), due = pool.filter((id) => !R['s:' + id] || R['s:' + id].next <= ahora).sort((x, y) => ((R['s:' + x] || {}).box || 0) - ((R['s:' + y] || {}).box || 0));
        const L = due.length ? due.slice(0, 8) : pool, sp = L[Math.floor(Math.random() * L.length)];
        PQ = { k: 's:' + sp, sp, ops: opcionesPrac(sp, pool), hecho: null, desde: 'pool' };
      } else {
        const P = paresZona(); if (!P.length) return `<h1>¿Cuál es?</h1><div class="note">Mira algunas especies en Identificar o Especies, o márcalas en tu lista, y aquí te pongo a prueba con ellas.</div>`;
        const due = P.filter((p) => !R[p.k] || R[p.k].next <= Date.now()), L = due.length ? due.slice(0, 8) : P, par = L[Math.floor(Math.random() * L.length)];
        const sp = Math.random() < 0.5 ? par.a : par.b;
        PQ = { k: par.k, sp, ops: Math.random() < 0.5 ? [par.a, par.b] : [par.b, par.a], hecho: null, t: par.t };
      }
    }
    const { sp, ops, hecho } = PQ, otra = ops.find((o) => o !== sp && o === hecho) || ops.find((o) => o !== sp);
    const dif = PQ.t || ((SP[sp].confunde || []).find(([o]) => o === otra) || [])[1] || '';
    return `<h1>¿Cuál es?</h1>
      ${N.tot ? `<div class="score"><span>Vas ${N.ok} de ${N.tot} bien</span></div>` : ''}
      ${carrusel(fotosCar(sp).filter((p) => !p.lam || hecho))}
      ${hecho ? `<div class="note ${hecho === sp ? 'bien' : 'mal'}"><b>${hecho === sp ? '¡Bien!' : 'No.'}</b> Es ${nomLink(sp)}.${dif ? '<br>' + gl(dif) : ''}</div>
        <div class="dos"><a class="btn o" href="#/compara/${sp}/${otra}">Compararlas</a><button class="btn" id="pracSig">Siguiente</button></div>`
      : `<div class="acc4">${ops.map((o) => `<button class="btn o pq" data-prac="${o}"><b>${sciI(o)}</b><span class="com">${comTxt(o)}</span></button>`).join('')}</div>`}`;
  }

  // ---------- Mi lista: especies que ya viste, por zona ----------
  function milista() {
    setBar('Mi lista', true, 'especies');
    setTimeout(async () => {
      const el = $('#ml'); if (!el) return;
      const vis = [...new Set((await NOTAS.all()).filter((n) => n.sp && n.estado === 'visto' && SP[n.sp]).map((n) => n.sp))];
      const zs = zonasUser(), orden = zs.concat(ZONAS.map((z) => z.id).filter((z) => !zs.includes(z)));
      el.innerHTML = `${orden.map((z) => { const tot = Object.keys(SP).filter((id) => zonasDe(id).includes(z)).length, n = vis.filter((id) => zonasDe(id).includes(z)).length;
          return n || zs.includes(z) ? `<div class="mlz"><span>${esc(ZN(z))}</span><b>${n} de ${tot}</b><i style="width:${tot ? Math.round(n / tot * 100) : 0}%"></i></div>` : ''; }).join('')}
        <div class="lbl">Las que viste · ${vis.length}</div>
        ${vis.length ? `<div class="list">${vis.sort((a, b) => SP[a].cientifico.localeCompare(SP[b].cientifico)).map(filaSp).join('')}</div>` : '<div class="note">Cuando marques una foto como «Sé qué es», la especie entra a tu lista.</div>'}`;
    }, 0);
    return `<h1>Mi lista</h1><div id="ml"><p class="hint">Cargando…</p></div>`;
  }
  function pintarBusqueda() {
    const r = buscar(qEsp), box = $('#sres'), nb = $('#snorm'); if (!box) return;
    nb.hidden = !!norm(qEsp);
    box.innerHTML = !norm(qEsp) ? '' : r.length ? `<div class="list">${r.slice(0, 40).map(filaSp).join('')}</div>` : '<div class="note">No encontré ese nombre. Prueba con otra parte del nombre o sin tildes.</div>';
  }
  const TOUR = ['nothofagaceae', 'berberidaceae', 'ericaceae', 'asteraceae', 'apiaceae', 'rosaceae', 'fabaceae', 'orchidaceae', 'ranunculaceae', 'calceolariaceae', 'iridaceae', 'poaceae'];

  let galOrg = {}, usoOk = {};
  function usosHTML(id) {
    const u = USOS[id], s = SP[id]; if (!u) return '';
    const c = COME[u.come], fu = (k) => `<span class="src">Fuente: ${esc(FUENTES[k])}</span>`;
    const [o1, o2] = ['hoja', 'fruto', 'flor', 'tronco'].filter((o) => s.organos[o]).concat(['hoja', 'fruto']);
    const lock = u.come !== 'no' && !(usoOk[id] && usoOk[id][o1] && usoOk[id][o2]);
    let h = `<div class="lbl">Usos</div><div class="uso"><span class="usym ${u.come}">${c.s}</span><div><b>${c.n}</b>`;
    if (lock) h += `<p>Antes de comer, confirma 2 rasgos en la planta que tienes enfrente:</p>
      ${[o1, o2].map((o) => `<label class="chk"><input type="checkbox" data-uso="${id}:${o}:${o1}:${o2}" ${usoOk[id] && usoOk[id][o] ? 'checked' : ''}><span><b>${ORG[o]}.</b> ${gl(s.organos[o] || s.confirma)}</span></label>`).join('')}`;
    else h += `<p>${esc(u.que)}</p>${u.ojo ? `<p class="ojo">${esc(u.ojo)}</p>` : ''}${fu(u.fComo)}`;
    h += '</div></div>';
    if (u.medicinal) h += `<div class="uso"><span class="usym info">i</span><div><b>Uso medicinal tradicional</b><p>${esc(u.medicinal.txt)} Parte usada: ${esc(u.medicinal.parte.toLowerCase())}. Sin dosis: es solo información.</p>${fu(u.medicinal.f)}</div></div>`;
    if (u.jardin) { const j = u.jardin; h += `<div class="uso"><span class="usym info">❀</span><div><b>En el jardín</b><p><em>Dónde:</em> ${j.zonas.map((z) => ZONAS[z]).join(' · ')}</p><p><em>Cuidados:</em> ${esc(j.cuidados)}</p><p><em>Cómo se reproduce:</em> ${esc(j.reproduce)}</p><p>Cómprala en un vivero de nativas.</p>${fu(j.f)}</div></div>`; }
    h += `<p class="hint">${esc(AVISO_USOS)}</p>`;
    return h;
  }

  // Lámina con números junto a la estructura (sin flechas ni textos encima): la leyenda numerada va debajo.
  // pts: [[x, y, lx, ly] | null] en fracciones del ancho y alto; (x, y) es la estructura, (lx, ly) solo da la dirección del número.
  function anotImg(src, an, rot, modo, cap, fit, dif) {
    // Regla de Jorge: los números van SOLO en el margen crema, nunca sobre el dibujo, con la misma letra y el mismo
    // tamaño en pantalla en toda la app (botón HTML de 20 px, igual al de la leyenda). Al tocarlo, un anillo marca la parte.
    const [W, H] = (window.DIMS || {})[src] || [1000, 1000], k = W / 1000, pts = (an && an.pts) || [];
    let g = '', nb = '';
    const T = (window.LAMT || {})[src];
    if (T) {
      const [sx, bx, sy, by, ml] = T, r = ml * W * 0.42, lado = [[], []];
      pts.forEach((p, i) => { if (!p || !rot[i]) return; const X = (p[0] * sx + bx) * W, Y = (p[1] * sy + by) * H; lado[X < W / 2 ? 0 : 1].push({ i, X, Y, NY: Y }); });
      lado.forEach((L, s) => {
        L.sort((a, b) => a.Y - b.Y); let prev = -1e9;
        L.forEach((q) => { q.NY = Math.max(q.NY, prev + r * 2.6, r * 1.3); prev = q.NY; });
        let over = prev - (H - r * 1.3); for (let j = L.length - 1; j >= 0 && over > 0; j--) { L[j].NY -= over; if (j) over = (L[j - 1].NY + r * 2.6) - L[j].NY; }
        const NX = s ? W - ml * W / 2 : ml * W / 2;
        L.forEach((q) => {
          g += `<g class="an" data-n="${q.i}"><circle class="ring" cx="${q.X}" cy="${q.Y}" r="${Math.max(r * 1.7, 40 * k)}"/></g>`;
           nb += `<button class="nb an ${dif && dif[q.i] ? 'dif' : ''}" data-n="${q.i}" style="left:${(NX / W * 100).toFixed(2)}%;top:${(q.NY / H * 100).toFixed(2)}%">${q.i + 1}</button>`;
        });
      });
    }
    if (an && an.cm) {
      const x0 = 0.05 * W, y0 = 0.95 * H, w = an.cm * W * (T ? T[0] : 1);
      g += `<g class="cm"><rect x="${x0 - 8 * k}" y="${y0 - 58 * k}" width="${w + 16 * k}" height="${76 * k}" rx="${8 * k}"/><line x1="${x0}" y1="${y0}" x2="${x0 + w}" y2="${y0}"/><line x1="${x0}" y1="${y0 - 12 * k}" x2="${x0}" y2="${y0 + 8 * k}"/><line x1="${x0 + w}" y1="${y0 - 12 * k}" x2="${x0 + w}" y2="${y0 + 8 * k}"/>
        <text x="${x0 + w / 2}" y="${y0 - 20 * k}" font-size="${32 * k}" text-anchor="middle">1 cm</text></g>`;
    }
    return `<figure class="ai ${modo || ''} ${fit || ''}"><div class="aw" style="aspect-ratio:${W}/${H};--ar:${W / H}"><img src="${src}" alt="" draggable="false"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}</svg>${nb}</div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  }
  const leyHTML = (rot, dif) => rot && rot.length ? `<ol class="ley">${rot.map((r, i) => `<li data-ln="${i}" class="${dif && dif[i] ? 'dif' : ''}"><span>${gl(r[0])}${dif && dif[i] ? `<small class="difl">Lo distingue de ${abrev(dif[i])}</small>` : ''}</span></li>`).join('')}</ol>` : '';
  // Números de la lámina que marcan justo la diferencia con su parecida (la leyenda y el texto de «Se confunde con» comparten palabras).
  const STOPW = new Set('sobre entre hacia desde tiene tienen mucho menos color forma parte hojas planta cuando donde puede'.split(' '));
  function difs(id, o) {
    const R = ((window.ANOT[id] || {})[o] || {}).rot || [], C = SP[id].confunde || [], out = {};
    R.forEach((r, i) => { const tk = norm(sinCorchetes(r[0])).split(' ').filter((w) => w.length >= 5 && !STOPW.has(w)).map((w) => w.slice(0, 5));
      const hit = C.find(([, t]) => { const tt = norm(sinCorchetes(t)).split(' ').map((w) => w.slice(0, 5)); return tk.some((w) => tt.includes(w)); });
      if (hit) out[i] = hit[0]; });
    return out;
  }
  function parHTML(id, o, conLam = true) {
    const A = (window.ANOT[id] || {})[o] || { rot: [] }, ph = fotoP(id, o), D = difs(id, o);
    return `<div class="par"><div class="ptit">${titP(o)}</div>
      <div class="pp ${conLam ? 'pp2' : 'pp2 sola'}" data-par="${id}:${o}">${hayLam(plate(id, o)) ? `<div class="pc lam">${anotImg(plate(id, o), A.lam, A.rot, '', '', 'contain', D)}</div>` : conLam ? '<div class="pc vacio">Aún sin lámina</div>' : ''}${ph ? `<div class="pc"><img src="${ph.f}" alt="" draggable="false"></div>` : `<div class="pc vacio">${fotoSinBajar(id, o) ? 'Foto al bajar la zona' : 'Aún sin foto'}</div>`}</div>
      ${A.rot.length ? leyHTML(A.rot, D) : (() => { const t = txtP(id, o); return t ? `<p class="hint">${gl(t)}</p>` : ''; })()}</div>`;
  }

  // Plantas de vivero: cuidados y dónde comprarla (datos de los viveros de Santiago, Valparaíso y Coquimbo).
  const AGUA = { poca: 'Poca: regar cuando la tierra esté seca', media: 'Media: regar 1 o 2 veces por semana', mucha: 'Mucha: tierra siempre húmeda' };
  const HEL = { resiste: 'Resiste heladas', leves: 'Resiste heladas suaves', 'no resiste': 'No resiste heladas: protégela en invierno' };
  const TOXT = (v, a) => v === 'si' ? `Tóxica para ${a}` : v === 'leve' ? `Algo tóxica para ${a}` : '';
  function vivHTML(id) {
    const v = SP[id].viv; if (!v) return '';
    const tox = [TOXT(v.tox, 'personas'), TOXT(v.toxm, 'perros y gatos')].filter(Boolean);
    const sol = v.sol.map((x) => x[0].toUpperCase() + x.slice(1)).join(' o ');
    return `<div class="lbl">Para tu jardín</div>
      ${tox.length ? `<div class="note intro"><b>${tox.join('. ')}.</b> ${gl(v.toxn)}</div>` : ''}
      <div class="dl">
        <div><b>Dónde</b>${{ exterior: 'Al aire libre', interior: 'Dentro de la casa, en maceta', ambos: 'Al aire libre o dentro de la casa' }[v.donde] || ''}</div>
        <div><b>Luz</b>${esc(sol)}</div>
        <div><b>Agua</b>${AGUA[v.agua] || ''}</div>
        <div><b>Frío</b>${HEL[v.heladas] || ''}</div>
        ${v.variedades ? `<div><b>Variedades</b>${esc(v.variedades[0].toUpperCase() + v.variedades.slice(1))}</div>` : ''}
        <div><b>Se vende en</b>${esc(v.viveros.join(', '))}</div>
      </div>`;
  }
  // Tipo de planta y cuánto vive, según la U. de Concepción (Catálogo de las plantas vasculares de Chile).
  function udecHTML(id) {
    const u = (window.UDEC || {})[id]; if (!u) return '';
    const row = (k, v, x, g) => `<div class="urow"><span class="uk">${k}</span><span class="uv"><b${g ? ` class="gl" data-g="${g}"` : ''}>${v}</b>${x ? `<span class="ux">${x}</span>` : ''}</span></div>`;
    if (u.hongo) return `<div class="udec">${row('Tipo', 'Hongo o liquen', 'No es una planta.')}</div>`;
    const tipo = u.t ? u.t[0].toUpperCase() + u.t.slice(1) : '';
    const xs = UDEC_EXPL(u);
    const vida = u.c.length ? u.c.map((c, i) => i ? c : c[0].toUpperCase() + c.slice(1)).join(' o ') : '';
    const VIVE = { anual: 'vive menos de un año', bienal: 'vive dos años', perenne: 'vive muchos años' };
    const vx = u.c.length ? (u.c.length > 1 ? 'Según el lugar, ' + u.c.map((c) => VIVE[c]).join(' o ') : VIVE[u.c[0]][0].toUpperCase() + VIVE[u.c[0]].slice(1)) + '.' : '';
    const vz = u.v === 1 ? ['Sí', 'Hierba que dura muchos años y rebrota desde abajo.'] : u.v === 2 ? ['A veces', 'Algunas plantas duran muchos años y rebrotan desde abajo; otras no.'] : ['No', u.f.includes('hierba') ? 'Hierba que no dura muchos años.' : 'Tiene madera: no se seca hasta el suelo.'];
    const gen = esc(String(SP[id].cientifico || '').split(' ')[0]);
    const src = u.s === 'U' ? 'Según la Universidad de Concepción (Catálogo de las plantas vasculares de Chile).'
      : u.s === 'G' ? `Según la Universidad de Concepción, para el género <i>${gen}</i>.`
      : u.s === 'KG' ? `Según Kew (Jardín Botánico de Londres), para el género <i>${gen}</i>: no está en el catálogo de la Universidad de Concepción.`
      : 'Según Kew (Jardín Botánico de Londres): no está en el catálogo de la Universidad de Concepción.';
    return `<div class="udec">${row('Tipo', esc(tipo), xs, UDEC_G[u.f[0]])}${vida ? row('Cuánto vive', esc(vida), vx, u.c.length === 1 ? u.c[0] : '') : ''}${row('Vivaz', vz[0], vz[1], 'vivaz')}</div><p class="usrc">${src}</p>`;
  }
  // Todo lo que trae el Catálogo de las plantas vasculares de Chile (U. de Concepción) para la especie.
  const UREG = (u) => { const r = ORDEN_REG.filter((x) => (u.r || []).includes(x)).map((x) => REGIONES[x]).concat(u.i || []); return r.length > 1 ? r.slice(0, -1).join(', ') + ' y ' + r[r.length - 1] : r[0] || ''; };
  const UALT = (a) => !a ? '' : a[0] === 0 && a[1] === 0 ? 'A nivel del mar' : a[0] === 0 ? 'Desde el nivel del mar hasta ' + a[1].toLocaleString('es-CL') + ' m' : a[0] === a[1] ? a[0].toLocaleString('es-CL') + ' m' : 'De ' + a[0].toLocaleString('es-CL') + ' a ' + a[1].toLocaleString('es-CL') + ' m';
  const UORI = { Nativa: 'Crece sola en Chile y también en otros países.', 'Endémica': 'Solo crece en Chile.', Introducida: 'La trajeron las personas; ya crece sola en el campo.' };
  const uNom = (n) => esc(n).replace(/^(\S+ \S+)/, '<i>$1</i>').replace(/\b(subsp\.|var\.|fma\.|f\.) (\S+)/, '$1 <i>$2</i>');
  const autorDe = (id) => { const u = (window.UCAT || {})[id]; if (!u || u.l) return ''; const m = u.n.match(/^\S+ (?:× )?\S+ (.+)$/); return m ? m[1] : ''; };
  function ucatHTML(id) {
    const u = (window.UCAT || {})[id];
    if (!u) { const f = (window.UFUERA || {})[id]; return f ? `<p class="usrc ufuera">${f === 'j' ? 'No está en el catálogo de la Universidad de Concepción (planta de jardín).' : 'No está en el catálogo de la Universidad de Concepción.'}</p>` : ''; }
    const row = (k, v, x) => v ? `<div class="urow"><span class="uk">${k}</span><span class="uv">${v}${x ? `<span class="ux">${x}</span>` : ''}</span></div>` : '';
    const ss = (u.ss || []).map((x) => `<div class="usub"><b>${uNom(x.n.replace(/^(\S+ \S+) .*?((?:subsp\.|var\.|fma\.|f\.) .*)$/, '$1 $2'))}</b><div>${[UREG(x), UALT(x.a), (x.c || []).join(', '), x.h && x.h !== u.h ? x.h : '', x.p ? 'También en ' + x.p : ''].filter(Boolean).map(esc).join(' · ')}</div>${x.s && x.s.length ? `<div class="uold">Nombres antiguos: ${x.s.map(uNom).join(', ')}</div>` : ''}${x.no ? `<div>${esc(x.no)}</div>` : ''}</div>`).join('');
    return `${ss ? `<div class="lbl">${/var\./.test(u.ss.map((x) => x.n).join()) && !/subsp\./.test(u.ss.map((x) => x.n).join()) ? 'Variedades' : 'Subespecies'} <span class="lbls">(variantes de la misma especie)</span></div>${ss}` : ''}
      <div class="lbl">Catálogo U. de Concepción</div>
      <div class="udec">
        ${u.l ? row('En el catálogo', `<i>${esc(u.l)}</i>`, 'El catálogo la cuenta dentro de esta especie.') : ''}
        ${row('Nombre', uNom(u.n))}
        ${row('Grupo', esc([u.cl, u.or, u.fa].filter(Boolean).join(' › ')), 'Clase › orden › familia.')}
        ${row('Hábito', esc(u.h || ''))}
        ${row('Origen', esc(u.o || ''), UORI[u.o] || '')}
        ${row('Regiones', esc(UREG(u)))}
        ${row('Altura', esc(UALT(u.a)))}
        ${row('También en', esc(u.p || ''), 'Países vecinos donde también crece.')}
        ${row('Nombres comunes', esc((u.c || []).join(', ')))}
        ${row('Nombres antiguos', (u.s || []).map(uNom).join(', '), u.s ? 'Nombres que se usaban antes para esta misma planta.' : '')}
        ${row('Notas', esc(u.no || ''))}
        ${(window.UMAPA || {})[(window.ALIAS || {})[id] || id] ? row('Mapa', `<img class="umapa" src="img/udec/${UMAPA[(window.ALIAS || {})[id] || id]}" alt="Mapa de distribución" onerror="this.closest('.urow').remove()">`, 'Dónde crece en Chile, según el catálogo.') : ''}
      </div>
      <p class="usrc">Fuente: Catálogo de las plantas vasculares de Chile, Universidad de Concepción (catalogoplantas.udec.cl; Gayana Botánica 2018).</p>`;
  }
  function especie(id) {
    const s = SP[id], g = GEN[s.genero], c = CAT[id], d = DIST[id];
    setBar('Especie', true, 'especies');
    recordarVista(id);
    const TIT = { espinas: 'Espinas', hoja_tipo: 'Hoja', hoja_disp: 'Cómo salen', hoja_borde: 'Borde', hoja_tam: 'Largo', flor_n: 'Pétalos', flor_forma: 'Flor' };
    setTimeout(() => notasEspecie(id), 0);
    const regs = ORDEN_REG.filter((r) => d.reg.includes(r));
    return `${escalera(2, s.familia, s.genero, id)}
      <h1><i>${s.cientifico}</i>${autorDe(id) ? ` <span class="au">${esc(autorDe(id))}</span>` : ''}</h1>
      ${comTxt(id) ? `<div class="com big">${comTxt(id)}</div>` : ''}
      ${introTag(id).replace('class="etq"', 'class="etq big"')}
      ${udecHTML(id)}
      ${ucatHTML(id)}
      ${pkHTML(puntosSp(id))}
      ${(() => { const P = partesDe(s.familia), cL = P.some((o) => hayLam(plate(id, o))); return P.length ? `${cL ? '<div class="pcols"><span>Lámina</span><span>Foto</span></div>' : ''}${P.map((o) => parHTML(id, o, cL)).join('')}` : ''; })()}
      <div class="lbl">Más fotos</div>${carrusel(fotosCar(id, 'porte'))}${sinZonaHTML(id)}
      <div id="misnotas" hidden></div>
      <button class="btn o" data-anotar="${id}">Anotar: texto, audio, foto y lugar</button>

      <details class="mas"><summary>Saber más</summary>
        ${Object.keys(RASGOS[id] || {}).length ? `<div class="lbl">A simple vista</div>
        <div class="rgs">${PREG.map((q) => `<div>${ICO(q.k, (RASGOS[id][q.k] || [])[0])}<span><b>${TIT[q.k]}</b>${(RASGOS[id][q.k] || []).map((v) => esc((q.o.find((x) => x[0] === v) || [, v])[1])).join(' o ') || 'No aplica'}</span></div>`).join('')}</div>` : ''}
        ${(LUPA[id] || []).length ? `<div class="lbl">Con lupa</div><div class="dl">${(LUPA[id] || []).map(([tt, x]) => `<div><b>${esc(tt)}</b>${gl(x)}</div>`).join('')}</div>` : ''}
        <div class="lbl">Ficha técnica</div>
        <div class="dl">
          ${s.sinonimo && !((window.UCAT || {})[id] || {}).s ? `<div><b>Nombre antiguo</b><i>${esc(s.sinonimo)}</i></div>` : ''}
          ${s.forma ? `<div><b>Forma</b>${gl(s.forma)}</div>` : ''}
          ${['hoja', 'flor', 'fruto', 'tronco'].filter((o) => s.organos[o]).map((o) => `<div><b>${ORG[o]}</b>${gl(s.organos[o])}</div>`).join('')}
          <div><b>Origen</b>${ORI[oriDe(id)][1]}${rieDe(id) ? ' · ' + RIE[rieDe(id)][1] + (ETQ[id] && ETQ[id].f && rieDe(id) !== 'NE' ? ' (' + rieDe(id) + ', ' + FUENTE[ETQ[id].f] + ')' : '') : ''}${s.procede ? ' · viene de ' + esc(s.procede) : ''}</div>
          ${s.floracion ? `<div><b>${s.sinFlor ? 'Cuándo se ve' : 'Floración'}</b>${s.floracion}</div>` : ''}
          ${s.sinFlor || !c.colores.length ? '' : `<div><b>Color de la flor</b>${c.colores.map((x) => (COLORES.find((k) => k.id === x) || { n: x }).n).join(', ')}</div>`}
          <div><b>Zonas</b>${zonasDe(id).map(ZN).join(' · ') || '—'}</div>
          ${regs.length ? `<div><b>Regiones de Chile</b>${regs.map((r) => REGIONES[r]).join(', ')}</div>` : ''}
          ${d.alt[1] ? `<div><b>Altitud</b>${d.alt[0]} a ${d.alt[1].toLocaleString('es-CL')} m</div>` : ''}
          ${s.ambiente ? `<div><b>Ambiente</b>${esc(s.ambiente)}</div>` : ''}
          ${s.donde ? `<div><b>Dónde verla</b>${esc(s.donde)}</div>` : ''}
          ${comunes0(id).length ? `<div><b>Nombres comunes</b>${comunes0(id).join(', ')}</div>` : ''}
        </div>
        ${usosHTML(id)}${vivHTML(id)}
        ${g.especies.length > 1 ? `<a class="btn o" href="#/genero/${g.id}">Comparar con las otras <i>${g.nombre}</i></a>` : ''}
        <div class="credit">Fotos: iNaturalist (${esc(s.creditos || 'Patagonia')}), con licencia abierta${(PH[id] || []).some((p) => p.fuente === 'udec') ? '; Catálogo de las plantas vasculares de Chile, Universidad de Concepción (CC BY-NC-ND)' : ''}${(PH[id] || []).some((p) => (p.f0 || p.f).includes('philippi')) ? '; Fundación R.A. Philippi, todos los derechos reservados' : ''}; uso personal. Láminas: ilustración generada con Nano Banana; números y leyendas, de la app. Nombres según el Catálogo de las plantas vasculares de Chile (Rodríguez et al. 2018).</div>
      </details>`;
  }
  const galHTML = (id, o) => photosV(id, o).map((p, i) => `<span class="gi2"><img loading="lazy" class="${p.fuente === 'propia' ? 'propia' : ''}" src="${p.f}" data-sp="${id}" data-o="${o}" data-i="${i}" alt="">${marca(p)}</span>`).join('');

  async function notasEspecie(id) {
    const el = $('#misnotas'); if (!el) return;
    const e = (await cargarMias()).L.find((x) => x.sp === id); if (!e || !document.body.contains(el)) return;
    el.innerHTML = `<div class="lbl">En Mis especies</div><a class="pendb" href="#/mia/${id}"><span>${nFotos(e.fotos.length)} tuyas${e.lugs.length ? ` · ${e.lugs.length} lugar${e.lugs.length === 1 ? '' : 'es'}` : ''}</span><span>Ver ›</span></a>`; el.hidden = false;
  }
  function filaNota(n) {
    const t = n.sp ? sciI(n.sp) : 'Sin identificar';
    const cand = !n.sp && (n.cand || []).filter((c) => SP[c]).length ? 'Parecida a: ' + n.cand.filter((c) => SP[c]).slice(0, 2).map((c) => SP[c].cientifico).join(', ') : '';
    const th = n.fotos[0] ? burl(n.fotos[0]) : n.sp ? cover(n.sp) : '';
    const sub = [fechaTxt(n.fecha), n.audios.length ? n.audios.length + ' audio' + (n.audios.length > 1 ? 's' : '') : '', n.lat != null ? 'con GPS' : ''].filter(Boolean).join(' · ');
    return `<a href="#/nota/${n.id}">${th ? `<img src="${th}" alt="">` : '<span class="noimg"></span>'}<div><b>${t}</b><i>${sub}</i>${cand ? `<em>${esc(cand)}</em>` : n.texto ? `<em>${esc(n.texto.slice(0, 70))}${n.texto.length > 70 ? '…' : ''}</em>` : ''}</div><span class="chev">›</span></a>`;
  }
  const ESTN = { visto: 'Sé qué es', nose: 'No sé qué es' };
  function estK(n) { return n.sp ? 'visto' : 'nose'; }

  let florMes = new Date().getMonth() + 1;
  function florece() {
    setBar('Qué florece', true, 'especies'); S = SA;
    const zs = S.zonasSel && S.zonasSel.length ? S.zonasSel : zonasUser();
    const m = florMes, ids = Object.keys(CAT).filter((id) => CAT[id].flor.includes(m) && enZonas(id, zs) && altOk(id) && (!S.amb.length || CAT[id].amb.some((a) => S.amb.includes(a))));
    const porColor = COLORES.map((c) => [c, ids.filter((id) => CAT[id].colores[0] === c.id)]).filter(([, l]) => l.length);
    return `<h1>Qué florece hoy aquí</h1>
      <p class="lead">${ids.length} especies con flor en ${MESES_L[m - 1]} en ${esc(zonasTxt(zs).toLowerCase())}${S.amb.length ? ', en ' + S.amb.map((a) => AMBIENTES.find((x) => x.id === a).n.toLowerCase()).join(' o ') : ''}.</p>
      <div class="fl"><b>Mes</b><select id="fmes">${MESES_L.map((n, i) => `<option value="${i + 1}" ${i + 1 === m ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      ${porColor.map(([c, l]) => `<div class="lbl"><i class="cdot" style="background:${c.c}"></i>${c.n} · ${l.length}</div><div class="grid2">${l.map((s) => `<a href="#/especie/${s}"><img loading="lazy" src="${(photos(s, 'flor')[0] || {}).f || cover(s)}" alt=""><b>${sciI(s)}</b><i class="com">${comTxt(s)}</i></a>`).join('')}</div>`).join('')}`;
  }

  // =====================================================================
  // Clave y glosario
  // =====================================================================
  const CQ = () => [{ k: 'tipo', q: '¿Qué tipo de planta es?', o: TIPOS.map((t) => [t.id, t.n]) }].concat(PREG, [{ k: 'color', q: '¿De qué color es la flor?', o: COLORES.map((c) => [c.id, c.n]) }]);
  const cval = (id, k) => k === 'tipo' ? CAT[id].tipos : k === 'color' ? CAT[id].colores : (RASGOS[id][k] || []);
  function claveRestantes(A) { return Object.keys(SP).filter((id) => Object.entries(A).every(([k, v]) => v === 'nose' || cval(id, k).includes(v))); }
  function claveMejor(ids, A) {
    let best = null; const H0 = Math.log2(ids.length);
    for (const q of CQ()) {
      if (A[q.k]) continue;
      const opts = q.o.filter(([v]) => ids.some((id) => cval(id, q.k).includes(v)));
      if (opts.length < 2) continue;
      let Hc = 0, cov = 0;
      for (const [v] of opts) { const w = ids.reduce((a, id) => a + (cval(id, q.k).includes(v) ? 1 / cval(id, q.k).length : 0), 0); if (w > 0) { Hc += (w / ids.length) * Math.log2(w); cov += w; } }
      const g = H0 - Hc;
      if (!best || g > best.g) best = { q, g, opts };
    }
    return best && best.g > 0.2 ? best : null;
  }
  function claveDin(code) {
    const A = {}; (code || '').split(',').filter(Boolean).forEach((p) => { const [k, v] = p.split('='); A[k] = v; });
    const ids = claveRestantes(A), n = Object.keys(A).length, b = ids.length > 3 ? claveMejor(ids, A) : null;
    const link = (k, v) => '#/clave/r/' + Object.entries(Object.assign({}, A, { [k]: v })).map(([a, c]) => a + '=' + c).join(',');
    const gens = [...new Set(ids.map((id) => SP[id].genero))];
    let h = `<div class="step">Paso ${n + 1} · quedan ${ids.length} especie${ids.length === 1 ? '' : 's'}</div>`;
    if (!ids.length) return h + '<div class="note"><b>Ninguna calza.</b> Vuelve un paso atrás y prueba con «No sé».</div>';
    if (b) {
      h += `<div class="q">${esc(b.q.q)}</div><div class="pops">${b.opts.map(([v, t]) => `<a class="popa" href="${link(b.q.k, v)}">${b.q.k === 'color' ? `<i class="cdot big" style="background:${COLORES.find((c) => c.id === v).c}"></i>` : ICO(b.q.k, v)}<span>${esc(t)}</span><small>${ids.filter((id) => cval(id, b.q.k).includes(v)).length}</small></a>`).join('')}</div>
        <a class="lnk" href="${link(b.q.k, 'nose')}">No sé o no lo veo</a>`;
      if (b.q.k === 'tipo') h += `<p class="hint">¿Dudas con el tipo? <button class="lnk" data-info="tipos">Ver el diagrama para decidir</button></p>`;
      if (ids.length <= 15) h += `<div class="lbl">Las que quedan</div><div class="list">${ids.map(filaSp).join('')}</div>`;
    } else {
      h += gens.length === 1 && ids.length > 1 ? `<div class="note"><b>Es un <i>${GEN[gens[0]].nombre}</i>: especie por confirmar.</b> Compáralas con la tabla del género o con la foto.</div><a class="btn o" href="#/genero/${gens[0]}">Comparar las <i>${GEN[gens[0]].nombre}</i></a>` : `<div class="note"><b>${ids.length === 1 ? 'Llegaste a una especie.' : 'Llegaste a ' + ids.length + ' candidatas.'}</b> Confirma con «Lo que la confirma» en su ficha.</div>`;
      h += `<div class="list">${ids.map(filaSp).join('')}</div>`;
    }
    return h;
  }
  function clave(step, code) {
    setBar('Clave', true, 'inicio');
    if (step === 'r') return claveDin(code);
    if (!step) {
      return `<h1 class="big">Clave</h1><p class="lead">Preguntas simples, paso a paso, con dibujos. En cada paso la app elige la pregunta que más separa a las ${NSP} especies.</p>
        <a class="btn" href="#/clave/r/">Empezar</a>
        <div class="sec"><b>Consejo</b>Si no ves bien algo, responde «No sé»: la clave sigue con otra pregunta. Termina en una especie o en un género con «especie por confirmar».</div>`;
    }
    if (!CLAVE[step]) return claveDin('');
    const k = CLAVE[step], n = ORG[step] ? 1 : 2;
    return `<div class="step">Paso ${n} de 2</div><div class="q">${esc(k.q)}</div>
      ${k.opts.map((o) => `<a class="opt" href="${o.sp ? '#/especie/' + o.sp : '#/clave/' + o.go}"><img src="${img(o.img)}" alt=""><div><b>${esc(o.t)}</b><i>${esc(o.d)}${o.sp ? ' → ' + nomLink(o.sp) : ''}</i>${o.nota ? `<i style="color:var(--rust)">${esc(o.nota)}</i>` : ''}</div></a>`).join('')}`;
  }



  // =====================================================================
  // Ubicarse sin GPS: mapa de Chile con zoom; un toque dice el ecosistema
  // =====================================================================

  // =====================================================================
  // Diagrama de flujo: ¿qué tipo de especie es? (por la forma, nunca por la altura; «No sé» siempre sigue)
  // =====================================================================
  const FLUJO = {
    hongo: { q: '¿Es un hongo o un liquen?', a: 'No tiene hojas verdes: bolitas, sombrero, costra o barba colgante.', g: 'hongo', si: '=hongo', no: 'sobre' },
    sobre: { q: '¿Vive pegada sobre otra planta, en sus ramas o tronco?', a: 'No sale del suelo: crece encima de otra planta.', g: 'epífita', si: 'parasita', no: 'flores' },
    parasita: { q: '¿Cuelga de la rama como si naciera de ella, sin raíces propias?', a: 'Así son el farolito chino y el quintral, que le sacan savia a su planta.', g: 'parásita', si: '=parasita', no: '=epifita' },
    flores: { q: '¿Tiene o ha tenido flores?', a: 'Aunque sean chicas o verdosas. Si no es temporada de flores, responde «No sé».', g: 'angiosperma', si: 'agua', no: 'conos', nose: 'si' },
    conos: { q: '¿Tiene piñas o conos, y hojas como agujas o escamas?', a: 'Como el ciprés, el alerce o la araucaria.', g: 'conífera', si: '=conifera', no: '=helecho' },
    agua: { q: '¿Crece dentro del agua o con los pies en el agua?', a: 'En lagunas, vegas inundadas u orillas de ríos.', g: 'acuática', si: '=acuatica', no: 'sube' },
    sube: { q: '¿Sube apoyándose en otras plantas?', a: 'Con zarcillos, tallos que se enroscan o ganchos.', g: 'trepadora', si: '=trepadora', no: 'cojin' },
    cojin: { q: '¿Forma un montículo firme de tallitos muy apretados?', a: 'Tan duro que a veces se puede pisar, como la llareta.', g: 'en cojín', si: '=cojin', no: 'madera' },
    madera: { q: '¿Tiene tallos duros, con madera, que no se doblan?', a: 'Rasca la corteza: si es dura y café por dentro, tiene madera.', g: 'tallo leñoso', si: 'cana', no: 'carnosa' },
    cana: { q: '¿Son cañas huecas con nudos, como el colihue?', a: 'Tallos como bambú, con anillos marcados.', g: 'caña', si: '=cana', no: 'tronco' },
    tronco: { q: '¿Tiene un tronco principal que se ramifica más arriba?', a: 'No importa la altura: un árbol joven o de cordillera puede medir 3 m o menos.', g: 'árbol', si: '=arbol', no: 'mata' },
    mata: { q: '¿Tiene madera solo abajo y puntas blandas?', a: 'Matas bajas, casi siempre de menos de 1 m (subarbusto).', g: 'subarbusto', si: '=mata', no: '=arbusto' },
    carnosa: { q: '¿Es gruesa y carnosa, llena de agua?', a: 'Al apretarla se siente jugosa, como la doca o un cactus.', g: 'suculenta', si: 'cactus', no: 'cinta' },
    cactus: { q: '¿Tiene espinas que salen de cojincitos y casi no tiene hojas?', a: 'Así son los cactus, como el quisco.', g: 'cactus', si: '=cactus', no: '=suculenta' },
    cinta: { q: '¿Tiene hojas largas y angostas como cinta, y flores sin pétalos de color?', a: 'Coirones, juncos y totoras.', g: 'pasto o junco', si: '=pasto', no: 'rastra' },
    rastra: { q: '¿Crece tendida sobre el suelo, sin levantarse?', a: 'Como la chaura o la frutilla silvestre.', g: 'rastrera', si: '=rastrera', no: 'roseta' },
    roseta: { q: '¿Todas sus hojas salen juntas a ras de suelo, en círculo?', a: 'Como el diente de león.', g: 'roseta', si: '=roseta', no: '=hierba' }
  };
  let DEC = [];
  function decidir(m) {
    setBar(m ? 'Afinar · Tipo' : 'Glosario', true, m ? 'inicio' : 'especies');
    let id = 'hongo', h = '', fin = [], tambien = [];
    const nodo = (k, n, resp) => {
      const N = FLUJO[k], im = GLO.img[N.g];
      return `<div class="fnodo ${resp ? 'hecho' : 'act'}"><div class="fnum">${n}</div><div class="fq">
        ${im ? `<img src="${im}" alt="" data-gl="${esc(N.g)}">` : ''}<b>${esc(N.q)}</b><p>${esc(N.a)}</p>
        ${resp ? `<span class="fres">${resp === 'si' ? 'Sí' : resp === 'no' ? 'No' : 'No sé'}</span>`
               : `<div class="fbtn"><button data-dec="si">Sí</button><button data-dec="no">No</button><button data-dec="nose">No sé</button></div>`}</div></div>`;
    };
    DEC.forEach((r, i) => {
      h += nodo(id, i + 1, r);
      const N = FLUJO[id], rr = r === 'nose' ? (N.nose || 'no') : r, sig = rr === 'si' ? N.si : N.no;
      if (r === 'nose') { const otra = rr === 'si' ? N.no : N.si; if (otra[0] === '=') tambien.push(otra.slice(1)); }
      if (sig[0] === '=') { fin = [sig.slice(1)]; id = null; } else id = sig;
    });
    if (id) h += nodo(id, DEC.length + 1, null);
    let res = '';
    if (fin.length) {
      const T2 = (x) => x in TIPO_DE ? (TIPO_DE[x] || 'arbol') : x;
      const L = [...new Set(fin.concat(tambien).map(T2))].map((x) => TIPOS.find((t) => t.id === x)).filter(Boolean);
      res = `<div class="fin"><div class="lbl">${L.length > 1 ? 'Puede ser' : 'Es'}</div>${L.map((t) => `<div class="gi fin1" data-gl="${esc(t.g)}">
        ${GLO.img[t.g] ? `<img src="${GLO.img[t.g]}" alt="">` : ''}<span><b>${t.n}</b><small>${esc(GLO.defs[t.g] || '')}</small></span></div>`).join('')}
        <p class="hint">Una especie puede ser de más de un tipo. Si dudas entre dos, marca las dos: la app nunca descarta por eso.</p>
        <button class="btn" data-decusar="${L.map((t) => t.id).join(',')}" data-m="${m || ''}">Usar ${L.length > 1 ? 'estos tipos' : 'este tipo'}</button></div>`;
    }
    return `<h1 class="big">¿Qué tipo de planta es?</h1><p class="lead">Responde mirando la planta. Se decide por la forma, nunca por la altura.</p>
      <div class="flujo">${h}</div>${res}${DEC.length ? '<button class="lnk" data-decreset="1">Empezar de nuevo</button>' : ''}`;
  }

  function glosario() {
    setBar('Glosario', true, 'especies');
    const n = Object.keys(GLO.defs).length;
    return `<h1 class="big">Glosario</h1><p class="lead">${n} palabras.</p>
      <a class="btn o" href="#/decidir">¿Qué tipo de planta es? Diagrama para decidir</a>
      <input id="glq" class="glq" type="search" placeholder="Buscar una palabra" autocomplete="off">
      ${GLO.temas.map(([tema, ts]) => `<section class="gtema"><div class="lbl">${esc(tema)}</div><div class="gli">${ts.map((k) => `
        <button class="gi" data-gl="${esc(k)}" data-q="${esc((k + ' ' + GLO.defs[k]).toLowerCase())}">
          ${GLO.img[k] ? `<img src="${GLO.img[k]}" alt="" loading="lazy">` : '<span class="gsin"></span>'}
          <span><b>${esc(k)}</b><small>${esc(GLO.defs[k])}</small></span></button>`).join('')}</div></section>`).join('')}
      <p class="hint" id="glvacio" hidden>No encontré esa palabra.</p>`;
  }
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'glq') return;
    const q = e.target.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let vis = 0;
    document.querySelectorAll('.gtema').forEach((sec) => {
      let n = 0;
      sec.querySelectorAll('.gi').forEach((b) => { const ok = !q || b.dataset.q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q); b.hidden = !ok; if (ok) n++; });
      sec.hidden = !n; vis += n;
    });
    $('#glvacio').hidden = vis > 0;
  });


  // =====================================================================
  // Mis avistamientos (notas)
  // =====================================================================
  // =====================================================================
  // Mis especies: cada especie una sola vez, con todas tus fotos y el punto donde tomaste cada una
  // =====================================================================
  let modoNotas = 'lista', filtroNotas = 'todas', MIAS = null, MAPA_MIO = null;
  const fechaC = (iso) => { const d = new Date(iso); return `${d.getDate()} ${MESES[d.getMonth()].toLowerCase()} ${d.getFullYear()}`; };
  // Punto de una foto: el que guardó el teléfono dentro de la foto; si no, el GPS de la nota.
  const posFoto = (n, i) => (n.fpos || [])[i] || (n.lat != null ? { lat: n.lat, lon: n.lon } : null);
  // Junta en un mismo lugar los puntos a menos de 150 m.
  function agruparLugares(items) {
    const L = [];
    for (const it of items) {
      const K = Math.cos(it.pos.lat * Math.PI / 180);
      let g = L.find((l) => Math.hypot(l.lat - it.pos.lat, (l.lon - it.pos.lon) * K) * 111000 < 150);
      if (!g) { g = { lat: it.pos.lat, lon: it.pos.lon, items: [] }; L.push(g); }
      g.items.push(it);
    }
    L.forEach((l) => { l.ult = l.items.map((x) => x.fecha).sort().pop(); l.pri = l.items.map((x) => x.fecha).sort()[0]; });
    return L.sort((x, y) => y.ult.localeCompare(x.ult));
  }
  const nomLugar = (l) => cerca(l.lat, l.lon) || `${l.lat.toFixed(4)}, ${l.lon.toFixed(4)}`;
  const fechasLugar = (l) => fechaC(l.pri) === fechaC(l.ult) ? fechaC(l.ult) : `${fechaC(l.pri)} a ${fechaC(l.ult)}`;
  const nFotos = (k) => `${k} foto${k === 1 ? '' : 's'}`;
  // Huella de cada foto (tamaño + comienzo del archivo): la misma foto guardada dos veces tiene la misma huella.
  const HUE = new Map();
  async function huella(n, i, b) {
    const k = `${n.id}:${i}:${b.size}`; if (HUE.has(k)) return HUE.get(k);
    let h = String(b.size);
    try { const d = await crypto.subtle.digest('SHA-1', await b.slice(0, 65536).arrayBuffer()); h += ':' + [...new Uint8Array(d)].slice(0, 10).map((x) => x.toString(16).padStart(2, '0')).join(''); } catch (e) { h += ':' + b.type; }
    HUE.set(k, h); return h;
  }
  const TXT_AUTO = 'Fotos agregadas desde la galería.';
  // Notas repetidas (mismas fotos de la misma especie, por tocar «Es esta» más de una vez): se juntan en una, sin perder fotos, textos ni audios.
  let FUSION = null;
  async function fusionar(all) {
    const H = {};
    for (const n of all) H[n.id] = await Promise.all(n.fotos.map((b, i) => huella(n, i, b)));
    const grupos = {};
    for (const n of all) { if (!n.fotos.length) continue; const k = (n.sp || '·') + '|' + [...H[n.id]].sort().join(','); (grupos[k] = grupos[k] || []).push(n); }
    let hubo = false;
    for (const g of Object.values(grupos)) {
      if (g.length < 2) continue;
      g.sort((x, y) => x.fecha.localeCompare(y.fecha));
      const base = g[0], txt = [base.texto].filter((t) => t && t !== TXT_AUTO);
      for (const o of g.slice(1)) {
        if (o.texto && o.texto !== TXT_AUTO && !txt.includes(o.texto)) txt.push(o.texto);
        base.audios = (base.audios || []).concat(o.audios || []);
        if (base.lat == null && o.lat != null) Object.assign(base, { lat: o.lat, lon: o.lon, acc: o.acc, alt: o.alt });
        if (!base.de && o.de) base.de = o.de;
        if (o.estado === 'visto') base.estado = 'visto';
        if (!base.orgsx && o.orgsx) base.orgsx = o.orgsx;
        if (!base.cand && o.cand) base.cand = o.cand;
      }
      base.texto = txt.join('\n');
      await NOTAS.put(base); for (const o of g.slice(1)) await NOTAS.del(o.id);
      hubo = true;
    }
    return { all: hubo ? await NOTAS.all() : all, H };
  }
  async function cargarMias() {
    if (!FUSION) FUSION = NOTAS.all().then(fusionar).finally(() => { FUSION = null; });
    const { all, H: H0 } = await FUSION, por = {}, H = {};
    for (const n of all) H[n.id] = H0[n.id] || await Promise.all(n.fotos.map((b, i) => huella(n, i, b)));
    for (const n of all) if (n.sp && SP[n.sp]) (por[n.sp] = por[n.sp] || []).push(n);
    const L = Object.entries(por).map(([sp, ns]) => {
      const items = [], vistas = new Set();
      ns.forEach((n) => {
        n.fotos.forEach((b, i) => { const h = H[n.id][i]; if (vistas.has(h)) return; vistas.add(h); // cada foto una sola vez
          items.push({ sp, b, n, i, o: (n.orgs || [])[i] || 'porte', os: (n.orgsx || [])[i] || [(n.orgs || [])[i] || 'nose'], pos: posFoto(n, i), fecha: (n.ffecha || [])[i] || n.fecha }); });
        if (!n.fotos.length && n.lat != null) items.push({ sp, b: null, n, pos: { lat: n.lat, lon: n.lon }, fecha: n.fecha });
      });
      const fotos = items.filter((x) => x.b), lugs = agruparLugares(items.filter((x) => x.pos));
      const portada = fotos.find((x) => x.o === 'flor') || fotos[0];
      return { sp, ns, items, fotos, lugs, sinPos: items.filter((x) => x.b && !x.pos), ult: ns[0].fecha, portada };
    }).sort((x, y) => y.ult.localeCompare(x.ult));
    MIAS = { L, pend: all.filter((n) => !n.sp || !SP[n.sp]), all };
    return MIAS;
  }
  function avistamientos(sub) {
    setBar('', false, 'notas');
    if (sub === 'pend') { setBar('Mis especies', true, 'notas'); setTimeout(pintarPend, 0); return '<h1>Por identificar</h1><div id="notasBox"><p class="hint">Cargando…</p></div>'; }
    setTimeout(pintarNotas, 0);
    return `<h1 class="big">Mis especies</h1>${ZDL.nativo ? '' : webBar()}
      <div class="seg"><button data-mn="lista" class="${modoNotas === 'lista' ? 'on' : ''}">Lista</button><button data-mn="mapa" class="${modoNotas === 'mapa' ? 'on' : ''}">Mapa</button></div>
      <div id="notasBox"><p class="hint">Cargando…</p></div>
      <div id="estadoNotas"></div>
      <input type="file" id="importar" accept=".zip,application/zip,application/octet-stream" hidden>`;
  }
  async function pintarPend() {
    const el = $('#notasBox'); if (!el) return;
    const { pend } = await cargarMias();
    el.innerHTML = pend.length ? `<div class="list">${pend.map(filaNota).join('')}</div>` : '<div class="note">No tienes nada por identificar.</div>';
  }
  function filaMia(e) {
    const th = e.portada ? burl(e.portada.b) : cover(e.sp), nl = e.lugs.length;
    return `<a href="#/mia/${e.sp}"><img src="${th}" alt=""><div><b><i>${esc(SP[e.sp].cientifico)}</i></b><i>${nFotos(e.fotos.length)}${nl ? ` · ${nl} lugar${nl === 1 ? '' : 'es'}` : ''}</i><em>Última vez: ${fechaC(e.ult)}</em></div><span class="chev">›</span></a>`;
  }
  async function pintarMiasLista(box) {
    const M = await cargarMias(); if (!document.body.contains(box)) return;
    const pf = M.pend.find((n) => n.fotos[0]);
    box.innerHTML = (M.pend.length ? `<a class="rowp" href="#/notas/pend">${pf ? `<img src="${burl(pf.fotos[0])}" alt="">` : '<span class="ico">?</span>'}<span><b>Por identificar</b><small>${M.pend.length === 1 ? '1 planta guardada' : M.pend.length + ' plantas guardadas'}</small></span><i>›</i></a>` : '')
      + `<button class="rowp" id="compRec"><span class="ico">⇄</span><span><b>Compartir o recibir especies</b><small>Con otra persona que tenga la app</small></span><i>›</i></button>`
      + (M.L.length ? `<div class="list mias">${M.L.map(filaMia).join('')}</div>` : '<div class="note">Aún no tienes especies. Cuando identifiques una planta y toques «Es esta», queda aquí con tus fotos.</div>');
  }
  async function pintarMiasMapa(box) {
    const M = await cargarMias(); if (!document.body.contains(box)) return;
    const items = []; M.L.forEach((e) => e.items.forEach((x) => { if (x.pos) items.push(x); }));
    const lugs = agruparLugares(items).map((l) => { const sps = [...new Set(l.items.map((x) => x.sp))]; return Object.assign(l, { sps, n: sps.length }); });
    const sinG = M.L.reduce((a, e) => a + e.sinPos.length, 0);
    box.innerHTML = `<div class="ecow"><canvas id="mecv" class="mcv"></canvas><div class="ecoz"><button data-ecoz="1.8" aria-label="Acercar">+</button><button data-ecoz="0.55" aria-label="Alejar">−</button></div></div>
      <div id="mecard">${lugs.length ? '<div class="note">Cada número es cuántas especies viste en ese lugar. Toca uno para verlas.</div>' : '<div class="note">Aún no hay fotos con ubicación.</div>'}</div>
      ${sinG ? `<p class="hint">${nFotos(sinG)} sin ubicación no aparece${sinG === 1 ? '' : 'n'} en el mapa.</p>` : ''}`;
    const cv = $('#mecv'); MAPA_ECO = MapaEco(cv, () => { });
    MAPA_ECO.marcas(lugs.map((l) => ({ lat: l.lat, lon: l.lon, n: l.n, k: l.sps })), (ix) => {
      const G = ix.map((i) => lugs[i]), card = $('#mecard'); if (!card) return;
      const l = { lat: G[0].lat, lon: G[0].lon, items: [].concat(...G.map((q) => q.items)) }; l.sps = [...new Set(l.items.map((x) => x.sp))]; l.n = l.sps.length;
      card.innerHTML = `<div class="mcard"><div class="mch">${esc(nomLugar(l))} · ${l.n} especie${l.n === 1 ? '' : 's'}</div>
        ${l.sps.map((sp) => { const it = l.items.filter((x) => x.sp === sp), f = it.find((x) => x.b && x.o === 'flor') || it.find((x) => x.b), nf = it.filter((x) => x.b).length;
          return `<a class="mcl" href="#/mia/${sp}"><img src="${f ? burl(f.b) : cover(sp)}" alt=""><span><b><i>${esc(SP[sp].cientifico)}</i></b><small>${fechaC(it.map((x) => x.fecha).sort().pop())}${nf ? ' · ' + nFotos(nf) : ''}</small></span><i>›</i></a>`; }).join('')}</div>`;
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
  // Una especie tuya: mapa con un número por lugar y, debajo, las fotos de cada lugar.
  // Identificar: una sola vez la galería, después cada foto con su parte.
  let ORDEN = [], ORDSEL = new Set();
  const PARTES_ORD = [['flor', 'Flor'], ['hoja', 'Hoja'], ['fruto', 'Fruto'], ['tronco', 'Tronco'], ['porte', 'Planta entera'], ['nose', 'No sé']];
  function abrirOrden() {
    if (!ORDEN.length) return; ORDSEL = new Set();
    sheet(`Tus fotos (${ORDEN.length})`, '<div id="ordBox"></div>', 'Cancelar'); pintarOrden();
  }
  function pintarOrden() {
    const el = $('#ordBox'); if (!el) return;
    const k = ORDSEL.size, sel = [...ORDSEL].map((i) => ORDEN[i]), todas = k === ORDEN.length;
    const onP = (o) => k && sel.every((x) => x.os.includes(o));
    el.innerHTML = `<div class="ordtop"><p class="guia">Toca las fotos que muestran lo mismo y elige la parte. Puedes elegir más de una.</p><button class="lnk" id="ordTodas">${todas ? 'Desmarcar' : 'Marcar todas'}</button></div>
      <div class="ordg">${ORDEN.map((x, i) => { const l = x.os.filter((o) => o !== 'nose').map((o) => ORG[o]).join(' + ');
        return `<button class="ordf ${ORDSEL.has(i) ? 'sel' : ''}" data-ords="${i}"><img src="${x.url}" alt=""><i class="ck">${ORDSEL.has(i) ? '✓' : ''}</i>${l ? `<span>${esc(l)}</span>` : ''}</button>`; }).join('')}</div>
      <div class="ordbar"><b>${k ? (k === 1 ? 'La foto marcada muestra:' : `Las ${k} fotos marcadas muestran:`) : 'Marca una o más fotos para elegir su parte.'}</b>
        <div class="chipsx ${k ? '' : 'apag'}">${PARTES_ORD.map(([o, n]) => `<button class="${onP(o) ? 'on' : ''}" data-ordp="${o}" ${k ? '' : 'disabled'}>${n}</button>`).join('')}</div>
        ${k ? `<button class="lnk" id="ordQuitar">Quitar ${k === 1 ? 'la foto marcada' : 'las ' + k + ' fotos marcadas'}</button>` : ''}</div>
      <button class="btn xl" id="ordListo">LISTO, IDENTIFICAR</button>`;
  }
  function ordParte(o) {
    if (!ORDSEL.size) return;
    const sel = [...ORDSEL].map((i) => ORDEN[i]), on = sel.every((x) => x.os.includes(o));
    sel.forEach((x) => {
      if (o === 'nose') x.os = ['nose'];
      else if (on) x.os = x.os.filter((y) => y !== o);
      else x.os = x.os.filter((y) => y !== 'nose').concat(o);
      if (!x.os.length) x.os = ['nose'];
    });
    pintarOrden();
  }
  // Mis especies: fotos de la galería (tuyas, de otra cámara o de otra persona) con la ubicación y la fecha que trae cada foto.
  let AGREGAR = null;
  async function abrirAgregar(sp, fs) {
    const it = await Promise.all(fs.map(async (f) => ({ file: f, url: URL.createObjectURL(f), gps: await NOTAS.gpsFoto(f), fecha: await NOTAS.fechaFoto(f) })));
    AGREGAR = { sp, it };
    const con = it.filter((x) => x.gps).length, sin = it.length - con;
    sheet(it.length === 1 ? 'Agregar 1 foto' : `Agregar ${it.length} fotos`, `<div class="mfg2">${it.map((x) => `<img src="${x.url}" alt="">`).join('')}</div>
      <p class="hint">${con ? `${con === 1 ? '1 foto trae' : con + ' fotos traen'} su ubicación.` : ''}${con && sin ? ' ' : ''}${sin ? `${sin === 1 ? '1 foto no trae' : sin + ' fotos no traen'} ubicación: queda${sin === 1 ? '' : 'n'} en «Sin ubicación» y puedes marcar el punto en el mapa.` : ''}</p>
      <p class="hint">Fecha: el día en que se tomó cada foto.</p>
      <div class="fl"><b>Foto de (opcional)</b><input id="miaDe" type="text" autocomplete="off" placeholder="Ej.: María"></div>
      <button class="btn xl" id="miaGuardar">GUARDAR</button>`, 'Cancelar');
  }
  async function guardarAgregar(btn) {
    const A = AGREGAR; if (!A) return; AGREGAR = null; btn.disabled = true; btn.textContent = 'Guardando…';
    const n = NOTAS.nuevo(A.sp); n.estado = 'visto'; n.texto = ''; n.fpos = []; n.orgs = []; n.ffecha = [];
    const de = ($('#miaDe') || {}).value; if (de && de.trim()) n.de = de.trim();
    for (const x of A.it) { n.fotos.push(await NOTAS.achicar(x.file)); n.fpos.push(x.gps || null); n.orgs.push('nose'); n.ffecha.push(x.fecha || null); URL.revokeObjectURL(x.url); }
    const fs = n.ffecha.filter(Boolean).sort(); if (fs.length) n.fecha = fs[fs.length - 1];
    await NOTAS.put(n); $('#glos').hidden = true; MIAS = null;
    toast(A.it.length === 1 ? 'Foto agregada' : A.it.length + ' fotos agregadas'); pintarMia(A.sp);
  }
  // Marcar en el mapa el punto de las fotos que no traen ubicación.
  let MK = null, MKSEL = new Set();
  function marcarPunto(sp) {
    setBar('Marcar el punto', true, 'notas');
    if (!SP[sp]) return '<div class="note">Esta especie ya no está.</div>';
    MK = null;
    setTimeout(async () => {
      const M = await cargarMias(), e = M.L.find((x) => x.sp === sp), box = $('#mkfotos'); if (!box) return;
      const L = e ? e.sinPos : []; MKSEL = new Set(L.map((x) => x.n.id + ':' + x.i));
      box.innerHTML = L.length ? `<p class="hint">Fotos sin ubicación. Toca una para sacarla o ponerla de nuevo.</p><div class="mfg2 mksel">${L.map((x) => `<img src="${burl(x.b)}" class="on" data-mksel="${x.n.id}:${x.i}" alt="">`).join('')}</div>` : '<div class="note">Todas tus fotos de esta especie ya tienen ubicación.</div>';
      const cv = $('#mkcv'); if (!cv) return;
      MAPA_ECO = MapaEco(cv, (la, lo) => { MK = { lat: la, lon: lo }; pintarMk(sp); });
      const pos = NOTAS.cfg().ultPos; if (pos) MAPA_ECO.ver(pos.lat, pos.lon, 1.2);
    }, 0);
    return `<h1><i>${esc(SP[sp].cientifico)}</i></h1><div id="mkfotos"><p class="hint">Cargando…</p></div>
      <input id="ubq" class="glq" type="search" placeholder="Busca: pueblo, estancia, cerro, río…" autocomplete="off"><div id="ubres" class="ubres"></div>
      <div class="ecow big"><canvas id="mkcv"></canvas><div class="ecoz"><button data-ecoz="1.8" aria-label="Acercar">+</button><button data-ecoz="0.55" aria-label="Alejar">−</button></div></div>
      <div id="mkcard" data-sp="${sp}"><div class="note">Toca el mapa donde se tomaron las fotos. Acerca con dos dedos: aparecen pueblos, estancias, cerros y ríos.</div></div>`;
  }
  function pintarMk(sp) {
    const el = $('#mkcard'); if (!el || !MK) return;
    const r = ecosistema(MK.lat, MK.lon, null), cn = cerca(MK.lat, MK.lon), k = MKSEL.size;
    el.innerHTML = `<div class="note"><b>${esc(cn || (r.piso ? r.piso.s : r.txt))}</b><br><span class="hint">${REGIONES[regionPorLat(MK.lat)]}</span>
      <button class="btn xl" id="mkusar" ${k ? '' : 'disabled'}>${k ? `USAR ESTE PUNTO PARA ${k === 1 ? '1 FOTO' : k + ' FOTOS'}` : 'ELIGE AL MENOS UNA FOTO'}</button></div>`;
  }
  async function usarMk(sp) {
    if (!MK || !MKSEL.size) return;
    const por = {}; MKSEL.forEach((k) => { const j = k.lastIndexOf(':'); (por[k.slice(0, j)] = por[k.slice(0, j)] || []).push(+k.slice(j + 1)); });
    for (const id of Object.keys(por)) { const n = await NOTAS.get(id); if (!n) continue; n.fpos = n.fpos || []; por[id].forEach((i) => { n.fpos[i] = { lat: MK.lat, lon: MK.lon, mano: true }; }); await NOTAS.put(n); }
    MIAS = null; toast('Punto guardado'); location.hash = '#/mia/' + sp;
  }
  function miEspecie(sp) {
    setBar('Mis especies', true, 'notas');
    if (!SP[sp]) return '<div class="note">Esta especie ya no está.</div>';
    setTimeout(() => pintarMia(sp), 0);
    return `<h1><i>${esc(SP[sp].cientifico)}</i></h1><a class="lnk2" href="#/especie/${sp}">Ver la ficha de la especie ›</a><div id="miaBox"><p class="hint">Cargando…</p></div>`;
  }
  let MIA_VER = [], BORRAR_SP = null;
  const lugarNota = (n) => { const p = n.lat != null ? { lat: n.lat, lon: n.lon } : (n.fpos || []).find(Boolean); return p ? cerca(p.lat, p.lon) || 'Con ubicación' : 'Sin ubicación'; };
  const txtNota = (n) => (n.texto === TXT_AUTO ? '' : n.texto || '');
  // Una nota dentro de la página de la especie: se lee y se escribe ahí mismo.
  const transOk = (a) => a.trans && !/^\(sin voz/.test(a.trans);
  // 5.6: cada nota es un párrafo de texto. Un audio aparece ya escrito; las notas vacías no se muestran.
  function entradaNota(n) {
    const tx = txtNota(n).trim(), au = (n.audios || []).filter(transOk).map((a) => a.trans.trim()), pend = (n.audios || []).filter((a) => !a.trans).length;
    if (!tx && !au.length && !pend) return '';
    const cab = `${fechaC(n.fecha)} · ${esc(lugarNota(n))}${au.length && !tx ? ' · 🎤 audio' : ''}${n.de ? ` · de ${esc(n.de)}` : ''}`;
    return `<div class="npar"><small>${cab}</small>${tx ? `<p class="ntxt" data-ned="${n.id}">${esc(tx).replace(/\n/g, '<br>')}</p>` : ''}${au.map((t) => `<p>${esc(t)}</p>`).join('')}
      ${pend ? `<p class="hint">${pend === 1 ? 'Un audio se está' : pend + ' audios se están'} pasando a texto${navigator.onLine && NOTAS.clave() ? '…' : ': se hará solo cuando haya señal'}.</p>` : ''}</div>`;
  }
  async function pintarMia(sp) {
    const box = $('#miaBox'); if (!box) return;
    const M = await cargarMias(), e = M.L.find((x) => x.sp === sp);
    if (!document.body.contains(box)) return;
    if (!e) { box.innerHTML = '<div class="note">Aún no tienes fotos ni notas de esta especie.</div>'; return; }
    MIA_VER = [];
    const gm = (l) => `https://www.google.com/maps/search/?api=1&query=${l.lat.toFixed(6)},${l.lon.toFixed(6)}`;
    const nomP = (x) => x.os.filter((o) => o && o !== 'nose').map((o) => ORG[o] || o).join(' + ');
    const lugDe = (x) => { const k = e.lugs.findIndex((l) => l.items.includes(x)); return k < 0 ? '' : nomLugar(e.lugs[k]); };
    const fotos = e.fotos.slice().sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
    const grilla = fotos.map((x) => { const lg = lugDe(x), p = nomP(x); MIA_VER.push({ f: burl(x.b), c: [p, fechaC(x.fecha), lg].filter(Boolean).join(' · '), cr: x.n.de || null });
      return `<div class="mft" data-miav="${MIA_VER.length - 1}"><img src="${burl(x.b)}" alt="">${p ? `<span>${esc(p)}</span>` : ''}</div>`; }).join('');
    const ns = e.ns.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
    const nv = e.ns.length;
    box.innerHTML = `<p class="lead">Vista ${nv === 1 ? '1 vez' : nv + ' veces'} · Última: ${fechaC(e.ult)}</p>${e.lugs.length ? `<div class="ecow"><canvas id="micv" class="mcv chico"></canvas><div class="ecoz"><button data-ecoz="1.8" aria-label="Acercar">+</button><button data-ecoz="0.55" aria-label="Alejar">−</button></div></div>
      <div class="mlugs">${e.lugs.map((l, k) => `<a class="mlug" id="mpl${k}" href="${gm(l)}"><span class="k">${k + 1}</span><span><b>${esc(nomLugar(l))}</b><small>${fechasLugar(l)}</small></span><i>Mapa ›</i></a>`).join('')}</div>` : ''}
      <div class="lbl">Fotos (${fotos.length})</div>
      ${fotos.length ? `<div class="mfg3">${grilla}</div>` : '<p class="hint">Aún no hay fotos.</p>'}
      ${e.sinPos.length ? `<a class="lnk2" href="#/marcar/${sp}">${nFotos(e.sinPos.length)} sin ubicación · Marcar el punto en el mapa ›</a>` : ''}
      ${(() => { const L = ns.map(entradaNota).filter(Boolean); return L.length ? `<div class="lbl">Tus notas</div><div class="mnotas2">${L.join('')}</div>` : ''; })()}
      <div class="dos"><label class="btn o"><input type="file" accept="image/*" multiple id="miaGal" data-sp="${sp}" hidden>+ Fotos</label><button class="btn" data-anotar="${sp}">Anotar otra vez</button></div>
      <a class="lnk2 mcorr" href="#/corregir/${sp}">Corregir una observación ›</a>
      <button class="btn gris" id="miaBorrar" data-sp="${sp}">Borrar esta especie</button>`;
    box.querySelectorAll('.mtx').forEach(autoAlto);
    if (e.lugs.length) {
      MAPA_ECO = MapaEco($('#micv'), () => { });
      MAPA_ECO.marcas(e.lugs.map((l, k) => ({ lat: l.lat, lon: l.lon, n: k + 1 })), (ix) => { const el = $('#mpl' + ix[0]); if (el) { el.classList.add('vivo'); setTimeout(() => el.classList.remove('vivo'), 1500); } });
    }
  }
  document.addEventListener('click', async (e) => {
    const p = e.target.closest && e.target.closest('[data-ned]'); if (!p) return;
    const n = await NOTAS.get(p.dataset.ned); if (!n) return;
    const t = document.createElement('textarea'); t.className = 'mtx'; t.dataset.mtx = n.id; t.value = txtNota(n); p.replaceWith(t); autoAlto(t); t.focus();
    t.addEventListener('blur', () => setTimeout(() => { const sp = location.hash.split('/')[2]; MIAS = null; if (location.hash.startsWith('#/mia/')) pintarMia(sp); }, 300));
  });
  const autoAlto = (t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
  document.addEventListener('input', (e) => { if (e.target.classList && e.target.classList.contains('mtx')) autoAlto(e.target); });
  // Guarda lo escrito al salir del cuadro de texto.
  document.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.mtx) { const n = await NOTAS.get(t.dataset.mtx); if (!n) return; const v = t.value.trim(); if (v === txtNota(n).trim()) return; n.texto = v; await NOTAS.put(n); toast('Nota guardada'); return; }
    if (t.dataset && t.dataset.mtxnew) { const v = t.value.trim(); if (!v) return; const sp = t.dataset.mtxnew, n = NOTAS.nuevo(sp); n.estado = 'visto'; n.texto = v; await NOTAS.put(n); MIAS = null; toast('Nota guardada'); pintarMia(sp); }
  }, true);
  // Corregir una observación: cada vez que la viste, con su foto, para cambiarle la especie o pasarla a «No sé qué es».
  function corregirV(sp) {
    setBar('Mis especies', true, 'notas');
    if (!SP[sp]) return '<div class="note">Esta especie ya no está.</div>';
    setTimeout(async () => {
      const box = $('#corrBox'); if (!box) return;
      const ns = (await NOTAS.all()).filter((n) => n.sp === sp).sort((a, b) => b.fecha.localeCompare(a.fecha));
      box.innerHTML = ns.length ? ns.map((n) => `<div class="corr">${n.fotos[0] ? `<img src="${burl(n.fotos[0])}" alt="">` : '<span class="noimg"></span>'}<div><b>${fechaC(n.fecha)}</b><small>${esc(lugarNota(n))}${n.fotos.length > 1 ? ` · ${n.fotos.length} fotos` : ''}</small>
        <div class="dos"><button class="btn o sm" data-corrsp="${n.id}">Cambiar especie</button><button class="btn o sm" data-corrnose="${n.id}">No sé qué es</button></div></div></div>`).join('') : '<div class="note">No quedan observaciones de esta especie.</div>';
    }, 0);
    return `<h1>Corregir</h1><p class="lead"><i>${esc(SP[sp].cientifico)}</i>: cada vez que la viste.</p><div id="corrBox"><p class="hint">Cargando…</p></div>`;
  }
  async function pedirBorrarEspecie(sp) {
    const e = (await cargarMias()).L.find((x) => x.sp === sp); if (!e) return; BORRAR_SP = sp;
    const nn = e.ns.length;
    sheet(`¿Borrar ${SP[sp].cientifico}?`, `<p>Se borran sus ${nFotos(e.fotos.length)} y ${nn} nota${nn === 1 ? '' : 's'} de Mis especies. Lo que ya respaldaste en Drive no se toca.</p>
      <button class="btn xl" id="miaBorrarSi">SÍ, BORRAR</button>`, 'No, volver');
  }
  async function borrarEspecie() {
    const sp = BORRAR_SP; BORRAR_SP = null; $('#glos').hidden = true; if (!sp) return;
    const ns = (await NOTAS.all()).filter((n) => n.sp === sp);
    for (const n of ns) await NOTAS.del(n.id);
    MIAS = null; location.hash = '#/notas'; toast('Especie borrada');
  }
  // Aviso semanal: 7 días o más sin enviar y hay notas nuevas (o 10 notas nuevas en cualquier momento).
  function avisoDrive(all) {
    const c = NOTAS.cfg(), nuevas = all.length - (c.respN || 0) > 0 || all.some((n) => !c.respF || n.fecha > c.respF);
    const dias = c.respF ? (Date.now() - Date.parse(c.respF)) / 864e5 : (all.length ? Date.parse(all[all.length - 1].fecha) ? (Date.now() - Date.parse(all[all.length - 1].fecha)) / 864e5 : 0 : 0);
    return nuevas && (dias >= 7 || all.length - (c.respN || 0) >= 10);
  }
  window.__avisoDrive = avisoDrive;
  async function pintarNotas() {
    const all = await NOTAS.all(), box = $('#notasBox'), est = $('#estadoNotas'); if (!est) return;
    const aviso = avisoDrive(all) ? '<div class="note"><b>Respalda tus notas.</b> Pasó una semana o más y tienes notas nuevas. <a href="#/respaldo">Respaldo ›</a></div>' : '';
    if (box) {
      if (modoNotas === 'lista') pintarMiasLista(box); else pintarMiasMapa(box);
      est.innerHTML = aviso; return;
    }
    const cfg = NOTAS.cfg(), pend = NOTAS.pendientes(all);
    est.innerHTML = [`${all.length} nota${all.length === 1 ? '' : 's'} en el teléfono.`,
      cfg.respF ? `Último envío a Drive: ${fechaTxt(cfg.respF)}.` : 'Aún no has enviado nada a Drive.',
      pend ? `${pend} audio${pend > 1 ? 's' : ''} esperando pasar a texto.` : ''].filter(Boolean).join(' ') + aviso.replace(/ <a href="#\/respaldo">Respaldo ›<\/a>/, '');
  }
  function mapaHTML(ns) {
    const M = window.MAPA, pos = NOTAS.cfg().ultPos;
    const P = (lat, lon) => [(lon - M.B.x0) * M.K * M.S, (M.B.y1 - lat) * M.S];
    const pts = ns.filter((n) => n.lat != null);
    let vb = `0 0 ${M.W} ${M.H}`;
    const all = pts.map((n) => P(n.lat, n.lon)).concat(pos ? [P(pos.lat, pos.lon)] : []);
    if (all.length) {
      const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
      let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const pad = Math.max(90, (x1 - x0) * 0.25, (y1 - y0) * 0.25);
      x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
      const w = Math.max(x1 - x0, (y1 - y0) * 0.8), h = Math.max(y1 - y0, w / 0.8);
      vb = `${(x0 + x1 - w) / 2} ${(y0 + y1 - h) / 2} ${w} ${h}`;
    }
    const r = all.length ? 2.2 * Math.sqrt(parseFloat(vb.split(' ')[2]) / M.W) * 3 : 6;
    return `<div class="mapa" id="mapa"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#e8edf0"/><path d="${M.d}" fill="#fafaf8" stroke="#c9cfd2" stroke-width="${r / 6}"/>
      ${pos ? `<circle cx="${P(pos.lat, pos.lon)[0]}" cy="${P(pos.lat, pos.lon)[1]}" r="${r * 0.8}" fill="#3b82f6" stroke="#fff" stroke-width="${r / 4}"/>` : ''}
      ${pts.map((n) => { const [x, y] = P(n.lat, n.lon); return `<a href="#/nota/${n.id}"><circle cx="${x}" cy="${y}" r="${r}" fill="${n.estado === 'visto' ? '#111' : '#fff'}" stroke="${n.estado === 'visto' ? '#fff' : '#111'}" stroke-width="${r / 3}"/></a>`; }).join('')}
      </svg></div>
      <p class="hint"><span class="dot" style="background:#111"></span> Sé qué es <span class="dot" style="background:#fff;border:2px solid #111"></span> Tengo dudas o no sé ${pos ? '<span class="dot" style="background:#3b82f6"></span> Tu última posición' : ''} · Amplía con dos dedos. ${ns.length - pts.length ? `${ns.length - pts.length} nota(s) sin GPS no aparecen.` : ''}</p>`;
  }

  // ---------- Editor de nota ----------
  let notaAct = null, rec = null, recTimer = null, borrarArmado = false;
  function notaView(id, sp) {
    setBar('Mis especies', true, 'notas');
    setTimeout(() => cargarNota(id, sp), 0);
    return '<div id="nota"><p class="hint">Cargando…</p></div>';
  }
  async function cargarNota(id, sp) {
    if (id === 'nueva') {
      const n = NOTAS.nuevo(sp && sp !== '-' ? sp : null);
      if (pendienteNota) { Object.assign(n, pendienteNota); pendienteNota = null; }
      const ex = (n.fpos || []).find(Boolean); if (ex) { n.lat = ex.lat; n.lon = ex.lon; }
      await NOTAS.put(n); history.replaceState(null, '', '#/nota/' + n.id); notaAct = n;
      if (!ex) NOTAS.gps().then(async (p) => { if (p && notaAct && notaAct.id === n.id) { Object.assign(notaAct, p); await NOTAS.put(notaAct); NOTAS.setCfg({ ultPos: p }); pintarNota(); } else if (!p && notaAct && notaAct.id === n.id) { notaAct.sinGps = true; pintarNota(); } });
    } else notaAct = await NOTAS.get(id);
    borrarArmado = false; pintarNota();
  }
  function pintarNota() {
    const el = $('#nota'), n = notaAct; if (!el) return;
    if (!n) { el.innerHTML = '<div class="note">Esta nota ya no existe.</div>'; return; }
    el.innerHTML = `
      <h1>${n.sp ? sciI(n.sp) : 'No sé qué es'}</h1>${n.sp ? `<div class="com big">${comTxt(n.sp)}</div>` : ''}
      <p class="lead">${fechaTxt(n.fecha)}</p>
      ${n.de ? `<p class="hint">Foto de ${esc(n.de)}</p>` : ''}
      <button class="btn" id="ncambiar">Cambiar especie</button>
      <div class="seg">${Object.entries(ESTN).map(([k, t]) => `<button data-est="${k}" class="${estK(n) === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${!n.sp && n.fotos.length ? `<button class="btn xl" data-idnota="${n.id}">IDENTIFICAR AHORA</button>` : ''}
      ${!n.sp && (n.cand || []).filter((c) => SP[c]).length ? `<p class="hint">Parecida a: ${n.cand.filter((c) => SP[c]).map((c) => `<a href="#/especie/${c}">${sciI(c)}</a>`).join(', ')}</p>` : ''}
      ${avisoParque(n.lat, n.lon)}<div class="dl"><div><b>Ubicación</b>${n.lat != null ? `${n.lat.toFixed(5)}, ${n.lon.toFixed(5)} · ±${Math.round(n.acc || 0)} m${n.alt != null ? ` · ${Math.round(n.alt)} m de altura` : ''}<br><span class="hint">${esc(ecosistema(n.lat, n.lon, n.alt).txt)}</span>` : n.sinGps ? 'Sin señal GPS. <button class="lnk" id="regps">Reintentar</button>' : 'Buscando GPS…'}</div></div>
      <div class="fl"><b>Texto</b><textarea id="ntx" rows="4" placeholder="Qué viste, dónde, con quién…">${esc(n.texto)}</textarea></div>
      <div class="fl"><b>Audios</b>
        ${n.audios.map((a, i) => `<div class="aud"><audio controls preload="none" src="${burl(a.blob)}"></audio><button class="x" data-delaud="${i}" aria-label="Borrar audio">×</button>
          <p>${a.trans ? esc(a.trans) : `<span class="hint">${a.err ? 'No se pudo transcribir: ' + esc(a.err) + '. Se reintentará.' : 'Transcripción pendiente: se hará sola cuando haya señal' + (NOTAS.clave() ? '.' : ' y tengas tu clave en Ajustes.')}</span>`}</p></div>`).join('')}
        <button class="btn ${rec ? 'rec' : 'o'}" id="grabar">${rec ? 'Detener grabación · <span id="rt">0:00</span>' : 'Grabar audio'}</button></div>
      <div class="fl"><b>Fotos</b><div class="nfotos">${n.fotos.map((f, i) => `<div><img src="${burl(f)}" data-nf="${i}" alt=""><button class="x" data-delfoto="${i}" aria-label="Borrar foto">×</button></div>`).join('')}
        <label class="addf"><input type="file" accept="image/*" id="nfoto" hidden>+ Foto</label></div></div>
      ${n.sp ? `<a class="btn o" href="#/especie/${n.sp}">Ver ficha de ${sciI(n.sp)}</a>` : ''}
      <button class="btn o" id="ncompartir">Compartir</button>
      <button class="btn" id="nlisto">Listo</button>
      <button class="btn rojo" id="nborrar">Borrar</button>`;
  }
  async function guardarNota() { if (notaAct) await NOTAS.put(notaAct); }

  // ---------- Ajustes ----------
  const LETRA = { n: 'Normal', g: 'Grande', mg: 'Muy grande' };
  const TEMA = { claro: 'Claro', oscuro: 'Oscuro', auto: 'Como el teléfono' };
  function ajustes() {
    setBar('', false, 'ajustes');
    const c = NOTAS.cfg(), bz = ZONAS.filter((z) => ZDL.estado(z.id)).length;
    setTimeout(async () => { const el = $('#ajmf'); if (el) { const n = (await NOTAS.all()).filter((x) => x.fotos.length).length; el.textContent = n ? `${n} foto${n > 1 ? 's' : ''}` : 'Aún no tienes fotos'; } }, 0);
    return `<h1 class="big">Ajustes</h1>
      <div class="rows aj">
        <a class="row" href="#/miszonas"><span><b>Mis zonas</b><small>${esc(txtLugar())}</small></span><i>›</i></a>
        <a class="row" href="#/zonas"><span><b>Zonas sin señal</b><small>${bz ? `${bz} zona${bz > 1 ? 's' : ''} en el teléfono · ${ZDL.MB(ZDL.usado())} MB` : 'Ninguna bajada'}</small></span><i>›</i></a>
        <a class="row" href="#/misfotos"><span><b>Mis fotos</b><small id="ajmf"></small></span><i>›</i></a>
        <a class="row" href="#/voz"><span><b>Voz a texto</b><small>${NOTAS.clave() ? 'Lista' : 'Sin clave'}</small></span><i>›</i></a>
        <a class="row" href="#/respaldo"><span><b>Respaldo</b><small>${c.respF ? 'Último: ' + fechaTxt(c.respF) : 'Aún no has respaldado'}</small></span><i>›</i></a>
      </div>
      <div class="lbl">Pantalla</div>
      <div class="seg tres">${Object.entries(TEMA).map(([k, n]) => `<button data-tema="${k}" class="${(c.tema || 'claro') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="hint">Al sol se lee mejor en Claro. Las láminas mantienen su fondo crema.</p>
      <div class="lbl">Tamaño de letra</div>
      <div class="seg">${Object.entries(LETRA).map(([k, n]) => `<button data-letra="${k}" class="${(c.letra || 'n') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="lbl">Tu nombre</div>
      <input id="minombre" class="glq" type="text" placeholder="Así aparece en las fotos que compartes" value="${esc(c.nombre || '')}" autocomplete="off">`;
  }
  const txtLugar = () => { const m = modoLugar(), z = misZonas(); return m === 'gps' ? (z.length ? 'GPS: ' + zonasTxt(z) : 'GPS (aún sin ubicación)') : m === 'zonas' && z.length ? zonasTxt(z) : 'Todo Chile'; };
  // Ajustes › Mis zonas: el ÚNICO lugar donde se elige dónde busca la app (Identificar y Especies).
  function misZonasV() {
    setBar('Ajustes', true, 'ajustes');
    const m = modoLugar(), z = misZonas(), zc = zonasCfg(), bz = ZONAS.filter((x) => ZDL.estado(x.id) === 'ok').length;
    const op = (k, t, sub) => `<button class="opt ${m === k ? 'on' : ''}" data-lugar="${k}"><span class="rd"></span><span><b>${t}</b><small>${sub}</small></span></button>`;
    return `<h1>Mis zonas</h1><p class="lead">Dónde busca la app al identificar y en Especies.</p>
      ${op('gps', 'Usar mi GPS', m === 'gps' && z.length ? 'Ahora: ' + esc(zonasTxt(z)) : 'Sigue tu ubicación sola')}
      ${op('zonas', 'Elegir zonas', zc.length ? esc(zonasTxt(zc)) : 'Marca una o varias')}
      ${op('todo', 'Todo Chile', 'Sin filtro de zona')}
      <a class="row rowb" href="#/zonas"><span><b>Zonas sin señal</b><small>${bz ? `${bz} zona${bz > 1 ? 's' : ''} en el teléfono · ${ZDL.MB(ZDL.usado())} MB` : 'Ninguna bajada'}</small></span><i>›</i></a>`;
  }
  function voz() {
    setBar('Voz a texto', true, 'ajustes');
    const c = NOTAS.cfg();
    return `<h1>Voz a texto</h1>
      <p class="lead">Con señal, lo que grabas se escribe al instante. Sin señal, se escribe solo apenas vuelve la conexión.</p>
      <button class="btn" id="gprobar">Probar ahora</button>
      <button class="btn o" id="gnow">Escribir los audios pendientes</button>
      <p class="hint" id="gmsg">${NOTAS.clave() ? 'Lista en este teléfono.' : 'Sin clave: los audios quedan guardados igual, solo sin texto.'}</p>
      <details class="mas"><summary>Avanzado</summary>
        <div class="fl"><b>Clave de Gemini</b><input id="gkey" type="password" autocomplete="off" placeholder="Pega aquí tu clave" value="${esc(c.gkey || '')}"></div>
        <button class="btn o" id="gsave">Guardar clave</button>
      </details>`;
  }
  function respaldoV() {
    setBar('Respaldo', true, 'ajustes');
    setTimeout(pintarNotas, 0);
    return `<h1>Respaldo</h1>
      <div id="estadoNotas" class="hint"></div>
      <button class="btn" id="respaldar">Enviar a Drive</button>
      <div id="respEst"></div>
      <p class="hint">Manda todas tus notas, fotos y audios en un solo archivo <b>.zip</b>. Cuando se abra el menú, elige <b>Drive</b> y la carpeta <b>7-app-plantas-chile-claude › respaldos-notas-claude</b>. Queda también una copia en el teléfono: <b>Documentos › FloraNativa</b>.</p>
      <label class="btn o">Restaurar un respaldo<input type="file" accept=".zip,application/zip" id="restaurar" hidden></label>`;
  }

  // ---------- Zonas sin señal (todo en una pantalla; varias a la vez; cada una con su barra) ----------
  let zBorrar = null;
  function zonasV() {
    setBar('Zonas sin señal', true, 'ajustes');
    const c = NOTAS.cfg(), T = ZDL.enCurso(), cola = ZDL.enCola(), ok = ZONAS.filter((z) => ZDL.estado(z.id) === 'ok').map((z) => z.id);
    const fila = (z) => {
      const e = ZDL.estado(z.id), enC = cola.includes(z.id), p = T && T.p[z.id], er = ZDL.error(z.id);
      let ctl;
      if (enC && T) { const pc = p && p.total ? Math.min(100, Math.round(p.hecho / p.total * 100)) : 0, m = ZDL.faltaMin(z.id);
        ctl = `<div class="zpg"><span class="zpb"><i style="width:${pc}%"></i></span><small>Bajando${m ? ` · faltan ${m} min` : '…'}</small></div>`; }
      else if (enC) ctl = `<button class="zbt2" data-zbajar="${z.id}">Reintentar</button>`;
      else if (e === 'ok') ctl = `<button class="zbt2 ${zBorrar === z.id ? 'rojo' : 'ok'}" data-zborrar="${z.id}">${zBorrar === z.id ? 'Toca para borrar' : '✓ En el teléfono'}</button>`;
      else ctl = `<button class="zbt2" data-zbajar="${z.id}">Bajar · ${ZDL.MB(ZDL.pesoZona(z.id))} MB</button>`;
      return `<div class="zrow2 ${e === 'ok' ? 'ok' : ''}"><b>${esc(z.n)}${!(enC && T) && (er || enC) ? `<small class="zerr">${esc(er ? 'No se pudo bajar todo. Toca Reintentar.' : (c.soloWifi !== false && !ZDL.conWifi() ? 'Esperando wifi' : 'Esperando señal'))}</small>` : ''}</b>${ctl}</div>`;
    };
    return `<div class="zpick zp2">${zmapa(ok, cola, '', c.ultPos)}
      <div class="zlist2">${ZONAS.map(fila).join('')}</div></div>
      ${!ZDL.nativo ? '<div class="note">Las zonas se bajan desde el teléfono.</div>' : ''}
      <label class="chk zchk2"><input type="checkbox" id="zwifi" ${c.soloWifi === false ? '' : 'checked'}><span>Bajar solo con wifi${ZDL.usado() ? ` · En el teléfono: ${ZDL.MB(ZDL.usado())} MB` : ''}</span></label>
      ${T ? '<button class="lnk zstop" id="zcancel">Detener todas las descargas</button>' : ''}`;
  }
  let zT = 0;
  const zRedibujar = () => { if (Date.now() - zT > 700 && location.hash.startsWith('#/zonas')) { zT = Date.now(); render(true); } };
  async function bajarZonas(zs) {
    const c = NOTAS.cfg();
    if (!ZDL.nativo) { toast('Las zonas se bajan desde el teléfono'); return; }
    if (!ZDL.online()) { ZDL.bajar && ZDL._st.q.push(...zs.filter((z) => !ZDL._st.q.includes(z))); toast('Sin señal: se bajará sola cuando vuelva'); render(true); return; }
    if (c.soloWifi !== false && !ZDL.conWifi()) { zs.forEach((z) => { if (!ZDL._st.q.includes(z)) ZDL._st.q.push(z); }); toast('Se bajará sola al conectarte a wifi'); render(true); return; }
    const corre = ZDL.enCurso();
    const pr = ZDL.bajar(zs, (T) => { zRedibujar(); if (T && T.fin) { } });
    render(true);
    if (corre) return;
    await pr; zT = 0;
    if (location.hash.startsWith('#/zonas')) render(true);
    const q = ZDL.enCola(); toast(q.length ? 'Faltaron fotos: se completan solas cuando haya buena señal' : 'Listo: zonas para usar sin señal');
  }
  // Lo pendiente se retoma solo: al abrir, al volver la señal y al volver a la app.
  function retomarZonas() { const c = NOTAS.cfg(); if (ZDL.retomar(zRedibujar, c.soloWifi !== false)) render(true); }
  window.addEventListener('online', () => setTimeout(retomarZonas, 1500));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) retomarZonas(); });
  ZDL.listo.then(() => setTimeout(retomarZonas, 3000));
  // Primera vez: ¿por dónde vas a andar?
  function bienvenida() {
    setBar('', false, 'inicio');
    const c = NOTAS.cfg();
    if (!ZSEL || ZCTX !== 'bien') { ZCTX = 'bien'; ZSEL = c.ultPos ? [zonaAct()] : []; }
    return `<h1 class="big">¿Por dónde vas a andar?</h1>
      <p class="lead">Marca tus zonas. Bájalas ahora para usar la app sin señal.</p>
      <button class="btn o" id="bgps">${c.ultPos ? 'Estás en ' + esc(ZN(zonaAct())) : 'Usar mi GPS'}</button>
      <div class="zpick">${zmapa(ZSEL, [], 'data-zchk', c.ultPos)}
      <div class="zlist">${['Norte', 'Centro', 'Sur', 'Patagonia', 'Jardín'].map((g) => `<div class="zg">${g}</div>${ZONAS.filter((x) => x.g === g).map((x) => `<label class="zchk"><input type="checkbox" data-zchk="${x.id}" ${ZSEL.includes(x.id) ? 'checked' : ''}><span>${esc(x.n)}<small>${ZDL.MB(ZDL.pesoZona(x.id))} MB</small></span></label>`).join('')}`).join('')}</div></div>
      <button class="btn xl" id="bbajar">BAJAR LAS MARCADAS</button>
      <button class="btn o" id="bno">Ahora no</button>
      <p class="hint">Se pueden bajar o borrar después en Ajustes › Zonas sin señal.</p>`;
  }

  // ---------- Mis fotos ----------
  let mfOrden = 'nuevas', mfSel = null;
  function misfotos() {
    setBar('Mis fotos', true, 'ajustes');
    setTimeout(pintarMF, 0);
    return `<h1>Mis fotos</h1>
      <div class="seg">${[['nuevas', 'Más nuevas'], ['antiguas', 'Más antiguas'], ['especie', 'Por especie']].map(([k, n]) => `<button data-mfo="${k}" class="${mfOrden === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div id="mfbox"><p class="hint">Cargando…</p></div>
      ${mfSel ? `<div class="mfacc"><b>${mfSel.size} elegida${mfSel.size === 1 ? '' : 's'}</b><button class="btn" id="mfcambiar">Cambiar especie</button><button class="btn rojo" id="mfborrar">Borrar</button><button class="btn o" id="mfsalir">Listo</button></div>`
        : '<button class="btn o" id="mfelegir">Seleccionar varias</button>'}
      <label class="btn o">Importar fotos que te enviaron<input type="file" accept=".zip,application/zip,application/octet-stream" id="importar" hidden></label>`;
  }
  async function pintarMF() {
    const el = $('#mfbox'); if (!el) return;
    let ns = (await NOTAS.all()).filter((n) => n.fotos.length);
    if (mfOrden === 'antiguas') ns.reverse();
    if (mfOrden === 'especie') ns.sort((a, b) => (a.sp ? SP[a.sp].cientifico : '~').localeCompare(b.sp ? SP[b.sp].cientifico : '~'));
    const G = [['Por identificar', ns.filter((n) => !n.sp)], ['Compartidas contigo', ns.filter((n) => n.sp && n.de)], ['Mías', ns.filter((n) => n.sp && !n.de)]];
    el.innerHTML = ns.length ? G.filter(([, L]) => L.length).map(([t, L]) => `<div class="lbl">${t} · ${L.length}</div><div class="mfg">${L.map((n) => `<button class="mf ${mfSel && mfSel.has(n.id) ? 'sel' : ''}" data-mf="${n.id}"><img src="${burl(n.fotos[0])}" alt="">${n.de ? `<span class="badge">${esc(n.de.charAt(0).toUpperCase())}</span>` : ''}<small>${n.sp ? `<i>${esc(SP[n.sp].cientifico)}</i>` : 'No sé qué es'}</small>${mfSel ? `<i class="ck">${mfSel.has(n.id) ? '✓' : ''}</i>` : ''}</button>`).join('')}</div>`).join('')
      : '<div class="note">Aún no tienes fotos. Las fotos de tus notas aparecen aquí.</div>';
  }

  // ---------- Elegir especie (búsqueda grande, en una hoja) ----------
  let alElegir = null;
  function elegirEspecie(cb) {
    alElegir = cb;
    sheet('Cambiar especie', `<input id="eeq" class="glq" type="search" placeholder="Escribe el nombre" autocomplete="off"><div id="eeres" class="list"></div>
      <button class="btn o" data-eesel="">No sé qué es</button>`, 'Cancelar');
    setTimeout(() => { const i = $('#eeq'); if (i) i.focus(); }, 50);
  }
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'eeq') return;
    const L = buscar(e.target.value).slice(0, 25);
    $('#eeres').innerHTML = L.map((id) => `<button class="eeb" data-eesel="${id}"><img src="${cover(id)}" alt=""><span><b>${sciI(id)}</b><i class="com">${comTxt(id)}</i></span></button>`).join('');
  });

  // ---------- Deshacer (10 segundos) ----------
  function deshacer(txt, undo, fin) {
    let el = $('#undo'); if (!el) { el = document.createElement('div'); el.id = 'undo'; document.body.appendChild(el); }
    if (el._fin) el._fin();
    el.innerHTML = `<span>${esc(txt)}</span><button>Deshacer</button>`; el.classList.add('on');
    let hecho = false;
    const cerrar = () => { el.classList.remove('on'); clearTimeout(el._t); el._fin = null; };
    el._fin = () => { if (!hecho) { hecho = true; fin && fin(); } cerrar(); };
    el.querySelector('button').onclick = () => { if (hecho) return; hecho = true; cerrar(); undo(); };
    el._t = setTimeout(el._fin, 10000);
  }

  // ---------- Retomar la identificación si se cerró la app ----------
  let sesDBp = null;
  const sesDB = () => sesDBp || (sesDBp = new Promise((ok, ko) => { const r = indexedDB.open('flora-sesion', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }));
  async function sesPut(v) { try { const d = await sesDB(); await new Promise((ok) => { const t = d.transaction('s', 'readwrite'); if (v) t.objectStore('s').put(v, 'a'); else t.objectStore('s').delete('a'); t.oncomplete = ok; t.onerror = ok; }); } catch (e) { } }
  async function sesGet() { try { const d = await sesDB(); return await new Promise((ok) => { const r = d.transaction('s').objectStore('s').get('a'); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); } catch (e) { return null; } }
  const CAMPOS = ['organo', 'colores', 'mes', 'tipos', 'amb', 'ambTxt', 'pisoN', 'lugarN', 'pos', 'reg', 'zona', 'alt', 'resp', 'nPreg', 'zonasSel', 'notaId', 'guardada'];
  let tSes = null, sesLista = false;
  function guardarSesion() {
    if (!sesLista) return;
    clearTimeout(tSes);
    tSes = setTimeout(() => {
      const st = SA, algo = st.fotos.length || st.colores.length || st.tipos.length || Object.keys(st.resp).length || (st.zonasSel || []).length || st.ambTxt;
      if (!algo) { sesPut(null); return; }
      const v = {}; CAMPOS.forEach((k) => { v[k] = st[k]; });
      v.fotos = st.fotos.map((f) => ({ blob: f.file, o: f.o, os: f.os || null, t: f.t || null, mala: f.mala || null, gps: f.gps || null }));
      sesPut(v);
    }, 800);
  }
  async function retomar() {
    const v = await sesGet();
    if (v && !SA.fotos.length) {
      CAMPOS.forEach((k) => { if (v[k] !== undefined) SA[k] = v[k]; });
      SA.fotos = (v.fotos || []).filter((f) => f.blob).map((f) => ({ url: URL.createObjectURL(f.blob), file: f.blob, o: f.o, os: f.os || [f.o], t: f.t, mala: f.mala, gps: f.gps || null }));
      if (SA.fotos.length) { analizar(SA); toast('Seguimos donde quedaste'); }
    }
    sesLista = true;
  }

  // ---------- ¿La foto sirve? Borrosa u oscura (se revisa en el teléfono, sin señal) ----------
  async function calidad(file) {
    try {
      const bm = await createImageBitmap(file), W = 256, H = Math.max(32, Math.round(256 * bm.height / bm.width));
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d'); c.drawImage(bm, 0, 0, W, H); bm.close && bm.close();
      const d = c.getImageData(0, 0, W, H).data, g = new Float32Array(W * H); let m = 0;
      for (let i = 0; i < W * H; i++) { g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; m += g[i]; }
      m /= W * H;
      let s1 = 0, s2 = 0, n = 0;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - W] - g[i + W]; s1 += l; s2 += l * l; n++; }
      const v = s2 / n - (s1 / n) ** 2;
      if (m < 38) return 'La foto está muy oscura.';
      if (v < QBORR) return 'La foto está borrosa.';
      return null;
    } catch (e) { return null; }
  }
  const QBORR = 18;
  window.__calidad = calidad;

  // ---------- Escuchar la ficha en voz alta (voz del teléfono, sin señal) ----------
  let leyendo = null;
  async function leer(id) {
    const TTS = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.TextToSpeech;
    if (leyendo) { const era = leyendo; leyendo = null; try { if (TTS) await TTS.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } if (era === id && location.hash.includes(id)) render(true); return; }
    const s = SP[id];
    const t = [comunes(id).join(', ') + '.', 'En 10 segundos: ' + sinCorchetes(s.diez), 'Lo confirma: ' + sinCorchetes(s.confirma),
      ...(s.confunde || []).filter(([o]) => SP[o]).map(([o, x]) => 'Se confunde con ' + comunes(o)[0] + '. ' + sinCorchetes(x)), s.tip ? 'Un dato: ' + sinCorchetes(s.tip) : ''].filter(Boolean).join(' ');
    leyendo = id; render(true);
    let ok = false;
    if (TTS) { for (const lang of ['es-CL', 'es-US', 'es-ES', 'es']) { try { await TTS.speak({ text: t, lang, rate: 0.9, pitch: 1, volume: 1 }); ok = true; break; } catch (e) { if (leyendo !== id) { ok = true; break; } } } }
    else if (window.speechSynthesis) { ok = await new Promise((r) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'es-CL'; u.rate = 0.9; u.onend = () => r(true); u.onerror = () => r(false); speechSynthesis.speak(u); }); }
    if (!ok) toast('Falta la voz en español del teléfono: Ajustes de Android › Texto a voz');
    if (leyendo === id) { leyendo = null; if (location.hash.includes(id)) render(true); }
  }

  // ---------- Tamaño de letra ----------
  function aplicarLetra() { document.documentElement.dataset.letra = NOTAS.cfg().letra || 'n'; }
  aplicarLetra();
  // ---------- Modo oscuro ----------
  const mqOsc = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function aplicarTema() {
    const t = NOTAS.cfg().tema || 'claro', osc = t === 'oscuro' || (t === 'auto' && mqOsc && mqOsc.matches);
    document.documentElement.dataset.tema = osc ? 'oscuro' : 'claro';
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = osc ? '#121212' : '#ffffff';
  }
  aplicarTema(); if (mqOsc && mqOsc.addEventListener) mqOsc.addEventListener('change', aplicarTema);

  // =====================================================================
  // Router
  // =====================================================================
  function render(keepScroll) {
    sincZonas();
    const p = location.hash.replace(/^#\/?/, '').split('/');
    const top = view.scrollTop;
    let h;
    vistos = new Set();
    const AF = ['afina', 'decidir', 'afinar', 'zonas-elegir', 'punto'].includes(p[0]);
    S = p[0] === 'despues' || (AF && p[1] === 'd') ? SD : (AF && p[1] === 'e') || p[0] === 'especies' ? SE : SA;
    nCar = 0; Object.keys(CARS).forEach((k) => delete CARS[k]);
    try {
      if (!p[0]) h = identificar();
      else if (p[0] === 'resultados') h = resultados();
      else if (p[0] === 'afina') h = afina(p[1], p[2], p[3]);
      else if (p[0] === 'afinar') h = afinar(p[1] || 'a');
      else if (p[0] === 'lado') h = lado(p[1]);
      else if (p[0] === 'zonas-elegir') h = zonasElegir(p[1] || 'esp');
      else if (p[0] === 'zonas') h = zonasV();
      else if (p[0] === 'bienvenida') h = bienvenida();
      else if (p[0] === 'compara') h = compara(p[1], p[2]);
      else if (p[0] === 'practica') h = practica();
      else if (p[0] === 'milista') h = milista();
      else if (p[0] === 'misfotos') h = misfotos();
      else if (p[0] === 'voz') h = voz();
      else if (p[0] === 'respaldo') h = respaldoV();
      else if (p[0] === 'despues') h = p[1] === 'lista' ? despuesLista() : despues();
      else if (p[0] === 'familias') h = familias();
      else if (p[0] === 'familia') h = familia(p[1]);
      else if (p[0] === 'genero') h = genero(p[1]);
      else if (p[0] === 'especies') h = especies();
      else if (p[0] === 'especie') h = especie(p[1]);
      else if (p[0] === 'clave') h = clave(p[1], p[2]);
      else if (p[0] === 'florece') h = florece();
      else if (p[0] === 'glosario') h = glosario();
      else if (p[0] === 'decidir') h = decidir(p[1]);
      else if (p[0] === 'ubicar') h = misZonasV();
      else if (p[0] === 'punto') h = punto(p[1] || 'a');
      else if (ancho() && ((p[0] === 'notas' && !p[1]) || p[0] === 'mia')) h = `<div class="duo"><div class="duoL">${avistamientos()}</div><div class="duoR">${p[0] === 'mia' ? miEspecie(p[1]) : '<p class="hint duoph">Elige una especie de la lista.</p>'}</div></div>`;
      else if (p[0] === 'notas') h = avistamientos(p[1]);
      else if (p[0] === 'mia') h = miEspecie(p[1]);
      else if (p[0] === 'marcar') h = marcarPunto(p[1]);
      else if (p[0] === 'nota') h = notaView(p[1], p[2]);
      else if (p[0] === 'ajustes') h = ajustes();
      else if (p[0] === 'miszonas') h = misZonasV();
      else if (p[0] === 'corregir') h = corregirV(p[1]);
      else h = identificar();
    } catch (e) { console.error(e); vistos = new Set(); h = identificar(); }
    view.innerHTML = h;
    delete view.dataset.fit;
    if (!p[0] || p[0] === 'zonas') { ajustar(); setTimeout(ajustar, 250); } // Identificar y Zonas sin señal caben enteras, sin bajar
    view.scrollTop = keepScroll ? top : 0;
    if (S === SA) guardarSesion();
  }
  function ajustar() {
    const p = location.hash.replace(/^#\/?/, '').split('/'); if (p[0] && p[0] !== 'zonas') return;
    delete view.dataset.fit;
    for (const k of ['1', '2', '3']) { if (view.scrollHeight <= view.clientHeight + 1) return; view.dataset.fit = k; }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ajustar());
  window.addEventListener('resize', () => ajustar());
  window.addEventListener('hashchange', () => { if (leyendo) leer(leyendo); if (rec) pararGrabacion(); if (recD && !location.hash.startsWith('#/despues')) pararGrabD(); render(); });
  $('#back').onclick = () => history.back();

  // =====================================================================
  // Interacciones
  // =====================================================================
  let pendienteNota = null;
  const fotosNota = () => Promise.all(S.fotos.map((f) => f.chico || (f.chico = NOTAS.achicar(f.file))));
  const orgsX = () => S.fotos.map((f) => f.os || [f.o]);
  let GUARDANDO = false;
  view.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.id === 'galVarias' && t.files.length) { ORDEN = [...t.files].map((f) => ({ file: f, url: URL.createObjectURL(f), os: ['nose'] })); t.value = ''; abrirOrden(); return; }
    if (t.id === 'miaGal' && t.files.length) { const fs = [...t.files], sp = t.dataset.sp; t.value = ''; await abrirAgregar(sp, fs); return; }
    if (t.dataset.uso) { const [sp, o, a, b] = t.dataset.uso.split(':'); usoOk[sp] = usoOk[sp] || {}; usoOk[sp][o] = t.checked; if (usoOk[sp][a] && usoOk[sp][b]) render(true); return; }
    if (t.dataset.zchk) { const z = +t.dataset.zchk; ZSEL = t.checked ? [...new Set(ZSEL.concat(z))] : ZSEL.filter((x) => x !== z); render(true); return; }
    if (t.dataset.ztodas) { ZSEL = t.checked ? ZONAS.map((z) => z.id) : []; render(true); return; }
    if (t.id === 'zwifi') { NOTAS.setCfg({ soloWifi: t.checked }); return; }
    if (t.id === 'vozwifi') { NOTAS.setCfg({ vozWifi: t.checked }); return; }
    if (t.id === 'abrirResp' && t.files[0]) { const f = t.files[0]; t.value = ''; try { await recibirBuffer(await f.arrayBuffer()); } catch (err) { toast(err.message || 'No pude leer ese archivo'); } return; }
    if (t.id === 'importar' && t.files[0]) {
      const f = t.files[0]; t.value = ''; $('#glos').hidden = true;
      try { await recibirBuffer(await f.arrayBuffer()); } catch (err) { toast(err.message || 'No pude leer ese archivo'); }
      return;
    }
    if (t.id === 'captura' && t.files[0]) {
      const f = t.files[0]; t.value = '';
      const n = NOTAS.nuevo(null); n.estado = 'confirmar'; n.texto = 'Captura rápida: por identificar.'; n.fpos = [await NOTAS.gpsFoto(f)]; n.fotos.push(await NOTAS.achicar(f));
      await NOTAS.put(n); toast('Guardada en Mis especies › Por identificar');
      NOTAS.gps().then(async (p) => { if (p) { Object.assign(n, p); await NOTAS.put(n); NOTAS.setCfg({ ultPos: p }); } });
      return;
    }
    if (t.id === 'fmes') { florMes = +t.value; render(true); return; }
    if (t.id === 'nfoto' && t.files[0]) { const gp = await NOTAS.gpsFoto(t.files[0]); notaAct.fotos.push(await NOTAS.achicar(t.files[0])); (notaAct.fpos = notaAct.fpos || [])[notaAct.fotos.length - 1] = gp; (notaAct.orgs = notaAct.orgs || [])[notaAct.fotos.length - 1] = 'porte'; await guardarNota(); pintarNota(); return; }
    if (t.id === 'restaurar' && t.files[0]) {
      try { const k = await NOTAS.restaurar(t.files[0]); $('#estadoNotas').innerHTML = `Se restauraron ${k} notas.`; setTimeout(pintarNotas, 1500); }
      catch (err) { $('#estadoNotas').innerHTML = esc(err.message); }
      t.value = '';
    }
  });
  view.addEventListener('input', (e) => {
    if (e.target.id === 'q') { qEsp = e.target.value; pintarBusqueda(); return; }
    if (e.target.id === 'dtx') { SD.texto = e.target.value; return; }
    if (e.target.id === 'minombre') { NOTAS.setCfg({ nombre: e.target.value.trim() }); return; }
    if (e.target.dataset.cmpq) { const i = e.target.dataset.cmpq, L = buscar(e.target.value).slice(0, 12);
      $('#cmpr' + i).innerHTML = L.map((id) => `<button data-cmpsel="${i}:${id}">${sciI(id)} <small>${esc(comunes(id)[0])}</small></button>`).join(''); return; }
    if (e.target.id === 'ntx') { notaAct.texto = e.target.value; clearTimeout(view._tx); view._tx = setTimeout(guardarNota, 500); }
  });

  view.addEventListener('click', async (e) => {
    const T = (sel) => e.target.closest(sel);
    { const et = T('[data-etq]'); if (et) { e.preventDefault(); e.stopPropagation(); fichaEtq(et.dataset.etq); return; } }
    { const ti = T('[data-tinfo]'); if (ti) { e.preventDefault(); e.stopPropagation(); const d = TDEF[ti.dataset.tinfo], t = TIPOS.find((y) => y.id === ti.dataset.tinfo); if (d) sheet(d[0], `${t && t.img ? `<img class="tdimg" src="${t.img}" alt="">` : ''}<p>${esc(d[1])}</p>`, 'Entendido'); return; } }
    { const an = T('.an[data-n]'); if (an) { const box = an.closest('.par, .diag, .sheet, .vslide, #vtrack > *') || document; const n = an.dataset.n;
      box.querySelectorAll('.ley li').forEach((li) => li.classList.toggle('hl', li.dataset.ln === n)); box.querySelectorAll('.an').forEach((y) => y.classList.toggle('hl', y.dataset.n === n));
      const li = box.querySelector(`.ley li[data-ln="${n}"]`); if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); e.stopPropagation(); e.preventDefault(); return; } }
    let x;
    if ((x = T('[data-lado]'))) { e.stopPropagation(); location.hash = '#/lado/' + x.dataset.lado; return; }
    if ((x = T('.cprev, .cnext'))) { const tr = x.closest('.car').querySelector('.ctrack'); tr.scrollBy({ left: (x.classList.contains('cnext') ? 1 : -1) * tr.clientWidth, behavior: 'smooth' }); return; }
    if ((x = T('.car .cs'))) { const L = CARS[x.closest('.car').dataset.car] || []; openViewer(L.map((p) => ({ f: p.f, c: p.c, cr: p.cr })), +x.dataset.ci); return; }
    if ((x = T('[data-ir]'))) { location.hash = x.dataset.ir; return; }
    if (T('#identificar')) { verN = 10; location.hash = '#/resultados'; return; }
    if (T('#verMas')) { verN += 10; render(true); return; }
    if (T('#verRes')) { verN = 10; location.hash = '#/resultados'; return; }
    if ((x = T('[data-panel]'))) { const i = +x.dataset.panel, tr = $('#ptrack'); marcarPanel(i); if (tr) tr.scrollTo({ left: i * tr.clientWidth, behavior: 'smooth' }); return; }
    if (T('#quitarAfinar')) { quitarAfinar(S); render(true); return; }
    if ((x = T('[data-vertodo]'))) { verTodo[x.dataset.vertodo] = 1; render(true); return; }
    if ((x = T('path[data-zchk]'))) { const z = +x.getAttribute('data-zchk'); ZSEL = ZSEL.includes(z) ? ZSEL.filter((y) => y !== z) : ZSEL.concat(z); render(true); return; }
    if (T('#zlisto')) { if (ZCTX !== 'd') ponerZonas(ZSEL.length === ZONAS.length ? [] : ZSEL); else S.zonasSel = [...ZSEL]; ZSEL = null; ZCTX = null; volver(); return; }
    if ((x = T('[data-lugar]'))) {
      const k = x.dataset.lugar;
      if (k === 'zonas') { location.hash = '#/zonas-elegir/esp'; return; }
      NOTAS.setCfg({ lugar: k }); gpsT = 0;
      if (k === 'gps') { x.querySelector('small').textContent = 'Buscando tu ubicación'; const p = await NOTAS.gps(30000); if (p) NOTAS.setCfg({ ultPos: p }); else toast('Sin señal GPS: se usará en cuanto haya'); gpsT = Date.now(); }
      render(true); return;
    }
    if (T('#guardarYa')) { guardarYa(T('#guardarYa')); return; }
    if ((x = T('[data-noavisoz]'))) { NOTAS.setCfg({ avisoZ: +x.dataset.noavisoz }); render(true); return; }
    if ((x = T('[data-zbajar]'))) { bajarZonas([+x.dataset.zbajar]); return; }
    if ((x = T('[data-zborrar]'))) {
      const z = +x.dataset.zborrar;
      if (zBorrar !== z) { zBorrar = z; render(true); setTimeout(() => { if (zBorrar === z) { zBorrar = null; if (location.hash.startsWith('#/zonas')) render(true); } }, 4000); return; }
      zBorrar = null; await ZDL.borrar(z); toast('Zona borrada del teléfono'); render(true); return;
    }
    if (T('#zcancel')) { ZDL.cancelar(); setTimeout(() => render(true), 300); return; }
    if (T('#bgps')) { x = T('#bgps'); x.textContent = 'Buscando GPS…'; const p = await NOTAS.gps(30000); if (p) { NOTAS.setCfg({ ultPos: p }); ZSEL = [...new Set(ZSEL.concat(zonaAct()))]; } else toast('No hubo señal GPS'); render(true); return; }
    if (T('#bbajar')) { const zs = [...ZSEL]; NOTAS.setCfg({ bienvenida: 1, zonas: zs.length ? zs : null }); ZSEL = null; ZCTX = null; location.hash = '#/zonas'; if (zs.length) bajarZonas(zs); return; }
    if (T('#bno')) { NOTAS.setCfg({ bienvenida: 1, zonas: ZSEL && ZSEL.length ? ZSEL : null }); ZSEL = null; ZCTX = null; location.hash = '#/'; return; }
    if ((x = T('[data-cmpsel]'))) { const [i, id] = x.dataset.cmpsel.split(':'); CMP[+i] = id; location.hash = '#/compara/' + (CMP[0] || '-') + '/' + (CMP[1] || '-'); return; }
    if ((x = T('[data-prac]'))) {
      if (PQ.hecho) return;
      const ok = x.dataset.prac === PQ.sp, R = NOTAS.cfg().prac || {}, k = PQ.k, b = ok ? Math.min(((R[k] || {}).box || 0) + 1, PAUSA.length - 1) : 0;
      const N = NOTAS.cfg().pracN || { ok: 0, tot: 0 }; N.tot++; if (ok) N.ok++;
      R[k] = { box: b, next: Date.now() + PAUSA[b] }; NOTAS.setCfg({ prac: R, pracN: N }); PQ.hecho = x.dataset.prac; render(true); return;
    }
    if (T('#pracSig')) { PQ.hecho = 'sig'; render(); return; }
    if ((x = T('button[data-tema]'))) { NOTAS.setCfg({ tema: x.dataset.tema }); aplicarTema(); render(true); return; }
    if ((x = T('button[data-letra]'))) { NOTAS.setCfg({ letra: x.dataset.letra }); aplicarLetra(); render(true); return; }
    if ((x = T('[data-mfo]'))) { mfOrden = x.dataset.mfo; render(true); return; }
    if ((x = T('[data-mf]'))) { const id = x.dataset.mf; if (mfSel) { mfSel.has(id) ? mfSel.delete(id) : mfSel.add(id); render(true); } else location.hash = '#/nota/' + id; return; }
    if (T('#mfelegir')) { mfSel = new Set(); render(true); return; }
    if (T('#mfsalir')) { mfSel = null; render(true); return; }
    if (T('#mfcambiar')) { if (!mfSel.size) return; const ids = [...mfSel]; elegirEspecie(async (sp) => { for (const id of ids) { const n = await NOTAS.get(id); if (n) { n.sp = sp || null; n.estado = sp ? 'visto' : 'confirmar'; await NOTAS.put(n); } } mfSel = null; toast('Listo'); render(true); }); return; }
    if (T('#mfborrar')) {
      if (!mfSel.size) return; const copias = []; for (const id of mfSel) { const n = await NOTAS.get(id); if (n) { copias.push(n); await NOTAS.del(id); } }
      mfSel = null; render(true); toast(`Borraste ${copias.length} foto${copias.length > 1 ? 's' : ''}`); return;
    }
    if (T('#ncambiar')) { elegirEspecie(async (sp) => { notaAct.sp = sp || null; notaAct.estado = sp ? 'visto' : 'confirmar'; await guardarNota(); MIAS = null; pintarNota(); }); return; }
    if (T('#ncompartir')) {
      try { await guardarNota(); const n = notaAct, d = new Date(n.fecha), yo = (NOTAS.cfg().nombre || '').trim();
        const blob = await NOTAS.paquete([n.id], yo || null);
        await NOTAS.compartir(blob, `flora-${n.sp ? n.sp : 'por-identificar'}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.zip`, 'Compartir');
      } catch (err) { console.error(err); }
      return;
    }
    if ((x = T('[data-leer]'))) { leer(x.dataset.leer); return; }
    if ((x = T('.gl'))) { sheetTermino(x.dataset.g); return; }
    if ((x = T('[data-gl]'))) { sheetTermino(x.dataset.gl); return; }
    if ((x = T('[data-ecoz]'))) { if (MAPA_ECO) MAPA_ECO.zoom(+x.dataset.ecoz); return; }
    if ((x = T('[data-ubir]'))) { const [la, lo] = x.dataset.ubir.split(',').map(Number); document.getElementById('ubres').innerHTML = ''; document.getElementById('ubq').value = ''; if (MAPA_ECO) MAPA_ECO.ir(la, lo, 3); return; }
    if (T('#ubusar') && UB) { usarLugar(S, UB.lat, UB.lon, null); if (!compartida(S)) S.zonasSel = []; volver(); return; }
    if (T('#ubgps')) { x = T('#ubgps'); x.textContent = 'Buscando…'; const p = await NOTAS.gps(30000); if (p) { NOTAS.setCfg({ ultPos: p }); UB = { lat: p.lat, lon: p.lon }; if (MAPA_ECO) MAPA_ECO.ir(p.lat, p.lon, 3); else pintarUb(); } else toast('No hubo señal GPS'); x.textContent = '◎ Mi GPS'; return; }
    if (T('#quitarLugar')) { Object.assign(S, { amb: [], ambTxt: '', pisoN: '', lugarN: '', reg: null, zona: null, pos: null, alt: null, zonasSel: [] }); if (compartida(S)) ponerZonas([]); render(true); return; }
    if ((x = T('[data-volver]'))) { e.preventDefault(); volver(); return; }
    if ((x = T('[data-afir]'))) { location.replace(x.dataset.afir); return; }
    if ((x = T('[data-afresp]'))) { const [k, v] = x.dataset.afresp.split(':'); S.resp[k] = v; const sg = x.dataset.sig; if (sg === 'volver') volver(); else location.replace(sg); return; }
    if ((x = T('[data-tiponose]'))) { S.tipos = []; volver(); return; }
    if ((x = T('[data-quitafoto]'))) { const st = S, f = st.fotos.splice(+x.dataset.quitafoto, 1)[0]; if (f) URL.revokeObjectURL(f.url); st.guardada = null; st.pred = null; st.organo = st.fotos.length ? st.fotos[0].o : null; render(true); if (st === SA) analizar(st); return; }
    if (T('#lens')) { abrirLens(); return; }
    if ((x = T('#guardarTel'))) { guardarParaTelefono(x); return; }
    if ((x = T('[data-esesta]'))) {
      const id = x.dataset.esesta;
      if (S.notaId) { const n = await NOTAS.get(S.notaId); S.notaId = null; if (n) { n.sp = id; n.estado = 'visto'; await NOTAS.put(n); toast('Anotada como ' + SP[id].cientifico); location.hash = '#/nota/' + n.id; return; } }
      if (GUARDANDO) return;
      const st = S, g = st.guardada && await NOTAS.get(st.guardada.id);
      if (g) { // misma identificación: no se repite; si cambiaste de especie, se cambia en la misma nota
        if (g.sp !== id) { g.sp = id; g.estado = 'visto'; await NOTAS.put(g); st.guardada.sp = id; MIAS = null; }
        toast('Guardada en Mis especies'); location.hash = '#/mia/' + id; return;
      }
      GUARDANDO = true; document.querySelectorAll('[data-esesta]').forEach((b) => { b.disabled = true; }); x.innerHTML = '<i class="spin"></i>Guardando…';
      try {
        const n = NOTAS.nuevo(id); n.estado = 'visto';
        n.fotos = await fotosNota(); n.orgs = st.fotos.map((f) => f.o); n.orgsx = orgsX(); n.fpos = st.fotos.map((f) => f.gps || null);
        const ex = n.fpos.find(Boolean); if (ex) { n.lat = ex.lat; n.lon = ex.lon; }
        await NOTAS.put(n); st.guardada = { sp: id, id: n.id }; MIAS = null; guardarSesion();
        if (!ex) NOTAS.gps().then(async (p) => { if (!p) return; const m = await NOTAS.get(n.id); if (m && m.lat == null) { Object.assign(m, p); await NOTAS.put(m); NOTAS.setCfg({ ultPos: p }); } });
        toast('Guardada en Mis especies'); location.hash = '#/mia/' + id;
      } finally { GUARDANDO = false; }
      return;
    }
    if ((x = T('[data-idnota]'))) { identificarNota(x.dataset.idnota); return; }
    if (T('#guardarDesp')) { guardarDespues(); return; }
    if (T('#dgrabar')) { recD ? pararGrabD() : empezarGrabD(); return; }
    if ((x = T('[data-deldaud]'))) { SD.audios.splice(+x.dataset.deldaud, 1); render(true); return; }
    if ((x = T('[data-dec]'))) { DEC.push(x.dataset.dec); render(true); setTimeout(() => { const e = document.querySelector('.fnodo.act, .fin'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 30); return; }
    if ((x = T('[data-decreset]'))) { DEC = []; render(); return; }
    if ((x = T('[data-decusar]'))) { DEC = []; if (x.dataset.m) { S.tipos = x.dataset.decusar.split(','); volver(); } else { SA.tipos = x.dataset.decusar.split(','); location.hash = '#/'; } return; }
    if ((x = T('[data-info]'))) {
      const k = x.dataset.info;
      if (k === 'tipos') { location.hash = '#/decidir'; return; }
      else { const t = TIPOS.find((y) => y.id === k); if (t) sheetTermino(t.g); }
      return;
    }
    if ((x = T('[data-col]'))) {
      const c = x.dataset.col, i = S.colores.indexOf(c);
      if (i >= 0) S.colores.splice(i, 1); else S.colores.push(c);
      render(true); return;
    }
    if ((x = T('[data-tipo]'))) { const k = x.dataset.tipo, i = S.tipos.indexOf(k); i >= 0 ? S.tipos.splice(i, 1) : S.tipos.push(k); render(true); return; }
    if ((x = T('[data-amb]'))) { const k = x.dataset.amb, i = S.amb.indexOf(k); i >= 0 ? S.amb.splice(i, 1) : S.amb.push(k); render(true); return; }
    if (T('#gpsAmb')) { if (!S.gpsBusy) detectarAmbiente(); return; }
    if ((x = T('[data-mksel]'))) { const k = x.dataset.mksel; if (MKSEL.has(k)) MKSEL.delete(k); else MKSEL.add(k); x.classList.toggle('on', MKSEL.has(k)); const c = $('#mkcard'); if (c && MK) pintarMk(c.dataset.sp); return; }
    if (T('#mkusar')) { const c = $('#mkcard'); if (c) await usarMk(c.dataset.sp); return; }
    if (T('[data-reinicia]')) { const st = S; st.fotos.forEach((f) => URL.revokeObjectURL(f.url)); Object.assign(st, nuevoEstado()); panelId = 0; location.hash = '#/'; render(); return; }
    if (T('#limpiar')) { const st = S; st.fotos.forEach((f) => URL.revokeObjectURL(f.url)); Object.assign(st, nuevoEstado()); panelId = 0; render(); return; }
    if ((x = T('[data-pick]'))) { hojaFotos(x.dataset.pick); return; }
    if (T('#otraFoto')) { hojaFotos(S.fotos.length ? S.fotos[S.fotos.length - 1].o : 'hoja'); return; }
    if ((x = T('[data-resp]'))) {
      const [k, v] = x.dataset.resp.split(':');
      S.resp[k] = S.resp[k] === v && !x.dataset.preg ? null : v;
      if (x.dataset.preg) { S.nPreg++; if (v !== 'nose') S.pregHist.push(k); }
      render(true); return;
    }
    if ((x = T('[data-par]'))) {
      const [sp, o] = x.dataset.par.split(':'), A = (ANOT[sp] || {})[o] || { rot: [] }, ph = fotoP(sp, o);
      const list = hayLam(plate(sp, o)) ? [{ html: anotImg(plate(sp, o), A.lam, A.rot, 'full') + leyHTML(A.rot), c: titP(o) }] : [];
      if (ph) list.push({ html: anotImg(ph.f, null, [], 'full'), c: titP(o) });
      if (list.length) openViewer(list, e.target.closest('.pc') && !e.target.closest('.pc.lam') ? list.length - 1 : 0); return;
    }
    if ((x = T('[data-anotar]'))) { if (S.guardada && S.guardada.sp === x.dataset.anotar && await NOTAS.get(S.guardada.id)) { pendienteNota = null; location.hash = '#/nota/nueva/' + x.dataset.anotar; return; } pendienteNota = S.fotos.length && Date.now() - (S.tFotos || 0) < 30 * 60000 ? { estado: 'visto', fotos: await fotosNota(), orgs: S.fotos.map((f) => f.o), orgsx: orgsX(), fpos: S.fotos.map((f) => f.gps || null) } : null; // fotos de la identificación en curso: la especie elegida queda confirmada y la app aprende
    location.hash = '#/nota/nueva/' + x.dataset.anotar; return; }
    if (T('#anotarSin')) {
      if (S.notaId) { location.hash = '#/nota/' + S.notaId; return; }
      const ok = ordenar();
      const cand = ok.slice(0, 3).map((r) => nomTxt(r.id) + (r.p != null ? `: ${cert(r.p).toLowerCase()}` : '')).join('; ');
      pendienteNota = { estado: 'confirmar', texto: `Candidatas${S.fotos.length ? ' según la foto' : ''}: ${cand}.`, fotos: await fotosNota(), orgs: S.fotos.map((f) => f.o), orgsx: orgsX(), fpos: S.fotos.map((f) => f.gps || null) };
      location.hash = '#/nota/nueva/-'; return;
    }
    if ((x = T('[data-diag]'))) { const D = DIAGS.find((y) => y.id === x.dataset.diag); openViewer([{ html: anotImg(D.f, D.lam, D.rot, 'full') + leyHTML(D.rot), c: D.t }], 0); return; }
    if ((x = T('[data-zoom]'))) { const [sp, o] = x.dataset.zoom.split(':'); openViewer(photosV(sp, o).length ? photosV(sp, o) : photosV(sp), 0); return; }
    if ((x = T('.chip[data-org]'))) {
      const id = location.hash.split('/')[2];
      galOrg[id] = x.dataset.org;
      document.querySelectorAll('.chip[data-org]').forEach((y) => y.classList.toggle('on', y === x));
      $('#gal').innerHTML = galHTML(id, x.dataset.org); return;
    }
    if ((x = T('#gal img'))) { openViewer(photosV(x.dataset.sp, x.dataset.o), +x.dataset.i); return; }
    if ((x = T('[data-plate]'))) {
      const [sp, o] = x.dataset.plate.split(':');
      const list = ['hoja', 'flor', 'fruto', 'tronco'].map((y) => ({ f: plate(sp, y), c: 'Lámina: ' + ORG[y] }));
      list.push({ f: plate(sp), c: 'Lámina completa' });
      openViewer(list, ['hoja', 'flor', 'fruto', 'tronco'].indexOf(o)); return;
    }
    if ((x = T('.plate img'))) { openViewer([{ f: x.getAttribute('src'), c: 'Lámina completa' }], 0); return; }
    // Avistamientos
    if ((x = T('[data-miav]'))) { openViewer(MIA_VER, +x.dataset.miav); return; }
    if ((x = T('#miaBorrar'))) { pedirBorrarEspecie(x.dataset.sp); return; }
    if (T('#compRec')) { CSH = { modo: 'todas', sel: new Set() }; abrirCompartir(); return; }
    if ((x = T('[data-mn]'))) { modoNotas = x.dataset.mn; render(true); return; }
    if ((x = T('[data-fn]'))) { filtroNotas = x.dataset.fn; render(true); return; }
    if (T('#respaldar')) {
      const btn = T('#respaldar'), est = $('#respEst'), msg = (t, mal) => { if (est) est.innerHTML = `<div class="note${mal ? ' mal' : ''}">${t}</div>`; };
      if (btn.disabled) return; btn.disabled = true; msg('Preparando el respaldo…');
      try {
        const d = new Date(), nombre = `flora-notas-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.zip`;
        const r = await NOTAS.respaldoArchivo(nombre, (k, n) => msg(`Preparando el respaldo: nota ${k} de ${n}…`));
        const copia = r.tel ? ' Copia guardada en el teléfono: <b>Documentos › FloraNativa</b>.' : '';
        if (r.blob) { await NOTAS.compartir(r.blob, nombre); NOTAS.setCfg({ respF: d.toISOString(), respN: r.n }); msg(`Listo: ${r.n} notas.`); }
        else {
          msg('Elige <b>Drive</b> y la carpeta <b>7-app-plantas-chile-claude › respaldos-notas-claude</b>.' + copia);
          const ok = await NOTAS.enviarArchivo(r.uri, nombre);
          if (ok) { NOTAS.setCfg({ respF: d.toISOString(), respN: r.n }); msg(`<b>Listo:</b> ${r.n} notas enviadas. Revisa que el archivo ${esc(nombre)} aparezca en Drive.` + copia); }
          else msg('No se envió nada: cerraste el menú. Toca «Enviar a Drive» de nuevo.' + copia);
        }
      } catch (err) { console.error(err); msg(`<b>No se pudo respaldar.</b> ${esc((err && err.message) || 'Error desconocido')}. Tus notas siguen guardadas en el teléfono.`, true); }
      btn.disabled = false; pintarNotas(); return;
    }
    // Nota
    if ((x = T('[data-est]'))) {
      const k = x.dataset.est;
      if (k === 'nose') { if (notaAct.sp) notaAct.cand = [notaAct.sp]; notaAct.sp = null; notaAct.estado = 'confirmar'; await guardarNota(); MIAS = null; pintarNota(); return; }
      if (!notaAct.sp) { elegirEspecie(async (sp) => { notaAct.sp = sp || null; notaAct.estado = sp ? 'visto' : 'confirmar'; await guardarNota(); MIAS = null; pintarNota(); }); return; }
      notaAct.estado = 'visto'; await guardarNota(); pintarNota(); return;
    }
    if (T('#grabar')) { rec ? pararGrabacion() : empezarGrabacion(); return; }
    if ((x = T('[data-delaud]'))) { notaAct.audios.splice(+x.dataset.delaud, 1); await guardarNota(); pintarNota(); return; }
    if ((x = T('[data-delfoto]'))) { notaAct.fotos.splice(+x.dataset.delfoto, 1); if (notaAct.orgs) notaAct.orgs.splice(+x.dataset.delfoto, 1); await guardarNota(); pintarNota(); return; }
    if ((x = T('[data-nf]'))) { openViewer(notaAct.fotos.map((f) => ({ f: burl(f), c: 'Tu foto' })), +x.dataset.nf); return; }
    if (T('#regps')) { notaAct.sinGps = false; pintarNota(); const p = await NOTAS.gps(); if (p) { Object.assign(notaAct, p); await guardarNota(); } else notaAct.sinGps = true; pintarNota(); return; }
    if (T('#nlisto')) { await guardarNota(); history.back(); return; }
    if (T('#nborrar')) {
      if (!borrarArmado) { borrarArmado = true; T('#nborrar').textContent = 'Toca otra vez para borrar'; setTimeout(() => { borrarArmado = false; const b = $('#nborrar'); if (b) b.textContent = 'Borrar'; }, 4000); return; }
      const copia = notaAct; await NOTAS.del(copia.id); notaAct = null; MIAS = null; history.back(); toast('Nota borrada'); return;
    }
    if ((x = T('[data-corrsp]'))) { const id = x.dataset.corrsp; elegirEspecie(async (sp) => { const n = await NOTAS.get(id); if (!n) return; n.sp = sp || null; n.estado = sp ? 'visto' : 'confirmar'; await NOTAS.put(n); MIAS = null; toast(sp ? 'Cambiada a ' + SP[sp].cientifico : 'Pasó a Por identificar'); render(true); }); return; }
    if ((x = T('[data-corrnose]'))) { const n = await NOTAS.get(x.dataset.corrnose); if (!n) return; n.cand = [n.sp]; n.sp = null; n.estado = 'confirmar'; await NOTAS.put(n); MIAS = null; toast('Pasó a Por identificar'); render(true); return; }
    // Ajustes
    if (T('#gsave')) { NOTAS.setCfg({ gkey: $('#gkey').value.trim() }); $('#gmsg').textContent = 'Clave guardada. Probando…'; const r = await NOTAS.probarClave(); $('#gmsg').textContent = r.ok ? 'Clave guardada y funcionando.' : 'Clave guardada, pero no funciona: ' + r.msg + '.'; if (r.ok) correrCola(); return; }
    if (T('#gprobar')) {
      if (!navigator.onLine) { $('#gmsg').textContent = 'Sin conexión: prueba cuando tengas señal.'; return; }
      $('#gmsg').textContent = 'Probando…'; const r = await NOTAS.probarClave();
      $('#gmsg').textContent = r.ok ? 'Funciona. Tus audios se transcriben solos cuando hay señal.' : 'No funciona: ' + r.msg + '.'; return;
    }
    if (T('#gnow')) {
      $('#gmsg').textContent = navigator.onLine ? 'Transcribiendo…' : 'Sin conexión: se hará sola cuando vuelva la señal.';
      if (navigator.onLine) { const k = await NOTAS.transcribir(); const n = NOTAS.pendientes(await NOTAS.all()); $('#gmsg').textContent = k ? `Listo: ${k} audio(s) transcritos.${n ? ` Quedan ${n}; se reintentan solos.` : ''}` : n ? `Quedan ${n} audio(s); se reintentan solos. Abre la nota para ver el motivo.` : 'No había audios pendientes.'; }
      return;
    }
  });

  async function empezarGrabacion() {
    try {
      rec = NOTAS.grabadora(); await rec.start(); pintarNota();
      recTimer = setInterval(() => { const s = Math.floor(rec.segundos()), el = $('#rt'); if (el) el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
    } catch (e) { rec = null; alertaNota('No se pudo usar el micrófono. Revisa el permiso de la app.'); }
  }
  async function pararGrabacion() {
    if (!rec) return; clearInterval(recTimer);
    const r = rec; rec = null;
    const a = await r.stop();
    if (notaAct) { notaAct.audios.push({ blob: a.blob, dur: a.dur, trans: null, t: Date.now() }); await guardarNota(); pintarNota(); correrCola(); }
  }
  function alertaNota(t) { const el = $('#nota'); if (el) el.insertAdjacentHTML('afterbegin', `<div class="note">${esc(t)}</div>`); }

  // Cola de transcripción: al abrir, al volver la señal, al volver a la app y cada 2 minutos.
  function correrCola() {
    NOTAS.transcribir((n) => {
      MIAS = null;
      if (notaAct && notaAct.id === n.id) { notaAct = n; pintarNota(); }
      if (location.hash.startsWith('#/mia/' + n.sp)) { const a = document.activeElement; if (!a || !a.classList || !a.classList.contains('mtx')) pintarMia(n.sp); }
    });
  }
  window.addEventListener('online', correrCola);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) correrCola(); });
  setInterval(correrCola, 120000);

  $('#glos').onclick = async (e) => {
    const cm = e.target.closest('[data-cmodo]'); if (cm) { CSH.modo = cm.dataset.cmodo; abrirCompartir(); return; }
    if (e.target.closest('#nombreOk')) { const v = ($('#miNombre').value || '').trim(); if (!v) { $('#miNombre').focus(); return; } NOTAS.setCfg({ nombre: v }); abrirCompartir(); return; }
    if (e.target.closest('#recSi')) { await aceptarRecibido(); return; }
    const qf = e.target.closest('[data-quitafoto]');
    if (qf) { const st = S, f = st.fotos.splice(+qf.dataset.quitafoto, 1)[0]; if (f) URL.revokeObjectURL(f.url); st.guardada = null; st.pred = null; st.organo = st.fotos.length ? st.fotos[0].o : null; $('#glos').hidden = true; render(true); if (st === SA) analizar(st); return; }
    const os = e.target.closest('[data-ords]');
    if (os) { const i = +os.dataset.ords; ORDSEL.has(i) ? ORDSEL.delete(i) : ORDSEL.add(i); pintarOrden(); return; }
    const op = e.target.closest('[data-ordp]');
    if (op) { ordParte(op.dataset.ordp); return; }
    if (e.target.id === 'ordTodas') { ORDSEL = ORDSEL.size === ORDEN.length ? new Set() : new Set(ORDEN.map((_, i) => i)); pintarOrden(); return; }
    if (e.target.id === 'ordQuitar') { ORDEN = ORDEN.filter((x, i) => { if (ORDSEL.has(i)) { URL.revokeObjectURL(x.url); return false; } return true; }); ORDSEL = new Set(); if (!ORDEN.length) { $('#glos').hidden = true; return; } $('#gterm').textContent = `Tus fotos (${ORDEN.length})`; pintarOrden(); return; }
    if (e.target.id === 'ordListo') { $('#glos').hidden = true; const L = ORDEN; ORDEN = []; L.forEach((x) => URL.revokeObjectURL(x.url)); if (L.length) agregarFotos(L.map((x) => x.file), null, L.map((x) => x.os)); return; }
    if (e.target.id === 'miaGuardar') { await guardarAgregar(e.target); return; }
    if (e.target.id === 'miaBorrarSi') { await borrarEspecie(); return; }
    if (e.target.id === 'compEnviar') {
      const btn = e.target; if (btn.disabled) return;
      const L = await notasCompartir(); if (!L.length) { toast(CSH.modo === 'elegir' ? 'Marca al menos una especie' : 'Aún no tienes especies para enviar'); return; }
      btn.disabled = true; btn.innerHTML = '<i class="spin"></i>Preparando…';
      try {
        const yo = (NOTAS.cfg().nombre || '').trim(), d = new Date();
        const nombre = `especies-de-${slugNom(yo || 'flora')}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.zip`;
        const r = await NOTAS.paqueteArchivo(L, { tipo: 'compartidas', de: yo || null, nombre }, (k, n) => { btn.innerHTML = `<i class="spin"></i>Preparando… ${k} de ${n}`; });
        $('#glos').hidden = true;
        await NOTAS.enviarArchivoCompartir(r, nombre, 'Enviar especies');
      } catch (err) { console.error(err); toast('No se pudo preparar el archivo: ' + ((err && err.message) || 'error')); }
      finally { btn.disabled = false; btn.textContent = 'ENVIAR'; }
      return;
    }
    if (e.target.dataset && e.target.dataset.csel) { const sp = e.target.dataset.csel; if (e.target.checked) CSH.sel.add(sp); else CSH.sel.delete(sp); pesoCompartir(); return; }
    if (e.target.closest('label[for="importar"]')) { setTimeout(() => { $('#glos').hidden = true; }, 400); return; }
    if (e.target.id === 'glos' || e.target.id === 'gok') { $('#glos').hidden = true; alElegir = null; return; }
    const ee = e.target.closest('[data-eesel]');
    if (ee) { const cb = alElegir; alElegir = null; $('#glos').hidden = true; if (cb) cb(ee.dataset.eesel || null); return; }
    const so = e.target.closest('[data-sorg]');
    if (so) { const o = so.dataset.sorg; document.querySelectorAll('[data-sorg]').forEach((y) => y.classList.toggle('on', y === so)); document.querySelectorAll('#glos [data-via]').forEach((i) => i.dataset.via = o); $('#glos .guia').textContent = GUIA[o]; return; }
    const g = e.target.closest('.gl'); if (g) sheetTermino(g.dataset.g);
  };
  $('#glos').addEventListener('change', (e) => {
    const t = e.target; if (!t.dataset.via || !t.files.length) return;
    const fs = [...t.files]; $('#glos').hidden = true; agregarFotos(fs, t.dataset.via); t.value = '';
  });

  // =====================================================================
  // Visor con zoom de dos dedos
  // =====================================================================
  function openViewer(list, i) {
    const t = $('#vtrack');
    t.innerHTML = list.map((p) => `<div>${p.html || `<img src="${p.f}" alt="" draggable="false">`}</div>`).join('');
    const cap = () => { const k = Math.round(t.scrollLeft / t.clientWidth); const p = list[k] || {}; $('#vcap').textContent = `${k + 1} / ${list.length}${p.c ? ' · ' + p.c : ''}${p.cr ? ' · Foto: ' + p.cr : ''} · dos dedos o doble toque para ampliar`; };
    $('#viewer').hidden = false;
    t.scrollLeft = i * t.clientWidth;
    t.onscroll = cap; cap();
    history.pushState({ v: 1 }, '');
  }
  const closeViewer = () => { $('#viewer').hidden = true; };
  $('#vclose').onclick = () => history.back();
  $('#viewer').addEventListener('click', (e) => {
    const an = e.target.closest('.an[data-n]');
    if (an) { const box = an.closest('#vtrack > *'), n = an.dataset.n, on = !an.classList.contains('hl');
      box.querySelectorAll('.an.hl, .ley li.hl').forEach((x) => x.classList.remove('hl'));
      if (on) { an.classList.add('hl'); const li = box.querySelector(`.ley li[data-ln="${n}"]`); if (li) li.classList.add('hl'); }
      e.stopPropagation(); return; }
    const g = e.target.closest('.gl'); if (g) sheetTermino(g.dataset.g); });
  window.addEventListener('popstate', () => { if (!$('#viewer').hidden) closeViewer(); if (!$('#glos').hidden) $('#glos').hidden = true; });

  // Zoom genérico: escala y desplaza el primer hijo del elemento tocado. Con zoom 1 deja pasar el deslizamiento.
  function zoomable(root, pick, onZoom) {
    let el = null, s = 1, x = 0, y = 0, s0, d0, m0, x0, y0, last = null, lastTap = 0;
    const apply = () => { el.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
    const reset = () => { if (el) { s = 1; x = y = 0; el.style.transform = ''; } onZoom && onZoom(false); };
    const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const mid = (a, b) => [(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2];
    root.addEventListener('touchstart', (e) => {
      const t = pick(e.target); if (!t) return;
      if (t !== el) { reset(); el = t; el.style.transformOrigin = '0 0'; }
      if (e.touches.length === 2) { s0 = s; d0 = dist(e.touches[0], e.touches[1]); m0 = mid(e.touches[0], e.touches[1]); x0 = x; y0 = y; onZoom && onZoom(true); e.preventDefault(); }
      else if (e.touches.length === 1) { last = [e.touches[0].clientX, e.touches[0].clientY]; x0 = x; y0 = y; }
    }, { passive: false });
    root.addEventListener('touchmove', (e) => {
      if (!el) return;
      if (e.touches.length === 2 && d0) {
        const r = el.parentElement.getBoundingClientRect(), m = mid(e.touches[0], e.touches[1]);
        const ns = Math.max(1, Math.min(6, s0 * dist(e.touches[0], e.touches[1]) / d0));
        const px = m0[0] - r.left, py = m0[1] - r.top;
        x = px - (px - x0) * ns / s0 + (m[0] - m0[0]); y = py - (py - y0) * ns / s0 + (m[1] - m0[1]); s = ns; apply(); e.preventDefault();
      } else if (e.touches.length === 1 && s > 1 && last) {
        x = x0 + e.touches[0].clientX - last[0]; y = y0 + e.touches[0].clientY - last[1]; apply(); e.preventDefault();
      }
    }, { passive: false });
    root.addEventListener('touchend', (e) => {
      if (e.touches.length === 0) {
        d0 = null;
        if (s <= 1.02) reset();
        const now = Date.now();
        if (e.changedTouches.length === 1 && now - lastTap < 300 && el) {
          if (s > 1) reset();
          else { const r = el.parentElement.getBoundingClientRect(), t = e.changedTouches[0]; s = 2.5; x = -(t.clientX - r.left) * 1.5; y = -(t.clientY - r.top) * 1.5; apply(); onZoom && onZoom(true); }
          lastTap = 0;
        } else lastTap = now;
      } else if (e.touches.length === 1) { last = [e.touches[0].clientX, e.touches[0].clientY]; x0 = x; y0 = y; d0 = null; }
    });
    return { reset };
  }
  const vt = $('#vtrack');
  let vZoom = false;
  const vz = zoomable(vt, (t) => { const d = t.closest('#vtrack > div'); return d && (d.querySelector('.aw') || d.querySelector('img')); }, (z) => { vZoom = z; vt.style.overflowX = z ? 'hidden' : ''; });
  vt.addEventListener('scroll', () => vz.reset());
  zoomable(view, (t) => t.closest('#mapa') && t.closest('#mapa').querySelector('svg'));

  // Botón «atrás» del celular, en orden de prioridad (ver CLAUDE.md §4.8).
  let salirArmado = 0;


  // ---------- 5.8: versión para el computador (abrir respaldo, pulir, devolver al teléfono) ----------
  const ancho = () => window.innerWidth >= 900;
  window.addEventListener('resize', (() => { let w = ancho(); return () => { if (ancho() !== w) { w = ancho(); if (/^#\/(notas|mia)/.test(location.hash)) render(true); } }; })());
  const webBar = () => `<div class="webbar"><label class="btn o">Abrir respaldo<input type="file" id="abrirResp" accept=".zip,application/zip" hidden></label><button class="btn" id="guardarTel">Guardar para el teléfono</button></div>
    <p class="hint">En el teléfono: Ajustes › <b>Enviar a Drive</b>. Aquí abres ese archivo, corriges y tocas <b>Guardar para el teléfono</b>. En el teléfono abres ese archivo con Flora Nativa.</p>`;
  async function guardarParaTelefono(btn) {
    const desde = NOTAS.cfg().webDesde || 0, L = (await NOTAS.all()).filter((n) => (n.mod || 0) > desde);
    const borr = JSON.parse(localStorage.getItem('flora-borradas') || '[]').filter((b) => b.t > desde);
    if (!L.length && !borr.length) { toast('No hay cambios desde que abriste el respaldo'); return; }
    const d = new Date(), z = (x) => String(x).padStart(2, '0'), nombre = `cambios-para-el-telefono-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.zip`;
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="spin"></i>Preparando…'; }
    try { const r = await NOTAS.paqueteArchivo(L, { tipo: 'cambios', desde, nombre }); await NOTAS.enviarArchivoCompartir(r, nombre, 'Guardar para el teléfono');
      toast(`Listo: ${L.length + borr.length} cambio${L.length + borr.length === 1 ? '' : 's'}. Súbelo a tu Drive y ábrelo en el teléfono.`); }
    catch (e) { if (!/abort/i.test((e && e.name) || '')) toast('No se pudo guardar: ' + ((e && e.message) || 'error')); }
    finally { if (btn) { btn.disabled = false; btn.textContent = 'Guardar para el teléfono'; } }
  }
  // ---------- 5.8: compartir y recibir especies ----------
  let CSH = { modo: 'todas', sel: new Set() }, RECIB = null;
  const slugNom = (t) => norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'flora';
  async function notasCompartir() {
    const L = (await NOTAS.all()).filter((n) => n.sp && SP[n.sp] && !n.de);
    return CSH.modo === 'elegir' ? L.filter((n) => CSH.sel.has(n.sp)) : L;
  }
  const mbTxt = (b) => b < 1e6 ? 'menos de 1 MB' : Math.round(b / 1e6) + ' MB';
  async function pesoCompartir() {
    const el = $('#cpeso'); if (!el) return; const L = await notasCompartir(), b = NOTAS.pesoNotas(L);
    el.textContent = L.length ? `${new Set(L.map((n) => n.sp)).size} especies · ${mbTxt(b)}${b < 1e8 ? ' · cabe en WhatsApp' : ' · mejor por Drive o Quick Share'}` : 'Nada marcado';
  }
  async function abrirCompartir() {
    const c = NOTAS.cfg();
    if (!(c.nombre || '').trim()) {
      sheet('Antes de enviar', `<p>¿Cómo te llamas? Así quien reciba sabrá que las especies son tuyas.</p>
        <input id="miNombre" class="inp" type="text" autocomplete="name" placeholder="Tu nombre" style="width:100%;font-size:19px;padding:12px;border:2px solid #111;border-radius:12px;box-sizing:border-box">
        <button class="btn xl" id="nombreOk">SEGUIR</button>`, 'Cancelar'); setTimeout(() => { const i = $('#miNombre'); if (i) i.focus(); }, 200); return;
    }
    const L = (await NOTAS.all()).filter((n) => n.sp && SP[n.sp] && !n.de), sps = [...new Set(L.map((n) => n.sp))].sort((a, b) => SP[a].cientifico.localeCompare(SP[b].cientifico));
    const lista = CSH.modo === 'elegir' ? `<div class="clist">${sps.map((sp) => `<label class="crow"><input type="checkbox" data-csel="${sp}" ${CSH.sel.has(sp) ? 'checked' : ''}><img src="${cover(sp)}" alt=""><i>${esc(SP[sp].cientifico)}</i></label>`).join('')}</div>` : '';
    sheet('Compartir o recibir', `<div class="seg"><button data-cmodo="todas" class="${CSH.modo === 'todas' ? 'on' : ''}">Todas (${sps.length})</button><button data-cmodo="elegir" class="${CSH.modo === 'elegir' ? 'on' : ''}">Elegir</button></div>
      ${lista}<p>Van tus fotos y tus notas escritas, con fecha y lugar. Se envía por WhatsApp, correo, Drive, Bluetooth o Quick Share.</p>
      <p class="hint" id="cpeso"></p>
      <button class="btn xl" id="compEnviar">ENVIAR</button>
      <h3 class="rech">Recibir</h3><p>Si te mandaron un archivo, tócalo en WhatsApp, en el aviso de Bluetooth o en Descargas, y elige <b>Flora Nativa</b>.</p>
      <label class="btn o" for="importar">Buscar el archivo en el teléfono</label>`, 'Cerrar');
    if (!$('#importar')) { const i = document.createElement('input'); i.type = 'file'; i.id = 'importar'; i.accept = '.zip,application/zip,application/octet-stream'; i.hidden = true; document.body.appendChild(i); }
    pesoCompartir();
  }
  async function recibirBuffer(buf) {
    const yo = (NOTAS.cfg().nombre || '').trim(), R = await NOTAS.leerRecibido(buf, yo);
    if (!R.nuevas && !R.cambiadas && !R.borrar) { toast('Ya tenías todo lo de ese archivo'); return; }
    RECIB = R; const ns = R.nuevas + R.cambiadas;
    if (R.tipo === 'compartidas') {
      const de = [...R.de].join(' y ') || 'Alguien', ne = R.especies.size;
      sheet('Recibir especies', `<div class="recbox"><div class="recic">📥</div><h1>${esc(de)} te envió ${ne} especie${ne === 1 ? '' : 's'}</h1><p>${R.fotos} foto${R.fotos === 1 ? '' : 's'} en ${ns} observación${ns === 1 ? '' : 'es'}</p>
        <button class="btn xl" id="recSi">AGREGAR A MIS ESPECIES</button><p class="hint">Quedan marcadas «de ${esc(de)}» y no se mezclan con las tuyas.</p></div>`, 'No, gracias');
    } else {
      const partes = [R.nuevas && `${R.nuevas} nueva${R.nuevas === 1 ? '' : 's'}`, R.cambiadas && `${R.cambiadas} corregida${R.cambiadas === 1 ? '' : 's'}`, R.borrar && `${R.borrar} borrada${R.borrar === 1 ? '' : 's'}`].filter(Boolean);
      sheet(ZDL.nativo ? 'Cambios para tus especies' : 'Abrir respaldo', `<div class="recbox"><div class="recic">🔄</div><h1>${partes.join(', ')}</h1><p>${ZDL.nativo ? 'Observaciones que cambiaste en el computador.' : 'Observaciones de tu teléfono.'} Gana siempre el cambio más nuevo.</p>
        <button class="btn xl" id="recSi">${ZDL.nativo ? 'ACTUALIZAR' : 'ABRIR'}</button></div>`, 'No, gracias');
    }
  }
  async function aceptarRecibido() {
    const b = $('#recSi'); if (!RECIB || (b && b.disabled)) return; if (b) { b.disabled = true; b.innerHTML = '<i class="spin"></i>Guardando…'; }
    try { const k = await NOTAS.aplicarRecibido(RECIB, (NOTAS.cfg().nombre || '').trim()); RECIB = null; if (!ZDL.nativo) NOTAS.setCfg({ webDesde: Date.now() }); await cargarPropias(); MIAS = null; $('#glos').hidden = true; toast(k ? 'Listo: está en Mis especies' : 'Ya tenías todo'); if (location.hash.startsWith('#/notas')) render(true); else location.hash = '#/notas'; }
    catch (err) { console.error(err); toast('No se pudo guardar: ' + ((err && err.message) || 'error')); if (b) { b.disabled = false; b.textContent = 'REINTENTAR'; } }
  }
  // Archivo abierto desde WhatsApp, Bluetooth, Descargas o correo («Abrir con Flora Nativa»).
  (function () {
    const C = window.Capacitor, A = C && C.Plugins && C.Plugins.App; if (!A || !(C.isNativePlatform && C.isNativePlatform())) return;
    let ultimo = '';
    const abrir = async (url) => {
      if (!url || !/^(content|file):/i.test(url) || url === ultimo) return; ultimo = url;
      try {
        let buf = null;
        try { const r = await fetch(C.convertFileSrc(url)); if (r.ok) buf = await r.arrayBuffer(); } catch (e) { }
        if (!buf || !buf.byteLength) { const d = await C.Plugins.Filesystem.readFile({ path: url }); const bin = atob(d.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); buf = u.buffer; }
        await recibirBuffer(buf);
      } catch (err) { console.error(err); toast((err && err.message) || 'No pude abrir ese archivo'); }
    };
    A.addListener('appUrlOpen', (e) => setTimeout(() => abrir(e && e.url), 300));
    setTimeout(() => { A.getLaunchUrl && A.getLaunchUrl().then((r) => r && abrir(r.url)).catch(() => { }); }, 1500);
  })();
  function toast(t) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2000); }
  const RAICES = { '': 1, especies: 1, notas: 1, ajustes: 1 };
  // Raíz de cada pantalla cuando no hay historia
  const raizDe = (p) => p[0] === 'nota' || p[0] === 'mia' || p[0] === 'marcar' || (p[0] === 'notas' && p[1]) ? '#/notas' : ['misfotos', 'zonas', 'voz', 'respaldo'].includes(p[0]) || (p[0] === 'zonas-elegir' && p[1] === 'esp') ? '#/ajustes' : p[0] === 'clave' ? '#/clave'
    : (['afina', 'decidir', 'afinar', 'zonas-elegir', 'punto'].includes(p[0]) && p[1] === 'd') ? '#/despues'
    : (['afina', 'decidir', 'afinar', 'zonas-elegir', 'punto'].includes(p[0]) && p[1] === 'e') ? '#/especies'
    : ['despues', 'resultados', 'afina', 'afinar', 'lado', 'bienvenida', 'punto'].includes(p[0]) || (p[0] === 'zonas-elegir' && p[1] === 'a') || (p[0] === 'decidir' && p[1]) ? '#/' : '#/especies';
  // Volver al paso anterior; si no hay historia (app recién abierta en esa pantalla), a su raíz.
  function volver() {
    const p = location.hash.replace(/^#\/?/, '').split('/'), antes = location.hash;
    const raiz = p[0] === 'decidir' && p[1] === 'a' ? '#/afina/a/tipo' : raizDe(p);
    history.back(); setTimeout(() => { if (location.hash === antes) location.hash = raiz; }, 180);
  }
  async function atras() {
    if (!$('#glos').hidden) { $('#glos').hidden = true; return; }
    if (!$('#viewer').hidden) { if (vZoom) vz.reset(); else history.back(); return; }
    if (rec) { await pararGrabacion(); history.back(); return; }
    const p = location.hash.replace(/^#\/?/, '').split('/');
    if (p[0] === 'nota') { await guardarNota(); }
    const raiz = !p[1] && RAICES[p[0]] !== undefined;
    if (!raiz) {
      const antes = location.hash; history.back();
      setTimeout(() => { if (location.hash === antes) location.hash = raizDe(p); }, 180);
      return;
    }
    if (p[0]) { location.hash = '#/'; return; }
    if (Date.now() - salirArmado < 2000) { const A = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App; if (A) A.exitApp(); return; }
    salirArmado = Date.now(); toast('Toca atrás otra vez para salir');
  }
  const CapApp = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App;
  if (CapApp) CapApp.addListener('backButton', atras); else document.addEventListener('backbutton', atras);
  window.__atras = atras;

  correrCola(); // lo primero al abrir: pasar a texto los audios pendientes
  if (!NOTAS.cfg().mig56) NOTAS.all().then(async (all) => {
    for (const n of all) if (n.sp && n.estado !== 'visto' && !n.de) { n.cand = [n.sp]; n.sp = null; n.estado = 'confirmar'; await NOTAS.put(n); }
    NOTAS.setCfg({ mig56: 1 }); MIAS = null; render(true);
  }).catch(() => { });
  if (!NOTAS.cfg().bienvenida && !location.hash.replace(/^#\/?/, '')) location.replace('#/bienvenida');
  ZDL.listo.then(() => render(true));
  cargarPropias().then(() => render(true));
  retomar().then(() => { if (!location.hash.replace(/^#\/?/, '') || location.hash.startsWith('#/resultados')) render(true); });
  NOTAS.all().then((all) => { if (avisoDrive(all)) setTimeout(() => toast('Pasó una semana: respalda tus notas en Ajustes'), 2500); }).catch(() => { });
  window.addEventListener('online', () => render(true)); window.addEventListener('offline', () => render(true));
  // Contador de los carruseles
  document.addEventListener('scroll', (e) => { const t = e.target; if (!t.classList || !t.classList.contains('ctrack')) return; const c = t.parentElement.querySelector('.ccnt'); if (c) c.textContent = `${Math.round(t.scrollLeft / t.clientWidth) + 1}/${t.children.length}`; }, true);
  render();
  correrCola();
})();
