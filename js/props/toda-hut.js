/** The Toda hut of the Nilgiris (barrel roof, tiny door): from Short 42. Metres, door at +z. */
import { THREE, V3, lerp, hash } from "/core.js";
import { pbr, rbox, worldUV } from "/kit/real.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

function mesh(g, m, cast = true, recv = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = recv;
  return o;
}
const GEO = new Map();
const cached = (key, make) => {
  if (!GEO.has(key)) GEO.set(key, make());
  return GEO.get(key);
};

let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    thatch: pbr("reed_roof_04", { tile: 1.1, side: THREE.DoubleSide, color: 0xcfc0a2, normalScale: 1.3 }),
    rim: pbr("reed_roof_04", { repeat: [14, 1], color: 0xc4b392, normalScale: 1.3 }),
    granite: pbr("granite_wall", { tile: 2.0, color: 0xcdc8c0 }),
    bamboo: pbr("bamboo_wall", { repeat: [0.2, 6], color: 0xe6d3a0, roughness: 0.8 }),
    cane: pbr("bamboo_wall", { repeat: [0.1, 10], color: 0xcdb27a, roughness: 0.85 }),
    rattan: pbr("hessian_230", { repeat: [3, 1], color: 0x8a6237 }),
    wood: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0xb8a088 }),
    bark: pbr("bark_brown_02", { repeat: [1, 1] }),
    stone: pbr("rock_boulder_dry", { tile: 0.9, color: 0xb0aaa0 }),
    floor: pbr("clay_floor_001", { tile: 1.4, color: 0xb59a82 }),
    mud: pbr("clay_plaster", { tile: 1.2, color: 0xa98468 }),
    pot: pbr("clay_plaster", { tile: 0.6, color: 0x9a5536 }),
  };
  return MAT;
}

const A = 1.35, B = 3.0; // outer half-width at the ground (2.7 m wide, ~9 ft), height (3 m, ~10 ft)
const LB = 4.9, OV = 0.3; // wall to wall; thatch overhang at each end (5.5 m in all, ~18 ft)
const ZF = LB / 2, ZT = LB / 2 + OV; // front wall face, thatch front end
const WD = 0.35; // wall thickness
const DHW = 0.55, DBIG = 2.0, DSMALL = 0.85; // door hole half-width; tall (house) door; the real ~3 ft door
const NROW = 7; // thatch rows per side
/** A point of the vault's outer half-ellipse at angle th, pushed out along its normal by d. */
const ell = (th, d = 0) => {
  const nx = Math.cos(th) / A, ny = Math.sin(th) / B, l = Math.hypot(nx, ny);
  return [A * Math.cos(th) + (nx / l) * d, B * Math.sin(th) + (ny / l) * d];
};
/** Angle along one side: s 0 = ground, 1 = ridge. side +1 = right (x > 0), -1 = left. */
const thOf = (side, s) => (side > 0 ? (s * Math.PI) / 2 : Math.PI - (s * Math.PI) / 2);
const QARC = (() => {
  let L = 0, p = ell(0);
  for (let i = 1; i <= 64; i++) {
    const q = ell((i / 64) * (Math.PI / 2));
    L += Math.hypot(q[0] - p[0], q[1] - p[1]);
    p = q;
  }
  return L;
})();

/**
 * One row of thatch (a curved slab running the hut's whole length): its lower edge flares out and is ragged,
 * its upper edge tucks under the next row. Outer + inner surfaces, the lower edge and both end faces.
 */
