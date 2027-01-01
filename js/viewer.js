/** The 3D viewer: one canvas, one model at a time, in soft real daylight (small CC0 skies in assets/sky). */
import { THREE, asset, clamp01, ease } from "/core.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { buildModel } from "./rig.js";

const SKY = asset("sky/");
/** Where the sun stands in each sky picture, its colour, and how the picture is lit here. */
const SKIES = {
  day: { dir: [0.554, 0.742, 0.378], color: [1, 0.99, 0.93], sun: 3.2, env: 1.25, exposure: 0.92, floor: 0xb9c59a },
  evening: { dir: [0.763, 0.327, 0.557], color: [1, 0.79, 0.55], sun: 3.4, env: 1.3, exposure: 0.95, floor: 0xcdb08c },
};

/** A shadow that runs out of the picture fades away instead of stopping in a straight line. */
function fadeShadow(g, w, h) {
  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    if (!d[i + 3] || d[i + 3] > 85 || d[i] + d[i + 1] + d[i + 2] > 60) continue; // only the shadow is this thin and black
    d[i + 3] *= ease(clamp01(Math.min(x, w - 1 - x) / (w * 0.22))) * clamp01((h - 1 - y) / (h * 0.05));
  }
  g.putImageData(img, 0, 0);
}

export class Viewer {
  constructor(canvas, { dpr = Math.min(devicePixelRatio, innerWidth < 700 ? 1.6 : 2), size = null } = {}) {
    this.canvas = canvas;
    this.fixed = size;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(dpr);
    this.renderer.debug.checkShaderErrors = !!size; // checked in tools/build.html; for visitors it only slows the start
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.05, 200);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, maxPolarAngle: Math.PI * 0.53 });
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.radius = 5;
    this.sun.shadow.bias = -0.0004;
    this.shade = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.3 }));
    this.shade.receiveShadow = true;
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 1 }));
    this.floor.receiveShadow = true;
    this.floor.position.y = -0.002;
    this.floor.visible = false;
    this.scene.add(this.sun, this.sun.target, this.shade, this.floor);
    this.envs = {};
    Object.assign(this, { rig: null, time: 0, speed: 1, playing: true, fur: true, sky: null, last: 0, blend: 1, raf: 0, ticket: 0 });
    this.onLost = (e) => { e.preventDefault(); };
    canvas.addEventListener("webglcontextlost", this.onLost);
    this.loop = this.loop.bind(this);
  }

  async env(name) {
    this.envs[name] ??= new HDRLoader().loadAsync(`${SKY}${name}.hdr`).then((t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      return t;
    });
    return this.envs[name];
  }
  /** sky: null (see-through, daylight) | "day" | "evening" (the sky is seen too). */
  async setSky(sky) {
    const key = sky ?? "day", S = SKIES[key], tex = await this.env(key);
    this.sky = sky;
    // Turn the sky so its sun stands front-left of the model.
    const turn = Math.atan2(-1, -0.75) - Math.atan2(-S.dir[2], S.dir[0]);
    this.scene.environment = tex;
    this.scene.environmentIntensity = S.env;
    this.scene.environmentRotation.set(0, turn, 0);
    this.scene.background = sky ? tex : null;
    this.scene.backgroundRotation.set(0, turn, 0);
    this.scene.backgroundBlurriness = 0.12;
    this.exposure = S.exposure;
    this.sun.color.setRGB(...S.color);
    this.sun.intensity = S.sun;
    // The lamp stands higher than the sun in the picture: shorter shadows stay in the frame.
    this.sunDir = new THREE.Vector3(-0.42, 1.2, 0.62).normalize();
    this.floor.visible = !!sky;
    this.floor.material.color.set(S.floor);
    this.shade.visible = !sky;
    this.placeSun();
  }
  placeSun() {
    if (!this.box || !this.sunDir) return;
    this.renderer.toneMappingExposure = this.exposure * (this.rig?.entry.light ?? 1); // dark stone and wood need more light
    const { center: c, radius: r } = this.box, cam = this.sun.shadow.camera;
    this.sun.target.position.copy(c);
    this.sun.position.copy(c).addScaledVector(this.sunDir, r * 6);
    Object.assign(cam, { left: -r * 1.7, right: r * 1.7, top: r * 1.7, bottom: -r * 1.7, near: r * 0.5, far: r * 14 });
    cam.updateProjectionMatrix();
    this.sun.shadow.normalBias = r * 0.02;
    this.shade.scale.setScalar(r * 6);
    this.floor.scale.setScalar(r * 9);
  }

  async load(entry) {
    const mine = ++this.ticket;
    const [rig] = await Promise.all([buildModel(entry), this.scene.environment ? null : this.setSky(null)]);
    if (mine !== this.ticket) return null; // the visitor already went to another model
    this.drop();
    this.rig = rig;
    this.scene.add(rig.root);
    rig.root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(rig.root), center = b.getCenter(new THREE.Vector3()), size = b.getSize(new THREE.Vector3());
    this.box = { center, size, radius: size.length() / 2 };
    this.placeSun();
    this.setAction(Object.keys(entry.actions)[0], false);
    rig.setFur(this.fur);
    this.resetView();
    return rig;
  }
  drop() {
    if (!this.rig) return;
    this.scene.remove(this.rig.root);
    this.rig.dispose();
    this.rig = null;
  }
  /** Some points of the model as it stands now, in world space. */
  points() {
    const out = [], v = new THREE.Vector3(), im = new THREE.Matrix4();
    this.rig.root.updateMatrixWorld(true);
    this.rig.root.traverse((o) => {
      if (!o.isMesh || !o.visible || (o.isInstancedMesh && o.material.vertexColors)) return;
      const p = o.geometry.attributes.position, n = o.isInstancedMesh ? o.count : 1, step = Math.max(1, Math.floor((p.count * n) / 400));
      for (let q = 0; q < n; q++) {
        if (o.isInstancedMesh) o.getMatrixAt(q, im);
        for (let i = q % step; i < p.count; i += step) {
          v.fromBufferAttribute(p, i);
          if (o.isInstancedMesh) v.applyMatrix4(im);
          else if (o.isSkinnedMesh) o.applyBoneTransform(i, v);
          out.push(v.clone().applyMatrix4(o.matrixWorld));
        }
      }
    });
    return out;
  }
  /**
   * Puts the camera at the model's first view so that it fills `fill` (0–1) of the frame.
   * stand: its lowest point goes to this height of the frame (−1 bottom … 1 top) instead of the middle.
   */
  resetView(fill = null, stand = null) {
    if (!this.rig) return;
    fill ??= (this.canvas.clientHeight < 560 ? 0.68 : 0.8) * (this.rig.entry.glb && !this.rig.entry.still ? 0.8 : 1); // the ready-made ones jump and fall over
    const { center, size, radius } = this.box, [yaw, pitch] = this.rig.entry.view ?? [0.35, 0.1], cam = this.camera;
    this.resize();
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), target = center.clone(), pts = this.points(), v = new THREE.Vector3();
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    let d = Math.max(size.x, size.y, size.z) * 3;
    cam.near = radius * 0.03;
    cam.far = radius * 60;
    cam.updateProjectionMatrix();
    for (let i = 0; i < 28; i++) { // small steps: a gun or a horn that points at the camera would make big ones swing
      cam.position.copy(target).addScaledVector(dir, d);
      cam.lookAt(target);
      cam.updateMatrixWorld();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of pts) { v.copy(p).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), upv = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      target.addScaledVector(right, ((x0 + x1) / 2) * d * tan * cam.aspect * 0.7);
      target.addScaledVector(upv, (stand === null ? (y0 + y1) / 2 : y0 - stand) * d * tan * 0.7);
      d *= (Math.max((x1 - x0) / 2, (y1 - y0) / 2) / fill) ** 0.7;
    }
    this.controls.target.copy(target);
    cam.position.copy(target).addScaledVector(dir, d);
    Object.assign(this.controls, { minDistance: radius * 0.8, maxDistance: d * 2.6 });
    this.controls.update();
  }
  /** A view from the front, a side, the back or the top: the model stops in its first pose. */
  look(yaw, pitch) {
    if (!this.rig) return;
    this.playing = false;
    this.time = 0;
    this.pose();
    const e = this.rig.entry, was = e.view;
    e.view = [yaw, pitch];
    this.resetView();
    e.view = was;
  }
  /** Turns the camera round the model (keyboard). */
  nudge(yaw, pitch, zoom = 1) {
    const o = this.camera.position.clone().sub(this.controls.target), s = new THREE.Spherical().setFromVector3(o);
    s.theta += yaw;
    s.phi = Math.min(this.controls.maxPolarAngle, Math.max(0.1, s.phi + pitch));
    s.radius = Math.min(this.controls.maxDistance, Math.max(this.controls.minDistance, s.radius * zoom));
    this.camera.position.copy(o.setFromSpherical(s)).add(this.controls.target);
  }

  setAction(key, soft = true) {
    if (soft && this.rig && this.action) {
      this.from = this.rig.nodes.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), w: o.morphTargetInfluences?.[0] }));
      this.blend = 0;
    } else {
      this.blend = 1;
      this.from = null; // it belongs to the parts of another model
    }
    this.action = key;
    this.time = 0;
    if (!soft && this.rig) this.pose();
  }
  /** Seconds of one loop of the action that plays. */
  length() { return this.rig?.entry.actions[this.action]?.dur ?? 0; }
  setFur(on) { this.fur = on; this.rig?.setFur(on); }

  pose() {
    const { rig, from } = this;
    rig.pose(this.action, this.time);
    rig.m.update?.(this.action === "none" ? 0 : this.time);
    if (this.blend < 1 && from) {
      const u = ease(clamp01(this.blend));
      rig.nodes.forEach((o, i) => {
        const f = from[i];
        o.position.lerpVectors(f.p, o.position, u);
        o.quaternion.slerpQuaternions(f.q, o.quaternion.clone(), u);
        o.scale.lerpVectors(f.s, o.scale, u);
        if (f.w !== undefined) o.morphTargetInfluences[0] = f.w + (o.morphTargetInfluences[0] - f.w) * u;
      });
    }
  }
  resize() {
    const w = this.fixed?.[0] ?? this.canvas.clientWidth, h = this.fixed?.[1] ?? this.canvas.clientHeight;
    if (!w || !h || (w === this.w && h === this.h)) return;
    Object.assign(this, { w, h });
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  draw() { this.renderer.render(this.scene, this.camera); }
  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.1, Math.max(0, now - this.last) / 1000); // the first frame can be older than start()
    this.last = now;
    if (!this.rig) return;
    this.resize();
    if (this.playing) {
      this.time += dt * this.speed;
      this.blend += dt / 0.3;
      this.pose();
    }
    this.controls.update();
    this.draw();
  }
  start() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }

  /**
   * Films the model as it plays: → a Blob (MP4 where the browser can, else WebM).
   * paint(g, w, h) draws the background, unless a sky is on. spin: the camera goes once round the model instead.
   * clean: no shadow on the ground, so that a green background can be cut out.
   */
  async film({ width, height, seconds, paint, spin = false, clean = false, onProgress }) {
    const type = ["video/mp4;codecs=avc1.640028", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((t) => globalThis.MediaRecorder?.isTypeSupported(t));
    if (!type) throw new Error("This browser can't record");
    const { renderer, camera, controls, rig } = this, ratio = renderer.getPixelRatio(), was = { pos: camera.position.clone(), target: controls.target.clone(), fixed: this.fixed, playing: this.playing, time: this.time, view: rig.entry.view };
    const c = document.createElement("canvas"), g = c.getContext("2d", { alpha: false });
    Object.assign(c, { width, height });
    const shaded = this.shade.visible;
    this.stop();
    if (clean) this.shade.visible = false;
    renderer.setPixelRatio(1);
    this.fixed = [width, height];
    // The angle the visitor chose, fitted to the new shape of the picture.
    const o = camera.position.clone().sub(controls.target);
    rig.entry.view = [Math.atan2(o.x, o.z), Math.asin(Math.max(-1, Math.min(1, o.y / o.length())))];
    this.time = 0;
    this.blend = 1;
    this.pose();
    this.resetView(spin ? 0.66 : width > height ? 0.72 : 0.8);
    const from = camera.position.clone().sub(controls.target), up = new THREE.Vector3(0, 1, 0);
    const draw = (t) => {
      if (spin) camera.position.copy(from).applyAxisAngle(up, (t / seconds) * Math.PI * 2).add(controls.target);
      camera.lookAt(controls.target);
      this.time = t * this.speed;
      this.pose();
      this.draw();
      if (!this.sky) paint(g, width, height);
      g.drawImage(this.canvas, 0, 0, width, height);
    };
    try {
      draw(0);
      const parts = [], rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 14e6 }), ended = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = (e) => no(e.error ?? new Error("Recording failed")); });
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      rec.start();
      const t0 = performance.now();
      await new Promise((ok, no) => {
        const step = () => {
          if (this.rig !== rig) return no(new Error("The model was changed"));
          if (document.hidden) return no(new Error("hidden"));
          const t = (performance.now() - t0) / 1000;
          if (t >= seconds) return ok();
          draw(t);
          onProgress?.(t / seconds);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }).finally(() => rec.stop());
      await ended;
      return new Blob(parts, { type: type.split(";")[0] });
    } finally {
      this.shade.visible = shaded;
      renderer.setPixelRatio(ratio);
      this.fixed = was.fixed;
      this.w = this.h = 0;
      if (this.rig === rig) {
        rig.entry.view = was.view;
        this.resize();
        this.resetView();
        camera.position.copy(was.pos);
        controls.target.copy(was.target);
        controls.update();
        Object.assign(this, { playing: was.playing, time: was.time });
        this.start();
      }
    }
  }

  /** What the camera sees now, without background: a PNG (or webp) blob. shadow: keep the soft shadow. */
  async picture({ width = 1600, type = "image/png", shadow = false, quality } = {}) {
    const { shade, floor, scene, renderer, w, h } = this, was = [shade.visible, floor.visible, scene.background, renderer.getPixelRatio()];
    shade.visible = shadow;
    floor.visible = false;
    scene.background = null;
    renderer.setPixelRatio(1);
    renderer.setSize(width, Math.round((width * h) / w), false);
    this.draw();
    const c = document.createElement("canvas");
    c.width = this.canvas.width;
    c.height = this.canvas.height;
    const g = c.getContext("2d");
    g.drawImage(this.canvas, 0, 0);
    if (shadow) fadeShadow(g, c.width, c.height);
    [shade.visible, floor.visible, scene.background] = was;
    renderer.setPixelRatio(was[3]);
    renderer.setSize(w, h, false);
    this.draw();
    return new Promise((r) => c.toBlob(r, type, quality));
  }
}
