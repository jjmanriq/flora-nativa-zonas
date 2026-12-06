// Fotos de las zonas. Dentro de la app: 1 foto chica por especie y las fotos de la Fundación Philippi.
// El resto se ve desde internet o, si bajaste la zona, desde el teléfono (sin señal).
// 5.6: las zonas se bajan en paquetes grandes (unos 20 MB cada uno) en vez de miles de fotos sueltas,
// que GitHub cortaba por exceso de pedidos y dejaban la zona a medias.
window.ZDL = (function () {
  const REPO = 'https://raw.githubusercontent.com/jjmanriq/flora-nativa-zonas/main/fotos/';
  const PAQS = ['https://raw.githubusercontent.com/jjmanriq/flora-nativa-zonas/main/paquetes/',
    'https://raw.githubusercontent.com/jjmanriq/flora-nativa-zonas/claude/project-thread-oxbedd/paquetes/'];
  const C = window.Capacitor, FS = C && C.Plugins && C.Plugins.Filesystem;
  const nativo = !!(C && C.isNativePlatform && C.isNativePlatform() && FS);
  const LS = 'flora-zdl';
  let st; try { st = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { st = {}; }
  st.z = st.z || {}; st.f = st.f || {}; st.k = st.k || {}; st.q = st.q || []; st.err = st.err || {};
  let tG = null;
  const guardar = (ya) => { clearTimeout(tG); const w = () => { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) { } }; if (ya) w(); else tG = setTimeout(w, 1500); };
  let base = null;
  const listo = nativo ? FS.getUri({ directory: 'DATA', path: 'zonas' }).then((r) => { base = r.uri; }).catch(() => { }) : Promise.resolve();

  const local = (p) => !p.startsWith('img/fotos/') || p.includes('philippi');
  const rel = (p) => p.slice(10);
  const online = () => navigator.onLine !== false;
  const enTel = (r) => C.convertFileSrc(base + '/' + r);
  function url(p) {
    if (local(p)) return p;
    const r = rel(p);
    if (st.f[r] && base) return enTel(r);
    return REPO + r;
  }
  // ¿Se puede ver esta foto ahora? (dentro de la app, bajada, o con señal)
  const hay = (p) => local(p) || !!st.f[rel(p)] || online();
  const bajada = (p) => local(p) || !!st.f[rel(p)];

  // Cada foto conserva su ruta original (f0) y entrega la dirección que corresponde en cada momento.
  Object.values(window.PH || {}).forEach((L) => L.forEach((p) => {
    if (p.f0) return; p.f0 = p.f;
    Object.defineProperty(p, 'f', { get() { return url(this.f0); }, enumerable: true, configurable: true });
  }));

  // Si una foto de internet falla, la foto chica de la especie.
  document.addEventListener('error', (e) => {
    const t = e.target; if (!t || t.tagName !== 'IMG') return;
    const s = t.getAttribute('src') || '';
    const m = s.match(/(?:fotos|zonas)\/([^/]+)\/[^/]+$/);
    if (m && !s.includes('img/mini/') && (window.MINI || {})[m[1]]) t.src = 'img/mini/' + m[1] + '.webp';
  }, true);

  const archivosZona = (z) => {
    const out = new Set();
    Object.keys(window.SP).forEach((sp) => { if (((window.ZONA || {})[sp] || []).includes(+z)) (window.PH[sp] || []).forEach((p) => { if (!local(p.f0)) out.add(rel(p.f0)); }); });
    return [...out];
  };
  const K = window.PAQK || []; // [[zonas], bytes, n.º de fotos] por paquete
  const paqZona = (z) => K.map((x, i) => i).filter((i) => K[i][0].includes(+z));
  const estado = (z) => st.z[z] || null; // 'ok' | 'parcial' | null
  const MB = (b) => Math.max(1, Math.round(b / 1e6));
  const pesoZona = (z) => (window.PAQ[z] || { b: 0 }).b;
  // Lo que falta por bajar de una zona (las fotos ya bajadas para otra zona no se repiten).
  const faltaZona = (z) => { const L = archivosZona(z), f = L.filter((r) => !st.f[r]).length; return { n: f, total: L.length, b: L.length ? pesoZona(z) * f / L.length : 0 }; };
  const usado = () => { const n = Object.keys(st.f).length; let b = 0, k = 0; Object.values(window.PAQ).forEach((x) => { b += x.b; k += x.n; }); return n * (k ? b / k : 0); };
  const conWifi = () => { const c = navigator.connection; return !c || !c.type || ['wifi', 'ethernet', 'unknown', 'none', 'other'].includes(c.type); };
  const error = (z) => st.err[z] || '';
  const ultError = () => st.ult || '';

  // ---------- Leer el paquete (zip sin compresión) y guardar cada foto en el teléfono ----------
  function entradas(buf) {
    const v = new DataView(buf), out = [], dec = new TextDecoder(); let p = 0;
    while (p + 30 <= buf.byteLength && v.getUint32(p, true) === 0x04034b50) {
      const sz = v.getUint32(p + 18, true), nl = v.getUint16(p + 26, true), xl = v.getUint16(p + 28, true);
      const name = dec.decode(new Uint8Array(buf, p + 30, nl)), s = p + 30 + nl + xl;
      out.push({ name, s, sz }); p = s + sz;
    }
    return out;
  }
  const b64 = (u8) => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = mal; r.readAsDataURL(new Blob([u8])); });
  const b64abuf = (s) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
  async function leerZip(path) {
    const u = (await FS.getUri({ path, directory: 'DATA' })).uri;
    try { const r = await fetch(C.convertFileSrc(u)); if (r.ok) return await r.arrayBuffer(); } catch (e) { }
    const d = await FS.readFile({ path, directory: 'DATA' }); // respaldo si el servidor interno no entrega el archivo
    return typeof d.data === 'string' ? b64abuf(d.data) : await d.data.arrayBuffer();
  }
  // 5.7: la descarga nativa NO crea carpetas (ignora «recursive»): hay que crearlas antes.
  const dirs = new Set();
  async function carpeta(d) {
    if (dirs.has(d)) return;
    try { await FS.mkdir({ path: d, directory: 'DATA', recursive: true }); } catch (e) { }
    dirs.add(d);
  }
  async function unPaquete(i, onBytes) {
    const nom = 'p' + String(i).padStart(3, '0') + '.zip', tmp = 'zonas/_tmp/' + nom;
    let ok = false, ult = '';
    await carpeta('zonas/_tmp');
    for (const u of PAQS) {
      try {
        await FS.downloadFile({ url: u + nom, path: tmp, directory: 'DATA', recursive: true });
        const s = await FS.stat({ path: tmp, directory: 'DATA' });
        if (+s.size === K[i][1]) { ok = true; break; }
        ult = 'paquete incompleto';
      } catch (e) { ult = (e && e.message) || 'sin conexión'; }
    }
    if (!ok) { try { await FS.deleteFile({ path: tmp, directory: 'DATA' }); } catch (e) { } throw new Error(ult); }
    onBytes(K[i][1] * 0.6);
    const buf = await leerZip(tmp), E = entradas(buf);
    let k = 0;
    for (const e of E) {
      if (!st.f[e.name]) {
        await carpeta('zonas/' + e.name.split('/').slice(0, -1).join('/'));
        await FS.writeFile({ path: 'zonas/' + e.name, data: await b64(new Uint8Array(buf, e.s, e.sz)), directory: 'DATA', recursive: true });
        st.f[e.name] = 1;
      }
      if (++k % 20 === 0) { onBytes(K[i][1] * 0.6 + K[i][1] * 0.4 * k / E.length); guardar(); }
    }
    try { await FS.deleteFile({ path: tmp, directory: 'DATA' }); } catch (e) { }
    st.k[i] = 1; guardar(true);
  }
  // Prueba que una foto bajada se vea de verdad desde el teléfono.
  function probarFoto(z) {
    const r = archivosZona(z).find((x) => st.f[x]);
    if (!r || !base) return Promise.resolve(true);
    return new Promise((ok) => { const im = new Image(); im.onload = () => ok(true); im.onerror = () => ok(false); im.src = enTel(r); setTimeout(() => ok(false), 15000); });
  }

  // ---------- Cola: varias zonas a la vez, cada una con su avance ----------
  // T.p[z] = { hecho, total } en bytes. onProg se llama seguido para redibujar.
  let T = null, onProgG = null;
  const prog = () => { onProgG && onProgG(T); };
  function sumarZonas(zs) {
    zs.map(Number).forEach((z) => { if (!st.q.includes(z)) st.q.push(z); if (!st.z[z]) st.z[z] = 'parcial'; delete st.err[z]; });
    guardar(true);
  }
  async function bajar(zs, onProg) {
    if (!nativo) throw new Error('Solo en el teléfono');
    await listo;
    if (onProg) onProgG = onProg;
    sumarZonas(zs || []);
    if (T) { prepararAvance(); prog(); return T; } // ya hay una descarga en curso: la zona nueva se suma a la cola
    T = { cancel: false, p: {}, t0: Date.now(), bytes: 0, errores: 0 };
    prepararAvance(); prog();
    const fallos = {};
    try {
      while (!T.cancel) {
        const pend = [...new Set(st.q.flatMap(paqZona))].filter((i) => !st.k[i] && (fallos[i] || 0) < 3);
        if (!pend.length) break;
        const hilos = pend.slice(0, 2).map(async (i) => {
          let visto = 0;
          try { await unPaquete(i, (b) => { const d = b - visto; visto = b; T.bytes += d; K[i][0].forEach((z) => { if (T.p[z]) T.p[z].hecho += d; }); prog(); }); }
          catch (e) { fallos[i] = (fallos[i] || 0) + 1; T.bytes -= visto; K[i][0].forEach((z) => { if (T.p[z]) T.p[z].hecho -= visto; }); T.ultErr = e.message; st.ult = e.message; }
        });
        await Promise.all(hilos);
        cerrarListas();
      }
      // Fotos que no venían en ningún paquete: una a una (son pocas).
      if (!T.cancel) for (const z of st.q.slice()) for (const r of archivosZona(z).filter((x) => !st.f[x]).slice(0, 300)) {
        if (T.cancel) break;
        try { await carpeta('zonas/' + r.split('/').slice(0, -1).join('/')); await FS.downloadFile({ url: REPO + r, path: 'zonas/' + r, directory: 'DATA', recursive: true }); st.f[r] = 1; } catch (e) { }
      }
      cerrarListas(true);
      for (const z of Object.keys(st.z).map(Number)) if (st.z[z] === 'ok' && !(await probarFoto(z))) { st.z[z] = 'parcial'; st.err[z] = 'Las fotos se bajaron, pero el teléfono no las abre'; }
    } finally {
      guardar(true); const fin = T; T = null; prog(); fin.fin = true;
    }
  }
  function prepararAvance() {
    st.q.forEach((z) => {
      if (T.p[z]) return;
      const L = paqZona(z), total = L.reduce((a, i) => a + K[i][1], 0), hecho = L.filter((i) => st.k[i]).reduce((a, i) => a + K[i][1], 0);
      T.p[z] = { hecho, total };
    });
  }
  // Zona lista cuando todos sus paquetes están (o no le falta ninguna foto).
  function cerrarListas(fin) {
    st.q = st.q.filter((z) => {
      const L = paqZona(z), lista = L.every((i) => st.k[i]) || !faltaZona(z).n;
      if (lista) { st.z[z] = 'ok'; delete st.err[z]; return false; }
      if (fin) st.err[z] = 'Faltan fotos: se completa sola cuando haya buena señal';
      return true;
    });
    guardar(true);
  }
  // Minutos que faltan, según la velocidad hasta ahora.
  function faltaMin(z) {
    if (!T || !T.p[z]) return null;
    const s = (Date.now() - T.t0) / 1000, v = T.bytes / Math.max(s, 1); if (s < 8 || v < 1) return null;
    const pend = Object.values(T.p).reduce((a, x) => a + Math.max(0, x.total - x.hecho), 0);
    return Math.max(1, Math.round(pend / v / 60));
  }
  const cancelar = () => { if (T) T.cancel = true; st.q = []; Object.keys(st.z).forEach((z) => { if (st.z[z] === 'parcial' && !archivosZona(z).some((r) => st.f[r])) delete st.z[z]; }); guardar(true); };
  const enCurso = () => T;
  const enCola = () => st.q.slice();
  // Retoma sola lo que quedó pendiente (al abrir la app, al volver la señal o el wifi).
  function retomar(onProg, soloWifi) {
    if (!nativo || T || !st.q.length || !online()) return false;
    if (soloWifi && !conWifi()) return false;
    bajar([], onProg); return true;
  }
  // Borra una zona; las especies que también son de otra zona bajada se quedan.
  async function borrar(z) {
    z = +z; delete st.z[z]; delete st.err[z]; st.q = st.q.filter((x) => x !== z);
    const otras = Object.keys(st.z).map(Number);
    const sps = Object.keys(window.SP).filter((sp) => ((window.ZONA || {})[sp] || []).includes(z) && !((window.ZONA || {})[sp] || []).some((x) => otras.includes(x)));
    for (const sp of sps) {
      const pre = sp + '/'; Object.keys(st.f).forEach((r) => { if (r.startsWith(pre)) delete st.f[r]; });
      if (nativo) { try { await FS.rmdir({ path: 'zonas/' + sp, directory: 'DATA', recursive: true }); } catch (e) { } }
    }
    paqZona(z).forEach((i) => { if (!K[i][0].some((x) => otras.includes(x))) delete st.k[i]; });
    guardar(true);
  }
  return { url, ultError, hay, bajada, estado, error, faltaZona, faltaMin, pesoZona, MB, usado, conWifi, bajar, cancelar, enCurso, enCola, retomar, borrar, nativo, online, listo, _st: st };
})();
