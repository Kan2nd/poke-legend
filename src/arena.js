// The battlefield, built from FireRed map tiles: painted ground, raised ledges with cliff
// faces and ramps, pools, tall grass that stands up and sways, and walls of trees.
// Things that stand up are drawn back to front by `renderOrder` (1000 + z * 100), the
// same order the Pokemon use, so they pass in front of and behind each other correctly.
import * as THREE from 'three';
import { THEMES, LAYOUTS } from './content/themes.js';
import { square, stamp, cutOut } from './tiles.js';
import { PIXEL } from './sprites.js';
import { BOUNDS } from './bounds.js';
import { createTerrain } from './terrain.js';

export { BOUNDS };

const TILE = 16 * PIXEL; // one map square in world units, the same pixel size as the sprites
const COLUMNS = 50;
const ROWS = 34;
// Upright pictures lean back by the camera's angle so they face it squarely.
export const LEAN = -Math.atan2(0.76, 0.65);
export const depthOrder = (z) => 1000 + Math.round(z * 100);

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function mapTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function pathZ(path, x) {
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1];
    const [bx, bz] = path[i];
    if (x <= bx) return az + ((x - ax) / (bx - ax)) * (bz - az);
  }
  return path[path.length - 1][1];
}

// Which square of a 3x3 block to use, from which neighbours are also covered.
function nine(block, covered, c, r) {
  const row = !covered(c, r - 1) ? 0 : !covered(c, r + 1) ? 2 : 1;
  const column = !covered(c - 1, r) ? 0 : !covered(c + 1, r) ? 2 : 1;
  return block[row][column];
}

// A quad standing on its bottom edge, leaning to face the camera.
function standingQuad(width, height, bottom = 0) {
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.translate(0, height / 2 - bottom * height, 0);
  return geometry;
}

// The pixel-art face of a ledge, in the theme's cliff colours.
function cliffCanvas(width, height, [lip, face, shade, crack], random) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(4, Math.round(width));
  canvas.height = Math.max(4, Math.round(height));
  const ctx = canvas.getContext('2d');
  const { width: w, height: h } = canvas;
  ctx.fillStyle = face;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = shade;
  ctx.fillRect(0, h - 3, w, 3);
  // stones in rows, as on the routes
  for (let y = 3; y < h - 3; y += 5) {
    let x = Math.floor(random() * 5) - 5;
    while (x < w) {
      const stone = 5 + Math.floor(random() * 6);
      ctx.fillStyle = shade;
      ctx.fillRect(x + stone - 1, y, 1, 5);
      ctx.fillRect(x, y + 4, stone, 1);
      if (random() < 0.3) { ctx.fillStyle = crack; ctx.fillRect(x + 2, y + 1, 1, 2); }
      x += stone;
    }
  }
  ctx.fillStyle = lip;
  ctx.fillRect(0, 0, w, 2);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 2, w, 1);
  return canvas;
}

