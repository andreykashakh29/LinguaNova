// Бланк ответов OMR: 4 чёрных угловых маркера, кружки a–d и кодовая полоса
// (номер листа + ключ ответов + контрольная сумма). Телефон проверяет фото без интернета.
const W = 180, H = 255, M = 9;                 // размеры области в мм, сторона маркера
const MK = [[M / 2, M / 2], [W - M / 2, M / 2], [M / 2, H - M / 2], [W - M / 2, H - M / 2]];
const CELLS = 44, CW = 3.6, CX0 = (W - CELLS * CW) / 2, CY = [17, 22.2], CH = 4.2;
const COLS = [22, 100], ROW0 = 48, STEP = 12.6, PER = 15, BX = 14, BSTEP = 11, BR = 3.3;
export const OMR_MAX = 30;
const bubble = (q, k) => { const c = Math.floor(q / PER), r = q % PER; return [COLS[c] + BX + k * BSTEP, ROW0 + r * STEP]; };

function bits(id, key) {
  const b = []; const put = (v, n) => { for (let i = n - 1; i >= 0; i--) b.push((v >> i) & 1); };
  put(key.length, 6); put(Number(id) & 0x3fff, 14); key.forEach((k) => put(k, 2));
  while (b.length < CELLS * 2 - 8) b.push(0);
  let s = 0; for (let i = 0; i < b.length; i += 8) s = (s + parseInt(b.slice(i, i + 8).join('').padEnd(8, '0'), 2)) & 255;
  put(s ^ 0xa5, 8); return b;
}
// key — массив индексов правильных ответов (0..3), не больше 30
export function omrSheet({ id, key, title, accent = '#ffc35a' }) {
  key = key.slice(0, OMR_MAX);
  const b = bits(id, key);
  const sq = MK.map(([x, y]) => `<rect x="${x - M / 2}" y="${y - M / 2}" width="${M}" height="${M}" fill="#000"/>`).join('');
  const strip = b.map((v, i) => v ? `<rect x="${CX0 + (i % CELLS) * CW}" y="${CY[Math.floor(i / CELLS)] - CH / 2}" width="${CW}" height="${CH}" fill="#000"/>` : '').join('');
  const frame = CY.map((y) => `<rect x="${CX0 - 0.6}" y="${y - CH / 2 - 0.6}" width="${CELLS * CW + 1.2}" height="${CH + 1.2}" fill="none" stroke="#bbb" stroke-width="0.25"/>`).join('');
  const heads = COLS.slice(0, key.length > PER ? 2 : 1).map((x) => 'abcd'.split('').map((l, k) => `<text x="${x + BX + k * BSTEP}" y="${ROW0 - 7}" font-size="4" text-anchor="middle" font-weight="700" fill="#555">${l}</text>`).join('')).join('');
  const rows = key.map((_, q) => { const [x0, y] = bubble(q, 0); return `<text x="${x0 - 7}" y="${y + 1.5}" font-size="4.2" text-anchor="end" font-weight="700" fill="#222">${q + 1}</text>` + [0, 1, 2, 3].map((k) => { const [x] = bubble(q, k); return `<circle cx="${x}" cy="${y}" r="${BR}" fill="none" stroke="#333" stroke-width="0.35"/>`; }).join(''); }).join('');
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return `<div style="display:flex;justify-content:center"><svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}" style="font-family:Arial,sans-serif">
  ${sq}${frame}${strip}
  <text x="${W / 2}" y="7.5" font-size="4.6" text-anchor="middle" font-weight="800" fill="#111">БЛАНК ОТВЕТОВ · Лист № ${esc(id)}</text>
  <text x="${W / 2}" y="31" font-size="3.4" text-anchor="middle" fill="#333">${esc(title).slice(0, 70)}</text>
  <text x="${W / 2}" y="36" font-size="3" text-anchor="middle" fill="${accent}" font-weight="700">Закрасьте ОДИН кружок полностью тёмной ручкой ●  ·  Не пишите на полосе и чёрных квадратах</text>
  ${heads}${rows}
  <text x="${W / 2}" y="${H - 2}" font-size="3" text-anchor="middle" fill="#777">LinguaNova · сфотографируйте лист целиком: «Речевая лаборатория» → «Проверка по фото»</text>
  </svg></div>`;
}

