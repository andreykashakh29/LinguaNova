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
export class Orb extends HoloBase {
  constructor(el, color, opts = {}) {
    super(el, color);
    const N = opts.points || 2600, R = 1.45;
    this.R = R;
    this.group = new THREE.Group(); this.scene.add(this.group);

    // частицы на поверхности (сфера Фибоначчи)
    const pos = new Float32Array(N * 3); this.base = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996323;
      this.base.set([Math.cos(th) * r, y, Math.sin(th) * r], i * 3);
    }
    pos.set(this.base);
    this.pGeo = new THREE.BufferGeometry(); this.pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.pMat = new THREE.PointsMaterial({ size: opts.mini ? 0.07 : 0.05, map: GLOW, color: this.color, opacity: 0.85, ...additive });
    this.points = new THREE.Points(this.pGeo, this.pMat); this.group.add(this.points);

    // меридианы и параллели
    this.lineMat = new THREE.LineBasicMaterial({ color: this.color, opacity: 0.45, ...additive });
    this.wire = new THREE.Group(); this.group.add(this.wire);
    const circle = (r, seg = 128) => { const p = []; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; p.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); } return new THREE.BufferGeometry().setFromPoints(p); };
    for (let i = 0; i < 8; i++) { const m = new THREE.Line(circle(R * 1.01), this.lineMat); m.rotation.x = Math.PI / 2; m.rotation.y = i / 8 * Math.PI; const holder = new THREE.Group(); holder.rotation.y = i / 8 * Math.PI; m.rotation.set(Math.PI / 2, 0, 0); holder.add(m); this.wire.add(holder); }
    [-0.7, -0.35, 0, 0.35, 0.7].forEach((k) => { const l = new THREE.Line(circle(R * Math.sqrt(1 - k * k)), this.lineMat); l.position.y = k * R; this.wire.add(l); });

    // орбитальные кольца с бегущими искрами
    this.ringMat = new THREE.LineBasicMaterial({ color: this.color, opacity: 0.7, ...additive });
    this.rings = [];
    [[2.05, -0.4, 0.25], [2.3, 0.5, -0.3], [1.85, 1.2, 0.6]].forEach(([r, rx, rz], i) => {
      const g = new THREE.Group(); g.rotation.set(rx, 0, rz);
      const pts = []; for (let k = 0; k <= 200; k++) { if ((k % 25) > 18) { pts.push(null); continue; } const a = k / 200 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
      // штриховое кольцо: несколько дуг
      let seg = [];
      pts.forEach((p) => { if (p) seg.push(p); else if (seg.length) { g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(seg), this.ringMat)); seg = []; } });
      if (seg.length) g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(seg), this.ringMat));
      const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, ...additive })); spark.scale.setScalar(0.25); spark.userData.r = r; g.add(spark); g.userData.spark = spark; g.userData.speed = 0.6 + i * 0.35;
      this.group.add(g); this.rings.push(g);
    });

    // ядро
    this.core = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: this.color, opacity: 0.9, ...additive }));
    this.core.scale.setScalar(1.6); this.group.add(this.core);
    this.coreHot = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, opacity: 0.8, ...additive }));
    this.coreHot.scale.setScalar(0.6); this.group.add(this.coreHot);

    // свечение-«пол» под сферой
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: this.color, opacity: 0.25, ...additive }));
    this.halo.scale.set(5, 0.7, 1); this.halo.position.y = -2.4; this.scene.add(this.halo);
    if (opts.mini) this.camera.position.z = 6.6;
    this.ready = true;
  }
  applyColor() { [this.pMat, this.lineMat, this.ringMat, this.core.material, this.halo.material].forEach((m) => m.color.copy(this.color)); }
  update(dt) {
    const t = this.t, lvl = this.level, amp = this.amp, m = this.mode;
    const spin = m === 'listen' ? 0.9 : m === 'speak' ? 0.5 : m === 'think' ? 1.4 : 0.18;
    this.group.rotation.y += dt * spin;
    this.group.rotation.x = Math.sin(t * 0.3) * 0.15 + this.mouse.y * 0.2;
    this.group.position.y = Math.sin(t * 0.9) * 0.12; // парит
    this.wire.rotation.y -= dt * spin * 0.4;
    const p = this.pGeo.attributes.position.array, b = this.base;
    for (let i = 0; i < p.length; i += 3) {
      const x = b[i], y = b[i + 1], z = b[i + 2];
      let r = this.R;
      r += Math.sin(y * 9 - t * 7) * 0.12 * amp;                     // волна голоса
      r += (Math.sin(x * 13 + t * 5) * Math.cos(z * 11 - t * 4)) * 0.18 * lvl; // дрожь от вашего голоса
      r += Math.sin(t * 1.3 + x * 3 + z * 2) * 0.02;
      p[i] = x * r; p[i + 1] = y * r; p[i + 2] = z * r;
    }
    this.pGeo.attributes.position.needsUpdate = true;
    const s = 1 + amp * 0.08 + lvl * 0.12; this.wire.scale.setScalar(s);
    this.rings.forEach((g) => { const a = t * g.userData.speed * (m === 'think' ? 3 : 1); const sp = g.userData.spark; sp.position.set(Math.cos(a) * sp.userData.r, 0, Math.sin(a) * sp.userData.r); g.rotation.y += dt * 0.15; });
    const pulse = 1.4 + amp * 1.3 + lvl * 1.0 + Math.sin(t * 2) * 0.08;
    this.core.scale.setScalar(pulse); this.coreHot.scale.setScalar(0.45 + amp * 0.6 + lvl * 0.4);
    this.lineMat.opacity = 0.35 + lvl * 0.5 + amp * 0.2;
  }
}

