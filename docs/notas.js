// Notas de terreno: guardadas en el teléfono (IndexedDB), con audio WAV, fotos, GPS, respaldo .zip
// y transcripción de audios en cola cuando vuelve la señal (Gemini, con la clave del usuario).
window.NOTAS = (function () {
  // ---------- Base de datos ----------
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((ok, ko) => {
      const r = indexedDB.open('flora-notas', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('notas', { keyPath: 'id' });
      r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((ok, ko) => {
      const t = d.transaction('notas', mode), s = t.objectStore('notas'); let res;
      const r = fn(s); if (r) r.onsuccess = () => { res = r.result; };
      t.oncomplete = () => ok(res); t.onerror = () => ko(t.error);
    });
  }
  const all = async () => (await tx('readonly', (s) => s.getAll())).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const get = (id) => tx('readonly', (s) => s.get(id));
  const avisa = (r) => { if (window.APRENDE) APRENDE.pronto(); return r; };
  // 5.8: cada cambio queda con hora (mod) para que, al juntar teléfono y computador, gane el más nuevo.
  const put = (n, conservarHora) => { if (!conservarHora) n.mod = Date.now(); return tx('readwrite', (s) => s.put(n)).then(avisa); };
  const borradas = () => { try { return JSON.parse(localStorage.getItem('flora-borradas') || '[]'); } catch (e) { return []; } };
  const del = (id) => { try { const b = borradas().filter((x) => x.id !== id); b.push({ id, t: Date.now() }); localStorage.setItem('flora-borradas', JSON.stringify(b.slice(-2000))); } catch (e) { } return tx('readwrite', (s) => s.delete(id)).then(avisa); };
  const nuevo = (sp) => ({ id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), sp: sp || null,
    estado: sp ? 'visto' : 'confirmar', fecha: new Date().toISOString(), lat: null, lon: null, alt: null, acc: null,
    texto: '', fotos: [], audios: [] });

  // ---------- Ajustes ----------
  const cfg = () => { try { return JSON.parse(localStorage.getItem('flora-cfg') || '{}'); } catch (e) { return {}; } };
  const setCfg = (o) => { try { localStorage.setItem('flora-cfg', JSON.stringify(Object.assign(cfg(), o))); } catch (e) { } };

  // ---------- GPS ----------
  // 5.8: pide a la vez la ubicación aproximada (antenas y wifi, rápida, sirve bajo techo y con permiso «aproximado»)
  // y el GPS preciso. Gana el preciso si llega; si no, la aproximada. Antes solo pedía el preciso y fallaba bajo techo.
  let gpsErr = 0; // 0 bien, 1 sin permiso, 2 sin ubicación, 3 se demoró
  function gps(timeout) {
    timeout = timeout || 25000;
    return new Promise((ok) => {
      if (!navigator.geolocation) { gpsErr = 2; return ok(null); }
      let hecho = false, apro = null, fallos = 0, err = 0, tA = 0;
      const val = (p) => ({ lat: p.coords.latitude, lon: p.coords.longitude, alt: p.coords.altitude, acc: p.coords.accuracy });
      const fin = (v) => { if (hecho) return; hecho = true; clearTimeout(tA); clearTimeout(tT); gpsErr = v ? 0 : (err || 3); ok(v); };
      const no = (e) => { err = (e && e.code) || 2; if (++fallos >= 2) fin(apro); };
      navigator.geolocation.getCurrentPosition((p) => fin(val(p)), (e) => { no(e); if (apro) fin(apro); }, { enableHighAccuracy: true, timeout, maximumAge: 60000 });
      navigator.geolocation.getCurrentPosition((p) => { apro = val(p); tA = setTimeout(() => fin(apro), 6000); }, no, { enableHighAccuracy: false, timeout: Math.min(timeout, 15000), maximumAge: 600000 });
      const tT = setTimeout(() => fin(apro), timeout + 3000);
    });
  }
  const gpsError = () => gpsErr;

  // ---------- Grabadora (WAV 16 kHz mono, compatible con todo) ----------
  function grabadora() {
    let ctx, src, proc, stream, chunks = [], t0 = 0;
    return {
      async start() {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        src = ctx.createMediaStreamSource(stream);
        proc = ctx.createScriptProcessor(4096, 1, 1);
        proc.onaudioprocess = (e) => chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
        src.connect(proc); proc.connect(ctx.destination); t0 = Date.now();
      },
      segundos: () => (Date.now() - t0) / 1000,
      async stop() {
        proc.disconnect(); src.disconnect(); stream.getTracks().forEach((t) => t.stop());
        const rate = ctx.sampleRate; await ctx.close();
        let len = 0; chunks.forEach((c) => len += c.length);
        const all = new Float32Array(len); let o = 0; chunks.forEach((c) => { all.set(c, o); o += c.length; });
        const R = 16000, n = Math.floor(len * R / rate), pcm = new Int16Array(n);
        for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, all[Math.floor(i * rate / R)])); pcm[i] = v < 0 ? v * 32768 : v * 32767; }
        return { blob: wav(pcm, R), dur: n / R };
      }
    };
  }
  function wav(pcm, rate) {
    const b = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(b);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length * 2, true);
    new Int16Array(b, 44).set(pcm); return new Blob([b], { type: 'audio/wav' });
  }

  // ---------- Fotos: se achican a 1600 px ----------
  function achicar(file, max) {
    return new Promise((ok) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const k = Math.min(1, (max || 1600) / Math.max(im.naturalWidth, im.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob((b) => ok(b), 'image/jpeg', 0.85);
      };
      im.onerror = () => { URL.revokeObjectURL(u); ok(file); };
      im.src = u;
    });
  }

  // ---------- Transcripción en cola (Gemini, gratis con la clave de AI Studio) ----------
  // Prueba modelos en orden: si uno está saturado o ya no existe, pasa al siguiente.
  const MODELOS = ['gemini-3.5-flash', 'gemini-3.5-transcribe', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite'];
  const PROMPT = 'Transcribe literalmente este audio en español de Chile. Es una nota de terreno sobre plantas nativas de Chile: respeta nombres comunes y científicos (géneros y especies en latín). Devuelve solo el texto, sin comentarios. Si no hay voz, devuelve exactamente: (sin voz)';
  // Fetch del navegador (no el puente nativo de Capacitor, que se ahoga con audios grandes). Google permite la llamada desde la app.
  const webFetch = (...a) => (window.CapacitorWebFetch || window.fetch)(...a);
  const clave = () => (cfg().gkey || window.FLORA_GKEY || '').trim();
  let corriendo = false, otraVez = false;
  const pendientes = (ns) => ns.reduce((k, n) => k + n.audios.filter((a) => !a.trans).length, 0);
  const b64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
  // Audios largos: se cortan en trozos de 4 minutos (WAV 16 kHz mono) para no pasar el límite de tamaño.
  async function trozos(blob) {
    const buf = await blob.arrayBuffer(), SEG = 16000 * 2 * 240;
    if (buf.byteLength <= 44 + SEG) return [blob];
    const pcm = new Int16Array(buf.slice(44)), out = [], n = SEG / 2;
    for (let i = 0; i < pcm.length; i += n) out.push(wav(pcm.subarray(i, i + n), 16000));
    return out;
  }
  async function llamar(key, parts) {
    let ultimo = '';
    for (const m of MODELOS) {
      let r, j;
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 120000);
        r = await webFetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', {
          method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts }] }) });
        clearTimeout(t); j = await r.json().catch(() => ({}));
      } catch (e) { throw { red: true, msg: 'Sin conexión' }; }
      if (r.ok) {
        const t = (((j.candidates || [])[0] || {}).content || {}).parts || [];
        return t.map((p) => p.text || '').join('').trim();
      }
      ultimo = (j.error && j.error.message) || ('Error ' + r.status);
      if (r.status === 400 && /api key|API_KEY/i.test(ultimo)) throw { clave: true, msg: 'La clave no es válida' };
      if (r.status === 401 || r.status === 403) throw { clave: true, msg: 'La clave no es válida o no tiene permiso' };
      // 404 (modelo retirado), 429 (cuota), 5xx (saturado): probar el siguiente modelo
    }
    throw { msg: /quota|429/i.test(ultimo) ? 'Se acabó la cuota gratis de hoy; sigue mañana' : 'Servicio de Google ocupado; se reintenta solo' };
  }
  async function probarClave(key) {
    try { const t = await llamar(key || clave(), [{ text: 'Responde solo: ok' }]); return { ok: true, t }; }
    catch (e) { return { ok: false, msg: e.msg || String(e) }; }
  }
  async function transcribir(onCambio) {
    const key = clave();
    if (!key || !navigator.onLine) return 0;
    if (corriendo) { otraVez = true; return 0; } // un audio nuevo mientras trabaja: se hace apenas termine
    corriendo = true; let hechos = 0;
    try {
      // los audios más nuevos primero: el que acabas de grabar se escribe al instante
      fuera: for (const n of (await all()).filter((x) => x.audios.some((a) => !a.trans)).sort((x, y) => Math.max(...y.audios.map((a) => a.t || 0), Date.parse(y.fecha) || 0) - Math.max(...x.audios.map((a) => a.t || 0), Date.parse(x.fecha) || 0))) {
        let cambio = false;
        for (const a of n.audios) {
          if (a.trans) continue;
          try {
            const txt = [];
            for (const p of await trozos(a.blob)) txt.push(await llamar(key, [{ text: PROMPT }, { inline_data: { mime_type: 'audio/wav', data: await b64(p) } }]));
            const t = txt.join(' ').replace(/\(sin voz\)/g, '').trim();
            a.trans = t || '(sin voz reconocible)'; delete a.err; cambio = true; hechos++;
          } catch (e) {
            a.err = e.msg || 'Error'; cambio = true;
            if (e.red || e.clave) { await put(n); onCambio && onCambio(n); break fuera; }
          }
        }
        if (cambio) { await put(n); onCambio && onCambio(n); }
      }
    } finally { corriendo = false; }
    if (otraVez) { otraVez = false; setTimeout(() => transcribir(onCambio), 300); }
    return hechos;
  }

  // ---------- Respaldo .zip (sin compresión) ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u) => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) { // [{name, data: Uint8Array}]
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name), crc = crc32(f.data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true);
      h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true);
      c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + f.data.length;
    }
    let cl = 0; cen.forEach((p) => cl += p.length);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }
  function unzip(buf) {
    const v = new DataView(buf), out = {}, dec = new TextDecoder(); let p = 0;
    while (p + 30 <= buf.byteLength && v.getUint32(p, true) === 0x04034b50) {
      const sz = v.getUint32(p + 18, true), nl = v.getUint16(p + 26, true), xl = v.getUint16(p + 28, true);
      const name = dec.decode(new Uint8Array(buf, p + 30, nl)); const s = p + 30 + nl + xl;
      out[name] = new Uint8Array(buf.slice(s, s + sz)); p = s + sz;
    }
    return out;
  }
  const u8 = async (blob) => new Uint8Array(await blob.arrayBuffer());
  const csv = (s) => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  async function respaldo() {
    const ns = await all(), files = [], meta = [];
    const filas = [['fecha', 'especie', 'estado', 'lat', 'lon', 'altura_m', 'texto', 'transcripciones', 'fotos', 'audios'].join(',')];
    for (const n of ns) {
      const m = Object.assign({}, n, { fotos: [], audios: [] });
      for (let i = 0; i < n.fotos.length; i++) { const f = `media/${n.id}_foto${i + 1}.jpg`; files.push({ name: f, data: await u8(n.fotos[i]) }); m.fotos.push(f); }
      for (let i = 0; i < n.audios.length; i++) { const a = n.audios[i], f = `media/${n.id}_audio${i + 1}.wav`; files.push({ name: f, data: await u8(a.blob) }); m.audios.push({ f, dur: a.dur, trans: a.trans || null }); }
      meta.push(m);
      filas.push([n.fecha, n.sp ? (SP[n.sp] || {}).comun || n.sp : 'Sin identificar', n.estado, n.lat, n.lon, n.alt == null ? '' : Math.round(n.alt), n.texto,
        n.audios.map((a) => a.trans || '').join(' | '), m.fotos.join(' '), m.audios.map((a) => a.f).join(' ')].map(csv).join(','));
    }
    const enc = new TextEncoder();
    files.unshift({ name: 'notas.json', data: enc.encode(JSON.stringify({ app: 'Flora de Magallanes', version: 2, creado: new Date().toISOString(), notas: meta }, null, 1)) },
      { name: 'notas.csv', data: enc.encode('﻿' + filas.join('\n')) });
    return { blob: zip(files), n: ns.length };
  }
  // Respaldo por partes: el .zip se escribe en trozos al disco del teléfono (no cabe entero en memoria con muchas fotos y audios).
  async function respaldoArchivo(nombre, prog) {
    const C = window.Capacitor, P = C && C.Plugins, nat = !!(P && P.Filesystem && C.isNativePlatform && C.isNativePlatform());
    const ns = await all(), enc = new TextEncoder(), cen = [], web = []; let off = 0, cnt = 0, buf = [], bl = 0, primero = true;
    const flush = async (todo) => {
      if (!bl || (!todo && bl < 4e6)) return;
      const b = new Blob(buf); buf = []; bl = 0;
      if (!nat) { web.push(b); return; }
      const data = await b64(b);
      if (primero) { await P.Filesystem.writeFile({ path: nombre, data, directory: 'CACHE' }); primero = false; }
      else await P.Filesystem.appendFile({ path: nombre, data, directory: 'CACHE' });
    };
    const push = async (u) => { buf.push(u); bl += u.length; await flush(false); };
    const add = async (name, data) => {
      const nm = enc.encode(name), crc = crc32(data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + data.length; cnt++;
      await push(new Uint8Array(h.buffer)); await push(nm); await push(data);
    };
    const meta = [], filas = [['fecha', 'especie', 'estado', 'lat', 'lon', 'altura_m', 'texto', 'transcripciones', 'fotos', 'audios', 'foto_de'].join(',')];
    for (let k = 0; k < ns.length; k++) {
      const n = ns[k], m = Object.assign({}, n, { fotos: [], audios: [] });
      for (let i = 0; i < n.fotos.length; i++) { const f = `media/${n.id}_foto${i + 1}.jpg`; await add(f, await u8(n.fotos[i])); m.fotos.push(f); }
      for (let i = 0; i < (n.audios || []).length; i++) { const a = n.audios[i], f = `media/${n.id}_audio${i + 1}.wav`; await add(f, await u8(a.blob)); m.audios.push({ f, dur: a.dur, trans: a.trans || null }); }
      meta.push(m);
      filas.push([n.fecha, n.sp ? ((SP[n.sp] || {}).cientifico || n.sp) : 'Sin identificar', n.estado, n.lat, n.lon, n.alt == null ? '' : Math.round(n.alt), n.texto,
        (n.audios || []).map((a) => a.trans || '').join(' | '), m.fotos.join(' '), m.audios.map((a) => a.f).join(' '), n.de || ''].map(csv).join(','));
      if (prog) prog(k + 1, ns.length);
    }
    await add('notas.json', enc.encode(JSON.stringify({ app: 'Flora Nativa', version: 4, creado: new Date().toISOString(), notas: meta }, null, 1)));
    await add('notas.csv', enc.encode('\ufeff' + filas.join('\n')));
    let cl = 0; cen.forEach((x) => cl += x.length);
    for (const x of cen) await push(x);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, cnt, true); e.setUint16(10, cnt, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
    await push(new Uint8Array(e.buffer)); await flush(true);
    if (!nat) return { blob: new Blob(web, { type: 'application/zip' }), n: ns.length };
    const u = await P.Filesystem.getUri({ path: nombre, directory: 'CACHE' });
    let tel = false; // copia en el teléfono: Documentos › FloraNativa
    try { try { await P.Filesystem.mkdir({ path: 'FloraNativa', directory: 'DOCUMENTS', recursive: true }); } catch (e2) { }
      await P.Filesystem.copy({ from: nombre, directory: 'CACHE', to: 'FloraNativa/' + nombre, toDirectory: 'DOCUMENTS' }); tel = true; } catch (e3) { console.error(e3); }
    return { uri: u.uri, n: ns.length, tel };
  }
  async function enviarArchivo(uri, nombre, titulo) {
    const P = window.Capacitor.Plugins;
    try { await P.Share.share({ title: nombre, files: [uri], dialogTitle: titulo || 'Enviar a Drive' }); return true; }
    catch (e) { if (/cancel/i.test((e && e.message) || '')) return false; throw e; }
  }
  async function restaurar(file) {
    const z = unzip(await file.arrayBuffer());
    if (!z['notas.json']) throw new Error('El archivo no es un respaldo de esta app.');
    const J = JSON.parse(new TextDecoder().decode(z['notas.json'])); let k = 0;
    for (const m of J.notas) {
      if (await get(m.id)) continue;
      m.fotos = m.fotos.filter((f) => z[f]).map((f) => new Blob([z[f]], { type: 'image/jpeg' }));
      m.audios = m.audios.filter((a) => z[a.f]).map((a) => ({ blob: new Blob([z[a.f]], { type: 'audio/wav' }), dur: a.dur, trans: a.trans }));
      await put(m); k++;
    }
    return k;
  }
  // Fotos para compartir con otra persona: un solo archivo con las notas elegidas (sin la clave ni los ajustes).
  async function paquete(ids, de) {
    const files = [], meta = [];
    for (const id of ids) {
      const n = await get(id); if (!n) continue;
      const m = Object.assign({}, n, { fotos: [], audios: [], de: n.de || de || 'Otra persona' });
      for (let i = 0; i < n.fotos.length; i++) { const f = `media/${n.id}_foto${i + 1}.jpg`; files.push({ name: f, data: await u8(n.fotos[i]) }); m.fotos.push(f); }
      for (let i = 0; i < n.audios.length; i++) { const a = n.audios[i], f = `media/${n.id}_audio${i + 1}.wav`; files.push({ name: f, data: await u8(a.blob) }); m.audios.push({ f, dur: a.dur, trans: a.trans || null }); }
      meta.push(m);
    }
    files.unshift({ name: 'notas.json', data: new TextEncoder().encode(JSON.stringify({ app: 'Flora Nativa', version: 3, tipo: 'compartidas', creado: new Date().toISOString(), notas: meta }, null, 1)) });
    return zip(files);
  }
  // Importa fotos que te enviaron: quedan marcadas con el nombre de quien las mandó.
  async function importar(file, yo) {
    const z = unzip(await file.arrayBuffer());
    if (!z['notas.json']) throw new Error('El archivo no es de esta app.');
    const J = JSON.parse(new TextDecoder().decode(z['notas.json'])); let k = 0, fotos = 0; const de = new Set();
    for (const m of J.notas) {
      if (await get(m.id)) continue;
      m.fotos = m.fotos.filter((f) => z[f]).map((f) => new Blob([z[f]], { type: 'image/jpeg' }));
      m.audios = (m.audios || []).filter((a) => z[a.f]).map((a) => ({ blob: new Blob([z[a.f]], { type: 'audio/wav' }), dur: a.dur, trans: a.trans }));
      if (yo && m.de === yo) delete m.de; else m.de = m.de || 'Otra persona';
      m.importada = true; await put(m); k++; fotos += m.fotos.length; if (m.de) de.add(m.de);
    }
    return { k, fotos, de: [...de] };
  }

  // Ubicación guardada dentro de la foto (EXIF de JPEG). Se lee antes de achicarla, porque al achicar se pierde.
  async function gpsFoto(file) { return (await exifFoto(file)).gps; }
  // Fecha en que se tomó la foto (EXIF); si no trae, la fecha del archivo.
  async function fechaFoto(file) {
    const f = (await exifFoto(file)).fecha; if (f) return f;
    return file && file.lastModified ? new Date(file.lastModified).toISOString() : null;
  }
  async function exifFoto(file) {
    const R = { gps: null, fecha: null };
    try {
      const b = new DataView(await file.slice(0, 262144).arrayBuffer());
      if (b.getUint16(0) !== 0xFFD8) return R;
      let p = 2;
      while (p + 4 < b.byteLength) {
        const mk = b.getUint16(p), ln = b.getUint16(p + 2);
        if (mk === 0xFFE1 && b.getUint32(p + 4) === 0x45786966) {
          const t = p + 10, le = b.getUint16(t) === 0x4949, u16 = (o) => b.getUint16(t + o, le), u32 = (o) => b.getUint32(t + o, le);
          const ifd = (o) => { const n = u16(o), r = {}; for (let i = 0; i < n; i++) { const e = o + 2 + i * 12; r[u16(e)] = { ty: u16(e + 2), c: u32(e + 4), v: e + 8 }; } return r; };
          const I0 = ifd(u32(4));
          const asc = (en) => { if (!en || en.ty !== 2 || en.c < 19) return null; const o = en.c > 4 ? u32(en.v) : en.v; let x = ''; for (let k = 0; k < 19; k++) x += String.fromCharCode(b.getUint8(t + o + k)); const m = x.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/); if (!m || m[1] === '0000') return null; const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]); return isNaN(d) ? null : d.toISOString(); };
          try { const X = I0[0x8769] ? ifd(u32(I0[0x8769].v)) : {}; R.fecha = asc(X[0x9003]) || asc(X[0x9004]) || asc(I0[0x0132]); } catch (e) { }
          if (!I0[0x8825]) return R;
          const G = ifd(u32(I0[0x8825].v));
          const rat = (en) => { if (!en || en.ty !== 5 || en.c < 3) return null; const o = u32(en.v); const q = (k) => u32(o + k * 8) / (u32(o + k * 8 + 4) || 1); return q(0) + q(1) / 60 + q(2) / 3600; };
          const ref = (en) => en ? String.fromCharCode(b.getUint8(t + en.v)) : '';
          let la = rat(G[2]), lo = rat(G[4]); if (la == null || lo == null || (!la && !lo)) return R;
          if (ref(G[1]) === 'S') la = -la; if (ref(G[3]) === 'W') lo = -lo;
          R.gps = { lat: la, lon: lo, exif: true }; return R;
        }
        if ((mk & 0xFF00) !== 0xFF00) break; p += 2 + ln;
      }
    } catch (e) { }
    return R;
  }
  // Guardar y compartir (en el teléfono abre el menú de Android: WhatsApp, correo, Bluetooth, Drive…)
  async function compartir(blob, nombre, titulo) {
    const C = window.Capacitor, P = C && C.Plugins;
    if (P && P.Filesystem && P.Share && C.isNativePlatform && C.isNativePlatform()) {
      const data = await b64(blob);
      const w = await P.Filesystem.writeFile({ path: nombre, data, directory: 'CACHE' });
      await P.Share.share({ title: nombre, files: [w.uri], dialogTitle: titulo || 'Enviar a Drive' });
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- 5.8: compartir por partes (no llena la memoria) y recibir con «el más nuevo gana» ----------
  const nativo = () => { const C = window.Capacitor; return !!(C && C.Plugins && C.Plugins.Filesystem && C.isNativePlatform && C.isNativePlatform()); };
  // Escribe un .zip (sin compresión) por trozos: en el teléfono, al disco (CACHE); en el computador, en memoria.
  function zipDisco(nombre) {
    const P = window.Capacitor && window.Capacitor.Plugins, nat = nativo(), enc = new TextEncoder(), cen = [], web = [];
    let off = 0, cnt = 0, buf = [], bl = 0, primero = true;
    const flush = async (todo) => {
      if (!bl || (!todo && bl < 4e6)) return;
      const b = new Blob(buf); buf = []; bl = 0;
      if (!nat) { web.push(b); return; }
      const data = await b64(b);
      if (primero) { await P.Filesystem.writeFile({ path: nombre, data, directory: 'CACHE' }); primero = false; }
      else await P.Filesystem.appendFile({ path: nombre, data, directory: 'CACHE' });
    };
    const push = async (u) => { buf.push(u); bl += u.length; await flush(false); };
    return {
      async add(name, data) {
        const nm = enc.encode(name), crc = crc32(data), h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true);
        h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
        const c = new DataView(new ArrayBuffer(46));
        c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true);
        c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
        cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + data.length; cnt++;
        await push(new Uint8Array(h.buffer)); await push(nm); await push(data);
      },
      async cerrar() {
        let cl = 0; cen.forEach((x) => cl += x.length);
        for (const x of cen) await push(x);
        const e = new DataView(new ArrayBuffer(22));
        e.setUint32(0, 0x06054b50, true); e.setUint16(8, cnt, true); e.setUint16(10, cnt, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
        await push(new Uint8Array(e.buffer)); await flush(true);
        if (!nat) return { blob: new Blob(web, { type: 'application/zip' }) };
        return { uri: (await P.Filesystem.getUri({ path: nombre, directory: 'CACHE' })).uri };
      },
    };
  }
  const textoConAudio = (n) => [n.texto || '', ...(n.audios || []).map((a) => a.trans && a.trans !== '(sin voz)' ? a.trans : '')].map((x) => x.trim()).filter(Boolean).join('\n');
  // Paquete para otra persona: fotos + notas escritas (el audio va ya escrito). opciones.tipo: 'compartidas' | 'cambios'
  async function paqueteArchivo(notas, opciones, prog) {
    const o = opciones || {}, Z = zipDisco(o.nombre || 'flora.zip'), meta = [];
    for (let k = 0; k < notas.length; k++) {
      const n = notas[k], m = Object.assign({}, n, { fotos: [], audios: [] });
      if (o.tipo === 'compartidas') { m.de = n.de || o.de || 'Otra persona'; m.texto = textoConAudio(n); }
      for (let i = 0; i < (n.fotos || []).length; i++) { const f = `media/${n.id}_foto${i + 1}.jpg`; await Z.add(f, await u8(n.fotos[i])); m.fotos.push(f); }
      if (o.tipo !== 'compartidas') for (let i = 0; i < (n.audios || []).length; i++) { const a = n.audios[i]; if (!a.blob) continue; const f = `media/${n.id}_audio${i + 1}.wav`; await Z.add(f, await u8(a.blob)); m.audios.push({ f, dur: a.dur, trans: a.trans || null, t: a.t }); }
      meta.push(m); if (prog) prog(k + 1, notas.length);
    }
    const J = { app: 'Flora Nativa', version: 5, tipo: o.tipo || 'compartidas', de: o.de || null, creado: new Date().toISOString(), notas: meta };
    if (o.tipo === 'cambios') J.borradas = borradas().filter((b) => !o.desde || b.t > o.desde);
    await Z.add('notas.json', new TextEncoder().encode(JSON.stringify(J, null, 1)));
    return await Z.cerrar();
  }
  const pesoNotas = (notas) => notas.reduce((a, n) => a + (n.fotos || []).reduce((b, f) => b + (f.size || 0), 0), 0);
  // Lee un archivo recibido (zip de esta app) y dice qué trae, sin guardar nada todavía.
  function unzipVista(buf) {
    const v = new DataView(buf), out = {}, dec = new TextDecoder(); let p = 0;
    while (p + 30 <= buf.byteLength && v.getUint32(p, true) === 0x04034b50) {
      const sz = v.getUint32(p + 18, true), nl = v.getUint16(p + 26, true), xl = v.getUint16(p + 28, true);
      const name = dec.decode(new Uint8Array(buf, p + 30, nl)); const s = p + 30 + nl + xl;
      out[name] = new Uint8Array(buf, s, sz); p = s + sz;
    }
    return out;
  }
  async function leerRecibido(buf, yo) {
    const z = unzipVista(buf);
    if (!z['notas.json']) throw new Error('Ese archivo no es de Flora Nativa.');
    const J = JSON.parse(new TextDecoder().decode(z['notas.json'])), tipo = J.tipo || 'respaldo';
    const R = { z, J, tipo, nuevas: 0, cambiadas: 0, iguales: 0, borrar: 0, fotos: 0, especies: new Set(), de: new Set() };
    for (const m of J.notas || []) {
      const ya = await get(m.id);
      if (!ya) R.nuevas++; else if ((m.mod || 0) > (ya.mod || 0)) R.cambiadas++; else { R.iguales++; continue; }
      R.fotos += (m.fotos || []).filter((f) => z[f]).length; if (m.sp) R.especies.add(m.sp);
      const d = tipo === 'compartidas' ? (m.de || J.de) : m.de; if (d && d !== yo) R.de.add(d);
    }
    for (const b of J.borradas || []) { const ya = await get(b.id); if (ya && (ya.mod || 0) <= b.t) R.borrar++; }
    return R;
  }
  async function aplicarRecibido(R, yo) {
    const { z, J, tipo } = R; let k = 0;
    for (const m of J.notas || []) {
      const ya = await get(m.id);
      if (ya && (m.mod || 0) <= (ya.mod || 0)) continue;
      m.fotos = (m.fotos || []).filter((f) => z[f]).map((f) => new Blob([z[f]], { type: 'image/jpeg' }));
      m.audios = (m.audios || []).filter((a) => a.f && z[a.f]).map((a) => ({ blob: new Blob([z[a.f]], { type: 'audio/wav' }), dur: a.dur, trans: a.trans, t: a.t }));
      if (ya && !m.audios.length && (ya.audios || []).length && tipo !== 'compartidas') m.audios = ya.audios;
      if (tipo === 'compartidas') { m.de = m.de || J.de || 'Otra persona'; if (yo && m.de === yo) delete m.de; m.importada = true; }
      if (!m.mod) m.mod = Date.now();
      await put(m, true); k++;
    }
    for (const b of J.borradas || []) { const ya = await get(b.id); if (ya && (ya.mod || 0) <= b.t) { await tx('readwrite', (s) => s.delete(b.id)); k++; } }
    avisa();
    return k;
  }
  async function enviarArchivoCompartir(r, nombre, titulo) {
    if (r.blob && window.showSaveFilePicker) {
      try { const h = await window.showSaveFilePicker({ suggestedName: nombre, types: [{ description: 'Archivo de Flora Nativa', accept: { 'application/zip': ['.zip'] } }] }); const w = await h.createWritable(); await w.write(r.blob); await w.close(); return true; }
      catch (e) { if (e && e.name === 'AbortError') return false; }
    }
    if (r.blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(r.blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); return true; }
    return enviarArchivo(r.uri, nombre, titulo);
  }

  // ---------- 5.8: reconocer con Gemini cuando hay señal (con la clave del usuario) ----------
  const MODELOS_V = ['gemini-flash-latest', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-flash-lite-latest'];
  async function identificar(blobs, ctx) {
    const key = clave(); if (!key || !navigator.onLine || !blobs.length) return null;
    const parts = [];
    for (const b of blobs.slice(0, 4)) { const c = await achicar(b, 1024); parts.push({ inlineData: { mimeType: 'image/jpeg', data: await b64(c) } }); }
    const c = ctx || {};
    parts.push({ text: 'Eres botánico experto en la flora de Chile (nativa, endémica e introducida, incluidas plantas de jardín). Identifica la planta de estas fotos (son de la misma planta' + (c.partes ? ': ' + c.partes : '') + ').' +
      (c.lugar ? ' Lugar: ' + c.lugar + '.' : '') + (c.mes ? ' Mes: ' + c.mes + '.' : '') +
      ' Responde SOLO con JSON: {"especies":[{"cientifico":"Género especie","comun":"nombre común en Chile","seguridad":"alta|media|baja"}]} con 1 a 3 especies, la más probable primero. Si solo sabes el género, escribe solo el género.' });
    let ultimo = '';
    for (const m of MODELOS_V) {
      let r, j;
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 45000);
        r = await webFetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', {
          method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }) });
        clearTimeout(t); j = await r.json().catch(() => ({}));
      } catch (e) { throw new Error('Sin conexión'); }
      if (r.ok) {
        const txt = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((p) => p.text || '').join('');
        try { const o = JSON.parse(txt.replace(/^```(json)?|```$/g, '').trim()); return (o.especies || []).filter((x) => x && x.cientifico).slice(0, 3); } catch (e) { ultimo = 'respuesta rara'; continue; }
      }
      ultimo = (j.error && j.error.message) || ('Error ' + r.status);
      if (r.status === 401 || r.status === 403 || (r.status === 400 && /api key/i.test(ultimo))) throw new Error('La clave no es válida');
    }
    throw new Error(/quota|429/i.test(ultimo) ? 'Se acabó la cuota gratis de hoy' : 'Google no respondió');
  }

  return { identificar, zipDisco, paqueteArchivo, pesoNotas, leerRecibido, aplicarRecibido, enviarArchivoCompartir, textoConAudio, llamar, all, get, put, del, nuevo, gps, gpsError, gpsFoto, fechaFoto, grabadora, achicar, transcribir, probarClave, clave, pendientes, respaldo, respaldoArchivo, enviarArchivo, restaurar, compartir, paquete, importar, cfg, setCfg };
})();