// ---------- распознавание ----------
function homography(src, dst) { // src[i]=[x,y] (мм) → dst[i]=[u,v] (пиксели)
  const A = [], B = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v); }
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; } }
  const h = B.map((v, i) => v / A[i][i]);
  return (x, y) => { const d = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / d, (h[3] * x + h[4] * y + h[5]) / d]; };
}
function load(src) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Не удалось открыть фото')); im.src = src; });
}
export async function readOmr(dataUrl) {
  const im = await load(dataUrl);
  const k = Math.min(1, 1400 / Math.max(im.width, im.height)), w = Math.round(im.width * k), h = Math.round(im.height * k);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0, w, h);
  const px = cx.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = (px[i * 4] * 299 + px[i * 4 + 1] * 587 + px[i * 4 + 2] * 114) / 1000;
  // локальный порог: темнее среднего по окрестности (интегральное изображение) — устойчиво к теням
  const S = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += g[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; } }
  const R = Math.max(8, Math.round(Math.min(w, h) / 16)), bin = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    const m = (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    bin[y * w + x] = g[y * w + x] < m * 0.75 && g[y * w + x] < 150 ? 1 : 0;
  }
  // связные области → кандидаты в маркеры (сплошные квадраты)
  const lab = new Int32Array(w * h), cand = [], st = []; let L = 0;
  for (let i = 0; i < w * h; i++) {
    if (!bin[i] || lab[i]) continue; L++; let n = 0, mnx = w, mxx = 0, mny = h, mxy = 0, sx = 0, sy = 0; st.push(i); lab[i] = L;
    while (st.length) { const j = st.pop(), x = j % w, y = (j - x) / w; n++; sx += x; sy += y; if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y;
      for (const q of [j - 1, j + 1, j - w, j + w]) if (q >= 0 && q < w * h && bin[q] && !lab[q] && Math.abs((q % w) - x) <= 1) { lab[q] = L; st.push(q); } }
    const bw = mxx - mnx + 1, bh = mxy - mny + 1, ar = bw / bh, fill = n / (bw * bh);
    if (bw > Math.min(w, h) * 0.018 && ar > 0.6 && ar < 1.6 && fill > 0.72) cand.push({ n, x: sx / n, y: sy / n });
  }
  if (cand.length < 4) throw new Error('Не найдены 4 чёрных квадрата по углам. Сфотографируйте весь лист сверху, при хорошем свете.');
  cand.sort((a, b) => b.n - a.n);
  const top = cand.slice(0, 4);
  if (top[3].n < top[0].n * 0.3) throw new Error('Угловые квадраты видны не все — поместите весь лист в кадр.');
  const byY = [...top].sort((a, b) => a.y - b.y), T = byY.slice(0, 2).sort((a, b) => a.x - b.x), B = byY.slice(2).sort((a, b) => a.x - b.x);
  const pts = [[T[0].x, T[0].y], [T[1].x, T[1].y], [B[0].x, B[0].y], [B[1].x, B[1].y]];
  const orders = [[0, 1, 2, 3], [3, 2, 1, 0], [2, 0, 3, 1], [1, 3, 0, 2]]; // 0°, 180°, 90°, 270°
  let last;
  for (const o of orders) {
    try { return decode(homography(MK, o.map((i) => pts[i])), g, w, h); } catch (e) { last = e; }
  }
  throw last;
}
function decode(map, g, w, h) {
  const samp = (xm, ym, rm) => { let s = 0, n = 0; for (let dy = -rm; dy <= rm + 1e-9; dy += rm / 3) for (let dx = -rm; dx <= rm + 1e-9; dx += rm / 3) { if (dx * dx + dy * dy > rm * rm) continue; const [u, v] = map(xm + dx, ym + dy), xi = Math.round(u), yi = Math.round(v); if (xi < 0 || yi < 0 || xi >= w || yi >= h) continue; s += g[yi * w + xi]; n++; } return n ? s / n : 255; };
  const blackV = MK.reduce((a, [x, y]) => a + samp(x, y, 2.5), 0) / 4;
  const whites = []; for (let y = 40; y < H - 10; y += 6) { whites.push(samp(8, y, 1.5)); whites.push(samp(W / 2 - 3, y, 1.5)); whites.push(samp(W - 8, y, 1.5)); }
  whites.sort((a, b) => a - b); const whiteV = whites[Math.floor(whites.length * 0.7)];
  if (whiteV - blackV < 40) throw new Error('Слишком тёмное или размытое фото — снимите при хорошем свете.');
  const dark = (v) => (whiteV - v) / (whiteV - blackV);
  const b = []; for (let i = 0; i < CELLS * 2; i++) b.push(dark(samp(CX0 + (i % CELLS) * CW + CW / 2, CY[Math.floor(i / CELLS)], 1)) > 0.5 ? 1 : 0);
  const get = (o, n) => parseInt(b.slice(o, o + n).join(''), 2);
  let s = 0; for (let i = 0; i < CELLS * 2 - 8; i += 8) s = (s + parseInt(b.slice(i, i + 8).join('').padEnd(8, '0'), 2)) & 255;
  if (((s ^ 0xa5) & 255) !== get(CELLS * 2 - 8, 8)) throw new Error('Кодовая полоса не читается — снимите лист ровнее и ближе, без бликов.');
  const n = get(0, 6), id = String(get(6, 14)), key = Array.from({ length: n }, (_, i) => get(20 + i * 2, 2));
  const marks = key.map((_, q) => {
    const d = [0, 1, 2, 3].map((k) => { const [x, y] = bubble(q, k); return dark(samp(x, y, 2.1)); });
    const ord = [...d].map((v, k) => [v, k]).sort((a, c) => c[0] - a[0]);
    if (ord[0][0] < 0.28) return -1;                              // пусто
    if (ord[1][0] > 0.28 && ord[1][0] > ord[0][0] * 0.7) return -2; // два кружка
    return ord[0][1];
  });
  return { id, key, marks, score: marks.filter((m, i) => m === key[i]).length };
}
