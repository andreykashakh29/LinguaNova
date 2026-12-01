// Голограммы LinguaNova: 3D-сфера «Нова» и 3D-проекция лица учителя (three.js)
import * as THREE from './vendor/three.module.js';

// Мягкая светящаяся точка (текстура для частиц)
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.25, 'rgba(255,255,255,0.75)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const GLOW = glowTexture();
export const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

export class HoloBase {
  constructor(el, color) {
    this.el = el;
    this.mode = 'idle';     // idle | listen | speak | think
    this.level = 0;         // громкость микрофона 0..1
    this.amp = 0;           // «голос» учителя 0..1
    this.t = 0;
    this.color = new THREE.Color(color);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    Object.assign(this.renderer.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
    el.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(0, 0, 6);
    this.mouse = { x: 0, y: 0 };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) / r.width * 2 - 1;
      this.mouse.y = (e.clientY - r.top) / r.height * 2 - 1;
    });
    new ResizeObserver(() => this.resize()).observe(el);
    this.resize();
    this.clock = new THREE.Clock();
    const loop = () => {
      if (this.dead) return;
      requestAnimationFrame(loop);
      if (!this.ready || (!this.el.offsetParent && !this.el.getClientRects().length)) return; // экран скрыт — не тратим видеокарту
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.t += dt;
      // учитель «говорит»: живая амплитуда
      const target = this.mode === 'speak' ? (this.voiceLevel != null ? Math.min(1, this.voiceLevel * 1.3) : 0.35 + 0.65 * Math.abs(Math.sin(this.t * 9) * Math.sin(this.t * 3.7 + 1))) : 0;
      this.amp += (target - this.amp) * 0.25;
      this.update(dt);
      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }
  resize() {
    const w = this.el.clientWidth || 300, h = this.el.clientHeight || 300;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    if (this.baseFov == null) this.baseFov = this.camera.fov;
    const a = w / h, minA = 0.85; // узкая высокая сцена — не приближать лицо
    this.camera.fov = a < minA ? 2 * Math.atan(Math.tan(this.baseFov * Math.PI / 360) * minA / a) * 180 / Math.PI : this.baseFov;
    this.camera.updateProjectionMatrix();
  }
  setMode(m) { this.mode = m; }
  setColor(c) { this.color.set(c); this.applyColor && this.applyColor(); }
}

