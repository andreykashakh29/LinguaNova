// Живой 3D-аватар учителя LinguaNova.
// Модель: Face Cap (52 мимические формы ARKit). Два вида: «Проекция» (облако точек) и «Симбиоз» (живое лицо + голограмма).
import * as THREE from './vendor/three.module.js';
import { HoloBase, GLOW, additive } from './holo.js';
import { FACE } from './face-data.js';
import { AVATAR_LOOKS, resolveAvatarLook, createAvatarAccents } from './avatar-looks.js';

// ---------- распаковка данных ----------
const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const N = FACE.head.n;
const BASE = Float32Array.from(dec(FACE.head.pos, Int16Array), (v) => v / 20000);
const IDX = dec(FACE.head.idx, Uint16Array);
const NAMES = FACE.head.names;
const TGT = FACE.head.targets.map((t) => ({ i: dec(t.i, Uint16Array), d: Float32Array.from(dec(t.d, Int16Array), (v) => v / 40000) }));
const K = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const INNER = new Set(dec(FACE.inner, Uint16Array));
const TEETH = Float32Array.from(dec(FACE.teeth.pos, Int16Array), (v) => v / 20000);
const TEETH_IDX = dec(FACE.teeth.idx, Uint16Array);

// уникальные рёбра сетки
const EDGES = (() => { const s = new Set(), e = []; for (let i = 0; i < IDX.length; i += 3) for (const [a, b] of [[IDX[i], IDX[i + 1]], [IDX[i + 1], IDX[i + 2]], [IDX[i + 2], IDX[i]]]) { const k = a < b ? a * 65536 + b : b * 65536 + a; if (!s.has(k)) { s.add(k); e.push(a < b ? a : b, a < b ? b : a); } } return new Uint16Array(e); })();

// нормали исходной формы (для яркости точек)
const BASE_N = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(BASE, 3)); g.setIndex(new THREE.BufferAttribute(IDX, 1)); g.computeVertexNormals(); return g.attributes.normal.array; })();

// на какой стороне (x) находится суффикс _L
const L_SIGN = (() => { const t = TGT[K.eyeBlink_L]; let s = 0; for (let j = 0; j < t.i.length; j++) s += BASE[t.i[j] * 3]; return Math.sign(s) || 1; })();
const side = (name, xSign) => name + (xSign === L_SIGN ? '_L' : '_R');

// ---------- эмоции (веса мимических форм) ----------
const both = (n, v) => ({ [n + '_L']: v, [n + '_R']: v });
const EMO = {
  neutral: {},
  smile: { ...both('mouthSmile', 0.62), ...both('cheekSquint', 0.35), ...both('eyeSquint', 0.25), browInnerUp: 0.08 },
  happy: { ...both('mouthSmile', 0.9), ...both('cheekSquint', 0.6), ...both('eyeSquint', 0.45), jawOpen: 0.22, ...both('mouthUpperUp', 0.2) },
  surprise: { browInnerUp: 0.85, ...both('browOuterUp', 0.75), ...both('eyeWide', 0.7), jawOpen: 0.3, mouthFunnel: 0.2 },
  think: { browInnerUp: 0.25, ...both('browDown', 0.2), browDown_L: 0.45, mouthPress_L: 0.3, mouthPress_R: 0.3, mouthLeft: 0.25, ...both('eyeSquint', 0.2) },
  empathy: { browInnerUp: 0.7, ...both('mouthFrown', 0.25), ...both('mouthPress', 0.2), ...both('mouthSmile', 0.12) },
  listen: { ...both('browOuterUp', 0.22), browInnerUp: 0.12, ...both('eyeWide', 0.12), ...both('mouthSmile', 0.14) },
  talk: { ...both('mouthSmile', 0.1), browInnerUp: 0.06 }
};
const VISEMES = [
  { jawOpen: 0.45, mouthFunnel: 0.05 },                                        // а
  { jawOpen: 0.22, ...both('mouthStretch', 0.35), ...both('mouthSmile', 0.15) },// и/э
  { jawOpen: 0.18, mouthFunnel: 0.5, mouthPucker: 0.35 },                       // о/у
  { mouthClose: 0.25, ...both('mouthPress', 0.4), jawOpen: 0.04 },             // м/п/б
  { jawOpen: 0.12, mouthRollLower: 0.35, ...both('mouthUpperUp', 0.15) },       // ф/в
  { jawOpen: 0.28, ...both('mouthLowerDown', 0.35), ...both('mouthSmile', 0.1) } // тд
];
const toVec = (o) => { const v = new Float32Array(NAMES.length); for (const k in o) if (K[k] != null) v[K[k]] = o[k]; return v; };
const EMO_V = Object.fromEntries(Object.entries(EMO).map(([k, o]) => [k, toVec(o)]));
const VIS_V = VISEMES.map(toVec);

