// Lee el color de la flor en la foto (sin señal). Devuelve 'rojo', 'naranja', 'amarillo', 'azul', 'rosado' o null si no se ve claro.
// Solo cuenta colores vivos: el verde de las hojas, la tierra y el cielo pálido no cuentan. El blanco no se lee (se confunde con brillos y cielo).
window.COLORFOTO = (function () {
  const VEC = { rojo: ['rosado', 'naranja'], rosado: ['rojo', 'azul'], azul: ['rosado'], naranja: ['amarillo', 'rojo'], amarillo: ['naranja'] };
  function detectar(src) {
    try {
      const N = 96, c = document.createElement('canvas'); c.width = c.height = N;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, N, N);
      const d = x.getImageData(0, 0, N, N).data, f = { rojo: 0, naranja: 0, amarillo: 0, azul: 0, rosado: 0 }; let W = 0;
      for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        const yy = Math.floor(p / N), xx = p % N, w = Math.abs(yy - 48) < 30 && Math.abs(xx - 48) < 30 ? 2 : 1; W += w;
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn;
        const v = mx, s = mx > 0 ? dl / mx : 0;
        if (s <= 0.4 || v <= 0.3 || dl < 1e-6) continue;
        let h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; h *= 60; if (h < 0) h += 360;
        if (s > 0.55 && v > 0.35 && (h >= 345 || h < 18)) f.rojo += w;
        else if (s > 0.7 && v > 0.65 && h >= 18 && h < 38) f.naranja += w;
        else if (s > 0.7 && v > 0.55 && h >= 38 && h < 55) f.amarillo += w;
        else if (s > 0.45 && h >= 215 && h < 285) f.azul += w;
        else if (h >= 285 && h < 345) f.rosado += w;
      }
      let k = null, t = 0; for (const c2 in f) { t += f[c2]; if (!k || f[c2] > f[k]) k = c2; }
      return f[k] / W >= 0.015 && f[k] >= 0.55 * t ? k : null;
    } catch (e) { return null; }
  }
  // Recorte cuadrado alrededor de la flor (los puntos de ese color), para mirarla de cerca. null si la flor ya llena la foto.
  function recorte(src, k) {
    try {
      const N = 96, c = document.createElement('canvas'); c.width = c.height = N;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, N, N);
      const d = x.getImageData(0, 0, N, N).data; let n = 0, sx = 0, sy = 0, sxx = 0, syy = 0;
      for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn, s = mx > 0 ? dl / mx : 0;
        if (s <= 0.4 || mx <= 0.3 || dl < 1e-6) continue;
        let h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; h *= 60; if (h < 0) h += 360;
        const kk = (s > 0.55 && mx > 0.35 && (h >= 345 || h < 18)) ? 'rojo' : (s > 0.7 && mx > 0.65 && h >= 18 && h < 38) ? 'naranja' : (s > 0.7 && mx > 0.55 && h >= 38 && h < 55) ? 'amarillo' : (s > 0.45 && h >= 215 && h < 285) ? 'azul' : (h >= 285 && h < 345) ? 'rosado' : null;
        if (kk !== k) continue;
        const xx = (p % N + 0.5) / N, yy = (Math.floor(p / N) + 0.5) / N; n++; sx += xx; sy += yy; sxx += xx * xx; syy += yy * yy;
      }
      if (n < 8) return null;
      const W = src.width, H = src.height, mx_ = sx / n, my = sy / n;
      const sd = Math.max(Math.sqrt(Math.max(0, sxx / n - mx_ * mx_)) * W, Math.sqrt(Math.max(0, syy / n - my * my)) * H);
      const m = Math.min(W, H), lado = Math.min(m * 0.6, Math.max(m * 0.3, sd * 5));
      const cx = Math.min(W - lado, Math.max(0, mx_ * W - lado / 2)), cy = Math.min(H - lado, Math.max(0, my * H - lado / 2));
      const o = document.createElement('canvas'); o.width = o.height = Math.round(Math.min(lado, 1024));
      o.getContext('2d').drawImage(src, cx, cy, lado, lado, 0, 0, o.width, o.height); return o;
    } catch (e) { return null; }
  }
  // 1 = mismo color, 0 = color vecino (rojo/rosado, naranja/amarillo…), -1 = otro color.
  function calza(cols, k) { if (!cols || !cols.length) return 0; if (cols.includes(k)) return 1; return cols.some((x) => (VEC[k] || []).includes(x)) ? 0 : -1; }
  return { detectar, calza, recorte };
})();
