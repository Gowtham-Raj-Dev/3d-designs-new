/** The parade on the front page: ready-made models walk over a round hill, without end. tools/parade.mjs makes its first picture. */
import { THREE, clamp01, ease } from "/core.js";
import { buildGlb, glbEntry } from "./glbrig.js";
import { WALKERS } from "./walkers.js";

const GAP = 2.05, HILL = 34, SPEED = 0.62, TURN = 0.95, HUE = 0xff6b4a;

/** Lets the page breathe: scrolling and clicks go first. A tab in the background gets no frames, so a timer helps out. */
const pause = () => new Promise((r) => { const t = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(t); setTimeout(r, 0); }); });

export class Parade {
  constructor(canvas, { few = false, size = null } = {}) {
    const mid = WALKERS.length / 2;
    this.list = few ? WALKERS.slice(mid - 4, mid + 3) : WALKERS;
    this.first = few ? mid - 4 : 0; // the same place in the row as in the first picture
    this.long = this.list.length * GAP;
    this.fixed = size;
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(size ? 1 : Math.min(devicePixelRatio, few ? 2 : 1.5));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(16, 1, 1, 80);
    const sun = new THREE.DirectionalLight(0xfff2e2, 3.4);
    sun.position.set(-5, 9, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(few ? 1024 : 2048, 1024);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 4, bottom: -4, near: 1, far: 30 });
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 4;
    this.scene.add(sun, new THREE.HemisphereLight(0xe8efff, 0xff9a7c, 2.3));
    const round = new THREE.CylinderGeometry(HILL, HILL, 9, 220, 1, true, -0.5, 1).rotateX(-Math.PI / 2);
    // The hill has the site's colour as it is; the shadow lies just over it.
    const hill = new THREE.Mesh(round, new THREE.MeshBasicMaterial({ color: HUE, toneMapped: false, side: THREE.DoubleSide })), shade = new THREE.Mesh(round, new THREE.ShadowMaterial({ color: 0x5a1408, opacity: 0.42, side: THREE.DoubleSide }));
    hill.position.y = -HILL - 0.012;
    shade.position.y = -HILL;
    shade.receiveShadow = true;
    this.scene.add(hill, shade);
    Object.assign(this, { cast: [], way: 0, pace: 1, over: null, raf: 0, last: 0, gone: false, still: false });
    this.loop = this.loop.bind(this);
  }
  /** Loads the walkers and makes the graphics card ready in small steps, so that nothing stands still when they start. said(0 … 1): how far it is. */
  async load(said = () => {}) {
    const order = this.list.map((w, i) => ({ ...w, i })).sort((a, b) => Math.abs(a.i - this.list.length / 2) - Math.abs(b.i - this.list.length / 2));
    const lane = [...order], one = async () => {
      for (let w; (w = lane.shift()) && !this.gone;) {
        const entry = glbEntry({ id: w.id, clips: [w.walk, w.act, /^[A-Z]/.test(w.walk) ? "Idle" : "idle"] }), rig = await buildGlb(entry);
        rig.pose(w.walk, 0);
        rig.root.updateMatrixWorld(true);
        const tall = new THREE.Box3().setFromObject(rig.root).max.y;
        rig.root.scale.setScalar(w.tall / tall);
        said(0.1 + 0.7 * (this.cast.length + 1) / this.list.length);
        await pause();
        this.cast.push({ ...w, rig, idle: Object.keys(entry.actions)[2], entry, now: w.walk, t: (w.i * 0.37) % 1, blend: 1, from: null });
      }
    };
    await Promise.all([one(), one(), one()]);
    if (this.gone) return this.dispose();
    for (const c of this.cast) this.scene.add(c.rig.root);
    this.step(0);
    this.resize();
    // The shaders are made in the background …
    await this.renderer.compileAsync(this.scene, this.camera);
    said(0.88);
    // … and then the walkers are drawn for the first time one by one, unseen: each brings its picture, shape and shadow.
    for (const c of this.cast) c.rig.root.visible = false;
    for (const [i, c] of this.cast.entries()) {
      await pause();
      if (this.gone) return this.dispose();
      c.rig.root.visible = true;
      this.draw();
      said(0.88 + 0.12 * (i + 1) / this.cast.length);
    }
    await pause();
  }
  play(c, key) {
    if (c.now === key) return;
    c.from = c.rig.nodes.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
    Object.assign(c, { now: key, t: 0, blend: 0 });
  }
  /** The parade stops while someone points at a walker; that one shows its move. */
  point(id) {
    if (this.over === id) return;
    this.over = id;
    for (const c of this.cast) this.play(c, id === null ? c.walk : c.id === id ? c.act : c.idle);
  }
  step(dt) {
    this.pace += ((this.over === null ? 1 : 0) - this.pace) * Math.min(1, dt * 7);
    this.way += dt * SPEED * this.pace;
    for (const c of this.cast) {
      c.t += dt;
      c.blend = Math.min(1, c.blend + dt / 0.25);
      c.rig.pose(c.now, c.t);
      if (c.blend < 1) {
        const u = ease(clamp01(c.blend));
        c.rig.nodes.forEach((o, i) => { const f = c.from[i]; o.position.lerpVectors(f.p, o.position, u); o.quaternion.slerpQuaternions(f.q, o.quaternion.clone(), u); o.scale.lerpVectors(f.s, o.scale, u); });
      }
      const half = this.long / 2, at = (this.first + c.i - WALKERS.length / 2 + 0.5) * GAP + this.way, x = ((((at + half) % this.long) + this.long) % this.long) - half, lean = Math.asin(x / HILL);
      c.rig.root.position.set(x, (Math.cos(lean) - 1) * HILL, 0);
      c.rig.root.rotation.set(0, TURN, 0);
    }
  }
  resize() {
    const w = this.fixed?.[0] ?? this.canvas.clientWidth, h = this.fixed?.[1] ?? this.canvas.clientHeight;
    if (!w || !h || (w === this.w && h === this.h)) return;
    Object.assign(this, { w, h });
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.set(0, 2.1, 13.4);
    this.camera.lookAt(0, 0.86, 0);
    this.camera.updateProjectionMatrix();
  }
  draw() { this.resize(); this.renderer.render(this.scene, this.camera); }
  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.1, Math.max(0, now - this.last) / 1000);
    this.last = now;
    if (!this.still) this.step(dt);
    this.draw();
  }
  start() { if (!this.raf && !this.gone) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  /** The walker at a point of the canvas (−1 … 1), and where its head is in the picture (0 … 1). */
  find(x, y) {
    let hit = null;
    const v = new THREE.Vector3();
    for (const c of this.cast) {
      const p = c.rig.root.position, foot = v.copy(p).project(this.camera).clone(), head = v.set(p.x, p.y + c.tall, 0).project(this.camera).clone(), half = Math.max(((head.y - foot.y) * 0.5) / this.camera.aspect, 0.03);
      if (Math.abs(x - foot.x) < half && y > foot.y - 0.06 && y < head.y + 0.06) hit = { id: c.id, x: (head.x + 1) / 2, y: (1 - head.y) / 2 };
    }
    return hit;
  }
  dispose() {
    this.gone = true;
    this.stop();
    for (const c of this.cast) c.rig.dispose();
    this.cast = [];
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}