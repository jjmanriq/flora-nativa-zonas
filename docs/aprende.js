// La app aprende de las fotos que el usuario confirma («Es esta» o eligiendo la especie en la nota).
// Sin señal: cada foto confirmada se guarda como ejemplo (un vector de 1280 números) en el teléfono
// y, cuando una foto nueva se parece mucho a un ejemplo, esa especie sube en los resultados.
window.APRENDE = (function () {
  const TAU = 0.65, K = 10;          // desde qué parecido ayuda y cuánto (probado con fotos apartadas: no empeora a las demás especies)
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((ok, ko) => {
      const r = indexedDB.open('flora-aprende', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('ej', { keyPath: 'k' });
      r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((ok, ko) => {
      const t = d.transaction('ej', mode), s = t.objectStore('ej'); let res;
      const r = fn(s); if (r) r.onsuccess = () => { res = r.result; };
      t.oncomplete = () => ok(res); t.onerror = () => ko(t.error);
    });
  }
  // Firma del motor: si cambia el motor (app nueva), los ejemplos se recalculan solos.
  const firma = () => { const M = window.RECOW || {}; return (M.v || '') + ':' + (M.sps ? M.sps.length : 0) + ':' + (M.b ? M.b.slice(0, 4).join(',') : ''); };
  function media(vs) {
    const d = vs[0].length, m = new Float32Array(d);
    for (const v of vs) for (let j = 0; j < d; j++) m[j] += v[j];
    let n = 0; for (let j = 0; j < d; j++) n += m[j] * m[j]; n = Math.sqrt(n) || 1;
    for (let j = 0; j < d; j++) m[j] /= n; return m;
  }
  let EJ = null;                      // [{k, sp, e}] en memoria
  async function cargar() { if (!EJ) { try { EJ = (await tx('readonly', (s) => s.getAll())) || []; } catch (e) { EJ = []; } } return EJ; }

  // Recorre las notas confirmadas y calcula los ejemplos que falten. Una foto a la vez, sin apurar al teléfono.
  let corriendo = false, otra = false;
  async function sync() {
    if (corriendo) { otra = true; return; }
    corriendo = true;
    try {
      do {
        otra = false;
        const f = firma(), ej = await cargar(), porK = new Map(ej.map((x) => [x.k, x]));
        const notas = await NOTAS.all(), vivos = new Set();
        for (const n of notas) {
          if (!n.sp || n.estado !== 'visto' || !n.fotos || !n.fotos.length || !(window.SP && SP[n.sp])) continue;
          for (let i = 0; i < n.fotos.length && i < 6; i++) {
            const k = n.id + ':' + i; vivos.add(k);
            const x = porK.get(k);
            if (x && x.f === f) { if (x.sp !== n.sp) { x.sp = n.sp; await tx('readwrite', (s) => s.put(x)); } continue; }
            try {
              const cv = await RECO.abrirFoto(n.fotos[i]);
              const e = media(await RECO.embedImg(cv, true));
              const nx = { k, sp: n.sp, f, e };
              await tx('readwrite', (s) => s.put(nx));
              if (x) Object.assign(x, nx); else { ej.push(nx); porK.set(k, nx); }
            } catch (err) { console.warn('aprende', err && err.message); }
            await new Promise((ok) => setTimeout(ok, 400));
          }
        }
        for (const x of ej.slice()) if (!vivos.has(x.k)) { await tx('readwrite', (s) => s.delete(x.k)); ej.splice(ej.indexOf(x), 1); }
      } while (otra);
    } catch (e) { console.warn('aprende sync', e && e.message); }
    corriendo = false;
  }
  let tmr = null;
  const pronto = (ms) => { clearTimeout(tmr); tmr = setTimeout(sync, ms || 3000); };

  // Ajusta el orden de RECO.rank con los ejemplos propios. fotos = [[vistas de foto 1], [vistas de foto 2], …]
  function ajustar(pred, fotos) {
    const f = firma(), ej = (EJ || []).filter((x) => x.f === f);
    if (!pred || !ej.length || !fotos || !fotos.length) return pred;
    const qs = fotos.map(media), best = {};
    for (const q of qs) {
      const m = {};
      for (const x of ej) { let s = 0; const e = x.e; for (let j = 0; j < q.length; j++) s += q[j] * e[j]; if (!(s <= (m[x.sp] || -1))) m[x.sp] = s; }
      for (const sp in m) best[sp] = (best[sp] || 0) + m[sp] / qs.length;
    }
    let t = 0; const p0 = pred[0].p;
    // Muy parecida a una foto que confirmaste: sube al menos junto a la primera, aunque el motor la tuviera muy abajo.
    const out = pred.map((r) => { const s = best[r.sp]; let p = s > TAU ? r.p * Math.exp(K * (s - TAU) + (s > 0.85 ? 30 * (s - 0.85) : 0)) : r.p; if (s > 0.85) p = Math.max(p, p0 * Math.min(1.2, (s - 0.85) / 0.12)); t += p; return { sp: r.sp, p, propia: s > TAU ? s : 0 }; });
    out.forEach((r) => r.p /= t);
    return out.sort((a, b) => b.p - a.p);
  }
  const cuantos = () => (EJ || []).filter((x) => x.f === firma()).length;

  // Arranque: carga los ejemplos y revisa las notas cuando el teléfono está tranquilo.
  cargar(); setTimeout(() => pronto(1), 8000);
  return { sync, pronto, ajustar, cuantos, TAU, K };
})();
