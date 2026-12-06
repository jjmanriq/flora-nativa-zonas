// Ecosistema por GPS o por un toque en el mapa de Chile (pisos de vegetación de Luebert y Pliscoff 2017, sin señal).
// window.PISOS = { n: [nombre del piso], f: [formación], P: [[piso, x0, y0, x1, y1, [anillo], ...]] } con coordenadas en milésimas de grado.
(function () {
  const W = window;
  // Formación → ambientes que usa el filtro de especies.
  function ambDe(form, nombre) {
    const s = (form + ' ' + nombre).toLowerCase();
    if (/turbera|humedal/.test(s)) return ['humedal'];
    if (/sin vegetación/.test(s)) return [];
    if (/desiert|desértic|efímero|duna/.test(s)) return ['desierto'];
    if (/herbazal de altitud|matorral bajo de altitud|altitud|andino de/.test(s) && !/^bosque/.test(s)) return ['altura'];
    if (/^bosque|bosque/.test(form.toLowerCase())) return ['bosque'];
    if (/estepa|herbazal|pastizal/.test(s)) return ['estepa'];
    if (/matorral/.test(s)) return ['matorral'];
    return [];
  }
  // Nombre simple para la persona (lo técnico va debajo).
  function simple(form) {
    const f = form.toLowerCase();
    const T = [
      [/bosque caducifolio/, 'Bosque que bota sus hojas en otoño'], [/bosque siempreverde/, 'Bosque siempreverde'],
      [/bosque laurifolio/, 'Bosque de hojas anchas y brillantes'], [/bosque escler[oó]filo/, 'Bosque de hojas duras (zona central)'],
      [/bosque espinoso/, 'Bosque de espinos'], [/bosque resinoso|conífera/, 'Bosque de coníferas'], [/turbera/, 'Turbera'],
      [/matorral desértico|matorral bajo desértico/, 'Matorral del desierto'], [/desiert/, 'Desierto'],
      [/herbazal de altitud|matorral bajo de altitud/, 'Alta montaña'], [/matorral bajo templado/, 'Matorral bajo y estepa fría'],
      [/matorral arborescente/, 'Matorral alto'], [/matorral escler[oó]filo/, 'Matorral de hojas duras (zona central)'], [/matorral espinoso/, 'Matorral de espinos'], [/herbazal efímero/, 'Desierto florido (hierbas que brotan con lluvia)'], [/duna/, 'Dunas'], [/sin vegetación/, 'Roca, hielo o arena sin plantas'], [/matorral caducifolio/, 'Matorral que bota sus hojas'], [/matorral siempreverde/, 'Matorral siempreverde'], [/matorral/, 'Matorral'], [/herbazal|estepa/, 'Estepa o pradera'], [/bosque/, 'Bosque']
    ];
    for (const [re, n] of T) if (re.test(f)) return n;
    return form;
  }
  function enAnillo(x, y, r) {
    let d = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
    }
    return d;
  }
  function pisoEn(lat, lon) {
    const P = W.PISOS; if (!P) return -1;
    const x = Math.round(lon * 1000), y = Math.round(lat * 1000);
    for (const p of P.P) {
      if (x < p[1] || x > p[3] || y < p[2] || y > p[4]) continue;
      let dentro = false; for (let k = 5; k < p.length; k++) if (enAnillo(x, y, p[k])) dentro = !dentro;
      if (dentro) return p[0];
    }
    return -1;
  }
  // Ecosistema en el punto y alrededor (~2 km): en los bordes no se descarta nada de golpe.
  W.ecosistema = function (lat, lon, alt) {
    const P = W.PISOS, r = { amb: [], txt: '', piso: null };
    if (!P) { const e = W.estimarAmbiente(lat, lon, alt); e.zona = W.zonaAprox(lat, lon, alt); return e; }
    const ids = new Set(); const d = 0.02;
    [[0, 0], [d, 0], [-d, 0], [0, d], [0, -d], [d, d], [-d, -d], [d, -d], [-d, d]].forEach(([a, b]) => { const i = pisoEn(lat + a, lon + b / Math.cos(lat * Math.PI / 180)); if (i >= 0) ids.add(i); });
    const c = pisoEn(lat, lon);
    if (c < 0 && !ids.size) { const e = W.estimarAmbiente(lat, lon, alt); e.txt = 'Fuera del mapa de ecosistemas (mar, hielo o fuera de Chile). ' + e.txt; e.zona = W.zonaAprox(lat, lon, alt); return e; }
    const main = c >= 0 ? c : [...ids][0];
    ids.forEach((i) => ambDe(P.f[i], P.n[i]).forEach((a) => { if (!r.amb.includes(a)) r.amb.push(a); }));
    if (alt != null && alt > 0) { const lim = lat > -30 ? 3200 : lat > -36 ? 2400 : lat > -42 ? 1700 : 1100; if (alt > lim && !r.amb.includes('altura')) r.amb.push('altura'); }
    const dc = W.distCostaChile ? W.distCostaChile(lat, lon) : null; if (dc != null && dc < 1.5) r.amb.push('costa');
    r.piso = { n: P.n[main], f: P.f[main], s: simple(P.f[main]) };
    r.zona = (W.PISO_ZONA && W.PISO_ZONA[main]) || W.zonaAprox(lat, lon, alt);
    r.txt = `${r.piso.s}.`;
    return r;
  };

  // ---------- Mapa dibujado en canvas, con zoom de dos dedos y toque para ubicarse ----------
  const COL = { bosque: '#cfdcc3', matorral: '#e3dcc0', estepa: '#ece4cb', desierto: '#f1e6d2', altura: '#e4e1dc', humedal: '#cbdcd6', '': '#ebe7dd' };
  const K = Math.cos(37 * Math.PI / 180);
  W.MapaEco = function (cv, onPick) {
    const P = W.PISOS, ctx = cv.getContext('2d'), dpr = W.devicePixelRatio || 1;
    let cx = -71.5, cy = -38, sc = 0, pin = null, marcas = [], grupos = [], marcaSel = -1, alMarca = null, fill = P ? P.f.map((f, i) => COL[(ambDe(f, P.n[i])[0]) || '']) : [];
    const size = () => { const r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; if (!sc) sc = cv.height / 39; draw(); };
    const toPx = (lon, lat) => [(lon - cx) * K * sc + cv.width / 2, (cy - lat) * sc + cv.height / 2];
    const toLL = (px, py) => [cy - (py - cv.height / 2) / sc, cx + (px - cv.width / 2) / (K * sc)];
    function draw() {
      ctx.fillStyle = '#dde8ee'; ctx.fillRect(0, 0, cv.width, cv.height);
      if (P) {
        const [la1, lo0] = toLL(0, 0), [la0, lo1] = toLL(cv.width, cv.height);
        const vb = [lo0 * 1000, la0 * 1000, lo1 * 1000, la1 * 1000], step = Math.max(2, Math.floor(1200 / sc)) * 2;
        ctx.lineWidth = Math.max(0.5, dpr * 0.6); ctx.strokeStyle = 'rgba(80,80,70,.35)';
        for (const p of P.P) {
          if (p[3] < vb[0] || p[1] > vb[2] || p[4] < vb[1] || p[2] > vb[3]) continue;
          ctx.beginPath();
          for (let k = 5; k < p.length; k++) {
            const r = p[k], st = r.length > 40 ? step : 2;
            for (let i = 0; i < r.length; i += st) { const [x, y] = toPx(r[i] / 1000, r[i + 1] / 1000); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.closePath();
          }
          ctx.fillStyle = fill[p[0]]; ctx.fill('evenodd'); if (sc > 60) ctx.stroke();
        }
      }
      // lugares
      // Nombres según el zoom: ciudades siempre; pueblos, lagos y volcanes al acercar; estancias, cerros, ríos y puentes al acercar más.
      ctx.font = `${13 * dpr}px 'Atkinson Hyperlegible Next', sans-serif`; ctx.textBaseline = 'middle';
      const grados = cv.height / sc, maxP = grados > 8 ? 1 : grados > 2 ? 2 : 3, puestos = [];
      for (const [n, la, lo, pr] of W.LUG_MAPA || W.LUGARES || []) {
        if ((pr || 1) > maxP) continue;
        const [x, y] = toPx(lo, la); if (x < 0 || y < 0 || x > cv.width || y > cv.height) continue;
        const w0 = ctx.measureText(n).width + 14 * dpr;
        if (puestos.length > 70 || puestos.some(([a, b, w]) => x < a + w && a < x + w0 && Math.abs(b - y) < 20 * dpr)) continue;
        puestos.push([x, y, w0]); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x, y, 2.5 * dpr, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; const w = ctx.measureText(n).width;
        ctx.fillRect(x + 5 * dpr, y - 8 * dpr, w + 6 * dpr, 16 * dpr); ctx.fillStyle = '#111'; ctx.fillText(n, x + 8 * dpr, y);
      }
      // marcas numeradas (Mis especies): las que se tocan en pantalla se juntan en una sola
      grupos = [];
      marcas.forEach((m, i) => {
        const [x, y] = toPx(m.lon, m.lat), g = grupos.find((q) => Math.hypot(q.x - x, q.y - y) < 36 * dpr);
        if (g) g.ix.push(i); else grupos.push({ x, y, ix: [i] });
      });
      grupos.forEach((g) => {
        const M = g.ix.map((i) => marcas[i]), sel = g.ix.includes(marcaSel);
        g.t = M.every((m) => m.k) ? String(new Set([].concat(...M.map((m) => m.k))).size) : M.map((m) => m.n).join(',');
        const r = (sel ? 21 : 18) * dpr + Math.max(0, g.t.length - 2) * 5 * dpr;
        ctx.beginPath(); ctx.arc(g.x, g.y, r, 0, 7); ctx.fillStyle = sel ? '#fff' : '#111'; ctx.fill();
        ctx.lineWidth = 3 * dpr; ctx.strokeStyle = sel ? '#111' : '#fff'; ctx.stroke();
        ctx.fillStyle = sel ? '#111' : '#fff'; ctx.font = `800 ${(g.t.length > 3 ? 14 : 18) * dpr}px 'Atkinson Hyperlegible Next', sans-serif`; ctx.textAlign = 'center';
        ctx.fillText(g.t, g.x, g.y + dpr); ctx.textAlign = 'start';
      });
      if (pin) {
        const [x, y] = toPx(pin[1], pin[0]); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x, y - 14 * dpr, 9 * dpr, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 14 * dpr, 3.5 * dpr, 0, 7); ctx.fill();
      }
    }
    // gestos
    const pts = new Map(); let start = null, moved = false, d0 = 0, s0 = 0, lastTap = 0;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false; start = [e.clientX, e.clientY, cx, cy];
      if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); s0 = sc; } });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, s0 * d / d0 / sc); moved = true; return; }
      const dx = e.clientX - start[0], dy = e.clientY - start[1]; if (Math.hypot(dx, dy) > 6) moved = true;
      if (moved) { cx = start[2] - dx * dpr / (K * sc); cy = start[3] + dy * dpr / sc; draw(); }
    });
    const up = (e) => {
      const was = pts.size; pts.delete(e.pointerId);
      if (was === 1 && !moved) {
        const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * dpr, py = (e.clientY - r.top) * dpr, now = Date.now();
        if (now - lastTap < 300) { zoomAt(e.clientX, e.clientY, 2.5); lastTap = 0; return; }
        lastTap = now;
        if (alMarca) { // con marcas: tocar una marca la elige; tocar fuera no hace nada
          let best = null, bd = 32 * dpr;
          grupos.forEach((g) => { const d = Math.hypot(g.x - px, g.y - py); if (d < bd) { bd = d; best = g; } });
          if (best) { marcaSel = best.ix[0]; draw(); alMarca(best.ix); }
          return;
        }
        const [la, lo] = toLL(px, py); pin = [la, lo]; draw(); onPick(la, lo);
      }
      if (pts.size === 1) { const v = [...pts.values()][0]; start = [v[0], v[1], cx, cy]; }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function zoomAt(clx, cly, f) {
      const r = cv.getBoundingClientRect(), px = (clx - r.left) * dpr, py = (cly - r.top) * dpr, [la, lo] = toLL(px, py);
      sc = Math.max(cv.height / 45, Math.min(sc * f, cv.height * 20)); const [la2, lo2] = toLL(px, py); cx += lo - lo2; cy += la - la2; draw();
    }
    size(); W.addEventListener('resize', size);
    return {
      zoom: (f) => { const r = cv.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, f); },
      ir: (la, lo, z) => { cx = lo; cy = la; sc = cv.height * (z || 1.2); pin = [la, lo]; draw(); onPick(la, lo); },
      ver: (la, lo, z) => { cx = lo; cy = la; sc = cv.height * (z || 1.2); pin = [la, lo]; draw(); },
      pin: (la, lo) => { pin = [la, lo]; draw(); },
      // Muestra marcas [{lat, lon, n}] y encuadra todas; cb(i) al tocar una.
      marcas: (L, cb) => {
        marcas = L; alMarca = cb; marcaSel = -1; pin = null; if (!L.length) { draw(); return; }
        const la = L.map((m) => m.lat), lo = L.map((m) => m.lon);
        const a0 = Math.min(...la), a1 = Math.max(...la), o0 = Math.min(...lo), o1 = Math.max(...lo);
        cy = (a0 + a1) / 2; cx = (o0 + o1) / 2;
        const sH = cv.height * 0.7 / Math.max(a1 - a0, 0.004), sW = cv.width * 0.7 / Math.max((o1 - o0) * K, 0.004);
        sc = Math.max(cv.height / 45, Math.min(sH, sW, cv.height * 20)); draw();
      },
      elegir: (i) => { marcaSel = i; if (marcas[i]) { cx = marcas[i].lon; cy = marcas[i].lat; } draw(); }
    };
  };
})();