// пружина для плавных, «живых» движений головы
class Spring { constructor(k = 38, c = 10) { this.x = 0; this.v = 0; this.k = k; this.c = c; } step(target, dt) { this.v += ((target - this.x) * this.k - this.v * this.c) * dt; this.x += this.v * dt; return this.x; } }
const rnd = (a, b) => a + Math.random() * (b - a);

// текстура глаза (равнопромежуточная развёртка: зрачок смотрит вдоль +Z)
function eyeTexture(iris) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const sc = g.createLinearGradient(0, 0, W, 0); sc.addColorStop(0, '#d9c9c4'); sc.addColorStop(0.25, '#fbf6f2'); sc.addColorStop(0.5, '#d9c9c4'); sc.addColorStop(1, '#d9c9c4');
  g.fillStyle = sc; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(190,70,70,0.25)'; g.lineWidth = 1.2;
  for (let i = 0; i < 40; i++) { g.beginPath(); let x = W * 0.25 + rnd(-1, 1) * W * 0.2, y = H * 0.5 + rnd(-1, 1) * H * 0.35; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-14, 14); y += rnd(-14, 14); g.lineTo(x, y); } g.stroke(); }
  const cx = W * 0.25, cy = H * 0.5, rx = W * 0.072, ry = H * 0.144;
  g.save(); g.translate(cx, cy); g.scale(rx / ry, 1);
  const ig = g.createRadialGradient(0, 0, ry * 0.15, 0, 0, ry);
  ig.addColorStop(0, '#0b1a24'); ig.addColorStop(0.32, iris[0]); ig.addColorStop(0.75, iris[1]); ig.addColorStop(0.93, '#0d2433'); ig.addColorStop(1, 'rgba(13,36,51,0)');
  g.fillStyle = ig; g.beginPath(); g.arc(0, 0, ry, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 260; i++) { const a = Math.random() * Math.PI * 2, r0 = ry * rnd(0.3, 0.45), r1 = ry * rnd(0.65, 0.92); g.strokeStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '10,40,60'},${rnd(0.08, 0.25)})`; g.lineWidth = rnd(0.6, 1.6); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
  g.fillStyle = '#050608'; g.beginPath(); g.arc(0, 0, ry * 0.3, 0, Math.PI * 2); g.fill();
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class Avatar extends HoloBase {
  constructor(el, color, opts = {}) {
    super(el, color);
    this.lookId = resolveAvatarLook(opts.variant); this.look = AVATAR_LOOKS[this.lookId];
    this.variant = this.lookId === 'quantum' ? 'projection' : this.lookId;
    this.color.set(this.look.color);
    this.mini = !!opts.mini;
    this.morphed = new Float32Array(BASE);
    this.w = new Float32Array(NAMES.length);         // итоговые веса
    this.emoW = new Float32Array(NAMES.length);      // слой эмоции
    this.visW = new Float32Array(NAMES.length);      // слой речи
    this.emotion = 'neutral'; this.emoUntil = 0;
    this.vis = 0; this.visNext = 0; this.talk = 0;
    this.blinkT = -1; this.blinkNext = rnd(1.5, 4); this.blinkDouble = false;
    this.gaze = { x: 0, y: 0 }; this.sacc = { x: 0, y: 0, next: 1 };
    this.eyeYaw = 0; this.eyePitch = 0;
    this.hy = new Spring(); this.hp = new Spring(); this.hr = new Spring(30, 9);
    this.gesture = null; this.micro = null; this.microNext = rnd(3, 7);
    this.asm = 0;

    // взгляд следует за мышью по всему окну
    this.onMove = (e) => { const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height * 0.4; this.gaze.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.45))); this.gaze.y = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.5))); this.lastMove = this.t; };
    window.addEventListener('pointermove', this.onMove);

    this.root = new THREE.Group(); this.scene.add(this.root);
    this.head = new THREE.Group(); this.root.add(this.head);
    this.head.position.y = -0.18;
    this.camera.fov = 34; this.baseFov = 34; this.resize(); this.camera.position.set(0, 0.05, this.mini ? 4.3 : 4.6); this.camera.updateProjectionMatrix();

    // глаза: группы вращаются вокруг центра глазного яблока
    this.eyes = [FACE.eyeL, FACE.eyeR].map((e) => { const g = new THREE.Group(); g.position.fromArray(e.pivot); this.head.add(g); const inner = new THREE.Group(); inner.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3().fromArray(e.fwd)); g.add(inner); g.userData = { r: e.r, inner, x: Math.sign(e.pivot[0]) }; return g; });

    this.buildPoints(this.look.per);
    if (this.variant === 'projection') this.buildProjectionEyes(); else this.buildSymbiosis();
    this.accents = createAvatarAccents(THREE,this.look.scene,this.lookId === 'nexus' ? this.head : this.root,this.color,this.mini);
    this.ready = true;
  }

  // ---------- облако точек по линиям сетки (как светящаяся проекция) ----------
  buildPoints(per) {
    const E = EDGES.length / 2, V = N + E * per;
    this.per = per; this.V = V;
    const pos = new Float32Array(V * 3), col = new Float32Array(V * 3);
    this.bright = new Float32Array(V); this.from = new Float32Array(V * 3); this.delay = new Float32Array(V); this.py = new Float32Array(V);
    const put = (i, x, y, z, nz, hide) => {
      this.bright[i] = hide ? 0 : (0.3 + 0.7 * Math.max(0, nz)) * Math.max(0, Math.min(1, (z + 0.55) / 0.8));
      this.py[i] = y;
      const th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1), r = rnd(2.5, 7);
      this.from.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th) - 1.5], i * 3);
      this.delay[i] = Math.random() * 0.9 + (z > 0.2 ? 0 : 0.4) + Math.max(0, 1.2 - y) * 0.15;
    };
    for (let i = 0; i < N; i++) put(i, BASE[i * 3], BASE[i * 3 + 1], BASE[i * 3 + 2], BASE_N[i * 3 + 2], INNER.has(i));
    let p = N;
    for (let e = 0; e < E; e++) { const a = EDGES[e * 2], b = EDGES[e * 2 + 1]; for (let k = 1; k <= per; k++, p++) { const t = k / (per + 1); put(p, BASE[a * 3] + (BASE[b * 3] - BASE[a * 3]) * t, BASE[a * 3 + 1] + (BASE[b * 3 + 1] - BASE[a * 3 + 1]) * t, BASE[a * 3 + 2] + (BASE[b * 3 + 2] - BASE[a * 3 + 2]) * t, BASE_N[a * 3 + 2] * (1 - t) + BASE_N[b * 3 + 2] * t, INNER.has(a) || INNER.has(b)); } }
    pos.set(this.from);
    const g = new THREE.BufferGeometry();
    this.pPos = new THREE.BufferAttribute(pos, 3); this.pCol = new THREE.BufferAttribute(col, 3);
    g.setAttribute('position', this.pPos); g.setAttribute('color', this.pCol);
    this.pMat = new THREE.PointsMaterial({ size: this.mini ? 0.034 : (this.variant === 'projection' ? 0.021 : 0.022), map: GLOW, vertexColors: true, ...additive });
    this.points = new THREE.Points(g, this.pMat); this.points.frustumCulled = false; this.head.add(this.points);
  }

  buildProjectionEyes() {
    // радужка как на голограмме: яркие радиальные лучи, тёмный зрачок, мягкий белок
    const iris = new THREE.Color(this.look.iris[0]), white = new THREE.Color(0.8, 0.9, 1);
    this.eyePts = this.eyes.map((eg) => {
      const r = eg.userData.r * 1.02, pos = [], col = [];
      const add = (ang, phi, c) => { const s = Math.sin(ang); pos.push(Math.cos(phi) * s * r, Math.sin(phi) * s * r, Math.cos(ang) * r); col.push(c.r, c.g, c.b); };
      for (let ri = 0; ri < 18; ri++) {                                   // радужка: кольца
        const ang = 0.13 + ri * 0.015, n = 70 + ri * 3;
        for (let k = 0; k < n; k++) { const phi = k / n * Math.PI * 2, st = 0.45 + 0.55 * Math.pow(Math.abs(Math.sin(phi * 18 + ri * 0.3)), 0.6); add(ang, phi, iris.clone().multiplyScalar((ri > 22 ? 0.7 : 1.05) * st * st)); }
      }
      for (let k = 0; k < 120; k++) add(0.122, k / 120 * Math.PI * 2, new THREE.Color(1, 1, 0.85).multiplyScalar(1.2)); // граница зрачка
      for (let i = 0; i < 700; i++) { const ang = 0.42 + Math.sqrt(Math.random()) * 0.5, phi = Math.random() * Math.PI * 2; add(ang, phi, white.clone().multiplyScalar(Math.max(0, 0.75 - (ang - 0.42) * 1.4))); } // белок
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const m = new THREE.PointsMaterial({ size: this.mini ? 0.026 : 0.014, map: GLOW, vertexColors: true, opacity: 0, ...additive });
      const p = new THREE.Points(g, m); eg.userData.inner.add(p); return p;
    });
  }

  // ---------- «Симбиоз»: живое лицо + голографическая сетка + цифровой фон ----------
  buildSymbiosis() {
    // фон: цифровой дождь и глитч-полосы
    this.bg = document.createElement('canvas'); this.bg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0';
    this.el.insertBefore(this.bg, this.renderer.domElement); this.renderer.domElement.style.zIndex = 1;
    this.drops = []; this.bgT = 0;

    // свет
    this.scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x3a2620, 0.9));
    const key = new THREE.DirectionalLight(0xfff0e6, 2.2); key.position.set(-2, 2.5, 4); this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xbfd8ff, 0.6); fill.position.set(3, 0.5, 2); this.scene.add(fill);
    this.rim = new THREE.DirectionalLight(this.color, this.lookId === 'human' ? .85 : 2.5); this.rim.position.set(1.5, 2, -3); this.scene.add(this.rim);

    // кожа
    // у новых видов нет внутренности рта (зубов): треугольники с вершинами полости не рисуем
    const tri = []; for (let i = 0; i < IDX.length; i += 3) if (!INNER.has(IDX[i]) && !INNER.has(IDX[i + 1]) && !INNER.has(IDX[i + 2])) tri.push(IDX[i], IDX[i + 1], IDX[i + 2]);
    const SKIN_IDX = Uint16Array.from(tri), ed = []; for (let i = 0; i < EDGES.length; i += 2) if (!INNER.has(EDGES[i]) && !INNER.has(EDGES[i + 1])) ed.push(EDGES[i], EDGES[i + 1]);
    const WIRE_IDX = Uint16Array.from(ed), look = this.look;
    this.skinPos = new THREE.BufferAttribute(new Float32Array(BASE), 3);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', this.skinPos); sg.setIndex(new THREE.BufferAttribute(SKIN_IDX, 1)); sg.computeVertexNormals();
    this.skinGeo = sg;
    this.uni = { uReveal: { value: -2 }, uScan: { value: 0 }, uCol: { value: this.color.clone() } };
    this.skinMat = new THREE.MeshPhysicalMaterial({ color: look.skin, roughness: look.rough, metalness: look.metal, clearcoat: look.clearcoat, clearcoatRoughness: .28, flatShading: this.lookId === 'crystal', transparent: look.opacity < 1, opacity: look.opacity, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    this.skinMat.customProgramCacheKey = () => 'lingua-face-'+this.lookId;
    this.skinMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.uni);
      sh.vertexShader = 'varying float vLY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLY = position.y;');
      sh.fragmentShader = 'uniform float uReveal; uniform float uScan; uniform vec3 uCol; varying float vLY;\n' + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vLY > uReveal) discard;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.5);
          totalEmissiveRadiance += uCol * (fr * ${look.rim.toFixed(3)} + (1.0-smoothstep(0.0, 0.08, uReveal-vLY)) * 1.5 * ${look.scan.toFixed(3)} + exp(-pow(vLY - uScan, 2.0) / 0.0015) * ${look.scan.toFixed(3)});`);
    };
    this.skin = new THREE.Mesh(sg, this.skinMat); this.head.add(this.skin);

    // голографическая сетка поверх лица
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', this.skinPos); lg.setIndex(new THREE.BufferAttribute(WIRE_IDX, 1));
    this.wireMat = new THREE.LineBasicMaterial({ color: this.color, ...additive, opacity: 1 });
    this.wireMat.customProgramCacheKey = () => 'lingua-wire-'+this.lookId;
    this.wireMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.uni, { uWire: { value: 0 } }); this.uWireRef = sh.uniforms.uWire;
      sh.vertexShader = 'varying float vLY; varying float vLZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLY = position.y; vLZ = position.z;');
      sh.fragmentShader = 'uniform float uReveal; uniform float uScan; uniform float uWire; varying float vLY; varying float vLZ;\n' + sh.fragmentShader
        .replace('#include <opaque_fragment>', `if (vLY > uReveal + 0.02 || vLZ < -0.3) discard;
          diffuseColor.a *= uWire * (${look.wire.toFixed(3)} + ${look.scan.toFixed(3)} * exp(-pow(vLY - uScan, 2.0) / 0.003));
          #include <opaque_fragment>`);
    };
    this.wire = new THREE.LineSegments(lg, this.wireMat); this.wire.frustumCulled = false; this.head.add(this.wire);

    // глаза
    const tex = eyeTexture(look.iris);
    this.eyeMat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03 });
    this.eyeMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, this.uni); sh.vertexShader = 'varying float vWY;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWY = (modelMatrix * vec4(transformed,1.0)).y;'); sh.fragmentShader = 'uniform float uReveal; varying float vWY;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vWY + 0.18 > uReveal) discard;'); };
    this.eyes.forEach((eg) => { const m = new THREE.Mesh(new THREE.SphereGeometry(eg.userData.r * 0.97, 48, 32), this.eyeMat); eg.userData.inner.add(m); });

    // зубы и тёмная полость рта
    this.teethPos = new THREE.BufferAttribute(new Float32Array(TEETH), 3);
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', this.teethPos); tg.setIndex(new THREE.BufferAttribute(TEETH_IDX, 1)); tg.computeVertexNormals();
    this.teeth = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: 0xf2ece2, roughness: 0.35 })); this.head.add(this.teeth);
    let ty = 0; for (let i = 1; i < TEETH.length; i += 3) ty += TEETH[i]; this.teethMid = ty / (TEETH.length / 3);
    const cav = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x170707 })); cav.position.set(0, -0.37, 0.22); cav.scale.set(0.3, 0.16, 0.26); this.head.add(cav); this.cavity = cav;
    this.teeth.visible = cav.visible = false;
  }

  applyColor() {
    if (this.uni) { this.uni.uCol.value.copy(this.color); this.wireMat.color.copy(this.color); this.rim.color.copy(this.color); }
  }

  // ---------- внешнее управление ----------
  assemble() { this.asm = 0; this.pPos.array.set(this.from); }
  setMode(m) { this.mode = m; if (m === 'listen') this.setEmotion('listen', 999); else if (m === 'speak') this.setEmotion('talk', 999); else if (this.emotion === 'listen' || this.emotion === 'talk') this.setEmotion('neutral'); }
  setEmotion(name, sec = 2.5) { if (!EMO_V[name]) return; this.emotion = name; this.emoUntil = this.t + sec; }
  react(name) {
    if (name === 'correct') { this.setEmotion('smile', 2.2); this.nod(); }
    else if (name === 'wrong') { this.setEmotion('empathy', 2.4); this.shake(0.5); }
    else if (name === 'nod') this.nod();
    else this.setEmotion(name, name === 'think' ? 3 : 2.5);
  }
  nod() { this.gesture = { type: 'nod', t0: this.t, dur: 1.0, amp: 0.13 }; }
  shake(a = 1) { this.gesture = { type: 'shake', t0: this.t, dur: 1.1, amp: 0.14 * a }; }
  onWord() { this.visNext = 0; if (Math.random() < 0.18) this.micro = { name: 'browInnerUp', v: 0.25, t0: this.t, dur: 0.5 }; }
  destroy() {
    if (this.dead) return; this.dead = true; window.removeEventListener('pointermove', this.onMove); this.accents?.dispose();
    // освобождаем индивидуальные геометрии/материалы/текстуры; общий GLOW не трогаем
    this.scene.traverse((o) => { o.geometry?.dispose(); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach((m) => { if (m.map && m.map !== GLOW) m.map.dispose(); m.dispose(); }); });
    this.renderer.dispose(); this.renderer.forceContextLoss?.(); this.renderer.domElement.remove(); if (this.bg) this.bg.remove();
  }

  // ---------- кадр ----------
  update(dt) {
    const t = this.t; this.asm += dt; this.accents?.update(t,this.level,this.mode);
    const nW = NAMES.length;

    // 1. эмоция (плавное смешивание)
    if (t > this.emoUntil && this.emotion !== 'neutral' && this.emotion !== 'listen' && this.emotion !== 'talk') this.emotion = 'neutral';
    const ev = EMO_V[this.emotion], kE = Math.min(1, dt * 4.5);
    for (let i = 0; i < nW; i++) this.emoW[i] += (ev[i] - this.emoW[i]) * kE;

    // 2. речь: смена форм рта (визем)
    const speaking = this.mode === 'speak';
    this.talk += ((speaking ? 1 : 0) - this.talk) * Math.min(1, dt * 10);
    const vl = this.voiceLevel == null ? (speaking ? .35 : 0) : Math.min(1,this.voiceLevel*1.4);
    const shape=this.voiceShape, kV=Math.min(1,dt*18);
    for(let i=0;i<nW;i++){
      let w=0;
      if(shape&&shape.length===VIS_V.length){for(let j=0;j<shape.length;j++)w+=VIS_V[j][i]*shape[j];}
      else w=VIS_V[0][i]*(.75+.25*Math.sin(t*10));
      this.visW[i]+=(w*this.talk*vl-this.visW[i])*kV;
    }

    // 3. взгляд: мышь + микросаккады; при задумчивости — взгляд вверх-в сторону
    if (t > this.sacc.next) { this.sacc.x = rnd(-0.06, 0.06); this.sacc.y = rnd(-0.04, 0.04); this.sacc.next = t + rnd(0.5, 2.2); }
    let gx = this.gaze.x, gy = this.gaze.y;
    if (this.lastMove == null || t - this.lastMove > 6) { gx = Math.sin(t * 0.17) * 0.35; gy = Math.sin(t * 0.11) * 0.12; } // мышь не двигалась — осматривается
    if (this.emotion === 'think') { gx = 0.45; gy = -0.5; }
    const yawT = gx * 0.42 + this.sacc.x, pitchT = gy * 0.3 + this.sacc.y;
    const jump = Math.abs(yawT - this.eyeYaw) + Math.abs(pitchT - this.eyePitch);
    if (jump > 0.35 && this.blinkT < 0 && Math.random() < 0.02) this.blinkT = 0;      // моргание при резкой смене взгляда
    const kEye = Math.min(1, dt * 16); this.eyeYaw += (yawT - this.eyeYaw) * kEye; this.eyePitch += (pitchT - this.eyePitch) * kEye;

    // 4. голова идёт за взглядом с задержкой (пружина) + дыхание + жесты
    let gYaw = 0, gPitch = 0;
    if (this.gesture) { const g = this.gesture, p = (t - g.t0) / g.dur; if (p > 1) this.gesture = null; else { const s = Math.sin(p * Math.PI * 3) * (1 - p) * g.amp; if (g.type === 'nod') gPitch = s; else gYaw = s; } }
    const roll = (this.emotion === 'listen' ? 0.07 : this.emotion === 'think' ? -0.06 : 0) + Math.sin(t * 0.31) * 0.015;
    this.head.rotation.y = this.hy.step(this.eyeYaw * 0.6 + Math.sin(t * 0.23) * 0.04, dt) + gYaw;
    this.head.rotation.x = this.hp.step(this.eyePitch * 0.45 + Math.sin(t * 0.19) * 0.02, dt) + gPitch;
    this.head.rotation.z = this.hr.step(roll, dt);
    this.root.position.y = Math.sin(t * 1.5) * 0.012;                                   // дыхание
    this.eyes.forEach((e) => { e.rotation.set(this.eyePitch * 0.9, this.eyeYaw * 0.9, 0); });

    // 5. моргание: быстро закрыть, медленнее открыть, иногда дважды
    let blink = 0;
    if (this.blinkT < 0 && t > this.blinkNext) { this.blinkT = 0; }
    if (this.blinkT >= 0) {
      this.blinkT += dt; const b = this.blinkT;
      blink = b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : Math.max(0, 1 - (b - 0.11) / 0.13);
      if (b > 0.24) { this.blinkT = -1; if (!this.blinkDouble && Math.random() < 0.15) { this.blinkDouble = true; this.blinkNext = t + 0.12; } else { this.blinkDouble = false; this.blinkNext = t + rnd(2, 6); } }
    }

    // 6. микро-выражения в покое
    if (t > this.microNext && !speaking) { const opts = [['browInnerUp', 0.18], ['mouthSmile_L', 0.15], ['cheekSquint_R', 0.12], ['mouthPress_L', 0.15], ['browOuterUp_R', 0.15]]; const o = opts[Math.floor(Math.random() * opts.length)]; this.micro = { name: o[0], v: o[1], t0: t, dur: rnd(0.8, 1.6) }; this.microNext = t + rnd(4, 9); }

    // 7. итоговые веса
    const w = this.w;
    for (let i = 0; i < nW; i++) w[i] = this.emoW[i] + this.visW[i];
    if (this.micro) { const p = (t - this.micro.t0) / this.micro.dur; if (p > 1) this.micro = null; else w[K[this.micro.name]] += Math.sin(p * Math.PI) * this.micro.v; }
    w[K.eyeBlink_L] += blink; w[K.eyeBlink_R] += blink;
    // веки следуют за взглядом
    const up = Math.max(0, -this.eyePitch) * 1.6, down = Math.max(0, this.eyePitch) * 1.6;
    w[K.eyeLookUp_L] += up; w[K.eyeLookUp_R] += up; w[K.eyeLookDown_L] += down; w[K.eyeLookDown_R] += down;
    const yaw = this.eyeYaw * 1.6, toPlus = Math.max(0, yaw), toMinus = Math.max(0, -yaw);
    for (const sx of [1, -1]) { const mag = sx > 0 ? toPlus : toMinus; w[K[side('eyeLookOut', sx)]] += mag; w[K[side('eyeLookIn', -sx)]] += mag; }
    for (let i = 0; i < nW; i++) w[i] = Math.min(1, Math.max(0, w[i]));

    // 8. деформация лица (CPU morph)
    const M = this.morphed; M.set(BASE);
    for (let k = 0; k < nW; k++) { const wk = w[k]; if (wk < 0.003) continue; const tg = TGT[k], ii = tg.i, dd = tg.d; for (let j = 0; j < ii.length; j++) { const o = ii[j] * 3, q = j * 3; M[o] += dd[q] * wk; M[o + 1] += dd[q + 1] * wk; M[o + 2] += dd[q + 2] * wk; } }

    // 9. сборка из облака точек
    const DUR = 2.0, A = this.asm, assembling = A < DUR + 1.6;
    this.updatePoints(A, DUR, assembling);

    const show = Math.max(0, Math.min(1, (A - DUR - 0.3) / 1.0));
    const scanY = 1.45 - ((t * (this.mode === 'listen' ? 0.7 : 0.35)) % 1) * 2.6;
    if (this.variant === 'projection') {
      this.eyePts.forEach((p) => { p.material.opacity = show * (1 - blink) * (0.85 + this.level * 0.3); });
    } else {
      // проявление живого лица сверху вниз после сборки точек
      this.uni.uReveal.value = A < DUR ? -2 : -1.4 + (A - DUR) * 1.6;
      this.uni.uScan.value = scanY;
      this.skinPos.array.set(M); this.skinPos.needsUpdate = true; this.skinGeo.computeVertexNormals();
      const reveal = Math.min(1, Math.max(0, (A - DUR) / 1.8));
      this.pMat.opacity = 1 - reveal * (1-this.look.points);
      if (this.uWireRef) this.uWireRef.value = 0.55 + 0.45 * Math.sin(t * 0.6) + this.level * 0.8;  // сетка «дышит»
      // нижние зубы двигаются с челюстью
      const jaw = w[K.jawOpen], tp = this.teethPos.array;
      for (let i = 0; i < tp.length; i += 3) if (TEETH[i + 1] < this.teethMid) { tp[i + 1] = TEETH[i + 1] - jaw * 0.1; tp[i + 2] = TEETH[i + 2] - jaw * 0.035; }
      this.teethPos.needsUpdate = true;
      this.teeth.visible = false; this.cavity.visible = reveal > 0.6 && jaw > 0.1; // зубов нет — только тёмная полость при открытом рте
      this.drawBg(dt);
    }
  }

  updatePoints(A, DUR, assembling) {
    const M = this.morphed, P = this.pPos.array, C = this.pCol.array, per = this.per, f = this.from, d = this.delay, br = this.bright;
    const E = EDGES.length / 2;
    const base = new THREE.Color(1, 1, 1).lerp(this.color, this.variant === 'projection' ? 0.35 : 0.6);
    const t = this.t, scanY = 1.45 - ((t * (this.mode === 'listen' ? 0.7 : 0.35)) % 1) * 2.6, lv = 0.85 + this.level * 0.5 + this.talk * 0.1;
    const set = (i, x, y, z) => {
      if (assembling) { let q = Math.min(1, Math.max(0, (A - d[i]) / DUR)); q = 1 - Math.pow(1 - q, 3); const sw = (1 - q) * 1.4, fx = f[i * 3] * Math.cos(sw) - f[i * 3 + 2] * Math.sin(sw), fz = f[i * 3] * Math.sin(sw) + f[i * 3 + 2] * Math.cos(sw); x = fx + (x - fx) * q; y = f[i * 3 + 1] + (y - f[i * 3 + 1]) * q; z = fz + (z - fz) * q; }
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
      const sc = Math.exp(-Math.pow(this.py[i] - scanY, 2) / 0.003) * 0.9, k = br[i] * lv * (this.variant === 'projection' ? 1.7 : 1) + sc * 0.6;
      C[i * 3] = base.r * k + sc * 0.2; C[i * 3 + 1] = base.g * k + sc * 0.2; C[i * 3 + 2] = base.b * k + sc * 0.2;
    };
    for (let i = 0; i < N; i++) set(i, M[i * 3], M[i * 3 + 1], M[i * 3 + 2]);
    let p = N;
    for (let e = 0; e < E; e++) { const a = EDGES[e * 2] * 3, b = EDGES[e * 2 + 1] * 3; for (let k = 1; k <= per; k++, p++) { const tt = k / (per + 1); set(p, M[a] + (M[b] - M[a]) * tt, M[a + 1] + (M[b + 1] - M[a + 1]) * tt, M[a + 2] + (M[b + 2] - M[a + 2]) * tt); } }
    this.pPos.needsUpdate = true; this.pCol.needsUpdate = true;
  }

  // цифровой фон для «Симбиоза»
  drawBg(dt) {
    const c = this.bg, w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    if (this.lookId !== 'crystal') {
      if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
      this.bgT+=dt;if(this.bgT<1/24)return;this.bgT=0;
      const g=c.getContext('2d'), human=this.lookId==='human', col=human?'rgba(171,135,112,0.24)':`rgba(${Math.round(this.color.r*255)},${Math.round(this.color.g*255)},${Math.round(this.color.b*255)},0.16)`;
      const gradient=g.createRadialGradient(w*.5,h*.40,0,w*.5,h*.45,Math.max(w,h)*.72);gradient.addColorStop(0,col);gradient.addColorStop(.53,human?'#161923':'#091521');gradient.addColorStop(1,'#060b13');g.fillStyle=gradient;g.fillRect(0,0,w,h);return;
    }
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.drops = Array.from({ length: Math.floor(w / 18) }, () => ({ y: rnd(-h, 0), s: rnd(30, 90) })); }
    this.bgT += dt; if (this.bgT < 1 / 30) return; const step = this.bgT; this.bgT = 0;
    const g = c.getContext('2d'); g.fillStyle = 'rgba(6,10,20,0.22)'; g.fillRect(0, 0, w, h);
    g.font = '15px Consolas, monospace'; const col = '#' + this.color.getHexString();
    this.drops.forEach((dp, i) => { if (i % 3 === 1 || (i > this.drops.length * 0.3 && i < this.drops.length * 0.7 && i % 2)) return; g.fillStyle = col; g.globalAlpha = 0.35; g.fillText(Math.random() < 0.5 ? '0' : '1', i * 18, dp.y); dp.y += dp.s * step; if (dp.y > h + 20) dp.y = rnd(-200, 0); });
    g.globalAlpha = 1;
    if (Math.random() < 0.06) { const y = rnd(0, h), x = rnd(0, w * 0.6); g.fillStyle = Math.random() < 0.5 ? 'rgba(255,80,200,0.55)' : 'rgba(80,220,255,0.55)'; g.fillRect(x, y, rnd(60, 260), 2); }
  }
}