// ===================== СФЕРА «НОВА» =====================
// 8 дизайнов: у каждого свои цвета и своя анимация. Голос ученика — расходящиеся «звуковые» кольца.
export const ORB_STYLES = [
  ['solar', 'Солнце', '#FFB84D', '#FF5A1F'],
  ['crystal', 'Лёд', '#7FE6FF', '#E8FBFF'],
  ['nebula', 'Туманность', '#C084FC', '#FF6FB5'],
  ['helix', 'Изумруд', '#5FD3A8', '#B8F35A'],
  ['cyber', 'Неон', '#22E4FF', '#FF3DF2'],
  ['heart', 'Рубин', '#FF4D6D', '#FFB3C1'],
  ['ocean', 'Океан', '#2F7BFF', '#4FFFE0'],
  ['prism', 'Радуга', '#FF5E5E', '#5EA8FF']
];
const circlePts = (r, seg = 128, y = 0) => { const p = []; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; p.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); } return p; };
export class Orb extends HoloBase {
  constructor(el, color, opts = {}) {
    super(el, color);
    this.opts = opts;
    const N = opts.points || 2600, R = 1.45;
    this.R = R; this.N = N;
    this.c1 = new THREE.Color(); this.c2 = new THREE.Color();
    this.group = new THREE.Group(); this.scene.add(this.group);
    // частицы на поверхности (сфера Фибоначчи), у каждой свой цвет (градиент дизайна)
    this.base = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996323; this.base.set([Math.cos(th) * r, y, Math.sin(th) * r], i * 3); }
    this.pGeo = new THREE.BufferGeometry();
    this.pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.base), 3));
    this.pGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    this.pMat = new THREE.PointsMaterial({ size: opts.mini ? 0.07 : 0.05, map: GLOW, vertexColors: true, opacity: 0.9, ...additive });
    this.group.add(new THREE.Points(this.pGeo, this.pMat));
    // каркас
    this.lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.4, ...additive });
    this.wire = new THREE.Group(); this.group.add(this.wire);
    for (let i = 0; i < 8; i++) { const h = new THREE.Group(); h.rotation.y = i / 8 * Math.PI; const m = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePts(R * 1.01)), this.lineMat); m.rotation.x = Math.PI / 2; h.add(m); this.wire.add(h); }
    [-0.7, -0.35, 0, 0.35, 0.7].forEach((k) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePts(R * Math.sqrt(1 - k * k))), this.lineMat); l.position.y = k * R; this.wire.add(l); });
    // орбитальные кольца с искрами
    this.ringMat = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.7, ...additive });
    this.rings = [];
    [[2.05, -0.4, 0.25], [2.3, 0.5, -0.3], [1.85, 1.2, 0.6]].forEach(([r, rx, rz], i) => {
      const g = new THREE.Group(); g.rotation.set(rx, 0, rz);
      let seg = [];
      for (let k = 0; k <= 200; k++) { if ((k % 25) > 18) { if (seg.length) g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(seg), this.ringMat)); seg = []; continue; } const a = k / 200 * Math.PI * 2; seg.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
      if (seg.length) g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(seg), this.ringMat));
      const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, ...additive })); spark.scale.setScalar(0.25); spark.userData.r = r; g.add(spark); g.userData.spark = spark; g.userData.speed = 0.6 + i * 0.35;
      this.group.add(g); this.rings.push(g);
    });
    // ядро и свечение
    this.core = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, opacity: 0.9, ...additive })); this.core.scale.setScalar(1.6); this.group.add(this.core);
    this.coreHot = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, opacity: 0.8, ...additive })); this.coreHot.scale.setScalar(0.6); this.group.add(this.coreHot);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, opacity: 0.25, ...additive })); this.halo.scale.set(5, 0.7, 1); this.halo.position.y = -2.4; this.scene.add(this.halo);
    // «звуковые» кольца — когда говорит ученик (смотрят в камеру)
    this.sonarMat = []; this.sonar = [0, 1, 2].map((i) => { const m = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0, ...additive }); this.sonarMat.push(m); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePts(1, 96)), m); l.rotation.x = Math.PI / 2; l.userData.ph = i / 3; this.scene.add(l); return l; });
    this.fx = null; this.beat = 0;
    if (opts.mini) this.camera.position.z = 6.6;
    this.setStyle(opts.style || 'solar');
    this.ready = true;
  }
  // совместимость: цвет темы → свой дизайн не трогаем; id дизайна → переключаем
  setColor(c) { if (ORB_STYLES.some((s) => s[0] === c)) return this.setStyle(c); }
  setStyle(id) {
    const st = ORB_STYLES.find((s) => s[0] === id) || ORB_STYLES[0];
    this.style = st[0]; this.c1.set(st[2]); this.c2.set(st[3]);
    if (this.fx) { this.group.remove(this.fx); this.fx.traverse((o) => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); }
    this.fx = new THREE.Group(); this.group.add(this.fx); this.fxd = {};
    const c1 = this.c1, c2 = this.c2, R = this.R, mix = new THREE.Color();
    this.lineMat.color.copy(c2); this.ringMat.color.copy(c1); this.core.material.color.copy(c1); this.halo.material.color.copy(c1);
    this.sonarMat.forEach((m) => m.color.copy(c2));
    const col = this.pGeo.attributes.color.array, b = this.base;
    for (let i = 0; i < this.N; i++) { mix.copy(c1).lerp(c2, (b[i * 3 + 1] + 1) / 2); col.set([mix.r, mix.g, mix.b], i * 3); }
    this.pGeo.attributes.color.needsUpdate = true;
    this.wire.visible = !['nebula', 'helix'].includes(this.style);
    const pts = (n, size) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ size: size * (this.opts.mini ? 1.4 : 1), map: GLOW, vertexColors: true, ...additive })); this.fx.add(p); return g; };
    const S = this.style, d = this.fxd;
    if (S === 'solar') { // протуберанцы: частицы вылетают из поверхности и гаснут
      d.n = 260; d.g = pts(d.n, 0.07); d.life = Float32Array.from({ length: d.n }, () => Math.random()); d.dir = Array.from({ length: d.n }, () => new THREE.Vector3().randomDirection());
    } else if (S === 'crystal') { // ледяной икосаэдр + снежинки
      d.ico = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R * 1.3, 1)), new THREE.LineBasicMaterial({ color: c2, opacity: 0.55, ...additive })); this.fx.add(d.ico);
      d.n = 220; d.g = pts(d.n, 0.05); const p = d.g.attributes.position.array, c = d.g.attributes.color.array;
      for (let i = 0; i < d.n; i++) { p.set([(Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3], i * 3); c.set([c2.r, c2.g, c2.b], i * 3); }
    } else if (S === 'nebula') { // спиральная галактика вокруг ядра
      d.n = 1800; d.g = pts(d.n, 0.045); const p = d.g.attributes.position.array, c = d.g.attributes.color.array;
      for (let i = 0; i < d.n; i++) { const arm = i % 3, r = 0.4 + Math.pow(Math.random(), 0.7) * 2.3, a = arm / 3 * Math.PI * 2 + r * 1.6 + (Math.random() - 0.5) * 0.5; p.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.18 * (2.6 - r), Math.sin(a) * r], i * 3); mix.copy(c2).lerp(c1, r / 2.7); c.set([mix.r, mix.g, mix.b], i * 3); }
      this.fx.rotation.x = 0.55;
    } else if (S === 'helix') { // двойная спираль (ДНК) вокруг сферы
      d.n = 600; d.g = pts(d.n, 0.07);
    } else if (S === 'cyber') { // сканирующее кольцо + плотная сетка
      d.scan = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePts(1, 128)), new THREE.LineBasicMaterial({ color: c2, opacity: 0.95, ...additive })); this.fx.add(d.scan);
      for (let i = 0; i < 12; i++) { const h = new THREE.Group(); h.rotation.y = i / 12 * Math.PI + 0.13; const m = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circlePts(R * 1.06, 6)), new THREE.LineBasicMaterial({ color: c1, opacity: 0.35, ...additive })); m.rotation.x = Math.PI / 2; h.add(m); this.fx.add(h); }
    } else if (S === 'heart') { // оболочки «сердцебиения»
      d.shells = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), new THREE.MeshBasicMaterial({ color: c1, wireframe: true, opacity: 0, ...additive })); this.fx.add(m); return m; });
    } else if (S === 'ocean') { // волнистые кольца-течения
      d.waves = [-0.6, 0, 0.6].map((y, i) => { const g = new THREE.BufferGeometry().setFromPoints(circlePts(1, 160)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: i === 1 ? c2 : c1, opacity: 0.8, ...additive })); l.userData.y = y; this.fx.add(l); return l; });
    } else if (S === 'prism') { this.wire.visible = true; }
  }
  update(dt) {
    const t = this.t, lvl = this.level, amp = this.amp, m = this.mode, R = this.R, S = this.style, d = this.fxd;
    const spin = m === 'listen' ? 0.9 : m === 'speak' ? 0.5 : m === 'think' ? 1.4 : 0.18;
    this.group.rotation.y += dt * spin;
    this.group.rotation.x = Math.sin(t * 0.3) * 0.15 + this.mouse.y * 0.2;
    this.group.position.y = Math.sin(t * 0.9) * 0.12;
    this.wire.rotation.y -= dt * spin * 0.4;
    // сердцебиение: двойной удар раз в секунду, чаще при разговоре
    const bp = (t * (S === 'heart' ? (m === 'idle' ? 1.1 : 1.8) : 0)) % 1, beat = S === 'heart' ? Math.exp(-Math.pow((bp - 0.05) * 18, 2)) + 0.6 * Math.exp(-Math.pow((bp - 0.25) * 18, 2)) : 0;
    const p = this.pGeo.attributes.position.array, b = this.base, waveK = S === 'ocean' ? 2.2 : 1;
    for (let i = 0; i < p.length; i += 3) {
      const x = b[i], y = b[i + 1], z = b[i + 2];
      let r = R + beat * 0.12;
      r += Math.sin(y * 9 - t * 7) * 0.12 * amp * waveK;
      r += (Math.sin(x * 13 + t * 5) * Math.cos(z * 11 - t * 4)) * 0.2 * lvl;
      r += Math.sin(t * 1.3 + x * 3 + z * 2) * 0.02 * waveK + (S === 'ocean' ? Math.sin(x * 4 + t * 1.6) * 0.05 : 0);
      p[i] = x * r; p[i + 1] = y * r; p[i + 2] = z * r;
    }
    this.pGeo.attributes.position.needsUpdate = true;
    if (S === 'prism' || S === 'cyber') { // радуга переливается; неон — подсветка у сканирующей линии
      const c = this.pGeo.attributes.color.array, tmp = new THREE.Color(), sy = Math.sin(t * 1.2);
      for (let i = 0; i < this.N; i++) {
        if (S === 'prism') tmp.setHSL(((Math.atan2(b[i * 3 + 2], b[i * 3]) / Math.PI + 1) / 2 + t * 0.08 + b[i * 3 + 1] * 0.15) % 1, 0.9, 0.6);
        else { tmp.copy(this.c1).lerp(this.c2, (b[i * 3 + 1] + 1) / 2); const k = Math.max(0, 1 - Math.abs(b[i * 3 + 1] - sy) * 6); tmp.lerp(new THREE.Color(1, 1, 1), k * 0.8); }
        c[i * 3] = tmp.r; c[i * 3 + 1] = tmp.g; c[i * 3 + 2] = tmp.b;
      }
      this.pGeo.attributes.color.needsUpdate = true;
      if (S === 'prism') { this.ringMat.color.setHSL((t * 0.1) % 1, 0.9, 0.6); this.core.material.color.setHSL((t * 0.1 + 0.5) % 1, 0.9, 0.6); this.halo.material.color.copy(this.core.material.color); }
    }
    if (S === 'solar') {
      const pa = d.g.attributes.position.array, ca = d.g.attributes.color.array, sp = 0.35 + amp * 0.9 + lvl * 0.9;
      for (let i = 0; i < d.n; i++) { d.life[i] += dt * sp * (0.5 + (i % 7) / 7); if (d.life[i] > 1) { d.life[i] = 0; d.dir[i].randomDirection(); } const L = d.life[i], r = R * (1 + L * 0.7), f = Math.sin(L * Math.PI);
        pa[i * 3] = d.dir[i].x * r; pa[i * 3 + 1] = d.dir[i].y * r; pa[i * 3 + 2] = d.dir[i].z * r;
        const c = this.c1.clone().lerp(this.c2, L); ca[i * 3] = c.r * f; ca[i * 3 + 1] = c.g * f; ca[i * 3 + 2] = c.b * f; }
      d.g.attributes.position.needsUpdate = true; d.g.attributes.color.needsUpdate = true;
    } else if (S === 'crystal') {
      d.ico.rotation.y -= dt * (0.25 + amp); d.ico.rotation.x += dt * 0.11; d.ico.scale.setScalar(1 + amp * 0.08 + lvl * 0.15);
      const pa = d.g.attributes.position.array; for (let i = 0; i < d.n; i++) { pa[i * 3 + 1] -= dt * (0.15 + (i % 5) * 0.04); pa[i * 3] += Math.sin(t + i) * dt * 0.05; if (pa[i * 3 + 1] < -2.6) pa[i * 3 + 1] = 2.6; }
      d.g.attributes.position.needsUpdate = true;
    } else if (S === 'nebula') {
      this.fx.rotation.y += dt * (0.25 + amp * 0.8 + lvl); this.fx.scale.setScalar(1 + amp * 0.06 + lvl * 0.1);
    } else if (S === 'helix') {
      const pa = d.g.attributes.position.array, ca = d.g.attributes.color.array, h = d.n / 2;
      for (let i = 0; i < d.n; i++) { const s = i < h ? 0 : Math.PI, k = (i % h) / h, y = (k - 0.5) * 2 * R * 1.25, a = k * Math.PI * 6 + s + t * (0.8 + amp * 2), rr = R * 1.18 * Math.sqrt(Math.max(0.05, 1 - Math.pow(y / (R * 1.3), 2))) + lvl * 0.3;
        pa[i * 3] = Math.cos(a) * rr; pa[i * 3 + 1] = y; pa[i * 3 + 2] = Math.sin(a) * rr; const c = (i < h ? this.c1 : this.c2); const f = 0.55 + 0.45 * Math.sin(k * 40 - t * 6); ca[i * 3] = c.r * f; ca[i * 3 + 1] = c.g * f; ca[i * 3 + 2] = c.b * f; }
      d.g.attributes.position.needsUpdate = true; d.g.attributes.color.needsUpdate = true;
    } else if (S === 'cyber') {
      const y = Math.sin(t * 1.2) * R; d.scan.position.y = y; d.scan.scale.setScalar(Math.sqrt(Math.max(0.01, R * R - y * y)) * 1.04 + lvl * 0.3);
    } else if (S === 'heart') {
      d.shells.forEach((sh, i) => { const ph = (bp + i * 0.5) % 1; sh.scale.setScalar(1 + ph * 0.6); sh.material.opacity = (1 - ph) * 0.18 * (0.4 + beat + amp); });
    } else if (S === 'ocean') {
      d.waves.forEach((l, j) => { const pa = l.geometry.attributes.position.array, n = pa.length / 3; for (let i = 0; i < n; i++) { const a = i / (n - 1) * Math.PI * 2, yy = l.userData.y * R + Math.sin(a * 5 + t * (1.5 + j * 0.4)) * (0.12 + amp * 0.25 + lvl * 0.3), rr = Math.sqrt(Math.max(0.05, R * R * 1.3 - yy * yy)); pa[i * 3] = Math.cos(a) * rr; pa[i * 3 + 1] = yy; pa[i * 3 + 2] = Math.sin(a) * rr; } l.geometry.attributes.position.needsUpdate = true; });
    }
    const s = 1 + amp * 0.08 + lvl * 0.12 + beat * 0.05; this.wire.scale.setScalar(s);
    this.rings.forEach((g) => { const a = t * g.userData.speed * (m === 'think' ? 3 : 1); const sp = g.userData.spark; sp.position.set(Math.cos(a) * sp.userData.r, 0, Math.sin(a) * sp.userData.r); g.rotation.y += dt * 0.15; });
    const pulse = 1.4 + amp * 1.3 + lvl * 1.0 + beat * 0.5 + Math.sin(t * 2) * 0.08;
    this.core.scale.setScalar(pulse); this.coreHot.scale.setScalar(0.45 + amp * 0.6 + lvl * 0.4);
    this.lineMat.opacity = 0.3 + lvl * 0.5 + amp * 0.2;
    // кольца-«волны голоса»: расходятся, пока ученик говорит
    const on = m === 'listen';
    this.sonar.forEach((l, i) => { const ph = (t * (0.6 + lvl * 1.6) + l.userData.ph) % 1; l.scale.setScalar(R * (1.05 + ph * 1.1)); this.sonarMat[i].opacity += (((on ? 0.25 + lvl * 0.9 : 0) * (1 - ph)) - this.sonarMat[i].opacity) * 0.2; l.position.y = this.group.position.y; });
  }
}
