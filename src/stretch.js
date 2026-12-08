// Замедление речи без понижения тона (WSOLA): тембр остаётся прежним, речь просто идёт медленнее
export function stretch(ctx, buf, rate) {
  const ch = buf.numberOfChannels, sr = buf.sampleRate, N = Math.round(sr * 0.04) & ~1, Hs = N / 2, Ha = Hs * rate, tol = Math.round(sr * 0.008);
  const outLen = Math.ceil(buf.length / rate) + N, out = ctx.createBuffer(ch, outLen, sr);
  const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
  for (let c = 0; c < ch; c++) {
    const x = buf.getChannelData(c), y = out.getChannelData(c), norm = new Float32Array(outLen);
    let prev = 0, pos = 0;
    for (let k = 0; ; k++) {
      let a = Math.round(k * Ha); if (a + N >= x.length) break;
      if (k > 0) {
        // ищем сдвиг, при котором кусок лучше всего продолжает предыдущий (максимум корреляции)
        let best = -1e9, bs = 0; const want = prev + Hs;
        for (let d = -tol; d <= tol; d += 4) { const s = a + d; if (s < 0 || s + N >= x.length) continue; let r = 0; for (let i = 0; i < N; i += 4) r += x[want + i] * x[s + i]; if (r > best) { best = r; bs = d; } }
        a += bs;
      }
      for (let i = 0; i < N; i++) { y[pos + i] += x[a + i] * win[i]; norm[pos + i] += win[i]; }
      prev = a; pos += Hs; if (pos + N >= outLen) break;
    }
    for (let i = 0; i < outLen; i++) if (norm[i] > 1e-3) y[i] /= norm[i];
  }
  return out;
}
