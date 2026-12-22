// Reconocimiento por foto sin señal: MobileNetV2 (embedding 1280-d) + vecinos más cercanos.
window.RECO = (function () {
  let model = null;
  const NODE = 'module_apply_default/MobilenetV2/Logits/AvgPool';
  // En algunos teléfonos la GPU (WebGL) falla o da números inválidos: se prueba y, si falla, se usa el procesador.
  function sano(a) { let n = 0; for (const v of a) { if (!isFinite(v)) return false; n += v * v; } return n > 1e-6; }
  async function probar() {
    const c = document.createElement('canvas'); c.width = c.height = 224;
    const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 224, 224);
    g.addColorStop(0, '#2d6a2d'); g.addColorStop(1, '#e8d36a'); x.fillStyle = g; x.fillRect(0, 0, 224, 224);
    const t = tf.tidy(() => tf.browser.fromPixels(c).toFloat().div(255).expandDims(0));
    const e = model.execute({ images: t }, NODE); const a = await e.data(); tf.dispose([t, e]); return sano(a);
  }
  async function cargarEn(backend) {
    if (!(await tf.setBackend(backend))) throw new Error('sin ' + backend);
    await tf.ready();
    if (backend === 'webgl' && !tf.env().getBool('WEBGL_RENDER_FLOAT32_CAPABLE')) throw new Error('webgl sin float32');
    model = await tf.loadGraphModel(window.MODEL_URL || 'model/model.json');
    if (!(await probar())) { model.dispose(); model = null; throw new Error('resultado inválido en ' + backend); }
  }
  let cargando = null;
  async function load() {
    if (model) return;
    if (!cargando) cargando = (async () => {
      try { await cargarEn('webgl'); } catch (e) { console.warn('reco webgl', e && e.message); model = null; await cargarEn('cpu'); }
      window.RECO_BACKEND = tf.getBackend();
    })().catch((e) => { cargando = null; throw e; });
    return cargando;
  }
  // Abre la foto (cámara o galería), respeta la orientación y la achica a 1024 px para no agotar la memoria.
  async function abrirFoto(file) {
    let src = null;
    try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { src = null; }
    if (!src) {
      const url = URL.createObjectURL(file);
      try { src = await new Promise((ok, mal) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => mal(new Error('foto ilegible')); im.src = url; }); }
      finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
    }
    const W = src.naturalWidth || src.width, H = src.naturalHeight || src.height;
    if (!W || !H) throw new Error('foto vacía');
    const k = Math.min(1, 1024 / Math.max(W, H));
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    if (src.close) src.close();
    return c;
  }
  function canvasFrom(img, sx, sy, s, flip) {
    const c = document.createElement('canvas'); c.width = c.height = 224;
    const x = c.getContext('2d');
    if (flip) { x.translate(224, 0); x.scale(-1, 1); }
    x.drawImage(img, sx, sy, s, s, 0, 0, 224, 224); return c;
  }
  function crops(img, many) {
    const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, m = Math.min(W, H);
    const cx = (W - m) / 2, cy = (H - m) / 2, out = [canvasFrom(img, cx, cy, m, false), canvasFrom(img, cx, cy, m, true)];
    if (many) {
      const s = m * 0.75;
      out.push(canvasFrom(img, cx, cy, s), canvasFrom(img, cx + m - s, cy, s), canvasFrom(img, cx, cy + m - s, s),
        canvasFrom(img, cx + m - s, cy + m - s, s), canvasFrom(img, cx + (m - s) / 2, cy + (m - s) / 2, s));
    }
    return out;
  }
  async function embedImg(img, many) {
    await load();
    const cs = crops(img, many);
    const t = tf.tidy(() => tf.stack(cs.map(c => tf.browser.fromPixels(c))).toFloat().div(255));
    const e = model.execute({ images: t }, NODE);
    const n = tf.tidy(() => { const r = e.reshape([cs.length, -1]); return r.div(r.norm('euclidean', 1, true)); });
    const a = await n.array(); tf.dispose([t, e, n]); return a;
  }
  // Clasificador lineal entrenado con fotos de iNaturalist (ver emb/). Devuelve [{sp, p}] ordenado.
  // Pesos guardados en 8 bits (base64) con una escala por especie: se reconstruyen una sola vez.
  function pesos(M) {
    M = M || window.RECOW; if (M.W) return M;
    const bin = atob(M.q), n = M.sps.length, d = M.d, W = new Array(n);
    for (let k = 0; k < n; k++) { const w = new Float32Array(d), s = M.sc[k]; for (let j = 0; j < d; j++) { let v = bin.charCodeAt(k * d + j); if (v > 127) v -= 256; w[j] = v * s; } W[k] = w; }
    M.W = W;
    if (M.h) { // 5.8: capa intermedia (M.h neuronas): h = relu(W1·q + b1), luego W·h
      const b1 = atob(M.q1), H = M.h, W1 = new Array(H);
      for (let k = 0; k < H; k++) { const w = new Float32Array(M.d1), s = M.sc1[k]; for (let j = 0; j < M.d1; j++) { let v = b1.charCodeAt(k * M.d1 + j); if (v > 127) v -= 256; w[j] = v * s; } W1[k] = w; }
      M.W1 = W1;
    }
    return M;
  }
  function oculta(M, q) {
    if (!M.W1) return q;
    const h = new Float32Array(M.h);
    for (let k = 0; k < M.h; k++) { const w = M.W1[k]; let s = M.b1[k]; for (let j = 0; j < q.length; j++) s += w[j] * q[j]; h[k] = s > 0 ? s : 0; }
    return h;
  }
  function probs(M, qs) {
    const P = M.sps.map(() => 0);
    for (const q0 of qs) {
      const q = oculta(M, q0);
      const z = M.W.map((w, k) => { let s = M.b[k]; for (let j = 0; j < q.length; j++) s += w[j] * q[j]; return s; });
      const mx = Math.max(...z), e = z.map(v => Math.exp(v - mx)), t = e.reduce((x, y) => x + y, 0);
      e.forEach((v, k) => P[k] += v / t / qs.length);
    }
    return P;
  }
  // Varias fotos de la misma planta (flor, hoja, fruto…): cada foto vota y se multiplican, así sube la especie que calza
  // con todas, no la que calza muy bien con una sola. Probado con pares de fotos apartadas: 79 de 100 a la primera,
  // contra 73 promediando y 57 con una sola foto. pesoOrg: cuánto pesa cada parte de la planta.
  const PESO = { flor: 1, fruto: 1, hoja: 1, espinas: 1, tronco: 0.8, porte: 0.8 };
  function junta(M, grupos, orgs) {
    const K = M.sps.length, L = new Float64Array(K);
    grupos.forEach((qs, g) => {
      const P = probs(M, qs), w = PESO[(orgs || [])[g]] || 1;
      for (let k = 0; k < K; k++) L[k] += w * Math.log(P[k] + 1e-6);
    });
    const mx = Math.max(...L); let t = 0; const out = Array.from(L, (v) => { const e = Math.exp(v - mx); t += e; return e; });
    return out.map((v) => v / t);
  }
  // Dos cabezas: una solo con plantas silvestres (RECON) y otra con todas (RECOW). Las silvestres salen de la primera;
  // las de jardín, de la segunda. pi: cuánto pesan las de jardín según dónde estás (ciudad > 1, campo < 1).
  function rank(qs, pi, orgs) {
    const grupos = typeof qs[0][0] === 'number' ? [qs] : qs;
    const M = pesos(), Pj = junta(M, grupos, orgs);
    if (!window.RECON) return M.sps.map((sp, k) => ({ sp, p: Pj[k] })).sort((a, b) => b.p - a.p);
    const N = pesos(window.RECON), Pn = junta(N, grupos, orgs), nat = new Set(N.sps);
    let mv = 0; M.sps.forEach((sp, k) => { if (!nat.has(sp)) mv += Pj[k]; });
    const f = pi == null ? 0.35 : pi, mv2 = mv * f / (mv * f + (1 - mv));
    const out = N.sps.map((sp, k) => ({ sp, p: Pn[k] * (1 - mv2) }));
    M.sps.forEach((sp, k) => { if (!nat.has(sp)) out.push({ sp, p: mv > 0 ? Pj[k] / mv * mv2 : 0 }); });
    return out.sort((a, b) => b.p - a.p);
  }
  async function identify(img) { return rank(await embedImg(img, false)); }
  return { load, embedImg, rank, identify, abrirFoto };
})();