function buildScenery(theme, layout, seed) {
  const random = seeded(seed);
  const group = new THREE.Group();
  const set = theme.set ?? 'general';
  const terrain = createTerrain(theme, layout);
  const worldX = (c) => (c - COLUMNS / 2 + 0.5) * TILE;
  const worldZ = (r) => (r - ROWS / 2 + 0.5) * TILE;
  const px = (x) => x / PIXEL + (COLUMNS * 16) / 2; // world to ground-picture pixels
  const pz = (z) => z / PIXEL + (ROWS * 16) / 2;
  const inArea = (x, z, a) => x >= a.x0 && x <= a.x1 && z >= a.z0 && z <= a.z1;
  const onPath = (c, r) => theme.path && Math.abs(worldZ(r) - pathZ(layout.path, worldX(c))) < 1.6;
  const inWater = (x, z) => (theme.water ?? []).some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
  const disposable = [];

  // ---- the ground, painted square by square -------------------------------
  const canvas = document.createElement('canvas');
  canvas.width = COLUMNS * 16;
  canvas.height = ROWS * 16;
  const ctx = canvas.getContext('2d');
  const paint = (number, c, r) => ctx.drawImage(square(number, set), c * 16, r * 16);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const water = [];
  const grass = new Set(); // map squares of tall grass

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLUMNS; c++) {
      const x = worldX(c);
      const z = worldZ(r);
      paint(random() < 0.86 ? theme.ground[0] : pick(theme.ground), c, r);
      if (inWater(x, z) || terrain.inPool(x, z)) {
        paint(theme.waterSquare, c, r);
        water.push([c, r]);
        continue;
      }
      if (theme.tall && layout.patches.some((p) => inArea(x, z, p))) {
        grass.add(`${c},${r}`);
        continue;
      }
      if (onPath(c, r)) {
        paint(nine(theme.path, onPath, c, r), c, r);
        continue;
      }
      if (theme.flowers && random() < theme.flowerRate) paint(pick(theme.flowers), c, r);
      if (theme.pebbles && random() < 0.025) paint(pick(theme.pebbles), c, r);
    }
  }
  // A bank of sand (or cooled rock) round each pond, as on the routes.
  if (terrain.pools.length) {
    ctx.fillStyle = theme.pools === 'lava' ? '#3a1a10' : '#d8c890';
    for (const p of terrain.pools) {
      const [x0, z0, x1, z1] = [px(p.x0), pz(p.z0), px(p.x1), pz(p.z1)];
      ctx.fillRect(x0 - 1, z0 - 1, x1 - x0 + 2, 1);
      ctx.fillRect(x0 - 1, z1, x1 - x0 + 2, 2);
      ctx.fillRect(x0 - 1, z0, 1, z1 - z0);
      ctx.fillRect(x1, z0, 1, z1 - z0);
    }
  }
  // Recolour water as lava: take the new hue but keep the ripples, then brighten.
  if (theme.waterTint) {
    ctx.save();
    for (const [mode, alpha] of [['color', 1], ['lighter', 0.3]]) {
      ctx.globalCompositeOperation = mode;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = theme.waterTint;
      for (const [c, r] of water) ctx.fillRect(c * 16, r * 16, 16, 16);
    }
    ctx.restore();
  }

  // ---- ledges: shade in front, then the raised ground itself ---------------------
  for (const t of terrain.terraces) {
    const gradient = ctx.createLinearGradient(0, pz(t.z1), 0, pz(t.z1) + 12);
    gradient.addColorStop(0, '#0000004a');
    gradient.addColorStop(1, '#00000000');
    ctx.fillStyle = gradient;
    ctx.fillRect(px(t.x0), pz(t.z1), (t.x1 - t.x0) / PIXEL, 12);
  }

  // Soft shadows under the trees, baked into the ground.
  const shadowSpots = [];

  const groundMap = mapTexture(canvas);
  const groundMaterial = new THREE.MeshStandardMaterial({ map: groundMap, roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(COLUMNS * TILE, ROWS * TILE), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);
  disposable.push(ground.geometry, groundMaterial, groundMap);

  // A flat piece of ground at some height, cut from the same painted picture.
  const fullWidth = COLUMNS * TILE;
  const fullDepth = ROWS * TILE;
  function groundPiece(x0, x1, z0, z1, geometry) {
    const uv = geometry.attributes.uv;
    const pos = geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      uv.setXY(i, (x + fullWidth / 2) / fullWidth, 1 - (z + fullDepth / 2) / fullDepth);
    }
    uv.needsUpdate = true;
    return geometry;
  }
  // Raised ground catches a little more light, so it reads as higher.
  const topMaterial = new THREE.MeshStandardMaterial({ map: groundMap, roughness: 1, emissive: '#ffffff', emissiveMap: groundMap, emissiveIntensity: 0.16 });
  disposable.push(topMaterial);
  for (const t of terrain.terraces) {
    const width = t.x1 - t.x0;
    const depth = t.z1 - t.z0;
    const geometry = new THREE.PlaneGeometry(width, depth);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate((t.x0 + t.x1) / 2, t.h, (t.z0 + t.z1) / 2);
    const top = new THREE.Mesh(groundPiece(t.x0, t.x1, t.z0, t.z1, geometry), topMaterial);
    top.renderOrder = 1;
    group.add(top);
    disposable.push(geometry);
  }
  // Ramps: stone steps from the top of the ledge down to the ground, in the ledge's colours.
  const [lip, face, shade, crack] = theme.cliff ?? ['#f0e0a0', '#c89858', '#8a6030', '#5a3a18'];
  const rampSide = new THREE.MeshStandardMaterial({ color: shade, roughness: 1, side: THREE.DoubleSide });
  disposable.push(rampSide);
  for (const r of terrain.ramps) {
    const length = Math.hypot(r.z1 - r.z0, r.h);
    const geometry = new THREE.PlaneGeometry(r.x1 - r.x0, length);
    geometry.rotateX(-Math.PI / 2 + Math.atan2(r.h, r.z1 - r.z0));
    geometry.translate((r.x0 + r.x1) / 2, r.h / 2, (r.z0 + r.z1) / 2);
    const stairs = canvasTextureFor((r.x1 - r.x0) / PIXEL, Math.max(8, Math.round(length / PIXEL)), (c, w, h) => {
      c.fillStyle = face;
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 5) {
        c.fillStyle = lip;
        c.fillRect(0, y, w, 1);
        c.fillStyle = shade;
        c.fillRect(0, y + 4, w, 1);
      }
      c.fillStyle = crack;
      c.fillRect(0, 0, 1, h);
      c.fillRect(w - 1, 0, 1, h);
    });
    const material = new THREE.MeshStandardMaterial({ map: stairs, roughness: 1 });
    const steps = new THREE.Mesh(geometry, material);
    steps.renderOrder = 2;
    group.add(steps);
    disposable.push(geometry, stairs, material);
    // the sides: triangles of rock from the ledge down to the ground
    for (const x of [r.x0, r.x1]) {
      const side = new THREE.BufferGeometry();
      side.setAttribute('position', new THREE.Float32BufferAttribute([x, 0, r.z0, x, r.h, r.z0, x, 0, r.z1], 3));
      side.computeVertexNormals();
      const mesh = new THREE.Mesh(side, rampSide);
      mesh.renderOrder = 2;
      group.add(mesh);
      disposable.push(side);
    }
  }
  // Cliff faces: the front of each ledge (minus its ramp) and its open sides.
  const cliffMaterials = [];
  const addFace = (x0, x1, z, h, facing = 'front') => {
    const width = facing === 'front' ? x1 - x0 : Math.abs(x1 - x0);
    if (width < 0.05) return;
    const picture = cliffCanvas(width / PIXEL, h / PIXEL, theme.cliff ?? ['#f0e0a0', '#c89858', '#8a6030', '#5a3a18'], random);
    const map = mapTexture(picture);
    const material = new THREE.MeshStandardMaterial({ map, roughness: 1, transparent: true, depthTest: false, depthWrite: false });
    cliffMaterials.push(material);
    disposable.push(map, material);
    const geometry = new THREE.PlaneGeometry(width, h);
    let mesh;
    if (facing === 'front') {
      geometry.translate((x0 + x1) / 2, h / 2, z);
      mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = depthOrder(z);
    } else {
      // a side runs from the back to the front at x = x0, facing left or right
      geometry.rotateY(facing === 'right' ? Math.PI / 2 : -Math.PI / 2);
      geometry.translate(x0, h / 2, z - width / 2);
      mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = depthOrder(z) - 1;
    }
    disposable.push(geometry);
    group.add(mesh);
  };
  for (const t of terrain.terraces) {
    let from = t.x0;
    for (const [a, b] of [...t.ramps].sort((p, q) => p[0] - q[0])) {
      addFace(from, a, t.z1, t.h);
      from = b;
    }
    addFace(from, t.x1, t.z1, t.h);
    if (t.x0 > BOUNDS.minX) addFace(t.x0, t.x0 - (t.z1 - t.z0), t.z1, t.h, 'left');
    if (t.x1 < BOUNDS.maxX) addFace(t.x1, t.x1 + (t.z1 - t.z0), t.z1, t.h, 'right');
  }

  function canvasTextureFor(width, height, draw) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(width));
    c.height = height;
    draw(c.getContext('2d'), c.width, c.height);
    return mapTexture(c);
  }

  // ---- things that stand up: one instanced mesh per picture ---------------------
  const cutouts = new Map();
  const art = (rows) => {
    const key = JSON.stringify(rows);
    if (!cutouts.has(key)) cutouts.set(key, cutOut(stamp(rows, set), [...(theme.behind ?? [theme.ground[0]]), 1], set));
    return cutouts.get(key);
  };
  const plantings = new Map(); // picture key -> { picture, spots }
  function standing(rows, x, z, { flip = false } = {}) {
    const key = JSON.stringify(rows);
    if (!plantings.has(key)) plantings.set(key, { picture: art(rows), spots: [] });
    plantings.get(key).spots.push({ x, z, flip, y: terrain.heightAt(x, z) });
    shadowSpots.push({ x, z, w: art(rows).width * PIXEL * 0.42 });
  }

  // Walls of trees (or rock) behind, beside and in front of the field.
  const { wall } = theme;
  if (wall) {
    const stepX = wall.rows[0].length * TILE;
    const stepZ = wall.gap ?? TILE * 1.7;
    const plant = (x, z) => {
      if (inWater(x, z)) return;
      if (theme.path && Math.abs(z - pathZ(layout.path, x)) < 2.4) return; // keep the way open
      if (random() < (wall.skip ?? 0)) return;
      standing(wall.rows, x + (random() - 0.5) * 0.15, z);
    };
    for (let row = 0; row < 7; row++) {
      for (let x = -24; x <= 24; x += stepX) plant(x + (row % 2) * stepX / 2, -7.2 - row * stepZ);
    }
    for (let column = 0; column < 7; column++) {
      for (let z = -5.5; z <= 14; z += stepZ) {
        plant(-10.8 - column * stepX, z);
        plant(10.8 + column * stepX, z);
      }
    }
    for (let x = -9; x <= 9; x += stepX) plant(x, 10.5);
  }
  // Scattered objects, kept off the middle of the field.
  for (const prop of theme.props ?? []) {
    for (let i = 0; i < prop.count; i++) {
      const [x, z] = layout.spots[(i + prop.offset) % layout.spots.length];
      const jx = x + (random() - 0.5) * 1.2;
      const jz = z + (random() - 0.5) * 0.8;
      if (inWater(jx, jz) || terrain.inPool(jx, jz, 0.3)) continue;
      standing(prop.rows, jx, jz, { flip: random() > 0.5 });
    }
  }
  if (theme.sign && layout.sign) standing(theme.sign, ...layout.sign);
  for (const tree of terrain.trees) standing(wall.rows, tree.x, tree.z + 0.2);

  // Bake the shadows, then make the meshes.
  for (const s of shadowSpots) {
    const g = ctx.createRadialGradient(px(s.x), pz(s.z), 1, px(s.x), pz(s.z), s.w / PIXEL);
    g.addColorStop(0, '#0000005a');
    g.addColorStop(1, '#00000000');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px(s.x), pz(s.z) + 2, s.w / PIXEL, (s.w / PIXEL) * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  groundMap.needsUpdate = true;

  const matrix = new THREE.Matrix4();
  const lean = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), LEAN);
  for (const { picture, spots } of plantings.values()) {
    const map = mapTexture(picture);
    const material = new THREE.MeshStandardMaterial({ map, roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide });
    const geometry = standingQuad(picture.width * PIXEL, picture.height * PIXEL, 0.08);
    // Things inside the field are sorted with the Pokemon; the walls are always behind.
    const inside = spots.filter((s) => s.x >= BOUNDS.minX - 1 && s.x <= BOUNDS.maxX + 1 && s.z >= BOUNDS.minZ - 1 && s.z <= BOUNDS.maxZ + 0.5);
    const outside = spots.filter((s) => !inside.includes(s));
    if (outside.length) {
      const mesh = new THREE.InstancedMesh(geometry, material, outside.length);
      outside.forEach((s, i) => mesh.setMatrixAt(i, matrix.compose(new THREE.Vector3(s.x, s.y, s.z), lean, new THREE.Vector3(s.flip ? -1 : 1, 1, 1))));
      group.add(mesh);
    }
    for (const s of inside) {
      const sorted = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, roughness: 1, alphaTest: 0.5, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
      sorted.position.set(s.x, s.y, s.z);
      sorted.quaternion.copy(lean);
      if (s.flip) sorted.scale.x = -1;
      sorted.renderOrder = depthOrder(s.z);
      group.add(sorted);
      disposable.push(sorted.material);
    }
    disposable.push(map, material, geometry);
  }

  // ---- tall grass: blades that stand up, sway and part around whoever walks in ----
  const pushers = Array.from({ length: 12 }, () => new THREE.Vector3());
  const grassUniforms = { uTime: { value: 0 }, uPush: { value: pushers } };
  const tufts = [];
  let grassMaterial = null;
  if (theme.tall && grass.size) {
    const whole = cutOut(square(theme.tall, set), [theme.ground[0], 1], set);
    const map = mapTexture(whole);
    grassMaterial = new THREE.MeshStandardMaterial({ map, roughness: 1, alphaTest: 0.5, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    const tall = TILE;
    grassMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, grassUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec3 uPush[12];')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec4 root = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float top = clamp(position.y / ${tall.toFixed(4)}, 0.0, 1.0);
          float bend = sin(uTime * 1.9 + root.x * 1.7 + root.z * 2.3) * 0.06;
          float squash = 0.0;
          for (int i = 0; i < 12; i++) {
            if (uPush[i].z <= 0.0) continue;
            vec2 away = root.xz - uPush[i].xy;
            float k = 1.0 - length(away) / uPush[i].z;
            if (k <= 0.0) continue;
            bend += (away.x >= 0.0 ? 1.0 : -1.0) * k * 0.45;
            squash = max(squash, k);
          }
          transformed.x += bend * top * ${tall.toFixed(4)};
          transformed.y *= 1.0 - squash * 0.5;`);
    };
    const geometry = standingQuad(TILE, tall, 0.02);
    disposable.push(map, grassMaterial, geometry);
    // One tuft per map square, standing on the square's front edge; each row is one mesh,
    // sorted by its z like everything else that stands up.
    const rows = new Map();
    for (const key of grass) {
      const [c, r] = key.split(',').map(Number);
      const x = worldX(c);
      const z = worldZ(r) + TILE * 0.3;
      const rowKey = Math.round(z * 100);
      if (!rows.has(rowKey)) rows.set(rowKey, []);
      rows.get(rowKey).push({ x, z, key });
    }
    for (const [rowKey, list] of rows) {
      const mesh = new THREE.InstancedMesh(geometry, grassMaterial, list.length);
      list.forEach((t, i) => {
        mesh.setMatrixAt(i, matrix.compose(new THREE.Vector3(t.x, terrain.heightAt(t.x, t.z), t.z), lean, new THREE.Vector3(1, 1, 1)));
        tufts.push({ ...t, mesh, index: i });
      });
      mesh.renderOrder = 1000 + rowKey;
      mesh.frustumCulled = false;
      group.add(mesh);
    }
  }

  group.userData.dispose = () => disposable.forEach((d) => d.dispose());

  // ---- what the battle can interact with ------------------------------------
  const columnAt = (x) => Math.floor(x / TILE + COLUMNS / 2);
  const rowAt = (z) => Math.floor(z / TILE + ROWS / 2);
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  group.userData.field = {
    terrain,
    isGrass: (x, z) => grass.has(`${columnAt(x)},${rowAt(z)}`),
    // Burns the tall grass within a radius; returns how many squares went.
    burn(x, z, radius) {
      let burnt = 0;
      for (let r = rowAt(z - radius); r <= rowAt(z + radius); r++) {
        for (let c = columnAt(x - radius); c <= columnAt(x + radius); c++) {
          if (Math.hypot(worldX(c) - x, worldZ(r) - z) > radius || !grass.delete(`${c},${r}`)) continue;
          paint(theme.ground[0], c, r);
          ctx.fillStyle = '#2a1c1070';
          ctx.fillRect(c * 16 + 2, r * 16 + 4, 12, 9);
          for (const t of tufts) {
            if (t.key !== `${c},${r}`) continue;
            t.mesh.setMatrixAt(t.index, hidden);
            t.mesh.instanceMatrix.needsUpdate = true;
          }
          burnt++;
        }
      }
      if (burnt) groundMap.needsUpdate = true;
      return burnt;
    },
    // Each frame: the clock for swaying, and who is pushing the grass aside.
    stir(seconds, walkers) {
      grassUniforms.uTime.value = seconds;
      pushers.forEach((p, i) => {
        const w = walkers[i];
        if (w) p.set(w.x, w.z, w.radius * 1.6 + 0.35);
        else p.set(0, 0, 0);
      });
    },
    breakables: (theme.breakables && layout.blocks ? layout.blocks : [])
      .filter(([x, z]) => !terrain.inPool(x, z, 0.4) && !terrain.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 1))
      .map(([x, z], i) => ({ kind: theme.breakables[i % theme.breakables.length].kind, x, z, y: terrain.heightAt(x, z) })),
    picture: mapTexture,
  };
  return group;
}

export function createArena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  // Pixel art needs no smoothing; a lower resolution on small or busy screens keeps it fast.
  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(pixelRatio());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog('#bfe4ff', 28, 60);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 160);
  const target = new THREE.Vector3(0, 0, -0.2);

  const hemisphere = new THREE.HemisphereLight('#ffffff', '#808080', 2);
  const sun = new THREE.DirectionalLight('#ffffff', 1);
  sun.position.set(-6, 12, 6);
  scene.add(hemisphere, sun);

  let scenery = null;
  let current = '';
  // Call after loadTiles(). variant: which of the four zone layouts; late: warmer evening light.
  function setLook(name, variant = 0, late = false, extra = 0) {
    const key = `${name}:${variant}:${late}:${extra}`;
    if (key === current) return;
    const theme = THEMES[name] ?? THEMES.route;
    if (scenery) { scene.remove(scenery); scenery.userData.dispose(); }
    const index = Object.keys(THEMES).indexOf(name);
    scenery = buildScenery(theme, LAYOUTS[variant % LAYOUTS.length], 101 + index * 31 + variant * 7 + extra * 131);
    scene.add(scenery);
    const light = { sky: theme.sky, tint: theme.light, power: theme.power ?? 2.1 };
    if (late && !theme.indoor) Object.assign(light, { sky: '#ffb487', tint: '#ffd2a8' });
    scene.background.set(light.sky);
    scene.fog.color.set(light.sky);
    hemisphere.color.set(light.tint);
    hemisphere.groundColor.set(light.tint);
    hemisphere.intensity = light.power;
    sun.color.set(light.tint);
    current = key;
  }

  // The part of the field that must never hide behind the HUD.
  const corners = [];
  for (const x of [-9.4, 9.4]) {
    for (const z of [-5.6, 5.6]) corners.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 1.8, z));
  }
  let insets = { top: 0, bottom: 0, right: 0 };

  function frame(distance, w, h) {
    camera.position.set(0, distance * 0.76, distance * 0.65);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const points = corners.map((c) => c.clone().project(camera));
    const xs = points.map((p) => (p.x + 1) / 2 * w);
    const ys = points.map((p) => (1 - p.y) / 2 * h);
    return {
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
      cx: (Math.max(...xs) + Math.min(...xs)) / 2,
      cy: (Math.max(...ys) + Math.min(...ys)) / 2,
    };
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.clearViewOffset();
    const free = { width: w - insets.right, height: h - insets.top - insets.bottom };
    // Find the closest camera that still fits the field in the space the HUD leaves free.
    let near = 8;
    let far = 120;
    for (let i = 0; i < 24; i++) {
      const middle = (near + far) / 2;
      const box = frame(middle, w, h);
      if (box.width <= free.width && box.height <= free.height) far = middle;
      else near = middle;
    }
    const box = frame(far, w, h);
    camera.setViewOffset(w, h, box.cx - free.width / 2, box.cy - (insets.top + free.height / 2), w, h);
    scene.fog.near = far + 9; // fog starts behind the field, however far the camera is
    scene.fog.far = far + 36;
  }

  function setInsets(next) {
    insets = next;
    resize();
  }
  window.addEventListener('resize', resize);
  resize();

  return { renderer, scene, camera, resize, setInsets, setLook, field: () => scenery?.userData.field };
}