function rowGeo(side, j) {
  return cached(`row${side}_${j}`, () => {
    const s0 = j === 0 ? -0.025 : j / NROW, s1 = j === NROW - 1 ? 1.035 : (j + 1) / NROW + 0.45 / NROW;
    const NU = 6, NZ = 34;
    const pos = [], uv = [], idx = [];
    const zOf = (iz) => -ZT + (2 * ZT * iz) / NZ;
    const off = (iu, iz) => {
      const u = iu / NU;
      const rag = iu === 0 ? 0.035 * (hash(iz * 13 + side * 7 + j * 101, 4) - 0.3) : 0;
      return 0.06 * (1 - u) + 0.012 * (hash(iz * 31 + iu * 7 + j * 977 + side * 3, 9) - 0.5) + rag;
    };
    const thick = (iu) => lerp(0.17, 0.07, iu / NU);
    const P = (iu, iz, inner) => {
      const s = lerp(s0, s1, iu / NU);
      const d = off(iu, iz) - (inner ? thick(iu) : 0);
      const [x, y] = ell(thOf(side, s), d);
      // The ends hang a little ragged.
      return [x, y, zOf(iz) + (iz === 0 ? -0.04 * hash(iu + j * 9, 2) : iz === NZ ? 0.04 * hash(iu + j * 9, 3) : 0)];
    };
    const grid = (inner) => {
      const base = pos.length / 3;
      for (let iz = 0; iz <= NZ; iz++)
        for (let iu = 0; iu <= NU; iu++) {
          pos.push(...P(iu, iz, inner));
          uv.push(zOf(iz), lerp(s0, s1, iu / NU) * QARC + j * 0.37 * side);
        }
      for (let iz = 0; iz < NZ; iz++)
        for (let iu = 0; iu < NU; iu++) {
          const a = base + iz * (NU + 1) + iu, b = a + 1, c = a + NU + 1, d = c + 1;
          if (inner) idx.push(a, b, c, b, d, c);
          else idx.push(a, c, b, b, c, d);
        }
    };
    grid(false);
    grid(true);
    // A strip between outer and inner along a line of (iu, iz) pairs.
    const strip = (line) => {
      const base = pos.length / 3;
      line.forEach(([iu, iz], n) => {
        pos.push(...P(iu, iz, false), ...P(iu, iz, true));
        uv.push(n * 0.08, 0, n * 0.08, 0.16);
      });
      for (let n = 0; n < line.length - 1; n++) {
        const a = base + n * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, c, b, d, c);
      }
    };
    strip(Array.from({ length: NZ + 1 }, (_, iz) => [0, iz]));
    strip(Array.from({ length: NU + 1 }, (_, iu) => [iu, 0]));
    strip(Array.from({ length: NU + 1 }, (_, iu) => [iu, NZ]));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
/** A curve along the vault at depth d (outer = 0) and length position z; angle from a to b. */
function archCurve(d, z, a = 0, b = Math.PI) {
  const c = new THREE.Curve();
  c.getPoint = (s, out = new V3()) => {
    const [x, y] = ell(lerp(a, b, s), d);
    return out.set(x, y, z);
  };
  return c;
}
/** Half a stone end wall (side -1 left, +1 right), its face in the xy plane, extruded WD along +z. */
function wallGeo(side, door) {
  return cached(`wall${side}${door}`, () => {
    const a = A - 0.045, b = B - 0.045;
    const s = new THREE.Shape();
    s.moveTo(0, b);
    for (let i = 1; i <= 28; i++) {
      const t = Math.PI / 2 + (side < 0 ? 1 : -1) * (i / 28) * (Math.PI / 2);
      s.lineTo(a * Math.cos(t), b * Math.sin(t));
    }
    if (door) {
      s.lineTo(side * DHW, 0);
      s.lineTo(side * DHW, DBIG);
      s.lineTo(0, DBIG);
    } else s.lineTo(0, 0);
    s.lineTo(0, b);
    return worldUV(new THREE.ExtrudeGeometry(s, { depth: WD, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 4 }));
  });
}
/** A rough field stone (unit size). */
function stoneGeo(n) {
  return cached(`stone${n}`, () => {
    const g = mergeVertices(new THREE.IcosahedronGeometry(1, 1).deleteAttribute("normal").deleteAttribute("uv"));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const f = 0.82 + 0.14 * Math.sin(x * 3.1 + n) * Math.cos(z * 2.7 - y * 1.9) + 0.1 * hash(Math.round(x * 50) * 7 + Math.round(y * 50) * 131 + Math.round(z * 50) * 977, 5);
      p.setXYZ(i, x * f, Math.max(-0.55, y * f * 0.75), z * f);
    }
    g.computeVertexNormals();
    return worldUV(g);
  });
}

/**
 * The hut. Options: frame (bamboo skeleton), inside (platform, fire, pot), enclosure (loose stone wall),
 * plank (sliding door + stakes). Returns its parts to animate.
 */
function hut({ frame = false, inside = false, enclosure = true, plank = true } = {}) {
  const M = mats();
  const g = new THREE.Group();
  const rows = { "-1": [], 1: [] };
  for (const side of [-1, 1])
    for (let j = 0; j < NROW; j++) {
      const m = mesh(rowGeo(side, j), M.thatch);
      g.add(m);
      rows[side].push(m);
    }
  // Thick bundled grass along the front and back edges.
  const rims = [];
  for (const z of [ZT - 0.06, -ZT + 0.06]) {
    const r = mesh(cached(`rim${z}`, () => new THREE.TubeGeometry(archCurve(0.03, z, -0.02, Math.PI + 0.02), 72, 0.12, 10)), M.rim);
    g.add(r);
    rims.push(r);
  }
  // End walls: front (with the door hole) and back, each in two halves.
  const walls = {};
  for (const side of [-1, 1]) {
    const f = mesh(wallGeo(side, true), M.granite);
    f.position.z = ZF - WD;
    const b = mesh(wallGeo(side, false), M.granite);
    b.position.z = -ZF;
    g.add(f, b);
    walls[`f${side}`] = f;
    walls[`b${side}`] = b;
  }
  // The stone that closes the top of the tall door hole (the door becomes ~3 ft): pivot at its top.
  const filler = new THREE.Group();
  filler.position.set(0, DBIG, ZF - WD / 2);
  filler.add(rbox(DHW * 2 + 0.04, DBIG - DSMALL, WD + 0.02, M.granite, 0, -(DBIG - DSMALL) / 2, 0, null, { bevel: 0.02, uvShift: [0.3, 0.6] }));
  g.add(filler);
  // Wooden door posts (a tall pair and a short pair) and a lintel.
  const posts = { tall: [], short: [] };
  for (const [key, hh] of [["tall", DBIG], ["short", DSMALL]])
    for (const sx of [-1, 1]) posts[key].push(rbox(0.13, hh, WD + 0.06, M.wood, sx * (DHW - 0.06), hh / 2, ZF - WD / 2 + 0.02, g, { bevel: 0.015 }));
  const lintel = rbox(DHW * 2 + 0.3, 0.14, WD + 0.08, M.wood, 0, DBIG + 0.07, ZF - WD / 2 + 0.02, g, { bevel: 0.02 });
  const floor = rbox(A * 2 - 0.2, 0.04, LB - 0.1, M.floor, 0, 0.0, 0, g, { bevel: 0.01 });
  const parts = { group: g, rows, rims, walls, filler, posts, lintel, floor };
  if (plank) {
    // Sliding plank door inside, held by two stout stakes.
    const pz = ZF - WD - 0.06;
    parts.plank = rbox(1.2, 1.05, 0.07, M.wood, 0, 0.53, pz, g, { bevel: 0.012 });
    parts.stakes = [];
    for (const sx of [-0.72, 0.72]) {
      const s = mesh(cached("stake", () => new THREE.CylinderGeometry(0.06, 0.07, 1.25, 12)), M.bark);
      s.position.set(sx, 0.62, pz - 0.11);
      g.add(s);
      parts.stakes.push(s);
    }
  }
  if (frame) {
    const arches = [];
    for (const z of [-ZF + 0.25, 0, ZF - 0.25]) {
      const a = new THREE.Group();
      a.position.z = z;
      a.add(mesh(cached("arch", () => new THREE.TubeGeometry(archCurve(-0.2, 0, -0.02, Math.PI + 0.02), 64, 0.055, 10)), M.bamboo));
      g.add(a);
      arches.push(a);
    }
    const poles = [];
    for (let i = 0; i < 11; i++) {
      const th = (Math.PI * (i + 0.5)) / 11;
      const [x, y] = ell(th, -0.13);
      const p = mesh(cached("pole", () => new THREE.CylinderGeometry(0.03, 0.03, ZT * 2 - 0.15, 10).rotateX(Math.PI / 2)), M.cane);
      p.position.set(x, y, 0);
      g.add(p);
      poles.push(p);
    }
    const hoops = [];
    for (let z = -ZT + 0.2; z <= ZT - 0.19; z += 0.3) {
      const h = mesh(cached("hoop", () => new THREE.TubeGeometry(archCurve(-0.09, 0, -0.01, Math.PI + 0.01), 56, 0.018, 6)), M.cane, false, true);
      h.position.z = z;
      g.add(h);
      hoops.push(h);
    }
    // Rattan ties where the thick arches meet the long canes.
    const lash = [];
    for (const z of [-ZF + 0.25, 0, ZF - 0.25])
      for (let i = 0; i < 11; i++) {
        const th = (Math.PI * (i + 0.5)) / 11;
        const [x, y] = ell(th, -0.16);
        const t = mesh(cached("lash", () => new THREE.TorusGeometry(0.075, 0.016, 6, 16)), M.rattan, false, true);
        t.position.set(x, y, z);
        t.rotation.set(th, Math.PI / 2, 0, "YXZ");
        g.add(t);
        lash.push(t);
      }
    parts.frame = { arches, poles, hoops, lash };
  }
  if (inside) {
    // An earthen platform along the left side, the fire at the far end (from the door), a clay pot.
    parts.platform = rbox(0.95, 0.5, 3.0, M.mud, -0.62, 0.25, 0.55, g, { bevel: 0.05 });
    const fire = new THREE.Group();
    fire.position.set(0.25, 0, -ZF + 0.75);
    for (let i = 0; i < 4; i++) {
      const l = mesh(cached("log", () => new THREE.CylinderGeometry(0.045, 0.05, 0.55, 10).rotateZ(Math.PI / 2)), M.bark);
      l.rotation.y = (i * Math.PI) / 4 + 0.2;
      l.position.y = 0.05 + (i % 2) * 0.06;
      fire.add(l);
    }
    for (let i = 0; i < 7; i++) {
      const s = mesh(cached("hs", () => worldUV(new THREE.DodecahedronGeometry(0.09, 0))), M.stone);
      const a = (i / 7) * Math.PI * 2;
      s.position.set(Math.cos(a) * 0.36, 0.05, Math.sin(a) * 0.36);
      fire.add(s);
    }
    const light = new THREE.PointLight(0xff8a3a, 6, 6, 1.6);
    light.position.set(0, 0.45, 0);
    fire.add(light);
    g.add(fire);
    const pot = mesh(cached("pot", () => worldUV(new THREE.LatheGeometry([[0.001, 0], [0.1, 0.01], [0.17, 0.1], [0.16, 0.2], [0.1, 0.27], [0.11, 0.31], [0.001, 0.31]].map(([r, y]) => new THREE.Vector2(r, y)), 28))), M.pot);
    pot.position.set(0.85, 0, -ZF + 1.15);
    g.add(pot);
    parts.fire = fire;
    parts.fireLight = light;
  }
  if (enclosure) {
    // A low wall of loose stones round the hut, with a gap in front of the door.
    const N = 230, rx = 3.4, rz = 4.7, cz = 0.4;
    const im = new THREE.InstancedMesh(stoneGeo(0), M.stone, N);
    im.castShadow = im.receiveShadow = true;
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    let n = 0;
    for (let layer = 0; layer < 3; layer++) {
      const per = 82 - layer * 6;
      for (let i = 0; i < per && n < N; i++) {
        const a = ((i + (layer % 2) * 0.5) / per) * Math.PI * 2;
        if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - Math.PI / 2) < 0.62) continue; // the open front (+z)
        const sx = 0.2 + 0.08 * hash(n, 1), sy = 0.15 + 0.05 * hash(n, 2), sz = 0.18 + 0.07 * hash(n, 3);
        const x = Math.cos(a) * (rx - layer * 0.04) + (hash(n, 4) - 0.5) * 0.1;
        const z = cz + Math.sin(a) * (rz - layer * 0.04) + (hash(n, 5) - 0.5) * 0.1;
        e.set((hash(n, 6) - 0.5) * 0.5, -a + hash(n, 7), (hash(n, 8) - 0.5) * 0.5);
        mtx.compose(new V3(x, 0.1 + layer * 0.24, z), q.setFromEuler(e), new V3(sx, sy, sz));
        im.setMatrixAt(n++, mtx);
      }
    }
    im.count = n;
    g.add(im);
    parts.enclosure = im;
  }
  return parts;
}

function setDoor(h, u) {
  h.filler.visible = u > 0.002;
  h.filler.scale.y = Math.max(0.002, u);
  const small = u > 0.97;
  h.posts.tall.forEach((p) => (p.visible = !small));
  h.posts.short.forEach((p) => (p.visible = small));
  h.lintel.position.y = lerp(DBIG, DSMALL, u) + 0.07;
}


export function todaHut() {
  const h = hut({ enclosure: true, plank: true });
  setDoor(h, 1);
  const g = new THREE.Group();
  g.add(h.group);
  return { group: g, plank: h.plank, rows: h.rows, rims: h.rims };
}
